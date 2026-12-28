"""Segment economics, read from dimensioned XBRL.

A media conglomerate valued on its consolidated margin is being valued as an
average of businesses that do not trade at the same multiple. Disney's FY2025
Experiences segment earns a 27.6% operating margin and Entertainment earns 11.0%;
the company average of 18.6% describes neither, and a single EV/EBITDA struck on
it prices parks like a streaming service. The detail that fixes this is in the
filing, tagged under ``StatementBusinessSegmentsAxis``, and it is invisible to
the ``companyfacts`` endpoint, which publishes undimensioned facts only. It has
to be read out of the instance document itself.

**The reconciliation is the control.** Segment revenue must sum to consolidated
revenue. Where it does not, the difference is intersegment eliminations, a
corporate or unallocated bucket, or a member this code failed to read, and it is
reported here as a named residual rather than spread across the segments or
quietly dropped. A segment table that does not foot is the single most common
way segment analysis goes wrong, because every share, every margin and every
sum-of-the-parts weight built on it is then wrong by an amount nobody has
measured. Disney FY2025 is the honest case: the three segments sum to 96,294
against consolidated revenue of 94,425, and the 1,869 difference is the
intersegment revenue the filer eliminates. It is reported, not absorbed.

**The double-counting trap.** Filers tag the same dollar of revenue several
times over, on different cuts. Disney tags Entertainment revenue once whole
(42,466), again split across three geographies, and again split third-party
against intersegment on the product-or-service axis. Any fact carrying another
slicing axis beside the segment is therefore excluded: a fact on segment *and*
geography is a cell of a matrix, not the segment's total, and summing the cells
alongside the total counts the revenue twice. Total-like members
(``TotalSegmentsMember``) are dropped for the same reason, and eliminations,
corporate and unallocated members are held out of the segment list because they
are reconciling items rather than businesses.

**One qualifier, not a slice.** ``ConsolidationItemsAxis`` says which part of the
reconciliation a row belongs to rather than cutting the company up. A segment
fact that also carries it with ``OperatingSegmentsMember``, as every one of
Verizon's and Nvidia's does, is still a single-axis fact and is read; with any
other member it is a reconciling row and is not.

**Periods do not mix.** Flows are taken over one annual period, the latest ending
on or before the knowledge date, and every flow in the table comes from that same
period. Assets are taken at the instant equal to that period end and nowhere
else. Pairing a quarterly segment revenue with an annual consolidated figure
produces a segment that looks like a quarter of the business it is.

**Two traps worth naming before a reader uses the output.** The undimensioned
``OperatingIncomeLoss`` in a segment footnote is often *total segment operating
income*, not GAAP operating income: Disney's income statement carries no
operating-income subtotal at all, so the 17,551 sitting undimensioned in FY2025
is the segment total. The statement reader builds that year's EBIT from pre-tax
income, at 13,013, so a segment margin and a consolidated EBIT margin from
elsewhere in the engine are two different things. And
segment assets are disclosed only where the chief operating decision maker
reviews them (ASC 280-10-50-22), so a missing asset column is a disclosure fact
about the filer, reported as ``None`` with the reason, never as a zero.

Many software companies report one segment. That is a valid answer rather than a
failure: the report comes back with one row covering the whole company, marked
``undimensioned``, and a sum of the parts refuses it as nothing to break up.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field, replace
from datetime import date

from . import tags
from .config import Assumptions
from .edgar import CompanyFacts, DimensionedFact
from .errors import MissingDataError
from .prose import listed

_MM = 1e6

# Materiality on the reconciliation. This is a disclosure convention rather than
# a valuation input, which is why it is a named constant here and not an
# assumption: it decides what gets flagged to the reader, never what a number is.
# Two percent is the level at which a residual stops being rounding and starts
# being a business somebody forgot to read.
RECONCILIATION_TOLERANCE = 0.02

# Two amounts this close, in USD millions, are one amount: a filing rounds the
# same figure to the million in one place and not in another.
_SAME = 0.5

# Axis local names, lowercased. Filers bind taxonomies to different prefixes, so
# only the local name is worth comparing.
_SEGMENT_AXIS_SUFFIX = "segmentsaxis"
# srt:SubsegmentsAxis ends the same way, but cuts a segment finer: read as a
# segment, a sub-segment would sit beside the segment that already holds it.
_SUBSEGMENT_AXIS_SUFFIX = "subsegmentsaxis"
_QUALIFIER_AXIS = "consolidationitemsaxis"
_OPERATING_SEGMENTS = "operatingsegments"

# Members that are an aggregate of other members. Reading one is a double count
# of everything under it, so they are dropped outright rather than reconciled.
_AGGREGATE_MEMBERS = (
    "totalsegment",
    "segmenttotal",
    "allsegments",
    "consolidatedentity",
    "entitytotal",
)

# Members that are reconciling items rather than businesses. They are held out of
# the segment list, and the residual is checked against each. A filer can tag the
# same elimination twice under two different member names (Disney uses both
# EliminationsAndOtherMember and SegmentEliminationsMember for the same 1,869),
# so the values are never summed.
_RECONCILING_MEMBERS = (
    "elimination",
    "intersegment",
    "unallocated",
    "reconcilingitem",
    "nonsegment",
)

# "Corporate" is matched by word, not as a substring. Corpay's
# CorporatePaymentsMember and JPMorgan's CorporateAndInvestmentBankMember are
# businesses; CorporateAndOtherMember and OtherCorporateActivitiesMember are the
# overhead row. Corporate names a reconciling item only when every other word in
# the member is one of these.
_CORPORATE_COMPANIONS = frozenset(
    {
        "and", "other", "all", "non", "segment", "segments", "activity",
        "activities", "expense", "expenses", "cost", "costs", "overhead",
        "function", "functions", "adjustment", "adjustments", "item", "items",
    }
)

# What is read for each segment beside its revenue, by the heading the table
# prints it under and in the order of its columns. A year read across a change of
# tag is no use inside one filing, and a tuple here is a sum of its parts.
_FIGURES = {
    "Operating income": tags.EBIT,
    "D&A": tags.DA,
    "Capex": [rung for rung in tags.CAPEX if not isinstance(rung, tags.Renamed)],
    "Assets": tags.TOTAL_ASSETS,
}

# An annual period, in days. A 52/53-week retailer's year runs 364 or 371 days
# and a calendar year runs 365, so the window has to be wider than a point.
_ANNUAL_MIN, _ANNUAL_MAX = 350, 380


# --------------------------------------------------------------------------- #
# Results
# --------------------------------------------------------------------------- #


@dataclass(frozen=True)
class Segment:
    """One reported segment over one period.

    Money is USD millions. ``margin`` is operating income over revenue, ``None``
    where revenue is absent or non-positive rather than a ratio nobody can read.
    ``revenue_share`` is a fraction of consolidated revenue, so the shares of a
    group with intersegment eliminations sum to more than one, by exactly the
    eliminated amount. ``blanks`` gives the reason for each figure the filing does
    not, under the heading the table prints it below.
    """

    name: str
    revenue: float | None
    operating_income: float | None
    assets: float | None
    capex: float | None
    da: float | None
    margin: float | None
    revenue_share: float | None
    period_start: date | None
    period_end: date
    blanks: dict[str, str] = field(default_factory=dict)
    # The part of operating income that companies the filer holds stakes in earned,
    # tagged by segment where segment profit includes it. It has no column in the
    # table: ``sotp`` leaves it out of what it values and says so.
    investee_income: float | None = None
    # True for the row a filer with nothing on the segment axis gets: the whole
    # company, undimensioned, whose operating income is already after corporate
    # cost. A sum of the parts has nothing to break up in it.
    undimensioned: bool = False


@dataclass
class SegmentReport:
    """The segment table, and whether it foots.

    ``unallocated`` is the residual: consolidated revenue less the sum of the
    reported segments, in USD millions. It is negative when intersegment revenue
    is eliminated on consolidation, which is the usual case for a group whose
    segments sell to each other, and positive when part of the company sits in a
    corporate or unallocated bucket the filer did not put in a segment. Either
    way it is stated, and ``residual_is`` names the reconciling item the filer
    tags at the same amount, where there is one. ``reconciles`` is false when
    there is none and the residual exceeds ``RECONCILIATION_TOLERANCE`` of
    consolidated revenue.
    """

    ticker: str
    as_of: date
    segments: list[Segment]
    consolidated_revenue: float
    reconciles: bool
    unallocated: float
    residual_is: str | None = None
    flags: list[str] = field(default_factory=list)
    accession: str | None = None
    revenue_tag: str | None = None

    @property
    def eliminations(self) -> float:
        """Revenue the segments count and the company does not, where the filer
        tags it, as a positive amount. A corporate bucket is not one: its revenue
        is the company's, and no segment carries it."""
        return max(-self.unallocated, 0.0) if self.residual_is is not None else 0.0


# --------------------------------------------------------------------------- #
# Fact handling
# --------------------------------------------------------------------------- #

# (tag, start, end, member). The member is empty for the consolidated figure.
_Key = tuple[str, date | None, date, str]


def _axes(fact: DimensionedFact) -> dict[str, str]:
    """The axes a fact is cut by and its member on each, as local names."""
    return {
        axis.split(":")[-1].lower(): member.split(":")[-1]
        for axis, member in fact.dimensions.items()
    }


def _segment_of(axes: dict[str, str]) -> str | None:
    """The member on the segment axis, or ``None`` off it."""
    for axis, member in axes.items():
        subsegment = axis.endswith(_SUBSEGMENT_AXIS_SUFFIX)
        if axis.endswith(_SEGMENT_AXIS_SUFFIX) and not subsegment:
            return member
    return None


def _whole_of(axes: dict[str, str]) -> str | None:
    """The member a fact is the whole figure for, or ``None`` to exclude it.

    This is where the double count is prevented. A fact carrying a segment
    member *and* a geography member is one cell of a matrix: the segment is
    already tagged whole elsewhere in the same filing, and adding the cells to
    the total counts the same revenue twice. The same goes for any fact cut by a
    third axis such as product or service.
    """
    slices = dict(axes)
    qualifier = slices.pop(_QUALIFIER_AXIS, None)
    if qualifier is not None and _OPERATING_SEGMENTS not in qualifier.lower():
        # Intersegment eliminations, corporate and other reconciling rows travel
        # on this axis. They are not operating slices and cannot join a total.
        return None
    if not slices:
        # A bare fact is the consolidated figure. A fact carrying only the
        # operating-segments qualifier is the total *of the segments*, which for
        # a filer with a corporate bucket is not the same number, so it is not
        # admitted as the consolidated total.
        return "" if qualifier is None else None
    return _segment_of(slices) if len(slices) == 1 else None


def _index(
    facts: list[DimensionedFact], as_of: date | None
) -> tuple[dict[_Key, float], set[_Key], dict[_Key, float]]:
    """Facts reduced to one value per tag, period and member, in millions.

    Also returns the segment facts that were excluded for carrying a second cut,
    so a blank in the table can say why it is blank. A figure that exists in the
    filing only as the cells of a two-axis split is reported as absent, and the
    row says so, rather than being reconstructed by addition: Disney tags
    Experiences capital expenditure only as domestic plus foreign.

    Inline XBRL renders the same fact once per table it appears in, so duplicates
    are the norm and are collapsed. Two *different* values under one key is a
    different matter: it means the tag is ambiguous in this filing. The first is
    kept and the other returned beside it, for ``_tagged_twice`` to flag where
    the table shows the figure.
    """
    out: dict[_Key, float] = {}
    crossed: set[_Key] = set()
    second: dict[_Key, float] = {}
    for fact in facts:
        if fact.unit != "USD" or (as_of is not None and fact.end > as_of):
            continue
        axes = _axes(fact)
        member = _whole_of(axes)
        if member is None:
            segment = _segment_of(axes)
            if segment is not None:
                crossed.add((fact.tag, fact.start, fact.end, segment))
            continue
        key = (fact.tag, fact.start, fact.end, member)
        value = fact.value / _MM
        prior = out.get(key)
        if prior is None:
            out[key] = value
        elif abs(prior - value) > _SAME:
            second.setdefault(key, value)
    return out, crossed, second


def _tagged_twice(
    index: dict[_Key, float], second: dict[_Key, float], read: list[_Key]
) -> list[str]:
    """A flag for each figure read that the filing gives a second value for.

    Only the figures read. A whole filing tags hundreds of balances once in a
    table and again, rounded, in a sentence: Nvidia's fiscal 2026 report drew
    eleven of these flags on goodwill, warranties and deferred tax, none of which
    a segment table holds.
    """
    return [
        f"{key[0]} is tagged twice for {key[3] or 'the consolidated total'} over the "
        f"period ending {key[2]} with different values ({index[key]:,.0f} and "
        f"{second[key]:,.0f}). The first is used."
        for key in read
        if key in second
    ]


def _annual(key: _Key) -> bool:
    start, end = key[1], key[2]
    return start is not None and _ANNUAL_MIN <= (end - start).days + 1 <= _ANNUAL_MAX


def _pick_revenue(
    index: dict[_Key, float]
) -> tuple[str | None, tuple[date | None, date] | None]:
    """The revenue tag and the annual period the whole table is built on.

    The ladder is walked in order and the first tag that carries segment-level
    revenue wins, because the reconciliation only means anything when the
    segments and the total come from the same concept. Where no tag carries
    segment detail, the first tag with an annual consolidated figure is taken and
    the filer is treated as a single segment.
    """
    ladder = tags.single(tags.REVENUE)
    for by_segment in (True, False):
        for tag in ladder:
            periods = [
                (k[1], k[2])
                for k in index
                if k[0] == tag and bool(k[3]) == by_segment and _annual(k)
            ]
            if periods:
                return tag, max(periods, key=lambda p: p[1])
    return None, None


def _value(
    index: dict[_Key, float],
    ladder,
    period: tuple[date | None, date],
    member: str,
) -> tuple[float | None, list[_Key]]:
    """First ladder entry carrying this member over this period, and the facts read.

    Composite entries are summed only where every component is present for this
    member and period, the same all-or-nothing rule the company-facts ladders
    use. A partial sum passed off as a total is worse than a blank: Disney tags
    Experiences depreciation only split by geography, so a composite that fired
    on amortisation alone would report a parks segment with no depreciation in it.
    """
    start, end = period
    for entry in ladder:
        parts = entry if isinstance(entry, tuple) else (entry,)
        keys = [(tag, start, end, member) for tag in parts]
        if all(key in index for key in keys):
            return sum(index[key] for key in keys), keys
    return None, []


def _members(index: dict[_Key, float], revenue_tag: str, period) -> list[str]:
    """Segment members reported for this period, by revenue or operating result.

    Those two define a reportable segment. Members that appear only under a cost
    line are cost allocations rather than businesses: Disney tags a corporate
    depreciation and a corporate capital expenditure and no corporate revenue,
    and a corporate row in a revenue table is an invitation to add it in.
    """
    start, end = period
    wanted = {revenue_tag, *tags.EBIT}
    return sorted(
        {
            k[3]
            for k in index
            if k[0] in wanted and k[1] == start and k[2] == end and k[3]
        }
    )


def _is(member: str, needles: tuple[str, ...]) -> bool:
    low = member.lower()
    return any(n in low for n in needles)


def _reconciling(member: str) -> bool:
    """A reconciling item rather than a business (see _CORPORATE_COMPANIONS)."""
    if _is(member, _RECONCILING_MEMBERS):
        return True
    name = member.split(":")[-1].removesuffix("Member")
    words = [w.lower() for w in re.findall(r"[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+", name)]
    return "corporate" in words and all(
        w == "corporate" or w in _CORPORATE_COMPANIONS for w in words
    )


def _label(member: str) -> str:
    """A member name a banker would recognise, out of an XBRL member id."""
    name = member.split(":")[-1]
    for suffix in ("Member", "Segment"):
        # "NonSegment" is a word of its own: stripped, CorporateNonSegment
        # was left as "Corporate Non".
        while (
            name.endswith(suffix)
            and len(name) > len(suffix)
            and not name.endswith("NonSegment")
        ):
            name = name[: -len(suffix)]
    spaced = "".join(
        f" {ch}" if i and ch.isupper() and not name[i - 1].isupper() else ch
        for i, ch in enumerate(name)
    )
    return spaced.strip().replace("Non Segment", "Non-Segment") or member


# --------------------------------------------------------------------------- #
# Build
# --------------------------------------------------------------------------- #


def _why_blank(
    index: dict[_Key, float],
    crossed: set[_Key],
    heading: str,
    period: tuple[date | None, date],
    member: str,
) -> str:
    """Why the filing gives this member no figure under this heading."""
    start, end = period
    for entry in _FIGURES[heading]:
        parts = entry if isinstance(entry, tuple) else (entry,)
        for tag in parts:
            if (tag, start, end, member) in crossed:
                return (
                    f"tagged only split by a second axis ({tag}), and the cells of a "
                    "two-way table are not added back into a total."
                )
        found = [tag for tag in parts if (tag, start, end, member) in index]
        if found:
            rest = [tag for tag in parts if tag not in found]
            return (
                f"{listed(found)} is tagged without the {listed(rest)} that "
                "completes the total."
            )
    if heading == "Assets":
        return (
            "none tagged. ASC 280 requires them only where the chief operating "
            "decision maker reviews them."
        )
    return "none tagged."


def missing_figures(segments: list[Segment]) -> list[str]:
    """A line for each reason a column of the table is blank, and for whom.

    In the order of the columns, and a reason every segment shares is given once:
    Disney tags assets for none of its three.
    """
    lines = []
    for heading in _FIGURES:
        blank: dict[str, list[str]] = {}
        for s in segments:
            if heading in s.blanks:
                blank.setdefault(s.blanks[heading], []).append(s.name)
        for why, names in blank.items():
            shared = len(names) == len(segments) > 1
            who = "every segment" if shared else listed(names)
            lines.append(f"{heading} for {who}: {why}")
    return lines


def _row(
    index: dict[_Key, float],
    crossed: set[_Key],
    member: str,
    period: tuple[date | None, date],
    revenue: float | None,
    consolidated: float,
) -> tuple[Segment, list[_Key]]:
    """One segment's row, and the facts its figures were read from."""
    start, end = period
    figures: dict[str, float | None] = {}
    blanks: dict[str, str] = {}
    read: list[_Key] = []
    for heading, ladder in _FIGURES.items():
        # The balance sheet line is read at the year's end and the rest over it.
        when = (None, end) if heading == "Assets" else period
        figures[heading], keys = _value(index, ladder, when, member)
        read += keys
        if not keys:
            blanks[heading] = _why_blank(index, crossed, heading, when, member)

    income = figures["Operating income"]
    investees, keys = _value(index, tags.INVESTEE_INCOME, period, member)
    read += keys
    row = Segment(
        name=_label(member),
        revenue=revenue,
        operating_income=income,
        assets=figures["Assets"],
        capex=figures["Capex"],
        da=figures["D&A"],
        margin=(
            income / revenue
            if income is not None and revenue and revenue > 0
            else None
        ),
        revenue_share=(
            revenue / consolidated if revenue is not None and consolidated else None
        ),
        period_start=start,
        period_end=end,
        blanks=blanks,
        investee_income=investees,
    )
    return row, read


def _rows(
    index: dict[_Key, float],
    crossed: set[_Key],
    second: dict[_Key, float],
    period: tuple[date | None, date],
    revenue_tag: str,
    consolidated: float,
) -> tuple[list[Segment], list[str], dict[str, float]]:
    """The segment rows, their flags, and the reconciling items that carry
    revenue, which the residual is checked against.

    An aggregate of the other members is neither: reading one would count
    everything under it twice.
    """
    rows: list[Segment] = []
    flags: list[str] = []
    reconcilers: dict[str, float] = {}
    start, end = period
    for member in _members(index, revenue_tag, period):
        value = index.get((revenue_tag, start, end, member))
        if _is(member, _AGGREGATE_MEMBERS):
            continue
        # A member with no revenue to value and no operating result is a line in
        # the reconciliation whatever its name says. Disney's fiscal 2024 filing
        # keeps a Content License Segment Adjustment at zero, from the year it
        # was -1,023, and no multiple could value it as a fourth business.
        earns = any((tag, start, end, member) in index for tag in tags.EBIT)
        idle = value is not None and value <= 0 and not earns
        if _reconciling(member) or idle:
            # A corporate row with a cost and no revenue explains no revenue.
            if value:
                reconcilers[_label(member)] = value
            continue
        row, read = _row(index, crossed, member, period, value, consolidated)
        revenue = (revenue_tag, start, end, member)
        flags += _tagged_twice(index, second, [revenue, *read])
        if row.revenue is None:
            flags.append(
                f"{row.name} is reported with an operating result and no revenue "
                f"under {revenue_tag}, so it carries a margin that cannot be struck "
                "and it is missing from the revenue reconciliation."
            )
        rows.append(row)
    rows.sort(key=lambda s: (s.revenue is None, -(s.revenue or 0.0)))
    return rows, flags, reconcilers


def _consolidated_from_facts(
    facts: CompanyFacts, period: tuple[date | None, date]
) -> float | None:
    """Consolidated revenue for exactly this period, out of company facts.

    Exactly: a period that merely overlaps is a different number, and the point
    of the reconciliation is ruined by a total struck over a window the segments
    were not.
    """
    _tag, series, _ladder = facts.resolve_duration_series(tags.REVENUE)
    for fact in series:
        if (fact.start, fact.end) == period:
            return fact.val / _MM
    return None


def build_segments(ticker: str, client, assumptions: Assumptions) -> SegmentReport:
    """Segment economics for one filer, from its latest 10-K.

    The annual report is used rather than the latest filing of any kind. A 10-Q
    segment note covers three and nine months, and a multiple is struck on an
    annual figure; pairing a quarterly segment against an annual consolidated
    total is the mistake this module exists to make impossible.

    Company facts are only fetched where the instance document carries no
    undimensioned revenue for the chosen period, which happens for filers whose
    segment note is the only place revenue is tagged. The fallback is flagged,
    because a total and its parts then come from two different sources.
    """
    as_of = assumptions.knowledge_date
    dimensioned, accession, _filed = client.instance_facts(ticker, forms=("10-K",))
    index, crossed, second = _index(dimensioned, as_of)
    revenue_tag, period = _pick_revenue(index)

    flags: list[str] = []
    facts: CompanyFacts | None = None
    if revenue_tag is None or period is None:
        facts = _company_facts(client, ticker)
        if facts is None:
            raise MissingDataError(
                "segment revenue",
                ticker=ticker,
                tags_tried=tags.single(tags.REVENUE),
                period="over the latest fiscal year",
                hint=f"{accession} tags no annual revenue, dimensioned or not",
            )
        revenue_tag, period, consolidated = _annual_from_facts(facts, as_of, ticker)
        flags.append(
            f"{accession} tags no annual revenue at all, so consolidated revenue "
            f"for the year ended {period[1]} is taken from company facts instead."
        )
    else:
        total = (revenue_tag, period[0], period[1], "")
        consolidated = index.get(total)
        flags += _tagged_twice(index, second, [total])
        if consolidated is None:
            facts = _company_facts(client, ticker)
            consolidated = (
                _consolidated_from_facts(facts, period) if facts is not None else None
            )
            if consolidated is None:
                raise MissingDataError(
                    "consolidated revenue",
                    ticker=ticker,
                    tags_tried=[revenue_tag],
                    period=f"over {period[0]} to {period[1]}",
                    hint=(
                        f"{accession} tags segment revenue but no undimensioned total "
                        "for the same period, so the segments cannot be reconciled"
                    ),
                )
            flags.append(
                f"{accession} tags no undimensioned revenue for the year ended "
                f"{period[1]}. The total is from company facts and the segments are "
                "from the filing, so the reconciliation crosses two sources."
            )

    segments, segment_flags, reconcilers = _rows(
        index, crossed, second, period, revenue_tag, consolidated
    )
    flags += segment_flags

    if not segments:
        whole, _ = _row(index, crossed, "", period, consolidated, consolidated)
        name = facts.entity_name if facts is not None else ticker.upper()
        segments = [replace(whole, name=name, undimensioned=True)]

    allocated = sum(s.revenue for s in segments if s.revenue is not None)
    unallocated = consolidated - allocated

    # Whether the residual is explained is a stronger control than whether it is
    # small. A gap that equals the eliminations the filer tags is the table
    # working, whatever its size: Disney's fiscal 2022 eliminations are 2.66% of
    # the company. A gap of the same size that matches nothing disclosed means a
    # member was missed.
    #
    # Matched on magnitude, not on sign. Filers tag intersegment revenue both
    # ways: Disney as a negative adjustment of -1,869, others as a positive
    # amount the reader is told to deduct. Failing the control on a presentation
    # convention would cry wolf on a table that is in fact complete.
    residual_is = None
    if abs(unallocated) > _SAME:
        residual_is = next(
            (
                name
                for name, value in reconcilers.items()
                if abs(abs(value) - abs(unallocated)) <= _SAME
            ),
            None,
        )
        if reconcilers and residual_is is None:
            flags.append(
                f"The residual of {unallocated:,.0f} matches none of the reconciling "
                f"items the filer tags ({', '.join(reconcilers)}), so something in "
                "the segment note has not been read."
            )
    allowed = RECONCILIATION_TOLERANCE * abs(consolidated)
    reconciles = residual_is is not None or abs(unallocated) <= allowed
    if not reconciles:
        # A company with no revenue yet has no share for the residual to be.
        size = (
            f"{abs(unallocated) / consolidated:.2%} of the company, "
            if consolidated > 0
            else ""
        )
        flags.append(
            f"Segment revenue of {allocated:,.0f} does not reconcile to consolidated "
            f"revenue of {consolidated:,.0f}: the residual of {unallocated:,.0f} is "
            f"{size}past the {RECONCILIATION_TOLERANCE:.0%} tolerance. Treat every "
            "share and margin below as approximate until the missing member is found."
        )

    return SegmentReport(
        ticker=ticker.upper(),
        as_of=period[1],
        segments=segments,
        consolidated_revenue=consolidated,
        reconciles=reconciles,
        unallocated=unallocated,
        residual_is=residual_is,
        flags=flags,
        accession=accession,
        revenue_tag=revenue_tag,
    )


def _company_facts(client, ticker: str) -> CompanyFacts | None:
    """Company facts, where the client can serve them and the caller did not.

    A client that cannot serve them at all is a legitimate caller and gets a
    ``None`` to fall through on. A client that can and then fails is not caught:
    the reason the source failed is more useful to whoever has to audit the gap
    than a tidier error raised over the top of it.
    """
    getter = getattr(client, "company_facts", None)
    return getter(ticker) if getter is not None else None


def _annual_from_facts(
    facts: CompanyFacts, as_of: date | None, ticker: str
) -> tuple[str, tuple[date | None, date], float]:
    """Latest annual revenue from company facts, for a filing with none tagged."""
    tag, series, ladder = facts.resolve_duration_series(tags.REVENUE)
    annuals = [
        f
        for f in series
        if f.start is not None
        and _ANNUAL_MIN <= f.days <= _ANNUAL_MAX
        and (as_of is None or f.end <= as_of)
    ]
    if not annuals or tag is None:
        raise MissingDataError(
            "annual revenue",
            ticker=ticker,
            tags_tried=ladder,
            period="over the latest fiscal year",
            hint="neither the instance document nor company facts carry a full year",
        )
    latest = max(annuals, key=lambda f: f.end)
    return tag, (latest.start, latest.end), latest.val / _MM
