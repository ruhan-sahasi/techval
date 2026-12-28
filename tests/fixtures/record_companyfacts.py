"""Bring the committed companyfacts payloads up to what techval reads.

    TECHVAL_SEC_EMAIL=you@example.com python tests/fixtures/record_companyfacts.py

Each ``companyfacts_<ticker>.json`` is an SEC payload cut to the us-gaap concepts
the ladders in ``techval.tags`` name, and to facts ending in 2023 or later. A
ladder that gains a concept leaves the payloads behind it, and the tests and the
page then read a figure that the same filings give the command line differently:
Verizon's payload had no capital expenditure, which is 17,268mm, and Disney's no
capitalised interest, which is 322mm.

This adds the concepts a payload lacks and changes nothing it has. No fact filed
after the day the payload was retrieved is taken, so it can be run on any later
download. ``tests/test_tags.py`` asks that a payload carry every concept the
census finds its filer using.
"""

from __future__ import annotations

import json
from pathlib import Path

# Beside this file, and the first to put this tree's src on the path.
from record_tag_census import ladders

from techval.edgar import EdgarClient

HERE = Path(__file__).parent
TICKERS = ("CRWD", "DDOG", "DIS", "MDB", "VZ", "ZS")
EARLIEST_END = "2023-01-01"


def top_up(payload: dict, filed: dict) -> list[str]:
    """Add the concepts ``payload`` lacks from the whole download, and name them."""
    kept = payload["facts"]["us-gaap"]
    retrieved = payload["_techval_fixture"]["retrieved"]
    added = []
    for concept in sorted({c for group in ladders().values() for c in group}):
        source = filed["facts"]["us-gaap"].get(concept)
        if concept in kept or source is None:
            continue
        units = {}
        for unit, rows in source["units"].items():
            rows = [
                row
                for row in rows
                if row["end"] >= EARLIEST_END and row["filed"] <= retrieved
            ]
            if rows:
                units[unit] = rows
        if units:
            kept[concept] = {**source, "units": units}
            added.append(concept)
    return added


def main() -> None:
    client = EdgarClient()
    for ticker in TICKERS:
        path = HERE / f"companyfacts_{ticker}.json"
        text = path.read_text(encoding="utf-8")
        payload = json.loads(text)
        added = top_up(payload, client.company_facts(ticker).raw)
        # In the layout it has, so that a diff shows what was added.
        layout = {"indent": 1} if text.startswith("{\n") else {"separators": (",", ":")}
        end = "\n" if text.endswith("\n") else ""
        path.write_text(json.dumps(payload, **layout) + end, encoding="utf-8")
        print(f"{ticker}: {', '.join(added) or 'nothing to add'}")


if __name__ == "__main__":
    main()
