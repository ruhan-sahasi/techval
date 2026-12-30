"""Trading comparables, and the four ways a comp table lies.

A comp set is a claim that a group of companies is priced on the same economics,
so the target should be priced on them too. The arithmetic is one division. The
work is making sure the numerator and the denominator describe the same firm,
and refusing to print a figure that survives the division but says nothing.

**Numerator and denominator must share a lease convention.** ASC 842 leaves
operating lease expense inside US-GAAP operating income as a single rent charge,
so a US filer's EBITDA is already after rent. An enterprise value that counts
the lease liability as debt therefore has to be divided by EBITDAR, before rent,
or the same obligation is charged twice: once as a claim in the numerator and
again as a cost that suppressed the denominator. Every earnings figure here
comes from the bridge, ``multiple_denominator`` for EBITDA and
``ebit_denominator`` for EBIT, the only sanctioned way to pick the matching
line, so the mismatch cannot be introduced by hand.

**A meaningless multiple is suppressed, not dropped.** A company running a two
percent GAAP EBITDA margin trades at some enormous EV/EBITDA. That number is
arithmetic, not valuation, and printed into a column it drags the median with
it. Multiples on a non-positive denominator, and any EV/EBITDA above
``comps.ev_ebitda_nm_threshold``, are returned as None with a flag saying why.
The peer keeps its row and its other multiples, because a business that is
unprofitable this year is still evidence of what the market pays for its revenue.

**A peer never disappears quietly.** A name that cannot be built at all goes to
``exclusions`` with the reason text, for the CLI to print. A comp set that
silently shrank from twelve names to five is the most common way a median gets
quoted with more confidence than it has earned. For the same reason every column
of ``stats`` carries its own ``n``: a median over two peers is not a median.

**EV/Gross Profit sits beside EV/Revenue.** Gross margin across software runs
from the low forties for infrastructure that resells compute to the high eighties
for application software. EV/Revenue treats those dollars as interchangeable and
quietly rewards a company for passing through low-margin hosting. EV/Gross Profit
compares what the revenue is actually worth once the cost of delivering it is out.

Revenue growth is year-over-year TTM: the trailing twelve months against the
twelve months ending a year earlier, both tiled from the filer's own reported
periods. Where the earlier window cannot be tiled, growth is None and flagged.
It is never annualised from a quarter, and never interpolated.

Rule of 40 is TTM revenue growth in points plus TTM EBITDA margin in points. The
growth-equity convention often substitutes free cash flow margin, which is nearer
to what an owner keeps. EBITDA margin is used here because it can be built for
every name in the set from filings alone, and a Rule of 40 available for six of
ten peers ranks nothing.

**A band says what the neighbours trade at, not what the target deserves.** The
median knows nothing about the company it is applied to, so it quietly penalises
a name growing faster than its set and rewards one growing slower. Across
software, EV/Revenue is largely explained by growth and margin, which is a
testable claim rather than a saying, so ``fit_warranted_multiple`` regresses the
peers' EV/Revenue on those two by ordinary least squares and evaluates the fitted
line at the target's own fundamentals. The residual, actual less warranted, is
the number worth arguing about: what the market pays over or under what the
fundamentals explain. It is a cross-check on the percentile band, not a
replacement for it, and it refuses to run at all on a sample too small to carry
its parameters.

Percentiles are numpy's default: linear interpolation between order statistics.
With eight peers the 25th percentile is an interpolated value, not an observed
trade, which is worth remembering before it is quoted to two decimal places. The
statistics table always reports quartiles because that is the standard summary of
a sample; the pair actually applied to the target is ``comps.apply_percentiles``.
"""

from __future__ import annotations

from dataclasses import dataclass, field, fields
from datetime import date, timedelta

import numpy as np
import pandas as pd

from . import tags
from .config import Assumptions
from .edgar import CompanyFacts, EdgarClient
from .errors import ConfigError, DataSourceError, MissingDataError, NotMeaningfulError
from .ev_bridge import (
    SET_THE_COUNT,
    SET_THE_STRIKE,
    EVBridge,
    build_ev_bridge,
    enterprise_value_from_equity,
    equity_value_from_ev,
    shortfall,
)
from .financials import Financials, build_financials
from .market import MarketData
from .prose import counted, listed

_MM = 1e6

# Attribute, column label, the target metric the multiple is applied to, and how
# that metric reads in a sentence. One table so the peer columns, the statistics
# and the implied-value walk can never drift apart.
MULTIPLES: tuple[tuple[str, str, str, str], ...] = (
    ("ev_revenue", "EV/Revenue", "revenue", "revenue"),
    ("ev_gross_profit", "EV/Gross Profit", "gross_profit", "gross profit"),
    ("ev_ebitda", "EV/EBITDA", "ebitda", "EBITDA"),
    ("ev_ebit", "EV/EBIT", "ebit", "EBIT"),
    ("pe", "P/E", "net_income", "net income"),
)

# P/E is a claim on equity, not on the enterprise. Applying it gives an equity
# value directly, so the bridge is walked backwards for that row rather than
# forwards, and the two are not interchangeable.
_EQUITY_BASIS = frozenset({"pe"})

_BY_ATTR = {attr: (label, metric, text) for attr, label, metric, text in MULTIPLES}

# The sign economics predicts for each driver the regression knows. Not an
# assumption to be tuned: a multiple that falls as growth rises is not a view of
# the world, it is a symptom that one peer is carrying the fit.
_EXPECTED_SIGN: dict[str, float] = {
    "revenue_growth": 1.0,
    "ebitda_margin": 1.0,
    "gross_margin": 1.0,
    "rule_of_40": 1.0,
}

_DRIVER_NAMES = {"ebitda_margin": "EBITDA margin", "rule_of_40": "Rule of 40"}


def _driver_name(driver: str) -> str:
    """A regression driver as a sentence says it."""
    return _DRIVER_NAMES.get(driver, driver.replace("_", " "))


def _driver_figure(driver: str, value: float) -> str:
    """A driver's figure as the peer table prints it: growth and margins in percent."""
    if driver.endswith(("growth", "margin")):
        return f"{value:.1%}"
    return f"{value:,.1f}"


@dataclass
class PeerMetrics:
    """One company priced and reduced to the lines a comp table quotes.

    Money is USD millions and prices are dollars. ``revenue_growth``,
    ``ebitda_margin`` and ``gross_margin`` are decimal fractions. ``rule_of_40``
    is in percentage points, because that is how the market quotes it: a company
    growing 25% at a 15% margin scores 40, not 0.40.
    """

    ticker: str
    name: str
    price: float
    market_cap: float
    enterprise_value: float
    # Gross book debt, carried so a caller can unlever this peer's beta at the
    # same leverage definition the target is relevered at. Net debt would floor
    # at zero for the cash-rich and quietly unlever them at 0.0x.
    gross_debt: float
    revenue: float
    # The denominators EV/EBITDA and EV/EBIT were struck on, which are EBITDA
    # and EBIT before rent where leases are counted as debt. An implied value
    # multiplies a multiple by these, so they must be the same figures.
    ebitda: float | None
    ebit: float | None
    # What the P/E divides: the common holders' part, where that is not all of it.
    net_income: float
    gross_profit: float | None
    revenue_growth: float | None
    ebitda_margin: float | None
    gross_margin: float | None
    rule_of_40: float | None
    ev_revenue: float | None
    ev_gross_profit: float | None
    ev_ebitda: float | None
    ev_ebit: float | None
    pe: float | None
    flags: list[str] = field(default_factory=list)
    # "net income", or "net income to common" where the two differ.
    net_income_name: str = "net income"

    def named(self, metric: str, text: str) -> str:
        """How a sentence about this company names one of the ``MULTIPLES`` metrics."""
        return self.net_income_name if metric == "net_income" else text

    def row(self) -> dict[str, object]:
        return {
            "Ticker": self.ticker,
            "Company": self.name,
            "Price": self.price,
            "Market cap": self.market_cap,
            "EV": self.enterprise_value,
            "Revenue": self.revenue,
            "Rev growth": self.revenue_growth,
            "Gross margin": self.gross_margin,
            "EBITDA margin": self.ebitda_margin,
            "Rule of 40": self.rule_of_40,
            "EV/Revenue": self.ev_revenue,
            "EV/Gross Profit": self.ev_gross_profit,
            "EV/EBITDA": self.ev_ebitda,
            "EV/EBIT": self.ev_ebit,
            "P/E": self.pe,
            "Flags": " ".join(self.flags),
        }


@dataclass
class PeerExclusion:
    """A name that was asked for and could not be built. Always reported."""

    ticker: str
    reason: str


@dataclass
class RegressionFit:
    """A cross-sectional fit of one multiple on fundamentals, with its diagnostics.

    ``warranted_multiple`` is the fitted line read at the target's own growth and
    margin: what the peer cross-section says a company with those characteristics
    should trade at. ``actual_multiple`` is where it does trade, and ``residual``
    is actual less warranted, so a positive residual means the market is paying
    above what the fundamentals in the regression explain. Actual and residual are
    None when the target's own multiple was suppressed as not meaningful, because
    a residual against nothing is nothing.

    ``standard_error`` is the residual standard error, in multiple turns: the
    typical distance between a peer's actual multiple and the line. Quote it next
    to the residual, since a 1.5x residual against a 2.0x standard error is noise.

    ``adj_r_squared`` is the honest one. Raw R-squared cannot fall when a
    regressor is added, so on ten observations and two drivers it flatters the
    fit; the adjusted figure charges for the degrees of freedom spent.
    """

    dependent: str
    drivers: list[str]
    coefficients: dict[str, float]
    intercept: float
    r_squared: float
    adj_r_squared: float
    n_observations: int
    standard_error: float
    t_stats: dict[str, float]
    warranted_multiple: float
    actual_multiple: float | None
    residual: float | None
    implied_ev: float
    implied_price: float
    notes: list[str] = field(default_factory=list)

    def rows(self) -> list[tuple[str, float, str]]:
        """Each figure as its label, its value and its kind.

        The kind is "turns" of the multiple, a plain "number", a "share" of
        variance, a "count", "money" in USD millions or a "price".
        """
        label = _BY_ATTR[self.dependent][0]
        out: list[tuple[str, float, str]] = [("Intercept", self.intercept, "turns")]
        for driver in self.drivers:
            name = _driver_name(driver)
            out.append((f"Coefficient on {name}", self.coefficients[driver], "number"))
            out.append((f"t-statistic, {name}", self.t_stats[driver], "number"))
        out += [
            ("R-squared", self.r_squared, "share"),
            ("Adjusted R-squared", self.adj_r_squared, "share"),
            ("Residual standard error", self.standard_error, "turns"),
            ("Observations", self.n_observations, "count"),
            (f"Warranted {label}", self.warranted_multiple, "turns"),
        ]
        # Dropped rather than shown as a blank when the target's own multiple was
        # suppressed: a residual against nothing does not exist to be formatted.
        if self.actual_multiple is not None:
            out.append((f"Actual {label}", self.actual_multiple, "turns"))
        if self.residual is not None:
            out.append(("Residual, actual less warranted", self.residual, "turns"))
        out.append(("Implied enterprise value", self.implied_ev, "money"))
        out.append(("Implied price per share", self.implied_price, "price"))
        return out


@dataclass
class CompsResult:
    target: PeerMetrics
    peers: list[PeerMetrics]
    exclusions: list[PeerExclusion]
    stats: pd.DataFrame
    implied: pd.DataFrame
    # The target's own bridge. Every implied price walks back to equity through
    # it, so a command that prints no bridge prints its notes with the comps.
    bridge: EVBridge
    notes: list[str] = field(default_factory=list)
    # None whenever comps.regression.enabled is off, and also whenever it is on
    # but the sample will not carry a fit. The reason is in ``notes`` either way.
    regression: RegressionFit | None = None

    def table(self) -> pd.DataFrame:
        """The peer set, one row each. The target is held separately.

        The target is deliberately not in this frame: a company included in its
        own comp set pulls the median toward the answer it is being tested
        against, which is circular.
        """
        # Columns come from the target so the frame keeps its shape even when
        # every requested peer ended up in ``exclusions``.
        return pd.DataFrame(
            [p.row() for p in self.peers], columns=list(self.target.row())
        )


def _ratio(numerator: float | None, denominator: float | None) -> float:
    """Divide, or refuse.

    Raises rather than returning a figure that reads like a valuation and is
    not. Callers catch this and record a flag, so the reason survives to the
    printed table instead of being lost as a blank cell.
    """
    if numerator is None:
        raise NotMeaningfulError("the numerator is not meaningful")
    if denominator is None:
        raise NotMeaningfulError("the denominator is not reported")
    if denominator <= 0:
        raise NotMeaningfulError(f"the denominator of {denominator:,.0f}mm is not positive")
    return numerator / denominator


def _observed(peers: list[PeerMetrics], attr: str) -> np.ndarray:
    """The peers that actually contributed a value to one multiple."""
    vals = [getattr(p, attr) for p in peers]
    return np.array([v for v in vals if v is not None], dtype=float)


def _percentile(values: np.ndarray, q: float) -> float:
    return float(np.percentile(values, q * 100.0))


def _pct_label(q: float) -> str:
    return f"p{q * 100:g}"


def prior_year_end(as_of: date, facts: CompanyFacts) -> date:
    """The filer's own reported period end nearest a year before ``as_of``.

    A fixed 365-day step looks equivalent and is not. A 52/53-week filer closes
    its year 364 days back, one day before where the step lands, and the tiler
    cannot cover a window whose end falls between two reported periods, so
    growth and the Rule of 40 would read NM for every such filer, permanently,
    and that calendar is common among US technology names. Anchoring on a date
    the company actually reported sidesteps the arithmetic, and the 29 February
    problem ``date.replace`` would raise on. The plain step is the answer only
    when no reported end lies within ten days of it.

    The candidate ends are pooled across every tag on the revenue ladder rather
    than taken from the first tag that carries any facts. Nvidia stopped tagging
    ``RevenueFromContractWithCustomerExcludingAssessedTax`` after fiscal 2022 and
    reports under ``Revenues`` now, but the retired tag still has facts, so its
    ends stop in 2022, nothing is near the target, and the first-tag reading
    lands on the plain step a day off the quarter the company actually closed.
    """
    target = as_of - timedelta(days=365)
    ends: set[date] = set()
    for tag in tags.single(tags.REVENUE):
        ends.update(f.end for f in facts.facts(tag) if not f.is_instant)
    near = [d for d in ends if abs((d - target).days) <= 10]
    return min(near, key=lambda d: abs((d - target).days)) if near else target


def _revenue_growth(
    fin: Financials, facts: CompanyFacts, flags: list[str]
) -> float | None:
    """Year-over-year growth of trailing-twelve-month revenue.

    The prior window ends on ``prior_year_end`` and goes to the same tiler, so
    the comparison is twelve reported months against twelve reported months.
    """
    prior_as_of = prior_year_end(fin.as_of, facts)
    raw, prov = facts.resolve_revenue(
        prior_as_of, concept="prior-year revenue", required=False
    )
    if raw is None:
        flags.append(
            "Revenue growth is NM: the twelve months ended "
            f"{prior_as_of} cannot be tiled from the periods this filer reports."
        )
        return None

    prior = raw / _MM
    if prior <= 0:
        flags.append(
            f"Revenue growth is NM: prior-year revenue of {prior:,.0f}mm is not positive."
        )
        return None

    # A growth rate measured across two different revenue tags compares two
    # different definitions of revenue. It is still shown, and it is flagged.
    # Years that share a tag share a definition: one is read across several tags
    # only where they agree.
    current = fin.provenance["revenue"].tag if "revenue" in fin.provenance else None
    if current and not {*current.split(" then ")} & {*prov.tag.split(" then ")}:
        flags.append(
            f"Revenue growth spans two tags: {current} this year against "
            f"{prov.tag} a year ago."
        )
    return fin.revenue / prior - 1.0


def _for_company(assumptions: Assumptions, is_target: bool) -> Assumptions:
    """Assumptions as they apply to one company in the set.

    ``convertibles.conversion_price`` is read from the target's own notes
    footnote and means nothing for anybody else. Left global it would be applied
    to every peer, silently reclassifying each peer's convertibles as equity or
    debt on the strength of a number taken from a different company's indenture.
    MongoDB carries no converts and Cloudflare's convert at a different strike;
    neither is served by Datadog's 148.15.

    So a peer is priced with the treatment set to ``auto`` and no conversion
    price, which is the honest position: its notes go into debt and the bridge
    says out loud that enterprise value may be overstated by that amount. Supply
    each peer's own strike by running it as the target if the multiple matters.
    """
    if is_target:
        return assumptions
    return assumptions.model_copy(
        update={
            "convertibles": assumptions.convertibles.model_copy(
                update={"treatment": "auto", "conversion_price": None}
            )
        }
    )


def compute_peer_metrics(
    fin: Financials,
    facts: CompanyFacts,
    price: float,
    assumptions: Assumptions,
    *,
    is_target: bool = False,
) -> PeerMetrics:
    """Price one company at ``price`` and cut it into multiples.

    Nothing here reaches the network. The caller supplies the normalized
    statements, the fact set behind them and the quote, so the same peer can be
    repriced at a different price without another fetch.
    """
    bridge = build_ev_bridge(fin, price, _for_company(assumptions, is_target))
    ev = bridge.enterprise_value
    # A peer is priced with no strike (see _for_company), and setting one would
    # change the target, not the peer, so its note says how to supply its own. Nor
    # is a value per share struck for it here, or its share count one to be set.
    # The target's bridge notes are left out: run_comps keeps that bridge on
    # its result, and whatever prints the comps prints its notes once.
    flags: list[str] = (
        [
            n.replace(
                SET_THE_STRIKE,
                f"Value {fin.ticker} as the target, with the conversion price from "
                "its notes footnote, to resolve this.",
            ).replace(f" {SET_THE_COUNT}", "")
            for n in bridge.notes
        ]
        if not is_target
        else []
    )

    # A negative enterprise value means the market prices the equity below the
    # cash on hand. It happens, and every EV multiple built on it comes out
    # negative and would drag the whole percentile distribution below zero, so
    # the EV multiples are withheld with the reason on show while P/E survives.
    ev_numerator: float | None = ev
    if ev <= 0:
        flags.append(
            f"EV multiples are NM: enterprise value of {ev:,.0f}mm is not positive, "
            "because cash and investments exceed market capitalisation plus debt."
        )
        ev_numerator = None

    # Where the lease convention enters the EBITDA multiple; EV/EBIT takes its
    # figure from ``bridge.ebit_denominator`` on the same rule. Note
    # what follows from it: the columns headed "EBITDA margin" and "Rule of 40"
    # are computed on this same convention-matched figure, so under the
    # capitalise-leases convention they are EBITDAR-based. That is deliberate,
    # because a margin on one basis sitting beside a multiple on another would
    # describe two different firms, and the table note says which basis is live.
    ebitda, basis = bridge.multiple_denominator(fin)
    # Leases are debt in this comparison, but none is read for this filer while
    # it reports rent, so its EV and its earnings are both after rent: a pairing
    # consistent on its own and not with everyone else's EBITDAR. Its earnings
    # multiples and margins are left out rather than mixed in.
    unleased = (
        assumptions.leases.capitalize_operating_leases
        and bridge.operating_lease_in_debt <= 0
        and (fin.operating_lease_cost or 0) > 0
    )
    unleased_note = (
        f"leases are debt in this comparison, but no operating lease liability is "
        f"read for {fin.ticker} at {fin.as_of} against "
        f"{fin.operating_lease_cost or 0:,.0f}mm of lease cost, so its earnings are "
        "after rent and not comparable with the others' EBITDAR"
    )
    if unleased:
        ebitda = None
    ebitda_margin = None if ebitda is None or not fin.revenue else ebitda / fin.revenue
    growth = _revenue_growth(fin, facts, flags)
    rule_of_40 = (
        None
        if growth is None or ebitda_margin is None
        else (growth + ebitda_margin) * 100.0
    )

    def take(
        metric: str, numerator: float | None, denominator: float | None, note: str
    ) -> float | None:
        if numerator is None:
            # Enterprise value is not positive, and the flag above says so once
            # for every EV multiple. The multiple's own denominator is not the
            # reason, and its note would give that as the reason.
            return None
        try:
            return _ratio(numerator, denominator)
        except NotMeaningfulError as exc:
            flags.append(f"{metric} is NM: {note or exc}.")
            return None

    if unleased:
        ebitda_note = unleased_note
    elif ebitda is None:
        ebitda_note = f"{basis} cannot be formed from this filer's tags"
    elif ebitda_margin is None:
        ebitda_note = "no revenue is reported"
    else:
        ebitda_note = f"the EBITDA margin is {ebitda_margin:.1%}"

    def cap(metric: str, value: float | None, ceiling: float, basis_note: str):
        """Withhold a multiple whose denominator has collapsed toward zero.

        Past the cut-off the ratio is reporting the size of the denominator, not
        the price of the business, and letting it into a percentile drags the
        whole distribution with it.
        """
        if value is None or value <= ceiling:
            return value
        flags.append(
            f"{metric} is NM: {value:,.0f}x exceeds the {ceiling:,.0f}x cut-off {basis_note}."
        )
        return None

    # EV/EBIT carries the same lease trap as EV/EBITDA, so it takes its
    # denominator from the bridge too rather than reaching for GAAP EBIT.
    ebit_den, ebit_basis = bridge.ebit_denominator(fin)
    if unleased:
        ebit_den = None
    # The margin of the figure the multiple divides by: EBIT before rent where
    # leases are debt, as the EBITDA margin above is EBITDAR-based there.
    ebit_label = "EBIT-before-rent margin" if bridge.operating_lease_in_debt > 0 else "EBIT margin"
    ebit_margin = ebit_den / fin.revenue if ebit_den is not None and fin.revenue else 0.0
    ebit_note = (
        unleased_note
        if unleased
        else f"{ebit_basis} cannot be formed from this filer's tags"
        if ebit_den is None
        else f"the {ebit_label} is {ebit_margin:.1%}"
    )

    earnings = fin.common_earnings
    ev_ebitda = take("EV/EBITDA", ev_numerator, ebitda, ebitda_note)
    if ev_ebitda is not None and ev_ebitda > assumptions.comps.ev_ebitda_nm_threshold:
        # Above the cut-off the multiple is measuring how close the margin is to
        # zero, not how the market prices the business.
        flags.append(
            f"EV/EBITDA is NM: {ev_ebitda:,.0f}x exceeds the "
            f"{assumptions.comps.ev_ebitda_nm_threshold:,.0f}x cut-off on an "
            f"EBITDA margin of {ebitda_margin:.1%}."
        )
        ev_ebitda = None

    return PeerMetrics(
        ticker=fin.ticker,
        name=fin.entity_name,
        price=price,
        market_cap=bridge.equity_value,
        enterprise_value=ev,
        gross_debt=bridge.total_debt,
        revenue=fin.revenue,
        ebitda=ebitda,
        ebit=ebit_den,
        net_income=earnings,
        net_income_name=fin.common_earnings_name,
        gross_profit=fin.gross_profit,
        revenue_growth=growth,
        ebitda_margin=ebitda_margin,
        gross_margin=fin.gross_margin,
        rule_of_40=rule_of_40,
        ev_revenue=take("EV/Revenue", ev_numerator, fin.revenue, ""),
        ev_gross_profit=take(
            "EV/Gross Profit",
            ev_numerator,
            fin.gross_profit,
            "gross profit is not tagged in this filer's statements"
            if fin.gross_profit is None
            else f"the gross margin is {fin.gross_margin:.1%}",
        ),
        ev_ebitda=ev_ebitda,
        ev_ebit=cap(
            "EV/EBIT",
            take("EV/EBIT", ev_numerator, ebit_den, ebit_note),
            assumptions.comps.ev_ebitda_nm_threshold,
            f"on an {ebit_label} of {ebit_margin:.1%}",
        ),
        pe=cap(
            "P/E",
            take(
                "P/E",
                bridge.equity_value,
                earnings,
                f"GAAP {fin.common_earnings_name} is a loss of {-earnings:,.0f}mm"
                if earnings < 0
                else "",
            ),
            assumptions.comps.pe_nm_threshold,
            f"on a net margin of {(earnings / fin.revenue if fin.revenue else 0):.1%}",
        ),
        flags=flags,
    )


def _stats_frame(peers: list[PeerMetrics]) -> pd.DataFrame:
    """Sample statistics per multiple, over non-null values only.

    The ``n`` row is the point of the table as much as the median is. A column
    where two of nine peers contributed is a quotation from two companies, and
    the reader has to be able to see that without counting blanks.
    """
    data: dict[str, list[float]] = {}
    for attr, label, _, _ in MULTIPLES:
        vals = _observed(peers, attr)
        if vals.size == 0:
            data[label] = [0.0] + [float("nan")] * 5
            continue
        data[label] = [
            float(vals.size),
            float(vals.min()),
            _percentile(vals, 0.25),
            _percentile(vals, 0.50),
            _percentile(vals, 0.75),
            float(vals.max()),
        ]
    return pd.DataFrame(data, index=["n", "Min", "p25", "Median", "p75", "Max"])


_IMPLIED_COLUMNS = [
    "Methodology",
    "n",
    "Target metric",
    "Low multiple",
    "High multiple",
    "Implied EV low",
    "Implied EV high",
    "Implied price low",
    "Implied price high",
]


def _implied_frame(
    target: PeerMetrics,
    bridge: EVBridge,
    peers: list[PeerMetrics],
    assumptions: Assumptions,
    notes: list[str],
) -> pd.DataFrame:
    """Apply the peer percentile range to the target and walk to a share price.

    Each row is one methodology: peer multiple times the target's own metric
    gives an implied enterprise value, and ``equity_value_from_ev`` subtracts the
    same debt the bridge added to get back to equity. Using the bridge in both
    directions is what makes a comps price and a DCF price reconcilable rather
    than merely similar.
    """
    low_q, high_q = assumptions.comps.apply_percentiles
    rows: list[dict[str, object]] = []
    unpriced: list[str] = []
    unpriced_at = 0

    for attr, label, metric_attr, metric_text in MULTIPLES:
        metric = getattr(target, metric_attr)
        metric_text = target.named(metric_attr, metric_text)
        vals = _observed(peers, attr)

        if metric is None or metric <= 0:
            # A figure that is missing and one that is negative fail for
            # different reasons, and the note gives the one that applies.
            why = (
                f"{target.ticker}'s own {metric_text} is not reported, so there is "
                "nothing to apply the peers' multiple to."
                if metric is None
                else f"{target.ticker}'s own {metric_text} of {metric:,.0f}mm is not "
                "positive. A positive multiple on a negative denominator returns a "
                "negative value, which is not a valuation."
            )
            # The row is missing for the target's reason; if the peers gave
            # nothing either, that is said here, since it is said nowhere else.
            either = (
                f" No peer produced a meaningful {label} either." if vals.size == 0 else ""
            )
            notes.append(f"{label} is not applied: {why}{either}")
            continue
        if vals.size == 0:
            if not unpriced:
                unpriced_at = len(notes)
            unpriced.append(label)
            continue

        low_m = _percentile(vals, low_q)
        high_m = _percentile(vals, high_q)
        if attr in _EQUITY_BASIS:
            equity_low, equity_high = low_m * metric, high_m * metric
            # Taken back across the bridge only so this row can be read on the same
            # scale as the enterprise rows above it.
            ev_low = enterprise_value_from_equity(equity_low, bridge)
            ev_high = enterprise_value_from_equity(equity_high, bridge)
            notes.append(
                f"{label} is an equity multiple, so implied equity value is the "
                f"multiple times {metric_text} directly. The enterprise value shown "
                "for that row is that equity value plus the claims ahead of it, less "
                "cash and investments."
            )
        else:
            ev_low, ev_high = low_m * metric, high_m * metric
            equity_low = equity_value_from_ev(ev_low, bridge)
            equity_high = equity_value_from_ev(ev_high, bridge)

        rows.append(
            {
                "Methodology": label,
                "n": int(vals.size),
                "Target metric": metric,
                "Low multiple": low_m,
                "High multiple": high_m,
                "Implied EV low": ev_low,
                "Implied EV high": ev_high,
                "Implied price low": equity_low / bridge.diluted_shares,
                "Implied price high": equity_high / bridge.diluted_shares,
            }
        )

    # Multiples no peer priced share one reason, so one sentence gives it, in
    # the place the first of them takes in the table: Datadog's read three
    # times over with only the name changed.
    if len(unpriced) == 1:
        notes.insert(
            unpriced_at,
            f"{unpriced[0]} is not applied: no peer in the set produced a meaningful "
            f"{unpriced[0]}, so there is no percentile to apply.",
        )
    elif unpriced:
        notes.insert(
            unpriced_at,
            f"{listed(unpriced)} are not applied: no peer in the set produced a "
            f"meaningful figure for {'either' if len(unpriced) == 2 else 'any'} of "
            "them, so there is no percentile to apply.",
        )

    below = [str(r["Methodology"]) for r in rows if r["Implied price low"] < 0]
    if below:
        notes.append(
            f"An implied price below zero, as {listed(below)} "
            f"{'gives' if len(below) == 1 else 'give'} here, is an enterprise value "
            "that does not cover the debt and other claims ahead of the shares. The "
            "shares would be worth nothing there, and the figure is the shortfall a "
            "share."
        )

    frame = pd.DataFrame(rows, columns=_IMPLIED_COLUMNS)
    frame = frame.rename(
        columns={
            "Low multiple": f"Peer {_pct_label(low_q)}",
            "High multiple": f"Peer {_pct_label(high_q)}",
        }
    )
    return frame.set_index("Methodology")


def _regression_drivers(drivers: list[str]) -> list[str]:
    """The drivers set, once each is known to be a figure in ``PeerMetrics``."""
    figures = {f.name for f in fields(PeerMetrics) if "float" in f.type}
    unknown = [d for d in drivers if d not in figures]
    if unknown:
        what = "is not a figure" if len(unknown) == 1 else "are not figures"
        raise ConfigError(
            f"comps.regression.drivers names {listed(unknown)}, which {what} a peer's "
            "row holds. The drivers this module knows the economics of are "
            + ", ".join(_EXPECTED_SIGN) + "."
        )
    if not drivers:
        raise ConfigError(
            "comps.regression.drivers is empty, so there is nothing to explain the "
            "multiple with. An intercept alone is the mean of the peer set, which "
            "the statistics table already reports."
        )
    return list(drivers)


def _usable_peers(
    peers: list[PeerMetrics], dependent: str, drivers: list[str], notes: list[str]
) -> tuple[np.ndarray, np.ndarray]:
    """The multiple and the drivers of every peer that carries them all.

    A peer short of one is named in ``notes`` with what it is missing.
    """
    label = _BY_ATTR[dependent][0]
    rows: list[list[float]] = []
    observed: list[float] = []
    for peer in peers:
        y = getattr(peer, dependent)
        missing = [] if y is not None else [label]
        missing += [_driver_name(d) for d in drivers if getattr(peer, d) is None]
        if missing:
            notes.append(
                f"{peer.ticker} is out of the regression: no "
                f"{', '.join(missing)}. Dropped rather than filled in, because a "
                "peer given the sample mean sits on the fitted line by construction."
            )
            continue
        rows.append([float(getattr(peer, d)) for d in drivers])
        observed.append(float(y))
    return np.array(observed, dtype=float), np.array(rows, dtype=float)


@dataclass(frozen=True)
class _Line:
    """A least squares line with its diagnostics. The intercept leads each list."""

    beta: list[float]
    t_values: list[float]
    r_squared: float
    adj_r_squared: float
    standard_error: float


def _least_squares(y: np.ndarray, design: np.ndarray, label: str) -> _Line:
    """The fitted line, or a refusal where the cross-section identifies none."""
    n, k = design.shape
    x_matrix = np.column_stack([np.ones(n), design])
    sst = float(((y - y.mean()) ** 2).sum())
    if sst <= 0.0:
        raise NotMeaningfulError(
            f"every peer trades on the same {label}, so there is nothing in the "
            "cross-section for the drivers to explain."
        )

    beta, _, rank, _ = np.linalg.lstsq(x_matrix, y, rcond=None)
    if rank < k + 1:
        raise NotMeaningfulError(
            "the design matrix is singular: two drivers move together across this "
            "set, or one does not move at all, so their separate effects cannot be "
            "identified. Drop one of them."
        )
    try:
        xtx_inv = np.linalg.inv(x_matrix.T @ x_matrix)
    except np.linalg.LinAlgError:
        raise NotMeaningfulError(
            "the design matrix could not be inverted, so no fit is reported."
        ) from None

    resid = y - x_matrix @ beta
    sse = float(resid @ resid)
    dof = n - k - 1
    sigma_sq = sse / dof
    r_squared = 1.0 - sse / sst
    se_beta = np.sqrt(np.maximum(np.diag(xtx_inv) * sigma_sq, 0.0))
    return _Line(
        beta=[float(b) for b in beta],
        # A standard error of exactly zero means the plane passes through every
        # peer, so the coefficient carries no measurement error and the
        # t-statistic diverges.
        t_values=[
            float(b / s) if s > 0 else float(np.sign(b) * np.inf)
            for b, s in zip(beta, se_beta)
        ],
        r_squared=r_squared,
        # The one to quote. Raw R-squared cannot fall when a regressor is added,
        # so on a sample this size it rewards spending degrees of freedom whether
        # or not the driver carries information.
        adj_r_squared=1.0 - (1.0 - r_squared) * (n - 1) / dof,
        standard_error=float(np.sqrt(sigma_sq)),
    )


def _fit_cautions(line: _Line, drivers: list[str], n: int) -> list[str]:
    """What weakens the line itself, wherever it is read."""
    out: list[str] = []
    for driver, coef in zip(drivers, line.beta[1:]):
        # A coefficient that prints as 0.00 has no sign to be the wrong way round.
        expected = _EXPECTED_SIGN.get(driver)
        if expected is not None and coef * expected < 0 and round(coef, 2) != 0:
            out.append(
                f"Sign check: the coefficient on {_driver_name(driver)} is "
                f"{coef:,.2f}, the wrong way round. Every driver here raises what a "
                "dollar of revenue is worth, so a negative loading points at one "
                "peer with an extreme multiple driving the fit rather than at "
                "economics. Look at the set before using the warranted figure."
            )
    if n < 10:
        out.append(
            f"With {n:,} observations the t-statistics are indicative, not "
            "inferential. They are shown so an unsupported coefficient is visible, "
            "not so a confidence level can be quoted."
        )
    if line.adj_r_squared < 0.0:
        out.append(
            f"Adjusted R-squared is {line.adj_r_squared:,.2f}: after charging for the "
            "degrees of freedom spent, these drivers explain less than the peer "
            "mean does. The percentile band is the better read here."
        )
    return out


def _outside_the_peers(
    ticker: str, drivers: list[str], values: list[float], design: np.ndarray
) -> str | None:
    """Which of the target's fundamentals fall beyond the range the peers span."""
    beyond: list[str] = []
    for column, driver, value in zip(design.T, drivers, values):
        lo, hi = float(column.min()), float(column.max())
        if value < lo or value > hi:
            at, low, high = (_driver_figure(driver, x) for x in (value, lo, hi))
            beyond.append(f"{_driver_name(driver)} of {at} against {low} to {high}")
    if not beyond:
        return None
    return f"{ticker} sits outside the peers' range, with {listed(beyond)}"


def _warranted_fit(
    peers: list[PeerMetrics],
    target: PeerMetrics,
    dependent: str,
    drivers: list[str],
    fewest: int,
    notes: list[str],
) -> RegressionFit:
    """The fit read at the target, or the refusal that says why there is none."""
    label, metric_attr, metric_text = _BY_ATTR[dependent]
    metric_text = target.named(metric_attr, metric_text)
    y, design = _usable_peers(peers, dependent, drivers, notes)
    n, k = len(y), len(drivers)
    if n < fewest:
        raise NotMeaningfulError(
            f"{n:,} of {len(peers):,} peers carry {label} and every driver, against "
            f"the {fewest} that comps.regression.min_observations "
            f"requires. Fitting {k + 1} parameters to {n:,} points memorises the peer "
            "set instead of measuring the cross-section. Widen comps.peers, or lower "
            "that minimum and read what comes back as description, not as evidence."
        )
    if n < 3 * k:
        raise NotMeaningfulError(
            f"{n:,} observations against {k} regressors is under three points per "
            "regressor, which is not a cross-section. Widen comps.peers or drop a "
            "driver."
        )

    values = [getattr(target, d) for d in drivers]
    absent = [_driver_name(d) for d, v in zip(drivers, values) if v is None]
    if absent:
        verb = "is" if len(absent) == 1 else "are"
        raise NotMeaningfulError(
            f"{target.ticker}'s own {listed(absent)} {verb} not available, so the "
            "fitted line cannot be read at its fundamentals."
        )
    line = _least_squares(y, design, label)
    warranted = line.beta[0] + sum(b * float(v) for b, v in zip(line.beta[1:], values))
    outside = _outside_the_peers(target.ticker, drivers, values, design)
    if warranted <= 0.0:
        why = (
            f"{target.ticker} sits inside the peers' range, so it is the fit that "
            "fails: a straight line through these multiples runs below zero among them."
            if outside is None
            else f"{outside}, and the line has run below zero by there."
        )
        raise NotMeaningfulError(
            f"the fitted line warrants {warranted:,.2f}x at {target.ticker}'s "
            f"fundamentals. A negative multiple on positive {metric_text} is not a "
            f"valuation. {why}"
        )
    metric = getattr(target, metric_attr)
    if metric is None or metric <= 0:
        shown = (
            "is not reported"
            if metric is None
            else f"of {metric:,.0f}mm is not positive"
        )
        raise NotMeaningfulError(
            f"{target.ticker}'s own {metric_text} {shown}, so the warranted "
            f"{label} of {warranted:,.2f}x has nothing meaningful to multiply."
        )

    # Said of a fit that is shown. A refusal gives its own reason and no other.
    notes += _fit_cautions(line, drivers, n)
    if outside is not None:
        notes.append(
            f"{outside}, so the warranted multiple extrapolates the line rather than "
            "interpolating inside the set. That is where a linear fit is least "
            "trustworthy."
        )

    # The gap between the target's enterprise value and its market capitalisation
    # is every item its bridge added, so a warranted price and a percentile price
    # subtract the same debt. An equity multiple lands on equity value directly,
    # and the gap is added back only so its enterprise figure can be read beside
    # the EV rows.
    gap = target.enterprise_value - target.market_cap
    value = warranted * metric
    equity = value if dependent in _EQUITY_BASIS else value - gap
    shares = target.market_cap / target.price
    short = shortfall(equity + gap, equity, shares)
    if short is not None:
        notes.append(short)
    actual = getattr(target, dependent)
    if actual is None:
        notes.append(
            f"{target.ticker}'s own {label} was suppressed as not meaningful, so "
            "there is a warranted multiple here but no residual to read against it."
        )
    return RegressionFit(
        dependent=dependent,
        drivers=drivers,
        coefficients=dict(zip(drivers, line.beta[1:])),
        intercept=line.beta[0],
        r_squared=line.r_squared,
        adj_r_squared=line.adj_r_squared,
        n_observations=n,
        standard_error=line.standard_error,
        t_stats=dict(zip(["intercept", *drivers], line.t_values)),
        warranted_multiple=warranted,
        actual_multiple=None if actual is None else float(actual),
        residual=None if actual is None else float(actual) - warranted,
        implied_ev=equity + gap,
        implied_price=equity / shares,
        notes=notes,
    )


def fit_warranted_multiple(
    peers: list[PeerMetrics],
    target: PeerMetrics,
    assumptions: Assumptions,
    dependent: str = "ev_revenue",
    *,
    notes: list[str] | None = None,
) -> RegressionFit | None:
    """Fit one multiple on peer fundamentals and read it at the target.

        EV/Revenue_i = a + b1 * revenue_growth_i + b2 * ebitda_margin_i + e_i

    estimated by ordinary least squares with an intercept across the peer set,
    then evaluated at the target's own growth and margin. The output is the
    multiple the target's characteristics warrant, and the residual against what
    it actually trades at.

    **This is a cross-check on the percentile band, not a replacement for it.** A
    comp set of ten names is a cross-section of ten points. It can tell you that
    the market pays for growth and roughly how much; it cannot support a claim
    that a coefficient is different from zero at any particular confidence. The
    t-statistics are reported because a coefficient of the wrong sign or a
    t-statistic of 0.3 tells the analyst the fit is being carried by one name, and
    below about ten observations they are indicative only, never inferential. No
    p-value is printed, because none of these samples earns one.

    **It refuses rather than overfits.** Fitting two parameters to six points
    memorises the peer set: the line passes near every name by construction, the
    R-squared is high, and the warranted multiple is a restatement of the inputs.
    So the fit is withheld when usable observations fall below
    ``comps.regression.min_observations``, when they fall below three per
    regressor, or when the design matrix is singular because two drivers move
    together across the set. The reason goes to ``notes``, and the honest fix is
    usually a wider ``comps.peers``.

    **Nothing is imputed.** A peer missing the dependent variable or any driver is
    dropped and named. Filling a missing margin with the peer mean would pull that
    name straight onto the fitted line and inflate the R-squared with a number
    nobody reported.
    """
    if dependent not in _BY_ATTR:
        raise ConfigError(
            f"{dependent!r} is not a multiple this module computes; expected one of "
            + ", ".join(_BY_ATTR)
        )
    cfg = assumptions.comps.regression
    drivers = _regression_drivers(cfg.drivers)
    said: list[str] = []
    try:
        return _warranted_fit(
            peers, target, dependent, drivers, cfg.min_observations, said
        )
    except NotMeaningfulError as refused:
        said.append(
            f"Warranted {_BY_ATTR[dependent][0]} regression is not available: {refused}"
        )
        if notes is not None:
            notes.extend(said)
        return None


def run_comps(
    target_ticker: str,
    assumptions: Assumptions,
    client: EdgarClient,
    market_data: MarketData,
    *,
    valuation_shares: float | None = None,
) -> CompsResult:
    """Build the comp set, the statistics over it, and what it implies for the target.

    The target is priced the same way as every peer and on the same conventions,
    so the row printed above the set is directly comparable with it. If the
    target itself cannot be built the error propagates: there is nothing to value.

    ``valuation_shares`` is the count the caller settled the target's equity on,
    a treasury-stock count where one was built. The target's row and its implied
    prices divide by it, so the comps in a report agree with the bridge above
    them rather than falling back to diluted WASO.
    """
    requested = list(assumptions.comps.peers)
    notes: list[str] = []

    target = target_ticker.upper()
    symbols = [name.upper() for name in requested]
    wanted = list(dict.fromkeys(s for s in symbols if s != target))

    # Each trim is named only where it happened, so a list that merely holds the
    # target is not said to have held duplicates too.
    if target in symbols:
        notes.append(
            f"{target} was removed from the peer list. A company in its own comp set "
            "biases the median toward the answer being tested."
        )
    repeated = [s for s in wanted if symbols.count(s) > 1]
    if repeated:
        one = len(repeated) == 1
        notes.append(
            f"{listed(repeated)} {'was' if one else 'were'} listed more than once "
            f"and {'is' if one else 'are each'} counted once."
        )
    no_peers = ConfigError(
        "no peers to compare against: set comps.peers in the assumptions file "
        "to a list of tickers, or pass them on the command line"
    )
    if not wanted:
        raise no_peers

    target_facts = client.company_facts(target_ticker)
    target_fin = build_financials(target_ticker, facts=target_facts)
    target_fin.valuation_shares = valuation_shares
    target_price = market_data.spot(target_ticker)
    target_bridge = build_ev_bridge(target_fin, target_price, assumptions)
    target = compute_peer_metrics(
        target_fin, target_facts, target_price, assumptions, is_target=True
    )

    built: list[PeerMetrics] = []
    exclusions: list[PeerExclusion] = []
    # Two share classes have two tickers and one filer, GOOG and GOOGL, so a
    # company is told apart by the CIK it files under.
    filed_by: dict[int, str] = {}
    for symbol in wanted:
        try:
            facts = client.company_facts(symbol)
            if facts.cik == target_facts.cik:
                notes.append(
                    f"{symbol} was removed from the peer list: it is another share "
                    f"class of {target.ticker}. A company in its own comp set biases "
                    "the median toward the answer being tested."
                )
                continue
            if facts.cik in filed_by:
                notes.append(
                    f"{symbol} is another share class of {filed_by[facts.cik]}, which "
                    "is already in the set, and is not counted again."
                )
                continue
            fin = build_financials(symbol, facts=facts)
            built.append(
                compute_peer_metrics(fin, facts, market_data.spot(symbol), assumptions)
            )
            filed_by[facts.cik] = symbol
        except (MissingDataError, DataSourceError) as exc:
            exclusions.append(PeerExclusion(ticker=symbol, reason=str(exc)))
    if not built and not exclusions:
        raise no_peers

    stats = _stats_frame(built)

    notes.append(
        "Enterprise value follows one lease convention for the target and every "
        f"peer: {target_bridge.lease_convention}."
    )
    notes.append(
        "Earnings multiples use the figure returned by the EV bridge, so a "
        "lease-inclusive enterprise value is never divided by a post-rent EBITDA."
    )
    notes.append(
        "Percentiles use numpy's linear interpolation between order statistics. "
        "With a small set they are interpolated values, not observed trades."
    )
    notes.append(
        "Rule of 40 is TTM revenue growth plus TTM EBITDA margin, in points. The "
        "free cash flow margin variant is common in growth equity; EBITDA margin "
        "is used here because it is available for the whole set from filings alone."
    )
    # A multiple no peer produced is not noted here: _implied_frame says so in
    # the note that explains why its row is missing, once.
    for _, label, _, _ in MULTIPLES:
        n = int(stats.loc["n", label])
        if 0 < n < 3:
            # Counted, so a set of one reads "1 of 1 peer" and "over 1 name",
            # not "1 of 1 peers" and "over that many names".
            notes.append(
                f"{label}: {n:,} of {counted(len(built), 'peer')} contributed a "
                f"value. A percentile over {counted(n, 'name')} is a quotation, "
                "not a distribution."
            )
    if exclusions:
        verb = "is" if len(exclusions) == 1 else "are"
        notes.append(
            f"{len(exclusions):,} of {counted(len(wanted), 'requested peer')} could "
            f"not be built and {verb} listed separately. The statistics above are "
            "over the rest."
        )

    implied = _implied_frame(target, target_bridge, built, assumptions, notes)

    regression = None
    if assumptions.comps.regression.enabled:
        regression = fit_warranted_multiple(built, target, assumptions, notes=notes)

    return CompsResult(
        target=target,
        peers=built,
        exclusions=exclusions,
        stats=stats,
        implied=implied,
        bridge=target_bridge,
        notes=notes,
        regression=regression,
    )
