"""CompanyFacts.facts, read once per tag and never shared mutably."""

from __future__ import annotations

from datetime import date

import pytest

from techval import tags
from techval.edgar import CompanyFacts, Provenance
from techval.errors import MissingDataError

from conftest import facts_payload, load_payload

PAYLOAD = load_payload("DDOG")
TAG = "RevenueFromContractWithCustomerExcludingAssessedTax"


def test_asking_twice_gives_the_same_facts_and_a_fresh_list():
    facts = CompanyFacts(PAYLOAD, "DDOG")
    first = facts.facts(TAG)
    assert first and facts.facts(TAG) == first
    first.clear()
    # A caller that sorts or filters the list it was handed cannot change the next answer.
    assert facts.facts(TAG) and facts.facts(TAG) is not facts.facts(TAG)


def test_a_knowledge_date_still_drops_what_was_filed_later():
    full = CompanyFacts(PAYLOAD, "DDOG").facts(TAG)
    dated = CompanyFacts(PAYLOAD, "DDOG", knowledge_date=date(2024, 1, 1)).facts(TAG)
    assert dated and len(dated) < len(full)
    assert all(f.filed <= date(2024, 1, 1) for f in dated)


def test_an_unknown_tag_is_an_empty_list_every_time():
    facts = CompanyFacts(PAYLOAD, "DDOG")
    assert facts.facts("NoSuchTag") == [] and facts.facts("NoSuchTag") == []


def test_the_duration_series_follows_a_filer_that_changed_revenue_tags():
    """Nvidia's shape: the first tag on the ladder retired, the live one further down.

    Read from the first tag with any facts at all, every period stops in 2022,
    so the latest annual revenue a segment note falls back to is years stale and
    the consolidated total for a recent period is not found.
    """
    facts = CompanyFacts(
        facts_payload(
            {
                "RevenueFromContractWithCustomerExcludingAssessedTax": [("2021-02-01", "2022-01-30", 26.9e9)],
                "Revenues": [("2025-01-27", "2026-01-25", 130.5e9)],
            }
        ),
        "NVDA",
    )
    tag, series, _ = facts.resolve_duration_series(tags.REVENUE)
    assert tag == "Revenues"
    assert max(f.end for f in series) == date(2026, 1, 25)


def test_two_tags_running_to_the_same_end_keep_the_ladders_order():
    facts = CompanyFacts(
        facts_payload(
            {
                "RevenueFromContractWithCustomerExcludingAssessedTax": [("2025-01-01", "2025-12-31", 90.0)],
                "Revenues": [("2025-01-01", "2025-12-31", 100.0)],
            }
        ),
        "X",
    )
    tag, _, _ = facts.resolve_duration_series(tags.REVENUE)
    assert tag == "RevenueFromContractWithCustomerExcludingAssessedTax"


# As filed by November 2018, in millions: the first quarters under the revenue tag
# ASC 606 brought in, and the year before them under the old ones.
_CONTRACT = "RevenueFromContractWithCustomerExcludingAssessedTax"
CISCO = {
    _CONTRACT: [
        ("2017-07-30", "2017-10-28", 12_136.0),
        ("2018-07-29", "2018-10-27", 13_072.0),
    ],
    "Revenues": [
        ("2017-07-30", "2017-10-28", 12_136.0),
        ("2017-07-30", "2018-07-28", 49_330.0),
    ],
    "SalesRevenueNet": [
        ("2017-07-30", "2017-10-28", 12_136.0),
        ("2017-07-30", "2018-04-28", 36_486.0),
    ],
}
AMD = {
    _CONTRACT: [
        ("2017-01-01", "2017-07-01", 2_329.0),
        ("2017-01-01", "2017-09-30", 3_913.0),
        ("2018-01-01", "2018-09-29", 5_056.0),
    ],
    "SalesRevenueNet": [
        ("2017-01-01", "2017-07-01", 2_206.0),
        ("2017-01-01", "2017-09-30", 3_849.0),
        ("2017-01-01", "2017-12-30", 5_329.0),
    ],
}
# Services alone, which is part of the line above it and not another name for it.
CISCO_SERVICES = {
    _CONTRACT: CISCO[_CONTRACT],
    "SalesRevenueServicesNet": [
        ("2017-07-30", "2017-10-28", 3_082.0),
        ("2017-07-30", "2018-07-28", 12_621.0),
    ],
}


def _trailing_revenue(filed: dict, as_of: date) -> tuple[float | None, Provenance]:
    facts = CompanyFacts(facts_payload(filed), "X")
    return facts.resolve_revenue(as_of, required=False)


def test_a_year_of_revenue_is_read_across_a_change_of_tag():
    """No tag of Cisco's covers the twelve months to October 2018.

    Two that agree on the quarter they share do, and the provenance names them.
    """
    revenue, source = _trailing_revenue(CISCO, date(2018, 10, 27))
    assert revenue == pytest.approx(49_330.0 + 13_072.0 - 12_136.0)
    assert source.tag == f"Revenues then {_CONTRACT}"
    assert source.tags_tried == tags.single(tags.REVENUE)


@pytest.mark.parametrize(
    ("filed", "as_of"),
    [
        pytest.param(AMD, date(2018, 9, 29), id="restated"),
        pytest.param(CISCO_SERVICES, date(2018, 10, 27), id="a part of it"),
    ],
)
def test_two_tags_that_disagree_are_not_joined(filed, as_of):
    """AMD restated 2017 for ASC 606: its first half by 5.6%, its nine months by 1.7%.

    So the full year before the change is on a basis the nine months after it are
    not. Cisco's services are the part of its revenue that is not products.
    """
    revenue, _ = _trailing_revenue(filed, as_of)
    assert revenue is None


def test_revenue_is_read_from_the_goods_tag_where_it_is_the_only_one():
    """Western Digital sold only goods and used no other tag from 2008 to 2017."""
    revenue, source = _trailing_revenue(
        {
            "SalesRevenueGoodsNet": [
                ("2014-06-28", "2014-10-03", 3_943.0),
                ("2014-06-28", "2015-07-03", 14_572.0),
                ("2015-07-04", "2015-10-02", 3_360.0),
            ]
        },
        date(2015, 10, 2),
    )
    assert revenue == pytest.approx(13_989.0)
    assert source.tag == "SalesRevenueGoodsNet"


def test_the_goods_are_not_read_in_place_of_the_revenue_they_are_part_of():
    """NetApp's fiscal 2015, of which 2,468mm was software support and services."""
    revenue, source = _trailing_revenue(
        {
            "SalesRevenueGoodsNet": [("2014-04-26", "2015-04-24", 3_654.6)],
            "SalesRevenueNet": [("2014-04-26", "2015-04-24", 6_122.7)],
        },
        date(2015, 4, 24),
    )
    assert (revenue, source.tag) == (pytest.approx(6_122.7), "SalesRevenueNet")


# A fiscal year of each filer's statement as its 10-K tags it, in millions, and
# the tag the statement's own total is under.
STATEMENTS = {
    "a part of it left out": (
        # Payoneer, 2025. Interest on customer balances is not from a contract.
        {
            _CONTRACT: 813.413,
            "Revenues": 1_052.774,
            "OperatingIncomeLoss": 124.667,
            "OperatingExpenses": 928.107,
        },
        "Revenues",
    ),
    "struck before rebates": (
        # Mastercard, 2019, where the figure ranked first is the larger one.
        {
            _CONTRACT: 24_980.0,
            "Revenues": 16_883.0,
            "OperatingIncomeLoss": 9_664.0,
            "OperatingExpenses": 7_219.0,
        },
        "Revenues",
    ),
    "a tenth of it": (
        # Crown Castle, 2022. The rest is rent from its towers.
        {
            _CONTRACT: 697.0,
            "Revenues": 6_986.0,
            "OperatingIncomeLoss": 2_425.0,
            "CostsAndExpenses": 4_561.0,
        },
        "Revenues",
    ),
    "the first is the total": (
        # NetApp, fiscal 2026. Operating expenses here are what follows gross profit.
        {
            _CONTRACT: 6_925.0,
            "Revenues": 6_237.0,
            "GrossProfit": 4_899.0,
            "CostOfGoodsAndServicesSold": 2_026.0,
            "OperatingIncomeLoss": 1_674.0,
            "OperatingExpenses": 3_225.0,
        },
        _CONTRACT,
    ),
    "nothing to add up": (
        # Frontier, 2019, as if its costs were untagged. The ladder's order stands.
        {_CONTRACT: 7_738.0, "Revenues": 8_107.0},
        _CONTRACT,
    ),
}


@pytest.mark.parametrize("case", STATEMENTS)
def test_revenue_is_the_line_the_income_statement_adds_up_to(case):
    filed, total = STATEMENTS[case]
    year = ("2025-01-01", "2025-12-31")
    payload = facts_payload({tag: [(*year, value)] for tag, value in filed.items()})
    revenue, source = CompanyFacts(payload, "X").resolve_revenue(date(2025, 12, 31))
    assert (source.tag, revenue) == (total, filed[total])


def test_a_misdated_year_leaves_no_negative_half():
    """DISH filed its first quarter of 2011 a second time, dated as the year.

    Less the first half that year left minus 3,590mm for the second, and revenue
    of 3,563mm over the twelve months to June 2012. The second half's quarters
    are filed too, and with the first half of 2012 they make 14,388mm.
    """
    facts = CompanyFacts(
        facts_payload(
            {
                "SalesRevenueNet": [
                    ("2011-01-01", "2011-06-30", 6_814.29e6),
                    ("2011-07-01", "2011-09-30", 3_602.65e6),
                    ("2011-10-01", "2011-12-31", 3_631.45e6),
                    ("2011-01-01", "2011-12-31", 3_224.13e6),
                    ("2012-01-01", "2012-06-30", 7_153.64e6),
                ]
            }
        ),
        "DISH",
    )
    revenue, _ = facts.resolve_revenue(date(2012, 6, 30))
    assert revenue == pytest.approx(14_387.74e6)


def test_a_count_that_could_only_be_negative_is_refused():
    """BrightView's nine-month counts are filed a million times too large.

    Fiscal 2021 less its first nine months came out below zero, and so did the
    twelve months to June 2022, at minus 2.2 trillion shares. Its earnings per
    share give the unit away; here there are none to go by.
    """
    payload = facts_payload(
        {
            tags.DILUTED_SHARES[0]: [
                ("2020-10-01", "2021-06-30", 105_662_000e6),
                ("2020-10-01", "2021-09-30", 105_690_000),
                ("2021-10-01", "2022-06-30", 102_705_000e6),
            ]
        }
    )
    with pytest.raises(MissingDataError, match="diluted shares"):
        CompanyFacts(payload, "BV").resolve_ttm(
            "diluted shares", tags.DILUTED_SHARES, date(2022, 6, 30), kind="average"
        )


def test_a_losing_quarter_is_still_recovered():
    """Income runs either way, so its remainders below zero are figures."""
    payload = facts_payload(
        {
            "NetIncomeLoss": [
                ("2024-01-01", "2024-09-30", 30.0),
                ("2024-01-01", "2024-12-31", 10.0),
                ("2025-01-01", "2025-09-30", 45.0),
            ]
        }
    )
    income, _ = CompanyFacts(payload, "X").resolve_ttm(
        "net income", tags.NET_INCOME, date(2025, 9, 30)
    )
    assert income == pytest.approx(10.0 - 30.0 + 45.0)


# Fourth quarters filed with the sign turned round, in millions, all from 10-Ks:
# the nine months before, the quarter as filed, its year, and the nine months after.
TURNED = {
    "Interpublic made 433.0mm": (
        "OperatingIncomeLoss", 2014, 355.4, -433.0, 788.4, 415.5,
    ),
    "Amazon was charged 205mm": ("IncomeTaxExpenseBenefit", 2014, -38, -205, 167, 498),
    "SBA wrote off 131.4mm": (
        "DepreciationAmortizationAndAccretionNet",
        2012, 277.11, -131.357, 408.467, 400.006,
    ),
}


@pytest.mark.parametrize("case", TURNED)
def test_a_quarter_filed_with_its_sign_turned_round_is_read_from_the_year(case):
    """Interpublic made 848.5mm to September 2015, and it read as a loss of 17.5mm."""
    tag, year, nine_months, quarter, whole, later = TURNED[case]
    filed = [
        (f"{year}-01-01", f"{year}-09-30", nine_months),
        (f"{year}-10-01", f"{year}-12-31", quarter),
        (f"{year}-01-01", f"{year}-12-31", whole),
        (f"{year + 1}-01-01", f"{year + 1}-09-30", later),
    ]
    value, source = CompanyFacts(facts_payload({tag: filed}), "X").resolve_ttm(
        "flow", [tag], date(year + 1, 9, 30)
    )
    assert value == pytest.approx(later - quarter)
    assert "recovered by subtraction" in source.method


def test_a_losing_quarter_filed_as_a_profit_is_a_loss():
    """Coupa's 10-Ks give each quarter's operating loss without its minus sign."""
    payload = facts_payload(
        {
            "OperatingIncomeLoss": [
                ("2017-02-01", "2017-10-31", -35.905),
                ("2017-11-01", "2018-01-31", 9.057),
                ("2017-02-01", "2018-01-31", -44.962),
                ("2018-02-01", "2018-10-31", -32.611),
            ]
        }
    )
    ebit, _ = CompanyFacts(payload, "COUP").resolve_ttm(
        "EBIT", tags.EBIT, date(2018, 10, 31)
    )
    assert ebit == pytest.approx(-9.057 - 32.611)


def test_a_restated_year_leaves_its_fourth_quarter_as_filed():
    """Starz restated 2011 without the businesses it had left, but not the nine months.

    The year less those is minus 436.967mm, within 1.1% of the reverse of the quarter's
    432.579mm of revenue, and the quarter is right.
    """
    payload = facts_payload(
        {
            "SalesRevenueNet": [
                ("2011-01-01", "2011-09-30", 2_051.0),
                ("2011-10-01", "2011-12-31", 432.579),
                ("2011-01-01", "2011-12-31", 1_614.033),
            ]
        }
    )
    facts = CompanyFacts(payload, "STRZA").facts("SalesRevenueNet")
    assert sorted(f.val for f in facts) == [432.579, 1_614.033, 2_051.0]


def test_two_figures_from_a_filing_turned_throughout_do_not_outvote_the_rest():
    """Crown Castle filed its first half of 2022 with the tax turned round.

    The half less its second quarter leaves the reverse of the first, which it filed
    again the right way, as it did the year.
    """
    payload = facts_payload(
        {
            "IncomeTaxExpenseBenefit": [
                ("2022-01-01", "2022-03-31", 6.0),
                ("2022-04-01", "2022-06-30", -5.0),
                ("2022-01-01", "2022-06-30", -11.0),
                ("2022-01-01", "2022-12-31", 16.0),
                ("2023-01-01", "2023-03-31", 7.0),
            ]
        }
    )
    tax, _ = CompanyFacts(payload, "CCI").resolve_ttm(
        "tax", tags.TAX_EXPENSE, date(2023, 3, 31)
    )
    assert tax == pytest.approx(16.0 - 6.0 + 7.0)
