"""Sum of the parts: the arithmetic, the corporate line, the discount, the gap.

The segments here are synthetic and the numbers are round, so every figure the
module produces can be checked on paper rather than against itself. That is
deliberate twice over: the segment builder lives in another module which this
one does not import, so the tests exercise the documented input protocol rather
than one particular producer of it, and a valuation test that can only be
verified by rerunning the valuation proves nothing.

One test runs the real DDOG fixture through a real priced bridge, to prove the
walk from enterprise value to equity is the engine's own and not a private one.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, replace
from datetime import date

import pytest

from techval.errors import ConfigError, MissingDataError, NotMeaningfulError
from techval.ev_bridge import EVBridge, equity_value_from_ev
from techval.financials import Financials
from techval.sotp import run_sotp, value_segments

from conftest import hand_financials

# --------------------------------------------------------------------------- #
# a synthetic conglomerate. USD millions, shares millions, dollars per share.
# --------------------------------------------------------------------------- #

CABLE = {"name": "Cable", "revenue": 6_000.0, "operating_income": 1_500.0, "da": 900.0}
STUDIOS = {
    "name": "Studios",
    "revenue": 4_000.0,
    "operating_income": 400.0,
    "da": 100.0,
}

MULTIPLES = {
    "Cable": ("ebitda", 7.0, "peer median EV/EBITDA for US cable, Charter and Altice"),
    "Studios": ("ebitda", 12.0, "peer median EV/EBITDA for the listed studios"),
}

CORP = {
    "corporate_cost": 300.0,
    "corporate_multiple": 8.0,
    "corporate_multiple_source": "blended segment earnings multiple, weighted by value",
}


def _fin(revenue: float = 10_000.0) -> Financials:
    """Consolidated revenue is all the sum of the parts reads off the filer."""
    return hand_financials(
        ticker="TMTCO",
        entity_name="TMT Holdings Inc",
        cik=1,
        as_of=date(2026, 9, 10),
        revenue=revenue,
        ebit=1_600.0,
        da=1_000.0,
        net_income=900.0,
        diluted_shares=1_000.0,
        cash=1_000.0,
        straight_debt=5_000.0,
    )


def _bridge() -> EVBridge:
    """Priced at $12.00 on 1,000mm shares: equity 12,000, enterprise value 16,000."""
    return EVBridge(
        ticker="TMTCO",
        price=12.0,
        diluted_shares=1_000.0,
        equity_value=12_000.0,
        straight_debt=5_000.0,
        convertible_debt=0.0,
        convertible_in_debt=0.0,
        finance_lease=0.0,
        operating_lease_in_debt=0.0,
        preferred=0.0,
        nci=0.0,
        cash=1_000.0,
        short_term_investments=0.0,
        enterprise_value=16_000.0,
        ev_excluding_leases=16_000.0,
        ev_including_leases=16_000.0,
        net_debt=4_000.0,
        lease_convention="operating leases excluded from debt",
        convertible_treatment="none outstanding",
    )


def _run(segments=None, multiples=None, **kwargs):
    return run_sotp(
        _fin(),
        _bridge(),
        segments if segments is not None else [CABLE, STUDIOS],
        multiples if multiples is not None else MULTIPLES,
        **kwargs,
    )


# --------------------------------------------------------------------------- #
# the arithmetic
# --------------------------------------------------------------------------- #


def test_two_segment_case_worked_by_hand():
    """The whole bridge, on paper.

        Cable     EBITDA 1,500 + 900 = 2,400 at  7.0x     16,800
        Studios   EBITDA   400 + 100 =   500 at 12.0x      6,000
        Gross value of the parts                          22,800
        Corporate cost of 300 a year at 8.0x              -2,400
        Subtotal                                          20,400
        Conglomerate discount, 10% of 20,400              -2,040
        Enterprise value, sum of the parts                18,360
        less straight debt 5,000, plus cash 1,000
        Equity value                                      14,360
        over 1,000mm shares                               $14.36

    The market pays $12.00 for those shares, so the consolidated enterprise
    value is 12,000 + 5,000 - 1,000 = 16,000. The break-up gap is
    18,360 - 16,000 = 2,360, which is 14.75% of the market enterprise value and
    $2.36 a share. That gap is the entire point of the exercise.
    """
    r = _run(conglomerate_discount=0.10, **CORP)

    cable, studios = r.segments
    assert cable.metric_value == pytest.approx(2_400.0)
    assert cable.enterprise_value == pytest.approx(16_800.0)
    assert studios.metric_value == pytest.approx(500.0)
    assert studios.enterprise_value == pytest.approx(6_000.0)

    assert r.gross_enterprise_value == pytest.approx(22_800.0)
    assert r.unallocated_corporate == pytest.approx(-2_400.0)
    assert r.conglomerate_discount == pytest.approx(-2_040.0)
    assert r.net_enterprise_value == pytest.approx(18_360.0)
    assert r.equity_value == pytest.approx(14_360.0)
    assert r.per_share == pytest.approx(14.36)

    gap = r.implied_vs_consolidated
    assert gap.consolidated_enterprise_value == pytest.approx(16_000.0)
    assert gap.gap == pytest.approx(2_360.0)
    assert gap.gap_pct == pytest.approx(0.1475)
    assert gap.gap_per_share == pytest.approx(2.36)
    assert gap.market_price == pytest.approx(12.0)


def test_the_bridge_adds_down():
    """Both deductions are stored negative, so the printed column sums."""
    r = _run(conglomerate_discount=0.10, **CORP)
    assert r.unallocated_corporate < 0
    assert r.conglomerate_discount < 0
    assert (
        r.gross_enterprise_value + r.unallocated_corporate + r.conglomerate_discount
    ) == pytest.approx(r.net_enterprise_value)


def test_segment_shares_are_of_the_gross_and_add_to_one():
    r = _run(**CORP)
    assert sum(s.share_of_total for s in r.segments) == pytest.approx(1.0)
    assert r.segments[0].share_of_total == pytest.approx(16_800.0 / 22_800.0)


def test_the_multiple_source_survives_to_the_output():
    """A bare 8.5x is not a valuation view, so the argument travels with it."""
    r = _run(**CORP)
    assert "Charter" in r.segments[0].multiple_source
    assert r.corporate_multiple_source == CORP["corporate_multiple_source"]


def test_value_segments_stands_alone():
    """The segment table is worth printing before anything is netted off it."""
    vals = value_segments([CABLE, STUDIOS], MULTIPLES, ticker="TMTCO")
    assert [v.name for v in vals] == ["Cable", "Studios"]
    assert vals[0].multiple_label == "EV/EBITDA"
    assert sum(v.enterprise_value for v in vals) == pytest.approx(22_800.0)


def test_a_segment_without_a_multiple_is_refused():
    """Dropping a segment from the sum values that business at zero."""
    with pytest.raises(ConfigError, match="no multiple supplied"):
        _run(multiples={"Cable": MULTIPLES["Cable"]}, **CORP)


def test_a_multiple_without_a_source_is_refused():
    multiples = dict(MULTIPLES)
    multiples["Studios"] = ("ebitda", 12.0, "  ")
    with pytest.raises(ConfigError, match="no source"):
        _run(multiples=multiples, **CORP)


def test_both_input_shapes_are_read_the_same_way():
    """The module takes mappings or objects, and does not import the builder."""

    @dataclass
    class Seg:
        name: str
        revenue: float
        operating_income: float
        da: float

    objects = [Seg(**CABLE), Seg(**STUDIOS)]
    assert _run(segments=objects, **CORP).net_enterprise_value == (
        pytest.approx(_run(**CORP).net_enterprise_value)
    )


def test_what_investees_earned_is_not_valued_as_the_segments_own():
    """A multiple of a business does not value a stake in another one."""
    cable = {**CABLE, "investee_income": 200.0}
    r = _run(segments=[cable, STUDIOS], **CORP)
    assert [v.metric_value for v in r.segments] == pytest.approx([2_200.0, 500.0])
    said = (
        "Operating income includes what companies the filer holds stakes in earned: "
        "200mm for Cable. That is left out of the earnings a multiple is applied to, "
        "because a multiple of a business does not value a stake in another one. "
    )
    assert r.notes[0] == said + (
        "No amount for the stakes is read from the balance sheet, so nothing here "
        "counts them."
    )
    held = replace(_bridge(), long_term_investments=800.0, enterprise_value=15_200.0)
    r = run_sotp(_fin(), held, [cable, STUDIOS], MULTIPLES, **CORP)
    assert r.notes[0] == said + (
        "The stakes count once, in the 800mm of long-term investments added on the "
        "way to equity."
    )

    # On revenue, or an EBITDA given as such, nothing is left out and nothing is said.
    for segment, metric, value, left_out in (
        (cable, "ebit", 1_300.0, 200.0),
        (cable, "revenue", 6_000.0, 0.0),
        ({**cable, "ebitda": 2_350.0}, "ebitda", 2_350.0, 0.0),
    ):
        priced = {**MULTIPLES, "Cable": (metric, 2.0, "a stated source")}
        r = _run(segments=[segment, STUDIOS], multiples=priced, **CORP)
        assert r.segments[0].metric_value == pytest.approx(value)
        assert r.segments[0].investee_income == left_out
        assert ("stakes" in r.notes[0]) is bool(left_out)


def test_ebitda_needs_either_an_ebitda_or_a_da_line():
    """ASC 280 gives segment profit; D&A only where the CODM reviews it."""
    bare = {"name": "Cable", "revenue": 6_000.0, "operating_income": 1_500.0}
    with pytest.raises(MissingDataError, match="segment EBITDA"):
        _run(segments=[bare, STUDIOS], **CORP)


# --------------------------------------------------------------------------- #
# the holding company
# --------------------------------------------------------------------------- #


def test_corporate_cost_reduces_the_total_by_the_capitalised_amount():
    """Segment profit is struck before unallocated expense, so it must come off."""
    without = _run()
    with_corp = _run(**CORP)

    assert without.gross_enterprise_value == with_corp.gross_enterprise_value
    assert with_corp.unallocated_corporate == pytest.approx(-300.0 * 8.0)
    assert with_corp.net_enterprise_value == pytest.approx(
        without.net_enterprise_value - 2_400.0
    )
    assert with_corp.per_share < without.per_share


def test_omitting_corporate_cost_flags_the_total_as_overstated():
    """Silence here is the single most common way a break-up number comes out high."""
    r = _run()
    assert r.unallocated_corporate == 0.0
    assert r.corporate_multiple is None
    assert any("overstated" in f for f in r.flags)


def test_reported_corporate_line_must_be_flipped_to_a_positive_cost():
    """The footnote reports overhead as negative operating income."""
    with pytest.raises(ConfigError, match="negative"):
        _run(corporate_cost=-300.0, corporate_multiple=8.0,
             corporate_multiple_source="the segment footnote")


def test_default_corporate_multiple_is_the_weighted_earnings_average():
    """Overhead is an earnings charge, so it is capitalised the way earnings are.

    (7.0 x 16,800 + 12.0 x 6,000) / 22,800 = 8.3158x.
    """
    r = _run(corporate_cost=300.0)
    assert r.corporate_multiple == pytest.approx(189_600.0 / 22_800.0)
    assert "weighted average" in r.corporate_multiple_source
    assert r.unallocated_corporate == pytest.approx(-300.0 * 189_600.0 / 22_800.0)


def test_no_earnings_multiple_means_the_caller_is_asked_rather_than_guessed_at():
    """Averaging an EV/Revenue with an EV/EBITDA averages different denominators."""
    multiples = {
        "Cable": ("revenue", 2.8, "peer median EV/Revenue for US cable"),
        "Studios": ("revenue", 1.5, "peer median EV/Revenue for the studios"),
    }
    with pytest.raises(ConfigError, match="no segment was valued on an earnings"):
        _run(multiples=multiples, corporate_cost=300.0)


def test_corporate_cost_swallowing_the_parts_is_not_meaningful():
    with pytest.raises(NotMeaningfulError, match="nothing to value"):
        _run(corporate_cost=4_000.0, corporate_multiple=8.0,
             corporate_multiple_source="the segment footnote")


# --------------------------------------------------------------------------- #
# the conglomerate discount
# --------------------------------------------------------------------------- #


def test_the_discount_is_zero_unless_it_is_chosen():
    """A discount assumed rather than observed can rescue any answer."""
    r = _run(**CORP)
    assert r.conglomerate_discount_rate == 0.0
    assert r.conglomerate_discount == 0.0
    assert any("No conglomerate discount" in n for n in r.notes)


def test_no_discount_is_argued_once_with_the_evidence_and_the_setting():
    """Disney's report said "No conglomerate discount was applied" under the
    bridge and "No conglomerate discount applied" again in its notes, and the
    evidence and the setting were only in the first, which the page never
    showed."""
    r = _run(**CORP)
    (note,) = [n for n in r.notes if "conglomerate discount" in n]
    assert note == (
        "No conglomerate discount is applied. The parts are valued as if each "
        "would trade at its peers' multiple on its own, which is the break-up case "
        "rather than the status quo. Lang and Stulz, and Berger and Ofek, find "
        "diversified firms trading 5% to 15% below the sum of imputed segment "
        "values; against that, a discount assumed rather than observed can be set "
        "to make any sum of the parts agree with any price. Set "
        "conglomerate_discount in the plan to apply one deliberately."
    )


def test_the_discount_applies_after_the_corporate_deduction():
    """Applying it to the gross would charge a discount on value already removed."""
    r = _run(conglomerate_discount=0.12, **CORP)
    subtotal = r.gross_enterprise_value + r.unallocated_corporate

    assert r.conglomerate_discount == pytest.approx(-0.12 * subtotal)
    assert r.conglomerate_discount != pytest.approx(-0.12 * r.gross_enterprise_value)
    assert r.net_enterprise_value == pytest.approx(subtotal * 0.88)


def test_a_non_zero_discount_states_the_argument_against_itself():
    r = _run(conglomerate_discount=0.12, **CORP)
    note = " ".join(r.notes)
    assert "something in the 5% to 15% range" in note
    assert "tuned" in note


def test_a_conglomerate_premium_needs_a_different_argument():
    with pytest.raises(ConfigError, match="outside"):
        _run(conglomerate_discount=-0.10, **CORP)


# --------------------------------------------------------------------------- #
# segments that do not earn anything
# --------------------------------------------------------------------------- #

LOSING = {
    "name": "Streaming",
    "revenue": 4_000.0,
    "operating_income": -600.0,
    "da": 200.0,
}


def test_an_earnings_multiple_on_a_loss_making_segment_is_refused():
    """Negative EBITDA times a positive multiple claims the business is a liability."""
    with pytest.raises(NotMeaningfulError, match="worth nothing rather than"):
        _run(
            segments=[CABLE, LOSING],
            multiples={
                "Cable": MULTIPLES["Cable"],
                "Streaming": ("ebitda", 10.0, "peer median EV/EBITDA for streaming"),
            },
            **CORP,
        )


def test_a_loss_making_segment_can_be_carried_at_nil_deliberately():
    """Nil is a floor and an assumption, and the row says so."""
    r = _run(
        segments=[CABLE, LOSING],
        multiples={
            "Cable": MULTIPLES["Cable"],
            "Streaming": ("ebitda", 10.0, "peer median EV/EBITDA for streaming"),
        },
        on_negative="nil",
        **CORP,
    )
    streaming = r.segments[1]
    assert streaming.enterprise_value == 0.0
    assert streaming.share_of_total == 0.0
    assert r.gross_enterprise_value == pytest.approx(16_800.0)
    assert any("carried at nil" in c for c in r.checks)


def test_a_loss_making_segment_valued_on_revenue_says_why():
    r = _run(
        segments=[CABLE, LOSING],
        multiples={
            "Cable": MULTIPLES["Cable"],
            "Streaming": ("revenue", 1.5, "peer median EV/Revenue for streaming"),
        },
        **CORP,
    )
    streaming = r.segments[1]
    assert streaming.enterprise_value == pytest.approx(6_000.0)
    assert any("no operating profit" in c for c in r.checks)
    assert any("valued on EV/Revenue" in c for c in r.checks)


# --------------------------------------------------------------------------- #
# the parts have to be the company
# --------------------------------------------------------------------------- #


def test_segments_that_do_not_cover_the_company_are_refused():
    """A missing segment is a business valued at zero without anyone deciding to."""
    short = {**STUDIOS, "revenue": 2_000.0}
    with pytest.raises(MissingDataError, match="80.0% of the company"):
        _run(segments=[CABLE, short], **CORP)


def test_segments_adding_to_more_than_the_company_are_refused():
    """Usually a dropped eliminations line: intersegment revenue counted twice."""
    over = {**STUDIOS, "revenue": 6_000.0}
    with pytest.raises(MissingDataError, match="reconciling to consolidated"):
        _run(segments=[CABLE, over], **CORP)


def test_rounding_in_the_segment_footnote_is_tolerated():
    """Two percent absorbs rounding and nothing that changes an answer."""
    rounded = {**STUDIOS, "revenue": 4_100.0}
    r = _run(segments=[CABLE, rounded], **CORP)
    assert any("101.0% of the company" in c for c in r.checks)


def test_revenue_the_filer_eliminates_is_not_a_part_left_out():
    """10,400 of segments on a 10,000 company is 104%, and refused, until the 400
    they sold each other comes off: the segments are then the whole company.
    """
    overlapping = [CABLE, {**STUDIOS, "revenue": 4_400.0}]
    with pytest.raises(MissingDataError, match="104.0% of the company"):
        _run(segments=overlapping)

    r = _run(segments=overlapping, eliminations=400.0)
    assert r.checks[0] == (
        "Segments add to 10,400mm of revenue, 10,000mm after the 400mm the filer "
        "eliminates, against consolidated 10,000mm: 100.0% of the company."
    )


def test_eliminations_do_not_hide_a_part_that_is_missing():
    """9,900 of segments looked like 99% of the company. With 400 of it sold
    between them they cover 95%, and the other 5% would be valued at zero."""
    short = [CABLE, {**STUDIOS, "revenue": 3_900.0}]
    with pytest.raises(MissingDataError, match="95.0% of the company") as exc:
        _run(segments=short, eliminations=400.0)
    assert "9,500mm after eliminations" in str(exc.value)


def test_eliminations_are_passed_as_a_positive_amount():
    """Filers tag them negative, and a negative one would be added to the parts."""
    with pytest.raises(ConfigError, match="positive amount"):
        _run(eliminations=-400.0)


def test_repeated_segment_names_are_refused():
    """Multiples are matched by name, so a duplicate is valued without being asked."""
    twin = {**STUDIOS, "name": "Cable"}
    with pytest.raises(ConfigError, match="repeat"):
        _run(segments=[CABLE, twin], **CORP)


def test_a_multiple_for_a_segment_that_was_not_passed_in_is_refused():
    multiples = {**MULTIPLES, "Theme Parks": ("ebitda", 11.0, "peer median for parks")}
    with pytest.raises(ConfigError, match="not passed in"):
        _run(multiples=multiples, **CORP)


def test_leases_counted_as_debt_do_not_move_the_parts_or_their_gap():
    """Segment values are after rent, so a lease liability is no claim on them.

    With 500mm of operating leases in the bridge's debt, the walk subtracted the
    liability from post-rent values, charging the rent twice, and set the parts
    against a lease-inclusive enterprise value, then flagged the gap as
    overstated in favour of the parts when it ran against them.
    """
    plain = _run(**CORP)
    leased = replace(
        _bridge(), operating_lease_in_debt=500.0, enterprise_value=16_500.0,
        ev_including_leases=16_500.0,
    )
    result = run_sotp(_fin(), leased, [CABLE, STUDIOS], MULTIPLES, **CORP)
    assert result.equity_value == pytest.approx(plain.equity_value)
    assert result.implied_vs_consolidated.gap == pytest.approx(
        plain.implied_vs_consolidated.gap
    )
    assert not [c for c in result.checks if "in favour of the parts" in c]


def test_no_segments_at_all_is_refused():
    with pytest.raises(MissingDataError, match="segment detail"):
        _run(segments=[], **CORP)


def test_the_whole_company_row_of_a_single_segment_filer_is_refused():
    """build_segments returns the whole company as one row when nothing is on the
    segment axis, so the refusal above never fired: one part was valued, and told
    its operating income was struck before a corporate cost it is already after.
    """
    whole = {
        "name": "Cable Co",
        "revenue": 10_000.0,
        "operating_income": 1_900.0,
        "da": 1_000.0,
        "undimensioned": True,
    }
    with pytest.raises(MissingDataError, match="should be valued on the consolidated"):
        _run(segments=[whole], multiples={"Cable Co": MULTIPLES["Cable"]})


# --------------------------------------------------------------------------- #
# the checks printed beside the total
# --------------------------------------------------------------------------- #


def test_the_mix_check_compares_share_of_value_against_share_of_revenue():
    """Cable is 73.7% of the value of the parts on 60% of the revenue."""
    r = _run(**CORP)
    line = next(c for c in r.checks if "The largest segment is" in c)
    assert "73.7%" in line
    assert "60.0%" in line
    assert line.startswith("FLAG:")


def test_the_wedge_between_two_shares_is_given_in_points():
    """The gap between 73.7% of value and 60.0% of revenue read "a wedge of
    +13.7%", a proportion of something, where it is a difference of shares."""
    r = _run(**CORP)
    line = next(c for c in r.checks if "The largest segment is" in c)
    assert "of segment revenue, a wedge of +13.7 points." in line


def test_the_mix_check_names_the_revenue_it_takes_a_share_of():
    """The value shares are of the parts, so the revenue share is of the
    segments' revenue too, which is not the share of consolidated revenue the
    segment table prints beside it. Disney's Experiences read 37.5% here and
    38.3% there, with nothing to say why."""
    r = _run(**CORP)
    line = next(c for c in r.checks if "The largest segment is" in c)
    assert "and 60.0% of segment revenue," in line


def test_the_mix_check_names_the_segment_as_prose_does():
    """The name went in through repr: Disney's read "Largest segment
    'Experiences'", in a programmer's quotes, and a name with an apostrophe in
    it would have taken double ones. A colon closes the name, which a comma
    could not for one such as "Parks, Experiences and Products"."""
    r = _run(**CORP)
    line = next(c for c in r.checks if "The largest segment is" in c)
    assert line.startswith(
        "FLAG: The largest segment is Cable: 73.7% of the value of the parts at "
    )
    assert "'" not in line and '"' not in line


def test_multiples_spanning_an_implausible_range_are_flagged():
    multiples = {
        "Cable": ("ebitda", 3.0, "distressed cable peers"),
        "Studios": ("ebitda", 20.0, "the streaming comparables"),
    }
    r = _run(multiples=multiples, corporate_cost=300.0)
    assert any(c.startswith("FLAG:") and "EV/EBITDA multiples supplied" in c
               for c in r.checks)


def test_a_plausible_range_is_stated_without_a_flag():
    r = _run(**CORP)
    line = next(c for c in r.checks if "EV/EBITDA multiples supplied" in c)
    assert not line.startswith("FLAG:")
    assert line.endswith("span 7.0x to 12.0x, the highest 1.7 times the lowest.")


@pytest.mark.parametrize(("scale", "side"), [(1.0, "above"), (0.5, "below")])
def test_the_gap_to_the_market_is_said_in_words(scale, side):
    """Disney's parts read "-3.9% against the market enterprise value,
    -9,013mm": two signs for one fact. The gap is a size and a side."""
    multiples = {k: (basis, m * scale, src) for k, (basis, m, src) in MULTIPLES.items()}
    r = _run(multiples=multiples, **CORP)
    gap = r.implied_vs_consolidated
    line = next(c for c in r.checks if "against the market" in c or "market enterprise" in c)
    assert (
        f"Sum of the parts is {abs(gap.gap):,.0f}mm ({abs(gap.gap_pct):.1%}) {side} "
        "the market enterprise value."
    ) in line
    assert not re.search(r"-\d", line)


def test_a_wide_gap_is_flagged_as_an_error_before_it_is_a_mispricing():
    r = _run(**CORP)
    assert r.implied_vs_consolidated.gap_pct == pytest.approx(20_400.0 / 16_000.0 - 1)
    assert any(c.startswith("FLAG:") and "break-up argument" in c for c in r.checks)


def test_parts_after_rent_are_set_against_the_enterprise_value_before_leases():
    """Segment footnotes do not allocate lease liabilities, so the parts are
    compared with the enterprise value before the leases the bridge counts."""
    bridge = _bridge()
    bridge.operating_lease_in_debt = 800.0
    bridge.enterprise_value = 16_800.0

    r = run_sotp(_fin(), bridge, [CABLE, STUDIOS], MULTIPLES, **CORP)
    assert r.implied_vs_consolidated.consolidated_enterprise_value == 16_000.0
    assert any("before those leases" in c for c in r.checks)


# --------------------------------------------------------------------------- #
# the walk to equity is the engine's own
# --------------------------------------------------------------------------- #


def test_equity_uses_the_engines_debt_definition(ddog, ddog_bridge):
    """A sum-of-the-parts price and a DCF price have to be comparable.

    DDOG is one business, so the two segments below are synthetic. They are
    split off real consolidated revenue precisely so the coverage check passes
    and the bridge under test is a real priced one.
    """
    platform = {
        "name": "Platform",
        "revenue": ddog.revenue * 0.7,
        "operating_income": 900.0,
        "da": 150.0,
    }
    security = {
        "name": "Security",
        "revenue": ddog.revenue * 0.3,
        "operating_income": 100.0,
        "da": 50.0,
    }
    multiples = {
        "Platform": ("ebitda", 30.0, "peer median EV/EBITDA for observability"),
        "Security": ("revenue", 9.0, "peer median EV/Revenue for security software"),
    }
    r = run_sotp(
        ddog,
        ddog_bridge,
        [platform, security],
        multiples,
        corporate_cost=200.0,
        corporate_multiple=25.0,
        corporate_multiple_source="the platform multiple, since overhead runs it",
    )

    assert r.equity_value == pytest.approx(
        equity_value_from_ev(r.net_enterprise_value, ddog_bridge)
    )
    assert r.per_share == pytest.approx(r.equity_value / ddog_bridge.diluted_shares)
    assert r.implied_vs_consolidated.gap == pytest.approx(
        r.net_enterprise_value - ddog_bridge.enterprise_value
    )
    assert r.implied_vs_consolidated.gap_per_share == pytest.approx(
        r.per_share - ddog_bridge.price
    )


def test_rows_carry_the_parts_the_deductions_and_the_gap():
    r = _run(conglomerate_discount=0.10, **CORP)
    rows = dict(r.rows())
    assert rows["Gross value of the parts"] == pytest.approx(22_800.0)
    assert rows["Capitalised corporate cost"] == pytest.approx(-2_400.0)
    assert rows["Conglomerate discount"] == pytest.approx(-2_040.0)
    assert rows["Enterprise value, sum of the parts"] == pytest.approx(18_360.0)
    assert rows["Value per share"] == pytest.approx(14.36)
    assert rows["Gap, USD millions"] == pytest.approx(2_360.0)
    assert rows["Gap per share"] == pytest.approx(2.36)
    assert any(k.startswith("Cable at 7.0x") for k in rows)


def test_the_walk_steps_from_enterprise_value_to_the_value_per_share():
    """It went from the parts' enterprise value to equity value, and on to a
    value per share, with neither the claims deducted nor the shares divided by
    among its rows. Both are rows now, so the walk adds down the page."""
    r = _run(conglomerate_discount=0.10, **CORP)
    labels = [label for label, _ in r.rows()]
    start = labels.index("Enterprise value, sum of the parts")
    assert labels[start : start + 5] == [
        "Enterprise value, sum of the parts",
        "Net debt and other claims",
        "Equity value",
        "Diluted shares (mm)",
        "Value per share",
    ]
    rows = dict(r.rows())
    # 5,000 of straight debt less 1,000 of cash.
    assert rows["Net debt and other claims"] == pytest.approx(-4_000.0)
    assert rows["Equity value"] == pytest.approx(14_360.0)
    assert rows["Diluted shares (mm)"] == pytest.approx(1_000.0)


def test_the_walk_gives_long_term_investments_a_row_of_their_own():
    """In the row of claims they made Disney look as though it owed less."""
    held = replace(_bridge(), long_term_investments=800.0, enterprise_value=15_200.0)
    r = run_sotp(_fin(), held, [CABLE, STUDIOS], MULTIPLES, **CORP)
    rows = dict(r.rows())
    assert rows["Net debt and other claims"] == pytest.approx(-4_000.0)
    assert rows["Long-term investments"] == pytest.approx(800.0)
    assert rows["Equity value"] == pytest.approx(
        rows["Enterprise value, sum of the parts"] - 3_200.0
    )


def test_a_net_cash_filer_reports_the_gap_without_a_percentage():
    """Dividing by an enterprise value at or below zero gives a sign, not a fact."""
    bridge = _bridge()
    bridge.cash = 20_000.0
    # With leases left out of debt the two enterprise values are one figure.
    bridge.enterprise_value = bridge.ev_excluding_leases = -3_000.0
    bridge.net_debt = -15_000.0

    r = run_sotp(_fin(), bridge, [CABLE, STUDIOS], MULTIPLES, **CORP)
    assert r.implied_vs_consolidated.gap_pct is None
    assert r.implied_vs_consolidated.gap == pytest.approx(20_400.0 + 3_000.0)
    assert "Gap, % of market EV" not in dict(r.rows())
    line = next(c for c in r.checks if c.startswith("Sum of the parts is"))
    assert line == (
        "Sum of the parts is 20,400mm against a market enterprise value of "
        "-3,000mm, 23,400mm above it."
    )


def test_parts_that_do_not_cover_the_debt_leave_the_shares_nothing():
    """The parts come to less than the debt, and the price a share prints below zero."""
    assert not any("does not cover" in c for c in _run().checks)
    owing = replace(_bridge(), straight_debt=90_000.0)
    r = run_sotp(_fin(), owing, [CABLE, STUDIOS], MULTIPLES)
    assert r.per_share < 0
    assert "does not cover the 89,000mm of debt and other claims" in r.checks[0]
    assert r.checks[0].startswith("FLAG: The enterprise value of ")
