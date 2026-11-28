"""Build the data behind the showcase page, from the committed fixtures.

    python -m techval.showcase                # writes docs/data.js
    python -m techval.showcase --check        # rebuilds and diffs against docs/data.js

``docs/index.html`` is a static page that renders whatever this module writes,
and nothing on it is typed by hand. Every figure comes from the same entry
points the command line calls, run offline on the filings recorded under
``tests/fixtures`` on 10 September 2026:

- the normalized statements, each line with the tag, periods and filing behind
  it, for Datadog, CrowdStrike, MongoDB, Zscaler and Disney
- each company's enterprise value bridge, WACC build-up, DCF, sensitivity grid
  and trading comps, and the football field those make
- Disney's sum of the parts on its reported segments, on the illustrative plan
  in ``examples/dis_sotp_plan.yaml``
- a merger model, CrowdStrike acquiring Zscaler
- the peer encoder's walk-forward evaluation, every query's out-of-sample
  ranking beside the peers that company disclosed, the production fit's
  training curve, and a gradient check of every layer and loss it trains with

The page is a picture of the engine on one recorded day, and says so. Prices
come from the recorded daily closes and the risk-free rate is pinned at the
4.83% the tests use, so the build is the same on every machine and every day.
"""

from __future__ import annotations

import argparse
import json
import math
from collections.abc import Mapping, Sequence
from datetime import date
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

from .comps import run_comps
from .config import Assumptions
from .dcf import run_dcf, sensitivity_wacc_exit, sensitivity_wacc_growth
from .edgar import CompanyFacts, DimensionedFact, HttpCache, derive_periods
from .errors import TechvalError
from .ev_bridge import build_ev_bridge
from .financials import Financials, build_financials
from .football import valuation_rows
from .market import CsvSource, MarketData
from .merger import run_merger
from .segments import build_segments
from .sotp import run_sotp
from .wacc import compute_wacc, estimate_beta

REPO = Path(__file__).resolve().parents[2]
FIXTURES = REPO / "tests" / "fixtures"
OUT = REPO / "docs" / "data.js"
SOTP_PLAN = REPO / "examples" / "dis_sotp_plan.yaml"
SETTINGS = REPO / "examples" / "showcase.yaml"

# The date every fixture was retrieved, and the date the page is struck at.
AS_OF = date(2026, 9, 10)
# Disney's segment note is annual. Pinned to the day after its 10-K reached
# EDGAR, the trailing twelve months and the segments cover the same year.
SOTP_AS_OF = date(2025, 11, 14)

SOFTWARE = ("DDOG", "CRWD", "MDB", "ZS")
COMPANIES = (*SOFTWARE, "DIS")
# What the page calls each company. The registered names stay on the
# statements, because those are what the filings say.
SHORT_NAMES = {
    "DDOG": "Datadog",
    "CRWD": "CrowdStrike",
    "MDB": "MongoDB",
    "ZS": "Zscaler",
    "DIS": "Disney",
}
ACQUIRER, TARGET = "CRWD", "ZS"
# Two tickers the proxy parser resolved wrongly in the committed peer groups,
# found in review on 2026-11-28. They stay in the labels, because correcting
# them moves the published score; the page names them instead.
MISREAD_TICKERS = ("GTLL", "AWX")

PREAMBLE = (
    "// Written by `python -m techval.showcase` from the fixtures under tests/fixtures.\n"
    "// Do not edit by hand: rebuild it.\n"
)


# --------------------------------------------------------------------------- #
# An EDGAR client over the recorded filings
# --------------------------------------------------------------------------- #


def _instance_file(path: Path) -> tuple[list[DimensionedFact], str, date]:
    payload = json.loads(path.read_text(encoding="utf-8"))
    facts = [
        DimensionedFact(
            tag=row["tag"],
            value=row["value"],
            unit=row["unit"],
            start=date.fromisoformat(row["start"]) if row["start"] else None,
            end=date.fromisoformat(row["end"]),
            dimensions=row["dimensions"],
        )
        for row in payload["facts"]
    ]
    return facts, payload["_accession"], date.fromisoformat(payload["_filed"])


class RecordedClient:
    """What the valuation path asks an ``EdgarClient`` for, read off disk.

    Company facts, the pruned instance documents that carry the dimensioned
    facts, and the submissions records. A knowledge date discards every fact
    filed after it, exactly as the live client does.
    """

    def __init__(self, fixtures: Path, knowledge_date: date | None = None) -> None:
        self.fixtures = Path(fixtures)
        self.knowledge_date = knowledge_date
        self._facts: dict[str, CompanyFacts] = {}
        self._submissions = json.loads(
            (self.fixtures / "submissions_tmt.json").read_text(encoding="utf-8")
        )["companies"]

    def company_facts(self, ticker: str) -> CompanyFacts:
        t = ticker.upper()
        if t not in self._facts:
            payload = json.loads(
                (self.fixtures / f"companyfacts_{t}.json").read_text(encoding="utf-8")
            )
            self._facts[t] = CompanyFacts(payload, t, knowledge_date=self.knowledge_date)
        return self._facts[t]

    def ticker_to_cik(self, ticker: str) -> int:
        return self.company_facts(ticker).cik

    def submissions(self, ticker: str) -> dict:
        return dict(self._submissions.get(ticker.upper(), {}))

    def instance_facts(self, ticker: str, forms=("10-K", "10-Q")):
        return _instance_file(self.fixtures / f"instance_facts_{ticker.upper()}.json")

    def filings(self, ticker, forms=("10-K",), since=None, limit=20):
        return []


def _assumptions(fixtures: Path, as_of: date, peers: Sequence[str] = ()) -> Assumptions:
    a = Assumptions.load(SETTINGS)
    a.as_of = as_of.isoformat()
    a.price_source = "csv"
    a.price_csv_dir = str(fixtures / "prices")
    a.comps.peers = list(peers)
    return a


def _market(fixtures: Path, as_of: date) -> MarketData:
    return MarketData(
        CsvSource(fixtures / "prices"), HttpCache(enabled=False), today=as_of
    )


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
    ("capex", "Capital expenditure", "capital expenditure", "usd"),
    ("operating_working_capital", "Working capital, ex financing", "operating working capital", "usd"),
    ("diluted_shares", "Diluted shares (mm)", "diluted shares", "shares"),
)

BALANCE_LINES: tuple[tuple[str, str], ...] = (
    ("cash", "cash and equivalents"),
    ("short_term_investments", "short-term investments"),
    ("straight_debt", "total debt"),
    ("convertible_debt", "convertible notes, non-current"),
    ("operating_lease_liability", "operating lease liability, non-current"),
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
    if not tag or tag == "-" or " then " in tag:
        return []
    try:
        known = {(f.start, f.end): f for f in derive_periods(facts.facts(tag)) if f.start}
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


def _concept_url(cik: int, tag: str) -> str | None:
    if not tag or tag == "-" or " then " in tag:
        return None
    return f"https://data.sec.gov/api/xbrl/companyconcept/CIK{cik:010d}/us-gaap/{tag}.json"


def statement_section(fin: Financials, facts: CompanyFacts) -> dict:
    lines = []
    for attr, label, concept, unit in STATEMENT_LINES:
        value = getattr(fin, attr)
        row: dict[str, Any] = {"key": attr, "label": label, "value": _num(value), "unit": unit}
        if fin.revenue and value is not None and unit == "usd" and attr not in ("revenue", "capex", "da", "net_income"):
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
                # Formed from tagged balances; the tag field holds the formula.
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
            row["raw_url"] = _concept_url(fin.cik, r["tag"])
        lines.append(row)
    provenance = [
        {k: (None if v in ("-", "") else v) for k, v in p.as_row().items()}
        for p in fin.provenance.values()
    ]
    return {
        "name": fin.entity_name,
        "short_name": SHORT_NAMES.get(fin.ticker, fin.ticker),
        "ticker": fin.ticker,
        "cik": fin.cik,
        "ttm_end": str(fin.as_of),
        "lines": lines,
        "provenance": provenance,
        "edgar_url": f"https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK={fin.cik}&type=10-&dateb=&owner=include&count=40",
    }


# --------------------------------------------------------------------------- #
# One company valued
# --------------------------------------------------------------------------- #


def _peer_betas(comps_result, market: MarketData, assumptions: Assumptions):
    """Each peer's beta unlevered at its own gross debt over market equity, as the CLI does."""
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


def _comps_section(result) -> dict:
    table = result.table()
    keep = [
        c
        for c in (
            "Ticker", "Price", "Market cap", "EV", "Revenue", "Rev growth",
            "Gross margin", "EBITDA margin", "EV/Revenue", "EV/Gross Profit",
            "EV/EBITDA", "EV/EBIT", "P/E",
        )
        if c in table.columns
    ]
    flags = [{"ticker": p.ticker, "flag": f} for p in result.peers for f in p.flags]
    return {
        "peers": [p.ticker for p in result.peers],
        "table": _frame(table[keep].set_index("Ticker")),
        "stats": _frame(result.stats),
        "implied": _frame(result.implied),
        "exclusions": [{"ticker": e.ticker, "reason": e.reason} for e in result.exclusions],
        "flags": flags,
        "notes": list(result.notes),
    }


def _dcf_section(d) -> dict:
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


def company_section(
    ticker: str,
    peers: Sequence[str],
    fixtures: Path,
    as_of: date = AS_OF,
    *,
    value: bool = True,
) -> dict:
    """Statements, bridge, WACC, DCF, sensitivities, comps and the football field.

    ``value=False`` stops at the statements and the price: the page values
    Disney in parts, because the default DCF path is written for a growth
    software company and says nothing useful about a media conglomerate.
    """
    a = _assumptions(fixtures, as_of, peers)
    client = RecordedClient(fixtures, knowledge_date=as_of)
    market = _market(fixtures, as_of)

    fin = build_financials(ticker, client=client)
    price = market.spot(ticker)
    series = market.prices(ticker)
    if not value:
        return {
            "statements": statement_section(fin, client.company_facts(ticker)),
            "price": {"close": _num(price), "date": str(series.last_date)},
            "valued": False,
        }
    bridge = build_ev_bridge(fin, price, a)

    comps_result = None
    peer_betas = None
    peer_median = None
    if peers:
        comps_result = run_comps(ticker, a, client, market, valuation_shares=fin.valuation_shares)
        median = comps_result.stats.loc["Median"].get("EV/EBITDA")
        if median is not None and pd.notna(median):
            peer_median = float(median)
        peer_betas = _peer_betas(comps_result, market, a)
    w = compute_wacc(fin, bridge, market, a, peer_betas=peer_betas)

    out: dict[str, Any] = {
        "valued": True,
        "statements": statement_section(fin, client.company_facts(ticker)),
        "price": {
            "close": _num(price),
            "date": str(series.last_date),
            "low_52w": _num(series.fifty_two_week_range()[0]),
            "high_52w": _num(series.fifty_two_week_range()[1]),
        },
        "bridge": {
            "rows": _rows(bridge.rows()),
            "enterprise_value": _num(bridge.enterprise_value),
            "convention": bridge.lease_convention,
            "notes": list(bridge.notes),
        },
        "wacc": {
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
        },
    }

    d = None
    growth_grid = exit_grid = None
    try:
        d = run_dcf(fin, bridge, w, a, peer_median_ev_ebitda=peer_median)
        growth_grid = sensitivity_wacc_growth(fin, bridge, a, d.wacc)
        if peer_median:
            exit_grid = sensitivity_wacc_exit(fin, bridge, a, d.wacc, peer_median)
        out["dcf"] = _dcf_section(d)
        out["sensitivity"] = {
            "growth": _frame(growth_grid),
            "exit": _frame(exit_grid),
        }
    except TechvalError as exc:
        out["dcf"] = {"refused": str(exc)}
    if comps_result is not None:
        out["comps"] = _comps_section(comps_result)

    rows, how = valuation_rows(
        series.fifty_two_week_range(), d, comps_result,
        growth_grid=growth_grid, exit_grid=exit_grid,
    )
    out["football"] = {
        "rows": [{"label": r.label, "low": _num(r.low), "high": _num(r.high)} for r in rows],
        "price": _num(price),
        "subtitle": f"TTM to {fin.as_of}.{how}",
    }
    return out


# --------------------------------------------------------------------------- #
# Sum of the parts and the merger model
# --------------------------------------------------------------------------- #


def _plan(path: Path) -> dict:
    """The sum-of-the-parts plan, read by the same loader the command uses."""
    from .commands_sotp import load_plan

    return load_plan(path)


def sotp_section(fixtures: Path, plan_path: Path = SOTP_PLAN) -> dict:
    a = _assumptions(fixtures, SOTP_AS_OF)
    client = RecordedClient(fixtures, knowledge_date=SOTP_AS_OF)
    market = _market(fixtures, SOTP_AS_OF)
    report = build_segments("DIS", client, a)
    fin = build_financials("DIS", client=client)
    price = market.spot("DIS")
    bridge = build_ev_bridge(fin, price, a)
    plan = _plan(plan_path)
    result = run_sotp(
        fin,
        bridge,
        report.segments,
        plan["multiples"],
        a,
        corporate_cost=plan["corporate_cost"],
        corporate_multiple=plan["corporate_multiple"],
        corporate_multiple_source=plan["corporate_multiple_source"],
        conglomerate_discount=float(plan["conglomerate_discount"]),
    )
    return {
        "ticker": "DIS",
        "name": fin.entity_name,
        "as_of": SOTP_AS_OF.isoformat(),
        "segments_from": report.accession,
        "segments_year_end": str(report.as_of),
        "price": _num(price),
        "consolidated_revenue": _num(report.consolidated_revenue),
        "unallocated_revenue": _num(report.unallocated),
        "reported": [
            {
                "name": s.name,
                "revenue": _num(s.revenue),
                "operating_income": _num(s.operating_income),
                "da": _num(s.da),
                "margin": _num(s.margin),
            }
            for s in report.segments
        ],
        "parts": [
            {
                "name": s.name,
                "metric": s.metric_name,
                "metric_value": _num(s.metric_value),
                "multiple": _num(s.multiple),
                "basis": s.multiple_label,
                "source": s.multiple_source,
                "enterprise_value": _num(s.enterprise_value),
                "share": _num(s.share_of_total),
            }
            for s in result.segments
        ],
        "walk": _rows(result.rows()),
        "corporate": {
            "cost": _num(result.corporate_cost),
            "multiple": _num(result.corporate_multiple),
            "source": result.corporate_multiple_source,
            "value": _num(result.unallocated_corporate),
        },
        "per_share": _num(result.per_share),
        "gap": {
            "sotp_ev": _num(result.implied_vs_consolidated.sotp_enterprise_value),
            "market_ev": _num(result.implied_vs_consolidated.consolidated_enterprise_value),
            "gap_pct": _num(result.implied_vs_consolidated.gap_pct),
            "per_share_gap": _num(result.implied_vs_consolidated.gap_per_share),
        },
        "checks": list(result.checks),
        "flags": [*report.flags, *result.flags],
        "notes": list(result.notes),
    }


def merger_section(fixtures: Path, as_of: date = AS_OF) -> dict:
    a = _assumptions(fixtures, as_of)
    client = RecordedClient(fixtures, knowledge_date=as_of)
    market = _market(fixtures, as_of)
    sides = {}
    for t in (ACQUIRER, TARGET):
        fin = build_financials(t, client=client)
        price = market.spot(t)
        sides[t] = (fin, price, build_ev_bridge(fin, price, a))
    (af, ap, ab), (tf, tp, tb) = sides[ACQUIRER], sides[TARGET]
    r = run_merger(af, tf, ab, tb, ap, tp, a)
    return {
        "acquirer": {"ticker": ACQUIRER, "name": SHORT_NAMES[ACQUIRER], "price": _num(ap)},
        "target": {"ticker": TARGET, "name": SHORT_NAMES[TARGET], "price": _num(tp)},
        "as_of": as_of.isoformat(),
        "consideration": _rows(r.consideration.rows()),
        "sources_uses": [[side, label, _num(v)] for side, label, v in r.sources_uses],
        "accretion": _rows(r.accretion.rows()),
        "breakeven_synergies": _num(r.accretion.breakeven_synergies),
        "contribution": [
            {
                "metric": row.metric,
                "acquirer": _num(row.acquirer),
                "acquirer_pct": _num(row.acquirer_pct),
                "target": _num(row.target),
                "target_pct": _num(row.target_pct),
            }
            for row in r.contribution
        ],
        "ownership": {k: _num(v) for k, v in r.pro_forma_ownership.items()},
        "sensitivity": {
            "label": r.sensitivity.attrs.get("label", ""),
            **(_frame(r.sensitivity) or {}),
        },
        "checks": list(r.checks),
        "notes": [*r.accretion.notes, *r.notes],
    }


# --------------------------------------------------------------------------- #
# The peer encoder
# --------------------------------------------------------------------------- #


def _peer_inputs(fixtures: Path):
    from .commands_peers import _load_corpora, _load_groups, _load_panel
    from .ml.encoder import build_dataset

    return build_dataset(
        _load_groups(fixtures / "peer_groups_tmt.json"),
        _load_panel(fixtures / "peer_panel_tmt.json"),
        _load_corpora(fixtures / "peer_item1_tmt.json"),
    )


# Words an all-capitals registered name keeps in capitals when it is set in
# ordinary case: share-class and legal-form abbreviations, and acronyms.
_KEEP_UPPER = {"II", "III", "IV", "N.V", "S.A", "SE", "LLC", "PLC", "AG", "NV", "SA", "US", "IBM", "AMC", "EPAM", "HP"}


def _readable(name: str) -> str:
    """A registered name as a reader writes it: 'WALT DISNEY CO/' becomes 'Walt Disney Co'."""
    name = name.strip().rstrip("/").strip()
    if any(ch.islower() for ch in name):
        return name
    words = []
    for word in name.split():
        bare = word.strip(",.")
        if bare in _KEEP_UPPER or "&" in word:
            words.append(word)
        else:
            words.append("-".join(part[:1] + part[1:].lower() for part in word.split("-")))
    return " ".join(words)


def _names(dataset) -> dict[str, str]:
    """A display name for every ticker that has a business description on file."""
    names: dict[str, str] = {}
    for when in sorted(dataset.corpora):
        names.update({t: _readable(n) for t, n in dataset.corpora[when].entity_names.items() if n})
    return names


def _filing_index(cik: int | None, accession: str | None) -> str | None:
    if not cik or not accession:
        return None
    return (
        f"https://www.sec.gov/Archives/edgar/data/{int(cik)}/"
        f"{accession.replace('-', '')}/{accession}-index.htm"
    )


def encoder_section(fixtures: Path, k: int = 10) -> dict:
    from .ml.encoder import evaluate_peer_encoder, fit_peer_encoder
    from .ml.evaluation import ndcg_at_k
    from .ml.features import FEATURE_NAMES

    a = _assumptions(fixtures, AS_OF)
    dataset = _peer_inputs(fixtures)
    evaluation = evaluate_peer_encoder(dataset, a, k=k)
    fitted = fit_peer_encoder(dataset, a, evaluation=evaluation)

    group_of = {(g.ticker, g.fiscal_year): g for g in dataset.groups}
    as_of_of = {e.group_key: e.as_of for e in dataset.examples}
    shown = ("encoder", "popularity prior", "fundamentals cosine", "text cosine")
    queries = []
    for key in sorted(evaluation.relevance, key=lambda x: (x[0], x[1])):
        relevance = evaluation.relevance[key]
        group = group_of.get(key)
        row = {
            "ticker": key[0],
            "fiscal_year": key[1],
            "panel_date": str(as_of_of.get(key, "")) or None,
            "filed": str(group.filed) if group and group.filed else None,
            "proxy_url": _filing_index(group.cik, group.accession) if group else None,
            "warm": key in evaluation.warm_queries,
            "disclosed": sorted(relevance),
            "ranked": {m: evaluation.rankings[m][key][:k] for m in shown},
            "ndcg": {
                m: _num(ndcg_at_k(relevance, evaluation.rankings[m][key], k), 4)
                for m in evaluation.rankings
            },
        }
        queries.append(row)

    paired = evaluation.paired
    pop = paired[paired["baseline"] == "popularity prior"].iloc[0]
    scores = evaluation.scores
    history = fitted.history
    universe = set(dataset.universe)
    names = _names(dataset)
    hyper = fitted.card.hyperparameters

    # A company's several proxies repeat most of one peer table, so they are not
    # independent draws. Averaging each company's differences first counts it
    # once, which is the stricter reading of the same result.
    by_company: dict[str, list[float]] = {}
    for q in queries:
        diff = q["ndcg"]["encoder"] - q["ndcg"]["popularity prior"]
        by_company.setdefault(q["ticker"], []).append(diff)
    means = np.array([np.mean(v) for v in by_company.values()])
    company_t = float(means.mean() / (means.std(ddof=1) / math.sqrt(len(means))))

    from .ml.peer_labels import SEED

    named = [p for rel in evaluation.relevance.values() for p in rel]
    outside: dict[str, int] = {}
    for peer in named:
        if peer not in universe:
            outside[peer] = outside.get(peer, 0) + 1
    through = fitted.trained_through
    pairs_total = sum(1 for e in dataset.examples if through is None or e.filed <= through)
    return {
        "k": k,
        "headline": {
            "encoder": _num(evaluation.headline.score, 4),
            "popularity": _num(evaluation.headline.baseline_score, 4),
            "queries": evaluation.n_queries,
            # A query is one proxy statement, a filer in one fiscal year, so a
            # company can be scored up to once a year.
            "companies": len({key[0] for key in evaluation.relevance}),
            "win_rate": _num(pop["win_rate"], 4),
            "t": _num(pop["t"], 3),
            "lift": _num(pop["mean_difference"], 4),
            "standard_error": _num(pop["standard_error"], 4),
            "random": _num(evaluation.against["random order"].baseline_score, 4),
            "company_win_rate": _num(float((means > 0).mean()), 4),
            "company_lift": _num(float(means.mean()), 4),
            "company_t": _num(company_t, 3),
            "folds": len(evaluation.folds),
            "embargo_days": int(evaluation.folds[0].embargo_days) if evaluation.folds else None,
        },
        "methods": [
            {
                "method": str(r["method"]),
                "ndcg": _num(r[f"ndcg@{k}"], 4),
                "precision": _num(r[f"precision@{k}"], 4),
                "recall": _num(r[f"recall@{k}"], 4),
            }
            for _, r in scores.iterrows()
        ],
        "paired": [
            {
                "baseline": str(r["baseline"]),
                "lift": _num(r["mean_difference"], 4),
                "standard_error": _num(r["standard_error"], 4),
                "t": _num(r["t"], 3),
                "win_rate": _num(r["win_rate"], 4),
            }
            for _, r in paired.iterrows()
        ],
        "warm": {"ndcg": _num(evaluation.warm.score, 4), "queries": evaluation.warm.n_observations},
        "cold": {"ndcg": _num(evaluation.cold.score, 4), "queries": evaluation.cold.n_observations},
        "collapse": _num(evaluation.collapse, 3),
        "recall_ceiling": _num(evaluation.coverage.get("in_universe"), 4),
        "groups": len(dataset.groups),
        "filers": len({g.ticker for g in dataset.groups}),
        "universe": len(universe),
        "universe_from_seed": len(universe & set(SEED)),
        "named_peers": len(named),
        "named_outside_universe": len(named) - sum(1 for p in named if p in universe),
        "outside_most_named": [
            {"ticker": t, "mentions": n}
            for t, n in sorted(outside.items(), key=lambda kv: (-kv[1], kv[0]))[:6]
        ],
        "misread": [
            {
                "ticker": t,
                "name": names.get(t),
                "groups": sum(1 for g in dataset.groups if t in g.peers),
            }
            for t in MISREAD_TICKERS
        ],
        "panel_dates": [str(d) for d in dataset.panel_dates],
        "queries": queries,
        "names": {t: names[t] for t in sorted(universe | {q["ticker"] for q in queries}) if t in names},
        "model": {
            "parameters": hyper.get("parameters"),
            "dim": hyper.get("dim"),
            "hidden": hyper.get("hidden"),
            "text_dim": hyper.get("text_dim"),
            "text_weight": _num(hyper.get("text_weight")),
            "dropout": _num(hyper.get("dropout")),
            "temperature": _num(hyper.get("temperature")),
            "batch_size": hyper.get("batch_size"),
            "learning_rate": _num(hyper.get("learning_rate")),
            "weight_decay": _num(hyper.get("weight_decay")),
            "trained_pairs": fitted.card.n_train,
            "pairs_through": pairs_total,
            "held_out_pairs": pairs_total - fitted.card.n_train,
            "trained_through": str(fitted.trained_through),
            "fundamentals": len(FEATURE_NAMES),
            "missing_flags": sum(1 for f in fitted.card.features if not f.startswith("text_lsa_")) - len(FEATURE_NAMES),
        },
        "training": None
        if history is None
        else {
            "train_loss": [_num(v, 5) for v in history.train_loss],
            "val_loss": [_num(v, 5) for v in history.val_loss],
            # One-based, as the page says it; TrainHistory indexes from zero.
            "best_epoch": history.best_epoch + 1,
            "stopped_early": bool(history.stopped_early),
        },
        "gradient_checks": gradient_checks(),
    }


def gradient_checks(seed: int = 7) -> list[dict]:
    """Every layer and loss the encoder trains with, differenced against its own gradient.

    Each component is run on a small random input at a point where it is
    differentiable, and ``gradient_check`` returns the largest relative gap
    between the analytic gradient and a central finite difference. The last two
    rows break a backward pass on purpose, the commonest hand-written slips, to
    show the check would catch one.
    """
    from .ml import nn

    rng = np.random.default_rng(seed)

    def unit(shape):
        x = rng.standard_normal(shape)
        return x / np.linalg.norm(x, axis=-1, keepdims=True)

    x = rng.standard_normal((6, 5))
    away = np.where(np.abs(x) < 0.2, np.sign(x + 1e-16) * 0.2, x)
    dropout = nn.Dropout(0.3, rng=np.random.default_rng(3))
    tower = nn.Sequential(
        nn.Linear(5, 8, rng=np.random.default_rng(1), init="xavier"),
        nn.Tanh(),
        nn.Linear(8, 4, rng=np.random.default_rng(2), init="xavier"),
        nn.L2Normalize(),
    )

    class ForgotTheDerivative(nn.Tanh):
        """Tanh whose backward passes the gradient straight through."""

        def backward(self, grad_out):
            return np.asarray(grad_out, dtype=float)

    class NormalisedAsAScale(nn.L2Normalize):
        """L2 normalisation differentiated as though the norm were a constant."""

        def backward(self, grad_out):
            norms = np.linalg.norm(self._x, axis=1, keepdims=True)
            return np.asarray(grad_out, dtype=float) / norms

        def forward(self, x):
            self._x = np.asarray(x, dtype=float)
            return super().forward(x)

    anchor, positive = unit((6, 4)), unit((6, 4))
    cases: list[tuple[str, str, Any, list, Any, bool]] = [
        ("Linear", "the dense layer: weights, bias and input", nn.Linear(5, 4, rng=np.random.default_rng(4), init="he"), [x], None, False),
        ("Tanh", "the towers' activation", nn.Tanh(), [x], None, False),
        ("ReLU", "kept for comparison, held off its kink", nn.ReLU(), [away], None, False),
        ("Dropout", "in training, with its mask held fixed", dropout, [x], lambda: dropout.reseed(np.random.default_rng(3)), False),
        ("L2Normalize", "each tower's projection onto the unit sphere", nn.L2Normalize(), [x], None, False),
        ("A whole tower", "Linear, Tanh, Linear, L2Normalize, end to end", tower, [x], None, False),
        ("InfoNCE, in batch", "the training loss, both gradients", lambda p, q: nn.info_nce_in_batch(p, q, 0.07), [anchor, positive], None, False),
        ("Tanh, derivative forgotten", "broken on purpose", ForgotTheDerivative(), [x], None, True),
        ("L2Normalize as a plain scale", "broken on purpose", NormalisedAsAScale(), [x], None, True),
    ]
    out = []
    for name, what, component, inputs, reset, broken in cases:
        worst = nn.gradient_check(component, inputs if len(inputs) > 1 else inputs[0], reset=reset)
        out.append(
            {
                "component": name,
                "what": what,
                "max_relative_error": float(f"{worst:.2g}"),
                "broken_on_purpose": broken,
            }
        )
    return out


# --------------------------------------------------------------------------- #
# The whole page
# --------------------------------------------------------------------------- #


def build(fixtures: Path = FIXTURES, *, encoder: bool = True) -> dict:
    """Everything the page shows, as one JSON-ready dict."""
    companies = {}
    for t in COMPANIES:
        peers = [p for p in SOFTWARE if p != t] if t in SOFTWARE else []
        companies[t] = company_section(t, peers, fixtures, value=t in SOFTWARE)
    a = _assumptions(fixtures, AS_OF)
    dcf = a.dcf
    data: dict[str, Any] = {
        "meta": {
            "as_of": AS_OF.isoformat(),
            "risk_free": _num(a.market.risk_free_rate),
            "settings": "examples/showcase.yaml",
            "fixtures": "tests/fixtures",
            "repository": "https://github.com/ruhan-sahasi/techval",
        },
        # The DCF assumptions every valued company shares, which are the
        # engine's defaults: the page prints them beside the DCFs.
        "dcf_assumptions": {
            "projection_years": dcf.projection_years,
            "revenue_growth_start": _num(dcf.revenue_growth_start),
            "revenue_growth_terminal": _num(dcf.revenue_growth_terminal),
            "ebit_margin_terminal": _num(dcf.ebit_margin_terminal),
            "capex_pct_revenue": _num(dcf.capex_pct_revenue),
            "da_pct_revenue": _num(dcf.da_pct_revenue),
            "nwc_pct_revenue": _num(dcf.nwc_pct_revenue),
            "terminal_growth": _num(dcf.terminal_growth),
            "sbc_treatment": dcf.sbc_treatment,
            "equity_risk_premium": _num(a.market.equity_risk_premium),
        },
        "order": list(COMPANIES),
        "valued": list(SOFTWARE),
        "companies": companies,
        "sotp": sotp_section(fixtures),
        "merger": merger_section(fixtures),
    }
    if encoder:
        data["encoder"] = encoder_section(fixtures)
    return data


def render(data: Mapping[str, Any]) -> str:
    body = json.dumps(data, indent=1, sort_keys=True, ensure_ascii=False)
    return f"{PREAMBLE}window.TECHVAL = {body};\n"


def read(path: Path = OUT) -> dict:
    """The data a committed ``data.js`` carries."""
    text = Path(path).read_text(encoding="utf-8")
    start = text.index("window.TECHVAL = ") + len("window.TECHVAL = ")
    return json.loads(text[start:].rstrip().rstrip(";"))


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="python -m techval.showcase",
        description="Build docs/data.js, the data behind the showcase page, from the committed fixtures.",
    )
    parser.add_argument("--fixtures", type=Path, default=FIXTURES)
    parser.add_argument("--out", type=Path, default=OUT)
    parser.add_argument("--check", action="store_true", help="rebuild and report whether the committed file differs")
    args = parser.parse_args(argv)
    text = render(build(args.fixtures))
    if args.check:
        same = args.out.exists() and args.out.read_text(encoding="utf-8") == text
        print("docs/data.js is current" if same else "docs/data.js differs from a fresh build")
        return 0 if same else 1
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(text, encoding="utf-8")
    print(f"wrote {args.out} ({len(text) / 1024:,.0f} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
