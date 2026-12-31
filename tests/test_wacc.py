"""Beta, the Hamada relation, and the cost of debt."""

from __future__ import annotations

from dataclasses import replace
from datetime import date, timedelta
from types import SimpleNamespace

import numpy as np
import pytest

from techval.config import CostOfDebtAssumptions
from techval.edgar import Provenance
from techval.errors import ConfigError, MissingDataError
from techval.ev_bridge import build_ev_bridge
from techval.market import PriceSeries
from techval.wacc import (
    _pretax_cost_of_debt,
    compute_wacc,
    estimate_beta,
    estimate_peer_betas,
    relever,
    synthetic_credit_spread,
    unlever,
)

from conftest import pinned_assumptions


# --------------------------------------------------------------------------- #
# Hamada
# --------------------------------------------------------------------------- #


@pytest.mark.parametrize("beta_l", [0.6, 1.0, 1.35, 2.4])
@pytest.mark.parametrize("de", [0.0, 0.15, 0.8, 2.0])
@pytest.mark.parametrize("tax", [0.0, 0.21, 0.24, 0.35])
def test_unlever_relever_round_trip(beta_l, de, tax):
    """Relevering at the same capital structure returns the input.

    Exact to floating point rounding, not bit-for-bit: dividing then multiplying
    by the same factor loses the last bit for a good fraction of doubles. One ulp
    is the correct tolerance, and asserting equality would be a test that fails
    for reasons unrelated to the finance.
    """
    beta_u = unlever(beta_l, de, tax)
    assert relever(beta_u, de, tax) == pytest.approx(beta_l, rel=1e-12)


def test_leverage_raises_equity_beta():
    """More debt, more equity risk, and the tax shield damps how much."""
    beta_u = 1.0
    assert relever(beta_u, 1.0, 0.0) == pytest.approx(2.0)
    assert relever(beta_u, 1.0, 0.24) == pytest.approx(1.76)
    assert relever(beta_u, 0.0, 0.24) == pytest.approx(1.0)


def test_unlevering_a_debt_free_company_changes_nothing():
    assert unlever(1.3, 0.0, 0.24) == pytest.approx(1.3)


# --------------------------------------------------------------------------- #
# beta regression
# --------------------------------------------------------------------------- #


def _series(symbol: str, closes: list[float], start="2024-01-05") -> PriceSeries:
    """Weekly closes, seven days apart, so each lands in its own ISO week."""
    d0 = date.fromisoformat(start)
    dates = [d0 + timedelta(days=7 * i) for i in range(len(closes))]
    return PriceSeries(symbol, dates, np.array(closes, dtype=float), "test")


def test_beta_of_a_series_that_moves_twice_the_market_is_two():
    rng = np.random.default_rng(0)
    m_ret = rng.normal(0.0, 0.02, 120)
    s_ret = 2.0 * m_ret

    m_px = 100 * np.cumprod(np.concatenate([[1.0], 1 + m_ret]))
    s_px = 100 * np.cumprod(np.concatenate([[1.0], 1 + s_ret]))

    est = estimate_beta(_series("S", list(s_px)), _series("M", list(m_px)))
    assert est.raw_beta == pytest.approx(2.0, rel=1e-6)
    assert est.r_squared == pytest.approx(1.0, rel=1e-6)


def test_blume_shrinks_beta_toward_one():
    rng = np.random.default_rng(1)
    m_ret = rng.normal(0.0, 0.02, 120)
    s_ret = 2.0 * m_ret
    m_px = 100 * np.cumprod(np.concatenate([[1.0], 1 + m_ret]))
    s_px = 100 * np.cumprod(np.concatenate([[1.0], 1 + s_ret]))

    raw = estimate_beta(_series("S", list(s_px)), _series("M", list(m_px)))
    adj = estimate_beta(
        _series("S", list(s_px)), _series("M", list(m_px)), adjustment="blume"
    )
    assert adj.adjusted_beta == pytest.approx(0.67 * raw.raw_beta + 0.33, rel=1e-9)
    assert abs(adj.adjusted_beta - 1.0) < abs(raw.raw_beta - 1.0)


def test_returns_are_paired_by_date_not_by_position():
    """A short peer series must regress on the weeks it shares with the index.

    Zipping by position would pair a recently listed company's first week
    against the index's first week two years earlier. The slope that comes back
    is arithmetic on unrelated numbers and looks entirely plausible.
    """
    rng = np.random.default_rng(2)
    m_ret = rng.normal(0.0, 0.02, 150)
    m_px = list(100 * np.cumprod(np.concatenate([[1.0], 1 + m_ret])))
    market = _series("M", m_px, start="2024-01-05")

    # Same underlying path, but the stock only starts trading 60 weeks in.
    offset = 60
    s_px = [p * 1.5 for p in m_px[offset:]]
    d0 = date.fromisoformat("2024-01-05") + timedelta(days=7 * offset)
    stock = PriceSeries(
        "S",
        [d0 + timedelta(days=7 * i) for i in range(len(s_px))],
        np.array(s_px),
        "test",
    )

    est = estimate_beta(stock, market, lookback_years=None)
    assert est.n_observations == len(s_px) - 1
    assert est.raw_beta == pytest.approx(1.0, rel=1e-6)


def test_a_return_across_weeks_with_no_close_is_not_paired_with_one_week():
    """A halt or a hole in the feed leaves the stock's next return spanning it.

    Paired on the day it ended, that four-week return sat beside the index's
    one-week return, a multi-week move regressed on a one-week one. The stock
    here returns exactly 1.5 times the index in every week it priced.
    """
    rng = np.random.default_rng(5)
    m_ret = rng.normal(0.0, 0.02, 80)
    fridays = [date(2024, 1, 5) + timedelta(days=7 * i) for i in range(81)]
    m_px = 100 * np.cumprod(np.concatenate([[1.0], 1 + m_ret]))
    s_px = 100 * np.cumprod(np.concatenate([[1.0], 1 + 1.5 * m_ret]))
    market = PriceSeries("M", fridays, m_px, "test")
    priced = [i for i in range(81) if i not in (40, 41, 42)]
    stock = PriceSeries("S", [fridays[i] for i in priced], s_px[priced], "test")

    est = estimate_beta(stock, market, lookback_years=None)
    # 80 weeks less the three with no close and the one return spanning them.
    assert est.n_observations == 76
    assert est.raw_beta == pytest.approx(1.5, rel=1e-9)


def test_too_few_observations_raises_naming_the_count():
    rng = np.random.default_rng(3)
    px = list(100 * np.cumprod(1 + rng.normal(0, 0.02, 12)))
    with pytest.raises(MissingDataError) as exc:
        estimate_beta(_series("S", px), _series("M", px))
    assert "only 11 weekly returns" in str(exc.value)


def test_unknown_adjustment_is_rejected():
    rng = np.random.default_rng(4)
    px = list(100 * np.cumprod(1 + rng.normal(0, 0.02, 120)))
    with pytest.raises(ConfigError):
        estimate_beta(_series("S", px), _series("M", px), adjustment="nonsense")


# --------------------------------------------------------------------------- #
# cost of debt
# --------------------------------------------------------------------------- #


def test_credit_spread_widens_as_coverage_falls():
    strong, _ = synthetic_credit_spread(20.0)
    mid, _ = synthetic_credit_spread(5.0)
    weak, _ = synthetic_credit_spread(0.6)
    spreads = [synthetic_credit_spread(c)[1] for c in (20.0, 5.0, 0.6)]
    assert spreads == sorted(spreads)
    assert strong != weak


def test_book_yield_below_the_risk_free_rate_is_rejected(ddog, ddog_bridge, market):
    """A zero-coupon convertible issuer produces an absurd book cost of debt.

    Interest expense over average debt is a backward-looking accounting yield.
    For a company whose only borrowings are 0% coupon converts it lands near
    zero, which is not a rate anyone would lend at, so the engine falls through
    to the synthetic rating and says why.
    """
    a = pinned_assumptions()
    a.cost_of_debt.method = "filings"
    w = compute_wacc(ddog, ddog_bridge, market, a)
    assert w.pretax_cost_of_debt >= w.risk_free_rate
    assert any("risk-free" in n or "synthetic" in n for n in w.notes)


def _tagging_only_net_interest(fin, *, cost: float, ebit: float, debt: float):
    """``fin`` with another filer's operating income, borrowings and net interest."""
    source = Provenance("interest expense", "InterestIncomeExpenseNet", "ttm")
    return replace(
        fin,
        interest_expense=cost,
        ebit=ebit,
        straight_debt=debt,
        convertible_debt=0.0,
        finance_lease_liability=0.0,
        provenance={**fin.provenance, "interest expense": source},
    )


def test_a_net_interest_cost_rates_the_filer_and_the_note_says_it_is_net(ddog):
    """Charter in September 2021 tagged only net interest, 3,968mm of it.

    The tag signs a cost as a negative, so it was read as no interest expense at
    all and Charter, at 2.5 times covered, was pinned at investment grade.
    """
    charter = _tagging_only_net_interest(ddog, cost=3968.0, ebit=10032.0, debt=88372.0)
    rate, source, notes = _pretax_cost_of_debt(charter, 0.045, CostOfDebtAssumptions())
    assert "of 2.5x" in source
    assert rate == pytest.approx(0.045 + synthetic_credit_spread(10032 / 3968)[1])
    assert any("net of what its cash earned" in n for n in notes)
    assert not any("no interest expense" in n for n in notes)


@pytest.mark.parametrize("method", ["synthetic", "filings"])
def test_net_interest_income_is_not_read_as_a_borrowing_cost(ddog, method):
    """Jack Henry's cash earned 17.8mm more in fiscal 2026 than its debt cost.

    Read as a cost, that covered its interest 36 times over and rated it AAA.
    What the debt cost is not filed, so no rate can be read from it either way.
    """
    jkhy = _tagging_only_net_interest(ddog, cost=-17.8, ebit=635.0, debt=40.0)
    config = CostOfDebtAssumptions(method=method)
    rate, source, notes = _pretax_cost_of_debt(jkhy, 0.045, config)
    assert "not meaningful" in source
    assert rate == pytest.approx(0.045 + synthetic_credit_spread(float("nan"))[1])
    assert any("earned 18mm more than its debt cost" in n for n in notes)
    assert not any("book yield from the filings" in n for n in notes)


def _capitalising(
    fin, *, expensed: float, capitalised: float, ebit: float, debt: float
):
    """``fin`` with another filer's borrowings and the two parts of their interest."""
    return replace(
        fin,
        interest_expense=expensed,
        capitalised_interest=capitalised,
        ebit=ebit,
        straight_debt=debt,
        convertible_debt=0.0,
        finance_lease_liability=0.0,
    )


def test_interest_capitalised_into_assets_counts_in_coverage(ddog):
    """DISH expensed 14.6mm in the year to September 2018 and capitalised 1,024.8mm.

    On the expense alone its operating income covered interest 132 times over,
    which rated 15,157mm of debt AAA. It covered what the debt cost 1.9 times.
    """
    dish = _capitalising(
        ddog, expensed=14.6, capitalised=1024.8, ebit=1924.2, debt=15157.2
    )
    rate, source, notes = _pretax_cost_of_debt(dish, 0.045, CostOfDebtAssumptions())
    assert "EBIT/interest of 1.9x" in source
    assert rate == pytest.approx(0.045 + synthetic_credit_spread(1924.2 / 1039.4)[1])
    assert any("15mm expensed and 1,025mm capitalised" in n for n in notes)


def test_a_book_yield_counts_the_interest_capitalised(ddog):
    dish = _capitalising(
        ddog, expensed=14.6, capitalised=1024.8, ebit=1924.2, debt=15157.2
    )
    config = CostOfDebtAssumptions(method="filings")
    rate, source, _ = _pretax_cost_of_debt(dish, 0.045, config)
    assert rate == pytest.approx(1039.4 / 15157.2)
    assert source.startswith("filings: 1,039mm interest expensed and capitalised over")


def test_capitalised_interest_can_outweigh_net_interest_income(ddog):
    """Iridium's cash earned 3.6mm more than the interest it expensed in the year
    to September 2017, and it capitalised another 106.4mm.
    """
    iridium = replace(
        _tagging_only_net_interest(ddog, cost=-3.6, ebit=171.0, debt=1695.8),
        capitalised_interest=106.4,
    )
    _, source, _ = _pretax_cost_of_debt(iridium, 0.045, CostOfDebtAssumptions())
    assert "EBIT/net interest of 1.7x" in source


def test_override_is_used_verbatim(ddog, ddog_bridge, market):
    a = pinned_assumptions()
    a.cost_of_debt.method = "override"
    a.cost_of_debt.override_rate = 0.062
    w = compute_wacc(ddog, ddog_bridge, market, a)
    assert w.pretax_cost_of_debt == pytest.approx(0.062)
    assert w.after_tax_cost_of_debt == pytest.approx(0.062 * (1 - 0.24))


# --------------------------------------------------------------------------- #
# assembly
# --------------------------------------------------------------------------- #


def test_capm_and_weights_reconcile(ddog, ddog_bridge, market, assumptions):
    w = compute_wacc(ddog, ddog_bridge, market, assumptions)
    assert w.cost_of_equity == pytest.approx(
        w.risk_free_rate
        + w.levered_beta * w.erp
        + assumptions.market.size_premium
    )
    assert w.weight_equity + w.weight_debt == pytest.approx(1.0)
    assert w.wacc == pytest.approx(
        w.weight_equity * w.cost_of_equity
        + w.weight_debt * w.after_tax_cost_of_debt
    )
    assert 0.0 < w.wacc < 0.40


def test_net_cash_company_is_flagged(ddog, ddog_bridge, market, assumptions):
    """Its WACC is essentially its cost of equity, and the output should say so."""
    assert ddog_bridge.net_debt < 0
    w = compute_wacc(ddog, ddog_bridge, market, assumptions)
    assert any("net cash" in n.lower() for n in w.notes)


def test_the_net_cash_note_states_the_gap_rather_than_calling_it_small(
    zs, market, assumptions
):
    """Zscaler is net cash, but its convertible is carried as debt at a 6% weight.

    The note said the WACC was its cost of equity "to within a few basis points"
    whatever the weight; here the two are 33bp apart.
    """
    bridge = build_ev_bridge(zs, market.spot("ZS"), assumptions)
    w = compute_wacc(zs, bridge, market, assumptions)
    note = next(n for n in w.notes if "net cash" in n)
    assert round((w.cost_of_equity - w.wacc) * 1e4) == 33
    assert note.endswith(
        "At a 6.0% debt weight the WACC is 33bp below the cost of equity."
    )


def _cheaper_than_debt(wacc_result) -> list[str]:
    """What the report says of a cost of equity below the cost of debt."""
    return [n for n in wacc_result.notes if "paid after lenders" in n]


def test_equity_that_comes_out_cheaper_than_debt_is_said(ddog, ddog_bridge, market):
    """Lumen's came to 5.05% beside debt at 22.80%, and its report did not say so.

    Its operating income covers 0.2 times its interest, which rates it in default,
    and its shares move little with the index.
    """
    a = pinned_assumptions()
    w = compute_wacc(replace(ddog, ebit=2.0), ddog_bridge, market, a)
    assert w.cost_of_equity < w.pretax_cost_of_debt
    assert _cheaper_than_debt(w) == [
        f"The cost of equity, {w.cost_of_equity:.2%}, is below the "
        f"{w.pretax_cost_of_debt:.2%} pre-tax cost of debt, though shareholders are "
        f"paid after lenders. Either the beta of {w.levered_beta:.3f} is too low, and "
        "the WACC with it, or the cost of debt is too high, and the WACC with it. The "
        "yield on its bonds would say which. cost_of_debt.override_rate takes one."
    ]


def test_a_rate_that_was_set_is_not_said_to_need_setting(ddog, ddog_bridge, market):
    a = pinned_assumptions()
    a.cost_of_debt.method = "override"
    a.cost_of_debt.override_rate = 0.2
    (note,) = _cheaper_than_debt(compute_wacc(ddog, ddog_bridge, market, a))
    assert note.endswith("or the cost of debt is too high, and the WACC with it.")


def test_equity_dearer_than_debt_has_nothing_said_of_it(
    ddog, ddog_bridge, market, assumptions
):
    """Datadog's is 11.32% beside debt at 11.27%."""
    w = compute_wacc(ddog, ddog_bridge, market, assumptions)
    assert w.cost_of_equity > w.pretax_cost_of_debt
    assert not _cheaper_than_debt(w)


def test_the_rate_on_debt_a_filer_does_not_have_is_not_compared(ddog, market):
    a = pinned_assumptions()
    a.cost_of_debt.method = "override"
    a.cost_of_debt.override_rate = 0.2
    free = replace(
        ddog, straight_debt=0.0, convertible_debt=0.0, finance_lease_liability=0.0
    )
    w = compute_wacc(free, build_ev_bridge(free, market.spot("DDOG"), a), market, a)
    assert w.weight_debt == 0.0
    assert not _cheaper_than_debt(w)


def _beta_source(wacc_result) -> str:
    return next(r["source"] for r in wacc_result.buildup_rows() if "OLS" in r["source"])


def test_a_lookback_longer_than_the_closes_held_names_the_span_regressed(
    ddog, ddog_bridge, market, assumptions
):
    """A valuation reads three years of closes, so five years asked was three.

    The regression ran on the 156 weeks it had while its source line said five
    years, the same estimate as a three-year lookback under a different name.
    """
    assumptions.market.beta_lookback_years = 5.0
    w = compute_wacc(ddog, ddog_bridge, market, assumptions)
    assert "over 3.0y of the 5y asked" in _beta_source(w)
    note = next(n for n in w.notes if "beta regression covers" in n)
    assert "not the 5 years market.beta_lookback_years asks for" in note
    assert "because the SPY closes held start on" in note


def test_a_lookback_the_closes_cover_is_named_as_asked(
    ddog, ddog_bridge, market, assumptions
):
    w = compute_wacc(ddog, ddog_bridge, market, assumptions)
    assert "over 2y," in _beta_source(w)
    assert not [n for n in w.notes if "beta regression covers" in n]


def test_buildup_names_a_source_for_every_input(ddog, ddog_bridge, market, assumptions):
    """The table is the audit trail; a row without a source is not auditable."""
    w = compute_wacc(ddog, ddog_bridge, market, assumptions)
    rows = w.buildup_rows()
    assert len(rows) >= 10
    for r in rows:
        assert r["source"], f"no source for {r['label']}"
    labels = {r["label"] for r in rows}
    assert {"Risk-free rate", "Equity risk premium", "Cost of equity", "WACC"} <= labels


def test_the_capital_weights_are_the_shares_the_working_multiplies_by(ddog, ddog_bridge, market, assumptions):
    """The WACC working reads "98.8% x 13.02% + 1.2% x 8.57%", so the weights'
    own rows are shares of capital, set as percentages, not ratios like D/E."""
    w = compute_wacc(ddog, ddog_bridge, market, assumptions)
    rows = {r["label"]: r for r in w.buildup_rows()}
    equity, debt = rows["Weight of equity"], rows["Weight of debt"]
    assert (equity["kind"], debt["kind"]) == ("weight", "weight")
    assert rows["Debt / equity"]["kind"] == "ratio"
    assert equity["value"] + debt["value"] == pytest.approx(1.0)
    assert rows["WACC"]["source"].startswith(f"{equity['value']:.1%} x ")


def test_each_peer_is_unlevered_at_its_own_gross_debt(market, assumptions):
    """Over market equity, as the target is relevered. An unpriced peer is left out."""
    levered = SimpleNamespace(ticker="CRWD", gross_debt=2_000.0, market_cap=10_000.0)
    unpriced = SimpleNamespace(ticker="NOPE", gross_debt=0.0, market_cap=1_000.0)
    debt_free = SimpleNamespace(ticker="ZS", gross_debt=0.0, market_cap=5_000.0)

    peers = estimate_peer_betas([levered, unpriced, debt_free], market, assumptions)
    assert [e.ticker for e in peers] == ["CRWD", "ZS"]
    factor = 1 + (1 - assumptions.tax.marginal_tax_rate) * 0.2
    assert peers[0].unlevered_beta == pytest.approx(peers[0].adjusted_beta / factor)
    assert peers[1].unlevered_beta == pytest.approx(peers[1].adjusted_beta)

    assert estimate_peer_betas([unpriced], market, assumptions) is None


def test_peer_betas_are_unlevered_then_relevered(ddog, ddog_bridge, market, assumptions):
    """Peer betas should reach the result through the median of asset betas."""
    peers = []
    for t in ("CRWD", "MDB", "ZS"):
        peers.append(
            estimate_beta(
                market.prices(t),
                market.prices("SPY"),
                debt_to_equity=0.05,
                tax_rate=0.24,
                lookback_years=2.0,
            )
        )
    w = compute_wacc(ddog, ddog_bridge, market, assumptions, peer_betas=peers)
    median_u = float(np.median([p.unlevered_beta for p in peers]))
    assert w.unlevered_beta == pytest.approx(median_u)

    # The buildup has to say the beta came from peers and name them, or the
    # number is unauditable.
    sources = {r["label"]: r["source"] for r in w.buildup_rows()}
    assert "peer" in sources["Levered beta"].lower()
    assert all(t in sources["Levered beta"] for t in ("CRWD", "MDB", "ZS"))
    # The rate each peer was unlevered at, not a claim that it was its own.
    assert "at its own D/E and a 24.0% tax rate" in sources["Unlevered beta"]


# --------------------------------------------------------------------------- #
# the fixture peer set, end to end
# --------------------------------------------------------------------------- #


def _fixture_peers(market, tickers=("CRWD", "MDB", "ZS", "NET", "SNOW", "HUBS")):
    return [
        estimate_beta(
            market.prices(t),
            market.prices("SPY"),
            debt_to_equity=0.05,
            tax_rate=0.24,
            lookback_years=2.0,
        )
        for t in tickers
    ]


def test_the_peers_are_pooled_at_their_median(
    ddog, ddog_bridge, market, assumptions
):
    """CRWD, MDB and ZS unlevered at 0.05x D/E: asset betas 1.5688, 1.9143 and
    1.1131, median 1.5688, which is CRWD's.
    """
    peers = _fixture_peers(market, ("CRWD", "MDB", "ZS"))
    w = compute_wacc(ddog, ddog_bridge, market, assumptions, peer_betas=peers)

    median_u = float(np.median([p.unlevered_beta for p in peers]))
    assert w.unlevered_beta == median_u
    assert w.unlevered_beta == pytest.approx(1.568819, abs=5e-6)
    de = {r["label"]: r["value"] for r in w.buildup_rows()}["Debt / equity"]
    assert w.levered_beta == pytest.approx(relever(median_u, de, w.tax_rate))

    sources = {r["label"]: r["source"] for r in w.buildup_rows()}
    assert sources["Levered beta"].startswith("median of 3 peer unlevered betas")


def test_a_single_peer_beta_is_described_as_one_estimate(
    ddog, ddog_bridge, market, assumptions
):
    """Zscaler's 2024 run reaches the WACC with one peer regression, and the
    buildup read "median of 1 peer unlevered betas (CRWD)", "Hamada on each
    peer's raw OLS slope ..., then the median" and "R-squared runs 0.40 to 0.40
    ... across 1 names". A median of one is that one estimate, and the
    sentences now say so."""
    peers = _fixture_peers(market, ("CRWD",))
    w = compute_wacc(ddog, ddog_bridge, market, assumptions, peer_betas=peers)
    sources = {r["label"]: r["source"] for r in w.buildup_rows()}
    assert sources["Levered beta"].startswith(
        "the one peer's unlevered beta (CRWD), relevered at "
    )
    assert sources["Unlevered beta"].startswith(
        "Hamada on the peer's raw OLS slope at its own D/E and "
    )
    assert "median" not in sources["Unlevered beta"]
    e = peers[0]
    assert (
        f"Peer regression: one name, CRWD, with an R-squared of {e.r_squared:.2f} "
        f"and a slope standard error of {e.stderr:.2f} on {e.n_observations} "
        "weekly observations. With one estimate there is nothing to pool: the "
        "asset beta is that regression's, error and all."
    ) in w.notes
