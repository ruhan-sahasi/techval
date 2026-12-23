"""Projection mechanics, discounting conventions and terminal value."""

from __future__ import annotations

from dataclasses import replace

import numpy as np
import pytest

from techval.config import Assumptions
from techval.dcf import (
    carryforward_value,
    discount_factors,
    exit_multiple_terminal_value,
    gordon_terminal_value,
    project,
    run_dcf,
    sensitivity_wacc_exit,
    sensitivity_wacc_growth,
    value_driver_terminal_value,
)
from techval.edgar import CompanyFacts
from techval.errors import ConfigError
from techval.financials import build_financials
from techval.ev_bridge import (
    build_ev_bridge,
    equity_value_from_dcf_ev,
    equity_value_from_ev,
)
from techval.prose import with_article
from techval.wacc import compute_wacc

from conftest import load_payload

# Pinned so the per-share figures quoted in the docstrings below stay true
# whatever the CAPM build does next. Every test that reads a number rather than
# a relationship sets this.
PINNED_WACC = 0.105


def _steady_year(rows, assumptions, tax_rate, g):
    """Year N+1 rebuilt independently of the module, to check it against.

    Deliberately arithmetic rather than an import of the module's own helper: a
    test that reuses the implementation only proves the implementation equals
    itself.
    """
    cfg = assumptions.dcf
    revenue = rows[-1].revenue * (1 + g)
    ebit = cfg.ebit_margin_terminal * revenue
    nopat = ebit - tax_rate * max(ebit, 0.0)
    if cfg.sbc_treatment == "addback":
        nopat += (rows[-1].sbc / rows[-1].revenue) * revenue
    da = cfg.da_pct_revenue * revenue
    capex = cfg.capex_pct_revenue * revenue
    delta_nwc = cfg.nwc_pct_revenue * rows[-1].revenue * g
    return nopat, capex + delta_nwc - da


# --------------------------------------------------------------------------- #
# projection
# --------------------------------------------------------------------------- #


def test_growth_fades_linearly_from_start_to_terminal(ddog, assumptions):
    assumptions.dcf.projection_years = 5
    assumptions.dcf.revenue_growth_start = 0.20
    assumptions.dcf.revenue_growth_terminal = 0.08
    rows = project(ddog, assumptions)

    assert rows[0].growth == pytest.approx(0.20)
    assert rows[-1].growth == pytest.approx(0.08)
    steps = np.diff([r.growth for r in rows])
    assert np.allclose(steps, steps[0])


def test_margin_path_anchors_on_the_realised_margin_when_unset(ddog, assumptions):
    assumptions.dcf.ebit_margin_start = None
    assumptions.dcf.ebit_margin_terminal = 0.22
    rows = project(ddog, assumptions)
    assert rows[0].ebit_margin == pytest.approx(ddog.ebit_margin)
    assert rows[-1].ebit_margin == pytest.approx(0.22)


def test_revenue_compounds_off_the_ttm_base(ddog, assumptions):
    rows = project(ddog, assumptions)
    assert rows[0].revenue == pytest.approx(ddog.revenue * (1 + rows[0].growth))
    for prev, cur in zip(rows, rows[1:]):
        assert cur.revenue == pytest.approx(prev.revenue * (1 + cur.growth))


def test_negative_working_capital_releases_cash_as_revenue_grows(ddog, assumptions):
    """Subscription software bills ahead of delivery, so growth funds itself."""
    assumptions.dcf.nwc_pct_revenue = -0.06
    rows = project(ddog, assumptions)
    assert all(r.delta_nwc < 0 for r in rows)
    assert all(r.fcff > r.nopat - r.capex + r.da - 1e-9 for r in rows)


def test_no_tax_benefit_is_booked_on_a_loss_year(ddog, assumptions):
    """A loss creates a carryforward, not a refund, and no NOL balance is tracked."""
    assumptions.dcf.ebit_margin_start = -0.10
    assumptions.dcf.ebit_margin_terminal = -0.05
    rows = project(ddog, assumptions)
    assert all(r.ebit < 0 for r in rows)
    assert all(r.taxes == 0 for r in rows)


def test_sbc_expensed_is_the_default_and_adds_nothing_back(ddog, assumptions):
    """GAAP EBIT is already net of SBC, so the default must not touch it.

    The build specification's formula subtracts SBC from an EBIT that already
    contains it, which charges the same compensation twice.
    """
    assumptions.dcf.sbc_treatment = "expense"
    rows = project(ddog, assumptions)
    r = rows[0]
    assert r.fcff == pytest.approx(r.nopat + r.da - r.capex - r.delta_nwc)


def test_sbc_addback_raises_free_cash_flow_by_the_charge(ddog, assumptions):
    expensed = project(ddog, assumptions)
    assumptions.dcf.sbc_treatment = "addback"
    added = project(ddog, assumptions)
    for a, b in zip(expensed, added):
        assert b.fcff > a.fcff
        assert b.fcff - a.fcff == pytest.approx(b.sbc, rel=1e-6)


# --------------------------------------------------------------------------- #
# discounting
# --------------------------------------------------------------------------- #


def test_mid_year_factors_use_t_minus_a_half():
    f = discount_factors(3, 0.10, True)
    assert f[0] == pytest.approx(1.10**-0.5)
    assert f[1] == pytest.approx(1.10**-1.5)
    assert f[2] == pytest.approx(1.10**-2.5)


def test_year_end_factors_use_whole_periods():
    f = discount_factors(3, 0.10, False)
    assert f[0] == pytest.approx(1.10**-1)
    assert f[2] == pytest.approx(1.10**-3)


def test_mid_year_discounting_is_worth_more_than_year_end():
    mid = discount_factors(5, 0.10, True)
    end = discount_factors(5, 0.10, False)
    assert (mid > end).all()


# --------------------------------------------------------------------------- #
# terminal value
# --------------------------------------------------------------------------- #


def test_gordon_is_the_perpetuity_formula():
    assert gordon_terminal_value(100.0, 0.10, 0.025) == pytest.approx(
        100.0 * 1.025 / (0.10 - 0.025)
    )


def test_gordon_requires_growth_below_the_discount_rate():
    with pytest.raises(ConfigError) as exc:
        gordon_terminal_value(100.0, 0.05, 0.06)
    assert "growth of 6.00% is not below the WACC of 5.00%" in str(exc.value)


def test_exit_multiple_is_the_multiple_times_terminal_ebitda():
    assert exit_multiple_terminal_value(500.0, 14.0) == pytest.approx(7000.0)


def test_terminal_methods_discount_on_different_clocks(ddog, ddog_bridge, assumptions,
                                                       wacc_result):
    """The distinction bankers routinely get wrong.

    A Gordon terminal value capitalises a stream whose flows arrive mid-year
    under the mid-year convention, so it carries a half-year uplift. An exit
    multiple is a price struck at a date, the end of year N, so it is discounted
    over whole periods with no uplift. Applying the mid-year factor to both
    overstates the exit-multiple value by roughly half a year of WACC.
    """
    assumptions.dcf.mid_year_convention = True
    assumptions.dcf.exit_multiple = 20.0
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    n = assumptions.dcf.projection_years
    w = d.wacc
    gordon_ratio = d.terminal_gordon.pv / d.terminal_gordon.value
    exit_ratio = d.terminal_exit.pv / d.terminal_exit.value

    assert gordon_ratio == pytest.approx((1 + w) ** -(n - 0.5), rel=1e-9)
    assert exit_ratio == pytest.approx((1 + w) ** -n, rel=1e-9)
    assert gordon_ratio > exit_ratio


def test_gordon_and_exit_reconcile_through_the_implied_multiple(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """Setting the exit multiple to the one Gordon implies makes them agree.

    Agreement means equal PRESENT values. The implied multiple is restated onto
    the exit method's whole-period clock, so under mid-year discounting the two
    end-of-year-N amounts deliberately differ by the half-year factor while the
    discounted answers coincide.
    """
    assumptions.dcf.exit_multiple = 20.0
    first = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    assumptions.dcf.exit_multiple = first.terminal_gordon.implied_exit_multiple
    second = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    assert second.terminal_exit.pv == pytest.approx(
        second.terminal_gordon.pv, rel=1e-9
    )
    assert second.terminal_exit.value == pytest.approx(
        second.terminal_gordon.value * (1 + second.wacc) ** 0.5, rel=1e-9
    )


def test_terminal_value_share_is_flagged_when_it_dominates(
    ddog, ddog_bridge, assumptions, wacc_result
):
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert 0.0 < d.terminal_gordon.pct_of_ev < 1.0
    if d.terminal_gordon.pct_of_ev > 0.75:
        assert any("terminal" in c.lower() and "FLAG" in c for c in d.checks)


def test_reinvestment_check_ties_growth_to_return_on_capital(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """In perpetuity g = ROIC x reinvestment rate, and the model should say so.

    The single best test of whether a terminal assumption is coherent: growth
    has to be paid for out of reinvestment, and the return that reinvestment
    earns is implied by the two together.
    """
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert any("ROIC" in c or "reinvestment" in c.lower() for c in d.checks)


# --------------------------------------------------------------------------- #
# assembly
# --------------------------------------------------------------------------- #


def test_enterprise_value_is_pv_of_flows_plus_terminal(
    ddog, ddog_bridge, assumptions, wacc_result
):
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    explicit = sum(p.pv for p in d.projections)
    assert d.enterprise_value_gordon == pytest.approx(
        explicit + d.terminal_gordon.pv
    )


def test_per_share_walks_the_bridge_backwards(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """A DCF equity value must use the same debt definition as the comps."""
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    expected = equity_value_from_ev(d.enterprise_value_gordon, ddog_bridge)
    assert d.equity_value_gordon == pytest.approx(expected)
    assert d.per_share_gordon == pytest.approx(expected / ddog.diluted_shares)


def test_exit_valuation_is_omitted_rather_than_guessed(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """With no exit multiple supplied and no peer median, there is no answer."""
    assumptions.dcf.exit_multiple = None
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions, peer_median_ev_ebitda=None)
    assert d.enterprise_value_exit is None
    assert d.per_share_exit is None
    assert any("exit" in n.lower() for n in d.notes + d.checks)


def test_the_omitted_exit_method_is_the_only_thing_said_to_be_missing(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """The note said "only the Gordon value is reported" beside a value-driver
    value, and told the reader to run the comps on a page whose comps had run
    and found no peer with a meaningful EV/EBITDA."""
    assumptions.dcf.exit_multiple = None
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions, peer_median_ev_ebitda=None)
    assert d.per_share_value_driver is not None
    assert (
        "The exit method is omitted: dcf.exit_multiple is not set, and the comps "
        "supplied no peer median EV/EBITDA to use in its place. A multiple is not "
        "invented here." in d.notes
    )
    assert not [n for n in d.notes if "only the Gordon" in n]


def test_the_untaxed_loss_note_says_what_tracking_carries_forward(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """It closed on "Set dcf.nol.track to carry that carryforward forward"."""
    assumptions.dcf.nol.track = False
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    (note,) = [n for n in d.checks if n.startswith("NOPAT is struck at")]
    assert note.endswith(
        " Set dcf.nol.track to carry those losses forward against later profits."
    )


def test_a_return_is_read_with_the_article_its_figure_takes(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """CrowdStrike's value driver read "being 2.50% growth at a 11.3% return"."""
    assumptions.dcf.terminal.terminal_roic = 0.113
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert any("growth at an 11.3% return on" in c for c in d.checks)
    assert "at an 11.3% return on capital" in d.terminal_value_driver.note


def test_a_return_equal_to_the_wacc_is_written_as_the_wacc_is(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """Datadog's checks named "the 12.97% WACC" and two lines on derived the
    value driver's reinvestment "at a 13.0% return", the same rate rounded
    another way. A return the configuration states keeps its own figure."""
    assumptions.dcf.terminal.terminal_roic = None
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    rate = with_article(f"{wacc_result.wacc:.2%}")
    assert any(f"growth at {rate} return on" in c for c in d.checks)
    assert f"at {rate} return on capital" in d.terminal_value_driver.note


def test_a_method_naming_a_terminal_value_is_hyphenated(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """Datadog's checks said "Value driver terminal value is 74% of enterprise
    value." two lines above "Value-driver terminal value of 8,538mm"."""
    assumptions.dcf.exit_multiple = 20.0
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    shares = [
        c.removeprefix("FLAG: ") for c in d.checks if "terminal value is" in c
    ]
    assert any(c.startswith("Exit-multiple terminal value is ") for c in shares)
    assert any(c.startswith("Value-driver terminal value is ") for c in shares)
    assert not [c for c in shares if c.startswith(("Exit multiple", "Value driver"))]


def test_terminal_growth_above_wacc_is_rejected(
    ddog, ddog_bridge, assumptions, wacc_result
):
    assumptions.dcf.terminal_growth = 0.055
    object.__setattr__(wacc_result, "wacc", 0.05)
    with pytest.raises(ConfigError):
        run_dcf(ddog, ddog_bridge, wacc_result, assumptions)


def test_sensitivity_grid_is_monotonic_in_both_directions(ddog, ddog_bridge, assumptions):
    """Higher discount rate lowers value; higher terminal growth raises it."""
    grid = sensitivity_wacc_growth(ddog, ddog_bridge, assumptions, 0.12)
    values = grid.to_numpy(dtype=float)
    finite = np.isfinite(values)
    for col in range(values.shape[1]):
        col_vals = values[finite[:, col], col]
        assert np.all(np.diff(col_vals) <= 1e-6), "value should fall as WACC rises"
    for row in range(values.shape[0]):
        row_vals = values[row, finite[row, :]]
        assert np.all(np.diff(row_vals) >= -1e-6), "value should rise with growth"


def test_dcf_equity_walk_never_subtracts_operating_leases(
    ddog, assumptions, market, wacc_result
):
    """The DCF flows pay rent every year, so the lease is already serviced.

    Under the capitalise-leases convention the bridge counts the liability as
    debt for multiples, but a DCF enterprise value built on post-rent FCFF is a
    lease-excluded EV by construction. Subtracting the liability on the walk to
    equity would charge the same lease twice, so the equity value must be
    identical under either convention.
    """
    price = market.spot("DDOG")
    plain = run_dcf(ddog, build_ev_bridge(ddog, price, assumptions), wacc_result,
                    assumptions)

    assumptions.leases.capitalize_operating_leases = True
    leased_bridge = build_ev_bridge(ddog, price, assumptions)
    leased = run_dcf(ddog, leased_bridge, wacc_result, assumptions)

    assert ddog.operating_lease_liability > 0
    assert leased.equity_value_gordon == pytest.approx(plain.equity_value_gordon)
    assert leased.per_share_gordon == pytest.approx(plain.per_share_gordon)


def test_implied_exit_multiple_sits_on_the_exit_clock(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """Feeding the implied multiple back must reproduce Gordon's PRESENT value.

    The two terminal methods discount on different clocks under the mid-year
    convention, so the multiple that means "the same answer as Gordon" is the
    one that equates present values, not end-of-year-N amounts. Equal PVs make
    equal enterprise values and equal per-share figures, which is the property
    a reader actually wants from the cross-check.
    """
    assumptions.dcf.mid_year_convention = True
    assumptions.dcf.exit_multiple = 20.0
    first = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    assumptions.dcf.exit_multiple = first.terminal_gordon.implied_exit_multiple
    second = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    assert second.terminal_exit.pv == pytest.approx(
        second.terminal_gordon.pv, rel=1e-9
    )
    assert second.per_share_exit == pytest.approx(second.per_share_gordon, rel=1e-9)

    # And the multiple itself carries the half-year gross-up against the raw
    # end-of-year ratio.
    raw = second.terminal_gordon.value / (
        second.terminal_exit.value / first.terminal_gordon.implied_exit_multiple
    )
    assert first.terminal_gordon.implied_exit_multiple == pytest.approx(
        raw * (1 + first.wacc) ** 0.5, rel=1e-9
    )


def test_reinvestment_check_reads_a_g_consistent_steady_state(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """The identity must be read at the perpetuity's growth, not the fade path's.

    The terminal explicit year grows at revenue_growth_terminal, so its
    working-capital release is sized for that faster growth and flatters the
    reinvestment rate. The check builds the first perpetuity year at g and
    quotes that rate instead, and it discloses when the shortcut terminal flow
    disagrees with the steady state it claims to capitalise.
    """
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    line = next(c for c in d.checks if "reinvestment" in c.lower())
    assert "Steady-state" in line
    assert f"{assumptions.dcf.terminal_growth:.2%}" in line


# --------------------------------------------------------------------------- #
# SBC dilution
# --------------------------------------------------------------------------- #


def test_sbc_dilution_issues_the_shares_the_addback_is_paid_with(ddog, assumptions):
    """Each year issues SBC dollars divided by the share price, and they compound."""
    assumptions.dcf.sbc_treatment = "addback"
    assumptions.dcf.sbc_dilution = True
    price = 200.0
    rows = project(ddog, assumptions, price=price)

    count = ddog.diluted_shares
    for r in rows:
        assert r.sbc_shares_issued == pytest.approx(r.sbc / price)
        count += r.sbc_shares_issued
        assert r.shares_outstanding == pytest.approx(count)
    assert rows[-1].shares_outstanding > ddog.diluted_shares


def test_sbc_dilution_does_nothing_while_the_charge_is_expensed(ddog, assumptions):
    """Under expensing there is no benefit taken, so there is no cost to charge.

    The dilution is the other half of the addback, not a separate view of the
    share count. Leaving SBC inside EBIT already charges the compensation in
    full, and issuing shares on top of that would count it twice.
    """
    assumptions.dcf.sbc_treatment = "expense"
    assumptions.dcf.sbc_dilution = True
    rows = project(ddog, assumptions, price=200.0)
    assert all(r.sbc_shares_issued == 0.0 for r in rows)
    assert all(r.shares_outstanding == ddog.diluted_shares for r in rows)


def test_a_projection_without_a_price_cannot_issue_shares(ddog, assumptions):
    """No price, no share count, and the column says so rather than guessing."""
    assumptions.dcf.sbc_treatment = "addback"
    rows = project(ddog, assumptions)
    assert all(r.sbc_shares_issued == 0.0 for r in rows)
    assert all(r.shares_outstanding == ddog.diluted_shares for r in rows)


def test_a_zero_price_is_refused_rather_than_dividing_by_it(ddog, assumptions):
    assumptions.dcf.sbc_treatment = "addback"
    with pytest.raises(ConfigError):
        project(ddog, assumptions, price=0.0)


def test_per_share_divides_by_the_terminal_share_count(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """The register the terminal value belongs to is the one at year N.

    Every share the addback pays for has been issued by the end of the explicit
    period, so the ending count is the denominator. Dividing by the opening
    count would take the cash the company saved by paying in equity and hand it
    to holders who were diluted to provide it.
    """
    assumptions.dcf.sbc_treatment = "addback"
    assumptions.dcf.sbc_dilution = True
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    assert d.shares_for_value == pytest.approx(d.projections[-1].shares_outstanding)
    assert d.shares_for_value > ddog.diluted_shares
    assert d.per_share_gordon == pytest.approx(
        d.equity_value_gordon / d.shares_for_value
    )


def test_cumulative_dilution_is_reported_as_a_percentage(
    ddog, ddog_bridge, assumptions, wacc_result
):
    assumptions.dcf.sbc_treatment = "addback"
    assumptions.dcf.sbc_dilution = True
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    line = next(c for c in d.checks if "cumulative dilution" in c)
    opening = ddog.diluted_shares
    expected = d.shares_for_value / opening - 1.0
    assert f"{expected:.1%}" in line


def test_dilution_closes_part_of_the_gap_between_the_two_sbc_camps(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """The payoff, and it is a partial one. Datadog at a pinned 10.5% WACC:

        expense                      $39.55
        addback, no dilution         $85.67
        addback, with dilution       $79.60

    Modelling the shares closes 13% of the gap, and the two camps are still a
    factor of two apart. That is the honest answer, not a convergence, and the
    reason is structural rather than a matter of calibration. Roughly 71% of the
    addback's uplift in enterprise value sits in the terminal value, which
    capitalises the SBC addback in perpetuity, while the modelled share count
    stops growing at year five. Five years of issuance is 7.6% of the register
    and it cannot pay for a perpetuity.

    Two further pressures push the same way. Datadog's SBC runs at a fifth of
    revenue, so the addback is enormous relative to a 0.4% GAAP EBIT margin. And
    the shares are issued at the 225.27 market price while the model says the
    equity is worth 39.55, so each dollar of compensation buys very few shares.
    Issuing at the model's own value per share would dilute far harder.

    What the test therefore asserts is the direction and the size of the move,
    and that the checks tell the reader the rest.
    """
    assumptions.dcf.wacc_override = PINNED_WACC

    assumptions.dcf.sbc_treatment = "expense"
    expensed = run_dcf(ddog, ddog_bridge, wacc_result, assumptions).per_share_gordon

    assumptions.dcf.sbc_treatment = "addback"
    assumptions.dcf.sbc_dilution = False
    undiluted = run_dcf(ddog, ddog_bridge, wacc_result, assumptions).per_share_gordon

    assumptions.dcf.sbc_dilution = True
    diluted = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    assert expensed == pytest.approx(39.55, rel=1e-3)
    assert undiluted == pytest.approx(85.67, rel=1e-3)
    assert diluted.per_share_gordon == pytest.approx(79.60, rel=1e-3)

    # Closer, and by enough to matter, but nowhere near equal.
    assert abs(diluted.per_share_gordon - expensed) < abs(undiluted - expensed)
    assert diluted.per_share_gordon > 1.5 * expensed

    # The perpetuity is where the rest of the gap lives, and a reader is told so.
    assert any(
        "capitalises the addback forever" in c and c.startswith("FLAG:")
        for c in diluted.checks
    )


def test_the_terminal_dilution_rate_is_set_against_terminal_growth(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """A company issuing 1.7% of itself a year is not growing at 2.5% per share.

    This is the check that makes the unclosed half of the loop legible. The
    terminal year's issuance rate is a perpetual drag on per-share cash flow,
    and set beside the terminal growth rate it says what the addback camp is
    really claiming.
    """
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.sbc_treatment = "addback"
    assumptions.dcf.sbc_dilution = True
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    terminal = d.projections[-1]
    rate = terminal.sbc / (ddog_bridge.price * terminal.shares_outstanding)
    per_share_growth = (1 + assumptions.dcf.terminal_growth) / (1 + rate) - 1

    line = next(c for c in d.checks if "stock compensation" in c and "FLAG" in c)
    assert f"{rate:.2%}" in line
    assert f"{per_share_growth:.2%}" in line
    assert per_share_growth < assumptions.dcf.terminal_growth


# --------------------------------------------------------------------------- #
# net operating losses
# --------------------------------------------------------------------------- #


def test_the_limitation_binds_however_large_the_carryforward(ddog, assumptions):
    """The post-2017 rule, and the one people forget.

    Federal losses carry forward indefinitely but shelter only 80% of taxable
    income in any year, so a company sitting on a decade of accumulated losses
    still writes a cheque the moment it turns profitable. A model that shelters
    the whole of taxable income overstates free cash flow by a fifth of the tax
    bill for as long as the balance lasts.
    """
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 50_000.0  # far larger than any usage
    rows = project(ddog, assumptions)
    rate = assumptions.tax.marginal_tax_rate
    limit = assumptions.dcf.nol.annual_limitation_pct

    for r in rows:
        assert r.ebit > 0
        assert r.nol_used == pytest.approx(limit * r.ebit)
        assert r.cash_taxes == pytest.approx(rate * (1 - limit) * r.ebit)
        assert r.cash_taxes > 0
        assert r.nopat == pytest.approx(r.ebit - r.cash_taxes)


def test_a_loss_year_adds_to_the_balance_and_pays_nothing(ddog, assumptions):
    """A loss creates a carryforward, which is the whole point of tracking one."""
    assumptions.dcf.ebit_margin_start = -0.10
    assumptions.dcf.ebit_margin_terminal = -0.05
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 1_000.0
    rows = project(ddog, assumptions)

    for r in rows:
        assert r.ebit < 0
        assert r.cash_taxes == 0.0
        assert r.nol_used == 0.0
        assert r.nol_closing == pytest.approx(r.nol_opening - r.ebit)
    assert rows[-1].nol_closing > 1_000.0


def test_the_balance_runs_down_as_it_is_used(ddog, assumptions):
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 2_000.0
    rows = project(ddog, assumptions)

    assert rows[0].nol_opening == 2_000.0
    for prev, cur in zip(rows, rows[1:]):
        assert cur.nol_opening == pytest.approx(prev.nol_closing)
        assert cur.nol_closing == pytest.approx(cur.nol_opening - cur.nol_used)
    assert rows[-1].nol_closing < rows[0].nol_opening


def test_the_shield_is_reported_in_present_value(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """A gross NOL balance is a headline. The discounted tax it stops is the value."""
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 3_000.0
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    rate = assumptions.tax.marginal_tax_rate
    shielded = sum(rate * p.nol_used for p in d.projections)
    pv = sum(rate * p.nol_used * p.discount_factor for p in d.projections)
    assert 0 < pv < shielded

    line = next(c for c in d.checks if "shelters" in c)
    assert f"{shielded:,.0f}mm" in line
    assert f"{pv:,.0f}mm" in line
    assert any("section 382" in c for c in d.checks)


def test_tracking_the_carryforward_raises_the_valuation(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """The shield is cash, so it has to reach the answer, not just the footnotes."""
    assumptions.dcf.wacc_override = PINNED_WACC
    base = run_dcf(ddog, ddog_bridge, wacc_result, assumptions).per_share_gordon

    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 3_000.0
    sheltered = run_dcf(ddog, ddog_bridge, wacc_result, assumptions).per_share_gordon
    assert sheltered > base


def _carryforward_facts() -> CompanyFacts:
    """A fact set holding only a 4.2bn carryforward, tagged at the 2025 year end."""
    return CompanyFacts(
        {
            "entityName": "Datadog, Inc.",
            "cik": 1561550,
            "facts": {
                "us-gaap": {
                    "OperatingLossCarryforwards": {
                        "units": {
                            "USD": [
                                {
                                    "val": 4_200_000_000,
                                    "end": "2025-12-31",
                                    "filed": "2026-02-20",
                                    "form": "10-K",
                                }
                            ]
                        }
                    }
                }
            },
        },
        "DDOG",
    )


def test_the_opening_balance_is_read_from_the_filings_when_the_assumption_is_null(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """OperatingLossCarryforwards is an instant, and an annual one.

    The tax footnote is written once a year, so the newest fact can be almost
    four quarters behind the balance sheet the rest of the model runs on.
    Rejecting it for staleness would reject every filer, so it is taken and the
    note says how old it is.
    """
    ddog.facts = _carryforward_facts()
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = None

    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert d.projections[0].nol_opening == pytest.approx(4_200.0)
    note = next(n for n in d.notes if "NOL carryforwards open" in n)
    assert "OperatingLossCarryforwards" in note
    assert "2025-12-31" in note


def test_build_financials_hands_the_dcf_its_fact_set(market, assumptions):
    """The filings path needed a fact set nothing outside the tests attached.

    Every command builds its Financials through build_financials, which kept
    no handle on the facts it read, so with the opening balance left null the
    DCF refused even for a filer that tags its carryforward undimensioned, and
    said the filer had probably tagged it only by jurisdiction.
    """
    payload = load_payload("DDOG")
    payload["facts"]["us-gaap"]["OperatingLossCarryforwards"] = {
        "units": {"USD": [{"val": 2_500_000_000, "end": "2025-12-31", "filed": "2026-02-18", "form": "10-K"}]}
    }
    fin = build_financials("DDOG", facts=CompanyFacts(payload, "DDOG"))
    assumptions.dcf.nol.track = True
    bridge = build_ev_bridge(fin, market.spot("DDOG"), assumptions)
    d = run_dcf(fin, bridge, compute_wacc(fin, bridge, market, assumptions), assumptions)
    assert d.projections[0].nol_opening == pytest.approx(2_500.0)


def test_the_carryforward_sentences_say_what_the_arithmetic_did(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """Three sentences outran the numbers beside them.

    A 3,000mm balance shelters 449mm, discounted, over the explicit period and
    38mm more after it, and the first sentence called the 449mm what the NOL
    is worth. The 80% limitation was said to bind in a year a 10mm section 382
    cap stopped first, or a 5mm balance ran out. And a 30mm pool under a 50mm
    cap, used up in year 2, was said to stay inside the cap through the period.
    """
    off = run_dcf(ddog, ddog_bridge, wacc_result, assumptions).enterprise_value

    def lines(balance, cap=None):
        assumptions.dcf.nol.track = True
        assumptions.dcf.nol.opening_balance = balance
        assumptions.dcf.nol.section_382_limit = cap
        d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
        return d, " ".join(d.checks + d.notes)

    d, text = lines(3_000.0)
    assert f"the NOL adds {d.enterprise_value - off:,.0f}mm to the enterprise value" in text
    assert "limitation binds in year 1" in text
    assert "limitation binds" not in lines(3_000.0, cap=10.0)[1]
    assert "limitation binds" not in lines(5.0)[1]
    assert "The cap never binds: the balance under it is used up in year 2." in lines(30.0, cap=50.0)[1]


def test_the_assumption_beats_the_tag(ddog, ddog_bridge, assumptions, wacc_result):
    """An analyst reading the tax footnote knows more than the tag does.

    The gross federal carryforward is usually prose in the footnote, split by
    jurisdiction and by expiry. Where the assumptions file carries a number it is
    the number a human looked up, so it wins.
    """
    ddog.facts = _carryforward_facts()
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 900.0
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert d.projections[0].nol_opening == pytest.approx(900.0)


def test_tracking_without_a_balance_anywhere_is_an_error(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """Dimensioned facts do not reach companyfacts, so absence is common.

    A filer that tags the carryforward only by jurisdiction publishes nothing
    consolidated, and the balance is sitting in the 10-K where a person can read
    it. Guessing at zero would quietly hand the company a tax bill it will not
    pay; guessing at something else would be worse.
    """
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = None
    with pytest.raises(ConfigError) as exc:
        run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert "nol.opening_balance" in str(exc.value)


def _full_rate_flow(year, rate):
    """Year N's free cash flow had it paid tax at the full rate on its EBIT."""
    return year.fcff + year.cash_taxes - rate * max(year.ebit, 0.0)


def test_the_gordon_perpetuity_pays_tax_at_the_full_rate(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """A carryforward still sheltering year N runs out; the perpetuity cannot keep it.

    The value-driver steady state already taxes year N+1 at the full rate.
    Growing year N's sheltered flow for ever instead would capitalise a shield
    the balance cannot pay for, and the two terminal methods would disagree for
    a reason that has nothing to do with growth or returns.
    """
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 50_000.0  # still sheltering in year N
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    last = d.projections[-1]
    assert last.nol_used > 0

    flow = _full_rate_flow(last, assumptions.tax.marginal_tax_rate)
    g = assumptions.dcf.terminal_growth
    assert flow < last.fcff
    assert d.terminal_gordon.value == pytest.approx(flow * (1 + g) / (PINNED_WACC - g))
    # No reinvestment flag fires on what is only a difference in tax.
    assert not any("inherits reinvestment" in c for c in d.checks)


def test_the_balance_left_at_year_n_is_worth_the_tax_it_stops_until_it_runs_out(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """A balance unused at year N is an asset, and a finite one.

    Each year after N it shelters the limitation's share of EBIT at the terminal
    margin, growing at g, until it is gone. Rebuilt here by hand, year by year.
    """
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.exit_multiple = 20.0
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 50_000.0
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    last = d.projections[-1]
    assert last.nol_closing > 0

    cfg = assumptions.dcf
    rate = assumptions.tax.marginal_tax_rate
    balance = last.nol_closing
    ebit = cfg.ebit_margin_terminal * last.revenue * (1 + cfg.terminal_growth)
    t, pv = len(d.projections) + 0.5, 0.0
    while balance > 0:
        used = min(balance, cfg.nol.annual_limitation_pct * ebit)
        balance -= used
        pv += rate * used / (1 + PINNED_WACC) ** t
        ebit *= 1 + cfg.terminal_growth
        t += 1
    assert d.carryforward_value == pytest.approx(pv)

    # Added once to every method's enterprise value, beside its terminal value.
    explicit = sum(p.pv for p in d.projections)
    assert d.enterprise_value_gordon == pytest.approx(explicit + d.terminal_gordon.pv + pv)
    assert d.enterprise_value_exit == pytest.approx(explicit + d.terminal_exit.pv + pv)
    assert d.enterprise_value_value_driver == pytest.approx(
        explicit + d.terminal_value_driver.pv + pv
    )
    line = next(c for c in d.checks if "unused at the end of year" in c)
    assert f"{pv:,.0f}mm" in line


def test_a_balance_after_year_n_shelters_nothing_in_a_loss_and_keeps_the_clock():
    """The function on its own, where every figure can be written down.

    A 100mm balance against 1,000mm of EBIT is spent in year N+1, so its whole
    value is one year's tax at that year's discount: a half-year earlier under
    the mid-year convention, as the projection's own flows are.
    """
    rate, limit = 0.21, 0.80
    end = carryforward_value(100.0, 1_000.0, 0.03, 0.10, 5, False, rate, limit)
    mid = carryforward_value(100.0, 1_000.0, 0.03, 0.10, 5, True, rate, limit)
    assert isinstance(end, float)
    assert end == pytest.approx(rate * 100.0 / 1.10**6)
    assert mid == pytest.approx(rate * 100.0 / 1.10**5.5)

    # The limitation binds: 80% of 100mm shelters 80mm a year, then the rest.
    slow = carryforward_value(100.0, 100.0, 0.0, 0.10, 5, False, rate, limit)
    assert slow == pytest.approx(rate * (80.0 / 1.10**6 + 20.0 / 1.10**7))

    # A loss year has no taxable income for the balance to shelter.
    assert carryforward_value(1_000.0, -50.0, 0.03, 0.10, 5, True, rate, limit) == 0.0


def test_a_carryforward_on_arrays_is_each_draw_valued_on_its_own():
    """The Monte Carlo values every draw's balance at once, on its own rate and growth."""
    balances = np.array([0.0, 100.0, 5_000.0, 40_000.0])
    ebit = np.array([1_000.0, -10.0, 1_500.0, 2_000.0])
    growth = np.array([0.02, 0.025, 0.03, 0.01])
    rates = np.array([0.08, 0.10, 0.12, 0.09])
    together = carryforward_value(balances, ebit, growth, rates, 5, True, 0.21, 0.80)

    assert together.shape == balances.shape
    for b, e, g, r, v in zip(balances, ebit, growth, rates, together):
        alone = carryforward_value(b, e, g, r, 5, True, 0.21, 0.80)
        assert v == pytest.approx(alone, rel=1e-12)
    assert together[0] == together[1] == 0.0


def test_the_balance_left_at_year_n_stays_under_its_section_382_cap(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """After year N the capped balance still comes out no faster than the cap.

    Uncapped, the 48,500mm left at year five would shelter 80% of a growing EBIT
    and be gone within decades. At 300mm a year it takes a century and a half,
    and most of it is discounted away. Rebuilt here year by year.
    """
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 50_000.0
    assumptions.dcf.nol.section_382_limit = 300.0
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    last = d.projections[-1]
    assert last.nol_capped_closing == last.nol_closing > 0

    cfg = assumptions.dcf
    rate, g, n = assumptions.tax.marginal_tax_rate, cfg.terminal_growth, len(d.projections)
    ebit_next = cfg.ebit_margin_terminal * last.revenue * (1 + g)
    balance, unused, ebit, t, pv = last.nol_capped_closing, last.nol_cap_unused, ebit_next, n + 0.5, 0.0
    for _ in range(200):
        unused += 300.0
        used = min(balance, unused, 0.80 * ebit)
        balance, unused = balance - used, unused - used
        pv += rate * used / (1 + PINNED_WACC) ** t
        ebit *= 1 + g
        t += 1
    assert d.carryforward_value == pytest.approx(pv)

    uncapped = carryforward_value(
        last.nol_closing, ebit_next, g, PINNED_WACC, n, True, rate, 0.80
    )
    assert d.carryforward_value < 0.5 * uncapped


def test_a_balance_spent_inside_the_projection_is_worth_nothing_after_it(
    ddog, ddog_bridge, assumptions, wacc_result
):
    assumptions.dcf.wacc_override = PINNED_WACC
    assert run_dcf(ddog, ddog_bridge, wacc_result, assumptions).carryforward_value == 0.0

    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 2_000.0
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert d.projections[-1].nol_closing == 0.0
    assert d.carryforward_value == 0.0


@pytest.mark.parametrize("cap", [None, 300.0])
def test_the_grid_centre_is_the_headline_with_a_carryforward(
    ddog, ddog_bridge, assumptions, wacc_result, cap
):
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 50_000.0
    assumptions.dcf.nol.section_382_limit = cap
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    grid = sensitivity_wacc_growth(ddog, ddog_bridge, assumptions, PINNED_WACC)
    centre = grid.iloc[len(grid) // 2, len(grid.columns) // 2]
    assert centre == pytest.approx(d.per_share_gordon)


@pytest.mark.parametrize("cap", [None, 300.0])
def test_the_exit_grid_centre_is_the_exit_value_with_a_carryforward(
    ddog, ddog_bridge, assumptions, wacc_result, cap
):
    """Each row values the balance at its own rate, and the centre row is the headline's."""
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.exit_multiple = 20.0
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 50_000.0
    assumptions.dcf.nol.section_382_limit = cap
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert d.carryforward_value > 0

    grid = sensitivity_wacc_exit(ddog, ddog_bridge, assumptions, PINNED_WACC)
    centre = grid.iloc[len(grid) // 2, len(grid.columns) // 2]
    assert centre == pytest.approx(d.per_share_exit)
    # A higher rate is worth less in every column, the balance after N included.
    assert (grid.diff().iloc[1:] < 0).all().all()


def test_a_section_382_cap_rations_the_opening_balance_and_carries_its_unused_cap(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """After an ownership change the old balance is used no faster than the cap.

    Datadog's early years earn less than a 300mm cap, so the cap they leave
    unused carries forward and lets year three shelter more than 300mm; from
    year four the cap binds and cash tax rises against the uncapped case.
    """
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 50_000.0
    free = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assumptions.dcf.nol.section_382_limit = 300.0
    capped = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    balance, unused = 50_000.0, 0.0
    for p in capped.projections:
        unused += 300.0
        used = min(balance, unused, 0.80 * max(p.ebit, 0.0))
        balance, unused = balance - used, unused - used
        assert p.nol_used == pytest.approx(used)
        assert p.nol_capped_closing == pytest.approx(balance) == p.nol_closing
        assert p.nol_cap_unused == pytest.approx(unused)
    assert capped.projections[2].nol_used > 300.0
    assert capped.projections[-1].cash_taxes > free.projections[-1].cash_taxes
    assert capped.per_share < free.per_share


def test_the_checks_say_where_the_section_382_cap_binds(
    ddog, ddog_bridge, assumptions, wacc_result
):
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 50_000.0
    uncapped = run_dcf(ddog, ddog_bridge, wacc_result, assumptions).checks
    assert any("without dcf.nol.section_382_limit overstates" in c for c in uncapped)

    assumptions.dcf.nol.section_382_limit = 300.0
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    left = d.projections[-1].nol_capped_closing
    line = next(c for c in d.checks if c.startswith("Section 382 caps"))
    assert "50,000mm balance" in line and "300mm a year" in line
    assert "binds from year 4" in line
    assert f"{left:,.0f}mm is still under it at the end of year 5" in line
    tail = next(c for c in d.checks if "unused at the end of year" in c)
    assert "no faster than the 300mm cap allows" in tail
    assert f"{d.carryforward_value:,.0f}mm" in tail
    assert any("beyond the annual cap" in c for c in d.checks)
    implied = next(c for c in d.checks if c.startswith("A 300mm cap is"))
    assert f"{300.0 / ddog_bridge.equity_value:.2%}" in implied
    assert f"{ddog_bridge.equity_value:,.0f}mm equity value" in implied

    assumptions.dcf.nol.section_382_limit = 5_000.0
    roomy = run_dcf(ddog, ddog_bridge, wacc_result, assumptions).checks
    assert any("stays inside the cap through the explicit period" in c for c in roomy)

    # Early losses leave a free balance beside the capped one at year N.
    assumptions.dcf.ebit_margin_start = -0.40
    assumptions.dcf.nol.opening_balance = 1_000.0
    for cap, phrase in ((50.0, "of it under the cap no faster than 50mm a year"),
                        (0.0, "under a zero cap aside")):
        assumptions.dcf.nol.section_382_limit = cap
        mixed = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
        last = mixed.projections[-1]
        assert 0 < last.nol_capped_closing < last.nol_closing
        tail = next(c for c in mixed.checks if "unused at the end of year" in c)
        assert f"the {last.nol_capped_closing:,.0f}mm" in tail and phrase in tail


def test_losses_made_after_the_change_are_not_capped(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """Only the balance at the change is limited; the projection's own losses are not."""
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.ebit_margin_start = -0.10
    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 1_000.0
    assumptions.dcf.nol.section_382_limit = 0.0
    rows = run_dcf(ddog, ddog_bridge, wacc_result, assumptions).projections

    losses = -sum(p.ebit for p in rows if p.ebit < 0)
    assert losses > 0
    assert sum(p.nol_used for p in rows) == pytest.approx(losses)
    assert all(p.nol_capped_closing == 1_000.0 for p in rows)


def test_a_section_382_cap_cannot_be_negative():
    with pytest.raises(ValueError, match="section_382_limit"):
        Assumptions.model_validate({"dcf": {"nol": {"section_382_limit": -1.0}}})


def _working_capital_note(d):
    return next(n for n in d.notes if n.startswith("Working capital is carried at"))


def test_the_working_capital_note_sets_the_assumed_ratio_beside_the_balance_sheet(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """The ratio is a choice, so the note shows what the filer actually carries."""
    assumptions.dcf.wacc_override = PINNED_WACC
    reported = ddog.operating_working_capital
    note = _working_capital_note(run_dcf(ddog, ddog_bridge, wacc_result, assumptions))
    assert f"{assumptions.dcf.nwc_pct_revenue:.1%} of revenue" in note
    assert (
        f"reported {reported:,.0f}mm, which is {reported / ddog.revenue:.1%} of revenue"
    ) in note
    assert "Setting dcf.nwc_pct_revenue to the reported ratio" in note

    assumptions.dcf.nwc_pct_revenue = reported / ddog.revenue
    note = _working_capital_note(run_dcf(ddog, ddog_bridge, wacc_result, assumptions))
    assert f"That is the {reported:,.0f}mm the balance sheet reports" in note
    assert "releases cash" in note


def test_the_working_capital_note_reads_one_step_at_a_time(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """It read "The year one change is measured against that same ratio ...,
    not against the reported -808mm, -20.4% of revenue once current debt and
    leases are taken out, which keeps the path free of a one-time step", where
    the "which" seemed to say the balance kept the path clean, and it offered
    the reported ratio as a setting when that balance could not be read."""
    assumptions.dcf.wacc_override = PINNED_WACC
    reported = ddog.operating_working_capital
    note = _working_capital_note(run_dcf(ddog, ddog_bridge, wacc_result, assumptions))
    assert note.endswith(
        "The year-one change is measured against that same ratio applied to TTM "
        f"revenue, not against the reported {reported:,.0f}mm, which is "
        f"{reported / ddog.revenue:.1%} of revenue once current debt and leases are "
        "taken out. Measuring from the ratio keeps the path free of a one-time step "
        "that was never an operating event. Setting dcf.nwc_pct_revenue to the "
        "reported ratio starts the path from the balance instead."
    )

    unread = replace(ddog, current_assets=None)
    note = _working_capital_note(run_dcf(unread, ddog_bridge, wacc_result, assumptions))
    assert note.endswith(
        "not against the reported balance, which could not be read. Measuring from "
        "the ratio keeps the path free of a one-time step that was never an "
        "operating event."
    )


def test_a_positive_working_capital_ratio_is_said_to_tie_up_cash(
    mdb, assumptions, market
):
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.nwc_pct_revenue = 0.03
    bridge = build_ev_bridge(mdb, market.spot("MDB"), assumptions)
    w = compute_wacc(mdb, bridge, market, assumptions)
    note = _working_capital_note(run_dcf(mdb, bridge, w, assumptions))
    assert "growth ties up cash" in note and "releases" not in note


def test_the_carryforward_columns_stay_off_the_page_when_unused(
    ddog, ddog_bridge, assumptions, wacc_result
):
    base = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert "NOL opening" not in base.to_frame().columns

    assumptions.dcf.nol.track = True
    assumptions.dcf.nol.opening_balance = 3_000.0
    tracked = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    for column in ("NOL opening", "NOL used", "NOL closing", "Cash taxes"):
        assert column in tracked.to_frame().columns
    assert "NOL under 382 cap" not in tracked.to_frame().columns

    assumptions.dcf.nol.section_382_limit = 300.0
    frame = run_dcf(ddog, ddog_bridge, wacc_result, assumptions).to_frame()
    columns = list(frame.columns)
    assert columns.index("NOL closing") + 1 == columns.index("NOL under 382 cap")
    assert columns.index("382 cap unused") + 1 == columns.index("Cash taxes")
    assert frame["382 cap unused"].iloc[0] == pytest.approx(300.0 - frame["NOL used"].iloc[0])


# --------------------------------------------------------------------------- #
# value-driver terminal value
# --------------------------------------------------------------------------- #


def test_value_driver_reinvests_what_the_return_requires():
    """TV = NOPAT * (1 - g/ROIC) / (WACC - g), and the bracket is the point."""
    tv = value_driver_terminal_value(1_000.0, 0.10, 0.03, 0.15)
    assert tv == pytest.approx(1_000.0 * (1 - 0.03 / 0.15) / (0.10 - 0.03))


def test_at_roic_equal_to_wacc_growth_is_worth_exactly_nothing():
    """The cleanest statement of competitive equilibrium available.

    When a business earns precisely its cost of capital, the reinvestment growth
    demands costs exactly what the growth is worth, so the terminal value is
    NOPAT/WACC whatever g happens to be. Any model where g still moves the answer
    under that assumption has a return assumption hidden in it somewhere.
    """
    for g in (0.0, 0.01, 0.025, 0.04):
        assert value_driver_terminal_value(1_000.0, 0.10, g, 0.10) == pytest.approx(
            1_000.0 / 0.10
        )


def test_a_non_positive_terminal_roic_is_refused():
    """With ROIC below zero the bracket exceeds one and growth adds value."""
    with pytest.raises(ConfigError):
        value_driver_terminal_value(1_000.0, 0.10, 0.03, -0.05)
    with pytest.raises(ConfigError):
        value_driver_terminal_value(1_000.0, 0.10, 0.03, 0.0)


def test_the_null_roic_falls_back_to_the_cost_of_capital(
    ddog, ddog_bridge, assumptions, wacc_result
):
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.terminal.terminal_roic = None
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    tax_rate = assumptions.tax.marginal_tax_rate
    nopat, _ = _steady_year(
        d.projections, assumptions, tax_rate, assumptions.dcf.terminal_growth
    )
    assert d.terminal_value_driver.value == pytest.approx(nopat / PINNED_WACC)
    assert any("competitive" in n.lower() for n in d.notes)


def test_the_value_driver_is_discounted_on_the_gordon_clock(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """A perpetuity of flows, not a price at a date.

    The value driver capitalises a stream in exactly the way Gordon does, so it
    carries the same half-year uplift under the mid-year convention. Only the
    exit multiple, which is a price observed at the end of year N, is discounted
    over whole periods.
    """
    assumptions.dcf.mid_year_convention = True
    assumptions.dcf.exit_multiple = 20.0
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    n = assumptions.dcf.projection_years

    vd = d.terminal_value_driver
    assert vd.pv / vd.value == pytest.approx((1 + d.wacc) ** -(n - 0.5), rel=1e-9)
    assert vd.pv / vd.value == pytest.approx(
        d.terminal_gordon.pv / d.terminal_gordon.value, rel=1e-9
    )
    assert vd.pv / vd.value > d.terminal_exit.pv / d.terminal_exit.value


def test_value_driver_and_gordon_agree_when_the_reinvestment_agrees(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """The two perpetuities differ in one input, and the check has to say so.

    Both are (NOPAT less reinvestment) / (WACC - g) on the first perpetuity year.
    Gordon takes the reinvestment from the capex and working-capital assumptions
    and leaves the return implied; the value driver takes the return and derives
    the reinvestment. Set the ROIC to the one the Gordon path implies and the two
    terminal values are the same number, which is the cleanest demonstration that
    they are one formula with two different inputs held fixed.
    """
    assumptions.dcf.wacc_override = PINNED_WACC
    g = assumptions.dcf.terminal_growth
    tax_rate = assumptions.tax.marginal_tax_rate

    first = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    nopat, reinvestment = _steady_year(first.projections, assumptions, tax_rate, g)
    implied_roic = nopat * g / reinvestment

    assumptions.dcf.terminal.terminal_roic = implied_roic
    second = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    steady_gordon = (nopat - reinvestment) / (PINNED_WACC - g)
    assert second.terminal_value_driver.value == pytest.approx(steady_gordon, rel=1e-9)

    line = next(c for c in second.checks if c.startswith("Value-driver terminal value of "))
    assert f"{reinvestment:,.0f}mm" in line
    assert "reinvests 0mm" in line


def test_a_return_below_the_cost_of_capital_is_flagged(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """Growth at a return below the WACC destroys value, and raising g hurts."""
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.terminal.terminal_roic = 0.05
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    assert any(
        c.startswith("FLAG:") and "5.0%" in c and "destroying value" in c
        for c in d.checks
    )

    assumptions.dcf.terminal_growth = 0.035
    faster = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert faster.terminal_value_driver.value < d.terminal_value_driver.value


def test_a_franchise_return_is_flagged(ddog, ddog_bridge, assumptions, wacc_result):
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.terminal.terminal_roic = 0.80
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert any(c.startswith("FLAG:") and "80.0%" in c for c in d.checks)


def test_all_three_terminal_methods_are_reported_together(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """Never blended, and never quietly dropped either."""
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.exit_multiple = 20.0
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    assert d.terminal_gordon.method == "gordon"
    assert d.terminal_exit.method == "exit_multiple"
    assert d.terminal_value_driver.method == "value_driver"
    assert d.enterprise_value_value_driver == pytest.approx(
        sum(p.pv for p in d.projections) + d.terminal_value_driver.pv
    )
    assert d.per_share_value_driver == pytest.approx(
        d.equity_value_value_driver / d.shares_for_value
    )


def test_the_method_setting_picks_the_headline_and_leaves_the_rest_alone(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """Downstream reads the Gordon fields, so they must not move under it."""
    assumptions.dcf.wacc_override = PINNED_WACC
    assumptions.dcf.exit_multiple = 20.0

    gordon_led = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert gordon_led.headline_method == "gordon"
    assert gordon_led.per_share == pytest.approx(gordon_led.per_share_gordon)

    assumptions.dcf.terminal.method = "value_driver"
    driver_led = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)

    assert driver_led.headline_method == "value_driver"
    assert driver_led.per_share == pytest.approx(driver_led.per_share_value_driver)
    assert driver_led.enterprise_value == pytest.approx(
        driver_led.enterprise_value_value_driver
    )
    # The per-method figures are identical under either setting.
    assert driver_led.per_share_gordon == pytest.approx(gordon_led.per_share_gordon)
    assert driver_led.per_share_exit == pytest.approx(gordon_led.per_share_exit)


def test_per_share_divides_by_the_count_the_equity_was_bridged_on(
    ddog, assumptions, market
):
    """A treasury-stock count with an in-the-money convertible beside it.

    The bridge adds the notes' conversion shares to the count, because it
    carries the notes as equity; the DCF divided by the count without them,
    which put Datadog's value per share 1.8% high, and walking the market's own
    enterprise value back through it did not return the market price.
    """
    price = market.spot("DDOG")
    assumptions.convertibles.treatment = "auto"
    assumptions.convertibles.conversion_price = 148.15
    ddog.valuation_shares = 377.73
    bridge = build_ev_bridge(ddog, price, assumptions)
    wacc = compute_wacc(ddog, bridge, market, assumptions)
    result = run_dcf(ddog, bridge, wacc, assumptions)

    shares = 377.73 + ddog.convertible_debt / 148.15
    assert bridge.diluted_shares == pytest.approx(shares)
    assert result.shares_for_value == pytest.approx(shares)
    assert result.per_share == pytest.approx(result.equity_value / shares)
    walked = equity_value_from_dcf_ev(bridge.enterprise_value, bridge)
    assert walked / result.shares_for_value == pytest.approx(price)


def test_a_filer_with_no_revenue_is_refused_before_any_ratio_is_formed(
    ddog, ddog_bridge, assumptions, wacc_result
):
    """A pre-revenue filer reached a ZeroDivisionError in the SBC and working
    capital notes, which divide by revenue, before the projection's own refusal
    could say why. An uploaded file on the showcase page hits this path."""
    from dataclasses import replace

    from techval.errors import NotMeaningfulError

    with pytest.raises(NotMeaningfulError, match="trailing revenue"):
        run_dcf(replace(ddog, revenue=0.0), ddog_bridge, wacc_result, assumptions)


def test_a_dcf_that_does_not_cover_the_debt_says_so_first(
    ddog, ddog_bridge, wacc_result, assumptions, market
):
    """The page put an indebted upload "at -$16.42 a share", with ten checks under
    it on the terminal value and none on the debt."""
    d = run_dcf(ddog, ddog_bridge, wacc_result, assumptions)
    assert d.per_share > 0
    assert not any("does not cover" in c for c in d.checks)

    owing = replace(ddog, straight_debt=60_000.0)
    bridge = build_ev_bridge(owing, market.spot("DDOG"), assumptions)
    d = run_dcf(owing, bridge, wacc_result, assumptions)
    assert d.per_share < 0
    assert d.checks[0].startswith(
        f"FLAG: The enterprise value of {d.enterprise_value:,.0f}mm does not cover the "
    )
    assert d.checks[0].endswith(
        f"the shortfall: {-d.equity_value:,.0f}mm, or ${-d.per_share:,.2f} a share."
    )
