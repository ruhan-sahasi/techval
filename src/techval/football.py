"""Football field chart.

One horizontal bar per valuation methodology, a vertical rule at the current
share price, and nothing else. The chart's only job is to show where the market
price sits against the range each method produces, and whether the methods agree.

Deliberately absent: gridlines behind the bars, a legend restating the axis
labels, gradient fills, a title repeating what the caption says. Every one of
those competes with the four numbers a reader actually needs, which are the low
and high of each bar and where the price line crosses.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from .errors import ConfigError

_INK = "#1a1a1a"
_MUTED = "#8a8a8a"
_BAR = "#4a6fa5"
_BAR_EDGE = "#2c4a73"
_PRICE = "#c1440e"


@dataclass
class FootballRow:
    """One methodology's range."""

    label: str
    low: float
    high: float
    note: str = ""


def _grid_values(grid) -> list[float]:
    """The cells of a sensitivity grid that were not withheld."""
    if grid is None:
        return []
    import pandas as pd

    return [float(v) for v in pd.to_numeric(grid.stack(), errors="coerce").dropna()]


def _bar(label: str, values: list[float]) -> FootballRow | None:
    """One method's range, from zero where part of it falls below.

    A share is worth nothing at worst, whatever a method takes off its equity for
    debt. None where no part of the range is above zero.
    """
    if not values or max(values) <= 0:
        return None
    return FootballRow(label, max(min(values), 0.0), max(values))


def valuation_rows(
    trading_range: tuple[float, float] | None,
    dcf_result=None,
    comps_result=None,
    *,
    growth_grid=None,
    exit_grid=None,
) -> tuple[list[FootballRow], str]:
    """The bars a football field draws, and the sentence that says how the DCF bands were set.

    Led by what the market says, the 52-week range, then the comps' implied
    price ranges, then the DCF. The DCF bands are the full span of the
    sensitivity grids, so a bar shows the same range the tables print rather
    than a decorative percentage: a point estimate implies a precision the
    inputs do not support.

    ``trading_range`` is None where no price history is held, as for a company
    valued from an uploaded filing, and the field then starts at the comps.
    """
    import pandas as pd

    spans: list[tuple[str, list[float]]] = []
    if comps_result is not None:
        for label in ("EV/Revenue", "EV/Gross Profit", "EV/EBITDA"):
            if label not in comps_result.implied.index:
                continue
            r = comps_result.implied.loc[label]
            ends = [r.get("Implied price low"), r.get("Implied price high")]
            if all(pd.notna(end) for end in ends):
                spans.append((f"Comps: {label}", [float(end) for end in ends]))

    how = ""
    if dcf_result is not None:
        for label, base, grid in (
            ("DCF: Gordon growth", dcf_result.per_share_gordon, growth_grid),
            ("DCF: exit multiple", dcf_result.per_share_exit, exit_grid),
        ):
            values = _grid_values(grid)
            if not values and base:
                values = [base * 0.85, base * 1.15]
            spans.append((label, values))
        how = (
            " DCF bands span the sensitivity grids."
            if (growth_grid is not None or exit_grid is not None)
            else " DCF bands are the point estimate plus or minus 15%."
        )

    rows = [bar for bar in (_bar(*span) for span in spans) if bar is not None]
    if any(min(values) < 0 for _, values in spans if values):
        how += " A bar stops at zero, since a share is worth nothing at worst."
    if trading_range is not None:
        rows.insert(0, FootballRow("52-week trading range", *trading_range))
    return rows, how


def football_field(
    rows: list[FootballRow],
    current_price: float,
    ticker: str,
    out_path: str | Path,
    *,
    subtitle: str = "",
) -> Path:
    """Render the chart and return where it was written.

    Rows are drawn top to bottom in the order given. The convention is to lead
    with what the market says (the trading range), then the market-relative
    methods, then the intrinsic ones, so the eye travels from observed to
    derived.
    """
    # Imported here so that every command does not pay for matplotlib.
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib.ticker import FuncFormatter

    rows = [r for r in rows if r.low is not None and r.high is not None]
    # A range built from a single observation is not a range. It draws as a
    # hairline and reads as a precise answer, which is the opposite of what it
    # is, so it is dropped rather than shown.
    rows = [r for r in rows if r.high - r.low > 0.005 * max(abs(r.high), 1.0)]
    if not rows:
        raise ValueError("football field needs at least one methodology range")

    out = Path(out_path)
    try:
        out.parent.mkdir(parents=True, exist_ok=True)
    except OSError as exc:
        reason = exc.strerror or exc
        raise ConfigError(f"{out.parent} could not be made: {reason}.") from exc

    height = 1.6 + 0.62 * len(rows)
    fig, ax = plt.subplots(figsize=(9.5, height))

    y = list(range(len(rows)))[::-1]

    for yi, row in zip(y, rows):
        width = max(row.high - row.low, 1e-9)
        ax.barh(
            yi,
            width,
            left=row.low,
            height=0.44,
            color=_BAR,
            edgecolor=_BAR_EDGE,
            linewidth=0.8,
            zorder=3,
        )
        # Endpoint labels sit outside the bar so they never fight the fill.
        pad = (max(r.high for r in rows) - min(r.low for r in rows)) * 0.012
        ax.text(
            row.low - pad,
            yi,
            f"${row.low:,.0f}",
            va="center",
            ha="right",
            fontsize=9,
            color=_INK,
            zorder=4,
        )
        ax.text(
            row.high + pad,
            yi,
            f"${row.high:,.0f}",
            va="center",
            ha="left",
            fontsize=9,
            color=_INK,
            zorder=4,
        )

    ax.axvline(
        current_price, color=_PRICE, linewidth=1.6, linestyle="-", zorder=5
    )
    ax.annotate(
        f"Current  ${current_price:,.2f}",
        xy=(current_price, len(rows) - 0.35),
        xytext=(4, 0),
        textcoords="offset points",
        color=_PRICE,
        fontsize=9.5,
        fontweight="bold",
        va="bottom",
        ha="left",
        zorder=6,
    )

    ax.set_yticks(y)
    ax.set_yticklabels([r.label for r in rows], fontsize=10, color=_INK)
    ax.set_ylim(-0.7, len(rows) - 0.15)

    lo = min(min(r.low for r in rows), current_price)
    hi = max(max(r.high for r in rows), current_price)
    span = max(hi - lo, 1.0)
    ax.set_xlim(lo - span * 0.14, hi + span * 0.14)
    ax.xaxis.set_major_formatter(FuncFormatter(lambda v, _: f"${v:,.0f}"))
    ax.tick_params(axis="x", labelsize=9, colors=_MUTED)
    ax.tick_params(axis="y", length=0)

    for side in ("top", "right", "left"):
        ax.spines[side].set_visible(False)
    ax.spines["bottom"].set_color(_MUTED)
    ax.spines["bottom"].set_linewidth(0.8)

    # The subtitle sits just above the axes and the title is padded clear of it,
    # so the two never collide however tall the figure grows with more rows.
    ax.set_title(
        f"{ticker}  implied value per share",
        loc="left",
        fontsize=12.5,
        fontweight="bold",
        color=_INK,
        pad=26 if subtitle else 10,
    )
    if subtitle:
        ax.text(
            0.0,
            1.008,
            subtitle,
            transform=ax.transAxes,
            fontsize=8.8,
            color=_MUTED,
            va="bottom",
            ha="left",
        )

    fig.tight_layout()
    try:
        fig.savefig(out, dpi=170, bbox_inches="tight", facecolor="white")
    except OSError as exc:
        reason = exc.strerror or exc
        raise ConfigError(f"{out} could not be written: {reason}.") from exc
    finally:
        plt.close(fig)
    return out
