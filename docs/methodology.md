# Methodology

Every formula the engine uses, and every judgment call behind it. Written for a
finance reader: the arithmetic is stated, but the space given to each section is
proportional to how much the choice moves the answer, not to how hard it was to
code.

Where a decision is contested in practice, both camps are stated, the default is
named, and the switch that changes it is given.

---

## 1. Scope and units

US-listed filers reporting under US GAAP to the SEC in XBRL. Money is carried in
USD millions, share counts in millions of shares, per-share figures in dollars.
`Decimal` appears only at the reporting boundary; everything internal is float64,
which is exact enough for a valuation whose largest input is a judgment about the
equity risk premium.

The engine is deterministic within one precisely bounded scope. Filing
data is cached by request URL under `~/.techval/cache`, and those URLs carry
only the CIK, so the same ticker against the same cached filings reproduces the
same fundamentals indefinitely. Price requests embed the request window, whose
end is the run date, so a market-data run is byte-reproducible on the same day
and refreshes on the next. To pin a valuation completely, point
`price_source: csv` at exported price files; that is how the test suite and the
demo notebook stay identical forever.

When a required figure cannot be sourced, nothing is interpolated in its
place: the engine raises `MissingDataError` naming the concept, the us-gaap
tags it tried in order, and the period it searched. A valuation built on a
silently invented number is worse than no valuation, because it looks the same.

---

## 2. Sourcing fundamentals from XBRL

The SEC publishes every filer's tagged facts at
`data.sec.gov/api/xbrl/companyfacts/CIK##########.json`. Turning that into an
income statement is most of the work in this package, and it is where naive
implementations go quietly wrong. Four failure modes, each observed in the
filings committed as fixtures.

### 2.1 Retired tags

A tag that ever appeared in a filer's history appears in `companyfacts` forever,
carrying whatever value it last had. CrowdStrike's `ShortTermInvestments` last
held a value in early 2025. HubSpot's `ConvertibleLongTermNotesPayable` stops in
2021. Resolving a balance-sheet concept by "first tag in the fallback list that
exists" returns a number that is years stale, with nothing on screen to say so.

**Treatment.** Balance-sheet concepts resolve *as of a date*. A tag wins only if
it carries a fact within 20 days of the balance-sheet date being asked about,
and an explicit zero does not end the search: a filer can report zero under the
ladder's first tag while carrying the real balance under a later one, so a
non-zero balance at the date beats a zero above it, with the provenance saying
so. When every entry is stale, a concept that must exist raises
`StaleDataError` listing what was found and when; a concept whose absence
legitimately means zero (preferred, non-controlling interest) records "only
stale tags found, read as zero" in its provenance instead of raising.

This is not hypothetical. Zscaler reports its marketable securities under
`DebtSecuritiesAvailableForSaleExcludingAccruedInterestCurrent`, a tag outside
the obvious list. Before that entry was added, the engine returned zero
short-term investments and overstated Zscaler's enterprise value by $2.5bn.

Revenue meets the same trap over periods rather than at a date. Nvidia stopped
tagging `RevenueFromContractWithCustomerExcludingAssessedTax` after fiscal 2022
and reports under `Revenues` now, and the retired tag, first on the revenue
ladder, still carries its last figures. The anchor for last year's revenue is
therefore the filer's own period end nearest a year back among the periods of
every tag on the ladder, and a revenue series read whole, which is where the
segment reconciliation finds its consolidated total, comes from the tag whose
facts run latest rather than from the first tag that has any.

A filer can also tag two figures for the same year, and the one ranked first need
not be the total. Crown Castle's revenue from contracts leaves out the rent from
its towers, 697mm against 6,986mm for 2022. Interpublic's leaves out the expenses
it bills on to clients. Mastercard's was struck before rebates, 24,980mm for 2019
against net revenue of 16,883mm. The income statement settles which is which,
because revenue is operating income and every cost, or gross profit and the cost
of revenue. Read at nine dates from 2012 to 2026, the 229 filers in the cache
give 152 trailing years whose revenue tags differ. One of those sums equals one
of the tags in 137 of them, to the dollar, and in 38 it is not the tag ranked
first. Where no sum settles it the first tag stands, unless another is more than
ten times larger.

`SalesRevenueGoodsNet`, which those counts leave out, is the last on the ladder. It is
what 49 of the 229 filers called their sales of goods until 2018. At 43 of them another
tag covers every period it does, and it is usually a part of that one. The other six
have periods with nothing else, and there it is the whole: 19,093mm at Western Digital
for the year to June 2017.

Short-term investments were settled by the sum of current assets. The tags that name
debt securities come from the notes, and are either a part of the balance sheet's
line or take in some of what is counted as cash. Airbnb's is 4,116mm of its 5,248mm,
and Integrated Device Technology's was 262mm in July 2012 where its line was 176mm.
In the cache, 147 balance sheets give two tags at different amounts and have current
assets that can be added up. With the debt securities ranked first 69 of them added
up, and with the widest name first all 147 do.

Other filers put the line under a name that does not say it is current. NVIDIA's
securities were 76,926mm in July 2026 and Zoom's 5,981mm in July 2024, and the ladder
found nothing at either. Elsewhere the same names cover everything a filer holds, so
one of them is read only where current assets add up with it, once cash, receivables,
inventory and the other lines are out. That test is strict. On the 3,232 balance
sheets that add up with the figure the ladder finds, the filers tag 1,666 other
amounts under these names, and none of those adds up.

Outside current assets the names overlap. A filer can show its securities and its
stakes in other companies on one line, on a line for each kind, or inside other
assets with the amounts in a note, and tag more than one of these at once.
Microsoft's line was 36,348mm in June 2026, with 24,400mm of stakes tagged beside it
that are parts of it. ServiceNow's securities and stakes are two lines, 2,043mm and
2,073mm. The figure read is the most that one way of splitting them comes to: the
line alone, or securities and other long-term investments, or securities, equity
method stakes and shares with no quoted price. It must also fit in what total assets
leave after current assets, property, goodwill and intangibles. U.S. Cellular's line
took in its licences and goodwill and did not fit, and Uber's 7,985mm of private
shares in December 2018 were already inside its 10,355mm of securities.

As they were filed, 2,208 balance sheets in the cache have non-current assets that
add up with a set of these tags. The figure read is that sum on 1,814 of them. It is
more on 267, where a note gives a stake that sits inside other assets, and less on
127, 61 of them Expedia's, whose line holds other assets too. Two things are missed.
Some filers give a stake once a year, so Qualcomm's 1,379mm in September 2025 reads
as nothing by June 2026. And Shopify's 2,703mm of listed shares are under a name that
does not say whether they are current.

### 2.2 Absence means two different things

A concept can be missing because the filer has none of it, or because the engine
looked in the wrong place. Non-controlling interest and preferred stock are
absent from most software filers' fact sets because those companies have neither,
and zero is the correct reading. Revenue is never legitimately absent.

**Treatment.** Only concepts of the first kind carry a default, and when a
default is used the provenance record says `absent, defaulted` rather than
showing a sourced figure. Everything else raises.

As a backstop against a wrong zero, current assets are tied back to the lines that
are read: cash, short-term investments, receivables, inventory, prepaid expense,
customers' money and the rest. A remainder above 25% of current assets is reported as
a warning naming the amount, because a two-billion-dollar hole in an enterprise value
bridge should never be invisible.

### 2.3 Trailing twelve months when quarters are not reported

Q4 is never a filed period: it is the annual figure less the first nine months.
Beyond that, filers differ enormously in what they tag. Snowflake reports
depreciation only cumulatively from the fiscal year start, so no discrete quarter
exists at all. CrowdStrike files a year-to-date half *and* a discrete Q2, leaving
Q1 recoverable only by subtraction. "Sum the last four quarterly values" finds
nothing for either company.

**Treatment.** Period algebra rather than quarter summing.

1. Deduplicate facts by period. A period is reported many times: when filed,
   again as a comparative in later filings, again in an amendment, and sometimes
   again in a proxy statement. Two rules pick between them.

   **Form class first.** An audited periodic report (10-K, 10-Q, 20-F and their
   amendments) beats anything else no matter when it was filed. A proxy
   summarises the financial statements, it does not restate them, and letting a
   DEF 14A override a 10-K because it happened to be filed six weeks later swaps
   an audited figure for a summary of one. CrowdStrike's fiscal 2024 net income
   is 72.2mm in the 10-K and 73.4mm in the proxy.

   **Filing date second.** Within the same class the most recently filed value
   wins, because that is the genuine restatement and the number the company now
   stands behind. The same CrowdStrike year read 89.3mm in the 10-K filed in 2024
   and 72.2mm in the one filed in 2026, and the later figure is the right one.

   One asymmetry is accepted deliberately: recast statements furnished on Form
   8-K, after a segment change or a discontinued operation, rank below the
   periodic reports, so a recast that exists only in an 8-K is not picked up
   until the next 10-Q restates the comparatives. Ranking 8-K above the audited
   reports would let every unaudited earnings release override them, which is
   the worse trade.
2. Derive every period recoverable by subtraction. Where two reported windows
   share a **start** date, their difference is the tail period. Where they share
   an **end** date, their difference is the head period. Applied repeatedly, this
   recovers discrete quarters that were never filed, including the fourth.

   Revenue, gross interest and share counts are never negative, so a remainder
   of theirs that is comes from a misfiled figure and is dropped. DISH filed the
   first quarter of 2011 a second time dated as the whole year. Less the first
   half that left minus 3,590mm for the second, and revenue of 3,563mm over the
   twelve months to June 2012. It filed the second half's quarters as well, and
   those make 14,388mm. Where nothing else covers the year, as with Groupon's
   2011 revenue filed as 1.61mm, the figure is refused.

   A fourth quarter is tagged in a table of the 10-K, apart from the statements, and
   no 10-Q repeats it. Some are filed with the sign turned round, 56 of them at 15
   of the 229 filers in the cache. Where the year less nine months is the exact
   reverse of the quarter as filed, the quarter is left out and recovered like one
   never filed. Interpublic's fourth quarter of 2014 is filed as a loss of 433.0mm,
   and its operating income for the year to September 2015 read as minus 17.5mm for
   848.5mm. The reverse has to be exact. Restated without the businesses it had
   left, Starz's 2011 comes within 1.1% of one by chance. And it has to be the year
   that says so: Crown Castle filed its first half of 2022 with the tax turned
   throughout, and a half less its own second quarter agrees with itself.
3. Tile the twelve months ending on the balance-sheet date exactly, using
   non-overlapping contiguous periods, preferring longer pieces. A filed annual
   period ending on that date is used directly when one exists.
4. Where no tag covers the year, read revenue, pre-tax income, interest expense,
   operating cash flow, capital spending and the share counts across their tags. A
   filer that changes tags leaves a year that begins under one and ends under
   another. ASC 606 did this to most filers over 2018: that November, 93 of the
   168 in the cache then reporting had no revenue tag that covered the year.
   Electronic Arts and Fiserv did it to themselves in 2026.

   The reading starts from the tag that runs latest and takes in older ones,
   newest first, until the year is covered. A tag joins only if it is within 2%
   of the others on every period of the last two years that both report. Cisco's
   agree to the dollar. AMD restated the first half of 2017 by 5.6% as it
   changed tags, so its year to September 2018 is refused rather than built on
   two bases. The provenance names the tags in the order they were used, as in
   "Revenues then RevenueFromContractWithCustomerExcludingAssessedTax".

A few days of slack are allowed at the window start, because a 13-week fiscal
quarter does not land on the calendar anniversary.

When a concept still cannot be tiled, the engine either raises, or for
non-critical items falls back to the most recent full fiscal year and says so in
both the provenance record and a warning. Operating lease cost is the usual case:
several filers disclose it only annually. Interest expense is another, which
Hewlett Packard Enterprise gives in its 10-K alone. The year has to reach into the
trailing one. A tag its filer has dropped keeps its last annual figure forever:
Workday's `DepreciationAndAmortization` stops at 198.1mm for the year to January
2019, which says nothing about the twelve months to July 2026. A line with only
such a year behind it is left blank, and the provenance record gives the last year
reported.

Some concepts are simply not there. Where a filer publishes no combined
depreciation and amortisation line, the ladder tries summing the components, but
only over periods where every component is tagged, so a partial sum is never
passed off as a total. CrowdStrike tags amortisation of intangibles and no
depreciation line at all, so its EBITDA cannot be built from company facts.
The engine reports that rather than publishing an EBITDA missing its
depreciation, and the comp table keeps the company with its revenue multiples
intact and a flag on the one it could not form.

Depreciation with no amortisation is read where the filer shows that little is missing.
Alphabet and Texas Instruments tag none. At June 2026 Alphabet had 8,894mm of intangible
assets left to amortise and had depreciated 25,237mm in the year. Below half a year's
depreciation the depreciation is read alone, and a warning says so. Broadcom's 589mm in
May 2025 was beside 34,053mm, so it was left blank.

Three tags are defined as the whole charge, and a filer with two of them has often put
one on a part: the depreciation of its property and software, before the amortisation of
what it bought in acquisitions. Datadog's year to June 2026 is 62.0mm under
`DepreciationDepletionAndAmortization` and 69.1mm under `DepreciationAndAmortization`,
and the 7.0mm between them is that amortisation. HubSpot has them the other way round,
so the larger is read and not one of the two by name. Of the 264 fiscal years in the
cache where two disagree, the amortisation is the whole difference in 100.

One of the three can also be all a filer has, on its property alone. Cisco's 700mm for
the year to July 2026 is, beside 916mm of `AmortizationOfIntangibleAssets`. A total that
is less than the amortisation filed for its year is therefore read as the depreciation,
and the two are added. Where `Depreciation` is filed apart, that is added and not the
total, which can have some of each in it: Take-Two's 198.5mm for the year to March 2026
holds 32.1mm of the 725.7mm it amortised. On that total its EBITDA is 35mm, not 731mm.

Filed apart, the amortisation can also be there twice. Intuit's is 485mm in its operating
expenses for the year to July 2026 and 659mm in its cash flow statement, which has the
174mm charged to its cost of revenue as well. Again the larger is read.

Digital Realty has filed what it spends on its buildings under
`PaymentsToDevelopRealEstateAssets` since 2009 and has never used the tags for
property, plant and equipment. It is read as capital spending, 3,264mm for the year
to 31 March 2026. The buildings it buys had a line of their own until 2020 and are
not in it.

Two tags are read only as a last resort. `OtherDepreciationAndAmortization` is
the whole charge at Workday and Veeva, and at Marvell and Fiserv it is what is
left beside a separate line for the amortisation of acquired intangibles.
`PaymentsToAcquireOtherProductiveAssets` is all of Verizon's capital spending and
3mm beside 99mm at Synopsys. So each is used only where no other tag covers the
year, even a year that is not the trailing one, and the provenance record says
what it may leave out. Veeva put its property and its software on one line in 2020,
under `PaymentsForSoftware`. Where the two tags last cover one period, the merged line
is at least the property in it, and at NetSuite, where it was a line of its own, it is
a tenth.

Some filers give the cost of revenue and strike no gross profit. Of the 88 in the
cache whose latest statements have none, 20 do, Alphabet, Meta and Netflix among
them. Theirs is revenue less that cost. Where a filer gives both lines, the two come
to one figure in 280 of 289 trailing years. Only `CostOfRevenue` is used, which is
the whole cost. `CostOfGoodsAndServicesSold` leaves out what it costs to lend or to
rent: it is 113mm of Crown Castle's costs for 2025, on 4,264mm of revenue that is
mostly rent. Amazon and Accenture file only that one, so theirs stay blank. A cost of
revenue can also be given before depreciation, which its tag does not say, and a
gross profit built on it is then before depreciation as well.

PayPal, ON, Marvell and Shopify now tag pre-tax income in their 10-Ks alone, which
leaves no trailing year between them. Theirs is net income before the tax on it, the
minority's share included: 5,059mm and 1,023mm make 6,082mm for PayPal in the year to
March 2026. Tried on 808 trailing years that are tagged, that comes to within half a
percent of the figure filed in 797, once the share of what investees made is allowed
for. It is left blank where a business sold or to be sold is in net income, because the
tax line leaves that one's tax out: Silicon Labs made 2,184mm on one in 2021. So is it
where others hold part of the company and only the parent's income is filed, as in
Oracle's 10-Q for August 2021.

A few filers tag no operating income. IBM's income statement has no such line, and
KLA last tagged one in 2015. Their EBIT is built up from pre-tax income. Interest
goes back, and other non-operating income and the share of what investees made come
out, because the bridge counts the cash and the stakes that earn them. A net interest
figure is used as filed. Where the expense and the income are tagged apart the income
comes out as well, unless the filer's costs show that its other income already holds
it. KLA's does: in the year to June 2026 its costs left 5,660.8mm of 13,579.5mm of
revenue, which is pre-tax income plus interest expense less other income alone.

Tried on the filers that do tag operating income, this lands within a tenth of a point
of revenue of it in 336 of 636 trailing years. Adding back interest expense and
nothing else did in 60. What a filer does not tag stays in, and a warning says so.
IBM's retirement cost was 1,149mm in 2023 and 4,478mm in 2024, when it settled part of
its pension plan. It tags only the whole, so EBIT for 2024 carries the settlement.

Disney, DXC and CSRA do tag an operating income, and it is the total of their segments,
struck before corporate costs and impairments. The income statement gives that away.
Disney's is 18,238mm for the twelve months to June 2026, where its revenue less costs
leaves 15,027mm. A figure that is over in the trailing year, and in most of the periods
of the last two, and over what pre-tax income comes to before interest, is taken as
such a total. EBIT is then built from pre-tax income as above. Disney's is 13,506mm,
which is revenue less costs less 1,521mm of restructuring and impairments. Each of the
tests is needed: Crown Castle booked 362mm of other income beside its costs in 2020, and
the costs Ziff Davis tagged for 2018 have its interest and tax in them. Read at every
quarter since 2011, 54 of the cache's 8,269 trailing years are rebuilt this way, all at
those three filers and 21st Century Fox.

Where the peer features set an EBIT margin beside the year before's, both years are read
the way the later one was. Disney's margin rose 1.0 points in the twelve months to June
2026. Against the 17,726mm it tags for the year before, it would have fallen 5.1.

### 2.4 Stock splits

This is the subtlest of the four and the one most likely to produce a confidently
wrong answer.

A split makes every historical share count and per-share figure inconsistent with
every later one. Filings after the split restate the comparative periods they
happen to display, but earlier periods that no later filing repeats keep their
pre-split values in `companyfacts` permanently. A trailing twelve months built
across that boundary silently mixes units.

CrowdStrike split four-for-one in mid-2026. Its fact set shows the quarter ended
31 July 2025 as 249.9mm shares as originally filed and 999.6mm as restated in the
August 2026 10-Q. Mixing restated and unrestated quarters produced a TTM diluted
share count of 271mm against a true post-split figure of 1,023mm, an error of
roughly 4x flowing straight into equity value.

Splits are detected from the filings themselves, with no external data. Where one
period carries two filed values whose ratio is within 0.5% of a ratio a board
would actually declare, that is a split: any whole number of shares for one up to
fifty, one share for any whole number up to fifty, three for two and five for
two. Requiring at least two distinct periods to move by the identical
ratio separates a split from an ordinary restatement, which moves numbers by a
few percent and not by exactly four. One period moving by exactly four could be a
typo in one tagged fact. Two could not.

Every whole number is read because boards use them. Booking Holdings split 25 for
1 in 2026 and files its 2025 count as 32.6mm in one report and restates half of it
as 821mm in the next. Unread, that is 13.3mm shares over the twelve months to June
2026, where 796.6mm is the count. A factor of a thousand is left alone: it is a
filer correcting its units, not a board splitting its shares.

Facts filed before the split's effective date are then restated into current
units: share counts multiplied by the factor, per-share figures divided by it.

One corporate action has to produce one adjustment, and a split is not restated
all at once. The first 10-Q after it restates the comparatives that quarter
happens to show, the next 10-Q restates its own, and the 10-K restates the annual
periods, so a single four-for-one is detected in three separate filings months
apart. Counting each detection as its own action multiplies a pre-split fact by
four three times. Nvidia is the case: two splits, a four-for-one in July 2021 and
a ten-for-one in June 2024, produce six detections, so a naive count applies 4
cubed times 10 cubed. Its fiscal 2022 diluted share count came back as
2,535,000mm against a true 25,350mm, and its fiscal 2009 second quarter as 35.5
trillion shares.

What each sighting pins down is an **interval**, not a date. A period whose value
moves between a filing on A and the next on B says the split took effect
somewhere in `(A, B]`. Every sighting of one split brackets the same day, so
their intervals intersect; two real splits at the same ratio are years apart and
cannot. Sightings of one ratio are therefore clustered by intersecting interval,
and each cluster is one action dated at the earliest filing that showed the new
units. Arista proves the rule has to be more than "same ratio, merge": two
genuine four-for-one splits three years apart across six filings. A same-ratio
merge would fuse them into one and leave every Arista share count before November
2021 at a quarter of what it should be.

Split units are deliberately not knowledge dated, and that is the first contested
judgment here. Every other fact in this package is filtered on its filing date
and a split looks like it should be no different. It is not, and the reason is
arithmetic.

The case for knowledge dating it. A split that has not been announced has not
happened. A run pinned to March 2022 that reads Nvidia's June 2024 split off the
2024 filings is reading the future, exactly what §9 exists to prevent, and the
resulting share count is one nobody could have quoted on the day.

The case against is the one the code takes. A price vendor restates its *whole*
history for a split. Nvidia's close for 31 March 2022 comes back as 27.29, not
the 272.86 that actually printed that day. So a share count left on the basis of
its own day, paired with a price already divided by ten, gives a market
capitalisation out by a factor of ten. Both sides of a ratio have to be
quoted in the same unit. Only the facts have to be point in time. A split carries
no information about value either: it multiplies the count and divides the price
by the same number, and the product is unchanged.

That the vendor really does restate its history is measured, not assumed. Nvidia
split four for one in 2021 and ten for one in 2024, and the largest single-day
move across 2,513 trading days of the committed close series is 1.298. A series
left on the basis of each day would carry a close-to-close ratio of 0.25 on the
2021 ex date and 0.10 on the 2024 one, because that is what a split does to a
quoted price. Neither is there. The vendor divided the whole history, and the
share count has to be carried into the same units to meet it.

So detection reads the whole fact set, and a test pins the property: the same
quarter reads the same however the client is pinned. That is what "unit, not
information" means in practice.

The second contested judgment is where inside that interval to put the split. The
true ex date lies somewhere in `(lo, hi]` and neither end is it. A filing landing
between the two reports whichever basis was current on the day it was made, so a
threshold pinned to either end can fall on the wrong side of it, and which end is
wrong differs by filer. Palo Alto's three-for-one interval is eight months wide
and dating at `hi` misdates three periods. CrowdStrike's four-for-one interval is
a year wide and dating at `lo` misdates five. I measured both ends across every
splitter in the fixtures before choosing, and neither is a repair.

So the interval is narrowed before an end is taken. Every share count in one
report is on one basis, because a financial statement is internally consistent by
construction, which means the unit never has to be settled period by period:
settle it once per filing date and every period that filing touches inherits it.
The evidence is a ratio. Where two filings both report the same period, the ratio
of the later value to the earlier one is exactly how far the earlier filing's
basis sits behind the later one's, and it needs no ex date and no vendor
calendar. Snapped to a product of the splits the filer declared, that ratio is
either 1, meaning the two share a basis, or a declared product, meaning a split
fell between them. A ratio that snaps to nothing is an ordinary restatement and
is discarded as evidence. The ratios chain from the newest filing, which is on
the newest basis by definition. A filing proved to be on the old units puts the
action after it and lifts `lo`; one proved to be on the new units puts the action
at or before it and lowers `hi`. The threshold is then `hi`, now the earliest
filing *known* to be on the new basis and no longer merely the earliest one
observed restating something.

Palo Alto is the case it closes. The 10-Q of 18 November 2022 reports the quarter
ended 31 October 2022 at 338.4mm shares, and the 10-Q of 17 November 2023 reports
the same quarter at the same 338.4mm. The ratio is 1, the later filing is two
splits behind today, and so therefore is the earlier one, which puts the November
2022 report on the post-three-for-one basis already. The interval collapses from
eight months to two. The sharpest beneficiary is the quarter ended 31 October
2021, which that same 10-Q is the only report in the whole fact set ever to
carry, at 292.9mm shares. There is no second version of it and so no ratio to
read off it; settling the filing is what settles the period. It now resolves to
**585,800,000**, that 292.9mm times the two-for-one that came afterwards. The old
rule multiplied by three as well and returned 1,757.4mm, for a company that has
never had more than about 700mm shares outstanding.

Narrowing can only tighten, so a filer whose filings prove nothing new keeps the
answer it had. Across the committed fixtures exactly one threshold moves, Palo
Alto's, from 2023-05-24 to 2022-11-18. Nvidia's two, Arista's two and
CrowdStrike's one stay where they were, which is the guard against the previous
attempt's failure mode: re-dating at `lo` repaired Palo Alto by changing answers
that were already right. Evidence that contradicts itself, meaning a narrowed
interval that has collapsed or inverted, is discarded for that split and the
detected `hi` is kept. A documented wide interval beats a confidently wrong date.

**A ratio no corporate action explains is not evidence.** The filings are compared
two at a time on the count they give for the same period, and the ratio between the
two is read as a product of the splits the filer declared or not at all. The match
allows 1%, because counts are reported to thousands: Palo Alto's genuine six-for-one
arrives as 5.998, while an ordinary restatement arrives as 0.9997 and reads as no
change. A ratio that matches no product says nothing about when a split happened, so
it is left out rather than taken for the nearest one. A guess there would give a
market capitalisation wrong by three times that looks entirely ordinary. §2.2 makes
the same choice about a wrong zero and §7 about a not-meaningful multiple.

The control: what the common holders earned divided by TTM diluted shares must
reproduce diluted EPS summed from the filings. A gap above 10% is reported, because
that is precisely what mixing units on either side of a corporate action looks like.

**What the common holders earned is not always net income.** Preferred dividends
come out of it first, and so does a rise in what a company may have to pay for stakes
in its subsidiaries. What is left is tagged
`NetIncomeLossAvailableToCommonStockholdersBasic`, or its diluted twin. The filed EPS
decides whether to use it: it replaces net income where, over the same share count,
it comes nearer to that EPS. Microchip's net income of 478.4mm for the year to June
2026 is 0.87 a share, and the 367.2mm left after its preferred dividends is 0.67,
against 0.68 filed. Live Nation's 134.7mm left its common holders a loss of 258.0mm.
Super Micro's tag takes out a part for unvested shares that its diluted EPS puts back,
so it stays on net income. Of 4,401 trailing years at 224 filers, 430 change and those
that miss the filed EPS by more than the control allows fall from 300 to 159. The
figure has its own line under net income where the two differ, and the P/E (§7) and
every per-share figure of a merger (§8) divide it.

Some filings state the count itself in the wrong unit. XBRL counts shares, and of
the 229 filers checked 34 have at some time filed a weighted count in thousands or
millions, or as many times over. Brightcove's last 10-Q gives 44,563 shares for
the 44,563,000 it had, and BrightView's 10-Qs of early 2022 give a hundred
trillion. A trailing average that meets one of these mixes units further apart
than any split leaves them.

**Treatment.** A filing checks itself, since the income and the earnings per share
it reports for a period make the count. A count more than a factor of three from
that figure, and within one of it at some power of a thousand, is put in shares,
and a warning names the filing and how far out it was. The move must also bring
the count nearer the ones that filer filed correctly, because the wrong unit can
be the income's: Groupon's first 10-K tags its dollars in thousands and its shares
as shares. A count with no earnings per share beside it goes the way of the rest
of its filing. Where the filing gives none at all, as Brightcove's for June 2012,
the count stays as filed and the control above reports it.

### 2.5 Averages are not sums

Weighted-average shares outstanding is a duration fact, but it is an average over
its window, not an accumulation. Subtracting a first-quarter average from a
half-year average is meaningless arithmetic, and summing four quarterly averages
gives four times the share count.

**Treatment.** Average-type concepts are converted to *integrals* (average times
days, the sum of the daily share count over the window) before any period algebra
runs, then divided by total days at the end. The integral is additive, so every
subtraction and tiling rule applies unchanged.

Diluted averages are not additive even as integrals. Each is struck on its own
window's anti-dilution test and average share price, so a year-to-date diluted
count is not the day-weighted mean of its quarters'. Datadog lost money over the
first nine months of 2023 and made it over the year, so its nine-month diluted
count is its basic one, 322.39mm, and its annual count is 350.29mm. The fourth
quarter recovered as their difference averages 433mm, and the trailing count at
2024-09-30 came to 376.37mm against 333.30mm basic.

**Treatment.** A trailing diluted count is checked against the basic average,
whose integral does subtract. When its excess over basic falls outside the range
spanned by zero and the dilution the filer reported for each period ending in the
trailing year, it is rebuilt as the basic average plus the dilution filed for the
latest of those periods, and the provenance and a warning say so. Datadog's
becomes 355.85mm. A count inside the range is kept as tiled, so the rebuild only
touches figures no filed count supports.

A company with a net loss has one count, because every potential share is
anti-dilutive, and many tag it once, as
`WeightedAverageNumberOfShareOutstandingBasicAndDiluted`. It is read as both the
basic and the diluted count wherever the two are not filed apart. Of the 105
filers in the census 31 have used it. Workday, Okta, Shopify and Palo Alto
Networks are among them, and each was refused at a date in its loss years for
want of a share count. Many moved from the one tag to the two during 2021, so a
trailing year that straddles the move is read across both, where the counts agree
on every period filed under each.

### 2.6 Dimensioned facts, and the instance document

`companyfacts` publishes undimensioned facts only. Anything a filer reports along
an axis, by share class, by award type, by exercise-price band, by plan, is not
in that payload. It is not marked as missing either. The concept simply looks as
though the company does not report it.

A dual-class issuer tags shares outstanding by class, so
`dei:EntityCommonStockSharesOutstanding` does not exist for it undimensioned.
Datadog is one. Its cover page carries 334,904,614 Class A shares and 24,170,410
Class B shares at 31 July 2026, and no total anywhere. Read one class alone and
the company is 24.2mm shares short or 334.9mm short; read `companyfacts` and the
concept is absent.

Option counts and exercise prices sit under the award-type and
exercise-price-range axes, so a treasury-stock share count cannot be built
from `companyfacts` at all: the facts it needs were never published there.
Between them, those two absences decide a share count.

**Treatment.** The XBRL instance document of the latest periodic filing is
fetched and parsed into facts that carry their axes: tag, value, unit, period,
and the member reported along each dimension. The knowledge date is honoured, so
a point-in-time run reaches the filing that was current then rather than the
newest one on file. Four handling rules, each of them a real failure in the
committed fixtures:

1. **Matching is on local names, not namespace prefixes.** Instance documents
   bind different prefixes and different taxonomy versions. A namespace map
   breaks on the next filer; a local name does not.
2. **Inline XBRL repeats a fact once for every place it is rendered.** Facts are
   deduplicated on period and dimensions before anything is summed, or a figure
   that appears twice in the rendered document is counted twice.
3. **A roll-forward tags its opening balance with the same tag as its closing
   balance.** Datadog's option table carries 3,474,619 options at a $7.26
   weighted-average strike and 1,610,360 at $7.83 under one tag, the first being
   the opening balance six months stale. Only the context date separates them,
   so the latest instant wins and everything earlier is ignored.
4. **Tag matching is exact, never a substring.** Zscaler tags its entire
   antidilutive securities table under `...OptionsOutstandingNumber`, dimensioned
   by award type, so 8,879,000 restricted stock units, 1,757,000 employee stock
   purchase plan shares and 997,000 performance shares sit under an options tag
   beside the 150,000 that are actually options. Option counts are taken
   undimensioned or by exercise-price band and from nowhere else.

Period-end share counts are therefore available, and §4.3 is written around them.
Trailing diluted weighted-average shares remain the documented fallback, used
whenever the instance document cannot be read or the award tags cannot be
trusted.

### 2.7 Provenance

Every line item carries a record of the tag that won, the periods used, the forms
they came from, the filing date, and the method (tiled, derived by subtraction,
defaulted, annual fallback). `techval fetch <TICKER>` prints the whole table.
This is the audit trail: any number in the output can be walked back to a filing.

---

## 3. Market data

**Prices.** Nasdaq's public quote API, which needs no key and no account and
serves ten years of daily closes for equities and ETFs. Sources sit
behind one interface, and a local CSV source exists for offline and fully
reproducible runs.

This package originally targeted Stooq, which now answers plain HTTP clients
with a JavaScript proof-of-work challenge rather than CSV. Defeating a bot check
the operator deliberately erected is not something this package will do, so it
has no Stooq source.

**Risk-free rate.** The 10-year constant-maturity Treasury yield from the
Treasury's daily yield curve feed, the last one published on or before the
valuation date. The ten-year point is the conventional anchor for a US equity
discount rate: long enough to match the duration of the cash flows being
discounted, liquid enough that the quote means something. The feed is a file
per year, and an earlier version took the file's last row whatever the date, so
a valuation dated in March discounted at December's yield; a dated run now
reads its own day's rate.
Overridable in the assumptions file to pin a run to one rate.

**Market proxy.** SPY rather than the S&P 500 index itself, because the index is
not available from a keyless source. The substitution is close to free for beta
estimation: SPY's return differs from the index return by its dividend
distributions, and subtracting a roughly constant yield from the market series
shifts the regression **intercept**, not its slope. It moves alpha, not beta.

---

## 4. Enterprise value bridge

```
EV = equity value
   + straight debt + convertibles (see 4.2) + finance leases
   + operating leases (see 4.1)
   + preferred stock + non-controlling interest (see 4.4)
   - cash and equivalents - short-term investments
   - long-term investments (see 4.5)
```

Simple to write down. The judgment is mostly in what counts as debt, and Verizon
shows what it costs to get that wrong.

`techval value VZ` printed an enterprise value of 231,813mm. The right answer was
375,261mm, before the 1,455mm of stakes that now come off too. Verizon stopped tagging `LongTermDebtNoncurrent` in 2013 and tags
`LongTermDebtAndCapitalLeaseObligations` instead, which appeared in none of the
three debt ladders. Every component behaved exactly as written. The stale
thirteen-year-old value was correctly refused (§2.1), the ladder ran out of
entries, and a balance-sheet concept with no entry left defaults to zero, because
for most software filers zero is the truth. The bridge printed equity value less
cash, and nothing on the page said so. `techval comps VZ` printed a telecom table
in which Comcast's enterprise value sat below its own market capitalisation.

A data layer that resolves a plausible number is more dangerous than one that
refuses. A missing revenue line raises and stops the run. A missing debt line
prints an enterprise value 143bn short and looks entirely ordinary, because zero
is a legal answer to the question. Arithmetic testing cannot find it either:
every arithmetic step was correct.

The ladders are now built from measured usage across the 110-name TMT seed
universe rather than from the concept names that sound right, and three judgments
inside them are each forced by a named filing.

Pure debt ranks above debt-and-leases. `LongTermDebtAndCapitalLeaseObligations`
is what Verizon, AT&T, Comcast, Accenture and Warner Bros Discovery tag their
long-term debt line with, and its definition bundles the finance leases the lease
ladder would otherwise add a second time. Verizon's own fair-value note settles
the overlap to the dollar: 158,150mm of debt at 31 December 2025 against
155,639mm excluding capital leases, a difference of 2,511mm, exactly the 943mm
current and 1,568mm non-current finance lease liabilities the lease ladders
resolve separately. Where a lease-inclusive concept wins, the lease is folded
into the debt row instead of added to it, the row relabels itself, and the note
names the concepts. Verizon's bridge therefore reads `Debt and finance leases
165,231.0` with `Finance leases 0.0` beneath it, so a reader can see the zero is
a suppression and not an absence.

A combined tag replaces the split rather than joining it, and it is consulted
whenever *either* leg fails. That is the Verizon mechanism precisely: the current
portion resolved, the long-term portion did not, and the engine printed the
current portion alone as though it were the whole balance sheet.

Where neither a long-term line nor a total is tagged, the filer has put each kind
of borrowing on its balance sheet by name, and the kinds are read and added.
TTEC's long-term debt is `LongTermLineOfCredit`, 855mm at 30 June 2026, and TTEC
read as debt-free. Cadence's is `UnsecuredLongTermDebt`, 2,481mm, and its 425mm of
current borrowings passed for the whole. Oracle tags `LongTermNotesAndLoans` in
the three quarters its 10-K does not cover, and was refused in each. Notes, a
credit line and a term loan are different borrowings, so they add: where a filer
tags a total beside them, as Iridium, Equinix and Warner Music have, they come to
it. A kind that equals the rest together is their total and is read alone. A
missing current leg is looked for the same way, except beside `LongTermDebt`,
which may hold it already.

None of one kind is not none of the others. Cadence's 10-K for 2023 has nothing drawn
on its credit line and 349mm of notes due within the year, and the zero had been read
as all of its current debt. A credit line that is the only debt a filer tags is the
whole of it: Syntel had drawn 138mm at the end of 2013, and only the 7mm due within the
year was read. A few names are kept that no filer uses now, for a valuation dated when
one did. Qualcomm's debt in December 2010 was 1,089mm of
`ShortTermBankLoansAndNotesPayable`, and it had read as debt-free.

`LongTermDebt` is the non-current line at most filers and the total at some, and
nothing in its definition says which. The current maturities beside it are added
unless it can only be the total: a non-current balance of zero is tagged, or it
equals what is due within the year, or it is the sum of the maturity table, or it
covers the current notes and the non-current ones tagged beside it, or it is more
than all of the filer's non-current liabilities. Frontier's 5,820mm at 31 March
2021 is such a total and was read as 11,602mm, and Autodesk's 2,300mm at 31 July
2024 as 2,600mm.

`ConvertibleDebt` is all of a filer's convertible notes and does not say when they fall
due. Beside other debt it is mostly notes another line holds, as 57mm of Convergys's
119mm is. Where there is no other debt it is all of it, and is read: 1,806mm at Booking
in June 2014, which had been refused.

A filer can also have long-term debt on more than one line. Cumulus had its loan under
`LongTermDebtNoncurrent`, 1,706mm at 30 September 2017, and 606mm of senior notes on a
line of their own. Salesforce had a loan on a building, a bank loan and a credit line,
198mm, 497mm and 197mm at 31 January 2017, and only the first was read. The names do not
say whether one line holds another, and Equinix's `LongTermDebt` does hold the loans it
tags again as `LongTermLoansPayable`. So a line is added where the non-current
liabilities, less their other lines, come to the debt with it and not without it. They
do at 42 of 9,863 balance sheets read as first filed, at five filers. Salesforce's next
annual report bears it out. Where there is room for such a line and no proof, a warning
names it, as it does Cablevision's 1,958mm of bank loans at the end of 2015 and the
4,716mm T-Mobile owed Deutsche Telekom at the end of 2020.

Debt due within the year can be two lines as well. `DebtCurrent` is the whole of
it. A filer without that tag can give the current maturities of its long-term debt
and, under another name, its borrowings of under a year, and neither name says how
the two relate. Fidelity National's 4,226mm of borrowings at 30 June 2026 stand
beside 1,516mm of maturities, IBM's 14,594mm at 30 June 2019 had 6,530mm of
maturities inside it, and Time Warner's commercial paper was inside its line due
within a year. The two are added only where current liabilities add up with both of
them and with neither alone, and otherwise the larger is read. All 45 of Apple's
balance sheets and all 29 of Fidelity National's that give both lines settle that
way. Fidelity National's debt had been read as 16,948mm for 21,174mm.

When a company goes into Chapter 11 the debt it had moves to a line of liabilities
subject to compromise, where it stays until a plan is confirmed. It is still owed
and is counted, 11,446mm of Frontier's 17,266mm at 31 March 2021, and a warning
says that the plan can leave the common shares nothing.

Digital Realty's balance sheet is not split into current and not. It gives each kind
of borrowing a line and has no total: `SeniorNotes` of 16,014mm, `UnsecuredDebt` of
432mm, `SecuredDebt` of 842mm and a `LineOfCredit` of 708mm at 31 March 2026. The names
do not say whether they overlap, and for 2019 its senior notes are tagged twice. So the
four are added only where they are what its other lines leave of its liabilities. They
are at its 22 quarter ends since December 2020, all but one to a ten-thousandth of the
liabilities, and at none of the 41 before, when its credit line had a name of its own.
Its 10-Ks for 2020 and 2021 left the credit line without a tag, so a run dated between
either of them and the next 10-Q is still refused.

T-Mobile's 10-Qs file its long-term debt under a dimension the `companyfacts` API
does not return (§2.6), and only its 10-Ks give a figure. Between them the debt is
worked out: what it was at the year end, moved by the change in the long-term
liabilities no line has a name for. That is 78,433mm at 30 June 2026, where the
balance sheet has 78,504mm. Both sheets must have the same lines, and the debt must
have been nine tenths of what had no name, or a pension that stayed would be read as
debt that did. Tried on quarters that do file the figure, with it held back, it comes
within 2% at 1,195 of 1,336. A warning gives the figure and how it was reached.

A resolved debt figure is then tested against every debt-bearing concept the
filer reports, live or one reporting cycle stale, and where the ladder falls
materially short the run refuses. Digital Realty's earlier dates do, and so does
Cablevision at the end of 2009, with 4,939mm of bank loans beside the 204mm the ladders
read. Each stops rather than print a fragment.

What that is worth across the committed census: 82 filers report a material
long-term debt line or a debt total, and the ladders reach 81 of them. Counting
any material debt line, current borrowings included, they reach 82 of 83. The
one they miss is Digital Realty, whose debt is read by kind as above. Microsoft's
66,594mm of finance leases, reported only under the combined concept, had been
reading as zero. No count for the ladders before the fix is quoted, because the
census was recorded against today's ladders and no committed fixture holds the
old ones.

`tests/test_tags.py` is the guard against it recurring. It holds a committed
census of which concepts the seed universe still reports, recorded per concept
and per filer, with tests that fail when a debt ladder names a concept nobody has
tagged in years and when the ladders stop reaching the filers who publish a debt
line. The per-filer view is what catches the Verizon shape: every entry in the
old non-current ladder but two was in live use on the day Verizon's debt read as
zero, and `LongTermDebtNoncurrent` was being reported by fifty filers that same
day. The entries had not rotted. The ladder had.

Two further items decide the bridge for a technology company.

### 4.1 Operating leases and ASC 842

ASC 842 put the lease liability on the balance sheet but left the expense inside
operating income, as a single straight-line rent charge. It is **not** split into
depreciation and interest the way IFRS 16 requires, so it is not part of the D&A
that gets added back.

The consequence: **a US filer's EBITDA is already after rent.** Adding the lease
liability to debt while pairing it with that EBITDA counts the same obligation
twice, once in the numerator as a claim on the enterprise and again in the
denominator as a charge that suppressed earnings. The multiple comes out too
high, and the error scales with how lease-heavy the company is.

Either convention is defensible so long as it is applied consistently:

| Enterprise value | pairs with | Earnings metric |
|---|---|---|
| Excluding lease liabilities | → | EBITDA and EBIT (after rent) |
| Including lease liabilities | → | EBITDAR and EBIT before rent |

**Default: operating leases excluded, EBITDA basis.** That is how a US software
comp set is normally quoted, and it avoids inventing an interest rate to unwind
the rent charge.

The engine reports both enterprise values regardless of the setting, and the
earnings figures that pair with the chosen one are only reachable through
`EVBridge.multiple_denominator()` for EBITDA and `EVBridge.ebit_denominator()`
for EBIT. A mismatch cannot happen by accident. If
leases are capitalised and the filer does not disclose operating lease cost,
under any of five names,
EBITDAR cannot be formed and the affected multiples are suppressed rather than
shown on an inconsistent basis.

Finance leases are debt under either convention: their interest and amortisation
already sit outside EBITDA.

### 4.2 Convertible notes

ASU 2020-06 removed the treasury-stock option and made the if-converted method
mandatory for convertible instruments. Whenever a convertible is dilutive, its
**full conversion shares are already inside diluted weighted-average shares
outstanding.**

Equity value computed on that share count therefore already contains the
converted instrument. Adding the principal to debt as well counts it twice.

| Convertible | Shares in diluted WASO? | Treatment |
|---|---|---|
| In the money | Yes, if-converted | Equity, **not** debt |
| Out of the money | No, antidilutive | Debt |

Datadog shows what the mistake costs: roughly $986mm of convertible notes
against a conversion price of about $148, with the stock above $200. Counting
them as debt on top of a diluted share count that already reflects conversion
overstates enterprise value by close to a billion dollars.

**Default: `auto`.** With a conversion price supplied in the assumptions file the
engine compares it to the current price and picks the matching treatment,
recording which and why. Without one it falls back to treating them as debt and
prints a warning stating exactly how much enterprise value may be overstated. The
warning is deliberately loud, because the silent version of this error is
invisible in the output. A merger prices two companies, and takes each one's
strike from its own setting (§8).

### 4.3 Share count

A share count answers one of two different questions: what denominator the
reported earnings were actually struck on, or how many shares would hold a
claim on the equity if every award worth exercising were exercised today. The
engine carries a count for each.

**TTM weighted-average diluted shares** answers the first. It is the default,
and it is consistent with the earnings figures in every multiple built on it.
It is also an average over a past window, so a company issuing steadily ends
that window above its own average, and it reflects the awards outstanding
across the window rather than the ones outstanding now.

The balance sheet is not an average. Salesforce borrowed to buy its own shares in early
2026. At July its bridge held the debt, and 8% of its 896.0mm shares were ones it no
longer had. So the bridge compares the year's basic average with that of the latest
quarter alone, which a 10-K does not give and the year less nine months does.
Where they are 3% of the count apart or more, as they are in one trailing year in ten,
it says which way equity value leans and by how much. The count itself is left as it is.
Tried at six dates, the number of shares on the filing's cover was on the side of the
average this says in 677 of 725 trailing years, and in 73 of the 75 that are 3% or more
apart. A merger says it of its target at any distance, and calls the price a floor only
where the count has not been falling. The cover's was below the average at 279 of 754.

**A treasury-stock count at today's price** answers the second, and is what a
live model uses for a point-in-time equity value. `dilution.method:
treasury_stock` builds it from the filing's own instance document (§2.6). Both
counts are reported either way, with the difference in shares and in percent,
because the size of that difference is the point.

The count itself is built the way ASC 260 prescribes:

```
  shares outstanding, summed across classes
+ net new shares from in-the-money options
+ unvested RSUs at their full count
= fully diluted shares
```

ASC 260 assumes an in-the-money option is exercised: the company issues the
full option count, spends the exercise proceeds buying its own shares back in
the market, and only the difference is genuinely new:

```
net new shares = count x (1 - strike / price),   when price > strike
```

An out-of-the-money option contributes exactly zero, and it is dropped rather
than netted: past the strike the formula turns negative, and worthless options
would shrink the share count and lift per-share value. Zscaler's 150,000
options struck at $232.89 against a $166.10 close would otherwise subtract
60,316 shares. An RSU has no strike, so there are no proceeds and no buyback,
and each unvested unit adds a full share.

ASC 260 itself runs the in-the-money test on the average market price over the
reporting period, because the diluted EPS denominator is a period average and
the numerator and denominator have to describe the same window. This is not an
EPS calculation, though. The count is struck at an instant and then multiplied
by today's price to reach equity value, so today's price is what decides which
options are in the money. Testing on a trailing average and valuing at spot
mixes two dates, and in a stock that has run it drops options that are in the
money right now.

Walked for Datadog at the 9 September 2026 close of $225.27, the count comes
out as:

| | mm shares |
|---|---:|
| Shares outstanding, Class A and Class B | 359.08 |
| + net new from 1.61mm options at a $7.83 strike | 1.55 |
| + unvested units | 17.10 |
| **Fully diluted** | **377.73** |
| Memo: TTM diluted weighted average | 366.93 |
| Memo: difference | +10.79, +2.9% |

Equity value moves from $82.7bn to $85.1bn. The two counts sit apart for two
reasons pulling opposite ways: the weighted average is struck over a past
window, so its basic count of 352.33mm falls below the 359.08mm outstanding
today, while it already carries a share of the award overhang that the walk
above adds back in full.

Where the filer tags options by exercise-price range, each band is valued on
its own terms rather than through one average strike, because a band is either
in the money or it is not and averaging across bands loses that. The error from
averaging runs one way. A single average strike below today's price implies the
whole grant is in the money; it credits the company with exercise proceeds from
options nobody would exercise, and those proceeds buy back shares that would
never be bought. Four million options at $10 and six million at $150 average to
$94.00, which is in the money against a $100 price: the average nets 0.6mm new
shares and the bands net 3.6mm, six times as much. A single average strike
therefore understates dilution whenever any band is out of the money. Datadog
tags no bands, so its own count uses the single average and the notes say which
happened.

The treasury-stock path degrades to the weighted average rather than guessing,
and every degradation is labelled. An instance document that cannot be
read, no share count tagged, an option count with no strike beside it, an award
tag that cannot be trusted: each returns the weighted average with a flag naming
what was missing. A weighted average known to be a weighted average is worth more
than a treasury-stock count built on an invented strike.

**What the treasury-stock method still cannot see.** The limitation moved, it did
not disappear.

- *Awards tagged only by award type.* Datadog reports 17,099,356 unvested units
  under one member covering restricted stock units, restricted stock and
  performance stock units together. Whatever performance condition sits inside
  that number enters at the count the filer tagged, and the instance document
  offers no way to separate the three. Where a filer tags several award-type
  members and no combined total they are summed, which is right where the members
  are distinct populations and double counts where one member's label spans
  another's. The members are named in the notes so the footnote can be checked
  rather than taken on trust.
- *Employee stock purchase plans.* ESPP shares are not counted. Zscaler's
  1,757,000 of them are tagged only inside the antidilutive table under an
  options tag, which is refused for the reason in §2.6, and Datadog's sit in a
  context combining a share class with a plan, which is dropped from shares
  outstanding because they are not outstanding shares. Both exclusions understate
  dilution.
- *The convertible interaction.* Conversion shares are deliberately absent from
  the count: the EV bridge decides whether an instrument is a debt claim or
  converted equity (§4.2), and counting its shares here as well would count the
  same claim twice. Note which way the two conventions cut, though. Diluted WASO
  already contains the conversion shares of an in-the-money convertible under
  ASU 2020-06, and this count does not. So where the bridge carries the notes as
  equity, it adds their conversion shares to a treasury-stock count itself:
  at the example file's $148.15 conversion price, Datadog's notes add 6.65mm
  and take the count to 384.4mm. `if_converted` without a `conversion_price` is
  refused, since the shares cannot be counted, and a count that fell back to
  diluted WASO has none added, since it already holds them.
- *Forfeitures.* `dilution.assumed_forfeiture_rate` is zero by default, because
  ASC 260 does not haircut for forfeitures and guessing a rate is a thumb on the
  scale. Set it and the haircut reaches unvested awards only: options outstanding
  include vested ones that can no longer be forfeited, and the filing does not
  always separate them.
- *Two dates in one number.* Shares outstanding come from the cover page, struck
  weeks after the balance-sheet date, Datadog's on 31 July against a 30 June
  balance sheet. Awards come from the footnote at the balance-sheet date. Both
  are then valued at today's price, and anything issued since the filing is in
  neither.

### 4.4 Minority interest and preferred stock

Both are owed ahead of the common, and neither is debt. Each can stand in either
of two places. One is inside equity. The other is between equity and the
liabilities, outside both totals, where a stake goes when its holder can make the
company buy it back. AT&T's minority holders had 15,990mm inside equity at 30 June
2026 and 2,005mm outside it. Disney's had 4,458mm and 9,213mm in its 10-K for 2021.
Expedia and Uber file the part inside equity as
`NonredeemableNoncontrollingInterest`, 1,262mm and 903mm at that date, and read as
having none until the ladder asked for it.

**Treatment.** Both places are read and added, each under tags of its own. A tag
for a claim outside equity is counted only where the balance sheet has room for
it, which is its total less its liabilities and its equity. Digital Realty's 10-K
for 2013 tags 124.1mm of redeemable interest in a note, on a balance sheet that
leaves nothing, so equity has it already. Western Digital's leaves 876mm, which
it tags as its preferred stock and as redeemable interest too, so it is counted
once. The filers in the cache have 10,182 balance sheets as first filed, and 793
of them tag such a claim and give a total for their liabilities. The room is
enough for all of the claim in 777 and for none of it in 16, and never for part.
A filer that gives no such total, as AT&T, Comcast and Disney do not, is taken at
its tag.

Where the balance sheet leaves more than the tags explain, the rest is counted too.
BrightView's facts name nothing between its liabilities and its equity at 30 June
2026, and its balance sheet leaves 507mm there, 15% of the whole. It is added to the
preferred stock with a warning that no tag says what it is, because whatever stands
there is ahead of the common. A thousandth of the balance sheet or less is left
out. Of the two totals a filer can give for its equity, the one that leaves less is
used: Take-Two tagged its accumulated other comprehensive loss as its total equity
from 2017 to 2019, which would have left 1,893mm for a claim in June 2018.

Preferred stock inside equity can hide in its own line. Microchip's holds the par
value, which rounds to zero, and the 1,485mm its holders are owed is in paid-in
capital with the common's. Broadcom's, Crown Castle's and T-Mobile's were filed the
same way. A line is either next to nothing beside the liquidation preference or
within 4% of it, so where it is next to nothing the preference is read instead.
Where the diluted count already holds the shares such a stock converts into, as
T-Mobile's did in 2017, it is not a claim as well. Super Micro's 4,226mm and
Alphabet's 18,023mm are carried in full, under tags of their own.

### 4.5 Long-term investments

Apple held 84,118mm of securities outside current assets at 27 June 2026, and
Disney 7,627mm of stakes in other companies. The bridge took off cash and
short-term investments alone, so both sat inside enterprise value and every
multiple charged them to the operating business. How they are read is in §2.1.

**Treatment.** They come off beside the cash, and every walk back to equity adds
them. What they earn is as a rule reported below operating income, so EBIT, EBITDA
and a DCF's flows hold nothing for them, and a multiple of any of those has not paid
for them. Segment profit can hold it, and there it is taken out first (§10.2).

**They are not net debt.** No lender counts a stake in another company as cash to
repay a loan with. The net debt that leverage, the note on a net cash company's
weights and the peer features quote is what it was, and enterprise value is equity
plus net debt less long-term investments. In a merger the target's come with its
equity: the enterprise purchase price is struck net of them, the book equity
acquired holds them, and leverage does not move.

**They count at what the balance sheet carries.** A stake under the equity method
stands there at its cost and a share of what the investee has earned since, which
can be far from what it would sell for. The bridge does not try to price it.

**Pension deficits are still left out.** Verizon owed 11,758mm on pensions and other
retirement plans at 30 June 2026, and IBM 8,603mm. That is ahead of the common too,
and it is not read, so enterprise value is too low at a filer with an old plan.

---

## 5. Cost of capital

```
WACC = We * Ke + Wd * Kd * (1 - t)
Ke   = rf + beta_levered * ERP + size premium
```

### 5.1 Beta

Ordinary least squares of weekly stock returns on weekly market returns over two
years, roughly 104 observations. Weekly is the usual compromise: daily returns of
a mid-cap carry enough non-synchronous trading noise to bias the slope downward,
and monthly returns leave too few points for a two-year window to say anything.

How the two return series are joined matters more than the choice of frequency.
A peer that listed eighteen months ago has fewer weeks than the index, and
zipping the two return vectors together pairs its first week against the
index's first week two years earlier; the slope that comes back is arithmetic
performed on unrelated numbers, and it looks entirely plausible on screen. The
regression here pairs the two series **by period and never by position**: a
stock's weekly return is set only against the index's return between the same
two closes, so a return that spans a week with no close is left out rather than
set beside a one-week index move, and the regression refuses below 30 common
observations.

The R-squared and the standard error are reported beside the slope rather than
hidden behind it, because a beta of 1.42 on an R-squared of 0.11 is not a
number the market told you with any confidence. Datadog's own two-year
regression against SPY produces exactly that. The analyst needs to see it
before deciding whether to lean on the peer beta instead.

**Blume adjustment** (`beta_adjustment: blume`) applies `0.67 * raw + 0.33 * 1.0`,
the Bloomberg convention. The justification is that betas mean-revert toward one
as companies mature and diversify. Off by default, because the shrinkage is a
prior rather than a measurement and the raw estimate is the thing actually
observed. Applied after the OLS and before unlevering, so the leverage adjustment
operates on the beta the cost of equity will actually use.

### 5.2 Unlevering and relevering

```
beta_unlevered = beta_levered / (1 + (1 - t) * D/E)
```

The Hamada relation. The tax term is there because the debt tax shield is itself
a claim whose risk tracks the debt, so leverage raises equity risk by less than
gross D/E would suggest.

The peer approach, which is the standard sell-side one: unlever each peer at
**its own** D/E and at the marginal tax rate, `tax.marginal_tax_rate`, which is
the same for every peer, pool the resulting asset betas, then relever at the
target's capital structure. The point of the exercise is to strip out
capital-structure differences before averaging, so that what is being pooled is
business risk rather than financing policy. How the pooling is done is §5.3.

D/E uses market equity against book debt, matching the WACC weights.

### 5.3 Pooling the peer betas: median or Vasicek

**Default: the median**, because one peer with a broken regression, a recent IPO
or a takeover rumour in the window should not be able to move the answer.

The median and the Blume adjustment share a blind spot, though. Neither looks at
how well each beta was measured. The median treats a slope estimated on an
R-squared of 0.11 exactly like one estimated on 0.24, and Blume shrinks every
slope by the same third whether it came from a tight regression or from a
scatter.

**Vasicek (1973)** lets the data decide the shrinkage. Each peer's asset beta is
pulled toward the cross-sectional mean of the set by a weight that is the ratio
of the dispersion across peers to that dispersion plus the peer's own sampling
variance:

```
w_i      = sigma_cross^2 / (sigma_cross^2 + se_i^2)
beta_i*  = w_i * beta_i + (1 - w_i) * beta_cross_mean
```

Read the weight directly. A peer whose standard error is small against the spread
of the group keeps its own number. A peer whose standard error is as wide as the
spread of the group is told that half of what it thinks it knows is noise. The
pooled figure is then the precision-weighted mean of what comes out, on sampling
precision, `1 / se^2`. The posterior version, which would add `1 / sigma_cross^2`
to every peer, compresses the weights toward equal and is harder to defend at a
desk: the number quoted is the one that comes off each regression's own output.

**Applied at the asset beta, with the standard error unlevered alongside it.**
This is the step that is easy to get wrong. Both operations between the OLS slope
and the number being pooled are multiplications by constants rather than new
estimates: Blume multiplies the slope by 0.67, and unlevering divides by
`1 + (1-t) D/E`, which comes off the balance sheet. The standard error rides
through both on exactly the same scale. Skip the division and a levered peer's
asset beta is paired with the standard error of its equity beta, which is larger
by the leverage factor, so its weight comes out too low and it is dragged toward
the peer mean for no reason except that it carries debt. The shrinkage would then
be reading capital structure, which is the one thing unlevering exists to remove.

The worked example runs **six software peers against SPY**, weekly returns over
two years, each unlevered at 0.05x D/E and a 24% tax rate, with Datadog
relevered at its own 0.01x:

| peer | raw beta | s.e. | R2 | asset beta | weight kept | shrunk |
|---|---:|---:|---:|---:|---:|---:|
| CRWD | 1.628 | 0.285 | 0.24 | 1.569 | 0.52 | 1.500 |
| MDB | 1.987 | 0.393 | 0.20 | 1.914 | 0.36 | 1.602 |
| ZS | 1.155 | 0.294 | 0.13 | 1.113 | 0.50 | 1.269 |
| NET | 1.407 | 0.332 | 0.15 | 1.356 | 0.44 | 1.395 |
| SNOW | 1.435 | 0.373 | 0.13 | 1.382 | 0.39 | 1.409 |
| HUBS | 1.270 | 0.352 | 0.11 | 1.224 | 0.41 | 1.342 |

Cross-sectional mean 1.426, standard deviation 0.284.

| | median | Vasicek |
|---|---:|---:|
| pooled asset beta | 1.369 | 1.411 |
| relevered | 1.381 | 1.424 |
| cost of equity | 11.74% | 11.95% |
| WACC | 11.70% | 11.91% |

The two pooling rules land twenty-one basis points of cost of equity apart, and
the reason is MongoDB. It carries the widest standard error in the set, keeps
the least of its own estimate at 0.36, and comes back from 1.914 to 1.602. The median cannot see that, because the
median reads only the middle of the sorted list and cannot tell whether the
estimate sitting there was the tightest regression in the set or the loosest.
Note also the direction. Shrinkage pulled the highest beta down hard and the
pooled figure still came out **above** the median, because the mean of this set
sits above its middle and the median was ignoring three quarters of the evidence
about where the centre is.

Vasicek buys information the median throws away, and it pays for that with the
one thing a median is good at. The pooled mean uses every estimate, so
one genuinely broken regression moves it, and shrinkage narrows a bad estimate's
influence without ever removing it, where a median ignores it outright. On a set
of six that is why the median stays the default. Switch with
`market.peer_beta_method: vasicek`. A Vasicek request over a degenerate set,
fewer than three peers, no cross-sectional dispersion, or a standard error that
is zero or missing, falls back to the median and says so in the notes rather than
dividing by zero.

**Do not stack Blume on top of it.** The two are answers to the same question.
Running Blume-adjusted estimates into Vasicek shrinks each peer twice, two thirds
of the way toward 1.0 by a fixed rule and then toward the peer mean by its own
precision, which pulls dispersion out of the set beyond what either correction
intends. The engine says so in the notes whenever it sees both.
`market.beta_adjustment: raw` lets the data do the shrinking on its own.

### 5.4 Cost of debt

The rate can be read off the filings, built synthetically from coverage, or
overridden outright, and the default is not the obvious one.

**`filings`** divides interest expense by total debt at the latest balance
sheet date. Averaging opening and closing debt would be better, and is what a
credit analyst would do, but only one balance-sheet instant is normalized here,
so the period-end balance is what there is. For an issuer that borrowed heavily
during the year this overstates the divisor, since the interest accrued on the
smaller balance it carried for most of the year, and so understates the rate.
Either way it is a backward-looking *accounting* yield, not a market one. For a company whose
borrowings are zero-coupon convertible notes it returns something near 0.5%,
which is not a rate anyone would lend at. The engine therefore rejects any book
yield that lands below the risk-free rate and falls through to the synthetic
method, saying so in the output.

**`synthetic`** (default) forms interest coverage as EBIT over interest expense,
maps it to a rating on a Damodaran-style large-cap table, and adds that spread to
the risk-free rate. Where coverage cannot be formed at all, because EBIT is
negative or there is debt but no reported interest, the rating is pinned at the
lowest investment grade rather than the bottom of the table. Entering at the
bottom would price a cash-rich, unprofitable software company as a defaulted
credit at an eighteen-percent spread, which is not what its bonds would trade at.

Some filers tag interest only as income less expense, Charter and First Data
among them. That figure is negative where the debt costs more than the cash
earns, so its sign is turned to read it as a cost. Coverage formed on it is
higher than on the expense alone, and the output says it is net. Where the cash
earned more, nothing filed says what the debt cost, and the rating is pinned as
above.

Interest on money borrowed to build an asset is added to what the asset cost and
never reaches interest expense. Both methods count it where the filer tags it.
DISH expensed 14.6mm in the year to September 2018 and capitalised another
1,024.8mm. On the expense alone its operating income covered interest 132 times
over and its 15,157mm of debt rated AAA. On both it is covered 1.9 times. The
output gives the two parts. Capitalised interest larger than the debt it was
charged on is a misfiling and is left out: Verizon's 10-K for 2021 gave 1,841mm as
1,841,000mm.

Interest coverage is the wrong risk metric for a net-cash issuer, and the
default method leans on it anyway. Datadog holds about $5bn of cash and securities
against $986mm of zero-coupon converts, and its GAAP EBIT is thin enough that
coverage reads 1.4x, which maps to a speculative rating. Its actual default risk
is negligible. The saving grace is that the debt weight is near zero, so the
number barely reaches the WACC, and the output says as much. For a company with
meaningful debt *and* net cash, override the rate.

Shareholders are paid after lenders, so equity should cost more than debt. The two are
estimated apart, one from how the share price moves with the index and the other from
interest coverage, and nothing makes them agree. Lumen's equity comes out at 5.05% and
its debt at 22.80%. Where equity is the cheaper the output says so and changes neither,
because the filings do not say which is wrong. A beta that is too low makes the WACC too
low, and a rating that is too harsh makes it too high. The yield on the company's bonds
would tell them apart. At the bottom of the table some of the gap is real: the spread
there is what a lender is promised, and part of it pays for defaults.

### 5.5 Weights

Market value of equity against **gross** book debt, not net. The tax shield
attaches to debt outstanding, not to a net position, so netting cash against debt
before weighting would understate the shield. Where a company is net cash the
output says so and states how far its WACC sits below its cost of equity at its
debt weight. That is a few basis points where the debt is small, and more where
it is not: Zscaler, net cash by $1.8bn, still carries $1.7bn of convertible notes
as debt, a 6.0% weight.

Book value is used as a proxy for the market value of debt. For investment-grade
paper near par this is close. For distressed debt it is badly wrong, and that is
listed in the README limitations.

---

## 6. Discounted cash flow

### 6.1 Free cash flow to the firm

```
FCFF = EBIT * (1 - t) + D&A - capex - change in NWC
```

**Stock-based compensation is the largest judgment in a software DCF, and the
build specification for this package got it wrong.** The specification asks for
`EBIT * (1-t) + D&A - capex - dNWC - SBC`. GAAP EBIT is *already net of* stock
compensation, because it is an operating expense on the income statement.
Subtracting it again charges the same compensation twice. That formula is not
implemented.

What is implemented is a switch:

- **`expense` (default).** Leave SBC inside EBIT. Free cash flow is struck after
  the full cost of compensating employees. The case for this is simply that
  stock compensation is compensation: the company would have to pay cash to
  replace it, and calling it non-cash confuses the *form* of the payment with
  whether it is a cost.
- **`addback`.** Restore SBC as a non-cash charge. The case for this is that no
  cash leaves the business, so a cash-flow statement should not show it going
  out. The case *against* is that adding it back without separately modelling
  the shares it creates counts the benefit and ignores the cost. Anyone using
  this setting should also be growing the share count.

For Datadog the switch is worth roughly $823mm a year, about 21% of revenue, and
it moves the valuation by more than any other assumption in the file. That is why
it is a switch with both arguments written down rather than a default with none.

`dcf.sbc_dilution` closes that loop, and it is on by default: every projected
year issues `SBC dollars / share price` new shares, and the count carried
forward grows by them. The addback argument only works if the shares the
compensation creates are modelled alongside it. Under expensing the switch does
nothing, because no benefit was taken and so there is no cost to charge.

The price in that line is held at today's level for the whole forecast, which
is a choice rather than a neutral assumption: a rising share price would issue
fewer shares for the same dollars. Growing the price at the cost of equity would
make the share count depend on the answer the model is trying to produce, and the
exercise is to hold an intrinsic value up against the price quoted today. Where
the model's own value per share is far below that price, as it is across this
cohort, shares are being issued at a valuation the model does not believe, so the
dilution charged here is the smallest defensible one.

The per-share value divides by the share count at the **end** of the explicit
period, not by the opening count and not by the average. Every share the addback
pays for has been issued by then, and the terminal value belongs to the register
as it stands at that date. Against the year-one flows that is too many shares.
Against the terminal value it is far too few, for the reason below, and the
second error is much the larger of the two.

**The two camps do not converge**, and the natural expectation that modelling
the shares would close the argument turns out to be wrong. Datadog at a pinned
10.5% discount rate on the example assumptions:

| SBC treatment | value per share |
|---|---:|
| `expense` | $39.55 |
| `addback`, no dilution | $85.67 |
| `addback`, with dilution | $79.60 |

Modelling the shares closes 13% of the gap. The two camps are still a factor of
two apart.

Five years of issuance takes the count from 366.9mm to 394.9mm, cumulative
dilution of 7.6%, and the reason that cannot close the gap is structural rather
than a matter of calibration: 71% of the addback's uplift in enterprise value
sits in the **terminal value**, which capitalises the addback in perpetuity,
and no modelled issuance funds any of it. The register stops growing at year
five while the flow it is divided into is grossed up forever. A denominator
7.6% larger cannot pay for a perpetuity.

Datadog adds two pressures of its own, both pushing the same way. Its SBC runs
at a fifth of revenue against a GAAP EBIT margin under one percent, so the
addback is enormous relative to the earnings it is added to. And the shares are
issued at $225.27 while the model says the equity is worth $39.55, so each
dollar of compensation buys very few shares. Issuing at the model's own value
would dilute far harder.

The checks report the cumulative dilution and the terminal year's issuance rate
beside the terminal growth rate, because that pairing is what the addback camp
actually has to defend. Datadog's terminal year issues 1.66% of the share count
in stock compensation, so against 2.50% terminal growth, cash flow per share
compounds at 0.83% and not at 2.50%.

**Working capital.** NWC is taken as a percentage of revenue, and the year-one
change is measured against that same percentage applied to TTM revenue, rather
than against the reported balance. Anchoring on the reported balance would
introduce a one-time step in year one that was never an operating event. For
subscription software the percentage is negative, because customers are billed
ahead of delivery and deferred revenue grows with the business, so growth
releases cash rather than consuming it.

The reported balance is printed beside the ratio all the same, with the current
debt, convertible notes and lease liabilities taken back out of current
liabilities, since the bridge already counts them as debt. Datadog carries
-$808mm, -20.4% of revenue, against the -5% default. Verizon reads -$26,392mm with
its current debt inside and $226mm without it, which is a telecom running on
almost no working capital rather than one owed a fifth of its revenue. Where debt
resolves only as a total its current leg cannot be told apart, and the balance
is not printed. Setting `dcf.nwc_pct_revenue` to that balance over TTM revenue
starts the path where the balance sheet does and still takes no step.

**Taxes** are `rate * max(EBIT, 0)` by default. A loss year creates a
carryforward, not a refund, and with the carryforward untracked no cash benefit
is booked in the loss year and none is taken later. For a company with large
accumulated losses that understates value, which is what §6.2 is for.

**Revenue growth fades on a straight line from `dcf.revenue_growth_start` to
`dcf.revenue_growth_terminal`, and nothing about that line is measured.** It is a
typed schedule, and it moves the answer more than the discount rate, the margin
path and the terminal multiple put together, which is why the sensitivity grids
print beside every DCF and why the schedule is the first thing to argue with.

### 6.2 Net operating losses

Off by default, on with `dcf.nol.track`. On, the tax line becomes a cash tax
rather than a statutory charge on positive EBIT.

A projected loss adds to the carryforward balance and pays nothing. A profitable
year shelters the lesser of the balance and `nol.annual_limitation_pct` of
taxable income, and pays tax on the rest. NOPAT is struck on that cash tax, so
the shield reaches free cash flow in the year it is used rather than being
asserted in a footnote.

Post-2017 federal losses carry forward indefinitely but offset only 80% of
taxable income in any one year, and **that limitation is the part people
forget**. A company sitting on a decade of accumulated losses still writes a cheque the
moment it turns profitable, however large the balance. A model that shelters the
whole of taxable income overstates free cash flow by a fifth of the tax bill for
as long as the balance lasts. Datadog with a $3,000mm opening balance shelters
$2,714mm across the explicit period, worth $651mm of cash tax not paid and $460mm
discounted, and still pays cash tax in every one of the five years including the
first.

**The opening balance.** It comes from the assumptions file where the analyst
supplies one, and otherwise from `OperatingLossCarryforwards` where the filer
tags it undimensioned. An analyst reading the tax footnote knows more than the
tag does, so the assumption wins where both exist. Where neither exists the
engine raises rather than assuming zero, because the carryforward is commonly
reported only by jurisdiction and a dimensioned fact does not reach
`companyfacts` (§2.6).

**The balance left at year N.** The perpetuity is taxed at the full rate,
because a carryforward is finite: growing a sheltered year N for ever would
capitalise a shield the balance cannot pay for. What survives the projection is
valued on its own instead. From year N+1 it shelters the limitation's share of
EBIT at the terminal margin, growing at g, no faster than any section 382 cap
allows, until it is gone, and that tax, discounted on the projection's clock, is
added once to each terminal method's enterprise value and to the sensitivity
grids. Datadog leaves $286mm unused at year five in the example above, worth
$40mm discounted, and `techval value` prints it above the enterprise values.

**Section 382.** After an ownership change, the balance at the change can be used
no faster than an annual cap: the equity value just before the change times the
IRS long-term tax-exempt rate. `nol.section_382_limit` sets it, and null means no
change. Any of the cap a year leaves unused carries forward to the next, and
losses made after the change are not capped, so the balance is held in two pools
and the older, capped one is used first. Together they still shelter no more than
the 80% limitation allows. Datadog with a $50,000mm balance shelters $2,714mm
across the explicit period uncapped, worth $460mm discounted. Capped at $300mm a
year it shelters $1,500mm, worth $268mm. The first three years earn less than the
cap and carry the rest forward, so year three shelters $508mm; from year four the
cap binds, and year five pays $269mm of cash tax against $68mm uncapped. The
balance left at year five is worth $438mm discounted rather than $1,966mm, because
at $300mm a year it lasts a century and a half. The projection prints the capped
balance and the unused cap as rows of their own, and the checks run the cap
backwards against today's equity value: $300mm is 0.36% of Datadog's, far below
the rates the IRS has published in recent years, which is how a mistyped cap
shows itself. A cap with `nol.track` off is refused, since there would be no
balance for it to ration. The merger roll-forward runs the same rule on a
target's carryforward, where the deal itself is the ownership change and the
price paid sets the cap (§8.2).

**What the carryforward model does not do.** The parts of section 382 beyond the
annual cap are not modelled, such as the built-in gains that raise it. State
carryforwards, with their own expiry and apportionment rules, are not tracked. No
valuation allowance is applied, so the balance used is the gross federal
carryforward and not the deferred tax asset the filer believes it will realise.

### 6.3 Discounting

Mid-year convention by default: explicit-period flows are discounted at
`(1 + w)^-(t - 0.5)`, on the reasoning that revenue arrives through the year
rather than in a lump on 31 December.

### 6.4 Terminal value, and the timing distinction

All three methods are computed and all three are shown, because agreement between
them is information and disagreement is more. `dcf.terminal.method` picks which
one drives the headline figures; the Gordon and exit-multiple fields keep their
own meanings whatever it is set to.

**Gordon growth.**

```
TV_N = FCFF_N * (1 + g) / (w - g)
```

This capitalises a perpetuity of flows starting in year N+1, valued as of the end
of year N. Under the mid-year convention those perpetuity flows also arrive
mid-year, so the terminal value carries a half-year uplift and is discounted at
`(1 + w)^-(N - 0.5)`.

**Exit multiple.**

```
TV_N = terminal EBITDA * multiple
```

This is an **observed market price struck at a date**, the end of year N. It is
not a stream received through the year. It is therefore discounted over whole
periods, at `(1 + w)^-N`, with **no** mid-year uplift.

Applying the mid-year factor to both is a common error, and it overstates the
exit-multiple valuation by about half a year of WACC, roughly 5% at a 12%
discount rate. The two methods run on separate code paths here for that reason,
and a test asserts the two discount ratios differ by exactly that half year.

Terminal EBITDA is terminal EBIT plus terminal D&A, on the same post-rent
definition the comps are quoted on, so the exit multiple and the peer median
describe the same quantity.

**Value driver.**

```
TV_N = NOPAT_{N+1} * (1 - g / ROIC) / (w - g)
```

`g / ROIC` is the reinvestment that growth of `g` requires at a return of `ROIC`,
so `(1 - g / ROIC)` is the share of NOPAT that reaches investors. The Gordon path
assumes capex and working capital in the terminal year and leaves the implied
return on capital to be checked afterwards (§6.5). This inverts the two: the
analyst states the return they will defend, and the reinvestment is derived from
it, so the terminal value cannot embed a return nobody signed up for.

The two are one formula with different inputs held fixed. Both are NOPAT less
reinvestment, over `w - g`, on the first perpetuity year. Set the ROIC to the one
the Gordon path implies and the two terminal values are the same number.

With `terminal.terminal_roic` null the return falls back to the WACC and the
bracket becomes `(1 - g / w)`, the competitive-equilibrium view that growth in
perpetuity creates exactly nothing. At ROIC equal to WACC the formula collapses
to `NOPAT / w` for any `g` at all, which is the cleanest statement of that idea
available: if a business earns its cost of capital and no more, how fast it grows
does not change what it is worth. A model in which `g` still moves the answer
under that assumption has a return assumption hidden inside it somewhere.

It capitalises a stream rather than observing a price at a date, so it takes the
Gordon timing and not the exit multiple's: the same half-year uplift under the
mid-year convention, discounted at `(1 + w)^-(N - 0.5)`.

Datadog at a 10.5% discount rate, with the return falling back to the WACC, puts
the terminal value at $10,548mm against Gordon's $13,605mm, and value per share
at $34.23 against $39.55. The difference is reinvestment, and the engine itemises
it. On the same steady-state year the Gordon formula gives $13,499mm, because it
spends only $28mm in the first perpetuity year, capex plus the working-capital
change less D&A, while growth of 2.50% at a 10.5% return on $1,108mm of NOPAT
requires $264mm. That $236mm of extra reinvestment is $2,952mm of terminal value.
The $106mm left between $13,499mm and the $13,605mm actually reported is the
shortcut flow, Gordon struck on the final explicit year grown at `g` rather than
on the steady state, which is a difference of input and not of method.

Read the other way round, those same Gordon assumptions imply a terminal return
on capital of 100.5%, a perpetual return that assumes no competitor ever arrives.
That is the check in §6.5 item 4 used as an input rather than as a warning.

**The walk back to equity never subtracts operating leases**, whichever bridge
convention is configured. The projected cash flows pay rent in every explicit
year and in the terminal perpetuity, so the lease obligation is serviced inside
the DCF; subtracting the liability as well would charge the same lease twice,
the DCF-side twin of the EV/EBITDA pairing trap. Finance leases stay in the
walk, because unlevered FCFF excludes their interest and principal and the
claim is therefore still outstanding.

### 6.5 Cross-checks

These are where a DCF is either coherent or is not, and the engine prints them
rather than leaving them to be noticed.

1. **Implied exit multiple from the Gordon terminal value**, restated onto the
   exit method's whole-period discount clock, since the two conventions differ
   by half a year under mid-year discounting and the comparison against a peer
   multiple has to be like for like. If Gordon implies 7.7x and the peer set
   trades at 37.3x, the growth and margin assumptions do not support what the
   market is paying, and one of the two is wrong.
2. **Implied perpetuity growth from the exit multiple.** Solving the Gordon
   formula backwards. An exit multiple that implies 9.8% growth in perpetuity
   against an 11.9% WACC is a multiple no long-run assumption supports.
3. **Terminal value as a share of enterprise value**, flagged above 75%. Above
   that line the valuation is a bet on the terminal assumption rather than on
   the forecast, and the honest response is to extend the explicit period until
   the business is mature.
4. **Reinvestment consistency**, the sharpest of the four. In perpetuity,

   ```
   g = ROIC * reinvestment rate
   reinvestment rate = (capex + change in NWC - D&A) / NOPAT
   ```

   The subtlety is which year to read the rate from. The final explicit year
   still grows at the faded revenue rate, so its working-capital swing is sized
   for that growth, not for the perpetuity's g, and reading the identity off it
   mixes two growth rates. The engine instead constructs the first perpetuity
   year properly: revenue one notch of g beyond the terminal year, margins and
   capital intensity at their terminal settings, the working-capital change
   sized by g alone. That is the steady state the Gordon formula claims to
   capitalise, and it is Damodaran's construction for exactly this reason.

   The terminal value is computed off `FCFF_N x (1+g)`, the standard shortcut,
   and the same construction exposes the quieter bias inside it: that flow
   inherits reinvestment sized for the faster explicit-period growth. Where the shortcut
   and the steady-state flow disagree by more than two percent the engine says
   so and by how much, because that gap sits inside the terminal value itself.

   The implied ROIC is then flagged when negative, above 60%, or below the
   WACC. That last case is the interesting one: it means the model is
   capitalising growth that destroys value. A terminal assumption that survives
   this check is internally consistent; one that does not is arithmetic with a
   story attached.

**A value that does not cover the debt is said ahead of all four.** Where the
enterprise value is less than the debt and other claims ahead of the shares, net of
cash and investments, equity comes out below zero and a price with it. Shareholders cannot owe
the difference, so that figure is not a price: the shares are worth nothing on
those assumptions, and it is how far short the value falls. The first check gives
the enterprise value, the claims and the shortfall. The sum of the parts and the
comps say the same of theirs, and a bar on the football field stops at zero.

---

## 7. Trading comparables

Multiples computed: EV/Revenue, EV/Gross Profit, EV/EBITDA, EV/EBIT and P/E, plus
revenue growth, EBITDA margin and Rule of 40.

**EV/Gross Profit** is included because for software it is the more honest scale
metric. Gross margin varies enormously across infrastructure and application
names, and EV/Revenue silently rewards a company for reselling low-margin
compute at scale. Gross profit is closer to the economics being bought.

**Rule of 40** is TTM revenue growth plus TTM EBITDA margin, in points. The free
cash flow margin variant is more common in growth equity; EBITDA margin is used
here because it is comparable across the set from filings alone.

**P/E** is struck on what the common holders earned, after preferred dividends and
anything else ahead of them (§2.4). Microchip's on all of its net income would be
nearly a quarter too low.

A multiple whose denominator is negative, or which exceeds a configured
cut-off, is suppressed and flagged as **not meaningful** rather than quietly
printed: 100x for EV/EBITDA and EV/EBIT, 75x for P/E, which is lower because
net income sits below interest, tax and every non-operating item and so
reaches zero sooner.
EV/Revenue and EV/Gross Profit carry no ceiling, because their denominators do
not approach zero the way an earnings line does; a high revenue multiple is a
statement about the company rather than an artefact of arithmetic. Past
those lines the ratio is measuring how close the denominator is to zero, not what
the market pays for the business, and letting it into a percentile drags the
whole distribution with it.

This matters more than it sounds for a GAAP software comp set. Of the six peers
in the example file, **not one** produces a meaningful GAAP EV/EBITDA, because
GAAP EBITDA margins run between minus twenty and plus two percent. That is a real
finding about the cohort, and the correct output is to say so and lean on
EV/Revenue and EV/Gross Profit, not to print a 3,000x median.

**One company is one peer.** Companies are told apart by the CIK they file
under, not the ticker, because Alphabet files once for GOOG and GOOGL. Another
class of the target is taken out of the set, since a company in its own comp set
biases the median toward the answer being tested, and a second class of a peer is
not counted twice. The notes name each.

**Peers are never dropped silently.** A peer that fails to build appears in an
exclusions list with the reason. A peer whose EBITDA cannot be formed keeps its
revenue multiples: a company unprofitable this year is still evidence of what the
market pays for its revenue.

**The `n` row** in the statistics table deserves the same attention as the
median, because a column where two of six peers contributed is a quotation from
two companies, and the table says so. Percentiles use numpy's linear
interpolation between order statistics; over a small set they are interpolated
values, not observed trades.

**Implied range** applies the peer 25th and 75th percentiles to the target's own
metric, then walks back through the same EV bridge to a price per share, so a
comps value and a DCF value are reconcilable rather than merely similar. Rows
where the target's own metric is not positive are suppressed, because there is no
sense in applying an EV/EBITDA to a negative EBITDA.

**Who is in the set is the user's judgment, and this whole section is downstream
of it.** `comps.peers` is a hand-written list, so every percentile above is a
quotation from companies somebody chose. That has always been the largest unstated
assumption in a comp table. §13 is the attempt to measure it rather than concede
it, against labels the filers themselves disclosed, and it reports what a learned
comp set is worth on a name the model has never seen before: NDCG@10 of 0.383,
which is +0.250 over ranking candidates by how often anyone names them. Pooled
across warm and cold starts the model beats every alternative tested, and its
list is still not a comp set an analyst should take unread.

### 7.1 Warranted multiples from fundamentals

A percentile band says what the neighbours trade at. It knows nothing about the
company it is applied to, so it quietly penalises a name growing faster than its
set and rewards one growing slower. Across software, EV/Revenue is largely
explained by growth and margin, and that is a testable claim rather than a saying.

```
EV/Revenue_i = a + b1 * revenue growth_i + b2 * EBITDA margin_i + e_i
```

Ordinary least squares with an intercept across the peer set, evaluated at the
target's own growth and margin. The output is the multiple the target's
characteristics warrant, and the residual against what it actually trades at. The
residual is the number worth arguing about: what the market pays over or under
what the fundamentals in the regression explain. Off by default
(`comps.regression.enabled`), and it is a cross-check on the percentile band
rather than a replacement for it.

**It refuses rather than overfits, and on a normal comp set it refuses.** Fitting
two coefficients and an intercept to six points memorises the peer set. The plane
passes near every name by construction, the R-squared is high, and the warranted
multiple is a restatement of the inputs. The fit is therefore withheld below
`comps.regression.min_observations`, which defaults to eight, below three
observations per regressor whatever that minimum is set to, and where the design
matrix is singular because two drivers move together across the set or one does
not move at all. The example file's six peers fall below the floor and the engine
declines. On the three-name fixture set only two of the three carry a GAAP EBITDA
margin at all (§2.3), so the fit has two usable observations against a floor of
eight; the note says exactly that, names the peer it dropped and why, and points
at `comps.peers` as the fix.

That refusal is the honest output. A ten-name comp set is a cross-section of ten
points. It can say that the market pays for growth and roughly how much. It
cannot support a claim that a coefficient differs from zero at any particular
confidence, and no p-value is printed for that reason.

When it does run, it returns coefficients, t-statistics, R-squared and
adjusted R-squared, the standard error of the fit, the usable observation count,
the warranted multiple and the residual. The adjusted figure is the one to quote:
raw R-squared cannot fall when a regressor is added, so on a sample this size it
rewards spending a degree of freedom whether or not the driver carries
information. Below ten observations the t-statistics are labelled indicative
rather than inferential. They are shown so that an unsupported coefficient is
visible, not so that a confidence level can be quoted off them.

**Sign checks, not tuning.** Every driver here raises what a dollar of revenue is
worth. A negative loading on growth or on margin is not a view of the world, it
is a symptom that one peer with an extreme multiple is carrying the fit, and it
is flagged as such. A target sitting outside the peer range on any driver is
flagged too, because the fitted line is then being extrapolated rather than read.
A warranted multiple that comes out negative is refused outright.

**Nothing is imputed.** A peer missing the dependent variable or any driver is
dropped and named. Filling a missing margin with the peer mean would put that
name on the fitted line by construction and inflate the R-squared with a figure
nobody reported.

---

## 8. Merger analysis

Year one, both sides on TTM figures, at the acquirer's marginal tax rate. The
acquirer's rate is the right one: the incremental dollar of synergy and the
incremental dollar of interest are earned and deducted inside the acquirer's tax
posture.

```
pro forma NI = acquirer NI
             + target NI
             + after-tax synergies
             - after-tax interest on new debt
             - after-tax interest foregone on balance sheet cash used
             - after-tax financing fee amortisation
             - after-tax intangible amortisation   (off by default)
             + after-tax target interest no longer paid   (when refinanced)
             + after-tax target interest on converted notes   (when converted)

pro forma shares = acquirer diluted shares + shares issued as consideration
```

**One-time deal fees are funded in sources and uses but kept out of the earnings
walk.** A fee paid once at close is not part of the run-rate earnings the market
capitalises, and including it would make every large deal look dilutive in year
one for a reason unrelated to whether the businesses fit. Financing fees go the
other way: they are capitalised and amortised over the life of the facility, so
their annual charge does belong in the walk.

**The target's borrowings stay in place unless a change of control forces them
out.** By default they are assumed at close on unchanged terms and their interest
stays inside the target's net income. `merger.refinance_target_debt` repays them
instead: the borrowings the EV bridge counts as debt, leases aside, are funded
like the cash consideration, so the facility and its interest grow, and the
target's after-tax interest on them is added back, pro rata from its filed
interest expense. An expense filed with a minus sign, as Disney's is, is read by
its size; a target that files only net interest is refused, since that figure is
its coupon less what its cash earns. The checks price the move from the target's
rate to the facility's, and leverage counts the repaid debt once, in the
facility, rather than again in the target's net debt. The rule of thumb in §8.1
prices the cash leg of the consideration only, so the repayment comes out of its
funding mix first. `merger.refinancing_premium` adds a make-whole or call premium
as a share of what is repaid: funded at close with the repayment, kept out of the
run-rate walk with the deal fees because it is a loss on extinguishment booked
once, and expensed rather than allocated, so goodwill does not move. Where the
facility is cheaper than the debt it replaces, the check says how many years the
saving takes to earn the premium back.

**Each side's convertible notes are priced on a strike read for that side.** A
conversion price comes from one company's notes footnote, and
`convertibles.conversion_price` does not say which company's, so a merger
applies it to neither. `merger.acquirer_conversion_price` and
`merger.target_conversion_price` carry each side's own. The target's is tested
at the offer, not the market price: notes the offer converts leave net debt,
and where diluted WASO left their shares out as antidilutive, the price buys
them. A side with no strike of its own is left to the treatment, which under
`auto` carries its notes as debt, and a note names the setting that would price
them.

**Notes the offer converts stop charging interest at close.** The target's
filed net income paid their interest, and the combined company never pays it
again, so the walk adds it back after tax and the pro forma takes it out of the
non-operating line. Leaving it in would charge the combined company for
interest on notes that no longer exist.

`merger.target_convertible_interest_rate` sets the amount: the notes' effective
rate from their footnote, the coupon plus the issuance costs amortised through
interest expense. It is capped at the interest expense the target filed, since
the walk starts from filed earnings that never paid more. Unset, the amount is
the notes' part of the filed interest expense, pro rata to the target's
borrowings, as for borrowings repaid at close. That is all of it where the
notes are the only borrowings, as Zscaler's are, and too much where they sit
beside dearer debt, because a convertible's coupon is usually the lowest rate
its issuer pays. With the rate set and borrowings repaid as well, the repaid
borrowings carry their pro rata share of what the notes leave, so the two
add-backs never pass what the target filed. A target that files no interest
expense, or only net interest, has no part to take, and without the rate a note
says none comes back.

**Percentage accretion is withheld when the base will not support it.** The
convention is to quote accretion as a percentage of standalone EPS, and that
percentage fails in two directions. A negative base inverts the sign, so a deal
that improves a loss prints as dilution. A base near zero explodes the ratio:
CrowdStrike's TTM diluted EPS of about four cents turns four cents of dilution
into minus one hundred percent, which describes the denominator rather than the
transaction. Below a ten-cent floor the engine reports cents per share only and
says why.

**Breakeven synergies are solved, not searched.** With `S` the run-rate pre-tax
synergy, `phi` the phase-in, `t` the tax rate, `N_pf` pro forma shares and `D` the
sum of after-tax funding charges:

```
EPS_standalone * N_pf = NI_acq + NI_tgt + S * phi * (1 - t) - D
S = [EPS_standalone * N_pf - (NI_acq + NI_tgt - D)] / (1 - t) / phi
```

`N_pf` does not depend on `S`, so this is exact and needs no iteration.

`NI` is each side's income to common (§2.4). A target's preferred stock is assumed
with its debt, so its dividends still come out ahead of the acquirer's holders.

**Contribution analysis** compares each side's share of combined revenue, EBITDA,
EBIT and net income against pro forma ownership, to show whether the target's
owners receive more of the combined company than the earnings they bring.
Percentages are withheld where either side is negative: dividing by a combined
figure that a loss has pulled toward zero produces shares above 100% on one side
and below zero on the other, and ranks the larger loss as the larger contributor.

### 8.1 The rule of thumb

A deal is accretive when what you buy yields more than what you pay with. What
you buy is always the target's earnings yield at the offer price. What you pay
with depends on the currency:

- **Stock.** The currency costs the acquirer's own earnings yield, `1 / P/E`,
  because every share printed hands a claim on those earnings to someone new. So
  the deal is accretive when the acquirer's P/E exceeds the P/E it is paying.
  Note the direction: a high-multiple acquirer has a *low* earnings yield, which
  is exactly why its paper is cheap currency. Reading the comparison backwards
  inverts the answer on every deal, and it is the commonest error in this
  calculation.
- **Cash.** The currency costs the after-tax coupon on new debt, or the after-tax
  yield surrendered on balance-sheet cash. Accretive when the target's yield at
  the offer exceeds it.

Both are computed, blended at the actual mix, and compared against the full
calculation. Where they disagree the difference is synergies and financing
charges, which is precisely what the rule leaves out. The rule is undefined when
either side loses money, and the engine says so rather than printing a negative
earnings yield.

### 8.2 Purchase accounting

Purchase accounting enters through two switches, and the two are not the same
thing. `merger.include_intangible_amortization` adds a step-up amortisation charge to
the year-one walk and does nothing else: no goodwill, no deferred tax, no balance
sheet. It is off by default, on the reasoning that the charge is a non-cash
artefact of the transaction and the street quotes cash EPS.
`merger.purchase_accounting.enabled` is the full exercise, and is also off by
default. Switched on it builds the opening balance sheet and rolls the combined
company forward, adding a result rather than restating the year-one screen.

A reviewer should start with the pieces most often got wrong, the goodwill plug, the
amortisation split, the missing tax basis and what becomes of deferred revenue, and
then read how the years after close are built.

**Goodwill is a plug, and the deferred tax liability makes it bigger.** The
excess of the equity purchase price over the book equity acquired is allocated
first to identifiable intangibles, at the configured share, and whatever is left
is goodwill. A stock deal is tax free to the seller and carries over the seller's
tax basis, so the write-up exists for book and not for tax. That temporary
difference is a liability assumed at close:

```
DTL      = intangible write-up * tax rate
goodwill = excess - intangibles + DTL
```

The plus sign is the part people get backwards. Goodwill is consideration less
the fair value of net assets acquired, and the DTL is a liability inside those
net assets, so booking it takes net assets down and pushes goodwill up. On a
$3,250mm equity purchase price against $600mm of book equity, with 40% of the
$2,650mm excess allocated to intangibles at a 24% rate: $1,060mm of intangibles,
a $254.4mm deferred tax liability and $1,844.4mm of goodwill. Book equity plus
intangibles plus goodwill less the DTL is $3,250mm exactly, and nothing else
balances. Omit the liability and goodwill is short by that $254.4mm, a quarter of
the write-up, and the opening balance sheet does not reconcile.

**Goodwill is not amortised, intangibles are.** ASC 350 stopped goodwill
amortisation in 2001 and replaced it with impairment testing, so no part of that
$1,844.4mm touches EPS until the day it is written down, all at once. The
identifiable intangibles, acquired technology and customer relationships, are
amortised over their useful lives and hit EPS every quarter.

The DTL unwinds as the intangible amortises, which produces a deferred tax
benefit, so GAAP tax expense looks normal and the book charge is the usual
`amortisation * (1 - t)`. Cash tax, though, is not reduced at all, because
there was never any tax basis to amortise, and free cash flow therefore gets
back only `(1 - t)` of the charge and not the whole of it. Adding back the full
amortisation overstates cash generation by the tax on it, and with it how fast
the acquisition debt is repaid.

**Deferred revenue comes over whole.** An acquirer used to remeasure it at fair
value, the cost of delivering the service plus a normal margin rather than the amount
billed, and the difference was revenue the target would have recognised and the
combined company never did. For a subscription business carrying a year of billings
in it that was a visible hole in year one, and the reason software deals looked worse
in the first year than the run rate said they should. ASU 2021-08 ended it for
fiscal years beginning after 15 December 2022. The acquirer now measures contract
liabilities under ASC 606, as if it had signed the contracts itself, which as a rule
leaves the target's balance where it was. Nothing is written down by default. For a
deal from before then, `merger.purchase_accounting.deferred_revenue_haircut` is the
share of the balance lost, and it is charged against year-one revenue. It is shown as
a memo rather than inside the allocation, because a full fair value exercise would add
it to identifiable net assets and take the same amount back out of goodwill, which
nets to nothing for EPS.

The balance is the current and the non-current part, or the one total a filer gives
in place of both, as Meta does with 1,160mm at 30 June 2026. A part comes first where
one is filed, because the total can hold more than deferred revenue: Airbnb's 12,224mm
is the money it holds for its customers.

**The roll-forward and the sweep.** Year one covers the same trailing twelve
months as the screen above, so the two are directly comparable and the gap
between them is exactly the purchase accounting. Revenue then compounds at
`dcf.revenue_growth_start`, margins and capital intensity are held where the
trailing twelve months put them, and a configured share of free cash flow repays
the acquisition facility at the end of each year, with the next year's interest
charged on what is left. Interest is charged on the balance at the **start** of
the year: sweeping out of cash the year has not generated yet would credit the
deal with a repayment before the money arrives.

Free cash flow is struck on the tax actually paid, not on the book charge EPS
carries. Taxable income adds back the step-up amortisation, which a stock deal
never deducts, and a pro forma loss pays nothing and is carried forward to
shelter later years up to `dcf.nol.annual_limitation_pct`, by the DCF's own rule
(§6.2). EPS keeps the book charge, which books a benefit on the loss as GAAP does
where the deferred tax asset is expected to be realised, and the checks say that
none of it is cash. Datadog buying MongoDB on the fixtures books $671mm of that
benefit a year against a $2,796mm pre-tax loss and pays no tax at all. Working
capital is held at the share of revenue the two balance sheets carry together,
with current debt and leases taken out, and its change comes out of the cash
flow: minus 10.7% for that pair, so year two's growth releases about $144mm.
Where either balance cannot be read, working capital does not move, and the
note names the company.

**The companies' own carryforwards.** `purchase_accounting.acquirer_carryforward`
and `target_carryforward` seed the sweep's carryforward with the federal balances
at close, which the tax footnotes carry as prose more often than as a usable tag
(§6.2). The acquirer has no ownership change, so its balance shelters the combined
company's taxable income uncapped, up to the annual limitation. The deal is the
target's change, so its balance goes into the capped pool of the DCF's section 382
rule (§6.2): used first, being the older loss, and no faster than the equity
purchase price times `long_term_tax_exempt_rate`, with any cap a year leaves
unused carried to the next. A target balance without the rate is refused, since
it would come out uncapped. In the opening balance sheet the target's balance is
an identifiable asset acquired, booked as a deferred tax asset at the rate on the
whole balance, because section 382 slows its use without shrinking it, and
goodwill falls by as much; under a zero cap it is never used and nothing is
booked. On the hand-computed deal a $2,000mm target balance at a 3.4% rate
releases $110.5mm a year against the $3,250mm price, and books a $480mm asset that
comes out of goodwill. Year one's EPS does not move, since using a balance already
on the books changes the tax paid and not the tax charged; later years' rises as
the cash saved repays the facility sooner.

**The cost to achieve.** Synergies are not free. `synergies.cost_to_achieve` is
the one-time pre-tax cost of reaching them, severance, systems, facilities and
retention, spread evenly over `cost_to_achieve_years` from year one. In the
roll-forward it is an operating expense: it comes out of EBITDA and pre-tax
income, is deducted for cash tax, and comes out of the sweep after the tax it
saves. The year-one screen leaves it out, as it leaves out the deal fees, because
the screen quotes run-rate EPS and a cost spent once would understate what the
deal leaves behind; a note says so. The checks state it as a multiple of a year
of run-rate synergies and the year the synergies credited have paid it back, or
how much is still ahead of them at the horizon. Leverage is quoted on EBITDA
before it, as a credit agreement adds back one-time integration cost. On
the hand-computed deal, which is accretive from year one, a $1,000mm year-one
cost turns year one dilutive and accretion returns in year two. A cost spread
past the horizon is only partly charged, and the note gives the rest.

What either company's net income owes ahead of its common holders is held flat and
taken out of EPS in every year, for the combined company and for the acquirer alone.
It stays in the cash flow, which is struck before dividends of any kind.

A deal that crosses from dilution to accretion has the move broken into its
parts, per share after tax: the charges that ended, the synergies that reached
their run rate, the interest the sweep saved, and what growth is worth to the
combined company beyond what it is worth to the acquirer alone. A deal still
dilutive at the horizon is quoted with and without the intangible amortisation,
and a crossover any later is left as an assumption.

Book equity acquired is the common equity on the target's balance sheet less the
goodwill in it. That goodwill is what was left over in deals of the target's own,
74,682mm of Disney's 110,032mm, and the acquirer books its own in place of it. Any
other intangibles stay at their carrying amount, because the D&A held flat in the
roll-forward goes on charging for them, and what the deal creates is a write-up on
top. Minority interest and preferred stock come out of equity first where they stand
inside it (§4.4). Convertible notes the offer converts go back in, since the price
paid already buys their shares. Built up instead from working capital, investments
and debt, the figure would leave out property, films, licences and spectrum: Verizon's
would be -163,074mm, where its balance sheet has 73,256mm. A price at or below book
equity is treated as a bargain purchase under ASC 805, with the difference flagged
and kept out of the pro forma rather than carried as negative goodwill.

### 8.3 What is still not modelled

No revenue build and no margin path: the top line compounds at one rate and every
margin is held at its trailing twelve month level, which is generous to an
acquirer buying a faster-growing, lower-margin target. The companies' opening
carryforwards come from the assumptions file rather than the filings, and nothing
tests the deferred tax asset on the target's for a valuation allowance, nor the
benefit EPS books on a pro forma loss; the sweep counts none of that benefit. The
parts of section 382 beyond the annual cap, such as the built-in gains that raise
it, are not modelled here either. The cost to achieve the synergies is one
number spread evenly, not a schedule of severance, systems and retention, and
nothing ties its size to the synergies it buys. Refinancing the target's
borrowings is all or nothing, at one premium: a covenant that forces out one
tranche and not another, or a make-whole that differs by note, is not read from
the filings. No share buyback. No second bid.

Left at its default the module stops before all of this, and the year-one screen
is exactly what it says it is: two sets of trailing twelve month figures, telling
you the shape of a deal and roughly what it costs. Purchase accounting turns it
into a three-year model of a combined company. Neither is a merger model, and no
one should take a bid to a board on either.

---

## 9. Point-in-time valuation

### 9.1 Lookahead is the only thing that matters

A valuation struck at a past date, or a model trained on past filings, is only
worth anything if it used what was knowable then. One that reads today's
restated financials into a 2025 valuation will look brilliant and mean nothing,
and the peer encoder's feature panel is built at six past dates, so the rule
binds it as much as any single valuation.

Datadog makes it concrete. Valued as of 1 March 2026, the latest statements on
file end 31 December 2025 and show a $44mm operating loss on $3,427mm of revenue.
Run with full knowledge, the same company shows the twelve months to 30 June
2026, a $16mm operating profit on $3,967mm. Those are different companies to a
model, and the second one did not exist on 1 March 2026.

### 9.2 The separation is structural, and it is proved afterwards

`knowledge_date` runs through the whole data layer. `CompanyFacts` and the EDGAR
client discard every fact filed after it, including restatements, later
comparatives and split adjustments; the filing picker reaches for the periodic
report that was current then rather than the newest on file; `MarketData` stops
the price series at that date. `--as-of` on every command sets it, so any
valuation can be struck at a past date.

The result is then proved rather than asserted. Every line item carries the
filing date behind it (§2.7), and `financials.assert_no_lookahead` walks the
provenance of every feature-panel row afterwards to confirm that nothing reaching
it was filed after its date. The test is the filing date, not the period end: a fiscal year ending 31
December is not knowable on 2 January, it becomes knowable when the 10-K is filed
in February. A client built without a knowledge date, a cached payload reused
from a later run, a fixture loaded by the wrong helper: all three pass every
configuration check and all three are caught here. A leak stops the build rather
than being recorded against one row, because it invalidates the panel rather
than costing one row of it.

## 10. Segments and the sum of the parts

A conglomerate valued on its consolidated margin is being valued as an average
of businesses that trade at different multiples. The sum of the parts values
each reported segment on its own multiple instead, and it starts from segment
economics that `companyfacts` does not publish.

### 10.1 Segment economics, and the double-counting trap

Segment detail is tagged under `StatementBusinessSegmentsAxis` and is invisible
to `companyfacts`, which publishes undimensioned facts only (§2.6). It is read
out of the instance document instead.

Disney's fiscal 2025 is why it matters. Experiences earns a 27.6% operating
margin against 11.0% in Entertainment, and the 18.6% company average describes
neither. A single EV/EBITDA struck on that average prices a theme park like a
streaming service.

**The reconciliation is the control.** Segment revenue must sum to consolidated
revenue, over the same period and from the same concept. Where it does not, the
gap is a named residual rather than something spread quietly across the
segments. Disney's three segments sum to 96,294 against consolidated revenue of
94,425, and the 1,869 difference is the intersegment revenue the filer
eliminates. The stronger control is whether the residual is *explained*: it is
matched against the reconciling items the filer actually tags, on magnitude
rather than sign, because filers write intersegment revenue both ways. A gap
the filer's own line explains closes the table at any size: Disney's fiscal 2022
eliminations are 2.66% of revenue, and no segment is missing. A gap that matches
nothing disclosed means a member was missed, and past 2% of revenue the table
does not foot. Coverage is measured after the eliminations, so Disney's three
segments are 100.0% of the company rather than 102.0%.

Disney tags Entertainment revenue once whole at 42,466, again split across
three geographies, and again third-party against intersegment on the product
axis: **filers tag the same dollar several times over, on different cuts**, and
summing everything under the segment axis counts the same revenue three times.
Any segment fact carrying a second slicing axis is a cell of a matrix rather than
the segment's total, so it is left out of the table. `ConsolidationItemsAxis` is
treated as a qualifier rather than a slice, because Verizon and Nvidia set
`OperatingSegmentsMember` on it beside each segment's own whole figure.

The smaller rules were each written against a real failure in the same filing.
Periods never mix: flows come from one annual duration and assets from the
instant at that same period end. A figure tagged only across two axes is left
blank with the reason rather than summed back up, which is how Experiences
capital expenditure is handled. And segment assets absent is a disclosure fact
rather than a zero, because ASC 280 requires them only where the chief operating
decision maker reviews them.

The undimensioned `OperatingIncomeLoss` inside a segment note is often *total
segment operating income* rather than GAAP operating income, and that one trap
decides a margin. Disney's income statement carries no operating-income subtotal
at all, so the 17,551 sitting undimensioned is the segment sum, and reading it
as the consolidated figure understates corporate cost by the whole of it. The
statement reader builds that year's EBIT from pre-tax income instead, at 13,013
(section 2.3).

### 10.2 Sum of the parts

Disney is three businesses, Entertainment, Sports and Experiences, that trade on
three different multiples, and a sum of the parts values it better than any single
multiple can.

**The multiple is an argument, not a number.** Each segment is valued on a
`(metric, multiple, source)` triple supplied by the caller, and the source
sentence travels all the way to the printed row. There is no default multiple: a
peer set for cable has no business living in a config file shared with a
software DCF. A multiple with a blank source is refused, and so is a segment
with no multiple at all, because dropping a segment from the sum values that
business at zero without anyone deciding to.

**What investees earn is not the segment's to multiply.** Disney puts its share
of what companies it holds stakes in earn inside segment operating income: 439mm
of Entertainment's 4,674mm in fiscal 2025 and 67mm of Sports's 2,882mm, tagged by
segment under `IncomeLossFromEquityMethodInvestments`. A multiple of the business
does not value a stake in another company, so that income comes out of EBIT, and
out of an EBITDA built from it, before the multiple is applied, and a note gives
the amounts. At 9x and 7x it takes 4,420mm off Disney's parts. The stakes count
once, in the 8,097mm of long-term investments added on the way to equity (§4.5).

**Corporate cost is where most sum-of-the-parts analyses go wrong.** Segment
operating income under ASC 280 is struck *before* unallocated corporate expense,
so adding the segments up and stopping values the holding company's own overhead
at zero. It is capitalised as a negative and subtracted. Absent a multiple from
the caller it is capitalised at the enterprise-value-weighted average of the
segment *earnings* multiples, because the overhead is an earnings charge on the
businesses it supports and averaging an EV/Revenue against an EV/EBITDA would
average different denominators. Where no segment carries an earnings multiple
there is nothing to average and the engine asks for one rather than inventing
it. Where no corporate cost is supplied at all the total still prints and the
flags say it is overstated.

**The conglomerate discount defaults to zero, and both camps appear in the notes
on every run.** The diversification literature, Lang and Stulz through Berger
and Ofek, finds something like 5 to 15 percent. Against that, a discount assumed
rather than observed is a fudge factor that can be tuned until the sum of the
parts agrees with whatever answer was wanted. Where it is set it applies to the
enterprise value *after* the corporate deduction, and the note says why that is
still not clean: those studies measured market value against segment sums that
mostly did not deduct capitalised overhead, so part of the same cost is charged
twice.

**Loss-making segments.** Negative EBITDA times a positive multiple claims the
business is a liability, which is almost never true of something that can be
closed or sold. The default refuses with `NotMeaningfulError`; the caller values
the segment on revenue instead, or asks explicitly for nil, and nil is recorded
on the row as an assumption rather than a measurement.

The sum-of-the-parts enterprise value is reported against the priced bridge in
dollars, in percent and per share, because the gap between the two is the
point of the exercise. The equity walk is the engine's own, so a
sum-of-the-parts price per share and a DCF price per share are reconcilable
rather than merely similar. A gap wider than 25% is
flagged as a probable wrong multiple or a missing corporate line *before* it is
read as a mispricing.

What it does not do is listed rather than glossed. Segment profit is not
reconciled down to consolidated operating income, so a corporate cost that does
not actually close the footnote reconciliation is accepted as given. Nothing
checks that the segment period matches the consolidated period. There is no tax
leakage on a break-up, which is often what kills the pitch. And segment values
are struck after rent, because no segment carries an allocated lease liability.
Under the lease-inclusive bridge convention (§4.1) the parts are therefore set
against the enterprise value before leases and walked to equity without the
lease liability, as the DCF is, rather than charging the rent twice, and a note
says so.

## 11. What the peer encoder is allowed to learn from

Everything below this line is fitted rather than assumed, and the engine's
cardinal rule does not relax for it. A model that cannot be traced back to
filings does not get printed next to numbers that can. Three things make that
possible and they are defined once, in `ml.protocol`, so that the encoder cannot
skip one: a computed baseline, a model card, and a knowledge date on every
observation.

The order of this section and the next is deliberate. What the labels are decides
what a score can mean, and how the score was computed decides whether to believe
it. Both come before any result.

### 11.1 Where the labels come from, and why that is the whole idea

**The weakest thing a learned peer model can be built on is the author's own
opinion of which companies are comparable.** Hand-label a few thousand pairs, fit
a model, backtest it against the same labels, and the result is a restatement of
the prior with a confidence interval attached. The backtest is a tautology: it
measures how well the model reproduces the person who wrote it. A high score
there is evidence of nothing except that the fitting worked.

So the labels here are taken out of the filings. A registrant's DEF 14A proxy
discloses the companies its compensation committee benchmarked pay against,
chosen by an independent consultant under stated revenue and market
capitalisation bands. That is a **dated, auditable assertion of comparability by
people with something to lose from getting it wrong**, and it is the only peer set
in the public record that carries a date.

A pair `(filer, peer, fiscal_year)` means exactly one thing: the filer told the
SEC that its board used that peer when setting pay for that fiscal year.
Nothing more.

It does not mean the two trade on the same multiple. A compensation peer group
is selected partly for competition for
executive talent, so it skews toward companies of similar size and toward the
filer's own labour market rather than toward its product market. That is not a
defect to be corrected away; it is the price of having a label with a date on it,
and it shows up in the output. Apple's and Comcast's disclosed tables contain
Johnson and Johnson, Merck, Procter and Gamble and Honeywell. Any model fitted on
these labels inherits that, and it is on the model card rather than buried here.
The selection criteria the proxy states are captured and carried alongside every
group, on the reasoning that a reader who knows the bands knows what the label is
worth.

**The parse is fiddly and the failures are silent, which is why it is documented
at length.** The rendered proxy is HTML and the peer list is a table. Stripping
markup joins the cells with no separator, so the list arrives as one run of proper
nouns:

```
AtlassianHubSpotThe Trade DeskCloudflareMongoDBVeeva SystemsCrowdStrike...
```

The obvious approach lowercases the blob, strips corporate suffix words and runs
a greedy dictionary match. It produces confident garbage, in two distinct ways.

*The stranded suffix.* Stripping suffixes from the whole blob at once lets a
suffix word from one name bridge into the next, and the leftover letters spell
other companies. `Veeva Systems` followed by `CrowdStrike` leaves the unconsumed
word `systems`, inside which `stem` is a real ticker. Three rules kill it: a match
may only begin where a name can begin, which is a capital letter or a delimiter,
and `stem` begins at the lowercase `t` inside `Systems`; every candidate span is
looked up both as written and suffix-stripped, so `Veeva Systems` matches its
registrant across the full length instead of leaving a tail; and the longest match
at a boundary wins.

*The bridge that resolves*, which is worse, because it produces a confident wrong
reading rather than a failure. `NV` and `SA` open NVIDIA and SAP SE and are
themselves corporate suffix words, so `Netflix, Inc.NV` normalises to `netflix`
and matches Netflix across fifteen characters where the correct read matches
thirteen. Longest-match prefers it and eats the first two letters of the next
company. Nothing looks wrong afterwards: every ticker returned is real and only
the count is quietly short. The resolution is that a longer span landing on the
same registrant earned nothing by being longer, so the shorter reading is taken,
but only when a registrant actually starts at the seam that opens. That condition
is what stops `Veeva Systems` from shrinking to `Veeva`.

**Ambiguity is never guessed.** Roughly eight thousand registrant names normalise
into a space where collisions happen. A colliding span prefers a candidate already
named elsewhere in the same proxy, then one inside the universe being collected,
and a tie that survives both is recorded as unresolved with both candidates named.
A missing label costs one training row. A wrong one teaches the model a
relationship nobody asserted.

**A group that is not the right shape is not a small group.** Confidence is the
share of spans that resolved, and it is zeroed when the count falls outside 8 to
30 names. Consultants build these tables to give a defensible median, which needs
enough names to be stable and few enough to stay comparable. A parse returning
three names or eighty has found a fragment or run past the end of the table.
Those groups are returned for audit and never become training pairs.

**A pair runs from the filer to a company it named, and carries the year it did
so,** so that a walk-forward split can respect point in time: training on the
union across years would let a 2025 relationship justify a 2021 ranking. Nothing
in the module is random, every tie is broken by a stated rule, and every list is
sorted, so three separate processes produce a byte-identical digest.

Measuring the yield surfaced two silent defects, each of which had been quietly
costing labels for as long as the parser had existed.

*A symbol tie-break was handing labels to debentures.* Choosing "shortest symbol,
then alphabetical" among the symbols of one CIK rests on the belief that two
symbols on one CIK are two share classes. They are often not. Comcast files its
common stock and an exchangeable debenture under one CIK, both titled
`COMCAST CORP`, and the shorter symbol is the debenture. Every proxy naming
Comcast therefore produced a label pointing at a debt security, and because no
equity universe contains it the pair was then dropped as a peer outside the
universe. One of the largest filers in the sector disappeared from the training
set and nothing said so. Prudential and DTE Energy lost their common stock the
same way. Measured across the live ticker file, the rule disagreed with the
Commission's own listing order for **224 of the 1,441 registrants carrying more
than one symbol**. The Commission lists the primary symbol first, and that is now
what is taken. The cost is that Alphabet resolves to one arbitrary class rather
than the other, which was always arbitrary; what changed materially is the
debenture case, and Comcast now resolves in 21 groups.

*The state of incorporation was being read as part of the name.* The Commission
appends it to a registrant's title: `APPLIED MATERIALS INC /DE`, `QUALCOMM INC/DE`,
`CORNING INC /NY`. 291 of 10,407 titles carry one. Tokenising the marker produced
a trailing `de`, the suffix stripper stopped on it before reaching `inc`, and the
core form came out as something the proxy's "Applied Materials" can never meet. It
cannot be fixed by adding `de` to the suffix list, because those are ordinary word
fragments and stripping them would eat the tail of a real name; the marker is
removed by its slash, at the end of the string, and nowhere else. Measured cost:
**121 of the 1,205 unresolved spans**, across 27 names. Applied Materials went from
0 namings to 44, Qualcomm from 0 to 66, Corning from 0 to 32.

Both bugs carry a regression test that fails before the fix and passes after, and
the parser version is bumped so cached parses are re-read rather than trusted.

**The yield, measured rather than extrapolated.** Across the 110-name seed
universe: **319 usable groups from 75 filers, which make 4,715 year-stamped pairs**.
Thirty-five of the 110 yield nothing at all, either because they file no
compensation peer table or because the parse cannot find one. Of those pairs,
**2,517 survive** the requirement that both legs carry a feature row and a business
description at the pair's own panel date. That last number, not the first, is what a
model actually trains on, and the gap between them is the honest size of the label
set.

**The largest loss in the label pipeline is survivorship, and it happens one step
earlier than anyone looks for it.** Measured directly: *zero* named peers are
missing from the SEC ticker file. Not one. The reason is that resolution runs
against a snapshot of currently registered filers, so a deregistered company
cannot be resolved at all and never becomes a named peer. It lands in the
unresolved list instead. Reading that list is reading the 2021 to 2026 technology
M&A wave:

```
Splunk 51, Juniper Networks 28, Coupa Software 17, Electronic Arts 15,
Maxim Integrated 12, Xilinx 11, Activision Blizzard 10, Zendesk 10,
VMware 8, Slack 8, Citrix 7, Alteryx 7
```

Every one acquired or taken private inside the sample. **18.4% of all disclosed
peer spans cannot be resolved to a ticker**, and after the two fixes above the
residue is dominated by exactly this. The module's refusal to guess is what makes
the loss auditable instead of silent.

**A review of the committed labels on 28 November 2026 found a third defect, and
this one had reached the model.** A peer whose whole name is missing from the
ticker file of the retrieval date, because the company merged, was renamed or is
simply not listed there, fails to resolve, and the segmenter used to keep the
longest piece of the name that did resolve. Suffix stripping makes short generic
pieces into registrants. `Paramount Global` and `J2 Global` gave `Global`, which
is all that is left of GLOBAL TECHNOLOGIES LTD, an over-the-counter shell;
`AvalonBay Communities` gave `Avalon`, a waste-services company;
`IAC/InterActiveCorp` gave `Inter`, a Brazilian bank; and American Tower's running
page header, `COMPENSATION AND OTHER INFORMATION CONCERNING`, gave Ormat
Technologies and On Holding out of its last two words. Measured cost: **51
committed labels on ten tickers**, each shown by the unresolved remainder its
parse recorded beside it. Five of the ten entered the panel only because those
labels named them often enough to widen the universe, and three of the five, GTLL,
AWX and ORA, were encodable, so they were ranked, scored as answers and trained on
in 13 pairs.

Three rules refuse all ten. A capitalised word joined by a single space to an
unread one is the rest of that name, because joined table cells carry no space
between companies. A name may not end inside a word when what it leaves behind is
the rest of a line the filing gave to one entry, or finishes in a corporate suffix
of its own, as `ActiveCorp` does. And inside a word set in capitals a capital is
not a place a name can start. The proxies are no longer cached, so the committed
groups were corrected by hand to what the fixed parser reads, the five companies
left the panel and the corpus, and the file records the correction. The same
review corrected two fiscal years the introducing phrase had misread: the 2026
proxies of Comcast and Motorola Solutions list their 2025 groups, which the parser
stamped 2024, and with Comcast's corrected, the fiscal 2024 group of its 2025
proxy, which the misdated one had displaced, is restored. The unresolved counts in
the paragraph above were taken before the third fix, which would add Paramount
Global and AvalonBay Communities to that list, the second of them not acquired but
absent from the ticker file of the retrieval date; the yield figures before it are
on the corrected labels.

A second pass the same day closed the three misreads those rules did not reach,
eight labels on three tickers. None was in the universe, so they had cost only the census of named peers. A
name's first word is not read on its own when the registrant reached it only by
losing words that describe it and the disclosed name goes on with a different word
of its own: Frontier Communications is not FRONTIER GROUP HOLDINGS, the airline,
while Sinclair Broadcast Group is still Sinclair, Inc. A word that runs on into
"peer group" opens a heading, which is how SENIOR EXECUTIVE PEER GROUP had become
Senior plc in four of Expedia's groups. And the seam that lets "eBay" follow
"Adobe" is a seam only where a name starts on it, which is what had cut
NortonLifeLock into Lifeloc Technologies. The fiscal-year rule changed with them.
A date ("selected in January 2022") no longer sets the year a group served, a year
introduced as the one the group is for ("For 2025") wins over the year of a group
the list was carried over from, and a year heading counts only where it starts a
heading. That reproduces the Motorola correction from the proxy's own words; the
other committed years were read by the old rule and stay as recorded, because the
proxies cannot be read again. Expedia's fiscal 2022 group fell to seven peers
without its heading and left the labels, taking one scored proxy with it.
The two corrections together moved the headline NDCG@10 from 0.5407 to 0.5245,
and most of that is the refit rather than the labels: section 13 shows how far
the headline moves across training seeds.

### 11.2 The feature panel, and the three ways point in time is enforced

Fifty features per company per date, all of them ratios, growth rates or explicit
log-scale size terms, grouped so that an ablation can report by block: scale,
growth, margin, efficiency, capital, returns, market and quality. **A model given
raw revenue learns that large companies are large**, which is why nothing enters
in levels except a log.

The column list is a contract between the arithmetic and the declaration: what
was computed is compared against it, and the builder raises rather than
returning a row of a different width, so a feature added to the arithmetic and
not to the declaration cannot silently change every design matrix downstream.

Point in time is enforced three ways rather than assumed: the builder refuses a
client with no knowledge date, it refuses a price series built past the row
date, and the filing date behind *every figure that actually reached the row*
is then walked, through the statements' own provenance (§2.7), the trailing
twelve month resolutions made at earlier anchors for growth and margin change,
and the last close on the price series. The test that matters seeds a fact set claiming a
knowledge date it does not honour. It passes every configuration check, produces
entirely ordinary-looking statements, and is caught only by the provenance walk.
That is the case the walk exists for.

**The reporting lag falls out of the construction rather than from a rule.** A row
dated 15 January 2025 for Datadog, a calendar-year filer, anchors on September
2024 and carries 2,536mm of trailing revenue. By 3 March the annual report is on
file and the same row anchors on December and carries 2,684mm. Both are pinned in
tests, so the lag is a different figure and not merely a different label.

**Missing is not zero, and not meaningful is not missing.** A missing gross margin
filled with zero tells the model the company broke even, which is a specific claim
and usually a false one. Missing values stay missing, the names go into a list,
and a missing-share indicator per group is emitted beside the design matrix, so a
consumer decides what to do and has to say so. Separately, a ratio whose
denominator has the wrong sign is kept apart from a figure that was never
reported: net debt over a negative EBITDA is a negative multiple that sorts to the
conservative end of the column and means the opposite, so it comes back absent
with the reason, in the same spirit as the NM the comp tables print. Winsorization
is the answer to a denominator that is small, never to one whose sign has flipped.

**A change is struck on one measure in both years.** Last year's D&A is read under the
tag this year's came from, its EBIT by the route this year's took, and its deferred
revenue on the lines filed this year alone. Electronic Arts tags two current balances
of it, 70mm and 1,498mm in September 2023 and only the second a year later, and growth
from the first to the second was 2,007%. A line that is no longer tagged has not fallen
by 100% either, so AppLovin's growth in deferred revenue is absent in 2026.

**Winsorization is cross-sectional at each date**, at the 1st and 99th percentiles,
and every value moved is counted by feature and by date. Pooling across dates would
set the bound from the level of whichever era dominates the sample, and a 2021
software cross-section and a 2026 one are not the same distribution. Below twenty
names a 1st percentile falls between the first and second order statistics and the
operation degenerates into pulling the single extreme to its neighbour, so it is
skipped and the skip is reported rather than performed quietly.

**Standardisation will not run without being told which rows to fit on.** Fitting
on the full panel and splitting afterwards moves the test period's mean and
dispersion into the transform, and the resulting out-of-sample score is better
than the model deserves by an amount nobody can estimate afterwards. The leak test
puts ordinary values in the training period and values three orders of magnitude
larger after it, and checks the fitted mean is 2.5 rather than 501. A column with
no variation across the fit rows is centred and left at unit scale, so the
transform stays exactly invertible: dividing by zero would put infinities in the
design matrix and dividing by an epsilon would put 1e15 there.

**A company that cannot be built at a date is a failed row carrying the reason**,
never dropped and never filled in. A lookahead error is *not* caught there, because
it says the panel is not evidence rather than costing one row of it.

### 11.3 The text tower: Item 1, not the 10-K

**The document is Item 1.** Datadog's annual report is 405,446 characters and its
Item 1 is 38,928 of them. The rest is risk factors, financial statements and
exhibits written to a template every filer in the country shares, so a term
frequency model over all of it measures securities counsel rather than the
business.

Splitting a 10-K into its Items is harder than it sounds and both obvious fixes
fail on the same filing. Every 10-K names each Item twice, once in the contents
table and once at the section, so a first-match split returns a list of section
names and page numbers as the entire business description, and nothing downstream
notices because a list of section names is still text. Taking the last occurrence
instead fails because a 10-K cross-references itself: in Datadog's filing the
final "Item 1. Business" sits at character 85,583, inside the risk factors, in the
sentence "described under Part I - Item 1. Business in this Annual Report".
Last-match hands back the back half of the document.

The splitter's rules were measured on six real 10-Ks rather than assumed, and
each earns its place against a specific failure. **Page numbers,
not density**: a contents entry ends in a page number and a section ends in a
sentence. Clustering alone is not enough and that is not theoretical, because the
Items at the back of a 10-K that answer by incorporating the proxy sit a median of
159 to 205 characters apart, inside any window wide enough to catch a contents
table. **Sentence boundary**: a real header is preceded by a full stop, a closing
bracket or a page number once the part label and the repeated running head are set
aside, where a cross-reference is preceded by a lowercase word, a comma, a dash or
an opening quote. One test rejects all eight of Datadog's self-references while
accepting all twenty-three of its real headers. **Order**: Items run in the
sequence Regulation S-K prescribes, so the scan walks that sequence and a
reference pointing forward cannot claim a section the scan has not reached.

**The company's own name is the leak.** Left in, the highest weighted term in a
document is the filer's own name, the nearest neighbour of any company becomes
whoever happens to mention it, and similarity collapses into a lookup that scores
well and is worthless for the question being asked. Names and tickers are
therefore stripped from their own documents. That first requires un-gluing words
that markup stripping ran together, because a name with no word boundary in front
of it survives every attempt to match it: Datadog's Item 1 opens as one run of
characters. Generic industry words inside a registered name are kept on purpose,
since removing "Communications" from Verizon and leaving it in T-Mobile would
manufacture the very difference the step exists to prevent.

**A zero vector is never returned.** A document sharing no vocabulary with the
corpus raises rather than scoring cosine zero against everything, because zero
reads as "resembles nothing" when the truth is "was not measured".

Testing this module also caught a point-in-time bug whose shape recurs: the
filing index is returned newest first and was truncated at its limit *before* the
as-of filter ran, so reading only the eight most recent 10-Ks made a fold dated
2015 conclude that a filer which has filed every February since 2008 had no 10-K
on record. Nothing about that failure looks like a failure downstream: the company
is simply missing from the corpus, and coverage thins the further back the
evaluation goes, which is the direction that flatters a result.

### 11.4 The fitting primitives, and why they are written out by hand

Layers, losses, Adam and a training loop, in numpy, with analytic gradients and
no framework underneath. Two reasons, the weightier first.

**A gradient a reader can check is worth more beside a valuation than one they
cannot.** The engine's claim is that every number traces to a filing or to a
stated assumption. A model whose fitting procedure cannot be inspected weakens
that claim even when the fit is correct. Here the forward pass and the derivative
of each layer sit twenty lines apart, and a gradient check differences every one
of them against central finite differences. It runs in the suite over every layer
and every loss at a bar of 1e-6, measured errors come in around 1e-9, and two
tests break a backward pass on purpose to show the check would catch it rather
than passing everything put in front of it. That headroom is why the module is
float64 throughout: in single precision the cancellation term of a central
difference alone is about 1e-2 and no useful bar exists.

**The models this dataset justifies are small.** A 462,080 parameter stack over
20,000 rows trains at 0.75 seconds an epoch on an eight-core laptop. Throughput
was never the binding constraint, and buying it with a framework's weight of
dependency would have been paying for the wrong thing.

The two details easiest to get wrong are pinned by tests rather than trusted:
Adam's weight decay is **decoupled**, meaning L2 added into the gradient passes through the
division by the root second moment, so a parameter with a large noisy gradient
decays less than one with a quiet gradient, and how much a weight shrinks ends up
decided by the local shape of the loss surface instead of by the strength that was
asked for. And early stopping restores the **best** epoch rather than the last,
which is asserted bit for bit rather than assumed.

InfoNCE returns gradients with respect to all three of its inputs and the
temperature is documented rather than left as a magic number: low values sharpen
the distribution so the loss is dominated by the closest negative and the model
spends its capacity on hard cases, high values flatten it and it learns coarse
structure and stops. For normalised embeddings 0.05 to 0.1 is the working band,
and a test measures that claim by planting a hard negative and reading off its
share of the negative gradient at two temperatures.

Everything is seeded from `assumptions.ml.random_seed` and two runs at one seed
produce bitwise identical parameters, verified across separate processes as well
as within one.

---

## 12. How the peer encoder is scored

This section is longer than the results it governs, because a score is an
assertion about the future and the only thing standing
behind it is the protocol that produced it.

### 12.1 No result without a baseline, and the baseline is computed

**An NDCG of 0.4 sounds respectable until you learn that naming the most-named
companies for every query scores 0.45**, at which point the model is worse than
doing nothing and should be reported as such. Every `EvalResult` carries the
naive alternative beside the model, names it, and computes `beat_baseline`
rather than asserting it. `verdict()` prints the negative case in words: *the
model does NOT beat the baseline. Use the baseline.*

Where the caller supplies no baseline the harness computes the obvious one and
names it: for a ranking, the expected NDCG of a uniform random ordering. **The
random NDCG is computed in closed form rather than simulated**, so it is exact
and there is no seed to argue about.

A deliberate asymmetry sits inside that choice. A computed baseline that has to peek at the answer
key to exist is named *in sample*, which makes it a harder comparison and
therefore the conservative choice. A baseline that has seen the test window and
still loses is a baseline that lost properly.

The baselines are also chosen to be the ones a reader would actually run instead,
not straw men. The peer encoder is scored against five alternatives, including
the popularity prior, which ranks companies by how often earlier proxies named
them whoever is asking, and plain TF-IDF cosine on the business descriptions,
which is the thing you get for free without any learning at all.

**Fold dispersion is the honest error bar and it is not a significance test.**
`fold_sd` is the standard deviation across whatever `folds` holds, and the result
records which that is. A result that stores per-fold scores has `verdict()`
compare the lift to the dispersion and say *inside* or *outside* the
fold-to-fold noise, because a lift of 0.02 against a fold standard deviation of
0.09 is not a lift. A ranking result stores one score per query instead, where
that comparison would be meaningless: for those,
`verdict()` says in as many words that the spread is across queries, declines the
inside-or-outside judgment, and cites the paired per-query statistic in its
place, since the difference on the same query is the only spread that is an error
bar on the lift. On a handful of folds any of these is an error bar and nothing
more, and the module does not pretend otherwise.

### 12.2 Folds are cut on dates, with an embargo, and never at random

**A random split lets a model train on 2026 and test on 2024**, which is the
cleanest way to manufacture a result nobody can repeat. Every fold trains on
everything up to a cut and tests on the window after it, and the cuts march
forward through the sample.

Blocks are cut on the sorted distinct observation dates rather than on equal
calendar spans, because filings arrive in clusters and equal calendar windows hand
one fold a reporting season and another an empty August.

**The embargo is the detail that separates a real out-of-sample test from a
plausible one.** Where the label is a forward quantity, the label of an
observation dated t is not known until t plus the horizon. Train on an observation
dated one month before the test window opens and its label window overlaps that
test window by eleven months out of twelve, so the model is shown most of the
answer before it is asked the question. The fit looks excellent and the failure is
silent.

Training is therefore cut strictly before the test start less the embargo, and the
rows that fall into the gap are counted on the fold, so an embargo that throws away
a third of the sample is visible as a decision rather than as an absence.

The demonstration is not an argument, it is a measurement. The same prediction
rule is scored twice on identical test windows against a label that is a forward
twelve month average. With the cut sitting against the window it beats a constant
comfortably; with 365 days between them **it loses to the training mean, and
nothing about the model changed**. A parametrised companion shows the error is
between 1.5 and 3 times larger once embargoed on every panel tried, so the effect
is a property of the split rather than one lucky seed.

The peer encoder runs with 365 days, and its embargo exists for a different
reason: a compensation peer group
is known on the day it is filed, so there is
no forward label to overlap. The embargo is there because a filer's next proxy
repeats most of its previous one: without a year of separation the test question
is whether the model can recall a list it was shown eleven months earlier. Even
that is not enough on its own, which is why the encoder additionally reports warm
start and cold start separately (§13).

### 12.3 Everything fitted is fitted inside the fold

The transforms are models too. The TF-IDF vocabulary, the SVD basis, the
feature mean and standard deviation and the imputation value are all *estimated
from data*, and estimating any of them on the full sample leaves no trace
whatsoever in the output while lifting every fold.

So all four are fitted on the training window and applied forward. This is
enforced twice over in the text path: once by the encoder, and once by the
vectoriser's own refusal to fit a corpus containing a document filed after the fit
date.

**Imputation is the one place the encoder overrules the feature store, and the
overruling is partial.** The feature store refuses to impute and is right about both
objections: filling a missing gross margin with zero asserts the company broke
even, and filling it with the cross-sectional mean leaks the cross-section. A
neural network still cannot consume a missing value. What is done is to impute to
the *training fold's* mean, which after in-fold standardisation is exactly zero,
and to feed the missing-share indicators alongside. **That answers the leakage
objection completely and the "you are asserting a false fact" objection not at
all**, and nothing does. The encoder is told "this company sits at the training
average on this feature" beside "this share of this feature group was
unavailable", and is left to learn what the pair means together. Every row's
imputed-cell count is carried on the model card.

## 13. The peer encoder: it works, and mostly through its text tower

The model is two encoders, one over what a company's financial profile looks
like and one over what the company says it does, trained with InfoNCE to put a
filer and the peers its own compensation committee disclosed near each other on
the unit sphere.

**The blend is the architecture rather than a post-processing step.** Each tower
ends in an L2 normalisation, so each returns a point on a unit sphere and a dot
product there is a cosine. A company's embedding is the two towers concatenated,
the fundamentals half scaled by `sqrt(1 - w)` and the text half by `sqrt(w)`. Take
the dot product of two such vectors:

```
similarity(a, b) = (1 - w) * cos_fundamentals(a, b) + w * cos_text(a, b)
```

which is exactly what `assumptions.ml.peers.text_weight` is documented to mean,
and the concatenated vector still has unit length, so the whole embedding is
itself a cosine space and the contrastive loss runs on it directly. Each tower is
therefore trained knowing how much of the final similarity it is responsible for,
rather than being trained alone and averaged afterwards by a caller.

Walked forward by proxy filing date over five folds with a 365-day embargo,
every transform refitted inside each fold, the encoder is scored on 161
targets, the proxy statements 54 companies filed in the test windows, against
a mean candidate universe of 160 names:

| Method | NDCG@10 | precision@10 | recall@10 |
|---|---:|---:|---:|
| **Encoder** | **0.524** | **0.469** | **0.298** |
| Fundamentals cosine | 0.371 | 0.327 | 0.202 |
| Text cosine on TF-IDF, no SVD | 0.315 | 0.280 | 0.178 |
| Text cosine after SVD, no learning | 0.288 | 0.245 | 0.156 |
| Nearest by size and growth | 0.250 | 0.238 | 0.150 |
| Popularity prior | 0.221 | 0.209 | 0.130 |
| Random order, closed form | 0.081 | 0.079 | |

**The popularity prior was expected to be the strongest baseline, and it came
last** of the learned and feature baselines. The reason is visible in the
label: a compensation peer table is 8 to 30 names drawn from a pool of several
hundred, so no single company is named often enough to carry a ranking. The
most-named companies in the sample, ServiceNow and Workday, each appear in 85
of the 319 disclosed groups, and no other name reaches 84.

The trap is real all the same, because a model can beat a weak baseline by
imitating it, and that is measured directly rather than hoped away: the rank
correlation between the encoder's per-query orderings and the global popularity
order is **0.155**. At 1.0 the model returns the same list whatever it is asked. It
does not.

**Did the learning add anything over the features, which is the question that
matters most.** By the across-target fold dispersion the lift over the
strongest single representation, the fundamentals cosine, is inside the noise,
but that bar answers the wrong question: targets differ
enormously in how findable their peers are, so the across-target spread is
dominated by variation both methods share. The methods are scored on identical
queries, so the difference can be taken target by target:

| Baseline | Mean paired difference | SE | t | Encoder wins |
|---|---:|---:|---:|---:|
| Popularity prior | +0.303 | 0.023 | 13.0 | 85.1% |
| Size and growth | +0.274 | 0.021 | 12.9 | 82.6% |
| Text cosine after SVD | +0.236 | 0.022 | 10.6 | 80.8% |
| Text cosine, raw | +0.209 | 0.022 | 9.5 | 76.4% |
| **Fundamentals cosine** | **+0.153** | 0.019 | **7.9** | **73.9%** |

So yes, on the hardest comparison, on 74% of targets individually. Both readings
are reported and neither is hidden.

The middle rungs of that table hide a detail: **the SVD alone makes the ranking
worse**, the reduced text cosine (0.288) losing to plain TF-IDF cosine
(0.315), because projecting to 128 dimensions throws away ranking information.
The contrastive fit on top of that same projection recovers all of it and then
some, +0.236 over the projection it started from. The learning is doing real
work rather than inheriting the representation's.

Splitting by date alone still lets a filer's earlier proxy teach the model its
own later one, which is the leakage question the date split cannot close, so
queries are additionally split by whether the target appeared in any training
group:

| | NDCG@10 | Against popularity | n |
|---|---:|---:|---:|
| Warm start, target seen in training | 0.602 | +0.332 | 104 |
| Cold start, target never seen | **0.383** | +0.250 | 57 |

**Quote 0.383 for a new coverage name.** The 0.524 headline is a blend of the two.
Holding out whole filers instead of dates would have been the cleaner protocol and
would have cut the sample below the point where five folds are possible; reporting
both slices is what that choice costs, and it is reported rather than mentioned.

**How much of the headline is the training seed.** Everything above is one fit, at
the configured seed. Refitted under eight seeds on the same labels and folds, the
headline NDCG@10 runs from 0.5245 to 0.5408, mean 0.5315 with a standard deviation
of 0.0059, while the popularity prior stays between 0.220 and 0.223. The encoder
beats the prior on 83% to 86% of the proxies, and for 85% to 91% of the companies
counted once. The configured seed happens to be the lowest of the eight and is
reported as configured rather than chosen. A small change to the labels moves a
fit about as far as a change of seed: the second correction of 28 November took
three training pairs away and changed the labels of four scored proxies, and the
published headline went from 0.5409 to 0.5245 with it. Read the headline as about
0.53, and the lift over the prior, 0.30 to 0.32 on every seed, as the result.

The ablation asks which tower carries the signal, refitting the encoder with
each tower removed in turn over 12,618 pair observations and scoring the rank
correlation of pair similarity against a 0/1 relevance:

| Configuration | Score | Damage | Fold sd |
|---|---:|---:|---:|
| Both towers | 0.4201 | 0.0000 | 0.0819 |
| Without text, fundamentals only | 0.3493 | **+0.0709** | 0.0660 |
| Without fundamentals, text only | 0.3909 | **+0.0293** | 0.0830 |

Removing the text tower costs 0.0709 against a fold standard deviation of
0.0660, so **the text tower clears its own noise bar, by 0.0049**. Removing the
fundamentals tower costs 0.0293 against 0.0830, inside
the noise, so **the fundamentals tower is not shown to help**: its point
estimate is positive and nothing more can be claimed for it. The bar itself is
the weaker of the two available: each damage is set against the fold standard
deviation of the ablated configuration's own score, which includes the
fold-to-fold variation the full model shares, and the damage taken fold by fold
on paired scores would be the stronger test. `evaluation.ablation` does not
return per-fold scores, so that test is not run here. The fold cut
matters enough to state: this table cuts folds on disclosed pairs, the
ablation's default. On the headline evaluation's own folds the damages come
out 0.0623 and 0.0391 instead, and there the text tower falls short of its fold
standard deviation, 0.0645, by 0.0022. Removing text costs more than removing
fundamentals on both cuts, so the text tower carries more of the ranking either
way; whether it clears its own noise bar depends on the cut, and that is the
honest size of the claim.

A compensation peer group is chosen for what a company does and for the
executive labour market it competes in, not for its financial profile, and that
is one reason the fundamentals tower underperforms. The other is the panel
itself, which is built with **no market feed at all**, so 14 of the 50 features
are missing everywhere. Twelve of the fourteen are market-named: market
capitalisation and enterprise value, the net debt and cash ratios struck
against market values, four momentum features, beta, realised volatility and
the 52-week range position. The other two go missing by construction rather
than by name: `capital_debt_to_capital`, whose denominator is total debt plus
market capitalisation, and `capital_net_debt_to_ebitda`, whose net debt comes
off the EV bridge and the bridge is only built once a price exists. The committed panel
was recorded without a market source at all. The rationale it was recorded
under, that the keyless quote endpoint only reaches back three years, turned
out to be wrong when it was finally measured: the endpoint serves ten years for
every symbol tested, so the 2021 panel dates could have carried prices.
As committed, they do not. **This is the largest single limitation in the
model** and it is very likely part of why the fundamentals tower is not shown
to help; re-recording the panel with the feed and re-running the ablation is
the obvious next experiment, and until someone does, the tower is being judged
on a degraded input. The size gate and the size-and-growth
baseline fall back to log total assets, which is a different quantity, and the
code says so.

A few calls could have gone the other way, and the losing side of each is
stated.

*Binary relevance.* Every disclosed peer grades 1. The graded alternative was to
score a company named in an earlier group but dropped this year at 1 and a current
member at 2. That asserts something no filer asserted, which is exactly the
author's-opinion label this project took from filings to avoid.

*Tanh rather than ReLU in the towers*, because a ReLU layer can output exactly
zero across a whole row: with the output bias at zero that row reaches the
normaliser as the zero vector, which has no direction, and comes back with
cosine zero against everything. At He initialisation on a batch of eight it
happens to one row in eight, and the gradient check fails at 0.29 because of
it. There is a test that demonstrates the collapse and the fix, and ReLU
remains available.

*The batch sampler flattens popularity.* In-batch negatives assume the off-diagonal
pairs are negatives, which this data violates twice over. A batch takes at most one
pair per disclosed group and uses any company as a positive at most once. That is
also a thumb on the scale against the popularity solution, and it is declared in
the sampler rather than discovered later.

**What could not be made to work.** The size gate turned out to be worth almost
nothing: gating the candidate list on minimum market capitalisation and maximum
size ratio moves NDCG@10 from 0.5245 to 0.5377, a lift of 0.013 where a large free
lift was expected, since a compensation committee selects inside a size band to
begin with. The evaluation therefore runs ungated and the neighbour lookup applies
the gate, with the gap on the record rather than assumed away. Two of the
most-named peers cannot be represented at all, because Intel (61 namings) and
Alphabet (26) answer Item 1 by cross reference to page numbers rather than inline,
so there is no Item 1 to extract; the splitter flags it and declines rather than
returning the wrong span. HubSpot (54) is also absent from the text corpus at
every panel date, no Item 1 ever reaching it, even though its feature rows are
clean; MongoDB (47) is lost the other way round, to a tag-resolution failure
that leaves it no feature row at any panel date. The universe had to be widened
by hand from the seed to reach 94% of namings, and after encodability the
measured coverage is **86.0%**, which caps recall at any k for every ranker at
once. And the saved model is 74MB, almost entirely the SVD basis over a
50,000-term vocabulary.


## 14. Valuing an uploaded company

The showcase page values a company a reader uploads: they download its
companyfacts JSON from `data.sec.gov`, drop it into the page and type a share
price. The page runs `techval.upload` on it in their browser, under Pyodide, and
the file never leaves their machine. The modules it runs are the ones every
other valuation here runs, carried to the browser in `docs/engine.zip`, which
`python -m techval.showcase` writes from the source tree and a test holds to it.
What an upload lacks changes three things, and each is stated on the page where
it shows.

**The beta is pooled from the page's four software companies.** An upload brings
no price history, so there is no regression of its own to run. Each of Datadog,
CrowdStrike, MongoDB and Zscaler is regressed on its recorded weekly returns and
unlevered at its own leverage, exactly as it enters the others' cost of capital
as a peer, and the median of the four is relevered at the uploaded company's
debt to equity. That is the engine's ordinary peer path with these four as the
peers, and the cost of capital table names them on its beta line. One of the
four, uploaded, is valued on the other three, as it is on the page: the file's
CIK says whose it is. It is a
software beta, and it suits a software company; for anything else it is a
placeholder the table makes visible rather than a measurement.

**There are no trading comps and no exit multiple.** An upload carries one
company's filings, so there are no peer multiples to apply. The DCF stands on its
Gordon growth and value-driver terminal values, and the football field on the
DCF, led by a 52-week range only if the reader types one.

**The share count is the trailing diluted weighted average.** That is the count
the page's own companies are valued on, since the point-in-time count needs the
instance documents, which the companyfacts file does not carry.

The DCF itself runs on the same settings as the page's own companies, the
engine's defaults written for a growth software company, and the page prints
them beside it.
