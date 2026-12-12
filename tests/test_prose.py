"""Small rules for the engine's sentences: the article a figure takes, chosen
by how the figure is read aloud, and the number a counted noun takes."""

from __future__ import annotations

import pytest

from techval.prose import counted, with_article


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
    ],
)
def test_a_figure_takes_the_article_it_is_read_with(figure, expected):
    assert with_article(figure) == expected


def test_a_figure_that_opens_a_sentence_capitalises_its_article():
    assert with_article("8.0%", start=True) == "An 8.0%"
    assert with_article("24.0%", start=True) == "A 24.0%"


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
