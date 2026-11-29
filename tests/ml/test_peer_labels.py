"""Peer-label extraction, tested against four real proxies held offline.

The fixtures are markup-stripped excerpts of filings that exist, cut to the
region around each compensation peer group, with the accession, the filing date
and the retrieval date recorded inside the file. Nothing inside a window is
edited, so an assertion here is an assertion about what a company actually told
the SEC. The name index is the Commission's own ``company_tickers.json`` payload
pruned to the registrants these tests name, in the original shape.

Every case that matters is a case where a plausible parser is wrong rather than
empty: the suffix word that bridges two names, the parenthesised ticker that is
also a registrant name, the list that runs into prose with no punctuation at the
seam, and the fragment that looks like a small peer group.
"""

from __future__ import annotations

import json
from datetime import date

import pytest

from techval.commands_peers import _load_corpora, _load_groups, _load_panel
from techval.config import Assumptions
from techval.edgar import SEC_TICKERS_URL
from techval.errors import DataSourceError, MissingDataError
from techval.ml.peer_labels import (
    MAX_PLAUSIBLE_PEERS,
    MIN_PLAUSIBLE_PEERS,
    NameIndex,
    PeerGroup,
    build_name_index,
    build_peer_artifacts,
    cache_dir,
    collect_peer_groups,
    extract_peer_group,
    most_named_peers,
    normalise_name,
    peer_pairs,
    segment_names,
)

from conftest import FIXTURES, load_facts

TICKER_FIXTURE = FIXTURES / "sec_tickers_tmt.json"
PROXY_FIXTURE = FIXTURES / "proxy_peer_groups.json"

# The universe the fixtures cover. Passing it as the collection universe is what
# lets a collision be settled by preference rather than by a guess.
UNIVERSE = ("DDOG", "ZS", "CRWD", "MDB")


class FixtureProxyClient:
    """Stands in for EdgarClient over the committed proxy excerpts.

    Any call that would reach the network raises, so a test that drifts into
    fetching fails loudly instead of passing slowly.
    """

    def __init__(self) -> None:
        self._tickers = json.loads(TICKER_FIXTURE.read_text())["data"]
        self._proxies = json.loads(PROXY_FIXTURE.read_text())["filings"]
        self.text_calls = 0

    def _get_json(self, url: str) -> dict:
        if url != SEC_TICKERS_URL:
            raise AssertionError(f"unexpected network read of {url}")
        return self._tickers

    def ticker_to_cik(self, ticker: str) -> int:
        for row in self._tickers.values():
            if row["ticker"].upper() == ticker.upper():
                return int(row["cik_str"])
        raise KeyError(ticker)

    def submissions(self, ticker: str) -> dict:
        return {"formerNames": []}

    def filings(self, ticker, forms=("10-K",), since=None, limit=20) -> list[dict]:
        row = self._proxies.get(ticker.upper())
        if row is None or "DEF 14A" not in forms:
            return []
        return [
            {
                "accession": row["accession"],
                "filed": date.fromisoformat(row["filed"]),
                "form": row["form"],
                "document": row["document"],
                "period": row["period"],
            }
        ][:limit]

    def filing_text(self, ticker: str, filing: dict) -> str:
        self.text_calls += 1
        return self._proxies[ticker.upper()]["text"]


@pytest.fixture
def client() -> FixtureProxyClient:
    return FixtureProxyClient()


@pytest.fixture
def index(client) -> NameIndex:
    return build_name_index(client)


def _proxy(client, ticker: str):
    filing = client.filings(ticker, ("DEF 14A",))[0]
    return client.filing_text(ticker, filing), filing


# --------------------------------------------------------------------------- #
# Normalisation and the index
# --------------------------------------------------------------------------- #


def test_normalise_keeps_both_the_written_and_the_stripped_form():
    """Both forms are needed, and the pair is what closes the bridging hole."""
    assert normalise_name("Veeva Systems") == ("veevasystems", "veeva")
    assert normalise_name("VEEVA SYSTEMS INC") == ("veevasystemsinc", "veeva")
    assert normalise_name("The Trade Desk") == ("thetradedesk", "tradedesk")
    assert normalise_name("Trade Desk, Inc.") == ("tradedeskinc", "tradedesk")
    assert normalise_name("Palo Alto Networks") == ("paloaltonetworks", "paloalto")


def test_normalise_strips_a_share_class_only_as_a_pair():
    """A bare trailing letter is never a suffix.

    Stripping one would let a span reach a character into the next company and
    still match, which is how "BILL Holdings" becomes "ILL Holdings".
    """
    assert normalise_name("Alphabet Inc. Class A")[1] == "alphabet"
    # The B belongs to BILL, not to the company before it.
    assert normalise_name("SnowflakeB")[1] == "snowflakeb"


def test_normalise_reads_a_dotted_acronym_as_one_token():
    assert normalise_name("Elastic N.V.")[1] == "elastic"


def test_index_maps_both_forms_and_hides_its_collisions(index):
    assert index["veevasystemsinc"] == "VEEV"
    assert index["veeva"] == "VEEV"
    assert index["tradedesk"] == "TTD"
    # Graham Holdings and Graham Corp are two CIKs on one normalised name, so
    # the plain mapping must not offer either of them.
    assert "graham" not in index
    assert index.ambiguous["graham"] == ("GHC", "GHM")


def test_index_treats_share_classes_of_one_cik_as_one_company(index):
    """GOOG and GOOGL are not an ambiguity: the CIK already settled the company.

    The symbol returned is GOOGL rather than GOOG because the index now takes the
    Commission's own listing order rather than the shorter symbol. Which of
    Alphabet's two classes carries the label was always arbitrary and this test
    never cared; what the ordering rule fixes is the case below, where the two
    symbols of one CIK are not share classes at all.
    """
    assert index["alphabet"] == "GOOGL"
    assert "alphabet" not in index.ambiguous
    assert index.cik_of["GOOG"] == index.cik_of["GOOGL"]


def test_the_state_of_incorporation_marker_is_not_part_of_the_name():
    """The SEC's ticker file appends "/DE" to a title and no proxy ever writes it.

    Left in, the marker tokenises into a trailing "de", the suffix stripper
    stops on it before it reaches "inc", and the core form of "APPLIED MATERIALS
    INC /DE" is "appliedmaterialsincde". The proxy's "Applied Materials" then
    matches nothing, and the span lands in unresolved rather than becoming a
    label. Measured over the seed universe this accounted for 121 of the 1,205
    spans that could not be resolved, Applied Materials at 29 and Qualcomm at
    24 of them.

    It cannot be fixed by adding "de" to the suffix list: those are ordinary
    word fragments and stripping them would eat the tail of a real name. The
    marker is removed by its slash, at the end of the string, and nowhere else.
    """
    assert normalise_name("APPLIED MATERIALS INC /DE") == (
        "appliedmaterialsinc",
        "appliedmaterials",
    )
    assert normalise_name("QUALCOMM INC/DE") == ("qualcomminc", "qualcomm")
    assert normalise_name("CHARTER COMMUNICATIONS, INC. /MO/") == (
        "chartercommunicationsinc",
        "chartercommunications",
    )
    # A name that merely ends in two letters keeps them: there is no slash.
    assert normalise_name("Elastic N.V.") == normalise_name("Elastic NV")
    assert normalise_name("F5, Inc.") == ("f5inc", "f5")

    class WithMarker(FixtureProxyClient):
        def _get_json(self, url):
            data = dict(super()._get_json(url))
            data["910"] = {
                "cik_str": 6951,
                "ticker": "AMAT",
                "title": "APPLIED MATERIALS INC /DE",
            }
            return data

    index = build_name_index(WithMarker())
    assert index["appliedmaterials"] == "AMAT"
    assert segment_names("Applied Materials, Inc.Netflix, Inc.", index)[0] == [
        "AMAT",
        "NFLX",
    ]


def test_a_registrants_symbols_are_ranked_by_the_commissions_own_order():
    """Two symbols on one CIK are not always two share classes, and the short one loses.

    Comcast files its common stock as CMCSA and an exchangeable debenture as CCZ,
    both under CIK 1166691 and both titled COMCAST CORP in the Commission's
    ticker file. The rule this replaced took the shorter symbol, so every proxy
    that named Comcast produced a label pointing at a debt security rather than
    at the company, and because no equity universe contains CCZ the pair was then
    dropped as a peer outside the universe. One of the largest filers in the
    sector disappeared from the training set and nothing said so.

    Prudential lost PRU to the preferred PFH the same way, and DTE Energy lost
    DTE to the debenture DTB. Across the live file the shortest-symbol rule
    disagrees with the Commission's ordering for 224 of the 1,441 registrants
    carrying more than one symbol.

    The rows below are the real ones, in the real order, with CMCSA listed first
    exactly as the Commission lists it.
    """

    class TwoSymbols(FixtureProxyClient):
        def _get_json(self, url):
            data = dict(super()._get_json(url))
            data["900"] = {"cik_str": 1166691, "ticker": "CMCSA", "title": "COMCAST CORP"}
            data["901"] = {"cik_str": 1166691, "ticker": "CCZ", "title": "COMCAST CORP"}
            return data

    index = build_name_index(TwoSymbols())
    assert index.cik_of["CMCSA"] == index.cik_of["CCZ"]
    assert "comcast" not in index.ambiguous
    assert index["comcast"] == "CMCSA"
    assert segment_names("ComcastNetflix, Inc.", index)[0] == ["CMCSA", "NFLX"]


def test_index_survives_a_malformed_row_without_losing_the_rest():
    class Bent(FixtureProxyClient):
        def _get_json(self, url):
            rows = dict(super()._get_json(url))
            rows["bad"] = {"ticker": "X"}  # no title, no cik
            return rows

    index = build_name_index(Bent())
    assert index["datadog"] == "DDOG"
    assert any("malformed" in n for n in index.notes)


def test_index_refuses_an_empty_ticker_file():
    class Empty(FixtureProxyClient):
        def _get_json(self, url):
            return {}

    with pytest.raises(DataSourceError):
        build_name_index(Empty())


# --------------------------------------------------------------------------- #
# Segmentation
# --------------------------------------------------------------------------- #


def test_the_suffix_word_never_bridges_two_names(index):
    """The bug this parser exists to avoid.

    Lowercasing the blob and stripping suffix words globally leaves "systems"
    unconsumed between Veeva and CrowdStrike, and "stem" inside it is the
    ticker STEM. Requiring a match to start where a name can start, and
    preferring the longest match, removes both halves of the trap.
    """
    tickers, leftovers = segment_names("Veeva SystemsCrowdStrike HoldingsOkta", index)
    assert tickers == ["VEEV", "CRWD", "OKTA"]
    assert leftovers == []
    assert "STEM" not in tickers
    # STEM really is in the index, so the absence above is the rule working
    # rather than the trap being unreachable.
    assert index["stem"] == "STEM"


def test_a_suffix_word_that_opens_the_next_name_is_not_swallowed(index):
    """"NV" and "SA" begin NVIDIA and SAP SE and are also corporate suffixes.

    The bridging trap in its second and worse form. In the first form a suffix
    word is left stranded and the match simply fails, which is visible. Here the
    bridge resolves. "Netflix, Inc.NV" normalises to "netflix", because the core
    form strips the trailing "nv", so it matches NFLX across fifteen characters
    where the correct reading matches thirteen. Longest match prefers it and
    eats the first two letters of NVIDIA, and nothing looks wrong afterwards:
    every ticker returned is real, and only the count is quietly short by two.

    The boundary rules cannot catch this one, because "NV" is capitalised and a
    name is allowed to end there. What settles it is that giving the characters
    back opens a seam where a registrant actually starts.
    """
    tickers, leftovers = segment_names(
        "Netflix, Inc.NVIDIA CorporationOracle CorporationSalesforce, Inc.SAP SE",
        index,
    )
    assert tickers == ["NFLX", "NVDA", "ORCL", "CRM", "SAP"]
    assert leftovers == []


def test_a_parenthesised_ticker_is_read_as_a_symbol_not_as_a_name(index):
    """"Atlassian (TEAM)" must not also yield Team, Inc.

    TEAM is Atlassian's symbol and it is also the registrant name of Team,
    Inc., an industrial services company. Reading the annotation as a name
    produces a confident wrong label, which is the worst output this module has.
    """
    blob = (
        "Atlassian (TEAM)MongoDB (MDB)Snowflake (SNOW)Datadog (DDOG)"
        "Okta (OKTA)Zscaler (ZS)"
    )
    tickers, leftovers = segment_names(blob, index)
    assert tickers == ["TEAM", "MDB", "SNOW", "DDOG", "OKTA", "ZS"]
    assert "TISI" not in tickers
    assert leftovers == []
    # And the registrant that the trap points at is genuinely in the index.
    assert index["team"] == "TISI"


def test_a_symbol_that_no_longer_exists_is_left_unresolved(index):
    """A delisted peer is a missing label, never a label pointing at nothing."""
    blob = (
        "Datadog (DDOG)Splunk (SPLK)MongoDB (MDB)Snowflake (SNOW)Okta (OKTA)"
    )
    tickers, leftovers = segment_names(blob, index)
    assert tickers == ["DDOG", "MDB", "SNOW", "OKTA"]
    assert len(leftovers) == 1
    assert "SPLK" in leftovers[0] and "absent" in leftovers[0]


def test_a_lowercase_initial_brand_is_not_split_down_the_middle(index):
    """"AdobeeBay" is two companies, and neither is "Adobee"."""
    tickers, _ = segment_names("AdobeeBayOracleSnowflake", index)
    assert tickers == ["ADBE", "EBAY", "ORCL", "SNOW"]


def test_the_last_word_of_a_name_that_did_not_read_is_not_a_company(index):
    """"Paramount Global" is one company, and "Global" on its own is another.

    The ticker file of the retrieval date has no Paramount Global, because the
    company merged into Paramount Skydance and the file carries the successor's
    name. The whole name fails, and the segmenter used to fall back to the next
    word that could start a name. "Global" is all that is left of GLOBAL
    TECHNOLOGIES LTD once its suffix words are stripped, so an over-the-counter
    shell became a peer of Comcast, Disney and Netflix in the committed groups,
    and J2 Global, now Ziff Davis, put it among The Trade Desk's peers too.

    A capitalised word joined by a single space to one that did not read is the
    rest of that name. Joined table cells carry no space between companies, and
    a list that does separate them uses a line break, a comma or a bullet.
    """
    for blob in (
        "Netflix, Inc.\nParamount Global\nAT&T Inc.",
        "NetflixParamount GlobalAT&T",
    ):
        tickers, leftovers = segment_names(blob, index)
        assert tickers == ["NFLX", "T"], blob
        assert leftovers == ["Paramount Global"], blob
    tickers, leftovers = segment_names("Twilio Inc.\nJ2 Global\nRingCentral", index)
    assert tickers == ["TWLO", "RNG"]
    assert leftovers == ["J2 Global"]
    # The shell is in the index under the bare word, so the absences above are
    # the rule working, and a proxy that names it in full still reaches it.
    assert index["global"] == "GTLL"
    assert segment_names("Global Technologies Ltd\nNetflix", index)[0] == ["GTLL", "NFLX"]
    # The rule runs one way. The first word of a name is the one that says which
    # company it is, so Sinclair Broadcast Group still reaches Sinclair, Inc.
    tickers, _ = segment_names("Sinclair Broadcast Group, Inc.\nNetflix, Inc.", index)
    assert tickers == ["SBGI", "NFLX"]


def test_a_name_on_a_line_of_its_own_is_not_cut_inside_a_word(index):
    """"AvalonBay Communities" is one company, and "Avalon" on its own is another.

    AvalonBay is missing from the ticker file of the retrieval date, so the
    whole line fails, and the segmenter used to keep the longest piece of it
    that did resolve: "Avalon", which is AVALON HOLDINGS CORP, a waste-services
    company, once "Holdings" and "Corp" are stripped. It was in eight REIT
    groups. Where the filing puts each name on a line of its own, a capital
    inside a word is not a seam between two table cells, so a name that ends
    there and leaves nothing readable after it on its line was a piece of the
    line's one name.
    """
    for blob, leftover in (
        ("Equinix, Inc.\nAvalonBay Communities, Inc.\nPrologis, Inc.", "AvalonBay Communities, Inc"),
        ("· Equinix\n· AvalonBay Communities\n· Prologis", "AvalonBay Communities"),
    ):
        tickers, leftovers = segment_names(blob, index)
        assert tickers == ["EQIX", "PLD"], blob
        assert leftovers == [leftover], blob
    assert index["avalon"] == "AWX"
    # A line holding two joined names is still split, because the second reads.
    tickers, leftovers = segment_names("AtlassianHubSpot\nOkta", index)
    assert tickers == ["TEAM", "HUBS", "OKTA"]
    assert leftovers == []


def test_a_capital_inside_a_word_in_capitals_does_not_start_a_name(index):
    """A running header in capitals is not a run of company names.

    American Tower's peer table breaks across a page, and the page's running
    header, "COMPENSATION AND OTHER INFORMATION CONCERNING DIRECTORS AND
    OFFICERS", lands inside the list. With every capital a place a name could
    start, "ORMAT" was read out of INFORMATION and "ON CO" out of INFORMATION
    CONCERNING, which are Ormat Technologies and On Holding, in all eight of the
    company's groups. Motorola's tables are set in capitals too, and gave STEM
    out of CITRIX SYSTEMS and E.ON out of RAYTHEON. Inside a word written
    wholly in capitals the case says nothing about where a name begins, so one
    may begin only where the word does, or where a capitalised word follows an
    acronym.
    """
    tickers, leftovers = segment_names(
        "Equinix, Inc.\nCOMPENSATION AND OTHER INFORMATION CONCERNING DIRECTORS AND "
        "OFFICERS\nPrologis, Inc.",
        index,
    )
    assert tickers == ["EQIX", "PLD"]
    assert leftovers == [
        "COMPENSATION AND OTHER INFORMATION CONCERNING DIRECTORS AND OFFICERS"
    ]
    tickers, leftovers = segment_names(
        "CITRIX SYSTEMS, INC.\nRAYTHEON COMPANY\nINTUIT INC.", index
    )
    assert tickers == ["INTU"]
    assert leftovers == ["CITRIX SYSTEMS, INC.\nRAYTHEON COMPANY"]
    # Names in capitals are still read whole, and a capitalised name joined
    # straight onto an acronym still starts where its own capital is.
    assert segment_names("NVIDIA CORPORATION\nINTUIT INC.", index)[0] == ["NVDA", "INTU"]
    assert segment_names("ANSYSDynatraceSnowflake", index) == (["DT", "SNOW"], ["ANSYS"])


def test_a_word_that_ends_in_its_own_suffix_is_one_name(index):
    """"InterActiveCorp" is IAC, and "Inter" on its own is a Brazilian bank.

    Booking's, Playtika's and Take-Two's groups name IAC/InterActiveCorp. The
    whole name is not in the ticker file of the retrieval date, and its front
    "Inter" is all that is left of Inter & Co, Inc. once "& Co" and "Inc" are
    stripped, so the bank was read seven times. A corporate suffix written onto
    the end of a word, as "Corp" is here, says the letters before it are one
    company's name; a seam inside them that leaves "ActiveCorp" behind is not a
    seam between two companies.
    """
    for blob in (
        "Netflix, Inc.IAC/InterActiveCorpPayPal Holdings, Inc.",
        "Netflix, Inc.\nIAC/InterActiveCorp\nPayPal Holdings, Inc.",
    ):
        tickers, leftovers = segment_names(blob, index)
        assert tickers == ["NFLX", "PYPL"], blob
        assert leftovers == ["IAC/InterActiveCorp"], blob
    assert index["inter"] == "INTR"


def test_a_first_word_is_not_a_company_whose_own_words_say_otherwise(index):
    """"Frontier Communications" is not Frontier Group Holdings, the airline.

    The first word of a name is usually the part that says which company it is,
    which is why "Sinclair Broadcast Group" still reaches Sinclair, Inc. and
    "Hitachi Data Systems" Hitachi. Frontier Communications has left the ticker
    file, though, and "Frontier" is what remains of FRONTIER GROUP HOLDINGS once
    "Group" and "Holdings" are stripped, so Crown Castle's and T-Mobile's groups
    named an airline. The two cases differ in what the match threw away: Sinclair
    lost only its "Inc.", while the airline lost words that describe it, and the
    disclosed name then goes on with a different word of its own. When both
    hold, the names disagree about what the company is.
    """
    tickers, leftovers = segment_names(
        "Frontier Communications Corporation\nNetflix, Inc.", index
    )
    assert tickers == ["NFLX"]
    assert leftovers == ["Frontier Communications Corporation"]
    assert index["frontier"] == "ULCC"
    tickers, _ = segment_names("Sinclair Broadcast Group, Inc.\nNetflix, Inc.", index)
    assert tickers == ["SBGI", "NFLX"]


def test_a_heading_inside_the_list_is_not_a_company(index):
    """"SENIOR EXECUTIVE PEER GROUP" is a heading, and Senior plc is not in it.

    Expedia discloses two groups, one for its chairman and one for its other
    executives, and the second heading sits inside the list. Its first word is
    the whole of SENIOR PLC once "plc" goes, so a British aerospace supplier was
    read as Expedia's peer four years running. No company's name runs on into
    the words "peer group", so a word that does is the start of a heading.
    """
    tickers, leftovers = segment_names(
        "CHAIRMAN PEER GROUP\nAirbnb, Inc.\nNetflix, Inc.\n"
        "SENIOR EXECUTIVE PEER GROUP\nAirbnb, Inc.\nUber Technologies, Inc.",
        index,
    )
    assert tickers == ["ABNB", "NFLX", "ABNB", "UBER"]
    assert leftovers == ["CHAIRMAN PEER GROUP", "SENIOR EXECUTIVE PEER GROUP"]
    assert index["senior"] == "SNIRF"


def test_a_seam_at_a_lowercase_letter_is_real_only_where_a_name_starts_on_it(index):
    """"NortonLifeLock" is not "Norton", Lifeloc Technologies and a stray "k".

    A single lowercase letter in front of a capital is allowed to start a name,
    because that is how "eBay" follows "Adobe" in a run of joined cells. The same
    allowance let "LifeLoc" end before the "k" of "LifeLock", and "LifeLoc" is
    Lifeloc Technologies, a breathalyser maker, once its suffix goes. The seam
    is there for the eBays, so a name may end on one only where a name begins.
    """
    tickers, leftovers = segment_names("NortonLifeLockDatadogOkta", index)
    assert tickers == ["DDOG", "OKTA"]
    assert leftovers == ["NortonLifeLock"]
    assert index["lifeloc"] == "LCTC"
    # And the case the seam exists for still reads.
    assert segment_names("AdobeeBayOracle", index)[0] == ["ADBE", "EBAY", "ORCL"]


_LIST = (
    "Adobe Inc.\nAutodesk, Inc.\nIntuit Inc.\nServiceNow, Inc.\nWorkday, Inc.\n"
    "Datadog, Inc.\nOkta, Inc.\nSnowflake Inc.\nCloudflare, Inc.\n"
    "The Committee reviews the peer group every year."
)


def test_the_year_is_the_one_the_group_is_for(index):
    """A year that says when something was done is not the year a group served.

    Motorola Solutions' 2026 proxy introduces its list with "For 2025, the
    Committee approved a peer group ... consisting of the following 12 remaining
    companies from the 2024 peer group:". Taking the last year in sight read
    2024 out of the group the list was carried over from, and the rule meant for
    a heading such as "2025 Peer Group" fired in the middle of that sentence.
    Playtika's 2024 proxy says its group "was selected in January 2022", and the
    same rule stamped the group with the month it was chosen in, colliding with
    the 2023 proxy's group and pushing one of the two out of the labels.
    """
    motorola = (
        "Secondary Criteria: companies with comparable revenue growth, TSR, and "
        "business mix.\n2025 Peer Group Companies\nFor 2025, the Committee approved "
        "a peer group removing Agilent Technologies, Inc., the only peer company in "
        "the Life Sciences Tools and Services Industry, and consisting of the "
        "following 9 remaining companies from the 2024 peer group:\n" + _LIST
    )
    group = extract_peer_group(motorola, index, "MSI", filed=date(2026, 4, 2))
    assert group is not None and len(group.peers) == 9
    assert group.fiscal_year == 2025
    playtika = (
        "Our TTM revenue was positioned near the 36th percentile of the peers at the "
        "time the peer group was selected in January 2022.\nThe following companies "
        "were in our compensation peer group:\n" + _LIST
    )
    group = extract_peer_group(playtika, index, "PLTK", filed=date(2024, 4, 26))
    assert group is not None and len(group.peers) == 9
    assert group.fiscal_year == 2023
    # A year a phrase states as the year the group served still wins outright.
    stated = "Our peer group for fiscal 2024, which was approved in 2023, was as follows:\n"
    assert extract_peer_group(stated + _LIST, index, "MSI", filed=date(2025, 4, 2)).fiscal_year == 2024


def test_a_renamed_company_is_reached_through_its_current_name(index):
    """The proxy says "Zoom Video Communications"; the ticker file says "Zoom
    Communications, Inc.". The registrant name sits inside the disclosed one,
    and that containment is allowed in one direction only."""
    tickers, leftovers = segment_names("Zoom Video CommunicationsDynatrace", index)
    assert tickers == ["ZM", "DT"]
    assert leftovers == []


def test_containment_is_one_directional(index):
    """A shortened disclosed name may not reach a longer registrant name.

    Veeva's proxy writes "Zoom" where the ticker file says "Zoom
    Communications, Inc.". The rename rule runs the other way round only, so
    this stays unresolved. Allowing it would let any first word pull in a
    registrant nobody named, and one such label is worse than the missing one.
    """
    tickers, leftovers = segment_names("Veeva SystemsZoomOkta", index)
    assert tickers == ["VEEV", "OKTA"]
    assert leftovers == ["Zoom"]


def test_an_ambiguous_name_goes_to_unresolved_with_both_candidates(index):
    """Two CIKs on one name is not a coin toss.

    Graham Holdings is a media company and Graham Corp makes vacuum equipment.
    Nothing in the span says which, so both are reported and neither is used.
    """
    tickers, leftovers = segment_names("DatadogGrahamSnowflake", index)
    assert tickers == ["DDOG", "SNOW"]
    assert len(leftovers) == 1
    assert "GHC" in leftovers[0] and "GHM" in leftovers[0]
    assert "ambiguous" in leftovers[0]


def test_a_collision_is_settled_by_the_company_already_in_play(index):
    """Preference resolves what the span alone cannot, and only that far."""
    tickers, leftovers = segment_names(
        "DatadogGrahamSnowflake", index, prefer_tickers=("GHC",)
    )
    assert tickers == ["DDOG", "GHC", "SNOW"]
    assert leftovers == []


def test_a_short_span_inside_a_run_is_refused(index):
    """Three characters inside a run of joined names is noise, not a company."""
    tickers, _ = segment_names("SnowflakeTheDatadog", index)
    assert tickers == ["SNOW", "DDOG"]


def test_segmentation_is_order_preserving_and_repeatable(index):
    blob = "AtlassianHubSpotThe Trade DeskCloudflare"
    first = segment_names(blob, index)
    second = segment_names(blob, index)
    assert first == second == (["TEAM", "HUBS", "TTD", "NET"], [])


# --------------------------------------------------------------------------- #
# Locating the list inside a real proxy
# --------------------------------------------------------------------------- #


def test_datadog_2025_yields_exactly_the_seventeen_disclosed_peers(client, index):
    """The whole pipeline against the concatenated form, end to end.

    Datadog's 2026 proxy names seventeen companies as its 2025 compensation
    peer group, joined into one run with no separators and running straight into
    the paragraph that follows. All seventeen resolve and nothing else appears.
    """
    text, filing = _proxy(client, "DDOG")
    group = extract_peer_group(
        text, index, "DDOG", accession=filing["accession"], filed=filing["filed"]
    )
    assert group is not None
    assert group.peers == [
        "TEAM",  # Atlassian
        "HUBS",  # HubSpot
        "TTD",  # The Trade Desk
        "NET",  # Cloudflare
        "MDB",  # MongoDB
        "VEEV",  # Veeva Systems
        "CRWD",  # CrowdStrike Holdings
        "OKTA",  # Okta
        "WDAY",  # Workday
        "DOCU",  # DocuSign
        "PLTR",  # Palantir Technologies
        "ZM",  # Zoom Video Communications
        "DT",  # Dynatrace
        "PANW",  # Palo Alto Networks
        "ZS",  # Zscaler
        "FTNT",  # Fortinet
        "SNOW",  # Snowflake
    ]
    assert len(group.peers) == 17
    assert group.unresolved == []
    assert group.confidence == 1.0
    assert group.usable


def test_datadog_stops_the_list_where_the_prose_starts_again(client, index):
    """The table runs into "The compensation committee reviews" with no seam.

    Snowflake is the last peer and "The" is the first word of the next
    sentence, so a parser that does not detect the end either loses Snowflake or
    feeds a paragraph of prose into the segmenter.
    """
    text, _ = _proxy(client, "DDOG")
    group = extract_peer_group(text, index, "DDOG")
    assert group is not None
    assert group.peers[-1] == "SNOW"
    assert "NOW" not in group.peers  # ServiceNow is not in this table


def test_datadog_keeps_the_stated_size_bands(client, index):
    """What the label means travels with the label."""
    text, _ = _proxy(client, "DDOG")
    group = extract_peer_group(text, index, "DDOG")
    assert group is not None
    assert group.selection_criteria is not None
    assert "0.5x to 2.5x" in group.selection_criteria
    assert "0.3x to 3.0x" in group.selection_criteria


def test_datadog_is_stamped_with_the_year_the_group_applied_to(client, index):
    """Not the filing year. The 2026 proxy discloses the 2025 group."""
    text, filing = _proxy(client, "DDOG")
    group = extract_peer_group(text, index, "DDOG", filed=filing["filed"])
    assert group is not None
    assert filing["filed"].year == 2026
    assert group.fiscal_year == 2025
    assert any("fiscal year 2025" in n for n in group.notes)


def test_zscaler_segments_twenty_one_names_and_says_which_two_are_gone(client, index):
    """Zscaler's fiscal 2025 group, in the "consisted of the following" form.

    Twenty-one names are segmented. Nineteen resolve; ANSYS and Bill.com
    Holdings do not, because one was acquired and the other renamed, and the
    ticker file has no memory of either. Both are named in ``unresolved`` rather
    than dropped, so the reader can see the parse was complete even though the
    resolution was not.
    """
    text, filing = _proxy(client, "ZS")
    group = extract_peer_group(
        text, index, "ZS", accession=filing["accession"], filed=filing["filed"]
    )
    assert group is not None
    assert group.n_spans == 21
    assert group.peers == [
        "DT",  # Dynatrace
        "PAYC",  # Paycom Software
        "ANET",  # Arista Networks
        "FTNT",  # Fortinet
        "SNOW",  # Snowflake
        "HUBS",  # HubSpot
        "TTD",  # The Trade Desk
        "NET",  # Cloudflare
        "MDB",  # MongoDB
        "TWLO",  # Twilio
        "CRWD",  # CrowdStrike Holdings
        "OKTA",  # Okta
        "U",  # Unity Software
        "DDOG",  # Datadog
        "PLTR",  # Palantir Technologies
        "VEEV",  # Veeva Systems
        "DOCU",  # DocuSign
        "PANW",  # Palo Alto Networks
        "GTM",  # Zoominfo Technologies
    ]
    assert group.unresolved == ["ANSYS", "Bill.com Holdings"]
    assert group.confidence == pytest.approx(19 / 21, abs=1e-4)
    assert group.fiscal_year == 2025
    assert group.usable


def test_zscaler_keeps_the_market_capitalisation_band_verbatim(client, index):
    text, _ = _proxy(client, "ZS")
    group = extract_peer_group(text, index, "ZS")
    assert group is not None
    assert group.selection_criteria is not None
    assert "0.33x to 3.0x" in group.selection_criteria
    assert "30-day average market capitalization" in group.selection_criteria


def test_crowdstrike_reads_the_one_name_per_line_form(client, index):
    """The third rendered shape: the renderer kept the table's row breaks."""
    text, filing = _proxy(client, "CRWD")
    group = extract_peer_group(
        text, index, "CRWD", accession=filing["accession"], filed=filing["filed"]
    )
    assert group is not None
    assert group.fiscal_year == 2026
    assert group.unresolved == []
    assert set(group.peers) >= {"TEAM", "MDB", "SNAP", "ANET", "NOW", "SHOP", "XYZ"}
    assert group.confidence == 1.0
    assert "CRWD" not in group.peers


def test_mongodb_takes_the_ticker_the_filer_printed(client, index):
    """MongoDB prints "DocuSign [DOCU]", so the symbol is the filer's own answer."""
    text, filing = _proxy(client, "MDB")
    group = extract_peer_group(
        text, index, "MDB", accession=filing["accession"], filed=filing["filed"]
    )
    assert group is not None
    assert "annotated-ticker" in group.method
    assert group.fiscal_year == 2026
    assert group.peers == [
        "DOCU", "IOT", "NET", "DT", "SNOW", "ESTC", "TTD",
        "CRWD", "HUBS", "U", "DDOG", "OKTA", "ZS",
    ]
    # ANSYS and Confluent were acquired, so their symbols no longer resolve.
    assert len(group.unresolved) == 2
    assert all("absent from the SEC ticker file" in u for u in group.unresolved)


def test_the_filer_is_never_its_own_peer(client, index):
    """Several filers print themselves in the table to show where they sit."""
    text, _ = _proxy(client, "CRWD")
    group = extract_peer_group(text, index, "CRWD")
    assert group is not None
    assert "CRWD" not in group.peers
    assert len(group.peers) == len(set(group.peers))


def test_a_proxy_with_no_peer_group_returns_none(index):
    text = (
        "The compensation committee met four times during the year. It reviewed "
        "the performance of each named executive officer and set base salaries "
        "accordingly. No peer group was used."
    )
    assert extract_peer_group(text, index, "DDOG") is None


def test_a_table_of_dollar_amounts_is_not_a_peer_group(index):
    """The pay-versus-performance disclosure also ends in "Peer Group ...:"."""
    text = (
        "Value of Initial Fixed $100 Investment Based On: Total Shareholder "
        "Return Peer Group Total Shareholder Return Net Income Company-Selected "
        "Measure: Revenue 2025$29,753 $47,444,526 $18,480,646 $24,954,394 $220 "
        "$281 ($41,478,000)$2,673,115,000 2024$25,162 $9,529,728 $14,418,278"
    )
    assert extract_peer_group(text, index, "ZS") is None


def test_adobe_keeps_nvidia_and_sap_through_the_bridge(client, index):
    """The bridging trap end to end, in the filing it was found in.

    Adobe's table joins "Netflix, Inc." to "NVIDIA Corporation" and
    "Salesforce, Inc." to "SAP SE", which is both bridges in one list. All
    twenty peers resolve and neither company is lost at the seam.
    """
    text, filing = _proxy(client, "ADBE")
    group = extract_peer_group(
        text, index, "ADBE", accession=filing["accession"], filed=filing["filed"]
    )
    assert group is not None
    assert "NVDA" in group.peers
    assert "SAP" in group.peers
    assert len(group.peers) == 20
    assert group.unresolved == []
    assert group.confidence == 1.0
    assert "ADBE" not in group.peers


def test_a_bare_year_heading_with_no_colon_anchors_the_list(client, index):
    """Adobe introduces its table with a heading carrying no punctuation at all.

    "Peer Group for Fiscal Year 2025" runs straight into "Alphabet Inc." with no
    colon, so an anchor set that insists on one finds nothing in a proxy that
    discloses its group perfectly plainly. The year in the heading is also the
    year the group applied to, which is the stamp the label has to carry.
    """
    text, filing = _proxy(client, "ADBE")
    group = extract_peer_group(
        text, index, "ADBE", accession=filing["accession"], filed=filing["filed"]
    )
    assert group is not None
    assert group.fiscal_year == 2025
    assert group.method.endswith("(anchor: peer group heading for a year)")
    # Alphabet, the first name after the heading. GOOGL rather than GOOG since
    # the index began honouring the Commission's listing order; see
    # test_a_registrants_symbols_are_ranked_by_the_commissions_own_order.
    assert group.peers[0] == "GOOGL"


def test_a_page_break_inside_the_table_does_not_hide_the_list(client, index):
    """Okta's renderer cuts the table at a page boundary.

    The running header lands between the introducing colon and the first peer:
    the page number, then "2026 Proxy Statement", then the registrant's own name
    and the section heading, and only then "Cloudflare". That breaks the parse
    twice over. The anchor's lookahead sees a digit where it expects a capital
    and never fires, and if it did fire, the filer's own name sitting inside the
    furniture would be read as the first peer.
    """
    text, filing = _proxy(client, "OKTA")
    assert "2026 Proxy Statement" in text  # the furniture really is in the fixture
    group = extract_peer_group(
        text, index, "OKTA", accession=filing["accession"], filed=filing["filed"]
    )
    assert group is not None
    assert len(group.peers) == 17
    assert group.peers[0] == "NET"  # Cloudflare, the first name after the break
    assert "OKTA" not in group.peers
    assert group.unresolved == []
    assert group.confidence == 1.0


# --------------------------------------------------------------------------- #
# A failed parse is flagged, not passed off as a peer group
# --------------------------------------------------------------------------- #


def test_a_three_name_fragment_is_flagged_rather_than_believed(index):
    """Three names is a parse that found a fragment, not a small peer group."""
    text = (
        "The compensation committee approved the following peer group for 2025: "
        "AtlassianHubSpotCloudflare. Each of these companies was reviewed."
    )
    group = extract_peer_group(text, index, "DDOG")
    assert group is not None
    assert group.peers == ["TEAM", "HUBS", "NET"]
    assert len(group.peers) < MIN_PLAUSIBLE_PEERS
    assert not group.count_plausible
    assert group.confidence == 0.0
    assert not group.usable
    assert any("outside the plausible" in n for n in group.notes)


def test_an_overrun_parse_is_flagged_the_same_way(index):
    """Too many names means the span ran past the end of the table."""
    names = [
        "Atlassian", "HubSpot", "Cloudflare", "MongoDB", "Okta", "Workday",
        "DocuSign", "Snowflake", "Fortinet", "Zscaler", "Dynatrace", "Twilio",
        "Adobe", "Oracle", "Netflix", "Salesforce", "Intuit", "Uber", "Airbnb",
        "Pinterest", "Roblox", "ServiceNow", "Shopify", "Snap", "Visa",
        "PayPal", "Arista Networks", "Paycom Software", "Unity Software",
        "Samsara", "Elastic", "AppLovin",
    ]
    text = "The 2025 compensation peer group was as follows:" + "".join(names)
    group = extract_peer_group(text, index, "DDOG")
    assert group is not None
    assert len(group.peers) > MAX_PLAUSIBLE_PEERS
    assert group.confidence == 0.0
    assert not group.usable


def test_a_flagged_group_contributes_no_training_pairs(index):
    text = (
        "The compensation committee approved the following peer group for 2025: "
        "AtlassianHubSpotCloudflare. Each of these companies was reviewed."
    )
    group = extract_peer_group(text, index, "DDOG")
    assert group is not None and not group.usable
    assert peer_pairs([group]) == []


def test_collect_leaves_a_failed_parse_out_unless_asked_for_it(index):
    class OneBadProxy(FixtureProxyClient):
        def filing_text(self, ticker, filing):
            return (
                "The compensation peer group for 2025 was as follows: "
                "AtlassianHubSpotCloudflare. The committee then met."
            )

    bad = OneBadProxy()
    assert collect_peer_groups(["DDOG"], bad, index, use_cache=False) == []
    kept = collect_peer_groups(
        ["DDOG"], bad, index, use_cache=False, keep_failed=True
    )
    assert len(kept) == 1
    assert not kept[0].usable
    assert any("outside the plausible" in n for n in kept[0].notes)


# --------------------------------------------------------------------------- #
# Pairs
# --------------------------------------------------------------------------- #


def _group(ticker: str, peers: list[str], year: int) -> PeerGroup:
    return PeerGroup(
        ticker=ticker,
        cik=None,
        accession=f"acc-{ticker}-{year}",
        filed=date(year + 1, 4, 1),
        fiscal_year=year,
        peers=peers,
        method="test",
        confidence=1.0,
    )


def test_pairs_are_symmetric_and_carry_the_year():
    peers = [f"P{i}" for i in range(MIN_PLAUSIBLE_PEERS)]
    pairs = peer_pairs([_group("DDOG", peers, 2025)])
    assert ("DDOG", "P0", 2025) in pairs
    assert ("P0", "DDOG", 2025) in pairs
    assert len(pairs) == 2 * MIN_PLAUSIBLE_PEERS
    assert all(len(p) == 3 and isinstance(p[2], int) for p in pairs)


def test_the_same_relationship_in_two_years_is_two_labels():
    """Training on the union across years would leak the future into the past."""
    peers = [f"P{i}" for i in range(MIN_PLAUSIBLE_PEERS)]
    pairs = peer_pairs([_group("DDOG", peers, 2021), _group("DDOG", peers, 2025)])
    assert ("DDOG", "P0", 2021) in pairs
    assert ("DDOG", "P0", 2025) in pairs
    assert {p[2] for p in pairs} == {2021, 2025}


def test_co_membership_is_off_by_default_because_nobody_asserted_it():
    peers = [f"P{i}" for i in range(MIN_PLAUSIBLE_PEERS)]
    plain = peer_pairs([_group("DDOG", peers, 2025)])
    derived = peer_pairs([_group("DDOG", peers, 2025)], include_co_members=True)
    assert ("P0", "P1", 2025) not in plain
    assert ("P0", "P1", 2025) in derived
    assert ("P1", "P0", 2025) in derived


def test_pairs_are_sorted_and_de_duplicated():
    peers = [f"P{i}" for i in range(MIN_PLAUSIBLE_PEERS)]
    groups = [_group("DDOG", peers, 2025), _group("DDOG", peers, 2025)]
    pairs = peer_pairs(groups)
    assert pairs == sorted(set(pairs))


# --------------------------------------------------------------------------- #
# Collection, caching and determinism
# --------------------------------------------------------------------------- #


def test_collect_reads_every_proxy_in_the_universe(client, index, tmp_path):
    a = Assumptions()
    a.ml.cache_dir = str(tmp_path)
    groups = collect_peer_groups(UNIVERSE, client, index, assumptions=a)
    assert [g.ticker for g in groups] == ["CRWD", "DDOG", "MDB", "ZS"]
    assert all(g.usable for g in groups)
    assert all(g.accession for g in groups)
    pairs = peer_pairs(groups)
    # Every filer asserted the relationship, so every pair has its mirror.
    assert all((b, a_, y) in set(pairs) for a_, b, y in pairs)


def test_collect_filters_to_the_requested_years(client, index, tmp_path):
    a = Assumptions()
    a.ml.cache_dir = str(tmp_path)
    groups = collect_peer_groups(UNIVERSE, client, index, years=[2026], assumptions=a)
    assert {g.fiscal_year for g in groups} == {2026}
    assert {g.ticker for g in groups} == {"CRWD", "MDB"}


def test_collect_builds_its_own_index_when_none_is_given(client, tmp_path):
    a = Assumptions()
    a.ml.cache_dir = str(tmp_path)
    groups = collect_peer_groups(["DDOG"], client, assumptions=a)
    assert len(groups) == 1
    assert len(groups[0].peers) == 17


def test_the_extraction_cache_is_keyed_by_accession(client, index, tmp_path):
    """A universe build reads a megabyte of HTML per proxy, so it happens once."""
    a = Assumptions()
    a.ml.cache_dir = str(tmp_path)
    assert cache_dir(a) == tmp_path / "peer_groups"

    first = collect_peer_groups(["DDOG"], client, index, assumptions=a)
    reads = client.text_calls
    second = collect_peer_groups(["DDOG"], client, index, assumptions=a)

    assert client.text_calls == reads, "the second build re-read the filing"
    assert first[0].peers == second[0].peers
    assert first[0].fiscal_year == second[0].fiscal_year
    assert first[0].selection_criteria == second[0].selection_criteria
    assert any("extraction cache" in n for n in second[0].notes)
    cached = list((tmp_path / "peer_groups").glob("*.json"))
    assert [p.stem for p in cached] == [first[0].accession]


def test_a_cache_written_by_an_older_parser_is_re_read(client, index, tmp_path):
    a = Assumptions()
    a.ml.cache_dir = str(tmp_path)
    collect_peer_groups(["DDOG"], client, index, assumptions=a)
    path = next((tmp_path / "peer_groups").glob("*.json"))
    payload = json.loads(path.read_text())
    payload["parser_version"] = -1
    payload["peers"] = ["WRONG"]
    path.write_text(json.dumps(payload))

    reads = client.text_calls
    again = collect_peer_groups(["DDOG"], client, index, assumptions=a)
    assert client.text_calls == reads + 1
    assert again[0].peers != ["WRONG"]


def test_a_cache_entry_that_is_not_utf8_text_is_a_miss(client, index, tmp_path):
    """A damaged entry is read again, as an unparseable one already was."""
    a = Assumptions()
    a.ml.cache_dir = str(tmp_path)
    collect_peer_groups(["DDOG"], client, index, assumptions=a)
    next((tmp_path / "peer_groups").glob("*.json")).write_bytes(b"\xff\xfe\x00")

    reads = client.text_calls
    again = collect_peer_groups(["DDOG"], client, index, assumptions=a)
    assert client.text_calls == reads + 1
    assert again[0].peers


def test_two_runs_agree_exactly(index, tmp_path):
    """Determinism is not optional beside a valuation."""
    a = Assumptions()
    a.ml.cache_dir = str(tmp_path / "one")
    b = Assumptions()
    b.ml.cache_dir = str(tmp_path / "two")
    first = collect_peer_groups(UNIVERSE, FixtureProxyClient(), index, assumptions=a)
    second = collect_peer_groups(UNIVERSE, FixtureProxyClient(), index, assumptions=b)
    assert [g.rows() for g in first] == [g.rows() for g in second]
    assert [g.peers for g in first] == [g.peers for g in second]
    assert peer_pairs(first) == peer_pairs(second)


def test_collect_raises_by_default_and_records_the_reason_when_told_to_skip(index):
    class Broken(FixtureProxyClient):
        def filing_text(self, ticker, filing):
            raise DataSourceError("the archive refused the document")

    with pytest.raises(DataSourceError):
        collect_peer_groups(["DDOG"], Broken(), index, use_cache=False)

    kept = collect_peer_groups(
        ["DDOG"], Broken(), index, use_cache=False, skip_errors=True, keep_failed=True
    )
    assert len(kept) == 1
    assert kept[0].method == "unreadable"
    assert kept[0].confidence == 0.0
    assert any("archive refused" in n for n in kept[0].notes)


# --------------------------------------------------------------------------- #
# Presentation
# --------------------------------------------------------------------------- #


def test_rows_and_frames_expose_what_a_reader_needs(client, index):
    text, filing = _proxy(client, "DDOG")
    group = extract_peer_group(
        text, index, "DDOG", accession=filing["accession"], filed=filing["filed"]
    )
    assert group is not None
    labels = [label for label, _ in group.rows()]
    assert "Confidence" in labels and "Usable as a label" in labels

    frame = group.to_frame()
    assert len(frame) == 17
    assert set(frame.columns) == {
        "filer",
        "peer",
        "fiscal_year",
        "accession",
        "confidence",
    }
    assert (frame["filer"] == "DDOG").all()


# --------------------------------------------------------------------------- #
# The build that writes what the commands read
# --------------------------------------------------------------------------- #


class ArtifactClient(FixtureProxyClient):
    """The proxy fixture client, extended to what a whole artifact build needs.

    ``company_facts`` serves the committed payloads pinned to the panel date, so
    the panel rows this writes are point in time rather than merely shaped like
    it. The 10-K path is a stub section loader rather than a committed filing:
    ``build_corpus``'s own reading of Item 1 is tested in ``test_text.py``, and
    what is under test here is that the three builders compose into files the
    commands can read back.
    """

    def __init__(self, knowledge_date: date | None = None) -> None:
        super().__init__()
        self.knowledge_date = knowledge_date

    def company_facts(self, ticker: str):
        path = FIXTURES / f"companyfacts_{ticker.upper()}.json"
        if not path.exists():
            raise MissingDataError("companyfacts", ticker=ticker, hint="not a fixture")
        return load_facts(ticker, knowledge_date=self.knowledge_date)

    def submissions(self, ticker: str) -> dict:
        return {"formerNames": [], "name": f"{ticker.upper()} Holdings, Inc."}

    def filings(self, ticker, forms=("10-K",), since=None, limit=20) -> list[dict]:
        if "DEF 14A" in forms:
            return super().filings(ticker, forms, since, limit)
        if "10-K" not in forms:
            return []
        return [
            {
                "accession": f"0000000000-24-{abs(hash(ticker)) % 100000:06d}",
                "filed": date(2024, 3, 1),
                "form": "10-K",
                "document": f"{ticker.lower()}-20231231.htm",
                "period": "2023-12-31",
            }
        ]


ARTIFACT_UNIVERSE = ("DDOG", "CRWD", "MDB", "ZS")


def test_the_build_writes_the_three_files_the_commands_read(tmp_path):
    """Nothing in the repository could write these before, which is the finding.

    ``techval peers`` and the value report's peer section both read
    peer_groups.json, peer_panel.json and peer_item1.json off disk, and the
    three functions that produce them, ``collect_peer_groups`` here,
    ``features.build_panel`` and ``text.build_corpus``, were reachable only from
    their own tests. The committed fixtures could be read forever and never
    refreshed.

    The contract under test is that the writer and the production readers agree,
    so the files are read back through ``commands_peers``' own loaders rather
    than through a copy of them.
    """
    dates = [date(2025, 1, 1), date(2026, 1, 1)]
    written = build_peer_artifacts(
        ARTIFACT_UNIVERSE,
        tmp_path,
        dates,
        ArtifactClient,
        live_client=ArtifactClient(),
        assumptions=Assumptions(),
        section_loader=lambda ticker, _client: (
            f"{ticker} operates a cloud platform. " * 40
        ),
        also_named_at_least=None,
    )
    assert set(written) == {"groups", "panel", "item1", "survivorship"}

    # The census that bounds recall is written beside the three, because it is
    # the one number the artifacts cannot be read apart from: a named peer the
    # universe never held is a recall failure of the candidate list rather than
    # of the ranker.
    census = written["survivorship"].read_text().splitlines()
    assert census[0].split(",")[:3] == ["peer", "times_named", "last_named_fiscal_year"]

    groups = _load_groups(written["groups"])
    assert groups and all(g.filed is not None and g.fiscal_year for g in groups)
    assert {g.ticker for g in groups} <= set(ARTIFACT_UNIVERSE)

    panel = _load_panel(written["panel"])
    assert {r.as_of for r in panel.rows} == set(dates)
    assert len(panel.rows) == len(ARTIFACT_UNIVERSE) * len(dates)
    assert any(r.ok for r in panel.rows)

    corpora = _load_corpora(written["item1"])
    assert set(corpora) == set(dates)
    for corpus in corpora.values():
        assert set(corpus.tickers) == set(ARTIFACT_UNIVERSE)
        assert all(corpus.as_of_by_ticker[t] for t in corpus.tickers)


def test_a_row_that_could_not_be_built_is_written_with_its_reason(tmp_path):
    """A failed row is a fact about the sample, not something to drop.

    The universe here carries a company with no committed fact set, which is
    what a filer whose tagging the engine cannot resolve looks like from inside
    a build. It reaches the file with its error, because a panel that silently
    held one company where two were asked for would understate its own coverage.
    """
    written = build_peer_artifacts(
        ["DDOG", "NOSUCHCO"],
        tmp_path,
        [date(2026, 1, 1)],
        ArtifactClient,
        live_client=ArtifactClient(),
        assumptions=Assumptions(),
        section_loader=lambda ticker, _client: f"{ticker} sells software. " * 40,
        also_named_at_least=None,
    )
    panel = _load_panel(written["panel"])
    failed = [r for r in panel.rows if not r.ok]
    assert [r.ticker for r in failed] == ["NOSUCHCO"]
    assert "companyfacts" in (failed[0].error or "")


def test_the_universe_widens_to_the_companies_the_filings_name_often(client, index):
    """A candidate list that holds only the seed cannot rank what the seed names.

    Datadog's own proxy names seventeen companies and most of them are not in
    this fixture's four-name universe. A ranking scored against a universe that
    cannot contain the answer is marked wrong for a gap in the candidate list,
    which is where survivorship and coverage both live.
    """
    groups = collect_peer_groups(UNIVERSE, client, index, assumptions=None, use_cache=False)
    widened = most_named_peers(groups, exclude=UNIVERSE, minimum=2)
    assert widened
    assert not set(widened) & set(UNIVERSE)
    # Named by one filer only, so it does not widen the universe by itself.
    once = most_named_peers(groups, exclude=UNIVERSE, minimum=1)
    assert set(widened) < set(once)


def test_the_committed_labels_name_no_company_read_out_of_another_name():
    """The recorded labels, held to the correction made to them.

    Thirteen tickers in the committed groups had been read out of pieces of other
    companies' names or out of a heading, the cases the segmentation tests above
    reproduce. The proxies are no longer cached to be read again, so the labels
    were corrected by hand on 2026-11-28 and the file says so in its header. Five
    of the thirteen were in the candidate universe only because those labels
    named them, and they leave the panel and the corpus with the labels.
    """
    groups = json.loads((FIXTURES / "peer_groups_tmt.json").read_text())
    misread = {
        "GTLL", "AWX", "INTR", "ORA", "ONON", "EONGY", "STEM", "PRG", "CPSH", "CINT",
        "ULCC", "SNIRF", "LCTC",
    }
    assert not misread & {p for g in groups["groups"] for p in g["peers"]}
    assert "2026-11-28" in groups["_corrections"]
    for g in groups["groups"]:
        assert MIN_PLAUSIBLE_PEERS <= len(g["peers"]) <= MAX_PLAUSIBLE_PEERS, g["accession"]
    widened = {"GTLL", "AWX", "INTR", "ORA", "ONON"}
    panel = json.loads((FIXTURES / "peer_panel_tmt.json").read_text())
    assert not widened & {r["ticker"] for r in panel["rows"]}
    item1 = json.loads((FIXTURES / "peer_item1_tmt.json").read_text())
    assert not widened & {t for docs in item1["by_date"].values() for t in docs}
