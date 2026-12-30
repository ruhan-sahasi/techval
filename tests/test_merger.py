"""Accretion/(dilution), checked against arithmetic done by hand."""

from __future__ import annotations

import re
from dataclasses import replace
from datetime import date

import pandas as pd
import pytest

from techval.config import Assumptions, PurchaseAccountingAssumptions
from techval.edgar import Provenance
from techval.errors import ConfigError, MissingDataError, NotMeaningfulError
from techval.ev_bridge import build_ev_bridge
from techval.financials import Financials, build_financials
from techval.merger import (
    _accretion_percent,
    _target_book_equity,
    run_merger,
    side_assumptions,
)

from conftest import hand_financials, load_facts, pinned_assumptions


def _company(
    ticker: str,
    *,
    revenue: float,
    ebit: float,
    da: float,
    net_income: float,
    shares: float,
    cash: float = 0.0,
    debt: float = 0.0,
) -> Financials:
    """A clean synthetic filer, so the hand arithmetic below is checkable."""
    return hand_financials(
        ticker=ticker,
        entity_name=ticker,
        cik={"ACQ": 1, "TGT": 2}[ticker],
        as_of=date(2026, 6, 30),
        revenue=revenue,
        gross_profit=revenue * 0.75,
        ebit=ebit,
        da=da,
        sbc=0.0,
        net_income=net_income,
        pretax_income=net_income / 0.76,
        tax_expense=net_income / 0.76 * 0.24,
        interest_expense=0.0,
        operating_lease_cost=0.0,
        capex=0.0,
        diluted_shares=shares,
        basic_shares=shares,
        cash=cash,
        straight_debt=debt,
    )


@pytest.fixture
def hand_case():
    """The worked example the assertions below check against.

    Acquirer: 1,000mm net income, 500mm shares, so standalone EPS is 2.00.
              Share price 60.00, i.e. a 30.0x P/E.
    Target:   200mm net income, 100mm shares, unaffected price 25.00.

    Offer 32.50 a share, a 30% premium. Equity purchase price is
    32.50 x 100 = 3,250mm. Half cash, half stock.

        cash consideration            1,625.0
        stock consideration           1,625.0
        new shares  1,625 / 60.00  =     27.0833mm
        pro forma shares                527.0833mm
        new debt (no balance cash)    1,625.0
        interest 1,625 x 6.0%         =   97.5 pre-tax, 74.1 after tax at 24%
        synergies 150 pre-tax, fully phased, 114.0 after tax

        pro forma net income = 1,000 + 200 + 114.0 - 74.1 = 1,239.9
        pro forma EPS        = 1,239.9 / 527.083333... = 74,394 / 31,625
                             = 2.35237944664...
        accretion            = 0.35237944664..., or +17.61897%

    The EPS is asserted as the exact fraction rather than a rounded decimal, so
    the test measures the engine rather than how many digits were typed here.

    Breakeven pre-tax synergies solve
        2.00 x 527.0833 = 1,000 + 200 + S x 0.76 - 74.1
        1,054.1667 = 1,125.9 + 0.76 S
        S = -94.386mm
    Negative, meaning the deal is accretive with no synergies at all, which is
    what a 30.0x acquirer paying 16.25x for a target funded at 6% should be.
    """
    acq = _company(
        "ACQ", revenue=8000, ebit=1400, da=200, net_income=1000, shares=500, cash=3000
    )
    tgt = _company("TGT", revenue=1500, ebit=280, da=60, net_income=200, shares=100)

    a = pinned_assumptions()
    a.tax.marginal_tax_rate = 0.24
    a.merger.offer_premium = 0.30
    a.merger.pct_cash = 0.50
    a.merger.cost_of_new_debt = 0.06
    a.merger.foregone_cash_yield = 0.04
    a.merger.balance_sheet_cash_used = 0.0
    a.merger.deal_fees = 0.0
    a.merger.financing_fees = 0.0
    a.merger.synergies.pretax_cost_synergies = 150.0
    a.merger.synergies.phase_in_year_one = 1.0

    acq_price, tgt_price = 60.0, 25.0
    acq_bridge = build_ev_bridge(acq, acq_price, a)
    tgt_bridge = build_ev_bridge(tgt, tgt_price, a)
    result = run_merger(acq, tgt, acq_bridge, tgt_bridge, acq_price, tgt_price, a)
    return result, a, acq, tgt


# --------------------------------------------------------------------------- #
# the hand-computed case
# --------------------------------------------------------------------------- #


def test_consideration_matches_hand_arithmetic(hand_case):
    r, _, _, _ = hand_case
    c = r.consideration
    assert c.offer_price == pytest.approx(32.50)
    assert c.premium == pytest.approx(0.30)
    assert c.equity_purchase_price == pytest.approx(3250.0)
    assert c.cash_consideration == pytest.approx(1625.0)
    assert c.stock_consideration == pytest.approx(1625.0)
    assert c.new_shares_issued == pytest.approx(1625.0 / 60.0)
    assert c.exchange_ratio == pytest.approx(32.50 / 60.0)
    assert c.new_debt == pytest.approx(1625.0)


def test_pro_forma_earnings_match_hand_arithmetic(hand_case):
    r, _, _, _ = hand_case
    a = r.accretion
    assert a.pro_forma_shares == pytest.approx(527.08333, rel=1e-6)
    assert a.pro_forma_net_income == pytest.approx(1239.9, rel=1e-6)
    assert a.acquirer_eps_standalone == pytest.approx(2.00)
    exact_eps = 74_394 / 31_625
    assert a.pro_forma_eps == pytest.approx(exact_eps, rel=1e-12)
    assert a.accretion_dollars == pytest.approx(exact_eps - 2.0, rel=1e-12)
    assert a.accretion_pct == pytest.approx((exact_eps - 2.0) / 2.0, rel=1e-12)


def test_a_deal_is_struck_on_what_the_common_holders_earned(hand_case):
    """Each side's EPS and P/E are its common holders'. With 200mm of the acquirer's
    1,000mm going to preferred stock it earns 1.60 a share, and is at 37.5x."""
    _, a, acq, tgt = hand_case
    r = _rerun(replace(acq, net_income_to_common=800.0), tgt, a)
    walk = r.accretion
    assert walk.components[:2] == [
        ("ACQ net income to common (standalone)", 800.0),
        ("+ TGT net income", 200.0),
    ]
    assert walk.acquirer_eps_standalone == pytest.approx(1.60)
    assert ("Pro forma net income to common", pytest.approx(1039.9)) in walk.rows()
    assert walk.pro_forma_eps == pytest.approx(1039.9 / (500 + 1625 / 60))
    assert any("ACQ paper yielding 2.67% (37.5x)" in c for c in r.checks)
    row = r.contribution[-1]
    assert (row.metric, row.acquirer, row.target) == (
        "Net income to common", 800.0, 200.0
    )
    assert any("20.0% of combined net income to common" in c for c in r.checks)
    # The grid's middle cell is the deal itself.
    assert r.sensitivity.iloc[2, 2] == pytest.approx(100 * walk.accretion_pct)

    r = _rerun(acq, replace(tgt, net_income_to_common=-50.0), a)
    assert r.accretion.components[1] == ("+ TGT net income to common", -50.0)
    assert any("TGT earns -50mm" in c for c in r.checks)


def test_components_sum_to_pro_forma_net_income(hand_case):
    r, _, _, _ = hand_case
    assert sum(v for _, v in r.accretion.components) == pytest.approx(
        r.accretion.pro_forma_net_income
    )


def test_breakeven_synergies_match_hand_arithmetic(hand_case):
    r, _, _, _ = hand_case
    assert r.accretion.breakeven_synergies == pytest.approx(-94.386, rel=1e-3)


def test_breakeven_synergies_actually_break_even(hand_case):
    """Substituting the solved figure must return pro forma EPS to standalone."""
    r, a, acq, tgt = hand_case
    a.merger.synergies.pretax_cost_synergies = r.accretion.breakeven_synergies
    acq_bridge = build_ev_bridge(acq, 60.0, a)
    tgt_bridge = build_ev_bridge(tgt, 25.0, a)
    rerun = run_merger(acq, tgt, acq_bridge, tgt_bridge, 60.0, 25.0, a)
    assert rerun.accretion.pro_forma_eps == pytest.approx(
        rerun.accretion.acquirer_eps_standalone, rel=1e-9
    )


def test_sources_and_uses_balance(hand_case):
    r, _, _, _ = hand_case
    uses = sum(v for side, _, v in r.sources_uses if side == "Use")
    sources = sum(v for side, _, v in r.sources_uses if side == "Source")
    assert uses == pytest.approx(sources)


# --------------------------------------------------------------------------- #
# the rule of thumb
# --------------------------------------------------------------------------- #


def test_all_stock_deal_is_accretive_when_the_acquirer_multiple_is_higher(hand_case):
    """A 30.0x acquirer paying 16.25x in paper must be accretive before synergies."""
    _, a, acq, tgt = hand_case
    a.merger.pct_cash = 0.0
    a.merger.synergies.pretax_cost_synergies = 0.0
    acq_bridge = build_ev_bridge(acq, 60.0, a)
    tgt_bridge = build_ev_bridge(tgt, 25.0, a)
    r = run_merger(acq, tgt, acq_bridge, tgt_bridge, 60.0, 25.0, a)

    assert r.accretion.accretion_dollars > 0
    assert any("stock" in c.lower() and "accretive" in c.lower() for c in r.checks)


def test_all_stock_deal_is_dilutive_when_the_acquirer_multiple_is_lower(hand_case):
    """Reverse the multiples and the sign of the answer must reverse with them."""
    _, a, acq, tgt = hand_case
    a.merger.pct_cash = 0.0
    a.merger.synergies.pretax_cost_synergies = 0.0
    a.merger.offer_premium = 0.30

    # Acquirer now trades at 10.0x, paying 16.25x for the target.
    low_price = 20.0
    acq_bridge = build_ev_bridge(acq, low_price, a)
    tgt_bridge = build_ev_bridge(tgt, 25.0, a)
    r = run_merger(acq, tgt, acq_bridge, tgt_bridge, low_price, 25.0, a)
    assert r.accretion.accretion_dollars < 0


def test_cash_deal_turns_on_the_after_tax_cost_of_the_cash(hand_case):
    """Accretive while the target's earnings yield beats the after-tax coupon."""
    _, a, acq, tgt = hand_case
    a.merger.pct_cash = 1.0
    a.merger.synergies.pretax_cost_synergies = 0.0

    # Target yields 200 / 3,250 = 6.15%. Debt at 4% costs 3.04% after tax.
    a.merger.cost_of_new_debt = 0.04
    cheap = run_merger(
        acq, tgt, build_ev_bridge(acq, 60.0, a), build_ev_bridge(tgt, 25.0, a),
        60.0, 25.0, a,
    )
    assert cheap.accretion.accretion_dollars > 0

    # At 12% the after-tax coupon is 9.12%, well above the target's yield.
    a.merger.cost_of_new_debt = 0.12
    dear = run_merger(
        acq, tgt, build_ev_bridge(acq, 60.0, a), build_ev_bridge(tgt, 25.0, a),
        60.0, 25.0, a,
    )
    assert dear.accretion.accretion_dollars < 0


# --------------------------------------------------------------------------- #
# guards
# --------------------------------------------------------------------------- #


def test_percentage_is_withheld_when_the_base_is_near_zero(hand_case):
    """Four cents of dilution on four cents of EPS is not minus one hundred percent."""
    _, a, acq, tgt = hand_case
    thin = replace(acq, net_income=20.0)
    r = run_merger(
        thin, tgt, build_ev_bridge(thin, 60.0, a), build_ev_bridge(tgt, 25.0, a),
        60.0, 25.0, a,
    )
    assert r.accretion.acquirer_eps_standalone < 0.10
    assert r.accretion.accretion_pct is None
    assert r.accretion.accretion_dollars is not None
    assert any("cents" in n or "floor" in n for n in r.accretion.notes)


def test_percentage_is_withheld_when_the_acquirer_loses_money(hand_case):
    _, a, acq, tgt = hand_case
    loss = replace(acq, net_income=-300.0)
    r = run_merger(
        loss, tgt, build_ev_bridge(loss, 60.0, a), build_ev_bridge(tgt, 25.0, a),
        60.0, 25.0, a,
    )
    assert r.accretion.accretion_pct is None


def test_contribution_percentages_are_withheld_on_a_negative_metric(hand_case):
    """A share of a combined loss ranks the bigger loss as the bigger contributor."""
    _, a, acq, tgt = hand_case
    loss = replace(acq, ebit=-400.0)
    r = run_merger(
        loss, tgt, build_ev_bridge(loss, 60.0, a), build_ev_bridge(tgt, 25.0, a),
        60.0, 25.0, a,
    )
    ebit_row = next(row for row in r.contribution if row.metric == "EBIT")
    assert ebit_row.acquirer_pct is None
    assert ebit_row.target_pct is None
    assert ebit_row.acquirer == pytest.approx(-400.0)


def test_every_merger_note_reads_as_a_sentence(hand_case):
    """The notes print one to a line, in the CLI and on the page, so each starts
    as a sentence does, or with the setting it names, and ends with a full stop."""
    _, a, acq, tgt = hand_case
    runs = [_rerun(replace(acq, net_income=20.0), tgt, a)]
    a.merger.synergies.phase_in_year_one = 0.5
    a.merger.synergies.cost_to_achieve = 300.0
    a.merger.include_intangible_amortization = True
    a.merger.intangible_step_up = 400.0
    runs.append(_rerun(acq, tgt, a))
    runs.append(_rerun(replace(acq, ebit=-400.0, net_income=-300.0), tgt, a))
    a.convertibles.conversion_price = 20.0
    runs.append(
        _rerun(
            replace(acq, convertible_debt=300.0),
            replace(tgt, convertible_debt=500.0),
            a,
        )
    )
    notes = [n for r in runs for n in (*r.accretion.notes, *r.notes)]
    assert len(notes) >= 8
    for note in notes:
        assert re.match(r"[A-Z0-9]|[a-z_]+\.[a-z_]", note), note
        assert note.endswith("."), note
    withheld = "Contribution shares for EBITDA, EBIT and net income are withheld because one side"
    assert any(n.startswith(withheld) for n in notes)


def test_contribution_is_shown_where_both_sides_are_positive(hand_case):
    r, _, _, _ = hand_case
    rev = next(row for row in r.contribution if row.metric == "Revenue")
    assert rev.acquirer_pct == pytest.approx(8000 / 9500)
    assert rev.target_pct == pytest.approx(1500 / 9500)
    assert rev.acquirer_pct + rev.target_pct == pytest.approx(1.0)


def test_ownership_reflects_the_shares_actually_issued(hand_case):
    r, _, _, _ = hand_case
    c, a = r.consideration, r.accretion
    assert r.pro_forma_ownership["target"] == pytest.approx(
        c.new_shares_issued / a.pro_forma_shares
    )
    assert sum(r.pro_forma_ownership.values()) == pytest.approx(1.0)


def test_offer_price_and_premium_are_mutually_exclusive(hand_case):
    _, a, acq, tgt = hand_case
    a.merger.offer_price_per_share = 32.50
    a.merger.offer_premium = 0.30
    with pytest.raises(ConfigError):
        run_merger(
            acq, tgt, build_ev_bridge(acq, 60.0, a), build_ev_bridge(tgt, 25.0, a),
            60.0, 25.0, a,
        )


def test_one_of_offer_price_or_premium_is_required(hand_case):
    _, a, acq, tgt = hand_case
    a.merger.offer_price_per_share = None
    a.merger.offer_premium = None
    with pytest.raises(ConfigError):
        run_merger(
            acq, tgt, build_ev_bridge(acq, 60.0, a), build_ev_bridge(tgt, 25.0, a),
            60.0, 25.0, a,
        )


def test_cash_the_acquirer_does_not_have_is_refused(hand_case):
    """Funding is a real constraint, not a slider.

    A sources and uses table that spends more cash than the balance sheet holds
    balances arithmetically and is fiction.
    """
    _, a, acq, tgt = hand_case
    broke = replace(acq, cash=50.0, short_term_investments=0.0)
    a.merger.balance_sheet_cash_used = 1000.0
    with pytest.raises(ConfigError) as exc:
        run_merger(
            broke, tgt, build_ev_bridge(broke, 60.0, a), build_ev_bridge(tgt, 25.0, a),
            60.0, 25.0, a,
        )
    assert "1,000" in str(exc.value)


def test_balance_sheet_cash_reduces_new_debt_and_costs_the_foregone_yield(hand_case):
    _, a, acq, tgt = hand_case
    a.merger.balance_sheet_cash_used = 1000.0
    r = run_merger(
        acq, tgt, build_ev_bridge(acq, 60.0, a), build_ev_bridge(tgt, 25.0, a),
        60.0, 25.0, a,
    )
    assert r.consideration.new_debt == pytest.approx(625.0)
    assert r.consideration.cash_used == pytest.approx(1000.0)
    labels = [lab for lab, _ in r.accretion.components]
    assert any("foregone" in lab.lower() for lab in labels)


# --------------------------------------------------------------------------- #
# pro forma leverage
# --------------------------------------------------------------------------- #


def test_cash_spent_on_the_deal_raises_pro_forma_net_debt(hand_case):
    """Cash that leaves the balance sheet is not a reduction in net debt.

    Post-deal debt is the two companies' debt plus new borrowing; post-deal cash
    is their cash less what was spent. Net debt is the difference, which puts
    cash used on the same side as new debt. Netting it off instead understates
    leverage by twice the cash spent, and understates it most on exactly the
    deals that should worry a reader.

    Isolation: an acquirer holding 3,000mm of cash and no debt buys a debt-free,
    cash-free target for 1,000mm of that cash. The combined company must hold
    2,000mm of net cash.
    """
    _, a, _, _ = hand_case
    acq = _company(
        "ACQ", revenue=8000, ebit=1400, da=200, net_income=1000, shares=500, cash=3000
    )
    tgt = _company("TGT", revenue=1500, ebit=280, da=60, net_income=200, shares=100)

    a.merger.offer_premium = None
    a.merger.offer_price_per_share = 10.0        # 100mm shares -> 1,000mm price
    a.merger.pct_cash = 1.0
    a.merger.balance_sheet_cash_used = 1000.0
    a.merger.deal_fees = 0.0
    a.merger.financing_fees = 0.0
    a.merger.synergies.pretax_cost_synergies = 0.0

    r = run_merger(
        acq, tgt, build_ev_bridge(acq, 60.0, a), build_ev_bridge(tgt, 25.0, a),
        60.0, 25.0, a,
    )
    assert r.consideration.new_debt == pytest.approx(0.0)
    assert r.consideration.cash_used == pytest.approx(1000.0)

    leverage = next(c for c in r.checks if c.startswith("Pro forma net"))
    assert "net cash of 2,000mm" in leverage


@pytest.mark.parametrize("target", ["ACQ", "ACQB"])
def test_a_company_cannot_buy_itself(hand_case, target):
    """``merger DDOG DDOG`` printed a full report on a company twice Datadog's
    size. Alphabet's two share classes would have too: GOOG and GOOGL are one
    filer, so it is the filer that is compared and not the ticker.
    """
    _, a, acq, _ = hand_case
    with pytest.raises(NotMeaningfulError) as exc:
        _rerun(acq, replace(acq, ticker=target), a)
    assert str(exc.value).startswith(f"ACQ buying {target} is ACQ buying itself")


def test_zero_cost_cash_does_not_crash_the_run(hand_case):
    """A cash leg assumed to cost nothing has no crossover offer to quote."""
    _, a, acq, tgt = hand_case
    a.merger.pct_cash = 1.0
    a.merger.cost_of_new_debt = 0.0
    a.merger.foregone_cash_yield = 0.0
    a.merger.balance_sheet_cash_used = 0.0

    r = run_merger(
        acq, tgt, build_ev_bridge(acq, 60.0, a), build_ev_bridge(tgt, 25.0, a),
        60.0, 25.0, a,
    )
    assert any("cost nothing" in c for c in r.checks)


@pytest.mark.parametrize(
    ("net_income", "stock", "cash"),
    [
        (
            150.0,
            "meet at an offer of $45.00 per share, an 80.0% premium to the unaffected "
            "price.",
            "The crossover offer is $32.89 per share, a 31.6% premium to the "
            "unaffected price.",
        ),
        (
            50.0,
            "meet at an offer of $15.00 per share, a 40.0% discount to the unaffected "
            "price.",
            "The crossover offer is $10.96 per share, a 56.1% discount to the "
            "unaffected price.",
        ),
    ],
)
def test_a_crossover_below_the_unaffected_price_is_a_discount(
    hand_case, net_income, stock, cash
):
    """The acquirer's paper yields 3.33% and the cash costs 4.56% after tax.

    A target earning 50mm clears those yields at 15.00 and 10.96, both below
    its 25.00 price: discounts, which the check printed as "a -40.0% premium".
    At 150mm the stock crossover sits 80% over, read with "an".
    """
    _, a, acq, tgt = hand_case
    checks = _rerun(acq, replace(tgt, net_income=net_income), a).checks
    rules = [c for c in checks if "unaffected price" in c]
    assert len(rules) == 2
    assert stock in rules[0] and cash in rules[1]
    assert not any(re.search(r"-\d", rule) for rule in rules)


# --------------------------------------------------------------------------- #
# purchase accounting and the multi-year pro forma
# --------------------------------------------------------------------------- #


def _rerun(acq, tgt, a):
    """The deal again, each side bridged as the merger command bridges it."""
    return run_merger(
        acq,
        tgt,
        build_ev_bridge(acq, 60.0, side_assumptions(a, "acquirer")),
        build_ev_bridge(tgt, 25.0, side_assumptions(a, "target")),
        60.0,
        25.0,
        a,
    )


@pytest.fixture
def pa_case(hand_case):
    """Full purchase accounting on the same hand-computed deal.

    The target gets a balance sheet: 750mm of common equity, 150mm of it goodwill
    from a deal of its own, so the book equity acquired is 600mm.

        equity purchase price                       3,250.0
        less book equity acquired                     600.0
        excess over book                            2,650.0
        intangibles        40% x 2,650.0    =       1,060.0
        deferred tax       24% x 1,060.0    =         254.4
        goodwill   2,650.0 - 1,060.0 + 254.4 =      1,844.4

    Reconciliation: 600.0 + 1,060.0 + 1,844.4 - 254.4 = 3,250.0, the price paid.

    Intangible amortisation is 1,060.0 / 7 = 151.428571 a year.

    Year one carries no growth, so it is the trailing twelve months combined:

        revenue                              9,500.0
        EBITDA  1,940.0 + 150.0 synergies    2,090.0
        less D&A                               260.0
        less intangible amortisation           151.428571
        EBIT                                 1,678.571429
        non-operating (1,200/0.76 - 1,680)    -101.052632
        interest  1,625.0 x 6.0%               -97.5
        pre-tax                              1,480.018797
        tax at 24%                             355.204511
        net income                           1,124.814286

    Which is the headline pro forma net income of 1,239.9 less the after-tax
    amortisation of 151.428571 x 0.76 = 115.085714. The two tie because these
    synthetic filers are taxed at exactly the marginal rate; a real filer's
    effective rate will not reproduce it.

        free cash flow  1,124.814286 + 115.085714 + 260.0 = 1,499.9
        swept at 50%                                          749.95
        acquisition debt at end of year one                   875.05
        interest in year two  875.05 x 6.0%                    52.503
    """
    _, a, acq, tgt = hand_case
    tgt = replace(tgt, common_equity=750.0, goodwill=150.0)
    pa = a.merger.purchase_accounting
    pa.enabled = True
    pa.intangible_pct_of_excess = 0.40
    pa.intangible_life_years = 7
    pa.deferred_revenue_haircut = 0.40
    pa.projection_years = 3
    pa.debt_repayment_pct_of_fcf = 0.50
    result = _rerun(acq, tgt, a)
    assert result.purchase_accounting is not None
    return result, a, acq, tgt


def test_opening_balance_sheet_matches_hand_arithmetic(pa_case):
    r, _, _, _ = pa_case
    o = r.purchase_accounting.opening
    assert o.equity_purchase_price == pytest.approx(3250.0)
    assert o.target_book_equity == pytest.approx(600.0)
    assert o.excess_purchase_price == pytest.approx(2650.0)
    assert o.intangibles_created == pytest.approx(1060.0)
    assert o.deferred_tax_liability == pytest.approx(254.4)
    assert o.goodwill_created == pytest.approx(1844.4)


def test_assets_acquired_reconcile_to_consideration_paid(pa_case):
    """The identity purchase accounting exists to satisfy.

    Book equity plus the write-up plus goodwill, less the deferred tax liability
    assumed against the write-up, is the price paid. Nothing else balances.
    """
    r, _, _, _ = pa_case
    o = r.purchase_accounting.opening
    acquired = (
        o.target_book_equity
        + o.intangibles_created
        + o.goodwill_created
        - o.deferred_tax_liability
    )
    assert acquired == pytest.approx(o.equity_purchase_price, rel=1e-12)


def test_the_deferred_tax_liability_increases_goodwill(pa_case):
    """The step most models miss, asserted in the direction people get wrong.

    A stock deal carries over the seller's tax basis, so the write-up is a book
    entry with no tax deduction behind it. The liability that represents the
    difference is assumed at close, which takes identifiable net assets down and
    pushes goodwill up. Booking it the other way, or omitting it, leaves goodwill
    short by the tax on the write-up and the opening balance sheet does not
    reconcile.
    """
    r, a, _, _ = pa_case
    o = r.purchase_accounting.opening
    rate = a.tax.marginal_tax_rate

    assert o.deferred_tax_liability == pytest.approx(o.intangibles_created * rate)
    assert o.goodwill_created == pytest.approx(
        o.excess_purchase_price - o.intangibles_created + o.deferred_tax_liability
    )

    naive_goodwill = o.excess_purchase_price - o.intangibles_created
    assert o.goodwill_created > naive_goodwill
    naive_acquired = (
        o.target_book_equity
        + o.intangibles_created
        + naive_goodwill
        - o.deferred_tax_liability
    )
    assert naive_acquired == pytest.approx(
        o.equity_purchase_price - o.deferred_tax_liability
    )


def test_goodwill_is_not_amortised_but_intangibles_are(pa_case):
    """ASC 350: goodwill is impairment tested, never amortised.

    The charge in every year is the write-up over its life and nothing else, so
    no part of the 1,844.4mm of goodwill reaches EPS.
    """
    r, _, _, _ = pa_case
    pa = r.purchase_accounting
    annual = pa.opening.intangibles_created / 7
    assert annual == pytest.approx(1060.0 / 7)
    for year in pa.years:
        assert year.intangible_amortisation == pytest.approx(annual)
        assert year.intangible_amortisation < pa.opening.goodwill_created / 7


def test_amortisation_stops_when_the_asset_is_written_off(pa_case):
    """A two year life on a four year projection leaves two clean years."""
    _, a, acq, tgt = pa_case
    a.merger.purchase_accounting.intangible_life_years = 2
    a.merger.purchase_accounting.projection_years = 4
    pa = _rerun(acq, tgt, a).purchase_accounting

    charges = [y.intangible_amortisation for y in pa.years]
    assert charges[0] == pytest.approx(pa.opening.intangibles_created / 2)
    assert charges[1] == pytest.approx(pa.opening.intangibles_created / 2)
    assert charges[2] == 0.0
    assert charges[3] == 0.0
    assert sum(charges) == pytest.approx(pa.opening.intangibles_created)


def test_year_one_is_the_headline_less_the_after_tax_amortisation(pa_case):
    """The pro forma and the screen differ by exactly the purchase accounting.

    With no deferred revenue to haircut, the only thing the opening balance sheet
    adds to year one is the amortisation, and it is a book charge carrying a full
    deferred tax benefit as the liability unwinds. So it costs ``amortisation x
    (1 - t)`` of net income and nothing more.
    """
    r, a, _, _ = pa_case
    first = r.purchase_accounting.years[0]
    after_tax_charge = first.intangible_amortisation * (1 - a.tax.marginal_tax_rate)

    assert first.revenue == pytest.approx(9500.0)
    assert first.ebitda == pytest.approx(2090.0)
    assert first.interest == pytest.approx(97.5)
    assert first.net_income == pytest.approx(
        r.accretion.pro_forma_net_income - after_tax_charge, rel=1e-12
    )
    assert first.eps == pytest.approx(
        r.accretion.pro_forma_eps - after_tax_charge / first.shares, rel=1e-12
    )


def test_the_years_are_struck_on_what_the_common_holders_earn(pa_case):
    """What goes ahead of the common holders is held flat, on both sides of the
    comparison, so year one still ties to the headline."""
    _, a, acq, tgt = pa_case
    whole = _rerun(acq, tgt, a).purchase_accounting
    assert all(y.net_income_to_common is None for y in whole.years)

    r = _rerun(
        replace(acq, net_income_to_common=800.0),
        replace(tgt, net_income_to_common=170.0),
        a,
    )
    pa = r.purchase_accounting
    for year, before in zip(pa.years, whole.years):
        assert year.net_income == pytest.approx(before.net_income)
        assert year.net_income_to_common == pytest.approx(before.net_income - 230.0)
        assert year.eps == pytest.approx(year.net_income_to_common / year.shares)
        assert year.cash_flow == pytest.approx(before.cash_flow)
    first = pa.years[0]
    after_tax = first.intangible_amortisation * (1 - a.tax.marginal_tax_rate)
    charge = after_tax / first.shares
    assert first.eps == pytest.approx(r.accretion.pro_forma_eps - charge)
    assert pa.accretion_by_year[0][1] == pytest.approx(
        r.accretion.accretion_dollars - charge
    )


def test_a_profitable_pro_forma_has_no_tax_benefit_line(pa_case):
    r, _, _, _ = pa_case
    assert not any(c.startswith("Pro forma EPS books") for c in r.purchase_accounting.checks)


def test_free_cash_flow_adds_back_only_the_after_tax_amortisation(pa_case):
    """The deferred tax benefit inside net income is not cash.

    In a stock deal the amortisation is never deducted on a tax return, so the
    full add-back overstates cash generation by the tax on it, and overstates how
    fast the acquisition debt comes down.
    """
    r, a, _, _ = pa_case
    rate = a.tax.marginal_tax_rate
    first = r.purchase_accounting.years[0]

    assert first.cash_flow == pytest.approx(1499.9)
    full_addback = first.net_income + first.intangible_amortisation + 260.0
    assert first.cash_flow == pytest.approx(
        full_addback - rate * first.intangible_amortisation
    )
    assert first.cash_flow < full_addback


def test_deferred_revenue_haircut_destroys_year_one_revenue(pa_case):
    """Written down to fair value, and the difference is never recognised.

    500mm of acquired deferred revenue at a 40% haircut removes 200mm from the
    first year and its margin with it. Year two is clean: the balance is written
    down once, at close.
    """
    _, a, acq, tgt = pa_case
    working = {"current_assets": 1_000.0, "current_liabilities": 900.0}
    acq = replace(acq, current_financing=0.0, **working)
    billed = replace(tgt, deferred_revenue=500.0, current_financing=0.0, **working)

    a.merger.purchase_accounting.deferred_revenue_haircut = 0.0
    clean = _rerun(acq, billed, a).purchase_accounting
    a.merger.purchase_accounting.deferred_revenue_haircut = 0.40
    cut = _rerun(acq, billed, a).purchase_accounting

    assert cut.opening.deferred_revenue_haircut == pytest.approx(200.0)
    assert cut.years[0].revenue == pytest.approx(clean.years[0].revenue - 200.0)
    assert cut.years[1].revenue == pytest.approx(clean.years[1].revenue)

    margin = 1940.0 / 9500.0
    assert cut.years[0].ebitda == pytest.approx(
        clean.years[0].ebitda - 200.0 * margin
    )
    assert cut.years[0].eps < clean.years[0].eps

    assert ("Memo: deferred revenue written down", 200.0) in cut.opening.rows()
    said = " ".join(cut.notes)
    assert (
        "TGT's deferred revenue of 500mm is written down by 40%, or 200mm, as an "
        "acquirer did before ASU 2021-08"
    ) in said
    assert "revenue before the deferred revenue haircut, which moves no cash" in said


def test_deferred_revenue_comes_over_whole_unless_a_write_down_is_set(pa_case):
    """ASU 2021-08 has an acquirer carry the target's balance over under ASC 606.

    A write-down of 40% was the default, which took 200mm of this target's 500mm out
    of year one in a deal of 2026.
    """
    _, a, acq, tgt = pa_case
    default = PurchaseAccountingAssumptions().deferred_revenue_haircut
    a.merger.purchase_accounting.deferred_revenue_haircut = default
    r = _rerun(acq, replace(tgt, deferred_revenue=500.0), a)
    built = r.purchase_accounting
    assert built.years[0].revenue == pytest.approx(9_500.0)
    assert not [label for label, _ in built.opening.rows() if "revenue" in label]
    assert (
        "TGT's deferred revenue of 500mm carries over whole, so none of it is lost to "
        "year one. ASU 2021-08 has an acquirer measure it under ASC 606, as if it had "
        "signed the contracts itself, in fiscal years beginning after 15 December "
        "2022. For a deal from before then, set "
        "merger.purchase_accounting.deferred_revenue_haircut."
    ) in built.notes
    said = " ".join([*r.notes, *r.checks, *built.notes, *built.checks])
    assert "revenue haircut" not in said


def test_deferred_revenue_the_target_does_not_have_is_not_written_down(pa_case):
    """Texas Instruments' was "0mm written down by 40% to 0mm"."""
    r, a, acq, tgt = pa_case
    assert a.merger.purchase_accounting.deferred_revenue_haircut == 0.40
    built = r.purchase_accounting
    assert "TGT's filings give no deferred revenue to write down." in built.notes
    assert not [label for label, _ in built.opening.rows() if "revenue" in label]
    said = " ".join([*r.notes, *r.checks, *built.notes, *built.checks])
    assert "revenue haircut" not in said

    a.merger.purchase_accounting.deferred_revenue_haircut = 0.0
    quiet = _rerun(acq, tgt, a).purchase_accounting
    assert not [note for note in quiet.notes if "deferred revenue" in note]


def test_the_sweep_pays_down_debt_and_interest_falls_with_it(pa_case):
    """Interest is charged on the balance at the start of each year.

    Sweeping out of cash the year has not generated yet would credit the deal
    with a repayment before the money arrives.
    """
    r, a, _, _ = pa_case
    years = r.purchase_accounting.years
    rate = a.merger.cost_of_new_debt

    assert years[0].interest == pytest.approx(1625.0 * rate)
    assert years[0].debt_repaid == pytest.approx(0.5 * years[0].cash_flow)
    assert years[0].debt_balance == pytest.approx(1625.0 - years[0].debt_repaid)
    assert years[1].interest == pytest.approx(years[0].debt_balance * rate)
    assert years[1].interest < years[0].interest

    balances = [y.debt_balance for y in years]
    assert balances == sorted(balances, reverse=True)
    assert min(balances) >= 0.0


def test_the_sweep_never_repays_more_than_is_outstanding(pa_case):
    """A full sweep retires the facility and then stops.

    Year one generates 1,499.9 against a 1,625.0 facility, so all of it goes to
    the debt and 125.1 is left. Year two throws off far more than that and repays
    only the 125.1 outstanding, after which there is nothing left to service.
    """
    _, a, acq, tgt = pa_case
    a.merger.purchase_accounting.debt_repayment_pct_of_fcf = 1.0
    pa = _rerun(acq, tgt, a).purchase_accounting

    assert pa.years[0].debt_repaid == pytest.approx(1499.9)
    assert pa.years[0].debt_balance == pytest.approx(125.1)
    assert pa.years[1].cash_flow > 125.1
    assert pa.years[1].debt_repaid == pytest.approx(125.1)
    assert pa.years[1].debt_balance == pytest.approx(0.0)
    assert pa.years[2].interest == pytest.approx(0.0)
    assert pa.years[2].debt_repaid == pytest.approx(0.0)


def test_the_crossover_year_is_found_and_named(pa_case):
    """A one year life makes year one dilutive and year two clean.

    The whole excess is written up and amortised inside the first year, so the
    deal is heavily dilutive on it and the charge is gone thereafter. That is the
    clearest case of a crossover there is, and the check has to name the year.
    """
    _, a, acq, tgt = pa_case
    a.merger.purchase_accounting.intangible_pct_of_excess = 1.0
    a.merger.purchase_accounting.intangible_life_years = 1
    pa = _rerun(acq, tgt, a).purchase_accounting

    assert pa.years[0].intangible_amortisation == pytest.approx(2650.0)
    assert pa.years[1].intangible_amortisation == 0.0

    by_year = pa.accretion_by_year
    assert by_year[0][1] < 0
    assert by_year[1][1] > 0
    assert any("year 2" in c for c in pa.checks)


def test_accretion_by_year_carries_the_headline_unit_test(pa_case):
    """Cents always, percent only over a base worth dividing by.

    The headline refuses a percentage below ten cents of standalone EPS. The
    yearly figures apply the same test, so the two cannot disagree about what
    they are quoting.
    """
    r, a, acq, tgt = pa_case
    assert all(pct is not None for _, _, pct in r.purchase_accounting.accretion_by_year)

    thin = replace(acq, net_income=20.0)
    pa = _rerun(thin, tgt, a).purchase_accounting
    assert all(pct is None for _, _, pct in pa.accretion_by_year)
    assert all(isinstance(dollars, float) for _, dollars, _ in pa.accretion_by_year)


def test_the_goodwill_check_accounts_for_the_whole_price(pa_case):
    """The check gave goodwill, intangibles and book equity as shares of the
    price, and they summed past 100% (109% for DDOG buying MDB), because the
    deferred tax liability on the step-up was netted without being named.
    Here: 57% + 33% + 18% - 8% = 100%, on the figures in the fixture."""
    r, a, acq, tgt = pa_case
    line = next(c for c in r.purchase_accounting.checks if c.startswith("Goodwill of"))
    assert line.startswith(
        "Goodwill of 1,844mm is 57% of the equity purchase price, with 1,060mm "
        "(33%) in identifiable intangibles and 18% in book equity acquired, less "
        "8% for the deferred tax liability on the intangibles."
    )

    # A carryforward the target brings is an asset acquired, so it takes its
    # share out of goodwill: 500mm at 24% is 120mm, 4% of the price.
    a.merger.purchase_accounting.target_carryforward = 500.0
    a.merger.purchase_accounting.long_term_tax_exempt_rate = 0.034
    pa = _rerun(acq, tgt, a).purchase_accounting
    assert pa.opening.deferred_tax_asset == pytest.approx(120.0)
    line = next(c for c in pa.checks if c.startswith("Goodwill of"))
    assert line.startswith(
        "Goodwill of 1,724mm is 53% of the equity purchase price, with 1,060mm "
        "(33%) in identifiable intangibles, 18% in book equity acquired and 4% in a "
        "deferred tax asset on the target's carryforward, less 8% for the deferred "
        "tax liability on the intangibles."
    )

    # A negative balance is one of the deductions, where it read "-22% in book
    # equity acquired". Here 1,250mm of losses leave the goodwill and no more.
    a.merger.purchase_accounting.target_carryforward = None
    pa = _rerun(acq, replace(tgt, common_equity=-1_250.0), a).purchase_accounting
    assert pa.opening.target_book_equity == pytest.approx(-1400.0)
    line = next(c for c in pa.checks if c.startswith("Goodwill of"))
    assert line.startswith(
        "Goodwill of 3,236mm is 100% of the equity purchase price, with 1,860mm "
        "(57%) in identifiable intangibles, less 43% for the negative book equity "
        "acquired and 14% for the deferred tax liability on the intangibles."
    )


def test_net_leverage_is_reported_at_close_and_at_the_horizon(pa_case):
    """Cash spent and cash generated both land in net debt.

    The acquirer holds 3,000mm of cash and borrows 1,625mm, so the combined
    company opens at 1,375mm of net cash. Every dollar of free cash flow takes
    net debt down whether it repays the facility or sits in the bank, which is
    why the sweep percentage moves interest expense and not leverage.
    """
    r, _, _, _ = pa_case
    pa = r.purchase_accounting
    leverage = next(c for c in pa.checks if "Pro forma net" in c)
    at_horizon = 1375.0 + sum(y.cash_flow for y in pa.years)
    assert leverage.startswith(
        "Pro forma net cash of 1,375mm at close rises to "
        f"{at_horizon:,.0f}mm by year 3."
    )


@pytest.mark.parametrize(
    ("debt", "said"),
    [
        (0.0, "1,625mm at close is 0.8x year-one EBITDA, turning to net cash of "),
        (9000.0, "10,625mm at close is 5.1x year-one EBITDA, falling to net debt of "),
    ],
)
def test_a_multiple_is_quoted_of_net_debt_and_never_of_net_cash(pa_case, debt, said):
    """DDOG paying for MDB in stock read "net cash of 6,385mm at close is -75.6x
    year-one EBITDA, falling to net cash of 7,439mm and -59.6x by year 3". A
    multiple of cash grows as earnings shrink, and the cash had risen.
    """
    _, a, acq, tgt = pa_case
    acq = replace(acq, cash=0.0, straight_debt=debt)
    pa = _rerun(acq, tgt, a).purchase_accounting
    leverage = next(c for c in pa.checks if "Pro forma net" in c)
    assert leverage.startswith(f"Pro forma net debt of {said}"), leverage
    owed = 1625.0 + debt - sum(y.cash_flow for y in pa.years)
    multiple = f" and {owed / pa.years[-1].ebitda:,.1f}x" if owed > 0 else ""
    assert f"{abs(owed):,.0f}mm{multiple} by year 3. " in leverage
    assert "-" not in leverage.replace("year-one", "")


def test_net_cash_spent_by_the_losses_turns_to_debt(pa_case):
    """1,375mm of cash at close, and a combined company losing more than that."""
    _, a, acq, tgt = pa_case
    acq = replace(acq, capex=2_000.0)
    pa = _rerun(acq, tgt, a).purchase_accounting
    leverage = next(c for c in pa.checks if "Pro forma net" in c)
    owed = -1375.0 - sum(y.cash_flow for y in pa.years)
    assert owed > 0
    assert leverage.startswith(
        f"Pro forma net cash of 1,375mm at close turns to net debt of {owed:,.0f}mm "
        f"by year 3, {owed / pa.years[-1].ebitda:,.1f}x EBITDA. "
    )


def test_net_cash_needs_no_earnings_to_be_quoted_on(pa_case):
    """A company with net cash and no EBITDA read "leverage is not shown", as
    though the balance could not be given either."""
    _, a, acq, tgt = pa_case
    losing = replace(acq, ebit=-900.0, pretax_income=-900.0, cash=9_000.0)
    r = _rerun(losing, tgt, a)
    headline, roll = (
        next(c for c in checks if c.startswith("Pro forma net"))
        for checks in (r.checks, r.purchase_accounting.checks)
    )
    assert headline == (
        "Pro forma net cash of 7,375mm leaves no leverage to quote, against net "
        "cash of 9,000mm standalone."
    )
    assert roll.startswith("Pro forma net cash of 7,375mm at close falls to ")


def test_leverage_that_cannot_be_formed_says_what_is_missing(hand_case):
    """CRWD tags no depreciation, and buying ZS with cash it was given no
    leverage line and no word of why."""
    _, a, acq, tgt = hand_case
    r = _rerun(replace(acq, cash=0.0), replace(tgt, da=None), a)
    assert (
        "Pro forma leverage is not shown: it is quoted on EBITDA, and the filings "
        "give no TGT D&A."
    ) in r.checks


def test_only_the_side_whose_leases_are_debt_needs_its_rent(pa_case):
    """With leases counted as debt, earnings are taken before rent. The headline
    asked that of the side that has leases and the roll-forward of both, so one
    quoted a multiple the other said could not be formed.
    """
    _, a, acq, tgt = pa_case
    a.leases.capitalize_operating_leases = True
    leased = replace(acq, cash=0.0, operating_lease_liability=700.0)
    unread = "the filings give no ACQ operating lease cost."
    for lessee, starts, ends in (
        (replace(leased, operating_lease_cost=90.0), "Pro forma net debt of ", ""),
        (replace(leased, operating_lease_cost=None), "Pro forma leverage is ", unread),
    ):
        r = _rerun(lessee, replace(tgt, operating_lease_cost=None), a)
        for checks in (r.checks, r.purchase_accounting.checks):
            (line,) = (c for c in checks if re.match("Pro forma (net|leverage)", c))
            assert line.startswith(starts) and line.endswith(ends)
            assert "EBITDAR" in line or ends


def test_the_consideration_calls_net_cash_net_cash(hand_case):
    """Zscaler's was printed as "+ Target net debt assumed (1,778)"."""
    _, a, acq, tgt = hand_case
    holding = _rerun(acq, replace(tgt, cash=400.0), a).consideration.rows()
    owing = _rerun(acq, replace(tgt, straight_debt=400.0), a).consideration.rows()
    assert ("- Target net cash acquired", -400.0) in holding
    assert ("+ Target net debt assumed", 400.0) in owing


def test_the_targets_investments_come_off_its_price_and_not_its_debt(hand_case):
    """They are bought with the equity, and no lender counts them as cash."""
    _, a, acq, tgt = hand_case
    owing = replace(tgt, straight_debt=400.0)
    plain = _rerun(acq, owing, a)
    held = _rerun(acq, replace(owing, long_term_investments=90.0), a)
    assert held.consideration.enterprise_purchase_price == pytest.approx(3_560.0)
    assert held.consideration.rows()[2:5] == [
        ("Equity purchase price", pytest.approx(3_250.0)),
        ("+ Target net debt assumed", pytest.approx(400.0)),
        ("- Target long-term investments acquired", -90.0),
    ]
    assert not [r for r in plain.consideration.rows() if "investments" in r[0]]
    (leverage,) = [c for c in plain.checks if c.startswith("Pro forma net ")]
    assert leverage in held.checks


def test_book_equity_that_cannot_be_formed_is_refused(pa_case):
    """No balance sheet, no goodwill. The whole price is not a plug."""
    _, a, acq, tgt = pa_case
    blind = replace(tgt, common_equity=None)
    with pytest.raises(MissingDataError) as exc:
        _rerun(acq, blind, a)
    assert "no total for its equity" in str(exc.value)
    assert "book equity" in str(exc.value)


_GOODWILL_RISK = (
    "Goodwill is the part of the price no identifiable asset supports, the deal "
    "thesis sitting on one line. It is tested for impairment once a year and "
    "written off in a single quarter when the thesis fails."
)


def test_the_goodwill_check_holds_at_any_size(pa_case):
    """It went on "Goodwill that large is the whole of the deal thesis", and it
    said so of goodwill at any share of the price. Bought near book, at 2,900mm
    of book equity against 3,250mm, goodwill is 7% of the price."""
    r, a, acq, tgt = pa_case
    near_book = replace(tgt, common_equity=2_900.0, goodwill=0.0)
    pa = _rerun(acq, near_book, a).purchase_accounting
    line = next(c for c in pa.checks if c.startswith("Goodwill of"))
    assert line == (
        "Goodwill of 244mm is 7% of the equity purchase price, with 140mm (4%) in "
        "identifiable intangibles and 89% in book equity acquired, less 1% for the "
        "deferred tax liability on the intangibles. " + _GOODWILL_RISK
    )
    line = next(c for c in r.purchase_accounting.checks if c.startswith("Goodwill of"))
    assert line.endswith(" " + _GOODWILL_RISK)


def test_a_bargain_purchase_gets_no_goodwill_check(pa_case):
    """A price below book leaves negative goodwill, which the opening notes
    already explain as a gain under ASC 805. The check read "Goodwill of
    -6,350mm is -195% of the equity purchase price" and went on to its
    impairment testing."""
    _, a, acq, tgt = pa_case
    rich = replace(tgt, common_equity=9_600.0, goodwill=0.0)
    pa = _rerun(acq, rich, a).purchase_accounting
    assert pa.opening.goodwill_created < 0
    assert not [c for c in pa.checks if "oodwill" in c], pa.checks
    assert any("bargain purchase gain" in n for n in pa.notes)


def test_a_price_below_book_is_a_bargain_purchase_not_negative_amortisation(pa_case):
    """Nothing is written up when there is no excess, and ASC 805 is named."""
    _, a, acq, tgt = pa_case
    rich = replace(tgt, common_equity=9_600.0, goodwill=0.0)
    pa = _rerun(acq, rich, a).purchase_accounting

    o = pa.opening
    assert o.target_book_equity == pytest.approx(9600.0)
    assert o.excess_purchase_price == pytest.approx(-6350.0)
    assert o.intangibles_created == 0.0
    assert o.deferred_tax_liability == 0.0
    assert o.goodwill_created == pytest.approx(-6350.0)
    assert all(y.intangible_amortisation == 0.0 for y in pa.years)
    assert any("805" in n for n in pa.notes)

    # A deferred tax asset on the target's own losses is an asset acquired too,
    # so the gain the note quotes grows by it.
    a.merger.purchase_accounting.target_carryforward = 1_000.0
    a.merger.purchase_accounting.long_term_tax_exempt_rate = 0.034
    with_dta = _rerun(acq, rich, a).purchase_accounting
    gain = -with_dta.opening.goodwill_created
    assert gain == pytest.approx(6350.0 + a.tax.marginal_tax_rate * 1_000.0)
    assert any(f"difference of {gain:,.0f}mm, the deferred tax asset" in n for n in with_dta.notes)


def test_negative_goodwill_is_never_called_a_residual_awaiting_impairment(pa_case):
    """The note on the intangibles ran unconditionally. Below book it read
    "Intangibles of 0mm are written up against a deferred tax liability of 0mm
    ... Goodwill of -6,350mm is the residual and includes that liability",
    beside the note saying nothing is written up."""
    _, a, acq, tgt = pa_case
    rich = replace(tgt, common_equity=9_600.0, goodwill=0.0)
    pa = _rerun(acq, rich, a).purchase_accounting
    assert pa.opening.goodwill_created < 0
    assert not [n for n in pa.notes if "Intangibles of" in n or "impairment" in n]


def test_a_carryforward_worth_more_than_the_premium_is_a_bargain_too(pa_case):
    """Above book, the target's carryforward can still take goodwill below zero.

    A 10,000mm carryforward at 24% books a 2,400mm deferred tax asset, more
    than the 1,844mm of the price left after book equity and the intangibles
    net of their deferred tax. Goodwill came out at -556mm with no word of a
    bargain purchase, and the intangibles note called it a residual awaiting
    impairment.
    """
    _, a, acq, tgt = pa_case
    a.merger.purchase_accounting.target_carryforward = 10_000.0
    a.merger.purchase_accounting.long_term_tax_exempt_rate = 0.034
    pa = _rerun(acq, tgt, a).purchase_accounting
    assert pa.opening.goodwill_created == pytest.approx(1844.4 - 2400.0)
    assert (
        "The target's 10,000mm carryforward is booked as a deferred tax asset of "
        "2,400mm at 24%, which takes goodwill down by as much. Section 382 slows its "
        "use but does not shrink it: post-2017 losses do not expire, and deferred "
        "tax is not discounted. The asset is 556mm more than the 1,844mm of the "
        "price left after book equity and the intangibles net of their deferred "
        "tax. Under ASC 805 the 556mm is a bargain purchase gain taken to earnings "
        "at close once fair values have been reassessed. It is shown here as "
        "negative goodwill and is deliberately kept out of the pro forma income "
        "statement, because a one-time gain is not run-rate earnings."
    ) in pa.notes
    assert (
        "Intangibles of 1,060mm are written up against a deferred tax liability of "
        "254mm at 24%, because a stock deal carries over the seller's tax basis. "
        "They are amortised over 7 years and touch EPS every quarter."
    ) in pa.notes
    assert not [n for n in pa.notes + pa.checks if "impairment" in n]


def test_purchase_accounting_off_changes_nothing(hand_case):
    """The switch adds a result. It must not restate one.

    Everything the screen produces is compared line by line between a run with
    purchase accounting off and the same run with it on: the consideration, the
    earnings walk, the contribution, the ownership split, sources and uses, the
    sensitivity grid and every check. Only the closing note differs, and only
    because it is the note that says none of this is modelled.
    """
    off, a, acq, tgt = hand_case
    tgt = replace(tgt, common_equity=600.0)
    off = _rerun(acq, tgt, a)
    assert off.purchase_accounting is None

    a.merger.purchase_accounting.enabled = True
    on = _rerun(acq, tgt, a)
    assert on.purchase_accounting is not None

    assert on.consideration == off.consideration
    assert on.accretion == off.accretion
    assert on.contribution == off.contribution
    assert on.pro_forma_ownership == off.pro_forma_ownership
    assert on.sources_uses == off.sources_uses
    assert on.checks == off.checks
    pd.testing.assert_frame_equal(on.sensitivity, off.sensitivity)

    assert on.notes[:-1] == off.notes[:-1]
    assert off.notes[-1].startswith("Not modelled")
    assert on.notes[-1].startswith("Purchase accounting is on")
    assert "the deferred tax on it, and a 3-year pro forma with a debt sweep" in (
        on.notes[-1]
    )


@pytest.mark.parametrize(("net_income", "unit"), [(1000.0, "percent"), (20.0, "cents")])
def test_the_grids_middle_cell_prints_the_headline(hand_case, net_income, unit):
    """The cell at the deal's own premium and mix is the headline deal.

    At 2.00 of standalone EPS the grid is labelled in percent, and its middle
    cell must read +17.6, as the headline's +17.6% does, not the 0.176 behind
    it. At 0.04 the base is too small to divide by, and the grid is in cents
    per share, as the headline's dollars are.
    """
    _, a, acq, tgt = hand_case
    result = _rerun(replace(acq, net_income=net_income), tgt, a)
    grid = result.sensitivity
    assert grid.attrs["unit"] == unit
    accretion = result.accretion
    headline = (
        accretion.accretion_pct if unit == "percent" else accretion.accretion_dollars
    )
    assert grid.loc["30.0%", "50% stock"] == pytest.approx(headline * 100.0)


def test_book_equity_is_the_targets_own_less_its_goodwill():
    """Disney's was put together from working capital, investments and debt. With its
    parks, films and licences left out that came to -46,810mm, against the 110,032mm
    on its balance sheet, 74,682mm of it goodwill."""
    dis = build_financials("DIS", facts=load_facts("DIS"))
    notes: list[str] = []
    assert _target_book_equity(dis, notes) == pytest.approx(35_350.0)
    assert notes == [
        "Book equity acquired of 35,350mm is the 110,032mm of common equity on DIS's "
        "balance sheet less the 74,682mm of goodwill in it, which the goodwill created "
        "here replaces. Any other intangibles stay in it at their carrying amount, and "
        "their amortisation in the combined D&A, so the intangibles created here are "
        "on top of them."
    ]

    notes = []
    assert _target_book_equity(replace(dis, goodwill=0.0), notes) == 110_032.0
    assert notes[0].startswith(
        "Book equity acquired of 110,032mm is the common equity on DIS's balance "
        "sheet, which gives no goodwill. "
    )


def test_the_debt_assumed_at_close_is_named_for_what_it_is(pa_case):
    """MongoDB's 26mm of debt is a finance lease. The note called it target
    borrowings and said merger.refinance_target_debt would repay it, though that
    repays borrowings only. A target with no debt read "0mm of target borrowings
    are assumed at close"."""
    _, a, acq, tgt = pa_case

    def assumed(target):
        notes = _rerun(acq, target, a).purchase_accounting.notes
        return [n for n in notes if "assumed at close" in n]

    (leased,) = assumed(replace(tgt, finance_lease_liability=26.0))
    assert leased.startswith(
        "The target's 26mm of debt is all leases, assumed at close on their own terms"
    )
    assert leased.endswith(
        "merger.refinance_target_debt repays borrowings only, so it would leave "
        "them in place."
    )

    (both,) = assumed(replace(tgt, straight_debt=300.0, finance_lease_liability=26.0))
    assert both.startswith("300mm of target borrowings are assumed at close")
    assert both.endswith(
        "The 26mm of leases counted as debt stay in place either way."
    )

    assert assumed(tgt) == []


def test_the_loss_years_are_listed_as_a_sentence_lists_them(hand_case):
    """With no synergies a loss-making acquirer loses money in every year of
    the horizon, and the check booked the benefit "in years 1, 2, 3"."""
    _, a, _, tgt = hand_case
    acq = _company(
        "ACQ", revenue=8000, ebit=-600, da=200, net_income=-500, shares=500, cash=3000
    )
    tgt = replace(tgt, common_equity=600.0)
    a.merger.purchase_accounting.enabled = True
    a.merger.synergies.pretax_cost_synergies = 0.0
    pa = _rerun(acq, tgt, a).purchase_accounting
    assert all(y.taxes < 0 for y in pa.years)
    line = next(c for c in pa.checks if c.startswith("Pro forma EPS books"))
    assert "tax benefit on pre-tax losses in years 1, 2 and 3, as GAAP does" in line


def test_the_sweep_runs_on_the_tax_actually_paid_and_carries_a_loss_forward(hand_case):
    """A pro forma loss books a tax benefit for EPS, and none of it is cash.

    The acquirer here loses money, and year one's synergies are a tenth of the
    run rate, so year one is a tax loss. It pays no tax, gets no refund, and its
    loss shelters 80% of the next years' taxable income until it is used. The
    step-up amortisation is never deductible, so taxable income adds it back.
    """
    _, a, _, tgt = hand_case
    acq = _company("ACQ", revenue=8000, ebit=-600, da=200, net_income=-500, shares=500, cash=3000)
    tgt = replace(tgt, common_equity=600.0)
    a.merger.purchase_accounting.enabled = True
    a.merger.synergies.pretax_cost_synergies = 900.0
    a.merger.synergies.phase_in_year_one = 0.1
    a.dcf.revenue_growth_start = 0.0
    years = _rerun(acq, tgt, a).purchase_accounting.years
    rate, limit = a.tax.marginal_tax_rate, a.dcf.nol.annual_limitation_pct

    balance = 0.0
    for y in years:
        taxable = y.pretax_income + y.intangible_amortisation
        used = min(balance, limit * taxable) if taxable > 0 else 0.0
        balance += -taxable if taxable < 0 else -used
        assert y.cash_taxes == pytest.approx(rate * max(taxable - used, 0.0))
        assert y.carryforward == pytest.approx(balance)
        # EPS keeps the book charge, a benefit in the loss year.
        assert y.taxes == pytest.approx(rate * y.pretax_income)
        assert y.cash_flow == pytest.approx(
            y.pretax_income - y.cash_taxes + y.intangible_amortisation + 260.0
        )
    first, second, third = years
    assert first.taxes < 0 == first.cash_taxes and first.debt_repaid == 0.0
    assert first.cash_flow < first.net_income + first.intangible_amortisation * (1 - rate) + 260.0
    assert 0 < second.cash_taxes < rate * (second.pretax_income + second.intangible_amortisation)
    assert third.carryforward == 0.0

    pa = _rerun(acq, tgt, a).purchase_accounting
    line = next(c for c in pa.checks if c.startswith("Pro forma EPS books"))
    assert f"{-first.taxes:,.0f}mm of tax benefit on pre-tax losses in year 1," in line
    assert "by year 3 the loss has sheltered later years' income in full" in line


def test_the_sweep_moves_working_capital_at_the_two_balance_sheets_ratio(hand_case):
    """Held at the share of revenue both companies carry, like every margin here.

    Together they carry minus 1,900mm against 9,500mm of revenue, minus 20%, so
    each year's growth releases a fifth of the new revenue into the sweep. Year
    one carries no growth and so no movement.
    """
    _, a, acq, tgt = hand_case
    acq = replace(acq, current_assets=3_500.0, current_liabilities=2_400.0, current_financing=0.0)
    tgt = replace(
        tgt, current_assets=1_000.0, current_liabilities=1_000.0, current_financing=0.0,
        common_equity=0.0,
    )
    assert acq.operating_working_capital + tgt.operating_working_capital == -1_900.0
    a.merger.purchase_accounting.enabled = True
    a.dcf.revenue_growth_start = 0.10
    pa = _rerun(acq, tgt, a).purchase_accounting
    first, second, third = pa.years

    assert first.change_in_working_capital == 0.0
    assert second.change_in_working_capital == pytest.approx(-0.20 * 9_500.0 * 0.10)
    assert third.change_in_working_capital == pytest.approx(-0.20 * 9_500.0 * 1.10 * 0.10)
    for y in pa.years:
        da = 260.0 * (1.10 ** (y.year - 1))
        assert y.cash_flow == pytest.approx(
            y.pretax_income - y.cash_taxes + y.intangible_amortisation + da
            - y.change_in_working_capital
        )
    assert any("held at -20.0% of revenue" in n and "releases cash" in n for n in pa.notes)


def test_working_capital_that_cannot_be_read_does_not_move_and_says_why(pa_case):
    r, _, acq, _ = pa_case
    pa = r.purchase_accounting
    assert all(y.change_in_working_capital == 0.0 for y in pa.years)
    assert any(n.startswith("Working capital does not move") and acq.ticker in n for n in pa.notes)


def test_a_book_loss_smaller_than_the_amortisation_still_pays_tax(hand_case):
    """The step-up amortisation is a book charge only, so it can turn a profit into a book loss.

    Year one here loses 119.5mm before tax on the books and earns 31.9mm on the
    return, so EPS takes a benefit while the company pays tax, and there is no
    loss to carry forward. The check must not say there was.
    """
    _, a, _, tgt = hand_case
    acq = _company("ACQ", revenue=8000, ebit=-220, da=200, net_income=-170, shares=500, cash=3000)
    tgt = replace(tgt, common_equity=600.0)
    a.merger.purchase_accounting.enabled = True
    a.merger.synergies.pretax_cost_synergies = 900.0
    a.merger.synergies.phase_in_year_one = 0.1
    a.dcf.revenue_growth_start = 0.0
    pa = _rerun(acq, tgt, a).purchase_accounting
    first = pa.years[0]
    assert first.taxes < 0 < first.cash_taxes and first.carryforward == 0.0
    line = next(c for c in pa.checks if c.startswith("Pro forma EPS books"))
    assert "is never a loss, so tax is paid in those years all the same" in line
    assert "sheltered" not in line


def test_the_companies_own_carryforwards_shelter_the_sweep_the_target_under_its_cap(pa_case):
    """The acquirer keeps its losses whole; the target's come out no faster than section 382 allows.

    The cap is the 3,250mm price times a 3.4% rate, 110.5mm a year. The target's
    balance is the older loss, so it is used first, and the acquirer's shelters
    what is left of 80% of taxable income. Year one's EPS does not move: using a
    balance already on the books changes the tax paid, not the tax charged. Year
    two's rises, because the cash saved repays debt sooner.
    """
    r, a, acq, tgt = pa_case
    pa = a.merger.purchase_accounting
    pa.acquirer_carryforward = 1_000.0
    pa.target_carryforward = 2_000.0
    pa.long_term_tax_exempt_rate = 0.034
    years = _rerun(acq, tgt, a).purchase_accounting.years
    rate, limit, cap = a.tax.marginal_tax_rate, a.dcf.nol.annual_limitation_pct, 3_250.0 * 0.034

    free, capped, unused = 1_000.0, 2_000.0, 0.0
    for y in years:
        taxable = y.pretax_income + y.intangible_amortisation
        unused += cap
        from_capped = min(capped, unused, limit * taxable)
        from_free = min(free, limit * taxable - from_capped)
        capped, free, unused = capped - from_capped, free - from_free, unused - from_capped
        assert y.cash_taxes == pytest.approx(rate * (taxable - from_capped - from_free))
        assert y.capped_carryforward == pytest.approx(capped)
        assert y.carryforward == pytest.approx(free + capped)
    first, before = years[0], r.purchase_accounting.years[0]
    assert first.cash_taxes < before.cash_taxes and first.eps == pytest.approx(before.eps)
    assert first.cash_flow == pytest.approx(before.cash_flow + before.cash_taxes - first.cash_taxes)
    # Year two pays less interest; by year three both runs have repaid the facility.
    assert years[1].eps > r.purchase_accounting.years[1].eps
    assert years[2].eps == pytest.approx(r.purchase_accounting.years[2].eps)
    assert free == 0.0 and capped == pytest.approx(2_000.0 - 3 * cap)


def test_the_checks_name_each_carryforward_and_the_targets_cap(pa_case):
    r, a, acq, tgt = pa_case
    assert not any(c.startswith("Carryforwards at close") for c in r.purchase_accounting.checks)

    pa = a.merger.purchase_accounting
    pa.acquirer_carryforward = 1_000.0
    pa.target_carryforward = 2_000.0
    pa.long_term_tax_exempt_rate = 0.034
    result = _rerun(acq, tgt, a).purchase_accounting
    line = next(c for c in result.checks if c.startswith("Carryforwards at close"))
    left = result.years[-1].capped_carryforward
    cap = 3_250.0 * 0.034
    assert "the acquirer's 1,000mm, uncapped, and the target's 2,000mm" in line
    assert f"no faster than {cap:,.0f}mm a year under section 382" in line
    assert "the price paid times 3.40%" in line
    assert f"{left:,.0f}mm of the target's is still under the cap at the end of year 3" in line
    assert f"about {left / cap:,.0f} more years" in line
    # The target's balance is an identifiable asset acquired, and goodwill falls by it.
    opening, before = result.opening, r.purchase_accounting.opening
    assert opening.deferred_tax_asset == pytest.approx(a.tax.marginal_tax_rate * 2_000.0)
    assert opening.goodwill_created == pytest.approx(
        before.goodwill_created - opening.deferred_tax_asset
    )
    assert f"booked as a {opening.deferred_tax_asset:,.0f}mm deferred tax asset" in line
    rows = dict(opening.rows())
    assert rows["- Deferred tax asset on the target's carryforward"] == pytest.approx(
        -opening.deferred_tax_asset
    )
    assert "- Deferred tax asset on the target's carryforward" not in dict(before.rows())


def test_a_loss_year_carries_its_unused_cap_and_a_zero_cap_releases_nothing(hand_case):
    """Two edges of the target's cap that a profitable year never reaches.

    Year one here is a tax loss, so none of the target's balance is used and the
    year's cap carries into year two, which can use two years of it. A zero rate,
    which is what failing the continuity-of-business test comes to, never
    releases the balance at all.
    """
    _, a, _, tgt = hand_case
    acq = _company("ACQ", revenue=8000, ebit=-600, da=200, net_income=-500, shares=500, cash=3000)
    tgt = replace(tgt, common_equity=600.0)
    pa = a.merger.purchase_accounting
    pa.enabled = True
    a.merger.synergies.pretax_cost_synergies = 900.0
    a.merger.synergies.phase_in_year_one = 0.1
    a.dcf.revenue_growth_start = 0.0
    pa.target_carryforward = 5_000.0
    pa.long_term_tax_exempt_rate = 0.034
    result = _rerun(acq, tgt, a).purchase_accounting
    first, second, _ = result.years
    cap = result.opening.equity_purchase_price * 0.034
    assert first.capped_carryforward == 5_000.0
    assert second.capped_carryforward == pytest.approx(5_000.0 - 2 * cap)

    pa.long_term_tax_exempt_rate = 0.0
    zero = _rerun(acq, tgt, a).purchase_accounting
    assert all(y.capped_carryforward == 5_000.0 for y in zero.years)
    line = next(c for c in zero.checks if c.startswith("Carryforwards at close"))
    assert "a zero cap never releases it" in line
    assert "no deferred tax asset is booked for it" in line
    assert zero.opening.deferred_tax_asset == 0.0


def test_the_cost_to_achieve_is_an_operating_charge_spread_from_year_one(pa_case):
    """Charged to EBITDA, deducted for tax, paid in cash, and gone after its years.

    300mm over two years is 150mm a year in years one and two. It comes off
    EBITDA and pre-tax income one for one, off net income after tax, and off the
    sweep's cash flow after the tax it saves; year three is untouched.
    """
    r, a, acq, tgt = pa_case
    a.merger.synergies.cost_to_achieve = 300.0
    a.merger.synergies.cost_to_achieve_years = 2
    years = _rerun(acq, tgt, a).purchase_accounting.years
    before = r.purchase_accounting.years
    rate = a.tax.marginal_tax_rate

    assert [y.cost_to_achieve for y in years] == [150.0, 150.0, 0.0]
    first, base = years[0], before[0]
    assert first.ebitda == pytest.approx(base.ebitda - 150.0)
    assert first.pretax_income == pytest.approx(base.pretax_income - 150.0)
    assert first.net_income == pytest.approx(base.net_income - 150.0 * (1 - rate))
    assert first.cash_taxes == pytest.approx(base.cash_taxes - 150.0 * rate)
    assert first.cash_flow == pytest.approx(base.cash_flow - 150.0 * (1 - rate))
    assert years[2].ebitda == pytest.approx(before[2].ebitda)


def test_the_screen_keeps_the_cost_to_achieve_out_of_run_rate_eps(hand_case):
    """A one-time cost, like the deal fees, so the headline walk does not move."""
    r, a, acq, tgt = hand_case
    a.merger.synergies.cost_to_achieve = 300.0
    screened = _rerun(acq, tgt, a).accretion
    assert screened.pro_forma_eps == pytest.approx(r.accretion.pro_forma_eps)
    note = next(n for n in screened.notes if "300mm cost to achieve" in n)
    assert "kept out of this walk" in note and "With merger.purchase_accounting on" in note

    a.merger.purchase_accounting.enabled = True
    tgt = replace(tgt, common_equity=600.0)
    note = next(n for n in _rerun(acq, tgt, a).accretion.notes if "300mm cost to achieve" in n)
    assert "charges it over 2 years as an operating expense" in note


def test_the_checks_say_when_the_synergies_pay_back_their_cost(pa_case):
    """150mm a year of synergies against a cost, both pre-tax and deducted alike."""
    r, a, acq, tgt = pa_case
    assert not any("cost to achieve" in c for c in r.purchase_accounting.checks)

    def payback(pa):
        return next(c for c in pa.checks if c.startswith(f"The {syn.cost_to_achieve:,.0f}mm cost"))

    syn = a.merger.synergies

    syn.cost_to_achieve, syn.cost_to_achieve_years = 225.0, 1
    line = payback(_rerun(acq, tgt, a).purchase_accounting)
    assert "is 1.5 times a year of run-rate synergies, spent over 1 year." in line
    assert "paid it back by year 2" in line

    syn.cost_to_achieve, syn.cost_to_achieve_years = 600.0, 3
    line = payback(_rerun(acq, tgt, a).purchase_accounting)
    assert "have not paid it back inside the 3-year horizon: 150mm of it" in line

    # Spread past the horizon, it is not paid back until the whole of it is.
    syn.cost_to_achieve, syn.cost_to_achieve_years = 500.0, 5
    line = payback(_rerun(acq, tgt, a).purchase_accounting)
    assert "have not paid it back inside the 3-year horizon: 50mm of it" in line

    syn.pretax_cost_synergies = 0.0
    line = payback(_rerun(acq, tgt, a).purchase_accounting)
    assert "spent with no synergies configured to pay it back" in line


@pytest.mark.parametrize(
    ("setting", "said"),
    [
        # The hand case: 1,499.9 of free cash flow and half of it swept.
        ({}, "The sweep leaves 750mm of free cash flow in the bank over the horizon"),
        # No facility, so no 74.1 of after-tax interest and nothing to repay.
        ({"pct_cash": 0.0}, "The sweep leaves 1,574mm of free cash flow in the bank"),
        # 1,499.9 against a facility of 1,625: every dollar goes to it.
        ({"sweep": 1.0}, None),
        ({"capex": 3000.0}, "The horizon spends 1,500mm more cash than it brings in"),
    ],
)
def test_the_cash_after_the_sweep_is_counted_rather_than_read_off_the_setting(
    pa_case, setting, said
):
    """The note read "Cash not swept to the facility, 50% of free cash flow, piles
    up earning nothing" of a deal with no facility, where all of it does, and of a
    company burning cash, where none does and the error runs the other way.
    """
    _, a, acq, tgt = pa_case
    pa = a.merger.purchase_accounting
    pa.projection_years = 1
    pa.debt_repayment_pct_of_fcf = setting.get("sweep", 0.5)
    a.merger.pct_cash = setting.get("pct_cash", 0.5)
    acq = replace(acq, capex=setting.get("capex", acq.capex))
    notes = _rerun(acq, tgt, a).purchase_accounting.notes
    about = [n for n in notes if "in this model" in n]
    if said is None:
        assert about == []
        return
    assert len(about) == 1 and about[0].startswith(said), about
    errs = "overstates" if "more cash than" in said else "understates"
    assert f"That {errs} later years by the interest" in about[0]


def test_a_year_with_no_percentage_is_named_in_the_note(pa_case):
    """The table prints NM in a year whose standalone EPS is under ten cents, and
    the note beside it said accretion was quoted in both units, by year."""
    _, a, acq, tgt = pa_case
    a.dcf.revenue_growth_start = -0.45
    a.merger.purchase_accounting.projection_years = 5
    pa = _rerun(acq, tgt, a).purchase_accounting
    blank = [year for year, _, pct in pa.accretion_by_year if pct is None]
    # EBIT of 1,400 less 84.2 below the line, on 500 shares at 76%: $2.00, then
    # $1.04 and $0.52, $0.23, $0.07.
    assert blank == [5]
    unit = next(n for n in pa.notes if n.startswith("Accretion by year"))
    assert unit == (
        "Accretion by year is quoted in both dollars per share and percent of "
        "standalone EPS, except in year 5, where standalone EPS is below the $0.10 a "
        "percentage needs."
    )


def test_a_cost_spread_past_the_horizon_says_how_much_is_not_charged(pa_case):
    _, a, acq, tgt = pa_case
    a.merger.synergies.cost_to_achieve = 500.0
    a.merger.synergies.cost_to_achieve_years = 5
    pa = _rerun(acq, tgt, a).purchase_accounting
    assert sum(y.cost_to_achieve for y in pa.years) == pytest.approx(300.0)
    assert any("200mm of it falls after the horizon" in n for n in pa.notes)

    a.merger.synergies.cost_to_achieve_years = 3
    pa = _rerun(acq, tgt, a).purchase_accounting
    assert not any("falls after the horizon" in n for n in pa.notes)


_GROWTH = (
    "from revenue growth of 20.0% a year, which is worth {} to the combined company "
    "than to the acquirer alone"
)


@pytest.mark.parametrize(
    ("merger", "accounting", "synergies", "move"),
    [
        # 2,650 x 0.76 / 527.0833 of charge; 97.5 less 875.05 x 6% of interest.
        (
            {},
            {"intangible_pct_of_excess": 1.0, "intangible_life_years": 1},
            {},
            "$3.821 per share from the intangible amortisation, written off after "
            f"year 1; $0.065 from the interest the sweep saves; $0.059 "
            f"{_GROWTH.format('more')}.",
        ),
        # 1,000 x 0.76 / 527.0833, and a sweep of the 739.9 of cash flow it leaves.
        (
            {},
            {},
            {"cost_to_achieve": 1_000.0, "cost_to_achieve_years": 1},
            "$1.442 per share from the cost to achieve the synergies running off; "
            f"$0.059 {_GROWTH.format('more')}; "
            "$0.032 from the interest the sweep saves.",
        ),
        # All stock and no synergies, on 554.1667 shares: nothing is swept.
        (
            {"pct_cash": 0.0},
            {"intangible_pct_of_excess": 1.0, "intangible_life_years": 1},
            {"pretax_cost_synergies": 0.0},
            "$3.634 per share from the intangible amortisation, written off after "
            f"year 1; $0.035 {_GROWTH.format('more')}.",
        ),
        # 900 x 0.76 / 608.3333, and a target too dear for growth to help.
        (
            {"pct_cash": 0.0, "offer_premium": 1.6},
            {"intangible_pct_of_excess": 0.0},
            {"pretax_cost_synergies": 900.0, "phase_in_year_one": 0.0},
            "$1.124 per share from synergies reaching their run rate; less $0.006 "
            f"{_GROWTH.format('less')}.",
        ),
    ],
)
def test_a_crossover_is_broken_into_what_moved_it(
    pa_case, merger, accounting, synergies, move
):
    """Every crossover was "driven by the debt sweep taking interest down and by
    synergies reaching their run rate, not by the amortisation". The first deal
    here crosses because its amortisation ends, and the third has no debt to
    sweep and no synergies."""
    r, a, acq, tgt = pa_case
    for section, values in (
        (a.merger, merger),
        (a.merger.purchase_accounting, accounting),
        (a.merger.synergies, synergies),
    ):
        for name, value in values.items():
            setattr(section, name, value)
    pa = _rerun(acq, tgt, a).purchase_accounting
    assert pa.accretion_by_year[0][1] < 0 < pa.accretion_by_year[1][1]
    line = next(c for c in pa.checks if "crossing into accretion in year 2" in c)
    assert line.partition(" The move, after tax: ")[2] == move, line


@pytest.mark.parametrize(
    ("case", "said"),
    [
        (
            "sweep off",
            "The acquisition facility stays at 1,625mm: the sweep sends it none of "
            "the free cash flow, so the whole move is cash retained on the balance "
            "sheet.",
        ),
        (
            "all stock",
            "No acquisition debt is raised, so the whole move is cash retained on "
            "the balance sheet.",
        ),
        (
            "capex",
            "The acquisition facility stays at 1,625mm: free cash flow is negative "
            "in every year, so the sweep has none to send it, and the whole move is "
            "cash drawn down from the balance sheet.",
        ),
    ],
)
def test_a_facility_nothing_reaches_is_said_to_stay(pa_case, case, said):
    """A facility nothing reached read "runs from 1,625mm to 1,625mm", and one
    never drawn "runs from 0mm to 0mm". Each now says why it did not move, and
    that the whole move in net debt is then cash, one way or the other."""
    _, a, acq, tgt = pa_case
    if case == "sweep off":
        a.merger.purchase_accounting.debt_repayment_pct_of_fcf = 0.0
    elif case == "all stock":
        a.merger.pct_cash = 0.0
    else:
        acq = replace(acq, capex=3000.0)
    pa = _rerun(acq, tgt, a).purchase_accounting
    line = next(c for c in pa.checks if "Pro forma net" in c)
    assert "runs from" not in line
    assert line.endswith(said)


@pytest.mark.parametrize(
    ("cash", "debt", "ending"),
    [
        (3000.0, 0.0, "leaves no leverage to quote, against net cash of 3,000mm "
                      "standalone."),
        (1000.0, 0.0, "), against net cash of 1,000mm standalone."),
        (0.0, 2400.0, "), against 1.5x standalone."),
    ],
)
def test_an_acquirer_with_net_cash_is_not_quoted_a_negative_multiple(
    hand_case, cash, debt, ending
):
    """DDOG holds net cash, and its leverage read "against -51.1x standalone":
    a multiple of cash, which grows as earnings shrink and measures nothing.
    Net cash is said in words, as the pro forma side of the line says it."""
    _, a, _, tgt = hand_case
    acq = _company(
        "ACQ", revenue=8000, ebit=1400, da=200, net_income=1000, shares=500,
        cash=cash, debt=debt,
    )
    line = next(c for c in _rerun(acq, tgt, a).checks if c.startswith("Pro forma net"))
    assert line.endswith(ending)


def test_dilution_is_an_amount_without_a_minus_sign(pa_case):
    """"Year-one dilution of -5.124 per share" and "still -1.709 per share
    dilutive" (DDOG for MDB) each put a minus sign on an amount the words
    already call dilution."""
    _, a, acq, tgt = pa_case
    a.merger.offer_premium = 2.0
    a.merger.synergies.pretax_cost_synergies = 0.0
    pa = _rerun(acq, tgt, a).purchase_accounting
    assert all(dollars < 0 for _, dollars, _ in pa.accretion_by_year)
    horizon = next(c for c in pa.checks if c.startswith("The deal does not turn"))
    assert horizon.startswith(
        "The deal does not turn accretive inside the 3-year horizon"
    )
    year_one = next(c for c in pa.checks if c.startswith("Year-one dilution"))
    assert (
        f"year 3 is still ${-pa.accretion_by_year[-1][1]:,.3f} per share dilutive,"
        in horizon
    )
    assert year_one.startswith(
        f"Year-one dilution of ${-pa.accretion_by_year[0][1]:,.3f} per share is not "
        "explained by the intangible amortisation."
    )
    assert re.search(
        r"the deal is still \$\d[\d,]*\.\d{3} per share dilutive,", year_one
    )
    assert not re.search(r"-\d", horizon + year_one)


@pytest.mark.parametrize(
    ("premium", "life", "share", "said"),
    [
        # Closing by a tenth a year, and past zero without the charge.
        (1.0, 7, 0.4, "$0.119 per share dilutive, down from $0.348 in year one. "
                      "Without the intangible amortisation, which runs to year 7, it "
                      "would be $0.233 per share accretive."),
        # The write-off is over by year two, and then there was never one.
        (2.5, 1, 0.4, "None of that is intangible amortisation: the price, the "
                      "funding mix or the synergies have to move."),
        (2.5, 7, 0.0, "None of that is intangible amortisation: the price, the "
                      "funding mix or the synergies have to move."),
    ],
)
def test_a_deal_still_dilutive_at_the_horizon_is_read_off_its_path(
    pa_case, premium, life, share, said
):
    """Every one of these read "Extending the horizon only helps once the
    amortisation runs off in year 8". The first deal's dilution was closing
    each year with years of amortisation to go, and the others had none left.
    """
    _, a, acq, tgt = pa_case
    a.merger.offer_premium = premium
    a.merger.synergies.pretax_cost_synergies = 0.0
    pa = a.merger.purchase_accounting
    pa.intangible_life_years, pa.intangible_pct_of_excess = life, share
    checks = _rerun(acq, tgt, a).purchase_accounting.checks
    line = next(c for c in checks if c.startswith("The deal does not turn"))
    assert said in line
    assert "Extending the horizon" not in line


def test_the_path_to_accretion_is_quoted_in_amounts(pa_case):
    """The path read "Dilutive in year one at -1.308 per share and crossing
    into accretion in year 2 at +0.225", each figure signed the way its own
    word already said, and the second without its unit."""
    r, a, acq, tgt = pa_case
    first = r.purchase_accounting.accretion_by_year[0][1]
    line = next(
        c for c in r.purchase_accounting.checks if c.startswith("Accretive from year")
    )
    assert line.startswith(
        f"Accretive from year one, at ${first:,.3f} per share after the intangible "
        "amortisation"
    )
    a.merger.synergies.cost_to_achieve = 1_000.0
    a.merger.synergies.cost_to_achieve_years = 1
    pa = _rerun(acq, tgt, a).purchase_accounting
    path = pa.accretion_by_year
    line = next(c for c in pa.checks if c.startswith("Dilutive in year one"))
    assert line.startswith(
        f"Dilutive in year one at ${-path[0][1]:,.3f} per share and crossing into "
        f"accretion in year 2 at ${path[1][1]:,.3f} per share."
    )


def test_cash_accretion_is_quoted_per_share(pa_case):
    """The case for cash EPS ended "the deal is +0.005 accretive", with a sign
    the word already carries and no unit."""
    _, a, acq, tgt = pa_case
    a.merger.offer_premium = 1.0
    a.merger.synergies.pretax_cost_synergies = 0.0
    pa = _rerun(acq, tgt, a).purchase_accounting
    line = next(c for c in pa.checks if c.startswith("The whole of the"))
    assert re.search(
        r"Excluding it, \d[\d,]*mm pre-tax and \$\d[\d,]*\.\d{3} per share after tax, "
        r"the deal is \$\d[\d,]*\.\d{3} per share accretive\. That",
        line,
    )


def test_leverage_at_close_names_the_year_its_ebitda_is_from(pa_case):
    """DDOG for MDB put net debt of 12,604mm at close at "145.4x pro forma
    EBITDA" in the headline checks and "149.3x EBITDA" in the purchase
    accounting. The second divides by year one, after the deferred revenue
    haircut, and now names it."""
    _, a, acq, tgt = pa_case
    r = _rerun(replace(acq, cash=0.0), replace(tgt, deferred_revenue=4000.0), a)
    headline = next(c for c in r.checks if c.startswith("Pro forma net"))
    leverage = next(c for c in r.purchase_accounting.checks if "Pro forma net" in c)
    first = r.purchase_accounting.years[0]
    assert f"at close is {1625.0 / first.ebitda:,.1f}x year-one EBITDA, " in leverage
    assert "x pro forma EBITDA" in headline
    # The two figures differ, which is why each names its denominator.
    assert headline.split(" is ")[1].split("x ")[0] != (
        leverage.split(" at close is ")[1].split("x ")[0]
    )


def test_leverage_is_quoted_on_ebitda_before_the_cost_to_achieve(pa_case):
    """A year depressed by a one-time charge is not what the debt is serviced from."""
    r, a, acq, tgt = pa_case
    a.merger.synergies.cost_to_achieve = 900.0
    a.merger.synergies.cost_to_achieve_years = 3
    acq = replace(acq, cash=0.0, straight_debt=9000.0)
    pa = _rerun(acq, tgt, a).purchase_accounting
    leverage = next(c for c in pa.checks if "Pro forma net" in c)
    first, horizon = pa.years[0], pa.years[-1]
    at_close = 10_625.0 / (first.ebitda + 300.0)
    assert (
        f"at close is {at_close:,.1f}x year-one EBITDA before the cost to achieve"
    ) in leverage
    at_horizon = 10_625.0 - sum(y.cash_flow for y in pa.years)
    assert f"{at_horizon / (horizon.ebitda + 300.0):,.1f}x by year 3" in leverage
    assert "before the cost to achieve" not in next(
        c for c in r.purchase_accounting.checks if "Pro forma net" in c
    )


def test_refinancing_the_target_funds_its_borrowings_and_stops_their_interest(hand_case):
    """A change of control clause forces 500mm out; the facility takes it on.

    The target pays 25mm a year on it, 5%, and the facility charges 6%, so the
    walk carries 30mm more interest and 25mm less, both after tax.
    """
    r, a, acq, tgt = hand_case
    tgt = replace(tgt, straight_debt=500.0, interest_expense=25.0)
    a.merger.refinance_target_debt = True
    after = _rerun(acq, tgt, a)
    rate = a.tax.marginal_tax_rate

    assert after.consideration.target_debt_repaid == 500.0
    assert after.consideration.new_debt == pytest.approx(r.consideration.new_debt + 500.0)
    uses = {label: v for kind, label, v in after.sources_uses if kind == "Use"}
    assert uses["Repayment of target borrowings"] == 500.0
    components = dict(after.accretion.components)
    assert components["+ After-tax TGT interest no longer paid"] == pytest.approx(25.0 * (1 - rate))
    assert after.accretion.pro_forma_net_income == pytest.approx(
        r.accretion.pro_forma_net_income - 500.0 * 0.06 * (1 - rate) + 25.0 * (1 - rate)
    )
    assert "Repayment of target borrowings" not in {l for _, l, _ in r.sources_uses}


def test_refinancing_needs_the_targets_interest_expense(hand_case):
    _, a, acq, tgt = hand_case
    a.merger.refinance_target_debt = True
    with pytest.raises(MissingDataError, match="target interest expense"):
        _rerun(acq, replace(tgt, straight_debt=500.0, interest_expense=None), a)


def test_the_sweep_does_not_pay_the_financing_fees_a_second_time(pa_case):
    """The fees are paid at close, out of the sources and uses.

    Their amortisation is a book charge, and the sweep's cash flow took it off
    as cash, 10mm a year of 70mm over seven years. What the fees change in a
    year's cash is the interest on the 70mm borrowed to pay them, after tax,
    and the tax the amortisation saves.
    """
    _, a, acq, tgt = pa_case
    a.merger.financing_fees = 0.0
    without = _rerun(acq, tgt, a).purchase_accounting.years[0].cash_flow
    a.merger.financing_fees = 70.0
    a.merger.financing_fee_amort_years = 7
    with_fees = _rerun(acq, tgt, a).purchase_accounting.years[0].cash_flow
    rate = a.tax.marginal_tax_rate
    interest = 70.0 * a.merger.cost_of_new_debt
    assert with_fees - without == pytest.approx(-interest * (1 - rate) + 10.0 * rate)


def test_the_sources_and_uses_sentence_names_every_use(hand_case):
    """Refinanced, the sentence listed 3,250mm of uses under a 3,760mm total."""
    _, a, acq, tgt = hand_case
    a.merger.refinance_target_debt = True
    a.merger.refinancing_premium = 0.02
    result = _rerun(acq, replace(tgt, straight_debt=500.0, interest_expense=25.0), a)
    line = next(c for c in result.checks if c.startswith("Sources and uses balance"))
    assert line.startswith("Sources and uses balance at 3,760mm")
    assert line.endswith(
        "3,250mm of equity purchased, 500mm of target borrowings repaid and 10mm "
        "of prepayment premium."
    )


def test_the_fees_and_sources_left_at_zero_are_not_written_as_amounts(hand_case):
    """The check read "1,625mm of new debt, 0mm of balance sheet cash and
    1,625mm of stock against 3,250mm of equity purchased plus 0mm of fees", and
    the note "Deal fees of 0mm are funded in sources and uses but are excluded
    from this walk": a source not drawn on, and fees not charged, as amounts."""
    _, a, acq, tgt = hand_case
    result = _rerun(acq, tgt, a)
    line = next(c for c in result.checks if c.startswith("Sources and uses balance"))
    assert line == (
        "Sources and uses balance at 3,250mm: 1,625mm of new debt and 1,625mm of "
        "stock against 3,250mm of equity purchased."
    )
    assert any(
        n.startswith(
            "No deal fees are set; any would be funded in sources and uses but "
            "excluded from this walk. They are incurred once at close"
        )
        for n in result.accretion.notes
    )

    a.merger.deal_fees = 50.0
    a.merger.financing_fees = 20.0
    result = _rerun(acq, tgt, a)
    line = next(c for c in result.checks if c.startswith("Sources and uses balance"))
    assert line.endswith("against 3,250mm of equity purchased and 70mm of fees.")
    assert any(
        n.startswith("Deal fees of 50mm are funded in sources and uses")
        for n in result.accretion.notes
    )


def test_notes_the_offer_converts_are_bought_where_waso_left_them_out(hand_case):
    """Out of the money at 25.00 and in at the offer, with a 30.00 conversion price.

    Diluted WASO, struck where the notes were antidilutive, holds none of their
    16.67mm conversion shares. At an offer of 30.01 the offer bridge took the
    500mm out of net debt and the price never bought the shares, so one cent of
    offer above 29.99 knocked 498mm off the price paid.
    """
    _, a, acq, tgt = hand_case
    a.merger.target_conversion_price = 30.0
    tgt = replace(tgt, convertible_debt=500.0, basic_shares=100.0, diluted_shares=100.0)
    a.merger.offer_premium = None

    def priced(offer):
        a.merger.offer_price_per_share = offer
        return _rerun(acq, tgt, a)

    below = priced(29.99).consideration.enterprise_purchase_price
    above = priced(30.01)
    assert below == pytest.approx(2999.0 + 500.0)
    paid = above.consideration.enterprise_purchase_price
    assert paid == pytest.approx(30.01 * (100.0 + 500.0 / 30.0))
    assert any("on top of it" in n for n in above.notes)


def test_notes_the_offer_converts_are_not_deducted_from_book_equity(pa_case):
    """In the money, the notes' shares are in the price paid, so they are equity.

    500mm of notes convertible at 20.00 are 25mm shares, inside the 100mm of
    diluted WASO. The balance sheet deducts the principal as a liability, so
    the same company bought the day after the notes converted would have 500mm
    more book equity and 348mm less goodwill.
    """
    _, a, acq, tgt = pa_case
    a.merger.target_conversion_price = 20.0
    outstanding = replace(
        tgt, convertible_debt=500.0, common_equity=250.0, basic_shares=75.0,
        diluted_shares=100.0,
    )
    converted = replace(
        tgt, convertible_debt=0.0, basic_shares=100.0, diluted_shares=100.0
    )

    before = _rerun(acq, converted, a).purchase_accounting.opening
    after = _rerun(acq, outstanding, a).purchase_accounting.opening
    assert after.target_book_equity == pytest.approx(600.0)
    assert after.target_book_equity == pytest.approx(before.target_book_equity)
    assert after.goodwill_created == pytest.approx(before.goodwill_created)


def test_notes_the_offer_converts_leave_pro_forma_net_debt(pa_case):
    """Out of the money at the 25.00 market price and in at the 32.50 offer.

    The price buys the notes' 16.67mm conversion shares, so no liability
    survives the close. Both leverage checks and the opening balance sheet's
    debt memo read the bridge at the market price instead, which still carried
    the 500mm as debt: the combined company paid for the notes twice, once in
    the price and once in its net debt. Bought the day after the notes
    converted, the same company closes on the same net debt.
    """
    _, a, acq, tgt = pa_case
    a.merger.target_conversion_price = 30.0
    outstanding = replace(
        tgt, convertible_debt=500.0, basic_shares=100.0, diluted_shares=100.0
    )
    shares = 100.0 + 500.0 / 30.0
    converted = replace(
        tgt, convertible_debt=0.0, basic_shares=shares, diluted_shares=shares
    )

    def leverage(result):
        said = [*result.checks, *result.purchase_accounting.checks]
        return [c for c in said if c.startswith("Pro forma net")]

    before = _rerun(acq, converted, a)
    after = _rerun(acq, outstanding, a)
    assert after.consideration.convertible_converted == pytest.approx(500.0)
    assert len(leverage(before)) == 2, leverage(before)
    assert leverage(after) == leverage(before)
    opening = after.purchase_accounting.opening
    assert opening.target_debt_refinanced == pytest.approx(
        before.purchase_accounting.opening.target_debt_refinanced
    )


def test_notes_a_take_under_leaves_unconverted_stay_in_pro_forma_net_debt(pa_case):
    """An offer of 20.00, below the 25.00 market price and both strikes.

    With a 22.00 strike the notes are in the money at the market, so the
    market-priced bridge had already taken them out of net debt. At the offer
    they do not convert, and the combined company still owes the 500mm: the
    same deal with a 30.00 strike, out of the money at both prices, owes it too.
    """
    _, a, acq, tgt = pa_case
    tgt = replace(tgt, convertible_debt=500.0)
    a.merger.offer_premium = None
    a.merger.offer_price_per_share = 20.0

    def leverage(strike):
        a.merger.target_conversion_price = strike
        result = _rerun(acq, tgt, a)
        said = [*result.checks, *result.purchase_accounting.checks]
        debt = result.purchase_accounting.opening.target_debt_refinanced
        return [c for c in said if c.startswith("Pro forma net")], debt

    in_at_market, owed = leverage(22.0)
    assert owed == pytest.approx(500.0)
    assert len(in_at_market) == 2, in_at_market
    assert (in_at_market, owed) == leverage(30.0)


def _notes_twins(tgt, interest: float):
    """The target owing 500mm of notes that charge ``interest`` a year, and the
    same target the day after they converted at 30.00: 16.67mm more shares, and
    earnings that no longer pay the interest, after tax at 24%."""
    outstanding = replace(
        tgt,
        convertible_debt=500.0,
        common_equity=tgt.common_equity - 500.0,
        basic_shares=100.0,
        diluted_shares=100.0,
        interest_expense=interest,
    )
    shares = 100.0 + 500.0 / 30.0
    converted = replace(
        tgt,
        convertible_debt=0.0,
        basic_shares=shares,
        diluted_shares=shares,
        net_income=tgt.net_income + interest * 0.76,
        pretax_income=tgt.pretax_income + interest,
        tax_expense=tgt.tax_expense + interest * 0.24,
    )
    return outstanding, converted


def test_notes_the_offer_converts_stop_charging_interest_at_close(pa_case):
    """The notes are the target's only borrowings and charge it 10mm a year.

    They convert at the $32.50 offer, so the combined company never pays that
    interest again. The walk started from the target's filed net income, which
    had paid it, and kept it: 7.6mm a year after tax, charged on notes that no
    longer exist. Bought the day after they converted, the same company earns
    the 7.6mm in its own net income, and the deal reads the same in the walk and
    in every year of the pro forma.
    """
    _, a, acq, tgt = pa_case
    a.merger.target_conversion_price = 30.0
    outstanding, converted = _notes_twins(tgt, 10.0)

    before = _rerun(acq, converted, a)
    after = _rerun(acq, outstanding, a)
    assert after.consideration.convertible_converted == pytest.approx(500.0)
    assert after.accretion.pro_forma_net_income == pytest.approx(
        before.accretion.pro_forma_net_income
    )
    assert after.accretion.pro_forma_eps == pytest.approx(
        before.accretion.pro_forma_eps
    )
    assert [y.eps for y in after.purchase_accounting.years] == pytest.approx(
        [y.eps for y in before.purchase_accounting.years]
    )


def test_converted_notes_take_their_part_of_the_filed_interest_pro_rata(hand_case):
    """Beside 500mm of straight debt the notes are half the target's borrowings,
    so they are taken to have charged half of the 55mm of interest it filed, as
    a repayment of half its borrowings would stop half of it."""
    _, a, acq, tgt = hand_case
    a.merger.target_conversion_price = 30.0
    tgt = replace(
        tgt,
        straight_debt=500.0,
        convertible_debt=500.0,
        basic_shares=100.0,
        diluted_shares=100.0,
        interest_expense=55.0,
    )
    result = _rerun(acq, tgt, a)
    components = dict(result.accretion.components)
    assert components["+ After-tax TGT interest on converted notes"] == pytest.approx(
        27.5 * (1 - a.tax.marginal_tax_rate)
    )
    assert (
        "TGT's 500mm of convertible notes convert at the $32.50 offer and stop "
        "charging interest. They are 50% of its borrowings, so they are taken to have "
        "charged 27.5mm of the 55.0mm of interest expense it filed, pro rata"
    ) in " ".join(result.accretion.notes)


@pytest.mark.parametrize(
    ("interest", "tag", "said"),
    [
        (None, None, "TGT files no interest expense to take the notes' part of"),
        (-30.0, "InterestIncomeExpenseNet", "TGT files only net interest"),
    ],
)
def test_converted_notes_with_no_interest_to_read_say_none_comes_back(
    hand_case, interest, tag, said
):
    """A missing or net figure gives no part to take. The walk says so and names
    the setting that would supply the notes' own rate."""
    _, a, acq, tgt = hand_case
    a.merger.target_conversion_price = 30.0
    provenance = (
        {"interest expense": Provenance("interest expense", tag, "ttm")} if tag else {}
    )
    tgt = replace(
        tgt,
        convertible_debt=500.0,
        basic_shares=100.0,
        diluted_shares=100.0,
        interest_expense=interest,
        provenance=provenance,
    )
    result = _rerun(acq, tgt, a)
    assert dict(result.accretion.components)[
        "+ After-tax TGT interest on converted notes"
    ] == 0.0
    note = next(n for n in result.accretion.notes if "convertible notes convert" in n)
    assert said in note and "so none is added back." in note
    assert "merger.target_convertible_interest_rate" in note


def _notes_beside_debt(tgt, interest: float | None = 55.0):
    """500mm of notes beside 500mm of straight debt. At 55mm of filed interest
    the debt charges 10% and the notes 1%, as low-coupon notes usually do."""
    return replace(
        tgt,
        straight_debt=500.0,
        convertible_debt=500.0,
        basic_shares=100.0,
        diluted_shares=100.0,
        interest_expense=interest,
    )


_CONVERTED = "+ After-tax TGT interest on converted notes"


def test_the_notes_own_rate_replaces_their_pro_rata_part(hand_case):
    """Pro rata to borrowings the notes are taken to have charged 27.5mm of the
    55mm, five times their own. The effective rate from their footnote puts it
    at 5mm, and the pro rata note names the setting that would."""
    _, a, acq, tgt = hand_case
    a.merger.target_conversion_price = 30.0
    tgt = _notes_beside_debt(tgt)
    after_tax = 1 - a.tax.marginal_tax_rate

    pro_rata = _rerun(acq, tgt, a).accretion
    assert dict(pro_rata.components)[_CONVERTED] == pytest.approx(27.5 * after_tax)
    assert "merger.target_convertible_interest_rate" in " ".join(pro_rata.notes)

    a.merger.target_convertible_interest_rate = 0.01
    own = _rerun(acq, tgt, a).accretion
    assert dict(own.components)[_CONVERTED] == pytest.approx(5.0 * after_tax)
    assert (
        "TGT's 500mm of convertible notes convert at the $32.50 offer, so the 5.0mm a "
        "year of interest they charged, 1.00% of them in "
        "merger.target_convertible_interest_rate, stops with them."
    ) in " ".join(own.notes)


@pytest.mark.parametrize(("rate", "own"), [(None, "5.50%"), (0.01, "10.00%")])
def test_repaid_borrowings_and_converted_notes_stop_what_was_filed_once(
    hand_case, rate, own
):
    """Refinanced, the 500mm of straight debt is repaid and the notes convert, so
    the 55mm the target filed stops, no more and no less. Pro rata each is taken
    to cost 5.50%. Given the notes' own 1%, the debt carries the other 50mm, and
    the refinancing check prices the move from the 10% it really cost."""
    _, a, acq, tgt = hand_case
    a.merger.target_conversion_price = 30.0
    a.merger.refinance_target_debt = True
    a.merger.target_convertible_interest_rate = rate
    result = _rerun(acq, _notes_beside_debt(tgt), a)
    components = dict(result.accretion.components)
    repaid = components["+ After-tax TGT interest no longer paid"]
    stopped = repaid + components[_CONVERTED]
    assert stopped == pytest.approx(55.0 * (1 - a.tax.marginal_tax_rate))
    line = next(c for c in result.checks if c.startswith("Refinancing 500mm"))
    assert f"from the {own} they cost the target" in line


def test_a_rate_takes_back_no_more_interest_than_the_target_filed(hand_case):
    """At 5% the notes would charge 25mm a year, but the target filed 10mm, as it
    would for notes issued late in the year. The walk starts from its filed
    earnings, which never paid the other 15mm, so 10mm comes back."""
    _, a, acq, tgt = hand_case
    a.merger.target_conversion_price = 30.0
    a.merger.target_convertible_interest_rate = 0.05
    tgt = replace(
        tgt,
        convertible_debt=500.0,
        basic_shares=100.0,
        diluted_shares=100.0,
        interest_expense=10.0,
    )
    result = _rerun(acq, tgt, a).accretion
    assert dict(result.components)[_CONVERTED] == pytest.approx(
        10.0 * (1 - a.tax.marginal_tax_rate)
    )
    assert "puts their interest at 25.0mm a year" in " ".join(result.notes)
    assert "TGT filed only 10.0mm of interest expense" in " ".join(result.notes)


@pytest.mark.parametrize(("rate", "back"), [(0.02, 10.0), (0.0, 0.0)])
def test_a_rate_stands_where_the_target_files_no_interest(hand_case, rate, back):
    """With no interest expense filed there is no part to take, and the rate
    supplies the interest. A rate of zero takes the notes for charging none."""
    _, a, acq, tgt = hand_case
    a.merger.target_conversion_price = 30.0
    a.merger.target_convertible_interest_rate = rate
    result = _rerun(acq, _notes_beside_debt(tgt, interest=None), a).accretion
    assert dict(result.components)[_CONVERTED] == pytest.approx(
        back * (1 - a.tax.marginal_tax_rate)
    )
    if not rate:
        assert "sets their interest at zero, so nothing is added back" in " ".join(
            result.notes
        )


def test_a_standalone_eps_too_small_to_divide_by_is_quoted_in_dollars():
    """The refusal quoted "Standalone EPS of 0.04" against "the 0.10 floor"."""
    floor = r"EPS of \$0\.04 is below the \$0\.10 floor"
    with pytest.raises(NotMeaningfulError, match=floor):
        _accretion_percent(0.01, 0.04)
    with pytest.raises(NotMeaningfulError, match=r"EPS of -\$0\.25 is not positive"):
        _accretion_percent(0.01, -0.25)


def test_the_rule_of_thumb_quotes_the_full_calculation_as_an_amount(hand_case):
    """"The full calculation gives -1.719 per share" (DDOG for MDB) signed an
    amount in figures and left its unit off. The hand case is 0.352 accretive."""
    r, *_ = hand_case
    line = next(c for c in r.checks if c.startswith("At 50% cash"))
    assert line.endswith(
        "so the rule predicts accretion. The full calculation gives accretion of "
        "$0.352 per share, which agrees."
    )


def test_the_rule_of_thumb_names_the_converted_notes_interest_it_leaves_out(hand_case):
    """At an 80% premium the yield bought is below the blended cost of the
    consideration, so the rule predicts dilution, and the synergies make the
    deal accretive. The interest the converted notes stop charging is in the
    full calculation too, and the rule never sees it."""
    _, a, acq, tgt = hand_case
    a.merger.offer_premium = 0.80
    a.merger.target_conversion_price = 30.0
    tgt = replace(
        tgt,
        convertible_debt=500.0,
        basic_shares=100.0,
        diluted_shares=100.0,
        interest_expense=10.0,
    )
    line = next(c for c in _rerun(acq, tgt, a).checks if c.startswith("At 50% cash"))
    assert "rule predicts dilution" in line and "disagrees" in line
    assert re.search(
        r"The full calculation gives accretion of \$\d\.\d{3} per share", line
    )
    assert line.endswith(
        "the yield given up on cash spent, and the interest the target's converted "
        "notes stop charging."
    )


def test_the_offer_converts_the_targets_notes_only_on_the_targets_own_strike(hand_case):
    """A strike comes from one company's notes footnote, and a merger prices two.

    ``convertibles.conversion_price`` names neither company, and the offer bridge
    took it for the target: 20.00, read from whichever indenture, converted the
    target's 500mm of notes at the 32.50 offer. Set for the target, it does.
    """
    _, a, acq, tgt = hand_case
    tgt = replace(tgt, convertible_debt=500.0, basic_shares=75.0, diluted_shares=100.0)
    a.convertibles.conversion_price = 20.0
    assert _rerun(acq, tgt, a).consideration.convertible_converted == 0.0

    a.convertibles.conversion_price = None
    a.merger.target_conversion_price = 20.0
    assert _rerun(acq, tgt, a).consideration.convertible_converted == pytest.approx(500.0)


def test_notes_carried_as_debt_for_want_of_a_strike_name_the_setting_for_it(hand_case):
    """Neither bridge's notes reach the merger's, so the merger says it itself."""
    _, a, acq, tgt = hand_case
    acq = replace(acq, convertible_debt=300.0)
    tgt = replace(tgt, convertible_debt=500.0)

    notes = _rerun(acq, tgt, a).notes
    assert any(
        n.startswith(
            "ACQ's 300mm of convertible notes are carried as debt, because "
            "merger.acquirer_conversion_price is not set."
        )
        for n in notes
    )
    assert any(
        n.startswith(
            "TGT's 500mm of convertible notes are carried as debt, because "
            "merger.target_conversion_price is not set, and whether the $32.50 offer "
            "converts them turns on that strike."
        )
        for n in notes
    )
    assert not any("convertibles.conversion_price" in n for n in notes)

    a.convertibles.conversion_price = 20.0
    assert (
        "The $20.00 in convertibles.conversion_price is one company's strike and a "
        "merger prices two, so neither side takes it. Each side's own goes in "
        "merger.acquirer_conversion_price or merger.target_conversion_price."
    ) in _rerun(acq, tgt, a).notes


def test_a_clause_that_opens_a_sentence_is_set_off(hand_case):
    """Without the comma, two of these misread on the way through: "forces the
    repayment that is a cost of the deal" and "part of the price the two diverge"."""
    _, a, acq, tgt = hand_case
    acq = replace(acq, convertible_debt=300.0)
    tgt = replace(tgt, straight_debt=500.0, interest_expense=25.0)
    a.merger.refinance_target_debt = True
    r = _rerun(acq, tgt, a)
    said = " ".join([*r.notes, *r.checks])
    for clause in (
        "If they are in the money, their shares are already in diluted WASO, so pro "
        "forma net debt is overstated by up to that amount.",
        "forces the repayment, that is a cost of the deal;",
        "Where cash funds part of the price, the two diverge,",
    ):
        assert clause in said, clause


def _target_shares_note(hand_case, **counts) -> str:
    _, a, acq, tgt = hand_case
    notes = _rerun(acq, replace(tgt, **counts), a).notes
    (said,) = [n for n in notes if n.startswith("Target shares are")]
    return said


def test_the_price_is_called_a_floor_only_where_the_count_is_not_falling(hand_case):
    """It was called one for every target. In 279 of 754 trailing years of real filers
    the count on the cover is below the average the price is struck on."""
    settled = "and after any convertible settles."
    assert _target_shares_note(hand_case).endswith(settled)

    rising = _target_shares_note(hand_case, latest_basic_shares=104.0)
    assert rising.endswith(
        f"{settled} TGT's basic count averaged 100.0mm over the year and 104.0mm in "
        "its latest quarter, so the equity purchase price here is a floor, not a bid."
    )
    level = _target_shares_note(hand_case, latest_basic_shares=100.0)
    assert level.endswith("is a floor, not a bid.")

    falling = _target_shares_note(hand_case, latest_basic_shares=92.0)
    assert falling.endswith(
        f"{settled} TGT's basic count averaged 100.0mm over the year and 92.0mm in "
        "its latest quarter, which pulls the other way: on that count the equity "
        "purchase price here would be about 8.0% lower."
    )


def test_a_modifier_of_several_words_is_hyphenated(hand_case):
    """"The trailing twelve month diluted weighted average" and "a change of
    control clause" each put one modifier before a noun. The rest of the engine
    writes "trailing-twelve-month", and the merger now does too."""
    _, a, acq, tgt = hand_case
    tgt = replace(tgt, straight_debt=500.0, interest_expense=25.0)
    a.merger.refinance_target_debt = True
    r = _rerun(acq, tgt, a)
    said = " ".join([*r.notes, *r.checks])
    for phrase in (
        "Target shares are the trailing-twelve-month diluted weighted average.",
        "after change-of-control vesting of options",
        "Where a change-of-control clause forces the repayment,",
    ):
        assert phrase in said, phrase

    # Priced on their own strikes, or carried as debt by choice, nothing is said.
    a.merger.acquirer_conversion_price = 90.0
    a.merger.target_conversion_price = 40.0
    assert not any("conversion_price" in n for n in _rerun(acq, tgt, a).notes)
    a.merger.acquirer_conversion_price = a.merger.target_conversion_price = None
    a.convertibles.treatment = "debt"
    assert not any("conversion_price" in n for n in _rerun(acq, tgt, a).notes)


def test_the_headline_leverage_counts_refinanced_debt_once(hand_case):
    """The check printed by default, which f6ba5a8 left counting the debt twice.

    Refinanced, the target's 500mm left its net debt and joined the facility,
    and the headline added both: 375mm of net cash where assuming the same
    borrowings gives 875mm. Net debt at close does not depend on who holds it.
    """
    _, a, acq, tgt = hand_case
    tgt = replace(tgt, straight_debt=500.0, interest_expense=25.0)

    def leverage(result):
        return next(c for c in result.checks if c.startswith("Pro forma net"))

    assumed = leverage(_rerun(acq, tgt, a))
    a.merger.refinance_target_debt = True
    refinanced = leverage(_rerun(acq, tgt, a))
    assert assumed.startswith("Pro forma net cash of 875mm")
    assert refinanced == assumed


def test_refinancing_moves_the_interest_in_the_roll_forward_and_counts_the_debt_once(pa_case):
    """The roll-forward agrees with the walk, and leverage does not double the repaid debt."""
    r, a, acq, tgt = pa_case
    tgt = replace(tgt, straight_debt=500.0, interest_expense=25.0)
    plain = _rerun(acq, tgt, a)
    a.merger.refinance_target_debt = True
    refinanced = _rerun(acq, tgt, a)
    rate = a.tax.marginal_tax_rate

    first, before = refinanced.purchase_accounting.years[0], plain.purchase_accounting.years[0]
    assert first.interest == pytest.approx(before.interest + 500.0 * 0.06)
    assert first.pretax_income == pytest.approx(before.pretax_income - 500.0 * 0.06 + 25.0)
    assert first.net_income == pytest.approx(
        before.net_income - (500.0 * 0.06 - 25.0) * (1 - rate)
    )

    def at_close(result):
        line = next(c for c in result.purchase_accounting.checks if "Pro forma net" in c)
        return line.split(" at close")[0]

    # The 500mm leaves the target's net debt and joins the facility: same total.
    assert at_close(refinanced) == at_close(plain)

    notes = refinanced.purchase_accounting.notes
    repaid_note = next(n for n in notes if n.startswith("500mm of target borrowings are repaid"))
    # Nothing is left behind here, so the note does not say a zero stays in place.
    assert "stays in place" not in repaid_note

    leased = _rerun(acq, replace(tgt, finance_lease_liability=80.0), a).purchase_accounting
    repaid_note = next(n for n in leased.notes if "of target borrowings are repaid" in n)
    assert "The other 80mm of the target's debt" in repaid_note
    assert any("merger.refinance_target_debt repays them" in n for n in plain.purchase_accounting.notes)


def test_the_targets_interest_is_read_by_its_size_and_a_net_figure_refused(hand_case):
    """Disney files InterestExpense with a minus sign; net interest is not a coupon."""
    r, a, acq, tgt = hand_case
    a.merger.refinance_target_debt = True
    rate = a.tax.marginal_tax_rate
    signed = replace(tgt, straight_debt=500.0, interest_expense=-25.0)
    components = dict(_rerun(acq, signed, a).accretion.components)
    assert components["+ After-tax TGT interest no longer paid"] == pytest.approx(25.0 * (1 - rate))

    net = replace(
        signed,
        provenance={"interest expense": Provenance("interest expense", "InterestIncomeExpenseNet", "ttm")},
    )
    with pytest.raises(MissingDataError, match="target interest expense"):
        _rerun(acq, net, a)


def test_the_checks_price_the_move_to_the_facilitys_rate(hand_case):
    _, a, acq, tgt = hand_case
    a.merger.refinance_target_debt = True
    result = _rerun(acq, replace(tgt, straight_debt=500.0, interest_expense=25.0), a)
    line = next(c for c in result.checks if c.startswith("Refinancing 500mm of TGT"))
    assert "from the 5.00% they cost the target to the facility's 6.00%, 5mm a year more" in line

    cheap = _rerun(acq, replace(tgt, straight_debt=500.0, interest_expense=40.0), a)
    line = next(c for c in cheap.checks if c.startswith("Refinancing 500mm of TGT"))
    assert "from the 8.00% they cost the target" in line and "10mm a year less" in line


def test_refinancing_a_target_with_no_borrowings_says_nothing_was_repaid(hand_case):
    r, a, acq, tgt = hand_case
    assert tgt.straight_debt == 0.0
    a.merger.refinance_target_debt = True
    result = _rerun(acq, tgt, a)
    assert result.consideration.target_debt_repaid == 0.0
    assert result.consideration.new_debt == r.consideration.new_debt
    assert any("has no borrowings the EV bridge counts as debt" in n for n in result.notes)


def test_the_rule_of_thumb_prices_the_consideration_not_the_refinancing(hand_case):
    """1,000mm of cash and 625mm of debt fund the cash leg; a repayment does not change that mix.

    Refinancing 500mm more through the facility used to tilt the blended cost
    of the cash leg toward the 6% debt; the borrowings buy nothing, so they are
    taken out of the mix before it is blended.
    """
    _, a, acq, tgt = hand_case
    a.merger.balance_sheet_cash_used = 1_000.0
    tgt = replace(tgt, straight_debt=500.0, interest_expense=25.0)

    def blended(result):
        line = next(c for c in result.checks if "blended cost of the consideration" in c)
        return line.split("blended cost of the consideration is ")[1].split(" ")[0]

    plain = blended(_rerun(acq, tgt, a))
    a.merger.refinance_target_debt = True
    assert blended(_rerun(acq, tgt, a)) == plain
    # The premium on them buys nothing either.
    a.merger.refinancing_premium = 0.05
    assert blended(_rerun(acq, tgt, a)) == plain


def test_a_prepayment_premium_is_funded_with_the_repayment(hand_case):
    """2% on 500mm is 10mm more to raise at close, and a line of its own in the uses."""
    r, a, acq, tgt = hand_case
    a.merger.refinance_target_debt = True
    a.merger.refinancing_premium = 0.02
    result = _rerun(acq, replace(tgt, straight_debt=500.0, interest_expense=25.0), a)
    assert result.consideration.refinancing_premium_paid == pytest.approx(10.0)
    assert result.consideration.new_debt == pytest.approx(r.consideration.new_debt + 510.0)
    uses = {label: v for kind, label, v in result.sources_uses if kind == "Use"}
    assert uses["Prepayment premium on them"] == pytest.approx(10.0)


def test_a_prepayment_premium_without_refinancing_is_refused():
    with pytest.raises(ConfigError, match="refinance_target_debt is off"):
        Assumptions.model_validate({"merger": {"refinancing_premium": 0.02}})


def test_the_premium_stays_out_of_the_walk_and_the_check_prices_it(hand_case):
    r, a, acq, tgt = hand_case
    a.merger.refinance_target_debt = True
    plain = _rerun(acq, replace(tgt, straight_debt=500.0, interest_expense=40.0), a)
    a.merger.refinancing_premium = 0.02
    result = _rerun(acq, replace(tgt, straight_debt=500.0, interest_expense=40.0), a)

    # The walk moves only by the interest on the 10mm more the facility raised.
    rate = a.tax.marginal_tax_rate
    assert result.accretion.pro_forma_net_income == pytest.approx(
        plain.accretion.pro_forma_net_income - 10.0 * 0.06 * (1 - rate)
    )
    assert any("prepayment premium on the target's refinanced" in n for n in result.accretion.notes)
    # 8% refinanced at 6% saves 10mm a year, so the 10mm premium is a year of it.
    line = next(c for c in result.checks if c.startswith("Refinancing 500mm of TGT"))
    assert "on top of a 10mm prepayment premium paid once at close" in line
    assert "takes 1.0 years to earn back" in line


def test_the_premium_is_expensed_at_close_not_allocated(pa_case):
    r, a, acq, tgt = pa_case
    tgt = replace(tgt, straight_debt=500.0, interest_expense=25.0)
    a.merger.refinance_target_debt = True
    plain = _rerun(acq, tgt, a).purchase_accounting
    a.merger.refinancing_premium = 0.02
    pa = _rerun(acq, tgt, a).purchase_accounting
    assert pa.opening.goodwill_created == pytest.approx(plain.opening.goodwill_created)
    note = next(n for n in pa.notes if "of target borrowings are repaid" in n)
    assert "The 10mm prepayment premium on them is a loss on extinguishment" in note
