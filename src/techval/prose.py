"""Small rules for the sentences the engine writes."""

from __future__ import annotations

import re

_LEADING = re.compile(r"\$?(\d[\d,]*)")


def with_article(figure: str, *, start: bool = False) -> str:
    """A formatted figure with the indefinite article it is read with.

    The article follows the sound, not the digit: "an 11.3% return", "an 8.0%
    rate", "a 24.0% rate". A figure opens on a vowel when it is read as eight,
    eleven or eighteen, as one of the eighties or the eight hundreds, or as any
    of those followed by thousand or million, so the leading group of three
    digits decides. A price is read by its number, "an $18.00 strike", and a
    figure opening on a sign is read "minus" and takes "a". ``start``
    capitalises the article for a sentence that opens on the figure.
    """
    match = _LEADING.match(figure)
    vowel = False
    if match:
        group = int(match.group(1).replace(",", ""))
        while group >= 1000:
            group //= 1000
        vowel = group in (8, 11, 18) or 80 <= group <= 89 or 800 <= group <= 899
    article = "an" if vowel else "a"
    return f"{article.capitalize() if start else article} {figure}"


def dollars(value: float, dp: int = 2) -> str:
    """A price or a per-share amount as a sentence writes it.

    "$225.27", with a negative's minus ahead of the dollar sign, "-$1.719", as
    it is read. An amount that rounds to nothing is "$0.00", never "-$0.00".
    """
    shown = f"{abs(value):,.{dp}f}"
    negative = value < 0 and any(d in "123456789" for d in shown)
    return f"{'-' if negative else ''}${shown}"


def counted(n: int, noun: str, plural: str | None = None) -> str:
    """A count with its noun in the number the count takes.

    "1 document", "2 documents", "0 segments": never the bracketed plural, which
    leaves the reader to pick the number and the verb after it. The plural is the noun
    plus "s" unless one is given, as "companies" is for "company". The count is
    written with thousands separators, like every other figure in the text.
    """
    return f"{n:,} {noun if n == 1 else plural or noun + 's'}"


def listed(words: list[str]) -> str:
    """Words as a sentence lists them: "EBIT", "EBIT and net income", "a, b and c"."""
    return words[0] if len(words) == 1 else ", ".join(words[:-1]) + " and " + words[-1]


# Words a registered name keeps in capitals when it is set in ordinary case:
# share-class and legal-form abbreviations, and acronyms.
_KEEP_UPPER = {
    "II", "III", "IV", "N.V", "S.A", "SE", "LLC", "PLC", "AG", "NV", "SA", "US",
    "IBM", "AMC", "ASML", "EPAM", "HP", "XM",
}

# Names their owners set in a case that no rule recovers from capitals.
_HOUSE_STYLE = {
    "AMAZON COM": "Amazon.com",
    "COSTAR": "CoStar",
    "EBAY": "eBay",
    "HUBSPOT": "HubSpot",
    "NEXTERA": "NextEra",
    "TAKE TWO": "Take-Two",
}


def readable_name(name: str, ticker: str = "") -> str:
    """A registered name as a reader writes it: 'WALT DISNEY CO/' is Walt Disney Co.

    EDGAR's conformed names end in a state of incorporation ('QUALCOMM INC/DE',
    'CORNING INC /NY'), which goes. A word in capitals is set in ordinary case
    unless a reader writes it in capitals too: a legal form or acronym in
    ``_KEEP_UPPER``, a word with an ampersand (AT&T), or a word of up to three
    letters that begins the company's ticker (PTC, and SBA for SBAC). A letter
    after a digit starts a word of its own, as in L3Harris.
    """
    name = re.sub(r"\s*/[A-Za-z]{2}/?$", "", name.strip()).rstrip("/").strip()
    for caps, styled in _HOUSE_STYLE.items():
        name = re.sub(rf"\b{caps}\b", styled, name)
    words = []
    for word in name.split():
        bare = word.strip(",.")
        kept = (
            not bare.isupper()
            or bare in _KEEP_UPPER
            or "&" in word
            or (len(bare) <= 3 and ticker.startswith(bare))
        )
        if kept:
            words.append(word)
        else:
            cased = "-".join(part[:1] + part[1:].lower() for part in word.split("-"))
            words.append(re.sub(r"(?<=\d)[a-z]", lambda m: m.group().upper(), cased))
    return " ".join(words)
