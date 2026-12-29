"""The command line, end to end on the committed fixtures.

Every command is reachable: the four defined in ``cli.py`` and the two mounted
from their own modules answer ``--help``, no two claim a name, and a value an
option cannot take is refused as typed rather than failing late under another
name. The value report carries its sections, the merger command renders to its
last row, and the carryforward and the share count reach the page. Nothing here
touches the network: the CLI's own constructors are pointed at the fixtures.
"""

from __future__ import annotations

import json
import re
from dataclasses import replace
from datetime import date
from pathlib import Path

import pytest
from typer.testing import CliRunner

from techval import cli as C
from techval import commands_peers, commands_sotp, tags
from techval.dcf import run_dcf
from techval.edgar import CompanyFacts, Provenance
from techval.ev_bridge import build_ev_bridge
from techval.errors import MissingDataError
from techval.financials import build_financials
from techval.market import CsvSource
from techval.merger import run_merger
from techval.wacc import compute_wacc
from conftest import (
    FIXTURES,
    PRICES,
    flat,
    load_facts,
    load_instance_file,
    usage_error,
)

AS_OF = "2026-09-10"

runner = CliRunner()


SUBMISSIONS = json.loads((FIXTURES / "submissions_tmt.json").read_text())["companies"]


class FixtureClient:
    """The committed payloads, standing in for a network client."""

    def __init__(self, knowledge_date: date | None = None) -> None:
        self.knowledge_date = knowledge_date

    def ticker_to_cik(self, ticker: str) -> int:
        return self.company_facts(ticker).cik

    def company_facts(self, ticker: str) -> CompanyFacts:
        return load_facts(ticker, knowledge_date=self.knowledge_date)

    def submissions(self, ticker: str) -> dict:
        return dict(SUBMISSIONS.get(ticker.upper(), {}))

    def instance_facts(self, ticker, forms=("10-K", "10-Q")):
        return load_instance_file(FIXTURES / f"instance_facts_{ticker.upper()}.json")

    def filings(self, ticker, forms=("10-K",), since=None, limit=20):
        return []


@pytest.fixture(autouse=True)
def offline(monkeypatch, tmp_path):
    """Point the CLI's own constructors at the fixtures.

    The constructors are replaced rather than ``_setup``: stubbing ``_setup``
    would prove the renderers work and nothing about whether the assumptions
    actually reach them.

    The run happens in the test's own directory, so the football chart a value
    run writes to out/ lands there and not over the one the README shows.
    """
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(
        C, "EdgarClient", lambda cache, knowledge_date=None: FixtureClient(knowledge_date)
    )
    monkeypatch.setattr(
        C, "make_price_source", lambda kind, cache, csv_dir=None: CsvSource(PRICES)
    )
    # The football field writes a PNG. Sending it to a temp directory keeps the
    # suite from depositing files in the working tree.
    monkeypatch.chdir(tmp_path)


def _config(tmp_path: Path, body: str = "") -> Path:
    """An assumptions file with a pinned risk-free rate and a real peer set."""
    path = tmp_path / "assumptions.yaml"
    path.write_text(
        "market:\n"
        "  risk_free_rate: 0.0483\n"
        "comps:\n"
        "  peers: [CRWD, MDB, ZS]\n" + body
    )
    return path


def run_value(*args: str):
    result = runner.invoke(C.app, ["value", "DDOG", "--as-of", AS_OF, *args])
    if result.exception is not None and not isinstance(result.exception, SystemExit):
        raise result.exception
    return result


# --------------------------------------------------------------------------- #
# the mount
# --------------------------------------------------------------------------- #


MOUNTED = (commands_sotp, commands_peers)
ORIGINAL = ("value", "comps", "merger", "fetch")


def _command_names(module) -> list[str]:
    names = []
    for command in module.app.registered_commands:
        names.append(command.name or command.callback.__name__.replace("_", "-"))
    return names


def test_every_command_is_listed_in_help():
    """A module that is not mounted cannot be invoked, so it is not shipped."""
    result = runner.invoke(C.app, ["--help"])
    assert result.exit_code == 0
    names = [*ORIGINAL] + [n for module in MOUNTED for n in _command_names(module)]
    assert sorted(names) == ["comps", "fetch", "merger", "peers", "sotp", "value"]
    for name in names:
        assert name in result.output, f"{name} is missing from --help"


def test_no_command_name_collides():
    """Flat mounting means two modules cannot both own a name.

    ``add_typer`` with no name merges rather than nesting, which is what keeps
    the invocation the command modules document in their own docstrings. The
    price is that a duplicate name would quietly shadow, so it is asserted here.
    """
    seen: dict[str, str] = {}
    for module in MOUNTED:
        for name in _command_names(module):
            assert name not in seen, f"{name} claimed by {seen[name]} and {module.__name__}"
            seen[name] = module.__name__
    for name in ORIGINAL:
        assert name not in seen, f"{name} collides with an original command"


@pytest.mark.parametrize("name", [*ORIGINAL, "sotp", "peers"])
def test_each_command_answers_help(name):
    """Reachable, not merely listed."""
    result = runner.invoke(C.app, [name, "--help"])
    assert result.exit_code == 0
    assert name in result.output


@pytest.mark.parametrize(
    "args",
    [
        ["peers", "DDOG", "--n", "0"],
        ["peers", "DDOG", "--n", "-3"],
        ["peers", "DDOG", "--k", "0"],
    ],
)
def test_a_count_below_one_is_refused_as_typed(args):
    """``peers --n 0`` fitted the encoder and showed the default eight, and
    ``peers --n -3`` or ``--k 0`` fitted it and then refused "k must be at
    least 1" after the work was done."""
    result = runner.invoke(C.app, args)
    assert result.exit_code == 2
    assert f"Invalid value for '{args[-2]}'" in usage_error(result.output)


def test_a_word_outside_an_options_choices_is_refused_as_typed():
    """``--on-negative`` read any word but nil as raise, so a typo ran the other
    mode without saying so."""
    result = runner.invoke(C.app, ["sotp", "DIS", "--on-negative", "nill"])
    assert result.exit_code == 2
    assert "Invalid value for '--on-negative'" in usage_error(result.output)


@pytest.mark.parametrize(
    "args",
    [
        ["value", "DDOG", "--as-of", "2024-1-1"],
        ["comps", "DDOG", "--as-of", "2024-1-1"],
        ["merger", "CRWD", "ZS", "--as-of", "2024-1-1"],
        ["fetch", "DDOG", "--as-of", "2024-1-1"],
        ["sotp", "DIS", "--as-of", "2024-1-1"],
        ["peers", "DDOG", "--as-of", "2024-1-1"],
    ],
)
def test_a_date_that_is_not_yyyy_mm_dd_is_refused_as_typed(args):
    """Each of these read the date with ``date.fromisoformat`` inside a handler
    that catches only the package's own errors, so 2024-1-1 was a traceback."""
    result = runner.invoke(C.app, args)
    assert result.exit_code == 2
    text = usage_error(result.output)
    assert "Invalid value for" in text
    assert "'2024-1-1' is not a YYYY-MM-DD date" in text


# --------------------------------------------------------------------------- #
# the value report
# --------------------------------------------------------------------------- #


def test_the_value_report_carries_its_sections(tmp_path):
    result = run_value("-c", str(_config(tmp_path)))
    assert result.exit_code == 0
    for heading in (
        "normalized TTM",
        "Enterprise value bridge",
        "WACC buildup",
        "Discounted cash flow",
        "Sensitivities",
        "Trading comparables",
        "Output",
    ):
        assert heading in result.output, heading


# --------------------------------------------------------------------------- #
# the target's bridge notes are printed once, wherever its comps are
# --------------------------------------------------------------------------- #


def _targets_bridge(config: Path):
    """DDOG's bridge as the comps build it, on diluted WASO."""
    assumptions, client, market = C._setup(config, True, AS_OF)
    fin = build_financials("DDOG", facts=client.company_facts("DDOG"))
    return build_ev_bridge(fin, market.spot("DDOG"), assumptions)


def test_the_comps_command_prints_what_the_targets_bridge_noted(tmp_path):
    """``comps DDOG`` prints no bridge, yet its implied prices walk back to
    equity through Datadog's. None of that bridge's notes were printed, so the
    command never said that the convertible notes sit in debt for want of a
    conversion price, or how to supply one."""
    config = _config(tmp_path)
    result = runner.invoke(C.app, ["comps", "DDOG", "--as-of", AS_OF, "-c", str(config)])
    assert result.exit_code == 0, result.output
    text = flat(result.output)
    notes = _targets_bridge(config).notes
    assert any("Set convertibles.conversion_price" in n for n in notes)
    for note in notes:
        assert text.count(note) == 1, note


def test_the_peers_flags_are_headed_as_flags(tmp_path):
    """A peer's flags open with its bridge's notes, which suppress nothing:
    Zscaler's convertible notes and CrowdStrike's net cash were listed under
    "Suppressed multiples". The list is headed as the other commands head theirs."""
    config = _config(tmp_path)
    result = runner.invoke(C.app, ["comps", "DDOG", "--as-of", AS_OF, "-c", str(config)])
    assert result.exit_code == 0, result.output
    text = flat(result.output)
    assert "Suppressed multiples" not in text
    assert " Flags - CRWD: Enterprise value sits " in text


def test_the_comps_tables_print_their_peer_counts_as_whole_numbers(tmp_path):
    """Three peers are 3, not 3.0, in the statistics and the implied values.

    Each table is a frame of floats, so the count sat among the multiples with
    a decimal place it never had. A multiple keeps its decimal, so only the
    count row and column change.
    """
    config = _config(tmp_path)
    result = runner.invoke(C.app, ["comps", "DDOG", "--as-of", AS_OF, "-c", str(config)])
    assert result.exit_code == 0, result.output
    text = flat(result.output)
    assert " n 3 3 0 0 0 Min 7.4x 9.6x NM NM NM " in text
    assert " EV/Revenue 3 3,967 8.5x 24.1x " in text
    assert " EV/Gross Profit 3 3,154 11.4x 32.3x " in text


def test_the_peer_statistics_are_written_as_multiples(tmp_path):
    """The peer table writes a multiple as 38.6x, and the page writes the implied
    table's quartiles the same way, but the statistics under the peer table and
    the quartiles beside the implied values printed bare: "Min 7.4 9.6", "8.5
    24.1". The count of peers beside them stays a count."""
    config = _config(tmp_path)
    args = ["comps", "DDOG", "--as-of", AS_OF, "-c", str(config)]
    result = runner.invoke(C.app, args)
    assert result.exit_code == 0, result.output
    text = flat(result.output)
    assert " n 3 3 0 0 0 Min 7.4x 9.6x NM NM NM p25 8.5x 11.4x NM NM NM " in text
    assert " Median 9.6x 13.2x NM NM NM " in text
    assert " EV/Revenue 3 3,967 8.5x 24.1x 33,778 95,633 102.95 271.53 " in text


def test_the_implied_values_print_each_kind_of_figure_as_its_kind(tmp_path):
    """Disney's implied price range printed as "447.0" beside "1,314": one
    rule by size gave a figure one decimal under 1,000 and none above it.
    Prices are quoted to the cent, as the page and the DCF quote them, and
    millions are whole whatever their size."""
    config = _config(tmp_path)
    result = runner.invoke(C.app, ["comps", "DIS", "--as-of", AS_OF, "-c", str(config)])
    assert result.exit_code == 0, result.output
    text = flat(result.output)
    assert " EV/Revenue 3 98,861 8.5x 24.1x 841,825 2,383,422 450.76 1,317.43 " in text
    # The peers' own prices are quoted the same way.
    assert " CRWD 207.80 212,535 " in text


def test_no_comps_header_is_cut_short(tmp_path):
    """Thirteen columns overflow the console, and rich narrowed the widest
    together: a header with a space wrapped, but EV/Revenue and EV/EBITDA,
    which cannot, printed as "EV/Reve…" and "EV/EBIT…", the second a different
    multiple's name. A one-word header keeps its width now and the others wrap.
    """
    config = _config(tmp_path)
    result = runner.invoke(C.app, ["comps", "DDOG", "--as-of", AS_OF, "-c", str(config)])
    assert result.exit_code == 0, result.output
    assert "…" not in result.output
    assert " EV/Revenue EV/Gross Profit EV/EBITDA EV/EBIT P/E " in flat(result.output)


def test_a_statement_header_names_the_company_as_a_reader_writes_it(tmp_path):
    """EDGAR registers Disney as "WALT DISNEY CO/", in capitals and with the
    slash its state of incorporation hangs from. The page already says Walt
    Disney Co; the command line said what EDGAR said."""
    config = _config(tmp_path)
    result = runner.invoke(C.app, ["fetch", "DIS", "--as-of", AS_OF, "-c", str(config)])
    assert result.exit_code == 0, result.output
    assert " Walt Disney Co (DIS) normalized TTM, USD millions " in flat(result.output)
    assert "WALT DISNEY" not in result.output


def test_a_provenance_note_sits_in_its_own_row():
    """Listed apart under "Provenance notes", sorted and deduplicated, a note
    such as "day-weighted average, not a sum" no longer said which figure it
    was about. The page sets each note in its row's method cell, and so does
    the command line now."""
    absent = Provenance(
        "long-term debt", None, "absent, defaulted",
        note="no tag reports this; read as zero",
    )
    assert C._provenance_cells(absent.as_row()) == [
        "long-term debt", "-", "absent, defaulted. No tag reports this; read as zero",
        "-", "-", "-",
    ]
    tiled = Provenance(
        "revenue", "Revenues", "2 periods tiled to twelve months",
        periods=["2025-07-01..2025-12-31", "2026-01-01..2026-06-30"],
    )
    # Each period is as wide as the column, so the comma joining two wrapped
    # onto a line of its own. They stand one to a line.
    assert C._provenance_cells(tiled.as_row())[2:4] == [
        "2 periods tiled to twelve months",
        "2025-07-01..2025-12-31\n2026-01-01..2026-06-30",
    ]


def test_the_provenance_table_leaves_no_comma_alone_and_no_note_apart(tmp_path):
    result = runner.invoke(
        C.app, ["fetch", "DDOG", "--as-of", AS_OF, "-c", str(_config(tmp_path))]
    )
    assert result.exit_code == 0, result.output
    assert "Provenance notes" not in result.output
    assert not re.search(r"\s,\s", result.output)


def test_the_provenance_table_is_headed_as_the_page_heads_it(tmp_path):
    """It was headed with the row's own keys, "concept tag method period form
    filed", where every other table is headed in words and the page heads the
    same columns "Concept", "Tag", "Method" and "Last filed"."""
    result = runner.invoke(
        C.app, ["fetch", "DDOG", "--as-of", AS_OF, "-c", str(_config(tmp_path))]
    )
    assert result.exit_code == 0, result.output
    text = flat(result.output)
    assert re.search(
        r" Provenance ─+ Concept Tag Method Period Form Last filed revenue ", text
    ), text


def test_the_fetch_report_writes_its_price_as_a_price(tmp_path):
    """It closed on "Price 225.27 from csv", where the bridge the same price
    feeds writes "Share price $225.27"."""
    result = runner.invoke(
        C.app, ["fetch", "DDOG", "--as-of", AS_OF, "-c", str(_config(tmp_path))]
    )
    assert result.exit_code == 0, result.output
    assert re.search(r"Price \$\d[\d,]*\.\d\d from csv", flat(result.output))


def test_the_value_report_prints_the_targets_bridge_notes_once(tmp_path):
    """Its bridge section prints them, so the comps further down do not."""
    config = _config(tmp_path)
    text = flat(run_value("-c", str(config)).output)
    caveat = next(
        n for n in _targets_bridge(config).notes if "Set convertibles.conversion_price" in n
    )
    assert text.count(caveat) == 1


# --------------------------------------------------------------------------- #
# the merger command renders to its last row with purchase accounting on
# --------------------------------------------------------------------------- #


MERGER_BODY = (
    "merger:\n"
    "  offer_premium: 0.30\n"
    "  purchase_accounting:\n"
    "    enabled: true\n"
)


def run_merger_command(*args: str):
    result = runner.invoke(C.app, ["merger", "DDOG", "MDB", "--as-of", AS_OF, *args])
    if result.exception is not None and not isinstance(result.exception, SystemExit):
        raise result.exception
    return result


def test_merger_with_purchase_accounting_renders_to_the_last_row(tmp_path):
    """The flag's own section prints rather than dying at the accretion row.

    ``accretion_by_year`` holds (year, dollars, percent or None) tuples, and the
    renderer iterated them as if they were scalars, so every run with
    ``merger.purchase_accounting.enabled`` computed a correct model and then
    crashed formatting the last row of the pro forma table. Nothing in the suite
    ran the command end to end with the flag on, which is how it survived: this
    is that test.
    """
    result = run_merger_command("-c", str(_config(tmp_path, MERGER_BODY)))
    assert result.exit_code == 0
    assert "Purchase accounting: opening balance sheet" in result.output
    assert "Pro forma" in result.output
    assert "Accretion / (dilution)" in result.output
    # The sweep runs on the tax actually paid, so it prints beside the book charge.
    assert "Cash taxes" in result.output and "Free cash flow" in result.output
    assert "Change in working capital" in result.output
    assert "under its cap" not in result.output
    assert "Cost to achieve" not in result.output


def test_percentages_past_a_thousand_carry_a_separator(tmp_path):
    """DDOG's dilution of MDB runs past 1,000% of its thin standalone EPS, and
    the pro forma row printed "-1238.2%" under "(5.124)" and "2,027"."""
    result = run_merger_command("-c", str(_config(tmp_path, MERGER_BODY)))
    assert result.exit_code == 0
    text = flat(result.output)
    assert " Accretion / (dilution), % -1,231.8% -1,213.4% -1,192.1% " in text
    assert not re.search(r"\d{4}\.\d%", text)


def test_a_deal_accretive_before_synergies_needs_none_to_break_even(tmp_path):
    """DDOG buying DIS is accretive with no synergies at all, and the line
    printed "Pre-tax synergies to break even: (4,241)mm": a negative amount
    of synergies, left for the reader to turn into room for dis-synergies."""
    config = str(_config(tmp_path, MERGER_BODY))
    result = runner.invoke(
        C.app, ["merger", "DDOG", "DIS", "--as-of", AS_OF, "-c", config]
    )
    assert result.exit_code == 0, result.output
    assert (
        " Pre-tax synergies to break even: none. The deal is accretive before "
        "synergies and stays so through 4,241mm a year of pre-tax dis-synergies at "
        "run rate. "
    ) in flat(result.output)
    needed = flat(run_merger_command("-c", config).output)
    assert " Pre-tax synergies to break even: 1,021mm " in needed


def test_the_comps_notes_count_a_set_of_one_as_one(tmp_path):
    """Zscaler's 2024 peer set comes down to one name, and the notes read "1 of 1
    peers contributed a value. A percentile over that many names is a
    quotation", and "1 of 2 requested peers could not be built and are listed
    separately"."""
    config = str(_config(tmp_path))
    args = ["value", "ZS", "--as-of", "2024-06-30", "-c", config]
    result = runner.invoke(C.app, args)
    assert result.exit_code == 0, result.output
    text = flat(result.output)
    assert (
        " EV/Revenue: 1 of 1 peer contributed a value. A percentile over 1 name "
        "is a quotation, not a distribution. "
    ) in text
    assert (
        " 1 of 2 requested peers could not be built and is listed separately. "
    ) in text

    # Two names still read as two.
    text = flat(runner.invoke(C.app, ["value", "ZS", "-c", config]).output)
    assert (
        " EV/Revenue: 2 of 2 peers contributed a value. A percentile over 2 names "
        "is a quotation, not a distribution. "
    ) in text


def test_an_excluded_peers_refusal_reads_as_a_sentence(tmp_path):
    """MongoDB drops out of Zscaler's 2024 comp set. Its reason read "could not
    source 'diluted shares' for MDB over period twelve months ended 2024-04-30",
    then "these tags exist" about the one that does, the two lines under it set
    flush with the bullet."""
    config = str(_config(tmp_path))
    args = ["value", "ZS", "--as-of", "2024-06-30", "-c", config]
    result = runner.invoke(C.app, args)
    assert result.exit_code == 0, result.output
    filed, single = tags.single(tags.DILUTED_SHARES)
    assert (
        " - MDB: could not source 'diluted shares' for MDB over the twelve months "
        f"ended 2024-04-30 us-gaap tags tried (in order): {filed}, {single} hint: "
        f"{filed} exists but does not report enough periods to tile a trailing "
        "twelve months "
    ) in flat(result.output)
    assert f"\n    us-gaap tags tried (in order): {filed}, " in result.output


def test_the_bridge_names_the_earnings_its_multiples_use_in_a_sentence(tmp_path):
    """It read "Multiples pair this EV with EBITDA (after operating lease cost,
    per ASC 842) = 78.3.", an equals sign in a sentence, and "= n/a." where the
    figure cannot be formed. The figure is in millions, as the report's other
    sentences give one, and its absence is said in words."""
    config = str(_config(tmp_path))
    text = flat(run_value("-c", config).output)
    assert (
        " Multiples pair this EV with EBITDA (after operating lease cost, per ASC "
        "842) of 85mm. "
    ) in text
    args = ["value", "ZS", "--as-of", "2024-06-30", "-c", config]
    result = runner.invoke(C.app, args)
    assert result.exit_code == 0, result.output
    assert (
        " Multiples pair this EV with EBITDA (after operating lease cost, per ASC "
        "842), which cannot be formed from this filer's tags. "
    ) in flat(result.output)


def test_no_lease_inclusive_value_is_printed_without_a_lease_liability(tmp_path):
    """Disney tags its operating lease liability in its annual report only, so
    none is read at a quarter's balance sheet, and the line under the bridge
    read "EV excluding operating leases 235,893 including 235,893": a company
    paying 773mm a year in lease cost, priced as though it had no leases."""
    config = str(_config(tmp_path))
    result = runner.invoke(C.app, ["value", "DIS", "--as-of", AS_OF, "-c", config])
    assert result.exit_code == 0, result.output
    text = flat(result.output)
    assert (
        " EV excluding operating leases 228,266. No operating lease liability is "
        "read at 2026-06-27, though 773mm of operating lease cost is, so there is "
        "no figure including them. "
    ) in text
    assert "including 228,266" not in text

    # A filer whose liability is read keeps both figures.
    text = flat(run_value("-c", config).output)
    assert " EV excluding operating leases 78,659 including 78,952 " in text


def test_a_grid_narrower_than_its_title_keeps_the_title_on_one_line(tmp_path):
    """The table's title wrapped at the table's own width, so the five-column
    grid under it was headed "Implied price per share: WACC by" with "terminal
    growth" on a line of its own, splitting the name of an axis. The title now
    sits on its own line above the grid, which keeps its width."""
    result = run_value("-c", str(_config(tmp_path)))
    lines = [
        re.sub(r"\x1b\[[0-9;]*m", "", line).rstrip()
        for line in result.output.splitlines()
    ]
    assert "Implied price per share: WACC by terminal growth" in lines, lines
    grid = lines.index("Implied price per share: WACC by terminal growth") + 1
    assert re.fullmatch(r"WACC +1\.5% +2\.0% +2\.5% +3\.0% +3\.5%", lines[grid])


def test_a_span_of_dates_in_a_note_reads_as_prose(tmp_path):
    """The engine writes a span of dates as 2024-09-29..2025-09-27, the form the
    page reads and sets as "29 Sep 2024 to 27 Sep 2025". Printed as it came,
    Disney's lease cost note read "the figure shown covers
    2024-09-29..2025-09-27, not the trailing twelve months"."""
    result = runner.invoke(
        C.app, ["value", "DIS", "--as-of", AS_OF, "-c", str(_config(tmp_path))]
    )
    assert result.exit_code == 0, result.output
    text = flat(result.output)
    assert (
        "the figure shown covers 2024-09-29 to 2025-09-27, not the trailing twelve "
        "months."
    ) in text
    assert "2024-09-29..2025-09-27" not in text


def test_the_projection_sets_its_millions_to_one_precision(tmp_path):
    """Sized cell by cell, Datadog's taxes read "4.7 70.5 152 245 341", and the
    working capital change "-39.7 -38.7 -34.6 -27.2 -16.9", with a minus where
    the statement and the bridge above it bracket a negative. The page sets the
    money rows to one precision, whole millions once any of them reaches a
    thousand, so each year's figures line up down its column."""
    text = flat(run_value("-c", str(_config(tmp_path))).output)
    rows = (("Taxes", "NOPAT"), ("Change in NWC", "SBC"), ("FCFF", "Discount"))
    for label, after in rows:
        row = re.search(rf" {label}((?: \S+){{5}}) {after} ", text)
        assert row, (label, text)
        cells = row.group(1).split()
        assert all(re.fullmatch(r"\(?\d[\d,]*\)?", c) for c in cells), (label, cells)
    assert re.search(r" Change in NWC \(\d", text), text


def test_every_sensitivity_cell_keeps_its_decimal(tmp_path):
    """Buying Disney moves DDOG's EPS by more than 1,000% at some mixes, and the
    grid dropped the decimal above 1,000: "-916.9" stood over "-1,138", and
    "865.4" beside "1,085". Every cell is one kind of figure, so every cell takes
    one decimal place, as the page's grid does."""
    config = str(_config(tmp_path, MERGER_BODY))
    result = runner.invoke(
        C.app, ["merger", "DDOG", "DIS", "--as-of", AS_OF, "-c", config]
    )
    assert result.exit_code == 0, result.output
    grid = flat(result.output).split(" 100% stock ")[1].split(" Cross-checks")[0]
    tokens = grid.split()
    assert len(tokens) == 30, grid
    for i in range(0, 30, 6):
        premium, cells = tokens[i], tokens[i + 1 : i + 6]
        assert re.fullmatch(r"\d+\.\d%", premium), grid
        assert all(re.fullmatch(r"-?[\d,]+\.\d", c) for c in cells), cells


def test_the_merger_command_prints_the_targets_capped_carryforward(tmp_path):
    body = MERGER_BODY + (
        "    acquirer_carryforward: 1000\n"
        "    target_carryforward: 3000\n"
        "    long_term_tax_exempt_rate: 0.034\n"
    )
    result = run_merger_command("-c", str(_config(tmp_path, body)))
    assert result.exit_code == 0
    text = flat(result.output)
    assert "Of which the target's, under its cap" in text
    assert "Carryforwards at close shelter the sweep's cash taxes" in text

    # The opening balance sheet it prints books the target's balance at the rate.
    assumptions, client, market = C._setup(_config(tmp_path, body), True, AS_OF)
    acq_fin, acq_price, acq_bridge = C._load("DDOG", client, market, assumptions)
    tgt_fin, tgt_price, tgt_bridge = C._load("MDB", client, market, assumptions)
    opening = run_merger(
        acq_fin, tgt_fin, acq_bridge, tgt_bridge, acq_price, tgt_price, assumptions
    ).purchase_accounting.opening
    assert opening.deferred_tax_asset == pytest.approx(assumptions.tax.marginal_tax_rate * 3000)
    row = next(
        line for line in result.output.splitlines()
        if "Deferred tax asset on the target's carryforward" in line
    )
    assert f"({opening.deferred_tax_asset:,.0f})" in row


def test_the_accretion_row_prints_the_dollars_the_model_computed(tmp_path):
    """The rendered cells are the tuple's per-share dollars, not any other field.

    The section could print SOMETHING and still lie, so the same fixtures are run
    through ``run_merger`` directly and every per-share figure the model computed
    is asserted to appear in the rendered row, formatted exactly as ``format_money``
    formats it. The percent half follows the PurchaseAccounting contract: shown
    where the model quoted one, NM where standalone EPS was too thin to divide by.
    """
    config = _config(tmp_path, MERGER_BODY)
    assumptions, client, market = C._setup(config, True, AS_OF)
    acq_fin, acq_price, acq_bridge = C._load("DDOG", client, market, assumptions)
    tgt_fin, tgt_price, tgt_bridge = C._load("MDB", client, market, assumptions)
    r = run_merger(
        acq_fin, tgt_fin, acq_bridge, tgt_bridge, acq_price, tgt_price, assumptions
    )
    pa = r.purchase_accounting
    assert pa is not None and pa.accretion_by_year

    result = run_merger_command("-c", str(config))
    assert result.exit_code == 0
    joined = "".join(result.output.split())
    for _, dollars, _ in pa.accretion_by_year:
        shown = f"({abs(dollars):,.3f})" if dollars < 0 else f"{dollars:,.3f}"
        assert shown in joined, f"{shown} is missing from the accretion row"
    for _, _, pct in pa.accretion_by_year:
        if pct is not None:
            shown = f"{pct:,.1%}"
            assert shown in joined, f"{shown} is missing from the percent row"


def test_net_income_to_common_has_a_line_of_its_own_where_it_differs(tmp_path):
    """EPS divides it, and the net income printed above gives another EPS."""
    config = _config(tmp_path, MERGER_BODY)
    assumptions, client, market = C._setup(config, True, AS_OF)
    datadog, acq_price, acq_bridge = C._load("DDOG", client, market, assumptions)
    tgt_fin, tgt_price, tgt_bridge = C._load("MDB", client, market, assumptions)

    def printed(fin):
        deal = run_merger(
            fin, tgt_fin, acq_bridge, tgt_bridge, acq_price, tgt_price, assumptions
        )
        with C.console.capture() as out:
            C._render_financials(fin)
            C._render_purchase_accounting(deal.purchase_accounting)
        years = deal.purchase_accounting.years
        return flat(out.get()), [y.net_income_to_common for y in years]

    assert "to common" not in printed(datadog)[0]
    common = datadog.net_income - 100.0
    text, years = printed(replace(datadog, net_income_to_common=common))
    assert f" Net income to common {common:,.1f} Capital expenditure " in text
    cells = " ".join(f"({-y:,.0f})" if y < 0 else f"{y:,.0f}" for y in years)
    assert f" Net income to common {cells} Diluted shares (mm) " in text


# --------------------------------------------------------------------------- #
# a strike reaches only the side of a merger it was set for
# --------------------------------------------------------------------------- #


def _datadog_buys_zscaler(tmp_path: Path, merger: str = "", body: str = "") -> str:
    """``merger DDOG ZS`` at a 30% premium, flattened: both carry convertible notes."""
    config = _config(tmp_path, "merger:\n  offer_premium: 0.30\n" + merger + body)
    result = runner.invoke(
        C.app, ["merger", "DDOG", "ZS", "--as-of", AS_OF, "-c", str(config)]
    )
    if result.exception is not None and not isinstance(result.exception, SystemExit):
        raise result.exception
    assert result.exit_code == 0, result.output
    return flat(result.output)


def _figures(text: str) -> str:
    """Everything the merger command prints above its notes."""
    return text.split(" Notes - ")[0]


def test_the_strike_in_the_convertibles_block_reaches_neither_side_of_a_merger(tmp_path):
    """It is one company's strike, and the worked example's is Datadog's 148.15.

    Both sides of ``merger DDOG ZS`` took it. Zscaler's 1,696mm of notes left its
    net debt as though they converted at Datadog's strike, and the price bought
    11.45mm conversion shares on top: 2,472mm more paid on another company's
    indenture.
    """
    plain = _datadog_buys_zscaler(tmp_path)
    unnamed = _datadog_buys_zscaler(
        tmp_path, body="convertibles:\n  conversion_price: 148.15\n"
    )
    assert "Equity purchase price 34,596 " in plain
    assert _figures(unnamed) == _figures(plain)
    assert (
        "The $148.15 in convertibles.conversion_price is one company's strike"
    ) in unnamed


def test_a_price_in_a_two_column_table_is_written_as_a_price(tmp_path):
    """The bridge's "Share price 225.27" and the merger's "Offer price per share
    215.93" were the only prices on the command line without a dollar sign:
    the DCF summary writes "$109.79", the sum of the parts "$105.80", and the
    page both of these. The millions around them keep none."""
    text = flat(run_value("-c", str(_config(tmp_path))).output)
    assert " Share price $225.27 Diluted shares (mm) 366.9 Equity value " in text
    text = _datadog_buys_zscaler(tmp_path)
    assert " Offer price per share $215.93 Premium to unaffected price 30.0% " in text
    assert " Equity purchase price 34,596 " in text


def test_each_row_of_the_merger_tables_is_set_as_its_kind(tmp_path):
    """One precision a table put the purchase price in millions to the cent,
    "Equity purchase price 34,596.09", over a sources and uses table that gives
    it as 34,596, and the net incomes to three places, "177.584", because the
    EPS beneath them took three. The pro forma table and the page set each row
    as its kind, and so do these: a price to the cent, EPS to three places, a
    share count in millions to one, and the other millions whole in the
    consideration and to one place in the accretion."""
    text = _datadog_buys_zscaler(tmp_path)
    assert " Offer price per share $215.93 Premium " in text
    assert " Equity purchase price 34,596 - Target net cash acquired (1,778) " in text
    assert re.search(
        r" Exchange ratio \(acquirer shares per target share\) \d\.\d\d "
        r"New acquirer shares issued \(mm\) [\d,]+\.\d New debt raised [\d,]+ "
        r"Balance sheet cash used [\d,]+ Mix: cash ",
        text,
    ), text
    assert re.search(r" DDOG net income \(standalone\) [\d,]+\.\d \+ ZS net ", text)
    assert re.search(
        r" Pro forma diluted shares \(mm\) [\d,]+\.\d Acquirer standalone EPS "
        r"\d\.\d{3} Pro forma EPS \(?\d\.\d{3}\)? ",
        text,
    ), text


def test_a_sources_and_uses_total_is_named_once(tmp_path):
    """The table set each row's kind beside its label, so a total read "Total
    Total uses" and "Total Total sources"."""
    text = _datadog_buys_zscaler(tmp_path)
    assert "Total Total" not in text
    assert re.search(
        r" Use Financing fees [\d,]+ Total uses [\d,]+ Source New debt ", text
    ), text
    assert re.search(r" Source Acquirer stock issued [\d,]+ Total sources ", text)


def test_each_side_of_a_merger_takes_the_strike_set_for_it(tmp_path):
    target = _datadog_buys_zscaler(tmp_path, merger="  target_conversion_price: 148.15\n")
    assert "Equity purchase price 37,069 " in target
    assert "ZS's 1,696mm of convertible notes convert at the $215.93 offer" in target

    # Datadog's 985.5mm of notes leave its net debt, and the price does not move.
    acquirer = _datadog_buys_zscaler(
        tmp_path, merger="  acquirer_conversion_price: 148.15\n"
    )
    assert "Equity purchase price 34,596 " in acquirer
    assert "Pro forma net debt of 10,535mm" in acquirer
    assert "Pro forma net debt of 11,520mm" in _datadog_buys_zscaler(tmp_path)


# --------------------------------------------------------------------------- #
# the chart
# --------------------------------------------------------------------------- #


def test_the_chart_is_reported_where_it_was_written(tmp_path):
    """A path is printed as text: ``[v2]`` in a folder name is not a style."""
    out = tmp_path / "charts [v2]"
    result = run_value("-c", str(_config(tmp_path)), "--out", str(out))
    assert result.exit_code == 0
    written = out / "DDOG_football.png"
    assert written.exists()
    assert "".join(str(written).split()) in "".join(result.output.split())


# --------------------------------------------------------------------------- #
# the carryforward left at year N
# --------------------------------------------------------------------------- #


# The rate is pinned so the figure can be rebuilt here without the peer betas.
NOL_BODY = "dcf:\n  wacc_override: 0.105\n  nol:\n    track: true\n    opening_balance: 50000\n"


def test_the_value_report_states_the_carryforward_left_at_year_n(tmp_path):
    """The figure joins the enterprise values, so it gets a line of its own beside them."""
    default = run_value("-c", str(_config(tmp_path)))
    tracked = run_value("-c", str(_config(tmp_path, NOL_BODY)))
    assert default.exit_code == 0 and tracked.exit_code == 0
    label = "Carryforward left at year N, discounted"
    assert label not in default.output

    assumptions, client, market = C._setup(_config(tmp_path, NOL_BODY), True, AS_OF)
    fin, _, bridge = C._load("DDOG", client, market, assumptions)

    d = run_dcf(fin, bridge, compute_wacc(fin, bridge, market, assumptions), assumptions)
    row = next(line for line in tracked.output.splitlines() if label in line)
    assert f"{d.carryforward_value:,.0f}" in row


def test_the_value_report_shows_the_section_382_cap_at_work(tmp_path):
    """The rationed balance gets rows of its own, and the checks say where it binds."""
    body = NOL_BODY + "    section_382_limit: 300\n"
    tracked = run_value("-c", str(_config(tmp_path, NOL_BODY)))
    capped = run_value("-c", str(_config(tmp_path, body)))
    assert tracked.exit_code == 0 and capped.exit_code == 0
    assert "NOL under 382 cap" not in tracked.output
    for text in ("NOL under 382 cap", "382 cap unused", "The cap binds from year 4"):
        assert text in capped.output, text


def test_the_financials_table_shows_working_capital_without_the_financing(tmp_path):
    """The balance the DCF notes quote is printed where the reader can find it."""
    result = run_value("-c", str(_config(tmp_path)))
    assert result.exit_code == 0
    ddog = build_financials("DDOG", facts=load_facts("DDOG"))
    wc = ddog.operating_working_capital
    row = next(line for line in result.output.splitlines() if "Working capital, ex financing" in line)
    assert f"({abs(wc):,.1f})" in row and f"{wc / ddog.revenue:.1%} of revenue" in row


def test_the_merger_command_prints_the_cost_to_achieve(tmp_path):
    body = MERGER_BODY.replace(
        "merger:\n", "merger:\n  synergies:\n    cost_to_achieve: 600\n    cost_to_achieve_years: 3\n"
    )
    result = run_merger_command("-c", str(_config(tmp_path, body)))
    assert result.exit_code == 0
    row = next(line for line in result.output.splitlines() if "Cost to achieve, inside EBITDA" in line)
    assert row.count("200") == 3


def test_the_merger_command_repays_the_targets_borrowings_when_told_to(tmp_path):
    """Disney carries 46bn of borrowings, so a forced repayment is visible end to end."""
    body = MERGER_BODY.replace(
        "merger:\n", "merger:\n  refinance_target_debt: true\n  refinancing_premium: 0.01\n"
    )
    result = runner.invoke(
        C.app, ["merger", "DDOG", "DIS", "--as-of", AS_OF, "-c", str(_config(tmp_path, body))]
    )
    if result.exception is not None and not isinstance(result.exception, SystemExit):
        raise result.exception
    assert result.exit_code == 0
    out = flat(result.output)
    for text in (
        "of which borrowings repaid at close",
        "Repayment of target borrowings",
        "DIS interest no longer paid",
        "of target borrowings are repaid at close",
        "prepayment premium paid on them 460 ",
        "Prepayment premium on them 460",
    ):
        assert text in out, text


# --------------------------------------------------------------------------- #
# where the chart goes
# --------------------------------------------------------------------------- #


def test_a_file_named_as_the_chart_folder_is_refused_before_the_valuation(tmp_path):
    """The valuation ran in full, then the chart's mkdir raised FileExistsError."""
    named = tmp_path / "charts"
    named.write_text("a file where the chart folder belongs", encoding="utf-8")
    args = ["value", "DDOG", "--as-of", AS_OF, "--out", str(named)]
    result = runner.invoke(C.app, args)
    assert result.exit_code == 2
    assert "Invalid value for '--out'" in usage_error(result.output)


def test_a_chart_folder_that_cannot_be_made_is_refused_with_its_path(tmp_path):
    """Below a file, the folder cannot be made, and the refusal says where."""
    (tmp_path / "charts").write_text("a file", encoding="utf-8")
    folder = tmp_path / "charts" / "2026"
    result = run_value("-c", str(_config(tmp_path)), "--out", str(folder))
    assert result.exit_code == 1
    # rich folds a long temporary path mid-word, so compare without whitespace.
    expected = "".join(f"{folder} could not be made".split())
    assert expected in "".join(result.stdout.split())


# --------------------------------------------------------------------------- #
# the share count the bridge divides by
# --------------------------------------------------------------------------- #


def test_a_treasury_stock_count_that_fell_back_takes_no_conversion_shares(
    tmp_path, monkeypatch
):
    """The fallback is diluted WASO, which already holds the conversion shares.

    The command set it as the valuation count all the same, and the bridge,
    reading any such count as one built from the award tables, added Datadog's
    6.65mm conversion shares a second time: 373.6mm and an enterprise value of
    79,172mm where diluted WASO gives 366.9mm and 77,674mm.
    """

    def unreadable(self, ticker, forms=("10-K", "10-Q")):
        raise MissingDataError(
            "XBRL instance document", ticker=ticker, hint="unreadable"
        )

    monkeypatch.setattr(FixtureClient, "instance_facts", unreadable)
    config = _config(
        tmp_path,
        "dilution:\n  method: treasury_stock\n"
        "convertibles:\n  conversion_price: 148.15\n",
    )
    text = flat(run_value("-c", str(config)).stdout)
    assert "Method: diluted WASO fallback" in text
    assert "conversion shares to the treasury stock count" not in text
    assert "Enterprise value 77,673.9" in text
