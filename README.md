# techval

[![tests](https://github.com/ruhan-sahasi/techval/actions/workflows/tests.yml/badge.svg)](https://github.com/ruhan-sahasi/techval/actions/workflows/tests.yml)

An open-source Python valuation engine for US listed technology companies.

- **It reads the filings.** techval parses the 10-K and 10-Q XBRL that SEC
  EDGAR publishes into normalized financial statements. Every line carries the
  tag, periods and filing it came from. Those statements feed four models: a
  discounted cash flow, trading comps, a sum of the parts and a merger model.
- **It learns who a company's peers are.** A two-tower neural network,
  written from scratch in NumPy with every gradient checked against finite
  differences, predicts which peer companies a firm lists in its own SEC
  proxy statement. Walked forward through time over 161 proxy statements
  from 54 companies, it reaches **NDCG@10 0.52 against 0.22** for a
  popularity baseline, 0.52 to 0.54 across eight training seeds, and beats that
  baseline on **85% of those proxies**.

**[See it all on one page.](https://ruhan-sahasi.github.io/techval/)** The page
shows five companies' statements rebuilt line by line, with the filings behind
every figure. Four software companies are valued, Disney in parts, and
CrowdStrike buys Zscaler. Sliders move the growth, the margin and the cost of
capital of each DCF, Disney's multiples and the terms of the merger. For every
proxy the peer model scored, its ranking sits beside the peers that proxy named,
with a link to the filing on sec.gov.

Everything runs on free data: SEC EDGAR for fundamentals, Nasdaq's public
quote API for prices, and the US Treasury yield curve for the risk-free rate.
The test suite runs offline on filings committed as fixtures, so every figure
here, and on the page, reproduces from the repository.

![Datadog football field](out/DDOG_football.png)

*Datadog on the filings recorded on 10 September 2026. Comps on revenue and
gross profit bracket the $225 close. A DCF that charges stock compensation as
the expense it is gets nowhere near it. Reading that gap is the point of
putting the models side by side.*

[What it does](#what-it-does) ·
[Sample output](#sample-output) ·
[The peer encoder](#the-peer-encoder) ·
[The showcase page](#the-showcase-page) ·
[Reading XBRL](#reading-xbrl-is-most-of-the-work) ·
[Install](#install) ·
[Tests](#tests) ·
[Data sources](#data-sources-and-sec-fair-access)

---

## What it does

```
SEC EDGAR XBRL ──► normalized statements ──┬─► DCF (three terminal values, sensitivities)
 (10-K, 10-Q)       with provenance         ├─► trading comps (and a regression on fundamentals)
                                            ├─► sum of the parts (segments from dimensioned XBRL)
                                            └─► merger model (accretion/dilution, purchase accounting on request)

DEF 14A proxies ──► disclosed peer groups ──► two-tower NumPy encoder ──► ranked comparable companies
```

| Command | What it prints |
|---|---|
| `techval fetch DDOG` | The normalized trailing-twelve-month statements, and the tag, periods, form and filing date behind every line |
| `techval value DDOG -c assumptions.yaml` | Statements, enterprise value bridge, WACC build-up, DCF with its terminal values and sensitivity grids, comps, and the football field above |
| `techval comps DDOG -c assumptions.yaml` | The comp table: multiples, peer statistics and the implied value range |
| `techval sotp DIS --plan examples/dis_sotp_plan.yaml` | Each reported segment on its own multiple, the corporate cost capitalised, and the walk down to a price per share |
| `techval merger CRWD ZS -c assumptions.yaml` | Consideration, sources and uses, year-one accretion/dilution, breakeven synergies, contribution against ownership, and a premium-by-mix grid |
| `techval peers DDOG` | The comparable companies the encoder ranks for a target, beside the hand-written comp set and the walk-forward evaluation |

Every command takes `--as-of YYYY-MM-DD`. That discards every fact filed after
the date and stops the price series there, so a valuation struck in the past
uses only what was knowable then. Every judgment that moves a number lives in
[`assumptions.example.yaml`](assumptions.example.yaml), and nothing in the
engine carries a hardcoded rate, margin or multiple. Where a figure cannot be
sourced, the engine refuses with the XBRL concept and the tags it tried rather
than inventing one. [`docs/methodology.md`](docs/methodology.md) documents every
formula and judgment call.

## Sample output

Datadog, valued on the filings committed under `tests/fixtures` (recorded 10
September 2026) with the risk-free rate pinned at 4.83% and CrowdStrike,
MongoDB and Zscaler as comps. Trimmed for length; the figures are verbatim.

```
$ techval value DDOG --as-of 2026-09-10

──────────── Datadog, Inc. (DDOG)  normalized TTM, USD millions ────────────
CIK 1561550   twelve months ended 2026-06-30

Revenue                        3,966.7
Gross profit                   3,154.0   79.5% of revenue
EBIT                              16.3    0.4% of revenue
D&A                               69.1
EBITDA                            85.4    2.2% of revenue
Stock-based compensation         823.0   20.7% of revenue
Net income                       177.6
Capital expenditure               46.9
Working capital, ex financing  (807.6)  -20.4% of revenue
Diluted shares (mm)              366.9

────────────────────────── Enterprise value bridge ─────────────────────────
Share price                     225.3
Diluted shares (mm)             366.9
Equity value                 82,659.3
+ Convertible notes             985.5
- Cash and equivalents        (435.0)
- Short-term investments    (4,550.5)
Enterprise value             78,659.4

─────────────────────────────── WACC buildup ───────────────────────────────
Risk-free rate           4.83%  assumptions file override
Levered beta             1.639  median of 3 peer unlevered betas (CRWD, MDB, ZS), relevered
Pre-tax cost of debt    11.27%  synthetic: EBIT/interest of 1.4x maps to B3/B-
Cost of equity          13.02%  CAPM: risk-free + beta x ERP
WACC                    12.97%  98.8% x 13.02% + 1.2% x 8.57%

─────────────────────────── Discounted cash flow ───────────────────────────
                 Year 1  Year 2  Year 3  Year 4  Year 5
Revenue           4,760   5,534   6,225   6,770   7,108
EBIT margin        0.4%    5.3%   10.2%   15.1%   20.0%
FCFF               30.8     234     486     770   1,062

  Implied per share, Gordon growth  $31.89  <- headline
  Implied per share, value driver   $28.97

Cross-checks
  - FLAG: Gordon terminal value is 78% of enterprise value, above the 75%
    mark, so the terminal assumption decides most of this valuation.

──────────────────────── Trading comparables: DDOG ─────────────────────────
Ticker  Price  Market cap       EV  Revenue  Rev growth  EV/Revenue  EV/Gross Profit
CRWD    207.8     212,535  208,236    5,396       24.3%       38.6x            51.3x
MDB     358.4      29,214   26,792    2,783       25.5%        9.6x            13.2x
ZS      166.1      26,612   24,817    3,353       25.4%        7.4x             9.6x

Implied value for the target    Implied price low   Implied price high
EV/Revenue                                  103.0                271.5
EV/Gross Profit                             109.3                288.4
```

The DCF runs on the engine's default path, growth fading from 20% to 5% and the
EBIT margin rising to 20% over five years, and lands at a seventh of the market
price because stock compensation, 20.7% of revenue, is charged as the cost it
is. The terminal value carries 78% of the answer, and the report says so in the
same breath. Every multiple the
comps could not support (an EBITDA margin of 0.3%, a P/E of 496x) is printed as
NM with the reason, rather than averaged in.

The merger model on the same fixtures, CrowdStrike for Zscaler at a 30%
premium, half cash and half stock:

```
$ techval merger CRWD ZS --as-of 2026-09-10

Offer price per share                                  215.93
Equity purchase price                               34,596.09
Exchange ratio (acquirer shares per target share)        1.04
Pro forma EPS                                         (0.670)
Accretion / (dilution), $                             (0.714)

  Pre-tax synergies to break even: 1,039mm

Accretion / (dilution), cents per share
Premium  0% stock  25% stock  50% stock  75% stock  100% stock
20.0%      -136.7     -100.5      -66.7      -35.3        -5.9
30.0%      -147.6     -108.0      -71.4      -37.5        -5.9
```

## The peer encoder

Which companies is a company comparable to? Most tools answer from an
analyst's opinion or a SIC code. techval learns it from something firms sign:
the compensation peer group a board discloses in its DEF 14A proxy statement.
That table is a dated, auditable statement of comparability, so a model fitted
to it is not a restatement of my own opinions.

**Data.** 218 peer groups that 63 companies disclosed in their proxy
statements, parsed out of the proxy text itself. The universe is 172 companies:
94 from a technology, media and telecom seed, and 78 that at least five of the
proxies read named, which brings in the odd utility or REIT. Each company gets
two inputs at each of six dates: 50 point-in-time fundamentals built from its
XBRL, and the business description in Item 1 of its 10-K.

**Model.** Two towers in NumPy, one per input. The fundamentals tower takes the
50 standardised features plus 8 missing-data indicators through a 128-unit tanh
layer to 64 dimensions. The text tower takes TF-IDF reduced by SVD to 128
dimensions through the same shape. Each tower ends in an L2 normalisation. The two unit vectors are concatenated with weights
`sqrt(1 - w)` and `sqrt(w)`, so the dot product of two embeddings is exactly
`(1 - w) * cos_fundamentals + w * cos_text`. Training uses the InfoNCE loss
with in-batch negatives and Adam with decoupled weight decay. Every layer's
forward and backward pass is written out by hand in
[`ml/nn.py`](src/techval/ml/nn.py), and `gradient_check` compares each analytic
gradient against central finite differences. The suite runs that check over
every layer and loss at a bar of 1e-6, and two tests break a backward pass on
purpose to prove the check catches it.

**Evaluation.** Walk-forward by proxy filing date over five folds with a
365-day embargo, so nothing in a fold's training window could have seen its
test proxies, and every transform is refitted inside each fold. 161 proxy
statements are scored, filed by 54 companies over several years, each ranking a
universe of about 160 candidates:

| Method | NDCG@10 | Precision@10 | Recall@10 |
|---|---:|---:|---:|
| **Two-tower encoder** | **0.524** | **0.469** | **0.298** |
| Fundamentals cosine, no learning | 0.371 | 0.327 | 0.202 |
| Text cosine on TF-IDF, no learning | 0.315 | 0.280 | 0.178 |
| Text cosine after SVD, no learning | 0.288 | 0.245 | 0.156 |
| Nearest by size and growth | 0.250 | 0.238 | 0.150 |
| Popularity prior: the most-named companies, query ignored | 0.221 | 0.209 | 0.130 |
| Random order, closed form | 0.081 | 0.079 | |

Paired proxy by proxy on identical queries, the encoder beats the popularity
prior on 85% of the 161 (mean lift +0.303, t 13.0). A company's proxies repeat
most of one peer table, so counting each company once, by averaging its
proxies, is the stricter reading: the model still wins for 91% of the 54
companies (t 9.4). It
beats the strongest baseline, fundamentals cosine, on 74% of the proxies
(+0.153, t 7.9). The two-tower fit adds real lift over each tower's raw inputs, and it
does not win by imitating popularity: the rank correlation between its
orderings and the global popularity order is 0.155. Refitted under
eight training seeds on the same labels, the headline runs from 0.52 to 0.54
(mean 0.53); the figures here are from the configured seed, the lowest of the
eight.

What it does not do well is stated beside the result.

- A company none of whose own earlier proxies it was trained on scores 0.38,
  against 0.60 for one with a proxy among them. `techval peers` says which case
  a target is before it prints the list.
- The labels are compensation peer groups, which skew toward the filer's labour
  market and size band.
- 356 of the 2,540 peers named in the scored proxies are outside the
  universe. Most are listed companies whose features or business description
  could not be built (HubSpot, Intel, MongoDB, KLA, Alphabet, IBM), and most of
  the rest were named in too few proxies to be brought in. No method can rank
  them, which caps recall at 86.0%. A company bought since, such as Splunk,
  matches no ticker and is not counted.
- The panel was recorded without prices, so 14 of its 50 fundamentals, market
  value and momentum among them, are empty for every company, and only the first
  2,500 characters of each business description were read.

Reproduce the table offline in about a minute from the committed artifacts:

```bash
techval peers DDOG --groups tests/fixtures/peer_groups_tmt.json \
    --panel tests/fixtures/peer_panel_tmt.json --text tests/fixtures/peer_item1_tmt.json
```

`python -m techval.ml.peer_labels OUT_DIR` rebuilds those three artifacts from
live SEC filings.

## The showcase page

[`docs/`](docs/) is a static page, served by GitHub Pages, that draws whatever
`python -m techval.showcase` writes to `docs/data.js`. That module runs the
engine's own entry points offline on the committed fixtures: the statements and
their provenance, the four models, the peer encoder's walk-forward evaluation,
its training curve and a gradient check of every layer it trains with. Nothing
on the page is typed by hand. `tests/test_showcase.py` holds the committed data
to a fresh build and reruns the evaluation the page and this README quote.

The page is drawn as a circular chart recorder, in SVG, with no chart library
and no build step. When a reader moves a slider there is no engine to ask, so
`docs/models.js` works out the DCF, the sum of the parts and the merger in the
browser. The tests run it under Node against the engine: on every cell of the
DCF and merger grids, and on fresh runs with the inputs moved.

A reader can also value a company of their own there. They drop in its
companyfacts JSON from `data.sec.gov` and type a share price, and the page runs
`techval.upload` on it in their browser under Pyodide, with the engine modules
`docs/engine.zip` carries; the file never leaves their machine. Datadog's
recorded file comes with the page, for a reader who has none to hand. With no
price history to regress, the upload's beta is the median of the four software
companies' unlevered betas, itself left out if it is one of them, relevered at
its own leverage. Section 14 of the [methodology](docs/methodology.md) sets out
what else an upload changes.

## Reading XBRL is most of the work

Turning `companyfacts` into an income statement is most of the engine, and
every case below was observed in a filing committed as a test fixture.

- **Retired tags.** A tag that ever appeared stays in the payload forever with
  a stale value, so balance-sheet concepts resolve as of a date and a tag whose
  newest fact is too old is skipped. Verizon stopped tagging
  `LongTermDebtNoncurrent` in 2013; a ladder that kept asking for it read
  Verizon's long-term debt as zero. Revenue comes from the tag whose facts run
  latest, so Nvidia's retired first tag is not read as its current revenue.
- **Quarters that were never filed.** Q4 is the year less nine months.
  CrowdStrike files a year-to-date half plus a discrete Q2 with no discrete Q1.
  Periods are recovered by subtracting nested windows that share an endpoint,
  then tiled to exactly twelve months, with 52/53-week fiscal years handled.
- **Stock splits seen many times.** A quarterly report restates only the
  periods it shows, so one split surfaces in different periods filing after
  filing. Counting sightings rather than corporate actions turned Nvidia's two
  real splits into six. Each sighting is now an interval, and sightings of one
  split intersect.
- **Averages are not sums.** Weighted-average share counts are aggregated as
  integrals, average times days, so they can be added and subtracted at all.
- **Dimensioned facts are absent from `companyfacts`.** Segment rows live only
  in the filing's instance document, which the engine reads directly. Disney's
  segments come from there.
- **A component that outranks the total.** Charter tags
  `RevenueFromContractWithCustomerIncludingAssessedTax` at 889mm and
  `Revenues` at 54,774mm for the same year. The total is the one the income
  statement adds up to: operating income of 12,908mm and costs of 41,866mm.
  The provenance records which tag it was taken over, and why.
- **A total that is not the company's.** Disney tags 18,238mm of operating income
  for the twelve months to June 2026. That is the sum of its segments, before
  corporate costs, and more than the 15,027mm its revenue less costs leaves. Its
  EBIT is built from pre-tax income instead: 13,506mm.

Every line item carries provenance: the tag that won, the periods used, the
forms they came from and the method. `techval fetch TICKER` prints it.

## Install

Requires Python 3.11+.

```bash
git clone https://github.com/ruhan-sahasi/techval && cd techval
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
export TECHVAL_SEC_EMAIL=you@example.com   # the SEC requires a contact address
cp assumptions.example.yaml assumptions.yaml
techval value DDOG --config assumptions.yaml
```

The SEC blocks automated clients that do not declare a contact, so the engine
refuses to start a live run without `TECHVAL_SEC_EMAIL`. A sum of the parts
needs a multiple and a source for every segment, and there is no default:
`techval sotp DIS --emit-plan dis.yaml` writes a skeleton carrying the filer's
own segment names to fill in.

## Tests

```bash
pytest
```

About 1,400 tests, offline, in about a minute and a half; GitHub Actions runs
them on Python 3.11 and 3.12 for every push and pull request. The fixtures are
frozen SEC payloads, pruned XBRL instance documents, real proxy statements and
recorded daily closes, each carrying its retrieval date and pruning rule. Five
companies carry the valuation tests and each is there for what it breaks:
Datadog for convertibles and thin GAAP EBITDA; CrowdStrike
for a January year end and a four-for-one split; MongoDB for finance leases;
Zscaler for a retired-tag balance; Verizon for a debt tag last used in 2013.
The accretion/dilution test checks a worked example whose arithmetic is written
out in its docstring. On the model side, `gradient_check` runs over every layer
and loss, and an embargo test scores one prediction rule twice on identical
windows to show that leakage looks like skill until the embargo removes it.

## Data sources and SEC fair access

- **Fundamentals**: `data.sec.gov/api/xbrl/companyfacts`, and the filing's own
  XBRL instance document for the dimensioned facts that endpoint drops.
  Requests declare a contact in the `User-Agent`, are throttled to 8 a second
  against the SEC's limit of 10, and back off on 429 and 503.
- **Proxy statements and business descriptions**: the primary documents of
  each DEF 14A and 10-K, stripped of markup.
- **Prices**: Nasdaq's public quote API, no key needed. A CSV source makes any
  valuation reproducible offline, which is how the tests run.
- **Risk-free rate**: the US Treasury daily yield curve, 10-year constant
  maturity, the last published on or before the valuation date.

HTTP responses are cached by URL under `~/.techval/cache`, so the same ticker
and assumptions produce the same output on every run.

## Licence

MIT.
