"""Peer multiples, suppression of the meaningless, and the implied range."""

from __future__ import annotations

from datetime import date, timedelta

import pandas as pd
import pytest

from techval import tags
from techval.cli import _render_regression, console
from techval.comps import (
    PeerMetrics,
    _implied_frame,
    _revenue_growth,
    compute_peer_metrics,
    fit_warranted_multiple,
    run_comps,
)
from techval.edgar import CompanyFacts
from techval.errors import ConfigError, MissingDataError
from techval.ev_bridge import build_ev_bridge, equity_value_from_ev
from techval.financials import Financials, build_financials

from conftest import FixtureClient, facts_payload, hand_financials


@pytest.fixture
def result(assumptions, market):
    assumptions.comps.peers = ["CRWD", "MDB", "ZS"]
    return run_comps("DDOG", assumptions, FixtureClient(), market)


def test_the_target_is_priced_on_the_count_the_report_settled(assumptions, market):
    """A treasury-stock count reaches the comps rows, as it reaches the bridge.

    run_comps rebuilt the target from its filings and divided by diluted WASO,
    so with Datadog's 377.73mm count settled above, the comps put its enterprise
    value at 78,659mm against the bridge's 81,091mm, and every implied price
    came out 2.9% high.
    """
    assumptions.comps.peers = ["CRWD", "MDB", "ZS"]
    plain = run_comps("DDOG", assumptions, FixtureClient(), market)
    settled = run_comps(
        "DDOG", assumptions, FixtureClient(), market, valuation_shares=377.73
    )
    ddog = build_financials("DDOG", facts=FixtureClient().company_facts("DDOG"))
    ddog.valuation_shares = 377.73
    bridge = build_ev_bridge(ddog, market.spot("DDOG"), assumptions)
    assert settled.target.enterprise_value == pytest.approx(bridge.enterprise_value)
    assert settled.target.enterprise_value > plain.target.enterprise_value
    frame = settled.implied
    equity = frame.loc["EV/Revenue", "Implied price low"] * bridge.diluted_shares
    assert equity == pytest.approx(
        equity_value_from_ev(frame.loc["EV/Revenue", "Implied EV low"], bridge)
    )


def test_the_note_on_a_trimmed_peer_list_names_what_was_trimmed(assumptions, market):
    """Zscaler valued against CRWD, MDB and ZS read "ZS and any duplicate names
    were removed from the peer list", though nothing was listed twice."""
    assumptions.comps.peers = ["CRWD", "MDB", "ZS"]
    notes = run_comps("ZS", assumptions, FixtureClient(), market).notes
    assert (
        "ZS was removed from the peer list. A company in its own comp set biases "
        "the median toward the answer being tested."
    ) in notes
    assert not [n for n in notes if "duplicate" in n or "more than once" in n]

    assumptions.comps.peers = ["CRWD", "crwd", "MDB", "MDB", "ZS"]
    notes = run_comps("DDOG", assumptions, FixtureClient(), market).notes
    assert "CRWD and MDB were listed more than once and are each counted once." in notes
    assert not [n for n in notes if "removed from the peer list" in n]

    assumptions.comps.peers = ["CRWD", "MDB", "MDB"]
    notes = run_comps("DDOG", assumptions, FixtureClient(), market).notes
    assert "MDB was listed more than once and is counted once." in notes


def _with_second_classes(market, monkeypatch):
    """DDOGA and CRWDB, a second share class each of DDOG and CRWD: the same
    filer behind both tickers, and a price for each."""
    one_filer = {"DDOGA": "DDOG", "CRWDB": "CRWD"}
    spot = market.spot
    monkeypatch.setattr(market, "spot", lambda t: spot(one_filer.get(t, t)))

    class Client(FixtureClient):
        def company_facts(self, ticker):
            return super().company_facts(one_filer.get(ticker, ticker))

    return Client()


def test_two_share_classes_of_a_company_are_one_company(
    assumptions, market, monkeypatch
):
    """Alphabet files once for GOOG and GOOGL. By ticker they were two: a class
    of the target stayed in its own comp set, and a second class of a peer gave
    that peer two votes in every median.
    """
    client = _with_second_classes(market, monkeypatch)
    assumptions.comps.peers = ["DDOGA", "CRWD", "CRWDB", "MDB"]
    result = run_comps("DDOG", assumptions, client, market)
    assert [p.ticker for p in result.peers] == ["CRWD", "MDB"]
    assert result.exclusions == []
    assert (
        "DDOGA was removed from the peer list: it is another share class of DDOG. A "
        "company in its own comp set biases the median toward the answer being "
        "tested."
    ) in result.notes
    assert (
        "CRWDB is another share class of CRWD, which is already in the set, and is "
        "not counted again."
    ) in result.notes


def test_a_class_with_no_price_leaves_its_place_to_the_other(
    assumptions, market, monkeypatch
):
    client = _with_second_classes(market, monkeypatch)
    spot = market.spot

    def unlisted(ticker):
        if ticker == "CRWD":
            raise MissingDataError("price", ticker=ticker)
        return spot(ticker)

    monkeypatch.setattr(market, "spot", unlisted)
    assumptions.comps.peers = ["CRWD", "CRWDB"]
    result = run_comps("DDOG", assumptions, client, market)
    assert [e.ticker for e in result.exclusions] == ["CRWD"]
    assert [p.ticker for p in result.peers] == ["CRWDB"]


def test_a_peer_list_of_only_the_targets_other_class_is_no_list(
    assumptions, market, monkeypatch
):
    client = _with_second_classes(market, monkeypatch)
    assumptions.comps.peers = ["DDOGA"]
    with pytest.raises(ConfigError, match="no peers to compare against"):
        run_comps("DDOG", assumptions, client, market)


def test_every_requested_peer_is_accounted_for(result, assumptions):
    """Never dropped silently: a peer is either in the table or in exclusions."""
    seen = {p.ticker for p in result.peers} | {e.ticker for e in result.exclusions}
    assert seen == set(assumptions.comps.peers)


def test_exclusions_carry_a_reason(result):
    for e in result.exclusions:
        assert e.reason and len(e.reason) > 10


# --------------------------------------------------------------------------- #
# not meaningful
# --------------------------------------------------------------------------- #


def test_peer_without_ebitda_keeps_its_other_multiples(result):
    """CrowdStrike publishes no D&A covering the window, so it has no EBITDA.

    That is not a reason to discard what the market pays for its revenue.
    """
    crwd = next(p for p in result.peers if p.ticker == "CRWD")
    assert crwd.ev_ebitda is None
    assert crwd.ev_revenue is not None and crwd.ev_revenue > 0
    assert any("EV/EBITDA" in f for f in crwd.flags)


def test_negative_earnings_suppress_the_multiple_and_flag_it(result):
    for p in result.peers:
        if p.ebit is not None and p.ebit <= 0:
            assert p.ev_ebit is None
            assert any("EV/EBIT" in f for f in p.flags)
        if p.net_income <= 0:
            assert p.pe is None


def test_each_flag_is_a_sentence(result):
    """The flags print under the table among notes that are all sentences.

    They were fragments, "EV/EBIT NM: EBIT margin -2.5%", and Zscaler's loss
    was flagged as "P/E NM: GAAP net loss" with no figure for the loss.
    """
    flags = {p.ticker: p.flags for p in [*result.peers, result.target]}
    assert "EV/EBIT is NM: the EBIT margin is -2.5%." in flags["CRWD"]
    assert (
        "P/E is NM: 4,724x exceeds the 75x cut-off on a net margin of 0.8%."
        in flags["CRWD"]
    )
    assert "P/E is NM: GAAP net income is a loss of 63mm." in flags["ZS"]
    for ticker, said in flags.items():
        for f in said:
            assert f[0].isupper() and f.endswith("."), (ticker, f)


def test_multiple_past_the_cut_off_is_withheld(assumptions, market):
    """A 3,000x EV/EBITDA measures a margin near zero, not a valuation."""
    assumptions.comps.peers = ["MDB"]
    assumptions.comps.ev_ebitda_nm_threshold = 100.0
    r = run_comps("DDOG", assumptions, FixtureClient(), market)
    mdb = next(p for p in r.peers if p.ticker == "MDB")

    assert mdb.ebitda is not None and mdb.ebitda > 0
    assert mdb.ev_ebitda is None
    assert any("cut-off" in f for f in mdb.flags)


def test_raising_the_cut_off_lets_the_multiple_through(assumptions, market):
    assumptions.comps.peers = ["MDB"]
    assumptions.comps.ev_ebitda_nm_threshold = 1e9
    r = run_comps("DDOG", assumptions, FixtureClient(), market)
    mdb = next(p for p in r.peers if p.ticker == "MDB")
    assert mdb.ev_ebitda is not None and mdb.ev_ebitda > 100


def test_price_earnings_has_its_own_lower_cut_off(assumptions, market):
    """Net income sits below every other line, so it reaches zero sooner."""
    assumptions.comps.peers = ["CRWD", "MDB", "ZS"]
    assumptions.comps.pe_nm_threshold = 75.0
    r = run_comps("DDOG", assumptions, FixtureClient(), market)
    for p in r.peers:
        assert p.pe is None or p.pe <= 75.0


# --------------------------------------------------------------------------- #
# statistics
# --------------------------------------------------------------------------- #


def test_stats_report_how_many_peers_contributed(result):
    """A median over two names is a quotation, not a distribution."""
    assert "n" in result.stats.index
    for col in result.stats.columns:
        n = result.stats.loc["n", col]
        contributing = sum(
            1
            for p in result.peers
            if getattr(p, _attr_for(col)) is not None
        )
        assert n == contributing


def _attr_for(column: str) -> str:
    return {
        "EV/Revenue": "ev_revenue",
        "EV/Gross Profit": "ev_gross_profit",
        "EV/EBITDA": "ev_ebitda",
        "EV/EBIT": "ev_ebit",
        "P/E": "pe",
    }[column]


def test_percentiles_are_ordered(result):
    for col in result.stats.columns:
        s = result.stats[col]
        vals = [s.get(k) for k in ("Min", "p25", "Median", "p75", "Max")]
        vals = [v for v in vals if v is not None and pd.notna(v)]
        assert vals == sorted(vals)


def test_stats_ignore_suppressed_values(result):
    """A withheld multiple must not re-enter as a zero or a NaN in the median."""
    col = "EV/Revenue"
    contributing = sorted(
        p.ev_revenue for p in result.peers if p.ev_revenue is not None
    )
    assert result.stats.loc["Min", col] == pytest.approx(contributing[0])
    assert result.stats.loc["Max", col] == pytest.approx(contributing[-1])


# --------------------------------------------------------------------------- #
# implied value
# --------------------------------------------------------------------------- #


def test_implied_range_applies_peer_percentiles_to_the_target(result, ddog):
    row = result.implied.loc["EV/Revenue"]
    assert row["Target metric"] == pytest.approx(ddog.revenue)
    assert row["Implied EV low"] == pytest.approx(
        ddog.revenue * row["Peer p25"], rel=1e-6
    )
    assert row["Implied price low"] < row["Implied price high"]


def test_row_is_suppressed_where_the_target_metric_is_not_positive(
    assumptions, market
):
    """You cannot apply an EV/EBIT to a negative EBIT: Zscaler's is -133mm."""
    assumptions.comps.peers = ["DDOG", "MDB"]
    r = run_comps("ZS", assumptions, FixtureClient(), market)
    assert "EV/EBIT" not in r.implied.index
    assert any(n.startswith("EV/EBIT is not applied: ZS's own EBIT") for n in r.notes)


def test_no_meaningful_peer_means_no_implied_row(result):
    if result.stats.loc["n", "EV/EBITDA"] == 0:
        assert "EV/EBITDA" not in result.implied.index
        assert any("EV/EBITDA" in n for n in result.notes)


def test_the_notes_say_whose_enterprise_value_the_lease_basis_covers(result):
    """It read "Enterprise value on the basis: operating leases excluded, ...",
    which names a basis without saying that the target and every peer share it."""
    assert (
        "Enterprise value follows one lease convention for the target and every "
        "peer: operating leases excluded, EBITDA basis (ASC 842)." in result.notes
    )


def _about(notes: list[str], label: str) -> list[str]:
    """The notes that open on one multiple's name."""
    return [n for n in notes if n.startswith((label + ":", label + " "))]


def test_multiples_no_peer_prices_are_noted_once_together(result, assumptions, market):
    """Datadog's three peers price no EV/EBITDA, EV/EBIT or P/E between them.

    The notes once said so twice for each: "EV/EBITDA: no peer produced a
    meaningful value." and then "EV/EBITDA is not applied: no peer in the set
    produced a meaningful EV/EBITDA, so there is no percentile to apply." Then
    once for each, three sentences that differed only in the name. The three
    share one reason, and one sentence gives it.
    """
    for label in ("EV/EBITDA", "EV/EBIT", "P/E"):
        assert result.stats.loc["n", label] == 0
    said = [n for n in result.notes if "no peer" in n.lower()]
    assert said == [
        "EV/EBITDA, EV/EBIT and P/E are not applied: no peer in the set produced a "
        "meaningful figure for any of them, so there is no percentile to apply."
    ]

    # Two share "either"; alone, a multiple keeps its own sentence, as
    # CrowdStrike's P/E does.
    assumptions.comps.peers = ["CRWD", "DDOG", "ZS"]
    r = run_comps("MDB", assumptions, FixtureClient(), market)
    assert [n for n in r.notes if " are not applied: " in n] == [
        "EV/EBITDA and P/E are not applied: no peer in the set produced a "
        "meaningful figure for either of them, so there is no percentile to apply."
    ]
    assumptions.comps.peers = ["DDOG", "MDB", "ZS"]
    r = run_comps("CRWD", assumptions, FixtureClient(), market)
    assert _about(r.notes, "P/E") == [
        "P/E is not applied: no peer in the set produced a meaningful P/E, so "
        "there is no percentile to apply."
    ]


def test_a_target_without_the_metric_still_hears_that_no_peer_priced_it(
    assumptions, market
):
    """CrowdStrike's EBIT is negative and none of its peers prices an EV/EBIT.

    With one note per multiple, the peers' half of the reason has to live in the
    note that gives the target's half, or it is lost.
    """
    assumptions.comps.peers = ["DDOG", "MDB", "ZS"]
    r = run_comps("CRWD", assumptions, FixtureClient(), market)
    (ebit,) = _about(r.notes, "EV/EBIT")
    assert ebit.startswith(
        "EV/EBIT is not applied: CRWD's own EBIT of -133mm is not positive."
    )
    assert ebit.endswith(" No peer produced a meaningful EV/EBIT either.")


def test_a_target_metric_that_is_not_reported_is_not_called_negative(
    assumptions, market
):
    """CrowdStrike files no combined D&A tag, so its EBITDA is not reported.

    The note went on to the reason for a negative EBITDA, that a positive
    multiple on a negative denominator returns a negative value, about a figure
    that is not there at all.
    """
    assumptions.comps.peers = ["DDOG", "MDB", "ZS"]
    r = run_comps("CRWD", assumptions, FixtureClient(), market)
    (ebitda,) = _about(r.notes, "EV/EBITDA")
    assert ebitda.startswith(
        "EV/EBITDA is not applied: CRWD's own EBITDA is not reported, so there is "
        "nothing to apply the peers' multiple to."
    )
    assert "denominator" not in ebitda


# --------------------------------------------------------------------------- #
# conventions
# --------------------------------------------------------------------------- #


def test_lease_convention_is_carried_into_the_denominator(assumptions, market):
    """EV including leases must meet EBITDAR, never a post-rent EBITDA."""
    assumptions.comps.peers = ["MDB"]
    assumptions.comps.ev_ebitda_nm_threshold = 1e9
    plain = run_comps("DDOG", assumptions, FixtureClient(), market)

    assumptions.leases.capitalize_operating_leases = True
    leased = run_comps("DDOG", assumptions, FixtureClient(), market)

    a = next(p for p in plain.peers if p.ticker == "MDB")
    b = next(p for p in leased.peers if p.ticker == "MDB")
    assert b.enterprise_value > a.enterprise_value
    assert b.ebitda > a.ebitda
    assert any("EBITDAR" in n or "lease" in n.lower() for n in leased.notes)


def test_rule_of_40_is_growth_plus_margin_in_points(result):
    for p in result.peers:
        if p.revenue_growth is None or p.ebitda_margin is None:
            assert p.rule_of_40 is None
        else:
            assert p.rule_of_40 == pytest.approx(
                (p.revenue_growth + p.ebitda_margin) * 100
            )


def test_growth_is_measured_not_guessed(result):
    for p in result.peers:
        if p.revenue_growth is not None:
            assert -1.0 < p.revenue_growth < 3.0


def _thirteen_week_quarters(end: date, n: int, first: float, step: float) -> list[tuple[str, str, float]]:
    """``n`` thirteen-week quarters back from ``end``, revenue ``step`` lower each quarter back."""
    return [
        ((end - timedelta(days=91 * i + 90)).isoformat(), (end - timedelta(days=91 * i)).isoformat(), first - step * i)
        for i in range(n)
    ]


def _growth_at(end: date, facts: CompanyFacts) -> tuple[float | None, list[str]]:
    """comps' revenue growth for a filer, over the twelve months to ``end``."""
    current, source = facts.resolve_ttm("revenue", tags.REVENUE, end)
    stub = object.__new__(Financials)
    object.__setattr__(stub, "as_of", end)
    object.__setattr__(stub, "revenue", current / 1e6)
    object.__setattr__(stub, "provenance", {"revenue": source})
    flags: list[str] = []
    return _revenue_growth(stub, facts, flags), flags


def test_growth_works_for_a_52_53_week_filer():
    """A 13-week fiscal quarter does not land on the calendar anniversary.

    A 52/53-week year closes 364 days back, one day before a fixed 365-day step
    lands, and the tiler cannot cover a window whose end falls between two
    reported periods. Anchoring on a period end the filer actually reported is
    what makes growth available for this calendar at all. Cisco, Broadcom,
    Marvell, NetApp and Dell all use it, and all are plausible comp-set members.
    """
    tag = "RevenueFromContractWithCustomerExcludingAssessedTax"
    end = date(2026, 8, 1)
    facts = CompanyFacts(facts_payload({tag: _thirteen_week_quarters(end, 9, 250e6, 10e6)}), "WEEK")
    growth, flags = _growth_at(end, facts)

    assert growth is not None, f"growth unavailable for a 13-week filer: {flags}"
    assert growth > 0


def test_growth_survives_a_retired_revenue_tag():
    """Nvidia's shape: the first tag on the ladder retired years ago, the live one further down.

    The prior-year anchor has to be looked for among every tag's period ends.
    Taken from the first tag that carries any facts at all, the ends stop years
    back, nothing is near the target, the anchor falls back to the plain 365 day
    step, lands a day off a 52/53 week filer's close, and growth comes back NM.
    """
    end = date(2026, 7, 26)
    facts = CompanyFacts(
        facts_payload(
            {
                "RevenueFromContractWithCustomerExcludingAssessedTax": [("2021-02-01", "2022-01-30", 26_914e6)],
                "Revenues": _thirteen_week_quarters(end, 8, 50e9, 2e9),
            }
        ),
        "NVDA",
    )
    growth, flags = _growth_at(end, facts)

    assert growth is not None, f"growth unavailable behind a retired tag: {flags}"
    assert growth == pytest.approx(188 / 156 - 1)


def test_growth_across_a_change_of_tag_is_not_two_definitions():
    """Electronic Arts, by its 10-Q of August 2026.

    Its June quarters are under the new tag as well as the old, at the same
    figure, so the year to June 2026 is read across both and the year before it
    under the old one. That is one line under two names, not two definitions.
    """
    facts = CompanyFacts(
        facts_payload(
            {
                "RevenueFromContractWithCustomerExcludingAssessedTax": [
                    ("2025-04-01", "2025-06-30", 1_671e6),
                    ("2026-04-01", "2026-06-30", 1_986e6),
                ],
                "Revenues": [
                    ("2024-04-01", "2024-06-30", 1_660e6),
                    ("2024-04-01", "2025-03-31", 7_463e6),
                    ("2025-04-01", "2025-06-30", 1_671e6),
                    ("2025-04-01", "2026-03-31", 7_531e6),
                ],
            }
        ),
        "EA",
    )
    growth, flags = _growth_at(date(2026, 6, 30), facts)
    assert growth == pytest.approx(7_846 / 7_474 - 1)
    assert flags == []


def test_prior_year_revenue_goes_through_the_guard_current_revenue_does():
    """Charter's shape: a disaggregation component ranked above the total.

    With no costs tagged to add up, the total is the figure more than ten times
    the other. The year before was once read without that test and came from the
    component, so growth across the two read 61x rather than 1.5%.
    """
    ends = ["2024-09-30", "2024-12-31", "2025-03-31", "2025-06-30",
            "2025-09-30", "2025-12-31", "2026-03-31", "2026-06-30"]
    starts = ["2024-07-01", "2024-10-01", "2025-01-01", "2025-04-01",
              "2025-07-01", "2025-10-01", "2026-01-01", "2026-04-01"]
    total = [13_500.0 + 50 * i for i in range(8)]
    component = [220.0 + 2 * i for i in range(8)]
    payload = facts_payload(
        {
            "RevenueFromContractWithCustomerIncludingAssessedTax": [
                (s, e, v * 1e6) for s, e, v in zip(starts, ends, component)
            ],
            "Revenues": [(s, e, v * 1e6) for s, e, v in zip(starts, ends, total)],
        }
    )
    fin = hand_financials(
        ticker="CABLE", entity_name="Cable", cik=1, as_of=date(2026, 6, 30),
        revenue=sum(total[4:]), ebit=3_000.0, net_income=1_200.0,
        diluted_shares=150.0,
    )
    flags: list[str] = []
    growth = _revenue_growth(fin, CompanyFacts(payload, "CABLE"), flags)
    assert growth == pytest.approx(sum(total[4:]) / sum(total[:4]) - 1)
    assert flags == []


def test_ev_ebit_is_applied_to_the_ebit_it_was_struck_on(assumptions):
    """With leases counted as debt, a peer's EV/EBIT is over EBIT before rent.

    The implied value multiplied that multiple by the target's GAAP EBIT, after
    rent, so a target identical to its peers came out at 15.36 a share on
    EV/EBIT against its own 20.00 on every other multiple.
    """
    assumptions.leases.capitalize_operating_leases = True

    def filer(ticker):
        return hand_financials(
            ticker=ticker, entity_name=ticker, cik=1, as_of=date(2026, 6, 30),
            revenue=1_000.0, gross_profit=800.0, ebit=60.0, da=40.0,
            net_income=50.0, operating_lease_cost=15.0, diluted_shares=100.0,
            cash=400.0, straight_debt=600.0, operating_lease_liability=120.0,
        )

    empty = CompanyFacts({"cik": 1, "entityName": "x", "facts": {}}, "X")
    peers = [
        compute_peer_metrics(filer(f"P{i}"), empty, 20.0, assumptions) for i in range(3)
    ]
    target_fin = filer("TGT")
    target = compute_peer_metrics(target_fin, empty, 20.0, assumptions, is_target=True)
    assert target.ebit == pytest.approx(75.0)
    frame = _implied_frame(
        target, build_ev_bridge(target_fin, 20.0, assumptions), peers, assumptions, []
    )
    assert frame.loc["EV/EBIT", "Implied price low"] == pytest.approx(20.0)


def _ahead_of_the_common(net_income, to_common):
    """A company some of whose net income is not its common holders'."""
    return hand_financials(
        ticker="AHEAD", entity_name="Ahead", cik=1, as_of=date(2026, 6, 30),
        revenue=4_400.0, ebit=600.0, da=900.0, net_income=net_income,
        net_income_to_common=to_common, diluted_shares=100.0,
    )


def test_a_pe_divides_what_the_common_holders_earned(assumptions):
    """Microchip's divided 478mm, 111mm of it the dividends on its preferred stock."""
    fin = _ahead_of_the_common(478.4, 367.2)
    empty = CompanyFacts({"cik": 1, "entityName": "Ahead", "facts": {}}, "AHEAD")
    peers = [compute_peer_metrics(fin, empty, 100.0, assumptions) for _ in range(3)]
    assert peers[0].pe == pytest.approx(10_000.0 / 367.2)
    notes: list[str] = []
    frame = _implied_frame(
        peers[0], build_ev_bridge(fin, 100.0, assumptions), peers, assumptions, notes
    )
    assert frame.loc["P/E", "Target metric"] == pytest.approx(367.2)
    assert frame.loc["P/E", "Implied price low"] == pytest.approx(100.0)
    assert "the multiple times net income to common directly" in _about(notes, "P/E")[0]


def test_a_loss_to_the_common_holders_has_no_pe(assumptions):
    """Live Nation's net income of 135mm left its common holders a loss of 258mm."""
    fin = _ahead_of_the_common(134.7, -258.0)
    empty = CompanyFacts({"cik": 1, "entityName": "Ahead", "facts": {}}, "AHEAD")
    metrics = compute_peer_metrics(fin, empty, 100.0, assumptions)
    assert metrics.pe is None
    assert "P/E is NM: GAAP net income to common is a loss of 258mm." in metrics.flags
    notes: list[str] = []
    _implied_frame(
        metrics, build_ev_bridge(fin, 100.0, assumptions), [metrics], assumptions, notes
    )
    assert "AHEAD's own net income to common of -258mm is not positive" in " ".join(
        _about(notes, "P/E")
    )


def test_every_multiple_of_the_targets_own_returns_its_enterprise_value(assumptions):
    """P/E lands on equity, and its enterprise value is found from there.

    That step added net debt alone, so a company with 300mm of long-term
    investments came out 300mm above its rows for revenue and EBITDA.
    """
    fin = hand_financials(
        ticker="HOLDER", entity_name="Holder", cik=1, as_of=date(2026, 6, 30),
        revenue=500.0, ebit=60.0, da=15.0, net_income=50.0, diluted_shares=100.0,
        cash=100.0, straight_debt=250.0, long_term_investments=300.0,
    )
    empty = CompanyFacts({"cik": 1, "entityName": "Holder", "facts": {}}, "HOLDER")
    peers = [compute_peer_metrics(fin, empty, 20.0, assumptions) for _ in range(3)]
    target = compute_peer_metrics(fin, empty, 20.0, assumptions, is_target=True)
    notes: list[str] = []
    frame = _implied_frame(
        target, build_ev_bridge(fin, 20.0, assumptions), peers, assumptions, notes
    )
    for label in ("EV/Revenue", "EV/EBITDA", "P/E"):
        assert frame.loc[label, "Implied EV low"] == pytest.approx(1_850.0)
        assert frame.loc[label, "Implied price low"] == pytest.approx(20.0)
    assert _about(notes, "P/E")[0].endswith(
        "The enterprise value shown for that row is that equity value plus the claims "
        "ahead of it, less cash and investments."
    )


def test_a_filer_with_no_lease_liability_read_stays_out_of_an_ebitdar_table(assumptions, market):
    """Disney tags its lease liabilities only at the fiscal year end.

    At its June balance sheet none is read, so with leases capitalised its EV
    carries no lease debt and its multiples fell back to EBITDA after rent:
    9.93x, the only EV/EBITDA in the set, became the median applied to
    MongoDB's EBITDAR, while its bridge note said it used EBITDAR.
    """
    assumptions.leases.capitalize_operating_leases = True
    assumptions.comps.peers = ["DDOG", "ZS", "DIS"]
    r = run_comps("MDB", assumptions, FixtureClient(), market)
    dis = next(p for p in r.peers if p.ticker == "DIS")
    assert dis.ev_ebitda is None and dis.ev_ebit is None and dis.ebitda_margin is None
    assert any("no operating lease liability is read for DIS" in f for f in dis.flags)
    assert any(f.startswith("Warning: leases are capitalised, but no operating lease") for f in dis.flags)
    assert r.stats.loc["n", "EV/EBITDA"] == 0


def test_the_ev_ebit_flag_quotes_the_margin_it_divided_by(assumptions, market):
    """With leases as debt EV/EBIT divides by EBIT before rent.

    Datadog's is 73.1mm, a 1.8% margin, and its 1,080x was said to be on an
    EBIT margin of 0.4%, at which the multiple would be about 4,800x.
    Zscaler's was flagged at -4.0% against -1.5% before rent.
    """
    assumptions.leases.capitalize_operating_leases = True
    assumptions.comps.peers = ["DDOG", "ZS", "CRWD"]
    r = run_comps("MDB", assumptions, FixtureClient(), market)
    flags = {p.ticker: " ".join(p.flags) for p in r.peers}
    assert "exceeds the 100x cut-off on an EBIT-before-rent margin of 1.8%" in flags["DDOG"]
    assert "EV/EBIT is NM: the EBIT-before-rent margin is -1.5%." in flags["ZS"]

def _cashbox(assumptions) -> PeerMetrics:
    """A company holding more cash than its equity and debt are worth."""
    fin = hand_financials(
        ticker="CASHBOX", entity_name="Cashbox", cik=1, as_of=date(2026, 6, 30),
        revenue=500.0, gross_profit=350.0, ebit=40.0, da=10.0, sbc=0.0,
        net_income=50.0, pretax_income=60.0, tax_expense=10.0,
        interest_expense=0.0, operating_lease_cost=0.0, capex=5.0,
        diluted_shares=100.0, basic_shares=100.0, cash=2_000.0,
    )
    # Priced at 10.00 the equity is 1,000mm against 2,000mm of cash: EV -1,000mm.
    empty = CompanyFacts({"cik": 1, "entityName": "Cashbox", "facts": {}}, "CASHBOX")
    return compute_peer_metrics(fin, empty, 10.0, assumptions)


def test_negative_enterprise_value_withholds_ev_multiples(assumptions):
    """Cash above market cap plus debt makes every EV multiple negative.

    Negative multiples would drag the whole percentile distribution below zero,
    so they are withheld with the reason on show while P/E, an equity multiple,
    survives on its own merits.
    """
    m = _cashbox(assumptions)
    assert m.enterprise_value <= 0
    assert m.ev_revenue is None and m.ev_ebitda is None and m.ev_ebit is None
    # EV/Gross Profit has no ceiling to catch it, and came through at -2.9x.
    assert m.ev_gross_profit is None
    assert m.pe is not None and m.pe > 0
    assert any("not positive" in f for f in m.flags)


def test_a_negative_enterprise_value_is_the_one_reason_given(assumptions):
    """Each EV multiple was flagged on its own denominator as well.

    "EV/EBITDA is NM: the EBITDA margin is 10.0%" gave a healthy margin as the
    reason, and EV/Revenue's "the numerator is not meaningful" gave none. The
    reason is the enterprise value, and one flag gives it for all four.
    """
    m = _cashbox(assumptions)
    ev = [f for f in m.flags if f.startswith("EV")]
    assert ev == [
        "EV multiples are NM: enterprise value of -1,000mm is not positive, because "
        "cash and investments exceed market capitalisation plus debt."
    ]


def test_convertibles_without_a_strike_are_flagged_once(assumptions):
    """A peer's flags open with its EV bridge's notes, which already say its
    convertibles sit in debt for want of a strike. The target's flags leave
    its bridge out: the comps keep that bridge, and its notes are printed
    once, by the comps command or by the report's own bridge section."""
    fin = hand_financials(
        ticker="CONV", entity_name="Conv", cik=1, as_of=date(2026, 6, 30),
        revenue=500.0, gross_profit=350.0, ebit=40.0, da=10.0, sbc=0.0,
        net_income=50.0, pretax_income=60.0, tax_expense=10.0,
        interest_expense=0.0, operating_lease_cost=0.0, capex=5.0,
        diluted_shares=100.0, basic_shares=100.0, cash=100.0, convertible_debt=300.0,
    )
    empty = CompanyFacts({"cik": 1, "entityName": "Conv", "facts": {}}, "CONV")
    for is_target, said in ((False, 1), (True, 0)):
        m = compute_peer_metrics(fin, empty, 20.0, assumptions, is_target=is_target)
        assert m.enterprise_value == pytest.approx(20.0 * 100.0 + 300.0 - 100.0)
        assert sum("300mm of convertible notes" in f or "Convertible notes of 300mm" in f for f in m.flags) == said, m.flags


def test_the_comps_keep_the_bridge_their_implied_prices_walk_through(result):
    """Each implied price is an implied enterprise value walked back to equity
    through the target's bridge. The result keeps that bridge, so a command
    that prints none of its own can still say what it noted: here, that
    Datadog's convertible notes sit in debt for want of a conversion price."""
    bridge = result.bridge
    assert bridge.ticker == "DDOG"
    row = result.implied.loc["EV/Revenue"]
    assert row["Implied price low"] == pytest.approx(
        equity_value_from_ev(row["Implied EV low"], bridge) / bridge.diluted_shares
    )
    assert any(
        n.startswith("Convertible notes of") and "Set convertibles.conversion_price" in n
        for n in bridge.notes
    )


def test_a_peer_is_told_how_its_own_strike_can_be_supplied(assumptions):
    """The configured conversion price is the target's and never reaches a peer,
    so a peer's note must not tell the reader to set it: that would price the
    target on the peer's strike and leave the peer as it was."""
    fin = hand_financials(
        ticker="CONV", entity_name="Conv", cik=1, as_of=date(2026, 6, 30),
        revenue=500.0, gross_profit=350.0, ebit=40.0, da=10.0, sbc=0.0,
        net_income=50.0, pretax_income=60.0, tax_expense=10.0,
        interest_expense=0.0, operating_lease_cost=0.0, capex=5.0,
        diluted_shares=100.0, basic_shares=100.0, cash=100.0, convertible_debt=300.0,
    )
    empty = CompanyFacts({"cik": 1, "entityName": "Conv", "facts": {}}, "CONV")
    peer = compute_peer_metrics(fin, empty, 20.0, assumptions)
    note = next(f for f in peer.flags if "Convertible notes of 300mm" in f)
    assert "convertibles.conversion_price" not in note
    assert note.endswith("Value CONV as the target, with the conversion price from its notes footnote, to resolve this.")
    bridge = build_ev_bridge(fin, 20.0, assumptions)
    assert any("Set convertibles.conversion_price" in n for n in bridge.notes)


def test_a_peer_is_not_told_to_set_the_targets_share_count(assumptions):
    """dilution.method is the target's, and no value per share is struck for a peer."""
    fin = hand_financials(
        ticker="BACK", entity_name="Back", cik=1, as_of=date(2026, 6, 30),
        revenue=500.0, ebit=40.0, net_income=50.0,
        diluted_shares=100.0, basic_shares=100.0, latest_basic_shares=90.0,
    )
    empty = CompanyFacts({"cik": 1, "entityName": "Back", "facts": {}}, "BACK")
    peer = compute_peer_metrics(fin, empty, 20.0, assumptions)
    (note,) = [f for f in peer.flags if "in its latest quarter" in f]
    assert note.endswith("on that quarter's count would be about 10.0% lower.")
    (own,) = [n for n in build_ev_bridge(fin, 20.0, assumptions).notes if note in n]
    assert "Set dilution.method to treasury_stock" in own


# --------------------------------------------------------------------------- #
# warranted multiples from a regression on fundamentals
# --------------------------------------------------------------------------- #

# The line the synthetic peer sets are drawn from: a 2.0x base, twenty turns per
# point of growth and ten per point of margin. Recovering these exactly from
# noiseless data is the only proof the normal equations are being solved and not
# something that merely correlates with them.
_A, _B1, _B2 = 2.0, 20.0, 10.0


def _peer(ticker, *, ev_revenue, growth, margin, revenue=1_000.0, price=50.0):
    """One synthetic comp, carrying only the lines the regression reads."""
    equity = price * 100.0
    return PeerMetrics(
        ticker=ticker,
        name=f"{ticker} Inc",
        price=price,
        market_cap=equity,
        enterprise_value=(ev_revenue * revenue if ev_revenue is not None else equity),
        gross_debt=0.0,
        revenue=revenue,
        ebitda=None if margin is None else margin * revenue,
        ebit=0.0,
        net_income=0.0,
        gross_profit=None,
        revenue_growth=growth,
        ebitda_margin=margin,
        gross_margin=None,
        rule_of_40=None,
        ev_revenue=ev_revenue,
        ev_gross_profit=None,
        ev_ebitda=None,
        ev_ebit=None,
        pe=None,
        flags=[],
    )


def _on_the_line(n=12, *, noise=False, a=_A, b1=_B1):
    """``n`` peers drawn from a known plane, exactly or with a wobble.

    Growth marches linearly, margin cycles on a four-step pattern. That keeps the
    two drivers genuinely independent: a margin defined as a linear function of
    growth would make the design matrix singular and test the refusal path by
    accident rather than the fit.
    """
    peers = []
    for i in range(n):
        growth = 0.10 + 0.03 * i
        margin = 0.05 + 0.02 * (i % 4)
        ev_rev = a + b1 * growth + _B2 * margin
        if noise:
            ev_rev += 0.25 * (-1) ** i * (1 + i % 3)
        peers.append(_peer(f"P{i:02d}", ev_revenue=ev_rev, growth=growth, margin=margin))
    return peers


def _synthetic_target(growth=0.25, margin=0.10, ev_revenue=9.0):
    return _peer("TGT", ev_revenue=ev_revenue, growth=growth, margin=margin)


def _real_target(assumptions, *, price=100.0, growth=0.25, margin=0.10):
    """A target built from real ``Financials`` so the value walk is the real walk.

    Returns the statements, the bridge and the priced metrics together. Growth and
    margin are set on the metrics afterwards because the empty fact set carries no
    prior-year revenue to measure growth from, and the regression needs drivers,
    not a growth calculation.
    """
    fin = hand_financials(
        ticker="TGT", entity_name="Warranted Inc", cik=1, as_of=date(2026, 6, 30),
        revenue=1_000.0, gross_profit=800.0, ebit=60.0, da=40.0, sbc=0.0,
        net_income=50.0, pretax_income=60.0, tax_expense=10.0,
        interest_expense=12.0, operating_lease_cost=15.0, capex=30.0,
        diluted_shares=100.0, basic_shares=98.0,
        cash=400.0, short_term_investments=100.0, straight_debt=600.0,
        operating_lease_liability=120.0, finance_lease_liability=40.0, nci=10.0,
    )
    facts = CompanyFacts({"cik": 1, "entityName": "Warranted Inc", "facts": {}}, "TGT")
    bridge = build_ev_bridge(fin, price, assumptions)
    metrics = compute_peer_metrics(fin, facts, price, assumptions, is_target=True)
    metrics.revenue_growth = growth
    metrics.ebitda_margin = margin
    return fin, bridge, metrics


def test_noiseless_data_recovers_the_coefficients_exactly(assumptions):
    """The whole method rests on this: OLS on a plane returns that plane."""
    fit = fit_warranted_multiple(_on_the_line(12), _synthetic_target(), assumptions)

    assert fit is not None
    assert fit.intercept == pytest.approx(_A, abs=1e-9)
    assert fit.coefficients["revenue_growth"] == pytest.approx(_B1, abs=1e-9)
    assert fit.coefficients["ebitda_margin"] == pytest.approx(_B2, abs=1e-9)
    assert fit.r_squared == pytest.approx(1.0, abs=1e-12)
    assert fit.adj_r_squared == pytest.approx(1.0, abs=1e-12)
    assert fit.standard_error == pytest.approx(0.0, abs=1e-9)
    assert fit.n_observations == 12
    # A coefficient measured with no residual variance is infinitely precise.
    assert all(abs(t) > 1e3 for t in fit.t_stats.values())


def test_warranted_multiple_reads_the_line_at_the_target(assumptions):
    target = _synthetic_target(growth=0.25, margin=0.10, ev_revenue=9.0)
    fit = fit_warranted_multiple(_on_the_line(12), target, assumptions)

    expected = _A + _B1 * 0.25 + _B2 * 0.10
    assert fit.warranted_multiple == pytest.approx(expected, abs=1e-9)
    assert fit.actual_multiple == pytest.approx(9.0)
    assert fit.residual == pytest.approx(9.0 - expected, abs=1e-9)


def test_residual_is_actual_less_warranted_in_both_directions(assumptions):
    """Positive residual means the market pays above what the drivers explain."""
    peers = _on_the_line(12)
    warranted = _A + _B1 * 0.25 + _B2 * 0.10

    rich = fit_warranted_multiple(peers, _synthetic_target(ev_revenue=warranted + 3.0), assumptions)
    cheap = fit_warranted_multiple(peers, _synthetic_target(ev_revenue=warranted - 3.0), assumptions)

    assert rich.residual == pytest.approx(3.0, abs=1e-9)
    assert cheap.residual == pytest.approx(-3.0, abs=1e-9)


def test_adjusted_r_squared_is_below_the_raw_figure(assumptions):
    """Raw R-squared cannot fall when a regressor is added; adjusted can."""
    fit = fit_warranted_multiple(_on_the_line(12, noise=True), _synthetic_target(), assumptions)

    assert fit is not None
    assert 0.0 < fit.r_squared < 1.0
    assert fit.adj_r_squared < fit.r_squared
    n, k = fit.n_observations, len(fit.drivers)
    assert fit.adj_r_squared == pytest.approx(
        1.0 - (1.0 - fit.r_squared) * (n - 1) / (n - k - 1)
    )
    assert fit.standard_error > 0.0
    assert set(fit.t_stats) == set(fit.drivers) | {"intercept"}


def test_the_shipped_six_peer_set_is_refused(assumptions):
    """Two parameters on six points memorises the set. It must say so, not fit."""
    notes: list[str] = []
    fit = fit_warranted_multiple(
        _on_the_line(6), _synthetic_target(), assumptions, notes=notes
    )

    assert fit is None
    assert any("not available" in n for n in notes)
    assert any("comps.peers" in n for n in notes)
    assert any("8" in n for n in notes)


def test_fixture_peer_set_is_refused_and_says_why(assumptions, market):
    """Three fixture peers cannot carry a two-driver fit, and the run says so."""
    assumptions.comps.peers = ["CRWD", "MDB", "ZS"]
    assumptions.comps.regression.enabled = True
    r = run_comps("DDOG", assumptions, FixtureClient(), market)

    assert r.regression is None
    assert any("Warranted EV/Revenue regression is not available" in n for n in r.notes)
    assert any("comps.peers" in n for n in r.notes)


def test_regression_is_off_unless_asked_for(assumptions, market):
    assumptions.comps.peers = ["CRWD", "MDB", "ZS"]
    assert assumptions.comps.regression.enabled is False
    r = run_comps("DDOG", assumptions, FixtureClient(), market)
    assert r.regression is None
    assert not any("regression" in n.lower() for n in r.notes)


def test_three_points_per_parameter_is_the_floor(assumptions):
    """Even with the minimum lowered, five points for two drivers is refused."""
    assumptions.comps.regression.min_observations = 3
    notes: list[str] = []
    fit = fit_warranted_multiple(
        _on_the_line(5), _synthetic_target(), assumptions, notes=notes
    )

    assert fit is None
    assert any("three points per regressor" in n for n in notes)


def test_singular_design_is_refused_not_pseudo_inverted(assumptions):
    """A driver that does not move cannot be told apart from the intercept."""
    peers = [
        _peer(f"S{i:02d}", ev_revenue=3.0 + 20.0 * (0.10 + 0.02 * i),
              growth=0.10 + 0.02 * i, margin=0.20)
        for i in range(10)
    ]
    notes: list[str] = []
    fit = fit_warranted_multiple(peers, _synthetic_target(), assumptions, notes=notes)

    assert fit is None
    assert any("singular" in n for n in notes)


def test_collinear_drivers_are_refused(assumptions):
    """Margin defined as twice growth carries no separate information."""
    peers = [
        _peer(f"C{i:02d}", ev_revenue=3.0 + 5.0 * i,
              growth=0.10 + 0.02 * i, margin=2.0 * (0.10 + 0.02 * i))
        for i in range(10)
    ]
    fit = fit_warranted_multiple(peers, _synthetic_target(), assumptions)
    assert fit is None


def test_a_peer_missing_a_driver_is_dropped_and_named(assumptions):
    """Never imputed: a peer given the sample mean sits on the line by construction."""
    peers = _on_the_line(12)
    peers[3].ebitda_margin = None
    peers[7].ev_revenue = None

    fit = fit_warranted_multiple(peers, _synthetic_target(), assumptions)

    assert fit is not None
    assert fit.n_observations == 10
    assert any(peers[3].ticker in n and "EBITDA margin" in n for n in fit.notes)
    assert any(peers[7].ticker in n and "EV/Revenue" in n for n in fit.notes)
    # The ten survivors still sit on the original plane, so the fit is unchanged.
    assert fit.coefficients["revenue_growth"] == pytest.approx(_B1, abs=1e-9)


def test_dropped_peers_can_push_the_sample_under_the_minimum(assumptions):
    peers = _on_the_line(9)
    for p in peers[:3]:
        p.revenue_growth = None
    notes: list[str] = []

    assert fit_warranted_multiple(peers, _synthetic_target(), assumptions, notes=notes) is None
    assert any("6 of 9 peers" in n for n in notes)


def test_a_backwards_coefficient_is_flagged(assumptions):
    """Growth that reduces the multiple is a symptom, not a finding."""
    # A high base so the backwards slope still warrants a positive multiple at
    # the target: the point under test is the sign flag, not the refusal.
    peers = _on_the_line(12, a=12.0, b1=-20.0)
    fit = fit_warranted_multiple(peers, _synthetic_target(), assumptions)

    assert fit is not None
    assert fit.coefficients["revenue_growth"] < 0
    assert any("Sign check" in n and "revenue growth" in n for n in fit.notes)


def test_a_coefficient_that_prints_as_zero_has_no_wrong_way_round(assumptions):
    """Peers whose margin explains nothing read "the coefficient on ebitda margin
    is -0.00, the wrong way round": the sign of a rounding error."""
    peers = _on_the_line(12, noise=True)
    fit = fit_warranted_multiple(peers, _synthetic_target(), assumptions)

    assert round(fit.coefficients["ebitda_margin"], 2) == 0.0
    assert not any("Sign check" in n for n in fit.notes)


def test_a_refused_fit_says_only_why(assumptions):
    """No table is printed for a refusal, and the notes explained one: that the
    t-statistics "are shown", and that "the coefficients above stand"."""
    target = _synthetic_target()
    target.ebitda_margin = None
    notes: list[str] = []
    peers = _on_the_line(9, a=12.0, b1=-20.0)
    assert fit_warranted_multiple(peers, target, assumptions, notes=notes) is None
    assert notes == [
        "Warranted EV/Revenue regression is not available: TGT's own EBITDA margin is "
        "not available, so the fitted line cannot be read at its fundamentals."
    ]


@pytest.mark.parametrize(
    ("growth", "margin", "why"),
    [
        (
            -1.0,
            -1.0,
            "TGT sits outside the peers' range, with revenue growth of -100.0% against "
            "10.0% to 43.0% and EBITDA margin of -100.0% against 5.0% to 11.0%, and "
            "the line has run below zero by there.",
        ),
        (
            0.10,
            0.08,
            "TGT sits inside the peers' range, so it is the fit that fails: a straight "
            "line through these multiples runs below zero among them.",
        ),
    ],
)
def test_a_negative_warranted_multiple_is_refused_for_what_made_it(
    assumptions, growth, margin, why
):
    """Every one was put down to the target sitting "well outside the range this
    peer set spans". Eleven peers at 1.0x and one at 40.0x bend the line below
    zero in the middle of it."""
    peers = _on_the_line(12)
    if growth > 0:
        for i, peer in enumerate(peers):
            peer.ev_revenue = 40.0 if i == 11 else 1.0
    notes: list[str] = []
    target = _synthetic_target(growth=growth, margin=margin)
    assert fit_warranted_multiple(peers, target, assumptions, notes=notes) is None
    assert len(notes) == 1
    assert "A negative multiple on positive revenue is not a valuation. " in notes[0]
    assert notes[0].endswith(why), notes[0]


def test_the_target_outside_the_peer_range_is_flagged_not_refused(assumptions):
    fit = fit_warranted_multiple(_on_the_line(12), _synthetic_target(growth=0.90), assumptions)

    assert fit is not None
    note = next(n for n in fit.notes if "extrapolates" in n)
    # Growth is a percentage everywhere else it is printed, and read "0.900" here.
    assert note.startswith(
        "TGT sits outside the peers' range, with revenue growth of 90.0% against "
        "10.0% to 43.0%, so "
    )


def test_implied_value_uses_the_same_bridge_walk_as_the_percentile_range(assumptions):
    """A warranted price and a p25 price must subtract identical debt."""
    fin, bridge, target = _real_target(assumptions)
    fit = fit_warranted_multiple(_on_the_line(12), target, assumptions)

    assert fit is not None
    assert fit.implied_ev == pytest.approx(fit.warranted_multiple * fin.revenue)
    expected_equity = equity_value_from_ev(fit.implied_ev, bridge)
    assert fit.implied_price == pytest.approx(expected_equity / fin.diluted_shares)
    # Same debt definition as the percentile walk, so the two prices sit on the
    # same scale and their difference is a view, not a convention mismatch.
    assert fit.implied_price < fit.implied_ev / fin.diluted_shares


def test_a_price_below_zero_is_explained_beside_the_table(assumptions):
    """A target owing more than the peers' multiple is worth: its low end printed
    "-17.50" with nothing said, and so did the warranted price."""
    fin, _, _ = _real_target(assumptions)
    fin.straight_debt = 9_000.0
    bridge = build_ev_bridge(fin, 20.0, assumptions)
    facts = CompanyFacts({"cik": 1, "entityName": "Warranted Inc", "facts": {}}, "TGT")
    target = compute_peer_metrics(fin, facts, 20.0, assumptions, is_target=True)
    peers = _on_the_line(12, noise=True)
    notes: list[str] = []
    frame = _implied_frame(target, bridge, peers, assumptions, notes)
    assert frame.loc["EV/Revenue", "Implied price low"] < 0
    assert (
        "An implied price below zero, as EV/Revenue gives here, is an enterprise value "
        "that does not cover the debt and other claims ahead of the shares. The shares "
        "would be worth nothing there, and the figure is the shortfall a share."
    ) in notes

    target.revenue_growth, target.ebitda_margin = 0.25, 0.10
    fit = fit_warranted_multiple(peers, target, assumptions)
    assert fit.implied_price < 0
    # 9,000 of debt, 40 of finance leases and 10 of minority interest, less 500 of cash.
    assert any("does not cover the 8,550mm of debt" in n for n in fit.notes), fit.notes


def test_rows_render_without_a_none(assumptions):
    target = _synthetic_target()
    target.ev_revenue = None
    fit = fit_warranted_multiple(_on_the_line(12), target, assumptions)

    assert fit.actual_multiple is None and fit.residual is None
    rows = fit.rows()
    assert all(isinstance(v, (float, int)) for _, v, _ in rows)
    assert any(label.startswith("Warranted") for label, _, _ in rows)
    assert not any(label.startswith("Residual,") for label, _, _ in rows)
    assert any("suppressed" in n for n in fit.notes)


def test_each_figure_of_the_fit_prints_as_its_kind(assumptions):
    """The format was picked by words in the label that the labels do not hold, so
    the warranted multiple read "7.800", its enterprise value "7,800.000", twelve
    peers "12.000" and its price "76"."""
    _, _, target = _real_target(assumptions)
    fit = fit_warranted_multiple(_on_the_line(12, noise=True), target, assumptions)
    with console.capture() as printed:
        _render_regression(fit)
    lines = [" ".join(line.split()) for line in printed.get().splitlines()]
    price = (7_800.0 - (target.enterprise_value - target.market_cap)) / 100.0
    for line in (
        "Intercept 2.80x",
        "Coefficient on revenue growth 20.00",
        "Coefficient on EBITDA margin 0.00",
        "R-squared 0.947",
        "Residual standard error 0.57x",
        "Observations 12",
        "Warranted EV/Revenue 7.80x",
        "Implied enterprise value 7,800",
        f"Implied price per share ${price:.2f}",
    ):
        assert line in lines, (line, lines)


def test_an_unknown_dependent_or_driver_is_a_config_error(assumptions):
    with pytest.raises(ConfigError):
        fit_warranted_multiple(
            _on_the_line(12), _synthetic_target(), assumptions, dependent="ev_sales"
        )

    # A ticker is a field of a peer's row and no figure: it was let through to
    # float("P00") and a raw ValueError.
    for drivers, said in (
        (["net_retention"], "names net_retention, which is not a figure"),
        (["ticker"], "names ticker, which is not a figure"),
        (["flags", "name"], "names flags and name, which are not figures"),
    ):
        assumptions.comps.regression.drivers = drivers
        with pytest.raises(ConfigError, match=said):
            fit_warranted_multiple(_on_the_line(12), _synthetic_target(), assumptions)


def test_a_single_driver_still_fits(assumptions):
    """One regressor needs only three points per parameter, plus the minimum."""
    assumptions.comps.regression.drivers = ["revenue_growth"]
    peers = [
        _peer(f"G{i:02d}", ev_revenue=_A + _B1 * (0.10 + 0.03 * i),
              growth=0.10 + 0.03 * i, margin=0.10)
        for i in range(9)
    ]
    fit = fit_warranted_multiple(peers, _synthetic_target(growth=0.25), assumptions)

    assert fit is not None
    assert fit.drivers == ["revenue_growth"]
    assert fit.coefficients["revenue_growth"] == pytest.approx(_B1, abs=1e-9)
    assert fit.warranted_multiple == pytest.approx(_A + _B1 * 0.25, abs=1e-9)
