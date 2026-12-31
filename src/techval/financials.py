"""Normalized financial statements on a trailing-twelve-month basis.

Everything downstream reads this object and nothing else. Money is USD millions,
share counts are millions of shares, per-share figures are dollars.

Two accounting positions are taken here and are worth stating plainly, because
they drive the enterprise value bridge and the multiples built on it.

**EBITDA is after operating lease cost.** Under ASC 842 a US filer keeps its
operating lease expense inside operating income as a single straight-line rent
charge. It is not split into depreciation and interest the way IFRS 16 requires,
so it is not in the D&A that gets added back. US-GAAP EBITDA is therefore a
post-rent number. ``ebitdar`` is published alongside it for the case where lease
liabilities are treated as debt, and the EV bridge refuses to mix the two.

**Convertible notes are resolved separately from straight debt.** Whether they
are debt or equity depends on where their shares already sit, which is a bridge
decision, not a statement one.
"""

from __future__ import annotations

import math
from collections.abc import Collection, Iterable, Sequence
from dataclasses import dataclass, field, replace
from datetime import date, timedelta
from itertools import combinations

from . import tags
from .edgar import CompanyFacts, EdgarClient, Provenance, UnitSlip, latest_annual
from .errors import MissingDataError, StaleDataError
from .prose import counted, dollars, listed


@dataclass
class Financials:
    """Normalized TTM statements plus the latest balance sheet, in USD millions."""

    ticker: str
    entity_name: str
    cik: int
    as_of: date

    # Income statement, trailing twelve months
    revenue: float
    gross_profit: float | None
    ebit: float
    da: float | None
    sbc: float | None
    net_income: float
    pretax_income: float | None
    tax_expense: float | None
    interest_expense: float | None
    operating_lease_cost: float | None

    # Cash flow, trailing twelve months
    capex: float | None
    cfo: float | None

    # Shares, day-weighted over the same twelve months
    diluted_shares: float
    basic_shares: float | None

    # Balance sheet, latest reported instant
    cash: float
    short_term_investments: float
    straight_debt: float
    convertible_debt: float
    operating_lease_liability: float
    finance_lease_liability: float
    nci: float
    preferred: float
    current_assets: float | None
    current_liabilities: float | None
    deferred_revenue: float

    # What net income leaves for the common shares, after preferred dividends and
    # whatever else is ahead of them. None where that is all of it.
    net_income_to_common: float | None = None

    # Debt, convertible notes and lease liabilities falling due within the year:
    # the financing inside current liabilities. None where the debt resolved only
    # as a total, whose current leg cannot be told apart.
    current_financing: float | None = None

    # Securities outside current assets and stakes in other companies, at what the
    # balance sheet carries them at. EBIT holds none of what they earn.
    long_term_investments: float = 0.0

    # Equity on the balance sheet less what in it is the minority's and the preferred
    # holders', None where the filer gives no total for it, and the goodwill in it.
    common_equity: float | None = None
    goodwill: float = 0.0

    # A point-in-time share count, when one has been built. ``diluted_shares``
    # stays as filed so the two can always be compared and so the EPS tie-out
    # control keeps comparing like with like.
    valuation_shares: float | None = None

    # The basic average over the last quarter alone. The two above are averages over
    # the year, and the balance sheet is at its end.
    latest_basic_shares: float | None = None

    # The finance lease liability that is already inside ``straight_debt``,
    # because the filer tags its debt line with a concept whose name is "debt and
    # capital lease obligations". It is reported here and excluded from
    # ``finance_lease_liability`` so that every consumer which adds the two
    # together stays right without knowing about the case.
    finance_lease_inside_debt: float = 0.0

    # Interest added to the cost of an asset under construction, which
    # ``interest_expense`` leaves out. None where the filer tags none.
    capitalised_interest: float | None = None

    # The us-gaap concepts ``straight_debt`` was built from: the tuple for code to
    # test, the clause for a report to print. A debt figure that cannot be traced
    # to a tag is the one number in this object most likely to be silently wrong,
    # so both travel with it.
    debt_tags: tuple[str, ...] = ()
    debt_basis: str = ""

    provenance: dict[str, Provenance] = field(default_factory=dict)
    warnings: list[str] = field(default_factory=list)

    # The fact set these were read from, for a reader that needs a concept no
    # field carries: the DCF's opening NOL balance, read only when
    # dcf.nol.track asks for it and the assumptions file gives none.
    facts: CompanyFacts | None = field(default=None, repr=False, compare=False)

    # -- derived ----------------------------------------------------------- #

    @property
    def ebitda(self) -> float | None:
        """EBIT plus D&A. After operating lease cost, per ASC 842."""
        return None if self.da is None else self.ebit + self.da

    @property
    def common_earnings(self) -> float:
        """The year's earnings for the common shares, which EPS and a P/E divide."""
        if self.net_income_to_common is None:
            return self.net_income
        return self.net_income_to_common

    @property
    def common_earnings_name(self) -> str:
        """What a report calls ``common_earnings``."""
        if self.net_income_to_common is None:
            return "net income"
        return "net income to common"

    @property
    def ebitdar(self) -> float | None:
        """EBITDA before operating lease cost.

        The only earnings figure that may be paired with an enterprise value
        which counts lease liabilities as debt.
        """
        if self.ebitda is None or self.operating_lease_cost is None:
            return None
        return self.ebitda + self.operating_lease_cost

    @property
    def ebitr(self) -> float | None:
        """EBIT before operating lease cost.

        The EBIT counterpart of ``ebitdar``, and the only operating profit figure
        that may be paired with an enterprise value counting lease liabilities as
        debt.
        """
        if self.operating_lease_cost is None:
            return None
        return self.ebit + self.operating_lease_cost

    @property
    def ebitda_margin(self) -> float | None:
        e = self.ebitda
        return None if e is None or not self.revenue else e / self.revenue

    @property
    def ebit_margin(self) -> float:
        return self.ebit / self.revenue if self.revenue else 0.0

    @property
    def gross_margin(self) -> float | None:
        if self.gross_profit is None or not self.revenue:
            return None
        return self.gross_profit / self.revenue

    @property
    def effective_tax_rate(self) -> float | None:
        """Filed effective rate, or None when it is not economically meaningful.

        A negative pre-tax result, or a tax benefit against a profit, produces a
        rate that describes valuation allowances and discrete items rather than
        the burden on an incremental dollar. Those cases return None so callers
        fall back to the configured marginal rate rather than quietly using a
        nonsense number.
        """
        if self.pretax_income is None or self.tax_expense is None:
            return None
        if self.pretax_income <= 0:
            return None
        rate = self.tax_expense / self.pretax_income
        return rate if 0.0 <= rate <= 0.60 else None

    @property
    def interest_incurred(self) -> float | None:
        """What the year's borrowing cost, expensed and capitalised together.

        None without the expense, since the capitalised part is not the whole.
        """
        if self.interest_expense is None:
            return None
        return self.interest_expense + (self.capitalised_interest or 0.0)

    @property
    def interest_is_net(self) -> bool:
        """Whether ``interest_expense`` has the interest its cash earned taken out.

        True of a filer that tags only interest income less expense. Its figure is
        a cost above zero and income below it, and says what neither side was.
        """
        source = self.provenance.get("interest expense")
        return source is not None and tags.is_net_interest(source.tag)

    @property
    def total_debt_ex_leases(self) -> float:
        """Borrowings excluding lease liabilities, as far as the tags allow.

        ``finance_lease_inside_debt`` is the exception and it is not stripped
        out: where a filer tags its debt line as "debt and capital lease
        obligations" there is no split to remove, and inventing one by
        subtracting a separately tagged lease would assume the two footnotes
        reconcile. The amount is reported on the object so a reader can see how
        much of this figure is lease rather than borrowing.
        """
        return self.straight_debt + self.convertible_debt

    @property
    def net_working_capital(self) -> float | None:
        """Non-cash working capital.

        Cash and short-term investments come out of current assets because they
        are financing, not operations, and are already counted in the EV bridge.
        Leaving them in would let a cash pile masquerade as operating capital.

        Current liabilities are taken whole, which means any current debt and
        current lease liability sit inside this figure even though they are
        financing too. ``operating_working_capital`` takes them back out.
        """
        if self.current_assets is None or self.current_liabilities is None:
            return None
        return (self.current_assets - self.cash - self.short_term_investments) - (
            self.current_liabilities
        )

    @property
    def operating_working_capital(self) -> float | None:
        """Working capital the business runs on, with the financing taken out.

        ``net_working_capital`` with the current debt, convertible notes and
        lease liabilities inside current liabilities added back, because they
        are borrowing and the EV bridge already counts them as debt. What is
        left is receivables, payables, accruals and, for a subscription
        business, the deferred revenue that makes the figure negative. None
        when either piece cannot be read.
        """
        if self.net_working_capital is None or self.current_financing is None:
            return None
        return self.net_working_capital + self.current_financing

    @property
    def shares_for_valuation(self) -> float:
        """The count equity value and per-share figures divide by.

        The treasury-stock count when one has been built, otherwise trailing
        diluted weighted-average shares. Keeping both on the object rather than
        overwriting one with the other means a reader can always see which was
        used and what the other would have given.
        """
        return self.valuation_shares or self.diluted_shares

    @property
    def count_drift(self) -> float | None:
        """How far the latest quarter's basic count is from the year's average.

        A share of the diluted count, so of any equity value struck on it. Tried at
        six dates, the count on the filing's cover was on the side of the average
        this says in 677 of 725 trailing years.
        """
        if self.latest_basic_shares is None or self.basic_shares is None:
            return None
        return (self.latest_basic_shares - self.basic_shares) / self.diluted_shares

    def provenance_rows(self) -> list[dict[str, str]]:
        return [p.as_row() for p in self.provenance.values()]


_MM = 1e6

# How far a balance-sheet fact may sit from the balance-sheet date and still be
# read as describing it. Mirrors ``CompanyFacts.resolve_instant``'s own default,
# and is repeated here rather than imported because the controls need to ask the
# same question of concepts the ladders never resolve from.
_INSTANT_TOLERANCE_DAYS = 20

# A filer whose last fact for a concept is older than this has stopped tagging
# it: KLA's last OperatingIncomeLoss is from 2015, Take-Two's last diluted share
# count from 2024.
_LAPSED_DAYS = 730


class _Reader:
    """One filer's facts, read as of its balance-sheet date, in millions.

    Each figure read leaves where it came from in ``provenance``, and anything a
    reader of the statements should be told in ``warnings``.
    """

    def __init__(self, facts: CompanyFacts, as_of: date) -> None:
        self.facts = facts
        self.as_of = as_of
        self.provenance: dict[str, Provenance] = {}
        self.warnings: list[str] = []

    def flow(
        self,
        concept: str,
        ladder: Sequence[str],
        *,
        required: bool = True,
        annual_ok: bool = False,
        kind: str = "flow",
        magnitude: Sequence[str] = (),
    ) -> float | None:
        """A figure over the trailing twelve months."""
        value, source = self.facts.resolve_ttm(
            concept,
            ladder,
            self.as_of,
            kind=kind,
            required=required,
            allow_annual_fallback=annual_ok,
            magnitude=magnitude,
        )
        self.provenance[concept] = source
        if source.is_earlier_year:
            self.warnings.append(
                f"{concept[:1].upper()}{concept[1:]} is reported only annually, so "
                "the figure shown covers "
                f"{source.periods[0] if source.periods else 'the latest fiscal year'}, "
                "not the trailing twelve months."
            )
        return None if value is None else value / _MM

    def instant(
        self,
        concept: str,
        ladder: Sequence[str],
        *,
        required: bool = True,
        default: float | None = None,
    ) -> float | None:
        """A balance at the balance-sheet date."""
        value, source = self.facts.resolve_instant(
            concept, ladder, self.as_of, required=required, default_when_absent=default
        )
        self.provenance[concept] = source
        return None if value is None else value / _MM

    def balance(self, concept: str, ladder: Sequence[str]) -> float:
        """A balance that is zero where no tag reports it."""
        return self.instant(concept, ladder, default=0.0) or 0.0

    def filed(self, ladder: Sequence[str]) -> float | None:
        """A balance to test others by, which leaves no line: None where not filed."""
        value, _ = self.facts.resolve_instant(
            "balance", ladder, self.as_of, required=False
        )
        return None if value is None else value / _MM

    def added(self, concept: str, names: Sequence[str]) -> float:
        """Balances filed under these tags, added as one line that names them all."""
        read = [
            self.facts.resolve_instant(concept, [name], self.as_of) for name in names
        ]
        latest = max((source for _, source in read), key=lambda s: s.filed)
        self.provenance[concept] = replace(latest, tag=" + ".join(names))
        return sum(value for value, _ in read) / _MM

    def trailing(self, ladder: Sequence[str]) -> tuple[float, Provenance]:
        """A trailing year to build another figure from, which leaves no line.

        Zero where not filed, and the source then names no tag.
        """
        value, source = self.facts.resolve_ttm(
            "flow", ladder, self.as_of, required=False
        )
        return (value or 0.0) / _MM, source

    def tag(self, concept: str) -> str | None:
        """The tag a figure already read came from, None where nothing reports it."""
        return self.provenance[concept].tag

    def by_period(self, ladder: Sequence[str]) -> dict[tuple[date, date], list[float]]:
        """The flows of the last two years under any tag of the ladder, by period."""
        recent = self.as_of - timedelta(days=_LAPSED_DAYS)
        flows: dict[tuple[date, date], list[float]] = {}
        for tag in tags.single(ladder):
            for f in self.facts.facts(tag):
                if not f.is_instant and f.end >= recent:
                    flows.setdefault((f.start, f.end), []).append(f.val)
        return flows

    def still_tags(self, ladder: Sequence[str]) -> bool:
        """Whether the filer has reported any flow in the ladder in two years."""
        return bool(self.by_period(ladder))


@dataclass
class _DebtLadder:
    """What the debt ladders resolved, and out of which tags.

    Kept as a record rather than a bare float because two downstream decisions
    need the winning tag and not just its value: whether the figure already
    contains finance leases, and whether the resolution is complete enough to
    stand beside a balance sheet at all.
    """

    total: float = 0.0
    current: float = 0.0
    noncurrent_tag: str | None = None
    current_tag: str | None = None
    combined_tag: str | None = None
    beside_tags: tuple[str, ...] = ()  # borrowings on lines of their own

    @property
    def source_tags(self) -> list[str]:
        lines = [self.noncurrent_tag, self.current_tag]
        if self.combined_tag:
            lines = [self.combined_tag]
        return [tag for tag in (*lines, *self.beside_tags) if tag]

    @property
    def _bundles_leases(self) -> bool:
        """Whether this filer demonstrably puts finance leases inside debt.

        True when any leg resolved from a concept whose name says so. It is a
        property of the filer rather than of the leg, which is what lets an
        ambiguous concept on the other leg be read the same way: Micron tags its
        non-current line ``LongTermDebtAndCapitalLeaseObligations`` and its
        current line ``DebtCurrent``, and its current line is finance lease to
        the last dollar.
        """
        return any(tag in tags.INCLUDES_FINANCE_LEASES for tag in self.source_tags)

    @property
    def current_or_none(self) -> float | None:
        """The current leg, or None where only a total resolved and cannot be split.

        A total read off one concept says nothing about how much of it falls due
        within the year, so reading its current leg as zero would be a guess.
        A total of zero splits trivially, and so does one whose current leg is
        tagged beside it.
        """
        if self.combined_tag is None or self.total == 0 or self.current:
            return self.current
        return None

    def _swallows(self, tag: str | None) -> bool:
        if tag in tags.INCLUDES_FINANCE_LEASES:
            return True
        return self._bundles_leases and tag in tags.MAY_INCLUDE_FINANCE_LEASES

    @property
    def swallows_noncurrent_lease(self) -> bool:
        return self._swallows(self.combined_tag or self.noncurrent_tag)

    @property
    def swallows_current_lease(self) -> bool:
        return self._swallows(self.combined_tag or self.current_tag)

    def describe(self) -> str:
        """One clause naming the tags the figure came from, for the bridge."""
        if not self.source_tags:
            return "no us-gaap debt concept resolved at the balance-sheet date"
        leases = (
            ", finance leases inside it"
            if self.swallows_noncurrent_lease or self.swallows_current_lease
            else ""
        )
        return " plus ".join(self.source_tags) + leases


class LookaheadError(AssertionError):
    """A figure dated D used a fact filed after D.

    Deliberately not a ``TechvalError``. A missing tag costs one row of a panel
    and the build carries on; lookahead invalidates the whole panel, so it is
    raised as an assertion failure and travels past every per-row handler.
    """


def assert_no_lookahead(fin: Financials, as_of: date) -> None:
    """Prove that nothing in these statements was filed after ``as_of``.

    Every line item in ``Financials`` carries a ``Provenance`` recording the tag,
    the periods and the filing date behind it. Walking that record tests what
    actually reached the statements, rather than what the caller intended to let
    through. A client built without a knowledge date, a cached payload reused
    from a later run, a fixture loaded by the wrong helper: all three pass every
    configuration check and all three are caught here.

    The test is the filing date, not the period end. A fiscal year ending
    2025-12-31 is not knowable on 2026-01-02; it becomes knowable when the 10-K
    is filed in February, and that is the date this compares. Line items with
    no filing date were defaulted to zero because no tag reports them, so there
    is nothing for them to have seen early.
    """
    late: list[str] = []
    for prov in fin.provenance.values():
        if not prov.filed:
            continue
        filed = date.fromisoformat(prov.filed)
        if filed > as_of:
            late.append(
                f"{prov.concept} (tag {prov.tag or '-'}) filed {filed}, "
                f"{(filed - as_of).days} days after the valuation date"
            )
    if late:
        raise LookaheadError(
            f"{fin.ticker} valued as of {as_of} used "
            f"{counted(len(late), 'figure')} that "
            f"{'was' if len(late) == 1 else 'were'} not on file until later:\n  "
            + "\n  ".join(sorted(late))
            + "\n  Build the client with knowledge_date set to the valuation date."
        )


def _explicitly_zero(facts: CompanyFacts, as_of: date, tag: str) -> bool:
    """Whether the filer states a zero balance for this concept AT this date.

    Distinct from the concept being absent. An absent tag is silence and a
    reported zero is an assertion, and the difference decides whether a
    total-by-definition concept is being used as a total or as a non-current
    line.
    """
    at_date = [
        f
        for f in facts.facts(tag)
        if f.is_instant
        and f.end <= as_of
        and (as_of - f.end).days <= _INSTANT_TOLERANCE_DAYS
    ]
    return bool(at_date) and at_date[-1].val == 0


def _left_over(
    read: _Reader,
    total: Sequence[str],
    lines: Iterable[Sequence[str]],
    parts: Iterable[Sequence[str]],
) -> list[float]:
    """What a total of the balance sheet leaves once its other lines are out.

    A tag does not say whether it is a line of the balance sheet or a part of one,
    so the lines that are parts at some filers are taken out and left in. Empty
    where the total is not filed.
    """
    filed = read.filed(total)
    if filed is None:
        return []
    left = [filed - sum(read.filed(names) or 0.0 for names in lines)]
    for names in parts:
        part = read.filed(names)
        if part:
            left += [amount - part for amount in left]
    return left


def _is_left(amount: float, left: list[float], total: float) -> bool:
    """Whether a total adds up with an amount, to a ten-thousandth of the total."""
    return any(abs(amount - other) <= 1e-4 * total for other in left)


def _current_debt(read: _Reader) -> tuple[float, float]:
    """The current debt line, and the short-term borrowings beside it if any are.

    ``DebtCurrent`` is the whole. Without it a filer can tag the current maturities
    of its long-term debt and its borrowings of under a year, and the second is a
    line beside the first at Fidelity National, the whole of the two at IBM and a
    part of the first at Time Warner. They are added only where current liabilities
    add up with both, and otherwise the larger is read, which may hold the other.
    """
    concept = "current debt"
    current = read.balance(concept, tags.DEBT_CURRENT)
    due = read.filed(tags.CURRENT_MATURITIES)
    other = read.filed(tags.SHORT_TERM_BORROWINGS)
    if read.tag(concept) == "DebtCurrent" or not due or not other or due == other:
        return current, 0.0
    total = read.filed(tags.CURRENT_LIABILITIES) or 0.0
    left = _left_over(
        read,
        tags.CURRENT_LIABILITIES,
        tags.CURRENT_LIABILITY_LINES,
        tags.CURRENT_LIABILITY_LINES_OR_PARTS,
    )
    one_alone = _is_left(due, left, total) or _is_left(other, left, total)
    if due > 0 and _is_left(due + other, left, total) and not one_alone:
        return (
            read.balance(concept, tags.CURRENT_MATURITIES),
            read.balance("short-term borrowings", tags.SHORT_TERM_BORROWINGS),
        )
    if other > current:
        current = read.balance(concept, tags.SHORT_TERM_BORROWINGS)
    return current, 0.0


def _holds_current_maturities(read: _Reader, debt: float, current: float) -> bool:
    """Whether ``LongTermDebt`` cannot be the non-current line, so must be the total.

    It is the total where it equals what is due within the year, where it is the sum
    of the maturity table, whose first year is due, where it covers that year's debt
    and the non-current notes tagged beside it, and where it is more than the filer's
    non-current liabilities. The last is how a company in default looks: Audacy's
    1,922mm had all fallen due in 2023 and was counted twice.
    """
    years = sum(read.filed([tag]) or 0.0 for tag in tags.DEBT_MATURITIES)
    notes = read.filed(tags.NOTES_NONCURRENT)
    if debt == current or abs(debt - years) <= 0.001 * debt:
        return True
    if notes and debt >= 0.999 * (notes + current):
        return True
    owed, due = read.filed(tags.LIABILITIES), read.filed(tags.CURRENT_LIABILITIES)
    if owed is None or due is None:
        return False
    return debt > owed - due - (read.filed(tags.LIABILITIES_FROZEN) or 0.0)


def _unsplit_debt(read: _Reader) -> float:
    """The debt of a filer that gives it by kind and not by when it falls due, or zero.

    A credit line with no other kind beside it is all of it. Syntel had drawn 138.4mm
    at the end of 2013, and only the 7.4mm due within the year has a line of its own.

    Otherwise the kinds are added where they are what the other liabilities leave.
    Digital Realty files 16,014.0mm of senior notes, 432.5mm of term loans, 842.2mm of
    secured debt and 708.0mm on its credit line at 2026-03-31, and no total. They come
    to 17,996.6mm, and so does all it owes less its other lines. That is so at its 22
    quarter ends since December 2020, though two 10-Ks left the credit line to the next
    10-Q, and at none of the 41 before. The line then had a name of its own.
    """
    kinds = read.filed(tags.UNSPLIT_DEBT)
    if not kinds:
        return 0.0
    if kinds != read.filed(tags.CREDIT_LINE):
        owed = read.filed(tags.LIABILITIES)
        other = sum(read.filed([tag]) or 0.0 for tag in tags.UNSPLIT_LIABILITY_LINES)
        if owed is None or abs(owed - other - kinds) > 1e-3 * owed:
            return 0.0
    return read.balance("total debt", tags.UNSPLIT_DEBT)


def _unnamed(read: _Reader) -> tuple[float, list[bool]] | None:
    """The long-term liabilities no line but debt accounts for, and which lines do.

    None where the filer gives no total for its long-term liabilities.
    """
    owed = read.filed(tags.NONCURRENT_LIABILITIES)
    if owed is None:
        whole = read.filed(tags.LIABILITIES)
        due = read.filed(tags.CURRENT_LIABILITIES)
        if whole is None or due is None:
            return None
        owed = whole - due
    lines = [
        read.filed(names)
        for names in (
            *tags.NONCURRENT_LIABILITY_LINES_OR_PARTS,
            tags.CONVERTIBLE_NONCURRENT,
            tags.OWED_TO_AFFILIATES,
        )
    ]
    return owed - sum(line or 0.0 for line in lines), [bool(line) for line in lines]


def _carried_debt(read: _Reader) -> float:
    """Long-term debt at a quarter that leaves it out, from the year end, or zero.

    T-Mobile's 10-Qs file it under an axis the API does not return. What it owed at
    the year end is moved by the change in the long-term liabilities that have no
    name, which are its debt and a few small lines: 81,147mm less 2,714mm at June
    2026, where the balance sheet has 78,504mm. A line that comes or goes would move
    them as well, so nothing is carried unless both sheets have the same ones, nor
    where the debt was not nearly all of what had no name.
    """
    ends = [
        f.end
        for tag in tags.DEBT_STRICTLY_NONCURRENT
        for f in read.facts.facts(tag)
        if f.is_instant and f.val and f.end < read.as_of
    ]
    if not ends or (read.as_of - max(ends)).days > _DEBT_LOOKBACK_DAYS:
        return 0.0
    before = _Reader(read.facts, max(ends))
    then, now = _unnamed(before), _unnamed(read)
    if then is None or now is None or then[1] != now[1]:
        return 0.0
    owed = before.balance("long-term debt", tags.DEBT_STRICTLY_NONCURRENT)
    if owed < 0.9 * then[0]:
        return 0.0
    carried = owed + now[0] - then[0]
    if carried < _MATERIAL_DEBT:
        return 0.0
    read.provenance["long-term debt"] = replace(
        before.provenance["long-term debt"],
        method="derived: the last balance filed, moved by the liabilities with no name",
    )
    read.warnings.append(
        f"The long-term debt at {read.as_of} is worked out, because the filing gives "
        f"no figure the API returns. It was {owed:,.1f}mm at {before.as_of}, and the "
        "long-term liabilities under no name have changed by "
        f"{now[0] - then[0]:,.1f}mm since, which leaves {carried:,.1f}mm. Check it "
        "against the balance sheet."
    )
    return carried


def _straight_debt(read: _Reader) -> _DebtLadder:
    """Borrowings, from the balance-sheet split, or a combined tag if that is all.

    The precedence is a judgment and not a lookup, because a combined tag
    overlaps its own components. Verizon at 2025-12-31 reports
    ``LongTermDebtAndCapitalLeaseObligations`` 139,532mm, ``DebtCurrent``
    18,618mm and ``LongTermDebtAndCapitalLeaseObligationsIncludingCurrentMaturities``
    157,709mm for the same balance sheet; adding all three triple counts the
    current maturities and returns roughly twice the debt the company has.

    So the split wins whenever both of its legs resolve, and the combined ladder
    is consulted in two cases only.

    *Neither leg resolved.* Some filers publish only a total and never the pair.
    Resolving the pair alone returns zero for them, which reads as a debt-free
    company and understates enterprise value by the whole balance.

    *One leg resolved and the other did not.* This is the case that produced the
    Verizon error and it is the reason the old rule was not enough. The old code
    consulted the combined ladder only when the split was completely empty, so a
    filer whose current portion resolved and whose long-term portion did not
    returned the current portion alone and looked entirely healthy doing it:
    Verizon printed 21,783mm of debt against 165,231mm on the face of its Q2 2026
    balance sheet. Where one leg is missing the combined figure is the better
    answer whenever it is larger, and it is taken INSTEAD of the split rather
    than added to it, so the overlap can never be counted twice.

    *A leg still missing after that*, or filed as zero, is looked for by kind. TTEC tags
    its borrowings as a line of credit and Cadence as unsecured debt, neither with a
    total, and both read as though they had none.

    *No long-term leg after that either* is a filer that gives its debt by kind and not
    by when it falls due. See ``_unsplit_debt``.

    Nothing here fabricates the missing leg. A filer that reports no debt concept
    at all still resolves zero, which for Datadog is the truth; ``_debt_control``
    is what separates a true zero from a lost one.
    """
    noncurrent = read.balance("long-term debt", tags.DEBT_NONCURRENT)
    current, beside = _current_debt(read)
    nc_tag, cur_tag = read.tag("long-term debt"), read.tag("current debt")
    beside_tags = (read.tag("short-term borrowings"),) if beside else ()
    split = noncurrent + current + beside

    # ``LongTermDebt`` is a non-current line for Adobe and Qualcomm and a total
    # for Microsoft and Dell, and the taxonomy does not settle which. Where the
    # filer states a non-current balance of ZERO at the same date the figure can
    # only be a total, and adding a current leg to it would report the debt
    # twice. See ``tags.DEBT_TOTAL_BY_DEFINITION``.
    if nc_tag in tags.DEBT_TOTAL_BY_DEFINITION and (
        any(
            _explicitly_zero(read.facts, read.as_of, tag)
            for tag in tags.DEBT_STRICTLY_NONCURRENT
        )
        or cur_tag in tags.CURRENT_MATURITIES
        and _holds_current_maturities(read, noncurrent, current)
    ):
        return _DebtLadder(
            max(noncurrent, current) + beside,
            current + beside,
            combined_tag=nc_tag,
            beside_tags=beside_tags,
        )

    if not (nc_tag and cur_tag):
        combined = read.balance("total debt", tags.DEBT_COMBINED)
        comb_tag = read.tag("total debt")
        if comb_tag and combined > split:
            return _DebtLadder(combined, combined_tag=comb_tag)
    # None of one kind is not none of the rest. Cadence's 10-K for 2023 has nothing
    # drawn on its credit line and 349.3mm of notes due within the year.
    if not noncurrent:
        noncurrent = read.balance(
            "long-term debt", [*tags.DEBT_NONCURRENT, *tags.DEBT_NONCURRENT_BY_KIND]
        )
    # Equinix's LongTermDebt holds the notes it also tags as current, so beside
    # a figure that may be the total a missing current leg is left missing.
    if not current and nc_tag not in tags.DEBT_TOTAL_BY_DEFINITION:
        current = read.balance(
            "current debt",
            [
                *tags.DEBT_CURRENT,
                *tags.DEBT_CURRENT_BY_KIND,
                *tags.DEBT_CURRENT_PAST,
            ],
        )
    cur_tag = read.tag("current debt")
    if not read.tag("long-term debt") and cur_tag in (None, tags.CREDIT_LINE_DUE):
        unsplit = _unsplit_debt(read)
        if unsplit > current:
            return _DebtLadder(
                unsplit, current + beside, combined_tag=read.tag("total debt")
            )
    if not read.tag("long-term debt"):
        noncurrent = _carried_debt(read)
    return _DebtLadder(
        noncurrent + current + beside,
        current + beside,
        noncurrent_tag=read.tag("long-term debt"),
        current_tag=cur_tag,
        beside_tags=beside_tags,
    )


def _long_term_left(read: _Reader, debt: _DebtLadder) -> tuple[list[float], float]:
    """What the long-term liabilities leave after the debt read and their other lines.

    With the total it is taken from, and empty where the filer does not say what of its
    debt or its liabilities is long-term. T-Mobile totals the long-term ones alone.
    """
    total, lines = tags.LIABILITIES, [tags.CURRENT_LIABILITIES]
    if read.filed(total) is None:
        total, lines = tags.NONCURRENT_LIABILITIES, []
    elif read.filed(tags.CURRENT_LIABILITIES) is None:
        return [], 0.0
    if debt.current_or_none is None:
        return [], 0.0
    left = _left_over(
        read,
        total,
        [*lines, tags.CONVERTIBLE_NONCURRENT],
        tags.NONCURRENT_LIABILITY_LINES_OR_PARTS,
    )
    long_term = debt.total - debt.current_or_none
    return [owed - long_term for owed in left], read.filed(total) or 0.0


def _with_own_lines(read: _Reader, debt: _DebtLadder) -> _DebtLadder:
    """Adds long-term debt on lines beside the one the ladders read.

    Cumulus has its loan under ``LongTermDebtNoncurrent``, 1,705.6mm at 2017-09-30, and
    605.7mm of senior notes on another line. The name of the second does not say
    whether the first holds it, and at Equinix the first does. So it is added where the
    long-term liabilities come to the debt with it and not without it: Cumulus's less
    their other lines are 2,311.2mm.

    Where they have room for it but do not add up, it is named in a warning.
    """
    held = {tag for source in debt.source_tags for tag in source.split(" + ")}
    beside = {
        tag: owed
        for tag in (*tags.DEBT_ON_ITS_OWN_LINE, *tags.OWED_TO_AFFILIATES)
        if tag not in held and (owed := read.filed([tag]))
    }
    left, total = _long_term_left(read, debt) if beside else ([], 0.0)
    if not left or _is_left(0.0, left, total):
        return debt
    known = [tag for tag in beside if tag in tags.DEBT_ON_ITS_OWN_LINE]
    for count in range(1, len(known) + 1):
        for lines in combinations(known, count):
            if _is_left(sum(beside[tag] for tag in lines), left, total):
                concept = "long-term debt on its own line"
                return replace(
                    debt,
                    total=debt.total + read.added(concept, lines),
                    beside_tags=(*debt.beside_tags, read.tag(concept)),
                )
    room = min(left)
    fits = [
        f"{tag} {owed:,.1f}mm"
        for tag, owed in beside.items()
        if _MATERIAL_DEBT <= owed <= room
    ]
    if fits:
        read.warnings.append(
            f"{listed(fits)} {'is' if len(fits) == 1 else 'are'} filed at {read.as_of} "
            f"beside the {debt.total:,.1f}mm of debt read, and {room:,.1f}mm of the "
            "long-term liabilities is under no other name. There may be debt on a line "
            "of its own that is not counted."
        )
    return debt


def _with_frozen_debt(read: _Reader, debt: _DebtLadder) -> _DebtLadder:
    """Adds what a filer in Chapter 11 borrowed before it went in.

    It leaves the debt lines for "liabilities subject to compromise" until a plan is
    confirmed: 11,446mm of Frontier's 17,266mm at 2021-03-31. Cumulus goes on tagging
    it as debt as well, and the debt read is then more than all that is not frozen.
    """
    frozen = read.filed(tags.DEBT_FROZEN)
    if not frozen:
        return debt
    read.warnings.append(
        f"The filer was in Chapter 11 at {read.as_of}, with {frozen:,.1f}mm of debt "
        "and interest frozen until a plan is confirmed. It is counted as debt. The "
        "plan can leave the common shares nothing, whatever the value here."
    )
    owed = read.filed(tags.LIABILITIES)
    all_frozen = read.filed(tags.LIABILITIES_FROZEN) or frozen
    if owed is not None and debt.total > owed - all_frozen:
        return debt
    concept = "debt frozen in Chapter 11"
    return replace(
        debt,
        total=debt.total + read.balance(concept, tags.DEBT_FROZEN),
        beside_tags=(*debt.beside_tags, read.tag(concept)),
    )


def _lease(
    read: _Reader,
    label: str,
    noncurrent: Sequence[str],
    current: Sequence[str],
    combined: Sequence[str],
) -> tuple[float, float]:
    """A lease liability as (non-current, current), from its split or its total.

    Same precedence as the debt ladder and for the same reason: a combined figure
    overlaps its own components and must replace them rather than join them.
    Microsoft's 2026 10-K tags ``FinanceLeaseLiability`` and neither of the split
    concepts, so a split-only resolution reads its 66,594mm of finance leases as
    zero, against 40,294mm of straight debt.

    A combined figure cannot be split back apart, so it is returned whole against
    the non-current leg. That matters only where the debt ladder swallows one leg
    and not the other, and attributing an unsplit lease to the long end is the
    conservative reading of a balance whose weighted average term runs to years.
    """
    nc = read.balance(f"{label}, non-current", noncurrent)
    cur = read.balance(f"{label}, current", current)
    if read.tag(f"{label}, non-current") and read.tag(f"{label}, current"):
        return nc, cur
    total = read.balance(f"{label}, total", combined)
    return (total, 0.0) if total > nc + cur else (nc, cur)


@dataclass
class _Financing:
    """Debt, convertible notes and leases, each borrowing counted once.

    ``current`` holds the part of each falling due within the year, under the
    concept it was read as. The debt's or the notes' is None where only a total
    resolved.
    """

    straight: float
    convertible: float
    operating_lease: float
    finance_lease: float
    finance_lease_inside_debt: float
    debt: _DebtLadder
    current: dict[str, float | None]

    @property
    def due_within_a_year(self) -> float | None:
        debt, notes, operating, finance = self.current.values()
        if debt is None or notes is None:
            return None
        return debt + notes + operating + finance


def _financing(read: _Reader) -> _Financing:
    """What the filer owes, resolved together because the answers overlap.

    A debt tag named "debt and capital lease obligations" already carries the
    lease the lease ladder is about to resolve, and convertible notes can be
    tagged on a straight-debt line as well as on their own.
    """
    debt = _with_frozen_debt(read, _with_own_lines(read, _straight_debt(read)))
    finance_nc, finance_cur = _lease(
        read,
        "finance lease liability",
        tags.FINANCE_LEASE_NONCURRENT,
        tags.FINANCE_LEASE_CURRENT,
        tags.FINANCE_LEASE_COMBINED,
    )
    operating_nc, operating_cur = _lease(
        read,
        "operating lease liability",
        tags.OPERATING_LEASE_NONCURRENT,
        tags.OPERATING_LEASE_CURRENT,
        tags.OPERATING_LEASE_COMBINED,
    )

    inside_debt = 0.0
    if debt.swallows_noncurrent_lease and finance_nc:
        inside_debt += finance_nc
        finance_nc = 0.0
    if debt.swallows_current_lease and finance_cur:
        inside_debt += finance_cur
        finance_cur = 0.0
    if inside_debt:
        read.warnings.append(
            f"{inside_debt:,.1f}mm of finance lease liabilities is inside the "
            f"debt figure, because the filer tags its debt line as "
            f"{' and '.join(debt.source_tags)}. It is not added a second time "
            "through the lease line."
        )

    # Zscaler's convertible notes are its LongTermDebt too, which the straight
    # ladder reaches when nothing ranks above it. The same balance to the dollar
    # at the same date is the notes read twice, not a second borrowing, so it is
    # counted once, as convertible debt, where the bridge decides what it is. A
    # total holding the notes AND other borrowings is not told apart this way.
    convertible_nc = read.balance(
        "convertible notes, non-current", tags.CONVERTIBLE_NONCURRENT
    )
    convertible_cur = read.balance(
        "convertible notes, current", tags.CONVERTIBLE_CURRENT
    )
    convertible = convertible_nc + convertible_cur
    straight = debt.total
    if not straight and not convertible and read.filed(tags.CONVERTIBLE_UNSPLIT):
        convertible = read.balance("convertible notes", tags.CONVERTIBLE_UNSPLIT)
        convertible_cur = None
    if convertible > 0 and abs(straight - convertible) < 1e-6:
        read.warnings.append(
            f"Straight debt: {debt.describe()} reads {straight:,.1f}mm, the same "
            f"balance as the convertible notes at {read.as_of}, so it is the notes "
            "tagged twice and is counted once, as convertible debt."
        )
        straight = 0.0

    return _Financing(
        straight=straight,
        convertible=convertible,
        operating_lease=operating_nc + operating_cur,
        finance_lease=finance_nc + finance_cur,
        finance_lease_inside_debt=inside_debt,
        debt=debt,
        current={
            "current debt": debt.current_or_none,
            "convertible notes, current": convertible_cur,
            "operating lease liability, current": operating_cur,
            "finance lease liability, current": finance_cur,
        },
    )


def _left_for_securities(read: _Reader) -> list[float]:
    """What the other lines of current assets leave, however they are added up."""
    lines = (tags.CASH, *tags.CURRENT_LINES)
    return _left_over(read, tags.CURRENT_ASSETS, lines, tags.CURRENT_LINES_OR_PARTS)


def _short_term_investments(read: _Reader) -> float:
    """The securities among current assets, by the figure that makes those add up.

    NVIDIA's 76,926mm and Zoom's 5,981mm were filed under names that do not say
    they are current, which other filers use for all they hold. Where current assets
    add up with one of those and not with the ladder's figure, it is the line.
    """
    concept = "short-term investments"
    held = read.balance(concept, tags.SHORT_TERM_INVESTMENTS)
    left = _left_for_securities(read)
    total = read.filed(tags.CURRENT_ASSETS) or 0.0
    if _is_left(held, left, total):
        return held
    for rung in tags.SECURITIES_OF_ANY_TERM:
        other = read.filed([rung])
        if other and _is_left(other, left, total):
            read.balance(concept, [rung])
            read.provenance[concept].note = "current assets add up with this figure"
            return other
    return held


_INVESTMENTS = [
    *tags.LONG_TERM_INVESTMENTS,
    *tags.LONG_TERM_SECURITIES,
    *tags.OTHER_LONG_TERM_INVESTMENTS,
    *tags.EQUITY_METHOD_STAKES,
    *tags.PRIVATE_STAKES,
]
# The ways a filer splits its long-term investments: on one line, as its securities
# and the rest, or by kind.
_INVESTMENT_SPLITS = (
    (tags.LONG_TERM_INVESTMENTS,),
    (tags.LONG_TERM_SECURITIES, tags.OTHER_LONG_TERM_INVESTMENTS),
    (tags.LONG_TERM_SECURITIES, tags.EQUITY_METHOD_STAKES, tags.PRIVATE_STAKES),
)


def _filed_for_each(read: _Reader, kinds: Iterable[Sequence[str]]) -> dict[str, float]:
    """The first amount filed for each kind. The same one twice is one balance."""
    found: dict[str, float] = {}
    for names in kinds:
        for name in names:
            amount = read.filed([name]) or 0.0
            if amount > 0:
                if amount not in found.values():
                    found[name] = amount
                break
    return found


def _long_term_investments(read: _Reader) -> float:
    """Securities due after a year and stakes in other companies, as carried.

    The tags do not say which of them hold which. Microsoft's stakes are parts of its
    line, and ServiceNow's are a line beside its securities. So what is read is the
    most that one way of splitting them comes to, out of what the balance sheet has
    room for beside its property, goodwill and intangibles. U.S. Cellular's line took
    in its licences and goodwill, and Uber's securities its shares in private
    companies, and neither fits. Where nothing fits it is those lines that overlap,
    and the least is read.
    """
    concept = "long-term investments"
    held: dict[tuple[str, ...], float] = {}
    for kinds in _INVESTMENT_SPLITS:
        found = _filed_for_each(read, kinds)
        for size in range(1, len(found) + 1):
            for some in combinations(found, size):
                held[some] = sum(found[name] for name in some)
    if not held:
        read.balance(concept, _INVESTMENTS)
        return 0.0
    others = (tags.CURRENT_ASSETS, *tags.NONCURRENT_LINES)
    room = max(_left_over(read, tags.TOTAL_ASSETS, others, ()), default=math.inf)
    room += 1e-4 * (read.filed(tags.TOTAL_ASSETS) or 0.0)
    fit = [some for some, amount in held.items() if amount <= room]
    best = max(fit, key=held.get) if fit else min(held, key=held.get)
    return read.added(concept, best)


def _assets_less_liabilities(read: _Reader) -> float | None:
    """None where the filer gives no total for its liabilities, as AT&T, Comcast and
    Disney do not."""
    total, liabilities = read.filed(tags.TOTAL_ASSETS), read.filed(tags.LIABILITIES)
    return None if total is None or liabilities is None else total - liabilities


def _parents_equity(read: _Reader, nci: float) -> tuple[float, str] | None:
    """Equity without the minority's part of it, and the tag that gives it.

    A filer can give two totals, and the one that leaves less between its liabilities
    and its assets is right: from 2017 to 2019 Take-Two tagged its accumulated other
    comprehensive loss as the whole of its equity.
    """
    parents, whole = tags.EQUITY
    found = [
        (total - less, tag)
        for tag, less in ((parents, 0.0), (whole, nci))
        if (total := read.filed([tag])) is not None
    ]
    net = _assets_less_liabilities(read)
    if net is None:
        return found[0] if found else None
    return min(found, key=lambda equity: abs(net - nci - equity[0]), default=None)


def _outside_equity(read: _Reader, nci: float) -> float | None:
    """What the balance sheet holds between its liabilities and its equity."""
    net, equity = _assets_less_liabilities(read), _parents_equity(read, nci)
    return None if net is None or equity is None else net - nci - equity[0]


def _claim_outside_equity(
    read: _Reader, concept: str, ladder: Sequence[str], room: float
) -> float:
    """A claim tagged as standing outside equity, counted where there is room for it.

    As filed, a balance sheet leaves room for all of such a claim or for none.
    Digital Realty's for 2013 leaves none for the 124.1mm of redeemable interest
    in its notes, so equity has it already.
    """
    value = read.balance(concept, ladder)
    if 0 < value < 2 * room:
        return value
    del read.provenance[concept]
    return 0.0


def _unnamed_claim(read: _Reader, left: float) -> float:
    """What the balance sheet leaves outside equity under no tag that was read.

    BrightView's facts name nothing there and its balance sheet leaves 507mm.
    Whatever such a line is, it is ahead of the common. A thousandth of the
    balance sheet or less is rounding, or too little to move a value.
    """
    assets, source = read.facts.resolve_instant(
        "other claims outside equity", tags.TOTAL_ASSETS, read.as_of, required=False
    )
    if assets is None or not assets / _MM / 1_000 < left < math.inf:
        return 0.0
    read.provenance[source.concept] = replace(
        source,
        tag=None,
        method=(
            "derived: total assets less liabilities, equity and the claims tagged "
            "between them"
        ),
    )
    read.warnings.append(
        f"The {left:,.0f}mm that stands between liabilities and equity on the balance "
        "sheet has no tag that is read here. Whatever it is, it is ahead of the "
        "common, so it is counted with the preferred stock."
    )
    return left


def _owed_to_preferred(read: _Reader, line: float, outside: float) -> float:
    """Preferred stock inside equity, whose line may hold its par value alone.

    Microchip's is zero, and the 1,485mm its holders are owed is in paid-in
    capital with the common's. A line is either next to nothing beside the
    liquidation preference or nearly all of it. There is no such claim where the
    diluted count holds the shares the stock converts into, as T-Mobile's did in
    2017, or where the stock is what stands outside equity.
    """
    owed = read.filed(tags.PREFERRED_PREFERENCE) or 0.0
    in_the_count = any(
        f.val and f.end == read.as_of
        for tag in tags.PREFERRED_AS_SHARES
        for f in read.facts.facts(tag)
    )
    if line + outside >= owed / 2 or in_the_count:
        return line
    owed = read.balance("preferred stock", tags.PREFERRED_PREFERENCE)
    read.provenance["preferred stock"].note = (
        "the balance sheet's own line holds the par value alone"
    )
    return owed


def _deferred_revenue(read: _Reader) -> float:
    """What customers have paid for and not yet had: its two parts, or the one total."""
    current, later = tags.DEFERRED_REVENUE_CURRENT, tags.DEFERRED_REVENUE_NONCURRENT
    if read.filed(current) is None and read.filed(later) is None:
        # Windstream once tagged the total with its sign turned.
        if (read.filed(tags.DEFERRED_REVENUE_TOTAL) or 0.0) > 0:
            return read.balance("deferred revenue", tags.DEFERRED_REVENUE_TOTAL)
    return read.balance("deferred revenue, current", current) + read.balance(
        "deferred revenue, non-current", later
    )


def _common_equity(read: _Reader, nci: float, preferred: float) -> float | None:
    """What equity leaves the common holders after these two claims inside it."""
    equity = _parents_equity(read, nci)
    if equity is None:
        return None
    concept = "common equity"
    whole = read.instant(concept, [equity[1]])
    common = equity[0] - preferred
    if common != whole:
        _note(
            read.provenance[concept],
            f"less {whole - common:,.1f}mm of minority interest and preferred stock "
            "in it",
        )
    return common


def _claims(read: _Reader) -> dict[str, float | None]:
    """Minority interest and preferred stock, and the equity they leave the common.

    They are what beside debt is ahead of it. Each can stand inside equity, or
    outside it where the holder can make the company buy the stake back. Preferred
    stock is read first there, because Western Digital tags the same 876mm as its
    preferred stock and as redeemable minority interest.
    """
    nci = read.balance("non-controlling interest", tags.NCI)
    preferred = read.balance("preferred stock", tags.PREFERRED)
    outside = _outside_equity(read, nci)
    room = math.inf if outside is None else outside
    # Avaya's 130mm of preferred stock is outside equity and tagged as if in it.
    misplaced = 0 < preferred and abs(room - preferred) <= 0.01 * preferred
    if misplaced:
        room = 0.0
    outside_preferred = _claim_outside_equity(
        read, "preferred stock outside equity", tags.PREFERRED_OUTSIDE_EQUITY, room
    )
    outside_nci = _claim_outside_equity(
        read,
        "non-controlling interest outside equity",
        tags.NCI_OUTSIDE_EQUITY,
        room - outside_preferred,
    )
    outside_preferred += _unnamed_claim(
        read, room - outside_preferred - outside_nci
    )
    preferred = _owed_to_preferred(read, preferred, outside_preferred)
    return {
        "nci": nci + outside_nci,
        "preferred": preferred + outside_preferred,
        "common_equity": _common_equity(read, nci, 0.0 if misplaced else preferred),
        "goodwill": read.balance("goodwill", tags.GOODWILL),
    }


def _or_last_resort(
    read: _Reader, concept: str, ladder: list, last: list, may_omit: str
) -> float | None:
    """A line, read from ``last`` only where nothing in ``ladder`` covers the year.

    A tag in ``last`` is the whole line at some filers and a part of it at others,
    and nothing filed says which. A fiscal year of a tag that is always the whole
    beats a trailing one of a tag that may not be.
    """
    fuller = read.flow(concept, ladder, required=False, annual_ok=True)
    if fuller is not None:
        return fuller
    value = read.flow(concept, [*ladder, *last], required=False, annual_ok=True)
    if value is not None:
        _note(
            read.provenance[concept],
            "no other tag covers the year, and some filers leave "
            f"{may_omit} out of this one",
        )
    return value


def _note(source: Provenance, text: str) -> None:
    """Add a remark to what the provenance of a figure says already."""
    source.note = f"{source.note}; {text}" if source.note else text


def _property_alone(facts: CompanyFacts, total: str, as_of: date) -> bool:
    """Whether a D&A total is less than the amortisation filed for the same year.

    It is then the depreciation of property, as Cisco's 700mm for the year to July 2026
    is beside 916mm amortised. An amount that the balance sheet gives as amortised to
    date is not a year's: Arista's 10-K for 2024 tagged 159.9mm as both.
    """
    amortized = {(f.start, f.end): f.val for f in facts.facts(tags.AMORTIZATION)}
    shared = [f for f in facts.facts(total) if (f.start, f.end) in amortized]
    year = latest_annual(shared, as_of)
    if year is None or year.end <= as_of - timedelta(days=364):
        return False
    charge = amortized[year.start, year.end]
    to_date = facts.facts(tags.ACCUMULATED_AMORTIZATION)
    return year.val < charge and all(
        (f.end, f.val) != (year.end, charge) for f in to_date
    )


def depreciation_ladder(facts: CompanyFacts, as_of: date) -> list:
    """The D&A ladder, with the largest of the totals first, and of the sums.

    A total for property alone is read only with the amortisation added, and after
    depreciation and amortisation filed apart: Take-Two's has some of each in it.
    """

    def filed(rung: str | tuple[str, ...]) -> float:
        value, _ = facts.resolve_ttm(
            "D&A", [rung], as_of, required=False, allow_annual_fallback=True
        )
        return value or 0.0

    property_alone = [
        tag for tag in tags.DA_TOTALS if _property_alone(facts, tag, as_of)
    ]
    totals = [tag for tag in tags.DA_TOTALS if tag not in property_alone]
    return [
        *sorted(totals, key=filed, reverse=True),
        *sorted(tags.DA_SUMS, key=filed, reverse=True),
        *((tag, tags.AMORTIZATION) for tag in property_alone),
    ]


def earlier_depreciation(
    facts: CompanyFacts, as_of: date, later: Provenance
) -> tuple[float | None, Provenance]:
    """D&A for an earlier trailing year, under the tag ``later`` came from if filed.

    A fiscal year stands in for it only where one did for the later year.
    """
    ladder = depreciation_ladder(facts, as_of)
    if later.tag:
        parts = tuple(later.tag.split(" + "))
        same = parts if len(parts) > 1 else later.tag
        ladder = [same, *(rung for rung in ladder if rung != same)]
    value, source = facts.resolve_ttm(
        "D&A",
        ladder,
        as_of,
        required=False,
        allow_annual_fallback=later.is_earlier_year,
    )
    return (None if value is None else value / _MM), source


def _depreciation_alone(read: _Reader) -> float | None:
    """Depreciation as the whole charge, where the filer has little to amortise.

    Little is less than half a year's depreciation, which its amortisation is then a
    fraction of. Where the filer does not say what it has, nothing is read.
    """
    depreciation, source = read.trailing(tags.DEPRECIATION)
    left, held = read.facts.resolve_instant(
        "intangibles",
        tags.LEFT_TO_AMORTIZE,
        read.as_of,
        tolerance_days=366,
        required=False,
    )
    if left is None or left / _MM >= depreciation / 2:
        return None
    read.provenance["D&A"] = replace(source, concept="D&A")
    read.warnings.append(
        "D&A is depreciation alone, because the filer tags no amortisation. It had "
        f"{left / _MM:,.0f}mm of intangible assets left to amortise at "
        f"{held.periods[0]}."
    )
    return depreciation


def _depreciation(read: _Reader) -> float | None:
    ladder = depreciation_ladder(read.facts, read.as_of)
    value = _or_last_resort(
        read,
        "D&A",
        ladder,
        tags.DA_OTHER,
        "the amortisation of acquired intangibles",
    )
    for tag in tags.DA_TOTALS:
        if tag not in ladder:
            _note(
                read.provenance["D&A"],
                f"{tag} is less than the amortisation of intangibles alone, so it is "
                "not read as the whole charge",
            )
    return _depreciation_alone(read) if value is None else value


def _capital_expenditure(read: _Reader) -> float | None:
    """Capital spending, last of all from a software line that took property in.

    Veeva filed 3.1mm of property for the year to January 2020 and then 4.3mm for the
    two together, so in the last period filed under both, the line that holds the other
    is the larger. NetSuite's software was 2.1mm beside 20.3mm of property.
    """
    last = tags.CAPEX_OTHER
    merged, alone = (
        {(f.end, f.start): f.val for f in read.facts.facts(tag) if not f.is_instant}
        for tag in (tags.CAPEX_MERGED[0], tags.CAPEX[0])
    )
    both = merged.keys() & alone.keys()
    if both and merged[max(both)] >= alone[max(both)]:
        last = [*last, *tags.CAPEX_MERGED]
    return _or_last_resort(
        read,
        "capital expenditure",
        tags.CAPEX,
        last,
        "property and equipment",
    )


# What two readings of one amount may differ by, as a share of revenue.
_SAME_FIGURE = 1e-3


def _over_revenue_less_costs(read: _Reader, revenue: float, income: float) -> bool:
    """Whether tagged operating income is more than the filer's costs leave of revenue.

    It has to be in the trailing year and in most of the periods of the last two.
    Crown Castle's is in 3 of the 112 periods it has filed, 2020 among them, when it
    booked 362mm of other income beside its costs.
    """
    costs, source = read.trailing(tags.OPERATING_COSTS)
    if not source.tag or income <= (1 + _SAME_FIGURE) * revenue - costs:
        return False
    tagged, earned, spent = (
        read.by_period(ladder)
        for ladder in (tags.EBIT, tags.REVENUE, tags.OPERATING_COSTS)
    )
    shared = tagged.keys() & earned.keys() & spent.keys()
    over = [
        period
        for period in shared
        if max(tagged[period])
        > (1 + _SAME_FIGURE) * max(earned[period]) - max(spent[period])
    ]
    return 2 * len(over) > len(shared)


def _ebit(read: _Reader, revenue: float) -> float:
    """Operating income as tagged, or built up where the filer tags none of its own.

    That is a filer that has stopped tagging it, or never did, or tags the total of
    its segments in its place. Such a total is struck before corporate costs, so it
    is more than revenue less costs leaves, and more than pre-tax income does before
    interest. Disney's, DXC's and CSRA's are.

    One that tags it but too thinly to tile a trailing year is refused.
    """
    try:
        tagged = read.flow("EBIT", tags.EBIT)
    except MissingDataError:
        built = None if read.still_tags(tags.EBIT) else _ebit_from_pretax(read, revenue)
        if built is None:
            raise
        why = "the filer tags no recent operating income"
    else:
        if not _over_revenue_less_costs(read, revenue, tagged):
            return tagged
        built = _ebit_from_pretax(read, revenue)
        if built:
            most = built[0]
        else:  # the costs may have interest in them, as DXC's do
            costs, _ = read.trailing(tags.OPERATING_COSTS)
            most = revenue - costs + (_interest_expense(read) or 0.0)
        if tagged <= most + _SAME_FIGURE * revenue:
            return tagged
        why = (
            f"the {tagged:,.0f}mm the filer tags as operating income is the total of "
            "its segments, more than revenue less costs leaves"
        )
        if built is None:
            raise MissingDataError(
                "EBIT",
                ticker=read.facts.ticker,
                tags_tried=list(tags.EBIT),
                period=f"over the twelve months ended {read.as_of}",
                hint=f"{why}, and it does not tag what EBIT would be built from",
            )
    ebit, source = built
    read.provenance["EBIT"] = replace(source, note=why)
    read.warnings.append(
        f"EBIT: {why}, so EBIT is pre-tax income before interest, investees' income "
        "and other non-operating income, as far as those are tagged."
    )
    return ebit


def _interest_expense(read: _Reader, *, annual_ok: bool = False) -> float | None:
    """What borrowing cost over the trailing year, above zero where it cost anything.

    A tag for the expense is read by its size, whichever sign the filer gave it:
    Disney signs its annual facts negative and its quarterly ones positive.
    Charter and First Data tag only interest income less expense, which counts a
    cost as negative, so that figure is turned round, and is below zero where the
    filer's cash earned more than its debt cost. ``Financials.interest_is_net``
    says which kind a figure is.
    """
    value = read.flow(
        "interest expense",
        tags.INTEREST_EXPENSE,
        required=False,
        annual_ok=annual_ok,
        magnitude=tags.INTEREST_EXPENSE_GROSS,
    )
    if value is not None and tags.is_net_interest(read.tag("interest expense")):
        return -value
    return value


def _capitalised_interest(read: _Reader, debt: float) -> float | None:
    """Interest that went into the cost of an asset and not into the expense.

    A year of it cannot be more than the debt it was charged on. Verizon's 10-K
    for 2021 gave its 1,841mm as 1,841,000mm, against 147,907mm owed.
    """
    concept = "capitalised interest"
    value = read.flow(
        concept,
        tags.CAPITALISED_INTEREST,
        required=False,
        annual_ok=True,
        magnitude=tags.CAPITALISED_INTEREST,
    )
    if value is not None and 0 < debt < value:
        read.warnings.append(
            f"Capitalised interest is filed as {value:,.0f}mm, more than the "
            f"{debt:,.0f}mm of debt it was charged on, so it is taken as misfiled "
            "and left out."
        )
        value = None
    if value is None:
        # Most filers capitalise none, and need no line to say so.
        del read.provenance[concept]
    return value


def _after_costs(read: _Reader, revenue: float) -> list[float]:
    """What the filer's own costs leave of revenue, by their total and by their lines.

    Empty where it tags neither.
    """
    left = []
    for ladders in ([tags.OPERATING_COSTS], tags.COST_LINES):
        costs = [read.trailing(ladder) for ladder in ladders]
        if all(source.tag for _, source in costs):
            left.append(revenue - sum(cost for cost, _ in costs))
    return left


def _pretax_income(read: _Reader) -> float | None:
    """Pre-tax income as filed, or net income before the tax on it.

    PayPal, ON, Marvell and Shopify now tag it in their 10-Ks alone, which leaves no
    trailing year between them. Tried on 808 trailing years that are tagged, the two
    come to within half a percent of the figure filed in 797, once the share of what
    investees made is allowed for.

    None where a business sold or to be sold is in net income, since its tax is not in
    the tax line, or where others hold part of the company and only the parent's income
    is filed.
    """
    concept = "pre-tax income"
    filed = read.flow(concept, tags.PRETAX_INCOME, required=False)
    if filed is not None:
        return filed
    income, source = read.trailing(tags.WHOLE_INCOME)
    tax, taxed = read.trailing(tags.TAX_EXPENSE)
    if source.tag is None or taxed.tag is None:
        return None
    if any(any(flows) for flows in read.by_period(tags.DISCONTINUED).values()):
        return None
    minority = read.filed(tags.NCI) or read.filed(tags.NCI_OUTSIDE_EQUITY)
    if minority and source.tag != tags.WHOLE_INCOME[0]:
        return None
    read.provenance[concept] = replace(
        source,
        concept=concept,
        tag=f"{source.tag} + {taxed.tag}",
        method="derived: net income before the tax on it",
        filed=max(source.filed, taxed.filed),
        tags_tried=read.provenance[concept].tags_tried,
    )
    return income + tax


def _ebit_from_pretax(
    read: _Reader, revenue: float
) -> tuple[float, Provenance] | None:
    """EBIT built up from pre-tax income, for a filer that tags no operating income.

    IBM is the case: it files income before tax and interest expense, and no
    OperatingIncomeLoss in any period. KLA filed it until 2015 and not since.
    Interest goes back, and so does what is booked beside it: other non-operating
    income, and the share of what investees made where pre-tax income has it. A net
    interest figure is taken as filed. Otherwise the expense is added and the income
    taken out, unless revenue less costs says that other income already holds it, as
    KLA's does.

    Where operating income is tagged this comes within a tenth of a point of revenue
    of it in 336 of 636 trailing years. Pre-tax income plus interest expense, the
    rule before, did in 60. Not every filer tags each of the lines, so the warning
    says what may be left in. None without pre-tax income or any figure for interest.
    """
    pretax = _pretax_income(read)
    expense = _interest_expense(read)
    if pretax is None or expense is None:
        return None
    source = read.provenance["pre-tax income"]
    net = read.trailing(tags.INTEREST_NET)
    added = [] if net[0] else [(expense, read.provenance["interest expense"])]
    taken = [net, read.trailing(tags.OTHER_NONOPERATING_INCOME)]
    if tags.PRETAX_BEFORE_INVESTEES not in source.tag:
        taken.append(read.trailing(tags.INVESTEE_INCOME))

    def struck() -> float:
        return pretax + sum(v for v, _ in added) - sum(v for v, _ in taken)

    if added and not _is_left(struck(), _after_costs(read, revenue), revenue):
        taken.insert(0, read.trailing(tags.INTEREST_INCOME))
    lines = [("+", *line) for line in added] + [("-", *line) for line in taken]
    lines = [line for line in lines if line[1]]
    return struck(), Provenance(
        concept="EBIT",
        tag=" ".join([source.tag, *(f"{sign} {line.tag}" for sign, _, line in lines)]),
        method="derived: pre-tax income before interest and other non-operating income",
        periods=source.periods,
        forms=source.forms,
        filed=max(line.filed for line in (source, *(line for *_, line in lines))),
        tags_tried=list(tags.EBIT),
    )


def earlier_ebit(
    facts: CompanyFacts, as_of: date, revenue: float, later: Provenance
) -> tuple[float | None, Provenance]:
    """EBIT for an earlier trailing year, read the way ``later`` was, in millions.

    A change between two years is the business's only where both are read one way.
    DXC tags the total of its segments in every year. Its costs left more than that in
    the year to September 2021, so the tag stands, where the year before would be
    built up from pre-tax income: a loss of 3,692mm for the 1,353mm it tags.
    """
    if not later.method.startswith("derived"):
        value, source = facts.resolve_ttm("EBIT", tags.EBIT, as_of, required=False)
        return (None if value is None else value / _MM), source
    built = _ebit_from_pretax(_Reader(facts, as_of), revenue)
    return built or (
        None,
        Provenance(
            concept="EBIT",
            tag=None,
            method="unavailable",
            tags_tried=list(tags.PRETAX_INCOME),
        ),
    )


def _gross_profit(read: _Reader, revenue: float) -> float | None:
    """Gross profit as filed, or revenue less its cost where only the cost is filed.

    Alphabet, Meta and Netflix give the cost and strike no subtotal. Where a filer
    gives both, the two come to one figure in 280 of 289 trailing years.
    """
    filed = read.flow("gross profit", tags.GROSS_PROFIT, required=False)
    cost, source = read.trailing(tags.WHOLE_COST_OF_REVENUE)
    if filed is not None or cost <= 0:
        return filed
    earned = read.provenance["revenue"]
    read.provenance["gross profit"] = Provenance(
        concept="gross profit",
        tag=f"{earned.tag} - {source.tag}",
        method="derived: revenue less the cost of it",
        periods=source.periods,
        forms=source.forms,
        filed=max(earned.filed, source.filed),
        note="the filer tags no gross profit for these twelve months",
        tags_tried=[*tags.GROSS_PROFIT, *tags.WHOLE_COST_OF_REVENUE],
    )
    return revenue - cost


# How far outside the range the filer's own counts allow a trailing diluted
# count may sit before it is rebuilt, as a share of the basic count: room for
# counts filed in whole millions, as Disney and Verizon file theirs.
_DILUTION_SLACK = 0.001


def _within_filed_dilution(read: _Reader, diluted: float) -> float:
    """The trailing diluted count, rebuilt where tiling it made it impossible.

    Diluted averages of overlapping periods do not subtract the way basic ones
    do: each is struck on its own period's anti-dilution test and average price.
    Datadog lost money in the first nine months of 2023 and made it over the
    year, so its nine-month diluted count is the basic one and its annual count
    is not, and the fourth quarter recovered as the difference carried the whole
    year's dilution. Its trailing count at 2024-09-30 came to 376.37mm, against
    333.30mm basic and no filed period diluting by more than 26.26mm.
    CrowdStrike's went the other way, below its basic count, through 2025.

    A count is rebuilt when its excess over the basic average falls outside the
    range spanned by zero and the dilution the filer reported for each period
    ending in the trailing year: it becomes the basic average, which does
    subtract, plus the dilution filed for the latest such period, the longest
    where several end together. The range is the filer's own because a negative
    excess is not impossible in itself: Splunk filed diluted counts a fraction
    of a million below its basic ones.
    """
    facts, as_of = read.facts, read.as_of
    basic, basic_prov = facts.resolve_ttm(
        "basic shares", tags.BASIC_SHARES, as_of, kind="average", required=False
    )
    diluted_tag = read.tag("diluted shares")
    if basic is None or diluted_tag is None:
        return diluted
    basic /= _MM
    start = as_of - timedelta(days=364)
    by_period = {(f.start, f.end): f for f in facts.series(basic_prov.tag)}
    pairs = [
        (f, (f.val - by_period[(f.start, f.end)].val) / _MM)
        for f in facts.series(diluted_tag)
        if (f.start, f.end) in by_period and start <= f.end <= as_of
    ]
    if not pairs:
        return diluted
    low = min(0.0, *(dilution for _, dilution in pairs))
    high = max(0.0, *(dilution for _, dilution in pairs))
    slack = _DILUTION_SLACK * basic
    if basic + low - slack <= diluted <= basic + high + slack:
        return diluted
    latest, dilution = max(pairs, key=lambda pair: (pair[0].end, pair[0].days))
    period = f"{latest.start}..{latest.end}"
    rebuilt = basic + dilution
    tiled = read.provenance["diluted shares"]
    read.provenance["diluted shares"] = Provenance(
        concept="diluted shares",
        tag=f"{basic_prov.tag} + dilution from {diluted_tag}",
        method=f"basic weighted average ({basic_prov.method}) plus the dilution filed for {period}",
        periods=basic_prov.periods + [period],
        forms=basic_prov.forms + [latest.form],
        filed=max(filter(None, [basic_prov.filed, latest.filed.isoformat()])),
        note=(
            f"the diluted averages tiled to {diluted:,.2f}mm, outside the "
            f"{basic + low:,.2f}mm to {basic + high:,.2f}mm the filed counts allow"
        ),
        tags_tried=tiled.tags_tried,
        misfiled=basic_prov.misfiled | tiled.misfiled,
    )
    read.warnings.append(
        f"Diluted shares: tiling the trailing year from filed diluted averages gave "
        f"{diluted:,.2f}mm, outside the {basic + low:,.2f}mm to {basic + high:,.2f}mm "
        f"that the {basic:,.2f}mm basic average and the dilution filed for the "
        "trailing year's periods allow. Diluted averages of overlapping periods do "
        "not subtract, so the count is the basic average plus the "
        f"{dilution:,.2f}mm of dilution filed for {period}."
    )
    return rebuilt


def _operating_lease_cost(read: _Reader) -> float | None:
    """The cost of operating leases, under its usual names and then two others.

    Digital Realty has what it costs to run its buildings under one of the others,
    2,507mm in 2025, when it paid 158.7mm of rent. No other filer's is three times the
    rent it paid.
    """
    concept = "operating lease cost"
    cost = read.flow(concept, tags.OPERATING_LEASE_COST, required=False, annual_ok=True)
    if cost is not None:
        return cost
    names = tags.OPERATING_LEASE_COST_OTHER
    expense, paid = (
        read.facts.resolve_ttm(
            "rent", [tag], read.as_of, required=False, allow_annual_fallback=True
        )[0]
        for tag in (tags.LEASE_EXPENSE, tags.LEASE_PAYMENTS)
    )
    if expense and paid and expense > 3 * paid:
        names = [tag for tag in names if tag != tags.LEASE_EXPENSE]
    return read.flow(concept, names, required=False, annual_ok=True)


def _latest_basic_shares(read: _Reader) -> float | None:
    """The basic average over the quarter ending at the balance sheet, in millions.

    Basic rather than diluted, because a quarter recovered from diluted averages is
    not the quarter's own; see ``_within_filed_dilution``.
    """
    _, source = read.facts.resolve_ttm(
        "basic shares", tags.BASIC_SHARES, read.as_of, kind="average", required=False
    )
    if source.tag is None:
        return None
    count = read.facts.quarter_average(source.tag, read.as_of)
    return None if count is None else count / _MM


def _diluted_shares(read: _Reader) -> float:
    """The diluted weighted average count, or the basic count for a loss-maker that files no diluted one.

    Take-Two has filed a basic count and no diluted one for two years. With a
    net loss every potential share is anti-dilutive, so the diluted count the
    filer would report is the basic count, and that is what is used, with a
    warning. A profitable filer with no diluted count is refused: its basic
    count would leave out the dilution the per-share value has to carry. So is
    a filer that does file a diluted count but too thinly to tile a trailing
    year, MongoDB at some dates, since its own figure exists and is not this.
    A tiled count the filed counts cannot support is rebuilt; see
    ``_within_filed_dilution``.
    """
    try:
        diluted = read.flow("diluted shares", tags.DILUTED_SHARES, kind="average")
    except MissingDataError as missing:
        if read.still_tags(tags.DILUTED_SHARES):
            raise
        net_income = read.flow("net income", tags.NET_INCOME)
        if net_income is None or net_income >= 0:
            raise
        try:
            basic = read.flow("diluted shares", tags.BASIC_SHARES, kind="average")
        except MissingDataError as no_basic:
            # Both ladders were tried, so the refusal names both, not only
            # the basic one the fallback reached for last.
            raise MissingDataError(
                "diluted shares",
                ticker=missing.ticker,
                tags_tried=missing.tags_tried + no_basic.tags_tried,
                period=missing.period,
                hint=(
                    "with a net loss the basic weighted average would stand in for "
                    "the diluted one, and it cannot be tiled either"
                    + (f": {no_basic.hint}" if no_basic.hint else "")
                ),
            ) from no_basic
        read.warnings.append(
            f"Diluted shares: the filer reports no diluted count, and with a net loss "
            f"of {-net_income:,.1f}mm every potential share is anti-dilutive, so the "
            "basic weighted average is the diluted one."
        )
        return basic
    return _within_filed_dilution(read, diluted)


def _balance_sheet_date(facts: CompanyFacts, ticker: str) -> date:
    """The end of the latest period any revenue tag reports.

    Anchoring on revenue rather than on a balance keeps the income statement and
    the balance sheet on the same filing. Every tag in the ladder counts, not
    the first with any facts: a filer that migrated from one revenue tag to
    another leaves the old one in place forever, and anchoring on it would date
    the whole valuation to whenever that tag was retired, then pull a balance
    sheet to match. The result looks entirely normal and is years stale.
    """
    ladder = tags.single(tags.REVENUE)
    ends = [f.end for tag in ladder for f in facts.facts(tag) if not f.is_instant]
    if not ends:
        raise MissingDataError(
            "revenue",
            ticker=ticker,
            tags_tried=ladder,
            hint="no revenue tag in the ladder is reported by this filer",
        )
    return max(ends)


def _working_capital_source(
    fin: Financials, read: _Reader, owed: _Financing
) -> Provenance:
    """What operating working capital was built from, as any reported line says."""
    legs = [
        read.tag(concept)
        for concept, value in owed.current.items()
        if value and read.tag(concept)
    ]
    # Cash and short-term investments come out of current assets, as the figure
    # is computed; a concept no tag reports was read as zero and takes nothing
    # out, so it is not named.
    cash = [
        read.tag(concept)
        for concept in ("cash and equivalents", "short-term investments")
        if read.tag(concept)
    ]
    source = read.provenance["current assets"]
    return Provenance(
        concept="operating working capital",
        tag=" - ".join([source.tag, *cash, read.tag("current liabilities")])
        + (f" + {' + '.join(legs)}" if legs else ""),
        method=(
            "derived: current assets less cash and short-term investments, less "
            "current liabilities other than current debt and leases"
        ),
        periods=source.periods,
        forms=source.forms,
        filed=source.filed,
        note=(
            f"{fin.current_financing:,.1f}mm of current debt and leases taken back "
            "out of current liabilities"
        ),
    )


def _net_income_to_common(
    read: _Reader, net_income: float, diluted_shares: float
) -> float | None:
    """What the common holders earned, None where that is all of net income.

    The filed EPS is the judge: the figure tagged for them is used where it comes
    nearer to that, over the same count, than net income does. Super Micro's has a part
    for unvested stock taken out, which its diluted EPS puts back.
    """
    eps, _ = read.facts.resolve_ttm(
        "reported diluted EPS", tags.EPS_DILUTED, read.as_of, required=False
    )
    common, source = read.trailing(tags.NET_INCOME_TO_COMMON)
    if eps is None or source.tag is None or not diluted_shares:
        return None
    if source.tag == tags.NET_INCOME_TO_COMMON[1] and common >= net_income:
        return None
    if abs(common / diluted_shares - eps) >= abs(net_income / diluted_shares - eps):
        return None
    read.provenance["net income to common"] = replace(
        source, concept="net income to common"
    )
    return common


def build_financials(
    ticker: str,
    *,
    client: EdgarClient | None = None,
    facts: CompanyFacts | None = None,
) -> Financials:
    """Assemble normalized TTM statements for one filer."""
    if facts is None:
        if client is None:
            client = EdgarClient()
        facts = client.company_facts(ticker)

    read = _Reader(facts, _balance_sheet_date(facts, ticker))

    revenue, read.provenance["revenue"] = facts.resolve_revenue(read.as_of)
    revenue /= _MM
    ebit = _ebit(read, revenue)
    owed = _financing(read)

    fin = Financials(
        ticker=ticker.upper(),
        entity_name=facts.entity_name,
        cik=facts.cik,
        as_of=read.as_of,
        revenue=revenue,
        gross_profit=_gross_profit(read, revenue),
        ebit=ebit,
        da=_depreciation(read),
        sbc=read.flow(
            "stock-based compensation", tags.SBC, required=False, annual_ok=True
        ),
        net_income=read.flow("net income", tags.NET_INCOME),
        pretax_income=_pretax_income(read),
        tax_expense=read.flow("income tax expense", tags.TAX_EXPENSE, required=False),
        interest_expense=_interest_expense(read, annual_ok=True),
        capitalised_interest=_capitalised_interest(
            read, owed.straight + owed.convertible + owed.finance_lease
        ),
        operating_lease_cost=_operating_lease_cost(read),
        capex=_capital_expenditure(read),
        cfo=read.flow("cash from operations", tags.CFO, required=False, annual_ok=True),
        diluted_shares=_diluted_shares(read),
        basic_shares=read.flow(
            "basic shares", tags.BASIC_SHARES, kind="average", required=False
        ),
        latest_basic_shares=_latest_basic_shares(read),
        cash=read.instant("cash and equivalents", tags.CASH),
        short_term_investments=_short_term_investments(read),
        long_term_investments=_long_term_investments(read),
        straight_debt=owed.straight,
        convertible_debt=owed.convertible,
        operating_lease_liability=owed.operating_lease,
        finance_lease_liability=owed.finance_lease,
        finance_lease_inside_debt=owed.finance_lease_inside_debt,
        debt_tags=tuple(owed.debt.source_tags),
        debt_basis=owed.debt.describe(),
        **_claims(read),
        current_assets=read.instant(
            "current assets", tags.CURRENT_ASSETS, required=False
        ),
        current_liabilities=read.instant(
            "current liabilities", tags.CURRENT_LIABILITIES, required=False
        ),
        current_financing=owed.due_within_a_year,
        deferred_revenue=_deferred_revenue(read),
        provenance=read.provenance,
        warnings=read.warnings,
        facts=facts,
    )
    fin.net_income_to_common = _net_income_to_common(
        read, fin.net_income, fin.diluted_shares
    )
    if fin.operating_working_capital is not None:
        read.provenance["operating working capital"] = _working_capital_source(
            fin, read, owed
        )
    _run_controls(fin, facts, read.as_of, read.warnings)
    return fin


# Below this a debt gap is a rounding artefact rather than a missing line. USD
# millions, absolute rather than relative: a hundred million dollars of debt that
# the ladder cannot see is worth naming on any company large enough to be in a
# TMT comp set, and a relative threshold would switch the control off on exactly
# the balance sheets where it matters most.
_MATERIAL_DEBT = 100.0

# And a relative floor beside it, because the concepts being compared are struck
# on different bases. Broadcom tags DebtLongtermAndShorttermCombinedAmount at
# 61,079mm for 2026-08-02 against 59,419mm of carrying value on the balance
# sheet: the difference is unamortised discount, not a missing line. A control
# that printed a flag for that would teach a reader to skip the flag on the
# company where it means something, which is the failure mode the whole block is
# written against.
_DEBT_GAP_SHARE = 0.05

# How far short the ladder may fall before the figure is refused rather than
# flagged. Half again is deliberately loose. A concept in ``DEBT_CROSSCHECK`` is
# bounded above by total borrowings, so any excess at all is evidence of a gap,
# but the concepts are struck on different bases: a footnote total may be before
# unamortised discount, a fair-value table may be dated a quarter earlier. Under
# this multiple the reader gets a warning and the number; over it the resolution
# is not a debt figure, it is a fragment of one, and printing it is worse than
# printing nothing.
_DEBT_REFUSAL_MULTIPLE = 1.5

# How far back the control will look for a debt balance the current balance sheet
# no longer shows. One annual reporting cycle plus slack, and the bound is what
# makes the stale arm mean anything: a balance reported at the last period end
# and absent at this one is a missing tag until proved otherwise, while a balance
# last reported five years ago is a company that repaid its debt. MongoDB's
# ``LongTermDebt`` stops at 216.9mm in January 2019, the New York Times's
# ``DebtAndCapitalLeaseObligations`` at 431.2mm in December 2015, and Fortinet's
# at 987.5mm in June 2021; all three are genuinely repaid and all three refused
# before this window was added. T-Mobile is what the window is for: 81,147mm at
# 2025-12-31 against a resolution of 6,117mm at 2026-06-30, because the Q2
# balance sheet tags its long-term debt under a related-party axis the
# companyfacts API does not return.
_DEBT_LOOKBACK_DAYS = 400


def _debt_made_of(fin: Financials, resolved: float, as_of: date) -> str:
    """The debt figure under test and every line in it.

    It adds the convertible notes and the finance leases to straight debt, whose
    tags were all it named: Palo Alto's notes read as 963.9mm "from no us-gaap
    debt concept", and T-Mobile's leases as short-term borrowings.
    """
    parts = []
    if fin.debt_tags or fin.straight_debt:
        parts.append(fin.debt_basis or "straight debt")
    if fin.convertible_debt:
        parts.append("convertible notes")
    if fin.finance_lease_liability:
        parts.append("finance leases")
    if not parts:
        return f"no debt total and no balance-sheet debt line is tagged at {as_of}"
    return f"debt resolved to {resolved:,.1f}mm from {listed(parts)} at {as_of}"


def _debt_control(
    fin: Financials, facts: CompanyFacts, as_of: date, warnings: list[str]
) -> None:
    """Whether the resolved debt figure can stand beside this balance sheet.

    The ladders cannot enumerate every concept a filer might use, and the failure
    when they miss one is silent: enterprise value comes back as equity less
    cash, every multiple built on it is too low, and nothing on the page suggests
    a number is missing. Verizon printed an enterprise value of 231,813mm against
    375,261mm for exactly this reason, and its peer table put Comcast's
    enterprise value below Comcast's own market capitalisation.

    So the resolved figure is tested against the filer's own fact set rather than
    against the ladder. Every concept in ``tags.DEBT_CROSSCHECK`` is bounded above
    by total borrowings, whatever the ladder did, so one of them reporting more
    than the ladder resolved is proof that something was missed. What it is proof
    of varies and the message says which:

    *A live concept above the resolved figure* is a tagging gap. Digital Realty
    reports 106mm of ``SecuredDebt`` and 7,131mm of ``UnsecuredDebt`` at 2018-09-30,
    no total concept, and 2,151mm of liabilities under no name at all, so the ladder
    resolves zero against a real debt stack and no sum of what is there is all of it.

    *A stale concept above the resolved figure* is a retired tag or a
    dimensioned one, and the two cannot be told apart from company facts.
    T-Mobile's Q2 2026 balance sheet carries 78,504mm of long-term debt tagged
    ``LongTermDebtNoncurrent`` under a related-party axis, which the companyfacts
    API does not return, so the newest undimensioned value is the 81,147mm of the
    December 10-K and the ladder sees nothing at the balance-sheet date. Read as
    zero it looks like a carrier that repaid eighty billion dollars in a quarter.
    ``_carried_debt`` works it out from the liabilities where they allow it.
    A company can genuinely repay, so the refusal names the figure and its date
    and asks the reader to decide rather than deciding for them.

    The reverse direction is a warning and never a refusal, because the only way
    to overstate here is a small overlap between a debt caption and a separately
    tagged lease, and suppressing a real lease to make an identity close would be
    the worse error.
    """
    resolved = (
        fin.straight_debt + fin.convertible_debt + fin.finance_lease_liability
    )

    # The filer's own total, where it publishes one at this date. It settles the
    # question on its own: a resolution that reaches the filer's stated total
    # cannot be missing a line, whatever an older figure says. Micron is the case
    # the check exists for. It resolves 5,722mm at 2026-05-28, exactly the
    # ``DebtAndCapitalLeaseObligations`` it tags for that date, while its
    # ``LongTermDebt`` stops at 8,844mm six months earlier. That is three billion
    # dollars repaid, not three billion dollars missed, and the filer's own
    # current total is what says so.
    live_totals = [
        f.val / _MM
        for tag in tags.DEBT_TOTALS
        for f in facts.facts(tag)
        if f.is_instant and abs((as_of - f.end).days) <= _INSTANT_TOLERANCE_DAYS
    ]
    reconciled = bool(live_totals) and resolved + _MATERIAL_DEBT >= max(live_totals)

    floor = as_of - timedelta(days=_DEBT_LOOKBACK_DAYS)
    worst: tuple[str, float, date] | None = None
    for tag in tags.DEBT_CROSSCHECK:
        candidates = [
            f for f in facts.facts(tag) if f.is_instant and floor <= f.end <= as_of
        ]
        if not candidates:
            continue
        newest = candidates[-1]
        stale = (as_of - newest.end).days > _INSTANT_TOLERANCE_DAYS
        if stale and reconciled:
            continue
        value = newest.val / _MM
        if worst is None or value > worst[1]:
            worst = (tag, value, newest.end)

    material = max(_MATERIAL_DEBT, _DEBT_GAP_SHARE * resolved)
    if worst is not None and worst[1] - resolved >= material:
        tag, value, end = worst
        live = end >= as_of - timedelta(days=_INSTANT_TOLERANCE_DAYS)
        where = (
            "at the balance-sheet date"
            if live
            else f"at {end}, the newest instant it carries"
        )
        detail = (
            f"{_debt_made_of(fin, resolved, as_of)}, but {tag} reports "
            f"{value:,.1f}mm {where}"
        )
        if resolved <= 0.0 or value > resolved * _DEBT_REFUSAL_MULTIPLE:
            error = StaleDataError if not live else MissingDataError
            raise error(
                "straight debt",
                ticker=fin.ticker,
                tags_tried=list(tags.DEBT_CROSSCHECK),
                period=f"as of {as_of}",
                hint=(
                    f"{detail}. Enterprise value would be understated by up to "
                    f"{value - resolved:,.0f}mm, so it is refused rather than "
                    "printed. Read the debt off the balance sheet and supply it, or "
                    "value the equity directly"
                ),
            )
        warnings.append(
            f"{detail[:1].upper()}{detail[1:]}. The gap is not explained by the ladder."
        )

    # The overstatement arm compares straight debt alone, not the whole of the
    # claims. A filer's total-debt concept need not contain its convertibles or
    # its separately presented finance leases: Oracle's 129,541mm is "notes
    # payable and other borrowings" and excludes the 7,701mm of finance lease it
    # reports in other liabilities, and Super Micro's 4,056mm excludes its
    # 4,664mm of convertible notes. Comparing the full stack against either would
    # flag a balance sheet that is already right. Debt frozen in Chapter 11 is out of
    # such a total too.
    frozen = _Reader(facts, as_of).filed(tags.DEBT_FROZEN) or 0.0
    if live_totals and fin.straight_debt - frozen - max(live_totals) >= material:
        warnings.append(
            f"Straight debt resolved to {fin.straight_debt:,.1f}mm against a "
            f"reported total of {max(live_totals):,.1f}mm at {as_of}. The usual "
            "cause is a finance lease counted both inside a debt caption and "
            "again on its own tag."
        )


def _unit_note(slips: Collection[UnitSlip]) -> str:
    """The filings whose share counts were put in shares, and how far out they were."""
    said = []
    for steps in sorted({slip.steps for slip in slips}):
        filings = [
            f"the {s.form} filed {s.filed}" for s in sorted(slips) if s.steps == steps
        ]
        said.append(
            f"{listed(filings)} {'gives' if len(filings) == 1 else 'give'} them "
            f"{1000 ** abs(steps):,} times too {'large' if steps > 0 else 'small'}"
        )
    return (
        f"Share counts: {listed(said)}, going by the income and earnings per share "
        "beside them. They were put in shares before any period was aggregated."
    )


def _run_controls(
    fin: Financials, facts: CompanyFacts, as_of: date, warnings: list[str]
) -> None:
    """Tie-out checks against the risk of a silent zero.

    Several balance-sheet concepts default to zero when no tag reports them,
    because for most filers zero is the truth: they have no preferred stock and
    no minority interest. The danger is the filer who does hold the asset but
    tags it under a concept outside the ladder. Zscaler reports its marketable
    securities as ``DebtSecuritiesAvailableForSaleExcludingAccruedInterestCurrent``;
    a ladder without that entry returns zero and overstates enterprise value by
    the whole balance, with nothing on screen to suggest anything went wrong.

    So current assets are tied back to their components. An unexplained residual
    does not stop the run, but it is reported, because a two-billion-dollar hole
    in a bridge should never be invisible.
    """
    _debt_control(fin, facts, as_of, warnings)

    # Interest for an earlier year may be on debt repaid since.
    if (
        fin.total_debt_ex_leases == 0
        and fin.finance_lease_liability == 0
        and fin.interest_expense
        and fin.interest_expense > 1.0
        and not fin.provenance["interest expense"].is_earlier_year
    ):
        warnings.append(
            f"No debt tag resolved, yet {fin.interest_expense:,.1f}mm of interest "
            "expense was reported. The filer may tag borrowings under a concept "
            "outside the ladder in tags.py."
        )

    counts = [fin.provenance[c] for c in ("diluted shares", "basic shares")]
    slips = frozenset().union(*(source.misfiled for source in counts))
    if slips:
        warnings.append(_unit_note(slips))

    # A year ending here is read from filings made since it began, so a split
    # already in effect by then restated nothing in it.
    note = facts.split_note(since=as_of - timedelta(days=365))
    if note:
        warnings.append(
            f"{note[:1].upper()}{note[1:]}. Share counts and per-share figures from "
            "earlier filings have been restated into current units before any "
            "period was aggregated."
        )

    # Tie share count back to the filer's own arithmetic. Net income divided by
    # diluted shares has to reproduce reported diluted EPS; where it does not,
    # the share count is in the wrong units or the wrong period, which is exactly
    # the failure a stock split causes and the one most likely to go unnoticed.
    eps_reported, _ = facts.resolve_ttm(
        "reported diluted EPS", tags.EPS_DILUTED, as_of, required=False
    )
    if eps_reported is not None and fin.diluted_shares:
        implied = fin.common_earnings / fin.diluted_shares
        # Compared in cents per share rather than as a ratio. A relative test
        # switches itself off exactly where it is needed most: a filer near
        # breakeven has an EPS close to zero, so any tolerance expressed as a
        # percentage of it is met by everything. CrowdStrike, the one company in
        # the fixture set that actually split, earns about four cents.
        tolerance = max(0.02, 0.10 * abs(eps_reported))
        if abs(implied - eps_reported) > tolerance:
            warnings.append(
                f"EPS tie-out: {fin.common_earnings_name} over diluted shares gives "
                f"{dollars(implied)}, against {dollars(eps_reported)} summed from the "
                "filings. A gap this size usually means share counts from either "
                "side of a corporate action have been mixed."
            )

    if fin.current_assets:
        left = min(_left_for_securities(_Reader(facts, as_of)))
        residual = left - fin.short_term_investments
        if residual > 0.25 * fin.current_assets:
            warnings.append(
                f"Balance-sheet tie-out: at least {residual:,.0f}mm of current assets "
                f"({residual / fin.current_assets:.0%}) is under no tag that is read "
                "here. If any of it is marketable securities, enterprise value is "
                "overstated by that amount."
            )
