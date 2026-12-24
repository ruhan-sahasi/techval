"""CompanyFacts.facts, read once per tag and never shared mutably."""

from __future__ import annotations

from datetime import date

import pytest

from techval import tags
from techval.edgar import CompanyFacts
from techval.errors import MissingDataError

from conftest import facts_payload, load_payload

PAYLOAD = load_payload("DDOG")
TAG = "RevenueFromContractWithCustomerExcludingAssessedTax"


def test_asking_twice_gives_the_same_facts_and_a_fresh_list():
    facts = CompanyFacts(PAYLOAD, "DDOG")
    first = facts.facts(TAG)
    assert first and facts.facts(TAG) == first
    first.clear()
    # A caller that sorts or filters the list it was handed cannot change the next answer.
    assert facts.facts(TAG) and facts.facts(TAG) is not facts.facts(TAG)


def test_a_knowledge_date_still_drops_what_was_filed_later():
    full = CompanyFacts(PAYLOAD, "DDOG").facts(TAG)
    dated = CompanyFacts(PAYLOAD, "DDOG", knowledge_date=date(2024, 1, 1)).facts(TAG)
    assert dated and len(dated) < len(full)
    assert all(f.filed <= date(2024, 1, 1) for f in dated)


def test_an_unknown_tag_is_an_empty_list_every_time():
    facts = CompanyFacts(PAYLOAD, "DDOG")
    assert facts.facts("NoSuchTag") == [] and facts.facts("NoSuchTag") == []


def test_the_duration_series_follows_a_filer_that_changed_revenue_tags():
    """Nvidia's shape: the first tag on the ladder retired, the live one further down.

    Read from the first tag with any facts at all, every period stops in 2022,
    so the latest annual revenue a segment note falls back to is years stale and
    the consolidated total for a recent period is not found.
    """
    facts = CompanyFacts(
        facts_payload(
            {
                "RevenueFromContractWithCustomerExcludingAssessedTax": [("2021-02-01", "2022-01-30", 26.9e9)],
                "Revenues": [("2025-01-27", "2026-01-25", 130.5e9)],
            }
        ),
        "NVDA",
    )
    tag, series, _ = facts.resolve_duration_series(tags.REVENUE)
    assert tag == "Revenues"
    assert max(f.end for f in series) == date(2026, 1, 25)


def test_two_tags_running_to_the_same_end_keep_the_ladders_order():
    facts = CompanyFacts(
        facts_payload(
            {
                "RevenueFromContractWithCustomerExcludingAssessedTax": [("2025-01-01", "2025-12-31", 90.0)],
                "Revenues": [("2025-01-01", "2025-12-31", 100.0)],
            }
        ),
        "X",
    )
    tag, _, _ = facts.resolve_duration_series(tags.REVENUE)
    assert tag == "RevenueFromContractWithCustomerExcludingAssessedTax"


def test_a_misdated_year_leaves_no_negative_half():
    """DISH filed its first quarter of 2011 a second time, dated as the year.

    Less the first half that year left minus 3,590mm for the second, and revenue
    of 3,563mm over the twelve months to June 2012. The second half's quarters
    are filed too, and with the first half of 2012 they make 14,388mm.
    """
    facts = CompanyFacts(
        facts_payload(
            {
                "SalesRevenueNet": [
                    ("2011-01-01", "2011-06-30", 6_814.29e6),
                    ("2011-07-01", "2011-09-30", 3_602.65e6),
                    ("2011-10-01", "2011-12-31", 3_631.45e6),
                    ("2011-01-01", "2011-12-31", 3_224.13e6),
                    ("2012-01-01", "2012-06-30", 7_153.64e6),
                ]
            }
        ),
        "DISH",
    )
    revenue, _ = facts.resolve_ttm(
        "revenue",
        tags.REVENUE,
        date(2012, 6, 30),
        component_guard=tags.REVENUE_COMPONENT_GUARD,
    )
    assert revenue == pytest.approx(14_387.74e6)


def test_a_count_that_could_only_be_negative_is_refused():
    """BrightView's nine-month counts are filed a million times too large.

    Fiscal 2021 less its first nine months came out below zero, and so did the
    twelve months to June 2022, at minus 2.2 trillion shares. Its earnings per
    share give the unit away; here there are none to go by.
    """
    payload = facts_payload(
        {
            tags.DILUTED_SHARES[0]: [
                ("2020-10-01", "2021-06-30", 105_662_000e6),
                ("2020-10-01", "2021-09-30", 105_690_000),
                ("2021-10-01", "2022-06-30", 102_705_000e6),
            ]
        }
    )
    with pytest.raises(MissingDataError, match="diluted shares"):
        CompanyFacts(payload, "BV").resolve_ttm(
            "diluted shares", tags.DILUTED_SHARES, date(2022, 6, 30), kind="average"
        )


def test_a_losing_quarter_is_still_recovered():
    """Income runs either way, so its remainders below zero are figures."""
    payload = facts_payload(
        {
            "NetIncomeLoss": [
                ("2024-01-01", "2024-09-30", 30.0),
                ("2024-01-01", "2024-12-31", 10.0),
                ("2025-01-01", "2025-09-30", 45.0),
            ]
        }
    )
    income, _ = CompanyFacts(payload, "X").resolve_ttm(
        "net income", tags.NET_INCOME, date(2025, 9, 30)
    )
    assert income == pytest.approx(10.0 - 30.0 + 45.0)
