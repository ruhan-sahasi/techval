"""Small rules for the engine's sentences: the article a figure takes, chosen
by how the figure is read aloud, and the number a counted noun takes."""

from __future__ import annotations

import ast
import re
from pathlib import Path

import pytest

import techval
from techval.prose import counted, dollars, listed, readable_name, with_article


@pytest.mark.parametrize(
    ("figure", "expected"),
    [
        # Eight, eleven and eighteen open on a vowel, and so do the eighties
        # and the eight hundreds.
        ("8.0%", "an 8.0%"),
        ("11.3%", "an 11.3%"),
        ("18.0%", "an 18.0%"),
        ("80.00", "an 80.00"),
        ("86.5%", "an 86.5%"),
        ("800mm", "an 800mm"),
        # Read in thousands, a figure takes the article of its leading group.
        ("8,000mm", "an 8,000mm"),
        ("11,250mm", "an 11,250mm"),
        ("18,400mm", "an 18,400mm"),
        ("1,100mm", "a 1,100mm"),
        # Everything else is read with a consonant.
        ("1.8%", "a 1.8%"),
        ("24.0%", "a 24.0%"),
        ("0.8%", "a 0.8%"),
        ("110mm", "a 110mm"),
        ("180mm", "a 180mm"),
        ("-8.0%", "a -8.0%"),
        # A price is read by its number: "an eighteen-dollar strike".
        ("$18.00", "an $18.00"),
        ("$80.50", "an $80.50"),
        ("$20.00", "a $20.00"),
        ("$8,000.00", "an $8,000.00"),
        ("-$8.00", "a -$8.00"),
    ],
)
def test_a_figure_takes_the_article_it_is_read_with(figure, expected):
    assert with_article(figure) == expected


def test_a_figure_that_opens_a_sentence_capitalises_its_article():
    assert with_article("8.0%", start=True) == "An 8.0%"
    assert with_article("24.0%", start=True) == "A 24.0%"


@pytest.mark.parametrize(
    ("value", "dp", "written"),
    [
        (225.27, 2, "$225.27"),
        (2250.456, 2, "$2,250.46"),
        (0.4844, 3, "$0.484"),
        (-1.7191, 3, "-$1.719"),
        (-0.001, 2, "$0.00"),
        (0.0, 2, "$0.00"),
    ],
)
def test_a_price_in_a_sentence_carries_its_dollar_sign(value, dp, written):
    """"Price 225.27 from csv" sat a page away from "Share price $225.27": a
    price is in dollars wherever it is written, its minus ahead of the sign as a
    sentence reads it, and an amount that rounds to nothing is not negative."""
    assert dollars(value, dp) == written


@pytest.mark.parametrize(
    ("n", "noun", "plural", "expected"),
    [
        (1, "document", None, "1 document"),
        (2, "document", None, "2 documents"),
        (0, "segment", None, "0 segments"),
        (1, "company-date", None, "1 company-date"),
        (4, "company-date", None, "4 company-dates"),
        (1, "company", "companies", "1 company"),
        (3, "company", "companies", "3 companies"),
        (1250, "observation", None, "1,250 observations"),
    ],
)
def test_a_count_takes_the_number_of_its_noun(n, noun, plural, expected):
    """"1 document(s) were excluded" left the reader to pick the number."""
    assert counted(n, noun, plural) == expected


def test_no_sentence_leaves_its_plural_in_brackets():
    """Every count the engine writes takes the number of its noun through
    counted(): "2 peer groups", never "2 peer group(s)". Docstrings included,
    since a reader meets those too."""
    root = Path(techval.__file__).parent
    found = []
    for path in sorted(root.rglob("*.py")):
        for node in ast.walk(ast.parse(path.read_text())):
            if (
                isinstance(node, ast.Constant)
                and isinstance(node.value, str)
                and re.search(r"[a-z]\(s\)", node.value)
            ):
                found.append(f"{path.relative_to(root)}:{node.lineno}")
    assert not found, found


def test_every_price_in_the_text_carries_its_dollar_sign():
    """The bridge printed "Share price $225.27" and the cost of capital beside
    it "225.27 x 366.9mm diluted shares". A value named as a price or a strike
    and set into an f-string goes through dollars() or follows a "$"; one
    followed by "mm" is an amount in millions, such as an equity purchase
    price, and is written as every amount is."""
    root = Path(techval.__file__).parent
    found = []
    for path in sorted(root.rglob("*.py")):
        for node in ast.walk(ast.parse(path.read_text())):
            if not isinstance(node, ast.JoinedStr):
                continue
            parts = node.values
            for i, part in enumerate(parts):
                if not (isinstance(part, ast.FormattedValue) and _is_price(part.value)):
                    continue
                before = parts[i - 1] if i else None
                after = parts[i + 1] if i + 1 < len(parts) else None
                signed = isinstance(before, ast.Constant) and before.value.endswith("$")
                millions = (
                    isinstance(after, ast.Constant) and after.value.startswith("mm")
                )
                if not (signed or millions):
                    found.append(f"{path.relative_to(root)}:{part.lineno}")
    assert not found, found


def _is_price(node: ast.expr) -> bool:
    """``price``, ``offer_price``, ``bridge.price``, ``a.strike``, ``strike.value``."""
    if isinstance(node, ast.Name):
        return node.id.endswith("price") or node.id == "strike"
    if isinstance(node, ast.Attribute):
        if node.attr.endswith("price") or node.attr == "strike":
            return True
        return (
            node.attr == "value"
            and isinstance(node.value, ast.Name)
            and node.value.id == "strike"
        )
    return False


def _is_count(node: ast.expr) -> bool:
    """A length, a size, an ``n_`` count, a summed mask, or sums on them.

    A bare ``n`` is left out: it is a count in comps and the year index of a
    discount exponent in dcf, and a note string in a loop elsewhere."""
    if isinstance(node, ast.BinOp):
        return _is_count(node.left) or _is_count(node.right)
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
        if node.func.id == "len":
            return True
        if node.func.id == "int":
            return any(
                isinstance(a, ast.Call)
                and isinstance(a.func, ast.Attribute)
                and a.func.attr == "sum"
                for a in node.args
            )
    if isinstance(node, ast.Attribute):
        return node.attr == "size" or node.attr.startswith("n_")
    if isinstance(node, ast.Name):
        return node.id.startswith("n_")
    return False


def _separated(node: ast.FormattedValue) -> bool:
    spec = node.format_spec
    return spec is not None and any(
        isinstance(part, ast.Constant) and "," in part.value for part in spec.values
    )


def test_every_count_in_the_text_separates_its_thousands():
    """`techval peers` printed "2517 directed training pairs" a line below
    "5,455 terms". A count set into a sentence takes ``:,`` as every figure
    does, so text that reads well on a small panel still reads well once a
    count passes a thousand."""
    root = Path(techval.__file__).parent
    found = []
    for path in sorted(root.rglob("*.py")):
        for node in ast.walk(ast.parse(path.read_text())):
            if (
                isinstance(node, ast.FormattedValue)
                and _is_count(node.value)
                and not _separated(node)
            ):
                found.append(f"{path.relative_to(root)}:{node.lineno}")
    assert not found, found


@pytest.mark.parametrize(
    ("registered", "ticker", "readable"),
    [
        ("WALT DISNEY CO/", "DIS", "Walt Disney Co"),
        ("QUALCOMM INC/DE", "QCOM", "Qualcomm Inc"),
        ("AMERICAN TOWER CORP /MA/", "AMT", "American Tower Corp"),
        ("PTC INC.", "PTC", "PTC Inc."),
        ("SBA COMMUNICATIONS CORP", "SBAC", "SBA Communications Corp"),
        ("ETSY INC", "ETSY", "Etsy Inc"),
        ("L3HARRIS TECHNOLOGIES, INC. /DE/", "LHX", "L3Harris Technologies, Inc."),
        ("AT&T INC.", "T", "AT&T Inc."),
        ("EBAY INC", "EBAY", "eBay Inc"),
        ("DIEBOLD NIXDORF, Inc", "DBD", "Diebold Nixdorf, Inc"),
        ("TE Connectivity plc", "TEL", "TE Connectivity plc"),
        ("ASML HOLDING NV", "ASML", "ASML Holding NV"),
    ],
)
def test_a_registered_name_is_set_as_a_reader_writes_it(registered, ticker, readable):
    assert readable_name(registered, ticker) == readable


@pytest.mark.parametrize(
    ("words", "said"),
    [
        (["EBIT"], "EBIT"),
        (["EBIT", "net income"], "EBIT and net income"),
        (["EV/EBITDA", "EV/EBIT", "P/E"], "EV/EBITDA, EV/EBIT and P/E"),
    ],
)
def test_a_list_reads_as_a_sentence_lists_it(words, said):
    """Moved from the merger's checks so comps can list multiples the same way."""
    assert listed(words) == said
