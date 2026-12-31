"""The assumptions file as a user actually writes it.

Every other test in this suite builds ``Assumptions`` in Python, which is the
one way of constructing it that nobody uses in anger. A user writes YAML and
hands it to ``--config``, and the path from a line of YAML to a validated model
had three defects that only that path can reach: an obviously correct date was
rejected for being a date, a mistyped key produced a pydantic traceback rather
than a refusal, and two fields accepted a value and reached no code.

The three are one defect wearing three faces. The engine's rule is that it
refuses with a reason rather than either inventing or exploding, and a config
layer that explodes on a typo and stays silent on a setting it ignores keeps the
rule in neither direction.
"""

from __future__ import annotations

from datetime import date
from pathlib import Path

import pytest
import yaml
from pydantic import BaseModel

from techval.config import (
    Assumptions,
    NOLAssumptions,
    PurchaseAccountingAssumptions,
    ml_cache_root,
)
from techval.errors import ConfigError

EXAMPLE = Path(__file__).resolve().parents[1] / "assumptions.example.yaml"


def _write(tmp_path: Path, body: str) -> Path:
    path = tmp_path / "assumptions.yaml"
    path.write_text(body)
    return path


# --------------------------------------------------------------------------- #
# as_of, written the way a reader writes it
# --------------------------------------------------------------------------- #


def test_an_unquoted_iso_date_is_accepted_as_the_knowledge_date(tmp_path):
    """``as_of: 2026-09-11`` is a date to YAML and was a type error to pydantic.

    YAML 1.1 resolves an unquoted ISO date to a native ``datetime.date``, so the
    most natural spelling of this line arrived at the model as a date object and
    was rejected for not being a string. The reader saw a validation error on a
    line that looks obviously correct, which is the worst kind of error message:
    it points at the right line and gives the wrong reason.
    """
    path = _write(tmp_path, "as_of: 2026-09-11\n")
    assert Assumptions.load(path).as_of == "2026-09-11"


def test_a_quoted_iso_date_still_means_the_same_thing(tmp_path):
    """The spelling that already worked has to keep working."""
    path = _write(tmp_path, 'as_of: "2026-09-11"\n')
    assert Assumptions.load(path).as_of == "2026-09-11"


def test_both_spellings_produce_the_same_assumptions(tmp_path):
    """Not merely both accepted. The same run, so neither is a second-class form."""
    quoted = Assumptions.load(_write(tmp_path, 'as_of: "2026-09-11"\n'))
    unquoted = Assumptions.load(_write(tmp_path, "as_of: 2026-09-11\n"))
    assert quoted.model_dump() == unquoted.model_dump()


def test_a_timestamp_loses_its_time_rather_than_carrying_it(tmp_path):
    """A knowledge date is a date. YAML will hand over a datetime if one is written.

    The normalised value goes into filenames and into the EDGAR client, neither
    of which has any use for a time of day, so it is dropped here rather than
    somewhere further downstream where the failure would be a path with a colon
    in it.
    """
    path = _write(tmp_path, "as_of: 2026-09-11 13:45:00\n")
    assert Assumptions.load(path).as_of == "2026-09-11"


def test_a_date_passed_in_python_is_normalised_too():
    """The CLI's ``--as-of`` is a string, but the API is callable from a notebook."""
    assert Assumptions(as_of=date(2026, 9, 11)).as_of == "2026-09-11"


def test_a_date_that_is_not_a_date_is_still_refused(tmp_path):
    """Widening the field must not have widened it to anything at all."""
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(_write(tmp_path, "as_of: [2026, 9, 11]\n"))
    assert "as_of" in str(exc.value)


@pytest.mark.parametrize("text", ["2024-1-1", "2024-13-01", "June 2024"])
def test_a_string_that_is_not_a_date_is_refused_with_the_file_named(tmp_path, text):
    """Quoted, any text passed, and the ValueError came later from
    ``knowledge_date``, in whichever command first asked for the date."""
    path = _write(tmp_path, f'as_of: "{text}"\n')
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(path)
    assert str(path) in str(exc.value)
    assert "as_of" in str(exc.value)
    assert f"{text!r} is not a YYYY-MM-DD date" in str(exc.value)


def test_the_knowledge_date_is_as_of_read_back_as_a_date():
    """What every command hands the EDGAR client, including after --as-of sets it."""
    assumptions = Assumptions()
    assert assumptions.knowledge_date is None
    assumptions.as_of = "2026-09-11"
    assert assumptions.knowledge_date == date(2026, 9, 11)


# --------------------------------------------------------------------------- #
# a rejected file is a refusal, not a traceback
# --------------------------------------------------------------------------- #


def test_a_mistyped_key_is_a_refusal_naming_the_key(tmp_path):
    """Every command catches TechvalError and no command catches ValidationError.

    So a typo in a YAML file used to come back as a forty line traceback through
    the pydantic internals, with the one useful sentence at the bottom. The
    engine's own standard is a typed refusal carrying the reason and the fix.
    """
    path = _write(tmp_path, "dcf:\n  projectoin_years: 5\n")
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(path)
    message = str(exc.value)
    assert "projectoin_years" in message
    assert str(path) in message


def test_a_refusal_names_every_field_that_failed(tmp_path):
    """One pass over the file, not one error at a time."""
    path = _write(tmp_path, "dcf:\n  projection_years: hello\ncomps:\n  peers: 4\n")
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(path)
    message = str(exc.value)
    assert "dcf.projection_years" in message
    assert "comps.peers" in message


@pytest.mark.parametrize("key", ["acquirer_conversion_price", "target_conversion_price"])
def test_each_side_of_a_merger_takes_a_strike_only_as_a_price(tmp_path, key):
    """A side's strike divides its notes into shares, so zero is refused by name."""
    assert getattr(
        Assumptions.load(_write(tmp_path, f"merger:\n  {key}: 148.15\n")).merger, key
    ) == pytest.approx(148.15)
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(_write(tmp_path, f"merger:\n  {key}: 0\n"))
    assert f"merger.{key}" in str(exc.value)
    assert "greater than 0" in str(exc.value)


def test_the_targets_notes_rate_is_a_rate(tmp_path):
    """Zero takes the notes for zero-coupon; 1.25, a percentage typed as one, is
    refused by name rather than taken back as 125% of the notes a year."""
    key = "merger.target_convertible_interest_rate"
    loaded = Assumptions.load(
        _write(tmp_path, "merger:\n  target_convertible_interest_rate: 0.0125\n")
    )
    assert loaded.merger.target_convertible_interest_rate == pytest.approx(0.0125)
    for value in ("-0.01", "1.25"):
        body = f"merger:\n  target_convertible_interest_rate: {value}\n"
        with pytest.raises(ConfigError) as exc:
            Assumptions.load(_write(tmp_path, body))
        assert key in str(exc.value)


def test_a_hand_written_consistency_check_is_not_swallowed(tmp_path):
    """``DCFAssumptions`` raises ConfigError from inside a validator already.

    Those messages are the good ones in this file and the wrapper must not
    flatten them into a generic "was not accepted".
    """
    path = _write(tmp_path, "dcf:\n  terminal_growth: 0.09\n")
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(path)
    assert "outgrows its own economy" in str(exc.value)


def test_a_file_the_yaml_parser_rejects_is_a_refusal_naming_the_line(tmp_path):
    """The parser's own error got past every command, as ValidationError once did."""
    path = _write(tmp_path, "dcf:\n  projection_years: 5\n   terminal_growth: 0.03\n")
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(path)
    message = str(exc.value)
    assert f"{path} could not be read as YAML" in message
    assert f'in "{path}", line 3' in message


@pytest.mark.parametrize(
    "body, held", [("- dcf\n- comps\n", "a list"), ("just text\n", "a single value")]
)
def test_a_file_that_is_not_a_mapping_is_refused_by_what_it_holds(tmp_path, body, held):
    """pydantic named the root as an empty location and the model as its type."""
    path = _write(tmp_path, body)
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(path)
    assert str(exc.value) == (
        f"{path} should be a mapping of assumption sections, such as dcf: and "
        f"comps:, and holds {held}."
    )


@pytest.mark.parametrize("ticker", ["ON", "TRUE", "on"])
def test_a_ticker_that_is_a_word_for_yes_stays_a_ticker(tmp_path, ticker):
    """ON Semiconductor's is a boolean to YAML 1.1, and was refused as not text."""
    path = _write(tmp_path, f"comps:\n  peers: [ADI, {ticker}, TXN]\n")
    assert Assumptions.load(path).comps.peers == ["ADI", ticker, "TXN"]


@pytest.mark.parametrize(
    "word, meant",
    [("on", True), ("Yes", True), ("TRUE", True), ("off", False), ("No", False)],
)
def test_a_switch_takes_any_word_yaml_has_for_yes_and_no(tmp_path, word, meant):
    path = _write(tmp_path, f"dcf:\n  mid_year_convention: {word}\n")
    assert Assumptions.load(path).dcf.mid_year_convention is meant


def test_a_rate_written_as_a_switch_is_refused(tmp_path):
    """``on`` reached the field as True, which it took for a premium of 100%."""
    path = _write(tmp_path, "market:\n  equity_risk_premium: on\n")
    with pytest.raises(ConfigError, match="equity_risk_premium: .* valid number"):
        Assumptions.load(path)


def test_a_file_holding_only_the_word_off_is_not_an_empty_one(tmp_path):
    """It was read as False, and so as no settings: every default, unannounced."""
    path = _write(tmp_path, "off\n")
    with pytest.raises(ConfigError, match="and holds a single value"):
        Assumptions.load(path)


def test_a_directory_named_as_the_file_is_refused(tmp_path):
    """open() raised IsADirectoryError, which no command catches."""
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(tmp_path)
    assert str(exc.value) == f"{tmp_path} could not be opened: Is a directory."


def test_an_impossible_unquoted_date_is_a_refusal(tmp_path):
    """YAML reads 2024-13-01 as a date, and datetime refuses it with a ValueError."""
    path = _write(tmp_path, "as_of: 2024-13-01\n")
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(path)
    assert f"{path} could not be read as YAML. month must be in 1..12" in str(exc.value)


# --------------------------------------------------------------------------- #
# a setting that reaches no code says so
# --------------------------------------------------------------------------- #


def test_a_section_382_cap_without_a_tracked_carryforward_refuses(tmp_path):
    """With tracking off there is no balance for the cap to ration."""
    path = _write(tmp_path, "dcf:\n  nol:\n    section_382_limit: 120\n")
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(path)
    assert "dcf.nol.track is off" in str(exc.value)

    path = _write(tmp_path, "dcf:\n  nol:\n    track: true\n    section_382_limit: 120\n")
    assert Assumptions.load(path).dcf.nol.section_382_limit == 120.0


def test_a_target_carryforward_needs_its_section_382_rate_and_the_rate_its_balance(tmp_path):
    """The deal is the target's ownership change; its losses come out capped or not at all."""
    block = "merger:\n  purchase_accounting:\n"
    path = _write(tmp_path, block + "    target_carryforward: 2000\n")
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(path)
    assert "without long_term_tax_exempt_rate" in str(exc.value)

    path = _write(tmp_path, block + "    long_term_tax_exempt_rate: 0.034\n")
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(path)
    assert "target_carryforward is not set" in str(exc.value)

    path = _write(
        tmp_path,
        block + "    target_carryforward: 2000\n    long_term_tax_exempt_rate: 0.034\n",
    )
    pa = Assumptions.load(path).merger.purchase_accounting
    assert (pa.target_carryforward, pa.long_term_tax_exempt_rate) == (2000.0, 0.034)


@pytest.mark.parametrize(
    "body, name",
    [
        ("ml:\n  peers:\n    require_same_sub_vertical: true\n", "ml.peers.require_same_sub_vertical"),
        ("ml:\n  peers:\n    enabled: true\n", "ml.peers.enabled"),
        ("dcf:\n  from_record: true\n", "dcf.from_record"),
        ("simulation:\n  enabled: true\n", "simulation"),
    ],
)
def test_a_retired_setting_is_refused_as_unknown(body, name, tmp_path):
    """A file that still names a removed setting is told so, not quietly obeyed."""
    with pytest.raises(ConfigError) as exc:
        Assumptions.load(_write(tmp_path, body))
    assert name in str(exc.value)


# --------------------------------------------------------------------------- #
# the worked example
# --------------------------------------------------------------------------- #


def test_the_committed_example_file_loads():
    """It is the first thing a reader copies, so it is the first thing to be right."""
    assert Assumptions.load(EXAMPLE).ticker == "DDOG"


def test_the_example_states_the_carryforward_at_its_defaults():
    """It changes what a valuation counts, so a reader copying the file sees it.

    Stated at its defaults, so copying the example does not switch it on.
    """
    text = EXAMPLE.read_text()
    for key in ("nol:", "track:", "section_382_limit:", "as_of:"):
        assert key in text, f"{key} is missing from the worked example"
    a = Assumptions.load(EXAMPLE)
    assert a.dcf.nol == NOLAssumptions()


def test_the_example_states_purchase_accounting_at_its_defaults():
    """The rules a deal is booked under are not a judgment about the one in it.

    The file went on writing the target's deferred revenue down by 40%, so a copy of
    it kept the rule that ASU 2021-08 ended.
    """
    a = Assumptions.load(EXAMPLE)
    assert a.merger.purchase_accounting == PurchaseAccountingAssumptions()


# Left as commented lines, because setting either changes what a run reads: a
# CSV directory matters only under price_source: csv, and as_of pins every
# filing to a date.
_COMMENTED = {"price_csv_dir", "as_of"}

_ABSENT = object()


def _settings(model, prefix=""):
    """Every setting's dotted path, a nested block's own path included."""
    for name, field in model.model_fields.items():
        path = prefix + name
        yield path
        kind = field.annotation
        if isinstance(kind, type) and issubclass(kind, BaseModel):
            yield from _settings(kind, path + ".")


def _lookup(raw, path):
    node = raw
    for part in path.split("."):
        node = node.get(part, _ABSENT) if isinstance(node, dict) else _ABSENT
    return node


def test_the_example_names_every_setting():
    """The header says every judgment that moves a valuation is in the file.

    So every setting is in it, at a value or as a commented line, and a setting
    added to the engine without a line in the example fails here rather than
    going undiscovered.
    """
    text = EXAMPLE.read_text()
    raw = yaml.safe_load(text)
    absent = [
        path
        for path in _settings(Assumptions)
        if _lookup(raw, path) is _ABSENT
        and not (path in _COMMENTED and f"# {path}:" in text)
    ]
    assert not absent, f"missing from the worked example: {', '.join(absent)}"


def test_the_example_does_not_switch_a_fitted_comp_regression_on():
    """Copying the example must not silently put a fitted number in a valuation."""
    a = Assumptions.load(EXAMPLE)
    assert a.comps.regression.enabled is False


def test_the_ml_cache_is_ml_cache_dir_or_the_home_directory(tmp_path, monkeypatch):
    monkeypatch.setenv("HOME", str(tmp_path / "home"))
    # Resolved when asked, so a moved home directory moves the cache with it.
    assert ml_cache_root(None) == tmp_path / "home" / ".techval" / "ml"
    a = Assumptions()
    assert ml_cache_root(a) == tmp_path / "home" / ".techval" / "ml"
    a.ml.cache_dir = "~/elsewhere"
    assert ml_cache_root(a) == tmp_path / "home" / "elsewhere"
