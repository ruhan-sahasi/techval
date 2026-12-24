"""Weighted share counts filed in the wrong unit.

XBRL states a count in shares. A filing with its scale set wrong states it in
thousands, or a thousand or a million times over, and a trailing average that
meets one mixes units further apart than any split leaves them. The filing also
states the income and the earnings per share that go with the count, so it can
be checked against itself. The figures here are as filed.
"""

from __future__ import annotations

from datetime import date

import pytest

from conftest import load_payload
from techval import tags
from techval.edgar import CompanyFacts
from techval.financials import build_financials

# One filing each: form, date filed, and per period the diluted count, the
# income to common in dollars, and the earnings per share.
DISH = [
    ("10-K", "2016-02-18", [
        ("2014-01-01", "2014-12-31", 462_927, 944_693_000, 2.04),
        ("2015-01-01", "2015-12-31", 464_697, 747_092_000, 1.61),
    ]),
    ("10-Q", "2016-07-21", [
        ("2015-01-01", "2015-06-30", 464_400, 675_908_000, 1.46),
        ("2016-01-01", "2016-06-30", 465_429, 799_754_000, 1.72),
    ]),
    ("10-K", "2017-02-22", [
        ("2015-01-01", "2015-12-31", 464_697_000, 747_092_000, 1.61),
        ("2016-01-01", "2016-12-31", 484_162_000, 1_449_853_000, 3.05),
    ]),
]
BRIGHTVIEW = [
    ("10-K", "2021-11-17", [
        ("2019-10-01", "2020-09-30", 103_670_000, -41_600_000, -0.40),
        ("2020-10-01", "2021-09-30", 105_690_000, 46_300_000, 0.44),
    ]),
    ("10-Q", "2022-05-05", [
        ("2020-10-01", "2021-03-31", 105_165_000_000_000, -5_700_000, -0.05),
        ("2021-10-01", "2022-03-31", 102_705_000_000_000, -12_100_000, -0.12),
    ]),
]
# Nothing was earned per share in the first half of 2011, so nothing checks it.
ZYNGA = [
    ("10-Q", "2012-07-30", [
        ("2011-01-01", "2011-06-30", 260_414, 0, 0.0),
        ("2012-01-01", "2012-06-30", 718_554, -108_162_000, -0.15),
    ]),
    ("10-K", "2013-02-25", [
        ("2011-01-01", "2011-12-31", 288_599_000, -404_316_000, -1.40),
        ("2012-01-01", "2012-12-31", 741_177_000, -209_448_000, -0.28),
    ]),
]
# Here it is the income that is in thousands, and the count that is right.
GROUPON = [
    ("10-K", "2012-03-30", [
        ("2010-01-01", "2010-12-31", 342_698_772, -456_320, -1.33),
        ("2011-01-01", "2011-12-31", 362_261_324, -373_494, -1.03),
    ]),
    ("10-Q", "2012-05-15", [
        ("2011-01-01", "2011-03-31", 307_849_412, -146_480_000, -0.48),
        ("2012-01-01", "2012-03-31", 644_097_375, -11_695_000, -0.02),
    ]),
]
# A thousand shares, all held by its parent, until it was listed in 2015.
FIRST_DATA = [
    ("10-K", "2016-02-25", [
        ("2014-01-01", "2014-12-31", 1_000, -458_000_000, -458_000.0),
        ("2015-01-01", "2015-12-31", 192_263_793, -1_481_000_000, -7.70),
    ]),
]


def _filer(filings) -> CompanyFacts:
    concepts = (
        (tags.DILUTED_SHARES[0], "shares"),
        ("NetIncomeLoss", "USD"),
        ("EarningsPerShareDiluted", "USD/shares"),
    )
    rows: dict[str, list[dict]] = {tag: [] for tag, _ in concepts}
    for form, filed, periods in filings:
        source = {"form": form, "filed": filed, "accn": f"{form} {filed}"}
        for start, end, *figures in periods:
            for (tag, _), value in zip(concepts, figures):
                rows[tag].append({"start": start, "end": end, "val": value, **source})
    us_gaap = {tag: {"units": {unit: rows[tag]}} for tag, unit in concepts}
    return CompanyFacts({"cik": 1, "facts": {"us-gaap": us_gaap}}, "X")


def _trailing(facts: CompanyFacts, as_of: date) -> float:
    value, _ = facts.resolve_ttm(
        "diluted shares", tags.DILUTED_SHARES, as_of, kind="average"
    )
    return value / 1e6


@pytest.mark.parametrize(
    ("filings", "as_of", "count"),
    [
        pytest.param(DISH, date(2016, 6, 30), 465.208, id="DISH, too small"),
        pytest.param(BRIGHTVIEW, date(2022, 3, 31), 104.463, id="BrightView, too big"),
        pytest.param(ZYNGA, date(2012, 6, 30), 516.340, id="Zynga, unchecked"),
    ],
)
def test_a_count_filed_in_the_wrong_unit_is_read_in_shares(filings, as_of, count):
    """BrightView's trailing count came to 51 trillion shares at March 2022."""
    facts = _filer(filings)
    assert _trailing(facts, as_of) == pytest.approx(count, abs=0.001)
    assert facts.split_note() is None


def test_a_wrong_unit_is_seen_before_the_filer_puts_it_right():
    """Counts in the right unit are the yardstick whenever they were filed.

    A unit is not information, so the knowledge date does not hide it.
    """
    facts = _filer(DISH).as_of(date(2016, 3, 1))
    assert _trailing(facts, date(2015, 12, 31)) == pytest.approx(464.697)


@pytest.mark.parametrize(
    ("filings", "as_of", "count"),
    [
        pytest.param(GROUPON, date(2011, 12, 31), 362.261324, id="Groupon"),
        pytest.param(FIRST_DATA, date(2014, 12, 31), 0.001, id="First Data"),
    ],
)
def test_a_count_in_shares_is_left_as_filed(filings, as_of, count):
    """Groupon's income is what is out by a thousand; First Data's count is right."""
    assert _trailing(_filer(filings), as_of) == pytest.approx(count)


def test_a_statement_says_which_filing_gave_its_counts_in_the_wrong_unit():
    payload = load_payload("DDOG")
    known = build_financials("DDOG", facts=CompanyFacts(payload, "DDOG"))
    wrong = load_payload("DDOG")
    for tag in (tags.DILUTED_SHARES[0], tags.BASIC_SHARES[0]):
        for row in wrong["facts"]["us-gaap"][tag]["units"]["shares"]:
            if row["filed"] == "2026-08-06":
                row["val"] = row["val"] // 1000
    fin = build_financials("DDOG", facts=CompanyFacts(wrong, "DDOG"))
    assert fin.diluted_shares == pytest.approx(known.diluted_shares, rel=1e-5)
    assert fin.basic_shares == pytest.approx(known.basic_shares, rel=1e-5)
    assert [w for w in fin.warnings if w not in known.warnings] == [
        "Share counts: the 10-Q filed 2026-08-06 gives them 1,000 times too small, "
        "going by the income and earnings per share beside them. They were put in "
        "shares before any period was aggregated."
    ]
