"""Value a company from nothing but its companyfacts file and a share price.

The showcase page runs this module in the reader's browser, under Pyodide,
when they drop in a company's companyfacts JSON from data.sec.gov and type its
share price. It is the engine the page's own companies run on, given less:

- No price history comes with an upload, so there is no regression to run for
  a beta. The page's four software companies' unlevered betas, measured on
  their recorded prices when the page was built, are pooled and relevered at
  the uploaded company's own leverage: the engine's peer path, with those four
  as the peers, or the other three where the upload is one of them. The cost of
  capital table names them on its beta line.
- There are no peers' filings, so there are no trading comps and no exit
  multiple. The DCF stands on its Gordon growth and value-driver terminal
  values, and the football field on the DCF alone, with a 52-week range only
  if the reader types one.

A file the engine cannot value as it stands is refused with a sentence that
says why: one that is not companyfacts, one filed under IFRS, one whose figures
are in another currency, one damaged on the way.

The result has the shape ``techval.showcase`` writes for each company in
``docs/data.js``, so the page draws an upload with the code it draws its own
companies with.
"""

from __future__ import annotations

import dataclasses
import math
import re
from collections.abc import Mapping, Sequence
from datetime import date
from pathlib import Path
from typing import Any

from .config import Assumptions
from .dcf import run_dcf, sensitivity_wacc_growth
from .edgar import CompanyFacts
from .errors import ConfigError, DataSourceError, MissingDataError, TechvalError
from .ev_bridge import build_ev_bridge
from .financials import build_financials
from .football import valuation_rows
from .pagedata import (
    _frame,
    _num,
    bridge_section,
    dcf_section,
    football_section,
    statement_section,
    wacc_section,
)
from .prose import dollars
from .wacc import BetaEstimate, compute_wacc


class UploadedFacts:
    """The EDGAR client an upload stands in for: one company's facts, already read."""

    def __init__(self, facts: CompanyFacts) -> None:
        self.facts = facts

    def company_facts(self, ticker: str) -> CompanyFacts:
        return self.facts

    def ticker_to_cik(self, ticker: str) -> int:
        return self.facts.cik

    def submissions(self, ticker: str) -> dict:
        return {}

    def instance_facts(self, ticker: str, forms=("10-K", "10-Q")):
        raise MissingDataError(
            "the instance document",
            ticker=ticker,
            hint="an upload carries the companyfacts file alone",
        )

    def filings(self, ticker, forms=("10-K",), since=None, limit=20):
        return []


class TypedPrice:
    """The market an upload stands in for: the price the reader typed, and the pinned rate."""

    def __init__(self, ticker: str, price: float) -> None:
        self.ticker = ticker
        self.price = price

    def spot(self, ticker: str) -> float:
        return self.price

    def risk_free_rate(self, override: float | None = None) -> tuple[float, str]:
        if override is None:
            raise ConfigError(
                "market.risk_free_rate has to be pinned to value an upload: the "
                "browser has no Treasury feed to read the ten-year yield from."
            )
        return override, "assumptions file override"

    def prices(self, ticker: str):
        raise MissingDataError(
            "price history",
            ticker=ticker,
            hint="an upload carries only the price typed in",
        )


# --------------------------------------------------------------------------- #
# The peers' betas, carried from the build to the browser
# --------------------------------------------------------------------------- #


def beta_record(e: BetaEstimate, cik: int) -> dict:
    """One company's regression as JSON, to six significant figures like the rest
    of data.js, with the CIK an upload of the same company is told by."""
    out: dict[str, Any] = {"cik": cik}
    for f in dataclasses.fields(e):
        v = getattr(e, f.name)
        if isinstance(v, date):
            out[f.name] = v.isoformat()
        elif isinstance(v, float):
            out[f.name] = _num(v)
        else:
            out[f.name] = v
    return out


def beta_estimates(rows: Sequence[Mapping[str, Any]], cik: int) -> list[BetaEstimate]:
    """The recorded regressions of every company but ``cik``, the one being valued."""
    out = []
    for row in rows:
        r = dict(row)
        if r.pop("cik") == cik:
            continue
        for k in ("first_week", "last_week"):
            if r.get(k):
                r[k] = date.fromisoformat(r[k])
        out.append(BetaEstimate(**r))
    return out


# --------------------------------------------------------------------------- #
# One company, valued from an upload
# --------------------------------------------------------------------------- #

# EDGAR registers names in capitals, often with the state of incorporation
# after a slash: "WALT DISNEY CO/", "WELLS FARGO & COMPANY/MN".
_STATE = re.compile(r"\s*/[A-Za-z.]*/?$")
_SUFFIX = re.compile(
    r"[\s,]+(?:inc|incorporated|corp|corporation|ltd|limited|plc|llc|lp|l\.p|"
    r"n\.v|s\.a|ag|se|holdings?|group)\.?$",
    re.IGNORECASE,
)
# "Co" is a suffix to drop, except in "& Co", where it is part of the name.
_CO = re.compile(r"(?<!&)[\s,]+(?:co|company)\.?$", re.IGNORECASE)


def short_name(entity_name: str) -> str:
    """What the page calls a company: its registered name without the corporate suffix.

    A name registered in capitals is set in title case, except "US"; the page
    has no way to know "JPMorgan" from "Jpmorgan", so the form takes a name.
    """
    name = " ".join(str(entity_name).split())[:160]
    name = _STATE.sub("", name)
    for _ in range(4):
        cut = _CO.sub("", _SUFFIX.sub("", name))
        if cut == name:
            break
        name = cut
    name = name.strip(" ,.")
    if name.isupper() and len(name) > 4:
        name = " ".join(w if w == "US" else w.title() for w in name.split(" "))
    return name or str(entity_name)


def _dollar_figures(gaap: Mapping[str, Any], fin) -> None:
    """Refuse a filer whose statement lines are in another currency.

    The engine reads a concept's only unit when it has no USD one, which is
    right for a filer that tags in dollars and wrong for one that reports in
    yuan or yen: those figures would be valued against a dollar price.
    """
    used: set[str] = set()
    for prov in fin.provenance.values():
        used.update(t for t in re.findall(r"[A-Z][A-Za-z0-9]+", prov.as_row().get("tag") or "") if t in gaap)
    foreign: dict[str, list[str]] = {}
    for tag in sorted(used):
        units = (gaap.get(tag) or {}).get("units") or {}
        if isinstance(units, Mapping) and "USD" not in units:
            codes = sorted(u for u in units if re.fullmatch(r"[A-Z]{3}", str(u)))
            if codes:
                foreign[tag] = codes
    if foreign:
        codes = sorted({c for cs in foreign.values() for c in cs})
        raise DataSourceError(
            f"{fin.entity_name} reports in {', '.join(codes)}, not US dollars "
            f"({', '.join(list(foreign)[:3])}{', and others' if len(foreign) > 3 else ''}). "
            "The engine values dollar figures against a dollar share price, so the "
            "file would need converting first."
        )


def _positive(value: Any, what: str) -> float:
    try:
        x = float(value)
    except (TypeError, ValueError):
        raise ConfigError(f"The {what} has to be a number of dollars, not {value!r}.") from None
    if not math.isfinite(x) or x <= 0:
        raise ConfigError(f"The {what} has to be a positive number of dollars, not {value!r}.")
    return x


def value(
    payload: Any,
    price: Any,
    *,
    peer_betas: Sequence[Mapping[str, Any]],
    settings: str | Path | None = None,
    ticker: str | None = None,
    name: str | None = None,
    price_date: str | None = None,
    trading_range: tuple[Any, Any] | None = None,
) -> dict:
    """Statements, bridge, cost of capital, DCF and football field for one upload.

    ``payload`` is the parsed companyfacts JSON. ``ticker`` and ``name`` are
    what the page calls the company; without them it is called by its CIK and
    by its registered name less the corporate suffix. ``trading_range`` is an
    optional 52-week low and high, which the football field leads with.
    """
    facts_block = payload.get("facts") if isinstance(payload, Mapping) else None
    gaap = facts_block.get("us-gaap") if isinstance(facts_block, Mapping) else None
    if isinstance(facts_block, Mapping) and not gaap and facts_block.get("ifrs-full"):
        raise DataSourceError(
            "That company reports under IFRS, and techval reads US GAAP tags only, "
            "so its figures cannot be read here."
        )
    if not isinstance(gaap, Mapping) or not gaap:
        raise DataSourceError(
            "That file is not a companyfacts file: it has no facts.us-gaap section. "
            "The file to upload is data.sec.gov/api/xbrl/companyfacts/CIK##########.json, "
            "with the company's ten-digit CIK."
        )
    try:
        cik = int(payload.get("cik") or 0)
    except (TypeError, ValueError):
        raise DataSourceError(f"The file's cik, {payload.get('cik')!r}, is not a number.") from None
    price = _positive(price, "share price")
    band = None
    if trading_range is not None:
        low = _positive(trading_range[0], "52-week low")
        high = _positive(trading_range[1], "52-week high")
        if low > high:
            raise ConfigError(
                f"The 52-week low, {dollars(low)}, is above the high, {dollars(high)}."
            )
        band = (low, high)

    label = (ticker or "").strip().upper() or f"CIK{cik}"
    entity = payload.get("entityName")
    a = Assumptions.load(settings)
    a.comps.peers = []

    # A file saved straight from data.sec.gov reads cleanly. One edited or cut
    # short can break the reader in ways it never sees in a real filing, and
    # the reader is told that rather than shown a traceback.
    try:
        facts = CompanyFacts({**payload, "cik": cik, "entityName": entity if isinstance(entity, str) else label}, label)
        fin = build_financials(label, client=UploadedFacts(facts))
    except TechvalError:
        raise
    except (TypeError, ValueError, AttributeError, IndexError, KeyError) as exc:
        raise DataSourceError(
            f"The file's facts could not be read ({type(exc).__name__}: {exc}). A file "
            "saved straight from data.sec.gov reads cleanly; this one may have been "
            "edited or cut short."
        ) from exc
    _dollar_figures(gaap, fin)
    bridge = build_ev_bridge(fin, price, a)
    w = compute_wacc(
        fin,
        bridge,
        TypedPrice(label, price),
        a,
        peer_betas=beta_estimates(peer_betas, cik),
    )

    out: dict[str, Any] = {
        "valued": True,
        "upload": True,
        "statements": statement_section(fin, facts, (name or "").strip() or short_name(fin.entity_name)),
        "price": {
            "close": _num(price),
            "date": price_date or None,
            "low_52w": _num(band[0]) if band else None,
            "high_52w": _num(band[1]) if band else None,
        },
        "bridge": bridge_section(bridge),
        "wacc": wacc_section(w),
    }
    d = growth_grid = None
    try:
        d = run_dcf(fin, bridge, w, a)
        growth_grid = sensitivity_wacc_growth(fin, bridge, a, d.wacc)
        out["dcf"] = dcf_section(d)
        out["sensitivity"] = {"growth": _frame(growth_grid), "exit": None}
    except TechvalError as exc:
        out["dcf"] = {"refused": str(exc)}
    rows, how = valuation_rows(band, d, None, growth_grid=growth_grid)
    out["football"] = football_section(rows, price, fin.as_of, how)
    return out
