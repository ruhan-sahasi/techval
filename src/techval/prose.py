"""Small rules for the sentences the engine writes."""

from __future__ import annotations

import re

_LEADING = re.compile(r"\d[\d,]*")


def with_article(figure: str, *, start: bool = False) -> str:
    """A formatted figure with the indefinite article it is read with.

    The article follows the sound, not the digit: "an 11.3% return", "an 8.0%
    rate", "a 24.0% rate". A figure opens on a vowel when it is read as eight,
    eleven or eighteen, as one of the eighties or the eight hundreds, or as any
    of those followed by thousand or million, so the leading group of three
    digits decides. A figure opening on a sign is read "minus" and takes "a".
    ``start`` capitalises the article for a sentence that opens on the figure.
    """
    match = _LEADING.match(figure)
    vowel = False
    if match:
        group = int(match.group().replace(",", ""))
        while group >= 1000:
            group //= 1000
        vowel = group in (8, 11, 18) or 80 <= group <= 89 or 800 <= group <= 899
    article = "an" if vowel else "a"
    return f"{article.capitalize() if start else article} {figure}"


def counted(n: int, noun: str, plural: str | None = None) -> str:
    """A count with its noun in the number the count takes.

    "1 document", "2 documents", "0 segments": never the bracketed plural, which
    leaves the reader to pick the number and the verb after it. The plural is the noun
    plus "s" unless one is given, as "companies" is for "company". The count is
    written with thousands separators, like every other figure in the text.
    """
    return f"{n:,} {noun if n == 1 else plural or noun + 's'}"
