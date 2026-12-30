"""SEC EDGAR client and XBRL fact algebra.

Two jobs. First, fetch company facts politely: the SEC's fair-access policy asks
for a declared identity and a request rate no higher than ten per second, and it
enforces both. Second, turn the ``companyfacts`` blob into something a statement
can be built from, which is harder than it looks and is where most naive
implementations go quietly wrong.

Three traps this module exists to avoid, each observed in real filer data:

*Retired tags.* A tag that appears anywhere in a company's history keeps
appearing in ``companyfacts`` forever. CrowdStrike's ``ShortTermInvestments``
last carried a value in early 2025 and now reads zero; HubSpot's
``ConvertibleLongTermNotesPayable`` stops in 2021. Resolving a balance-sheet
concept by "first tag present" hands back a years-stale number with no warning.
Balance-sheet resolution here is therefore *as of a date*: a tag only wins if it
carries a fact at the date being asked about.

*Dimensioned facts are absent.* ``companyfacts`` publishes only undimensioned
facts. A dual-class issuer tags shares outstanding by class, so
``dei:EntityCommonStockSharesOutstanding`` simply does not exist for them --
Datadog is one. Period-end share counts cannot be relied on from this endpoint.

*Quarters are not always reported.* Q4 is never a filed period; it is the annual
figure less nine months. Snowflake tags depreciation only cumulatively, so no
discrete quarter exists at all. CrowdStrike files a year-to-date half and a
discrete Q2, leaving Q1 to be recovered by subtraction. Summing "the last four
quarterly values" finds nothing for these companies. The fact algebra below
instead derives every period it can by subtracting nested periods that share an
endpoint, then covers the trailing-twelve-month window exactly.
"""

from __future__ import annotations

import hashlib
import html
import json
import os
import re
import threading
import time
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from dataclasses import dataclass, field, replace
from datetime import date, timedelta
from fractions import Fraction
from itertools import chain, product
from math import log10
from pathlib import Path
from statistics import median
from typing import Any, Collection, Iterable, Iterator, NamedTuple, Sequence

import requests

from . import former_tickers
from .tags import (
    COST_OF_REVENUE,
    EBIT,
    EPS_DILUTED,
    GROSS_PROFIT,
    NET_INCOME,
    OPERATING_COSTS,
    REVENUE,
    REVENUE_COMPONENT_GUARD,
    Kinds,
    Renamed,
    single,
)
from .errors import DataSourceError, MissingDataError, StaleDataError
from .prose import listed, with_article

SEC_TICKERS_URL = "https://www.sec.gov/files/company_tickers.json"
SEC_FACTS_URL = "https://data.sec.gov/api/xbrl/companyfacts/CIK{cik:010d}.json"
SEC_SUBMISSIONS_URL = "https://data.sec.gov/submissions/CIK{cik:010d}.json"

# The periodic reports, annual and quarterly: what latest_filing and
# instance_facts read by default, and what proves a filer was a reporting
# company. Form D, S-1 and the rest of the registration and exempt-offering
# paperwork do not.
PERIODIC_FORMS: tuple[str, ...] = ("10-K", "10-Q")

CACHE_ROOT = Path(os.environ.get("TECHVAL_CACHE", Path.home() / ".techval" / "cache"))

# The SEC permits ten requests a second. Eight leaves headroom and still warms a
# full peer set in well under a minute.
_MAX_REQUESTS_PER_SEC = 8.0


def _user_agent() -> str:
    """SEC fair access requires a declared identity. Refuse to run without one."""
    email = os.environ.get("TECHVAL_SEC_EMAIL", "").strip()
    if not email or "@" not in email:
        raise DataSourceError(
            "TECHVAL_SEC_EMAIL is not set to a real address.\n"
            "  The SEC's fair-access policy requires every automated request to "
            "declare a contact, and blocks clients that do not.\n"
            "  Set it before running, e.g.  export TECHVAL_SEC_EMAIL=you@example.com"
        )
    return f"techval/0.1 ({email})"


class _Throttle:
    """Process-wide minimum spacing between outbound SEC requests."""

    def __init__(self, per_second: float) -> None:
        self._min_gap = 1.0 / per_second
        self._lock = threading.Lock()
        self._last = 0.0

    def wait(self) -> None:
        with self._lock:
            gap = time.monotonic() - self._last
            if gap < self._min_gap:
                time.sleep(self._min_gap - gap)
            self._last = time.monotonic()


_THROTTLE = _Throttle(_MAX_REQUESTS_PER_SEC)


# --------------------------------------------------------------------------- #
# HTTP with an on-disk cache keyed by URL
# --------------------------------------------------------------------------- #


class HttpCache:
    """Content cache keyed by request URL.

    Determinism is the point: the same ticker against the same cached filings
    must produce byte-identical valuations, so that a number in a memo can be
    reproduced later. That is why nothing expires.
    """

    def __init__(self, root: Path = CACHE_ROOT, enabled: bool = True) -> None:
        self.root = Path(root)
        self.enabled = enabled
        if enabled:
            self.root.mkdir(parents=True, exist_ok=True)

    def _path(self, url: str) -> Path:
        digest = hashlib.sha256(url.encode()).hexdigest()[:32]
        return self.root / f"{digest}.cache"

    def get(self, url: str) -> bytes | None:
        if not self.enabled:
            return None
        p = self._path(url)
        if not p.exists():
            return None
        return p.read_bytes()

    def put(self, url: str, body: bytes) -> None:
        if not self.enabled:
            return
        tmp = self._path(url).with_suffix(".tmp")
        tmp.write_bytes(body)
        tmp.replace(self._path(url))


def http_get(
    url: str,
    *,
    cache: HttpCache,
    headers: dict[str, str] | None = None,
    timeout: int = 60,
    max_retries: int = 5,
) -> bytes:
    """GET with cache, throttling and exponential backoff on 429/503."""
    cached = cache.get(url)
    if cached is not None:
        return cached

    hdrs = {"Accept-Encoding": "gzip, deflate"}
    hdrs.update(headers or {})

    delay = 1.0
    last_status: int | None = None
    for attempt in range(max_retries):
        if "sec.gov" in url:
            _THROTTLE.wait()
        try:
            resp = requests.get(url, headers=hdrs, timeout=timeout)
        except requests.RequestException as exc:
            if attempt == max_retries - 1:
                raise DataSourceError(f"network failure for {url}: {exc}") from exc
            time.sleep(delay)
            delay *= 2
            continue

        last_status = resp.status_code
        if resp.status_code == 200:
            cache.put(url, resp.content)
            return resp.content
        # 429 rate limited, 503 briefly unavailable: both are worth waiting out.
        if resp.status_code in (429, 503) and attempt < max_retries - 1:
            time.sleep(delay)
            delay *= 2
            continue
        break

    raise DataSourceError(
        f"request for {url} failed with HTTP {last_status} after {max_retries} attempts"
    )


# --------------------------------------------------------------------------- #
# Facts
# --------------------------------------------------------------------------- #


class UnitSlip(NamedTuple):
    """A filing that gave a share count in the wrong unit, put right on reading."""

    filed: date
    form: str
    # Thousandfold steps the count as filed was too large by, below zero where
    # it was too small.
    steps: int


@dataclass(frozen=True)
class Fact:
    """One XBRL fact, already reduced to what a statement needs."""

    tag: str
    val: float
    end: date
    start: date | None
    form: str
    filed: date
    unit: str
    derived_from: str | None = None
    misfiled: frozenset[UnitSlip] = frozenset()

    @property
    def is_instant(self) -> bool:
        return self.start is None

    @property
    def days(self) -> int:
        if self.start is None:
            return 0
        return (self.end - self.start).days + 1


def _d(s: str) -> date:
    y, m, dd = s.split("-")
    return date(int(y), int(m), int(dd))


# How far a count may sit from its filing's income over earnings per share, in
# powers of ten, and still be the same count. Half of one is a factor of three:
# a loss of a cent a share is rounded by up to a half, and income to common can
# differ from net income. A thousand is six times as far.
_COUNT_SLACK = 0.5


def _context(row: dict) -> tuple:
    """The filing and the period a companyfacts row belongs to."""
    return row.get("accn"), row.get("start"), row.get("end")


def _steps_out(count: float | None, implied: list[float]) -> int | None:
    """Thousandfold steps ``count`` is above the counts its filing implies.

    None where there is nothing to compare. Zero where any of them supports the
    count as filed, and where none does at any one step, which is some other
    disagreement and not a wrong unit.
    """
    if not count or not implied:
        return None
    steps = set()
    for figure in implied:
        gap = log10(abs(count) / figure)
        step = round(gap / 3)
        if abs(gap - 3 * step) < _COUNT_SLACK:
            steps.add(step)
    return steps.pop() if len(steps) == 1 else 0


def _cluster_sightings(
    seen: set[tuple[str, str, str | None, str]],
) -> list[tuple[str, str]]:
    """Collapse repeated sightings of one split into one interval each.

    Each sighting is ``(last filing in old units, first filing in new units,
    period start, period end)`` and brackets the split inside the half-open
    interval ``(older, newer]``. Sightings of the same corporate action all
    bracket the same day, so their intervals share at least that day; two real
    splits at the same ratio are separated by years and share nothing.

    Walking the sightings in order of the filing that first showed the new
    units, a cluster stays open while the running intersection is non-empty and
    closes the moment a sighting starts at or after the earliest new-units
    filing already in it.

    Returns the intersected interval ``(lo, hi)`` per cluster, and returns both
    ends rather than one because **neither end is the ex date**. The action
    happened somewhere inside ``(lo, hi]``. A filing landing in between reports
    whichever basis was current on the day it was made, so a threshold pinned to
    either end can fall on the wrong side of it, and which end is wrong differs
    by filer: Palo Alto's three-for-one bracket is eight months wide and dating
    at ``hi`` misdates three periods, CrowdStrike's four-for-one bracket is a
    year wide and dating at ``lo`` misdates five. Neither end is a fix, and the
    choice between them is a trade rather than a repair.

    ``CompanyFacts._split_factors`` therefore does not choose an end. It narrows
    this interval first, using every filing whose unit basis can be read off a
    later restatement of the same period, and only then takes ``hi``. See
    ``CompanyFacts._basis_by_filing``.

    A cluster resting on a single period is discarded. One period moving by
    exactly four could be a typo in one tagged fact; two could not.
    """
    brackets: list[tuple[str, str]] = []
    cluster: list[tuple[str, str, str | None, str]] = []
    lo = hi = ""

    def close() -> None:
        if len({(s, e) for _, _, s, e in cluster}) >= 2:
            brackets.append((lo, hi))

    for older, newer, start, end in sorted(seen):
        if cluster:
            nlo, nhi = max(lo, older), min(hi, newer)
            if nlo >= nhi:
                close()
                cluster, nlo, nhi = [], older, newer
        else:
            nlo, nhi = older, newer
        cluster.append((older, newer, start, end))
        lo, hi = nlo, nhi
    if cluster:
        close()
    return brackets


def _suffix_products(factors: Sequence[float]) -> list[float]:
    """Every cumulative basis a fact set admits, newest basis first.

    ``factors`` are the splits a filer declared, ordered oldest action first.
    A share count filed at some past date is behind today's basis by the product
    of every split that has happened *since*, which is always a suffix of that
    list: a fact set holding a four-for-one and then a ten-for-one admits
    conversion factors of 1, 10 and 40, and nothing else. Returns
    ``[f0*f1*...*fn, f1*...*fn, ..., fn, 1.0]``, so index ``j`` is the basis of
    a filing made before split ``j`` and after split ``j - 1``.
    """
    products = [1.0]
    for factor in reversed(list(factors)):
        products.append(products[-1] * factor)
    products.reverse()
    return products


def _split_name(factor: float) -> str:
    """A split in the words that declare it: 4-for-1, 3-for-2, 1-for-6 reverse."""
    shares = Fraction(factor).limit_denominator(50)
    way = "" if factor > 1 else "reverse "
    return f"{shares.numerator}-for-{shares.denominator} {way}share split"


def _snap_index(ratio: float, products: Sequence[float], tolerance: float) -> int | None:
    """Read a measured ratio as one of ``products``, or refuse it.

    Returns the index of the product the ratio matches, or ``None`` if it
    matches none of them. The tolerance is relative, so a large product is
    allowed a proportionally larger absolute error: counts reported in
    thousands make a genuine six-for-one arrive as 5.998, while an ordinary
    restatement of 200,000 shares on 578 million arrives as 0.9997 and must not
    be read as anything. Refusing is the point of the function.
    """
    for index, product in enumerate(products):
        if abs(ratio - product) <= tolerance * product:
            return index
    return None


# The method of a figure its filer reports only annually, read for a year that
# ended before the balance sheet date.
_EARLIER_YEAR = "latest filed fiscal year, not trailing twelve months"


@dataclass
class Provenance:
    """Where a single reported figure came from.

    Carried alongside every line item so that any number in the output can be
    walked back to the tag, the filing and the arithmetic that produced it.
    """

    concept: str
    tag: str | None
    method: str
    periods: list[str] = field(default_factory=list)
    forms: list[str] = field(default_factory=list)
    filed: str | None = None
    note: str | None = None
    tags_tried: list[str] = field(default_factory=list)
    misfiled: frozenset[UnitSlip] = frozenset()

    @property
    def is_earlier_year(self) -> bool:
        """Whether this is a fiscal year standing in for the trailing one."""
        return self.method == _EARLIER_YEAR

    def as_row(self) -> dict[str, str]:
        return {
            "concept": self.concept,
            "tag": self.tag or "-",
            "method": self.method,
            "period": ", ".join(self.periods) if self.periods else "-",
            "form": ", ".join(sorted(set(self.forms))) if self.forms else "-",
            "filed": self.filed or "-",
            "note": self.note or "",
        }


# What a resolver says when no tag in its ladder appears in the filer's facts at
# all, as against tags that appear and carry nothing usable for the period.
_NO_TAG_IN_FACTS = "no us-gaap tag in the ladder appears in this filer's company facts"


class CompanyFacts:
    """The ``companyfacts`` payload for one filer, indexed for lookup."""

    def __init__(
        self,
        payload: dict[str, Any],
        ticker: str,
        knowledge_date: date | None = None,
    ) -> None:
        """``knowledge_date`` pins the run to what was filed by that date.

        Every fact filed later is discarded, so a valuation dated in the past uses
        only information that existed then. Without it a historical run silently
        reads restatements, later comparatives and split adjustments that nobody
        could have seen, and any backtest built on that measures hindsight rather
        than the model.
        """
        self.raw = payload
        self.ticker = ticker.upper()
        self.entity_name: str = payload.get("entityName", ticker)
        self.cik: int = int(payload.get("cik", 0))
        self._gaap: dict[str, Any] = payload.get("facts", {}).get("us-gaap", {})
        self._dei: dict[str, Any] = payload.get("facts", {}).get("dei", {})
        self._splits: list[tuple[date, float]] | None = None
        self._brackets: list[tuple[str, str, float]] | None = None
        self._basis: dict[str, float] | None = None
        self._facts: dict[tuple[str, date | None], list[Fact]] = {}
        # Each tag's rows with their dates parsed, shared by every view as_of
        # hands out, since parsing is the same whatever the knowledge date.
        self._parsed: dict[str, tuple[str, list[tuple]] | None] = {}
        # The share counts put in shares, by tag, shared for the same reason.
        self._counts: dict[str, list[dict]] = {}
        self.knowledge_date = knowledge_date

    def as_of(self, knowledge_date: date | None) -> "CompanyFacts":
        """The same filer as knowable on another date, sharing the parsed rows.

        Equivalent to ``CompanyFacts(self.raw, ticker, knowledge_date=...)`` and
        cheaper: a panel that pins one payload to every filing date parses each
        fact's dates once instead of once per date.
        """
        view = CompanyFacts(self.raw, self.ticker, knowledge_date=knowledge_date)
        view._parsed = self._parsed
        view._counts = self._counts
        return view

    # -- raw tag access ---------------------------------------------------- #

    def has(self, tag: str) -> bool:
        return tag in self._gaap or tag in self._dei

    def _units(self, tag: str) -> tuple[str, list[dict]] | None:
        node = self._gaap.get(tag) or self._dei.get(tag)
        if not node:
            return None
        units = node.get("units", {})
        for preferred in ("USD", "shares", "USD/shares", "pure"):
            if preferred in units:
                if preferred == "shares" and tag in self._SHARE_COUNT_TAGS:
                    return preferred, self._share_counts()[tag]
                return preferred, units[preferred]
        if not units:
            return None
        first = next(iter(units))
        return first, units[first]

    # -- share counts in the wrong unit ------------------------------------ #

    def _share_counts(self) -> dict[str, list[dict]]:
        """Every weighted share count by tag, those in the wrong unit put in shares.

        XBRL states a count in shares, and some filings state it in thousands or
        millions, or as many times over. A filing shows that itself, since the
        income and the earnings per share it reports for a period make the
        count. One that misses them as filed and meets them at a power of a
        thousand is moved there, provided that also brings it nearer the
        filer's sound counts: the figure in the wrong unit can as well be the
        income, as in Groupon's first 10-K. A count filed with nothing to check
        it against goes the way of the rest of its filing.

        A unit is not information, so like a split this is not knowledge dated.
        """
        if self._counts:
            return self._counts
        implied = self._implied_counts()
        judged = {
            tag: [
                (row, _steps_out(row.get("val"), implied.get(_context(row), [])))
                for row in self._gaap.get(tag, {}).get("units", {}).get("shares", [])
            ]
            for tag in self._SHARE_COUNT_TAGS
        }
        sound: list[float] = []
        by_filing: dict[str | None, set[int]] = {}
        for row, steps in chain.from_iterable(judged.values()):
            if steps is not None:
                by_filing.setdefault(row.get("accn"), set()).add(steps)
            if steps == 0:
                sound.append(log10(abs(row["val"])))
        usual = median(sound) if sound else None

        def in_shares(row: dict, steps: int | None) -> dict:
            if steps is None:
                rest = by_filing.get(row.get("accn"), set())
                steps = min(rest) if len(rest) == 1 else 0
            if not steps or not row.get("val") or usual is None:
                return row
            size = log10(abs(row["val"]))
            if abs(size - 3 * steps - usual) >= abs(size - usual):
                return row
            return {**row, "val": row["val"] * 1000.0**-steps, "steps_out": steps}

        for tag, rows in judged.items():
            self._counts[tag] = [in_shares(row, steps) for row, steps in rows]
        return self._counts

    def _implied_counts(self) -> dict[tuple, list[float]]:
        """Income over earnings per share, for each period of each filing."""

        def by_context(ladder: Iterable[str], unit: str) -> dict[tuple, list[float]]:
            found: dict[tuple, list[float]] = {}
            for tag in ladder:
                for row in self._gaap.get(tag, {}).get("units", {}).get(unit, []):
                    if row.get("val"):
                        found.setdefault(_context(row), []).append(abs(row["val"]))
            return found

        income = by_context(NET_INCOME, "USD")
        per_share = by_context(EPS_DILUTED, "USD/shares")
        return {
            context: [i / e for i in income[context] for e in figures]
            for context, figures in per_share.items()
            if context in income
        }

    # -- stock splits ------------------------------------------------------ #

    # Ratios a board actually declares: any whole number of shares for one, one
    # for any whole number, and the two halves in use. A restatement moves a
    # number by a few percent; a split moves it by exactly one of these. They
    # stop at fifty, past which neighbours sit too close for the half per cent a
    # match allows, and well short of the thousand that is a count refiled in
    # the right unit.
    _SPLIT_RATIOS = (
        1.5,
        2.5,
        *(float(n) for n in range(2, 51)),
        *(1.0 / n for n in range(2, 51)),
    )

    # The weighted-average share tags, which are the only ones detection reads.
    # A share count is a large number restated by tenths of a percent at most, so
    # a split stands out from a restatement by three orders of magnitude. Diluted
    # earnings per share moves by the same ratio and is tempting for the same
    # reason, but it is reported to two decimals: a quarterly loss of 17 cents
    # restated from 19 carries a 12 percent rounding error, which is wider than
    # some declared ratios are apart. Per-share figures are adjusted, never read.
    _SHARE_COUNT_TAGS = (
        "WeightedAverageNumberOfDilutedSharesOutstanding",
        "WeightedAverageNumberOfSharesOutstandingBasic",
        "WeightedAverageNumberOfSharesOutstanding",
        "WeightedAverageNumberOfShareOutstandingBasicAndDiluted",
    )

    # How far a measured ratio may sit from a declared split product and still be
    # read as that product. One percent is wide enough for counts rounded to
    # thousands, which turn a six-for-one into 5.998 and a three-for-one into
    # 3.001, and far too tight for an ordinary restatement: the largest across
    # these filers is 0.9997, which is thirty times inside the band of 1.0 and so
    # reads as "no change of basis", which is what it is.
    _BASIS_TOLERANCE = 0.01

    def _share_versions(self) -> Iterator[list[dict]]:
        """Every fiscal period a weighted-average share tag reports, versions in filing order.

        One period is reported many times: when it is filed, again as the
        prior-year comparative in each of the next year's reports, again in an
        amendment. Those repeats are the entire evidence base for both split
        detection and the basis map, because the ratio between two versions of
        one period is the only thing in ``companyfacts`` that measures a change
        of units directly.

        Keyed on the period rather than on the tag, since diluted and basic
        shares report the same quarter and counting observations would let one
        period clear a safeguard meant to require two.
        """
        for tag in self._SHARE_COUNT_TAGS:
            found = self._units(tag)
            if not found:
                continue
            groups: dict[tuple[str | None, str], list[dict]] = {}
            for row in found[1]:
                if row.get("val") in (None, 0):
                    continue
                if not row.get("end") or not row.get("filed"):
                    continue
                groups.setdefault((row.get("start"), row["end"]), []).append(row)
            for versions in groups.values():
                versions.sort(key=lambda r: r["filed"])
                yield versions

    def _split_brackets(self) -> list[tuple[str, str, float]]:
        """Each detected split, as ``(lo, hi, factor)``: the action lies in ``(lo, hi]``.

        Detection needs no external data. Where one period carries two filed
        values whose ratio is within half a percent of a ratio a board would
        actually declare, that is a split. Ordinary restatements are excluded by
        the tightness of that test.

        **One split is seen many times, and counting the sightings compounds the
        adjustment.** A quarterly report shows the current period and its
        prior-year comparative and nothing else, so a single four-for-one split
        is first reflected in one period at the next 10-Q, in two more periods
        at the one after that, and in more again at the 10-K. Treating each of
        those filings as its own corporate action multiplies the factor by four
        once per filing. Nvidia is the case that shows the damage: three filings
        first-restate periods across the 2021 four-for-one and three more across
        the 2024 ten-for-one, so a naive count applies 4 cubed times 10 cubed,
        and the diluted share count comes out at 2.5 trillion against a true
        24.9 billion.

        What each sighting actually pins down is an interval. A period whose
        value moves between a filing on A and the next filing on B says the
        split took effect somewhere in (A, B]. Every sighting of the same split
        brackets the same date, so their intervals intersect, and two genuinely
        separate splits at the same ratio are years apart and cannot. Sightings
        of one ratio are therefore clustered by intersecting interval, and each
        cluster is one split, still carrying both ends of its interval.

        Ordered oldest action first, by the end of the interval and then its
        start, which is the order ``_suffix_products`` assumes.
        """
        if self._brackets is not None:
            return self._brackets

        # ratio -> sightings of (last filing in old units, first in new units,
        # the period that moved).
        sightings: dict[float, set[tuple[str, str, str | None, str]]] = {}
        for versions in self._share_versions():
            for older, newer in zip(versions, versions[1:]):
                ratio = float(newer["val"]) / float(older["val"])
                for nice in self._SPLIT_RATIOS:
                    if abs(ratio - nice) < 0.005 * nice:
                        sightings.setdefault(nice, set()).add(
                            (
                                older["filed"],
                                newer["filed"],
                                newer.get("start"),
                                newer["end"],
                            )
                        )
                        break

        out: list[tuple[str, str, float]] = []
        for factor, seen in sightings.items():
            out.extend((lo, hi, factor) for lo, hi in _cluster_sightings(seen))
        self._brackets = sorted(out, key=lambda b: (b[1], b[0]))
        return self._brackets

    def _basis_by_filing(self) -> dict[str, float]:
        """What unit each filing date's share counts are quoted in.

        This is the answer to the question a date threshold only guesses at, and
        it is read off the filer rather than decided. **Every share count in one
        report is on one basis**, because a financial statement is internally
        consistent by construction. So the unit does not need to be settled per
        period at all: settle it once per filing date and every period that
        filing touches inherits it, including the ones no later report ever
        repeats.

        The evidence is a ratio. Where two filings both report period P, the
        ratio of the later value to the earlier one is exactly how far the
        earlier filing's basis sits behind the later one's, and it needs no ex
        date and no vendor calendar. Snapped to a product of the splits this
        filer declared, it is either 1, meaning the two filings share a basis, or
        a declared product, meaning a split fell between them. A ratio that snaps
        to nothing is an ordinary restatement and is discarded as evidence.

        Those ratios chain. The newest filing in the fact set is on the newest
        basis by definition, so it anchors at 1, and each earlier filing takes
        its basis from a later one it shares a period with. Where several periods
        link the same filing the votes are counted and the majority wins, since a
        single mistagged fact should not move a whole report.

        A filing that no later report ever restates gets the date-threshold
        guess, which is the old behaviour and is sound where it is used: those
        are the most recent filings in the set, and a split that has not been
        detected yet cannot be mis-dated against them.

        **This is what closes the Palo Alto gap.** Palo Alto split three for one
        in September 2022 and no filing restates a comparative by three until May
        2023, so the interval is eight months wide and the 10-Q of 2022-11-18
        sits inside it. That 10-Q reports the quarter ended 2022-10-31 at 338.4mm
        shares, and the 10-Q of 2023-11-17 reports the same quarter at the same
        338.4mm. The ratio is 1, the later filing is two splits behind today and
        so is the earlier one, and the November 2022 report is therefore already
        on the post-split basis. The interval collapses from eight months to two,
        and the quarter ended 2021-10-31, which that 10-Q is the only report ever
        to carry, stops being multiplied by three a second time.
        """
        if self._basis is not None:
            return self._basis

        brackets = self._split_brackets()
        if not brackets:
            self._basis = {}
            return self._basis
        products = _suffix_products([factor for _, _, factor in brackets])

        # filing date -> (a later filing date, how far this one sits behind it)
        links: dict[str, list[tuple[str, float]]] = defaultdict(list)
        filings: set[str] = set()
        for versions in self._share_versions():
            filings.update(row["filed"] for row in versions)
            for index, older in enumerate(versions):
                for newer in versions[index + 1 :]:
                    if older["filed"] == newer["filed"]:
                        continue
                    ratio = float(newer["val"]) / float(older["val"])
                    at = _snap_index(ratio, products, self._BASIS_TOLERANCE)
                    if at is not None:
                        links[older["filed"]].append((newer["filed"], products[at]))

        basis: dict[str, float] = {}
        for filed in sorted(filings, reverse=True):
            votes = Counter(
                step * basis[later]
                for later, step in links.get(filed, ())
                if later in basis
            )
            if votes:
                most = max(votes.values())
                # Ties broken towards the larger basis, which is the reading that
                # treats a split as having happened rather than not.
                basis[filed] = max(v for v, n in votes.items() if n == most)
            else:
                guess = 1.0
                for _, hi, factor in brackets:
                    if filed < hi:
                        guess *= factor
                basis[filed] = guess
        self._basis = basis
        return basis

    def _split_factors(self) -> list[tuple[date, float]]:
        """Where to place each split on the calendar, and by how much.

        A split makes every historical share count and per-share figure in
        ``companyfacts`` inconsistent with every later one. Filings after the
        split restate the comparatives they happen to show, but earlier periods
        that no later filing repeats keep their pre-split values forever. A
        trailing twelve months built across that boundary silently mixes units.
        CrowdStrike split four-for-one in mid-2026 and its fact set shows exactly
        this: the same quarter carries 249.9mm shares as filed in 2025 and
        999.6mm as restated in 2026.

        ``_split_brackets`` finds the actions and the interval ``(lo, hi]`` each
        one lies in. This method turns each interval into the single threshold
        ``_split_adjust`` needs, and the whole difficulty is that **the interval
        is wide and neither end of it is the ex date**. Palo Alto's three-for-one
        is bracketed across eight months, CrowdStrike's four-for-one across a
        year. Every filing inside such an interval is a coin toss.

        So the interval is narrowed before an end is taken, using
        ``_basis_by_filing``: every filing whose unit basis can be read off a
        later restatement is a hard bound on the ex date. A filing still quoting
        the old units proves the action came after it and lifts ``lo``; a filing
        already quoting the new units proves it came at or before, and lowers
        ``hi``. The threshold is then ``hi``, which is now the earliest filing
        *known* to be on the new basis rather than merely the earliest one
        observed restating something.

        Measured over the committed fixtures this moves exactly one threshold,
        Palo Alto's three-for-one, from 2023-05-24 to 2022-11-18, and leaves
        Nvidia's two, Arista's two and CrowdStrike's one where they were. That is
        the intended shape: narrowing can only ever tighten an interval, so a
        filer whose evidence says nothing new keeps the old answer.

        Evidence that contradicts itself, meaning a narrowed interval that has
        collapsed or inverted, is discarded for that split and the detected
        ``hi`` is kept. A documented wide interval beats a confidently wrong
        date.

        **A split is a unit, not information, so it is NOT knowledge dated.**
        This is the opposite of how every other fact here is treated and the
        reason is arithmetic rather than principle. The vendor restates its whole
        price history for a split, which is checkable in the committed close
        series: Nvidia split four for one in 2021 and ten for one in 2024, and
        the largest single-day move across 2,513 trading days is 1.298. Pair a
        share count left on the basis of its own day with a price already divided
        by ten and the market capitalisation is out by ten. Both sides of a ratio
        have to be quoted in the same unit; only the facts have to be point in
        time. A split carries no information about value either, since it
        multiplies the count and divides the price by the same number.

        Returns ``(filed_on_or_after, factor)`` pairs: any fact filed strictly
        before that date must be multiplied by ``factor`` to be comparable.
        """
        if self._splits is not None:
            return self._splits

        brackets = self._split_brackets()
        basis = self._basis_by_filing()
        products = _suffix_products([factor for _, _, factor in brackets])

        los = [lo for lo, _, _ in brackets]
        his = [hi for _, hi, _ in brackets]
        for filed in sorted(basis):
            at = _snap_index(basis[filed], products, self._BASIS_TOLERANCE)
            if at is None:
                continue
            # ``at`` is the number of splits already reflected on this filing, so
            # splits before it had happened by then and splits from it onwards
            # had not.
            for k in range(len(brackets)):
                if k >= at:
                    los[k] = max(los[k], filed)
                else:
                    his[k] = min(his[k], filed)

        out = [
            (_d(his[k] if los[k] < his[k] else hi), factor)
            for k, (_, hi, factor) in enumerate(brackets)
        ]
        self._splits = sorted(out)
        return self._splits

    def split_note(self, since: date = date.min) -> str | None:
        """One line per split first seen in a filing after ``since``.

        The date is deliberately worded as a bound rather than an ex date,
        because that is what it is: the earliest filing this fact set can prove
        was already on the new basis. The true action is on or before it, and
        ``companyfacts`` alone cannot say where.
        """
        splits = [(d, f) for d, f in self._split_factors() if d > since]
        if not splits:
            return None
        return "; ".join(
            f"{with_article(_split_name(f))} was in effect by the filing of {d}"
            for d, f in splits
        )

    def _split_adjust(self, value: float, filed: date, unit: str) -> float:
        factor = 1.0
        for threshold, f in self._split_factors():
            if filed < threshold:
                factor *= f
        if factor == 1.0:
            return value
        # Share counts scale up; per-share figures scale down by the same ratio.
        return value * factor if unit == "shares" else value / factor

    # A period can be reported by an audited financial statement and, later, by a
    # proxy. They disagree: CrowdStrike's fiscal 2024 net income is 72.2mm in the
    # 10-K that restated it and 73.4mm in the proxy filed six weeks afterwards.
    # The periodic report is the audited statement and wins on class, before
    # filing date is consulted at all.
    _FORM_RANK = {
        "10-K": 0, "10-K/A": 0, "10-KT": 0,
        "10-Q": 0, "10-Q/A": 0, "10-QT": 0,
        "20-F": 0, "20-F/A": 0, "40-F": 0,
        "8-K": 1, "8-K/A": 1,
    }

    @classmethod
    def _rank(cls, form: str) -> int:
        # Everything else (DEF 14A, PRE 14A, S-1, ARS) ranks last.
        return cls._FORM_RANK.get(form or "", 2)

    def facts(self, tag: str) -> list[Fact]:
        """Deduplicated, split-adjusted facts for one tag.

        A period is reported many times: once when filed, again as the prior-year
        comparative in later filings, again in an amendment, and sometimes again
        in a proxy statement. Those values differ, so two rules pick between them.

        First, an audited periodic report beats anything else, whenever it was
        filed. A proxy summarises the financials, it does not restate them, and
        letting one override a 10-K because it happened to be filed later swaps an
        audited figure for a summary of it.

        Second, within the same class the most recently filed value wins, because
        that is the genuine restatement and the number the company now stands
        behind. CrowdStrike's fiscal 2024 net income moved from 89.3mm to 72.2mm
        between two 10-Ks, and the later one is right.

        Share and per-share facts are restated into current units first, so that
        deduplication compares like with like across a split.

        The answer depends only on the payload and the knowledge date, so it is
        worked out once per tag and handed back as a fresh list each time: the
        feature panel asks for the same tags tens of thousands of times.
        """
        key = (tag, self.knowledge_date)
        if key not in self._facts:
            self._facts[key] = self._read_facts(tag)
        return list(self._facts[key])

    def _rows(self, tag: str) -> tuple[str, list[tuple]] | None:
        """A tag's usable rows, dates parsed.

        Each is (period, start, end, filed, form, choice key, value, steps out),
        the last being the unit slip put right in it, zero for nearly all.
        The choice key orders an audited periodic report first and, within a
        rank, the latest filing first; a row with no filing date sorts after
        every dated one.
        """
        if tag not in self._parsed:
            found = self._units(tag)
            if not found:
                self._parsed[tag] = None
            else:
                unit, raw = found
                rows = []
                for r in raw:
                    end = r.get("end")
                    if not end or r.get("val") is None:
                        continue
                    filed = _d(r["filed"]) if r.get("filed") else None
                    start = r.get("start")
                    rows.append(
                        (
                            (start, end),
                            _d(start) if start else None,
                            _d(end),
                            filed,
                            r.get("form", "?"),
                            (self._rank(r.get("form", "")), -filed.toordinal() if filed else 0),
                            float(r["val"]),
                            r.get("steps_out", 0),
                        )
                    )
                self._parsed[tag] = (unit, rows)
        return self._parsed[tag]

    def _read_facts(self, tag: str) -> list[Fact]:
        found = self._rows(tag)
        if not found:
            return []
        unit, rows = found
        adjust = unit in ("shares", "USD/shares")
        known = self.knowledge_date

        best: dict[tuple[str | None, str], tuple] = {}
        for row in rows:
            period, _, _, filed, _, choice, *_ = row
            # Filtered here as well as below: if a later filing won selection and
            # were only dropped afterwards, the period would vanish rather than
            # falling back to the version that was actually on file at the time.
            if known is not None and filed is not None and filed > known:
                continue
            prev = best.get(period)
            if prev is None or choice < prev[5]:
                best[period] = row

        out = []
        for _, start, end, filed, form, _, val, steps in best.values():
            filed = filed or end
            if known is not None and filed > known:
                continue
            if adjust:
                val = self._split_adjust(val, filed, unit)
            slip = frozenset({UnitSlip(filed, form, steps)} if steps else ())
            out.append(
                Fact(
                    tag=tag,
                    val=val,
                    end=end,
                    start=start,
                    form=form,
                    filed=filed,
                    unit=unit,
                    misfiled=slip,
                )
            )
        out.sort(key=lambda f: (f.end, f.days))
        return _without_turned_quarters(out)

    # -- resolution through a fallback ladder ------------------------------ #

    def resolve_instant(
        self,
        concept: str,
        ladder: Iterable[str | Kinds],
        as_of: date,
        *,
        tolerance_days: int = 20,
        required: bool = True,
        default_when_absent: float | None = None,
    ) -> tuple[float | None, Provenance]:
        """Resolve a balance-sheet concept *at a date*.

        A tag only wins if it carries a fact within ``tolerance_days`` of the
        balance-sheet date. This is the guard against retired tags: a ladder entry
        whose newest fact is three years old is skipped rather than believed.

        ``default_when_absent`` distinguishes the two reasons a concept can be
        missing. Non-controlling interest is absent from a filer's fact set
        because the filer has none, and zero is the correct reading. Revenue is
        never legitimately absent, so its absence is an error. Only concepts of
        the first kind pass a default.
        """
        entries = list(ladder)
        ladder = [t for e in entries for t in ((e,) if isinstance(e, str) else e)]
        stale: list[str] = []
        zero_hit: tuple[float, Provenance] | None = None
        for entry in entries:
            facts = [f for f in self._instants(entry) if f.end <= as_of]
            if not facts:
                continue
            newest = facts[-1]
            if (as_of - newest.end).days > tolerance_days:
                stale.append(f"{newest.tag} (last dated {newest.end})")
                continue
            prov = Provenance(
                concept=concept,
                tag=newest.tag,
                method="balance sheet, latest instant",
                periods=[str(newest.end)],
                forms=[newest.form],
                filed=str(newest.filed),
                tags_tried=ladder,
            )
            # An explicit zero is kept as a candidate but does not end the
            # search. A filer can report zero under the ladder's first tag while
            # carrying the real balance under a later one, and stopping at the
            # zero would defeat the retired-tag defence in the one case it is
            # for. If every current tag reads zero, zero is the answer, sourced
            # from the first of them.
            if newest.val == 0 and zero_hit is None:
                zero_hit = (newest.val, prov)
                continue
            if newest.val != 0:
                if zero_hit is not None:
                    prov.note = (
                        f"{zero_hit[1].tag} reports an explicit zero at the same "
                        "date; the non-zero balance below it in the ladder is taken"
                    )
                return newest.val, prov
        if zero_hit is not None:
            return zero_hit

        if default_when_absent is not None:
            note = "no tag reports this; read as zero"
            if stale:
                note = f"only stale tags found: {', '.join(stale)}; read as zero"
            return default_when_absent, Provenance(
                concept=concept,
                tag=None,
                method="absent, defaulted",
                note=note,
                tags_tried=ladder,
            )

        if not required:
            return None, Provenance(
                concept=concept, tag=None, method="unavailable", tags_tried=ladder
            )

        if stale:
            raise StaleDataError(
                concept,
                ticker=self.ticker,
                tags_tried=ladder,
                period=f"as of {as_of}",
                hint=(
                    "tags exist but carry only stale values: "
                    + "; ".join(stale)
                    + f". Nothing is reported within {tolerance_days} days of the "
                    "balance-sheet date, so the filer has retired these tags."
                ),
            )
        raise MissingDataError(
            concept,
            ticker=self.ticker,
            tags_tried=ladder,
            period=f"as of {as_of}",
            hint=_NO_TAG_IN_FACTS,
        )

    def _instants(self, entry: str | Kinds) -> list[Fact]:
        """Balances filed under one tag, or the kinds of one added date by date."""
        if isinstance(entry, str):
            return [f for f in self.facts(entry) if f.is_instant]
        held: dict[date, list[Fact]] = defaultdict(list)
        for tag in entry:
            for f in self._instants(tag):
                held[f.end].append(f)
        out = []
        for end in sorted(held):
            kinds = [f for f in held[end] if f.val] or held[end][:1]
            most = max(kinds, key=lambda f: f.val)
            rest = sum(f.val for f in kinds) - most.val
            if abs(most.val - rest) <= 0.01 * most.val:
                kinds = [most]
            out.append(
                replace(
                    max(kinds, key=lambda f: f.filed),
                    tag=" + ".join(f.tag for f in kinds),
                    val=sum(f.val for f in kinds),
                )
            )
        return out

    def resolve_duration_series(
        self, ladder: Iterable[str]
    ) -> tuple[str | None, list[Fact], list[str]]:
        """The ladder tag whose duration facts run latest, with its series.

        Latest rather than first, because a filer that changes tags leaves the
        old one in its facts. Nvidia stopped tagging
        ``RevenueFromContractWithCustomerExcludingAssessedTax`` after fiscal 2022
        and reports under ``Revenues`` now, so the first tag with any facts is
        the retired one and every period read from it stops years back. Where
        two tags run to the same end, the earlier on the ladder wins.
        """
        ladder = single(ladder)
        best: tuple[date, str, list[Fact]] | None = None
        for tag in ladder:
            facts = [f for f in self.facts(tag) if not f.is_instant]
            if facts and (best is None or max(f.end for f in facts) > best[0]):
                best = (max(f.end for f in facts), tag, facts)
        if best is None:
            return None, [], ladder
        return best[1], best[2], ladder

    def _composite_series(self, parts: tuple[str, ...]) -> list[Fact]:
        """Sum several tags over identical periods.

        Some filers never publish a combined line and tag the components instead.
        A composite ladder entry adds them, but only across periods where every
        component is present, so a partial sum is never passed off as a total.

        That restraint means the composite can decline to fire. CrowdStrike tags
        amortisation of intangibles and no depreciation line whatever, so nothing
        can be summed and its EBITDA is simply unavailable. Reporting that is the
        correct outcome; the alternative is an EBITDA missing its depreciation.
        """
        series = [
            {(f.start, f.end): f for f in self.facts(p) if not f.is_instant}
            for p in parts
        ]
        if not series or any(not s for s in series):
            return []
        shared = set(series[0])
        for s in series[1:]:
            shared &= set(s)
        out = []
        for key in shared:
            first = series[0][key]
            out.append(
                Fact(
                    tag=" + ".join(parts),
                    val=sum(s[key].val for s in series),
                    start=first.start,
                    end=first.end,
                    form=first.form,
                    filed=max(s[key].filed for s in series),
                    unit=first.unit,
                )
            )
        return sorted(out, key=lambda f: (f.start or f.end, f.end))

    def _across_tags(
        self, names: Renamed, as_of: date
    ) -> Iterator[tuple[str, list[Fact]]]:
        """One figure filed under successive tags, read across one more at a time.

        It starts from the tag that runs latest and takes in the others newest
        first, so the year is read across as few of them as will cover it. A tag
        joins only where it agrees with those before it on every period of the
        last two years that both report. Where they differ, the filer restated the
        figure as it changed the tag, or one tag is a part of the other, and a
        year made out of both would be neither. Where they agree the older tag's
        figure is kept, so that a year and the nine months taken out of it come
        from the same set of filings. Sizes are compared, since a filer can sign
        an expense either way.
        """
        series: dict[str, dict[tuple[date | None, date], Fact]] = {}
        for name in names:
            filed = {
                (f.start, f.end): f
                for f in self.facts(name)
                if not f.is_instant and f.end <= as_of + timedelta(days=_WINDOW_SLACK)
            }
            if filed:
                series[name] = filed
        newest_first = sorted(
            series,
            key=lambda n: max((f.end, f.days, abs(f.val)) for f in series[n].values()),
            reverse=True,
        )
        joined: dict[tuple[date | None, date], Fact] = {}
        used: list[str] = []
        for name in newest_first:
            older = series[name]
            both = [
                (abs(joined[period].val), abs(older[period].val))
                for period in joined.keys() & older.keys()
                if period[1] > as_of - timedelta(days=730)
            ]
            if any(abs(a - b) > _SAME_FIGURE * max(a, b) for a, b in both):
                continue
            joined |= older
            used.insert(0, name)
            if len(used) > 1:
                yield " then ".join(used), list(joined.values())

    def series(self, tag: str) -> list[Fact]:
        """The duration facts behind a provenance's tag, which may name several.

        Tags are added together or read one after another as ``_readings`` did
        it, the second giving the older tag's figure where both report a period.
        """
        if " + " in tag:
            return self._composite_series(tuple(tag.split(" + ")))
        filed: dict[tuple[date | None, date], Fact] = {}
        for name in tag.split(" then "):
            for fact in self.facts(name):
                if not fact.is_instant:
                    filed.setdefault((fact.start, fact.end), fact)
        return list(filed.values())

    def quarter_average(self, tag: str, as_of: date) -> float | None:
        """A period average over the quarter ending ``as_of``.

        Filed by a 10-Q, and recovered from the year less nine months for a fourth.
        """
        for f in derive_periods(_to_integral(self.series(tag))):
            if f.end == as_of and 80 <= f.days <= 100:
                return f.val / f.days
        return None

    def _readings(
        self, ladder: Iterable[str | tuple[str, ...]], as_of: date
    ) -> Iterator[tuple[str, list[Fact]]]:
        """Each way a ladder can be read, in order, named, with its duration facts."""
        for entry in ladder:
            if isinstance(entry, str):
                yield entry, [f for f in self.facts(entry) if not f.is_instant]
            elif isinstance(entry, Renamed):
                yield from self._across_tags(entry, as_of)
            else:
                yield " + ".join(entry), self._composite_series(entry)

    def _latest_year(
        self, ladder: Iterable[str | tuple[str, ...]], as_of: date
    ) -> tuple[Fact, str] | None:
        """The latest fiscal year filed on any rung, and the rung it is on.

        Latest rather than first, because a rung the filer stopped tagging keeps
        its last annual figure forever, and taken in ladder order it would beat
        this year's on a lower rung. Ladder order breaks a tie.
        """
        years = [
            (year, name)
            for name, facts in self._readings(ladder, as_of)
            if (year := latest_annual(facts, as_of)) is not None
        ]
        return max(years, key=lambda found: found[0].end, default=None)

    def resolve_ttm(
        self,
        concept: str,
        ladder: Iterable[str | tuple[str, ...]],
        as_of: date,
        *,
        kind: str = "flow",
        required: bool = True,
        allow_annual_fallback: bool = False,
        positive: bool = False,
        magnitude: Collection[str] = (),
    ) -> tuple[float | None, Provenance]:
        """Resolve a flow concept over the trailing twelve months.

        ``magnitude`` names the ladder's tags whose facts are read as their
        sizes: expenses the taxonomy defines as positive debits. Disney signs its
        10-K InterestExpense facts negative and its 10-Q ones positive, so a
        fourth quarter derived as the year less nine months came out at -3,208mm
        and the trailing total at -1,829mm, where the same facts read as sizes
        give 416mm and 1,795mm. A net concept stays out of it, since its facts
        can rightly carry either sign.

        A ladder entry only wins if it can actually cover the window. A tag that
        exists but whose facts stop two years ago is skipped, exactly as for
        balance-sheet concepts -- otherwise the first tag with any history at all
        wins and the concept silently fails. Entries may be a single tag, a tuple
        of tags to be summed, or a ``Renamed`` figure whose tags are read as one
        series where they agree; see ``_across_tags``.

        ``positive`` says the concept is never below zero, which goes without
        saying for an average and a gross expense; see ``derive_periods``.

        ``allow_annual_fallback`` takes the latest fiscal year for a concept the
        filer reports only annually. A year over before the trailing one began
        covers none of it and is not read: Workday last tagged
        DepreciationAndAmortization for the year to January 2019, and its 198.1mm
        stood in the EBITDA of every statement for the seven years after.
        """
        ladder = list(ladder)
        names = [
            entry if isinstance(entry, str) else " + ".join(entry)
            for entry in ladder
            if not isinstance(entry, Renamed)
        ]
        partial: list[str] = []
        positive = positive or kind == "average"

        for name, facts in self._readings(ladder, as_of):
            if not facts:
                continue
            gross = all(f.tag in magnitude for f in facts)
            signed = gross and any(f.val < 0 for f in facts)
            if signed:
                facts = [replace(f, val=abs(f.val)) for f in facts]
            got = trailing_twelve_months(
                facts, as_of, kind=kind, positive=positive or gross
            )
            if got is not None:
                value, tiles, method = got
                note = (
                    "day-weighted average, not a sum" if kind == "average" else None
                )
                if signed:
                    note = (
                        f"{name} carries a minus sign on some of this filer's "
                        "facts; each is read as its size, since the concept is "
                        "an expense"
                    )
                return value, Provenance(
                    concept=concept,
                    tag=name,
                    method=method,
                    periods=[f"{t.start}..{t.end}" for t in tiles],
                    forms=[t.form for t in tiles],
                    filed=str(max(t.filed for t in tiles)),
                    tags_tried=names,
                    misfiled=frozenset().union(*(t.misfiled for t in tiles)),
                    note=note,
                )
            if name in names:
                partial.append(name)

        lapsed = None
        if allow_annual_fallback and (latest := self._latest_year(ladder, as_of)):
            fy, name = latest
            year = f"{fy.start}..{fy.end}"
            if fy.end <= as_of - timedelta(days=364 - _WINDOW_SLACK):
                lapsed = (
                    f"last reported for {year}, which was over before the trailing "
                    "twelve months began"
                )
            else:
                value = abs(fy.val) if fy.tag in magnitude else fy.val
                return value, Provenance(
                    concept=concept,
                    tag=name,
                    method=_EARLIER_YEAR,
                    periods=[year],
                    forms=[fy.form],
                    filed=str(fy.filed),
                    tags_tried=names,
                    note=(
                        "the filer reports this only annually, so the twelve "
                        "months ending on the latest balance-sheet date cannot "
                        "be constructed; this is the most recent full year"
                    ),
                )

        if not required:
            return None, Provenance(
                concept=concept,
                tag=None,
                method="unavailable",
                tags_tried=names,
                note=lapsed,
            )

        hint = _NO_TAG_IN_FACTS
        if partial:
            one = len(partial) == 1
            hint = (
                f"{listed(partial)} {'exists' if one else 'exist'} but "
                f"{'does' if one else 'do'} not report enough periods to tile a "
                "trailing twelve months"
            )
        raise MissingDataError(
            concept,
            ticker=self.ticker,
            tags_tried=names,
            period=f"over the twelve months ended {as_of}",
            hint=hint,
        )

    def resolve_revenue(
        self, as_of: date, *, concept: str = "revenue", required: bool = True
    ) -> tuple[float | None, Provenance]:
        """Revenue over the twelve months ending ``as_of``: the total, not a part.

        A filer can tag several figures for one year. Interpublic's revenue from
        contracts leaves out the expenses it bills on to clients, Crown Castle's
        the rent from its towers, and Mastercard's is struck before rebates. The
        ladder ranks tags and cannot say which figure the income statement starts
        from. The statement can, to the dollar: it is operating income and every
        cost, or gross profit and the cost of revenue. Where the tags differ, the
        first that such a sum gives is the total.

        Where no sum gives any of them the first on the ladder stands, unless
        another is ``REVENUE_COMPONENT_GUARD`` times larger. That is not a
        disagreement about scope. Charter's first tag gives 889mm for fiscal
        2025, against revenue of 54,774mm.
        """

        def read(ladder: list, needed: bool = False) -> tuple[float | None, Provenance]:
            return self.resolve_ttm(
                concept, ladder, as_of, required=needed, positive=True
            )

        def same(a: float, b: float) -> bool:
            return abs(a - b) <= 0.001 * abs(b)  # rounding, and nothing else

        readings = [r for entry in REVENUE if (r := read([entry]))[0] is not None]
        if not readings:
            return read(REVENUE, required)
        first, source = readings[0]
        value, taken, note = first, source, None
        if not all(same(other, first) for other, _ in readings):
            pairs = chain(
                product(EBIT, OPERATING_COSTS), product(GROSS_PROFIT, COST_OF_REVENUE)
            )
            sums = [s for pair in pairs if (s := read([pair]))[0] is not None]
            totals = [r for r in readings if any(same(r[0], s) for s, _ in sums)]
            if totals:
                value, taken = totals[0]
                parts = next(p.tag for s, p in sums if same(value, s))
                why = f"{parts} comes to {value / 1e6:,.1f}mm"
            else:
                largest = max(readings, key=lambda r: r[0])
                if largest[0] > REVENUE_COMPONENT_GUARD * first:
                    value, taken = largest
                    why = f"that is over {REVENUE_COMPONENT_GUARD:g} times smaller"
            if taken is not source:
                note = (
                    f"{source.tag} also covers this window, at "
                    f"{first / 1e6:,.1f}mm, but {why}, so {taken.tag} is the "
                    "total and was taken instead"
                )
        return value, replace(taken, tags_tried=single(REVENUE), note=note)


# --------------------------------------------------------------------------- #
# Period algebra
# --------------------------------------------------------------------------- #


def _to_integral(facts: list[Fact]) -> list[Fact]:
    """Convert period averages into period integrals so they can be added.

    A weighted-average share count is not additive: subtracting a first-quarter
    average from a half-year average is meaningless arithmetic. The *integral* --
    average times days, the sum of the daily share count over the window -- is
    additive, and reduces back to an average by dividing through by total days at
    the end. Every period rule below then applies to averages unchanged.
    """
    return [replace(f, val=f.val * f.days) for f in facts if f.start is not None]


def _without_turned_quarters(facts: list[Fact]) -> list[Fact]:
    """The facts, less any fourth quarter filed with its sign turned round.

    No 10-Q covers a fourth quarter. It is tagged in a table of the 10-K, apart from
    the statements, and nothing filed later puts it right. Interpublic's for 2014 is
    minus 433.0mm of operating income, in a year that made 788.4mm and had made 355.4mm
    of it by September, and the twelve months to September 2015 read as a loss of 17.5mm
    where it made 848.5mm. A quarter is left out where the year less nine months is its
    exact reverse, and is then recovered by subtraction as one never filed is. Near is
    not enough: a restated year has come within 1.1% of it.
    """
    flows = {(f.start, f.end): f.val for f in facts if f.start is not None}
    years = {end: start for start, end in flows if 350 <= (end - start).days + 1 <= 380}

    def turned(f: Fact) -> bool:
        if f.start is None or f.days > 100 or f.end not in years or not f.val:
            return False
        year = (years[f.end], f.end)
        nine_months = flows.get((year[0], f.start - timedelta(days=1)))
        return (
            nine_months is not None
            and abs(flows[year] - nine_months + f.val) <= 0.002 * abs(f.val)
        )

    return [f for f in facts if not turned(f)]


def derive_periods(
    facts: list[Fact], passes: int = 3, *, positive: bool = False
) -> list[Fact]:
    """Expand a series with every period recoverable by subtraction.

    Filers report overlapping windows. If a nine-month and a six-month figure
    share a start date, their difference is the third quarter. If a half-year and
    a discrete Q2 share an end date, their difference is Q1. Applying both rules
    repeatedly recovers the discrete quarters that were never filed, including
    the fourth, which is by construction never a reported period.

    Derived values inherit the filing date of the wider period, since that is the
    filing whose arithmetic produced them.

    ``positive`` marks a concept that is never below zero, for which a remainder
    that is comes from a misfiled figure and is not kept. DISH filed the first
    quarter of 2011 again as the whole year, which left minus 3,590mm of revenue
    for the second half beside the two quarters it filed for it.
    """
    known: dict[tuple[date, date], Fact] = {}
    for f in facts:
        if f.start is None:
            continue
        known.setdefault((f.start, f.end), f)

    for _ in range(passes):
        added = False
        current = list(known.values())
        # A pair can only subtract if it shares a start or an end, so each period
        # is checked against those alone, in the order a full pass would meet them,
        # rather than against every other period.
        order = {id(f): i for i, f in enumerate(current)}
        by_start: dict[date, list[Fact]] = {}
        by_end: dict[date, list[Fact]] = {}
        for f in current:
            by_start.setdefault(f.start, []).append(f)
            by_end.setdefault(f.end, []).append(f)
        for big in current:
            partners = {id(f): f for f in (*by_start[big.start], *by_end[big.end])}
            for small in sorted(partners.values(), key=lambda f: order[id(f)]):
                if big is small or small.start is None or big.start is None:
                    continue
                if small.days >= big.days:
                    continue
                # Shared start: the tail is the remainder.
                if small.start == big.start and small.end < big.end:
                    key = (small.end + timedelta(days=1), big.end)
                # Shared end: the head is the remainder.
                elif small.end == big.end and small.start > big.start:
                    key = (big.start, small.start - timedelta(days=1))
                else:
                    continue
                if key in known or (positive and big.val < small.val):
                    continue
                known[key] = Fact(
                    tag=big.tag,
                    val=big.val - small.val,
                    start=key[0],
                    end=key[1],
                    form=big.form,
                    filed=max(big.filed, small.filed),
                    unit=big.unit,
                    derived_from=(
                        f"{big.start}..{big.end} less {small.start}..{small.end}"
                    ),
                    misfiled=big.misfiled | small.misfiled,
                )
                added = True
        if not added:
            break

    return sorted(known.values(), key=lambda f: (f.start or f.end, f.end))


# How far a tiling may miss either end of its window, in days; see cover_window.
_WINDOW_SLACK = 8

# Two tags are one figure where they are this close on each period both report.
# Read at eight dates from 2012 to 2024, 229 filers' revenue took 151 years
# across tags that a later filing gives whole under one. Of those, 149 are this
# close to it, and the other two were restated in between.
_SAME_FIGURE = 0.02


def cover_window(
    facts: list[Fact],
    window_start: date,
    window_end: date,
    *,
    slack_days: int = _WINDOW_SLACK,
) -> list[Fact] | None:
    """Tile ``[window_start, window_end]`` with contiguous, non-overlapping periods.

    Returns the tiling, longest pieces first where there is a choice, or None if
    the window cannot be covered. Tiles are contiguous by construction: each one
    begins the day after the last ended.

    ``slack_days`` absorbs the fact that a fiscal quarter is thirteen weeks
    rather than a calendar quarter, so four of them do not land precisely on the
    anniversary of the start date. Eight days rather than four, because a 53-week
    fiscal year inserts a whole extra week and the quarters that follow one are
    offset by seven days, not by the day or two a 52-week year drifts.

    The same slack lets the last tile end a few days after ``window_end``, where
    no tiling ends on it: a caller asking for the year to a calendar
    anniversary of a 52/53-week filer's quarter end, as a year-ago growth read
    does, finds that quarter ending a day or two later. A tiling
    that ends on the window is always preferred.
    """
    by_start: dict[date, list[Fact]] = {}
    for f in facts:
        if f.start is None:
            continue
        by_start.setdefault(f.start, []).append(f)
    for lst in by_start.values():
        lst.sort(key=lambda f: -f.days)

    starts = sorted(by_start)

    def _walk(cursor: date, depth: int, overrun: bool) -> list[Fact] | None:
        if abs((cursor - window_end).days) <= 1:
            return []
        if overrun and depth > 0 and 1 < (cursor - window_end).days <= slack_days + 1:
            return []
        if cursor > window_end or depth > 8:
            return None
        # Allow the first tile to begin a few days either side of the requested
        # start, so a 13-week fiscal quarter lines up.
        candidates: list[Fact] = []
        for s in starts:
            if abs((s - cursor).days) <= (slack_days if depth == 0 else 1):
                candidates.extend(by_start[s])
        for f in candidates:
            if f.end > window_end + timedelta(days=slack_days):
                continue
            rest = _walk(f.end + timedelta(days=1), depth + 1, overrun)
            if rest is not None:
                return [f, *rest]
        return None

    exact = _walk(window_start, 0, False)
    return exact if exact is not None else _walk(window_start, 0, True)


def trailing_twelve_months(
    facts: list[Fact], as_of: date, *, kind: str = "flow", positive: bool = False
) -> tuple[float, list[Fact], str] | None:
    """Aggregate a concept over the twelve months ending ``as_of``.

    ``kind`` is ``"flow"`` for anything that accumulates -- revenue, expense,
    capital spending -- and ``"average"`` for a period-average such as weighted
    average shares outstanding, which is day-weighted rather than summed.
    ``positive`` is for a concept that is never below zero; see
    ``derive_periods``.

    Returns the value, the periods it was built from, and a description of the
    method, or None when the window cannot be tiled from what the filer reported.
    """
    working = _to_integral(facts) if kind == "average" else facts
    expanded = derive_periods(working, positive=positive)

    def _finish(tiles: list[Fact], method: str) -> tuple[float, list[Fact], str]:
        total = sum(t.val for t in tiles)
        if kind == "average":
            days = sum(t.days for t in tiles)
            return (total / days if days else 0.0), tiles, method
        return total, tiles, method

    # A filed annual period ending exactly here is the cleanest answer available.
    for f in expanded:
        if f.end == as_of and 350 <= f.days <= 380 and f.derived_from is None:
            return _finish([f], "single filed annual period")

    window_start = as_of - timedelta(days=364)
    tiles = cover_window(expanded, window_start, as_of)
    if tiles is None:
        return None
    derived = any(t.derived_from for t in tiles)
    method = (
        f"{len(tiles):,} periods tiled to twelve months"
        + (", some recovered by subtraction" if derived else "")
    )
    return _finish(tiles, method)


def latest_annual(facts: list[Fact], as_of: date) -> Fact | None:
    """Most recent filed annual period ending on or before ``as_of``."""
    annuals = [
        f
        for f in facts
        if f.start is not None and 350 <= f.days <= 380 and f.end <= as_of
    ]
    return max(annuals, key=lambda f: f.end) if annuals else None


# --------------------------------------------------------------------------- #
# Client
# --------------------------------------------------------------------------- #


@dataclass(frozen=True)
class DimensionedFact:
    """One XBRL fact together with the axes it was reported along.

    ``companyfacts`` publishes only undimensioned facts, so everything reported
    by class, by award type or by exercise-price band is invisible there. Those
    are exactly the facts a treasury-stock share count needs: option counts and
    strikes sit under the award-type axis, and a dual-class issuer's shares
    outstanding sit under the class-of-stock axis.
    """

    tag: str
    value: float
    unit: str | None
    start: date | None
    end: date
    dimensions: dict[str, str]

    @property
    def is_instant(self) -> bool:
        return self.start is None

    def axis(self, name: str) -> str | None:
        """Member reported along an axis, matched on the local name."""
        for axis, member in self.dimensions.items():
            if axis.split(":")[-1].lower() == name.split(":")[-1].lower():
                return member
        return None


def _local(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]


def strip_markup(body: bytes) -> str:
    """HTML or inline XBRL to readable text.

    Uses lxml and falls back to a regex strip, because a filing that cannot be
    parsed should still yield something a keyword search can run over rather
    than raising and taking a whole screen down with it.

    Scripts, styles and the inline XBRL header are dropped. The header holds
    the hidden facts, the contexts and the units, which read as a run of CIKs,
    dates and member names. The HTML parser keeps ``ix:header`` as a plain tag
    name, so it is matched by that name: a query through the iXBRL namespace
    matched nothing, and both 10-K texts recorded under tests/fixtures open
    with some 24,000 characters of it. ``drop_tree`` rather than ``remove``,
    because ``remove`` takes the element's tail with it, and the tail is the
    text that follows the element in the document, as "12%" follows the script
    in "Revenue grew <script>..</script>12%".
    """
    try:
        from lxml import html as lxml_html

        tree = lxml_html.fromstring(body)
        for bad in tree.xpath("//script | //style | //*[name()='ix:header']"):
            bad.drop_tree()
        text = tree.text_content()
    except Exception:
        raw = body.decode("utf-8", "replace")
        raw = re.sub(r"(?is)<(script|style|ix:header).*?</\1>", " ", raw)
        text = re.sub(r"(?s)<[^>]+>", " ", raw)

    text = html.unescape(text)
    text = text.replace("\xa0", " ")
    return re.sub(r"[ \t]*\n[ \t]*", "\n", re.sub(r"[ \t]+", " ", text)).strip()


def parse_instance(xml_bytes: bytes) -> list[DimensionedFact]:
    """Read an XBRL instance document into dimensioned facts.

    Deliberately namespace-agnostic: instance documents differ in prefixes and
    in which taxonomy versions they bind, and matching on local names survives
    that where a namespace map does not. Facts whose value is not numeric, and
    footnote or schema-reference elements, are skipped rather than coerced.
    """
    root = ET.fromstring(xml_bytes)

    contexts: dict[str, tuple[date | None, date | None, dict[str, str]]] = {}
    for node in root.iter():
        if _local(node.tag) != "context":
            continue
        cid = node.get("id")
        if not cid:
            continue
        start = end = None
        dims: dict[str, str] = {}
        for sub in node.iter():
            name = _local(sub.tag)
            text = (sub.text or "").strip()
            if name == "instant" and text:
                end = _d(text)
            elif name == "startDate" and text:
                start = _d(text)
            elif name == "endDate" and text:
                end = _d(text)
            elif name == "explicitMember":
                axis = sub.get("dimension")
                if axis and text:
                    dims[axis] = text
        if end is not None:
            contexts[cid] = (start, end, dims)

    units: dict[str, str] = {}
    for node in root.iter():
        if _local(node.tag) != "unit":
            continue
        uid = node.get("id")
        measures = [
            (m.text or "").strip().split(":")[-1]
            for m in node.iter()
            if _local(m.tag) == "measure"
        ]
        if uid and measures:
            units[uid] = "/".join(measures)

    out: list[DimensionedFact] = []
    for node in root.iter():
        ctx = node.get("contextRef")
        if not ctx or ctx not in contexts:
            continue
        text = (node.text or "").strip().replace(",", "")
        if not text:
            continue
        try:
            value = float(text)
        except ValueError:
            continue
        sign = -1.0 if (node.get("sign") == "-") else 1.0
        start, end, dims = contexts[ctx]
        out.append(
            DimensionedFact(
                tag=_local(node.tag),
                value=value * sign,
                unit=units.get(node.get("unitRef") or ""),
                start=start,
                end=end,
                dimensions=dims,
            )
        )
    return out


#: A CIK where a ticker is expected: ``CIK0001353283``, ``CIK1353283``, or the
#: bare number. The prefixed form is what ``tests/fixtures/mna/universe.json``
#: keys a departed registrant by, because its ticker was not recoverable when
#: that fixture was recorded.
_CIK_FORM = re.compile(r"^(?:CIK[-_ ]?)?0*(\d{1,10})$", re.I)


class TickerResolution(NamedTuple):
    """A resolved CIK and which of the three sources answered.

    ``source`` is on the record because the three are not equally strong. The
    SEC's current ticker file is authoritative for a company that still trades.
    An explicit CIK is authoritative full stop, because it is the identifier the
    SEC's own APIs use. The former-ticker index is evidence from a cover page on
    a stated date, which is strong for the date it names and silent about every
    other one, so ``note`` carries what it actually proved.
    """

    cik: int
    name: str | None
    source: str
    note: str | None


class EdgarClient:
    def __init__(
        self, cache: HttpCache | None = None, knowledge_date: date | None = None
    ) -> None:
        self.cache = cache if cache is not None else HttpCache()
        self.knowledge_date = knowledge_date
        self._ticker_map: dict[str, int] | None = None

    def _get_json(self, url: str) -> dict:
        body = http_get(url, cache=self.cache, headers={"User-Agent": _user_agent()})
        try:
            return json.loads(body)
        except json.JSONDecodeError as exc:
            raise DataSourceError(f"{url} did not return JSON: {exc}") from exc

    def resolve_ticker(self, ticker: str) -> TickerResolution:
        """A ticker to a CIK, through three sources, saying which one answered.

        **The SEC's ticker file lists companies that exist today.** That is the
        whole of it: 10,407 symbols, none of them SPLK, ZEN, MNDT, WORK or TWTR,
        because a delisted security's row goes with the security. Resolving
        through that file alone made every completed acquisition target
        unreachable, which is a population peer groups name all the time, and
        the refusal blamed foreign filers for what was a delisting. The filings never went anywhere: the submissions API is keyed
        on CIK and a departed registrant keeps its history there.

        The ladder, in order, and each rung says so in ``source``:

        1. **An explicit CIK.** ``CIK0001353283``, ``CIK1353283`` or the bare
           number. This is the escape hatch that always works, because it is the
           identifier the SEC's own APIs are keyed on, and it is how the
           recorded M&A fixtures already key a departed registrant. A symbol
           this package has never heard of is still reachable this way.
        2. **The current ticker file**, which is right for every company that
           still trades and is the only source that needs the network.
        3. **The former-ticker index** in ``techval.former_tickers``, built from
           the cover pages of the departed registrants' own last filings.

        **Where the first two disagree, the knowledge date decides.** A symbol
        is reassigned: ``S`` was Sprint's until January 2020 and is SentinelOne's
        now, and both tag that letter on their own cover pages. A client pinned
        to a knowledge date inside the former registrant's filing history
        resolves to the former registrant and records why; an unpinned client
        gets today's holder, which is what a live run means by the symbol. This
        is the one place in the engine where a ticker means two companies, and
        answering it silently either way would be worse than either answer.
        """
        raw = str(ticker).strip()
        explicit = _CIK_FORM.match(raw)
        if explicit:
            return TickerResolution(
                cik=int(explicit.group(1)), name=None, source="explicit CIK", note=None
            )

        symbol = raw.upper()
        if self._ticker_map is None:
            payload = self._get_json(SEC_TICKERS_URL)
            self._ticker_map = {
                v["ticker"].upper(): int(v["cik_str"]) for v in payload.values()
            }
        current = self._ticker_map.get(symbol)
        former = former_tickers.resolve(symbol, self.knowledge_date)

        if (
            former is not None
            and self.knowledge_date is not None
            and self.knowledge_date <= former.through
            and current != former.cik
        ):
            note = (
                f"{symbol} resolves to {former.name} (CIK {former.cik}) rather than "
                f"the registrant trading under it today, because the knowledge date "
                f"{self.knowledge_date} falls inside that filer's own history: it "
                f"tagged {symbol} on its cover page as late as {former.through}."
            )
            return TickerResolution(
                cik=former.cik,
                name=former.name,
                source="former-ticker index",
                note=note,
            )
        if current is not None:
            return TickerResolution(
                cik=current, name=None, source="SEC ticker file", note=None
            )
        if former is not None:
            return TickerResolution(
                cik=former.cik,
                name=former.name,
                source="former-ticker index",
                note=(
                    f"{symbol} is not in the SEC's current ticker file. It last "
                    f"appeared on {former.name}'s own cover page on "
                    f"{former.through} (CIK {former.cik}), which is a delisting "
                    "rather than an absence."
                ),
            )
        raise MissingDataError(
            "CIK",
            ticker=ticker,
            hint=(
                "absent from the SEC's current ticker file, which lists only "
                "registrants that still trade, and from the former-ticker index "
                f"this package carries ({len(former_tickers.FORMER_TICKERS):,} "
                "symbols, the TMT registrants that left between 2019 and 2026). "
                "Every completed acquisition target is absent from the first by "
                "construction, so a delisting is the likelier cause than a "
                "foreign filer. Pass the CIK instead, as CIK0001353283: the "
                "submissions API is keyed on it and it survives a delisting"
            ),
        )

    def ticker_to_cik(self, ticker: str) -> int:
        return self.resolve_ticker(ticker).cik

    def company_facts(self, ticker: str) -> CompanyFacts:
        cik = self.ticker_to_cik(ticker)
        payload = self._get_json(SEC_FACTS_URL.format(cik=cik))
        return CompanyFacts(payload, ticker, knowledge_date=self.knowledge_date)

    # -- filing documents, for the facts companyfacts leaves out ----------- #

    def submissions(self, ticker: str) -> dict:
        cik = self.ticker_to_cik(ticker)
        return self._get_json(SEC_SUBMISSIONS_URL.format(cik=cik))

    def latest_filing(
        self, ticker: str, forms: tuple[str, ...] = PERIODIC_FORMS
    ) -> tuple[str, date, str]:
        """Accession, filing date and form of the most recent periodic report.

        Honours the client's knowledge date, so a historical run reaches for the
        filing that was current then rather than the newest one on file.
        """
        recent = (self.submissions(ticker).get("filings") or {}).get("recent") or {}
        rows = list(
            zip(
                recent.get("accessionNumber", []),
                recent.get("filingDate", []),
                recent.get("form", []),
            )
        )
        for accn, filed, form in rows:
            if form not in forms:
                continue
            when = _d(filed)
            if self.knowledge_date is not None and when > self.knowledge_date:
                continue
            return accn, when, form
        raise MissingDataError(
            "periodic filing",
            ticker=ticker,
            hint=f"no {' or '.join(forms)} on file"
            + (f" by {self.knowledge_date}" if self.knowledge_date else ""),
        )

    def filings(
        self,
        ticker: str,
        forms: tuple[str, ...] = ("10-K",),
        since: date | None = None,
        limit: int = 20,
    ) -> list[dict]:
        """Recent filings of the given forms, newest first.

        Each entry carries accession, form, filing date and the primary
        document name, which is what ``filing_text`` needs. The client's
        knowledge date applies, so a historical run never sees a filing that had
        not happened.
        """
        recent = (self.submissions(ticker).get("filings") or {}).get("recent") or {}
        rows = zip(
            recent.get("accessionNumber", []),
            recent.get("filingDate", []),
            recent.get("form", []),
            recent.get("primaryDocument", []),
            recent.get("reportDate", []),
        )
        out: list[dict] = []
        for accn, filed, form, doc, period in rows:
            if form not in forms:
                continue
            when = _d(filed)
            if self.knowledge_date is not None and when > self.knowledge_date:
                continue
            if since is not None and when < since:
                continue
            out.append(
                {
                    "accession": accn,
                    "filed": when,
                    "form": form,
                    "document": doc,
                    "period": period,
                }
            )
            if len(out) >= limit:
                break
        return out

    def filing_text(self, ticker: str, filing: dict) -> str:
        """Plain text of a filing's primary document.

        Modern filings are inline XBRL, meaning the human-readable HTML and the
        tagged facts are the same file, so the document has to be stripped of
        markup before anything can read it. Script and style content is dropped
        rather than flattened, because an inline-XBRL document carries a good
        deal of both and it would otherwise end up in the text as noise.
        """
        cik = self.ticker_to_cik(ticker)
        bare = filing["accession"].replace("-", "")
        url = (
            f"https://www.sec.gov/Archives/edgar/data/{cik}/{bare}/{filing['document']}"
        )
        body = http_get(url, cache=self.cache, headers={"User-Agent": _user_agent()})
        return strip_markup(body)

    def instance_facts(
        self, ticker: str, forms: tuple[str, ...] = PERIODIC_FORMS
    ) -> tuple[list[DimensionedFact], str, date]:
        """Dimensioned facts from the latest periodic filing's instance document.

        Returns the facts, the accession they came from and its filing date, so
        anything built on them can be sourced as precisely as a companyfacts
        figure. Raises ``MissingDataError`` when the filing carries no separable
        instance document, which happens with older filings that predate inline
        XBRL; callers are expected to fall back rather than guess.
        """
        cik = self.ticker_to_cik(ticker)
        accn, filed, _form = self.latest_filing(ticker, forms)
        bare = accn.replace("-", "")
        base = f"https://www.sec.gov/Archives/edgar/data/{cik}/{bare}"
        listing = self._get_json(f"{base}/index.json")

        names = [
            item.get("name", "")
            for item in (listing.get("directory") or {}).get("item", [])
        ]
        instance = next(
            (n for n in names if n.endswith("_htm.xml")),
            next((n for n in names if n.endswith(".xml") and "cal" not in n
                  and "def" not in n and "lab" not in n and "pre" not in n), None),
        )
        if instance is None:
            raise MissingDataError(
                "XBRL instance document",
                ticker=ticker,
                hint=f"filing {accn} exposes no instance document to parse",
            )
        body = http_get(
            f"{base}/{instance}",
            cache=self.cache,
            headers={"User-Agent": _user_agent()},
        )
        return parse_instance(body), accn, filed
