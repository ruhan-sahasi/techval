"""The page's data: engine results turned into the JSON the showcase page draws.

``techval.showcase`` writes ``docs/data.js`` with these from the committed
fixtures, and ``techval.upload`` builds the same structure in a reader's
browser for a company they upload. One copy means an uploaded company is drawn
from exactly the fields the page's own companies are.

The browser loads every module this one reaches, so it imports only what the
valuation path already needs: nothing from comps, the merger or the peer model.
"""

from __future__ import annotations

import math
import re
from collections.abc import Sequence
from datetime import date
from typing import Any

import numpy as np
import pandas as pd

from .edgar import CompanyFacts, derive_periods
from .errors import TechvalError
from .ev_bridge import LEASE_CONVENTION
from .financials import Financials

# --------------------------------------------------------------------------- #
# Serialising
# --------------------------------------------------------------------------- #


def _num(value: Any, digits: int = 6) -> float | int | None:
    """A number the page can print, to six significant figures, or None.

    Rounded so the file is the same on every machine: the last bits of a float
    can differ between platforms, six significant figures cannot.
    """
    if value is None:
        return None
    if isinstance(value, (bool, np.bool_)):
        return bool(value)
    if isinstance(value, (int, np.integer)):
        return int(value)
    try:
        x = float(value)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(x):
        return None
    if x == 0.0:
        return 0.0
    return float(f"{x:.{digits}g}")


def _frame(df: pd.DataFrame | None) -> dict | None:
    if df is None:
        return None
    return {
        "index": [_label(i) for i in df.index],
        "columns": [_label(c) for c in df.columns],
        "values": [[_cell(v) for v in row] for row in df.itertuples(index=False)],
    }


def _label(value: Any) -> Any:
    if isinstance(value, (float, np.floating)):
        return _num(value)
    return str(value)


def _cell(value: Any) -> Any:
    if isinstance(value, str):
        return value
    return _num(value)


def _rows(rows: Sequence[tuple[str, Any]]) -> list[list[Any]]:
    return [[str(label), _cell(value)] for label, value in rows]


# --------------------------------------------------------------------------- #
# The statements, and where each line came from
# --------------------------------------------------------------------------- #

# The lines the value report prints, each with the provenance concept behind it.
# EBITDA has none because it is formed, EBIT plus D&A, rather than read.
STATEMENT_LINES: tuple[tuple[str, str, str | None, str], ...] = (
    ("revenue", "Revenue", "revenue", "usd"),
    ("gross_profit", "Gross profit", "gross profit", "usd"),
    ("ebit", "EBIT", "EBIT", "usd"),
    ("da", "D&A", "D&A", "usd"),
    ("ebitda", "EBITDA", None, "usd"),
    ("sbc", "Stock-based compensation", "stock-based compensation", "usd"),
    ("net_income", "Net income", "net income", "usd"),
    ("net_income_to_common", "Net income to common", "net income to common", "usd"),
    ("capex", "Capital expenditure", "capital expenditure", "usd"),
    ("operating_working_capital", "Working capital, ex financing", "operating working capital", "usd"),
    ("diluted_shares", "Diluted shares (mm)", "diluted shares", "shares"),
)


def _periods(text: str) -> list[tuple[date, date]]:
    out = []
    for part in (text or "").split(","):
        part = part.strip()
        if ".." in part:
            start, end = part.split("..")
            out.append((date.fromisoformat(start), date.fromisoformat(end)))
    return out


def _derivation(facts: CompanyFacts, tag: str, periods: list[tuple[date, date]], scale: float) -> list[dict]:
    """Each period a trailing figure was built from: filed, or recovered by subtraction."""
    if not tag or tag == "-":
        return []
    try:
        known = {(f.start, f.end): f for f in derive_periods(facts.series(tag))}
    except TechvalError:
        return []
    def entry(f) -> dict:
        return {
            "start": f.start.isoformat(),
            "end": f.end.isoformat(),
            "value": _num(f.val / scale),
            "form": f.form,
            "filed": f.filed.isoformat(),
        }

    out = []
    for start, end in periods:
        f = known.get((start, end))
        if f is None:
            continue
        row = {**entry(f), "derived_from": f.derived_from}
        if f.derived_from:
            # "A..B less C..D": the wider period and the one taken out of it.
            operands = []
            for part in f.derived_from.split(" less "):
                (a, b), = _periods(part)
                if (a, b) in known:
                    operands.append(entry(known[(a, b)]))
            if len(operands) == 2:
                row["operands"] = operands
        out.append(row)
    return out


def _concept_urls(cik: int, tag: str) -> dict[str, str]:
    """Where the SEC serves the facts of each tag a line was read from."""
    served = f"https://data.sec.gov/api/xbrl/companyconcept/CIK{cik:010d}/us-gaap"
    return {name: f"{served}/{name}.json" for name in re.findall(r"\b[A-Z]\w+", tag)}


def statement_section(fin: Financials, facts: CompanyFacts, short_name: str | None = None) -> dict:
    lines = []
    for attr, label, concept, unit in STATEMENT_LINES:
        value = getattr(fin, attr)
        if attr == "net_income_to_common" and value is None:
            # All of the net income above is the common holders'.
            continue
        row: dict[str, Any] = {"key": attr, "label": label, "value": _num(value), "unit": unit}
        # Every dollar line but revenue itself is read against revenue: the
        # DCF's capex and D&A assumptions are shares of revenue, so the
        # company's own are set beside them.
        if fin.revenue and value is not None and unit == "usd" and attr != "revenue":
            row["pct_of_revenue"] = _num(value / fin.revenue)
        prov = fin.provenance.get(concept) if concept else None
        if concept is None:
            row["source"] = "derived" if value is not None else "default"
            row["method"] = "EBIT plus D&A"
        elif prov is None:
            row["source"] = "derived"
        else:
            r = prov.as_row()
            if value is None or prov.method.startswith("absent") or prov.method == "unavailable":
                row["source"] = "default"
            elif prov.method.startswith("derived"):
                # Formed from tagged lines; the tag field holds the formula.
                row["source"] = "derived"
            else:
                row["source"] = "filing"
            row["tag"] = None if r["tag"] == "-" else r["tag"]
            row["method"] = r["method"]
            row["forms"] = r["form"]
            row["filed"] = None if r["filed"] == "-" else r["filed"]
            row["note"] = r["note"] or None
            # A weighted-average share count is combined over periods as share
            # days, not added or subtracted, so its periods are not shown as a
            # sum the way a flow's are.
            row["periods"] = [] if unit == "shares" else _derivation(
                facts, r["tag"], _periods(r["period"]), 1e6
            )
            filed = row["source"] == "filing"
            row["raw_urls"] = _concept_urls(fin.cik, r["tag"]) if filed else {}
        lines.append(row)
    provenance = [
        {k: (None if v in ("-", "") else v) for k, v in p.as_row().items()}
        for p in fin.provenance.values()
    ]
    return {
        "name": fin.entity_name,
        "short_name": short_name or fin.ticker,
        "ticker": fin.ticker,
        "cik": fin.cik,
        "ttm_end": str(fin.as_of),
        "lines": lines,
        "provenance": provenance,
        # What the engine flagged while reading the filings, which the command
        # line prints under "Data quality": for an upload, the first sign that a
        # statement was misread.
        "warnings": list(fin.warnings),
        "edgar_url": f"https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK={fin.cik}&type=10-&dateb=&owner=include&count=40",
    }


# --------------------------------------------------------------------------- #
# One company valued
# --------------------------------------------------------------------------- #


def bridge_section(bridge) -> dict:
    return {
        "rows": _rows(bridge.rows()),
        "enterprise_value": _num(bridge.enterprise_value),
        "convention": LEASE_CONVENTION,
        "notes": list(bridge.notes),
    }


def wacc_section(w) -> dict:
    return {
        "rows": [
            {
                "label": r["label"],
                "value": _num(r["value"]),
                "kind": r.get("kind", ""),
                "source": r["source"],
            }
            for r in w.buildup_rows()
        ],
        "wacc": _num(w.wacc),
        "notes": list(w.notes),
    }


def dcf_section(d) -> dict:
    frame = d.to_frame().copy()
    frame.index = [f"Year {y}" for y in frame.index]
    return {
        "projection": _frame(frame.transpose()),
        "per_share": {
            "gordon": _num(d.per_share_gordon),
            "exit_multiple": _num(d.per_share_exit),
            "value_driver": _num(d.per_share_value_driver),
        },
        "headline": d.headline_method,
        "enterprise_value": {
            "gordon": _num(d.enterprise_value_gordon),
            "exit_multiple": _num(d.enterprise_value_exit),
            "value_driver": _num(d.enterprise_value_value_driver),
        },
        "equity_value": {
            "gordon": _num(d.equity_value_gordon),
            "exit_multiple": _num(d.equity_value_exit),
            "value_driver": _num(d.equity_value_value_driver),
        },
        "wacc": _num(d.wacc),
        "shares": _num(d.shares_for_value),
        "checks": list(d.checks),
        "notes": list(d.notes),
    }


def football_section(rows, price: float, as_of, how: str) -> dict:
    return {
        "rows": [{"label": r.label, "low": _num(r.low), "high": _num(r.high)} for r in rows],
        "price": _num(price),
        "subtitle": f"TTM to {as_of}.{how}",
    }
