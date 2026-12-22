"""What the commands print with: a console, a table, the rule over each section,
the notes under it, the refusal in place of a traceback, and how money,
percentages and multiples read in a table.

The commands are spread over cli.py and the commands_* modules that cli.py
imports, so none of those modules can import these back from cli.py. They import
them from here instead, and each passes its own console, because the merger
commands print wider than the rest.
"""

from __future__ import annotations

import math
import re
import sys

from rich.console import Console
from rich.markup import escape
from rich.table import Table
from rich.text import Text


def make_console(width: int = 120) -> Console:
    """The terminal's own width when there is one, and ``width`` when output is piped."""
    return Console(width=None if sys.stdout.isatty() else width)


def plain_table(title: str | None = None) -> Table:
    """A table as every command prints one: no box, no edge padding, title at left."""
    return Table(title=title, title_justify="left", box=None, pad_edge=False)


def print_rule(console: Console, title: str) -> None:
    console.print()
    console.rule(Text(title, style="bold"), style="dim")


# The engine writes a span of dates as 2024-09-29..2025-09-27, the form the page
# reads and sets as "29 Sep 2024 to 27 Sep 2025". A printed note sets it as a
# sentence would.
_DATE_SPAN = re.compile(r"\b(\d{4}-\d{2}-\d{2})\.\.(\d{4}-\d{2}-\d{2})\b")


def print_notes(console: Console, items, *, heading: str = "Notes") -> None:
    """Each item on its own line, a flag or warning in yellow; empty items are skipped.

    A span of dates reads "2024-09-29 to 2025-09-27". As the engine writes it,
    Disney's lease cost note said the figure "covers 2024-09-29..2025-09-27".
    """
    items = [i for i in items if i]
    if not items:
        return
    console.print(f"\n[bold]{heading}[/bold]")
    for n in items:
        style = "yellow" if str(n).upper().startswith(("FLAG", "WARN")) else "dim"
        line = _DATE_SPAN.sub(r"\1 to \2", str(n))
        console.print(Text(f"  - {line}", style=style))


def print_refusal(console: Console, exc: Exception) -> None:
    """A refusal, as every command prints one: the error's class, then its message.

    The message is escaped because it can quote a path or a value, and rich
    reads ``[...]`` in either as markup. Unescaped, ``[old]`` in a folder name
    was taken for a style and dropped, so the refusal named a path that does
    not exist, and ``[/old]`` was taken for a closing tag that matched nothing,
    which replaced the refusal with a traceback.
    """
    console.print(f"\n[red bold]{type(exc).__name__}[/red bold]\n{escape(str(exc))}")


def _missing(v: float | None) -> bool:
    """None, or a float that is not a number: NaN or an infinity from a division."""
    return v is None or (isinstance(v, float) and not math.isfinite(v))


def format_money(v: float | None, dp: int = 0) -> str:
    """Negatives in brackets, and a value rounded to nothing as a plain zero.

    A figure that rounds to zero would otherwise print as (0), or as -0 when it
    is a negative zero from a sign convention, both of which read as a rounding
    artefact rather than as a line that is not used.
    """
    if _missing(v):
        return "n/a"
    if abs(v) < 0.5 / (10**dp):
        return f"{0.0:,.{dp}f}"
    return f"({abs(v):,.{dp}f})" if v < 0 else f"{v:,.{dp}f}"


def format_pct(v: float | None, dp: int = 1) -> str:
    """A share or a rate, separated in thousands as the money beside it is: a
    dilution past 1,000% of a thin EPS printed "-1238.2%" under "2,027"."""
    return "n/a" if _missing(v) else f"{v:,.{dp}%}"


def format_multiple(v: float | None) -> str:
    """A valuation multiple; one that cannot be formed reads as not meaningful."""
    return "NM" if _missing(v) else f"{v:,.1f}x"
