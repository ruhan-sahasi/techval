"""Normalization: tag resolution, period algebra, splits, controls."""

from __future__ import annotations

import copy
import re
from dataclasses import replace
from datetime import date, timedelta

import pytest

from techval.edgar import (
    CompanyFacts,
    Fact,
    cover_window,
    derive_periods,
    parse_instance,
    trailing_twelve_months,
)
from techval import tags
from techval.errors import MissingDataError, StaleDataError
from techval.financials import (
    Financials,
    _DebtLadder,
    _Reader,
    _capital_expenditure,
    _capitalised_interest,
    _depreciation,
    _diluted_shares,
    _ebit,
    _gross_profit,
    _interest_expense,
    _latest_basic_shares,
    _operating_lease_cost,
    _net_income_to_common,
    _pretax_income,
    _run_controls,
    build_financials,
    earlier_depreciation,
    earlier_ebit,
)

from conftest import facts_payload, load_facts, load_payload, part_of_revenue_first


def _fact(start: str, end: str, val: float, tag="X", form="10-Q", filed="2026-01-01"):
    return Fact(
        tag=tag,
        val=val,
        start=date.fromisoformat(start),
        end=date.fromisoformat(end),
        form=form,
        filed=date.fromisoformat(filed),
        unit="USD",
    )


# --------------------------------------------------------------------------- #
# period algebra
# --------------------------------------------------------------------------- #


def test_derive_tail_period_from_shared_start():
    """Nine months less six months is the third quarter."""
    facts = [
        _fact("2026-01-01", "2026-06-30", 100.0),
        _fact("2026-01-01", "2026-09-30", 160.0),
    ]
    derived = {(f.start, f.end): f for f in derive_periods(facts)}
    q3 = derived[(date(2026, 7, 1), date(2026, 9, 30))]
    assert q3.val == pytest.approx(60.0)
    assert q3.derived_from is not None


def test_derive_head_period_from_shared_end():
    """A half year less a discrete second quarter is the first quarter.

    CrowdStrike files exactly this shape: a year-to-date half and a discrete Q2,
    with Q1 never reported on its own.
    """
    facts = [
        _fact("2026-02-01", "2026-07-31", 50.1),
        _fact("2026-05-01", "2026-07-31", 25.7),
    ]
    derived = {(f.start, f.end): f for f in derive_periods(facts)}
    q1 = derived[(date(2026, 2, 1), date(2026, 4, 30))]
    assert q1.val == pytest.approx(24.4)


def test_fourth_quarter_is_recovered_from_the_annual_figure():
    """Q4 is never a filed period. It is the year less the first nine months."""
    facts = [
        _fact("2025-01-01", "2025-09-30", 2473.964, form="10-Q"),
        _fact("2025-01-01", "2025-12-31", 3427.158, form="10-K"),
    ]
    derived = {(f.start, f.end): f for f in derive_periods(facts)}
    q4 = derived[(date(2025, 10, 1), date(2025, 12, 31))]
    assert q4.val == pytest.approx(953.194)


def test_cover_window_tiles_without_gap_or_overlap():
    facts = [
        _fact("2025-07-01", "2025-12-31", 1.0),
        _fact("2026-01-01", "2026-06-30", 2.0),
    ]
    tiles = cover_window(facts, date(2025, 7, 1), date(2026, 6, 30))
    assert tiles is not None
    assert len(tiles) == 2
    for a, b in zip(tiles, tiles[1:]):
        assert b.start == a.end + timedelta(days=1)
    assert sum(t.days for t in tiles) == 365


def test_a_last_tile_may_end_a_few_days_past_the_window_when_none_ends_on_it():
    """Disney's fiscal quarters end on Saturdays.

    The year to 27 June 2025, a calendar year before its June 2026 quarter end,
    is tiled by quarters ending on 28 June 2025. A last tile ending a day after
    the window passed the filter on tile ends and could never finish, so the
    record case could not form the year before and fell back to fiscal years.
    """
    facts = [
        _fact("2024-06-30", "2024-09-28", 1.0),
        _fact("2024-09-29", "2025-06-28", 3.0),
    ]
    tiles = cover_window(facts, date(2024, 6, 28), date(2025, 6, 27))
    assert tiles is not None and [t.end for t in tiles] == [date(2024, 9, 28), date(2025, 6, 28)]
    # A tiling that ends on the window is still the one taken.
    exact = [*facts, _fact("2024-09-29", "2025-06-27", 3.0)]
    assert cover_window(exact, date(2024, 6, 28), date(2025, 6, 27))[-1].end == date(2025, 6, 27)


def test_ttm_returns_none_when_the_window_cannot_be_tiled():
    """Annual-only data cannot produce a twelve months ending mid-year.

    Snowflake and CrowdStrike both report operating lease cost this way. The
    right answer is to say so, not to prorate.
    """
    facts = [
        _fact("2024-02-01", "2025-01-31", 59.9, form="10-K"),
        _fact("2025-02-01", "2026-01-31", 66.5, form="10-K"),
    ]
    assert trailing_twelve_months(facts, date(2026, 7, 31)) is None


def test_averages_are_day_weighted_not_summed():
    """Share counts are averages over their window, so they add as integrals.

    Two halves at 100mm and 200mm shares, running 184 and 181 days, average to
    (100*184 + 200*181) / 365 = 149.59mm. Summing them would report 300mm, and
    subtracting one from the other to recover a missing quarter would report
    100mm. Both are nonsense, and both are what a flow-shaped aggregation does to
    a weighted average.

    The weighting is not decoration: the halves are unequal, so a plain mean
    would give 150.0 and be wrong by the drift in share count across the longer
    period.
    """
    facts = [
        _fact("2025-07-01", "2025-12-31", 100.0),
        _fact("2026-01-01", "2026-06-30", 200.0),
    ]
    value, tiles, method = trailing_twelve_months(
        facts, date(2026, 6, 30), kind="average"
    )
    assert value == pytest.approx((100.0 * 184 + 200.0 * 181) / 365)
    assert value == pytest.approx(149.589, abs=1e-3)
    assert value != pytest.approx(150.0, abs=1e-3)
    assert len(tiles) == 2


# --------------------------------------------------------------------------- #
# tag resolution
# --------------------------------------------------------------------------- #


def test_revenue_ladder_falls_through_to_the_including_assessed_tax_variant(crwd):
    """CrowdStrike tags revenue under the second entry, not the first."""
    tag = crwd.provenance["revenue"].tag
    assert tag == "RevenueFromContractWithCustomerIncludingAssessedTax"


def test_stale_tag_is_skipped_for_a_current_one(zs):
    """Zscaler's marketable securities are not under ShortTermInvestments.

    ``AvailableForSaleSecuritiesDebtSecuritiesCurrent`` exists in its fact set
    but stops in 2022. Resolving by first-tag-present would return that stale
    zero and overstate enterprise value by the whole balance.
    """
    assert zs.short_term_investments == pytest.approx(2545.8, rel=1e-3)
    assert zs.provenance["short-term investments"].tag == (
        "DebtSecuritiesAvailableForSaleExcludingAccruedInterestCurrent"
    )


_FOR_SALE = "AvailableForSaleSecuritiesCurrent"
_IN_DEBT = "AvailableForSaleSecuritiesDebtSecuritiesCurrent"
_BEFORE_INTEREST = "DebtSecuritiesAvailableForSaleExcludingAccruedInterestCurrent"


@pytest.mark.parametrize(
    ("filed", "held"),
    [
        ({_BEFORE_INTEREST: 4_116.0, "ShortTermInvestments": 5_248.0}, 5_248.0),
        ({_IN_DEBT: 4_616.0, "MarketableSecuritiesCurrent": 5_298.0}, 5_298.0),
        ({_IN_DEBT: 1_197.0, _FOR_SALE: 2_243.5}, 2_243.5),
        ({_IN_DEBT: 262.3, _FOR_SALE: 176.4}, 176.4),
        (
            {"MarketableSecuritiesCurrent": 9.4, "ShortTermInvestments": 866.4},
            866.4,
        ),
    ],
    ids=[
        "Airbnb 2026",
        "Qualcomm 2021",
        "DISH 2012",
        "Integrated Device Technology 2012",
        "Microchip 2011",
    ],
)
def test_short_term_investments_are_read_under_their_widest_name(filed, held):
    """A narrower tag beside it is a part, or takes in some of the cash equivalents.

    Airbnb's 4,116mm of debt securities is a part of its 5,248mm. Integrated Device
    Technology's 262.3mm is more than its current assets have room for. In each of
    these the current assets add up with the figure expected here.
    """
    fin = _statements_with_debt(filed)
    assert fin.short_term_investments == pytest.approx(held)


def _current(total: float, cash: float, receivables: float, other: float) -> dict:
    """The lines of current assets every one of these filers has."""
    return {
        "AssetsCurrent": total,
        "CashAndCashEquivalentsAtCarryingValue": cash,
        "AccountsReceivableNetCurrent": receivables,
        "PrepaidExpenseAndOtherAssetsCurrent": other,
    }


@pytest.mark.parametrize(
    ("filed", "held"),
    [
        (
            {
                **_current(197_412.0, 22_443.0, 63_059.0, 3_409.0),
                "InventoryNet": 31_575.0,
                "AvailableForSaleSecuritiesDebtSecurities": 46_900.0,
                "DebtSecuritiesCurrent": 34_143.0,
                "EquitySecuritiesFvNi": 42_783.0,
            },
            76_926.0,
        ),
        (
            {
                **_current(8_395.145, 1_539.457, 528.237, 149.374),
                "PrepaidExpenseCurrent": 129.49,
                "CapitalizedContractCostNetCurrent": 197.502,
                "AvailableForSaleSecuritiesDebtSecurities": 5_980.575,
            },
            5_980.575,
        ),
        (
            {
                **_current(645.279, 287.239, 119.909, 14.86),
                "InventoryNet": 66.142,
                "AvailableForSaleSecuritiesDebtSecurities": 157.129,
                _IN_DEBT: 351.336,
            },
            157.129,
        ),
        ({**_current(6_728.0, 2_834.0, 2_657.0, 584.0), "Investments": 1_293.0}, 0.0),
        (
            {
                **_current(26_335.0, 7_661.0, 13_955.0, 4_718.0),
                "ShortTermInvestments": 17.0,
            },
            17.0,
        ),
    ],
    ids=[
        "NVIDIA July 2026",
        "Zoom July 2024",
        "Integrated Device Technology December 2018",
        "Discovery June 2021",
        "Comcast June 2026",
    ],
)
def test_securities_are_the_ones_current_assets_add_up_with(filed, held):
    """The name of the tag does not say whether they are current. The sum does.

    NVIDIA and Zoom tag theirs under no name that says so. The one name of
    Integrated Device Technology's that does also holds securities it counts as
    cash. Discovery's investments are not current: there is 653mm of room for them.
    Comcast's 17mm is, inside its other current assets, so the sum is no case
    against it.
    """
    fin = _statements_with_debt(filed)
    assert fin.short_term_investments == pytest.approx(held)


_LINE = "LongTermInvestments"
_OTHER_LONG = "OtherLongTermInvestments"
_LONG_SECURITIES = "MarketableSecuritiesNoncurrent"
_LONG_DEBT = "AvailableForSaleSecuritiesDebtSecuritiesNoncurrent"
_LONG_BEFORE_INTEREST = (
    "DebtSecuritiesAvailableForSaleExcludingAccruedInterestNoncurrent"
)
_ASSOCIATES = "EquityMethodInvestments"
_AFFILIATES = "InvestmentsInAffiliatesSubsidiariesAssociatesAndJointVentures"
_PRIVATE = "EquitySecuritiesWithoutReadilyDeterminableFairValueAmount"


def _non_current(total: float, current: float, property_: float, goodwill: float):
    """The lines that say how much room is left for investments."""
    return {
        "Assets": total,
        "AssetsCurrent": current,
        "PropertyPlantAndEquipmentNet": property_,
        "Goodwill": goodwill,
    }


@pytest.mark.parametrize(
    ("filed", "held"),
    [
        ({_LONG_SECURITIES: 84_118.0}, 84_118.0),
        ({_LINE: 36_348.0, _ASSOCIATES: 12_000.0, _PRIVATE: 12_400.0}, 36_348.0),
        ({_ASSOCIATES: 3_773.0, _PRIVATE: 3_812.0}, 7_585.0),
        ({_LONG_DEBT: 2_043.0, _OTHER_LONG: 2_073.0}, 4_116.0),
        ({_OTHER_LONG: 131_461.0, _PRIVATE: 124_259.0}, 131_461.0),
        ({_LINE: 248.0, _LONG_BEFORE_INTEREST: 248.0}, 248.0),
        ({_ASSOCIATES: -14.0}, 0.0),
        ({}, 0.0),
    ],
    ids=[
        "Apple June 2026",
        "Microsoft June 2026",
        "Uber June 2026",
        "ServiceNow June 2026",
        "Alphabet June 2026",
        "Intuit July 2026",
        "a stake below zero",
        "none",
    ],
)
def test_long_term_investments_are_the_most_one_way_of_splitting_them_gives(
    filed, held
):
    """A line for all of them, one for each kind, or amounts in a note.

    Microsoft's two stakes are parts of its line. Uber has no line, and its two add.
    ServiceNow shows its securities and its stakes on a line each. Alphabet's shares
    in private companies are most of its line, and Intuit's line is its securities.
    """
    fin = _statements_with_debt(filed)
    assert fin.long_term_investments == pytest.approx(held)


@pytest.mark.parametrize(
    ("filed", "held"),
    [
        (
            {
                **_non_current(6_938.384, 1_591.311, 2_608.438, 369.596),
                _LINE: 2_551.367,
                _AFFILIATES: 347.71,
            },
            347.71,
        ),
        (
            {
                **_non_current(23_988.0, 8_658.0, 1_641.0, 153.0),
                "IntangibleAssetsNetExcludingGoodwill": 82.0,
                _LONG_SECURITIES: 10_355.0,
                _ASSOCIATES: 1_312.0,
                _PRIVATE: 7_985.0,
            },
            11_667.0,
        ),
    ],
    ids=["U.S. Cellular September 2015", "Uber December 2018"],
)
def test_long_term_investments_fit_beside_the_other_non_current_assets(filed, held):
    """U.S. Cellular's line takes in its licences and goodwill, and has no room.

    Nor has the sum of Uber's three: its shares in private companies, 7,985mm, were
    inside the 10,355mm line. The most that does fit is what each balance sheet shows.
    """
    fin = _statements_with_debt(filed)
    assert fin.long_term_investments == pytest.approx(held)


def test_long_term_investments_name_every_tag_they_were_added_from():
    fin = _statements_with_debt({_ASSOCIATES: 3_773.0, _PRIVATE: 3_812.0})
    source = fin.provenance["long-term investments"]
    assert source.tag == f"{_ASSOCIATES} + {_PRIVATE}"
    assert source.periods == ["2026-06-30"]
    assert source.filed == "2026-07-31"


def _tie_out(fin: Financials) -> list[str]:
    return [w for w in fin.warnings if w.startswith("Balance-sheet tie-out")]


def test_current_assets_under_a_line_that_is_read_are_not_unexplained():
    """Verizon was told 95% of its current assets might be securities.

    Its lines for June 2026 are cash, receivables, inventory and prepaid expense,
    and they make the 37,571mm exactly.
    """
    fin = _statements_with_debt(
        {
            "AssetsCurrent": 37_571.0,
            "CashAndCashEquivalentsAtCarryingValue": 1_752.0,
            "AccountsNotesAndLoansReceivableNetCurrent": 26_486.0,
            "InventoryNet": 2_036.0,
            "PrepaidExpenseAndOtherAssetsCurrent": 7_297.0,
        }
    )
    assert not _tie_out(fin)


def test_current_assets_under_no_line_that_is_read_are_reported():
    """PayPal holds customers' money under a tag of its own."""
    fin = _statements_with_debt(
        {
            **_current(59_995.0, 6_977.0, 843.0, 1_779.0),
            "NotesAndLoansReceivableNetCurrent": 6_705.0,
            "ShortTermInvestments": 2_365.0,
        }
    )
    (warning,) = _tie_out(fin)
    assert "at least 41,326mm of current assets (69%)" in warning


def test_absent_concept_defaults_to_zero_and_says_so(ddog):
    """Datadog has no non-controlling interest, and zero is the right reading."""
    assert ddog.nci == 0.0
    assert ddog.provenance["non-controlling interest"].method == "absent, defaulted"


def test_non_controlling_interest_is_picked_up_where_it_exists(crwd):
    assert crwd.nci == pytest.approx(37.8, rel=1e-2)


def test_missing_required_concept_raises_naming_the_tags():
    facts = load_facts("DDOG")
    with pytest.raises(MissingDataError) as exc:
        facts.resolve_ttm("invented", ["NotARealTag", "AlsoNotReal"], date(2026, 6, 30))
    assert "NotARealTag" in str(exc.value)
    assert "invented" in str(exc.value)


# --------------------------------------------------------------------------- #
# fiscal year boundaries and splits
# --------------------------------------------------------------------------- #


def test_ttm_crosses_a_january_fiscal_year_end(mdb):
    """MongoDB's year ends 31 January, so its TTM spans two fiscal years."""
    assert mdb.as_of == date(2026, 7, 31)
    assert mdb.revenue == pytest.approx(2782.8, rel=1e-3)
    periods = mdb.provenance["revenue"].periods
    assert any(p.startswith("2025-") for p in periods)
    assert any(p.startswith("2026-") for p in periods)


def test_stock_split_is_detected_and_restated(crwd):
    """CrowdStrike split four-for-one in mid-2026.

    Periods filed before the split keep pre-split share counts in companyfacts
    forever. Mixing them across the TTM window gives roughly 271mm shares
    against a true post-split 1,023mm.
    """
    facts = load_facts("CRWD")
    splits = facts._split_factors()
    assert len(splits) == 1
    when, factor = splits[0]
    assert factor == pytest.approx(4.0)
    assert when == date(2026, 8, 27)
    assert crwd.diluted_shares == pytest.approx(1022.8, rel=1e-3)


def test_no_split_is_invented_where_none_happened(ddog, mdb, zs):
    for fin in (ddog, mdb, zs):
        assert not any("split" in w for w in fin.warnings)


def test_split_warning_reaches_the_user(crwd):
    assert any("4-for-1 share split" in w for w in crwd.warnings)


def test_a_diluted_count_no_filed_period_supports_is_rebuilt_from_basic():
    """Datadog lost money over nine months of 2023 and made it over the year.

    So its nine-month diluted count is its basic count, 322.39mm, and its annual
    one is 350.29mm, and the fourth quarter recovered as their difference
    carried the year's dilution, an average of 433mm over the quarter. The
    trailing count at 2024-09-30 came to 376.37mm against 333.30mm basic, where
    no period the filer reported diluted by more than 26.26mm.
    """
    fin = build_financials("DDOG", facts=load_facts("DDOG", knowledge_date=date(2024, 11, 15)))
    assert fin.as_of == date(2024, 9, 30)
    assert fin.basic_shares == pytest.approx(333.30, abs=0.005)
    # The basic average plus the 22.55mm the filer reported for 2024 to date.
    assert fin.diluted_shares == pytest.approx(333.30 + (357.330 - 334.778), abs=0.005)
    assert fin.provenance["diluted shares"].periods[-1] == "2024-01-01..2024-09-30"
    assert any(
        w.startswith("Diluted shares: tiling the trailing year from filed diluted averages "
                     "gave 376.37mm, outside the 333.30mm to 359.56mm")
        for w in fin.warnings
    )


def test_a_diluted_count_below_the_basic_one_is_rebuilt():
    """CrowdStrike's fiscal 2025 diluted count is its basic one, after a loss.

    Its nine months to October 2024 were profitable and diluted, so the fourth
    quarter recovered as the difference fell below basic, and so did the
    trailing count at 2025-04-30: 977.25mm against 984.92mm.
    """
    fin = build_financials("CRWD", facts=load_facts("CRWD", knowledge_date=date(2025, 8, 20)))
    assert fin.as_of == date(2025, 4, 30)
    assert fin.diluted_shares == pytest.approx(fin.basic_shares) == pytest.approx(984.92, abs=0.005)
    assert any("gave 977.25mm, outside the 984.92mm to " in w for w in fin.warnings)


# Basic shares in millions, as filed.
BASIC_COUNTS = {
    "Salesforce to July 2026, whose 10-Q gives the quarter": (
        [
            ("2025-02-01", "2025-07-31", 958.0),
            ("2025-02-01", "2026-01-31", 950.0),
            ("2026-02-01", "2026-07-31", 844.0),
            ("2026-05-01", "2026-07-31", 820.0),
        ],
        820.0,
    ),
    "Palo Alto to July 2026, whose 10-K gives the year alone": (
        [("2025-08-01", "2026-04-30", 729.0), ("2025-08-01", "2026-07-31", 749.0)],
        (749.0 * 365 - 729.0 * 273) / 92,
    ),
    "a year with no quarter to be had from it": (
        [("2025-08-01", "2026-07-31", 749.0)],
        None,
    ),
}


@pytest.mark.parametrize("case", BASIC_COUNTS)
def test_the_latest_quarters_own_share_count_is_read(case):
    rows, quarter = BASIC_COUNTS[case]
    tag = "WeightedAverageNumberOfSharesOutstandingBasic"
    read = _reader({tag: [(a, b, n * 1e6) for a, b, n in rows]}, date(2026, 7, 31))
    assert _latest_basic_shares(read) == (quarter and pytest.approx(quarter))


def test_the_statements_carry_the_latest_quarters_share_count(ddog):
    """Datadog's basic count is 3.9mm above the average its year is struck on."""
    assert ddog.basic_shares == pytest.approx(352.33, abs=0.005)
    assert ddog.latest_basic_shares == pytest.approx(356.253)
    assert ddog.count_drift == pytest.approx((356.253 - 352.33) / 366.9, abs=1e-4)
    assert replace(ddog, latest_basic_shares=None).count_drift is None


def test_a_diluted_count_the_filed_periods_support_is_kept(ddog):
    assert ddog.provenance["diluted shares"].tag == "WeightedAverageNumberOfDilutedSharesOutstanding"
    assert not any(w.startswith("Diluted shares") for w in ddog.warnings)


# --------------------------------------------------------------------------- #
# derived measures and controls
# --------------------------------------------------------------------------- #


def test_ebitda_is_ebit_plus_da(ddog):
    assert ddog.ebitda == pytest.approx(ddog.ebit + ddog.da)
    assert ddog.ebitda == pytest.approx(85.4, rel=1e-2)


def test_the_larger_of_two_totals_for_one_year_is_the_charge(ddog):
    """Datadog gives 62.0mm for its property and software and 69.1mm for everything.

    The 7.0mm between them is the amortisation of what it bought in acquisitions.
    """
    part, bought = (
        _trailing(ddog, tag)
        for tag in (
            "DepreciationDepletionAndAmortization",
            "AmortizationOfIntangibleAssets",
        )
    )
    assert (part, bought) == pytest.approx((62.0, 7.0), abs=0.1)
    assert ddog.da == pytest.approx(part + bought, abs=0.1)
    assert ddog.provenance["D&A"].tag == "DepreciationAndAmortization"


def test_ebitda_is_none_when_da_cannot_be_built(crwd):
    """CrowdStrike publishes no combined D&A covering the TTM window.

    EBITDA is then unavailable, and saying so is the only honest option. The
    comps table flags the peer rather than dropping it.
    """
    assert crwd.da is None
    assert crwd.ebitda is None


def test_ebitdar_adds_back_operating_lease_cost(ddog):
    assert ddog.ebitdar == pytest.approx(ddog.ebitda + ddog.operating_lease_cost)


def test_effective_tax_rate_is_withheld_when_not_meaningful(zs):
    """A pre-tax loss produces a rate that describes valuation allowances."""
    assert zs.pretax_income < 0
    assert zs.effective_tax_rate is None


def test_working_capital_excludes_cash_and_investments(ddog):
    nwc = ddog.net_working_capital
    assert nwc == pytest.approx(
        ddog.current_assets
        - ddog.cash
        - ddog.short_term_investments
        - ddog.current_liabilities
    )


def _at(fin, tag):
    """A tag's balance at the filer's balance-sheet date, USD millions, zero if absent."""
    value, _ = load_facts(fin.ticker).resolve_instant(tag, [tag], fin.as_of, required=False)
    return (value or 0.0) / 1e6


def _trailing(fin, tag):
    """A tag's trailing year at the filer's balance-sheet date, USD millions."""
    value, _ = load_facts(fin.ticker).resolve_ttm(tag, [tag], fin.as_of)
    return value / 1e6


def test_operating_working_capital_takes_the_financing_back_out(ddog, mdb, vz):
    """Current debt, notes and leases are borrowing, and already debt in the bridge.

    Verizon is the case that matters. 26,618mm of its current liabilities is debt
    and lease falling due within the year, and left in, it makes working capital
    read as minus a fifth of revenue for a business that runs on close to none.
    Its current debt line carries the finance leases inside it, so they are not
    taken out a second time.
    """
    assert vz.current_financing == pytest.approx(
        _at(vz, "LongTermDebtCurrent") + _at(vz, "OperatingLeaseLiabilityCurrent")
    )
    assert vz.net_working_capital < -0.15 * vz.revenue
    assert abs(vz.operating_working_capital) < 0.01 * vz.revenue

    # No straight debt: the convertible notes and the lease are the financing.
    assert ddog.current_financing == pytest.approx(
        _at(ddog, "ConvertibleNotesPayableCurrent") + _at(ddog, "OperatingLeaseLiabilityCurrent")
    )
    # Finance leases beside operating ones, neither inside a debt line.
    assert mdb.current_financing == pytest.approx(
        _at(mdb, "OperatingLeaseLiabilityCurrent") + _at(mdb, "FinanceLeaseLiabilityCurrent")
    )
    for fin in (ddog, mdb, vz):
        assert fin.operating_working_capital == pytest.approx(
            fin.net_working_capital + fin.current_financing
        )


def test_operating_working_capital_names_the_tags_it_was_built_from(ddog, vz):
    rows = {r["concept"]: r for r in vz.provenance_rows()}
    row = rows["operating working capital"]
    assert row["tag"] == (
        "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue - LiabilitiesCurrent"
        " + LongTermDebtCurrent + OperatingLeaseLiabilityCurrent"
    )
    assert row["method"].startswith("derived:")
    assert f"{vz.current_financing:,.1f}mm" in row["note"]
    assert row["period"] == rows["current assets"]["period"]
    # A leg that adds nothing is not named: Datadog's notes are not current.
    tag = {r["concept"]: r for r in ddog.provenance_rows()}["operating working capital"]["tag"]
    # Cash and short-term investments are named because they come out.
    assert tag == (
        "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue"
        " - AvailableForSaleSecuritiesDebtSecuritiesCurrent - LiabilitiesCurrent"
        " + OperatingLeaseLiabilityCurrent"
    )


def test_a_debt_total_with_no_split_leaves_working_capital_unread():
    """A total off one concept says nothing about what falls due within the year."""
    assert _DebtLadder(total=5_000.0, combined_tag="DebtLongtermAndShorttermCombinedAmount").current_or_none is None
    assert _DebtLadder(total=0.0, combined_tag="DebtLongtermAndShorttermCombinedAmount").current_or_none == 0.0
    split = _DebtLadder(
        5_000.0, 800.0, "LongTermDebtNoncurrent", "LongTermDebtCurrent"
    )
    assert split.current_or_none == 800.0


def test_eps_tie_out_control_is_silent_on_clean_data(ddog, mdb, zs):
    for fin in (ddog, mdb, zs):
        assert not any("EPS tie-out" in w for w in fin.warnings)


def test_a_refusal_lists_the_tags_it_tried_in_the_number_it_tried():
    """One tag tried was announced as "us-gaap tags tried (in order)"."""
    one = MissingDataError(
        "revenue", ticker="ABC", tags_tried=["Revenues"], period="as of 2026-06-30"
    )
    assert str(one) == (
        "could not source 'revenue' for ABC as of 2026-06-30\n"
        "  us-gaap tag tried: Revenues"
    )
    two = MissingDataError("revenue", tags_tried=["Revenues", "SalesRevenueNet"])
    assert str(two) == (
        "could not source 'revenue'\n"
        "  us-gaap tags tried (in order): Revenues, SalesRevenueNet"
    )


def test_the_eps_tie_out_quotes_both_figures_in_dollars(ddog):
    """A share count a tenth of the true one makes EPS ten times the filed
    figure, and the warning set the two side by side as bare numbers."""
    warnings: list[str] = []
    short = replace(ddog, diluted_shares=ddog.diluted_shares / 10)
    _run_controls(short, load_facts("DDOG"), ddog.as_of, warnings)
    line = next(w for w in warnings if w.startswith("EPS tie-out"))
    assert re.match(
        r"EPS tie-out: net income over diluted shares gives \$\d+\.\d\d, against "
        r"\$\d+\.\d\d summed from the filings\.",
        line,
    ), line


_BASIC = "NetIncomeLossAvailableToCommonStockholdersBasic"
_DILUTED = "NetIncomeLossAvailableToCommonStockholdersDiluted"


@pytest.mark.parametrize(
    "net_income, basic, diluted, shares, eps, common",
    [
        # 111.2mm of dividends on its preferred stock.
        pytest.param(478.4, 367.2, None, 548.0, 0.68, 367.2, id="Microchip"),
        # What it may have to pay for stakes in its subsidiaries went up.
        pytest.param(134.7, -258.0, -258.0, 232.4, -1.11, -258.0, id="Live Nation"),
        # Net income is only filed with the loss of its minority holders in it.
        pytest.param(
            1_696.7, 1_765.8, 1_765.8, 462.8, 3.82, 1_765.8, id="American Tower"
        ),
        # A share for unvested stock is taken out of the basic figure alone.
        pytest.param(2_230.5, 2_195.8, 2_270.1, 697.3, 3.26, None, id="Super Micro"),
        # The interest its convertible notes would save is added to this one.
        pytest.param(209.3, None, 226.1, 122.9, 1.86, None, id="Etsy"),
        pytest.param(478.4, 367.2, None, 548.0, None, None, id="no EPS to judge by"),
    ],
)
def test_the_filed_eps_says_what_the_common_holders_earned(
    net_income, basic, diluted, shares, eps, common
):
    year = ("2025-07-01", "2026-06-30")
    filed = {_BASIC: basic, _DILUTED: diluted}
    flows = {tag: [(*year, v * 1e6)] for tag, v in filed.items() if v is not None}
    if eps is not None:
        flows["EarningsPerShareDiluted"] = [(*year, eps)]
    read = _reader(flows, date(2026, 6, 30))
    assert _net_income_to_common(read, net_income, shares) == (
        None if common is None else pytest.approx(common)
    )
    assert ("net income to common" in read.provenance) == (common is not None)


def test_eps_ties_out_for_a_filer_with_preferred_dividends():
    """Microchip's 0.87 a share against the 0.68 filed was put down to a mixed share
    count. The count was right, and a quarter of the income was the preferred's."""
    payload = copy.deepcopy(load_payload("DDOG"))
    gaap = payload["facts"]["us-gaap"]
    gaap[_BASIC] = copy.deepcopy(gaap["NetIncomeLoss"])
    for tag in (_BASIC, "EarningsPerShareDiluted"):
        for rows in gaap[tag]["units"].values():
            for row in rows:
                row["val"] *= 0.6
    fin = build_financials("DDOG", facts=CompanyFacts(payload, "DDOG"))
    assert fin.net_income_to_common == pytest.approx(0.6 * fin.net_income)
    assert fin.common_earnings == fin.net_income_to_common
    assert not any("EPS tie-out" in w for w in fin.warnings)


def test_all_of_net_income_is_the_common_holders_where_nothing_goes_ahead(ddog):
    assert ddog.net_income_to_common is None
    assert ddog.common_earnings == ddog.net_income


def test_provenance_records_every_reported_line(ddog):
    rows = {r["concept"]: r for r in ddog.provenance_rows()}
    assert rows["revenue"]["tag"] == (
        "RevenueFromContractWithCustomerExcludingAssessedTax"
    )
    assert rows["revenue"]["form"]
    assert rows["revenue"]["filed"]
    assert "diluted shares" in rows


def test_build_is_deterministic():
    a = build_financials("DDOG", facts=load_facts("DDOG"))
    b = build_financials("DDOG", facts=load_facts("DDOG"))
    assert a.revenue == b.revenue
    assert a.diluted_shares == b.diluted_shares
    assert a.ebit == b.ebit


def test_audited_report_beats_a_later_proxy():
    """A proxy summarises the financials; it does not restate them.

    CrowdStrike's fiscal 2024 net income is 72.2mm in the 10-K that restated it
    and 73.4mm in the proxy filed six weeks later. Taking the latest filing
    regardless of form would swap the audited figure for a summary of it.
    """
    facts = load_facts("CRWD")
    annual = {
        (f.start, f.end): f
        for f in facts.facts("NetIncomeLoss")
        if f.start and 350 <= f.days <= 380
    }
    fy2024 = annual[(date(2023, 2, 1), date(2024, 1, 31))]
    assert fy2024.form == "10-K"
    assert fy2024.val / 1e6 == pytest.approx(72.2, rel=1e-2)

    # Every annual net income must come from a periodic report, never a proxy.
    assert all(f.form.startswith(("10-K", "10-Q")) for f in annual.values())


def test_latest_periodic_report_still_wins_within_its_class():
    """Genuine restatements between two 10-Ks must be picked up.

    The same CrowdStrike year reads 89.3mm in the 10-K filed in 2024 and 72.2mm
    in the one filed in 2026. Form class decides first, filing date second.
    """
    facts = load_facts("CRWD")
    fy2024 = next(
        f
        for f in facts.facts("NetIncomeLoss")
        if f.start == date(2023, 2, 1) and f.end == date(2024, 1, 31)
    )
    assert fy2024.filed == date(2026, 3, 5)
    assert fy2024.val / 1e6 == pytest.approx(72.2, rel=1e-2)


# --------------------------------------------------------------------------- #
# point-in-time knowledge
# --------------------------------------------------------------------------- #


def test_knowledge_date_hides_facts_filed_later():
    """A valuation dated in the past may only see what was filed by then.

    Without this every historical run quietly reads restatements, later
    comparatives and split adjustments that nobody could have seen at the time,
    and a backtest built on it measures hindsight rather than the model.

    Datadog's June 2026 quarter was filed on 2026-08-06. As of 1 March 2026 the
    newest revenue period knowable is the December 2025 year end, from the 10-K
    filed on 2026-02-18.
    """
    tag = "RevenueFromContractWithCustomerExcludingAssessedTax"

    full = load_facts("DDOG")
    past = load_facts("DDOG", knowledge_date=date(2026, 3, 1))

    latest = lambda c: max(f.end for f in c.facts(tag) if not f.is_instant)
    assert latest(full) == date(2026, 6, 30)
    assert latest(past) == date(2025, 12, 31)
    assert all(f.filed <= date(2026, 3, 1) for f in past.facts(tag))


def test_knowledge_date_falls_back_to_the_filing_of_record():
    """Hiding a later restatement must expose the earlier figure, not a gap.

    CrowdStrike's fiscal 2024 net income reads 89.3mm in the 10-K filed in 2024
    and 72.2mm in the one filed in 2026. An analyst working in 2025 saw the
    first. Filtering only after deduplication would have let the 2026 filing win
    selection and then be dropped, losing the period altogether.
    """
    period = (date(2023, 2, 1), date(2024, 1, 31))

    then = load_facts("CRWD", knowledge_date=date(2025, 6, 30))
    fact = next(
        f for f in then.facts("NetIncomeLoss")
        if (f.start, f.end) == period
    )
    assert fact.val / 1e6 == pytest.approx(89.3, rel=1e-2)
    assert fact.filed <= date(2025, 6, 30)


def test_a_point_in_time_statement_is_internally_consistent():
    """The whole statement moves back together, not just one line."""
    fin = build_financials(
        "DDOG", facts=load_facts("DDOG", knowledge_date=date(2026, 3, 1))
    )
    assert fin.as_of == date(2025, 12, 31)
    assert fin.revenue == pytest.approx(3427.2, rel=1e-3)   # FY2025 as filed
    for p in fin.provenance.values():
        if p.filed and p.filed != "-":
            assert p.filed <= "2026-03-01"


# --------------------------------------------------------------------------- #
# dimensioned facts from the filing instance
# --------------------------------------------------------------------------- #


_INSTANCE = b"""<?xml version="1.0" encoding="UTF-8"?>
<xbrl xmlns="http://www.xbrl.org/2003/instance"
      xmlns:xbrldi="http://xbrl.org/2006/xbrldi"
      xmlns:us-gaap="http://fasb.org/us-gaap/2024"
      xmlns:dei="http://xbrl.sec.gov/dei/2024">
  <context id="cA">
    <entity><identifier scheme="x">1</identifier>
      <segment><xbrldi:explicitMember dimension="us-gaap:StatementClassOfStockAxis">us-gaap:CommonClassAMember</xbrldi:explicitMember></segment>
    </entity>
    <period><instant>2026-06-30</instant></period>
  </context>
  <context id="cB">
    <entity><identifier scheme="x">1</identifier>
      <segment><xbrldi:explicitMember dimension="us-gaap:StatementClassOfStockAxis">us-gaap:CommonClassBMember</xbrldi:explicitMember></segment>
    </entity>
    <period><instant>2026-06-30</instant></period>
  </context>
  <context id="cPlain">
    <entity><identifier scheme="x">1</identifier></entity>
    <period><startDate>2026-01-01</startDate><endDate>2026-06-30</endDate></period>
  </context>
  <unit id="shares"><measure>xbrli:shares</measure></unit>
  <unit id="usdPerShare"><measure>iso4217:USD</measure><measure>xbrli:shares</measure></unit>
  <dei:EntityCommonStockSharesOutstanding contextRef="cA" unitRef="shares">334904614</dei:EntityCommonStockSharesOutstanding>
  <dei:EntityCommonStockSharesOutstanding contextRef="cB" unitRef="shares">24170410</dei:EntityCommonStockSharesOutstanding>
  <us-gaap:ShareBasedCompensationArrangementByShareBasedPaymentAwardOptionsOutstandingNumber contextRef="cPlain" unitRef="shares">3474619</us-gaap:ShareBasedCompensationArrangementByShareBasedPaymentAwardOptionsOutstandingNumber>
  <us-gaap:NotANumber contextRef="cPlain">n/a</us-gaap:NotANumber>
</xbrl>
"""


def test_instance_parsing_recovers_dimensioned_facts():
    """companyfacts publishes only undimensioned facts, so this is the way in.

    A dual-class issuer reports shares outstanding once per class, and both
    vanish from companyfacts. Summing them is the only route to a point-in-time
    share count for Datadog, Alphabet or any other multi-class filer.
    """
    facts = parse_instance(_INSTANCE)
    shares = [f for f in facts if f.tag == "EntityCommonStockSharesOutstanding"]

    assert len(shares) == 2
    assert sum(f.value for f in shares) == pytest.approx(359_075_024)
    assert {f.axis("StatementClassOfStockAxis").split(":")[-1] for f in shares} == {
        "CommonClassAMember",
        "CommonClassBMember",
    }
    assert all(f.is_instant and f.end == date(2026, 6, 30) for f in shares)


def test_instance_parsing_keeps_duration_and_skips_non_numeric():
    """Durations survive with both endpoints; unparseable values are dropped.

    Coercing a non-numeric fact to zero would put a fabricated figure into a
    share count, which is the one thing this engine does not do.
    """
    facts = parse_instance(_INSTANCE)
    options = next(f for f in facts if "OptionsOutstandingNumber" in f.tag)

    assert options.value == pytest.approx(3_474_619)
    assert options.start == date(2026, 1, 1) and options.end == date(2026, 6, 30)
    assert not options.is_instant
    assert options.unit == "shares"
    assert not any(f.tag == "NotANumber" for f in facts)


# A minimal fact set for testing the balance-sheet ladders in isolation. Four
# discrete quarters tile the trailing twelve months exactly, so the income
# statement resolves without argument and the assertion is only ever about the
# balance-sheet concept the test passed in.
_QUARTERS = (
    ("2025-07-01", "2025-09-30"),
    ("2025-10-01", "2025-12-31"),
    ("2026-01-01", "2026-03-31"),
    ("2026-04-01", "2026-06-30"),
)


def _facts_with_debt(balances: dict[str, list[tuple[str, float]]]) -> CompanyFacts:
    def flow(value: float, unit: str = "USD") -> dict:
        return {
            "units": {
                unit: [
                    {
                        "start": start,
                        "end": end,
                        "val": value,
                        "form": "10-Q",
                        "filed": "2026-07-31",
                        "fy": 2026,
                        "fp": "Q2",
                    }
                    for start, end in _QUARTERS
                ]
            }
        }

    units: dict[str, dict] = {
        "Revenues": flow(2_500e6),
        "OperatingIncomeLoss": flow(250e6),
        "NetIncomeLoss": flow(200e6),
        "WeightedAverageNumberOfDilutedSharesOutstanding": flow(1_000e6, "shares"),
        "CashAndCashEquivalentsAtCarryingValue": {
            "units": {
                "USD": [
                    {
                        "end": "2026-06-30",
                        "val": 1_000e6,
                        "form": "10-Q",
                        "filed": "2026-07-31",
                    }
                ]
            }
        },
    }
    for concept, rows in balances.items():
        units[concept] = {
            "units": {
                "USD": [
                    {"end": end, "val": val, "form": "10-Q", "filed": "2026-07-31"}
                    for end, val in rows
                ]
            }
        }
    return CompanyFacts(
        {"cik": 1, "entityName": "Test Filer", "facts": {"us-gaap": units}}, "TEST"
    )


def _statements_with_debt(balances: dict[str, float]) -> Financials:
    """The statements of a filer owing these amounts, in millions, at one date."""
    rows = {tag: [("2026-06-30", mm * 1e6)] for tag, mm in balances.items()}
    return build_financials("TEST", facts=_facts_with_debt(rows))


# --------------------------------------------------------------------------- #
# the debt ladder
#
# The worst failure this engine is capable of, because it is the only one that
# prints a wrong number instead of refusing. Verizon's Q2 2026 balance sheet
# (accession 0000732712-26-000046, R5.htm) reads:
#
#     Debt maturing within one year        21,783     LongTermDebtCurrent
#     Long-term debt                      143,448     LongTermDebtAndCapitalLeaseObligations
#     Cash and cash equivalents             1,752
#
# The old ladder held LongTermDebtNoncurrent, LongTermNotesPayable,
# SecuredDebtNoncurrent and NotesPayableNoncurrent for the long-term line.
# Verizon stopped using the first in 2013 and has never used the other three, so
# the ladder resolved NOTHING, the bridge printed 21,783mm of debt, and
# enterprise value came out at 231,813mm against 375,261mm.
# --------------------------------------------------------------------------- #


def test_long_term_debt_is_read_from_the_debt_and_leases_concept(vz):
    """The fix, against the face of the filing.

    143,448 plus 21,783 is 165,231, which is the sum of the two debt lines on
    Verizon's balance sheet to the dollar.
    """
    assert vz.as_of == date(2026, 6, 30)
    assert vz.straight_debt == pytest.approx(165_231.0)
    assert "LongTermDebtAndCapitalLeaseObligations" in vz.debt_basis
    assert "LongTermDebtCurrent" in vz.debt_basis


def test_the_thirteen_year_old_tag_is_not_what_resolved(vz):
    """The stale value is present in the fixture and is not the answer.

    LongTermDebtNoncurrent sits first in the ladder and carries 89,658mm dated
    2013-12-31. Resolving it would have been worse than resolving nothing, and
    the point of keeping it in the fixture is that the ladder has to walk past it
    every time.
    """
    stale = [f for f in load_facts("VZ").facts("LongTermDebtNoncurrent") if f.is_instant]
    assert stale[-1].end == date(2013, 12, 31)
    assert stale[-1].val == pytest.approx(89_658e6)
    assert vz.provenance["long-term debt"].tag == "LongTermDebtAndCapitalLeaseObligations"


def test_the_bridge_says_what_is_inside_the_debt_figure(vz):
    """A number nobody can trace is the thing this engine refuses to print.

    Verizon's debt concept bundles finance leases with borrowings, so the figure
    is not comparable with a filer who reports the two separately unless the
    difference is stated.
    """
    assert "finance leases inside it" in vz.debt_basis


def test_a_finance_lease_inside_the_debt_concept_is_not_added_twice():
    """The double count the old ladder could not have hit, because it read zero.

    Verizon at 2025-12-31 reports LongTermDebtAndCapitalLeaseObligations
    139,532mm, DebtCurrent 18,618mm, FinanceLeaseLiabilityNoncurrent 1,568mm and
    FinanceLeaseLiabilityCurrent 943mm. Its own fair-value note gives debt
    EXCLUDING capital leases as 155,639mm, and 139,532 + 18,618 - 155,639 is
    2,511, exactly the two lease figures. They are the same obligation twice, so
    the bridge takes the debt line and suppresses the lease line, and the total
    lands on the 158,150mm Verizon tags as its own combined debt.
    """
    facts = load_facts("VZ", knowledge_date=date(2026, 3, 1))
    fin = build_financials("VZ", facts=facts)

    assert fin.as_of == date(2025, 12, 31)
    assert fin.straight_debt == pytest.approx(158_150.0)
    assert fin.finance_lease_inside_debt == pytest.approx(2_511.0)
    assert fin.finance_lease_liability == 0.0
    assert any("inside the debt figure" in w for w in fin.warnings)


def test_a_separately_presented_finance_lease_is_still_added(mdb):
    """The other camp, and the reason the suppression is not unconditional.

    MongoDB reports finance leases under their own concepts and its debt under
    none, so there is nothing to suppress and the lease stands on its own line.
    Oracle is the same shape at scale: DebtCurrent for borrowings and the finance
    lease in other liabilities, with the lease note's extensible enumeration
    saying so.
    """
    assert mdb.finance_lease_liability > 0
    assert mdb.finance_lease_inside_debt == 0.0


def test_a_combined_tag_is_never_added_to_its_own_components():
    """Three concepts describing the same balance, summed, is twice the debt.

    Verizon at 2025-12-31 publishes the non-current line, the current line and
    LongTermDebtAndCapitalLeaseObligationsIncludingCurrentMaturities at
    157,709mm, which is the first two together. The resolution takes the split
    and never reaches the combined ladder.
    """
    facts = load_facts("VZ", knowledge_date=date(2026, 3, 1))
    combined = [
        f
        for f in facts.facts("LongTermDebtAndCapitalLeaseObligationsIncludingCurrentMaturities")
        if f.is_instant and f.end == date(2025, 12, 31)
    ]
    assert combined and combined[-1].val == pytest.approx(157_709e6)

    fin = build_financials("VZ", facts=facts)
    assert "total debt" not in fin.provenance, "the combined ladder was consulted"
    assert fin.straight_debt == pytest.approx(158_150.0)


def test_the_current_leg_alone_no_longer_passes_for_a_debt_figure():
    """The exact mechanism of the Verizon bug, on a synthetic filer.

    A long-term line the ladder cannot reach and a current line it can used to
    return the current line, silently. Now the combined figure is preferred
    where it is larger, and it replaces the split rather than joining it.
    """
    facts = _facts_with_debt(
        {
            "LongTermDebtCurrent": [("2026-06-30", 2_000e6)],
            "DebtLongtermAndShorttermCombinedAmount": [("2026-06-30", 30_000e6)],
        }
    )
    fin = build_financials("TEST", facts=facts)
    assert fin.straight_debt == pytest.approx(30_000.0)
    assert fin.debt_basis == "DebtLongtermAndShorttermCombinedAmount"


def test_a_total_by_definition_concept_is_not_added_to_a_current_leg():
    """Western Digital's shape, where the obvious reading doubles the debt.

    LongTermDebtNoncurrent is an explicit zero, LongTermDebtCurrent is 1,052mm
    and LongTermDebt is 1,052mm. Reading LongTermDebt as a non-current line and
    adding the current one reports 2,104mm against 1,052mm on the balance sheet.
    The explicit zero is the filer saying it has no non-current debt, and that is
    what settles it.
    """
    facts = _facts_with_debt(
        {
            "LongTermDebtNoncurrent": [("2026-06-30", 0.0)],
            "LongTermDebtCurrent": [("2026-06-30", 1_052e6)],
            "LongTermDebt": [("2026-06-30", 1_052e6)],
        }
    )
    fin = build_financials("TEST", facts=facts)
    assert fin.straight_debt == pytest.approx(1_052.0)


def test_a_non_current_line_tagged_long_term_debt_still_takes_its_current_leg():
    """Qualcomm's shape, which is the opposite reading of the same concept.

    Its balance sheet tags the non-current line LongTermDebt at 12,781mm with
    2,489mm of short-term debt above it, and there is no explicit non-current
    zero, so the two are different lines and add.
    """
    facts = _facts_with_debt(
        {
            "LongTermDebt": [("2026-06-30", 12_781e6)],
            "DebtCurrent": [("2026-06-30", 2_489e6)],
        }
    )
    fin = build_financials("TEST", facts=facts)
    assert fin.straight_debt == pytest.approx(15_270.0)


_MATURING = "LongTermDebtMaturitiesRepaymentsOfPrincipal"


@pytest.mark.parametrize(
    ("filed", "owed", "due"),
    [
        (
            {
                "LongTermDebt": 5_820.0,
                "LongTermDebtCurrent": 5_782.0,
                "Liabilities": 21_790.0,
                "LiabilitiesCurrent": 7_151.0,
                "LiabilitiesSubjectToCompromise": 11_570.0,
            },
            5_820.0,
            5_782.0,
        ),
        ({"LongTermDebt": 47.076, "LongTermDebtCurrent": 47.076}, 47.076, 47.076),
        (
            {
                "LongTermDebt": 242.414,
                "LongTermNotesPayable": 218.786,
                "NotesPayableCurrent": 23.628,
                _MATURING + "InNextTwelveMonths": 25.5,
                _MATURING + "InYearTwo": 63.0,
                _MATURING + "InYearThree": 157.5,
            },
            242.414,
            23.628,
        ),
        (
            {
                "LongTermDebt": 2_300.0,
                "LongTermNotesPayable": 1_986.0,
                "NotesPayableCurrent": 300.0,
                _MATURING + "InNextTwelveMonths": 300.0,
                _MATURING + "InYearThree": 500.0,
            },
            2_300.0,
            300.0,
        ),
        (
            {
                "LongTermDebt": 15_334.0,
                "LongTermDebtCurrent": 1_199.0,
                "Liabilities": 21_533.0,
                "LiabilitiesCurrent": 3_349.0,
                _MATURING + "InNextTwelveMonths": 1_205.0,
                _MATURING + "InYearTwo": 1_305.0,
                _MATURING + "InYearThree": 1_648.0,
                _MATURING + "InYearFour": 1_385.0,
                _MATURING + "InYearFive": 1_315.0,
                _MATURING + "AfterYearFive": 8_476.0,
            },
            15_334.0,
            1_199.0,
        ),
        (
            {
                "LongTermDebt": 5_881.372,
                "LongTermDebtCurrent": 749.984,
                "Liabilities": 12_122.023,
                "LiabilitiesCurrent": 4_798.214,
            },
            6_631.356,
            749.984,
        ),
        (
            {
                "LongTermDebt": 9_272.9,
                "ShortTermBorrowings": 62.0,
                _MATURING + "InNextTwelveMonths": 1_400.0,
                _MATURING + "InYearTwo": 588.7,
                _MATURING + "InYearThree": 500.0,
                _MATURING + "InYearFive": 1_850.0,
                _MATURING + "AfterYearFive": 4_934.2,
            },
            9_334.9,
            62.0,
        ),
    ],
    ids=[
        "Frontier 2021",
        "Synchronoss 2019",
        "Mellanox 2016",
        "Autodesk 2024",
        "Equinix 2024",
        "KLA 2024",
        "Omnicom 2025",
    ],
)
def test_a_long_term_debt_that_holds_what_is_due_this_year_is_counted_once(
    filed, owed, due
):
    """It is a total where it cannot be the non-current line.

    Frontier's is more than its non-current liabilities, once those frozen by its
    Chapter 11 are out. All of Synchronoss's falls due within the year. Mellanox and
    Autodesk tag the non-current line as notes payable. Equinix's is the sum of its
    maturities, the first year's among them. KLA's is the line, and Omnicom's
    short-term borrowings are no part of its long-term debt.
    """
    fin = _statements_with_debt(filed)
    assert fin.straight_debt == pytest.approx(owed)
    assert fin.current_financing == pytest.approx(due)


@pytest.mark.parametrize(
    ("filed", "owed", "due"),
    [
        (
            {
                "LongTermDebtNoncurrent": 15_432.0,
                "LongTermDebtAndCapitalLeaseObligationsCurrent": 1_516.0,
                "ShortTermBorrowings": 4_226.0,
                "LiabilitiesCurrent": 9_865.0,
                "AccountsPayableAndAccruedLiabilitiesCurrent": 2_429.0,
                "ContractWithCustomerLiabilityCurrent": 1_007.0,
                "SettlementLiabilitiesCurrent": 687.0,
            },
            21_174.0,
            5_742.0,
        ),
        (
            {
                "LongTermDebtNoncurrent": 71_340.0,
                "LongTermDebtCurrent": 11_007.0,
                "CommercialPaper": 1_997.0,
                "LiabilitiesCurrent": 149_326.0,
                "AccountsPayableCurrent": 64_525.0,
                "OtherLiabilitiesCurrent": 62_259.0,
                "ContractWithCustomerLiabilityCurrent": 9_538.0,
            },
            84_344.0,
            13_004.0,
        ),
        (
            {
                "LongTermDebtNoncurrent": 5_245.0,
                "LongTermDebtCurrent": 1_199.0,
                "ShortTermBorrowings": 1_299.0,
                "LiabilitiesCurrent": 10_357.0,
                "AccountsPayableAndAccruedLiabilitiesCurrent": 5_787.0,
                "ContractWithCustomerLiabilityCurrent": 3_271.0,
            },
            6_544.0,
            1_299.0,
        ),
        (
            {
                "LongTermDebtNoncurrent": 58_445.0,
                "LongTermDebtCurrent": 6_530.0,
                "ShortTermBorrowings": 14_594.0,
                "LiabilitiesCurrent": 42_351.0,
                "AccountsPayableCurrent": 4_724.0,
                "DeferredRevenueCurrent": 11_261.0,
                "EmployeeRelatedLiabilitiesCurrent": 3_556.0,
                "TaxesPayableCurrent": 2_439.0,
                "OperatingLeaseLiabilityCurrent": 1_319.0,
            },
            73_039.0,
            14_594.0,
        ),
        (
            {
                "LongTermDebtAndCapitalLeaseObligations": 22_392.0,
                "LongTermDebtAndCapitalLeaseObligationsCurrent": 1_947.0,
                "CommercialPaper": 1_394.0,
                "LiabilitiesCurrent": 9_703.0,
                "AccountsPayableAndAccruedLiabilitiesCurrent": 7_192.0,
                "DeferredRevenueCurrent": 564.0,
            },
            24_339.0,
            1_947.0,
        ),
        (
            {
                "LongTermDebtNoncurrent": 61_830.0,
                "LongTermDebtCurrent": 4_579.0,
                "ShortTermBorrowings": 4_579.0,
                "LiabilitiesCurrent": 21_703.0,
                "AccountsPayableAndAccruedLiabilitiesCurrent": 10_196.0,
                "ContractWithCustomerLiabilityCurrent": 1_030.0,
                "OtherLiabilitiesCurrent": 810.0,
                "OtherAccruedLiabilitiesCurrent": 407.0,
                "EmployeeRelatedLiabilitiesCurrent": 1_540.0,
                "OperatingLeaseLiabilityCurrent": 3_868.0,
            },
            66_409.0,
            4_579.0,
        ),
        (
            {
                "LongTermDebt": 2_500.0,
                "LongTermNotesPayable": 1_985.0,
                "NotesPayableCurrent": 499.0,
                "ShortTermBorrowings": 994.0,
                "LiabilitiesCurrent": 6_628.0,
                "AccountsPayableCurrent": 457.0,
                "ContractWithCustomerLiabilityCurrent": 4_036.0,
                "EmployeeRelatedLiabilitiesCurrent": 354.0,
                "OtherAccruedLiabilitiesCurrent": 173.0,
                "AccruedIncomeTaxesCurrent": 63.0,
                "OperatingLeaseLiabilityCurrent": 52.0,
            },
            3_494.0,
            1_493.0,
        ),
    ],
    ids=[
        "Fidelity National 2026",
        "Apple 2026",
        "Applied Materials 2026",
        "IBM 2019",
        "Time Warner 2016",
        "T-Mobile 2020",
        "Autodesk 2026",
    ],
)
def test_short_term_borrowings_add_to_current_maturities_where_the_sheet_says_so(
    filed, owed, due
):
    """Beside them, over them or inside them, and only the first adds.

    The current liabilities of Fidelity National, Apple and Autodesk add up with both
    lines, and Autodesk's long-term debt holds its maturities already. Applied
    Materials' and IBM's borrowings are the whole of their short-term debt, Time
    Warner's paper is inside the line due within a year, and T-Mobile tags one line
    under both names. IBM's current liabilities do not add up either way.
    """
    fin = _statements_with_debt(filed)
    assert fin.straight_debt == pytest.approx(owed)
    assert fin.current_financing - fin.operating_lease_liability == pytest.approx(due)


_FROZEN = "LiabilitiesSubjectToCompromise"


@pytest.mark.parametrize(
    ("filed", "owed", "due"),
    [
        (
            {
                "LongTermDebt": 5_820.0,
                "LongTermDebtCurrent": 5_782.0,
                "Liabilities": 21_790.0,
                "LiabilitiesCurrent": 7_151.0,
                _FROZEN: 11_570.0,
                _FROZEN + "DebtAndAccruedInterest": 11_446.0,
            },
            17_266.0,
            5_782.0,
        ),
        (
            {
                "LongTermDebtCurrent": 2.028,
                "ShortTermBorrowings": 699.148,
                "DebtLongtermAndShorttermCombinedAmount": 2.028,
                "Liabilities": 1_111.88,
                _FROZEN: 1_044.026,
                _FROZEN + "DebtAndAccruedInterest": 697.12,
            },
            699.148,
            699.148,
        ),
        (
            {
                "Liabilities": 2_730.824,
                _FROZEN: 2_643.984,
                _FROZEN + "DebtAndAccruedInterest": 2_337.655,
            },
            2_337.655,
            0.0,
        ),
        (
            {
                "LongTermDebt": 2_332.209,
                "LongTermDebtNoncurrent": 0.0,
                "LongTermDebtCurrent": 0.0,
                "Liabilities": 2_723.434,
                _FROZEN: 2_687.223,
                _FROZEN + "DebtAndAccruedInterest": 2_359.786,
            },
            2_332.209,
            None,
        ),
    ],
    ids=["Frontier 2021", "Cumulus 2026", "Cumulus 2018", "Cumulus 2017"],
)
def test_debt_frozen_in_chapter_11_is_still_owed(filed, owed, due):
    """It leaves the debt lines for one of its own when a filer goes bankrupt.

    Cumulus's borrowings in 2026 are its frozen debt and the 2.028mm that is not, and
    its long-term debt in 2017 is the frozen part before interest, so there it is
    counted already. The total it states in 2026 is of the rest.
    """
    fin = _statements_with_debt(filed)
    assert fin.straight_debt == pytest.approx(owed)
    assert fin.current_financing == pytest.approx(due)
    said = [w for w in fin.warnings if "Chapter 11" in w]
    assert len(said) == 1
    assert f"{filed[_FROZEN + 'DebtAndAccruedInterest']:,.1f}mm" in said[0]
    assert not [w for w in fin.warnings if "against a reported total" in w]


# As filed, in millions: the balances, the debt they are, and the part due in a year.
DEBT_FILED_BY_KIND = {
    # Read as debt-free, with 67mm of interest a year.
    "TTEC, 2026-06-30": ({"LongTermLineOfCredit": 855.0}, 855.0, 0.0),
    # Its current leg passed for the whole.
    "Cadence, 2026-03-31": (
        {"UnsecuredLongTermDebt": 2_481.2, "LinesOfCreditCurrent": 425.0},
        2_906.2,
        425.0,
    ),
    # LongTermNotesPayable comes only with the 10-K.
    "Oracle, 2025-08-31": (
        {"LongTermNotesAndLoans": 82_236.0, "NotesPayableCurrent": 9_079.0},
        91_315.0,
        9_079.0,
    ),
    # Its SeniorNotes are the two together.
    "Electronic Arts, 2025-12-31": (
        {
            "SeniorLongTermNotes": 1_485.0,
            "SeniorNotesCurrent": 400.0,
            "SeniorNotes": 1_885.0,
        },
        1_885.0,
        400.0,
    ),
    # A revolver and a term loan.
    "Microchip, 2013-12-31": (
        {
            "LongTermLineOfCredit": 300.0,
            "OtherLongTermDebtNoncurrent": 335.7,
            "ShortTermBorrowings": 14.2,
        },
        649.9,
        14.2,
    ),
    # The loans are tagged twice and counted once.
    "Equinix, 2025-12-31": (
        {
            "SeniorLongTermNotes": 16_910.0,
            "LongTermLoansPayable": 686.0,
            "LongTermNotesAndLoans": 686.0,
            "LongTermDebtCurrent": 1_299.0,
        },
        18_895.0,
        1_299.0,
    ),
    # Less the 4,710mm total it also tags.
    "Warner Music, 2026-06-30": (
        {"SecuredLongTermDebt": 4_044.0, "OtherLongTermDebtNoncurrent": 666.0},
        4_710.0,
        0.0,
    ),
    # The loans are the other three together.
    "Jack Henry, 2010-06-30": (
        {
            "LongTermLoansPayable": 272.7,
            "SecuredLongTermDebt": 150.0,
            "LongTermLineOfCredit": 120.0,
            "OtherLongTermDebtNoncurrent": 2.2,
            "LongTermDebtCurrent": 106.0,
        },
        378.7,
        106.0,
    ),
    # 1,384.7mm of senior notes, 885.0mm of them due.
    "Scripps Networks, 2014-09-30": (
        {"LongTermDebtNoncurrent": 499.7, "OtherLongTermDebtCurrent": 885.0},
        1_384.7,
        885.0,
    ),
}


@pytest.mark.parametrize("filer", DEBT_FILED_BY_KIND)
def test_debt_filed_by_kind_is_read_by_kind(filer):
    """Notes, a credit line, loans: lines of their own where no total is tagged.

    None of these tags was in a ladder, so the debt under them read as zero. It
    was warned about only where nothing at all resolved beside some interest.
    """
    balances, debt, current = DEBT_FILED_BY_KIND[filer]
    fin = _statements_with_debt(balances)
    assert fin.straight_debt == pytest.approx(debt)
    assert fin.current_financing == pytest.approx(current)


@pytest.mark.parametrize(
    ("balances", "debt"),
    [
        # Equinix, 2026-06-30. LongTermDebt is all of it, the current part too.
        (
            {
                "LongTermDebt": 19_873.0,
                "SeniorLongTermNotes": 18_519.0,
                "LongTermLoansPayable": 11.0,
                "SeniorNotesCurrent": 1_170.0,
                "LoansPayableCurrent": 9.0,
            },
            19_873.0,
        ),
        # Warner Music, 2026-06-30, whole.
        (
            {
                "LongTermDebt": 4_710.0,
                "SecuredLongTermDebt": 4_044.0,
                "OtherLongTermDebtNoncurrent": 666.0,
            },
            4_710.0,
        ),
        (
            {"DebtAndCapitalLeaseObligations": 900.0, "LongTermLineOfCredit": 500.0},
            900.0,
        ),
    ],
    ids=["Equinix", "Warner Music", "a combined total"],
)
def test_a_kind_of_debt_is_never_added_to_the_line_that_holds_it(balances, debt):
    assert _statements_with_debt(balances).straight_debt == pytest.approx(debt)


def test_a_finance_lease_reported_only_as_a_total_is_not_read_as_zero():
    """Microsoft's 66,594mm, which the split-only lease ladder could not see.

    Bigger than Microsoft's own 40,294mm of straight debt, and the largest single
    balance the old ladders missed anywhere in the seed universe.
    """
    facts = _facts_with_debt(
        {
            "LongTermDebtNoncurrent": [("2026-06-30", 31_067e6)],
            "LongTermDebtCurrent": [("2026-06-30", 9_227e6)],
            "FinanceLeaseLiability": [("2026-06-30", 66_594e6)],
        }
    )
    fin = build_financials("TEST", facts=facts)
    assert fin.straight_debt == pytest.approx(40_294.0)
    assert fin.finance_lease_liability == pytest.approx(66_594.0)


@pytest.mark.parametrize(
    ("balances", "debt"),
    [
        (
            {"UnsecuredLongTermDebt": 6_253.212, "UnsecuredDebtCurrent": 516.663},
            6_769.875,
        ),
        (
            {"LongTermNotesPayable": 14_780, "NotesAndLoansPayableCurrent": 2_255},
            17_035,
        ),
        ({"ShortTermBankLoansAndNotesPayable": 1_089}, 1_089),
        ({"LinesOfCreditCurrent": 7.363, "LineOfCredit": 138.375}, 138.375),
    ],
    ids=[
        "Analog Devices 2021",
        "Oracle 2010",
        "Qualcomm 2010",
        "Syntel 2013, a credit line and the part of it due",
    ],
)
def test_debt_is_read_under_each_name_filers_have_given_it(balances, debt):
    """Qualcomm's was read as none at all, and Analog Devices' without the part due."""
    assert _statements_with_debt(balances).straight_debt == pytest.approx(debt)


# The fiscal year's cost and the rent paid in it, in millions, as filed.
LEASE_COSTS = {
    "KLA to June 2026": ("OperatingLeaseExpense", 61.4, 56.6, 61.4),
    "Time Warner in 2017": ("LeaseAndRentalExpense", 340.0, None, 340.0),
    "Digital Realty in 2025, what its buildings cost to run": (
        "OperatingLeaseExpense",
        2_507.0,
        158.7,
        None,
    ),
}


@pytest.mark.parametrize("case", LEASE_COSTS)
def test_lease_cost_is_read_under_its_other_names(case):
    tag, cost, paid, read_as = LEASE_COSTS[case]
    filed = {tag: [("2025-07-01", "2026-06-30", cost * 1e6)]}
    if paid:
        filed["OperatingLeasePayments"] = [("2025-07-01", "2026-06-30", paid * 1e6)]
    read = _reader(filed, date(2026, 6, 30))
    assert _operating_lease_cost(read) == (read_as and pytest.approx(read_as))
    assert read.tag("operating lease cost") == (tag if read_as else None)


def test_the_usual_lease_cost_comes_before_a_part_of_it():
    """Juniper's year of the whole cost, and a trailing year of a part of it."""
    filed = {
        "OperatingLeaseCost": [("2024-01-01", "2024-12-31", 50.9e6)],
        "OperatingLeaseExpense": [
            ("2024-01-01", "2024-03-31", 10.8e6),
            ("2024-01-01", "2024-12-31", 43.1e6),
            ("2025-01-01", "2025-03-31", 11.5e6),
        ],
    }
    read = _reader(filed, date(2025, 3, 31))
    assert _operating_lease_cost(read) == pytest.approx(50.9)


def test_none_of_one_kind_of_debt_is_not_none_of_the_others():
    """Cadence had drawn nothing on its credit line at the end of 2023, and that was
    read as nothing due within the year. It had 349.3mm of notes to repay.
    """
    fin = _statements_with_debt(
        {
            "LinesOfCreditCurrent": 0.0,
            "UnsecuredDebtCurrent": 349.285,
            "UnsecuredLongTermDebt": 299.771,
        }
    )
    assert fin.straight_debt == pytest.approx(649.056)
    assert fin.current_financing == pytest.approx(349.285)


def test_convertible_notes_are_read_from_the_name_that_does_not_split_them():
    """Workday's in April 2016, all it had borrowed. The name does not say how much of
    them falls due within the year.
    """
    fin = _statements_with_debt({"ConvertibleDebt": 514.075})
    assert fin.convertible_debt == pytest.approx(514.075)
    assert fin.straight_debt == 0.0
    assert fin.current_financing is None


def test_convertible_notes_another_debt_line_holds_are_not_counted_again():
    """Convergys had 56.6mm of notes in its 119.3mm of long-term debt."""
    fin = _statements_with_debt(
        {"LongTermDebtNoncurrent": 119.3, "ConvertibleDebt": 56.6}
    )
    assert (fin.straight_debt, fin.convertible_debt) == (pytest.approx(119.3), 0.0)


def test_a_credit_line_is_not_added_to_the_line_that_holds_it():
    """Rocket Fuel's was 71.5mm before costs in March 2017, and 70.9mm on its balance
    sheet as debt due within the year.
    """
    fin = _statements_with_debt({"DebtCurrent": 70.915, "LineOfCredit": 71.5})
    assert fin.straight_debt == pytest.approx(70.915)


@pytest.mark.parametrize(
    ("balances", "seen"),
    [
        ({"UnsecuredDebt": 8_973.190, "SecuredDebt": 104.934}, "UnsecuredDebt"),
        (
            {"SecuredLongTermDebt": 204.4, "LongTermLoansFromBank": 4_938.8},
            "LongTermLoansFromBank",
        ),
        (
            {"LongTermDebtNoncurrent": 85.6, "ConvertibleNotesPayable": 1_696.3},
            "ConvertibleNotesPayable",
        ),
        ({"LongTermDebt": 5.9, "LineOfCredit": 227.0}, "LineOfCredit"),
    ],
    ids=["Digital Realty 2019", "Cablevision 2009", "Super Micro 2024", "Cypress 2014"],
)
def test_debt_the_ladders_do_not_reach_is_refused(balances, seen):
    """Digital Realty owed 9,078mm on these two lines and was read as owing nothing."""
    with pytest.raises(MissingDataError, match=seen):
        _statements_with_debt(balances)


# Digital Realty's liabilities as filed, in millions, its borrowings first. It splits
# none of them into current and not, and gives no total of the borrowings.
UNSPLIT_SHEETS = {
    "March 2026": {
        "SeniorNotes": 16_013.977,
        "UnsecuredDebt": 432.450,
        "SecuredDebt": 842.245,
        "LineOfCredit": 707.961,
        "AccountsPayableAndAccruedLiabilitiesCurrentAndNoncurrent": 2_419.888,
        "DeferredIncomeTaxLiabilitiesNet": 1_093.955,
        "OperatingLeaseLiability": 1_218.509,
        "SecurityDepositLiability": 733.974,
        "Liabilities": 23_462.959,
    },
    "December 2023, with a dividend declared and a building being sold": {
        "SeniorNotes": 13_422.342,
        "UnsecuredDebt": 1_560.305,
        "SecuredDebt": 630.973,
        "LineOfCredit": 1_812.287,
        "AccountsPayableAndAccruedLiabilitiesCurrentAndNoncurrent": 2_168.984,
        "DeferredIncomeTaxLiabilitiesNet": 1_151.096,
        "DividendsPayableCurrentAndNoncurrent": 387.988,
        "LiabilitiesOfDisposalGroupIncludingDiscontinuedOperation": 39.001,
        "OperatingLeaseLiability": 1_542.094,
        "SecurityDepositLiability": 401.867,
        "Liabilities": 23_116.937,
    },
}

# The same company's, where the kinds with a tag are not its debt.
SHORT_SHEETS = {
    "September 2018, the credit line under a name of its own": {
        "UnsecuredDebt": 7_130.541,
        "SecuredDebt": 106.072,
        "AccountsPayableAndAccruedLiabilitiesCurrentAndNoncurrent": 1_059.355,
        "SecurityDepositLiability": 233.667,
        "Liabilities": 10_681.095,
    },
    "December 2019, the senior notes tagged twice": {
        "SeniorNotes": 8_973.190,
        "UnsecuredDebt": 8_973.190,
        "SecuredDebt": 104.934,
        "AccountsPayableAndAccruedLiabilitiesCurrentAndNoncurrent": 1_007.761,
        "DeferredIncomeTaxLiabilitiesNet": 147.381,
        "DividendsPayableCurrentAndNoncurrent": 234.620,
        "LiabilitiesOfDisposalGroupIncludingDiscontinuedOperation": 2.700,
        "OperatingLeaseLiability": 693.539,
        "SecurityDepositLiability": 208.724,
        "Liabilities": 12_418.566,
    },
}


@pytest.mark.parametrize("sheet", UNSPLIT_SHEETS)
def test_debt_with_no_total_is_its_kinds_where_liabilities_add_up_with_them(sheet):
    """Every command refused Digital Realty."""
    filed = UNSPLIT_SHEETS[sheet]
    fin = _statements_with_debt(filed)
    kinds = ["SeniorNotes", "UnsecuredDebt", "SecuredDebt", "LineOfCredit"]
    assert fin.straight_debt == pytest.approx(sum(filed[kind] for kind in kinds))
    assert fin.debt_basis == " + ".join(kinds)
    assert fin.current_financing is None


@pytest.mark.parametrize("sheet", SHORT_SHEETS)
def test_kinds_of_debt_liabilities_do_not_add_up_with_are_refused(sheet):
    with pytest.raises(MissingDataError, match="straight debt"):
        _statements_with_debt(SHORT_SHEETS[sheet])


# Long-term debt on more than one line of the balance sheet, and the liabilities it has
# to add up with, as filed and in millions. The figure after each is all the filer owed
# but convertible notes.
OWN_LINE_SHEETS = {
    "Cumulus 2017, senior notes beside its loan": (
        {
            "LongTermDebtNoncurrent": 1_705.560,
            "LongTermDebtCurrent": 0.0,
            "SeniorLongTermNotes": 605.665,
            "DeferredTaxLiabilitiesNoncurrent": 393.939,
            "OtherLiabilitiesNoncurrent": 27.235,
            "LiabilitiesCurrent": 100.166,
            "Liabilities": 2_832.565,
        },
        2_311.225,
    ),
    "Iridium 2018, senior notes beside a credit line tagged twice": (
        {
            "LongTermDebt": 1_505.948,
            "LongTermLineOfCredit": 1_505.948,
            "LongTermDebtCurrent": 180.0,
            "SeniorLongTermNotes": 350.531,
            "DeferredTaxLiabilitiesNoncurrent": 259.248,
            "DeferredRevenueNoncurrent": 61.892,
            "OtherLiabilitiesNoncurrent": 4.134,
            "LiabilitiesCurrent": 325.151,
            "Liabilities": 2_506.904,
        },
        2_036.479,
    ),
    "Salesforce 2017, two loans of nearly one size and a third": (
        {
            "SecuredLongTermDebt": 198.268,
            "LongTermLineOfCredit": 196.542,
            "LongTermLoansFromBank": 497.221,
            "ConvertibleLongTermNotesPayable": 1_116.360,
            "DeferredRevenueNoncurrent": 37.113,
            "OtherLiabilitiesNoncurrent": 780.939,
            "LiabilitiesCurrent": 7_258.353,
            "Liabilities": 10_084.796,
        },
        892.031,
    ),
}

# The same names for debt that the line read already holds.
ONE_LINE_SHEETS = {
    "Equinix 2025, a total": (
        {
            "LongTermDebt": 15_887.0,
            "SeniorLongTermNotes": 13_898.0,
            "LongTermLoansPayable": 662.0,
            "FinanceLeaseLiabilityNoncurrent": 2_155.0,
            "OperatingLeaseLiabilityNoncurrent": 1_380.0,
            "ContractWithCustomerLiabilityNoncurrent": 158.0,
            "OtherLiabilitiesNoncurrent": 744.0,
            "LiabilitiesCurrent": 3_327.0,
            "Liabilities": 22_166.0,
        },
        15_887.0,
    ),
    "Cumulus 2023, a line and its two parts": (
        {
            "LongTermDebtNoncurrent": 672.424,
            "SecuredLongTermDebt": 328.287,
            "OtherLongTermDebtNoncurrent": 344.137,
            "DeferredIncomeTaxLiabilitiesNet": 12.325,
            "FinanceLeaseLiabilityNoncurrent": 2.168,
            "OperatingLeaseLiabilityNoncurrent": 113.141,
            "OtherLiabilitiesNoncurrent": 6.200,
            "LiabilitiesCurrent": 143.739,
            "Liabilities": 1_153.719,
        },
        672.424,
    ),
}

CABLEVISION_2015 = {
    "LongTermDebt": 5_860.642,
    "LongTermLoansFromBank": 1_958.166,
    "SecuredLongTermDebt": 774.703,
    "CapitalLeaseObligationsNoncurrent": 25.616,
    "DeferredRevenueNoncurrent": 4.244,
    "DeferredTaxLiabilitiesNoncurrent": 704.835,
    "LiabilityForUncertainTaxPositionsNoncurrent": 3.490,
    "OtherLiabilitiesNoncurrent": 161.524,
    "PensionAndOtherPostretirementDefinedBenefitPlansLiabilitiesNoncurrent": 99.228,
    "LiabilitiesCurrent": 2_188.642,
    "Liabilities": 11_778.877,
}


@pytest.mark.parametrize("sheet", OWN_LINE_SHEETS)
def test_long_term_debt_on_a_line_of_its_own_is_counted(sheet):
    filed, debt = OWN_LINE_SHEETS[sheet]
    fin = _statements_with_debt(filed)
    assert fin.straight_debt == pytest.approx(debt)
    assert fin.convertible_debt == filed.get("ConvertibleLongTermNotesPayable", 0.0)


@pytest.mark.parametrize("sheet", ONE_LINE_SHEETS)
def test_long_term_debt_the_line_read_holds_is_not_counted_again(sheet):
    filed, debt = ONE_LINE_SHEETS[sheet]
    fin = _statements_with_debt(filed)
    assert fin.straight_debt == pytest.approx(debt)
    assert not [w for w in fin.warnings if "line of its own" in w]


def test_long_term_debt_that_may_be_on_its_own_line_is_named():
    """Cablevision's bank loans and secured debt at the end of 2015. The liabilities
    have room for each and miss adding up with both by a note of 1.3mm.
    """
    fin = _statements_with_debt(CABLEVISION_2015)
    assert fin.straight_debt == pytest.approx(5_860.642)
    (note,) = [w for w in fin.warnings if "line of its own" in w]
    assert "LongTermLoansFromBank 1,958.2mm and SecuredLongTermDebt 774.7mm" in note


# T-Mobile's long-term liabilities, whose debt its 10-Qs file under an axis the API does
# not return. The balance sheet of June 2026 has 78,504mm of it.
CARRIED = {
    "LongTermDebtNoncurrent": (81_147, None),
    "LiabilitiesNoncurrent": (135_534, 133_734),
    "DeferredIncomeTaxLiabilitiesNet": (19_583, 21_225),
    "OperatingLeaseLiabilityNoncurrent": (26_371, 25_438),
    "FinanceLeaseLiabilityNoncurrent": (1_107, 1_121),
    "OtherLiabilitiesNoncurrent": (3_794, 3_985),
    "ShortTermBorrowings": (None, 6_117),
}


def _statements_after_a_year_end(sheets: dict) -> Financials:
    dates = ("2025-12-31", "2026-06-30")
    rows = {
        tag: [(end, mm * 1e6) for end, mm in zip(dates, amounts) if mm is not None]
        for tag, amounts in sheets.items()
    }
    return build_financials("TEST", facts=_facts_with_debt(rows))


def test_debt_a_quarter_leaves_out_is_carried_from_the_year_end():
    """The liabilities under no name fell by 2,714mm, and the debt by 71mm less."""
    fin = _statements_after_a_year_end(CARRIED)
    assert fin.straight_debt == pytest.approx(78_433 + 6_117)
    assert fin.straight_debt - 6_117 == pytest.approx(78_504, rel=0.001)
    assert fin.current_financing == pytest.approx(6_117)
    (note,) = [w for w in fin.warnings if "worked out" in w]
    assert "81,147.0mm at 2025-12-31" in note and "78,433.0mm" in note


def test_debt_is_not_carried_across_a_change_in_the_other_lines():
    """A line that comes or goes moves what is left without any debt having moved."""
    sheets = {**CARRIED, "OtherLiabilitiesNoncurrent": (3_794, None)}
    with pytest.raises(StaleDataError, match="straight debt"):
        _statements_after_a_year_end(sheets)


def test_debt_is_not_carried_where_much_else_has_no_name():
    """The New York Times repaid its 246mm at the end of 2019. A quarter of what had no
    name was pensions, which had not gone anywhere, and 227mm was carried.
    """
    sheets = {
        "LongTermDebtNoncurrent": (246.0, None),
        "LiabilitiesNoncurrent": (497.413, 477.580),
        "OtherLiabilitiesNoncurrent": (126.450, 126.237),
        "OperatingLeaseLiabilityNoncurrent": (56.156, 55.136),
        "ShortTermBorrowings": (246.208, 0.0),
    }
    with pytest.raises(StaleDataError, match="straight debt"):
        _statements_after_a_year_end(sheets)


def test_what_is_owed_to_an_affiliate_is_named_beside_the_debt():
    """T-Mobile owed Deutsche Telekom 4,716mm at the end of 2020 and nothing said so. It
    gives a total for its long-term liabilities and none for all of them.
    """
    fin = _statements_with_debt(
        {
            "LongTermDebtNoncurrent": 61_830.0,
            "LongTermDebtCurrent": 4_579.0,
            "DueToAffiliateNoncurrent": 4_716.0,
            "DeferredIncomeTaxLiabilitiesNet": 9_966.0,
            "FinanceLeaseLiabilityNoncurrent": 1_444.0,
            "OperatingLeaseLiabilityNoncurrent": 26_719.0,
            "OtherLiabilitiesNoncurrent": 5_412.0,
            "LiabilitiesCurrent": 21_703.0,
            "LiabilitiesNoncurrent": 113_115.0,
        }
    )
    assert fin.straight_debt == pytest.approx(66_409.0)
    (note,) = [w for w in fin.warnings if "line of its own" in w]
    assert note.startswith("DueToAffiliateNoncurrent 4,716.0mm is filed at")
    assert "7,744.0mm of the long-term liabilities is under no other name" in note


# --------------------------------------------------------------------------- #
# the debt control
# --------------------------------------------------------------------------- #


def test_debt_outside_every_ladder_refuses_rather_than_reading_zero():
    """16,014mm of SeniorNotes, no total concept of any kind and no total of the
    liabilities to test them by.

    There may be other debt beside them, so the engine refuses and names what it can
    see. An enterprise value of equity less cash would have been the alternative.
    """
    facts = _facts_with_debt({"SeniorNotes": [("2026-06-30", 16_014e6)]})
    with pytest.raises(MissingDataError) as exc:
        build_financials("TEST", facts=facts)
    assert "SeniorNotes" in str(exc.value)
    assert "16,014" in str(exc.value)


@pytest.mark.parametrize(
    ("balances", "said"),
    [
        (
            {"SeniorNotes": [("2026-06-30", 16_014e6)]},
            "no debt total and no balance-sheet debt line is tagged at 2026-06-30, but "
            "SeniorNotes reports 16,014.0mm at the balance-sheet date. Enterprise "
            "value would be understated by up to 16,014mm,",
        ),
        (
            {
                "ConvertibleNotesPayableCurrent": [("2026-06-30", 960e6)],
                "FinanceLeaseLiabilityNoncurrent": [("2026-06-30", 40e6)],
                "SeniorNotes": [("2026-06-30", 16_014e6)],
            },
            "debt resolved to 1,000.0mm from convertible notes and finance leases at "
            "2026-06-30, but SeniorNotes",
        ),
        (
            {
                "ShortTermBorrowings": [("2026-06-30", 5_900e6)],
                "FinanceLeaseLiabilityNoncurrent": [("2026-06-30", 100e6)],
                "SeniorNotes": [("2026-06-30", 16_014e6)],
            },
            "debt resolved to 6,000.0mm from ShortTermBorrowings and finance leases at "
            "2026-06-30, but SeniorNotes",
        ),
    ],
)
def test_a_refused_debt_figure_names_what_it_was_made_of(balances, said):
    """Palo Alto's read "debt resolved to 963.9mm from no us-gaap debt concept
    resolved at the balance-sheet date": they were its convertible notes. The
    figure compared adds the notes and the finance leases to straight debt, and
    only straight debt was named, so T-Mobile's leases read as borrowings.
    """
    with pytest.raises(MissingDataError) as exc:
        build_financials("DDOG", facts=_facts_with_debt(balances))
    assert said in exc.value.hint


def test_a_debt_balance_that_vanishes_between_filings_refuses():
    """T-Mobile's shape, and the reason the refusal is StaleDataError.

    Its Q2 2026 balance sheet carries 78,504mm of long-term debt tagged
    LongTermDebtNoncurrent under a related-party axis, which the companyfacts
    API does not return. The newest undimensioned value is the 81,147mm of the
    December 10-K, so the ladder sees only 6,117mm of short-term borrowings at
    the balance-sheet date. Read as zero it looks like a carrier that repaid
    eighty billion dollars in a quarter, which is possible, which is exactly why
    the engine will not decide it on its own.
    """
    facts = _facts_with_debt(
        {
            "ShortTermBorrowings": [("2026-06-30", 6_117e6)],
            "LongTermDebtNoncurrent": [("2025-12-31", 81_147e6)],
        }
    )
    with pytest.raises(StaleDataError) as exc:
        build_financials("TEST", facts=facts)
    assert "81,147" in str(exc.value)
    assert "2025-12-31" in str(exc.value)


def test_a_debt_balance_repaid_years_ago_does_not_refuse():
    """The other half of the same test, and the one that keeps it usable.

    MongoDB's LongTermDebt stops at 216.9mm in January 2019, the New York
    Times's DebtAndCapitalLeaseObligations at 431.2mm in December 2015 and
    Fortinet's at 987.5mm in June 2021. All three repaid. A control that refused
    on those would refuse on a third of the universe, so it looks back one
    reporting cycle and no further.
    """
    facts = _facts_with_debt({"LongTermDebt": [("2019-01-31", 216.9e6)]})
    fin = build_financials("TEST", facts=facts)
    assert fin.straight_debt == 0.0


def test_a_filer_that_repaid_is_believed_when_it_publishes_a_current_total():
    """Micron's shape: a stale figure above, and the filer's own total below it.

    LongTermDebt 8,844mm at 2025-11-27 against 5,722mm of
    DebtAndCapitalLeaseObligations at 2026-05-28, which the resolution matches to
    the dollar. That is three billion dollars repaid, and the filer's own current
    total is what says so.
    """
    facts = _facts_with_debt(
        {
            "LongTermDebtAndCapitalLeaseObligations": [("2026-06-30", 5_140e6)],
            "DebtCurrent": [("2026-06-30", 582e6)],
            "DebtAndCapitalLeaseObligations": [("2026-06-30", 5_722e6)],
            "LongTermDebt": [("2025-11-27", 8_844e6)],
        }
    )
    fin = build_financials("TEST", facts=facts)
    assert fin.straight_debt == pytest.approx(5_722.0)


def test_an_ambiguous_current_concept_follows_the_filers_own_tagging():
    """Micron again, on the question the taxonomy does not settle.

    DebtCurrent is defined as "debt AND LEASE obligation, classified as current",
    and Micron's 582mm of it is finance lease to the last dollar while Oracle's
    7,199mm of it excludes its lease entirely. The tie-break is the OTHER leg: a
    filer whose non-current line is tagged "debt and capital lease obligations"
    has shown that it bundles the two.
    """
    bundled = _facts_with_debt(
        {
            "LongTermDebtAndCapitalLeaseObligations": [("2026-06-30", 5_140e6)],
            "DebtCurrent": [("2026-06-30", 582e6)],
            "DebtAndCapitalLeaseObligations": [("2026-06-30", 5_722e6)],
            "FinanceLeaseLiabilityCurrent": [("2026-06-30", 582e6)],
            "FinanceLeaseLiabilityNoncurrent": [("2026-06-30", 2_088e6)],
        }
    )
    fin = build_financials("TEST", facts=bundled)
    assert fin.straight_debt == pytest.approx(5_722.0)
    assert fin.finance_lease_liability == 0.0
    assert fin.finance_lease_inside_debt == pytest.approx(2_670.0)

    separate = _facts_with_debt(
        {
            "LongTermDebtNoncurrent": [("2026-06-30", 122_342e6)],
            "DebtCurrent": [("2026-06-30", 7_199e6)],
            "FinanceLeaseLiabilityCurrent": [("2026-06-30", 620e6)],
            "FinanceLeaseLiabilityNoncurrent": [("2026-06-30", 7_081e6)],
        }
    )
    fin = build_financials("TEST", facts=separate)
    assert fin.straight_debt == pytest.approx(129_541.0)
    assert fin.finance_lease_liability == pytest.approx(7_701.0)
    assert fin.finance_lease_inside_debt == 0.0


def test_a_small_gap_against_a_reported_total_is_not_worth_a_flag():
    """Broadcom's 61,079mm of principal against 59,419mm of carrying value.

    The concepts being compared are struck on different bases, so a control that
    printed a flag for a 2.8% difference would teach a reader to skip the block
    on the company where it means something. That is the failure mode the whole
    control is written against.
    """
    facts = _facts_with_debt(
        {
            "LongTermDebtNoncurrent": [("2026-06-30", 57_167e6)],
            "DebtCurrent": [("2026-06-30", 2_252e6)],
            "DebtLongtermAndShorttermCombinedAmount": [("2026-06-30", 61_079e6)],
        }
    )
    fin = build_financials("TEST", facts=facts)
    assert fin.straight_debt == pytest.approx(59_419.0)
    assert not [w for w in fin.warnings if "debt resolved" in w]


def test_a_material_gap_against_a_reported_total_is_flagged_and_not_refused():
    """PayPal at 2026-03-31, before the combined ladder reached it.

    LongTermDebtNoncurrent 9,409mm against LongTermDebt 10,876mm, with the
    1,467mm current portion tagged under a dimension companyfacts does not
    return. A gap of that size against a figure the engine cannot fully explain
    is worth a line of print and is not worth refusing a valuation over.
    """
    facts = _facts_with_debt(
        {
            "LongTermDebtNoncurrent": [("2026-06-30", 9_409e6)],
            "SeniorNotes": [("2026-06-30", 10_876e6)],
        }
    )
    fin = build_financials("TEST", facts=facts)
    assert fin.straight_debt == pytest.approx(9_409.0)
    assert [w for w in fin.warnings if "SeniorNotes" in w and "10,876" in w]


def test_a_genuinely_debt_free_filer_still_resolves_zero(ddog):
    """The control has to stay quiet on the companies it does not apply to.

    Datadog has no straight debt and no finance leases, and reads zero for both
    because zero is the truth. A control that refused here would have taken the
    engine's most-run valuation offline to fix a telecom.
    """
    assert ddog.straight_debt == 0.0
    assert ddog.convertible_debt > 0
    assert not [w for w in ddog.warnings if "refused" in w]


def _read_pretax(filed: dict, as_of: date) -> float | None:
    read = _Reader(CompanyFacts(facts_payload(filed), "X"), as_of)
    return read.flow("pre-tax income", tags.PRETAX_INCOME, required=False)


DOMESTIC = "IncomeLossFromContinuingOperationsBeforeIncomeTaxesDomestic"
FOREIGN = "IncomeLossFromContinuingOperationsBeforeIncomeTaxesForeign"


# --------------------------------------------------------------------------- #
# minority interest and preferred stock
#
# Both are owed ahead of the common, and both can stand in either of two places:
# inside equity, or between equity and the liabilities where the holder can make
# the company buy the stake back.
# --------------------------------------------------------------------------- #

_EQUITY = "StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest"
_REDEEMABLE = "RedeemableNoncontrollingInterestEquityCarryingAmount"
_MEZZANINE = (
    "TemporaryEquityCarryingAmountIncludingPortionAttributableToNoncontrollingInterests"
)


def test_a_minority_holder_who_can_sell_back_is_a_claim():
    """AT&T's had 15,990mm inside equity at 2026-06-30 and 2,005mm outside it.

    Only the first was read. AT&T gives no total for its liabilities, so nothing
    on its balance sheet can say whether the second is a claim of its own.
    """
    fin = _statements_with_debt({"MinorityInterest": 15_990.0, _REDEEMABLE: 2_005.0})
    assert fin.nci == pytest.approx(17_995.0)
    assert fin.provenance["non-controlling interest"].tag == "MinorityInterest"
    outside = fin.provenance["non-controlling interest outside equity"]
    assert outside.tag == _REDEEMABLE


def test_minority_interest_is_read_under_the_name_that_sets_it_against_redeemable():
    """Uber had 180mm outside equity at 2026-06-30 and 903mm of the rest inside it.

    Expedia's 1,262mm inside equity has the same tag. Both were read as nothing.
    """
    fin = _statements_with_debt(
        {"NonredeemableNoncontrollingInterest": 903.0, _REDEEMABLE: 180.0}
    )
    assert fin.nci == pytest.approx(1_083.0)


@pytest.mark.parametrize(
    "balances, nci, preferred",
    [
        (
            {
                "Assets": 48_860.0,
                "Liabilities": 23_463.0,
                _EQUITY: 23_802.3,
                "MinorityInterest": 433.5,
                "PreferredStockValue": 731.7,
                _MEZZANINE: 1_594.7,
            },
            2_028.2,
            731.7,
        ),
        (
            {
                "Assets": 9_685.7,
                "Liabilities": 6_039.2,
                _EQUITY: 3_646.5,
                "MinorityInterest": 36.0,
                _REDEEMABLE: 124.1,
            },
            36.0,
            0.0,
        ),
        (
            {
                "Assets": 24_001.0,
                "Liabilities": 13_012.0,
                "StockholdersEquity": 10_113.0,
                "TemporaryEquityCarryingAmountAttributableToParent": 876.0,
                _MEZZANINE: 876.0,
            },
            0.0,
            876.0,
        ),
        (
            {
                "Assets": 6_034.0,
                "Liabilities": 5_571.0,
                "StockholdersEquity": 333.0,
                "PreferredStockValue": 130.0,
                "TemporaryEquityCarryingAmountAttributableToParent": 130.0,
            },
            0.0,
            130.0,
        ),
        (
            {
                "Assets": 128.2,
                "Liabilities": 22.1,
                "StockholdersEquity": 106.1,
                "TemporaryEquityCarryingAmountAttributableToParent": 105.7,
            },
            0.0,
            0.0,
        ),
    ],
    ids=[
        "Digital Realty 2026",
        "Digital Realty 2013",
        "Western Digital 2023",
        "Avaya 2021",
        "Marin Software 2014",
    ],
)
def test_the_balance_sheet_says_what_stands_outside_equity(balances, nci, preferred):
    """Its total less its liabilities and its equity is what can be a claim there.

    Digital Realty's leaves 1,594.7mm in 2026, the redeemable interest to the
    dollar. In 2013 it left nothing, so the 124.1mm tagged in a note is inside
    equity already. Western Digital's leaves 876mm, which it tags once as its
    preferred stock and once as redeemable interest, and Avaya's 130mm, tagged as
    preferred stock both inside equity and outside it. Marin's preferred stock
    had turned into common shares the year before.
    """
    fin = _statements_with_debt(balances)
    assert fin.nci == pytest.approx(nci)
    assert fin.preferred == pytest.approx(preferred)


_PREFERENCE = "PreferredStockLiquidationPreferenceValue"
_CONVERTIBLE_PREFERRED = (
    "ConvertiblePreferredStockNonredeemableOrRedeemableIssuerOptionValue"
)


@pytest.mark.parametrize(
    "balances, preferred",
    [
        ({"PreferredStockValue": 0.0, _PREFERENCE: 1_485.0}, 1_485.0),
        ({"PreferredStockValue": 731.7, _PREFERENCE: 755.0}, 731.7),
        ({"PreferredStockIncludingAdditionalPaidInCapital": 4_226.3}, 4_226.3),
        ({_CONVERTIBLE_PREFERRED: 18_023.0}, 18_023.0),
        ({"TemporaryEquityValueExcludingAdditionalPaidInCapital": 408.3}, 408.3),
        ({"TemporaryEquityCarryingAmount": 15_239.0}, 15_239.0),
        (
            {
                "TemporaryEquityCarryingAmountAttributableToParent": 109.9,
                "PreferredStockValue": 0.0,
                _PREFERENCE: 110.3,
            },
            109.9,
        ),
    ],
    ids=[
        "Microchip 2026",
        "Digital Realty 2026",
        "Super Micro 2026",
        "Alphabet 2026",
        "Consolidated Communications 2024",
        "Comcast 2011",
        "Proofpoint 2011",
    ],
)
def test_preferred_stock_is_read_at_what_it_is_owed(balances, preferred):
    """Microchip's line holds the par value alone, which rounds to nothing.

    The other 1,485mm its holders paid is in paid-in capital with the common's.
    Digital Realty's line holds all but the cost of the issue, so it stands, and
    Proofpoint's stock is outside equity and is not owed its preference there as
    well. The other four put theirs under names that were never asked for.
    """
    assert _statements_with_debt(balances).preferred == pytest.approx(preferred)


def test_preferred_stock_counted_as_shares_is_not_a_claim_as_well():
    """T-Mobile's diluted count for each quarter of 2017 held the 32.2mm shares
    that its 1,000mm of preferred stock converted into."""
    owed = {"PreferredStockValue": 0.0, _PREFERENCE: 1e9}
    facts = _facts_with_debt({tag: [("2026-06-30", v)] for tag, v in owed.items()})
    assert build_financials("TEST", facts=facts).preferred == pytest.approx(1_000.0)
    start, end = _QUARTERS[-1]
    held = {"start": start, "end": end, "val": 32_238e3, "form": "10-Q", "filed": end}
    facts.raw["facts"]["us-gaap"][
        "IncrementalCommonSharesAttributableToConversionOfPreferredStock"
    ] = {"units": {"shares": [held]}}
    facts = CompanyFacts(facts.raw, "TEST")
    assert build_financials("TEST", facts=facts).preferred == 0.0


def test_a_claim_no_tag_names_is_read_off_the_balance_sheet():
    """BrightView's facts name nothing between its liabilities and its equity.

    Its balance sheet at 2026-06-30 leaves 507.1mm there, 15% of the whole.
    """
    fin = _statements_with_debt(
        {"Assets": 3_411.9, "Liabilities": 1_670.1, "StockholdersEquity": 1_234.7}
    )
    assert fin.preferred == pytest.approx(507.1)
    assert fin.provenance["other claims outside equity"].tag is None
    assert [w for w in fin.warnings if "507mm that stands between" in w]


def test_a_part_of_equity_tagged_as_the_whole_leaves_no_claim():
    """Take-Two tagged 41.0mm of losses booked straight to equity as all of it.

    Its balance sheet for June 2018 closes on the 1,852.2mm it also gives, so the
    1,893.2mm the other total leaves is not a claim.
    """
    fin = _statements_with_debt(
        {
            "Assets": 3_456.0,
            "Liabilities": 1_603.8,
            "StockholdersEquity": 1_852.2,
            _EQUITY: -41.0,
        }
    )
    assert fin.preferred == 0.0
    assert "other claims outside equity" not in fin.provenance


@pytest.mark.parametrize(
    "balances, common",
    [
        pytest.param(
            {
                "StockholdersEquity": 6_451.0,
                "PreferredStockValue": 0.0,
                _PREFERENCE: 1_485.0,
            },
            4_966.0,
            id="Microchip 2026",
        ),
        pytest.param(
            {_EQUITY: 126_434.0, "MinorityInterest": 15_990.0, _REDEEMABLE: 2_005.0},
            110_444.0,
            id="AT&T 2026",
        ),
        pytest.param(
            {
                "Assets": 6_034.0,
                "Liabilities": 5_571.0,
                "StockholdersEquity": 333.0,
                "PreferredStockValue": 130.0,
                "TemporaryEquityCarryingAmountAttributableToParent": 130.0,
            },
            333.0,
            id="Avaya 2021",
        ),
        pytest.param(
            {
                "Assets": 3_456.0,
                "Liabilities": 1_603.8,
                "StockholdersEquity": 1_852.2,
                _EQUITY: -41.0,
            },
            1_852.2,
            id="Take-Two 2018",
        ),
        pytest.param({"Assets": 1_000.0}, None, id="no equity filed"),
    ],
)
def test_common_equity_is_what_the_claims_inside_equity_leave(balances, common):
    """Microchip's 1,485mm of preferred stock is in its equity, and AT&T gives one
    total with its minority holders' 15,990mm in it. The 2,005mm more that AT&T's can
    sell back is outside it, as is the 130mm that Avaya tags as if it were inside."""
    fin = _statements_with_debt(balances)
    assert fin.common_equity == (None if common is None else pytest.approx(common))
    assert ("common equity" in fin.provenance) == (common is not None)


@pytest.mark.parametrize(
    "balances, owed, named",
    [
        pytest.param(
            {"ContractWithCustomerLiability": 1_160.0},
            1_160.0,
            {"deferred revenue": "ContractWithCustomerLiability"},
            id="Meta 2026",
        ),
        pytest.param(
            {"DeferredRevenue": 148.1},
            148.1,
            {"deferred revenue": "DeferredRevenue"},
            id="Scripps Networks 2017",
        ),
        pytest.param(
            {
                "DeferredRevenueCurrent": 2_831.0,
                "ContractWithCustomerLiability": 12_224.0,
            },
            2_831.0,
            {
                "deferred revenue, current": "DeferredRevenueCurrent",
                "deferred revenue, non-current": None,
            },
            id="Airbnb 2026",
        ),
        pytest.param(
            {"ContractWithCustomerLiability": -181.4},
            0.0,
            {"deferred revenue, current": None, "deferred revenue, non-current": None},
            id="Windstream 2019",
        ),
    ],
)
def test_deferred_revenue_is_the_total_where_no_part_is_filed(balances, owed, named):
    """Meta's 1,160mm was read as none. A part that is filed still comes first: the
    12,224mm Airbnb gives as the total is the money it holds for its customers.
    Windstream once tagged its total with the sign turned."""
    fin = _statements_with_debt(balances)
    assert fin.deferred_revenue == pytest.approx(owed)
    lines = {
        concept: source.tag
        for concept, source in fin.provenance.items()
        if concept.startswith("deferred revenue")
    }
    assert lines == named


def test_the_goodwill_in_equity_is_read_beside_it(ddog):
    assert ddog.common_equity == pytest.approx(4_367.2, abs=0.1)
    assert ddog.goodwill == pytest.approx(706.7, abs=0.1)
    assert ddog.provenance["goodwill"].tag == "Goodwill"
    assert _statements_with_debt({"StockholdersEquity": 10.0}).goodwill == 0.0


def test_a_small_claim_outside_equity_is_not_the_preferred_stock_inside_it():
    """Invented: 20mm that no tag names, beside a line that holds only par value."""
    fin = _statements_with_debt(
        {
            "Assets": 1_000.0,
            "Liabilities": 600.0,
            "StockholdersEquity": 380.0,
            "PreferredStockValue": 0.0,
            _PREFERENCE: 100.0,
        }
    )
    assert fin.preferred == pytest.approx(120.0)


def test_a_filer_with_no_claim_outside_equity_has_no_line_for_one(ddog):
    assert not [concept for concept in ddog.provenance if "outside" in concept]


def test_pre_tax_income_filed_in_two_parts_is_their_sum():
    """Oracle tags no total, and its 8,693mm at home was read as all of it.

    Against 2,467mm of tax that made its effective rate 28%, and it is 13%.
    """
    year = ("2025-06-01", "2026-05-31")
    filed = {DOMESTIC: [(*year, 8693e6)], FOREIGN: [(*year, 10861e6)]}
    assert _read_pretax(filed, date(2026, 5, 31)) == pytest.approx(19554.0)


def test_the_domestic_part_alone_is_not_pre_tax_income():
    filed = {DOMESTIC: [("2025-06-01", "2026-05-31", 8693e6)]}
    assert _read_pretax(filed, date(2026, 5, 31)) is None


def test_pre_tax_income_is_read_across_its_two_tags():
    """NVIDIA changed tags within its fiscal 2022, as most filers did in 2021."""
    former, current = tags.PRETAX_INCOME[1], tags.PRETAX_INCOME[0]
    filed = {
        former: [
            ("2020-01-27", "2020-10-25", 2939e6),
            ("2020-01-27", "2021-01-31", 4409e6),
        ],
        current: [("2021-02-01", "2021-10-31", 7076e6)],
    }
    assert _read_pretax(filed, date(2021, 10, 31)) == pytest.approx(8546.0)


# As filed. Both now tag pre-tax income in their 10-Ks alone, PayPal since 2019 and ON
# since 2023, which leaves no trailing year between them.
NO_PRETAX_TAG = {
    "PayPal to March 2026": (
        {
            "NetIncomeLoss": [
                ("2025-01-01", "2025-03-31", 1287e6),
                ("2025-01-01", "2025-12-31", 5233e6),
                ("2026-01-01", "2026-03-31", 1113e6),
            ],
            "IncomeTaxExpenseBenefit": [
                ("2025-01-01", "2025-03-31", 316e6),
                ("2025-01-01", "2025-12-31", 1059e6),
                ("2026-01-01", "2026-03-31", 280e6),
            ],
        },
        date(2026, 3, 31),
        5059.0 + 1023.0,
    ),
    "ON to July 2026, the minority's share of the income in it": (
        {
            "NetIncomeLoss": [
                ("2025-01-01", "2025-07-04", -315.8e6),
                ("2025-01-01", "2025-12-31", 121.0e6),
                ("2026-01-01", "2026-07-03", 193.4e6),
            ],
            "ProfitLoss": [
                ("2025-01-01", "2025-07-04", -313.5e6),
                ("2025-01-01", "2025-12-31", 123.6e6),
                ("2026-01-01", "2026-07-03", 194.6e6),
            ],
            "IncomeTaxExpenseBenefit": [
                ("2025-01-01", "2025-07-04", -45.3e6),
                ("2025-01-01", "2025-12-31", 7.7e6),
                ("2026-01-01", "2026-07-03", 31.7e6),
            ],
        },
        date(2026, 7, 3),
        631.7 + 84.7,
    ),
}


@pytest.mark.parametrize("case", NO_PRETAX_TAG)
def test_pre_tax_income_no_tag_gives_is_net_income_before_the_tax_on_it(case):
    filed, as_of, pretax = NO_PRETAX_TAG[case]
    read = _reader(filed, as_of)
    assert _pretax_income(read) == pytest.approx(pretax)
    assert read.provenance["pre-tax income"].method.startswith("derived: net income")


def test_pre_tax_income_filed_is_not_built_up(ddog):
    assert ddog.provenance["pre-tax income"].tag in tags.PRETAX_INCOME


def test_net_income_with_a_business_sold_in_it_gives_no_pre_tax_income():
    """Silicon Labs made 2,184mm of its income to October 2021 from one it sold.

    The tax it files is on what it kept, so the two do not go together.
    """
    filed = {
        "ProfitLoss": [
            ("2019-12-29", "2020-10-03", 3.583e6),
            ("2019-12-29", "2021-01-02", 12.531e6),
            ("2021-01-03", "2021-10-02", 2120.497e6),
        ],
        "IncomeTaxExpenseBenefit": [
            ("2019-12-29", "2020-10-03", -11.9e6),
            ("2019-12-29", "2021-01-02", 2.77e6),
            ("2021-01-03", "2021-10-02", 12.543e6),
        ],
    }
    as_of = date(2021, 10, 2)
    assert _pretax_income(_reader(filed, as_of)) == pytest.approx(2156.658)
    filed["IncomeLossFromDiscontinuedOperationsNetOfTax"] = [
        ("2021-01-03", "2021-10-02", 2183.884e6)
    ]
    assert _pretax_income(_reader(filed, as_of)) is None


def test_a_minority_whose_income_is_not_filed_leaves_no_pre_tax_income():
    """Oracle's 10-Q to August 2021 gives its own net income, not the whole company's.

    Others held 411mm of the group, and the filing does not say what they earned.
    """
    filed = {
        "NetIncomeLoss": [
            ("2020-06-01", "2020-08-31", 2251e6),
            ("2020-06-01", "2021-05-31", 13746e6),
            ("2021-06-01", "2021-08-31", 2457e6),
        ],
        "IncomeTaxExpenseBenefit": [
            ("2020-06-01", "2020-08-31", 344e6),
            ("2020-06-01", "2021-05-31", -747e6),
            ("2021-06-01", "2021-08-31", 224e6),
        ],
    }
    as_of = date(2021, 8, 31)
    held = {"MinorityInterest": ("2021-08-31", 411e6)}
    assert _pretax_income(_reader(filed, as_of, held)) is None
    assert _pretax_income(_reader(filed, as_of)) == pytest.approx(13952.0 - 867.0)


def test_a_filer_with_no_operating_income_tag_gets_ebit_from_pre_tax_income():
    """IBM files income before tax and interest expense, and never operating income.

    Datadog does file it, and without it the figure comes back to within a dollar
    in a thousand of its revenue. Its net interest has its other income in it.
    """
    payload = load_payload("DDOG")
    whole = build_financials("DDOG", facts=CompanyFacts(payload, "DDOG"))
    stripped = copy.deepcopy(payload)
    del stripped["facts"]["us-gaap"]["OperatingIncomeLoss"]
    fin = build_financials("DDOG", facts=CompanyFacts(stripped, "DDOG"))
    assert fin.ebit == pytest.approx(whole.ebit, abs=1e-3 * whole.revenue)
    assert fin.provenance["EBIT"].method.startswith("derived: pre-tax income")
    assert any("tags no recent operating income" in w for w in fin.warnings)


@pytest.mark.parametrize(
    "revenue, filed, ebit",
    [
        # 21st Century Fox to June 2018, when 24,093mm of costs left 6,307mm
        (
            30400.0,
            {
                "CostsAndExpenses": 24093.0,
                tags.PRETAX_INCOME[0]: 4410.0,
                "InterestExpense": 1248.0,
                "InvestmentIncomeInterest": 39.0,
                "IncomeLossFromEquityMethodInvestments": -138.0,
                "OtherNonoperatingIncomeExpense": -550.0,
            },
            6307.0,
        ),
        # Fox to June 2026: the net figure has the interest it earned in it
        (
            17126.0,
            {
                tags.PRETAX_INCOME[0]: 2278.0,
                "InterestExpenseNonoperating": 401.0,
                "InvestmentIncomeInterest": 127.0,
                "InterestIncomeExpenseNonoperatingNet": -274.0,
                "IncomeLossFromEquityMethodInvestments": -20.0,
                "OtherNonoperatingIncomeExpense": -773.0,
            },
            3345.0,
        ),
        # Omnicom in 2024, whose pre-tax income is struck before its investees'.
        # It tags 2,274.6mm of operating income too, left out here
        (
            15689.1,
            {
                tags.PRETAX_INCOME[1]: 2127.6,
                "InterestExpense": 247.9,
                "InvestmentIncomeInterest": 100.9,
                "IncomeLossFromEquityMethodInvestments": 6.9,
            },
            2274.6,
        ),
        # KLA to June 2026: its other income has the interest it earned in it, as
        # the three costs show
        (
            13579.476,
            {
                "CostOfRevenue": 5255.06,
                "ResearchAndDevelopmentExpense": 1532.118,
                "SellingGeneralAndAdministrativeExpense": 1131.518,
                tags.PRETAX_INCOME[0]: 5605.925,
                "InterestExpenseNonoperating": 284.44,
                "InvestmentIncomeInterest": 177.055,
                "OtherNonoperatingIncomeExpense": 229.585,
            },
            5660.78,
        ),
    ],
    ids=["21st Century Fox", "Fox", "Omnicom", "KLA"],
)
def test_a_derived_ebit_holds_nothing_booked_below_the_operating_line(
    revenue, filed, ebit
):
    """The bridge counts the cash and the stakes that earn this income."""
    year = ("2017-07-01", "2018-06-30")
    facts = facts_payload({tag: [(*year, v * 1e6)] for tag, v in filed.items()})
    read = _Reader(CompanyFacts(facts, "X"), date(2018, 6, 30))
    assert _ebit(read, revenue) == pytest.approx(ebit)
    formula = read.provenance["EBIT"].tag.split()
    assert formula[0] in tags.PRETAX_INCOME
    assert set(formula[2::2]) <= set(filed)


def _segments_total(filed: dict[str, float], year: tuple[str, str], revenue: float):
    """The EBIT read from a year's figures, and the reader that read it."""
    rows = {tag: [(*year, v * 1e6)] for tag, v in filed.items()}
    read = _Reader(CompanyFacts(facts_payload(rows), "X"), date.fromisoformat(year[1]))
    return _ebit(read, revenue), read


_DXC = {
    "Revenues": 12644.0,
    "CostsAndExpenses": 12326.0,
    "OperatingIncomeLoss": 970.0,
    tags.PRETAX_INCOME[0]: 318.0,
    "InterestExpense": 216.0,
    "InterestIncomeOperating": 181.0,
}


@pytest.mark.parametrize(
    "filed, year, ebit",
    [
        # Disney's 13,832mm of revenue less costs, less 819mm of restructuring,
        # is 13,013mm too
        (
            {
                "Revenues": 94425.0,
                "CostsAndExpenses": 80593.0,
                "OperatingIncomeLoss": 17551.0,
                tags.PRETAX_INCOME[0]: 12003.0,
                "InterestExpense": -1812.0,
                "InvestmentIncomeNet": 246.0,
                "InterestIncomeExpenseNonoperatingNet": -1305.0,
                "IncomeLossFromEquityMethodInvestments": 295.0,
            },
            ("2024-09-29", "2025-09-27"),
            13013.0,
        ),
        # DXC, whose costs have its interest in them
        (_DXC, ("2025-04-01", "2026-03-31"), 353.0),
    ],
    ids=["Disney", "DXC"],
)
def test_the_total_of_the_segments_is_not_the_companys_operating_income(
    filed, year, ebit
):
    """It is struck before corporate costs, so revenue less costs leaves less."""
    got, read = _segments_total(filed, year, filed["Revenues"])
    assert got == pytest.approx(ebit)
    assert read.provenance["EBIT"].method.startswith("derived: pre-tax income")
    assert f"{filed['OperatingIncomeLoss']:,.0f}mm" in read.warnings[0]
    assert "total of its segments" in read.warnings[0]


def test_a_total_of_the_segments_with_no_pretax_income_beside_it_is_refused():
    """Perspecta, once part of DXC, tags such a total and no pre-tax income."""
    filed = {tag: v for tag, v in _DXC.items() if tag != tags.PRETAX_INCOME[0]}
    with pytest.raises(MissingDataError, match="total of its segments"):
        _segments_total(filed, ("2025-04-01", "2026-03-31"), 12644.0)


def test_one_period_over_its_bound_leaves_operating_income_as_tagged():
    """Crown Castle booked 362mm of other income beside its costs in late 2020. In
    the six periods before, its operating income is revenue less costs."""
    filed = {
        "Revenues": [5763, 1421, 1440, 2861, 1486, 4347, 5840],
        "CostsAndExpenses": [4204, 1057, 1057, 2113, 1052, 3166, 4339],
        "OperatingIncomeLoss": [1559, 364, 383, 748, 434, 1181, 1863],
        tags.PRETAX_INCOME[1]: [881, 190, 206, 397, 168, 564, 1076],
        "InterestExpenseDebt": [683, 175, 178, 353, 168, 521, 689],
    }
    periods = [
        ("2019-01-01", "2019-12-31"),
        ("2020-01-01", "2020-03-31"),
        ("2020-04-01", "2020-06-30"),
        ("2020-01-01", "2020-06-30"),
        ("2020-07-01", "2020-09-30"),
        ("2020-01-01", "2020-09-30"),
        ("2020-01-01", "2020-12-31"),
    ]
    rows = {
        tag: [(*period, val * 1e6) for period, val in zip(periods, vals, strict=True)]
        for tag, vals in filed.items()
    }
    read = _Reader(CompanyFacts(facts_payload(rows), "X"), date(2020, 12, 31))
    assert _ebit(read, 5840.0) == pytest.approx(1863.0)
    assert not read.warnings


def test_an_earlier_years_ebit_is_read_the_way_the_later_ones_was():
    """DXC tags the total of its segments in every year. Its costs left more than that
    in the year to September 2021, so the tag stands. They left a loss the year before,
    which on its own would be built up from pre-tax income."""
    now, before = ("2020-10-01", "2021-09-30"), ("2019-10-01", "2020-09-30")
    filed = {
        "Revenues": (16_841, 18_892),
        "CostsAndExpenses": (15_480, 22_858),
        "OperatingIncomeLoss": (1_307, 1_353),
        tags.PRETAX_BEFORE_INVESTEES: (1_361, -3_966),
        "InterestExpense": (282, 390),
        "InterestIncomeOperating": (86, 116),
    }
    rows = {
        tag: [(*now, a * 1e6), (*before, b * 1e6)] for tag, (a, b) in filed.items()
    }
    facts = CompanyFacts(facts_payload(rows), "DXC")
    later, earlier = date(2021, 9, 30), date(2020, 9, 30)
    read = _Reader(facts, later)
    assert _ebit(read, 16_841.0) == 1_307
    tagged = read.provenance["EBIT"]
    assert earlier_ebit(facts, earlier, 18_892.0, tagged)[0] == 1_353

    built = replace(tagged, method="derived: from pre-tax income")
    value, source = earlier_ebit(facts, earlier, 18_892.0, built)
    assert value == -3_966 + 390 - 116 == -3_692
    assert source.method.startswith("derived")


def test_an_earlier_year_with_nothing_to_build_ebit_from_is_left_out():
    """DXC tags 1,702mm for the year to September 2017 and no pre-tax income covers it,
    so there is nothing to set beside the figure built for the year after."""
    year = ("2016-10-01", "2017-09-30")
    rows = {"Revenues": [(*year, 14_495e6)], "OperatingIncomeLoss": [(*year, 1_702e6)]}
    facts = CompanyFacts(facts_payload(rows), "DXC")
    _, tagged = facts.resolve_ttm("EBIT", tags.EBIT, date(2017, 9, 30))
    built = replace(tagged, method="derived: from pre-tax income")
    value, source = earlier_ebit(facts, date(2017, 9, 30), 14_495.0, built)
    assert value is None
    assert source.tag is None


def _without_gross_profit(ticker: str) -> CompanyFacts:
    payload = copy.deepcopy(load_payload(ticker))
    del payload["facts"]["us-gaap"]["GrossProfit"]
    return CompanyFacts(payload, ticker)


def test_gross_profit_is_built_where_only_the_cost_of_revenue_is_filed():
    """Alphabet, Meta and Netflix file the cost and no gross profit. Zscaler files
    both, so what is built has to come to what it filed."""
    filed = build_financials("ZS", facts=load_facts("ZS"))
    built = build_financials("ZS", facts=_without_gross_profit("ZS"))
    assert filed.provenance["gross profit"].tag == "GrossProfit"
    assert built.gross_profit == pytest.approx(filed.gross_profit) == 2_574.894
    source = built.provenance["gross profit"]
    assert source.tag == f"{built.provenance['revenue'].tag} - CostOfRevenue"
    assert source.method == "derived: revenue less the cost of it"
    assert source.filed == filed.provenance["gross profit"].filed


def test_the_cost_of_goods_and_services_alone_gives_no_gross_profit():
    """The tag leaves out what other revenue costs. It is 113mm of Crown Castle's
    costs for 2025, on 4,264mm of revenue that is mostly rent."""
    year = ("2025-01-01", "2025-12-31")
    filed = {
        "Revenues": [(*year, 4264e6)],
        "CostOfGoodsAndServicesSold": [(*year, 113e6)],
    }
    read = _Reader(CompanyFacts(facts_payload(filed), "X"), date(2025, 12, 31))
    assert _gross_profit(read, 4264.0) is None
    assert read.provenance["gross profit"].tag is None


def test_operating_income_that_is_filed_but_cannot_be_tiled_is_still_refused():
    payload = load_payload("DDOG")
    thin = copy.deepcopy(payload)
    rows = thin["facts"]["us-gaap"]["OperatingIncomeLoss"]["units"]["USD"]
    thin["facts"]["us-gaap"]["OperatingIncomeLoss"]["units"]["USD"] = [r for r in rows if r["end"] < "2026-01-01"]
    with pytest.raises(MissingDataError, match="EBIT"):
        build_financials("DDOG", facts=CompanyFacts(thin, "DDOG"))


def test_a_filer_that_stopped_tagging_operating_income_gets_it_derived_too():
    """KLA's last OperatingIncomeLoss fact is from 2015."""
    payload = load_payload("DDOG")
    lapsed = copy.deepcopy(payload)
    rows = lapsed["facts"]["us-gaap"]["OperatingIncomeLoss"]["units"]["USD"]
    lapsed["facts"]["us-gaap"]["OperatingIncomeLoss"]["units"]["USD"] = [r for r in rows if r["end"] < "2024-01-01"]
    fin = build_financials("DDOG", facts=CompanyFacts(lapsed, "DDOG"))
    assert fin.provenance["EBIT"].method.startswith("derived: pre-tax income")


def _without_diluted(loss: bool):
    payload = load_payload("DDOG")
    out = copy.deepcopy(payload)
    del out["facts"]["us-gaap"]["WeightedAverageNumberOfDilutedSharesOutstanding"]
    if loss:
        for row in out["facts"]["us-gaap"]["NetIncomeLoss"]["units"]["USD"]:
            row["val"] = -abs(row["val"])
    return out


def test_a_loss_maker_with_no_diluted_count_is_valued_on_its_basic_one():
    """Take-Two files a basic weighted count and no diluted one."""
    fin = build_financials("DDOG", facts=CompanyFacts(_without_diluted(loss=True), "DDOG"))
    assert fin.net_income < 0
    assert fin.diluted_shares == pytest.approx(fin.basic_shares)
    assert any("every potential share is anti-dilutive" in w for w in fin.warnings)


def test_a_loss_makers_one_count_is_both_its_basic_and_its_diluted():
    """Proofpoint and Rocket Fuel tag a single count for the two, and were refused.

    With a net loss the two are the same number, and a filer may say so by
    tagging it once.
    """
    payload = _without_diluted(loss=True)
    gaap = payload["facts"]["us-gaap"]
    count = gaap.pop("WeightedAverageNumberOfSharesOutstandingBasic")
    gaap["WeightedAverageNumberOfShareOutstandingBasicAndDiluted"] = count
    fin = build_financials("DDOG", facts=CompanyFacts(payload, "DDOG"))
    assert fin.diluted_shares == fin.basic_shares
    known = build_financials("DDOG", facts=load_facts("DDOG"))
    assert fin.basic_shares == pytest.approx(known.basic_shares)
    assert not any(w.startswith("Diluted shares") for w in fin.warnings)


def test_a_share_count_is_read_across_the_split_of_one_tag_into_two():
    """Datadog's 10-K for 2020 has one count, and its 10-Qs of 2021 have two.

    The year to September 2021 is 2020's count less its first nine months, plus
    2021's nine, weighted by days. No one tag has all three, so it was refused,
    along with CrowdStrike, Okta, Twilio and Snowflake at the same date.
    """
    one = "WeightedAverageNumberOfShareOutstandingBasicAndDiluted"
    two = [
        ("2020-01-01", "2020-09-30", 299.105e6),
        ("2021-01-01", "2021-09-30", 308.115e6),
    ]
    filed = {
        one: [
            ("2020-01-01", "2020-09-30", 299.105e6),
            ("2020-01-01", "2020-12-31", 300.0e6),
        ],
        "WeightedAverageNumberOfDilutedSharesOutstanding": two,
        "WeightedAverageNumberOfSharesOutstandingBasic": two,
    }
    read = _Reader(CompanyFacts(facts_payload(filed), "DDOG"), date(2021, 9, 30))
    year = (300.0 * 366 - 299.105 * 274 + 308.115 * 273) / 365
    assert _diluted_shares(read) == pytest.approx(year, abs=0.001)
    assert read.provenance["diluted shares"].tag == (
        f"{one} then WeightedAverageNumberOfDilutedSharesOutstanding"
    )
    assert not read.warnings


def test_a_diluted_count_is_not_read_across_from_a_different_one():
    """A year made from a diluted count and a count that is not it would be neither."""
    filed = {
        "WeightedAverageNumberOfShareOutstandingBasicAndDiluted": [
            ("2020-01-01", "2020-09-30", 299.105e6),
            ("2020-01-01", "2020-12-31", 300.0e6),
        ],
        "WeightedAverageNumberOfDilutedSharesOutstanding": [
            ("2020-01-01", "2020-09-30", 330.0e6),
            ("2021-01-01", "2021-09-30", 340.0e6),
        ],
        "NetIncomeLoss": [
            ("2020-01-01", "2020-09-30", -8.4e6),
            ("2020-01-01", "2020-12-31", -24.5e6),
            ("2021-01-01", "2021-09-30", -27.9e6),
        ],
    }
    read = _Reader(CompanyFacts(facts_payload(filed), "X"), date(2021, 9, 30))
    with pytest.raises(MissingDataError, match="diluted shares"):
        _diluted_shares(read)


def test_a_loss_maker_with_neither_count_is_refused_naming_both_ladders():
    """The refusal named only the basic ladder, the last one the fallback tried.

    Slack's recorded facts at its deal date carry neither count, and the
    refusal read "could not source 'diluted shares'" with
    WeightedAverageNumberOfSharesOutstandingBasic as the only tag tried.
    """
    payload = _without_diluted(loss=True)
    del payload["facts"]["us-gaap"]["WeightedAverageNumberOfSharesOutstandingBasic"]
    with pytest.raises(MissingDataError) as refused:
        build_financials("DDOG", facts=CompanyFacts(payload, "DDOG"))
    assert refused.value.concept == "diluted shares"
    assert refused.value.tags_tried == [
        *tags.single(tags.DILUTED_SHARES),
        *tags.single(tags.BASIC_SHARES),
    ]
    assert "the basic weighted average would stand in" in str(refused.value)


def test_the_annual_fallback_takes_the_latest_year_on_any_rung():
    """A retired rung keeps its last annual figure forever.

    Disney's operating lease cost is annual only, and at May 2024 comes from
    LeaseCost for fiscal 2023, 1,318mm. Given a fiscal 2018 rent expense under
    OperatingLeasesRentExpenseNet, a rung above it that Disney stopped
    tagging, the fallback took the first rung with any annual figure and read
    900mm from five years before.
    """
    payload = load_payload("DIS")
    payload["facts"]["us-gaap"]["OperatingLeasesRentExpenseNet"] = {
        "units": {"USD": [{"start": "2017-10-01", "end": "2018-09-29", "val": 900_000_000, "filed": "2018-11-21", "form": "10-K"}]}
    }
    fin = build_financials("DIS", facts=CompanyFacts(payload, "DIS", knowledge_date=date(2024, 5, 7)))
    assert fin.operating_lease_cost == pytest.approx(1318.0)
    assert fin.provenance["operating lease cost"].periods == ["2022-10-02..2023-09-30"]


def test_a_year_over_before_the_trailing_one_began_is_not_read_for_it():
    """Workday last tagged DepreciationAndAmortization for the year to January 2019.

    Its statements to July 2026 took that 198.1mm as the trailing year's, so the
    EBITDA of a company with 10.2bn of revenue held the depreciation of one with 2.8bn.
    """
    filed = {"DepreciationAndAmortization": [("2018-02-01", "2019-01-31", 198.1e6)]}
    value, source = CompanyFacts(facts_payload(filed), "WDAY").resolve_ttm(
        "D&A", tags.DA, date(2026, 7, 31), required=False, allow_annual_fallback=True
    )
    assert value is None
    assert (source.tag, source.method) == (None, "unavailable")
    assert source.note == (
        "last reported for 2018-02-01..2019-01-31, which was over before the "
        "trailing twelve months began"
    )


@pytest.mark.parametrize(
    "start, end, read",
    [
        ("2024-10-01", "2025-09-30", True),  # three months of it are in that year
        ("2024-07-01", "2025-06-30", False),  # it ended the day before that year began
        ("2024-06-30", "2025-06-28", False),  # the same, on a 52-week calendar
    ],
)
def test_a_fiscal_year_must_reach_into_the_trailing_one(start, end, read):
    filed = facts_payload({"ShareBasedCompensation": [(start, end, 40e6)]})
    value, _ = CompanyFacts(filed, "X").resolve_ttm(
        "SBC", tags.SBC, date(2026, 6, 30), required=False, allow_annual_fallback=True
    )
    assert value == (40e6 if read else None)


def test_operating_cash_flow_filed_for_continuing_operations_is_read():
    """Apple, Cisco and Booking tagged the line so for years.

    Their other tag stopped before it, so the fallback read a year long past.
    """
    payload = load_payload("DDOG")
    gaap = payload["facts"]["us-gaap"]
    total = "NetCashProvidedByUsedInOperatingActivities"
    gaap[f"{total}ContinuingOperations"] = gaap.pop(total)
    fin = build_financials("DDOG", facts=CompanyFacts(payload, "DDOG"))
    assert fin.cfo == build_financials("DDOG", facts=load_facts("DDOG")).cfo
    assert fin.cfo is not None


def test_the_whole_operating_cash_flow_is_read_before_its_continuing_part():
    """eBay files both, and a sold business's cash is only in the whole."""
    payload = load_payload("DDOG")
    gaap = payload["facts"]["us-gaap"]
    total = "NetCashProvidedByUsedInOperatingActivities"
    part = copy.deepcopy(gaap[total])
    for row in part["units"]["USD"]:
        row["val"] *= 0.9
    gaap[f"{total}ContinuingOperations"] = part
    fin = build_financials("DDOG", facts=CompanyFacts(payload, "DDOG"))
    assert fin.provenance["cash from operations"].tag == total


def test_operating_cash_flow_is_read_across_a_change_of_tag():
    """Booking filed 2017 for continuing operations and moved to the whole in 2018.

    The nine months of 2017 are under both and agree, so it is one figure, and the
    year to September 2018 is the first tag's year less its nine months plus the
    second's. Without the join it fell back to 2017's 4,662mm.
    """
    total = "NetCashProvidedByUsedInOperatingActivities"
    nine_months = ("2017-01-01", "2017-09-30", 3488.425e6)
    filed = {
        f"{total}ContinuingOperations": [
            nine_months,
            ("2017-01-01", "2017-12-31", 4662.036e6),
        ],
        total: [nine_months, ("2018-01-01", "2018-09-30", 4254.188e6)],
    }
    value, source = CompanyFacts(facts_payload(filed), "BKNG").resolve_ttm(
        "CFO", tags.CFO, date(2018, 9, 30), allow_annual_fallback=True
    )
    assert value == pytest.approx(5427.799e6)
    assert source.tag == f"{total}ContinuingOperations then {total}"


def _reader(filed: dict, as_of: date, balances: dict | None = None) -> _Reader:
    """A reader of these flows, and of one balance under each of these tags."""
    payload = facts_payload(filed)
    for tag, (end, value) in (balances or {}).items():
        row = {"end": end, "val": value, "form": "10-K", "filed": end}
        payload["facts"]["us-gaap"][tag] = {"units": {"USD": [row]}}
    return _Reader(CompanyFacts(payload, "X"), as_of)


def _depreciation_and_amortisation(filed: dict, as_of: date, balances=None):
    read = _reader(filed, as_of, balances)
    return _depreciation(read), read.provenance["D&A"]


def _capital_spending(filed: dict, as_of: date):
    read = _reader(filed, as_of)
    return _capital_expenditure(read), read.provenance["capital expenditure"]


@pytest.mark.parametrize(
    "property_note, cash_flow", [(602.8, 940.0), (158.9, 37.5)], ids=["eBay", "HubSpot"]
)
def test_neither_tag_for_the_whole_charge_is_always_the_whole(property_note, cash_flow):
    """eBay's year to 2011 has the whole under one of the two and HubSpot's to
    June 2026 has it under the other, so the size says which, not the name."""
    year = ("2025-07-01", "2026-06-30")
    value, source = _depreciation_and_amortisation(
        {
            "DepreciationDepletionAndAmortization": [(*year, property_note * 1e6)],
            "DepreciationAndAmortization": [(*year, cash_flow * 1e6)],
        },
        date(2026, 6, 30),
    )
    assert value == pytest.approx(max(property_note, cash_flow))
    rungs = [" + ".join(r) if isinstance(r, tuple) else r for r in tags.DA]
    assert source.tags_tried[0] == source.tag
    assert sorted(source.tags_tried) == sorted(rungs)


def test_a_total_below_the_amortisation_alone_is_read_as_the_depreciation():
    """Cisco's 700mm for the year to July 2026 is the depreciation of its property,
    and its EBITDA was built without the 916mm it amortised."""
    year = ("2025-07-27", "2026-07-25")
    value, source = _depreciation_and_amortisation(
        {
            "DepreciationDepletionAndAmortization": [(*year, 700e6)],
            "AmortizationOfIntangibleAssets": [(*year, 916e6)],
        },
        date(2026, 7, 25),
    )
    assert value == pytest.approx(1_616.0)
    assert source.tag == (
        "DepreciationDepletionAndAmortization + AmortizationOfIntangibleAssets"
    )
    assert source.note == (
        "DepreciationDepletionAndAmortization is less than the amortisation of "
        "intangibles alone, so it is not read as the whole charge"
    )


def test_depreciation_filed_apart_is_read_and_not_a_total_with_some_of_each():
    """Take-Two's 198.5mm for the year to March 2026 is one line of its income
    statement, and 32.1mm of the 725.7mm it amortised is in it already."""
    year = ("2025-04-01", "2026-03-31")
    before, latest = ("2025-04-01", "2025-06-30"), ("2026-04-01", "2026-06-30")
    value, source = _depreciation_and_amortisation(
        {
            "DepreciationDepletionAndAmortization": [
                (*before, 50.4e6), (*year, 198.5e6), (*latest, 48.2e6)
            ],
            "Depreciation": [(*before, 42.1e6), (*year, 166.4e6), (*latest, 40.1e6)],
            "AmortizationOfIntangibleAssets": [(*year, 725.7e6)],
        },
        date(2026, 6, 30),
    )
    assert value == pytest.approx(892.1)
    assert source.tag == "Depreciation + AmortizationOfIntangibleAssets"
    assert source.is_earlier_year
    assert "is less than the amortisation" in source.note


def test_what_has_been_amortised_to_date_is_not_the_years_charge():
    """Arista's 10-K for 2024 tagged the 159.9mm its intangibles had lost since it
    bought them as the year's, beside a whole charge of 62.0mm."""
    year = ("2024-01-01", "2024-12-31")
    value, source = _depreciation_and_amortisation(
        {
            "DepreciationDepletionAndAmortization": [(*year, 62.0e6)],
            "AmortizationOfIntangibleAssets": [(*year, 159.9e6)],
        },
        date(2024, 12, 31),
        {"FiniteLivedIntangibleAssetsAccumulatedAmortization": (year[1], 159.9e6)},
    )
    assert value == pytest.approx(62.0)
    assert source.tag == "DepreciationDepletionAndAmortization"
    assert source.note is None


def test_last_years_charge_has_the_amortisation_in_it_where_this_years_has():
    """Cisco amortised 698mm in the year to July 2024, just under the 700mm of
    depreciation, and 1,028mm in the year after."""
    then, now = ("2023-07-30", "2024-07-27"), ("2024-07-28", "2025-07-26")
    payload = facts_payload(
        {
            "DepreciationDepletionAndAmortization": [(*then, 700e6), (*now, 700e6)],
            "AmortizationOfIntangibleAssets": [(*then, 698e6), (*now, 1_028e6)],
        }
    )
    read = _Reader(CompanyFacts(payload, "X"), date(2025, 7, 26))
    assert _depreciation(read) == pytest.approx(1_728.0)
    earlier, _ = earlier_depreciation(
        read.facts, date(2024, 7, 27), read.provenance["D&A"]
    )
    assert earlier == pytest.approx(1_398.0)


def test_last_years_charge_is_a_fiscal_years_where_this_years_is():
    """Take-Two gives its amortisation in its 10-K alone. The change in its margin
    was blank once the fiscal year stood in for the trailing one."""
    then, now = ("2024-04-01", "2025-03-31"), ("2025-04-01", "2026-03-31")
    payload = facts_payload(
        {
            "Depreciation": [(*then, 153.9e6), (*now, 166.4e6)],
            "AmortizationOfIntangibleAssets": [(*then, 922.6e6), (*now, 725.7e6)],
        }
    )
    read = _Reader(CompanyFacts(payload, "X"), date(2026, 6, 30))
    assert _depreciation(read) == pytest.approx(892.1)
    earlier, source = earlier_depreciation(
        read.facts, date(2025, 6, 30), read.provenance["D&A"]
    )
    assert earlier == pytest.approx(1_076.5)
    assert source.is_earlier_year


@pytest.mark.parametrize("lines", [(485.0, 659.0), (659.0, 485.0)])
def test_the_larger_of_two_amortisation_lines_is_added_to_depreciation(lines):
    """Intuit's 485mm is the line of its operating expenses. Its cash flow statement
    adds back 659mm, with the 174mm charged to its cost of revenue."""
    year = ("2025-08-01", "2026-07-31")
    expense, adjustment = lines
    value, source = _depreciation_and_amortisation(
        {
            "Depreciation": [(*year, 187e6)],
            "AmortizationOfIntangibleAssets": [(*year, expense * 1e6)],
            "AdjustmentForAmortization": [(*year, adjustment * 1e6)],
        },
        date(2026, 7, 31),
    )
    assert value == pytest.approx(846.0)


@pytest.mark.parametrize(
    "depreciation, held, at",
    [(25_237.0, 8_894.0, "2026-06-30"), (2_122.0, 238.0, "2025-12-31")],
    ids=["Alphabet", "Texas Instruments"],
)
def test_depreciation_stands_alone_where_little_is_left_to_amortise(
    depreciation, held, at
):
    """Neither tags any amortisation, so neither had an EBITDA."""
    year = ("2025-07-01", "2026-06-30")
    read = _reader(
        {"Depreciation": [(*year, depreciation * 1e6)]},
        date(2026, 6, 30),
        {"FiniteLivedIntangibleAssetsNet": (at, held * 1e6)},
    )
    assert _depreciation(read) == pytest.approx(depreciation)
    assert read.provenance["D&A"].tag == "Depreciation"
    assert read.warnings == [
        "D&A is depreciation alone, because the filer tags no amortisation. It had "
        f"{held:,.0f}mm of intangible assets left to amortise at {at}."
    ]


@pytest.mark.parametrize(
    "balances",
    [{"FiniteLivedIntangibleAssetsNet": ("2025-05-04", 34_053e6)}, {}],
    ids=["much to amortise", "not said"],
)
def test_depreciation_alone_is_no_charge_for_a_filer_that_may_amortise_more(balances):
    """Broadcom's 589mm was beside 34,053mm of intangibles, 8,062mm of which went
    that fiscal year, and until its next 10-K nothing it tagged said so."""
    year = ("2024-05-06", "2025-05-04")
    read = _reader({"Depreciation": [(*year, 589e6)]}, date(2025, 5, 4), balances)
    assert _depreciation(read) is None
    assert read.provenance["D&A"].tag is None
    assert read.warnings == []


def test_amortisation_filed_as_an_adjustment_is_added_to_depreciation():
    """Jack Henry's cash flow statement has the two lines, and no EBITDA was built."""
    year = ("2025-07-01", "2026-06-30")
    value, source = _depreciation_and_amortisation(
        {
            "Depreciation": [(*year, 42.1e6)],
            "AdjustmentForAmortization": [(*year, 171.1e6)],
        },
        date(2026, 6, 30),
    )
    assert value == pytest.approx(213.2)
    assert source.tag == "Depreciation + AdjustmentForAmortization"


def test_other_depreciation_is_read_where_nothing_else_covers_the_year():
    """Workday's whole charge has been under this tag since fiscal 2020."""
    value, source = _depreciation_and_amortisation(
        {
            "DepreciationAndAmortization": [("2018-02-01", "2019-01-31", 198.1e6)],
            "OtherDepreciationAndAmortization": [
                ("2025-02-01", "2026-01-31", 347e6),
            ],
        },
        date(2026, 1, 31),
    )
    assert value == pytest.approx(347.0)
    assert source.tag == "OtherDepreciationAndAmortization"
    assert "acquired intangibles" in source.note


def test_other_depreciation_does_not_displace_a_fuller_figure():
    """At Marvell it leaves out the amortisation of acquired intangibles.

    Its quarters tile to 368.8mm. The year to January 2026, 1,163.7mm with that
    amortisation in it, is all the two fuller tags give, and it is the better figure.
    """
    year = ("2025-02-02", "2026-01-31")
    value, source = _depreciation_and_amortisation(
        {
            "Depreciation": [(*year, 221.7e6)],
            "AmortizationOfIntangibleAssets": [(*year, 942.0e6)],
            "OtherDepreciationAndAmortization": [
                ("2025-08-03", "2026-01-31", 180.3e6),
                ("2026-02-01", "2026-08-01", 188.5e6),
            ],
        },
        date(2026, 8, 1),
    )
    assert value == pytest.approx(1163.7)
    assert source.tag == "Depreciation + AmortizationOfIntangibleAssets"


def test_capital_spending_is_not_read_from_investments_in_other_assets():
    """Microchip's cash flow statement has both lines, and the smaller one was read.

    Its capital expenditures carry the tag for other property, plant and equipment,
    and its investments in other assets the tag for productive assets.
    """
    year = ("2014-04-01", "2015-03-31")
    value, source = _capital_spending(
        {
            "PaymentsToAcquireOtherPropertyPlantAndEquipment": [(*year, 149.472e6)],
            "PaymentsToAcquireProductiveAssets": [(*year, 6.663e6)],
        },
        date(2015, 3, 31),
    )
    assert value == pytest.approx(149.472)
    assert source.tag == "PaymentsToAcquireOtherPropertyPlantAndEquipment"


def test_capital_spending_is_read_across_a_change_of_tag():
    """Arista's 10-K carries one tag and its 10-Qs another.

    The year to September 2021 is 2020's figure, less its first nine months, plus
    2021's. Without the two read as one line it was 2020's 15.4mm.
    """
    value, source = _capital_spending(
        {
            "PaymentsToAcquireProductiveAssets": [
                ("2020-01-01", "2020-12-31", 15.384e6)
            ],
            "PaymentsToAcquirePropertyPlantAndEquipment": [
                ("2020-01-01", "2020-09-30", 7.701e6),
                ("2021-01-01", "2021-09-30", 55.455e6),
            ],
        },
        date(2021, 9, 30),
    )
    assert value == pytest.approx(63.138)
    assert source.tag == (
        "PaymentsToAcquireProductiveAssets then "
        "PaymentsToAcquirePropertyPlantAndEquipment"
    )


SOFTWARE_LINE = [
    ("2025-02-01", "2025-07-31", 12.213e6),
    ("2025-02-01", "2026-01-31", 29.131e6),
    ("2026-02-01", "2026-07-31", 9.773e6),
]


def test_a_software_line_that_took_in_property_is_capital_spending():
    """Veeva put the two on one line in 2020, under the tag of the second. For the year
    before it had filed 3.1mm and 1.2mm, and it filed that year again as 4.3mm.
    """
    value, source = _capital_spending(
        {
            "PaymentsForSoftware": [
                ("2019-02-01", "2020-01-31", 4.321e6),
                *SOFTWARE_LINE,
            ],
            "PaymentsToAcquirePropertyPlantAndEquipment": [
                ("2019-02-01", "2020-01-31", 3.113e6)
            ],
        },
        date(2026, 7, 31),
    )
    assert value == pytest.approx(26.691)
    assert source.tag == "PaymentsForSoftware"


def test_a_software_line_beside_property_is_not_capital_spending():
    """NetSuite's was 2.1mm in 2013, beside 20.3mm of property."""
    value, _ = _capital_spending(
        {
            "PaymentsForSoftware": [
                ("2013-01-01", "2013-12-31", 2.1e6),
                ("2014-01-01", "2014-12-31", 2.6e6),
            ],
            "PaymentsToAcquirePropertyPlantAndEquipment": [
                ("2013-01-01", "2013-12-31", 20.3e6)
            ],
        },
        date(2014, 12, 31),
    )
    assert value is None


def test_what_a_property_company_builds_is_its_capital_spending():
    """Digital Realty has had it under this tag since 2009, and none of the others."""
    value, source = _capital_spending(
        {
            "PaymentsToDevelopRealEstateAssets": [
                ("2025-01-01", "2025-03-31", 787.303e6),
                ("2025-01-01", "2025-12-31", 3_181.179e6),
                ("2026-01-01", "2026-03-31", 870.038e6),
            ]
        },
        date(2026, 3, 31),
    )
    assert value == pytest.approx(3_263.914)
    assert source.tag == "PaymentsToDevelopRealEstateAssets"
    assert source.note is None


def test_other_productive_assets_are_capital_spending_where_nothing_else_is_filed():
    """Verizon has had its whole capital expenditure under this tag since 2019."""
    value, source = _capital_spending(
        {
            "PaymentsToAcquireOtherProductiveAssets": [
                ("2025-01-01", "2025-12-31", 17011e6)
            ]
        },
        date(2025, 12, 31),
    )
    assert value == pytest.approx(17011.0)
    assert "no other tag covers the year" in source.note


def test_other_productive_assets_do_not_displace_a_fuller_figure():
    """At Synopsys they are 3.0mm beside 99.0mm of property and equipment."""
    value, source = _capital_spending(
        {
            "PaymentsToAcquirePropertyPlantAndEquipment": [
                ("2017-11-01", "2018-10-31", 98.976e6)
            ],
            "PaymentsToAcquireOtherProductiveAssets": [
                ("2018-02-01", "2019-01-31", 2.950e6)
            ],
        },
        date(2019, 1, 31),
    )
    assert value == pytest.approx(98.976)
    assert source.tag == "PaymentsToAcquirePropertyPlantAndEquipment"


def test_a_profitable_filer_with_no_diluted_count_is_refused():
    with pytest.raises(MissingDataError, match="diluted shares"):
        build_financials("DDOG", facts=CompanyFacts(_without_diluted(loss=False), "DDOG"))


def test_a_diluted_count_filed_too_thinly_to_tile_is_refused_not_replaced():
    """MongoDB files a diluted count it cannot tile at some dates; the basic count is no substitute."""
    payload = _without_diluted(loss=True)
    original = load_payload("DDOG")
    rows = copy.deepcopy(original["facts"]["us-gaap"]["WeightedAverageNumberOfDilutedSharesOutstanding"])
    rows["units"]["shares"] = [r for r in rows["units"]["shares"] if r["end"] < "2026-01-01"]
    payload["facts"]["us-gaap"]["WeightedAverageNumberOfDilutedSharesOutstanding"] = rows
    with pytest.raises(MissingDataError, match="diluted shares"):
        build_financials("DDOG", facts=CompanyFacts(payload, "DDOG"))


def test_notes_tagged_as_long_term_debt_as_well_are_counted_once():
    """Zscaler tags its convertible notes as LongTermDebt too.

    Until mid-2025 nothing ranks above LongTermDebt on its straight-debt
    ladder, so the notes were read there and again on the convertible line:
    2,282mm of debt in the bridge against the 1,141mm Zscaler owed.
    """
    facts = load_facts("ZS", knowledge_date=date(2024, 3, 15))
    fin = build_financials("ZS", facts=facts)
    assert fin.as_of == date(2024, 1, 31)
    assert fin.straight_debt == 0.0
    assert fin.convertible_debt == pytest.approx(1141.011)
    assert any("notes tagged twice" in w for w in fin.warnings)


def test_an_expense_signed_both_ways_is_read_as_its_size():
    """Disney signs its 10-K InterestExpense facts negative and its 10-Qs positive.

    The fourth quarter, derived as the year less nine months, came out at
    -3,208mm, and trailing interest expense at -1,829mm, which put Disney's
    interest coverage below zero and its synthetic rating at BBB.
    """
    fin = build_financials("DIS", facts=load_facts("DIS"))
    assert fin.interest_expense == pytest.approx(1795.0)
    note = fin.provenance["interest expense"].note
    assert note and "read as its size" in note


@pytest.mark.parametrize(
    "ticker, known, expected",
    [("DDOG", date(2024, 11, 20), 5.717), ("CRWD", date(2024, 11, 27), 26.069), ("VZ", date(2024, 10, 25), 6604.0)],
)
def test_interest_expense_is_read_across_the_move_to_a_new_tag(ticker, known, expected):
    """Filers moved interest expense from InterestExpense to InterestExpenseNonoperating in 2024.

    A trailing year straddling the move has its early periods under the old
    tag and its late ones under the new, so neither tiled it alone and
    interest expense came back as nothing. Verizon's year to September 2024
    is fiscal 2023's 5,524mm less its first nine months' 3,925mm, both
    filed before the move, plus 2024's nine months of 5,005mm filed after it.
    """
    fin = build_financials(ticker, facts=load_facts(ticker, knowledge_date=known))
    assert fin.interest_expense == pytest.approx(expected, abs=0.001)
    assert fin.provenance["interest expense"].tag == "InterestExpense then InterestExpenseNonoperating"


def test_a_net_interest_figure_is_read_as_a_cost():
    """Interest income less expense runs either way, so its facts are not read as sizes.

    Datadog's nonoperating interest expense, moved onto InterestIncomeExpenseNet
    as the net expense it would be there, with 2026 turned to net income. The
    trailing year at 30 June 2026 is the second half of 2025's net expense of
    5.0mm set against the first half of 2026's net income of 6.4mm. Read as
    sizes, the income was added to the expense and the year came out at 11.4mm.
    The tag counts income as positive and this line counts a cost as positive.
    """
    payload = load_payload("DDOG")
    gaap = payload["facts"]["us-gaap"]
    rows = gaap["InterestExpenseNonoperating"]["units"]["USD"]
    for tag in tags.INTEREST_EXPENSE_GROSS:
        gaap.pop(tag, None)
    gaap["InterestIncomeExpenseNet"] = {
        "units": {
            "USD": [
                {**row, "val": row["val"] if row["start"] >= "2026" else -row["val"]}
                for row in rows
            ]
        }
    }
    fin = build_financials("DDOG", facts=CompanyFacts(payload, "DDOG"))
    assert fin.provenance["interest expense"].tag == "InterestIncomeExpenseNet"
    assert fin.interest_expense == pytest.approx((11.059 - 6.038) - 6.374)
    assert fin.interest_is_net


def _read_interest(filed: dict, as_of: date, **options):
    read = _Reader(CompanyFacts(facts_payload(filed), "X"), as_of)
    return _interest_expense(read, **options), read


@pytest.mark.parametrize(
    "filed, expected",
    [
        # Texas Instruments, since 2011
        ({"InterestAndDebtExpense": [("2025-01-01", "2025-12-31", 543e6)]}, 543.0),
        # Nexstar's 10-K for 2025
        ({"InterestExpenseOperating": [("2025-01-01", "2025-12-31", 379e6)]}, 379.0),
        # Charter since 2025, income less expense
        (
            {
                "InterestIncomeExpenseNonoperatingNet": [
                    ("2025-01-01", "2025-12-31", -5042e6)
                ]
            },
            5042.0,
        ),
    ],
)
def test_interest_is_read_under_each_name_it_is_filed_by(filed, expected):
    value, read = _read_interest(filed, date(2025, 12, 31))
    assert value == pytest.approx(expected)
    assert read.tag("interest expense") in filed


def test_interest_is_read_across_any_two_of_its_expense_tags():
    """AppLovin's 10-K tags InterestAndDebtExpense and its 10-Qs another."""
    value, read = _read_interest(
        {
            "InterestAndDebtExpense": [("2024-01-01", "2024-12-31", 317.2e6)],
            "InterestExpenseNonoperating": [
                ("2024-01-01", "2024-09-30", 223.3e6),
                ("2025-01-01", "2025-09-30", 155.7e6),
            ],
        },
        date(2025, 9, 30),
    )
    assert value == pytest.approx(317.2 - 223.3 + 155.7)


def test_net_interest_read_across_two_tags_is_still_a_cost():
    """Charter changed the tag of its net interest in the third quarter of 2024."""
    value, read = _read_interest(
        {
            "InterestIncomeExpenseNet": [
                ("2023-01-01", "2023-09-30", -3869e6),
                ("2023-01-01", "2023-12-31", -5188e6),
            ],
            "InterestIncomeExpenseNonoperatingNet": [
                ("2024-01-01", "2024-09-30", -3955e6)
            ],
        },
        date(2024, 9, 30),
    )
    assert value == pytest.approx(5188 - 3869 + 3955)
    assert tags.is_net_interest(read.tag("interest expense"))


def test_interest_filed_only_once_a_year_is_read_for_that_year():
    """HPE and Fidelity National file it in the 10-K alone, and Visa's was signed.

    Without it their debt was reported as carrying no interest expense at all.
    """
    filed = {"InterestExpense": [("2011-10-01", "2012-09-30", -29e6)]}
    value, read = _read_interest(filed, date(2013, 6, 30), annual_ok=True)
    assert value == pytest.approx(29.0)
    assert any("reported only annually" in w for w in read.warnings)


@pytest.mark.parametrize(
    "year, warned",
    [(("2017-10-01", "2018-09-30"), True), (("2017-01-01", "2017-12-31"), False)],
)
def test_only_interest_of_the_trailing_year_points_to_a_missed_debt(
    ddog, year, warned
):
    """The Trade Desk repaid its 27.0mm in early 2018, and 2017 is the last year
    it filed interest expense for. That says nothing of its debt in September.
    """
    _, read = _read_interest(
        {"InterestExpense": [(*year, 1.8e6)]}, date(2018, 9, 30), annual_ok=True
    )
    debt_free = replace(
        ddog,
        straight_debt=0.0,
        convertible_debt=0.0,
        finance_lease_liability=0.0,
        interest_expense=1.8,
        provenance={**ddog.provenance, **read.provenance},
    )
    warnings: list[str] = []
    _run_controls(debt_free, load_facts("DDOG"), ddog.as_of, warnings)
    assert any(w.startswith("No debt tag resolved") for w in warnings) is warned


def test_a_derived_ebit_takes_no_interest_from_another_year():
    """Trailing pre-tax income plus an earlier year's interest is no year's EBIT."""
    filed = {
        tags.PRETAX_INCOME[0]: [("2012-07-01", "2013-06-30", 7000e6)],
        "InterestExpense": [("2011-10-01", "2012-09-30", 29e6)],
    }
    read = _Reader(CompanyFacts(facts_payload(filed), "X"), date(2013, 6, 30))
    with pytest.raises(MissingDataError, match="EBIT"):
        _ebit(read, 40_000.0)


@pytest.mark.parametrize(
    "tag, year, filed, expected",
    [
        # Micron
        ("InterestCostsCapitalized", ("2023-09-01", "2024-08-29"), 225e6, 225.0),
        # AT&T, which signed it as a deduction
        ("InterestCostsCapitalized", ("2010-01-01", "2010-12-31"), -772e6, 772.0),
        # DISH
        ("InterestPaidCapitalized", ("2024-01-01", "2024-12-31"), 954.8e6, 954.8),
    ],
)
def test_capitalised_interest_is_read_by_its_size(tag, year, filed, expected):
    facts = CompanyFacts(facts_payload({tag: [(*year, filed)]}), "X")
    read = _Reader(facts, date.fromisoformat(year[1]))
    assert _capitalised_interest(read, debt=10_000.0) == pytest.approx(expected)
    assert read.tag("capitalised interest") == tag


def test_capitalised_interest_larger_than_the_debt_is_misfiled():
    """Verizon's 10-K for 2021 gave its 1,841mm as 1,841,000mm."""
    facts = facts_payload(
        {"InterestCostsCapitalized": [("2021-01-01", "2021-12-31", 1.841e12)]}
    )
    read = _Reader(CompanyFacts(facts, "VZ"), date(2022, 9, 30))
    assert _capitalised_interest(read, debt=147_907.0) is None
    assert "capitalised interest" not in read.provenance
    assert any("1,841,000mm" in w and "147,907mm" in w for w in read.warnings)


def test_a_filer_that_capitalises_no_interest_has_no_line_for_it(ddog):
    assert ddog.capitalised_interest is None
    assert "capitalised interest" not in ddog.provenance


def test_revenue_is_the_total_where_a_part_of_it_ranks_first():
    """Three fifths of Datadog's revenue, tagged as contracts, ranks above all of it.

    Too much of it for the ten times of the component guard to catch. Gross
    profit and the cost of revenue come to the total.
    """
    payload = part_of_revenue_first(load_payload("DDOG"), 0.6)
    fin = build_financials("DDOG", facts=CompanyFacts(payload, "DDOG"))
    assert fin.revenue == build_financials("DDOG", facts=load_facts("DDOG")).revenue
    source = fin.provenance["revenue"]
    assert source.tag == "Revenues"
    assert "GrossProfit + CostOfGoodsAndServicesSold comes to 3,966.7mm" in source.note


def _no_operating_income() -> CompanyFacts:
    stripped = copy.deepcopy(load_payload("DDOG"))
    del stripped["facts"]["us-gaap"]["OperatingIncomeLoss"]
    return CompanyFacts(stripped, "DDOG")


@pytest.mark.parametrize(
    ("ticker", "facts", "about"),
    [
        ("CRWD", lambda: load_facts("CRWD"), "share split"),
        (
            "TEST",
            lambda: _facts_with_debt(
                {
                    "AssetsCurrent": [("2026-06-30", 59_995e6)],
                    "CashAndCashEquivalentsAtCarryingValue": [("2026-06-30", 6_977e6)],
                }
            ),
            "tie-out",
        ),
        (
            "VZ",
            lambda: load_facts("VZ", knowledge_date=date(2026, 3, 1)),
            "inside the debt figure",
        ),
        (
            "DDOG",
            lambda: load_facts("DDOG", knowledge_date=date(2024, 11, 15)),
            "filed diluted averages",
        ),
        (
            "ZS",
            lambda: load_facts("ZS", knowledge_date=date(2024, 3, 15)),
            "notes tagged twice",
        ),
        (
            "DDOG",
            lambda: CompanyFacts(_without_diluted(loss=True), "DDOG"),
            "anti-dilutive",
        ),
        ("DDOG", _no_operating_income, "no recent operating income"),
        (
            "TEST",
            lambda: _facts_with_debt(
                {
                    "LongTermDebtNoncurrent": [("2026-06-30", 9_409e6)],
                    "SeniorNotes": [("2026-06-30", 10_876e6)],
                }
            ),
            "not explained by the ladder",
        ),
    ],
)
def test_every_warning_the_statements_raise_is_a_sentence(ticker, facts, about):
    """They print under "Data quality" and on the page among notes that are
    all sentences, and they were fragments with neither a capital nor a full
    stop: "operating lease cost: only reported annually, so the figure shown
    is 2025-02-01..2026-01-31, not the trailing twelve months"."""
    fin = build_financials(ticker, facts=facts())
    assert any(about in w for w in fin.warnings), fin.warnings
    for w in fin.warnings:
        assert (w[0].isupper() or w[0].isdigit()) and w.endswith("."), w


def test_the_warnings_on_crowdstrikes_page_read_as_sentences():
    """A figure is not a period, and a split was in effect rather than being it."""
    crwd = build_financials("CRWD", facts=load_facts("CRWD"))
    assert crwd.warnings == [
        "Operating lease cost is reported only annually, so the figure shown "
        "covers 2025-02-01..2026-01-31, not the trailing twelve months.",
        "A 4-for-1 share split was in effect by the filing of 2026-08-27. Share "
        "counts and per-share figures from earlier filings have been restated "
        "into current units before any period was aggregated.",
    ]


def test_a_split_older_than_the_year_read_is_not_a_warning():
    """Motorola's 2011 reverse split was a data quality note on its 2026 statements.

    Every filing the trailing year is read from came after it, so nothing in it
    was restated. Datadog is given a 2-for-1 split here, after its 2023 filings.
    """
    payload = copy.deepcopy(load_payload("DDOG"))
    for tag in (tags.DILUTED_SHARES[0], tags.BASIC_SHARES[0]):
        for row in payload["facts"]["us-gaap"][tag]["units"]["shares"]:
            if row["filed"] < "2024":
                row["val"] /= 2
    facts = CompanyFacts(payload, "DDOG")
    assert "2-for-1 share split" in facts.split_note()

    now = build_financials("DDOG", facts=facts)
    assert not any("share split" in w for w in now.warnings)
    then = build_financials("DDOG", facts=facts.as_of(date(2024, 6, 1)))
    assert any("A 2-for-1 share split" in w for w in then.warnings)


def test_a_note_on_stale_tags_nests_no_parentheses():
    """Verizon's finance lease line read "only stale tags found
    (FinanceLeaseLiabilityNoncurrent (newest 2025-12-31);
    CapitalLeaseObligationsNoncurrent (newest 2018-12-31)); read as zero",
    a list in brackets of entries in brackets, closed by "))"."""
    vz = build_financials("VZ", facts=load_facts("VZ"))
    assert vz.provenance["finance lease liability, non-current"].note == (
        "only stale tags found: FinanceLeaseLiabilityNoncurrent (last dated "
        "2025-12-31), CapitalLeaseObligationsNoncurrent (last dated 2018-12-31); "
        "read as zero"
    )
