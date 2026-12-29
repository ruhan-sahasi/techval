"""A company valued from an uploaded companyfacts file, as the page does it in the browser.

The showcase page runs ``techval.upload`` under Pyodide when a reader drops in
a company's companyfacts JSON and types its share price. These tests run the
same module here, on the committed fixtures, and hold it to the showcase's own
build of the same company: an upload is the same engine on less input, so
wherever the inputs agree the figures have to agree too.
"""

from __future__ import annotations

import copy
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from types import SimpleNamespace

import pandas as pd
import pytest

from techval import showcase, upload
from techval.errors import TechvalError
from techval.football import valuation_rows


@pytest.fixture(scope="module")
def committed() -> dict:
    return showcase.read()


@pytest.fixture(scope="module")
def ddog_payload() -> dict:
    return json.loads((showcase.FIXTURES / "companyfacts_DDOG.json").read_text(encoding="utf-8"))


def _value(payload, committed, price=225.27, **kw):
    return upload.value(
        payload,
        price,
        peer_betas=committed["upload"]["peer_betas"],
        settings=showcase.SETTINGS,
        **kw,
    )


@pytest.fixture(scope="module")
def ddog(ddog_payload, committed) -> dict:
    return _value(ddog_payload, committed, ticker="DDOG", name="Datadog")


def test_an_upload_rebuilds_the_statements_the_page_shows(ddog, committed):
    """The same file read by the same code: every line, its source and its periods agree."""
    page = {l["key"]: l for l in committed["companies"]["DDOG"]["statements"]["lines"]}
    mine = {l["key"]: l for l in ddog["statements"]["lines"]}
    assert mine.keys() == page.keys()
    for key, line in page.items():
        assert mine[key]["source"] == line["source"], key
        assert mine[key]["value"] == pytest.approx(line["value"], rel=1e-6), key
        assert mine[key].get("periods") == line.get("periods"), key
    assert ddog["statements"]["short_name"] == "Datadog"
    assert ddog["statements"]["ttm_end"] == committed["companies"]["DDOG"]["statements"]["ttm_end"]


CONTRACT = "RevenueFromContractWithCustomerExcludingAssessedTax"


def _revenue_under_a_new_tag(gaap: dict) -> None:
    """The contract tag from the August 2026 10-Q, as Electronic Arts changed to it."""
    rows = gaap[CONTRACT]["units"]["USD"]
    for tag, late in (("Revenues", False), (CONTRACT, True)):
        kept = [row for row in rows if (row["filed"] >= "2026-08-06") is late]
        gaap[tag] = {"units": {"USD": kept}}


def _depreciation_and_amortisation_apart(gaap: dict) -> None:
    """No combined line, as IBM files them."""
    gaap.pop("DepreciationDepletionAndAmortization")
    rows = gaap.pop("DepreciationAndAmortization")["units"]["USD"]
    shares = {"Depreciation": 0.75, "AmortizationOfIntangibleAssets": 0.25}
    for tag, share in shares.items():
        part = [{**row, "val": row["val"] * share} for row in rows]
        gaap[tag] = {"units": {"USD": part}}


@pytest.mark.parametrize(
    "key, retag, tag",
    [
        ("revenue", _revenue_under_a_new_tag, f"Revenues then {CONTRACT}"),
        (
            "da",
            _depreciation_and_amortisation_apart,
            "Depreciation + AmortizationOfIntangibleAssets",
        ),
    ],
)
def test_a_line_read_from_two_tags_shows_its_sum_and_links_to_each(
    ddog, ddog_payload, committed, key, retag, tag
):
    """The page gave the total and no sum under it, and its one link to the raw
    facts ended in "Depreciation + AmortizationOfIntangibleAssets.json"."""
    payload = copy.deepcopy(ddog_payload)
    retag(payload["facts"]["us-gaap"])

    def line(company: dict) -> dict:
        return next(row for row in company["statements"]["lines"] if row["key"] == key)

    def sums(row: dict) -> list:
        return [
            [p["start"], p["end"], p["value"]]
            + [operand["value"] for operand in p.get("operands", [])]
            for p in row["periods"]
        ]

    moved = line(_value(payload, committed))
    assert moved["tag"] == tag
    assert sums(moved) == sums(line(ddog)) != []
    served = "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/"
    names = re.split(r" \+ | then ", tag)
    assert moved["raw_urls"] == {name: f"{served}{name}.json" for name in names}


def test_the_statement_shows_net_income_to_common_where_the_two_differ(
    ddog, ddog_payload, committed
):
    """A P/E and an EPS are struck on it, so the page has to give it."""
    payload = copy.deepcopy(ddog_payload)
    gaap = payload["facts"]["us-gaap"]
    common = "NetIncomeLossAvailableToCommonStockholdersBasic"
    gaap[common] = copy.deepcopy(gaap["NetIncomeLoss"])
    for tag in (common, "EarningsPerShareDiluted"):
        for rows in gaap[tag]["units"].values():
            for row in rows:
                row["val"] *= 0.6
    lines = _value(payload, committed)["statements"]["lines"]
    keys = [line["key"] for line in lines]
    at = keys.index("net_income")
    assert keys[at + 1] == "net_income_to_common"
    whole, part = lines[at], lines[at + 1]
    assert part["label"] == "Net income to common"
    assert part["value"] == pytest.approx(0.6 * whole["value"], abs=0.01)
    assert (part["source"], part["tag"]) == ("filing", common)
    assert len(part["periods"]) == len(whole["periods"]) > 0
    # Datadog has nothing ahead of its common holders, and no line to say so.
    assert "net_income_to_common" not in [
        line["key"] for line in ddog["statements"]["lines"]
    ]


def _beta_source(company: dict) -> str:
    rows = company["wacc"]["rows"]
    return next(r["source"] for r in rows if r["label"] == "Levered beta")


@pytest.mark.parametrize("typed", [{"ticker": "DDOG", "name": "Datadog"}, {}])
def test_a_company_the_page_values_is_not_its_own_peer(ddog_payload, committed, typed):
    """Datadog, uploaded at the page's own price, was worth $34.06 a share at a
    12.1% cost of capital under a page that had it at $31.89 and 13.0%: its own
    beta was one of the four pooled for it. The file says whose it is, whether
    or not the reader types a ticker.
    """
    upload_of, page = _value(ddog_payload, committed, **typed), committed["companies"]
    assert "median of 3 peer unlevered betas (CRWD, MDB, ZS)" in _beta_source(upload_of)
    assert upload_of["wacc"]["wacc"] == page["DDOG"]["wacc"]["wacc"]
    assert upload_of["dcf"]["per_share"] == page["DDOG"]["dcf"]["per_share"]


def test_an_upload_is_valued_on_the_four_software_betas(committed):
    """No price history comes with an upload, so its beta is the page's four
    software companies' unlevered betas, relevered at its own leverage."""
    file = showcase.FIXTURES / "companyfacts_DIS.json"
    disney = _value(json.loads(file.read_text(encoding="utf-8")), committed, 105.80)
    rows = {r["label"]: r for r in disney["wacc"]["rows"]}
    four = ", ".join(showcase.SOFTWARE)
    assert f"median of 4 peer unlevered betas ({four})" in _beta_source(disney)
    # The source names the slope each peer was unlevered from, in one clause.
    assert rows["Unlevered beta"]["source"].startswith("Hamada on each peer's raw OLS slope at its own D/E")
    assert rows["Risk-free rate"]["value"] == pytest.approx(committed["meta"]["risk_free"])
    assert "Regression R-squared" not in rows


def test_an_upload_is_valued_through_to_a_price_per_share(ddog):
    assert ddog["valued"] is True
    assert ddog["upload"] is True
    dcf = ddog["dcf"]
    assert "refused" not in dcf
    assert dcf["per_share"][dcf["headline"]] > 0
    assert ddog["sensitivity"]["growth"]["values"]
    assert ddog["price"]["close"] == pytest.approx(225.27)
    assert ddog["bridge"]["enterprise_value"] > 0
    assert "comps" not in ddog


def test_the_football_field_leaves_out_a_trading_range_it_was_not_given(ddog, ddog_payload, committed):
    labels = [r["label"] for r in ddog["football"]["rows"]]
    assert labels and not any(l.startswith("52-week") for l in labels)
    ranged = _value(ddog_payload, committed, trading_range=(102.61, 288.15))
    first = ranged["football"]["rows"][0]
    assert first["label"] == "52-week trading range"
    assert (first["low"], first["high"]) == (pytest.approx(102.61), pytest.approx(288.15))


def test_valuation_rows_start_at_the_comps_without_a_trading_range():
    rows, how = valuation_rows(None)
    assert rows == [] and how == ""


def test_a_bar_stops_at_zero_and_says_so():
    """SBA Communications' grid runs from -$37.23 to $8.91, and its bar ran from
    $2.11, the lowest cell above zero, under "DCF bands span the sensitivity
    grids". A comps bar with one end below zero was not drawn at all.
    """
    dcf = SimpleNamespace(per_share_gordon=-20.82, per_share_exit=None)
    grid = pd.DataFrame([[-37.23, 2.11], [-20.82, 8.91]])
    implied = pd.DataFrame(
        {"Implied price low": [-17.50, -9.0], "Implied price high": [13.50, -2.0]},
        index=["EV/Revenue", "EV/EBITDA"],
    )
    comps = SimpleNamespace(implied=implied)
    rows, how = valuation_rows(None, dcf, comps, growth_grid=grid)
    assert [(r.label, r.low, r.high) for r in rows] == [
        ("Comps: EV/Revenue", 0.0, 13.50),
        ("DCF: Gordon growth", 0.0, 8.91),
    ]
    assert how == (
        " DCF bands span the sensitivity grids. A bar stops at zero, since a share is "
        "worth nothing at worst."
    )
    _, how = valuation_rows(None, dcf, growth_grid=grid.abs())
    assert how == " DCF bands span the sensitivity grids."


def test_a_file_that_is_not_companyfacts_is_refused_with_a_reason(committed):
    with pytest.raises(TechvalError, match="companyfacts"):
        _value({"cik": 1, "entityName": "Nothing Inc."}, committed)
    with pytest.raises(TechvalError, match="companyfacts"):
        _value(["not", "a", "mapping"], committed)


@pytest.mark.parametrize("price", [0, -5, float("nan"), float("inf")])
def test_a_price_has_to_be_a_positive_number(ddog_payload, committed, price):
    with pytest.raises(TechvalError, match="price"):
        _value(ddog_payload, committed, price=price)


def test_an_upload_without_a_ticker_is_named_from_its_filing(ddog_payload, committed):
    out = _value(ddog_payload, committed)
    st = out["statements"]
    assert st["ticker"] == "CIK1561550"
    assert st["short_name"] == "Datadog"


def test_the_upload_path_needs_none_of_the_heavy_dependencies():
    """Pyodide carries numpy, pandas, pydantic and pyyaml; the page loads only
    those, so importing the upload path must not reach for anything else."""
    blocked = ("sklearn", "matplotlib", "lxml", "typer", "rich", "joblib", "scipy")
    code = (
        "import sys\n"
        f"for m in {blocked!r}: sys.modules[m] = None\n"
        "import techval.upload\n"
    )
    src = Path(__file__).resolve().parents[1] / "src"
    env = {**os.environ, "PYTHONPATH": str(src)}
    result = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, env=env)
    assert result.returncode == 0, result.stderr


def _rename_units(node, old: str, new: str):
    if isinstance(node, dict):
        return {(new if k == old else k): _rename_units(v, old, new) for k, v in node.items()}
    if isinstance(node, list):
        return [_rename_units(v, old, new) for v in node]
    return node


def test_a_filer_reporting_in_another_currency_is_refused_not_valued_as_dollars(ddog_payload, committed):
    """The engine reads a concept's only unit when it has no USD one, so a filer
    that reports in yuan was valued as if its yuan were dollars, against a
    dollar price, under a page that says USD millions."""
    yuan = _rename_units(ddog_payload, "USD", "CNY")
    with pytest.raises(TechvalError, match="CNY"):
        _value(yuan, committed)


def test_an_ifrs_file_is_named_as_ifrs(committed):
    payload = {"cik": 1, "entityName": "Abroad plc", "facts": {"ifrs-full": {"Revenue": {}}}}
    with pytest.raises(TechvalError, match="IFRS"):
        _value(payload, committed)


def test_an_empty_facts_file_is_refused_in_a_plain_sentence(committed):
    with pytest.raises(TechvalError) as err:
        _value({"cik": 1, "entityName": "Nothing Inc.", "facts": {"us-gaap": {}}}, committed)
    assert str(err.value).startswith("That file is not a companyfacts file")


@pytest.mark.parametrize("damage", [
    lambda p: p.update(cik=None),
    lambda p: p.update(cik="abc"),
    lambda p: p.update(entityName=None),
    lambda p: p["facts"]["us-gaap"].update(Revenues=["not", "a", "concept"]),
    lambda p: p["facts"]["us-gaap"][next(iter(p["facts"]["us-gaap"]))].update(units=["USD"]),
])
def test_a_damaged_file_is_refused_rather_than_raising_a_traceback(ddog_payload, committed, damage):
    payload = json.loads(json.dumps(ddog_payload))
    damage(payload)
    try:
        _value(payload, committed)
    except TechvalError:
        pass


@pytest.mark.parametrize("registered, shown", [
    ("Datadog, Inc.", "Datadog"),
    ("WALT DISNEY CO/", "Walt Disney"),
    ("MERCK & CO., INC.", "Merck & Co"),
    ("WELLS FARGO & COMPANY/MN", "Wells Fargo & Company"),
    ("CROWDSTRIKE HOLDINGS, INC.", "Crowdstrike"),
    ("T-MOBILE US, INC.", "T-Mobile US"),
    ("VERIZON COMMUNICATIONS INC", "Verizon Communications"),
])
def test_a_registered_name_is_shortened_the_way_a_reader_would_say_it(registered, shown):
    assert upload.short_name(registered) == shown


def test_shortening_a_pathological_name_is_quick():
    import time

    start = time.perf_counter()
    upload.short_name("A" + " " * 16000 + "INC")
    assert time.perf_counter() - start < 0.5
