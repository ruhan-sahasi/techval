"""The sum of the parts command, on a real conglomerate.

Nothing here touches the network. The command runs through
``typer.testing.CliRunner`` against a client that serves the committed fixtures,
so what a test asserts about the printed page is what the page really prints.

    DIS   the conglomerate. Three segments that do not sum to consolidated
          revenue, the same revenue tagged again by geography, and no segment
          assets at all. Company facts and daily closes were recorded so the sum
          of the parts has a real company to run on.
    ZS    the single-reportable-segment filer, which is a valid answer rather
          than a failure.
"""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path

import pytest
from typer.testing import CliRunner

from techval import commands_sotp as C
from techval.cli import app as cli_app
from techval.edgar import CompanyFacts
from techval.market import CsvSource
from techval.segments import SegmentReport
from techval.terminal import format_money
from conftest import (
    FIXTURES,
    PRICES,
    flat,
    load_facts,
    load_instance_file,
    usage_error,
)

# The date every fixture was retrieved, and the date every run below is pinned
# to, so the printed page does not change every morning.
AS_OF = "2026-09-10"

runner = CliRunner()


# --------------------------------------------------------------------------- #
# an offline client
# --------------------------------------------------------------------------- #


SUBMISSIONS = json.loads((FIXTURES / "submissions_tmt.json").read_text())["companies"]


class FixtureClient:
    """Everything ``commands_sotp`` asks an ``EdgarClient`` for, off disk."""

    def __init__(self, knowledge_date: date | None = None) -> None:
        self.knowledge_date = knowledge_date
        self.instance = {
            "DIS": FIXTURES / "instance_facts_DIS.json",
            "ZS": FIXTURES / "instance_facts_ZS.json",
        }

    def ticker_to_cik(self, ticker: str) -> int:
        return int(SUBMISSIONS[ticker.upper()]["cik"])

    def company_facts(self, ticker: str) -> CompanyFacts:
        return load_facts(ticker, knowledge_date=self.knowledge_date)

    def submissions(self, ticker: str) -> dict:
        return dict(SUBMISSIONS[ticker.upper()])

    def instance_facts(self, ticker, forms=("10-K", "10-Q")):
        return load_instance_file(self.instance[ticker.upper()])

    #: The 10-K behind Disney's fixtures, with the date it reached EDGAR.
    #: ``sotp`` reads the filing date to work out the knowledge date that brings
    #: the annual segment note and the trailing twelve months into the same
    #: window. The accession and the date are the real ones, and they match
    #: ``instance_facts_DIS.json``'s own header.
    TENKS = {
        "DIS": {
            "accession": "0001744489-25-000155",
            "filed": date(2025, 11, 13),
            "form": "10-K",
            "document": "dis-20250927.htm",
            "period": "2025-09-27",
        },
    }

    def filings(self, ticker, forms=("10-K",), since=None, limit=20):
        row = self.TENKS.get(ticker.upper())
        if row is None:
            return []
        if self.knowledge_date is not None and row["filed"] > self.knowledge_date:
            return []
        return [dict(row)]


@pytest.fixture(autouse=True)
def offline(monkeypatch, tmp_path):
    """Wire the command's own ``_setup`` to the fixtures.

    The constructors are replaced rather than ``_setup`` itself, so the knowledge
    date, the assumptions load and the market wiring inside it all still run. A
    test that stubbed ``_setup`` would prove the renderers work and nothing about
    whether ``--as-of`` reaches the client.
    """
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(
        C, "EdgarClient", lambda cache, knowledge_date=None: FixtureClient(knowledge_date)
    )
    monkeypatch.setattr(
        C, "make_price_source", lambda kind, cache, csv_dir=None: CsvSource(PRICES)
    )


def run(*args: str):
    result = runner.invoke(cli_app, [*args, "--as-of", AS_OF])
    if result.exception is not None and not isinstance(result.exception, SystemExit):
        raise result.exception
    return result


# --------------------------------------------------------------------------- #
# sotp
# --------------------------------------------------------------------------- #

PLAN = """
segments:
  Entertainment:
    metric: ebitda
    multiple: 9.0
    source: US diversified media peers, spot EV/EBITDA
  Experiences:
    metric: ebitda
    multiple: 13.0
    source: listed regional park operators at a premium for pricing power
  Sports:
    metric: ebitda
    multiple: 7.0
    source: a discount for the affiliate fee runoff
corporate:
  cost: 1100.0
conglomerate_discount: 0.0
"""

# The segments come out of the fiscal 2025 annual report and the consolidated
# figures out of the trailing twelve months, so the run has to be pinned to the
# annual report or the coverage check refuses on growth rather than on a missing
# segment. That refusal is itself tested below.
ANNUAL = "2025-11-14"


def sotp(tmp_path: Path, plan: str = PLAN, *args: str, as_of: str = ANNUAL):
    path = tmp_path / "plan.yaml"
    path.write_text(plan)
    result = runner.invoke(
        cli_app, ["sotp", "DIS", "--plan", str(path), "--as-of", as_of, *args]
    )
    if result.exception is not None and not isinstance(result.exception, SystemExit):
        raise result.exception
    return result


def test_the_sum_of_the_parts_names_the_company_as_a_reader_writes_it(tmp_path):
    result = sotp(tmp_path)
    assert result.exit_code == 0, result.output
    text = flat(result.output)
    assert " Walt Disney Co (DIS) sum of the parts, USD millions " in text


def test_sotp_refuses_without_a_plan_and_names_the_segments_to_price():
    result = run("sotp", "DIS")
    assert result.exit_code == 1
    assert "No plan supplied" in result.stdout
    assert "Entertainment, Experiences, Sports" in result.stdout
    assert "--emit-plan" in result.stdout


@pytest.mark.parametrize("asked", ["for no plan", "to write one"])
def test_a_company_with_one_segment_is_refused_before_a_plan_is(tmp_path, asked):
    """Zscaler tags nothing by segment. The command named the company as its own
    one segment, wrote a skeleton for it, and refused the plan once filled in.
    """
    path = tmp_path / "skeleton.yaml"
    options = ["--emit-plan", str(path)] if asked == "to write one" else []
    result = run("sotp", "ZS", *options)
    assert result.exit_code == 1
    text = flat(result.stdout)
    assert "nothing to break up" in text
    assert "emit-plan" not in text
    assert not path.exists()


def test_the_skeleton_carries_the_filers_own_segment_names(tmp_path):
    path = tmp_path / "skeleton.yaml"
    result = run("sotp", "DIS", "--emit-plan", str(path))
    assert result.exit_code == 0
    written = path.read_text()
    for segment in ("Entertainment", "Experiences", "Sports"):
        assert f"  {segment}:" in written
    # No default multiple ships in the skeleton. A default here is a number
    # nobody chose turning up inside a valuation.
    assert "multiple: 0.0" in written
    assert 'source: ""' in written


def test_the_skeleton_is_written_into_a_folder_that_did_not_exist(tmp_path):
    """The write raised FileNotFoundError, where the chart writers make theirs."""
    path = tmp_path / "plans" / "2026" / "skeleton.yaml"
    result = run("sotp", "DIS", "--emit-plan", str(path))
    assert result.exit_code == 0
    assert "  Entertainment:" in path.read_text(encoding="utf-8")


def test_a_folder_named_as_the_skeleton_is_refused_before_the_run(tmp_path):
    result = runner.invoke(cli_app, ["sotp", "DIS", "--emit-plan", str(tmp_path)])
    assert result.exit_code == 2
    text = usage_error(result.output)
    assert "Invalid value for '--emit-plan'" in text


@pytest.mark.parametrize("folder", ["plans [v2]", "plans [/v2]"])
def test_the_skeleton_is_reported_where_it_was_written(tmp_path, folder):
    """A path is printed as text: brackets in a folder name are not a style."""
    path = tmp_path / folder / "skeleton.yaml"
    path.parent.mkdir(parents=True)
    result = run("sotp", "DIS", "--emit-plan", str(path))
    assert result.exit_code == 0
    assert path.exists()
    # rich folds a long temporary path mid-word, so compare without whitespace.
    assert "".join(str(path).split()) in "".join(result.stdout.split())


def test_a_multiple_without_a_source_is_refused(tmp_path):
    result = sotp(
        tmp_path,
        "segments:\n  Entertainment:\n    metric: ebitda\n    multiple: 9.0\n",
    )
    assert result.exit_code == 1
    assert "missing: source" in result.stdout


@pytest.mark.parametrize("multiple", ["9x", "null", "[9, 10]", "yes"])
def test_a_segment_multiple_that_is_not_a_number_is_refused(tmp_path, multiple):
    """``float`` raised on the first three, a traceback, and took ``yes`` for 1.0x."""
    result = sotp(
        tmp_path,
        "segments:\n  Entertainment:\n    metric: ebitda\n"
        f"    multiple: {multiple}\n    source: diversified media peers\n",
    )
    assert result.exit_code == 1
    assert "segment 'Entertainment'" in flat(result.stdout)
    assert "which is not a number" in flat(result.stdout)


def test_a_source_left_empty_is_refused_as_a_blank_one_is(tmp_path):
    """YAML reads ``source:`` with nothing after it as null, which became "None"."""
    result = sotp(
        tmp_path,
        "segments:\n  Entertainment:\n    metric: ebitda\n    multiple: 9.0\n"
        "    source:\n",
    )
    assert result.exit_code == 1
    assert "with no source" in flat(result.stdout)


def test_the_sum_of_the_parts_prints_the_segment_readers_flags(tmp_path, monkeypatch):
    """A figure tagged twice is resolved to the first, with a flag saying so.

    The sum of the parts, which values the figure, did not print it: Experiences'
    operating income tagged a second time at 8,995 ahead of the filed 9,995 went
    into the valuation without a word.
    """
    payload = json.loads((FIXTURES / "instance_facts_DIS.json").read_text())
    payload["facts"].insert(
        0,
        {
            "tag": "OperatingIncomeLoss",
            "value": 8995e6,
            "unit": "USD",
            "start": "2024-09-29",
            "end": "2025-09-27",
            "dimensions": {"StatementBusinessSegmentsAxis": "ExperiencesSegmentMember"},
        },
    )
    doubled = tmp_path / "instance_facts_DIS.json"
    doubled.write_text(json.dumps(payload))

    def client(cache, knowledge_date=None):
        served = FixtureClient(knowledge_date)
        served.instance["DIS"] = doubled
        return served

    monkeypatch.setattr(C, "EdgarClient", client)
    result = sotp(tmp_path)
    assert result.exit_code == 0
    assert "OperatingIncomeLoss is tagged twice for ExperiencesSegmentMember" in flat(
        result.stdout
    )


def test_the_blank_figures_are_explained_under_the_table(tmp_path):
    """Four cells of Disney's table read n/a, and the reasons were never printed."""
    result = sotp(tmp_path)
    table, _, rest = flat(result.stdout).partition("Figures the filing does not give")
    assert table.count("n/a") == 4
    reasons = rest.partition("Reconciliation")[0]
    assert "- Capex for Experiences: tagged only split by a second axis" in reasons
    assert "- Assets for every segment: none tagged. ASC 280" in reasons


def _reconciliation(result) -> str:
    return flat(result.stdout).partition("Reconciliation")[2].partition("The parts")[0]


def test_the_reconciliation_names_what_the_filer_calls_the_residual(tmp_path):
    """The table said what a residual of either sign usually is, and Disney tags
    this one: Eliminations And Other, at the same 1,869. That it does is the
    stronger control, and the report never gave it.
    """
    text = _reconciliation(sotp(tmp_path))
    assert "which the filer tags as Eliminations And Other" in text
    assert "so no reported segment is missing" in text
    assert "usually" not in text


def test_a_residual_past_the_tolerance_foots_when_the_filing_names_it(tmp_path):
    """The row read "Within 2% tolerance", which 2.66% is not, and it foots."""
    report = SegmentReport(
        ticker="DIS",
        as_of=date(2022, 10, 1),
        segments=[],
        consolidated_revenue=82_722.0,
        reconciles=True,
        unallocated=-2_202.0,
        residual_is="Eliminations And Other",
    )
    with C.console.capture() as printed:
        C._render_reconciliation(report)
    text = flat(printed.get())
    assert "Named in the filing foots" in text
    assert "tolerance" not in text


@pytest.mark.parametrize(
    "residual, said",
    [
        (25.0, "a positive residual is usually a corporate or unallocated bucket"),
        (-25.0, "a negative residual is usually intersegment revenue"),
        (0.0, "the segments add up to the company"),
    ],
)
def test_a_residual_the_filer_does_not_tag_is_read_by_its_sign(residual, said):
    """One sentence for both signs left the reader to pick the half that applied."""
    assert C._residual_reading(residual, None).startswith(said)


def test_a_plan_with_no_segments_is_refused(tmp_path):
    result = sotp(tmp_path, "corporate:\n  cost: 10\n")
    assert result.exit_code == 1
    assert "carries no 'segments' mapping" in result.stdout


def test_a_plan_the_yaml_parser_rejects_is_refused_at_its_line(tmp_path):
    """A stray indent was a ScannerError, and no command catches one."""
    result = sotp(
        tmp_path, "segments:\n  Entertainment:\n    metric: ebitda\n     multiple: 9\n"
    )
    assert result.exit_code == 1
    text = "".join(result.stdout.split())
    assert "couldnotbereadasYAML" in text
    assert "line4" in text


def test_sotp_shows_the_multiple_its_source_and_the_value_it_bought(tmp_path):
    result = sotp(tmp_path)
    assert result.exit_code == 0
    out = result.stdout
    assert "Where each multiple came from" in out
    assert "listed regional park operators" in out
    # Experiences EBITDA is 9,995 of operating income plus 2,823 of D&A, at 13x.
    assert "12,818" in out
    assert "166,634" in out
    # Entertainment's is 4,674 plus 825, less the 439 its investees earned, at 9x.
    assert "5,060" in out
    assert "45,540" in out


def test_sotp_shows_the_corporate_drag_and_how_it_was_allocated(tmp_path):
    """A sum of the parts that hides this is an argument for a chosen answer."""
    result = sotp(tmp_path)
    out = result.stdout
    assert "The holding company" in out
    assert "1,100" in out
    assert "enterprise-value-weighted average of the segment earnings multiples" in out
    assert "(12,868)" in out


def test_sotp_without_a_corporate_cost_says_the_total_is_overstated(tmp_path):
    plan = PLAN.replace("corporate:\n  cost: 1100.0\n", "")
    result = sotp(tmp_path, plan)
    assert result.exit_code == 0
    assert "not supplied" in result.stdout
    assert "values the holding company's own overhead at zero" in result.stdout


def test_the_bridge_walks_from_the_parts_to_a_price_per_share(tmp_path):
    result = sotp(tmp_path)
    out = result.stdout
    for line in (
        "Gross value of the parts",
        "Capitalised corporate cost",
        "Conglomerate discount",
        "Enterprise value, sum of the parts",
        "Equity value",
        "Value per share",
        "Enterprise value, market",
        "Gap per share",
    ):
        assert line in out


def test_the_share_of_revenue_is_headed_with_what_it_is_a_share_of(tmp_path):
    """Each share is of consolidated revenue, so with the 1,869mm eliminated the
    column sums to 102.0%, and the flag below it gives Experiences 37.5% of the
    segments' own revenue. Headed "% of total", the 38.3% it printed for
    Experiences read as a second answer to the flag's question."""
    text = flat(sotp(tmp_path).output)
    assert (
        " Segment Revenue % of consolidated Operating income Margin D&A Capex "
        "Assets Entertainment 42,466 45.0% "
    ) in text
    assert "% of total" not in text


def test_the_bridge_deducts_the_claims_and_names_the_shares_it_divides_by(tmp_path):
    """It stepped from the parts' enterprise value of 223,827 straight to equity
    value of 182,591 and on to $100.82 a share, so the 41,236mm of debt and
    minority interest net of cash, and the share count, were not on the page."""
    text = flat(sotp(tmp_path).output)
    assert (
        " Enterprise value, sum of the parts 219,347 Net debt and other claims "
        "(41,236) Long-term investments 8,097 Equity value 186,208 Diluted shares "
        "(mm) 1,811 Value per share $102.82 "
    ) in text


def test_the_gap_is_labelled_in_the_units_it_is_given_in(tmp_path):
    """The walk is in millions, and the gap was labelled "Gap, dollars" over a
    figure of 9,013, which read as nine thousand dollars."""
    text = flat(sotp(tmp_path).output)
    assert " Gap, USD millions (5,395) Gap, % of market EV -2.4% " in text
    assert "Gap, dollars" not in text


# Experiences at 14x rather than 13x lifts the parts about 6,500mm above the
# market, where the plan as written leaves them 5,395mm below it.
ABOVE = PLAN.replace("multiple: 13.0", "multiple: 14.0")


def test_the_conglomerate_question_is_reported_honestly(tmp_path):
    """The gap is called what it is, and the measured discount is the study's own.
    It read "5% to 15%" on the word of two studies: Berger and Ofek measured 13%
    to 15%, and Lang and Stulz give a lower Tobin's q and no such percentage."""
    out = flat(sotp(tmp_path, ABOVE).stdout)
    assert " above what the market pays for the whole. That gap is the break-up " in out
    assert "not automatically an opportunity" in out
    assert "break-up case rather than the status quo" in out
    assert "Berger and Ofek measured diversified firms" in out
    assert "5% to 15%" not in out


def test_parts_below_the_market_make_no_break_up_argument(tmp_path):
    """Disney's parts came out 9,013mm below the market, and the paragraph went
    on to call that gap the break-up argument and to warn that "the excess is
    not automatically an opportunity", a reading of parts above the market.
    Below it, the errors to look for point the other way as well."""
    out = flat(sotp(tmp_path).stdout)
    assert (
        " The parts come out 5,395mm below what the market pays for the whole, so "
        "on these multiples there is no break-up argument. The gap is still the "
        "first place to look for an error, and below the market it points to a "
        "multiple set too low, a business or holding no segment carries, or a "
        "corporate cost overstated, long before it is a premium the market pays "
        "for the combination. "
    ) in out
    assert "not automatically an opportunity" not in out
    assert "Berger and Ofek measured diversified firms" in out
    # Said once, in the notes the page shows too, not again under the bridge.
    assert out.count("No conglomerate discount") == 1


def test_a_discount_can_be_applied_and_is_argued_with_when_it_is(tmp_path):
    result = sotp(tmp_path, PLAN, "--discount", "0.10")
    assert result.exit_code == 0
    assert "10.0% conglomerate discount" in result.stdout
    assert "tuned until the sum of the parts agrees" in result.stdout


def test_a_zero_discount_prints_as_zero_rather_than_as_minus_zero(tmp_path):
    """The module stores deductions negative, so an unused line arrives as -0.0.

    Printed raw that reads as a rounding artefact on a line that was in fact not
    used at all.
    """
    assert format_money(-0.0) == "0"
    result = sotp(tmp_path)
    row = next(
        line for line in result.stdout.splitlines() if "Conglomerate discount" in line
    )
    assert row.split()[-1] == "0"


def test_the_closing_line_says_whether_the_parts_and_the_whole_share_a_window(
    tmp_path,
):
    """It gave two dates and then "Where those two periods differ, the parts and
    the whole are measured over different windows", which left the reader to
    compare 2025-09-27 with 2025-09-27."""
    out = flat(sotp(tmp_path).stdout)
    assert (
        " The segments and the consolidated figures both cover the twelve months to "
        "2025-09-27, so the parts and the whole are measured over one window. "
    ) in out
    assert "Where those two periods differ" not in out

    # A run a quarter on, which the flag before the results has already named.
    class Dated:
        def __init__(self, day: date):
            self.as_of = day

    assert C._windows(Dated(date(2025, 9, 27)), Dated(date(2025, 12, 27))) == (
        "The segments cover the year ended 2025-09-27 and the consolidated figures "
        "the twelve months to 2025-12-27, so the parts and the whole are measured "
        "over different windows, as the flag above says."
    )


def test_the_opening_line_writes_the_price_as_a_price(tmp_path):
    """"at 105.80 a share" opened the report, and the bridge at its foot wrote
    the same close as "Share price $105.80"."""
    out = flat(sotp(tmp_path).stdout)
    assert " twelve months to 2025-09-27 at $105.80 a share. " in out


def test_the_period_mismatch_is_named_before_the_coverage_check_refuses(tmp_path):
    """The parts are annual and the whole is trailing twelve months.

    Disney's segments cover the year to 2025-09-27 and its consolidated revenue
    covers the twelve months to 2026-06-27, so the segments, less what they sell
    each other, come to 95.5% of the company and ``run_sotp`` refuses. That
    refusal is right: a sum of the parts over segments that do not cover the
    company values the missing part at zero.
    What the command adds is saying which two periods are involved and how to
    pin them together, before the refusal lands.
    """
    result = sotp(tmp_path, PLAN, as_of="2026-09-10")
    assert result.exit_code == 1
    out = flat(result.stdout)
    assert "the segments cover the year ended 2025-09-27" in out
    assert "95.5% of the company" in out


def test_the_period_mismatch_names_a_pin_that_works_and_the_one_that_does_not(tmp_path):
    """The remedy, which used to make the problem worse.

    The FLAG said "pin the whole run to the annual report with --as-of
    2025-09-27". Disney's FY2025 10-K reached EDGAR on 2025-11-13, so that date
    reads the company as it was knowable seven weeks BEFORE the filing exists:
    the engine falls back to the FY2024 segment footnote, which carries no
    depreciation and amortisation for Experiences, and the run then fails with a
    different MissingDataError. A reader who followed the instruction was further
    from an answer than when they started.

    The date the command now names is the day after the filing date, which is the
    same 2025-11-14 that every other sotp test in this file already pins to.
    """
    result = sotp(tmp_path, PLAN, as_of="2026-09-10")
    out = flat(result.stdout)
    assert "--as-of 2025-11-14" in out
    assert "reached EDGAR on 2025-11-13" in out
    assert "Do NOT pin to 2025-09-27" in out
    assert "--as-of 2025-09-27" not in out


def test_the_pin_the_flag_names_is_the_one_that_completes(tmp_path):
    """Follow the instruction and the run finishes. That is the whole test."""
    result = sotp(tmp_path, PLAN, as_of="2025-11-14")
    assert result.exit_code == 0
    assert "the segments cover the year ended" not in result.stdout


def test_the_cross_checks_name_the_wedge_between_revenue_and_value(tmp_path):
    """The mix is the valuation, and the check states it in one line."""
    text = flat(sotp(tmp_path).stdout)
    assert (
        " FLAG: The largest segment is Experiences: 71.8% of the value of the parts "
        "at 13.0x EV/EBITDA and 37.5% of segment revenue, a wedge of +34.2 points. "
    ) in text
    assert "the consolidated multiple this company trades on is the wrong multiple" in text
