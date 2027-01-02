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
import ast
import hashlib
import io
import json
import math
import zipfile
from collections.abc import Mapping, Sequence
from datetime import date, timedelta
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

from .comps import run_comps
from .config import Assumptions
from .dcf import run_dcf, sensitivity_wacc_exit, sensitivity_wacc_growth
from .edgar import CompanyFacts, DimensionedFact, HttpCache
from .errors import TechvalError
from .ev_bridge import build_ev_bridge
from .financials import build_financials
from .football import valuation_rows
from .market import CsvSource, MarketData, PriceSeries
from .merger import run_merger, side_assumptions
from .pagedata import (
    _frame,
    _num,
    _rows,
    bridge_section,
    dcf_section,
    football_section,
    statement_section,
    wacc_section,
)
from .prose import readable_name
from .segments import build_segments
from .sotp import run_sotp
from .upload import beta_record
from .wacc import BetaEstimate, compute_wacc, estimate_peer_betas

REPO = Path(__file__).resolve().parents[2]
FIXTURES = REPO / "tests" / "fixtures"
OUT = REPO / "docs" / "data.js"
ENGINE = REPO / "docs" / "engine.zip"
# What a reader with no file to hand tries the upload on.
SAMPLE = REPO / "docs" / "companyfacts_DDOG.json"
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
# One company valued
# --------------------------------------------------------------------------- #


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


def _year_of_closes(series: PriceSeries) -> dict[str, float | None]:
    """Each close of the 365 days the 52-week range is read from, by its date."""
    year = series.window(series.last_date - timedelta(days=365))
    return {str(d): _num(close) for d, close in zip(year.dates, year.closes)}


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
            "statements": statement_section(fin, client.company_facts(ticker), SHORT_NAMES.get(fin.ticker)),
            "price": {
                "close": _num(price),
                "date": str(series.last_date),
                "year": _year_of_closes(series),
            },
            "valued": False,
        }
    bridge = build_ev_bridge(fin, price, a)

    comps_result = None
    peer_betas = None
    peer_median = None
    if peers:
        comps_result = run_comps(ticker, a, client, market)
        median = comps_result.stats.loc["Median"].get("EV/EBITDA")
        if median is not None and pd.notna(median):
            peer_median = float(median)
        peer_betas = estimate_peer_betas(comps_result.peers, market, a)
    w = compute_wacc(fin, bridge, market, a, peer_betas=peer_betas)

    out: dict[str, Any] = {
        "valued": True,
        "statements": statement_section(fin, client.company_facts(ticker), SHORT_NAMES.get(fin.ticker)),
        "price": {
            "close": _num(price),
            "date": str(series.last_date),
            "low_52w": _num(series.fifty_two_week_range()[0]),
            "high_52w": _num(series.fifty_two_week_range()[1]),
            "year": _year_of_closes(series),
        },
        "bridge": bridge_section(bridge),
        "wacc": wacc_section(w),
    }

    d = None
    growth_grid = exit_grid = None
    try:
        d = run_dcf(fin, bridge, w, a, peer_median_ev_ebitda=peer_median)
        growth_grid = sensitivity_wacc_growth(fin, bridge, a, d.wacc)
        if peer_median:
            exit_grid = sensitivity_wacc_exit(fin, bridge, a, d.wacc, peer_median)
        out["dcf"] = dcf_section(d)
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
    out["football"] = football_section(rows, price, fin.as_of, how)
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
        eliminations=report.eliminations,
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
    for t, side in ((ACQUIRER, "acquirer"), (TARGET, "target")):
        fin = build_financials(t, client=client)
        price = market.spot(t)
        sides[t] = (fin, price, build_ev_bridge(fin, price, side_assumptions(a, side)))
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


def _names(dataset) -> dict[str, str]:
    """A display name for every ticker that has a business description on file."""
    names: dict[str, str] = {}
    for when in sorted(dataset.corpora):
        registered = dataset.corpora[when].entity_names
        names.update({t: readable_name(n, t) for t, n in registered.items() if n})
    return names


def recorded_peers(fixtures: Path) -> dict:
    """What the recorded inputs of the peer model hold, and what they lack.

    The page says each of these beside the scores. None of it needs the model,
    so a test holds the committed block to it without training one.
    """
    from .commands_peers import _load_groups
    from .ml.peer_labels import SEED

    universe = set(_peer_inputs(fixtures).universe)
    named: dict[str, int] = {}
    for group in _load_groups(fixtures / "peer_groups_tmt.json"):
        for peer in set(group.peers):
            named[peer] = named.get(peer, 0) + 1
    panel = json.loads((fixtures / "peer_panel_tmt.json").read_text(encoding="utf-8"))
    filled = {
        f for row in panel["rows"] for f, v in row["values"].items() if v is not None
    }
    text = json.loads((fixtures / "peer_item1_tmt.json").read_text(encoding="utf-8"))
    return {
        # How many of the proxies read name the least named company that was
        # brought in from outside the seed.
        "added_named_by": min(named[t] for t in universe - set(SEED)),
        "outside_names": {
            t: readable_name(n, t)
            for t, n in sorted(text["entity_names"].items())
            if n and t not in universe
        },
        "empty_fundamentals": len(set(panel["feature_names"]) - filled),
        "text_kept": max(
            len(row["item1"])
            for rows in text["by_date"].values()
            for row in rows.values()
        ),
    }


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
        "panel_dates": [str(d) for d in dataset.panel_dates],
        "queries": queries,
        "recorded": recorded_peers(fixtures),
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
# Valuing an upload in the browser
# --------------------------------------------------------------------------- #

PACKAGE = Path(__file__).resolve().parent


def _module_file(name: str) -> Path | None:
    parts = name.split(".")[1:]
    base = PACKAGE.joinpath(*parts) if parts else PACKAGE
    if (base / "__init__.py").is_file():
        return base / "__init__.py"
    if base.with_suffix(".py").is_file():
        return base.with_suffix(".py")
    return None


def _imports(tree: ast.AST):
    """Every import statement that can run: those under ``if TYPE_CHECKING:`` never do."""
    stack = [tree]
    while stack:
        node = stack.pop()
        if isinstance(node, ast.If) and (
            (isinstance(node.test, ast.Name) and node.test.id == "TYPE_CHECKING")
            or (isinstance(node.test, ast.Attribute) and node.test.attr == "TYPE_CHECKING")
        ):
            stack.extend(node.orelse)
            continue
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            yield node
        stack.extend(ast.iter_child_nodes(node))


def engine_files() -> dict[str, bytes]:
    """The engine the page loads into a reader's browser to value an upload.

    ``techval.upload`` and every module of the package it reaches, followed
    through its imports, plus the settings the page values with. Read off the
    source tree, so a change to any of those files is a change to the archive.
    Line endings are normalised, so a checkout's settings cannot change it.
    """
    seen: dict[str, Path] = {}
    todo = ["techval", "techval.upload"]
    while todo:
        name = todo.pop()
        if name in seen:
            continue
        path = _module_file(name)
        if path is None:
            continue
        seen[name] = path
        parts = name.split(".")
        todo.extend(".".join(parts[:i]) for i in range(1, len(parts)))
        package = parts if path.name == "__init__.py" else parts[:-1]
        for node in _imports(ast.parse(path.read_text(encoding="utf-8"))):
            if isinstance(node, ast.ImportFrom):
                if node.level:
                    base = package[: len(package) - node.level + 1]
                    root = ".".join(base + (node.module.split(".") if node.module else []))
                elif node.module and node.module.split(".")[0] == "techval":
                    root = node.module
                else:
                    continue
                todo.append(root)
                # "from .pkg import mod" can import a module as well as a name.
                todo.extend(f"{root}.{a.name}" for a in node.names if a.name != "*")
            else:
                for a in node.names:
                    if a.name.split(".")[0] == "techval":
                        todo.append(a.name)
    files = {
        path.relative_to(PACKAGE.parent).as_posix(): path.read_bytes().replace(b"\r\n", b"\n")
        for path in seen.values()
    }
    files["showcase.yaml"] = SETTINGS.read_bytes().replace(b"\r\n", b"\n")
    return dict(sorted(files.items()))


def engine_hash(files: Mapping[str, bytes]) -> str:
    """A name for the archive's contents, independent of how it was compressed."""
    h = hashlib.sha256()
    for name, body in sorted(files.items()):
        h.update(name.encode("utf-8") + b"\0" + body + b"\0")
    return h.hexdigest()[:16]


def engine_archive(files: Mapping[str, bytes]) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        for name, body in sorted(files.items()):
            info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            z.writestr(info, body)
    return buf.getvalue()


def read_engine(path: Path = ENGINE) -> dict[str, bytes]:
    """The files a committed ``engine.zip`` carries."""
    with zipfile.ZipFile(path) as z:
        return {name: z.read(name) for name in sorted(z.namelist())}


def upload_section(fixtures: Path, as_of: date = AS_OF) -> dict:
    """What the page needs to value an upload in the browser.

    An upload brings filings and a price but no price history, so its beta is
    pooled from the four software companies' own regressions on their recorded
    prices, each unlevered at its own leverage, exactly as each of them enters
    the others' cost of capital as a peer. ``engine`` names the archive's
    contents, and the page asks for the archive by that name, so a page and an
    engine from different builds never meet.
    """
    a = _assumptions(fixtures, as_of)
    client = RecordedClient(fixtures, knowledge_date=as_of)
    market = _market(fixtures, as_of)
    estimates: dict[str, BetaEstimate] = {}
    # Datadog's comp set covers the other three, and CrowdStrike's covers Datadog.
    for target, peers in (("DDOG", ("CRWD", "MDB", "ZS")), ("CRWD", ("DDOG",))):
        a.comps.peers = list(peers)
        fin = build_financials(target, client=client)
        result = run_comps(target, a, client, market)
        for e in estimate_peer_betas(result.peers, market, a) or []:
            estimates.setdefault(e.ticker, e)
    return {
        "peer_betas": [
            beta_record(estimates[t], client.ticker_to_cik(t))
            for t in SOFTWARE
            if t in estimates
        ],
        "engine": engine_hash(engine_files()),
    }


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
            "equity_risk_premium": _num(a.market.equity_risk_premium),
        },
        "order": list(COMPANIES),
        "valued": list(SOFTWARE),
        "companies": companies,
        "sotp": sotp_section(fixtures),
        "merger": merger_section(fixtures),
        "upload": upload_section(fixtures),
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
        description=(
            "Build the files behind the showcase page, docs/data.js, docs/engine.zip "
            "and the sample filing, from the committed fixtures."
        ),
    )
    parser.add_argument("--fixtures", type=Path, default=FIXTURES)
    parser.add_argument("--out", type=Path, default=OUT)
    parser.add_argument("--engine", type=Path, default=ENGINE)
    parser.add_argument("--check", action="store_true", help="rebuild and report whether the committed files differ")
    args = parser.parse_args(argv)
    text = render(build(args.fixtures))
    files = engine_files()
    sample = (args.fixtures / SAMPLE.name).read_bytes()
    sample_out = args.out.with_name(SAMPLE.name)
    if args.check:
        same = args.out.exists() and args.out.read_text(encoding="utf-8") == text
        engine_same = args.engine.exists() and read_engine(args.engine) == files
        sample_same = sample_out.exists() and sample_out.read_bytes() == sample
        print("docs/data.js is current" if same else "docs/data.js differs from a fresh build")
        print("docs/engine.zip is current" if engine_same else "docs/engine.zip differs from the source")
        verdict = "is current" if sample_same else "differs from the fixture"
        print(f"docs/{SAMPLE.name} {verdict}")
        return 0 if same and engine_same and sample_same else 1
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(text, encoding="utf-8")
    print(f"wrote {args.out} ({len(text) / 1024:,.0f} KB)")
    archive = engine_archive(files)
    args.engine.write_bytes(archive)
    print(f"wrote {args.engine} ({len(archive) / 1024:,.0f} KB, {len(files):,} files)")
    sample_out.write_bytes(sample)
    print(f"wrote {sample_out} ({len(sample) / 1024:,.0f} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
