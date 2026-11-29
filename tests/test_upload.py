"""A company valued from an uploaded companyfacts file, as the page does it in the browser.

The showcase page runs ``techval.upload`` under Pyodide when a reader drops in
a company's companyfacts JSON and types its share price. These tests run the
same module here, on the committed fixtures, and hold it to the showcase's own
build of the same company: an upload is the same engine on less input, so
wherever the inputs agree the figures have to agree too.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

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


def test_an_upload_is_valued_on_the_four_software_betas(ddog, committed):
    """No price history comes with an upload, so its beta is the page's four
    software companies' unlevered betas, relevered at its own leverage."""
    rows = {r["label"]: r for r in ddog["wacc"]["rows"]}
    source = rows["Levered beta"]["source"]
    assert "median of 4 peer unlevered betas (" in source
    for t in showcase.SOFTWARE:
        assert t in source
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
