"""The showcase page shows what the engine computes, and nothing else.

``docs/data.js`` is written by ``python -m techval.showcase`` from the committed
fixtures and ``docs/index.html`` draws it. These tests hold the committed file
to a fresh build, so a change to the engine that moves a figure fails here
until the page is rebuilt, and they hold the claims quoted in the README to
the same evaluation the page reports.
"""

from __future__ import annotations

import json
import math
import re
import shutil
import subprocess
import sys
import zipfile
from datetime import date
from pathlib import Path

import pytest

from techval import showcase

from conftest import load_facts

DOCS = Path(__file__).resolve().parents[1] / "docs"
README = Path(__file__).resolve().parents[1] / "README.md"


@pytest.fixture(scope="module")
def committed() -> dict:
    return showcase.read(DOCS / "data.js")


@pytest.fixture(scope="module")
def fresh() -> dict:
    """Everything but the peer encoder, rebuilt: the valuations take seconds."""
    return showcase.build(encoder=False)


def _same(a, b, path="data") -> list[str]:
    """Where two builds differ, with numbers compared to five significant figures.

    Six are written, and the sixth can differ between platforms in a value that
    went through a regression or a matrix product.
    """
    if isinstance(a, dict) and isinstance(b, dict):
        out = [f"{path}: keys {sorted(set(a) ^ set(b))}"] if set(a) != set(b) else []
        for k in set(a) & set(b):
            out += _same(a[k], b[k], f"{path}.{k}")
        return out
    if isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            return [f"{path}: {len(a)} items against {len(b)}"]
        return [d for i, (x, y) in enumerate(zip(a, b)) for d in _same(x, y, f"{path}[{i}]")]
    if isinstance(a, float) or isinstance(b, float):
        if isinstance(a, (int, float)) and isinstance(b, (int, float)) and math.isclose(a, b, rel_tol=1e-5, abs_tol=1e-9):
            return []
        return [f"{path}: {a!r} against {b!r}"]
    return [] if a == b else [f"{path}: {a!r} against {b!r}"]


def test_the_committed_valuations_are_a_fresh_build(committed, fresh):
    """Rebuild with ``python -m techval.showcase`` when this fails."""
    for part in ("meta", "order", "companies", "sotp", "merger", "upload"):
        diffs = _same(committed[part], fresh[part], part)
        assert not diffs, "docs/data.js is stale:\n  " + "\n  ".join(diffs[:20])


def test_every_trailing_line_is_the_sum_of_the_periods_shown_for_it(committed):
    """The arithmetic the page draws, checked: periods tile the year, and a
    recovered period is its wider period less the one taken out of it."""
    checked = 0
    for t, company in committed["companies"].items():
        for line in company["statements"]["lines"]:
            periods = line.get("periods") or []
            if line["source"] != "filing" or len(periods) < 2 or line["unit"] != "usd":
                continue
            assert sum(p["value"] for p in periods) == pytest.approx(line["value"], rel=1e-4), (t, line["key"])
            for p in periods:
                if "operands" in p:
                    whole, part = p["operands"]
                    assert whole["value"] - part["value"] == pytest.approx(p["value"], rel=1e-4, abs=0.01)
            checked += 1
    assert checked >= 20


def test_the_hero_rebuilds_datadogs_revenue_from_three_filed_figures(committed):
    line = next(l for l in committed["companies"]["DDOG"]["statements"]["lines"] if l["key"] == "revenue")
    assert line["value"] == pytest.approx(3966.72)
    recovered, filed = line["periods"]
    assert [o["form"] for o in recovered["operands"]] == ["10-K", "10-Q"]
    assert filed["form"] == "10-Q" and "operands" not in filed
    served = "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/"
    assert line["raw_urls"] == {line["tag"]: f"{served}{line['tag']}.json"}


def test_a_line_built_from_balances_is_not_marked_as_read(committed):
    lines = {l["key"]: l for l in committed["companies"]["DIS"]["statements"]["lines"]}
    assert lines["operating_working_capital"]["source"] == "derived"
    # The formula names the cash and investments it takes out, as the value does.
    assert "CashAndCashEquivalentsAtCarryingValue" in lines["operating_working_capital"]["tag"]
    assert lines["ebitda"]["source"] == "derived"
    # Disney tags no gross profit at all, and the page says so rather than inventing one.
    assert lines["gross_profit"]["value"] is None and lines["gross_profit"]["source"] == "default"
    # CrowdStrike's D&A cannot be built for a full year, so no EBITDA is formed.
    crwd = {l["key"]: l for l in committed["companies"]["CRWD"]["statements"]["lines"]}
    assert crwd["ebitda"]["value"] is None and crwd["ebitda"]["source"] == "default"


def test_a_share_count_is_not_shown_as_a_sum_of_periods(committed):
    """Weighted-average counts combine as share-days; subtracting averages is nonsense."""
    for company in committed["companies"].values():
        line = next(l for l in company["statements"]["lines"] if l["key"] == "diluted_shares")
        assert line["periods"] == []


def test_every_dollar_line_but_revenue_is_read_against_revenue(committed):
    """The DCF assumes capex and D&A as shares of revenue, so each company's
    own shares sit in the statement beside them, as do its margins."""
    for ticker, company in committed["companies"].items():
        lines = {l["key"]: l for l in company["statements"]["lines"]}
        revenue = lines["revenue"]["value"]
        assert "pct_of_revenue" not in lines["revenue"], ticker
        assert "pct_of_revenue" not in lines["diluted_shares"], ticker
        for key in ("da", "capex", "net_income", "ebit"):
            line = lines[key]
            if line["value"] is not None:
                assert line["pct_of_revenue"] == pytest.approx(line["value"] / revenue, rel=1e-5), (ticker, key)


def test_no_sentence_on_the_page_reads_as_a_script_error(committed):
    """The engine once wrote "Stock-funded rule: undefined.", which on a web
    page reads as a broken script rather than a rule that gives no answer."""
    found = []

    def walk(node):
        if isinstance(node, dict):
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for v in node:
                walk(v)
        elif isinstance(node, str) and re.search(r"\b(undefined|NaN)\b", node):
            found.append(node[:80])

    walk(committed)
    assert not found


def test_each_companys_year_of_closes_ends_on_its_price_and_holds_its_range(committed):
    """The opening draws these closes, and the 52-week bar is their low and high."""
    for t, c in committed["companies"].items():
        days, closes = zip(*c["price"]["year"].items())
        assert list(days) == sorted(set(days)), t
        assert [days[-1], closes[-1]] == [c["price"]["date"], c["price"]["close"]], t
        first, last = date.fromisoformat(days[0]), date.fromisoformat(days[-1])
        assert 358 <= (last - first).days <= 365, t
        if c["valued"]:
            low, high = c["price"]["low_52w"], c["price"]["high_52w"]
            assert (min(closes), max(closes)) == (low, high), t


def test_only_the_software_companies_are_valued_on_the_software_defaults(committed):
    assert committed["valued"] == ["DDOG", "CRWD", "MDB", "ZS"]
    assert committed["companies"]["DIS"]["valued"] is False
    assert "dcf" not in committed["companies"]["DIS"]
    A = committed["dcf_assumptions"]
    assert (A["revenue_growth_start"], A["revenue_growth_terminal"]) == (0.2, 0.05)


def test_the_published_peer_scores_reproduce(committed):
    """The headline the page and the README quote, rerun walk-forward from the fixtures."""
    from techval.ml.encoder import evaluate_peer_encoder

    dataset = showcase._peer_inputs(showcase.FIXTURES)
    a = showcase._assumptions(showcase.FIXTURES, showcase.AS_OF)
    evaluation = evaluate_peer_encoder(dataset, a, k=10)
    published = committed["encoder"]["headline"]
    assert evaluation.n_queries == published["queries"] == 161
    assert evaluation.headline.score == pytest.approx(published["encoder"], abs=2e-3)
    assert evaluation.headline.baseline_score == pytest.approx(published["popularity"], abs=2e-3)
    pop = evaluation.paired[evaluation.paired["baseline"] == "popularity prior"].iloc[0]
    assert pop["win_rate"] == pytest.approx(published["win_rate"], abs=0.02)


def test_the_readme_quotes_what_the_page_reports(committed):
    H = committed["encoder"]["headline"]
    text = README.read_text(encoding="utf-8")
    flat = " ".join(text.split())
    assert f"NDCG@10 {H['encoder']:.2f} against {H['popularity']:.2f}" in flat
    assert f"{H['win_rate']:.0%} of those proxies" in flat
    assert f"{H['queries']} proxy statements from {H['companies']} companies" in flat


def test_the_readme_gives_disneys_ebit_and_the_figure_it_is_not(committed):
    lines = committed["companies"]["DIS"]["statements"]["lines"]
    ebit = next(line for line in lines if line["key"] == "ebit")
    flat = " ".join(README.read_text(encoding="utf-8").split())
    built = f"{ebit['value']:,.0f}mm"
    assert f"Its EBIT is built from pre-tax income instead: {built}." in flat
    tagged = re.search(r"[\d,]+mm", ebit["note"]).group()
    assert f"Disney tags {tagged} of operating income" in flat


def test_the_readmes_comps_are_the_ones_the_page_shows(committed):
    """They were typed in from one run, and a change to the bridge moved the page's."""
    comps = committed["companies"]["DDOG"]["comps"]
    text = " ".join(README.read_text(encoding="utf-8").split())
    table, implied = (
        {
            row: dict(zip(comps[name]["columns"], values))
            for row, values in zip(comps[name]["index"], comps[name]["values"])
        }
        for name in ("table", "implied")
    )
    for ticker, r in table.items():
        assert (
            f" {ticker} {r['Price']:.1f} {r['Market cap']:,.0f} {r['EV']:,.0f} "
            f"{r['Revenue']:,.0f} {r['Rev growth']:.1%} {r['EV/Revenue']:.1f}x "
            f"{r['EV/Gross Profit']:.1f}x "
        ) in text
    for multiple, r in implied.items():
        low, high = r["Implied price low"], r["Implied price high"]
        assert f" {multiple} {low:.1f} {high:.1f} " in text


def test_the_kept_epoch_is_the_one_with_the_lowest_held_out_loss(committed):
    T = committed["encoder"]["training"]
    assert T["val_loss"][T["best_epoch"] - 1] == min(T["val_loss"])
    M = committed["encoder"]["model"]
    assert M["trained_pairs"] + M["held_out_pairs"] == M["pairs_through"]


def test_counting_each_company_once_is_reported_and_recomputes(committed):
    E = committed["encoder"]
    by: dict[str, list[float]] = {}
    for q in E["queries"]:
        by.setdefault(q["ticker"], []).append(q["ndcg"]["encoder"] - q["ndcg"]["popularity prior"])
    means = [sum(v) / len(v) for v in by.values()]
    assert sum(m > 0 for m in means) / len(means) == pytest.approx(E["headline"]["company_win_rate"], abs=1e-3)
    text = " ".join(README.read_text(encoding="utf-8").split())
    H = E["headline"]
    assert f"{H['company_win_rate']:.0%} of the {H['companies']} companies (t {H['company_t']:.1f})" in text


def test_the_universe_and_the_recall_cap_are_described_by_what_they_are(committed):
    E = committed["encoder"]
    assert E["universe_from_seed"] < E["universe"]
    assert E["named_peers"] - E["named_outside_universe"] == pytest.approx(E["recall_ceiling"] * E["named_peers"], abs=1)
    text = " ".join(README.read_text(encoding="utf-8").split())
    assert f"{E['named_outside_universe']} of the {E['named_peers']:,} peers" in text


def test_the_page_says_what_the_recorded_peer_inputs_lack(committed):
    """The panel was recorded without prices and its text cut short, and the
    page said 50 fundamentals and the 10-K's own description. Only a full
    rebuild rewrites the peer block, so it is held to the files here."""
    R = committed["encoder"]["recorded"]
    assert R == showcase.recorded_peers(showcase.FIXTURES)
    panel = json.loads((showcase.FIXTURES / "peer_panel_tmt.json").read_text())
    filled = {
        f for row in panel["rows"] for f, v in row["values"].items() if v is not None
    }
    assert R["empty_fundamentals"] == len(set(panel["feature_names"]) - filled) == 14
    assert "scale_log_market_cap" not in filled and "market_momentum_12m" not in filled
    text = " ".join(README.read_text(encoding="utf-8").split())
    assert f"{R['empty_fundamentals']} of its 50 fundamentals" in text
    assert f"only the first {R['text_kept']:,} characters" in text


def test_the_universe_rule_is_the_one_the_recorded_universe_followed(committed):
    """The page gave the command's default, three proxies, and the recorded
    universe left out companies that four had named."""
    from techval.commands_peers import _load_groups
    from techval.ml.peer_labels import SEED

    R = committed["encoder"]["recorded"]
    named: dict[str, int] = {}
    for g in _load_groups(showcase.FIXTURES / "peer_groups_tmt.json"):
        for t in set(g.peers):
            named[t] = named.get(t, 0) + 1
    universe = set(showcase._peer_inputs(showcase.FIXTURES).universe)
    assert len(universe) == committed["encoder"]["universe"]
    assert min(named[t] for t in universe - set(SEED)) == R["added_named_by"] == 5
    assert sum(n == 4 for t, n in named.items() if t not in universe | set(SEED)) > 10
    text = " ".join(README.read_text(encoding="utf-8").split())
    assert "at least five of the proxies read named" in text


def test_a_peer_outside_the_universe_goes_by_its_name(committed):
    """The lists ended in bare tickers, one of them the page's own MongoDB."""
    E = committed["encoder"]
    outside = E["recorded"]["outside_names"]
    assert not set(outside) & set(E["names"])
    assert outside["MDB"] == "MongoDB, Inc." and outside["INTC"] == "Intel Corp"
    assert all(o["ticker"] in outside for o in E["outside_most_named"])


def test_a_query_is_a_proxy_statement_not_a_company(committed):
    """161 scored proxies come from far fewer companies, and the page must not
    call them companies."""
    E = committed["encoder"]
    assert E["headline"]["companies"] == len({q["ticker"] for q in E["queries"]})
    assert E["headline"]["companies"] < E["headline"]["queries"]


def test_the_page_names_each_company_as_the_name_rules_do(committed):
    """The names sit in the peer block, which only a full rebuild rewrites, so
    a change to the rules must be carried into data.js by hand."""
    names = showcase._names(showcase._peer_inputs(showcase.FIXTURES))
    shown = committed["encoder"]["names"]
    assert {t: names[t] for t in shown} == shown


def test_every_query_on_the_page_carries_its_answer_key_and_rankings(committed):
    E = committed["encoder"]
    assert len(E["queries"]) == E["headline"]["queries"]
    wins = sum(q["ndcg"]["encoder"] > q["ndcg"]["popularity prior"] for q in E["queries"])
    assert wins / len(E["queries"]) == pytest.approx(E["headline"]["win_rate"], abs=1e-3)
    for q in E["queries"]:
        assert q["disclosed"] and len(q["ranked"]["encoder"]) == E["k"]
        assert q["ticker"] not in q["ranked"]["encoder"]
        assert q["proxy_url"] is None or q["proxy_url"].startswith("https://www.sec.gov/Archives/edgar/data/")


def test_the_gradient_checks_pass_and_the_broken_layers_fail(committed):
    for rows in (committed["encoder"]["gradient_checks"], showcase.gradient_checks()):
        for row in rows:
            if row["broken_on_purpose"]:
                assert row["max_relative_error"] > 1e-2, row
            else:
                assert row["max_relative_error"] < 1e-6, row


def test_the_engine_the_page_loads_is_the_upload_path_as_committed(committed):
    """docs/engine.zip carries techval.upload and every module it reaches, as
    they stand in src/, and data.js names that archive, so the page cannot
    pair one build's data with another's engine. Rebuild with
    ``python -m techval.showcase`` when this fails."""
    files = showcase.engine_files()
    assert showcase.read_engine() == files, "docs/engine.zip is stale"
    assert committed["upload"]["engine"] == showcase.engine_hash(files)
    assert {"techval/upload.py", "techval/pagedata.py", "showcase.yaml"} <= set(files)
    # Only the valuation path: the browser has no scikit-learn, and no need of it.
    assert not any(n.startswith(("techval/ml", "techval/comps", "techval/merger", "techval/showcase")) for n in files)


def test_the_engine_archive_values_a_company_on_its_own(tmp_path, committed):
    """Extracted alone, ahead of src/ on the path, the archive imports
    techval.upload and values a company, so a module the import walk missed
    fails here rather than in a reader's browser."""
    with zipfile.ZipFile(showcase.ENGINE) as z:
        z.extractall(tmp_path)
    root = str(tmp_path)
    code = "\n".join([
        "import json, sys",
        f"sys.path.insert(0, {root!r})",
        "import techval, techval.upload",
        f"assert techval.__file__.startswith({root!r}), techval.__file__",
        "out = techval.upload.value(json.load(open(sys.argv[1])), 225.27,",
        f"    peer_betas=json.loads(sys.argv[2]), settings={str(tmp_path / 'showcase.yaml')!r})",
        "assert out['dcf']['per_share']['gordon'] > 0",
        "heavy = [m for m in sys.modules if m.split('.')[0] in ('sklearn', 'matplotlib', 'lxml', 'typer', 'rich')]",
        "assert not heavy, heavy",
    ])
    betas = json.dumps(committed["upload"]["peer_betas"])
    fixture = str(showcase.FIXTURES / "companyfacts_DDOG.json")
    result = subprocess.run([sys.executable, "-I", "-c", code, fixture, betas], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr


def test_an_upload_is_valued_on_all_four_software_betas(committed):
    betas = committed["upload"]["peer_betas"]
    assert [b["ticker"] for b in betas] == list(showcase.SOFTWARE)
    for b in betas:
        assert b["unlevered_beta"] > 0 and b["n_observations"] >= 52
        # Each says whose it is, so an upload of one is not its own peer.
        assert b["cik"] == load_facts(b["ticker"]).cik


def test_the_page_loads_only_files_that_are_committed():
    html = (DOCS / "index.html").read_text(encoding="utf-8")
    local = re.findall(r'(?:src|href)="(?!https?:|#|mailto:)([^"]+)"', html)
    assert {"style.css", "data.js", "app.js", "favicon.svg"} <= set(local)
    for path in local:
        assert (DOCS / path).exists(), path
    # Each script is one part of the page; a part left out breaks the rest.
    assert {p.name for p in DOCS.glob("*.js")} - {"upload-worker.js"} <= set(local)
    # The link preview is named by its published address; the file is here.
    preview = re.search(r'property="og:image" content="https://ruhan-sahasi\.github\.io/techval/([^"]+)"', html)
    assert preview and (DOCS / preview.group(1)).exists()


def test_the_files_the_script_loads_are_committed():
    """upload.js starts the upload worker and fetches the engine archive by name."""
    script = (DOCS / "upload.js").read_text(encoding="utf-8")
    for name in ("upload-worker.js", "engine.zip"):
        assert f'"{name}' in script, name
        assert (DOCS / name).exists(), name


def test_the_sample_an_upload_is_offered_is_the_recorded_filing(committed):
    """One press tries the upload on Datadog's own file, and has to give the
    figures the page shows for it. Written by ``python -m techval.showcase``."""
    from techval.upload import value

    script = (DOCS / "upload.js").read_text(encoding="utf-8")
    assert f'"{showcase.SAMPLE.name}"' in script
    sample = (DOCS / showcase.SAMPLE.name).read_bytes()
    assert sample == (showcase.FIXTURES / showcase.SAMPLE.name).read_bytes()
    shown = committed["companies"]["DDOG"]
    out = value(
        json.loads(sample), shown["price"]["close"],
        peer_betas=committed["upload"]["peer_betas"], settings=showcase.SETTINGS,
    )

    def per_share(company):
        # A method the run leaves out is None, which approx does not take.
        return {m: v for m, v in company["dcf"]["per_share"].items() if v is not None}

    assert per_share(out) == pytest.approx(per_share(shown), rel=1e-5)


def test_each_page_script_loads_after_the_ones_it_takes_from():
    """Each part of the page hangs its functions on one name, and a part reads
    the others' as it loads, so an order that looks tidy can break the page."""
    html = (DOCS / "index.html").read_text(encoding="utf-8")
    order = re.findall(r'<script src="([^"]+)">', html)
    text = {name: (DOCS / name).read_text(encoding="utf-8") for name in order}
    offered = re.compile(r"^\s*(?:else )?(?:root|window)\.([A-Z]+) = ", re.M)
    offers = {name: set(offered.findall(script)) for name, script in text.items()}
    everything = set().union(*offers.values())
    assert {"TECHVAL", "PAGE", "MODELS", "DISC"} <= everything and order[-1] == "app.js"
    loaded: set[str] = set()
    for name in order:
        takes = set() if name == "data.js" else {
            w for w in everything if re.search(rf"\b{w}\b(?![\"'])", text[name])
        }
        assert takes - offers[name] <= loaded, name
        loaded |= offers[name]


@pytest.mark.skipif(shutil.which("node") is None, reason="node is not installed")
@pytest.mark.parametrize(
    "name", sorted(p.name for p in DOCS.glob("*.js") if p.name != "data.js")
)
def test_the_page_scripts_parse(name):
    result = subprocess.run(["node", "--check", str(DOCS / name)], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr


# --------------------------------------------------------------------------- #
# The sums the page works out itself, when a reader moves a lever
# --------------------------------------------------------------------------- #

NODE = pytest.mark.skipif(shutil.which("node") is None, reason="node is not installed")

_ASK = """
const fs = require("fs"), vm = require("vm");
const [models, data] = process.argv.slice(1);
const window = {};
vm.runInNewContext(fs.readFileSync(data, "utf8"), { window });
const M = require(models), D = window.TECHVAL;
const asked = JSON.parse(fs.readFileSync(0, "utf8"));
const inputs = {
  dcf: (company) => M.dcfInputs(D.companies[company], D.dcf_assumptions),
  sotp: () => M.sotpInputs(D.sotp),
  merger: () => M.mergerInputs(D),
};
process.stdout.write(JSON.stringify(asked.map(
  ({ of, company, set }) => M[of]({ ...inputs[of](company), ...set }))));
"""


def _ask(of: str, company: str | None = None, **moved) -> dict:
    """One sum for docs/models.js: which, of whom, and the inputs moved."""
    return {"of": of, "company": company, "set": moved}


def _page_sums(asked: list[dict]) -> list[dict]:
    """What docs/models.js answers, run under node on the committed data.js."""
    run = subprocess.run(
        ["node", "-e", _ASK, str(DOCS / "models.js"), str(DOCS / "data.js")],
        input=json.dumps(asked), capture_output=True, text=True,
    )
    assert run.returncode == 0, run.stderr
    return json.loads(run.stdout)


@NODE
def test_the_pages_dcf_is_the_engines_on_every_cell_of_its_grids(committed):
    """The base case, year by year, then each WACC and terminal growth of the grid."""
    asked, want = [], []
    for t in committed["valued"]:
        c = committed["companies"][t]
        (base,) = _page_sums([_ask("dcf", t)])
        headline = c["dcf"]["per_share"]["gordon"]
        assert base["perShare"] == pytest.approx(headline, rel=2e-5), t
        projection = c["dcf"]["projection"]
        rows = dict(zip(projection["index"], projection["values"]))
        for name, field in (("Revenue", "revenue"), ("FCFF", "fcff"), ("PV", "pv")):
            got = [y[field] for y in base["years"]]
            assert got == pytest.approx(rows[name], rel=1e-4, abs=0.02), (t, name)
        # What a share's value is made of adds back to it.
        assert sum(base["slices"].values()) == pytest.approx(base["perShare"], rel=1e-9)
        grid = c["sensitivity"]["growth"]
        for i, row in enumerate(grid["values"]):
            for j, value in enumerate(row):
                wacc, growth = c["dcf"]["wacc"] + (i - 2) * 0.0075, 0.015 + j * 0.005
                asked.append(_ask("dcf", t, wacc=wacc, terminalGrowth=growth))
                want.append(value)
    got = [r["perShare"] for r in _page_sums(asked)]
    assert len(got) == 100
    assert got == pytest.approx(want, rel=5e-5)


@NODE
def test_the_pages_dcf_follows_the_engine_when_the_levers_move():
    """Growth, margin and cost of capital away from the defaults, each run both ways."""
    from types import SimpleNamespace

    from techval.dcf import run_dcf
    from techval.ev_bridge import build_ev_bridge
    from techval.financials import build_financials

    moved = [
        (0.0, 0.0, 0.07), (0.35, 0.30, 0.10), (0.60, 0.45, 0.08), (0.10, 0.05, 0.16),
    ]
    client = showcase.RecordedClient(showcase.FIXTURES, showcase.AS_OF)
    market = showcase._market(showcase.FIXTURES, showcase.AS_OF)
    asked, want = [], []
    for ticker in showcase.SOFTWARE:
        peers = [t for t in showcase.SOFTWARE if t != ticker]
        a = showcase._assumptions(showcase.FIXTURES, showcase.AS_OF, peers)
        fin = build_financials(ticker, client=client)
        bridge = build_ev_bridge(fin, market.spot(ticker), a)
        for growth, margin, wacc in moved:
            a.dcf.revenue_growth_start, a.dcf.ebit_margin_terminal = growth, margin
            cost = SimpleNamespace(wacc=wacc, risk_free_rate=0.0483)
            want.append(run_dcf(fin, bridge, cost, a).per_share_gordon)
            asked.append(
                _ask("dcf", ticker, growthStart=growth, marginEnd=margin, wacc=wacc)
            )
    assert [r["perShare"] for r in _page_sums(asked)] == pytest.approx(want, rel=5e-5)


@NODE
def test_the_pages_sum_of_the_parts_is_the_engines(committed):
    """Disney on the plan's multiples, and on others, with the overhead at the
    value-weighted average of whatever they are."""
    from techval.ev_bridge import build_ev_bridge
    from techval.financials import build_financials
    from techval.segments import build_segments
    from techval.sotp import run_sotp

    S = committed["sotp"]
    (base,) = _page_sums([_ask("sotp")])
    assert base["perShare"] == pytest.approx(S["per_share"], rel=2e-5)
    assert base["corporate"] == pytest.approx(S["corporate"]["value"], rel=2e-5)
    assert base["enterpriseValue"] == pytest.approx(S["gap"]["sotp_ev"], rel=2e-5)
    # What the close paid for the whole: 224,743 over 20,741 of segment EBITDA
    # less 1,100 of overhead.
    assert base["marketMultiple"] == pytest.approx(11.4426, abs=1e-4)

    as_of = showcase.SOTP_AS_OF
    a = showcase._assumptions(showcase.FIXTURES, as_of)
    client = showcase.RecordedClient(showcase.FIXTURES, as_of)
    report = build_segments("DIS", client, a)
    fin = build_financials("DIS", client=client)
    price = showcase._market(showcase.FIXTURES, as_of).spot("DIS")
    bridge = build_ev_bridge(fin, price, a)
    plan = showcase._plan(showcase.SOTP_PLAN)
    planned = plan["multiples"].items()
    for multiples in ([12.0, 10.0, 7.0], [5.0, 18.5, 11.0]):
        given = {
            name: (kind, value, why)
            for (name, (kind, _, why)), value in zip(planned, multiples)
        }
        result = run_sotp(
            fin, bridge, report.segments, given,
            eliminations=report.eliminations, corporate_cost=plan["corporate_cost"],
        )
        in_page_order = [given[part["name"]][1] for part in S["parts"]]
        (got,) = _page_sums([_ask("sotp", multiples=in_page_order)])
        assert got["perShare"] == pytest.approx(result.per_share, rel=5e-5), multiples


@NODE
def test_the_pages_merger_is_the_engines_on_every_cell_of_its_grid(committed):
    """Premium against the share paid in stock, and the synergies that break even."""
    M = committed["merger"]
    (base,) = _page_sums([_ask("merger")])
    figures = {**dict(M["accretion"]), **dict(M["consideration"])}
    issued = figures["New acquirer shares issued (mm)"]
    assert base["proFormaEps"] == pytest.approx(figures["Pro forma EPS"], rel=1e-4)
    assert base["offer"] == pytest.approx(figures["Offer price per share"], rel=1e-5)
    assert base["newShares"] == pytest.approx(issued, rel=1e-4)
    assert base["breakeven"] == pytest.approx(M["breakeven_synergies"], rel=1e-4)
    grid = M["sensitivity"]
    premiums, stocks = (
        [float(head.split("%")[0]) / 100 for head in heads]
        for heads in (grid["index"], grid["columns"])
    )
    asked = [_ask("merger", premium=p, stock=s) for p in premiums for s in stocks]
    got = [100 * r["accretion"] for r in _page_sums(asked)]
    want = [value for row in grid["values"] for value in row]
    assert got == pytest.approx(want, rel=1e-3, abs=2e-3)


@NODE
def test_the_pages_merger_follows_the_engine_when_synergies_are_added():
    """Savings a year before tax, each at a premium and a mix of its own."""
    from techval.ev_bridge import build_ev_bridge
    from techval.financials import build_financials
    from techval.merger import run_merger, side_assumptions

    a = showcase._assumptions(showcase.FIXTURES, showcase.AS_OF)
    client = showcase.RecordedClient(showcase.FIXTURES, showcase.AS_OF)
    market = showcase._market(showcase.FIXTURES, showcase.AS_OF)
    fins, bridges, prices = [], [], []
    for ticker, side in ((showcase.ACQUIRER, "acquirer"), (showcase.TARGET, "target")):
        fins.append(build_financials(ticker, client=client))
        prices.append(market.spot(ticker))
        bridges.append(build_ev_bridge(fins[-1], prices[-1], side_assumptions(a, side)))
    asked, want = [], []
    terms = ((0.3, 0.5, 500.0), (0.1, 1.0, 1250.0), (0.6, 0.0, 2500.0))
    for premium, stock, synergies in terms:
        a.merger.offer_premium, a.merger.pct_cash = premium, 1 - stock
        a.merger.synergies.pretax_cost_synergies = synergies
        result = run_merger(*fins, *bridges, *prices, a)
        asked.append(_ask("merger", premium=premium, stock=stock, synergies=synergies))
        want.append(dict(result.accretion.rows())["Pro forma EPS"])
    got = [r["proFormaEps"] for r in _page_sums(asked)]
    assert got == pytest.approx(want, rel=1e-3)
