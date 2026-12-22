"""Command line interface.

All rendering lives here. The numeric modules return dataclasses and DataFrames
and know nothing about terminals, so the same objects drive the CLI, the notebook
and the showcase site built on the package.

    techval value  TICKER      statements, EV bridge, WACC, DCF, comps and the football field
    techval comps  TICKER      the trading comparables alone
    techval merger ACQ TGT     accretion/dilution, sources and uses, contribution
    techval fetch  TICKER      the normalized statements and where every figure came from

Two more are mounted from their own modules, which own their own rendering:
``sotp`` over ``techval.sotp``, the sum of the parts on reported segments, and
``peers`` over ``techval.ml.encoder``, the comp set the two-tower peer encoder
learned from the peer groups companies disclose in their proxies. They are
merged in flat rather than nested behind a group, so the invocation is the one
each module documents for itself.
"""

from __future__ import annotations

import math
from datetime import date
from pathlib import Path

import pandas as pd
import typer
from rich.console import Group, RenderableType
from rich.markup import escape
from rich.table import Table
from rich.text import Text

from .commands_peers import app as _peers_app
from .commands_sotp import app as _sotp_app
from .comps import run_comps
from .config import Assumptions
from .dcf import run_dcf, sensitivity_wacc_exit, sensitivity_wacc_growth
from .dilution import build_share_count
from .edgar import EdgarClient, HttpCache
from .errors import TechvalError
from .ev_bridge import build_ev_bridge
from .financials import build_financials
from .football import football_field, valuation_rows
from .market import MarketData, make_price_source
from .merger import run_merger, side_assumptions
from .options import CONFIG, NO_CACHE, iso_date
from .prose import dollars, readable_name
from .terminal import (
    format_money,
    format_multiple,
    format_pct,
    make_console,
    print_notes,
    print_refusal,
    print_rule,
)
from .wacc import compute_wacc, estimate_beta

app = typer.Typer(
    add_completion=False,
    no_args_is_help=True,
    help="DCF, trading comps and merger analysis for US-listed technology companies.",
)
# A comp table is thirteen columns wide. Rich falls back to eighty when stdout
# is not a terminal, which crushes every column to three characters in a piped
# or redirected run, so a redirected run is given a width that fits the tables.
console = make_console(120)


def _print_version(value: bool) -> None:
    if value:
        from . import __version__

        console.print(f"techval {__version__}", highlight=False)
        raise typer.Exit()


@app.callback()
def _root(
    version: bool = typer.Option(
        False, "--version", callback=_print_version, is_eager=True, help="Print the version and exit."
    ),
) -> None:
    """DCF, trading comps and merger analysis for US-listed technology companies."""


def _mount(sub_app: typer.Typer, panel: str) -> None:
    """Mount a command module's commands at the top level, under a help heading.

    ``add_typer`` with no name merges the sub-app's commands into the parent
    rather than nesting them behind a group, which is the shape each module
    mounted this way documents in its own docstring: ``techval peers DDOG``, not
    ``techval ml peers DDOG``. Nesting would have read better in ``--help`` and
    would have made those docstrings wrong, so the help panel carries the
    grouping instead and the invocation stays the one the modules advertise.

    The panel is set on each command here rather than in the modules themselves
    because a module does not know what it will be mounted beside, and because
    ``rich_help_panel`` passed to ``add_typer`` is silently ignored on a merge.
    """
    for command in sub_app.registered_commands:
        command.rich_help_panel = panel
    app.add_typer(sub_app)


_mount(_sotp_app, "Valuation models")
_mount(_peers_app, "Peer encoder")

_OUT = typer.Option(
    Path("out"), "--out", "-o", file_okay=False, help="Directory for chart output."
)
_ASOF = typer.Option(
    None,
    "--as-of",
    callback=iso_date,
    help=(
        "Value the company as it was knowable on this date (YYYY-MM-DD). Facts filed "
        "later are discarded and prices stop there, so the run uses only information "
        "that existed at the time."
    ),
)


# --------------------------------------------------------------------------- #
# rendering helpers
# --------------------------------------------------------------------------- #


# Rows whose value is a fraction, not an amount. Printing 0.176 where the label
# says "%" understates the figure by a hundred and reads as seventeen cents.
_PERCENT_ROWS = (
    "premium to unaffected price",
    "accretion / (dilution), %",
    "mix: cash",
    "mix: stock",
)


def _is_price(label: str) -> bool:
    """Whether a row of a two-column table holds a price a share."""
    low = label.lower()
    return low == "share price" or low.endswith("price per share")


def _row_places(label: str, dp: int) -> int:
    """The places a row of a two-column table is quoted to, by what it holds.

    One precision a table gave the merger's consideration millions to the cent,
    "Equity purchase price 37,978.44", and its accretion net income to three
    places, "177.584", because the EPS under it took three. A price goes to the
    cent, EPS and the accretion in dollars to three places, as the pro forma
    table and the page set them, a share count in millions to one, and the
    exchange ratio keeps two. Every other row is millions at ``dp``.
    """
    low = label.lower()
    if _is_price(label):
        return 2
    if low.endswith(" eps") or low.startswith("accretion / (dilution), $"):
        return 3
    if low.endswith("(mm)"):
        return 1
    if low.startswith("exchange ratio"):
        return 2
    return dp


def _kv_table(rows: list[tuple[str, float]], *, title: str, dp: int = 1) -> Table:
    """Labelled figures, the millions among them to ``dp`` places."""
    t = Table(title=title, title_justify="left", box=None, pad_edge=False)
    t.add_column("", style="", no_wrap=True)
    t.add_column("", justify="right")
    for label, value in rows:
        style = "bold" if label.lower().startswith(("enterprise", "pro forma eps")) else ""
        shown = format_money(value, _row_places(label, dp))
        # A price carries its dollar sign, as the DCF summary, the sum of the
        # parts and the page give one: the bridge read "Share price 225.27".
        if label.lower() in _PERCENT_ROWS:
            shown = format_pct(value)
        elif _is_price(label) and shown != "n/a":
            shown = f"${shown}"
        t.add_row(Text(label, style=style), Text(shown, style=style))
    return t


def _frame_table(
    df: pd.DataFrame, *, title: str, index_label: str = ""
) -> RenderableType:
    """A frame as a table, figures to one decimal place, under its title.

    Every figure, whatever its size. The decimal used to go at 1,000, and in a
    grid of one kind of figure that set "-916.9" over "-1,138". A table that
    mixes kinds, money beside prices beside multiples, formats its columns by
    kind before it comes here, as the comps tables do.

    A row or column labelled ``n`` is a count, the peers behind each statistic,
    and prints as a whole number: a frame of floats would give it a decimal
    place it never had.

    A one-word header keeps its width. When a table overflows the console, rich
    narrows its widest columns together, and a header with no space to wrap at
    was cut short instead: EV/EBITDA printed as "EV/EBIT…", another multiple's
    name. The headers with spaces wrap and take the squeeze.

    The title is a line of its own above the table. As the table's title it
    wrapped at the table's width, and a five-column grid was headed
    "Implied price per share: WACC by" over "terminal growth", which split the
    name of an axis. It keeps the style a table title takes.
    """
    t = Table(box=None, pad_edge=False)
    t.add_column(index_label, no_wrap=True)
    for c in df.columns:
        t.add_column(str(c), justify="right", no_wrap=" " not in str(c))
    for idx, row in df.iterrows():
        cells = []
        for column, v in row.items():
            if v is None or (isinstance(v, float) and pd.isna(v)):
                cells.append("NM")
            elif isinstance(v, float) and "n" in (idx, column):
                cells.append(f"{v:,.0f}")
            elif isinstance(v, float):
                cells.append(f"{v:,.1f}")
            else:
                cells.append(str(v))
        t.add_row(str(idx), *cells)
    return Group(Text(title, style="table.title"), t) if title else t


def _setup(config: Path | None, no_cache: bool, as_of: str | None = None):
    assumptions = Assumptions.load(config)
    if as_of:
        assumptions.as_of = as_of

    # A dated run sees only what was filed by that date and prices that stopped
    # there. Both halves are needed: filings alone would still be marked to
    # today's price, which is the more obvious half of the same hindsight.
    knowledge = assumptions.knowledge_date

    cache = HttpCache(enabled=not no_cache)
    client = EdgarClient(cache, knowledge_date=knowledge)
    source = make_price_source(
        assumptions.price_source, cache, assumptions.price_csv_dir
    )
    market = MarketData(source, cache, today=knowledge or date.today())
    return assumptions, client, market


def _load(ticker: str, client, market, assumptions):
    fin = build_financials(ticker, client=client)
    price = market.spot(ticker)
    bridge = build_ev_bridge(fin, price, assumptions)
    return fin, price, bridge


# --------------------------------------------------------------------------- #
# sections
# --------------------------------------------------------------------------- #


def _render_financials(fin) -> None:
    name = readable_name(fin.entity_name, fin.ticker)
    print_rule(console, f"{name} ({fin.ticker})  normalized TTM, USD millions")
    console.print(
        f"[dim]CIK {fin.cik}   twelve months ended {fin.as_of}[/dim]\n"
    )
    rows = [
        ("Revenue", fin.revenue),
        ("Gross profit", fin.gross_profit),
        ("EBIT", fin.ebit),
        ("D&A", fin.da),
        ("EBITDA", fin.ebitda),
        ("Stock-based compensation", fin.sbc),
        ("Net income", fin.net_income),
        ("Capital expenditure", fin.capex),
        # Current debt and leases out: the balance the DCF's working capital
        # note reads, so it is on the page that note points back to.
        ("Working capital, ex financing", fin.operating_working_capital),
        ("Diluted shares (mm)", fin.diluted_shares),
    ]
    t = Table(box=None, pad_edge=False)
    t.add_column("")
    t.add_column("", justify="right")
    t.add_column("", justify="right", style="dim")
    for label, v in rows:
        margin = ""
        if v is not None and fin.revenue and label in (
            "Gross profit",
            "EBIT",
            "EBITDA",
            "Stock-based compensation",
            "Working capital, ex financing",
        ):
            margin = f"{v / fin.revenue:.1%} of revenue"
        t.add_row(label, format_money(v, 1), margin)
    console.print(t)
    print_notes(console, fin.warnings, heading="Data quality")


def _render_share_count(sc) -> None:
    """The walk from shares outstanding to a fully diluted count."""
    print_rule(console, "Share count")
    t = Table(box=None, pad_edge=False)
    t.add_column("")
    t.add_column("", justify="right")
    for label, value in sc.rows():
        bold = label.lower().startswith("fully diluted")
        t.add_row(Text(label, style="bold" if bold else ""),
                  Text(f"{value:,.2f}", style="bold" if bold else ""))
    console.print(t)
    console.print(f"\n[dim]Method: {sc.method}"
                  + (f", from {sc.accession}" if sc.accession else "")
                  + (f" as of {sc.as_of}" if sc.as_of else "") + ".[/dim]")
    print_notes(console, list(sc.flags), heading="Flags")
    print_notes(console, list(sc.notes))


def _render_regression(fit) -> None:
    """The multiple the target's own fundamentals warrant, and the residual."""
    print_rule(console, "Warranted multiple from fundamentals")
    t = Table(box=None, pad_edge=False)
    t.add_column("")
    t.add_column("", justify="right")
    for label, value in fit.rows():
        low = label.lower()
        if value is None:
            shown = "n/a"
        elif "multiple" in low or "residual" in low:
            shown = f"{value:,.2f}x"
        elif "price" in low or "implied ev" in low:
            shown = format_money(value)
        elif "r-squared" in low:
            shown = f"{value:.3f}"
        else:
            shown = f"{value:,.3f}"
        bold = "warranted" in low or "residual" in low
        t.add_row(Text(label, style="bold" if bold else ""),
                  Text(shown, style="bold" if bold else ""))
    console.print(t)
    print_notes(console, list(fit.notes))


def _render_purchase_accounting(pa) -> None:
    """Opening balance sheet and the pro forma years it feeds."""
    print_rule(console, "Purchase accounting: opening balance sheet")
    console.print(_kv_table(pa.opening.rows(), title="", dp=0))

    print_rule(console, "Pro forma")
    t = Table(box=None, pad_edge=False)
    t.add_column("")
    for y in pa.years:
        t.add_column(f"Year {y.year}", justify="right")
    rows = [
        ("Revenue", "revenue", 0), ("EBITDA", "ebitda", 0),
    ]
    if any(y.cost_to_achieve for y in pa.years):
        rows.append(("Cost to achieve, inside EBITDA", "cost_to_achieve", 0))
    rows += [
        ("Intangible amortisation", "intangible_amortisation", 0),
        ("EBIT", "ebit", 0), ("Interest", "interest", 0),
        ("Taxes", "taxes", 0), ("Net income", "net_income", 0),
        ("Diluted shares (mm)", "shares", 1), ("EPS", "eps", 3),
        # The sweep runs on cash, so the tax actually paid sits beside it.
        ("Cash taxes", "cash_taxes", 0),
        ("Change in working capital", "change_in_working_capital", 0),
        ("Free cash flow", "cash_flow", 0),
        ("Debt balance", "debt_balance", 0), ("Debt repaid", "debt_repaid", 0),
    ]
    if any(y.carryforward for y in pa.years):
        rows.append(("Loss carried forward", "carryforward", 0))
    if any(y.capped_carryforward for y in pa.years):
        rows.append(("Of which the target's, under its cap", "capped_carryforward", 0))
    for label, attr, dp in rows:
        bold = label in ("EPS", "Net income")
        cells = [Text(format_money(getattr(y, attr), dp), style="bold" if bold else "")
                 for y in pa.years]
        t.add_row(Text(label, style="bold" if bold else ""), *cells)
    # ``accretion_by_year`` holds (year, dollars per share, percent or None):
    # the contract is on PurchaseAccounting in merger.py. The percent is None
    # wherever standalone EPS is too thin to divide by, and the dollars figure
    # is then the only one that carries meaning, so it gets its own row and the
    # percent row prints NM in exactly the years the model refused to quote one.
    t.add_row(
        Text("Accretion / (dilution), $", style="bold"),
        *[Text(format_money(amount, 3)) for _, amount, _ in pa.accretion_by_year],
    )
    if any(pct is not None for _, _, pct in pa.accretion_by_year):
        t.add_row(
            Text("Accretion / (dilution), %", style="bold"),
            *[
                Text(format_pct(pct) if pct is not None else "NM")
                for _, _, pct in pa.accretion_by_year
            ],
        )
    console.print(t)
    print_notes(console, list(pa.checks), heading="Cross-checks")
    print_notes(console, list(pa.notes))


def _implied_cells(implied: pd.DataFrame) -> pd.DataFrame:
    """The implied values with each kind of figure printed as its kind.

    Millions are whole and prices go to the cent, as the page and the DCF quote
    them. One rule by size printed Disney's implied range as "447.0" beside
    "1,314". The peer quartiles are multiples, "8.5x", as the page writes them,
    and the count keeps its whole number in the table itself.
    """
    out = implied.copy()
    for c in out.columns:
        if c.startswith("Implied price"):
            out[c] = out[c].map(lambda v: f"{v:,.2f}" if pd.notna(v) else "NM")
        elif c in ("Target metric", "Implied EV low", "Implied EV high"):
            out[c] = out[c].map(lambda v: format_money(v) if pd.notna(v) else "NM")
        elif c.startswith("Peer "):
            out[c] = out[c].map(format_multiple)
    return out


def _stats_cells(stats: pd.DataFrame) -> pd.DataFrame:
    """The peer statistics written as the multiples they are.

    The peer table above them writes a multiple as 38.6x, and so does the page,
    but the statistics printed bare: "Min 7.4 9.6". The row counting the peers
    behind each column stays a count.
    """
    out = stats.astype(object)
    for idx in out.index:
        if idx != "n":
            out.loc[idx] = [format_multiple(v) for v in stats.loc[idx]]
    return out


_PROVENANCE_COLUMNS = ("concept", "tag", "method", "period", "form", "filed")
# The table is headed in words, as the page heads the same columns. The row's
# own keys headed it: "concept tag method period form filed".
_PROVENANCE_HEADS = ("Concept", "Tag", "Method", "Period", "Form", "Last filed")


def _provenance_cells(row: dict[str, str]) -> list[str]:
    """One concept's provenance as the fetch table prints it.

    A note goes in its own row's method cell, as the page sets it. Listed apart
    under "Provenance notes", sorted and deduplicated, "day-weighted average,
    not a sum" no longer said which figure it was about. Periods stand one to
    a line: each is as wide as the column, so the comma joining two wrapped
    onto a line of its own.
    """
    note = row["note"]
    cells = {
        **row,
        "method": row["method"] + (f". {note[:1].upper()}{note[1:]}" if note else ""),
        "period": row["period"].replace(", ", "\n"),
    }
    return [cells[c] for c in _PROVENANCE_COLUMNS]


def _render_bridge(bridge, fin) -> None:
    print_rule(console, "Enterprise value bridge")
    console.print(_kv_table(bridge.rows(), title="", dp=1))
    # The earnings figure in millions, as the report's sentences give one. It
    # read "with EBITDA (after operating lease cost, per ASC 842) = 78.3.", and
    # "= n/a." where the figure cannot be formed.
    den, label = bridge.multiple_denominator(fin)
    pairs = (
        f"Multiples pair this EV with {label} of {den:,.0f}mm."
        if den is not None and math.isfinite(den)
        else f"Multiples pair this EV with {label}, which cannot be formed from "
        "this filer's tags."
    )
    console.print(f"\n[dim]Convention: {bridge.lease_convention}. {pairs}[/dim]")
    console.print(f"[dim]{_lease_values(bridge, fin)}[/dim]")
    print_notes(console, bridge.notes)


def _lease_values(bridge, fin) -> str:
    """Enterprise value without operating leases and, where it can be formed, with.

    A filer that tags its lease liability in its annual report alone has none
    read at a quarter's balance sheet, and the figure including leases came out
    equal to the one without: Disney's read "excluding operating leases 235,893
    including 235,893" while it pays 773mm a year in lease cost. Where cost is
    read and no liability is, the line says so instead.
    """
    ev = format_money(bridge.ev_excluding_leases)
    excluding = f"EV excluding operating leases {ev}"
    cost = fin.operating_lease_cost or 0.0
    if fin.operating_lease_liability <= 0 and cost > 0:
        return (
            f"{excluding}. No operating lease liability is read at {fin.as_of}, "
            f"though {format_money(cost)}mm of operating lease cost is, so there is "
            "no figure including them."
        )
    return f"{excluding}   including {format_money(bridge.ev_including_leases)}"


def _render_wacc(w) -> None:
    print_rule(console, "WACC buildup")
    t = Table(box=None, pad_edge=False)
    t.add_column("Input")
    t.add_column("Value", justify="right")
    t.add_column("Source", style="dim")
    for r in w.buildup_rows():
        kind = r.get("kind", "")
        v = r["value"]
        if kind == "rate" or kind == "ratio":
            shown = f"{v:.2%}" if kind == "rate" else f"{v:,.2f}"
        elif kind == "weight":
            # A capital weight, shown as the share the WACC working multiplies by.
            shown = f"{v:.1%}"
        elif kind == "beta":
            shown = f"{v:,.3f}"
        elif kind == "usd_mm":
            shown = format_money(v)
        else:
            shown = f"{v:,.0f}"
        bold = r["label"] in ("WACC", "Cost of equity")
        t.add_row(
            Text(r["label"], style="bold" if bold else ""),
            Text(shown, style="bold" if bold else ""),
            r["source"],
        )
    console.print(t)
    print_notes(console, w.notes)


def _render_dcf(d) -> None:
    print_rule(console, "Discounted cash flow")
    # Transposed: line items down the side, years across the top. That is how a
    # projection is read, and it also keeps thirteen metrics inside a terminal
    # width that would otherwise crush every column to three characters.
    df = d.to_frame().copy()
    pct_rows = {"Growth", "EBIT margin"}
    df.index = [f"Year {y}" for y in df.index]
    t = df.transpose()

    # The money rows share one precision, as the page sets them, so each year's
    # figures line up down its column: whole millions once any of them reaches
    # a thousand. Sized cell by cell, one row read "4.7 70.5 152 245 341", and
    # a negative took a minus sign where the tables above bracket it.
    money = [
        abs(v)
        for label, row in t.iterrows()
        if label not in pct_rows and label != "Discount factor"
        for v in row
        if v is not None and pd.notna(v)
    ]
    dp = 0 if max(money, default=0.0) >= 1000 else 1

    table = Table(title="Projection, USD mm", title_justify="left", box=None,
                  pad_edge=False)
    table.add_column("")
    for c in t.columns:
        table.add_column(str(c), justify="right")
    for label, row in t.iterrows():
        cells = []
        for v in row:
            if v is None or pd.isna(v):
                cells.append("n/a")
            elif label in pct_rows:
                cells.append(f"{v:.1%}")
            elif label == "Discount factor":
                cells.append(f"{v:.3f}")
            else:
                cells.append(format_money(v, dp))
        bold = label in ("FCFF", "PV")
        table.add_row(Text(str(label), style="bold" if bold else ""),
                      *(Text(c, style="bold" if bold else "") for c in cells))
    console.print(table)

    # Each enterprise value below includes it once, so it is shown beside them.
    left = d.carryforward_value
    summary = [("Carryforward left at year N, discounted", left)] if left else []
    summary += [
        ("Enterprise value, Gordon growth", d.enterprise_value_gordon),
        ("Enterprise value, exit multiple", d.enterprise_value_exit),
        ("Enterprise value, value driver", d.enterprise_value_value_driver),
        ("Equity value, Gordon growth", d.equity_value_gordon),
        ("Equity value, exit multiple", d.equity_value_exit),
        ("Equity value, value driver", d.equity_value_value_driver),
    ]
    console.print()
    console.print(_kv_table(summary, title="", dp=0))

    # All three terminal methods are always computed. The assumption picks which
    # one carries the headline, and the reader should see which that was.
    headline = d.headline_method
    for key, label, v in (
        ("gordon", "Gordon growth", d.per_share_gordon),
        ("exit_multiple", "exit multiple", d.per_share_exit),
        ("value_driver", "value driver", d.per_share_value_driver),
    ):
        shown = f"${v:,.2f}" if v is not None else "not computed"
        mark = "  <- headline" if key == headline else ""
        console.print(
            f"\n  [bold]Implied per share, {label:<14s} {shown}[/bold][dim]{mark}[/dim]"
        )
    console.print(
        f"\n[dim]Per-share figures divide by {d.shares_for_value:,.1f}mm shares.[/dim]"
    )
    print_notes(console, d.checks, heading="Cross-checks")
    print_notes(console, d.notes)


def _render_comps(result, *, bridge_shown: bool = False) -> None:
    """The comp set, its statistics and the target's implied range.

    ``bridge_shown`` says the target's bridge, notes and all, is already on
    screen. Otherwise its notes are printed here, since every implied price
    walks back to equity through that bridge.
    """
    print_rule(console, f"Trading comparables: {result.target.ticker}")
    df = result.table()
    show = df[
        [
            c
            for c in (
                "Ticker",
                "Price",
                "Market cap",
                "EV",
                "Revenue",
                "Rev growth",
                "EBITDA margin",
                "Rule of 40",
                "EV/Revenue",
                "EV/Gross Profit",
                "EV/EBITDA",
                "EV/EBIT",
                "P/E",
            )
            if c in df.columns
        ]
    ].copy()
    for c in ("Rev growth", "EBITDA margin"):
        if c in show:
            show[c] = show[c].map(lambda v: format_pct(v) if pd.notna(v) else "NM")
    for c in ("EV/Revenue", "EV/Gross Profit", "EV/EBITDA", "EV/EBIT", "P/E"):
        if c in show:
            show[c] = show[c].map(lambda v: format_multiple(v) if pd.notna(v) else "NM")
    if "Price" in show:
        show["Price"] = show["Price"].map(
            lambda v: f"{v:,.2f}" if pd.notna(v) else "NM"
        )
    if "Rule of 40" in show:
        show["Rule of 40"] = show["Rule of 40"].map(
            lambda v: f"{v:,.1f}" if pd.notna(v) else "NM"
        )
    for c in ("Market cap", "EV", "Revenue"):
        if c in show:
            show[c] = show[c].map(lambda v: format_money(v) if pd.notna(v) else "NM")
    console.print(_frame_table(show.set_index("Ticker"), title="", index_label="Ticker"))

    console.print()
    console.print(_frame_table(_stats_cells(result.stats), title="Peer statistics"))
    console.print()
    console.print(
        _frame_table(
            _implied_cells(result.implied),
            title="Implied value for the target",
            index_label="",
        )
    )

    if result.regression is not None:
        _render_regression(result.regression)

    if result.exclusions:
        console.print("\n[bold yellow]Peers excluded[/bold yellow]")
        for e in result.exclusions:
            # A refusal's tag and hint lines sit under its bullet, not beside it.
            reason = escape(e.reason).replace("\n", "\n  ")
            console.print(f"  [yellow]- {e.ticker}: {reason}[/yellow]")
    flags = [
        f"{p.ticker}: {f}" for p in result.peers for f in p.flags
    ]
    print_notes(console, flags, heading="Flags")
    if not bridge_shown:
        print_notes(
            console,
            result.bridge.notes,
            heading=f"{result.target.ticker}'s enterprise value bridge",
        )
    print_notes(console, result.notes)


# --------------------------------------------------------------------------- #
# commands
# --------------------------------------------------------------------------- #


@app.command(rich_help_panel="Valuation models")
def value(
    ticker: str,
    config: Path = CONFIG,
    no_cache: bool = NO_CACHE,
    out: Path = _OUT,
    as_of: str = _ASOF,
) -> None:
    """Full valuation: statements, EV bridge, WACC, DCF, comps and football field."""
    try:
        assumptions, client, market = _setup(config, no_cache, as_of)
        if assumptions.as_of:
            console.print(
                f"[yellow]Point in time: valuing {ticker.upper()} as it was knowable "
                f"on {assumptions.as_of}.[/yellow]"
            )
        fin = build_financials(ticker, client=client)
        price = market.spot(ticker)
        _render_financials(fin)

        # The share count is settled BEFORE the bridge is priced, because equity
        # value and every multiple built on it divide by whatever it decides.
        if assumptions.dilution.method == "treasury_stock":
            try:
                sc = build_share_count(ticker, price, fin, assumptions, client)
                _render_share_count(sc)
                # Only a count built from the award tables replaces diluted WASO.
                # A fallback IS diluted WASO, which already holds an in-the-money
                # convertible's shares, and the bridge adds those to any count
                # set here.
                if sc.from_awards:
                    fin.valuation_shares = sc.fully_diluted
            except TechvalError as exc:
                print_rule(console, "Share count")
                console.print(
                    f"[yellow]Treasury stock count unavailable, falling back to "
                    f"diluted WASO: {escape(str(exc))}[/yellow]"
                )

        bridge = build_ev_bridge(fin, price, assumptions)
        _render_bridge(bridge, fin)

        comps_result = None
        peer_betas = None
        peer_median_ev_ebitda = None
        if assumptions.comps.peers:
            comps_result = run_comps(
                ticker,
                assumptions,
                client,
                market,
                valuation_shares=fin.valuation_shares,
            )
            median = comps_result.stats.loc["Median"].get("EV/EBITDA")
            if median is not None and pd.notna(median):
                peer_median_ev_ebitda = float(median)
            peer_betas = _peer_betas(comps_result, market, assumptions)

        w = compute_wacc(fin, bridge, market, assumptions, peer_betas=peer_betas)
        _render_wacc(w)

        # A DCF that cannot be formed, because the terminal year is a loss or an
        # assumption is inconsistent, is reported and stepped past. The comps
        # and the chart stand on their own evidence, and discarding them because
        # one methodology declined would throw away the part of the report that
        # still means something.
        d = None
        growth_grid = exit_grid = None
        try:
            d = run_dcf(
                fin,
                bridge,
                w,
                assumptions,
                peer_median_ev_ebitda=peer_median_ev_ebitda,
            )
            _render_dcf(d)

            print_rule(console, "Sensitivities")
            # Centred on the discount rate the DCF actually used, which is the
            # override when one is set, not the computed WACC beside it.
            growth_grid = sensitivity_wacc_growth(fin, bridge, assumptions, d.wacc)
            console.print(
                _frame_table(
                    growth_grid,
                    title="Implied price per share: WACC by terminal growth",
                    index_label="WACC",
                )
            )
            if peer_median_ev_ebitda:
                exit_grid = sensitivity_wacc_exit(
                    fin, bridge, assumptions, d.wacc, peer_median_ev_ebitda
                )
                console.print()
                console.print(
                    _frame_table(
                        exit_grid,
                        title="Implied price per share: WACC by exit multiple",
                        index_label="WACC",
                    )
                )
        except TechvalError as exc:
            print_rule(console, "Discounted cash flow")
            console.print(
                "[yellow]The DCF could not be formed and is omitted: "
                f"{escape(str(exc))}[/yellow]"
            )

        if comps_result is not None:
            _render_comps(comps_result, bridge_shown=True)

        path = _chart(
            ticker, fin, market, d, comps_result, price, out,
            growth_grid=growth_grid, exit_grid=exit_grid,
        )
        print_rule(console, "Output")
        console.print(f"Football field written to [bold]{escape(str(path))}[/bold]")
    except TechvalError as exc:
        print_refusal(console, exc)
        raise typer.Exit(1)


def _peer_betas(comps_result, market, assumptions):
    """Levered peer betas, unlevered at each peer's own capital structure.

    The leverage ratio here has to be the same one the target is relevered at,
    which is gross book debt over market equity. Using net debt instead, and
    clamping it at zero for the cash-rich, unlevers every peer at 0.0x, leaves
    the asset beta equal to the levered beta, and then reapplies the target's
    leverage on top. That inflates beta and the cost of equity, and it does so
    silently because both halves look reasonable in isolation.
    """
    out = []
    for p in comps_result.peers:
        try:
            de = (p.gross_debt / p.market_cap) if p.market_cap else 0.0
            out.append(
                estimate_beta(
                    market.prices(p.ticker),
                    market.prices(assumptions.market.market_index),
                    adjustment=assumptions.market.beta_adjustment,
                    debt_to_equity=max(de, 0.0),
                    tax_rate=assumptions.tax.marginal_tax_rate,
                    lookback_years=assumptions.market.beta_lookback_years,
                )
            )
        except TechvalError:
            continue
    return out or None


def _chart(
    ticker, fin, market, dcf_result, comps_result, price, out_dir,
    *, growth_grid=None, exit_grid=None,
):
    rows, how = valuation_rows(
        market.prices(ticker).fifty_two_week_range(),
        dcf_result,
        comps_result,
        growth_grid=growth_grid,
        exit_grid=exit_grid,
    )
    path = Path(out_dir) / f"{ticker.upper()}_football.png"
    return football_field(
        rows,
        price,
        ticker.upper(),
        path,
        subtitle=f"TTM to {fin.as_of}." + how,
    )


@app.command(rich_help_panel="Valuation models")
def comps(
    ticker: str,
    config: Path = CONFIG,
    no_cache: bool = NO_CACHE,
    as_of: str = _ASOF,
) -> None:
    """Trading comparables only."""
    try:
        assumptions, client, market = _setup(config, no_cache, as_of)
        if not assumptions.comps.peers:
            console.print("[red]No peers in the assumptions file (comps.peers).[/red]")
            raise typer.Exit(1)
        _render_comps(run_comps(ticker, assumptions, client, market))
    except TechvalError as exc:
        print_refusal(console, exc)
        raise typer.Exit(1)


@app.command(rich_help_panel="Valuation models")
def merger(
    acquirer: str,
    target: str,
    config: Path = CONFIG,
    no_cache: bool = NO_CACHE,
    as_of: str = _ASOF,
) -> None:
    """Accretion/(dilution), contribution and breakeven synergies."""
    try:
        assumptions, client, market = _setup(config, no_cache, as_of)
        # Each side is bridged on its own strike, never on one read for the other.
        acq_fin, acq_price, acq_bridge = _load(
            acquirer, client, market, side_assumptions(assumptions, "acquirer")
        )
        tgt_fin, tgt_price, tgt_bridge = _load(
            target, client, market, side_assumptions(assumptions, "target")
        )
        r = run_merger(
            acq_fin, tgt_fin, acq_bridge, tgt_bridge, acq_price, tgt_price, assumptions
        )

        print_rule(console, f"{acq_fin.ticker} acquires {tgt_fin.ticker}")
        console.print(_kv_table(r.consideration.rows(), title="Consideration", dp=0))

        print_rule(console, "Sources and uses")
        t = Table(box=None, pad_edge=False)
        t.add_column("")
        t.add_column("")
        t.add_column("USD mm", justify="right")
        for side, label, amount in r.sources_uses:
            total = side == "Total"
            style = "bold" if total else ""
            # A total's label already names it, so its kind is not set beside it.
            t.add_row(Text("" if total else side), Text(label, style=style),
                      Text(format_money(amount), style=style))
        console.print(t)

        print_rule(console, "Accretion / (dilution), year one on TTM figures")
        console.print(_kv_table(r.accretion.rows(), title="", dp=1))
        breakeven = r.accretion.breakeven_synergies
        if breakeven is not None and round(breakeven) < 0:
            # Negative synergies to break even is room for dis-synergies, which
            # "(4,241)mm" left the reader to work out.
            console.print(
                "\n  Pre-tax synergies to break even: [bold]none[/bold]. The deal is "
                "accretive before synergies and stays so through "
                f"{-breakeven:,.0f}mm a year of pre-tax dis-synergies at run rate."
            )
        elif breakeven is not None:
            console.print(
                f"\n  Pre-tax synergies to break even: "
                f"[bold]{format_money(breakeven)}mm[/bold]"
            )

        print_rule(console, "Contribution versus ownership")
        t = Table(box=None, pad_edge=False)
        t.add_column("Metric")
        t.add_column(acq_fin.ticker, justify="right")
        t.add_column("%", justify="right")
        t.add_column(tgt_fin.ticker, justify="right")
        t.add_column("%", justify="right")
        for row in r.contribution:
            t.add_row(
                row.metric,
                format_money(row.acquirer),
                format_pct(row.acquirer_pct) if row.acquirer_pct is not None else "NM",
                format_money(row.target),
                format_pct(row.target_pct) if row.target_pct is not None else "NM",
            )
        t.add_row(
            Text("Pro forma ownership", style="bold"),
            "",
            Text(format_pct(r.pro_forma_ownership["acquirer"]), style="bold"),
            "",
            Text(format_pct(r.pro_forma_ownership["target"]), style="bold"),
        )
        console.print(t)

        print_rule(console, "Sensitivity")
        # The grid reports percent accretion or cents per share depending on
        # whether standalone EPS is a base worth dividing by. The module says
        # which in .attrs, and the heading has to carry it or the numbers are
        # unreadable.
        console.print(
            _frame_table(
                r.sensitivity,
                title=r.sensitivity.attrs.get(
                    "label", "Accretion / (dilution) by premium and consideration mix"
                ),
                index_label="Premium",
            )
        )
        print_notes(console, r.checks, heading="Cross-checks")
        print_notes(console, r.accretion.notes + r.notes)

        if r.purchase_accounting is not None:
            _render_purchase_accounting(r.purchase_accounting)
    except TechvalError as exc:
        print_refusal(console, exc)
        raise typer.Exit(1)



@app.command(rich_help_panel="Filings")
def fetch(
    ticker: str,
    config: Path = CONFIG,
    no_cache: bool = NO_CACHE,
    as_of: str = _ASOF,
) -> None:
    """Warm the cache and print where every figure came from."""
    try:
        _, client, market = _setup(config, no_cache, as_of)
        fin = build_financials(ticker, client=client)
        _render_financials(fin)

        print_rule(console, "Provenance")
        t = Table(box=None, pad_edge=False)
        for head in _PROVENANCE_HEADS:
            t.add_column(head, overflow="fold")
        for row in fin.provenance_rows():
            t.add_row(*_provenance_cells(row))
        console.print(t)
        console.print(
            f"\n[dim]Price {dollars(market.spot(ticker))} from "
            f"{market.prices(ticker).source}, close of "
            f"{market.prices(ticker).last_date}.[/dim]"
        )
    except TechvalError as exc:
        print_refusal(console, exc)
        raise typer.Exit(1)


if __name__ == "__main__":
    app()
