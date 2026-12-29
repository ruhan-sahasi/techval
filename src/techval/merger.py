"""Accretion/(dilution): does the deal add to next year's earnings per share.

Pro forma EPS is the acquirer's earnings plus the target's, less what funding the
purchase costs after tax, over the acquirer's share count plus whatever new
shares were printed to pay for it. Everything else in this module is bookkeeping
around that one sentence.

**Convention.** Year one, both sides on trailing-twelve-month figures, at the
acquirer's marginal tax rate throughout. The acquirer's rate is the right one:
the incremental dollar of synergy and the incremental dollar of interest are
earned and deducted inside the acquirer's tax posture, not the target's.

One-time deal fees are funded in the sources and uses table but are deliberately
kept out of the earnings walk. A fee paid once at close is not part of the
run-rate earnings the market capitalises, and leaving it in would make every
large deal look dilutive in year one for a reason that has nothing to do with
whether the businesses fit. Financing fees go the other way: they are capitalised
and amortised over the life of the facility, so their annual charge does belong
in the walk.

**The trap this module is built around.** Accretion is quoted as a percentage of
standalone EPS. When standalone EPS is negative that percentage is worse than
useless, it inverts: a pro forma EPS of -0.40 against a standalone -0.50 is an
improvement of ten cents, and the ratio -0.10 / -0.50 prints as +20% accretive,
while a further loss prints as dilution with the sign flipped. A base near zero
fails the other way: four cents of dilution against four cents of standalone EPS
prints as minus one hundred percent, which measures the denominator and not the
deal. Loss-making and barely profitable software acquirers hit both constantly.
So the percentage is computed only over a base large enough to divide by, and
otherwise the module reports the cents figure alone and says why. Nothing is
silently substituted, and the sensitivity grid switches units on the same test so
the two can never disagree.

**Breakeven synergies, solved rather than searched.** With S the run-rate pre-tax
synergy, phi the year-one phase-in, t the tax rate, N_pf pro forma shares and D
the sum of every after-tax funding charge:

    PF NI = NI_acq + NI_tgt + S * phi * (1 - t) - D

Set pro forma EPS equal to standalone EPS and solve directly:

    EPS_standalone * N_pf = NI_acq + NI_tgt + S * phi * (1 - t) - D
    S = [EPS_standalone * N_pf - (NI_acq + NI_tgt - D)] / (1 - t) / phi

N_pf does not depend on S, so this is exact and needs no iteration. The bracket
is the standalone earnings the deal has to reproduce less the earnings it brings
before synergies, which is the number a banker actually wants: how much has to
come out of the cost base to stand still.

**The rule of thumb, which is the whole of the intuition.** A deal is accretive
when what you buy yields more than what you pay with. What you buy is always the
target's earnings yield at the offer price, target net income over the equity
purchase price. What you pay with depends on the currency:

    Stock funded: the currency costs the acquirer's own earnings yield, 1 / its
    P/E, because every share printed hands a claim on those earnings to someone
    new. So the deal is accretive when the target's yield at the offer exceeds
    the acquirer's earnings yield, which is the same statement as the acquirer's
    P/E being above the P/E it is paying. Note the direction: a high-multiple
    acquirer has a low earnings yield, which is precisely why its paper is cheap
    currency. Reading the comparison the other way round is the commonest error
    in this calculation, and it inverts the answer on every deal.

    Cash funded: the currency costs the after-tax coupon on new debt, or the
    after-tax yield surrendered on balance sheet cash spent. Accretive when the
    target's yield at the offer exceeds that.

Both are computed in ``checks``, blended at the actual mix, with the offer price
at which each crosses over, and the module states whether the full calculation
agrees. Where it disagrees the difference is the synergies and the financing
charges, which is exactly what the rule of thumb leaves out. The rule is
undefined when either side loses money, and in that case it says so rather than
printing a negative earnings yield and pretending it means something.

**What the screen leaves out.** Left at its default the module stops here: no
opening balance sheet, no goodwill, no deferred tax liability on the step-up, no
deferred revenue haircut, no debt paydown or share buyback over time, and no
purchase-accounting step-up amortisation unless the config asks for it. Year-one
EPS built on two sets of trailing-twelve-month figures is a screening tool that
tells you the shape of a deal and roughly what it costs. It is not a merger
model, and no one should take a bid to a board on it.

**What ``merger.purchase_accounting.enabled`` adds.** Switched on, the module
builds the opening balance sheet and rolls the combined company forward, and the
result is attached as ``MergerResult.purchase_accounting``. Four pieces of it are
the ones a reviewer should look at first, because they are the ones most often
got wrong.

*Goodwill is a plug, and the deferred tax liability makes it bigger.* The excess
of the equity purchase price over the book equity acquired is allocated first to
identifiable intangibles, at the configured share, and whatever is left is
goodwill. A stock deal is tax free to the seller and carries over the seller's
tax basis, so the write-up exists for book and not for tax. That temporary
difference is a liability assumed at close:

    DTL      = intangible write-up * tax rate
    goodwill = excess - intangibles + DTL

The plus sign is the part people get backwards. Goodwill is consideration less
the fair value of net assets acquired, and the DTL is a liability inside those
net assets, so booking it takes net assets down and pushes goodwill up. Skip it
and goodwill is understated by roughly a quarter of the write-up, and the opening
balance sheet does not balance.

*Goodwill is not amortised, intangibles are.* ASC 350 stopped goodwill
amortisation in 2001 and replaced it with impairment testing, so goodwill never
touches EPS until the day it is written down, all at once. Identifiable
intangibles, the acquired technology and the customer relationships, are
amortised over their useful lives and hit EPS every quarter.

*That amortisation has no cash tax deduction behind it.* The DTL unwinds as the
intangible amortises, which produces a deferred tax benefit, so GAAP tax expense
looks normal and the book charge is the usual ``amortisation * (1 - t)``. Cash
tax is not reduced at all, because there was never any tax basis to amortise. So
free cash flow gets back only ``(1 - t)`` of the amortisation, not the whole of
it. Adding back the full charge overstates cash generation by the tax on it, and
therefore overstates how fast the acquisition debt is repaid.

*The deferred revenue haircut destroys revenue outright.* Acquired deferred
revenue is remeasured at fair value, which is the cost of delivering the service
plus a normal margin rather than the amount billed. The difference is revenue the
target would have recognised and the combined company never will. For a
subscription business with a year of billings sitting in deferred revenue that is
a visible hole in year-one revenue, and it is why SaaS deals look worse in the
first year than the run rate says they should.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Literal

import pandas as pd

from .config import (
    Assumptions,
    PurchaseAccountingAssumptions,
    SynergyAssumptions,
)
from .dcf import _shelter
from .errors import ConfigError, MissingDataError, NotMeaningfulError
from .ev_bridge import EVBridge, build_ev_bridge
from .financials import Financials
from .prose import counted, dollars, listed, with_article

# Sources and uses is an identity, not an estimate. Anything above rounding noise
# on figures of this size is a construction error.
_BALANCE_TOLERANCE = 1e-6


@dataclass
class Consideration:
    """What is offered, what it buys, and how it is funded. USD millions."""

    offer_price: float
    premium: float
    equity_purchase_price: float
    enterprise_purchase_price: float
    cash_consideration: float
    stock_consideration: float
    new_shares_issued: float
    exchange_ratio: float
    new_debt: float
    cash_used: float
    pct_cash: float
    pct_stock: float
    # The target's debt at the offer price, the offer bridge's total debt: what
    # the combined company owes on the target's account at close, before any of
    # it is repaid. Notes the offer converts are not in it, and notes it leaves
    # out of the money are, whatever the market price made of either.
    target_total_debt: float
    # Repaid at close under merger.refinance_target_debt, and funded with the cash,
    # with any prepayment premium paid on them.
    target_debt_repaid: float = 0.0
    refinancing_premium_paid: float = 0.0
    # Convertible notes the offer converts: the bridge at the offer price carries
    # them as equity, so the price buys their shares and no liability survives.
    convertible_converted: float = 0.0
    # Its securities and stakes outside current assets. They come with the equity,
    # so they are off the enterprise price, and they are no part of its net debt.
    target_investments: float = 0.0

    @property
    def target_net_debt(self) -> float:
        return (
            self.enterprise_purchase_price
            - self.equity_purchase_price
            + self.target_investments
        )

    def rows(self) -> list[tuple[str, float]]:
        assumed = (
            "- Target net cash acquired"
            if self.target_net_debt < 0
            else "+ Target net debt assumed"
        )
        return [
            ("Offer price per share", self.offer_price),
            ("Premium to unaffected price", self.premium),
            ("Equity purchase price", self.equity_purchase_price),
            (assumed, self.target_net_debt),
        ] + (
            [("  of which borrowings repaid at close", self.target_debt_repaid)]
            if self.target_debt_repaid
            else []
        ) + (
            [("  prepayment premium paid on them", self.refinancing_premium_paid)]
            if self.refinancing_premium_paid
            else []
        ) + (
            [("- Target long-term investments acquired", -self.target_investments)]
            if self.target_investments
            else []
        ) + [
            ("Enterprise purchase price", self.enterprise_purchase_price),
            ("Cash consideration", self.cash_consideration),
            ("Stock consideration", self.stock_consideration),
            ("Exchange ratio (acquirer shares per target share)", self.exchange_ratio),
            ("New acquirer shares issued (mm)", self.new_shares_issued),
            ("New debt raised", self.new_debt),
            ("Balance sheet cash used", self.cash_used),
            ("Mix: cash", self.pct_cash),
            ("Mix: stock", self.pct_stock),
        ]


@dataclass
class AccretionResult:
    """Year-one EPS effect and the walk that produces it.

    ``components`` sum exactly to ``pro_forma_net_income``, which is the common
    holders' part of it, as EPS is. ``accretion_pct`` is None when standalone EPS is
    not positive, in which case only the cents figure carries meaning and ``notes``
    says so.
    """

    acquirer_eps_standalone: float
    pro_forma_eps: float
    accretion_dollars: float
    accretion_pct: float | None
    pro_forma_net_income: float
    pro_forma_shares: float
    breakeven_synergies: float | None
    components: list[tuple[str, float]]
    notes: list[str] = field(default_factory=list)
    # "net income", or "net income to common" where either side's differ.
    net_income_name: str = "net income"

    def rows(self) -> list[tuple[str, float]]:
        out = list(self.components)
        out.append((f"Pro forma {self.net_income_name}", self.pro_forma_net_income))
        out.append(("Pro forma diluted shares (mm)", self.pro_forma_shares))
        out.append(("Acquirer standalone EPS", self.acquirer_eps_standalone))
        out.append(("Pro forma EPS", self.pro_forma_eps))
        out.append(("Accretion / (dilution), $", self.accretion_dollars))
        if self.accretion_pct is not None:
            out.append(("Accretion / (dilution), %", self.accretion_pct))
        return out


@dataclass
class ContributionRow:
    """One earnings metric split between the two sides of the combination."""

    metric: str
    acquirer: float
    target: float
    acquirer_pct: float | None
    target_pct: float | None

    def row(self) -> tuple[str, float, float, float | None, float | None]:
        return (
            self.metric,
            self.acquirer,
            self.target,
            self.acquirer_pct,
            self.target_pct,
        )


@dataclass
class OpeningBalanceSheet:
    """What the acquirer books at close. USD millions.

    The identity that has to hold, and that ``_opening_balance_sheet`` asserts
    rather than trusts:

        book equity acquired + intangibles + goodwill - DTL + DTA = equity purchase price

    where the DTA is the deferred tax asset on the target's own carryforward,
    zero unless one is carried.

    Goodwill is the residual in that line, never an input. ``deferred_revenue_haircut``
    and ``target_debt_refinanced`` are memo figures: they carry earnings and
    funding consequences that are handled elsewhere in this module, and they are
    deliberately outside the allocation above so the reconciliation stays the one
    a reader can check in their head.
    """

    equity_purchase_price: float
    target_book_equity: float
    excess_purchase_price: float
    intangibles_created: float
    goodwill_created: float
    deferred_tax_liability: float
    deferred_revenue_haircut: float
    target_debt_refinanced: float
    # Taken back out of current liabilities before book equity is formed, so a
    # borrowing is deducted once. None where the target's debt has no split.
    target_current_financing: float | None = None
    # On the target's carryforward, an identifiable asset acquired.
    deferred_tax_asset: float = 0.0

    def rows(self) -> list[tuple[str, float]]:
        memo = (
            []
            if self.target_current_financing is None
            else [
                (
                    "Memo: current debt and leases out of current liabilities",
                    self.target_current_financing,
                )
            ]
        )
        return [
            ("Equity purchase price", self.equity_purchase_price),
            ("- Book equity acquired", _charge(self.target_book_equity)),
            ("Excess over book equity", self.excess_purchase_price),
            (
                "- Allocated to identifiable intangibles",
                _charge(self.intangibles_created),
            ),
            ("+ Deferred tax liability on the write-up", self.deferred_tax_liability),
        ] + (
            [
                (
                    "- Deferred tax asset on the target's carryforward",
                    _charge(self.deferred_tax_asset),
                )
            ]
            if self.deferred_tax_asset
            else []
        ) + [
            ("Goodwill created", self.goodwill_created),
            ("Memo: deferred revenue written down", self.deferred_revenue_haircut),
            ("Memo: target debt assumed or refinanced", self.target_debt_refinanced),
        ] + memo


@dataclass
class ProFormaYear:
    """One projected year of the combined company. USD millions, EPS in dollars.

    ``interest`` is the charge on acquisition debt alone, so it falls as the
    sweep repays the facility. Interest on debt both companies already carried,
    and the interest income their cash earns, sit in the non-operating line
    between ``ebit`` and ``pretax_income`` and are held flat.

    ``debt_balance`` is the acquisition facility at the END of the year, after
    ``debt_repaid``, while ``interest`` is charged on the balance at the start of
    it. Sweeping out of cash the year has not generated yet would credit the deal
    with a repayment before the money arrives.

    The gap between ``ebitda`` and ``ebit`` is the existing depreciation and
    amortisation of the two businesses plus ``intangible_amortisation``.

    ``taxes`` is the book charge EPS is struck on, a benefit in a loss year as
    GAAP books one. ``cash_taxes`` is what is paid: the step-up amortisation is
    not deductible, a loss is carried forward rather than refunded, and
    ``carryforward`` is the balance left at year end: the companies' own
    carryforwards at close plus the roll-forward's losses, less what they have
    sheltered. ``capped_carryforward`` is the part of it that is the target's,
    still under its section 382 cap.
    ``change_in_working_capital`` comes out of the cash flow, so a release from
    a subscription business's negative working capital is a negative figure.
    """

    year: int
    revenue: float
    ebitda: float
    intangible_amortisation: float
    ebit: float
    interest: float
    pretax_income: float
    taxes: float
    net_income: float
    shares: float
    eps: float
    debt_balance: float
    cash_flow: float
    debt_repaid: float
    cash_taxes: float = 0.0
    carryforward: float = 0.0
    change_in_working_capital: float = 0.0
    capped_carryforward: float = 0.0
    cost_to_achieve: float = 0.0
    # What EPS divides, where that is not the whole of ``net_income``.
    net_income_to_common: float | None = None


@dataclass
class PurchaseAccounting:
    """The opening balance sheet and the years that follow it.

    ``accretion_by_year`` holds (year, dollars per share, percent or None). The
    percent entry follows exactly the test the headline figure uses, so the two
    can never disagree about the unit: it is None wherever standalone EPS is too
    small or too negative to divide by, and the cents figure is then the only one
    that carries meaning.
    """

    opening: OpeningBalanceSheet
    years: list[ProFormaYear]
    accretion_by_year: list[tuple[int, float, float | None]]
    notes: list[str] = field(default_factory=list)
    checks: list[str] = field(default_factory=list)


@dataclass
class MergerResult:
    """A full accretion/(dilution) screen.

    ``acquirer`` and ``target`` are the Financials the run was built on, so a
    renderer has the tickers and the as-of dates without carrying them separately.
    ``sources_uses`` is a list of (side, label, amount) with side in {"Use",
    "Source", "Total"}. ``pro_forma_ownership`` maps "acquirer" and "target" to
    their share of the pro forma count.

    ``purchase_accounting`` is None unless ``merger.purchase_accounting.enabled``
    is set. Everything above it is the year-one screen and is unaffected by that
    switch: turning purchase accounting on adds a result, it does not restate one.
    """

    acquirer: Financials
    target: Financials
    consideration: Consideration
    accretion: AccretionResult
    contribution: list[ContributionRow]
    pro_forma_ownership: dict[str, float]
    sources_uses: list[tuple[str, str, float]]
    sensitivity: pd.DataFrame
    checks: list[str] = field(default_factory=list)
    notes: list[str] = field(default_factory=list)
    purchase_accounting: PurchaseAccounting | None = None


# --------------------------------------------------------------------------- #
# inputs
# --------------------------------------------------------------------------- #


def _tax_rate(acq_fin: Financials, assumptions: Assumptions, notes: list[str]) -> float:
    """The rate applied to synergies and to every financing charge.

    The acquirer's rate, on both sides of the walk. The target's earnings arrive
    already taxed at its own rate and are not regrossed: this is a screen, not a
    structuring exercise.
    """
    rate = assumptions.tax.marginal_tax_rate
    if assumptions.tax.use_effective_rate:
        filed = acq_fin.effective_tax_rate
        if filed is None:
            notes.append(
                "tax.use_effective_rate is set but the acquirer's filed effective "
                "rate is not meaningful (a loss, or a benefit against a profit), so "
                f"the marginal rate of {rate:.1%} was used instead."
            )
        else:
            rate = filed
            notes.append(
                f"Synergies and financing charges are taxed at the acquirer's filed "
                f"effective rate of {rate:.1%} rather than the marginal rate."
            )
    if not 0.0 <= rate < 1.0:
        raise ConfigError(
            f"tax rate of {rate:.1%} is outside [0, 100). Every after-tax figure "
            "here divides or multiplies by (1 - t), so a rate at or above 100% is "
            "not recoverable."
        )
    return rate


def _offer_price(unaffected_price: float, assumptions: Assumptions) -> float:
    m = assumptions.merger
    if (m.offer_price_per_share is None) == (m.offer_premium is None):
        raise ConfigError(
            "set exactly one of merger.offer_price_per_share or merger.offer_premium. "
            "Setting both lets the file state two different offers and gives no rule "
            "for which wins; setting neither leaves the deal unpriced."
        )
    if m.offer_price_per_share is not None:
        if m.offer_price_per_share <= 0:
            raise ConfigError(
                f"merger.offer_price_per_share of {m.offer_price_per_share} is not a "
                "price"
            )
        return m.offer_price_per_share
    assert m.offer_premium is not None
    price = unaffected_price * (1.0 + m.offer_premium)
    if price <= 0:
        raise ConfigError(
            f"merger.offer_premium of {m.offer_premium:.1%} against an unaffected "
            f"price of {dollars(unaffected_price)} implies a non-positive offer"
        )
    return price


def side_assumptions(
    assumptions: Assumptions, side: Literal["acquirer", "target"]
) -> Assumptions:
    """Assumptions as they apply to one side of the deal.

    A conversion price is read from one company's notes footnote and means
    nothing for another, and a merger prices two companies on one file.
    ``convertibles.conversion_price`` does not say which of the two it belongs
    to, so neither side takes it: each is priced on
    ``merger.acquirer_conversion_price`` or ``merger.target_conversion_price``,
    as the comps price a peer on no strike at all. The treatment is kept, since
    it is a policy and not a fact about either company.
    """
    strike = {
        "acquirer": assumptions.merger.acquirer_conversion_price,
        "target": assumptions.merger.target_conversion_price,
    }[side]
    return assumptions.model_copy(
        update={
            "convertibles": assumptions.convertibles.model_copy(
                update={"conversion_price": strike}
            )
        }
    )


def _strike_notes(
    acq_fin: Financials,
    tgt_fin: Financials,
    offer_price: float,
    assumptions: Assumptions,
) -> list[str]:
    """Convertible notes priced on no strike of their own, and a strike unused.

    The merger shows neither bridge's notes, so a side's convertibles carried as
    debt for want of a strike would otherwise pass in silence. Under ``debt`` a
    strike changes nothing and there is nothing to say.
    """
    conv, m = assumptions.convertibles, assumptions.merger
    if conv.treatment == "debt":
        return []
    acq_unpriced = acq_fin.convertible_debt > 0 and not m.acquirer_conversion_price
    tgt_unpriced = tgt_fin.convertible_debt > 0 and not m.target_conversion_price
    notes: list[str] = []
    if conv.treatment == "auto" and acq_unpriced:
        notes.append(
            f"{acq_fin.ticker}'s {acq_fin.convertible_debt:,.0f}mm of convertible "
            "notes are carried as debt, because merger.acquirer_conversion_price is "
            "not set. If they are in the money, their shares are already in diluted "
            "WASO, so pro forma net debt is overstated by up to that amount. Set it "
            f"from {acq_fin.ticker}'s notes footnote to resolve this."
        )
    if conv.treatment == "auto" and tgt_unpriced:
        notes.append(
            f"{tgt_fin.ticker}'s {tgt_fin.convertible_debt:,.0f}mm of convertible "
            "notes are carried as debt, because merger.target_conversion_price is not "
            f"set, and whether the {dollars(offer_price)} offer converts them turns on "
            f"that strike. Set it from {tgt_fin.ticker}'s notes footnote to resolve "
            "this."
        )
    if conv.conversion_price and (acq_unpriced or tgt_unpriced):
        notes.append(
            f"The {dollars(conv.conversion_price)} in convertibles.conversion_price is "
            "one company's strike and a merger prices two, so neither side takes it. "
            "Each side's own goes in merger.acquirer_conversion_price or "
            "merger.target_conversion_price."
        )
    return notes


def _net_debt(bridge: EVBridge) -> float:
    """Net debt on exactly the definition the EV bridge used.

    Written out rather than taken from ``bridge.net_debt`` so the reader can see
    which claims are being assumed. It reproduces that property by construction,
    including the bridge's convertible and operating lease decisions, so a
    purchase price here and an enterprise value elsewhere are reconcilable. It is
    what leverage is quoted on, so long-term investments are not in it: a stake in
    another company does not repay a loan.
    """
    return (
        bridge.straight_debt
        + bridge.convertible_in_debt
        + bridge.finance_lease
        + bridge.operating_lease_in_debt
        + bridge.preferred
        + bridge.nci
        - bridge.cash
        - bridge.short_term_investments
    )


def _pro_forma_net_debt(acq_bridge: EVBridge, cons: Consideration) -> float:
    """Net debt of the combined company at close.

    Post-deal debt is D_acq + D_tgt + new debt; post-deal cash is C_acq + C_tgt
    less the cash used. Net debt is the difference, which puts cash used on the
    same side as new borrowing, not against it. Borrowings repaid at close are in
    the target's net debt and, through the facility that repaid them, in the new
    debt too, so they are counted once.

    The target's side is the net debt the offer assumes, struck at the offer
    price, not at the market. Notes the offer converts are bought through their
    shares in the price, so none of their principal survives the close.
    """
    return (
        _net_debt(acq_bridge)
        + cons.target_net_debt
        + cons.new_debt
        + cons.cash_used
        - cons.target_debt_repaid
    )


def _net_position(net_debt: float) -> str:
    """A net debt figure in words, quoted as net cash when it is negative."""
    if net_debt >= 0:
        return f"net debt of {net_debt:,.0f}mm"
    return f"net cash of {-net_debt:,.0f}mm"


def _leverage_basis(
    *sides: tuple[Financials, EVBridge]
) -> tuple[float, str, str | None]:
    """The rent to add back to EBITDA, what the sum is called, and any gap in it.

    A side whose operating leases are counted as debt is taken before rent, or
    the same obligation is counted twice. The gap is the line to print where a
    filing does not give what the sum needs.
    """
    leased = [side for side in sides if side[1].operating_lease_in_debt > 0]
    fin, bridge = (leased or sides)[0]
    label = bridge.multiple_denominator(fin)[1]
    rent = sum(fin.operating_lease_cost or 0.0 for fin, _ in leased)

    missing = [f"no {fin.ticker} D&A" for fin, _ in sides if fin.da is None]
    missing += [
        f"no {fin.ticker} operating lease cost"
        for fin, _ in leased
        if fin.operating_lease_cost is None
    ]
    if not missing:
        return rent, label, None
    basis = (
        "operating leases are counted as debt, so it is quoted on EBITDA before rent"
        if leased
        else "it is quoted on EBITDA"
    )
    return rent, label, (
        f"Pro forma leverage is not shown: {basis}, and the filings give "
        f"{listed(missing)}."
    )


def _leverage_path(
    at_close: float,
    at_horizon: float,
    earnings: tuple[float, float],
    label: str,
    year: int,
) -> str:
    """Net debt at close and at the horizon, each over its own year's ``earnings``.

    Only net debt is divided. A multiple of net cash grows as earnings shrink
    and measures no leverage: DDOG buying MDB in stock read "-75.6x".
    """
    first, last = earnings
    opening = f"Pro forma {_net_position(at_close)} at close"
    ending = _net_position(at_horizon)
    if at_close < 0 and at_horizon < 0:
        verb = "rises" if at_horizon < at_close else "falls"
        return f"{opening} {verb} to {-at_horizon:,.0f}mm by year {year}."
    if at_close < 0:
        return (
            f"{opening} turns to {ending} by year {year}, "
            f"{at_horizon / last:,.1f}x {label}."
        )
    # The headline check divides the same net debt by trailing pro forma
    # EBITDA. This one divides by year one, after the deferred revenue haircut,
    # so it names the year: DDOG for MDB gave 145.4x and 149.3x.
    opening += f" is {at_close / first:,.1f}x year-one {label}, "
    if at_horizon < 0:
        return f"{opening}turning to {ending} by year {year}."
    direction = "falling" if at_horizon < at_close else "rising"
    return (
        f"{opening}{direction} to {ending} and {at_horizon / last:,.1f}x by "
        f"year {year}."
    )


def build_consideration(
    acq_fin: Financials,
    tgt_fin: Financials,
    acq_price: float,
    tgt_price: float,
    assumptions: Assumptions,
    notes: list[str] | None = None,
) -> Consideration:
    """Price the offer and fund it.

    ``tgt_price`` is the unaffected price, the reference the premium is quoted
    against. The target is bridged at the offer price rather than the unaffected
    price, because a convertible that is out of the money today is usually in
    the money at a control premium, and the change-of-control provision settles
    it either way.
    """
    m = assumptions.merger
    notes = notes if notes is not None else []

    if acq_price <= 0 or tgt_price <= 0:
        raise ConfigError(
            "prices must be positive to price an offer: acquirer "
            f"{dollars(acq_price)}, target {dollars(tgt_price)}"
        )
    if tgt_fin.diluted_shares <= 0:
        raise MissingDataError(
            "target diluted shares",
            ticker=tgt_fin.ticker,
            hint="an equity purchase price cannot be formed without a share count",
        )

    offer_price = _offer_price(tgt_price, assumptions)
    premium = offer_price / tgt_price - 1.0

    target = side_assumptions(assumptions, "target")
    tgt_bridge = build_ev_bridge(tgt_fin, offer_price, target)

    # Notes the offer converts are bought through their shares. Where the filer
    # left those shares out of diluted WASO, antidilutive at the market price,
    # the price buys them on top of it; otherwise the notes leave net debt and
    # never reach the share count, and a cent of offer above the conversion
    # price would knock their principal off the price paid.
    converted = (
        tgt_fin.convertible_debt
        if tgt_bridge.convertible_treatment == "if_converted"
        else 0.0
    )
    bought = _conversion_shares_outside_waso(tgt_fin, target) if converted else 0.0
    if bought:
        notes.append(
            f"{tgt_fin.ticker}'s {converted:,.0f}mm of convertible notes convert at "
            f"the {dollars(offer_price)} offer, but their {bought:,.2f}mm conversion "
            "shares are not in diluted WASO, where the filer left them out as "
            "antidilutive, so the equity purchase price buys them on top of it."
        )

    equity_purchase_price = offer_price * (tgt_fin.diluted_shares + bought)
    enterprise_purchase_price = (
        equity_purchase_price
        + _net_debt(tgt_bridge)
        - tgt_bridge.long_term_investments
    )

    pct_cash = m.pct_cash
    pct_stock = 1.0 - pct_cash
    cash_consideration = pct_cash * equity_purchase_price
    stock_consideration = pct_stock * equity_purchase_price

    # New shares follow from the dollars of stock, not from the exchange ratio
    # alone: at a partial stock mix only that fraction of the ratio is printed.
    exchange_ratio = offer_price / acq_price
    new_shares_issued = stock_consideration / acq_price

    # Borrowings a change-of-control clause forces out are repaid at close: the
    # ones the bridge counts as debt. Leases stay, and a convertible the bridge
    # has turned into shares is already in the price.
    repaid = (
        tgt_bridge.straight_debt + tgt_bridge.convertible_in_debt
        if m.refinance_target_debt
        else 0.0
    )
    if m.refinance_target_debt and not repaid:
        notes.append(
            f"merger.refinance_target_debt is on, but {tgt_fin.ticker} has no borrowings "
            "the EV bridge counts as debt, so nothing is repaid at close."
        )

    # Fees and any repayment are funded like the cash portion. Balance sheet cash
    # goes first, new debt takes the remainder, which is what "cash and new debt"
    # means in a press release.
    premium_paid = repaid * m.refinancing_premium
    cash_need = (
        cash_consideration + m.deal_fees + m.financing_fees + repaid + premium_paid
    )
    available = acq_fin.cash + acq_fin.short_term_investments
    if m.balance_sheet_cash_used > available:
        raise ConfigError(
            f"merger.balance_sheet_cash_used of {m.balance_sheet_cash_used:,.0f}mm "
            f"exceeds the acquirer's {available:,.0f}mm of cash and short-term "
            "investments. Fund the gap with new debt or lower the figure."
        )
    cash_used = min(m.balance_sheet_cash_used, cash_need)
    if cash_used < m.balance_sheet_cash_used:
        notes.append(
            f"Only {cash_used:,.0f}mm of the {m.balance_sheet_cash_used:,.0f}mm of "
            "balance sheet cash configured is needed; the cash portion plus fees is "
            "smaller than the amount offered, so the excess stays on the balance "
            "sheet and keeps earning."
        )
    new_debt = cash_need - cash_used

    return Consideration(
        offer_price=offer_price,
        premium=premium,
        equity_purchase_price=equity_purchase_price,
        enterprise_purchase_price=enterprise_purchase_price,
        cash_consideration=cash_consideration,
        stock_consideration=stock_consideration,
        new_shares_issued=new_shares_issued,
        exchange_ratio=exchange_ratio,
        new_debt=new_debt,
        cash_used=cash_used,
        pct_cash=pct_cash,
        pct_stock=pct_stock,
        target_total_debt=tgt_bridge.total_debt,
        target_debt_repaid=repaid,
        refinancing_premium_paid=premium_paid,
        convertible_converted=converted,
        target_investments=tgt_bridge.long_term_investments,
    )


def _conversion_shares_outside_waso(
    tgt_fin: Financials, assumptions: Assumptions
) -> float:
    """The shares converted notes create that diluted WASO does not hold.

    The bridge's own test: diluted WASO holds them where it runs above basic by
    at least their number. Without a conversion price or a basic count there is
    nothing to test, and nothing is added.
    """
    price = assumptions.convertibles.conversion_price
    if not price or tgt_fin.basic_shares is None:
        return 0.0
    implied = tgt_fin.convertible_debt / price
    held = tgt_fin.diluted_shares - tgt_fin.basic_shares
    return implied if held < implied else 0.0


def _sources_and_uses(
    cons: Consideration, assumptions: Assumptions
) -> list[tuple[str, str, float]]:
    """The funding identity, asserted rather than assumed."""
    m = assumptions.merger
    uses = [
        ("Use", "Purchase of target equity", cons.equity_purchase_price),
        ("Use", "Advisory and other deal fees", m.deal_fees),
        ("Use", "Financing fees", m.financing_fees),
    ] + (
        [("Use", "Repayment of target borrowings", cons.target_debt_repaid)]
        if cons.target_debt_repaid
        else []
    ) + (
        [("Use", "Prepayment premium on them", cons.refinancing_premium_paid)]
        if cons.refinancing_premium_paid
        else []
    )
    sources = [
        ("Source", "New debt", cons.new_debt),
        ("Source", "Balance sheet cash", cons.cash_used),
        ("Source", "Acquirer stock issued", cons.stock_consideration),
    ]
    total_uses = sum(v for _, _, v in uses)
    total_sources = sum(v for _, _, v in sources)
    assert abs(total_uses - total_sources) <= _BALANCE_TOLERANCE * max(1.0, total_uses), (
        f"sources and uses do not balance: uses {total_uses:,.6f}mm against sources "
        f"{total_sources:,.6f}mm"
    )
    return [
        *uses,
        ("Total", "Total uses", total_uses),
        *sources,
        ("Total", "Total sources", total_sources),
    ]


# --------------------------------------------------------------------------- #
# the earnings walk
# --------------------------------------------------------------------------- #


def breakeven_synergies(
    *,
    standalone_eps: float,
    pro_forma_shares: float,
    net_income_before_synergies: float,
    tax_rate: float,
    phase_in: float,
) -> float | None:
    """Run-rate pre-tax synergy that makes the deal exactly EPS neutral.

    Solved from the identity in the module docstring, not searched. Returns None
    when the year-one phase-in is zero, because then no level of run-rate synergy
    changes year-one EPS and the breakeven does not exist rather than being large.
    """
    if phase_in <= 0:
        return None
    required_after_tax = standalone_eps * pro_forma_shares - net_income_before_synergies
    return required_after_tax / (1.0 - tax_rate) / phase_in


# Below this, a percentage against standalone EPS says more about how close the
# base is to zero than about the deal. Roughly a penny a quarter.
_MIN_EPS_FOR_PERCENT = 0.10


def _charge(value: float) -> float:
    """A deduction, signed for the walk, without a printed negative zero."""
    return -value if value else 0.0


def _accretion_percent(accretion_dollars: float, standalone_eps: float) -> float:
    """Accretion as a share of standalone EPS, or a refusal.

    Raised and caught rather than returned as None from the arithmetic, so the
    reason travels with the refusal and reaches the note the user reads.

    Two ways the percentage stops meaning anything, and loss-making or barely
    profitable software acquirers hit both. A negative base inverts the sign, so
    a deal that improves a loss prints as dilution. A base near zero explodes the
    ratio: CrowdStrike's TTM diluted EPS of about four cents turns four cents of
    dilution into minus one hundred percent, which describes the denominator
    rather than the transaction.
    """
    if standalone_eps <= 0:
        raise NotMeaningfulError(
            f"Standalone EPS of {dollars(standalone_eps)} is not positive, so "
            "percentage accretion inverts: an improvement in a loss divided by a "
            "negative base prints with the wrong sign. The cents per share figure is "
            "the only one that means anything here."
        )
    if standalone_eps < _MIN_EPS_FOR_PERCENT:
        raise NotMeaningfulError(
            f"Standalone EPS of {dollars(standalone_eps)} is below the "
            f"{dollars(_MIN_EPS_FOR_PERCENT)} floor this engine will express a "
            "percentage against. Dividing by a base that close to zero produces a "
            "figure that moves with the denominator rather than with the deal. Read "
            "the cents per share instead."
        )
    return accretion_dollars / standalone_eps


def _interest_stopped(
    tgt_fin: Financials, cons: Consideration, rate: float | None
) -> float:
    """Pre-tax interest the target no longer pays on the borrowings repaid at close.

    Its filed interest expense, pro rata to the share of its borrowings repaid, so
    the coupon on anything left outstanding stays where it was. Where the offer
    converts the notes and ``rate``, their own, is given, their interest comes out
    of the filed figure first, and the repaid borrowings carry their share of the
    rest among the borrowings that are not notes. An expense concept is read by
    its size, since Disney, for one, files InterestExpense with a minus sign. A
    net interest figure is refused: it is the coupon less what the cash earns.
    """
    if not cons.target_debt_repaid:
        return 0.0
    if tgt_fin.interest_is_net:
        raise MissingDataError(
            "target interest expense",
            ticker=tgt_fin.ticker,
            hint=(
                "the target files only net interest, "
                f"{tgt_fin.provenance['interest expense'].tag}, which is its coupon "
                "less what its cash earns, so the interest that stops when its "
                "borrowings are repaid cannot be read from it"
            ),
        )
    if tgt_fin.interest_expense is None:
        raise MissingDataError(
            "target interest expense",
            ticker=tgt_fin.ticker,
            hint=(
                "repaying the target's borrowings at close stops its interest on them, "
                "and without its interest expense that saving cannot be formed. "
                "Charging the new debt without it would count the borrowing twice"
            ),
        )
    filed = abs(tgt_fin.interest_expense)
    borrowings = tgt_fin.total_debt_ex_leases
    if cons.convertible_converted and rate is not None:
        filed -= min(cons.convertible_converted * rate, filed)
        borrowings -= cons.convertible_converted
    share = min(cons.target_debt_repaid / borrowings, 1.0) if borrowings > 0 else 0.0
    return filed * share


def _converted_interest(
    tgt_fin: Financials, cons: Consideration, rate: float | None
) -> tuple[float, str]:
    """Pre-tax interest the notes the offer converts stop charging, and a note on it.

    The notes leave at close as shares the price has bought, and the interest
    they charged leaves with them, but the target's filed net income paid it.
    ``rate``, their effective rate from the notes footnote, fixes it, up to the
    interest expense the target filed: the walk starts from filed earnings, which
    never paid more. Without it their part of the filed interest expense is taken
    pro rata to the borrowings, as the part repaid borrowings carried is. A target
    that files no interest expense, or only net interest, which is its coupon
    less what its cash earns, leaves no part to take, and the note says nothing
    comes back.
    """
    converted = cons.convertible_converted
    if not converted:
        return 0.0, ""
    head = (
        f"{tgt_fin.ticker}'s {converted:,.0f}mm of convertible notes convert at the "
        f"{dollars(cons.offer_price)} offer"
    )
    setting = "merger.target_convertible_interest_rate"
    net_only = tgt_fin.interest_is_net
    filed = (
        None
        if net_only or tgt_fin.interest_expense is None
        else abs(tgt_fin.interest_expense)
    )
    if rate is not None:
        own = converted * rate
        if not own:
            return 0.0, (
                f"{head}, and {setting} sets their interest at zero, so nothing is "
                "added back."
            )
        if filed is not None and own > filed:
            return filed, (
                f"{head}, and {setting} puts their interest at {own:,.1f}mm a year, "
                f"{rate:.2%} of them, but {tgt_fin.ticker} filed only {filed:,.1f}mm "
                "of interest expense. The walk starts from its filed earnings, which "
                f"never paid the rest, so the {filed:,.1f}mm is added back after tax."
            )
        return own, (
            f"{head}, so the {own:,.1f}mm a year of interest they charged, "
            f"{rate:.2%} of them in {setting}, stops with them. The walk adds it back "
            "after tax."
        )
    if filed is None:
        why = (
            "files only net interest, its coupon less what its cash earns, so the "
            "notes' part of it cannot be read"
            if net_only
            else "files no interest expense to take the notes' part of"
        )
        return 0.0, (
            f"{head} and stop charging interest, but {tgt_fin.ticker} {why}, so none "
            f"is added back. {setting} takes their effective rate from the notes "
            "footnote and adds it."
        )
    share = min(converted / tgt_fin.total_debt_ex_leases, 1.0)
    if share >= 1.0:
        return filed, (
            f"{head}, and they are all of its borrowings, so the {filed:,.1f}mm of "
            "interest expense it filed stops with them. The walk adds it back after "
            "tax."
        )
    return filed * share, (
        f"{head} and stop charging interest. They are {share:.0%} of its borrowings, "
        f"so they are taken to have charged {filed * share:,.1f}mm of the "
        f"{filed:,.1f}mm of interest expense it filed, pro rata, as borrowings "
        "repaid at close are, and the walk adds that back after tax. That overstates "
        "it where the notes carry a lower rate than the rest, as convertible notes "
        f"usually do: {setting} takes their effective rate from the notes footnote "
        "instead."
    )


def _run_accretion(
    acq_fin: Financials,
    tgt_fin: Financials,
    cons: Consideration,
    assumptions: Assumptions,
    tax_rate: float,
) -> AccretionResult:
    m = assumptions.merger
    syn = m.synergies
    notes: list[str] = []
    after_tax = 1.0 - tax_rate

    if acq_fin.diluted_shares <= 0:
        raise MissingDataError(
            "acquirer diluted shares",
            ticker=acq_fin.ticker,
            hint="EPS cannot be formed without a share count",
        )
    if m.financing_fees and m.financing_fee_amort_years <= 0:
        raise ConfigError(
            "merger.financing_fee_amort_years must be positive when financing fees "
            "are charged; the fees are capitalised and written off over the life of "
            "the facility"
        )
    if m.include_intangible_amortization and m.intangible_life_years <= 0:
        raise ConfigError(
            "merger.intangible_life_years must be positive when intangible "
            "amortisation is switched on"
        )

    synergy_pretax = (syn.pretax_cost_synergies + syn.pretax_revenue_synergies)
    synergy_after_tax = synergy_pretax * syn.phase_in_year_one * after_tax
    interest_new_debt = cons.new_debt * m.cost_of_new_debt * after_tax
    interest_foregone = cons.cash_used * m.foregone_cash_yield * after_tax
    financing_amort = (
        (m.financing_fees / m.financing_fee_amort_years) * after_tax
        if m.financing_fees
        else 0.0
    )
    intangible_amort = (
        (m.intangible_step_up / m.intangible_life_years) * after_tax
        if m.include_intangible_amortization
        else 0.0
    )
    rate = m.target_convertible_interest_rate
    interest_stopped = _interest_stopped(tgt_fin, cons, rate) * after_tax
    converted_interest, converted_note = _converted_interest(tgt_fin, cons, rate)

    components: list[tuple[str, float]] = [
        (
            f"{acq_fin.ticker} {acq_fin.common_earnings_name} (standalone)",
            acq_fin.common_earnings,
        ),
        (f"+ {tgt_fin.ticker} {tgt_fin.common_earnings_name}", tgt_fin.common_earnings),
        ("+ After-tax synergies", synergy_after_tax),
        ("- After-tax interest on new debt", _charge(interest_new_debt)),
        ("- After-tax interest foregone on cash used", _charge(interest_foregone)),
        ("- After-tax financing fee amortisation", _charge(financing_amort)),
        ("- After-tax intangible amortisation", _charge(intangible_amort)),
    ]
    if cons.target_debt_repaid:
        # The new debt above already carries the repayment; this is the interest
        # the target's own net income was paying on it.
        components.append(
            (f"+ After-tax {tgt_fin.ticker} interest no longer paid", interest_stopped)
        )
    if cons.convertible_converted:
        # The price bought the notes' shares; the interest they charged the
        # target's net income goes with them.
        components.append(
            (
                f"+ After-tax {tgt_fin.ticker} interest on converted notes",
                converted_interest * after_tax,
            )
        )
    pro_forma_net_income = sum(v for _, v in components)
    pro_forma_shares = acq_fin.diluted_shares + cons.new_shares_issued

    standalone_eps = acq_fin.common_earnings / acq_fin.diluted_shares
    pro_forma_eps = pro_forma_net_income / pro_forma_shares
    accretion_dollars = pro_forma_eps - standalone_eps
    try:
        accretion_pct: float | None = _accretion_percent(
            accretion_dollars, standalone_eps
        )
    except NotMeaningfulError as exc:
        accretion_pct = None
        notes.append(str(exc))

    if converted_note:
        notes.append(converted_note)
    if cons.refinancing_premium_paid:
        notes.append(
            f"The {cons.refinancing_premium_paid:,.0f}mm prepayment premium on the "
            "target's refinanced borrowings is paid at close and funded in sources and "
            "uses, and kept out of this walk with the deal fees: it is a loss on "
            "extinguishment booked once, at close, not a run-rate cost."
        )
    deal_fees = (
        f"Deal fees of {m.deal_fees:,.0f}mm are funded in sources and uses but are "
        "excluded from this walk."
        if m.deal_fees
        else "No deal fees are set; any would be funded in sources and uses but "
        "excluded from this walk."
    )
    notes.append(
        f"{deal_fees} They are incurred once at close, so charging them "
        "against run-rate earnings would understate the earnings the deal actually "
        "leaves behind. Financing fees are in the walk, amortised over "
        f"{m.financing_fee_amort_years} years, because they are a cost of carrying "
        "the debt rather than of doing the deal."
    )
    if synergy_pretax and syn.phase_in_year_one < 1.0:
        notes.append(
            f"{synergy_pretax:,.0f}mm of run-rate pre-tax synergies are phased in at "
            f"{syn.phase_in_year_one:.0%} in year one, so "
            f"{synergy_pretax * syn.phase_in_year_one:,.0f}mm is credited here."
        )
    if syn.cost_to_achieve:
        notes.append(
            f"The {syn.cost_to_achieve:,.0f}mm cost to achieve the synergies is kept "
            "out of this walk, as the deal fees are: it is spent once, and charging it "
            "against run-rate earnings would understate what the deal leaves behind. "
            + (
                "The purchase accounting roll-forward charges it over "
                f"{syn.cost_to_achieve_years} year"
                f"{'s' if syn.cost_to_achieve_years > 1 else ''} as an operating expense."
                if m.purchase_accounting.enabled
                else "With merger.purchase_accounting on, the roll-forward charges it "
                "year by year as an operating expense."
            )
        )
    if m.include_intangible_amortization:
        notes.append(
            f"Intangible step-up of {m.intangible_step_up:,.0f}mm is amortised over "
            f"{m.intangible_life_years} years. No deferred tax liability is set up "
            "against it and no goodwill is computed, so this is the EPS charge only, "
            "not purchase accounting."
        )
    else:
        notes.append(
            "Purchase-accounting step-up amortisation is off, so this is a cash EPS "
            "basis. That is how the street quotes it, and it is the convention that "
            "makes a stock deal and a cash deal comparable."
        )

    return AccretionResult(
        acquirer_eps_standalone=standalone_eps,
        pro_forma_eps=pro_forma_eps,
        accretion_dollars=accretion_dollars,
        accretion_pct=accretion_pct,
        pro_forma_net_income=pro_forma_net_income,
        pro_forma_shares=pro_forma_shares,
        breakeven_synergies=breakeven_synergies(
            standalone_eps=standalone_eps,
            pro_forma_shares=pro_forma_shares,
            net_income_before_synergies=pro_forma_net_income - synergy_after_tax,
            tax_rate=tax_rate,
            phase_in=syn.phase_in_year_one,
        ),
        components=components,
        notes=notes,
        net_income_name=_net_income_name(acq_fin, tgt_fin),
    )


# --------------------------------------------------------------------------- #
# contribution, sensitivity, checks
# --------------------------------------------------------------------------- #


def _net_income_name(acq_fin: Financials, tgt_fin: Financials) -> str:
    """What both sides' earnings are called together: to common where either's are."""
    either = tgt_fin if acq_fin.net_income_to_common is None else acq_fin
    return either.common_earnings_name


def _contribution(
    acq_fin: Financials, tgt_fin: Financials, notes: list[str]
) -> list[ContributionRow]:
    pairs: list[tuple[str, float | None, float | None]] = [
        ("Revenue", acq_fin.revenue, tgt_fin.revenue),
        ("EBITDA", acq_fin.ebitda, tgt_fin.ebitda),
        ("EBIT", acq_fin.ebit, tgt_fin.ebit),
        (
            _net_income_name(acq_fin, tgt_fin).capitalize(),
            acq_fin.common_earnings,
            tgt_fin.common_earnings,
        ),
    ]
    rows: list[ContributionRow] = []
    negative: list[str] = []
    for metric, a, t in pairs:
        if a is None or t is None:
            notes.append(
                f"{metric} contribution is not shown: one side does not report the "
                "components for it, and a share of a combined figure that is missing "
                "half its input would be a made-up number."
            )
            continue
        combined = a + t
        if combined == 0:
            rows.append(ContributionRow(metric, a, t, None, None))
            continue
        # A share of a combined negative figure is not a contribution. Two
        # loss-makers produce shares that sum to one and rank the larger loss as
        # the larger contributor, which reverses the meaning of the exercise. The
        # amounts are still shown; only the percentages are withheld.
        if a < 0 or t < 0:
            negative.append(metric)
            rows.append(ContributionRow(metric, a, t, None, None))
            continue
        rows.append(ContributionRow(metric, a, t, a / combined, t / combined))
    if negative:
        notes.append(
            "Contribution shares for "
            + listed([m if m.isupper() else m.lower() for m in negative])
            + " are withheld because one side is negative. Dividing by a combined "
            "figure that a loss has pulled toward zero produces shares above 100% on "
            "one side and below zero on the other, and ranks the larger loss as the "
            "larger contributor. The amounts are shown; read those."
        )
    return rows


def accretion_sensitivity(
    acq_fin: Financials,
    tgt_fin: Financials,
    acq_price: float,
    tgt_price: float,
    assumptions: Assumptions,
    tax_rate: float,
    *,
    premium_step: float = 0.05,
    stock_steps: tuple[float, ...] = (0.0, 0.25, 0.50, 0.75, 1.0),
) -> pd.DataFrame:
    """Accretion across offer premium by stock mix, five by five.

    The two axes are the only terms a buyer really negotiates: how much it pays
    and what it pays with. Everything else, synergies included, is held at the
    configured level so the grid isolates deal terms.

    Grid spacing is a display choice rather than a valuation assumption, so it is
    a function argument and not an entry in the assumptions file. Premium steps
    are centred on the deal as configured and are not floored at zero: a cell
    below the unaffected price is a discount, and it is labelled as one.

    The target is re-bridged at each cell's own offer price, so a convertible is
    carried as equity in a cell whose offer clears its conversion price and as
    debt in a cell whose offer does not; straight debt assumed does not move
    with the premium.

    Values are percent accretion where standalone EPS is a base worth dividing
    by, and cents per share otherwise, on the same test ``_accretion_percent``
    applies to the headline figure so the grid and the headline never disagree
    about the unit. ``.attrs["unit"]`` and ``.attrs["label"]`` say which.
    """
    base_premium = _offer_price(tgt_price, assumptions) / tgt_price - 1.0
    premiums = [base_premium + k * premium_step for k in (-2, -1, 0, 1, 2)]
    standalone_eps = acq_fin.common_earnings / acq_fin.diluted_shares
    in_percent = standalone_eps >= _MIN_EPS_FOR_PERCENT

    data: list[list[float]] = []
    for prem in premiums:
        row: list[float] = []
        for stock in stock_steps:
            cell_merger = assumptions.merger.model_copy(
                update={
                    "offer_price_per_share": None,
                    "offer_premium": prem,
                    "pct_cash": 1.0 - stock,
                }
            )
            cell = assumptions.model_copy(update={"merger": cell_merger})
            # The target is re-bridged at each cell's offer price, so a
            # convertible that crosses into the money at a higher premium is
            # treated accordingly in that cell.
            cons = build_consideration(acq_fin, tgt_fin, acq_price, tgt_price, cell)
            res = _run_accretion(acq_fin, tgt_fin, cons, cell, tax_rate)
            # Percent or cents, either way a number times a hundred: the label
            # says "%", so 0.176 of standalone EPS prints as 17.6.
            row.append(
                res.accretion_dollars / standalone_eps * 100.0
                if in_percent
                else res.accretion_dollars * 100.0
            )
        data.append(row)

    frame = pd.DataFrame(
        data,
        index=[f"{p:.1%}" for p in premiums],
        columns=[f"{s:.0%} stock" for s in stock_steps],
    )
    frame.index.name = "Offer premium"
    frame.columns.name = "Stock consideration"
    frame.attrs["unit"] = "percent" if in_percent else "cents"
    frame.attrs["label"] = (
        "Accretion / (dilution), % of standalone EPS"
        if in_percent
        else "Accretion / (dilution), cents per share"
    )
    return frame


def _per_share_effect(amount: float) -> str:
    """Accretion or dilution as an amount the word gives the sign of.

    "accretion of $0.352 per share", "dilution of $1.719 per share": the
    rule-of-thumb check printed "+3.542" and "-1.719", signed in figures and
    without the unit.
    """
    if amount > 0:
        return f"accretion of {dollars(amount, 3)} per share"
    if amount < 0:
        return f"dilution of {dollars(-amount, 3)} per share"
    return "no change in EPS"


def _against_unaffected(price: float, cons: Consideration) -> str:
    """Where a price per share sits against the target's unaffected price.

    Above it is a premium and below it a discount, each with the article its
    figure is read with: "an 80.0% premium", "a 40.0% discount". A crossover
    below the unaffected price printed as "a -40.0% premium".
    """
    unaffected = cons.offer_price / (1.0 + cons.premium)
    change = price / unaffected - 1.0
    if round(change, 3) == 0:
        return "the unaffected price itself"
    kind = "premium" if change > 0 else "discount"
    return f"{with_article(f'{abs(change):,.1%}')} {kind} to the unaffected price"


def _rule_of_thumb_checks(
    acq_fin: Financials,
    tgt_fin: Financials,
    acq_bridge: EVBridge,
    cons: Consideration,
    assumptions: Assumptions,
    tax_rate: float,
    accretion_dollars: float,
) -> list[str]:
    """What you buy against what you pay with.

    Both yields are quoted after tax and so are directly comparable: the target's
    net income is already post-tax, and the cost of cash is taken down by the
    shield. The stock leg needs no tax adjustment at all, because paying in
    equity costs earnings, not interest.
    """
    m = assumptions.merger
    checks: list[str] = []

    acq_equity = acq_bridge.equity_value
    acq_ni = acq_fin.common_earnings
    tgt_ni = tgt_fin.common_earnings

    acq_yield = acq_ni / acq_equity if acq_ni > 0 and acq_equity > 0 else None
    tgt_yield = tgt_ni / cons.equity_purchase_price if tgt_ni > 0 else None

    # Borrowings repaid at close, and any premium on them, are funded too but buy
    # nothing, so they come out of the mix first, from the facility at the margin,
    # then from the cash.
    refinancing = cons.target_debt_repaid + cons.refinancing_premium_paid
    debt_for_deal = max(cons.new_debt - refinancing, 0.0)
    cash_for_deal = cons.cash_used - max(refinancing - cons.new_debt, 0.0)
    funded = debt_for_deal + cash_for_deal
    pretax_cash_cost = (
        (debt_for_deal * m.cost_of_new_debt + cash_for_deal * m.foregone_cash_yield)
        / funded
        if funded > 0
        else m.cost_of_new_debt
    )
    cash_cost = pretax_cash_cost * (1.0 - tax_rate)

    if acq_yield is None:
        checks.append(
            f"Stock-funded rule: does not apply. {acq_fin.ticker} earns "
            f"{acq_ni:,.0f}mm, so it has no earnings yield and no P/E to compare "
            "against the multiple it is paying. A loss-making acquirer paying in "
            "stock dilutes its loss per share whenever the target loses money too, "
            "and the rule of thumb has nothing to say about it."
        )
    elif tgt_yield is None:
        checks.append(
            f"Stock-funded rule: does not apply. {tgt_fin.ticker} earns {tgt_ni:,.0f}mm, "
            f"so the yield bought at the offer is negative. Against "
            f"{acq_fin.ticker}'s {acq_yield:.2%} the deal is dilutive on any stock "
            "mix until synergies turn the target's earnings positive."
        )
    else:
        # Accretive when the yield bought beats the yield given up by printing
        # shares, which is the acquirer's own. Equivalently when the acquirer's
        # multiple is above the multiple it pays, and the crossover is the offer
        # at which the two multiples meet.
        crossover_price = tgt_ni / (acq_yield * tgt_fin.diluted_shares)
        checks.append(
            f"Stock-funded rule: the offer buys {tgt_yield:.2%} "
            f"({cons.equity_purchase_price / tgt_ni:,.1f}x earnings) and is paid for "
            f"with {acq_fin.ticker} paper yielding {acq_yield:.2%} "
            f"({acq_equity / acq_ni:,.1f}x). A pure stock deal is "
            + ("accretive" if tgt_yield > acq_yield else "dilutive")
            + " before synergies. The two multiples meet at an offer of "
            f"{dollars(crossover_price)} per share, "
            f"{_against_unaffected(crossover_price, cons)}."
        )

    if tgt_yield is None:
        checks.append(
            "Cash-funded rule: does not apply. A negative earnings yield cannot be "
            f"compared with the {cash_cost:.2%} after-tax cost of the cash; the "
            "target has to earn something before borrowing to buy it can pay."
        )
    elif cash_cost <= 0:
        checks.append(
            "Cash-funded rule: the cash leg is assumed to cost nothing, so any "
            "positive earnings yield clears it and there is no crossover offer to "
            "quote. Set merger.cost_of_new_debt or merger.foregone_cash_yield to a "
            "real rate to make the comparison say anything."
        )
    else:
        crossover_price = tgt_ni / (cash_cost * tgt_fin.diluted_shares)
        checks.append(
            f"Cash-funded rule: the target yields {tgt_yield:.2%} at the offer "
            f"against an after-tax cost of cash of {cash_cost:.2%} "
            f"({pretax_cash_cost:.2%} pre-tax at "
            f"{with_article(f'{tax_rate:.0%}')} rate). A pure cash "
            "deal is "
            + ("accretive" if tgt_yield > cash_cost else "dilutive")
            + " before synergies. The crossover offer is "
            f"{dollars(crossover_price)} per share, "
            f"{_against_unaffected(crossover_price, cons)}."
        )

    if acq_yield is not None and tgt_yield is not None:
        blended = cons.pct_stock * acq_yield + cons.pct_cash * cash_cost
        predicted = tgt_yield > blended
        # The full calculation's terms the yields never see, past the three every
        # deal has.
        unseen = [
            words
            for words, present in (
                (
                    "the rate on the target's refinanced borrowings",
                    cons.target_debt_repaid,
                ),
                (
                    "the interest the target's converted notes stop charging",
                    _converted_interest(
                        tgt_fin, cons, m.target_convertible_interest_rate
                    )[0],
                ),
            )
            if present
        ]
        checks.append(
            f"At {cons.pct_cash:.0%} cash and {cons.pct_stock:.0%} stock the blended "
            f"cost of the consideration is {blended:.2%} against {tgt_yield:.2%} "
            "bought, so the rule predicts "
            + ("accretion" if predicted else "dilution")
            + f". The full calculation gives {_per_share_effect(accretion_dollars)}, "
            "which "
            + (
                "agrees."
                if predicted == (accretion_dollars > 0)
                else "disagrees. The difference is what the rule of thumb leaves "
                "out: after-tax synergies, financing fee amortisation and the yield "
                "given up on cash spent"
                + (f", and {listed(unseen)}." if unseen else ".")
            )
        )

    if cons.target_debt_repaid:
        rate = m.target_convertible_interest_rate
        own = _interest_stopped(tgt_fin, cons, rate) / cons.target_debt_repaid
        spread = (m.cost_of_new_debt - own) * cons.target_debt_repaid
        paid = cons.refinancing_premium_paid
        premium = ""
        if paid:
            premium = (
                f", on top of {with_article(f'{paid:,.0f}mm')} prepayment premium "
                "paid once at close"
            )
            if spread < 0:
                years = paid / -spread
                premium += f", which the lower rate takes {years:,.1f} years to earn back"
        checks.append(
            f"Refinancing {cons.target_debt_repaid:,.0f}mm of {tgt_fin.ticker} "
            f"borrowings moves them from the {own:.2%} they cost the target to the "
            f"facility's {m.cost_of_new_debt:.2%}, "
            + (
                f"{spread:,.0f}mm a year more before tax"
                if spread >= 0
                else f"{-spread:,.0f}mm a year less before tax"
            )
            + premium
            + ". Where a change-of-control clause forces the repayment, that is a "
            "cost of the deal; where the debt could have stayed, it is a choice."
        )

    return checks


# --------------------------------------------------------------------------- #
# purchase accounting
# --------------------------------------------------------------------------- #


def _target_book_equity(
    tgt_fin: Financials, notes: list[str], converted: float = 0.0
) -> float:
    """Book equity acquired, built from the balance sheet items this engine carries.

    Goodwill is the price paid less the book equity bought, so this figure sets
    the whole allocation. It is assembled rather than read, because ``Financials``
    carries the claims a valuation needs and not a full balance sheet, and the
    two places that bite are worth naming.

    Operating and finance lease liabilities are NOT deducted. ASC 842 books a
    right-of-use asset against the liability at inception and the two stay close
    for the life of the lease. Subtracting the liability while the matching asset
    is absent from this object would understate book equity by the whole lease
    balance, which for a company with a large office footprint is hundreds of
    millions of goodwill conjured out of an accounting entry.

    The current debt, convertible notes and lease liabilities inside current
    liabilities are taken back out of them, so a borrowing is deducted once, with
    total debt below, and a lease not at all. Where debt resolves only as a total
    its current leg cannot be told apart, current liabilities are taken whole,
    and the note says that much of the borrowing is deducted twice.

    Its securities and stakes outside current assets are in it, since the price
    buys them and the enterprise price is struck net of them.

    Non-current operating assets are absent for the same reason as the leases:
    property, existing goodwill and intangibles, and capitalised commissions are
    not carried here. That understates book equity, which overstates the excess,
    the write-up and the amortisation charge. The deal therefore looks more
    dilutive here than a full opening balance sheet would make it, not less.
    """
    missing = [
        label
        for label, value in (
            ("current assets", tgt_fin.current_assets),
            ("current liabilities", tgt_fin.current_liabilities),
        )
        if value is None
    ]
    if missing:
        raise MissingDataError(
            "target book equity",
            ticker=tgt_fin.ticker,
            hint=(
                "purchase accounting allocates the price paid less the book equity "
                "acquired, and " + " and ".join(missing) + " did not resolve from the "
                "filings, so that book equity cannot be formed. Allocating the entire "
                "purchase price to goodwill instead would be a made-up number, so the "
                "run stops here"
            ),
        )
    assert tgt_fin.current_assets is not None
    assert tgt_fin.current_liabilities is not None

    financing = tgt_fin.current_financing
    working = tgt_fin.current_assets - tgt_fin.current_liabilities + (financing or 0.0)
    # Notes the offer converts become equity at close, and the price paid buys
    # their shares, so deducting them as a liability too would count the claim
    # twice and push their principal into goodwill.
    borrowings = tgt_fin.total_debt_ex_leases - converted
    investments = tgt_fin.long_term_investments
    book = working + investments - borrowings - tgt_fin.nci - tgt_fin.preferred
    inside = (
        f", after taking back out the {financing:,.0f}mm of current debt and leases "
        "inside current liabilities so that a borrowing is deducted once and a lease "
        "not at all"
        if financing is not None
        else ". The current part of the debt cannot be told apart from a total, so "
        "it is inside current liabilities and deducted a second time with the "
        "borrowings"
    )
    kept = (
        f" The {converted:,.0f}mm of convertible notes the offer converts are not "
        "deducted, because the price buys their shares."
        if converted
        else ""
    )
    # Each claim with its amount, so the sentence adds up to the book equity it
    # opens with; a claim the target does not carry is not written as 0mm.
    deducted = [
        f"{amount:,.0f}mm of {claim}"
        for amount, claim in (
            (borrowings, "borrowings"),
            (tgt_fin.preferred, "preferred stock"),
            (tgt_fin.nci, "minority interest"),
        )
        if round(amount)
    ]
    held = (
        f" and {investments:,.0f}mm of long-term investments"
        if round(investments)
        else ""
    )
    less = (
        f" less {listed(deducted)}"
        if deducted
        else ", with no borrowings, preferred stock or minority interest to deduct"
    )
    notes.append(
        f"Book equity acquired of {book:,.0f}mm is working capital of "
        f"{working:,.0f}mm{held}{less}{inside}.{kept} Lease liabilities are left "
        "out because their right-of-use assets are not carried here and deducting "
        "one side alone would invent goodwill; non-current operating assets are "
        "missing for the same reason. Book equity is therefore understated and "
        "goodwill overstated, which makes the deal look more dilutive here, not less."
    )
    return book


# How a bargain purchase is carried, wherever the negative goodwill comes from:
# a price at or below book, or a carryforward worth more than the premium.
_BARGAIN_GAIN = (
    "is a bargain purchase gain taken to earnings at close once fair values have "
    "been reassessed. It is shown here as negative goodwill and is deliberately "
    "kept out of the pro forma income statement, because a one-time gain is not "
    "run-rate earnings."
)


def _opening_balance_sheet(
    tgt_fin: Financials,
    cons: Consideration,
    assumptions: Assumptions,
    tax_rate: float,
    notes: list[str],
    leases_in_debt: float = 0.0,
) -> OpeningBalanceSheet:
    """Allocate the price paid: intangibles first, deferred tax on them, goodwill last.

    The deferred tax liability is the step most models miss. A stock deal is a
    carryover-basis transaction, so the intangibles are written up for book and
    not for tax. The difference reverses over the life of the asset at the
    acquirer's rate, and the liability that represents it is assumed at close, so
    it lifts goodwill rather than reducing it.

    The target's own carryforward is the opposite case: an identifiable asset
    acquired, booked at the tax it will save. Section 382 slows its use but does
    not shrink it, since post-2017 losses do not expire and deferred tax is not
    discounted, so it is the whole balance at the rate; a zero cap means it is
    never used, and nothing is booked. It takes goodwill down.

    ``leases_in_debt`` is the part of the target's bridge debt that is leases,
    finance leases and any operating leases capitalised, which no repayment at
    close touches.
    """
    pa = assumptions.merger.purchase_accounting

    price = cons.equity_purchase_price
    book = _target_book_equity(tgt_fin, notes, cons.convertible_converted)
    excess = price - book
    dta = (
        tax_rate * pa.target_carryforward
        if pa.target_carryforward and (pa.long_term_tax_exempt_rate or 0.0) > 0
        else 0.0
    )

    if excess <= 0:
        # A price below book is a bargain purchase. ASC 805 requires the buyer to
        # reassess the fair values and then take the remaining difference to
        # earnings immediately rather than carry negative goodwill. Nothing is
        # written up and nothing is amortised; the gain is not run through the
        # pro forma below, so it is flagged instead of being quietly booked.
        intangibles = 0.0
        dtl = 0.0
        goodwill = excess - dta
        notes.append(
            f"The offer of {price:,.0f}mm is at or below the {book:,.0f}mm of book "
            "equity acquired, so there is nothing to write up. Under ASC 805 the "
            f"difference of {-goodwill:,.0f}mm"
            + (", the deferred tax asset on the target's carryforward included," if dta else "")
            + " "
            + _BARGAIN_GAIN
        )
    else:
        intangibles = pa.intangible_pct_of_excess * excess
        dtl = intangibles * tax_rate
        goodwill = excess - intangibles + dtl - dta

    haircut = pa.deferred_revenue_haircut * tgt_fin.deferred_revenue
    refinanced = cons.target_total_debt

    opening = OpeningBalanceSheet(
        equity_purchase_price=price,
        target_book_equity=book,
        excess_purchase_price=excess,
        intangibles_created=intangibles,
        goodwill_created=goodwill,
        deferred_tax_liability=dtl,
        deferred_revenue_haircut=haircut,
        target_debt_refinanced=refinanced,
        target_current_financing=tgt_fin.current_financing,
        deferred_tax_asset=dta,
    )

    # The allocation is an identity. A residual here means the deferred tax was
    # signed the wrong way, which is the failure this construction exists to avoid.
    reconciled = book + intangibles + goodwill - dtl + dta
    assert abs(reconciled - price) <= _BALANCE_TOLERANCE * max(1.0, abs(price)), (
        f"opening balance sheet does not reconcile: assets acquired of "
        f"{reconciled:,.6f}mm against consideration of {price:,.6f}mm"
    )

    # Below book nothing is written up, and the note above says so. Negative
    # goodwill is a gain the notes give as one, not a residual waiting on an
    # impairment test.
    if excess > 0:
        notes.append(
            f"Intangibles of {intangibles:,.0f}mm are written up against a deferred "
            f"tax liability of {dtl:,.0f}mm at {tax_rate:.0%}, because a stock deal "
            "carries over the seller's tax basis. "
            + (
                f"Goodwill of {goodwill:,.0f}mm is the residual and includes that "
                "liability. Goodwill is not amortised under ASC 350, so it never "
                "touches EPS until an impairment takes it all at once; the intangibles "
                f"are amortised over {pa.intangible_life_years} years and touch EPS "
                "every quarter."
                if goodwill > 0
                else f"They are amortised over {pa.intangible_life_years} years and "
                "touch EPS every quarter."
            )
        )
    if dta:
        line = (
            f"The target's {pa.target_carryforward:,.0f}mm carryforward is booked as a "
            f"deferred tax asset of {dta:,.0f}mm at {tax_rate:.0%}, which takes goodwill "
            "down by as much. Section 382 slows its use but does not shrink it: "
            "post-2017 losses do not expire, and deferred tax is not discounted."
        )
        # Above book, an asset worth more than the premium left after the
        # intangibles is a bargain purchase as surely as a price below book.
        if excess > 0 and goodwill < 0:
            line += (
                f" The asset is {-goodwill:,.0f}mm more than the "
                f"{goodwill + dta:,.0f}mm of the price left after book equity and the "
                "intangibles net of their deferred tax. Under ASC 805 the "
                f"{-goodwill:,.0f}mm " + _BARGAIN_GAIN
            )
        notes.append(line)
    notes.append(
        f"Deferred revenue of {tgt_fin.deferred_revenue:,.0f}mm is written down by "
        f"{pa.deferred_revenue_haircut:.0%} to {haircut:,.0f}mm of fair value "
        "adjustment. The write-down is shown as a memo rather than inside the "
        "allocation above: a full fair value exercise would add it to identifiable "
        "net assets and take the same amount back out of goodwill, which nets to "
        "nothing for EPS. Its earnings effect, which does not net to nothing, is "
        "charged against year-one revenue below."
    )
    if cons.target_debt_repaid:
        left = refinanced - cons.target_debt_repaid
        notes.append(
            f"{cons.target_debt_repaid:,.0f}mm of target borrowings are repaid at close, "
            "as merger.refinance_target_debt has it, and funded with the cash "
            "consideration in sources and uses. The target's interest on them comes out "
            "of the non-operating line and the facility charges for them instead."
            + (
                f" The {cons.refinancing_premium_paid:,.0f}mm prepayment premium on them "
                "is a loss on extinguishment, expensed at close rather than allocated, so "
                "it touches neither book equity nor goodwill."
                if cons.refinancing_premium_paid
                else ""
            )
            + (
                f" The other {left:,.0f}mm of the target's debt, its leases counted as "
                "debt and anything the bridge does not treat as borrowing, stays in "
                "place."
                if left > 0.5
                else ""
            )
        )
    elif round(refinanced - leases_in_debt):
        # Leases the bridge counts as debt are not borrowings: the switch that
        # repays the borrowings leaves them, so they are named apart.
        notes.append(
            f"{refinanced - leases_in_debt:,.0f}mm of target borrowings are assumed at "
            "close and carried on unchanged terms, so their interest stays inside the "
            "non-operating line and no funding for them appears in sources and uses. "
            "Where a change of control clause forces repayment instead, "
            "merger.refinance_target_debt repays them at close and funds them with "
            "the facility."
            + (
                f" The {leases_in_debt:,.0f}mm of leases counted as debt stay in place "
                "either way."
                if round(leases_in_debt)
                else ""
            )
        )
    elif round(refinanced):
        notes.append(
            f"The target's {refinanced:,.0f}mm of debt is all leases, assumed at close "
            "on their own terms, so their interest stays inside the non-operating "
            "line and no funding for them appears in sources and uses. "
            "merger.refinance_target_debt repays borrowings only, so it would leave "
            "them in place."
        )
    if assumptions.tax.use_effective_rate:
        notes.append(
            "The deferred tax liability is measured at the same rate the rest of this "
            "module uses, which tax.use_effective_rate has set to the acquirer's filed "
            "effective rate. ASC 740 measures deferred tax at the enacted statutory "
            "rate expected when the difference reverses, not at an effective rate that "
            "carries discrete items. The figures here stay internally consistent, so "
            "the liability still unwinds to exactly zero over the life of the asset, "
            "but the opening balance is not the one the auditors would book."
        )
    return opening


@dataclass(frozen=True)
class _Basis:
    """What the roll-forward starts from and holds flat: USD millions, and shares
    of revenue where the name ends in ``pct``.

    ``nonoperating`` is combined pre-tax income less combined EBIT, which is net
    interest expense, interest income on the cash both companies hold, and
    anything else below the operating line, less the interest the deal stops. It
    is carried as one flat dollar figure rather than grown with revenue, because
    none of it scales with sales: a coupon is fixed by the indenture and interest
    income is fixed by the cash balance. For a software company with several
    billion earning five percent it is a large positive number, and dropping it
    would understate pro forma EPS badly enough to change the answer.

    ``nwc_pct`` is None where ``unread`` names a company whose balance sheet does
    not give its working capital.

    ``ahead_of_common`` is what the two net incomes owe before the common holders,
    preferred dividends above all. It comes out of EPS and not out of the cash flow,
    which is struck before any dividend.
    """

    revenue: float
    ebitda_margin: float
    da_pct: float
    capex_pct: float
    nonoperating: float
    nwc_pct: float | None
    unread: list[str]
    ahead_of_common: float


def _ahead_of_common(fin: Financials) -> float:
    return fin.net_income - fin.common_earnings


def _pro_forma_basis(
    acq_fin: Financials, tgt_fin: Financials, cons: Consideration, coupon: float | None
) -> _Basis:
    """The two companies' trailing twelve months added up, as the deal leaves them.

    ``coupon`` is the rate on the target's convertible notes, for the interest
    that stops where the offer converts them.
    """
    missing = [
        label
        for label, value in (
            (f"{acq_fin.ticker} D&A", acq_fin.da),
            (f"{tgt_fin.ticker} D&A", tgt_fin.da),
            (f"{acq_fin.ticker} capital expenditure", acq_fin.capex),
            (f"{tgt_fin.ticker} capital expenditure", tgt_fin.capex),
            (f"{acq_fin.ticker} pre-tax income", acq_fin.pretax_income),
            (f"{tgt_fin.ticker} pre-tax income", tgt_fin.pretax_income),
        )
        if value is None
    ]
    if missing:
        raise MissingDataError(
            "pro forma income statement",
            hint=(
                "a multi-year pro forma needs D&A to split EBITDA from EBIT, capital "
                "expenditure to form the cash flow that repays the debt, and pre-tax "
                "income to locate the non-operating line. Missing: "
                + ", ".join(missing)
            ),
        )
    assert acq_fin.da is not None and tgt_fin.da is not None
    assert acq_fin.capex is not None and tgt_fin.capex is not None
    assert acq_fin.pretax_income is not None and tgt_fin.pretax_income is not None

    revenue = acq_fin.revenue + tgt_fin.revenue
    if revenue <= 0:
        raise NotMeaningfulError(
            "combined revenue is not positive, so margins held flat against it would "
            "project nothing"
        )
    ebitda = (acq_fin.ebit + acq_fin.da) + (tgt_fin.ebit + tgt_fin.da)
    ebit = acq_fin.ebit + tgt_fin.ebit
    nonoperating = (acq_fin.pretax_income - acq_fin.ebit) + (
        tgt_fin.pretax_income - tgt_fin.ebit
    )
    # The target's interest on borrowings repaid at close, and on notes the offer
    # converts, is inside that line. The acquisition facility charges for the
    # borrowings instead, and the notes are gone.
    nonoperating += _interest_stopped(tgt_fin, cons, coupon)
    nonoperating += _converted_interest(tgt_fin, cons, coupon)[0]
    held = [f.operating_working_capital for f in (acq_fin, tgt_fin)]
    unread = [f.ticker for f, nwc in zip((acq_fin, tgt_fin), held) if nwc is None]
    return _Basis(
        revenue=revenue,
        ebitda_margin=ebitda / revenue,
        da_pct=ebitda / revenue - ebit / revenue,
        capex_pct=(acq_fin.capex + tgt_fin.capex) / revenue,
        nonoperating=nonoperating,
        nwc_pct=None if unread else sum(held) / revenue,
        unread=unread,
        ahead_of_common=_ahead_of_common(acq_fin) + _ahead_of_common(tgt_fin),
    )


def _roll_forward(
    basis: _Basis,
    opening: OpeningBalanceSheet,
    cons: Consideration,
    shares: float,
    assumptions: Assumptions,
    tax_rate: float,
) -> list[ProFormaYear]:
    """The combined company year by year, each sweep lowering the next year's interest.

    **Revenue grows, margins do not.** The top line compounds at
    ``dcf.revenue_growth_start`` and the EBITDA and EBIT margins, the capital
    intensity and the non-operating line are all held where the trailing twelve
    months put them. That is a deliberate simplification and it is a generous one
    for an acquirer buying a faster-growing, lower-margin target, because the
    blended margin is held at a mix that the growth itself keeps shifting. The
    DCF fades its growth rate; nothing here does.

    **Taxes.** The combined pre-tax result is taxed at one rate, the acquirer's,
    which is what a pro forma income statement does and what the rest of this
    module assumes. Where either filer's reported effective rate differs from
    that rate, year one here will not reproduce the headline walk exactly, since
    the walk starts from reported net income and this starts from revenue. No
    loss carryforwards are tracked for EPS, so a pro forma loss books a full tax
    benefit at the marginal rate, as GAAP does where the deferred tax asset is
    expected to be realised. The sweep below runs on the tax actually paid.

    **The sweep.** Free cash flow is pre-tax income less the tax actually paid,
    plus the intangible amortisation, plus existing D&A, less capital
    expenditure. The tax paid is on taxable income, which adds back the step-up
    amortisation because a stock deal carries the target's tax basis over. A
    loss year pays nothing and its loss joins a carryforward that shelters later
    years up to ``dcf.nol.annual_limitation_pct``, by the rule the DCF uses. The
    acquirer's own carryforward at close joins it uncapped. The target's is
    used first, being older, and no faster than its section 382 cap: the equity
    purchase price times the long-term tax-exempt rate, with any cap a year
    leaves unused carried to the next. In a
    profitable year with no carryforward this is net income plus the after-tax
    amortisation, since the deferred tax benefit inside net income is not cash.
    Working capital is held at the share of revenue the two balance sheets carry
    together, with current debt and leases taken out, like every other ratio
    here, and its change comes out of the cash flow. It is struck on revenue
    before the deferred revenue haircut, which writes down a liability for cash
    collected before close and moves no cash. A configured share of the cash
    flow repays the acquisition facility at the end of each year, and the next
    year's interest is charged on what is left.
    """
    m = assumptions.merger
    pa = m.purchase_accounting
    syn = m.synergies
    growth = assumptions.dcf.revenue_growth_start
    limit = assumptions.dcf.nol.annual_limitation_pct
    synergy_pretax = syn.pretax_cost_synergies + syn.pretax_revenue_synergies
    annual_amortisation = opening.intangibles_created / pa.intangible_life_years
    # The yield given up on cash spent at close is permanent: the cash is gone,
    # so it is charged in every projected year, not only in year one.
    foregone = cons.cash_used * m.foregone_cash_yield
    fee_amortisation = (
        m.financing_fees / m.financing_fee_amort_years if m.financing_fees else 0.0
    )
    nwc_pct = basis.nwc_pct or 0.0

    years: list[ProFormaYear] = []
    debt = cons.new_debt
    # The deal is the target's ownership change and not the acquirer's, so only
    # the target's balance is capped, at the price paid times the IRS rate.
    carryforward = pa.acquirer_carryforward or 0.0
    capped = pa.target_carryforward or 0.0
    cap = opening.equity_purchase_price * (pa.long_term_tax_exempt_rate or 0.0)
    cap_unused = 0.0
    working_before = basis.revenue * nwc_pct
    for y in range(1, pa.projection_years + 1):
        undisturbed = basis.revenue * (1.0 + growth) ** (y - 1)
        revenue = undisturbed - (opening.deferred_revenue_haircut if y == 1 else 0.0)
        synergy = synergy_pretax * (syn.phase_in_year_one if y == 1 else 1.0)
        amortisation = annual_amortisation if y <= pa.intangible_life_years else 0.0
        # An operating expense under GAAP, so it comes out of EBITDA, and a
        # deductible one, so the cash taxes below see it.
        achieve = (
            syn.cost_to_achieve / syn.cost_to_achieve_years
            if y <= syn.cost_to_achieve_years
            else 0.0
        )

        # Applying the margin to revenue already net of the haircut takes the
        # margin on the destroyed revenue out of EBITDA with it. The blended
        # margin is the mild version of that charge: deferred revenue is written
        # down to cost plus a normal margin, so what the haircut actually removes
        # is close to a full-margin dollar of the target's revenue.
        ebitda = revenue * basis.ebitda_margin + synergy - achieve
        da = revenue * basis.da_pct
        ebit = ebitda - da - amortisation
        interest = debt * m.cost_of_new_debt
        fee = fee_amortisation if y <= m.financing_fee_amort_years else 0.0

        pretax = ebit + basis.nonoperating - foregone - fee - interest
        taxes = pretax * tax_rate
        net_income = pretax - taxes
        to_common = net_income - basis.ahead_of_common

        taxable = pretax + amortisation
        used, carryforward, capped, cap_unused = (
            float(x)
            for x in _shelter(taxable, carryforward, capped, cap_unused, limit, cap)
        )
        cash_taxes = tax_rate * max(taxable - used, 0.0)
        working = undisturbed * nwc_pct
        change_in_working_capital = working - working_before
        working_before = working
        # The financing fees were paid at close, out of the sources and uses, so
        # their amortisation is a book charge here and goes back in, as the
        # intangible amortisation does; its tax deduction stays in the taxes.
        cash_flow = (
            pretax
            - cash_taxes
            + amortisation
            + fee
            + da
            - revenue * basis.capex_pct
            - change_in_working_capital
        )
        repaid = min(max(cash_flow, 0.0) * pa.debt_repayment_pct_of_fcf, debt)
        debt -= repaid

        years.append(
            ProFormaYear(
                year=y,
                revenue=revenue,
                ebitda=ebitda,
                intangible_amortisation=amortisation,
                ebit=ebit,
                interest=interest,
                pretax_income=pretax,
                taxes=taxes,
                net_income=net_income,
                shares=shares,
                eps=to_common / shares,
                debt_balance=debt,
                cash_flow=cash_flow,
                debt_repaid=repaid,
                cash_taxes=cash_taxes,
                carryforward=carryforward + capped,
                change_in_working_capital=change_in_working_capital,
                capped_carryforward=capped,
                cost_to_achieve=achieve,
                net_income_to_common=to_common if basis.ahead_of_common else None,
            )
        )
    return years


def _accretion_path(
    acq_fin: Financials,
    years: list[ProFormaYear],
    growth: float,
    tax_rate: float,
    in_percent: bool,
) -> list[tuple[int, float, float | None]]:
    """Pro forma EPS less the acquirer's own, in dollars and in percent, by year.

    The acquirer standalone runs on identical conventions: same growth, same flat
    margins, same single tax rate. Only that way is the difference between the two
    paths the deal rather than the bookkeeping. At year one it reproduces reported
    EPS whenever the filed effective rate equals the rate in use.
    """
    nonoperating = acq_fin.pretax_income - acq_fin.ebit
    ahead = _ahead_of_common(acq_fin)
    path: list[tuple[int, float, float | None]] = []
    for y in years:
        revenue = acq_fin.revenue * (1.0 + growth) ** (y.year - 1)
        pretax = revenue * acq_fin.ebit_margin + nonoperating
        standalone = (pretax * (1.0 - tax_rate) - ahead) / acq_fin.diluted_shares
        amount = y.eps - standalone
        divides = in_percent and standalone >= _MIN_EPS_FOR_PERCENT
        path.append((y.year, amount, amount / standalone if divides else None))
    return path


def _idle_cash_note(years: list[ProFormaYear]) -> str | None:
    """Which way holding interest income flat errs, and on how much cash."""
    kept = sum(y.cash_flow - y.debt_repaid for y in years)
    if round(kept) == 0:
        return None
    if kept > 0:
        return (
            f"The sweep leaves {kept:,.0f}mm of free cash flow in the bank over the "
            "horizon, earning nothing in this model. That understates later years by "
            "the interest it would earn. Kept or swept, it lowers net debt by as much."
        )
    return (
        f"The horizon spends {-kept:,.0f}mm more cash than it brings in, sweep "
        "included, and drawing it down costs nothing in this model. That overstates "
        "later years by the interest that cash was earning, or by the cost of "
        "borrowing it."
    )


def _unit_note(
    accretion_by_year: list[tuple[int, float, float | None]], standalone_eps: float
) -> str:
    """The units the yearly accretion is quoted in, and the years that have only one."""
    if standalone_eps < _MIN_EPS_FOR_PERCENT:
        return (
            "Accretion by year is quoted in dollars per share only. Standalone EPS of "
            f"{dollars(standalone_eps)} is not a base worth dividing by, on the same "
            "test the headline figure applies, so no percentage is shown for any year."
        )
    blank = [str(year) for year, _, pct in accretion_by_year if pct is None]
    return (
        "Accretion by year is quoted in both dollars per share and percent of "
        "standalone EPS"
        + (
            f", except in year{'s' if len(blank) > 1 else ''} {listed(blank)}, where "
            f"standalone EPS is below the {dollars(_MIN_EPS_FOR_PERCENT)} a percentage "
            "needs"
            if blank
            else ""
        )
        + "."
    )


def _roll_forward_notes(
    basis: _Basis,
    opening: OpeningBalanceSheet,
    years: list[ProFormaYear],
    accretion_by_year: list[tuple[int, float, float | None]],
    assumptions: Assumptions,
    standalone_eps: float,
) -> list[str]:
    """What the projected years assume, and what each assumption leaves out."""
    m = assumptions.merger
    pa = m.purchase_accounting
    syn = m.synergies
    notes = [
        f"Revenue compounds at {assumptions.dcf.revenue_growth_start:.1%}, the DCF's "
        "year-one growth rate, with every margin, the capital intensity and the "
        "non-operating line held where the trailing twelve months put them. Year one "
        "carries no growth, so it covers the same period as the year-one screen and "
        "the two are comparable. No fade and no buyback: the only capital action "
        "modelled after close is the debt sweep."
    ]
    beyond = syn.cost_to_achieve_years - pa.projection_years
    if syn.cost_to_achieve and beyond > 0:
        notes.append(
            f"The cost to achieve is spread over {syn.cost_to_achieve_years} years and "
            f"the roll-forward runs {pa.projection_years}, so "
            f"{syn.cost_to_achieve * beyond / syn.cost_to_achieve_years:,.0f}mm of it "
            "falls after the horizon and is not charged here."
        )
    if basis.nwc_pct is None:
        notes.append(
            "Working capital does not move in the sweep, because "
            + " and ".join(basis.unread)
            + "'s cannot be read: current assets or liabilities are not tagged, or "
            "debt resolves only as a total and its current part cannot be taken "
            "out."
        )
    else:
        notes.append(
            f"Working capital is held at {basis.nwc_pct:.1%} of revenue, what the two "
            "balance sheets carry together with current debt and leases taken out, "
            "so growth "
            + ("releases cash into" if basis.nwc_pct < 0 else "takes cash out of")
            + " the sweep. It is struck on revenue before the deferred revenue "
            "haircut, which moves no cash."
        )
    idle = _idle_cash_note(years)
    if idle is not None:
        notes.append(idle)
    notes.append(
        "The combined pre-tax result is taxed at one rate throughout, so year one "
        "here will not tie exactly to the headline walk unless both filers' reported "
        "effective rates equal that rate. The walk starts from reported net income; "
        "this starts from revenue."
    )
    notes.append(_unit_note(accretion_by_year, standalone_eps))
    if m.include_intangible_amortization:
        notes.append(
            f"merger.intangible_step_up of {m.intangible_step_up:,.0f}mm is the "
            "hand-entered figure the year-one screen charges. It is ignored here: the "
            f"write-up in this projection is the {opening.intangibles_created:,.0f}mm "
            "derived from the price actually paid. Where the two differ, the derived "
            "figure is the one the opening balance sheet supports."
        )
    return notes


def build_purchase_accounting(
    acq_fin: Financials,
    tgt_fin: Financials,
    acq_bridge: EVBridge,
    tgt_bridge: EVBridge,
    cons: Consideration,
    assumptions: Assumptions,
    tax_rate: float,
) -> PurchaseAccounting:
    """Open the balance sheet, then run the combined company forward.

    **Year one is the trailing twelve months.** Growth starts in year two, so
    year one of this projection covers the same period as the year-one screen
    above and the two are directly comparable. The gap between them is exactly
    the purchase accounting: the intangible amortisation, the deferred revenue
    haircut, and a combined tax charge struck at one rate.
    """
    m = assumptions.merger
    pa = m.purchase_accounting
    notes: list[str] = []
    opening = _opening_balance_sheet(
        tgt_fin,
        cons,
        assumptions,
        tax_rate,
        notes,
        tgt_bridge.finance_lease + tgt_bridge.operating_lease_in_debt,
    )
    basis = _pro_forma_basis(acq_fin, tgt_fin, cons, m.target_convertible_interest_rate)
    shares = acq_fin.diluted_shares + cons.new_shares_issued
    years = _roll_forward(basis, opening, cons, shares, assumptions, tax_rate)

    # The test the headline figure uses, so the two never disagree about the unit.
    standalone_eps = acq_fin.common_earnings / acq_fin.diluted_shares
    in_percent = standalone_eps >= _MIN_EPS_FOR_PERCENT
    growth = assumptions.dcf.revenue_growth_start
    accretion_by_year = _accretion_path(acq_fin, years, growth, tax_rate, in_percent)
    notes += _roll_forward_notes(
        basis, opening, years, accretion_by_year, assumptions, standalone_eps
    )

    # The questions a reader asks of an opening balance sheet, those that apply.
    asked = (
        _goodwill_check(opening),
        _crossover_check(
            accretion_by_year, years, basis, opening, assumptions, tax_rate
        ),
        _payback_check(years, m.synergies),
        _carryforward_check(opening, years[-1], pa),
        _tax_benefit_check(years),
        _leverage_check(
            (acq_fin, acq_bridge),
            (tgt_fin, tgt_bridge),
            cons,
            years,
            pa.debt_repayment_pct_of_fcf,
        ),
        _cash_eps_check(years[0], accretion_by_year[0][1], tax_rate),
    )
    return PurchaseAccounting(
        opening=opening,
        years=years,
        accretion_by_year=accretion_by_year,
        notes=notes,
        checks=[check for check in asked if check is not None],
    )


def _goodwill_check(opening: OpeningBalanceSheet) -> str | None:
    """Goodwill's share of the price, beside what the rest of the price bought.

    Every term of the opening identity is named, so the shares account for the
    whole price: without the deferred tax liability, which goodwill nets, DDOG
    buying MDB summed to 109%. A term that takes value away is listed after
    "less", as Disney's negative book equity is, not as "-22% in".

    The sentence after it holds at any size: it said "Goodwill that large" of 7%
    as of 85%. A price at or below book leaves no goodwill to test. The opening
    notes give that as a bargain purchase gain, so there is no check at all.
    """
    price = opening.equity_purchase_price
    if opening.goodwill_created <= 0:
        return None
    book = opening.target_book_equity
    held = [
        f"{opening.intangibles_created:,.0f}mm "
        f"({opening.intangibles_created / price:.0%}) in identifiable intangibles"
    ]
    less = []
    if book >= 0:
        held.append(f"{book / price:.0%} in book equity acquired")
    else:
        less.append(f"{-book / price:.0%} for the negative book equity acquired")
    if opening.deferred_tax_asset:
        held.append(
            f"{opening.deferred_tax_asset / price:.0%} in a deferred tax asset on the "
            "target's carryforward"
        )
    if opening.deferred_tax_liability:
        less.append(
            f"{opening.deferred_tax_liability / price:.0%} for the deferred tax "
            "liability on the intangibles"
        )
    return (
        f"Goodwill of {opening.goodwill_created:,.0f}mm is "
        f"{opening.goodwill_created / price:.0%} of the equity purchase price, with "
        f"{listed(held)}" + (f", less {listed(less)}" if less else "") + ". "
        "Goodwill is the part of the price no identifiable asset supports, the deal "
        "thesis sitting on one line. It is tested for impairment once a year and "
        "written off in a single quarter when the thesis fails."
    )


def _still_dilutive(
    accretion_by_year: list[tuple[int, float, float | None]],
    horizon: ProFormaYear,
    life: int,
    tax_rate: float,
) -> str:
    """A deal dilutive to the last year: which way it is going, and what is left.

    Both are read off the path. A dilution that narrows each year can close with
    years of amortisation to go, and a horizon can outlast the amortisation.
    """
    first, last = accretion_by_year[0][1], accretion_by_year[-1][1]
    line = (
        f"The deal does not turn accretive inside the {horizon.year}-year horizon: "
        f"year {horizon.year} is still {dollars(-last, 3)} per share dilutive"
    )
    if dollars(-first, 3) != dollars(-last, 3):
        way = "down" if last > first else "up"
        line += f", {way} from {dollars(-first, 3)} in year one"
    charge = horizon.intangible_amortisation * (1.0 - tax_rate) / horizon.shares
    if charge:
        without = last + charge
        outcome = (
            f"be {dollars(without, 3)} per share accretive"
            if without > 0
            else f"still be {dollars(-without, 3)} per share dilutive"
        )
        line += (
            f". Without the intangible amortisation, which runs to year {life}, it "
            f"would {outcome}."
        )
    else:
        line += (
            ". None of that is intangible amortisation: the price, the funding mix or "
            "the synergies have to move."
        )
    return line + (
        " A crossover beyond the horizon would be an assumption about growth and "
        "synergies, not a result."
    )


def _what_moved(
    basis: _Basis,
    opening: OpeningBalanceSheet,
    first: ProFormaYear,
    then: ProFormaYear,
    move: float,
    assumptions: Assumptions,
    tax_rate: float,
) -> str:
    """The parts of a move in accretion between two years, what helped it first.

    Per share after tax. Each charge that fell and each benefit that arrived is
    worked out on its own, and growth is what is left of ``move``: it lifts the two
    companies' earnings and, taken off them, the acquirer's own.
    """
    m = assumptions.merger
    pa, syn = m.purchase_accounting, m.synergies
    fees = m.financing_fees if then.year > m.financing_fee_amort_years else 0.0
    pretax = {
        "the intangible amortisation, written off after year "
        f"{pa.intangible_life_years}": (
            first.intangible_amortisation - then.intangible_amortisation
        ),
        "the cost to achieve the synergies running off": (
            first.cost_to_achieve - then.cost_to_achieve
        ),
        "synergies reaching their run rate": (
            (syn.pretax_cost_synergies + syn.pretax_revenue_synergies)
            * (1.0 - syn.phase_in_year_one)
        ),
        "the interest the sweep saves": first.interest - then.interest,
        "the deferred revenue haircut, which falls on year one alone": (
            opening.deferred_revenue_haircut * (basis.ebitda_margin - basis.da_pct)
        ),
        f"the financing fees, amortised by year {m.financing_fee_amort_years}": (
            fees / m.financing_fee_amort_years
        ),
    }
    parts = {
        name: amount * (1.0 - tax_rate) / then.shares for name, amount in pretax.items()
    }
    rate = assumptions.dcf.revenue_growth_start
    growth = move - sum(parts.values())
    parts[
        f"revenue growth of {rate:.1%} a year, which is worth "
        f"{'more' if growth > 0 else 'less'} to the combined company than to the "
        "acquirer alone"
    ] = growth
    said = []
    for name, amount in sorted(
        parts.items(), key=lambda part: (part[1] < 0, -abs(part[1]))
    ):
        if round(amount, 3):
            unit = "" if said else " per share"
            less = "less " if amount < 0 else ""
            said.append(f"{less}{dollars(abs(amount), 3)}{unit} from {name}")
    return "; ".join(said)


def _crossover_check(
    accretion_by_year: list[tuple[int, float, float | None]],
    years: list[ProFormaYear],
    basis: _Basis,
    opening: OpeningBalanceSheet,
    assumptions: Assumptions,
    tax_rate: float,
) -> str:
    """The first year the deal adds to EPS, or how far off it still is."""
    first = accretion_by_year[0][1]
    turns = next((y for y, amount, _ in accretion_by_year if amount > 0), None)
    if turns is None:
        life = assumptions.merger.purchase_accounting.intangible_life_years
        return _still_dilutive(accretion_by_year, years[-1], life, tax_rate)
    if turns == 1:
        return (
            f"Accretive from year one, at {dollars(first, 3)} per share after the "
            "intangible amortisation and the deferred revenue haircut."
        )
    then = accretion_by_year[turns - 1][1]
    moved = _what_moved(
        basis, opening, years[0], years[turns - 1], then - first, assumptions, tax_rate
    )
    return (
        f"Dilutive in year one at {dollars(-first, 3)} per share and crossing into "
        f"accretion in year {turns} at {dollars(then, 3)} per share."
        + (f" The move, after tax: {moved}." if moved else "")
    )


def _payback_check(years: list[ProFormaYear], syn: SynergyAssumptions) -> str | None:
    """Whether the synergies credited have paid for the cost of reaching them.

    Paid back once they cover the whole cost, not just the part spent so far, so
    a cost spread past the horizon is not paid back early.
    """
    if not syn.cost_to_achieve:
        return None
    line = f"The {syn.cost_to_achieve:,.0f}mm cost to achieve "
    run_rate = syn.pretax_cost_synergies + syn.pretax_revenue_synergies
    if not run_rate:
        return line + "is spent with no synergies configured to pay it back."
    credited = 0.0
    paid_back = None
    for y in years:
        credited += run_rate * (syn.phase_in_year_one if y.year == 1 else 1.0)
        if paid_back is None and credited >= syn.cost_to_achieve:
            paid_back = y.year
    line += (
        f"is {syn.cost_to_achieve / run_rate:.1f} times a year of run-rate synergies, "
        f"spent over {counted(syn.cost_to_achieve_years, 'year')}. The synergies "
        "credited have "
    )
    if paid_back is not None:
        return line + f"paid it back by year {paid_back}."
    return line + (
        f"not paid it back inside the {len(years):,}-year horizon: "
        f"{syn.cost_to_achieve - credited:,.0f}mm of it is still ahead of them."
    )


def _carryforward_check(
    opening: OpeningBalanceSheet,
    horizon: ProFormaYear,
    pa: PurchaseAccountingAssumptions,
) -> str | None:
    """What each side's own carryforward shelters, and how fast."""
    cap = opening.equity_purchase_price * (pa.long_term_tax_exempt_rate or 0.0)
    held: list[str] = []
    if pa.acquirer_carryforward:
        held.append(f"the acquirer's {pa.acquirer_carryforward:,.0f}mm, uncapped")
    if pa.target_carryforward:
        held.append(
            f"the target's {pa.target_carryforward:,.0f}mm, no faster than "
            f"{cap:,.0f}mm a year under section 382, the price paid times "
            f"{pa.long_term_tax_exempt_rate:.2%}"
        )
    if not held:
        return None
    line = (
        "Carryforwards at close shelter the sweep's cash taxes: "
        + ", and ".join(held)
        + "."
    )
    if not pa.target_carryforward:
        return line
    if horizon.capped_carryforward > 0:
        line += (
            f" {horizon.capped_carryforward:,.0f}mm of the target's is still under the "
            f"cap at the end of year {horizon.year}, "
            + (
                f"about {horizon.capped_carryforward / cap:,.0f} more years of it."
                if cap > 0
                else "and a zero cap never releases it."
            )
        )
    if not opening.deferred_tax_asset:
        return line + (
            " A zero cap means it is never used, so no deferred tax asset is booked "
            "for it."
        )
    booked = with_article(f"{opening.deferred_tax_asset:,.0f}mm")
    return line + (
        f" The target's is booked as {booked} deferred tax asset in the opening "
        "balance sheet, which takes goodwill down by as much."
    )


def _tax_benefit_check(years: list[ProFormaYear]) -> str | None:
    """The tax benefit EPS books on a loss, which is not cash."""
    losing = [y for y in years if y.taxes < 0]
    if not losing:
        return None
    horizon = years[-1]
    if horizon.carryforward > 0:
        fate = (
            f"{horizon.carryforward:,.0f}mm of loss is still carried forward at the "
            f"end of year {horizon.year}"
        )
    elif any(y.pretax_income + y.intangible_amortisation < 0 for y in years):
        fate = (
            f"by year {horizon.year} the loss has sheltered later years' income in full"
        )
    else:
        # A book loss smaller than the step-up amortisation is taxable income
        # all the same, so there is no loss to carry.
        fate = (
            "taxable income, with the step-up amortisation added back, is never a "
            "loss, so tax is paid in those years all the same"
        )
    return (
        f"Pro forma EPS books {-sum(y.taxes for y in losing):,.0f}mm of tax benefit on "
        f"pre-tax losses in year{'s' if len(losing) > 1 else ''} "
        f"{listed([str(y.year) for y in losing])}, as GAAP does where the deferred tax "
        "asset is expected to be realised. None of it is cash: the sweep pays tax on "
        f"taxable income only, and {fate}. If that asset is not realisable, a "
        "valuation allowance takes the benefit out of EPS as well."
    )


def _leverage_check(
    acq: tuple[Financials, EVBridge],
    tgt: tuple[Financials, EVBridge],
    cons: Consideration,
    years: list[ProFormaYear],
    swept: float,
) -> str:
    """Net debt at close and at the horizon, and where the move between them went.

    Every dollar of free cash flow reduces net debt, whether it repays the
    facility or sits in the bank. The sweep, ``swept`` of the cash flow, decides
    how much interest is saved, not how levered the company is.
    """
    first, last = years[0], years[-1]
    at_close = _pro_forma_net_debt(acq[1], cons)
    at_horizon = at_close - sum(y.cash_flow for y in years)

    # The earnings the lease convention allows, the same rule the headline check
    # follows, and named without its footnote. The cost to achieve is added back,
    # as a credit agreement adds back one-time integration cost: a year depressed
    # by it is not the earnings the debt is serviced from.
    rent, label, gap = _leverage_basis(acq, tgt)
    label = label.split(" (")[0]
    earnings = [y.ebitda + y.cost_to_achieve + rent for y in (first, last)]
    if first.cost_to_achieve or last.cost_to_achieve:
        label += " before the cost to achieve"
    # Net debt is quoted on earnings, and net cash needs none.
    divisors = [e for n, e in zip((at_close, at_horizon), earnings) if n >= 0]
    if divisors and gap is not None:
        return gap
    if any(e <= 0 for e in divisors):
        return (
            f"Pro forma leverage is not shown: combined {label} is not positive in "
            "every year of the horizon, and a debt multiple of a negative number is "
            "not a leverage ratio."
        )

    cash = (
        "cash retained on the balance sheet"
        if at_horizon < at_close
        else "cash drawn down from the balance sheet"
    )
    # A facility nothing reached "ran from" one figure to the same one, and one
    # never drawn ran from 0mm to 0mm. Either way the whole move is cash.
    if round(cons.new_debt) == 0:
        facility = f"No acquisition debt is raised, so the whole move is {cash}."
    elif not any(y.debt_repaid > 0 for y in years):
        # The sweep repays out of positive free cash flow only, so with it on and
        # nothing repaid, every year's free cash flow was negative.
        why = (
            "the sweep sends it none of the free cash flow, so"
            if swept == 0
            else "free cash flow is negative in every year, so the sweep has none to "
            "send it, and"
        )
        facility = (
            f"The acquisition facility stays at {cons.new_debt:,.0f}mm: {why} the "
            f"whole move is {cash}."
        )
    else:
        facility = (
            f"The acquisition facility itself runs from {cons.new_debt:,.0f}mm to "
            f"{last.debt_balance:,.0f}mm; the rest of the move is cash retained on the "
            "balance sheet, or drawn down to fund losses."
        )
    path = _leverage_path(at_close, at_horizon, tuple(earnings), label, last.year)
    return f"{path} {facility}"


def _cash_eps_check(
    first: ProFormaYear, accretion: float, tax_rate: float
) -> str | None:
    """How much of a dilutive year one is the intangible amortisation."""
    if accretion >= 0 or first.intangible_amortisation <= 0:
        return None
    charge = first.intangible_amortisation * (1.0 - tax_rate) / first.shares
    without = accretion + charge
    if without > 0:
        return (
            "The whole of the year-one dilution is the intangible amortisation. "
            f"Excluding it, {first.intangible_amortisation:,.0f}mm pre-tax and "
            f"{dollars(charge, 3)} per share after tax, the deal is "
            f"{dollars(without, 3)} per share accretive. That is the case for quoting "
            "cash EPS: the charge is non-cash, it has no tax deduction behind it in a "
            "stock deal, and it runs off on a schedule set at close rather than by how "
            "the business performs."
        )
    return (
        f"Year-one dilution of {dollars(-accretion, 3)} per share is not explained by "
        "the intangible amortisation. Excluding that charge the deal is still "
        f"{dollars(-without, 3)} per share dilutive, so cash EPS does not rescue it "
        "and the price, the funding mix or the synergies have to move."
    )


def run_merger(
    acq_fin: Financials,
    tgt_fin: Financials,
    acq_bridge: EVBridge,
    tgt_bridge: EVBridge,
    acq_price: float,
    tgt_price: float,
    assumptions: Assumptions,
) -> MergerResult:
    """Screen one deal: price it, fund it, and run year-one EPS.

    ``acq_price`` and ``tgt_price`` are unaffected prices. Each bridge must have
    been built under ``side_assumptions(assumptions, side)``, which keeps the net
    debt assumed here and the enterprise values quoted elsewhere on one
    definition, and each side's convertibles on its own strike.
    """
    if acq_fin.cik == tgt_fin.cik:
        raise NotMeaningfulError(
            f"{acq_fin.ticker} buying {tgt_fin.ticker} is {acq_fin.entity_name} "
            f"buying itself: both file under CIK {acq_fin.cik}, so the combined "
            "company would count every figure twice."
        )
    notes: list[str] = []
    tax_rate = _tax_rate(acq_fin, assumptions, notes)

    # The consideration prices the target's balance sheet at the OFFER, not at
    # the unaffected market price, because moneyness at the offer is what
    # decides whether a convertible converts in the deal. The market-priced
    # bridge the caller supplied still serves the standalone comparisons below.
    cons = build_consideration(
        acq_fin, tgt_fin, acq_price, tgt_price, assumptions, notes=notes
    )
    notes.extend(_strike_notes(acq_fin, tgt_fin, cons.offer_price, assumptions))
    sources_uses = _sources_and_uses(cons, assumptions)
    accretion = _run_accretion(acq_fin, tgt_fin, cons, assumptions, tax_rate)
    contribution = _contribution(acq_fin, tgt_fin, notes)
    ownership = {
        "acquirer": acq_fin.diluted_shares / accretion.pro_forma_shares,
        "target": cons.new_shares_issued / accretion.pro_forma_shares,
    }
    sensitivity = accretion_sensitivity(
        acq_fin, tgt_fin, acq_price, tgt_price, assumptions, tax_rate
    )
    checks = _rule_of_thumb_checks(
        acq_fin,
        tgt_fin,
        acq_bridge,
        cons,
        assumptions,
        tax_rate,
        accretion.accretion_dollars,
    )

    total_uses = next(v for _, label, v in sources_uses if label == "Total uses")
    # Every source and use is named, so the figures in the sentence add to the
    # total in it. One left at zero is left out: the sentence read "0mm of
    # balance sheet cash" and "plus 0mm of fees" for a deal that drew on
    # neither.
    fees = assumptions.merger.deal_fees + assumptions.merger.financing_fees
    sources = [
        f"{amount:,.0f}mm of {what}"
        for amount, what in (
            (cons.new_debt, "new debt"),
            (cons.cash_used, "balance sheet cash"),
            (cons.stock_consideration, "stock"),
        )
        if amount
    ]
    uses = [f"{cons.equity_purchase_price:,.0f}mm of equity purchased"] + [
        f"{amount:,.0f}mm of {what}"
        for amount, what in (
            (cons.target_debt_repaid, "target borrowings repaid"),
            (cons.refinancing_premium_paid, "prepayment premium"),
            (fees, "fees"),
        )
        if amount
    ]
    checks.append(
        f"Sources and uses balance at {total_uses:,.0f}mm: "
        f"{listed(sources) if sources else 'nothing raised'} against "
        f"{listed(uses)}."
    )

    # Cash spent on the deal leaves the balance sheet, so it RAISES net debt; the
    # purchase-accounting leverage check reads the same figure.
    pf_net_debt = _pro_forma_net_debt(acq_bridge, cons)
    standalone = _net_debt(acq_bridge)
    rent, den_label, gap = _leverage_basis(
        (acq_fin, acq_bridge), (tgt_fin, tgt_bridge)
    )
    if pf_net_debt < 0:
        checks.append(
            f"Pro forma {_net_position(pf_net_debt)} leaves no leverage to quote, "
            f"against {_net_position(standalone)} standalone."
        )
    elif gap is not None:
        checks.append(gap)
    else:
        acq_den, _ = acq_bridge.multiple_denominator(acq_fin)
        syn = assumptions.merger.synergies
        pf_earnings = (
            acq_fin.ebitda
            + tgt_fin.ebitda
            + rent
            + (syn.pretax_cost_synergies + syn.pretax_revenue_synergies)
            * syn.phase_in_year_one
        )
        if pf_earnings > 0:
            line = (
                f"Pro forma {_net_position(pf_net_debt)} is "
                f"{pf_net_debt / pf_earnings:,.1f}x pro forma {den_label}"
            )
            if standalone < 0:
                line += f", against {_net_position(standalone)} standalone"
            elif acq_den > 0:
                line += f", against {standalone / acq_den:,.1f}x standalone"
            checks.append(line + ".")
        else:
            checks.append(
                f"Pro forma leverage is not shown: combined {den_label} of "
                f"{pf_earnings:,.0f}mm is not positive, so a debt multiple of it "
                "would be a negative number pretending to be a leverage ratio."
            )

    ni_row = next((r for r in contribution if r.metric.startswith("Net income")), None)
    if ni_row is not None and ni_row.target_pct is not None:
        checks.append(
            f"{tgt_fin.ticker} takes {ownership['target']:.1%} of the pro forma "
            f"share count for {ni_row.target_pct:.1%} of combined "
            f"{ni_row.metric.lower()}. Its "
            "owners receive "
            + ("more" if ownership["target"] > ni_row.target_pct else "less")
            + " of the combined company than the earnings they bring. On an "
            "all-stock deal that is the same statement as the EPS effect above, "
            "read off the share register. Where cash funds part of the price, the "
            "two diverge, because cash buys earnings without issuing the shares "
            "that would show up in ownership."
        )

    notes.append(
        f"Exchange ratio: an offer of {dollars(cons.offer_price)} against "
        f"{acq_fin.ticker} at {dollars(acq_price)} is {cons.exchange_ratio:,.4f} "
        f"acquirer shares per target share. On {tgt_fin.diluted_shares:,.1f}mm target "
        "shares a full stock deal would print "
        f"{cons.exchange_ratio * tgt_fin.diluted_shares:,.1f}mm new shares; at "
        f"{cons.pct_stock:.0%} stock it prints "
        f"{cons.new_shares_issued:,.1f}mm."
    )
    notes.append(
        "Target shares are the trailing-twelve-month diluted weighted average. What "
        "an acquirer actually buys is the fully diluted count at close, after "
        "change-of-control vesting of options and restricted stock and after any "
        "convertible settles. For a company still issuing equity every quarter, the "
        "average understates that count, so the equity purchase price here is a "
        "floor, not a bid."
    )
    # Purchase accounting is additive. Everything above this line is computed the
    # same way whether the switch is on or off, so a run with it on and a run with
    # it off can be compared line by line.
    purchase_accounting: PurchaseAccounting | None = None
    if assumptions.merger.purchase_accounting.enabled:
        purchase_accounting = build_purchase_accounting(
            acq_fin, tgt_fin, acq_bridge, tgt_bridge, cons, assumptions, tax_rate
        )
        notes.append(
            "Purchase accounting is on. The opening balance sheet, the intangible "
            "write-up and the deferred tax on it, the deferred revenue haircut and a "
            f"{assumptions.merger.purchase_accounting.projection_years}-year pro forma "
            "with a debt sweep are in purchase_accounting. The year-one figures above "
            "are unchanged by it and stay on a cash EPS basis, so the difference "
            "between the two is the purchase accounting itself."
        )
    else:
        notes.append(
            "Not modelled: the opening balance sheet, goodwill, deferred tax on any "
            "step-up, the deferred revenue haircut, debt paydown and buybacks after "
            "year one, and the transaction structure. This is year-one EPS on two sets "
            "of trailing figures. It screens deals; it does not price one."
        )

    return MergerResult(
        acquirer=acq_fin,
        target=tgt_fin,
        consideration=cons,
        accretion=accretion,
        contribution=contribution,
        pro_forma_ownership=ownership,
        sources_uses=sources_uses,
        sensitivity=sensitivity,
        checks=checks,
        notes=notes,
        purchase_accounting=purchase_accounting,
    )
