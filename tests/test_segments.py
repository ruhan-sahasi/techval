"""Segment economics.

Disney's fiscal 2025 10-K is committed as a pruned instance-fact fixture and
carries every real case at once: three segments that do not sum to consolidated
revenue because intersegment revenue is eliminated, the same revenue tagged again
by geography and again by product so that a careless read counts it three times,
a segment whose depreciation and capital expenditure exist only split across a
second axis, and no segment assets at all. Datadog and Zscaler stand for the
single-reportable-segment software filer.

Everything else, the mechanics and the failure paths, is built from hand-written
facts so the arithmetic under test is visible in the test. Amounts in those are
written in USD millions and scaled up to the units a filing tags them in.
"""

from __future__ import annotations

from datetime import date

import pytest

from techval.edgar import CompanyFacts, DimensionedFact
from techval.errors import MissingDataError
from techval.segments import (
    RECONCILIATION_TOLERANCE,
    _annual_from_facts,
    build_segments,
    missing_figures,
)

from conftest import facts_payload, load_facts, load_instance

SEGMENT_AXIS = "us-gaap:StatementBusinessSegmentsAxis"
GEOGRAPHY_AXIS = "us-gaap:StatementGeographicalAxis"
PRODUCT_AXIS = "us-gaap:ProductOrServiceAxis"
QUALIFIER_AXIS = "us-gaap:ConsolidationItemsAxis"
OPERATING_SEGMENTS = "us-gaap:OperatingSegmentsMember"

REVENUE = "RevenueFromContractWithCustomerExcludingAssessedTax"
YEAR = (date(2025, 1, 1), date(2025, 12, 31))
ONE = {SEGMENT_AXIS: "x:OneMember"}
TWO = {SEGMENT_AXIS: "x:TwoMember"}


# --------------------------------------------------------------------------- #
# Fixtures
# --------------------------------------------------------------------------- #


class FilingClient:
    """Serves the committed instance facts, and company facts beside them."""

    def instance_facts(self, ticker, forms=("10-K", "10-Q")):
        return load_instance(ticker)

    def company_facts(self, ticker):
        return load_facts(ticker)


class HandWritten:
    """Serves facts written in the test, and nothing else.

    No ``company_facts``: a filing that cannot be read on its own terms should
    fail on its own terms, and these tests are about what the instance document
    says.
    """

    def __init__(self, facts, accession="0001000000-26-000001"):
        self.facts = facts
        self.accession = accession

    def instance_facts(self, ticker, forms=("10-K", "10-Q")):
        return self.facts, self.accession, date(2026, 2, 1)


def fact(tag, millions, dims=None, period=YEAR, instant=None, unit="USD"):
    """One fact, written in USD millions and tagged in units, like a filer."""
    return DimensionedFact(
        tag=tag,
        value=millions * 1e6,
        unit=unit,
        start=None if instant else period[0],
        end=instant or period[1],
        dimensions=dims or {},
    )


@pytest.fixture
def dis(assumptions):
    return build_segments("DIS", FilingClient(), assumptions)


@pytest.fixture
def names(dis):
    return [s.name for s in dis.segments]


# --------------------------------------------------------------------------- #
# The filing
# --------------------------------------------------------------------------- #


def test_the_three_reported_businesses_come_off_the_segment_axis(dis):
    """Disney fiscal 2025, the year ended 27 September 2025.

        Entertainment   42,466 revenue    4,674 operating income
        Experiences     36,156            9,995
        Sports          17,672            2,882

    Nothing here reaches companyfacts: the endpoint publishes undimensioned
    facts only, so a filer's whole segment note is invisible to it.
    """
    assert dis.ticker == "DIS"
    assert dis.as_of == date(2025, 9, 27)
    assert dis.revenue_tag == "Revenues"
    assert dis.accession == "0001744489-25-000155"

    assert [(s.name, s.revenue, s.operating_income) for s in dis.segments] == [
        ("Entertainment", 42466.0, 4674.0),
        ("Experiences", 36156.0, 9995.0),
        ("Sports", 17672.0, 2882.0),
    ]
    assert all(s.period_start == date(2024, 9, 29) for s in dis.segments)
    assert all(s.period_end == date(2025, 9, 27) for s in dis.segments)


def test_what_investees_earned_is_read_beside_each_segments_income(dis):
    """439mm of Entertainment's 4,674mm was earned by companies Disney has stakes in."""
    assert {s.name: s.investee_income for s in dis.segments} == {
        "Entertainment": 439.0,
        "Experiences": 0.0,
        "Sports": 67.0,
    }


def test_the_margins_are_the_reason_not_to_value_the_average(dis):
    """27.6% at the parks against 11.0% in entertainment.

    The company average of 18.6% describes neither business. A single EV/EBITDA
    struck on it prices a theme park like a streaming service, which is the
    error this module exists to make visible.
    """
    margins = {s.name: s.margin for s in dis.segments}
    assert margins["Experiences"] == pytest.approx(9995.0 / 36156.0)
    assert margins["Entertainment"] == pytest.approx(4674.0 / 42466.0)
    assert margins["Sports"] == pytest.approx(2882.0 / 17672.0)

    blended = sum(s.operating_income for s in dis.segments) / dis.consolidated_revenue
    assert blended == pytest.approx(0.1859, abs=5e-5)
    assert margins["Entertainment"] < blended < margins["Experiences"]


def test_the_table_foots_and_the_residual_is_named(dis):
    """96,294 of segments against 94,425 consolidated, and 1,869 eliminated.

    The gap is intersegment revenue, and it is 1.98% of the company: inside the
    2% tolerance, so the table reconciles, but reported either way. Absorbing it
    into the segments would overstate two of the three businesses.
    """
    allocated = sum(s.revenue for s in dis.segments)
    assert allocated == 96294.0
    assert dis.consolidated_revenue == 94425.0
    assert dis.unallocated == pytest.approx(-1869.0)
    assert dis.unallocated == pytest.approx(dis.consolidated_revenue - allocated)

    assert abs(dis.unallocated) / dis.consolidated_revenue < RECONCILIATION_TOLERANCE
    assert dis.reconciles is True
    assert dis.flags == []

    assert dis.residual_is == "Eliminations And Other"


def test_revenue_shares_are_struck_on_consolidated_revenue(dis):
    """So they sum to more than one, by exactly the eliminated revenue.

    This is worth seeing rather than hiding. A reader asking what share of
    Disney's revenue is Experiences wants 38.3% of the company, not 37.5% of a
    segment total that includes revenue the group sells to itself.
    """
    shares = {s.name: s.revenue_share for s in dis.segments}
    assert shares["Experiences"] == pytest.approx(36156.0 / 94425.0)
    assert sum(shares.values()) == pytest.approx(96294.0 / 94425.0)
    assert sum(shares.values()) > 1.0


def test_a_fact_on_two_axes_joins_neither_total(dis):
    """The double count, and the whole reason this module is careful.

    Entertainment revenue is tagged once whole at 42,466, again split across
    three geographies (33,815 + 2,334 + 6,317 = 42,466), and again split
    third-party against intersegment on the product axis. Read the cells beside
    the totals and the segment is counted twice over.
    """
    entertainment = next(s for s in dis.segments if s.name == "Entertainment")
    assert entertainment.revenue == 42466.0
    assert entertainment.revenue != 42466.0 + 33815.0 + 2334.0 + 6317.0

    # A cell colliding with the total it sits under would land here as an
    # ambiguity rather than a double count, so the empty flag list is part of
    # the assertion: the cells were excluded, not merely deduplicated.
    assert dis.flags == []


def test_a_figure_tagged_only_across_two_axes_is_left_blank(dis):
    """Experiences capital expenditure is 5,271 domestic plus 1,158 foreign, and
    nothing else. Summing the cells back into a segment total is reconstruction
    rather than disclosure, so the figure is absent and the row says why.
    """
    experiences = next(s for s in dis.segments if s.name == "Experiences")
    assert experiences.capex is None
    assert "only split by a second axis" in experiences.blanks["Capex"]
    assert "PaymentsToAcquirePropertyPlantAndEquipment" in experiences.blanks["Capex"]

    entertainment = next(s for s in dis.segments if s.name == "Entertainment")
    assert (entertainment.da, entertainment.capex) == (825.0, 1155.0)


def test_product_lines_and_eliminations_are_not_segments(dis, names):
    """Advertising is 11,123 of revenue and is not a business Disney reports."""
    assert names == ["Entertainment", "Experiences", "Sports"]
    assert not any("Advertising" in n or "Subscription" in n for n in names)
    assert not any("Elimination" in n for n in names)


def test_a_sub_segment_is_not_read_as_another_segment(assumptions):
    """srt:SubsegmentsAxis ends in "segmentsaxis" too.

    So Cruises, part of Parks and disclosed on that axis alone, was read as a
    third business beside the segment that already holds it, and its revenue
    counted twice in the table, which still footed.
    """
    def on(member):
        return {SEGMENT_AXIS: f"x:{member}Member"}

    facts = [
        fact(REVENUE, 10_000.0),
        fact(REVENUE, 6_000.0, on("Media")),
        fact(REVENUE, 4_000.0, on("Parks")),
        fact(REVENUE, 150.0, {"srt:SubsegmentsAxis": "x:CruisesMember"}),
    ]
    report = build_segments("TMTCO", HandWritten(facts), assumptions)
    assert sorted(s.name for s in report.segments) == ["Media", "Parks"]


def test_segment_assets_are_absent_and_say_so_rather_than_reading_zero(dis):
    """Disney tags total assets only for the group. ASC 280 requires them by
    segment only where the decision maker reviews them, so the column is a
    disclosure fact about the filer, not a gap to be filled with a zero.
    """
    assert all(s.assets is None for s in dis.segments)
    assert all("ASC 280" in s.blanks["Assets"] for s in dis.segments)


def test_each_blank_in_the_table_is_explained_once(dis):
    """The table printed n/a in four cells and the reasons were recorded where
    nothing read them. One line to a reason, in the order of the columns, and a
    reason every segment shares is given once.
    """
    capex, assets = missing_figures(dis.segments)
    assert capex.startswith("Capex for Experiences: tagged only split by a second axis")
    assert assets.startswith("Assets for every segment: none tagged.")


def test_a_figure_the_filing_never_tags_says_so(assumptions):
    """Nvidia tags revenue, operating income and D&A for its two segments, and no
    capital expenditure or assets for either."""
    def on(tag, one, two):
        return [fact(tag, one, ONE), fact(tag, two, TWO)]

    facts = [
        fact(REVENUE, 1000.0),
        *on(REVENUE, 900.0, 100.0),
        *on("OperatingIncomeLoss", 600.0, 40.0),
        *on("DepreciationDepletionAndAmortization", 16.0, 6.0),
    ]
    segments = build_segments("TEST", HandWritten(facts), assumptions).segments
    assert [line.split(".")[0] for line in missing_figures(segments)] == [
        "Capex for every segment: none tagged",
        "Assets for every segment: none tagged",
    ]


def test_a_table_with_no_blank_has_nothing_to_explain(assumptions):
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 1000.0, ONE),
        fact("OperatingIncomeLoss", 100.0, ONE),
        fact("DepreciationDepletionAndAmortization", 20.0, ONE),
        fact("PaymentsToAcquirePropertyPlantAndEquipment", 30.0, ONE),
        fact("Assets", 500.0, ONE, instant=date(2025, 12, 31)),
    ]
    segments = build_segments("TEST", HandWritten(facts), assumptions).segments
    assert missing_figures(segments) == []


def test_a_segment_is_read_through_the_operating_segments_qualifier(assumptions):
    """ConsolidationItemsAxis says which part of the reconciliation a row is,
    rather than cutting the company up, so a fact carrying it plus one segment
    is still a single-axis fact, which is how Verizon and Nvidia tag theirs. Any
    other member of that axis marks a reconciling row, which is no part of the
    segment's own revenue.
    """
    def qualified(member, segment):
        return {QUALIFIER_AXIS: f"us-gaap:{member}Member", SEGMENT_AXIS: segment}

    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 600.0, qualified("OperatingSegments", "x:OneMember")),
        fact(REVENUE, 420.0, qualified("OperatingSegments", "x:TwoMember")),
        fact(REVENUE, -20.0, qualified("IntersegmentElimination", "x:TwoMember")),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert [(s.name, s.revenue) for s in report.segments] == [
        ("One", 600.0),
        ("Two", 420.0),
    ]
    assert report.unallocated == pytest.approx(-20.0)
    assert report.flags == []


@pytest.mark.parametrize("axis", [GEOGRAPHY_AXIS, PRODUCT_AXIS])
def test_a_name_another_axis_shares_is_not_a_split_of_the_segment(assumptions, axis):
    """A company run by region can tag North America as a segment and again as a
    geography. The second fact is not a cell of the segment, so the segment's
    blank capital expenditure is not said to be cut by a second axis.
    """
    member = "x:NorthAmericaMember"
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 1000.0, {SEGMENT_AXIS: member}),
        fact("PaymentsToAcquirePropertyPlantAndEquipment", 50.0, {axis: member}),
    ]
    (segment,) = build_segments("TEST", HandWritten(facts), assumptions).segments

    assert segment.capex is None
    assert segment.blanks["Capex"] == "none tagged."


def test_the_knowledge_date_reads_the_year_that_was_current_then(assumptions):
    """Set to 2024, the same filing gives fiscal 2024: 91,361 of revenue against
    94,425, and 1,595 of eliminations rather than 1,869. A comparative year in a
    later filing is still a point-in-time answer if the period is chosen by date.
    """
    assumptions.as_of = "2024-12-31"
    report = build_segments("DIS", FilingClient(), assumptions)

    assert report.as_of == date(2024, 9, 28)
    assert report.consolidated_revenue == 91361.0
    assert report.unallocated == pytest.approx(-1595.0)
    assert [(s.name, s.revenue) for s in report.segments] == [
        ("Entertainment", 41186.0),
        ("Experiences", 34151.0),
        ("Sports", 17619.0),
    ]


# --------------------------------------------------------------------------- #
# One segment is an answer
# --------------------------------------------------------------------------- #


def test_a_single_segment_filer_returns_the_whole_company_as_one_row(assumptions):
    """Datadog reports one reportable segment, which is how most infrastructure
    software files. Nothing is raised, and the whole company is the segment.
    """
    report = build_segments("DDOG", FilingClient(), assumptions)

    (segment,) = report.segments
    assert segment.name == "Datadog, Inc."
    assert segment.revenue == pytest.approx(report.consolidated_revenue)
    assert segment.revenue_share == 1.0
    assert report.reconciles is True
    assert report.unallocated == 0.0
    assert segment.undimensioned is True


def test_a_single_segment_filer_keeps_its_own_fiscal_year(assumptions):
    """Zscaler's year ends in July. The period comes from the filer, never from
    a calendar the engine prefers.
    """
    report = build_segments("ZS", FilingClient(), assumptions)

    assert report.as_of == date(2026, 7, 31)
    assert report.segments[0].period_start == date(2025, 8, 1)


# --------------------------------------------------------------------------- #
# The reconciliation is the control
# --------------------------------------------------------------------------- #


def test_a_missed_member_fails_the_reconciliation(assumptions):
    """Two segments of 400 against a company of 1,000. The 200 is a business
    somebody did not read, and at 20% of revenue it is not a rounding error: the
    table is flagged and reconciles is false.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 400.0, {SEGMENT_AXIS: "cloud:CloudMember"}),
        fact(REVENUE, 400.0, {SEGMENT_AXIS: "cloud:ServicesMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert report.unallocated == pytest.approx(200.0)
    assert report.reconciles is False
    assert any("does not reconcile" in f and "20.00%" in f for f in report.flags)


def test_a_residual_the_filer_tags_foots_at_any_size(assumptions):
    """Disney's fiscal 2022, as its 2024 filing restates it: 84,924 of segments
    against 82,722, and Eliminations And Other tagged at the 2,202 between them.
    At 2.66% of the company it was past the tolerance, so the report asked for a
    missing member the filing had named to the dollar.
    """
    facts = [
        fact(REVENUE, 82_722.0),
        fact(REVENUE, 67_654.0, ONE),
        fact(REVENUE, 17_270.0, TWO),
        fact(REVENUE, -2_202.0, {SEGMENT_AXIS: "dis:EliminationsAndOtherMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert abs(report.unallocated) > RECONCILIATION_TOLERANCE * 82_722.0
    assert report.reconciles is True
    assert report.flags == []
    assert report.eliminations == pytest.approx(2_202.0)


def test_only_revenue_the_filer_takes_off_is_an_elimination(assumptions):
    """A corporate bucket with revenue of its own is part of the company that no
    segment carries, and an excess the filing names nowhere is not known to be
    anything. Neither is revenue the segments are known to count twice.
    """
    corporate = {SEGMENT_AXIS: "x:CorporateAndOtherMember"}
    bucket = [fact(REVENUE, 900.0, ONE), fact(REVENUE, 100.0, corporate)]
    unnamed = [fact(REVENUE, 1010.0, ONE)]
    for rows, residual in ((bucket, 100.0), (unnamed, -10.0)):
        filing = HandWritten([fact(REVENUE, 1000.0), *rows])
        report = build_segments("TEST", filing, assumptions)
        assert (report.unallocated, report.eliminations) == (residual, 0.0)


def test_a_residual_matching_nothing_disclosed_is_flagged(assumptions):
    """Inside the tolerance but unexplained. The filer tags eliminations of 5
    and the table is short by 10, so five of revenue is somewhere nobody named,
    and saying the table reconciles without saying that would be the dishonest
    answer.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 600.0, {SEGMENT_AXIS: "x:OneMember"}),
        fact(REVENUE, 390.0, {SEGMENT_AXIS: "x:TwoMember"}),
        fact(REVENUE, -5.0, {SEGMENT_AXIS: "x:IntersegmentEliminationMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert report.reconciles is True
    assert report.unallocated == pytest.approx(10.0)
    assert any("matches none of the reconciling items" in f for f in report.flags)


def test_a_business_named_corporate_is_a_segment_not_a_reconciling_item(assumptions):
    """Corpay reports Corporate Payments beside Vehicle Payments, and JPMorgan's
    largest business is the Corporate & Investment Bank. A substring match on
    "corporate" held both out of the table as reconciling items, and a residual
    equal to the business it dropped was then said to be explained to the
    dollar. Corporate names a reconciling row only when every other word in the
    member does too.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 500.0, {SEGMENT_AXIS: "cpay:VehiclePaymentsMember"}),
        fact(REVENUE, 300.0, {SEGMENT_AXIS: "cpay:CorporatePaymentsMember"}),
        fact(REVENUE, 210.0, {SEGMENT_AXIS: "jpm:CorporateAndInvestmentBankMember"}),
        fact(REVENUE, -10.0, {SEGMENT_AXIS: "x:CorporateAndOtherMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert [s.name for s in report.segments] == [
        "Vehicle Payments",
        "Corporate Payments",
        "Corporate And Investment Bank",
    ]
    assert report.unallocated == pytest.approx(-10.0)
    assert report.flags == []
    assert report.residual_is == "Corporate And Other"


def test_the_standard_non_segment_member_keeps_its_name(assumptions):
    """Stripping a trailing "Segment" off us-gaap:CorporateNonSegmentMember
    left "Corporate Non" as the name of the residual. It is a reconciling row,
    never a business, so no plan is keyed on it.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 1010.0, ONE),
        fact(REVENUE, -10.0, {SEGMENT_AXIS: "us-gaap:CorporateNonSegmentMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert report.residual_is == "Corporate Non-Segment"


@pytest.mark.parametrize(
    "member",
    [
        "x:CorporateMember",
        "x:CorporateAndOtherMember",
        "x:AllOtherAndCorporateMember",
        "x:OtherCorporateActivitiesMember",
        "x:CorporateExpensesMember",
        "us-gaap:CorporateNonSegmentMember",
        "us-gaap:CorporateReconcilingItemsAndEliminationsMember",
    ],
)
def test_a_corporate_bucket_is_still_a_reconciling_item(assumptions, member):
    """The names filers give the overhead row stay out of the table."""
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 1010.0, ONE),
        fact(REVENUE, -10.0, {SEGMENT_AXIS: member}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert [s.name for s in report.segments] == ["One"]
    assert report.residual_is is not None


@pytest.mark.parametrize("amount", [0.0, -1023.0])
def test_an_adjustment_with_no_result_of_its_own_is_not_a_segment(assumptions, amount):
    """Disney's fiscal 2024 filing carries a Content License Segment Adjustment
    member at zero revenue, a line left in from the year it gave up 1,023 of it.
    Nothing in its name says reconciling, so it was read as a fourth business
    that no plan could value: it has no EBITDA, and a multiple of no revenue is
    refused. A member with no revenue to value and no operating result of its own
    is a line, not a business.
    """
    adjustment = {SEGMENT_AXIS: "dis:ContentLicenseSegmentAdjustmentMember"}
    facts = [
        fact(REVENUE, 82_000.0 + amount),
        fact(REVENUE, 82_000.0, ONE),
        fact(REVENUE, amount, adjustment),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert [s.name for s in report.segments] == ["One"]
    named = "Content License Segment Adjustment" if amount else None
    assert report.residual_is == named
    assert report.flags == []


def test_a_cost_centre_with_no_revenue_explains_no_revenue(assumptions):
    """A Corporate row usually carries an operating loss and nothing else. Beside
    a residual it cannot account for, it raised a flag that the residual matched
    none of the items the filer tags, where a filer with no such row drew none.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 990.0, ONE),
        fact("OperatingIncomeLoss", -30.0, {SEGMENT_AXIS: "x:CorporateMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert [s.name for s in report.segments] == ["One"]
    assert (report.unallocated, report.residual_is) == (pytest.approx(10.0), None)
    assert report.flags == []


def test_a_business_with_no_revenue_yet_but_a_result_is_still_a_segment(assumptions):
    """A unit spending ahead of its first sale reports zero revenue and a loss,
    and that loss is somebody's to value."""
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 1000.0, ONE),
        fact(REVENUE, 0.0, TWO),
        fact("OperatingIncomeLoss", -80.0, TWO),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)
    assert [(s.name, s.operating_income) for s in report.segments] == [
        ("One", None),
        ("Two", -80.0),
    ]


def test_eliminations_explain_the_residual_under_either_sign_convention(assumptions):
    """Disney tags intersegment revenue as a negative adjustment. Other filers
    tag the same thing positive and tell the reader to deduct it. The control is
    whether the residual is accounted for, not which way round the filer wrote
    it, so the match is on magnitude and a presentation choice raises no flag.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 600.0, ONE),
        fact(REVENUE, 410.0, {SEGMENT_AXIS: "x:TwoMember"}),
        fact(REVENUE, 10.0, {SEGMENT_AXIS: "x:IntersegmentRevenueMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert report.unallocated == pytest.approx(-10.0)
    assert report.flags == []
    assert report.residual_is == "Intersegment Revenue"


def test_matrix_cells_never_join_a_single_axis_total(assumptions):
    """The trap in miniature. One segment of 600 tagged whole, then split 400
    domestic and 200 foreign. Reading all four facts gives a segment of 1,200
    and a company that appears to have lost 200 of revenue it never had.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 600.0, {SEGMENT_AXIS: "x:OneMember"}),
        fact(REVENUE, 400.0, {SEGMENT_AXIS: "x:TwoMember"}),
        fact(
            REVENUE,
            400.0,
            {GEOGRAPHY_AXIS: "country:US", SEGMENT_AXIS: "x:OneMember"},
        ),
        fact(
            REVENUE,
            200.0,
            {SEGMENT_AXIS: "x:OneMember", GEOGRAPHY_AXIS: "country:NonUs"},
        ),
        fact(REVENUE, 250.0, {PRODUCT_AXIS: "x:LicenceMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert [(s.name, s.revenue) for s in report.segments] == [
        ("One", 600.0),
        ("Two", 400.0),
    ]
    assert report.reconciles is True
    assert report.unallocated == 0.0
    assert report.flags == []


def test_an_aggregate_member_is_dropped_rather_than_reconciled(assumptions):
    """A total-of-segments member carries every other member inside it. Reading
    it doubles the company, and reporting it as a residual would hide that.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 600.0, {SEGMENT_AXIS: "x:OneMember"}),
        fact(REVENUE, 400.0, {SEGMENT_AXIS: "x:TwoMember"}),
        fact(REVENUE, 1000.0, {SEGMENT_AXIS: "us-gaap:TotalSegmentsMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert [s.name for s in report.segments] == ["One", "Two"]
    assert (report.unallocated, report.residual_is) == (0.0, None)


def test_the_total_of_segments_row_is_not_the_consolidated_total(assumptions):
    """A fact carrying only the operating-segments qualifier is the sum of the
    segments, which for a filer with a corporate bucket is a different number
    from company revenue. Taking it as the total makes every table foot by
    construction and proves nothing.
    """
    facts = [
        fact(REVENUE, 900.0, {QUALIFIER_AXIS: OPERATING_SEGMENTS}),
        fact(
            REVENUE,
            500.0,
            {QUALIFIER_AXIS: OPERATING_SEGMENTS, SEGMENT_AXIS: "x:OneMember"},
        ),
        fact(
            REVENUE,
            400.0,
            {QUALIFIER_AXIS: OPERATING_SEGMENTS, SEGMENT_AXIS: "x:TwoMember"},
        ),
    ]
    with pytest.raises(MissingDataError) as exc:
        build_segments("TEST", HandWritten(facts), assumptions)

    assert "consolidated revenue" in str(exc.value)
    assert "cannot be reconciled" in str(exc.value)


# --------------------------------------------------------------------------- #
# Periods
# --------------------------------------------------------------------------- #


def test_a_quarter_is_never_paired_with_a_year(assumptions):
    """The quarterly facts are the most recent in the filing and are not the
    answer. A segment measured over three months against a company measured over
    twelve reads as a quarter of the business it is.
    """
    quarter = (date(2026, 1, 1), date(2026, 3, 31))
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 600.0, {SEGMENT_AXIS: "x:OneMember"}),
        fact(REVENUE, 400.0, {SEGMENT_AXIS: "x:TwoMember"}),
        fact(REVENUE, 300.0, period=quarter),
        fact(REVENUE, 180.0, {SEGMENT_AXIS: "x:OneMember"}, period=quarter),
        fact(REVENUE, 120.0, {SEGMENT_AXIS: "x:TwoMember"}, period=quarter),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert report.as_of == date(2025, 12, 31)
    assert report.consolidated_revenue == 1000.0
    assert [s.revenue for s in report.segments] == [600.0, 400.0]


def test_assets_are_taken_at_the_period_end_and_nowhere_else(assumptions):
    """A later balance sheet in the same filing belongs to a later period. Pairing
    it with this year's revenue produces an asset turn nobody reported.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 1000.0, {SEGMENT_AXIS: "x:OneMember"}),
        fact("Assets", 800.0, ONE, instant=date(2025, 12, 31)),
        fact("Assets", 950.0, ONE, instant=date(2026, 6, 30)),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    (segment,) = report.segments
    assert segment.assets == 800.0
    assert segment.period_end == date(2025, 12, 31)


def test_composite_da_fires_only_where_every_component_is_present(assumptions):
    """Some filers never tag a combined D&A line. The components are summed where
    both are tagged against the same member and the same period, and where only
    one is, nothing is reported: a partial sum passed off as a total is worse
    than a blank, because it looks like an answer.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 600.0, {SEGMENT_AXIS: "x:OneMember"}),
        fact(REVENUE, 400.0, {SEGMENT_AXIS: "x:TwoMember"}),
        fact("Depreciation", 40.0, {SEGMENT_AXIS: "x:OneMember"}),
        fact("AmortizationOfIntangibleAssets", 15.0, {SEGMENT_AXIS: "x:OneMember"}),
        fact("AmortizationOfIntangibleAssets", 9.0, {SEGMENT_AXIS: "x:TwoMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    one, two = report.segments
    assert one.da == 55.0
    assert two.da is None
    assert two.blanks["D&A"] == (
        "AmortizationOfIntangibleAssets is tagged without the Depreciation that "
        "completes the total."
    )


# --------------------------------------------------------------------------- #
# Refusals
# --------------------------------------------------------------------------- #


def test_two_values_under_one_key_are_flagged_not_chosen_between(assumptions):
    """Inline XBRL renders a fact once per table it appears in, so duplicates are
    normal and collapse. Two different values for one tag, period and member is
    not a duplicate: it is an ambiguity, and picking the convenient one silently
    is how a wrong number gets into a memo.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 600.0, {SEGMENT_AXIS: "x:OneMember"}),
        fact(REVENUE, 620.0, {SEGMENT_AXIS: "x:OneMember"}),
        fact(REVENUE, 400.0, {SEGMENT_AXIS: "x:TwoMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    assert any("tagged twice" in f and "600" in f and "620" in f for f in report.flags)
    assert report.segments[0].revenue == 600.0


def test_only_a_figure_the_table_shows_can_be_flagged_as_tagged_twice(assumptions):
    """Nvidia's fiscal 2026 filing tags goodwill at 20,832 in one note and 20,800
    in another, and ten more balances the same way, so its report opened with
    eleven flags about figures no segment table holds. The same goes for a year
    the table does not show.
    """
    before = (date(2024, 1, 1), date(2024, 12, 31))
    year_end = date(2025, 12, 31)
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 1000.0, ONE),
        fact("Goodwill", 20_832.0, instant=year_end),
        fact("Goodwill", 20_800.0, instant=year_end),
        fact(REVENUE, 900.0, ONE, period=before),
        fact(REVENUE, 880.0, ONE, period=before),
        fact("Assets", 500.0, ONE, instant=date(2024, 12, 31)),
        fact("Assets", 510.0, ONE, instant=date(2024, 12, 31)),
    ]
    assert build_segments("TEST", HandWritten(facts), assumptions).flags == []


def test_assets_tagged_twice_at_the_year_end_are_flagged(assumptions):
    """The balance sheet column is read at an instant, so its ambiguity is one of
    a date rather than a period."""
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 1000.0, ONE),
        fact("Assets", 500.0, ONE, instant=date(2025, 12, 31)),
        fact("Assets", 510.0, ONE, instant=date(2025, 12, 31)),
    ]
    (flag,) = build_segments("TEST", HandWritten(facts), assumptions).flags
    assert flag.startswith("Assets is tagged twice for OneMember")
    assert "500 and 510" in flag


def test_a_segment_with_an_operating_result_and_no_revenue_is_flagged(assumptions):
    """It carries a margin that cannot be struck and it is missing from the
    reconciliation, so both are said rather than one being inferred.
    """
    facts = [
        fact(REVENUE, 1000.0),
        fact(REVENUE, 1000.0, {SEGMENT_AXIS: "x:OneMember"}),
        fact("OperatingIncomeLoss", 40.0, {SEGMENT_AXIS: "x:VenturesMember"}),
    ]
    report = build_segments("TEST", HandWritten(facts), assumptions)

    ventures = next(s for s in report.segments if s.name == "Ventures")
    assert ventures.revenue is None
    assert ventures.margin is None
    assert ventures.operating_income == 40.0
    assert any("no revenue" in f and "Ventures" in f for f in report.flags)


class WithCompanyFacts(HandWritten):
    """Hand-written instance facts, and a hand-written company-facts total beside them."""

    def __init__(self, facts):
        super().__init__(facts)

    def company_facts(self, ticker):
        total = {REVENUE: [("2025-01-01", "2025-12-31", 1000e6)]}
        return CompanyFacts(facts_payload(total), ticker)


# One filing per flag the segment report can raise, keyed by words the flag says.
FLAGGED = {
    "is tagged twice": lambda: HandWritten([
        fact(REVENUE, 1000.0), fact(REVENUE, 600.0, ONE), fact(REVENUE, 620.0, ONE),
        fact(REVENUE, 400.0, TWO),
    ]),
    "operating result and no revenue": lambda: HandWritten([
        fact(REVENUE, 1000.0), fact(REVENUE, 1000.0, ONE),
        fact("OperatingIncomeLoss", 40.0, {SEGMENT_AXIS: "x:VenturesMember"}),
    ]),
    "tags no annual revenue at all": lambda: WithCompanyFacts([
        fact("Assets", 500.0, instant=date(2025, 12, 31)),
    ]),
    "tags no undimensioned revenue": lambda: WithCompanyFacts([
        fact(REVENUE, 600.0, ONE), fact(REVENUE, 400.0, TWO),
    ]),
    "does not reconcile": lambda: HandWritten([
        fact(REVENUE, 1000.0), fact(REVENUE, 400.0, ONE), fact(REVENUE, 400.0, TWO),
    ]),
    "matches none of the reconciling items": lambda: HandWritten([
        fact(REVENUE, 1000.0), fact(REVENUE, 600.0, ONE), fact(REVENUE, 390.0, TWO),
        fact(REVENUE, -5.0, {SEGMENT_AXIS: "x:IntersegmentEliminationMember"}),
    ]),
}


@pytest.mark.parametrize("said", list(FLAGGED))
def test_each_flag_is_a_sentence(assumptions, said):
    """The sum-of-the-parts command prints these under Flags, among notes that
    are all sentences. Three began in lower case ("segment revenue of 800 does
    not reconcile") and five stopped without a full stop."""
    report = build_segments("TEST", FLAGGED[said](), assumptions)
    flags = [f for f in report.flags if said in f]
    assert flags, report.flags
    for f in flags:
        assert (f[0].isupper() or f[0].isdigit()) and f.endswith("."), f


def test_a_company_with_no_revenue_yet_is_read_without_dividing_by_it(assumptions):
    """A drug developer tags revenue of zero. The size of the residual was put as
    a share of that, so the report was a ZeroDivisionError.
    """
    loss = fact("OperatingIncomeLoss", -90.0)
    report = build_segments("BIO", HandWritten([fact(REVENUE, 0.0), loss]), assumptions)
    (company,) = report.segments
    assert (company.revenue, company.operating_income) == (0.0, -90.0)
    assert (report.reconciles, report.flags) == (True, [])


def test_segments_that_add_to_a_company_with_no_revenue_are_flagged(assumptions):
    filing = HandWritten([fact(REVENUE, 0.0), fact(REVENUE, 30.0, ONE)])
    report = build_segments("TEST", filing, assumptions)
    (flag,) = report.flags
    assert flag.startswith("Segment revenue of 30 does not reconcile")
    assert report.reconciles is False


def test_a_filing_with_no_annual_revenue_raises_rather_than_guessing(assumptions):
    """Nothing to reconcile against and nothing to reconcile. The error names the
    tags that were tried and the filing that was read, so the gap can be audited
    by hand.
    """
    facts = [fact("Assets", 500.0, instant=date(2025, 12, 31))]
    with pytest.raises(MissingDataError) as exc:
        build_segments("TEST", HandWritten(facts), assumptions)

    assert "segment revenue" in str(exc.value)
    assert REVENUE in str(exc.value)
    assert "0001000000-26-000001" in str(exc.value)


def test_a_filer_that_changed_revenue_tags_falls_back_to_its_live_annual_revenue():
    """Nvidia's shape, at the fallback a segment note with no tagged total uses.

    The retired tag is first on the ladder and stops in fiscal 2022. Read from it,
    the "latest" annual revenue is four years stale; read from the tag that runs
    latest, it is the year the segments describe.
    """
    facts = CompanyFacts(
        facts_payload(
            {
                "RevenueFromContractWithCustomerExcludingAssessedTax": [("2021-02-01", "2022-01-30", 26_914e6)],
                "Revenues": [("2025-01-27", "2026-01-25", 130_497e6)],
            }
        ),
        "NVDA",
    )
    tag, period, revenue = _annual_from_facts(facts, None, "NVDA")
    assert tag == "Revenues"
    assert period == (date(2025, 1, 27), date(2026, 1, 25))
    assert revenue == pytest.approx(130_497.0)
