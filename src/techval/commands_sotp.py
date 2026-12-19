"""Sum of the parts: ``techval sotp TICKER``.

Each segment a filer reports in its dimensioned XBRL is valued on its own
multiple, the unallocated corporate cost is capitalised and taken off, and the
total walks down the enterprise value bridge to a price per share beside the
market's.

    techval sotp TICKER --emit-plan plan.yaml   write a skeleton plan, and stop
    techval sotp TICKER --plan plan.yaml        value the parts on that plan

**Everything printed says where it came from.** There is no default multiple
for a segment: a peer set for a cable network has no business living in a
config shared with a software DCF. So the plan names the multiple, the metric
it applies to and the source that justifies it for every segment, and every
multiple travels with that sentence when it prints. The segment figures
reconcile to the consolidated statements before anything is valued, and the
gap, when there is one, is printed rather than spread across the segments.

**Mounting.** This module exposes ``app`` with no name set, so ``cli.py`` merges
the command in at the top level. Nothing here imports ``cli``.
"""

from __future__ import annotations

from datetime import date, timedelta
from pathlib import Path

import typer
from rich.markup import escape
from rich.table import Table
from rich.text import Text

from .config import Assumptions
from .edgar import EdgarClient, HttpCache
from .errors import ConfigError, MissingDataError, TechvalError
from .ev_bridge import build_ev_bridge
from .financials import build_financials
from .inputs import read_yaml
from .market import MarketData, make_price_source
from .options import CONFIG, NO_CACHE, iso_date, one_of
from .prose import counted, dollars, readable_name
from .segments import RECONCILIATION_TOLERANCE, build_segments
from .sotp import run_sotp
from .terminal import (
    format_money,
    format_pct,
    make_console,
    print_notes,
    print_refusal,
    print_rule,
)

app = typer.Typer(
    add_completion=False,
    no_args_is_help=True,
    help="Sum of the parts: each reported segment on its own multiple.",
)

# Same reasoning as cli.py: a segment table is nine columns wide and rich falls
# back to eighty when stdout is not a terminal, which crushes every column to
# three characters in a piped or redirected run.
console = make_console(120)

_ASOF = typer.Option(
    None,
    "--as-of",
    callback=iso_date,
    help=(
        "Read the company as it was knowable on this date (YYYY-MM-DD). Facts "
        "filed later are discarded and prices stop there."
    ),
)


# --------------------------------------------------------------------------- #
# setup, the same shape cli.py uses
# --------------------------------------------------------------------------- #


def _setup(config: Path | None, no_cache: bool, as_of: str | None):
    assumptions = Assumptions.load(config)
    if as_of:
        assumptions.as_of = as_of
    knowledge = assumptions.knowledge_date
    cache = HttpCache(enabled=not no_cache)
    client = EdgarClient(cache, knowledge_date=knowledge)
    source = make_price_source(assumptions.price_source, cache, assumptions.price_csv_dir)
    market = MarketData(source, cache, today=knowledge or date.today())
    return assumptions, client, market


def _priced_bridge(ticker: str, fin, market, assumptions):
    """The EV bridge, or None with the reason the price could not be read."""
    try:
        price = market.spot(ticker)
    except TechvalError as exc:
        return None, None, f"no price, so no enterprise value: {exc}"
    return build_ev_bridge(fin, price, assumptions), price, None


def _dollars(v: float | None, dp: int = 2) -> str:
    """A per-share figure. The sign goes outside the dollar sign, not inside it."""
    if v is None:
        return "n/a"
    return f"$({abs(v):,.{dp}f})" if v < 0 else f"${v:,.{dp}f}"



# --------------------------------------------------------------------------- #
# segment tables
# --------------------------------------------------------------------------- #


def _segment_table(rows, *, title: str, residual_label: str, consolidated: float,
                   residual: float, geography: bool) -> Table:
    t = Table(title=title, title_justify="left", box=None, pad_edge=False)
    t.add_column("Segment" if not geography else "Geography", overflow="fold")
    t.add_column("Revenue", justify="right")
    # Each share is of consolidated revenue, as segments.py strikes it, so with
    # intersegment revenue eliminated the column sums past 100%. "% of total"
    # left the reader to guess which total, against a flag that gives a share
    # of the segments' own revenue.
    t.add_column("% of consolidated", justify="right")
    if not geography:
        t.add_column("Operating income", justify="right")
        t.add_column("Margin", justify="right")
        t.add_column("D&A", justify="right")
        t.add_column("Capex", justify="right")
    t.add_column("Assets" if not geography else "Long-lived assets", justify="right")
    for s in rows:
        cells = [s.name, format_money(s.revenue), format_pct(s.revenue_share)]
        if not geography:
            cells += [
                format_money(s.operating_income),
                format_pct(s.margin),
                format_money(s.da),
                format_money(s.capex),
            ]
        cells.append(format_money(s.assets))
        t.add_row(*cells)
    blanks = [""] * (4 if not geography else 0)
    t.add_row(
        Text(residual_label, style="yellow"),
        Text(format_money(residual), style="yellow"),
        "",
        *blanks,
        "",
    )
    t.add_row(
        Text("Consolidated revenue", style="bold"),
        Text(format_money(consolidated), style="bold"),
        "",
        *blanks,
        "",
    )
    return t


def _render_reconciliation(report) -> None:
    """The control that decides whether anything above is worth reading.

    Segment revenue must sum to consolidated revenue. Where it does not, the
    difference is intersegment eliminations, a corporate or unallocated bucket,
    or a member the reader failed to spot, and every share, every margin and
    every sum-of-the-parts weight built on the table is then wrong by an amount
    nobody has measured.
    """
    total = sum(s.revenue for s in report.segments if s.revenue is not None)
    print_rule(console, "Reconciliation")
    t = Table(box=None, pad_edge=False)
    t.add_column("")
    t.add_column("", justify="right")
    t.add_column("", style="dim", overflow="fold")
    t.add_row("Sum of reported segments", format_money(total), "")
    t.add_row("Consolidated revenue", format_money(report.consolidated_revenue), "")
    share = (
        report.unallocated / report.consolidated_revenue
        if report.consolidated_revenue
        else None
    )
    t.add_row(
        Text("Residual", style="bold"),
        Text(format_money(report.unallocated), style="bold"),
        (
            f"{format_pct(share, 2)} of consolidated revenue"
            if share is not None
            else "consolidated revenue is not positive"
        ),
    )
    verdict = "foots" if report.reconciles else "DOES NOT FOOT"
    t.add_row(
        Text(f"Within {RECONCILIATION_TOLERANCE:.0%} tolerance", style="bold"),
        Text(verdict, style="bold" if report.reconciles else "bold yellow"),
        (
            "a negative residual is intersegment revenue eliminated on "
            "consolidation, a positive one is a corporate or unallocated bucket"
        ),
    )
    console.print(t)


# --------------------------------------------------------------------------- #
# sotp
# --------------------------------------------------------------------------- #


def load_plan(path: Path) -> dict:
    """Read and validate the sum-of-the-parts plan.

    The multiples are deliberately not in the assumptions file. A peer set for a
    cable network has no business living in a config shared with a software DCF,
    and every multiple here has to travel with the sentence that justifies it, so
    the plan is its own document that can be circulated and argued with.
    """
    if not path.exists():
        raise ConfigError(f"plan file not found: {path}")
    raw = read_yaml(path) or {}
    if not isinstance(raw, dict):
        raise ConfigError(
            f"{path} should be a mapping with a 'segments' key. See --emit-plan."
        )
    block = raw.get("segments")
    if not isinstance(block, dict) or not block:
        raise ConfigError(
            f"{path} carries no 'segments' mapping. Every segment needs a metric, "
            "a multiple and a source. Run with --emit-plan to write a skeleton "
            "carrying this filer's own segment names."
        )
    multiples: dict[str, tuple[str, float, str]] = {}
    for name, entry in block.items():
        if not isinstance(entry, dict):
            raise ConfigError(
                f"segment {name!r} in {path} should be a mapping with metric, "
                "multiple and source."
            )
        missing = [k for k in ("metric", "multiple", "source") if k not in entry]
        if missing:
            raise ConfigError(
                f"segment {name!r} in {path} is missing: {', '.join(missing)}. A "
                "bare multiple is a number, not an argument: state which peer set "
                "and which statistic it came from."
            )
        try:
            multiple = float(entry["multiple"])
        except (TypeError, ValueError) as exc:
            raise ConfigError(
                f"segment {name!r} in {path} has multiple {entry['multiple']!r}, "
                "which is not a number."
            ) from exc
        # A source left empty in YAML is null, which str() would turn into the
        # word "None" and so past the refusal of a multiple with no source.
        source = "" if entry["source"] is None else str(entry["source"])
        multiples[str(name)] = (str(entry["metric"]), multiple, source)
    corporate = raw.get("corporate") or {}
    if not isinstance(corporate, dict):
        raise ConfigError(f"'corporate' in {path} should be a mapping.")

    def number(key: str, block: dict, default=None):
        value = block.get(key, default)
        if value is None:
            return None
        try:
            return float(value)
        except (TypeError, ValueError) as exc:
            raise ConfigError(
                f"{key!r} in {path} is {value!r}, which is not a number."
            ) from exc

    return {
        "multiples": multiples,
        "corporate_cost": number("cost", corporate),
        "corporate_multiple": number("multiple", corporate),
        "corporate_multiple_source": corporate.get("source"),
        "conglomerate_discount": number("conglomerate_discount", raw, 0.0) or 0.0,
    }


def plan_skeleton(report) -> str:
    """A starter plan carrying this filer's own segment names.

    Nobody can guess the names: they are whatever the filer tagged on the segment
    axis, and a plan whose keys do not match is refused segment by segment. The
    multiples are left at a placeholder and the sources are left empty on purpose,
    because a skeleton that shipped a default multiple would be a default nobody
    chose showing up in a valuation.
    """
    lines = [
        "# Sum-of-the-parts plan. Every segment needs a metric, a multiple and the",
        "# sentence that justifies the multiple. 'metric' is revenue, ebitda or ebit.",
        "# The source is not optional: a multiple without a peer set behind it is a",
        "# number, not a view, and it is untraceable the moment this file leaves the",
        "# desk it was built on.",
        "segments:",
    ]
    for s in report.segments:
        lines.append(f"  {s.name}:")
        lines.append("    metric: ebitda")
        lines.append("    multiple: 0.0   # replace")
        lines.append('    source: ""      # which peers, which statistic, which date')
    lines += [
        "",
        "# Unallocated corporate expense as a POSITIVE annual cost, in USD millions,",
        "# from the corporate and other line of the segment footnote. Leaving it out",
        "# values the holding company's cost of existing at zero and overstates the",
        "# total. Leave multiple and source null to capitalise it at the",
        "# enterprise-value-weighted average of the segment earnings multiples.",
        "corporate:",
        "  cost: null",
        "  multiple: null",
        "  source: null",
        "",
        "# A decimal rate, zero by default, applied after the corporate deduction.",
        "# The literature finds 5 to 15 percent; against that, a discount assumed",
        "# rather than observed can be tuned until the answer agrees with whatever",
        "# was wanted.",
        "conglomerate_discount: 0.0",
        "",
    ]
    return "\n".join(lines)


def _annual_filed(client, ticker: str, accession: str | None) -> date | None:
    """The date the annual report behind the segment table reached EDGAR.

    Returned so the FLAG below can name a knowledge date that works instead of
    describing one. ``None`` when the submissions feed cannot be read or does not
    carry the accession, in which case the FLAG falls back to describing the
    window, which is still true and still better than the date it used to print.
    """
    if not accession:
        return None
    try:
        for filing in client.filings(ticker, forms=("10-K",), limit=20):
            if filing.get("accession") == accession:
                filed = filing.get("filed")
                return filed if isinstance(filed, date) else None
    except TechvalError:
        return None
    return None


def _period_gap_flag(client, ticker: str, report, fin) -> str:
    """The two windows, and the pin that actually closes them.

    This sentence used to end "pin the whole run to the annual report with
    --as-of {report.as_of}", and that instruction makes the problem worse rather
    than better. The last day of a fiscal year is weeks or months before the
    annual report covering it reaches EDGAR, so pinning the knowledge date there
    puts the run BEHIND that filing: the engine falls back to the prior year's
    segment footnote and the two windows are a period apart again, one year
    earlier. Measured on Disney, whose FY2025 10-K was filed 2025-11-13:
    ``sotp DIS --as-of 2025-09-27`` returns segments for the year ended
    2024-09-28, and that footnote carries no depreciation and amortisation for
    Experiences, so the run then fails with a different ``MissingDataError`` and
    a reader who followed the instruction is further from an answer than when
    they started. The knowledge date that works is the day after the annual
    report was filed, where the 10-K is the newest periodic filing on record and
    the parts and the whole are read out of the same document.
    """
    filed = _annual_filed(client, ticker, report.accession)
    head = (
        f"FLAG: the segments cover the year ended {report.as_of} and the "
        f"consolidated figures cover the twelve months to {fin.as_of}, because "
        f"{ticker.upper()} has filed at least one quarter since its annual "
        "report. Segment detail is annual, so the two cannot be brought together "
        "by reading more filings. Either accept that the parts are measured a "
        "period behind the whole, or pin the knowledge date so that the annual "
        "report is the newest filing on record."
    )
    if filed is not None:
        pin = filed + timedelta(days=1)
        return (
            head
            + f" That date is {pin.isoformat()}, the day after the {report.as_of} "
            f"annual report reached EDGAR on {filed.isoformat()}: run with --as-of "
            f"{pin.isoformat()}, which also prices the company at that date's "
            f"close. Do NOT pin to {report.as_of.isoformat()}. The annual report "
            "did not exist on the last day of the year it covers, so that date "
            "reads the PRIOR year's segment note and the two windows are a period "
            "apart again."
        )
    return (
        head
        + " That is a date shortly after the annual report was filed, which is a "
        f"month or two after the year end rather than the year end itself. Do NOT "
        f"pin to {report.as_of.isoformat()}: the annual report did not exist on "
        "the last day of the year it covers, so that date reads the PRIOR year's "
        "segment note and the two windows are a period apart again. The "
        "submissions feed did not give this run the filing date, so the exact day "
        "has to come from the filing index."
    )


def _windows(report, fin) -> str:
    """Whether the parts and the whole were measured over one window.

    The line gave both dates and then "Where those two periods differ, the
    parts and the whole are measured over different windows", which left the
    reader to compare 2025-09-27 with 2025-09-27. When they do differ, the
    flag before the results has said why and how to close them.
    """
    if report.as_of == fin.as_of:
        return (
            "The segments and the consolidated figures both cover the twelve "
            f"months to {fin.as_of}, so the parts and the whole are measured over "
            "one window."
        )
    return (
        f"The segments cover the year ended {report.as_of} and the consolidated "
        f"figures the twelve months to {fin.as_of}, so the parts and the whole are "
        "measured over different windows, as the flag above says."
    )


def _gap_reading(gap: float) -> str:
    """What the gap between the parts and the market says, read by its side.

    Above the market the gap is the break-up argument, and the errors that
    inflate parts are a multiple set too high or a corporate line left out.
    Below it there is no break-up argument, and the errors point the other
    way. The paragraph read every gap as the first kind, and called Disney's
    parts, 9,013mm below the market, the break-up argument.
    """
    if round(gap) == 0:
        return (
            "The parts come out at what the market pays for the whole: the "
            "multiples agree with the market, which does not make either of them "
            "right."
        )
    if gap < 0:
        return (
            f"The parts come out {format_money(-gap)}mm below what the market pays "
            "for the whole, so on these multiples there is no break-up argument. "
            "The gap is still the first place to look for an error, and below the "
            "market it points to a multiple set too low, a business or holding no "
            "segment carries, or a corporate cost overstated, long before it is a "
            "premium the market pays for the combination."
        )
    return (
        f"The parts come out {format_money(gap)}mm above what the market pays for "
        "the whole. That gap is the break-up argument and it is also the first "
        "place to look for an error: a wide gap is usually a wrong multiple or a "
        "missing corporate line long before it is a mispricing. The sum of the "
        "parts routinely exceeds market value across the whole conglomerate "
        "literature, and the excess is not automatically an opportunity: the "
        "segments are valued as if each would trade at its own peers' multiple "
        "standing alone, which is the break-up case rather than the status quo, "
        "and a break-up has tax leakage, stranded corporate cost and execution "
        "risk that none of these multiples carry."
    )


def _render_sotp(result, fin, report) -> None:
    print_rule(console, "The parts")
    t = Table(box=None, pad_edge=False)
    t.add_column("Segment", overflow="fold")
    t.add_column("Metric", no_wrap=True)
    t.add_column("Value", justify="right")
    t.add_column("Multiple", justify="right")
    t.add_column("Basis", no_wrap=True)
    t.add_column("Enterprise value", justify="right")
    t.add_column("% of parts", justify="right")
    for s in result.segments:
        t.add_row(
            s.name,
            s.metric_name,
            format_money(s.metric_value),
            f"{s.multiple:,.1f}x",
            s.multiple_label,
            Text(format_money(s.enterprise_value), style="bold"),
            format_pct(s.share_of_total),
        )
    console.print(t)

    print_rule(console, "Where each multiple came from")
    t = Table(box=None, pad_edge=False)
    t.add_column("Segment", no_wrap=True)
    t.add_column("Applied", justify="right", no_wrap=True)
    t.add_column("Source", overflow="fold", style="dim")
    for s in result.segments:
        t.add_row(s.name, f"{s.multiple:,.1f}x {s.multiple_label}", s.multiple_source)
    if result.corporate_multiple is not None:
        t.add_row(
            Text("Corporate cost", style="yellow"),
            Text(f"{result.corporate_multiple:,.1f}x", style="yellow"),
            Text(str(result.corporate_multiple_source), style="yellow"),
        )
    console.print(t)

    print_rule(console, "The holding company")
    t = Table(box=None, pad_edge=False)
    t.add_column("")
    t.add_column("", justify="right")
    t.add_column("", style="dim", overflow="fold")
    if result.corporate_cost is None:
        t.add_row(
            Text("Unallocated corporate cost", style="yellow"),
            Text("not supplied", style="yellow"),
            "segment operating income is struck before it, so the total below "
            "values the cost of running the holding company at zero",
        )
    else:
        t.add_row(
            "Annual unallocated corporate cost",
            format_money(result.corporate_cost),
            "as supplied in the plan, as a positive cost. Segment operating "
            "income is struck before it, which is why it is a deduction here "
            "rather than already inside the parts",
        )
        t.add_row(
            "Capitalised at",
            f"{result.corporate_multiple:,.1f}x",
            str(result.corporate_multiple_source),
        )
        t.add_row(
            Text("Deducted from the parts", style="bold"),
            Text(format_money(result.unallocated_corporate), style="bold"),
            "overhead is a perpetual charge in exactly the way segment earnings "
            "are a perpetual credit",
        )
        share = (
            abs(result.unallocated_corporate) / result.gross_enterprise_value
            if result.gross_enterprise_value
            else None
        )
        if share is not None:
            t.add_row("As a share of the parts", format_pct(share), "")
    console.print(t)

    print_rule(console, "Bridge to equity value per share")
    t = Table(box=None, pad_edge=False)
    t.add_column("")
    t.add_column("", justify="right")
    for label, value in result.rows():
        low = label.lower()
        if low.startswith(("value per share", "share price", "gap per share")):
            shown = _dollars(value)
        elif low.startswith("gap, %"):
            shown = format_pct(value)
        elif low.startswith("diluted shares"):
            shown = f"{value:,.0f}"
        else:
            shown = format_money(value)
        bold = low.startswith(
            (
                "gross value",
                "enterprise value, sum",
                "equity value",
                "value per share",
                "gap",
            )
        )
        t.add_row(Text(label, style="bold" if bold else ""),
                  Text(shown, style="bold" if bold else ""))
    console.print(t)

    console.print(f"\n[dim]{_gap_reading(result.implied_vs_consolidated.gap)}[/dim]")
    if result.conglomerate_discount_rate == 0.0:
        console.print(
            "[dim]No conglomerate discount was applied. Lang and Stulz, and Berger "
            "and Ofek, find diversified firms trading 5 to 15 percent below the sum "
            "of imputed segment values; against that, a discount assumed rather "
            "than observed can be set to make any sum of the parts agree with any "
            "price. Set conglomerate_discount in the plan to apply one "
            "deliberately.[/dim]"
        )

    console.print(f"\n[dim]{_windows(report, fin)}[/dim]")
    print_notes(console, result.checks, heading="Cross-checks")
    # The segment reader's flags first: a figure tagged twice, or a residual no
    # reconciling item explains, is a doubt about the inputs every part rests on,
    # and the segments command prints them for the same reason.
    print_notes(console, [*report.flags, *result.flags], heading="Flags")
    print_notes(console, result.notes)


@app.command()
def sotp(
    ticker: str,
    config: Path = CONFIG,
    no_cache: bool = NO_CACHE,
    as_of: str = _ASOF,
    plan: Path = typer.Option(
        None,
        "--plan",
        help="YAML naming the multiple, the metric and the source for every segment.",
    ),
    emit_plan: Path = typer.Option(
        None,
        "--emit-plan",
        dir_okay=False,
        help="Write a skeleton plan carrying this filer's own segment names, and stop.",
    ),
    discount: float = typer.Option(
        None,
        "--discount",
        help=(
            "Conglomerate discount as a decimal, overriding the plan. Without it the "
            "plan's conglomerate_discount applies, which is zero when the plan sets none."
        ),
    ),
    on_negative: str = typer.Option(
        "raise",
        "--on-negative",
        callback=one_of("raise", "nil"),
        help=(
            "What to do with a loss-making segment given an earnings multiple: "
            "raise (default) or nil."
        ),
    ),
) -> None:
    """Value each reported segment on its own multiple and reconcile to the market.

    This is the command with the most room to mislead, so it prints the most.
    Every multiple travels with the sentence that justifies it, the corporate
    cost is shown with the multiple it was capitalised at, and the walk from the
    sum of the parts down to a price per share is printed line by line. A sum of
    the parts that does not show its corporate cost allocation is an argument for
    whatever answer the author wanted.
    """
    try:
        assumptions, client, market = _setup(config, no_cache, as_of)
        report = build_segments(ticker, client, assumptions)

        if emit_plan is not None:
            try:
                emit_plan.parent.mkdir(parents=True, exist_ok=True)
                emit_plan.write_text(plan_skeleton(report), encoding="utf-8")
            except OSError as exc:
                reason = exc.strerror or exc
                raise ConfigError(
                    f"{emit_plan} could not be written: {reason}."
                ) from exc
            console.print(
                f"Wrote a skeleton for {counted(len(report.segments), 'segment')} to "
                f"[bold]{escape(str(emit_plan))}[/bold]. Fill in every multiple and every "
                "source, then rerun with --plan."
            )
            return

        if plan is None:
            console.print(
                "[red]No plan supplied.[/red] A sum of the parts needs a multiple "
                "and a stated source for every segment, and there is no default: a "
                "peer set for a cable network has no business living in a config "
                "shared with a software DCF."
            )
            console.print(
                f"\n{ticker.upper()} reports "
                f"{counted(len(report.segments), 'segment')}: "
                + ", ".join(s.name for s in report.segments)
            )
            console.print(
                "\nRun with [bold]--emit-plan plan.yaml[/bold] to write a skeleton "
                "carrying those names, fill it in, then rerun with --plan."
            )
            raise typer.Exit(1)

        loaded = load_plan(plan)
        rate = loaded["conglomerate_discount"] if discount is None else discount

        fin = build_financials(ticker, client=client)
        bridge, price, price_note = _priced_bridge(ticker, fin, market, assumptions)
        if bridge is None:
            raise MissingDataError(
                "share price",
                ticker=ticker,
                hint=(
                    "a sum of the parts is only an argument against what the market "
                    f"pays for the whole, and that needs a price. {price_note}"
                ),
            )

        name = readable_name(fin.entity_name, fin.ticker)
        print_rule(console, f"{name} ({fin.ticker})  sum of the parts, USD millions")
        console.print(
            f"[dim]Segments from {report.accession or 'the filing'}, year ended "
            f"{report.as_of}. Consolidated figures are the trailing twelve months "
            f"to {fin.as_of} at {dollars(price)} a share.[/dim]\n"
        )
        console.print(
            _segment_table(
                report.segments,
                title="As reported",
                residual_label="Unallocated / eliminations",
                consolidated=report.consolidated_revenue,
                residual=report.unallocated,
                geography=False,
            )
        )
        _render_reconciliation(report)

        # The parts and the whole are read over two different windows whenever a
        # quarter has been filed since the annual report, and the coverage check
        # inside run_sotp will then refuse on a gap that is growth rather than a
        # missing segment. Say so before it does, and name a fix that works.
        if report.as_of != fin.as_of:
            console.print(f"\n[yellow]{_period_gap_flag(client, ticker, report, fin)}[/yellow]")

        result = run_sotp(
            fin,
            bridge,
            report.segments,
            loaded["multiples"],
            assumptions,
            corporate_cost=loaded["corporate_cost"],
            corporate_multiple=loaded["corporate_multiple"],
            corporate_multiple_source=loaded["corporate_multiple_source"],
            conglomerate_discount=float(rate),
            on_negative=on_negative,
        )
        _render_sotp(result, fin, report)
    except TechvalError as exc:
        print_refusal(console, exc)
        raise typer.Exit(1)


if __name__ == "__main__":
    app()
