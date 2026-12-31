"""us-gaap tag ladders.

Ordered by how specific and how trustworthy each tag is, most specific first.
A tuple entry is a composite: its tags are summed over periods where all of them
are present. A ``Renamed`` entry is one figure a filer moved from one tag to the
next, read as a single series. A ``Kinds`` entry is a line filed as its parts,
summed over whichever of them stand.

The ladders are longer than the obvious ones because real filers do not use the
obvious tags. Observed in the fixtures committed with this package: Datadog
carries its convertible notes under ``ConvertibleLongTermNotesPayable`` and has
no ``LongTermDebt*`` tag at all; CrowdStrike reports revenue under the
*Including*AssessedTax variant; every one of the seven companies reports short
term investments under ``AvailableForSaleSecuritiesDebtSecuritiesCurrent`` rather
than ``ShortTermInvestments``.
"""

from __future__ import annotations

from typing import Iterable


class Renamed(tuple):
    """One concept a filer moved from one tag to the next, read as one series.

    Unlike a composite tuple, whose tags are parts to be added, these name the
    same figure. The new tag carries the periods after the switch and, from the
    next annual report, their comparatives; the old one keeps the periods
    before. Across the switch neither covers a trailing year on its own. Which
    of them a filer's year is read across, and whether they do name one figure
    there, is settled by the facts: see ``CompanyFacts.resolve_ttm``.
    """

    def __new__(cls, *names: str) -> "Renamed":
        return super().__new__(cls, names)

    def __getnewargs__(self) -> tuple[str, ...]:
        return tuple(self)


class Kinds(tuple):
    """The kinds of one balance a filer may hold, added where it holds them.

    A composite's tags are parts every filer has, so a missing one means a
    missing figure. These are not: a company with a credit line and no notes
    outstanding tags the line alone, and the line is all of it. A kind equal to
    the rest together is their total, and is read alone.
    """

    def __new__(cls, *names: str) -> "Kinds":
        return super().__new__(cls, names)

    def __getnewargs__(self) -> tuple[str, ...]:
        return tuple(self)


def single(ladder: Iterable[str | tuple[str, ...]]) -> list[str]:
    """A ladder's tags that are read one at a time, its other entries left out."""
    return [entry for entry in ladder if isinstance(entry, str)]


# --- income statement -------------------------------------------------------

_REVENUE_TAGS = (
    "RevenueFromContractWithCustomerExcludingAssessedTax",
    "RevenueFromContractWithCustomerIncludingAssessedTax",
    "Revenues",
    "SalesRevenueNet",
    "SalesRevenueServicesNet",
    "SalesRevenueGoodsNet",
)

# Goods come last. At most filers they are a part, and there one of the others covers
# every period they do.
#
# ASC 606 retired the last three over 2018, so for most of that year and the next a
# filer's trailing twelve months began under one tag and ended under another.
REVENUE = [*_REVENUE_TAGS, Renamed(*_REVENUE_TAGS)]

# Where a filer's own sums do not say which of its revenue tags is the total, one
# reporting more than ten times another's figure for the same window is, and the
# other is a component. Ten rather than two, because a part can be most of the
# total or a real difference in scope, and picking the larger of two such figures
# by rule would be a thumb on the scale. See CompanyFacts.resolve_revenue.
REVENUE_COMPONENT_GUARD = 10.0

GROSS_PROFIT = ["GrossProfit"]

# The second tag is not the whole cost at a filer that earns by lending or renting
# as well. It is 113mm of Crown Castle's costs for 2025, on 4,264mm of revenue that
# is mostly rent, so no gross profit is struck on it.
WHOLE_COST_OF_REVENUE = ["CostOfRevenue"]
COST_OF_REVENUE = [*WHOLE_COST_OF_REVENUE, "CostOfGoodsAndServicesSold"]

EBIT = ["OperatingIncomeLoss"]

# Added to operating income these give revenue, except that OperatingExpenses is
# every cost at some filers, Payoneer and Mastercard among them, and at others,
# such as NetApp, only those below gross profit.
OPERATING_COSTS = ["CostsAndExpenses", "OperatingExpenses"]

NET_INCOME = [
    "NetIncomeLoss",
    "ProfitLoss",
    "NetIncomeLossAvailableToCommonStockholdersBasic",
]

# What of it was the common holders'. The second also adds back what the shares a
# diluted count supposes would have saved, the interest on convertible notes mostly.
NET_INCOME_TO_COMMON = [
    "NetIncomeLossAvailableToCommonStockholdersBasic",
    "NetIncomeLossAvailableToCommonStockholdersDiluted",
]

_PRETAX_TAGS = (
    "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
    "IncomeLossFromContinuingOperationsBeforeIncomeTaxesMinorityInterestAndIncomeLossFromEquityMethodInvestments",
)

# Most filers moved from the second to the first in 2021. Oracle and PayPal tag
# neither, only the parts earned at home and abroad, which count together or not
# at all.
PRETAX_INCOME = [
    *_PRETAX_TAGS,
    Renamed(*_PRETAX_TAGS),
    (
        "IncomeLossFromContinuingOperationsBeforeIncomeTaxesDomestic",
        "IncomeLossFromContinuingOperationsBeforeIncomeTaxesForeign",
    ),
]

# Struck before the filer's share of what its investees made, as the name says.
PRETAX_BEFORE_INVESTEES = _PRETAX_TAGS[1]

TAX_EXPENSE = ["IncomeTaxExpenseBenefit"]

# The whole company's income, which that tax is on, and then the parent's part of it.
WHOLE_INCOME = ["ProfitLoss", "NetIncomeLoss"]

# After a tax of its own, which is not in that line.
DISCONTINUED = [
    "IncomeLossFromDiscontinuedOperationsNetOfTax",
    "IncomeLossFromDiscontinuedOperationsNetOfTaxAttributableToReportingEntity",
]

_INTEREST_EXPENSE_TAGS = (
    "InterestExpenseDebt",
    "InterestExpense",
    "InterestExpenseNonoperating",
    "InterestAndDebtExpense",  # Texas Instruments and Genpact
    "InterestExpenseOperating",  # Nexstar's 10-K for 2025
)
_INTEREST_NET_TAGS = (
    "InterestIncomeExpenseNet",
    "InterestIncomeExpenseNonoperatingNet",  # Charter and T-Mobile
)

# An expense before a net figure. Filers moved from InterestExpense to
# InterestExpenseNonoperating through 2024, Datadog, CrowdStrike and Verizon among
# them, so a trailing year that straddles the move is read across both, and then
# across any of the five.
INTEREST_EXPENSE = [
    *_INTEREST_EXPENSE_TAGS,
    Renamed("InterestExpense", "InterestExpenseNonoperating"),
    Renamed(*_INTEREST_EXPENSE_TAGS),
    *_INTEREST_NET_TAGS,
    Renamed(*_INTEREST_NET_TAGS),
]

# The rungs of that ladder that are expenses, positive debits in the taxonomy,
# so a minus sign on one of their facts is the filer's sign convention and the
# fact is read as its size. The net rungs are not among them: interest income less
# expense runs either way, and a half year of net income set against a half
# year of net expense nets off rather than adding up.
INTEREST_EXPENSE_GROSS = frozenset(_INTEREST_EXPENSE_TAGS)


# What a statement books between operating income and tax. Read only to build an
# EBIT up from pre-tax income, where a filer tags no operating income. The bridge
# counts the cash, the securities and the stakes that earn these, so an EBIT that
# held them would have them counted twice.
INTEREST_NET = [*_INTEREST_NET_TAGS, Renamed(*_INTEREST_NET_TAGS)]
INTEREST_INCOME = [
    "InvestmentIncomeInterest",
    "InterestIncomeOther",  # IBM
    "InterestIncomeOperating",  # DXC
    "InvestmentIncomeNet",  # Microsoft and MongoDB
    "InvestmentIncomeInterestAndDividend",  # Cisco
    "InvestmentIncomeNonoperating",  # Cloudflare
    "InterestAndOtherIncome",  # Global Payments
]
INVESTEE_INCOME = ["IncomeLossFromEquityMethodInvestments"]
OTHER_NONOPERATING_INCOME = ["OtherNonoperatingIncomeExpense"]

# The costs above the operating line, a tuple being the names of one of them. What
# they or ``OPERATING_COSTS`` leave of revenue tests an EBIT, and is not printed.
COST_LINES = [
    tuple(COST_OF_REVENUE),
    ("ResearchAndDevelopmentExpense",),
    ("SellingGeneralAndAdministrativeExpense",),
]


# Interest on money borrowed to build an asset, which joins the asset's cost and
# never reaches the expense. Equinix files the cash it paid in interest under the
# second, beside the right figure on the first.
CAPITALISED_INTEREST = ["InterestCostsCapitalized", "InterestPaidCapitalized"]


def is_net_interest(tag: str | None) -> bool:
    """Whether interest read from ``tag`` is income less expense.

    A filer whose debt costs more than its cash earns files that below zero, and
    ``financials._interest_expense`` turns it round.
    """
    return tag is not None and set(tag.split(" then ")) <= set(_INTEREST_NET_TAGS)


# --- cash flow --------------------------------------------------------------

# Each is defined as the whole charge, and a filer with two of them has one on the
# whole and the other on a part: the depreciation of its property and software,
# before the amortisation of what it bought in acquisitions. Which is which differs.
# Datadog and Salesforce have the whole under the third, HubSpot and DXC the first.
DA_TOTALS = [
    "DepreciationDepletionAndAmortization",
    "DepreciationAmortizationAndAccretionNet",
    "DepreciationAndAmortization",
]

# A total can be filed for property alone, and one that is less than the amortisation
# of the same year is. Arista has tagged the second of these as if it were the first.
AMORTIZATION = "AmortizationOfIntangibleAssets"
ACCUMULATED_AMORTIZATION = "FiniteLivedIntangibleAssetsAccumulatedAmortization"

# Depreciation and amortisation filed apart. The amortisation can be one line of the
# operating expenses, as Intuit's 485mm is, where the cash flow statement adds back
# 659mm. Jack Henry has the second alone.
#
# A sum is not a guarantee. It fires only where both are tagged over the same
# periods, and some filers tag neither a combined line nor a separate depreciation
# one: CrowdStrike reports amortisation of intangibles but no depreciation tag at
# all, so its EBITDA genuinely cannot be built from company facts and the comps
# table flags it rather than inventing a figure.
DA_SUMS = [
    ("Depreciation", AMORTIZATION),
    ("Depreciation", "AdjustmentForAmortization"),
]

DA = [*DA_TOTALS, *DA_SUMS]

# Depreciation with no amortisation beside it is Alphabet's and Texas Instruments'
# whole charge but for a little, and was next to none of Broadcom's before its 10-K for
# 2025. What there is left to amortise tells them apart.
DEPRECIATION = ["Depreciation"]
LEFT_TO_AMORTIZE = ["FiniteLivedIntangibleAssetsNet"]

# Read only where nothing above covers the year: the whole charge at Workday, Veeva
# and Starz, and at Marvell and Fiserv what is left beside a separate line for the
# amortisation of acquired intangibles, as at AMD since 2025.
DA_OTHER = ["OtherDepreciationAndAmortization"]

SBC = [
    "ShareBasedCompensation",
    "AllocatedShareBasedCompensationExpense",
]

# The second is all of Electronic Arts' and Equinix's capital spending. It comes
# before the third because Microchip files both, its capital expenditures under the
# second and a few million of other investments under the third. Arista and AT&T
# file one tag in the 10-K and another in the 10-Q, so a trailing year takes both.
CAPEX = [
    "PaymentsToAcquirePropertyPlantAndEquipment",
    "PaymentsToAcquireOtherPropertyPlantAndEquipment",
    "PaymentsToAcquireProductiveAssets",
    Renamed(
        "PaymentsToAcquirePropertyPlantAndEquipment",
        "PaymentsToAcquireProductiveAssets",
    ),
    "PaymentsForCapitalImprovements",
    "PaymentsToDevelopRealEstateAssets",  # all of Digital Realty's
]

# Read only where nothing above covers the year: the whole line at Verizon, Workday
# and Twilio, and a small one beside property and equipment everywhere else.
CAPEX_OTHER = ["PaymentsToAcquireOtherProductiveAssets"]

# And this only where it holds the property too, as Veeva's has since 2020. NetSuite's
# was a line beside it. See ``financials._capital_expenditure``.
CAPEX_MERGED = ["PaymentsForSoftware"]

_CFO_TAGS = (
    "NetCashProvidedByUsedInOperatingActivities",
    "NetCashProvidedByUsedInOperatingActivitiesContinuingOperations",
)

# The whole first: the second leaves out the cash of a business the filer has sold
# or is selling, where it files both, as eBay does. Most who file it file nothing
# else, Apple, Cisco and Booking for years among them, and most of those moved to
# the first over 2018.
CFO = [*_CFO_TAGS, Renamed(*_CFO_TAGS)]

# --- shares -----------------------------------------------------------------

_DILUTED_TAGS = (
    "WeightedAverageNumberOfDilutedSharesOutstanding",
    "WeightedAverageNumberOfShareOutstandingBasicAndDiluted",
)
_BASIC_TAGS = (
    "WeightedAverageNumberOfSharesOutstandingBasic",
    "WeightedAverageNumberOfShareOutstandingBasicAndDiluted",
)

# With a net loss every potential share is anti-dilutive, so the basic and the
# diluted count are one number, and a filer may tag it once, as both. Its EPS too.
# Many moved from the one tag to the two during 2021, Datadog, Okta and Twilio
# among them, and others go back and forth, so a year is read across the change.
DILUTED_SHARES = [*_DILUTED_TAGS, Renamed(*_DILUTED_TAGS)]
BASIC_SHARES = [*_BASIC_TAGS, Renamed(*_BASIC_TAGS)]

EPS_DILUTED = ["EarningsPerShareDiluted", "EarningsPerShareBasicAndDiluted"]

# --- balance sheet ----------------------------------------------------------

CASH = [
    "CashAndCashEquivalentsAtCarryingValue",
    "CashCashEquivalentsRestrictedCashAndRestrictedCashEquivalents",
    "CashAndCashEquivalentsAtCarryingValueIncludingDiscontinuedOperations",
]

# The widest name first. The tags for debt securities come from the notes, and are a
# part of the line or take in some of what is counted as cash. 147 cached balance
# sheets give two of these at different amounts and have current assets that can be
# added up, and every one of them adds up with the first it gives here.
SHORT_TERM_INVESTMENTS = [
    "ShortTermInvestments",
    "MarketableSecuritiesCurrent",
    "AvailableForSaleSecuritiesCurrent",
    "AvailableForSaleSecuritiesDebtSecuritiesCurrent",
    "DebtSecuritiesAvailableForSaleExcludingAccruedInterestCurrent",
    "OtherShortTermInvestments",
]

# Securities under names that do not say whether they are current. Some filers put
# the line on the balance sheet under one of these and others put all they hold, so
# a figure here is read only where current assets add up with it.
SECURITIES_OF_ANY_TERM = [
    "MarketableSecurities",
    "AvailableForSaleSecuritiesDebtSecurities",
    "AvailableForSaleSecurities",
    "DebtSecuritiesAvailableForSaleExcludingAccruedInterest",
    "Investments",
    Kinds("DebtSecuritiesCurrent", "EquitySecuritiesFvNi"),
]

# Investments outside current assets. A filer shows them on one line, on a line for
# each kind, or inside other assets with the amounts in a note, and can tag all of
# these at once, so none of these names says what else is counted under it.
LONG_TERM_INVESTMENTS = ["LongTermInvestments"]
OTHER_LONG_TERM_INVESTMENTS = ["OtherLongTermInvestments"]
LONG_TERM_SECURITIES = [
    "MarketableSecuritiesNoncurrent",
    "AvailableForSaleSecuritiesDebtSecuritiesNoncurrent",
    "AvailableForSaleSecuritiesNoncurrent",
    "DebtSecuritiesAvailableForSaleExcludingAccruedInterestNoncurrent",
]
# Stakes large enough to have a say in the company, and in companies with no
# quoted price.
EQUITY_METHOD_STAKES = [
    "EquityMethodInvestments",
    "InvestmentsInAffiliatesSubsidiariesAssociatesAndJointVentures",
]
PRIVATE_STAKES = [
    "EquitySecuritiesWithoutReadilyDeterminableFairValueAmount",
    "CostMethodInvestments",
]

GOODWILL = ["Goodwill"]

# The largest other lines outside current assets, each by the names it goes by.
NONCURRENT_LINES = [
    (
        "PropertyPlantAndEquipmentNet",
        "PropertyPlantAndEquipmentAndFinanceLeaseRightOfUseAssetAfterAccumulated"
        "DepreciationAndAmortization",
    ),
    tuple(GOODWILL),
    ("IntangibleAssetsNetExcludingGoodwill", "FiniteLivedIntangibleAssetsNet"),
]

# The other lines of current assets, each by the names it goes by, the whole first.
CURRENT_LINES = [
    (
        "ReceivablesNetCurrent",
        "AccountsNotesAndLoansReceivableNetCurrent",
        "AccountsReceivableNetCurrent",
        "AccountsAndOtherReceivablesNetCurrent",
    ),
    ("InventoryNet",),
    ("PrepaidExpenseAndOtherAssetsCurrent", "OtherAssetsCurrent"),
    ("DeferredTaxAssetsNetCurrent",),
    ("NontradeReceivablesCurrent",),
    ("FundsHeldForClients",),
    ("SettlementAssetsCurrent",),
    ("AssetsOfDisposalGroupIncludingDiscontinuedOperationCurrent",),
]

# Lines of their own at some filers, and at others a part of a line above.
CURRENT_LINES_OR_PARTS = [
    ("PrepaidExpenseCurrent",),
    ("NotesAndLoansReceivableNetCurrent",),
    ("IncomeTaxesReceivable",),
    ("RestrictedCashCurrent",),
    ("CapitalizedContractCostNetCurrent",),
    ("DeferredCostsCurrent",),
]

# --- debt -------------------------------------------------------------------
#
# Straight borrowings, in three ladders: the non-current line, the current line,
# and a combined figure for filers who publish only a total. Convertibles are
# resolved separately, because whether they belong in debt at all is a judgment
# the EV bridge has to make explicitly.
#
# These four lists are the most consequential in this file, and the order inside
# them is a judgment rather than a lookup. Three rules set it, and each was
# written against a filer that breaks the obvious answer.
#
# **Pure debt before debt-and-leases.** ``LongTermDebtAndCapitalLeaseObligations``
# is what Verizon, AT&T, Comcast, Accenture and Warner Bros Discovery tag their
# long-term debt line with, and its definition is "long-term debt AND lease
# obligation, noncurrent". The figure therefore already contains the finance
# leases ``FINANCE_LEASE_NONCURRENT`` would add a second time, so
# ``INCLUDES_FINANCE_LEASES`` marks it and ``financials`` suppresses the separate
# lease line whenever one of these wins. Ranking the pure tag above it means the
# suppression only ever fires on filers who genuinely bundle the two.
#
# **The broadest current line first.** ``DebtCurrent`` is "debt and lease
# obligation classified as current" and is the whole of the current-liability
# debt caption. ``LongTermDebtCurrent`` is only the current maturities inside it.
# Qualcomm at 2026-06-28 tags DebtCurrent 2,489mm for its balance-sheet line and
# LongTermDebtCurrent 1,991mm for the current-maturities component, with the
# 498mm balance commercial paper; ranking the narrow tag first read Qualcomm's
# short-term debt 20% light. Without ``DebtCurrent``, ``financials._current_debt``
# looks for borrowings beside the maturities.
#
# **``LongTermDebt`` is a non-current line as often as it is a total, so it sits
# at the foot of the non-current ladder rather than at the head of the combined
# one.** The taxonomy does not settle it. Microsoft uses it as a total:
# LongTermDebtNoncurrent 31,067mm, LongTermDebtCurrent 9,227mm and LongTermDebt
# 40,294mm at 2026-06-30, which adds up. Adobe and Qualcomm tag the non-current
# line on the face of the balance sheet with it, 4,802mm and 12,781mm, with a
# separate current debt line above. Placing it last in the NON-CURRENT ladder
# resolves both camps, because every filer who uses it as a total also tags
# LongTermDebtNoncurrent or LongTermDebtAndCapitalLeaseObligations, which rank
# above it and win first, and ``DEBT_TOTAL_BY_DEFINITION`` below catches the
# filer who tags an explicit non-current zero instead.
#
# Counts below are filers out of the 110-name TMT seed universe reporting that
# concept at their own latest balance-sheet date, measured on 2026-09-11.
DEBT_NONCURRENT = [
    "LongTermDebtNoncurrent",  # 50 filers
    "LongTermDebtAndCapitalLeaseObligations",  # 19 filers, leases inside
    "LongTermDebt",  # 39 filers, see the note above
    "LongTermNotesPayable",  # 3 filers
]

DEBT_CURRENT = [
    "DebtCurrent",  # 17 filers
    "LongTermDebtAndCapitalLeaseObligationsCurrent",  # 10 filers, leases inside
    "LongTermDebtCurrent",  # 33 filers
    "ShortTermBorrowings",  # 11 filers
    "NotesPayableCurrent",  # 3 filers
    "LinesOfCreditCurrent",  # 2 filers
    "OtherShortTermBorrowings",  # 1 filer
]

# Consulted when the split resolves nothing, and as the tie-break when only one
# of the two legs resolves. Never added to the split: a combined figure overlaps
# its own components, and summing the two triple counts the current maturities.
DEBT_COMBINED = [
    "DebtLongtermAndShorttermCombinedAmount",  # 8 filers
    # 5 filers, leases inside
    "LongTermDebtAndCapitalLeaseObligationsIncludingCurrentMaturities",
    "DebtAndCapitalLeaseObligations",  # 8 filers, leases inside
    "NotesPayable",  # 3 filers
    # Here as well as in DEBT_NONCURRENT, and the duplication is the point. A
    # ladder reaches this list only when one of the two legs failed, and the only
    # way to arrive here with LongTermDebt unused is that the non-current leg
    # already resolved from a strictly non-current concept, which makes this
    # figure the total rather than the same line again. PayPal at 2026-03-31:
    # LongTermDebtNoncurrent 9,409mm, LongTermDebt 10,876mm and no current debt
    # concept of any kind, because the 1,467mm current portion is tagged under a
    # dimension the companyfacts API does not return.
    "LongTermDebt",
]

# All that is drawn on a credit line, and the part of it due within the year.
CREDIT_LINE = ["LineOfCredit"]
CREDIT_LINE_DUE = "LinesOfCreditCurrent"

# Consulted when neither a line nor a total above resolves. The filer has put
# each kind of borrowing on its balance sheet under the kind's own name. TTEC's
# long-term debt is LongTermLineOfCredit and nothing else, 855mm at 2026-06-30;
# Cadence's is UnsecuredLongTermDebt, 2,481mm; and Oracle's is
# LongTermNotesAndLoans in every quarter but its last, LongTermNotesPayable
# arriving with the 10-K.
#
# Kinds are added, because notes are not a credit line and neither is a term
# loan. Filers who tag a total beside them bear it out: Iridium's notes of 353mm
# and credit line of 1,413mm at 2019-12-31 are its LongTermDebt of 1,765mm, and
# Electronic Arts' two kinds of 1,485mm and 400mm at 2025-12-31 are its
# SeniorNotes of 1,885mm. The one exception is a kind that is the rest of them
# together, as Jack Henry's LongTermLoansPayable was at 2010-06-30, and it is then
# read alone. The two below them each span several kinds, so one stands only where
# no kind does: Equinix tags the same 686mm of loans at 2025-12-31 as
# LongTermNotesAndLoans and again as LongTermLoansPayable.
DEBT_NONCURRENT_BY_KIND = [
    Kinds(
        "SeniorLongTermNotes",  # 1 filer
        "LongTermLineOfCredit",  # none of the 110, TTEC and Iridium outside them
        "LongTermLoansPayable",  # 1 filer
        "SecuredLongTermDebt",  # 1 filer
        "OtherLongTermDebtNoncurrent",  # 1 filer
    ),
    "LongTermNotesAndLoans",  # 2 filers
    "UnsecuredLongTermDebt",  # 1 filer
]

DEBT_CURRENT_BY_KIND = [
    Kinds(
        "SeniorNotesCurrent",  # 1 filer
        "LoansPayableCurrent",  # 1 filer
        "OtherLongTermDebtCurrent",  # 1 filer
    ),
    "NotesAndLoansPayableCurrent",  # 1 filer, and Oracle and HP in 2010
]

# Consulted last, for a valuation dated when they were in use. No filer has a balance
# under either now, so they are kept out of the ladder above, where a name going quiet
# is a sign that its filers have moved to another.
DEBT_CURRENT_PAST = ["UnsecuredDebtCurrent", "ShortTermBankLoansAndNotesPayable"]

# Names for long-term debt that can be on a line of its own beside the one read above.
# They can as well be a part of that line or a second name for it, so one is counted
# only where the liabilities add up with it. See ``financials._with_own_lines``.
DEBT_ON_ITS_OWN_LINE = (
    "SeniorLongTermNotes",
    "LongTermLineOfCredit",
    "LongTermLoansPayable",
    "LongTermLoansFromBank",
    "SecuredLongTermDebt",
    "OtherLongTermDebtNoncurrent",
)

# T-Mobile's debt to its parent, 14,586mm at the end of 2017. The name does not say that
# it was borrowed, so it is never added to the debt, only named beside it.
OWED_TO_AFFILIATES = ("DueToAffiliateNoncurrent",)

# A property company does not split its balance sheet into current and not. Digital
# Realty's has a line for each kind of borrowing and no total. At other filers the first
# two of these are totals and a credit line is a part of one, so they are the debt only
# where they are what the other lines below leave of the liabilities.
UNSPLIT_DEBT = [Kinds("SeniorNotes", "UnsecuredDebt", "SecuredDebt", "LineOfCredit")]

UNSPLIT_LIABILITY_LINES = (
    "AccountsPayableAndAccruedLiabilitiesCurrentAndNoncurrent",
    "DeferredIncomeTaxLiabilitiesNet",
    "DividendsPayableCurrentAndNoncurrent",
    "LiabilitiesOfDisposalGroupIncludingDiscontinuedOperation",
    "OperatingLeaseLiability",
    "SecurityDepositLiability",
)

# Concepts whose NAME says "debt and capital lease obligations". A figure read off
# one of them already contains the finance leases the lease ladders would add a
# second time, so ``financials`` folds the lease into the debt line rather than
# counting it twice, and the EV bridge labels the row for what is inside it.
#
# Verizon supplies the arithmetic. Its balance sheet carries 139,532mm of
# long-term debt and 18,618mm of current debt at 2025-12-31, 158,150mm together,
# while its fair-value note gives "debt excluding capital leases" as 155,639mm.
# The 2,511mm difference is exactly the FinanceLeaseLiabilityCurrent 943mm plus
# FinanceLeaseLiabilityNoncurrent 1,568mm the lease ladders resolve separately,
# so the two really are the same obligation twice.
INCLUDES_FINANCE_LEASES = frozenset(
    {
        "LongTermDebtAndCapitalLeaseObligations",
        "LongTermDebtAndCapitalLeaseObligationsCurrent",
        "LongTermDebtAndCapitalLeaseObligationsIncludingCurrentMaturities",
        "DebtAndCapitalLeaseObligations",
    }
)

# Concepts whose us-gaap definition ADMITS a lease without requiring one.
# ``DebtCurrent`` reads "amount of debt and lease obligation, classified as
# current", and filers use it both ways, so it cannot decide the question alone.
#
#   Micron, 2026-05-28. DebtCurrent is 582mm and FinanceLeaseLiabilityCurrent is
#   582mm as well: the whole of Micron's current debt caption is finance lease.
#   Adding the lease again reports 6,304mm of debt against the 5,722mm Micron
#   itself tags as DebtAndCapitalLeaseObligations for the same date.
#
#   Oracle, 2026-05-31. DebtCurrent 7,199mm is "notes payable and other
#   borrowings, current", and the lease note's extensible enumeration puts the
#   620mm current finance lease in other current liabilities instead. Suppressing
#   it would lose a real obligation.
#
# So one of these swallows its lease only where the filer has ALREADY been shown
# to bundle the two, by resolving the other leg of the same balance sheet from a
# concept in ``INCLUDES_FINANCE_LEASES``. Micron's non-current line is
# LongTermDebtAndCapitalLeaseObligations and Oracle's is LongTermDebtNoncurrent,
# whose own definition ends "Excludes lease obligation", so the test separates
# the two on the filer's tagging rather than on a guess.
MAY_INCLUDE_FINANCE_LEASES = frozenset(
    {"DebtCurrent", "DebtLongtermAndShorttermCombinedAmount"}
)

# ``LongTermDebt`` is in ``DEBT_NONCURRENT`` because most filers tag their
# non-current line with it, and the taxonomy does not settle whether current
# maturities are inside: the definition reads "amount, after deduction of
# unamortized premium (discount) and debt issuance cost, of long-term debt.
# Excludes lease obligation", and stops there. Where the filer states a
# non-current balance of ZERO at the same date the figure can only be a total,
# and adding a current leg to it would report the debt twice. Western Digital's
# 2026 10-K is the case: LongTermDebtNoncurrent 0, LongTermDebtCurrent 1,052mm
# and LongTermDebt 1,052mm, where summing the two slots gives 2,104mm of debt
# against 1,052mm on the balance sheet. ``financials._holds_current_maturities``
# looks for the other signs of a total.
DEBT_TOTAL_BY_DEFINITION = frozenset({"LongTermDebt"})

# The part of long-term debt that falls due within the year, which a total holds.
CURRENT_MATURITIES = (
    "LongTermDebtAndCapitalLeaseObligationsCurrent",
    "LongTermDebtCurrent",
    "NotesPayableCurrent",
)

# Borrowings of under a year. Beside the current maturities at some filers, over them
# at others. Credit lines are left out: Global Payments' fund its settlement assets,
# which are not netted against debt either.
SHORT_TERM_BORROWINGS = [
    "ShortTermBorrowings",
    "CommercialPaper",
    "OtherShortTermBorrowings",
]

# The other lines of current liabilities, which tell the two apart, as CURRENT_LINES
# and CURRENT_LINES_OR_PARTS do for current assets.
CURRENT_LIABILITY_LINES = [
    ("AccountsPayableAndAccruedLiabilitiesCurrent", "AccountsPayableCurrent"),
]

CURRENT_LIABILITY_LINES_OR_PARTS = [
    ("ContractWithCustomerLiabilityCurrent", "DeferredRevenueCurrent"),
    ("AccruedLiabilitiesCurrent",),
    ("OtherAccruedLiabilitiesCurrent",),
    ("OtherLiabilitiesCurrent",),
    ("EmployeeRelatedLiabilitiesCurrent",),
    ("AccruedIncomeTaxesCurrent", "TaxesPayableCurrent"),
    ("OperatingLeaseLiabilityCurrent",),
    ("SettlementLiabilitiesCurrent",),
    ("LiabilitiesOfDisposalGroupIncludingDiscontinuedOperationCurrent",),
]

NONCURRENT_LIABILITY_LINES_OR_PARTS = [
    ("OtherLiabilitiesNoncurrent",),
    ("ContractWithCustomerLiabilityNoncurrent", "DeferredRevenueNoncurrent"),
    ("DeferredTaxLiabilitiesNoncurrent", "DeferredIncomeTaxLiabilitiesNet"),
    ("AccruedIncomeTaxesNoncurrent", "LiabilityForUncertainTaxPositionsNoncurrent"),
    ("OperatingLeaseLiabilityNoncurrent",),
    ("FinanceLeaseLiabilityNoncurrent", "CapitalLeaseObligationsNoncurrent"),
    ("PensionAndOtherPostretirementDefinedBenefitPlansLiabilitiesNoncurrent",),
]

# The non-current line of a filer that calls its bonds notes.
NOTES_NONCURRENT = ["LongTermNotesPayable"]

# The years of the maturity table, which add up to all of a filer's long-term debt.
DEBT_MATURITIES = (
    "LongTermDebtMaturitiesRepaymentsOfPrincipalRemainderOfFiscalYear",
    "LongTermDebtMaturitiesRepaymentsOfPrincipalInNextTwelveMonths",
    "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearTwo",
    "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearThree",
    "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearFour",
    "LongTermDebtMaturitiesRepaymentsOfPrincipalInYearFive",
    "LongTermDebtMaturitiesRepaymentsOfPrincipalAfterYearFive",
)

# The concepts that mean non-current long-term debt and nothing else. An explicit
# zero under one of these at the balance-sheet date is the filer saying it has
# none, and that is what disambiguates the entry above.
DEBT_STRICTLY_NONCURRENT = (
    "LongTermDebtNoncurrent",
    "LongTermDebtAndCapitalLeaseObligations",
)

# Concepts that mean the WHOLE of a filer's borrowings. Read only by the control
# that watches for a lease counted twice, so an entry here has to be a true
# total or the control fires on a balance sheet that is already right.
#
# ``LongTermDebt`` is deliberately absent even though it is a total for many
# filers. Cisco's 2026 10-K reports LongTermDebt 22,872mm, its long-term debt
# current and non-current together, against 29,533mm of borrowings once the
# 6,661mm of commercial paper inside the 10,161mm short-term debt line is
# counted. A concept that excludes commercial paper is not a ceiling on debt.
DEBT_TOTALS = [
    "DebtLongtermAndShorttermCombinedAmount",
    "LongTermDebtAndCapitalLeaseObligationsIncludingCurrentMaturities",
    "DebtAndCapitalLeaseObligations",
    "NotesPayable",
]

# Concepts the debt control compares the resolved figure against, to catch a
# ladder that missed a line. Each is bounded ABOVE by the filer's total
# borrowings whatever the ladder did, so one of them reporting materially more
# than was resolved is proof that something was missed.
#
# ``DebtInstrumentCarryingAmount`` is deliberately absent from this list and from
# ``DEBT_COMBINED``. It is a footnote concept whose scope varies by filer:
# Microsoft reports 46,136mm of it against a 40,294mm balance-sheet total because
# the note is struck before unamortised discount, and Meta reports 84,000mm of
# principal against 83,664mm of carrying value. A par figure is not a balance,
# and a control built on one fires on companies whose debt is already right.
DEBT_CROSSCHECK = DEBT_TOTALS + [
    "LongTermDebt",
    "LongTermDebtNoncurrent",
    "LongTermDebtAndCapitalLeaseObligations",
    "SeniorNotes",
    "SecuredDebt",
    "UnsecuredDebt",
    "ConvertibleDebt",
    "ConvertibleNotesPayable",
    "LineOfCredit",
    "LongTermLoansFromBank",
]

CONVERTIBLE_NONCURRENT = [
    "ConvertibleLongTermNotesPayable",
    "ConvertibleDebtNoncurrent",
    "ConvertibleSubordinatedDebtNoncurrent",
]

CONVERTIBLE_CURRENT = [
    "ConvertibleNotesPayableCurrent",
    "ConvertibleDebtCurrent",
]

# All of them, whenever they fall due. Read only where no other debt is, because beside
# other debt it is mostly notes that one of those lines already holds.
CONVERTIBLE_UNSPLIT = ["ConvertibleDebt"]

OPERATING_LEASE_NONCURRENT = ["OperatingLeaseLiabilityNoncurrent"]
OPERATING_LEASE_CURRENT = ["OperatingLeaseLiabilityCurrent"]
FINANCE_LEASE_NONCURRENT = [
    "FinanceLeaseLiabilityNoncurrent",
    "CapitalLeaseObligationsNoncurrent",
]
FINANCE_LEASE_CURRENT = [
    "FinanceLeaseLiabilityCurrent",
    "CapitalLeaseObligationsCurrent",
]

# Total lease liabilities, current and non-current together. Read only when the
# split resolves nothing, on the same rule the debt ladders follow, because a
# combined figure and its own components must never be added to each other.
#
# Not an edge case. Microsoft's 2026 10-K tags FinanceLeaseLiability at 66,594mm
# and neither of the split concepts at all, so a ladder without this entry reads
# the largest finance lease balance in the seed universe as zero: bigger than
# Microsoft's entire 40,294mm of straight debt, and the data-centre build is the
# reason it is there.
FINANCE_LEASE_COMBINED = ["FinanceLeaseLiability", "CapitalLeaseObligations"]
OPERATING_LEASE_COMBINED = ["OperatingLeaseLiability"]

OPERATING_LEASE_COST = [
    "OperatingLeaseCost",
    "OperatingLeasesRentExpenseNet",
    "LeaseCost",
]

# Read only where nothing above covers the year. Beside one of those they can be a part
# of it, as Juniper's 43.8mm is of 50.9mm. What Digital Realty has under the first is
# not rent; see ``financials._operating_lease_cost``.
LEASE_EXPENSE = "OperatingLeaseExpense"
OPERATING_LEASE_COST_OTHER = [LEASE_EXPENSE, "LeaseAndRentalExpense"]
LEASE_PAYMENTS = "OperatingLeasePayments"

# Minority interest and preferred stock, each inside equity and then where the
# holder can make the company buy the stake back. Those stand between equity and
# the liabilities, outside both totals, under tags of their own: Disney's 10-K
# for 2021 has 4,458mm of minority interest inside equity and 9,213mm outside it.
NCI = [
    "MinorityInterest",
    "NonredeemableNoncontrollingInterest",
    "MinorityInterestInOperatingPartnerships",
]
# A carrying amount is the figure on the balance sheet, so it ranks above a fair
# or a redemption value from a note: Fox carries 86mm where the fair value is 63mm.
NCI_OUTSIDE_EQUITY = [
    "RedeemableNoncontrollingInterestEquityCarryingAmount",
    "RedeemableNoncontrollingInterestEquityCommonCarryingAmount",
    "TemporaryEquityCarryingAmountIncludingPortionAttributableToNoncontrollingInterests",
    "RedeemableNoncontrollingInterestEquityFairValue",
    "RedeemableNoncontrollingInterestEquityRedemptionValue",
    "TemporaryEquityRedemptionValue",
]
PREFERRED = [
    "PreferredStockValueOutstanding",
    "PreferredStockValue",
    "PreferredStockIncludingAdditionalPaidInCapital",
    "ConvertiblePreferredStockNonredeemableOrRedeemableIssuerOptionValue",
]
# What the holders are owed, for a line above that holds the par value alone, and
# the common shares the diluted count holds in place of the stock.
PREFERRED_PREFERENCE = ["PreferredStockLiquidationPreferenceValue"]
PREFERRED_AS_SHARES = [
    "IncrementalCommonSharesAttributableToConversionOfPreferredStock",
]
# Some filers put redeemable minority interest or the conversion feature of their
# notes under these, which mislabels the line but not the bridge: any of the three
# is a claim ahead of the common.
PREFERRED_OUTSIDE_EQUITY = [
    "TemporaryEquityCarryingAmountAttributableToParent",
    "TemporaryEquityValueExcludingAdditionalPaidInCapital",
    "TemporaryEquityCarryingAmount",
]

CURRENT_ASSETS = ["AssetsCurrent"]
CURRENT_LIABILITIES = ["LiabilitiesCurrent"]
LIABILITIES = ["Liabilities"]
NONCURRENT_LIABILITIES = ["LiabilitiesNoncurrent"]

# What a filer in Chapter 11 owes from before it went in, and the debt in it.
LIABILITIES_FROZEN = ["LiabilitiesSubjectToCompromise"]
DEBT_FROZEN = ["LiabilitiesSubjectToCompromiseDebtAndAccruedInterest"]

TOTAL_ASSETS = ["Assets"]
EQUITY = [
    "StockholdersEquity",
    "StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest",
]

DEFERRED_REVENUE_CURRENT = [
    "ContractWithCustomerLiabilityCurrent",
    "DeferredRevenueCurrent",
]
DEFERRED_REVENUE_NONCURRENT = [
    "ContractWithCustomerLiabilityNoncurrent",
    "DeferredRevenueNoncurrent",
]
# The two in one figure, read where neither is filed: Meta and Visa give no other.
# Beside a part it can be more. Airbnb's is the money it holds for its customers.
DEFERRED_REVENUE_TOTAL = ["ContractWithCustomerLiability", "DeferredRevenue"]

# --- concepts kept past their retirement, and why ---------------------------
#
# ``tests/test_tags.py`` reads ``tests/fixtures/tag_census.json``, a record of
# which of these concepts the TMT seed universe still reports at its own latest
# balance-sheet date, and fails when a ladder names a concept nobody uses any
# more. That test exists because of Verizon: it stopped tagging
# ``LongTermDebtNoncurrent`` in 2013, the ladder kept asking for it until 2026,
# and 143 billion dollars of long-term debt read as zero with nothing on the page
# to say so. A retired tag does not raise. It resolves to the default.
#
# Not every retired concept is dead weight, though, and that is what this map is
# for. ``--as-of`` pushes a knowledge date through the whole engine, so a
# valuation dated 2018 needs the concepts a 2018 filing used and will find
# nothing else. Every entry below is a concept no filer in the universe reports
# TODAY, kept deliberately, with the reason it earns its place. A concept that is
# retired and not named here is a bug, and a concept named here that has come
# back into live use should be taken out, so the exemption list cannot rot
# either.
#
# The three debt resolution ladders take no exemptions at all. Everywhere else a
# retired concept costs a missing row; there it costs an enterprise value that
# looks right and is not.
RETIRED_BUT_KEPT: dict[str, str] = {
    "AvailableForSaleSecurities": (
        "debt and equity securities together, which ASU 2016-01 split in 2018. "
        "Twitter's 2,111mm at the end of 2014 is under it alone"
    ),
    "AvailableForSaleSecuritiesNoncurrent": (
        "the same split, for securities outside current assets. Apple's 207,944mm "
        "at the end of 2017 is under it alone"
    ),
    "ConvertibleNotesPayable": (
        "Super Micro's name for the 1,696mm it had just borrowed at 2024-03-31. It is "
        "in no line the ladders read, and without it that debt goes unseen"
    ),
    "CostMethodInvestments": (
        "shares with no quoted price, until ASU 2016-01 gave them a measure of their "
        "own. Cisco's 978mm in July 2018 is under it alone"
    ),
    "DeferredRevenue": (
        "the whole of it before ASC 606 called it a contract liability in 2018. "
        "Discovery's 205mm in March 2016 is under it alone"
    ),
    "DeferredTaxAssetsNetCurrent": (
        "a line of current assets until ASU 2015-17 made all deferred tax "
        "non-current. Without it current assets before 2018 do not add up"
    ),
    "LiabilitiesOfDisposalGroupIncludingDiscontinuedOperation": (
        "filed only while something is being sold. Without Digital Realty's 39.0mm "
        "its liabilities at the end of 2023 do not add up with its debt"
    ),
    "DeferredTaxLiabilitiesNoncurrent": (
        "the deferred tax line until filers moved to DeferredIncomeTaxLiabilitiesNet, "
        "last used in the universe in 2021. The liabilities of Cumulus in 2017 and of "
        "Iridium in 2018 do not add up with their debt without it"
    ),
    "DueToAffiliateNoncurrent": (
        "T-Mobile's debt to Deutsche Telekom until 2023, which no other line of its "
        "balance sheet holds"
    ),
    "LeaseAndRentalExpense": (
        "what 19 of the filers with no other lease cost called it before the 2019 "
        "standard, Time Warner's 340mm in 2017 among them"
    ),
    "LongTermLoansFromBank": (
        "4,939mm of Cablevision's debt at the end of 2009, when its senior notes had "
        "no tag. It shows that the 204mm the ladders read is not all of it"
    ),
    "SalesRevenueNet": (
        "the pre-ASC-606 top line, last used in the universe at 2018-12-31. A "
        "run dated before the 2019 adoption resolves revenue on this and on "
        "nothing else"
    ),
    "ShortTermBankLoansAndNotesPayable": (
        "about 1,000mm of bank loans that Qualcomm had from 2010 to 2012, the only "
        "debt it had"
    ),
    "SalesRevenueServicesNet": (
        "the pre-ASC-606 services top line, same 2018 cutover, and the tag a "
        "software filer of that era used in place of SalesRevenueNet"
    ),
    "SalesRevenueGoodsNet": (
        "all the revenue Western Digital, Atmel and AMD had a tag for in years before "
        "2018, 19,093mm of it in Western Digital's last"
    ),
    "OperatingLeasesRentExpenseNet": (
        "rent expense as it was disclosed before ASC 842 put the liability on "
        "the balance sheet in 2019. It is the only route to EBITDAR for a "
        "valuation dated earlier than that"
    ),
    "CapitalLeaseObligations": (
        "ASC 842 renamed capital leases to finance leases in 2019. The universe "
        "last reported this in 2024 and a pre-2019 run needs it"
    ),
    "CapitalLeaseObligationsCurrent": "the current half of the same 2019 rename",
    "CapitalLeaseObligationsNoncurrent": "the non-current half of the same rename",
    "UnsecuredDebtCurrent": (
        "what Analog Devices had due within a year until 2021, 517mm that October, and "
        "Cadence until 2024"
    ),
    "WeightedAverageNumberOfShareOutstandingBasicAndDiluted": (
        "the one share count of a filer with a net loss, for both basic and "
        "diluted. 31 of the universe have used it, HubSpot last, in 2022, and 23 "
        "of them have periods with no other count"
    ),
    "EarningsPerShareBasicAndDiluted": (
        "the loss per share that goes with that one count, and the check on it"
    ),
    "AvailableForSaleSecuritiesCurrent": (
        "the pre-2019 marketable securities concept, superseded by the "
        "DebtSecuritiesAvailableForSale family. Leaving it out would read a 2018 "
        "securities portfolio as zero and overstate enterprise value by it"
    ),
    "ConvertibleNotesPayableCurrent": (
        "reported as recently as 2025-12-31 in the universe and simply not "
        "current at anyone's latest balance-sheet date, which is what a "
        "convertible that matured looks like rather than what a retired tag "
        "looks like"
    ),
    "ConvertibleSubordinatedDebtNoncurrent": (
        "last used in 2016, and kept because subordinated converts are rare "
        "rather than extinct. Reading one as zero would understate the claims "
        "ahead of the common by the whole instrument"
    ),
    "ConvertibleDebt": (
        "the only debt Booking had until 2014, 1,806mm that June, and Workday and "
        "ServiceNow until 2016 and 2015. It is read only where there is no other"
    ),
    "MinorityInterestInOperatingPartnerships": (
        "the partnership form of non-controlling interest, which is a REIT and "
        "tower-operator disclosure rather than a retired one"
    ),
    "TemporaryEquityValueExcludingAdditionalPaidInCapital": (
        "the 408mm of preferred stock that Consolidated Communications, which is "
        "outside the universe, still had at 2024-09-30"
    ),
    "TemporaryEquityCarryingAmount": (
        "the name of a claim outside equity until 2012, and the only one for the "
        "15,239mm of NBCUniversal that GE could make Comcast buy at 2011-03-31"
    ),
    "TemporaryEquityRedemptionValue": (
        "21st Century Fox's minority interest outside equity until 2014, 641mm "
        "in its 10-K for fiscal 2012, with no total for its liabilities to find "
        "it by"
    ),
    "PaymentsForCapitalImprovements": (
        "the rung of the capex ladder that a filer with no "
        "PaymentsToAcquirePropertyPlantAndEquipment line falls back to"
    ),
}
