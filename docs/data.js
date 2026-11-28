// Written by `python -m techval.showcase` from the fixtures under tests/fixtures.
// Do not edit by hand: rebuild it.
window.TECHVAL = {
 "companies": {
  "CRWD": {
   "bridge": {
    "convention": "operating leases excluded, EBITDA basis (ASC 842)",
    "enterprise_value": 208305.0,
    "notes": [
     "Enterprise value sits 4,230mm below the market capitalisation because cash and short-term investments of 5,014mm exceed the 784mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this."
    ],
    "rows": [
     [
      "Share price",
      207.8
     ],
     [
      "Diluted shares (mm)",
      1022.79
     ],
     [
      "Equity value",
      212535.0
     ],
     [
      "+ Straight debt",
      746.216
     ],
     [
      "+ Convertible notes",
      0.0
     ],
     [
      "+ Finance leases",
      0.0
     ],
     [
      "+ Operating leases",
      0.0
     ],
     [
      "+ Preferred stock",
      0.0
     ],
     [
      "+ Non-controlling interest",
      37.801
     ],
     [
      "- Cash and equivalents",
      -5013.85
     ],
     [
      "- Short-term investments",
      0.0
     ],
     [
      "Enterprise value",
      208305.0
     ]
    ]
   },
   "comps": {
    "exclusions": [],
    "flags": [
     {
      "flag": "Convertible notes of 986mm are carried as debt because no conversion price was supplied. If they are in the money their shares are already inside diluted WASO and enterprise value is overstated by up to that amount. Set convertibles.conversion_price from the notes footnote to resolve this.",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 4,000mm below the market capitalisation because cash and short-term investments of 4,985mm exceed the 986mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBITDA NM: 1,004x exceeds the 100x cut-off on an EBITDA margin of 2.0%",
      "ticker": "DDOG"
     },
     {
      "flag": "EV carries 986mm of convertible notes as debt with no conversion price supplied; if they are in the money EV is overstated by up to that amount",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBIT NM: 4,817x exceeds the 100x cut-off on an EBIT margin of 0.4%",
      "ticker": "DDOG"
     },
     {
      "flag": "P/E NM: 465x exceeds the 75x cut-off on a net margin of 4.5%",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 2,385mm below the market capitalisation because cash and short-term investments of 2,411mm exceed the 26mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBITDA NM: 3,202x exceeds the 100x cut-off on an EBITDA margin of 0.3%",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBIT NM: EBIT margin -0.5%",
      "ticker": "MDB"
     },
     {
      "flag": "P/E NM: 496x exceeds the 75x cut-off on a net margin of 2.1%",
      "ticker": "MDB"
     },
     {
      "flag": "Convertible notes of 1,696mm are carried as debt because no conversion price was supplied. If they are in the money their shares are already inside diluted WASO and enterprise value is overstated by up to that amount. Set convertibles.conversion_price from the notes footnote to resolve this.",
      "ticker": "ZS"
     },
     {
      "flag": "Enterprise value sits 1,778mm below the market capitalisation because cash and short-term investments of 3,474mm exceed the 1,696mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBITDA NM: 1,626x exceeds the 100x cut-off on an EBITDA margin of 0.5%",
      "ticker": "ZS"
     },
     {
      "flag": "EV carries 1,696mm of convertible notes as debt with no conversion price supplied; if they are in the money EV is overstated by up to that amount",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBIT NM: EBIT margin -4.0%",
      "ticker": "ZS"
     },
     {
      "flag": "P/E NM: GAAP net loss",
      "ticker": "ZS"
     }
    ],
    "implied": {
     "columns": [
      "n",
      "Target metric",
      "Peer p25",
      "Peer p75",
      "Implied EV low",
      "Implied EV high",
      "Implied price low",
      "Implied price high"
     ],
     "index": [
      "EV/Revenue",
      "EV/Gross Profit"
     ],
     "values": [
      [
       3,
       5396.15,
       8.52448,
       14.7355,
       45999.4,
       79515.0,
       49.1102,
       81.8792
      ],
      [
       3,
       4057.36,
       11.4544,
       19.1016,
       46474.7,
       77502.2,
       49.5749,
       79.9112
      ]
     ]
    },
    "notes": [
     "Enterprise value on the basis: operating leases excluded, EBITDA basis (ASC 842).",
     "Earnings multiples use the figure returned by the EV bridge, so a lease-inclusive enterprise value is never divided by a post-rent EBITDA.",
     "Percentiles use numpy's linear interpolation between order statistics. With a small set they are interpolated values, not observed trades.",
     "Rule of 40 is TTM revenue growth plus TTM EBITDA margin, in points. The free cash flow margin variant is common in growth equity; EBITDA margin is used here because it is available for the whole set from filings alone.",
     "EV/EBITDA: no peer produced a meaningful value.",
     "EV/EBIT: no peer produced a meaningful value.",
     "P/E: no peer produced a meaningful value.",
     "EV/EBITDA is not applied: CRWD's own EBITDA is not reported. A positive multiple on a negative denominator returns a negative value, which is not a valuation.",
     "EV/EBIT is not applied: CRWD's own EBIT of -133mm is not positive. A positive multiple on a negative denominator returns a negative value, which is not a valuation.",
     "P/E is not applied: no peer in the set produced a meaningful P/E, so there is no percentile to apply."
    ],
    "peers": [
     "DDOG",
     "MDB",
     "ZS"
    ],
    "stats": {
     "columns": [
      "EV/Revenue",
      "EV/Gross Profit",
      "EV/EBITDA",
      "EV/EBIT",
      "P/E"
     ],
     "index": [
      "n",
      "Min",
      "p25",
      "Median",
      "p75",
      "Max"
     ],
     "values": [
      [
       3.0,
       3.0,
       0.0,
       0.0,
       0.0
      ],
      [
       7.40773,
       9.64489,
       null,
       null,
       null
      ],
      [
       8.52448,
       11.4544,
       null,
       null,
       null
      ],
      [
       9.64124,
       13.2639,
       null,
       null,
       null
      ],
      [
       14.7355,
       19.1016,
       null,
       null,
       null
      ],
      [
       19.8298,
       24.9393,
       null,
       null,
       null
      ]
     ]
    },
    "table": {
     "columns": [
      "Price",
      "Market cap",
      "EV",
      "Revenue",
      "Rev growth",
      "Gross margin",
      "EBITDA margin",
      "EV/Revenue",
      "EV/Gross Profit",
      "EV/EBITDA",
      "EV/EBIT",
      "P/E"
     ],
     "index": [
      "DDOG",
      "MDB",
      "ZS"
     ],
     "values": [
      [
       225.27,
       82659.3,
       78659.4,
       3966.72,
       0.315203,
       0.795123,
       0.0197465,
       19.8298,
       24.9393,
       null,
       null,
       null
      ],
      [
       358.38,
       29214.2,
       26829.4,
       2782.77,
       0.254523,
       0.726877,
       0.00301103,
       9.64124,
       13.2639,
       null,
       null,
       null
      ],
      [
       166.1,
       26612.4,
       24834.6,
       3352.52,
       0.254163,
       0.768047,
       0.00455687,
       7.40773,
       9.64489,
       null,
       null,
       null
      ]
     ]
    }
   },
   "dcf": {
    "checks": [
     "Terminal growth of 2.50% sits below the 4.83% risk-free rate, so the perpetuity does not outgrow the long bond.",
     "The Gordon terminal value implies an exit multiple of 8.2x terminal EBITDA of 2,176mm, restated onto the exit method's whole-period discount clock so the comparison is like for like.",
     "FLAG: Gordon terminal value is 84% of enterprise value, above the 75% mark. The valuation is a bet on the terminal assumption, not on the forecast. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Value driver terminal value is 80% of enterprise value, above the 75% mark. The valuation is a bet on the terminal assumption, not on the forecast. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Steady-state reinvestment at 2.50% growth is 37mm on 1,507mm of NOPAT, a reinvestment rate of 2.5%. It implies a terminal ROIC of 100.5%, above the 60% mark. A perpetual return that far above the cost of capital assumes no competitor ever arrives.",
     "The value driver runs at ROIC equal to the 11.25% WACC, so its terminal value is NOPAT/WACC, 13,389mm, and the 2.50% growth rate changes it by nothing at all. Growth priced at the cost of capital is worth exactly what it costs.",
     "Value-driver terminal value of 13,389mm against 16,785mm for Gordon on the same steady state. The two are one statement whenever the reinvestment agrees: Gordon spends 37mm in the first perpetuity year, capex plus the working-capital change less D&A, and the value driver derives 335mm, being 2.50% growth at a 11.3% return on 1,507mm of NOPAT. The value driver reinvests 297mm more, which is 3,396mm off the terminal value.",
     "Gordon as reported is 16,916mm, struck on the final explicit year grown at 2.50% rather than on that steady state. The difference between the two Gordon figures is the shortcut flow, not a difference of method.",
     "Capex is assumed at 3.0% of revenue against a trailing 7.6%. The gap is deliberate or it is an oversight; it is not neutral.",
     "NOPAT is struck at a 24.0% tax rate, with no benefit taken on a loss year, since a loss creates a carryforward rather than a refund. Set dcf.nol.track to carry that carryforward forward."
    ],
    "enterprise_value": {
     "exit_multiple": null,
     "gordon": 12521.5,
     "value_driver": 10338.4
    },
    "equity_value": {
     "exit_multiple": null,
     "gordon": 16751.4,
     "value_driver": 14568.2
    },
    "headline": "gordon",
    "notes": [
     "SBC is left inside EBIT, where the filer charged it. Nothing is added back, because nothing was taken out.",
     "Working capital is carried at -5.0% of revenue, so growth releases cash: customers are billed ahead of delivery. The year one change is measured against that same ratio applied to TTM revenue, not against the reported -2,466mm, -45.7% of revenue once current debt and leases are taken out, which keeps the path free of a one-time step that was never an operating event; setting dcf.nwc_pct_revenue to the reported ratio starts the path from the balance instead.",
     "No exit multiple is available, so only the Gordon value is reported. Set dcf.exit_multiple or run the comps to supply a peer median. A multiple is not invented here.",
     "The value-driver terminal value uses a terminal ROIC of 11.25%, the WACC, because dcf.terminal.terminal_roic is null. That is the competitive-equilibrium assumption: growth in perpetuity creates no value, and the terminal value is NOPAT/WACC whatever g is set to."
    ],
    "per_share": {
     "exit_multiple": null,
     "gordon": 16.3782,
     "value_driver": 14.2437
    },
    "projection": {
     "columns": [
      "Year 1",
      "Year 2",
      "Year 3",
      "Year 4",
      "Year 5"
     ],
     "index": [
      "Revenue",
      "Growth",
      "EBIT",
      "EBIT margin",
      "Taxes",
      "NOPAT",
      "D&A",
      "Capex",
      "Change in NWC",
      "SBC",
      "FCFF",
      "Discount factor",
      "PV"
     ],
     "values": [
      [
       6475.37,
       7527.62,
       8468.58,
       9209.58,
       9670.05
      ],
      [
       0.2,
       0.1625,
       0.125,
       0.0875,
       0.05
      ],
      [
       -159.545,
       237.278,
       742.53,
       1324.71,
       1934.01
      ],
      [
       -0.0246387,
       0.031521,
       0.0876806,
       0.14384,
       0.2
      ],
      [
       0.0,
       56.9467,
       178.207,
       317.93,
       464.163
      ],
      [
       -159.545,
       180.331,
       564.323,
       1006.78,
       1469.85
      ],
      [
       161.884,
       188.191,
       211.714,
       230.239,
       241.751
      ],
      [
       194.261,
       225.829,
       254.057,
       276.287,
       290.102
      ],
      [
       -53.9615,
       -52.6124,
       -47.0476,
       -37.05,
       -23.0239
      ],
      [
       1492.8,
       1735.39,
       1952.31,
       2123.14,
       2229.29
      ],
      [
       -137.96,
       195.306,
       569.028,
       997.78,
       1444.52
      ],
      [
       0.948079,
       0.852185,
       0.765991,
       0.688514,
       0.618874
      ],
      [
       -130.797,
       166.437,
       435.87,
       686.986,
       893.977
      ]
     ]
    },
    "shares": 1022.79,
    "wacc": 0.112527
   },
   "football": {
    "price": 207.8,
    "rows": [
     {
      "high": 231.0,
      "label": "52-week trading range",
      "low": 87.5625
     },
     {
      "high": 81.8792,
      "label": "Comps: EV/Revenue",
      "low": 49.1102
     },
     {
      "high": 79.9112,
      "label": "Comps: EV/Gross Profit",
      "low": 49.5749
     },
     {
      "high": 21.6268,
      "label": "DCF: Gordon growth",
      "low": 13.467
     }
    ],
    "subtitle": "TTM to 2026-07-31. DCF bands span the sensitivity grids."
   },
   "price": {
    "close": 207.8,
    "date": "2026-09-09",
    "high_52w": 231.0,
    "low_52w": 87.5625
   },
   "sensitivity": {
    "exit": null,
    "growth": {
     "columns": [
      "1.5%",
      "2.0%",
      "2.5%",
      "3.0%",
      "3.5%"
     ],
     "index": [
      "9.8%",
      "10.5%",
      "11.3%",
      "12.0%",
      "12.8%"
     ],
     "values": [
      [
       17.6745,
       18.4714,
       19.3782,
       20.4192,
       21.6268
      ],
      [
       16.353,
       17.0034,
       17.7351,
       18.5642,
       19.5118
      ],
      [
       15.239,
       15.7778,
       16.3782,
       17.0513,
       17.8112
      ],
      [
       14.2879,
       14.74,
       15.2396,
       15.7947,
       16.4151
      ],
      [
       13.467,
       13.8504,
       14.2713,
       14.7353,
       15.2494
      ]
     ]
    }
   },
   "statements": {
    "cik": 1535527,
    "edgar_url": "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1535527&type=10-&dateb=&owner=include&count=40",
    "lines": [
     {
      "filed": "2026-08-27",
      "forms": "10-K, 10-Q",
      "key": "revenue",
      "label": "Revenue",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-08-27",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-05",
          "form": "10-K",
          "start": "2025-02-01",
          "value": 4812.01
         },
         {
          "end": "2025-07-31",
          "filed": "2026-08-27",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": 2272.39
         }
        ],
        "start": "2025-08-01",
        "value": 2539.62
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-08-27",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 2856.53
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/RevenueFromContractWithCustomerIncludingAssessedTax.json",
      "source": "filing",
      "tag": "RevenueFromContractWithCustomerIncludingAssessedTax",
      "unit": "usd",
      "value": 5396.15
     },
     {
      "filed": "2026-08-27",
      "forms": "10-K, 10-Q",
      "key": "gross_profit",
      "label": "Gross profit",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": 0.7519,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-08-27",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-05",
          "form": "10-K",
          "start": "2025-02-01",
          "value": 3593.08
         },
         {
          "end": "2025-07-31",
          "filed": "2026-08-27",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": 1675.96
         }
        ],
        "start": "2025-08-01",
        "value": 1917.12
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-08-27",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 2140.25
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/GrossProfit.json",
      "source": "filing",
      "tag": "GrossProfit",
      "unit": "usd",
      "value": 4057.36
     },
     {
      "filed": "2026-08-27",
      "forms": "10-K, 10-Q",
      "key": "ebit",
      "label": "EBIT",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": -0.0246387,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-08-27",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-05",
          "form": "10-K",
          "start": "2025-02-01",
          "value": -293.292
         },
         {
          "end": "2025-07-31",
          "filed": "2026-08-27",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": -224.17
         }
        ],
        "start": "2025-08-01",
        "value": -69.122
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-08-27",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": -63.832
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/OperatingIncomeLoss.json",
      "source": "filing",
      "tag": "OperatingIncomeLoss",
      "unit": "usd",
      "value": -132.954
     },
     {
      "filed": null,
      "forms": "-",
      "key": "da",
      "label": "D&A",
      "method": "unavailable",
      "note": null,
      "periods": [],
      "raw_url": null,
      "source": "default",
      "tag": null,
      "unit": "usd",
      "value": null
     },
     {
      "key": "ebitda",
      "label": "EBITDA",
      "method": "EBIT plus D&A",
      "source": "derived",
      "unit": "usd",
      "value": null
     },
     {
      "filed": "2026-08-27",
      "forms": "10-K, 10-Q",
      "key": "sbc",
      "label": "Stock-based compensation",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": 0.230536,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-08-27",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-05",
          "form": "10-K",
          "start": "2025-02-01",
          "value": 1096.68
         },
         {
          "end": "2025-07-31",
          "filed": "2026-08-27",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": 527.292
         }
        ],
        "start": "2025-08-01",
        "value": 569.387
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-08-27",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 674.617
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/ShareBasedCompensation.json",
      "source": "filing",
      "tag": "ShareBasedCompensation",
      "unit": "usd",
      "value": 1244.0
     },
     {
      "filed": "2026-08-27",
      "forms": "10-K, 10-Q",
      "key": "net_income",
      "label": "Net income",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-08-27",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-05",
          "form": "10-K",
          "start": "2025-02-01",
          "value": -162.502
         },
         {
          "end": "2025-07-31",
          "filed": "2026-08-27",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": -174.417
         }
        ],
        "start": "2025-08-01",
        "value": 11.915
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-08-27",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 33.08
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/NetIncomeLoss.json",
      "source": "filing",
      "tag": "NetIncomeLoss",
      "unit": "usd",
      "value": 44.995
     },
     {
      "filed": "2026-08-27",
      "forms": "10-K, 10-Q",
      "key": "capex",
      "label": "Capital expenditure",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-08-27",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-05",
          "form": "10-K",
          "start": "2025-02-01",
          "value": 302.108
         },
         {
          "end": "2025-07-31",
          "filed": "2026-08-27",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": 116.248
         }
        ],
        "start": "2025-08-01",
        "value": 185.86
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-08-27",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 222.037
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/PaymentsToAcquirePropertyPlantAndEquipment.json",
      "source": "filing",
      "tag": "PaymentsToAcquirePropertyPlantAndEquipment",
      "unit": "usd",
      "value": 407.897
     },
     {
      "filed": "2026-08-27",
      "forms": "10-Q",
      "key": "operating_working_capital",
      "label": "Working capital, ex financing",
      "method": "derived: current assets less cash and short-term investments, less current liabilities other than current debt and leases",
      "note": "22.1mm of current debt and leases taken back out of current liabilities",
      "pct_of_revenue": -0.457047,
      "periods": [],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent.json",
      "source": "derived",
      "tag": "AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent",
      "unit": "usd",
      "value": -2466.29
     },
     {
      "filed": "2026-08-27",
      "forms": "10-K, 10-Q",
      "key": "diluted_shares",
      "label": "Diluted shares (mm)",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-08-27",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-05",
          "form": "10-K",
          "start": "2025-02-01",
          "value": 1002.3
         },
         {
          "end": "2025-07-31",
          "filed": "2026-08-27",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": 996.73
         }
        ],
        "start": "2025-08-01",
        "value": 5.574
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-08-27",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 1038.03
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/WeightedAverageNumberOfDilutedSharesOutstanding.json",
      "source": "filing",
      "tag": "WeightedAverageNumberOfDilutedSharesOutstanding",
      "unit": "shares",
      "value": 1022.79
     }
    ],
    "name": "CROWDSTRIKE HOLDINGS, INC.",
    "provenance": [
     {
      "concept": "revenue",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "RevenueFromContractWithCustomerIncludingAssessedTax"
     },
     {
      "concept": "EBIT",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "OperatingIncomeLoss"
     },
     {
      "concept": "long-term debt",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "LongTermDebtNoncurrent"
     },
     {
      "concept": "current debt",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "total debt",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, non-current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, total",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "operating lease liability, non-current",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "OperatingLeaseLiabilityNoncurrent"
     },
     {
      "concept": "operating lease liability, current",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "OperatingLeaseLiabilityCurrent"
     },
     {
      "concept": "convertible notes, non-current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "convertible notes, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "gross profit",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "GrossProfit"
     },
     {
      "concept": "D&A",
      "filed": null,
      "form": null,
      "method": "unavailable",
      "note": null,
      "period": null,
      "tag": null
     },
     {
      "concept": "stock-based compensation",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "ShareBasedCompensation"
     },
     {
      "concept": "net income",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "NetIncomeLoss"
     },
     {
      "concept": "pre-tax income",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest"
     },
     {
      "concept": "income tax expense",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "IncomeTaxExpenseBenefit"
     },
     {
      "concept": "interest expense",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "InterestExpenseNonoperating"
     },
     {
      "concept": "operating lease cost",
      "filed": "2026-03-05",
      "form": "10-K",
      "method": "latest filed fiscal year, not trailing twelve months",
      "note": "the filer reports this only annually, so the twelve months ending on the latest balance-sheet date cannot be constructed; this is the most recent full year",
      "period": "2025-02-01..2026-01-31",
      "tag": "OperatingLeaseCost"
     },
     {
      "concept": "capital expenditure",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "PaymentsToAcquirePropertyPlantAndEquipment"
     },
     {
      "concept": "cash from operations",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "NetCashProvidedByUsedInOperatingActivities"
     },
     {
      "concept": "diluted shares",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "WeightedAverageNumberOfDilutedSharesOutstanding"
     },
     {
      "concept": "basic shares",
      "filed": "2026-08-27",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "WeightedAverageNumberOfSharesOutstandingBasic"
     },
     {
      "concept": "cash and equivalents",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "CashAndCashEquivalentsAtCarryingValue"
     },
     {
      "concept": "short-term investments",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found (ShortTermInvestments (newest 2025-01-31)); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "non-controlling interest",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "MinorityInterest"
     },
     {
      "concept": "preferred stock",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "PreferredStockValue"
     },
     {
      "concept": "current assets",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "AssetsCurrent"
     },
     {
      "concept": "current liabilities",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "LiabilitiesCurrent"
     },
     {
      "concept": "deferred revenue, current",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "ContractWithCustomerLiabilityCurrent"
     },
     {
      "concept": "deferred revenue, non-current",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "ContractWithCustomerLiabilityNoncurrent"
     },
     {
      "concept": "operating working capital",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "derived: current assets less cash and short-term investments, less current liabilities other than current debt and leases",
      "note": "22.1mm of current debt and leases taken back out of current liabilities",
      "period": "2026-07-31",
      "tag": "AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent"
     }
    ],
    "short_name": "CrowdStrike",
    "ticker": "CRWD",
    "ttm_end": "2026-07-31"
   },
   "wacc": {
    "notes": [
     "Peer regressions: R-squared runs 0.11 to 0.20 and the slope standard error 0.29 to 0.39 across 3 names, each on at least 104 weekly observations. The median asset beta pools these estimates; it does not sharpen any one of them.",
     "TTM EBIT of -133mm is negative, so interest coverage carries no signal about default risk for a company spending its operating margin on growth. The rating is pinned at Baa2/BBB, the lowest investment grade. Set cost_of_debt.override_rate if the issuer carries an agency rating or has priced debt recently.",
     "CRWD is net cash by 4,230mm. Weights still use gross debt of 746mm, because the tax shield attaches to debt outstanding and not to a net position. At a 0.3% debt weight the WACC is 2bp below the cost of equity."
    ],
    "rows": [
     {
      "kind": "rate",
      "label": "Risk-free rate",
      "source": "assumptions file override",
      "value": 0.0483
     },
     {
      "kind": "rate",
      "label": "Equity risk premium",
      "source": "assumption: market.equity_risk_premium",
      "value": 0.05
     },
     {
      "kind": "beta",
      "label": "Levered beta",
      "source": "median of 3 peer unlevered betas (DDOG, MDB, ZS), relevered at 0.00x D/E and a 24.0% tax rate",
      "value": 1.28889
     },
     {
      "kind": "beta",
      "label": "Unlevered beta",
      "source": "Hamada on each peer at its own D/E and a 24.0% tax rate, then the median. raw adjustment applied to each peer regression",
      "value": 1.28546
     },
     {
      "kind": "rate",
      "label": "Size premium",
      "source": "assumption: market.size_premium",
      "value": 0.0
     },
     {
      "kind": "rate",
      "label": "Pre-tax cost of debt",
      "source": "synthetic: interest coverage not meaningful, pinned at Baa2/BBB, 1.83% over the risk-free rate",
      "value": 0.0666
     },
     {
      "kind": "rate",
      "label": "Tax rate",
      "source": "assumption: tax.marginal_tax_rate",
      "value": 0.24
     },
     {
      "kind": "rate",
      "label": "After-tax cost of debt",
      "source": "6.66% x (1 - 24.0%)",
      "value": 0.050616
     },
     {
      "kind": "usd_mm",
      "label": "Market value of equity",
      "source": "207.80 x 1,022.8mm diluted shares",
      "value": 212535.0
     },
     {
      "kind": "usd_mm",
      "label": "Total debt (book)",
      "source": "EV bridge at book value, operating leases excluded, EBITDA basis (ASC 842)",
      "value": 746.216
     },
     {
      "kind": "ratio",
      "label": "Debt / equity",
      "source": "book debt over market equity",
      "value": 0.00351103
     },
     {
      "kind": "ratio",
      "label": "Weight of equity",
      "source": "E / (D + E) on 213,281mm",
      "value": 0.996501
     },
     {
      "kind": "ratio",
      "label": "Weight of debt",
      "source": "D / (D + E) on gross debt, not net",
      "value": 0.00349874
     },
     {
      "kind": "rate",
      "label": "Cost of equity",
      "source": "CAPM: risk-free + beta x ERP + size premium",
      "value": 0.112744
     },
     {
      "kind": "rate",
      "label": "WACC",
      "source": "99.7% x 11.27% + 0.3% x 5.06%",
      "value": 0.112527
     }
    ],
    "wacc": 0.112527
   }
  },
  "DDOG": {
   "bridge": {
    "convention": "operating leases excluded, EBITDA basis (ASC 842)",
    "enterprise_value": 78659.4,
    "notes": [
     "Convertible notes of 986mm are carried as debt because no conversion price was supplied. If they are in the money their shares are already inside diluted WASO and enterprise value is overstated by up to that amount. Set convertibles.conversion_price from the notes footnote to resolve this.",
     "Enterprise value sits 4,000mm below the market capitalisation because cash and short-term investments of 4,985mm exceed the 986mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this."
    ],
    "rows": [
     [
      "Share price",
      225.27
     ],
     [
      "Diluted shares (mm)",
      366.934
     ],
     [
      "Equity value",
      82659.3
     ],
     [
      "+ Straight debt",
      0.0
     ],
     [
      "+ Convertible notes",
      985.545
     ],
     [
      "+ Finance leases",
      0.0
     ],
     [
      "+ Operating leases",
      0.0
     ],
     [
      "+ Preferred stock",
      0.0
     ],
     [
      "+ Non-controlling interest",
      0.0
     ],
     [
      "- Cash and equivalents",
      -434.957
     ],
     [
      "- Short-term investments",
      -4550.48
     ],
     [
      "Enterprise value",
      78659.4
     ]
    ]
   },
   "comps": {
    "exclusions": [],
    "flags": [
     {
      "flag": "Enterprise value sits 4,230mm below the market capitalisation because cash and short-term investments of 5,014mm exceed the 784mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBITDA NM: EBITDA (after operating lease cost, per ASC 842) cannot be formed from this filer's tags",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBIT NM: EBIT margin -2.5%",
      "ticker": "CRWD"
     },
     {
      "flag": "P/E NM: 4,724x exceeds the 75x cut-off on a net margin of 0.8%",
      "ticker": "CRWD"
     },
     {
      "flag": "Enterprise value sits 2,385mm below the market capitalisation because cash and short-term investments of 2,411mm exceed the 26mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBITDA NM: 3,202x exceeds the 100x cut-off on an EBITDA margin of 0.3%",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBIT NM: EBIT margin -0.5%",
      "ticker": "MDB"
     },
     {
      "flag": "P/E NM: 496x exceeds the 75x cut-off on a net margin of 2.1%",
      "ticker": "MDB"
     },
     {
      "flag": "Convertible notes of 1,696mm are carried as debt because no conversion price was supplied. If they are in the money their shares are already inside diluted WASO and enterprise value is overstated by up to that amount. Set convertibles.conversion_price from the notes footnote to resolve this.",
      "ticker": "ZS"
     },
     {
      "flag": "Enterprise value sits 1,778mm below the market capitalisation because cash and short-term investments of 3,474mm exceed the 1,696mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBITDA NM: 1,626x exceeds the 100x cut-off on an EBITDA margin of 0.5%",
      "ticker": "ZS"
     },
     {
      "flag": "EV carries 1,696mm of convertible notes as debt with no conversion price supplied; if they are in the money EV is overstated by up to that amount",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBIT NM: EBIT margin -4.0%",
      "ticker": "ZS"
     },
     {
      "flag": "P/E NM: GAAP net loss",
      "ticker": "ZS"
     }
    ],
    "implied": {
     "columns": [
      "n",
      "Target metric",
      "Peer p25",
      "Peer p75",
      "Implied EV low",
      "Implied EV high",
      "Implied price low",
      "Implied price high"
     ],
     "index": [
      "EV/Revenue",
      "EV/Gross Profit"
     ],
     "values": [
      [
       3,
       3966.72,
       8.52448,
       24.1219,
       33814.3,
       95685.0,
       103.054,
       271.669
      ],
      [
       3,
       3154.03,
       11.4544,
       32.302,
       36127.6,
       101881.0,
       109.359,
       288.557
      ]
     ]
    },
    "notes": [
     "Enterprise value on the basis: operating leases excluded, EBITDA basis (ASC 842).",
     "Earnings multiples use the figure returned by the EV bridge, so a lease-inclusive enterprise value is never divided by a post-rent EBITDA.",
     "Percentiles use numpy's linear interpolation between order statistics. With a small set they are interpolated values, not observed trades.",
     "Rule of 40 is TTM revenue growth plus TTM EBITDA margin, in points. The free cash flow margin variant is common in growth equity; EBITDA margin is used here because it is available for the whole set from filings alone.",
     "EV/EBITDA: no peer produced a meaningful value.",
     "EV/EBIT: no peer produced a meaningful value.",
     "P/E: no peer produced a meaningful value.",
     "EV/EBITDA is not applied: no peer in the set produced a meaningful EV/EBITDA, so there is no percentile to apply.",
     "EV/EBIT is not applied: no peer in the set produced a meaningful EV/EBIT, so there is no percentile to apply.",
     "P/E is not applied: no peer in the set produced a meaningful P/E, so there is no percentile to apply."
    ],
    "peers": [
     "CRWD",
     "MDB",
     "ZS"
    ],
    "stats": {
     "columns": [
      "EV/Revenue",
      "EV/Gross Profit",
      "EV/EBITDA",
      "EV/EBIT",
      "P/E"
     ],
     "index": [
      "n",
      "Min",
      "p25",
      "Median",
      "p75",
      "Max"
     ],
     "values": [
      [
       3.0,
       3.0,
       0.0,
       0.0,
       0.0
      ],
      [
       7.40773,
       9.64489,
       null,
       null,
       null
      ],
      [
       8.52448,
       11.4544,
       null,
       null,
       null
      ],
      [
       9.64124,
       13.2639,
       null,
       null,
       null
      ],
      [
       24.1219,
       32.302,
       null,
       null,
       null
      ],
      [
       38.6026,
       51.34,
       null,
       null,
       null
      ]
     ]
    },
    "table": {
     "columns": [
      "Price",
      "Market cap",
      "EV",
      "Revenue",
      "Rev growth",
      "Gross margin",
      "EBITDA margin",
      "EV/Revenue",
      "EV/Gross Profit",
      "EV/EBITDA",
      "EV/EBIT",
      "P/E"
     ],
     "index": [
      "CRWD",
      "MDB",
      "ZS"
     ],
     "values": [
      [
       207.8,
       212535.0,
       208305.0,
       5396.15,
       0.243036,
       0.7519,
       null,
       38.6026,
       51.34,
       null,
       null,
       null
      ],
      [
       358.38,
       29214.2,
       26829.4,
       2782.77,
       0.254523,
       0.726877,
       0.00301103,
       9.64124,
       13.2639,
       null,
       null,
       null
      ],
      [
       166.1,
       26612.4,
       24834.6,
       3352.52,
       0.254163,
       0.768047,
       0.00455687,
       7.40773,
       9.64489,
       null,
       null,
       null
      ]
     ]
    }
   },
   "dcf": {
    "checks": [
     "Terminal growth of 2.50% sits below the 4.83% risk-free rate, so the perpetuity does not outgrow the long bond.",
     "The Gordon terminal value implies an exit multiple of 6.9x terminal EBITDA of 1,599mm, restated onto the exit method's whole-period discount clock so the comparison is like for like.",
     "FLAG: Gordon terminal value is 78% of enterprise value, above the 75% mark. The valuation is a bet on the terminal assumption, not on the forecast. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "Value driver terminal value is 74% of enterprise value.",
     "FLAG: Steady-state reinvestment at 2.50% growth is 28mm on 1,108mm of NOPAT, a reinvestment rate of 2.5%. It implies a terminal ROIC of 100.5%, above the 60% mark. A perpetual return that far above the cost of capital assumes no competitor ever arrives.",
     "The value driver runs at ROIC equal to the 12.97% WACC, so its terminal value is NOPAT/WACC, 8,538mm, and the 2.50% growth rate changes it by nothing at all. Growth priced at the cost of capital is worth exactly what it costs.",
     "Value-driver terminal value of 8,538mm against 10,313mm for Gordon on the same steady state. The two are one statement whenever the reinvestment agrees: Gordon spends 28mm in the first perpetuity year, capex plus the working-capital change less D&A, and the value driver derives 213mm, being 2.50% growth at a 13.0% return on 1,108mm of NOPAT. The value driver reinvests 186mm more, which is 1,775mm off the terminal value.",
     "Gordon as reported is 10,394mm, struck on the final explicit year grown at 2.50% rather than on that steady state. The difference between the two Gordon figures is the shortcut flow, not a difference of method.",
     "NOPAT is struck at a 24.0% tax rate, with no benefit taken on a loss year, since a loss creates a carryforward rather than a refund. Set dcf.nol.track to carry that carryforward forward."
    ],
    "enterprise_value": {
     "exit_multiple": null,
     "gordon": 7702.44,
     "value_driver": 6630.31
    },
    "equity_value": {
     "exit_multiple": null,
     "gordon": 11702.3,
     "value_driver": 10630.2
    },
    "headline": "gordon",
    "notes": [
     "SBC is left inside EBIT, where the filer charged it. Nothing is added back, because nothing was taken out.",
     "Working capital is carried at -5.0% of revenue, so growth releases cash: customers are billed ahead of delivery. The year one change is measured against that same ratio applied to TTM revenue, not against the reported -808mm, -20.4% of revenue once current debt and leases are taken out, which keeps the path free of a one-time step that was never an operating event; setting dcf.nwc_pct_revenue to the reported ratio starts the path from the balance instead.",
     "No exit multiple is available, so only the Gordon value is reported. Set dcf.exit_multiple or run the comps to supply a peer median. A multiple is not invented here.",
     "The value-driver terminal value uses a terminal ROIC of 12.97%, the WACC, because dcf.terminal.terminal_roic is null. That is the competitive-equilibrium assumption: growth in perpetuity creates no value, and the terminal value is NOPAT/WACC whatever g is set to."
    ],
    "per_share": {
     "exit_multiple": null,
     "gordon": 31.8922,
     "value_driver": 28.9703
    },
    "projection": {
     "columns": [
      "Year 1",
      "Year 2",
      "Year 3",
      "Year 4",
      "Year 5"
     ],
     "index": [
      "Revenue",
      "Growth",
      "EBIT",
      "EBIT margin",
      "Taxes",
      "NOPAT",
      "D&A",
      "Capex",
      "Change in NWC",
      "SBC",
      "FCFF",
      "Discount factor",
      "PV"
     ],
     "values": [
      [
       4760.07,
       5533.58,
       6225.28,
       6769.99,
       7108.49
      ],
      [
       0.2,
       0.1625,
       0.125,
       0.0875,
       0.05
      ],
      [
       19.5948,
       293.763,
       635.341,
       1022.47,
       1421.7
      ],
      [
       0.00411649,
       0.0530874,
       0.102058,
       0.151029,
       0.2
      ],
      [
       4.70275,
       70.5032,
       152.482,
       245.392,
       341.208
      ],
      [
       14.892,
       223.26,
       482.859,
       777.074,
       1080.49
      ],
      [
       119.002,
       138.34,
       155.632,
       169.25,
       177.712
      ],
      [
       142.802,
       166.007,
       186.758,
       203.1,
       213.255
      ],
      [
       -39.6672,
       -38.6756,
       -34.5849,
       -27.2356,
       -16.925
      ],
      [
       987.644,
       1148.14,
       1291.65,
       1404.67,
       1474.91
      ],
      [
       30.7589,
       234.268,
       486.318,
       770.46,
       1061.87
      ],
      [
       0.940839,
       0.832811,
       0.737186,
       0.652542,
       0.577616
      ],
      [
       28.9392,
       195.101,
       358.507,
       502.757,
       613.355
      ]
     ]
    },
    "shares": 366.934,
    "wacc": 0.129715
   },
   "football": {
    "price": 225.27,
    "rows": [
     {
      "high": 288.15,
      "label": "52-week trading range",
      "low": 102.615
     },
     {
      "high": 271.669,
      "label": "Comps: EV/Revenue",
      "low": 103.054
     },
     {
      "high": 288.557,
      "label": "Comps: EV/Gross Profit",
      "low": 109.359
     },
     {
      "high": 38.7925,
      "label": "DCF: Gordon growth",
      "low": 27.6553
     }
    ],
    "subtitle": "TTM to 2026-06-30. DCF bands span the sensitivity grids."
   },
   "price": {
    "close": 225.27,
    "date": "2026-09-09",
    "high_52w": 288.15,
    "low_52w": 102.615
   },
   "sensitivity": {
    "exit": null,
    "growth": {
     "columns": [
      "1.5%",
      "2.0%",
      "2.5%",
      "3.0%",
      "3.5%"
     ],
     "index": [
      "11.5%",
      "12.2%",
      "13.0%",
      "13.7%",
      "14.5%"
     ],
     "values": [
      [
       33.8136,
       34.8612,
       36.0255,
       37.3274,
       38.7925
      ],
      [
       31.9414,
       32.8233,
       33.7959,
       34.874,
       36.0757
      ],
      [
       30.3201,
       31.0703,
       31.8922,
       32.7964,
       33.7961
      ],
      [
       28.9033,
       29.5473,
       30.2487,
       31.0155,
       31.8574
      ],
      [
       27.6553,
       28.2126,
       28.8165,
       29.473,
       30.1894
      ]
     ]
    }
   },
   "statements": {
    "cik": 1561550,
    "edgar_url": "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1561550&type=10-&dateb=&owner=include&count=40",
    "lines": [
     {
      "filed": "2026-08-06",
      "forms": "10-K, 10-Q",
      "key": "revenue",
      "label": "Revenue",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2025-01-01..2025-12-31 less 2025-01-01..2025-06-30",
        "end": "2025-12-31",
        "filed": "2026-08-06",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-12-31",
          "filed": "2026-02-18",
          "form": "10-K",
          "start": "2025-01-01",
          "value": 3427.16
         },
         {
          "end": "2025-06-30",
          "filed": "2026-08-06",
          "form": "10-Q",
          "start": "2025-01-01",
          "value": 1588.31
         }
        ],
        "start": "2025-07-01",
        "value": 1838.85
       },
       {
        "derived_from": null,
        "end": "2026-06-30",
        "filed": "2026-08-06",
        "form": "10-Q",
        "start": "2026-01-01",
        "value": 2127.88
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/RevenueFromContractWithCustomerExcludingAssessedTax.json",
      "source": "filing",
      "tag": "RevenueFromContractWithCustomerExcludingAssessedTax",
      "unit": "usd",
      "value": 3966.72
     },
     {
      "filed": "2026-08-06",
      "forms": "10-K, 10-Q",
      "key": "gross_profit",
      "label": "Gross profit",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": 0.795123,
      "periods": [
       {
        "derived_from": "2025-01-01..2025-12-31 less 2025-01-01..2025-06-30",
        "end": "2025-12-31",
        "filed": "2026-08-06",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-12-31",
          "filed": "2026-02-18",
          "form": "10-K",
          "start": "2025-01-01",
          "value": 2740.2
         },
         {
          "end": "2025-06-30",
          "filed": "2026-08-06",
          "form": "10-Q",
          "start": "2025-01-01",
          "value": 1264.71
         }
        ],
        "start": "2025-07-01",
        "value": 1475.49
       },
       {
        "derived_from": null,
        "end": "2026-06-30",
        "filed": "2026-08-06",
        "form": "10-Q",
        "start": "2026-01-01",
        "value": 1678.54
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/GrossProfit.json",
      "source": "filing",
      "tag": "GrossProfit",
      "unit": "usd",
      "value": 3154.03
     },
     {
      "filed": "2026-08-06",
      "forms": "10-K, 10-Q",
      "key": "ebit",
      "label": "EBIT",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": 0.00411649,
      "periods": [
       {
        "derived_from": "2025-01-01..2025-12-31 less 2025-01-01..2025-06-30",
        "end": "2025-12-31",
        "filed": "2026-08-06",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-12-31",
          "filed": "2026-02-18",
          "form": "10-K",
          "start": "2025-01-01",
          "value": -44.373
         },
         {
          "end": "2025-06-30",
          "filed": "2026-08-06",
          "form": "10-Q",
          "start": "2025-01-01",
          "value": -47.92
         }
        ],
        "start": "2025-07-01",
        "value": 3.547
       },
       {
        "derived_from": null,
        "end": "2026-06-30",
        "filed": "2026-08-06",
        "form": "10-Q",
        "start": "2026-01-01",
        "value": 12.782
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/OperatingIncomeLoss.json",
      "source": "filing",
      "tag": "OperatingIncomeLoss",
      "unit": "usd",
      "value": 16.329
     },
     {
      "filed": "2026-08-06",
      "forms": "10-K, 10-Q",
      "key": "da",
      "label": "D&A",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2025-01-01..2025-12-31 less 2025-01-01..2025-06-30",
        "end": "2025-12-31",
        "filed": "2026-08-06",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-12-31",
          "filed": "2026-02-18",
          "form": "10-K",
          "start": "2025-01-01",
          "value": 49.2
         },
         {
          "end": "2025-06-30",
          "filed": "2026-08-06",
          "form": "10-Q",
          "start": "2025-01-01",
          "value": 21.3
         }
        ],
        "start": "2025-07-01",
        "value": 27.9
       },
       {
        "derived_from": null,
        "end": "2026-06-30",
        "filed": "2026-08-06",
        "form": "10-Q",
        "start": "2026-01-01",
        "value": 34.1
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/DepreciationDepletionAndAmortization.json",
      "source": "filing",
      "tag": "DepreciationDepletionAndAmortization",
      "unit": "usd",
      "value": 62.0
     },
     {
      "key": "ebitda",
      "label": "EBITDA",
      "method": "EBIT plus D&A",
      "pct_of_revenue": 0.0197465,
      "source": "derived",
      "unit": "usd",
      "value": 78.329
     },
     {
      "filed": "2026-08-06",
      "forms": "10-K, 10-Q",
      "key": "sbc",
      "label": "Stock-based compensation",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": 0.207485,
      "periods": [
       {
        "derived_from": "2025-01-01..2025-12-31 less 2025-01-01..2025-06-30",
        "end": "2025-12-31",
        "filed": "2026-08-06",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-12-31",
          "filed": "2026-02-18",
          "form": "10-K",
          "start": "2025-01-01",
          "value": 750.671
         },
         {
          "end": "2025-06-30",
          "filed": "2026-08-06",
          "form": "10-Q",
          "start": "2025-01-01",
          "value": 344.727
         }
        ],
        "start": "2025-07-01",
        "value": 405.944
       },
       {
        "derived_from": null,
        "end": "2026-06-30",
        "filed": "2026-08-06",
        "form": "10-Q",
        "start": "2026-01-01",
        "value": 417.093
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/ShareBasedCompensation.json",
      "source": "filing",
      "tag": "ShareBasedCompensation",
      "unit": "usd",
      "value": 823.037
     },
     {
      "filed": "2026-08-06",
      "forms": "10-K, 10-Q",
      "key": "net_income",
      "label": "Net income",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2025-01-01..2025-12-31 less 2025-01-01..2025-06-30",
        "end": "2025-12-31",
        "filed": "2026-08-06",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-12-31",
          "filed": "2026-02-18",
          "form": "10-K",
          "start": "2025-01-01",
          "value": 107.741
         },
         {
          "end": "2025-06-30",
          "filed": "2026-08-06",
          "form": "10-Q",
          "start": "2025-01-01",
          "value": 27.289
         }
        ],
        "start": "2025-07-01",
        "value": 80.452
       },
       {
        "derived_from": null,
        "end": "2026-06-30",
        "filed": "2026-08-06",
        "form": "10-Q",
        "start": "2026-01-01",
        "value": 97.132
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/NetIncomeLoss.json",
      "source": "filing",
      "tag": "NetIncomeLoss",
      "unit": "usd",
      "value": 177.584
     },
     {
      "filed": "2026-08-06",
      "forms": "10-K, 10-Q",
      "key": "capex",
      "label": "Capital expenditure",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2025-01-01..2025-12-31 less 2025-01-01..2025-06-30",
        "end": "2025-12-31",
        "filed": "2026-08-06",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-12-31",
          "filed": "2026-02-18",
          "form": "10-K",
          "start": "2025-01-01",
          "value": 49.578
         },
         {
          "end": "2025-06-30",
          "filed": "2026-08-06",
          "form": "10-Q",
          "start": "2025-01-01",
          "value": 23.9
         }
        ],
        "start": "2025-07-01",
        "value": 25.678
       },
       {
        "derived_from": null,
        "end": "2026-06-30",
        "filed": "2026-08-06",
        "form": "10-Q",
        "start": "2026-01-01",
        "value": 21.247
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/PaymentsToAcquirePropertyPlantAndEquipment.json",
      "source": "filing",
      "tag": "PaymentsToAcquirePropertyPlantAndEquipment",
      "unit": "usd",
      "value": 46.925
     },
     {
      "filed": "2026-08-06",
      "forms": "10-Q",
      "key": "operating_working_capital",
      "label": "Working capital, ex financing",
      "method": "derived: current assets less cash and short-term investments, less current liabilities other than current debt and leases",
      "note": "44.2mm of current debt and leases taken back out of current liabilities",
      "pct_of_revenue": -0.203606,
      "periods": [],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent.json",
      "source": "derived",
      "tag": "AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent",
      "unit": "usd",
      "value": -807.648
     },
     {
      "filed": "2026-08-06",
      "forms": "10-K, 10-Q",
      "key": "diluted_shares",
      "label": "Diluted shares (mm)",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "periods": [
       {
        "derived_from": "2025-01-01..2025-12-31 less 2025-01-01..2025-06-30",
        "end": "2025-12-31",
        "filed": "2026-08-06",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-12-31",
          "filed": "2026-02-18",
          "form": "10-K",
          "start": "2025-01-01",
          "value": 363.472
         },
         {
          "end": "2025-06-30",
          "filed": "2026-08-06",
          "form": "10-Q",
          "start": "2025-01-01",
          "value": 361.289
         }
        ],
        "start": "2025-07-01",
        "value": 2.183
       },
       {
        "derived_from": null,
        "end": "2026-06-30",
        "filed": "2026-08-06",
        "form": "10-Q",
        "start": "2026-01-01",
        "value": 368.271
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/WeightedAverageNumberOfDilutedSharesOutstanding.json",
      "source": "filing",
      "tag": "WeightedAverageNumberOfDilutedSharesOutstanding",
      "unit": "shares",
      "value": 366.934
     }
    ],
    "name": "Datadog, Inc.",
    "provenance": [
     {
      "concept": "revenue",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "RevenueFromContractWithCustomerExcludingAssessedTax"
     },
     {
      "concept": "EBIT",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "OperatingIncomeLoss"
     },
     {
      "concept": "long-term debt",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "current debt",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "total debt",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, non-current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, total",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "operating lease liability, non-current",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-30",
      "tag": "OperatingLeaseLiabilityNoncurrent"
     },
     {
      "concept": "operating lease liability, current",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-30",
      "tag": "OperatingLeaseLiabilityCurrent"
     },
     {
      "concept": "convertible notes, non-current",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-30",
      "tag": "ConvertibleLongTermNotesPayable"
     },
     {
      "concept": "convertible notes, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found (ConvertibleNotesPayableCurrent (newest 2025-12-31)); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "gross profit",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "GrossProfit"
     },
     {
      "concept": "D&A",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "DepreciationDepletionAndAmortization"
     },
     {
      "concept": "stock-based compensation",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "ShareBasedCompensation"
     },
     {
      "concept": "net income",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "NetIncomeLoss"
     },
     {
      "concept": "pre-tax income",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest"
     },
     {
      "concept": "income tax expense",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "IncomeTaxExpenseBenefit"
     },
     {
      "concept": "interest expense",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "InterestExpenseNonoperating"
     },
     {
      "concept": "operating lease cost",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "OperatingLeaseCost"
     },
     {
      "concept": "capital expenditure",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "PaymentsToAcquirePropertyPlantAndEquipment"
     },
     {
      "concept": "cash from operations",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "NetCashProvidedByUsedInOperatingActivities"
     },
     {
      "concept": "diluted shares",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "WeightedAverageNumberOfDilutedSharesOutstanding"
     },
     {
      "concept": "basic shares",
      "filed": "2026-08-06",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "period": "2025-07-01..2025-12-31, 2026-01-01..2026-06-30",
      "tag": "WeightedAverageNumberOfSharesOutstandingBasic"
     },
     {
      "concept": "cash and equivalents",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-30",
      "tag": "CashAndCashEquivalentsAtCarryingValue"
     },
     {
      "concept": "short-term investments",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-30",
      "tag": "AvailableForSaleSecuritiesDebtSecuritiesCurrent"
     },
     {
      "concept": "non-controlling interest",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "preferred stock",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "current assets",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-30",
      "tag": "AssetsCurrent"
     },
     {
      "concept": "current liabilities",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-30",
      "tag": "LiabilitiesCurrent"
     },
     {
      "concept": "deferred revenue, current",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-30",
      "tag": "ContractWithCustomerLiabilityCurrent"
     },
     {
      "concept": "deferred revenue, non-current",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-30",
      "tag": "ContractWithCustomerLiabilityNoncurrent"
     },
     {
      "concept": "operating working capital",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "derived: current assets less cash and short-term investments, less current liabilities other than current debt and leases",
      "note": "44.2mm of current debt and leases taken back out of current liabilities",
      "period": "2026-06-30",
      "tag": "AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent"
     }
    ],
    "short_name": "Datadog",
    "ticker": "DDOG",
    "ttm_end": "2026-06-30"
   },
   "wacc": {
    "notes": [
     "Peer regressions: R-squared runs 0.13 to 0.24 and the slope standard error 0.28 to 0.39 across 3 names, each on at least 104 weekly observations. The median asset beta pools these estimates; it does not sharpen any one of them.",
     "DDOG is net cash by 4,000mm. Weights still use gross debt of 986mm, because the tax shield attaches to debt outstanding and not to a net position. At a 1.2% debt weight the WACC is 5bp below the cost of equity."
    ],
    "rows": [
     {
      "kind": "rate",
      "label": "Risk-free rate",
      "source": "assumptions file override",
      "value": 0.0483
     },
     {
      "kind": "rate",
      "label": "Equity risk premium",
      "source": "assumption: market.equity_risk_premium",
      "value": 0.05
     },
     {
      "kind": "beta",
      "label": "Levered beta",
      "source": "median of 3 peer unlevered betas (CRWD, MDB, ZS), relevered at 0.01x D/E and a 24.0% tax rate",
      "value": 1.63882
     },
     {
      "kind": "beta",
      "label": "Unlevered beta",
      "source": "Hamada on each peer at its own D/E and a 24.0% tax rate, then the median. raw adjustment applied to each peer regression",
      "value": 1.6241
     },
     {
      "kind": "rate",
      "label": "Size premium",
      "source": "assumption: market.size_premium",
      "value": 0.0
     },
     {
      "kind": "rate",
      "label": "Pre-tax cost of debt",
      "source": "synthetic: EBIT/interest of 1.4x maps to B3/B-, 6.44% over the risk-free rate",
      "value": 0.1127
     },
     {
      "kind": "rate",
      "label": "Tax rate",
      "source": "assumption: tax.marginal_tax_rate",
      "value": 0.24
     },
     {
      "kind": "rate",
      "label": "After-tax cost of debt",
      "source": "11.27% x (1 - 24.0%)",
      "value": 0.085652
     },
     {
      "kind": "usd_mm",
      "label": "Market value of equity",
      "source": "225.27 x 366.9mm diluted shares",
      "value": 82659.3
     },
     {
      "kind": "usd_mm",
      "label": "Total debt (book)",
      "source": "EV bridge at book value, operating leases excluded, EBITDA basis (ASC 842)",
      "value": 985.545
     },
     {
      "kind": "ratio",
      "label": "Debt / equity",
      "source": "book debt over market equity",
      "value": 0.011923
     },
     {
      "kind": "ratio",
      "label": "Weight of equity",
      "source": "E / (D + E) on 83,645mm",
      "value": 0.988218
     },
     {
      "kind": "ratio",
      "label": "Weight of debt",
      "source": "D / (D + E) on gross debt, not net",
      "value": 0.0117825
     },
     {
      "kind": "rate",
      "label": "Cost of equity",
      "source": "CAPM: risk-free + beta x ERP + size premium",
      "value": 0.130241
     },
     {
      "kind": "rate",
      "label": "WACC",
      "source": "98.8% x 13.02% + 1.2% x 8.57%",
      "value": 0.129715
     }
    ],
    "wacc": 0.129715
   }
  },
  "DIS": {
   "bridge": {
    "convention": "operating leases excluded, EBITDA basis (ASC 842)",
    "enterprise_value": 235893.0,
    "notes": [],
    "rows": [
     [
      "Share price",
      105.82
     ],
     [
      "Diluted shares (mm)",
      1778.75
     ],
     [
      "Equity value",
      188227.0
     ],
     [
      "+ Straight debt",
      46041.0
     ],
     [
      "+ Convertible notes",
      0.0
     ],
     [
      "+ Finance leases",
      0.0
     ],
     [
      "+ Operating leases",
      0.0
     ],
     [
      "+ Preferred stock",
      0.0
     ],
     [
      "+ Non-controlling interest",
      6810.0
     ],
     [
      "- Cash and equivalents",
      -5185.0
     ],
     [
      "- Short-term investments",
      0.0
     ],
     [
      "Enterprise value",
      235893.0
     ]
    ]
   },
   "dcf": {
    "checks": [
     "Terminal growth of 2.50% sits below the 4.83% risk-free rate, so the perpetuity does not outgrow the long bond.",
     "The Gordon terminal value implies an exit multiple of 11.4x terminal EBITDA of 39,861mm, restated onto the exit method's whole-period discount clock so the comparison is like for like.",
     "FLAG: Gordon terminal value is 77% of enterprise value, above the 75% mark. The valuation is a bet on the terminal assumption, not on the forecast. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "Value driver terminal value is 71% of enterprise value.",
     "FLAG: Steady-state reinvestment at 2.50% growth is 687mm on 27,602mm of NOPAT, a reinvestment rate of 2.5%. It implies a terminal ROIC of 100.5%, above the 60% mark. A perpetual return that far above the cost of capital assumes no competitor ever arrives.",
     "The value driver runs at ROIC equal to the 8.73% WACC, so its terminal value is NOPAT/WACC, 316,323mm, and the 2.50% growth rate changes it by nothing at all. Growth priced at the cost of capital is worth exactly what it costs.",
     "Value-driver terminal value of 316,323mm against 432,316mm for Gordon on the same steady state. The two are one statement whenever the reinvestment agrees: Gordon spends 687mm in the first perpetuity year, capex plus the working-capital change less D&A, and the value driver derives 7,908mm, being 2.50% growth at a 8.7% return on 27,602mm of NOPAT. The value driver reinvests 7,222mm more, which is 115,993mm off the terminal value.",
     "Gordon as reported is 435,704mm, struck on the final explicit year grown at 2.50% rather than on that steady state. The difference between the two Gordon figures is the shortcut flow, not a difference of method.",
     "Capex is assumed at 3.0% of revenue against a trailing 8.8%. The gap is deliberate or it is an oversight; it is not neutral.",
     "NOPAT is struck at a 24.0% tax rate, with no benefit taken on a loss year, since a loss creates a carryforward rather than a refund. Set dcf.nol.track to carry that carryforward forward."
    ],
    "enterprise_value": {
     "exit_multiple": null,
     "gordon": 388267.0,
     "value_driver": 306338.0
    },
    "equity_value": {
     "exit_multiple": null,
     "gordon": 340601.0,
     "value_driver": 258672.0
    },
    "headline": "gordon",
    "notes": [
     "SBC is left inside EBIT, where the filer charged it. Nothing is added back, because nothing was taken out.",
     "Working capital is carried at -5.0% of revenue, so growth releases cash: customers are billed ahead of delivery. The year one change is measured against that same ratio applied to TTM revenue, not against the reported -6,771mm, -6.8% of revenue once current debt and leases are taken out, which keeps the path free of a one-time step that was never an operating event; setting dcf.nwc_pct_revenue to the reported ratio starts the path from the balance instead.",
     "No exit multiple is available, so only the Gordon value is reported. Set dcf.exit_multiple or run the comps to supply a peer median. A multiple is not invented here.",
     "The value-driver terminal value uses a terminal ROIC of 8.73%, the WACC, because dcf.terminal.terminal_roic is null. That is the competitive-equilibrium assumption: growth in perpetuity creates no value, and the terminal value is NOPAT/WACC whatever g is set to."
    ],
    "per_share": {
     "exit_multiple": null,
     "gordon": 191.483,
     "value_driver": 145.423
    },
    "projection": {
     "columns": [
      "Year 1",
      "Year 2",
      "Year 3",
      "Year 4",
      "Year 5"
     ],
     "index": [
      "Revenue",
      "Growth",
      "EBIT",
      "EBIT margin",
      "Taxes",
      "NOPAT",
      "D&A",
      "Capex",
      "Change in NWC",
      "SBC",
      "FCFF",
      "Discount factor",
      "PV"
     ],
     "values": [
      [
       118633.0,
       137911.0,
       155150.0,
       168726.0,
       177162.0
      ],
      [
       0.2,
       0.1625,
       0.125,
       0.0875,
       0.05
      ],
      [
       21885.6,
       25977.1,
       29826.1,
       33090.5,
       35432.4
      ],
      [
       0.184481,
       0.188361,
       0.192241,
       0.19612,
       0.2
      ],
      [
       5252.54,
       6234.49,
       7158.27,
       7941.72,
       8503.77
      ],
      [
       16633.1,
       19742.6,
       22667.9,
       25148.8,
       26928.6
      ],
      [
       2965.83,
       3447.78,
       3878.75,
       4218.14,
       4429.05
      ],
      [
       3559.0,
       4137.33,
       4654.5,
       5061.77,
       5314.86
      ],
      [
       -988.61,
       -963.895,
       -861.944,
       -678.781,
       -421.814
      ],
      [
       1822.8,
       2119.01,
       2383.88,
       2592.47,
       2722.09
      ],
      [
       17028.5,
       20016.9,
       22754.1,
       24983.9,
       26464.6
      ],
      [
       0.959033,
       0.882065,
       0.811275,
       0.746166,
       0.686282
      ],
      [
       16330.9,
       17656.2,
       18459.8,
       18642.2,
       18162.2
      ]
     ]
    },
    "shares": 1778.75,
    "wacc": 0.0872584
   },
   "football": {
    "price": 105.82,
    "rows": [
     {
      "high": 117.08,
      "label": "52-week trading range",
      "low": 92.42
     },
     {
      "high": 327.138,
      "label": "DCF: Gordon growth",
      "low": 133.333
     }
    ],
    "subtitle": "TTM to 2026-06-27. DCF bands span the sensitivity grids."
   },
   "price": {
    "close": 105.82,
    "date": "2026-09-10",
    "high_52w": 117.08,
    "low_52w": 92.42
   },
   "sensitivity": {
    "exit": null,
    "growth": {
     "columns": [
      "1.5%",
      "2.0%",
      "2.5%",
      "3.0%",
      "3.5%"
     ],
     "index": [
      "7.2%",
      "8.0%",
      "8.7%",
      "9.5%",
      "10.2%"
     ],
     "values": [
      [
       217.876,
       237.351,
       260.947,
       290.127,
       327.138
      ],
      [
       189.377,
       204.072,
       221.451,
       242.323,
       267.858
      ],
      [
       166.806,
       178.227,
       191.483,
       207.054,
       225.605
      ],
      [
       148.49,
       157.578,
       167.969,
       179.965,
       193.967
      ],
      [
       133.333,
       140.704,
       149.029,
       158.507,
       169.394
      ]
     ]
    }
   },
   "statements": {
    "cik": 1744489,
    "edgar_url": "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1744489&type=10-&dateb=&owner=include&count=40",
    "lines": [
     {
      "filed": "2026-08-05",
      "forms": "10-K, 10-Q",
      "key": "revenue",
      "label": "Revenue",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2024-09-29..2025-09-27 less 2024-09-29..2025-06-28",
        "end": "2025-09-27",
        "filed": "2026-08-05",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-09-27",
          "filed": "2025-11-13",
          "form": "10-K",
          "start": "2024-09-29",
          "value": 94425.0
         },
         {
          "end": "2025-06-28",
          "filed": "2026-08-05",
          "form": "10-Q",
          "start": "2024-09-29",
          "value": 71961.0
         }
        ],
        "start": "2025-06-29",
        "value": 22464.0
       },
       {
        "derived_from": null,
        "end": "2026-06-27",
        "filed": "2026-08-05",
        "form": "10-Q",
        "start": "2025-09-28",
        "value": 76397.0
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/Revenues.json",
      "source": "filing",
      "tag": "Revenues",
      "unit": "usd",
      "value": 98861.0
     },
     {
      "filed": null,
      "forms": "-",
      "key": "gross_profit",
      "label": "Gross profit",
      "method": "unavailable",
      "note": null,
      "periods": [],
      "raw_url": null,
      "source": "default",
      "tag": null,
      "unit": "usd",
      "value": null
     },
     {
      "filed": "2026-08-05",
      "forms": "10-K, 10-Q",
      "key": "ebit",
      "label": "EBIT",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": 0.184481,
      "periods": [
       {
        "derived_from": "2024-09-29..2025-09-27 less 2024-09-29..2025-06-28",
        "end": "2025-09-27",
        "filed": "2026-08-05",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-09-27",
          "filed": "2025-11-13",
          "form": "10-K",
          "start": "2024-09-29",
          "value": 17551.0
         },
         {
          "end": "2025-06-28",
          "filed": "2026-08-05",
          "form": "10-Q",
          "start": "2024-09-29",
          "value": 14071.0
         }
        ],
        "start": "2025-06-29",
        "value": 3480.0
       },
       {
        "derived_from": null,
        "end": "2026-06-27",
        "filed": "2026-08-05",
        "form": "10-Q",
        "start": "2025-09-28",
        "value": 14758.0
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/OperatingIncomeLoss.json",
      "source": "filing",
      "tag": "OperatingIncomeLoss",
      "unit": "usd",
      "value": 18238.0
     },
     {
      "filed": "2026-08-05",
      "forms": "10-K, 10-Q",
      "key": "da",
      "label": "D&A",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2024-09-29..2025-09-27 less 2024-09-29..2025-06-28",
        "end": "2025-09-27",
        "filed": "2026-08-05",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-09-27",
          "filed": "2025-11-13",
          "form": "10-K",
          "start": "2024-09-29",
          "value": 5326.0
         },
         {
          "end": "2025-06-28",
          "filed": "2026-08-05",
          "form": "10-Q",
          "start": "2024-09-29",
          "value": 3932.0
         }
        ],
        "start": "2025-06-29",
        "value": 1394.0
       },
       {
        "derived_from": null,
        "end": "2026-06-27",
        "filed": "2026-08-05",
        "form": "10-Q",
        "start": "2025-09-28",
        "value": 4135.0
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/DepreciationDepletionAndAmortization.json",
      "source": "filing",
      "tag": "DepreciationDepletionAndAmortization",
      "unit": "usd",
      "value": 5529.0
     },
     {
      "key": "ebitda",
      "label": "EBITDA",
      "method": "EBIT plus D&A",
      "pct_of_revenue": 0.240408,
      "source": "derived",
      "unit": "usd",
      "value": 23767.0
     },
     {
      "filed": "2026-08-05",
      "forms": "10-K, 10-Q",
      "key": "sbc",
      "label": "Stock-based compensation",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": 0.015365,
      "periods": [
       {
        "derived_from": "2024-09-29..2025-09-27 less 2024-09-29..2025-06-28",
        "end": "2025-09-27",
        "filed": "2026-08-05",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-09-27",
          "filed": "2025-11-13",
          "form": "10-K",
          "start": "2024-09-29",
          "value": 1363.0
         },
         {
          "end": "2025-06-28",
          "filed": "2026-08-05",
          "form": "10-Q",
          "start": "2024-09-29",
          "value": 1004.0
         }
        ],
        "start": "2025-06-29",
        "value": 359.0
       },
       {
        "derived_from": null,
        "end": "2026-06-27",
        "filed": "2026-08-05",
        "form": "10-Q",
        "start": "2025-09-28",
        "value": 1160.0
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/ShareBasedCompensation.json",
      "source": "filing",
      "tag": "ShareBasedCompensation",
      "unit": "usd",
      "value": 1519.0
     },
     {
      "filed": "2026-08-05",
      "forms": "10-K, 10-Q",
      "key": "net_income",
      "label": "Net income",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2024-09-29..2025-09-27 less 2024-09-29..2025-06-28",
        "end": "2025-09-27",
        "filed": "2026-08-05",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-09-27",
          "filed": "2025-11-13",
          "form": "10-K",
          "start": "2024-09-29",
          "value": 12404.0
         },
         {
          "end": "2025-06-28",
          "filed": "2026-08-05",
          "form": "10-Q",
          "start": "2024-09-29",
          "value": 11091.0
         }
        ],
        "start": "2025-06-29",
        "value": 1313.0
       },
       {
        "derived_from": null,
        "end": "2026-06-27",
        "filed": "2026-08-05",
        "form": "10-Q",
        "start": "2025-09-28",
        "value": 7287.0
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/NetIncomeLoss.json",
      "source": "filing",
      "tag": "NetIncomeLoss",
      "unit": "usd",
      "value": 8600.0
     },
     {
      "filed": "2026-08-05",
      "forms": "10-K, 10-Q",
      "key": "capex",
      "label": "Capital expenditure",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2024-09-29..2025-09-27 less 2024-09-29..2025-06-28",
        "end": "2025-09-27",
        "filed": "2026-08-05",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-09-27",
          "filed": "2025-11-13",
          "form": "10-K",
          "start": "2024-09-29",
          "value": 8024.0
         },
         {
          "end": "2025-06-28",
          "filed": "2026-08-05",
          "form": "10-Q",
          "start": "2024-09-29",
          "value": 6108.0
         }
        ],
        "start": "2025-06-29",
        "value": 1916.0
       },
       {
        "derived_from": null,
        "end": "2026-06-27",
        "filed": "2026-08-05",
        "form": "10-Q",
        "start": "2025-09-28",
        "value": 6780.0
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/PaymentsToAcquirePropertyPlantAndEquipment.json",
      "source": "filing",
      "tag": "PaymentsToAcquirePropertyPlantAndEquipment",
      "unit": "usd",
      "value": 8696.0
     },
     {
      "filed": "2026-08-05",
      "forms": "10-Q",
      "key": "operating_working_capital",
      "label": "Working capital, ex financing",
      "method": "derived: current assets less cash and short-term investments, less current liabilities other than current debt and leases",
      "note": "8,627.0mm of current debt and leases taken back out of current liabilities",
      "pct_of_revenue": -0.0684901,
      "periods": [],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/AssetsCurrent - LiabilitiesCurrent + LongTermDebtCurrent.json",
      "source": "derived",
      "tag": "AssetsCurrent - LiabilitiesCurrent + LongTermDebtCurrent",
      "unit": "usd",
      "value": -6771.0
     },
     {
      "filed": "2026-08-05",
      "forms": "10-K, 10-Q",
      "key": "diluted_shares",
      "label": "Diluted shares (mm)",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "periods": [
       {
        "derived_from": "2024-09-29..2025-09-27 less 2024-09-29..2025-06-28",
        "end": "2025-09-27",
        "filed": "2026-08-05",
        "form": "10-K",
        "operands": [
         {
          "end": "2025-09-27",
          "filed": "2025-11-13",
          "form": "10-K",
          "start": "2024-09-29",
          "value": 1811.0
         },
         {
          "end": "2025-06-28",
          "filed": "2026-08-05",
          "form": "10-Q",
          "start": "2024-09-29",
          "value": 1812.0
         }
        ],
        "start": "2025-06-29",
        "value": -1.0
       },
       {
        "derived_from": null,
        "end": "2026-06-27",
        "filed": "2026-08-05",
        "form": "10-Q",
        "start": "2025-09-28",
        "value": 1769.0
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/WeightedAverageNumberOfDilutedSharesOutstanding.json",
      "source": "filing",
      "tag": "WeightedAverageNumberOfDilutedSharesOutstanding",
      "unit": "shares",
      "value": 1778.75
     }
    ],
    "name": "WALT DISNEY CO/",
    "provenance": [
     {
      "concept": "revenue",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "Revenues"
     },
     {
      "concept": "EBIT",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "OperatingIncomeLoss"
     },
     {
      "concept": "long-term debt",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "LongTermDebtNoncurrent"
     },
     {
      "concept": "current debt",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "LongTermDebtCurrent"
     },
     {
      "concept": "finance lease liability, non-current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found (FinanceLeaseLiabilityNoncurrent (newest 2025-09-27)); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found (FinanceLeaseLiabilityCurrent (newest 2025-09-27)); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, total",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "operating lease liability, non-current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found (OperatingLeaseLiabilityNoncurrent (newest 2025-09-27)); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "operating lease liability, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found (OperatingLeaseLiabilityCurrent (newest 2025-09-27)); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "operating lease liability, total",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "convertible notes, non-current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "convertible notes, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "gross profit",
      "filed": null,
      "form": null,
      "method": "unavailable",
      "note": null,
      "period": null,
      "tag": null
     },
     {
      "concept": "D&A",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "DepreciationDepletionAndAmortization"
     },
     {
      "concept": "stock-based compensation",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "ShareBasedCompensation"
     },
     {
      "concept": "net income",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "NetIncomeLoss"
     },
     {
      "concept": "pre-tax income",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest"
     },
     {
      "concept": "income tax expense",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "IncomeTaxExpenseBenefit"
     },
     {
      "concept": "interest expense",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "InterestExpense carries a minus sign on some of this filer's facts; each is read as its size, since the concept is an expense",
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "InterestExpense"
     },
     {
      "concept": "operating lease cost",
      "filed": "2025-11-13",
      "form": "10-K",
      "method": "latest filed fiscal year, not trailing twelve months",
      "note": "the filer reports this only annually, so the twelve months ending on the latest balance-sheet date cannot be constructed; this is the most recent full year",
      "period": "2024-09-29..2025-09-27",
      "tag": "OperatingLeaseCost"
     },
     {
      "concept": "capital expenditure",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "PaymentsToAcquirePropertyPlantAndEquipment"
     },
     {
      "concept": "cash from operations",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "NetCashProvidedByUsedInOperatingActivities"
     },
     {
      "concept": "diluted shares",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "WeightedAverageNumberOfDilutedSharesOutstanding"
     },
     {
      "concept": "basic shares",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "WeightedAverageNumberOfSharesOutstandingBasic"
     },
     {
      "concept": "cash and equivalents",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "CashAndCashEquivalentsAtCarryingValue"
     },
     {
      "concept": "short-term investments",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "non-controlling interest",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "MinorityInterest"
     },
     {
      "concept": "preferred stock",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "PreferredStockValue"
     },
     {
      "concept": "current assets",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "AssetsCurrent"
     },
     {
      "concept": "current liabilities",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "LiabilitiesCurrent"
     },
     {
      "concept": "deferred revenue, current",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "ContractWithCustomerLiabilityCurrent"
     },
     {
      "concept": "deferred revenue, non-current",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "ContractWithCustomerLiabilityNoncurrent"
     },
     {
      "concept": "operating working capital",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "derived: current assets less cash and short-term investments, less current liabilities other than current debt and leases",
      "note": "8,627.0mm of current debt and leases taken back out of current liabilities",
      "period": "2026-06-27",
      "tag": "AssetsCurrent - LiabilitiesCurrent + LongTermDebtCurrent"
     }
    ],
    "short_name": "Disney",
    "ticker": "DIS",
    "ttm_end": "2026-06-27"
   },
   "wacc": {
    "notes": [],
    "rows": [
     {
      "kind": "rate",
      "label": "Risk-free rate",
      "source": "assumptions file override",
      "value": 0.0483
     },
     {
      "kind": "rate",
      "label": "Equity risk premium",
      "source": "assumption: market.equity_risk_premium",
      "value": 0.05
     },
     {
      "kind": "beta",
      "label": "Levered beta",
      "source": "OLS of 103 weekly returns on SPY over 2y, s.e. 0.16, raw adjustment",
      "value": 1.00081
     },
     {
      "kind": "beta",
      "label": "Unlevered beta",
      "source": "Hamada at 0.24x D/E and a 24.0% tax rate",
      "value": 0.843926
     },
     {
      "kind": "ratio",
      "label": "Regression R-squared",
      "source": "share of DIS weekly variance explained by SPY",
      "value": 0.272093
     },
     {
      "kind": "count",
      "label": "Regression observations",
      "source": "weeks common to DIS and SPY",
      "value": 103.0
     },
     {
      "kind": "rate",
      "label": "Size premium",
      "source": "assumption: market.size_premium",
      "value": 0.0
     },
     {
      "kind": "rate",
      "label": "Pre-tax cost of debt",
      "source": "synthetic: EBIT/interest of 10.2x maps to Aaa/AAA, 0.69% over the risk-free rate",
      "value": 0.0552
     },
     {
      "kind": "rate",
      "label": "Tax rate",
      "source": "assumption: tax.marginal_tax_rate",
      "value": 0.24
     },
     {
      "kind": "rate",
      "label": "After-tax cost of debt",
      "source": "5.52% x (1 - 24.0%)",
      "value": 0.041952
     },
     {
      "kind": "usd_mm",
      "label": "Market value of equity",
      "source": "105.82 x 1,778.8mm diluted shares",
      "value": 188227.0
     },
     {
      "kind": "usd_mm",
      "label": "Total debt (book)",
      "source": "EV bridge at book value, operating leases excluded, EBITDA basis (ASC 842)",
      "value": 46041.0
     },
     {
      "kind": "ratio",
      "label": "Debt / equity",
      "source": "book debt over market equity",
      "value": 0.244603
     },
     {
      "kind": "ratio",
      "label": "Weight of equity",
      "source": "E / (D + E) on 234,268mm",
      "value": 0.803469
     },
     {
      "kind": "ratio",
      "label": "Weight of debt",
      "source": "D / (D + E) on gross debt, not net",
      "value": 0.196531
     },
     {
      "kind": "rate",
      "label": "Cost of equity",
      "source": "CAPM: risk-free + beta x ERP + size premium",
      "value": 0.0983405
     },
     {
      "kind": "rate",
      "label": "WACC",
      "source": "80.3% x 9.83% + 19.7% x 4.20%",
      "value": 0.0872584
     }
    ],
    "wacc": 0.0872584
   }
  },
  "MDB": {
   "bridge": {
    "convention": "operating leases excluded, EBITDA basis (ASC 842)",
    "enterprise_value": 26829.4,
    "notes": [
     "Enterprise value sits 2,385mm below the market capitalisation because cash and short-term investments of 2,411mm exceed the 26mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this."
    ],
    "rows": [
     [
      "Share price",
      358.38
     ],
     [
      "Diluted shares (mm)",
      81.5173
     ],
     [
      "Equity value",
      29214.2
     ],
     [
      "+ Straight debt",
      0.0
     ],
     [
      "+ Convertible notes",
      0.0
     ],
     [
      "+ Finance leases",
      26.418
     ],
     [
      "+ Operating leases",
      0.0
     ],
     [
      "+ Preferred stock",
      0.0
     ],
     [
      "+ Non-controlling interest",
      0.0
     ],
     [
      "- Cash and equivalents",
      -1002.4
     ],
     [
      "- Short-term investments",
      -1408.85
     ],
     [
      "Enterprise value",
      26829.4
     ]
    ]
   },
   "comps": {
    "exclusions": [],
    "flags": [
     {
      "flag": "Convertible notes of 986mm are carried as debt because no conversion price was supplied. If they are in the money their shares are already inside diluted WASO and enterprise value is overstated by up to that amount. Set convertibles.conversion_price from the notes footnote to resolve this.",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 4,000mm below the market capitalisation because cash and short-term investments of 4,985mm exceed the 986mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBITDA NM: 1,004x exceeds the 100x cut-off on an EBITDA margin of 2.0%",
      "ticker": "DDOG"
     },
     {
      "flag": "EV carries 986mm of convertible notes as debt with no conversion price supplied; if they are in the money EV is overstated by up to that amount",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBIT NM: 4,817x exceeds the 100x cut-off on an EBIT margin of 0.4%",
      "ticker": "DDOG"
     },
     {
      "flag": "P/E NM: 465x exceeds the 75x cut-off on a net margin of 4.5%",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 4,230mm below the market capitalisation because cash and short-term investments of 5,014mm exceed the 784mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBITDA NM: EBITDA (after operating lease cost, per ASC 842) cannot be formed from this filer's tags",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBIT NM: EBIT margin -2.5%",
      "ticker": "CRWD"
     },
     {
      "flag": "P/E NM: 4,724x exceeds the 75x cut-off on a net margin of 0.8%",
      "ticker": "CRWD"
     },
     {
      "flag": "Convertible notes of 1,696mm are carried as debt because no conversion price was supplied. If they are in the money their shares are already inside diluted WASO and enterprise value is overstated by up to that amount. Set convertibles.conversion_price from the notes footnote to resolve this.",
      "ticker": "ZS"
     },
     {
      "flag": "Enterprise value sits 1,778mm below the market capitalisation because cash and short-term investments of 3,474mm exceed the 1,696mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBITDA NM: 1,626x exceeds the 100x cut-off on an EBITDA margin of 0.5%",
      "ticker": "ZS"
     },
     {
      "flag": "EV carries 1,696mm of convertible notes as debt with no conversion price supplied; if they are in the money EV is overstated by up to that amount",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBIT NM: EBIT margin -4.0%",
      "ticker": "ZS"
     },
     {
      "flag": "P/E NM: GAAP net loss",
      "ticker": "ZS"
     }
    ],
    "implied": {
     "columns": [
      "n",
      "Target metric",
      "Peer p25",
      "Peer p75",
      "Implied EV low",
      "Implied EV high",
      "Implied price low",
      "Implied price high"
     ],
     "index": [
      "EV/Revenue",
      "EV/Gross Profit"
     ],
     "values": [
      [
       3,
       2782.77,
       13.6188,
       29.2162,
       37897.9,
       81301.9,
       494.162,
       1026.61
      ],
      [
       3,
       2022.73,
       17.2921,
       38.1397,
       34977.3,
       77146.3,
       458.333,
       975.635
      ]
     ]
    },
    "notes": [
     "Enterprise value on the basis: operating leases excluded, EBITDA basis (ASC 842).",
     "Earnings multiples use the figure returned by the EV bridge, so a lease-inclusive enterprise value is never divided by a post-rent EBITDA.",
     "Percentiles use numpy's linear interpolation between order statistics. With a small set they are interpolated values, not observed trades.",
     "Rule of 40 is TTM revenue growth plus TTM EBITDA margin, in points. The free cash flow margin variant is common in growth equity; EBITDA margin is used here because it is available for the whole set from filings alone.",
     "EV/EBITDA: no peer produced a meaningful value.",
     "EV/EBIT: no peer produced a meaningful value.",
     "P/E: no peer produced a meaningful value.",
     "EV/EBITDA is not applied: no peer in the set produced a meaningful EV/EBITDA, so there is no percentile to apply.",
     "EV/EBIT is not applied: MDB's own EBIT of -15mm is not positive. A positive multiple on a negative denominator returns a negative value, which is not a valuation.",
     "P/E is not applied: no peer in the set produced a meaningful P/E, so there is no percentile to apply."
    ],
    "peers": [
     "DDOG",
     "CRWD",
     "ZS"
    ],
    "stats": {
     "columns": [
      "EV/Revenue",
      "EV/Gross Profit",
      "EV/EBITDA",
      "EV/EBIT",
      "P/E"
     ],
     "index": [
      "n",
      "Min",
      "p25",
      "Median",
      "p75",
      "Max"
     ],
     "values": [
      [
       3.0,
       3.0,
       0.0,
       0.0,
       0.0
      ],
      [
       7.40773,
       9.64489,
       null,
       null,
       null
      ],
      [
       13.6188,
       17.2921,
       null,
       null,
       null
      ],
      [
       19.8298,
       24.9393,
       null,
       null,
       null
      ],
      [
       29.2162,
       38.1397,
       null,
       null,
       null
      ],
      [
       38.6026,
       51.34,
       null,
       null,
       null
      ]
     ]
    },
    "table": {
     "columns": [
      "Price",
      "Market cap",
      "EV",
      "Revenue",
      "Rev growth",
      "Gross margin",
      "EBITDA margin",
      "EV/Revenue",
      "EV/Gross Profit",
      "EV/EBITDA",
      "EV/EBIT",
      "P/E"
     ],
     "index": [
      "DDOG",
      "CRWD",
      "ZS"
     ],
     "values": [
      [
       225.27,
       82659.3,
       78659.4,
       3966.72,
       0.315203,
       0.795123,
       0.0197465,
       19.8298,
       24.9393,
       null,
       null,
       null
      ],
      [
       207.8,
       212535.0,
       208305.0,
       5396.15,
       0.243036,
       0.7519,
       null,
       38.6026,
       51.34,
       null,
       null,
       null
      ],
      [
       166.1,
       26612.4,
       24834.6,
       3352.52,
       0.254163,
       0.768047,
       0.00455687,
       7.40773,
       9.64489,
       null,
       null,
       null
      ]
     ]
    }
   },
   "dcf": {
    "checks": [
     "Terminal growth of 2.50% sits below the 4.83% risk-free rate, so the perpetuity does not outgrow the long bond.",
     "The Gordon terminal value implies an exit multiple of 8.2x terminal EBITDA of 1,122mm, restated onto the exit method's whole-period discount clock so the comparison is like for like.",
     "FLAG: Gordon terminal value is 82% of enterprise value, above the 75% mark. The valuation is a bet on the terminal assumption, not on the forecast. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Value driver terminal value is 78% of enterprise value, above the 75% mark. The valuation is a bet on the terminal assumption, not on the forecast. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Steady-state reinvestment at 2.50% growth is 19mm on 777mm of NOPAT, a reinvestment rate of 2.5%. It implies a terminal ROIC of 100.5%, above the 60% mark. A perpetual return that far above the cost of capital assumes no competitor ever arrives.",
     "The value driver runs at ROIC equal to the 11.26% WACC, so its terminal value is NOPAT/WACC, 6,902mm, and the 2.50% growth rate changes it by nothing at all. Growth priced at the cost of capital is worth exactly what it costs.",
     "Value-driver terminal value of 6,902mm against 8,652mm for Gordon on the same steady state. The two are one statement whenever the reinvestment agrees: Gordon spends 19mm in the first perpetuity year, capex plus the working-capital change less D&A, and the value driver derives 173mm, being 2.50% growth at a 11.3% return on 777mm of NOPAT. The value driver reinvests 153mm more, which is 1,750mm off the terminal value.",
     "Gordon as reported is 8,720mm, struck on the final explicit year grown at 2.50% rather than on that steady state. The difference between the two Gordon figures is the shortcut flow, not a difference of method.",
     "Capex is assumed at 3.0% of revenue against a trailing 0.3%. The gap is deliberate or it is an oversight; it is not neutral.",
     "NOPAT is struck at a 24.0% tax rate, with no benefit taken on a loss year, since a loss creates a carryforward rather than a refund. Set dcf.nol.track to carry that carryforward forward."
    ],
    "enterprise_value": {
     "exit_multiple": null,
     "gordon": 6589.19,
     "value_driver": 5464.32
    },
    "equity_value": {
     "exit_multiple": null,
     "gordon": 8974.02,
     "value_driver": 7849.15
    },
    "headline": "gordon",
    "notes": [
     "SBC is left inside EBIT, where the filer charged it. Nothing is added back, because nothing was taken out.",
     "Working capital is carried at -5.0% of revenue, so growth releases cash: customers are billed ahead of delivery. The year one change is measured against that same ratio applied to TTM revenue, not against the reported 88mm, 3.2% of revenue once current debt and leases are taken out, which keeps the path free of a one-time step that was never an operating event; setting dcf.nwc_pct_revenue to the reported ratio starts the path from the balance instead.",
     "No exit multiple is available, so only the Gordon value is reported. Set dcf.exit_multiple or run the comps to supply a peer median. A multiple is not invented here.",
     "The value-driver terminal value uses a terminal ROIC of 11.26%, the WACC, because dcf.terminal.terminal_roic is null. That is the competitive-equilibrium assumption: growth in perpetuity creates no value, and the terminal value is NOPAT/WACC whatever g is set to."
    ],
    "per_share": {
     "exit_multiple": null,
     "gordon": 110.087,
     "value_driver": 96.2881
    },
    "projection": {
     "columns": [
      "Year 1",
      "Year 2",
      "Year 3",
      "Year 4",
      "Year 5"
     ],
     "index": [
      "Revenue",
      "Growth",
      "EBIT",
      "EBIT margin",
      "Taxes",
      "NOPAT",
      "D&A",
      "Capex",
      "Change in NWC",
      "SBC",
      "FCFF",
      "Discount factor",
      "PV"
     ],
     "values": [
      [
       3339.32,
       3881.96,
       4367.21,
       4749.34,
       4986.81
      ],
      [
       0.2,
       0.1625,
       0.125,
       0.0875,
       0.05
      ],
      [
       -17.4288,
       178.902,
       425.324,
       706.204,
       997.362
      ],
      [
       -0.00521926,
       0.0460856,
       0.0973904,
       0.148695,
       0.2
      ],
      [
       0.0,
       42.9366,
       102.078,
       169.489,
       239.367
      ],
      [
       -17.4288,
       135.966,
       323.246,
       536.715,
       757.995
      ],
      [
       83.4831,
       97.0491,
       109.18,
       118.734,
       124.67
      ],
      [
       100.18,
       116.459,
       131.016,
       142.48,
       149.604
      ],
      [
       -27.8277,
       -27.132,
       -24.2623,
       -19.1065,
       -11.8734
      ],
      [
       677.27,
       787.327,
       885.743,
       963.245,
       1011.41
      ],
      [
       -6.29772,
       143.688,
       325.673,
       532.075,
       744.934
      ],
      [
       0.948065,
       0.852146,
       0.765932,
       0.68844,
       0.618789
      ],
      [
       -5.97065,
       122.443,
       249.443,
       366.302,
       460.957
      ]
     ]
    },
    "shares": 81.5173,
    "wacc": 0.112561
   },
   "football": {
    "price": 358.38,
    "rows": [
     {
      "high": 472.29,
      "label": "52-week trading range",
      "low": 225.95
     },
     {
      "high": 1026.61,
      "label": "Comps: EV/Revenue",
      "low": 494.162
     },
     {
      "high": 975.635,
      "label": "Comps: EV/Gross Profit",
      "low": 458.333
     },
     {
      "high": 144.046,
      "label": "DCF: Gordon growth",
      "low": 91.2341
     }
    ],
    "subtitle": "TTM to 2026-07-31. DCF bands span the sensitivity grids."
   },
   "price": {
    "close": 358.38,
    "date": "2026-09-09",
    "high_52w": 472.29,
    "low_52w": 225.95
   },
   "sensitivity": {
    "exit": null,
    "growth": {
     "columns": [
      "1.5%",
      "2.0%",
      "2.5%",
      "3.0%",
      "3.5%"
     ],
     "index": [
      "9.8%",
      "10.5%",
      "11.3%",
      "12.0%",
      "12.8%"
     ],
     "values": [
      [
       118.501,
       123.652,
       129.513,
       136.242,
       144.046
      ],
      [
       109.941,
       114.146,
       118.875,
       124.235,
       130.36
      ],
      [
       102.723,
       106.206,
       110.087,
       114.439,
       119.351
      ],
      [
       96.5574,
       99.4801,
       102.71,
       106.299,
       110.31
      ],
      [
       91.2341,
       93.7133,
       96.4342,
       99.4339,
       102.758
      ]
     ]
    }
   },
   "statements": {
    "cik": 1441816,
    "edgar_url": "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1441816&type=10-&dateb=&owner=include&count=40",
    "lines": [
     {
      "filed": "2026-09-01",
      "forms": "10-K, 10-Q",
      "key": "revenue",
      "label": "Revenue",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-09-01",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-11",
          "form": "10-K",
          "start": "2025-02-01",
          "value": 2463.8
         },
         {
          "end": "2025-07-31",
          "filed": "2026-09-01",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": 1140.42
         }
        ],
        "start": "2025-08-01",
        "value": 1323.38
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-01",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 1459.39
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/RevenueFromContractWithCustomerExcludingAssessedTax.json",
      "source": "filing",
      "tag": "RevenueFromContractWithCustomerExcludingAssessedTax",
      "unit": "usd",
      "value": 2782.77
     },
     {
      "filed": "2026-09-01",
      "forms": "10-K, 10-Q",
      "key": "gross_profit",
      "label": "Gross profit",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": 0.726877,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-09-01",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-11",
          "form": "10-K",
          "start": "2025-02-01",
          "value": 1767.74
         },
         {
          "end": "2025-07-31",
          "filed": "2026-09-01",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": 810.947
         }
        ],
        "start": "2025-08-01",
        "value": 956.792
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-01",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 1065.94
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/GrossProfit.json",
      "source": "filing",
      "tag": "GrossProfit",
      "unit": "usd",
      "value": 2022.73
     },
     {
      "filed": "2026-09-01",
      "forms": "10-K, 10-Q",
      "key": "ebit",
      "label": "EBIT",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": -0.00521926,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-09-01",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-11",
          "form": "10-K",
          "start": "2025-02-01",
          "value": -136.968
         },
         {
          "end": "2025-07-31",
          "filed": "2026-09-01",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": -118.848
         }
        ],
        "start": "2025-08-01",
        "value": -18.12
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-01",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 3.596
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/OperatingIncomeLoss.json",
      "source": "filing",
      "tag": "OperatingIncomeLoss",
      "unit": "usd",
      "value": -14.524
     },
     {
      "filed": "2026-09-01",
      "forms": "10-K, 10-Q",
      "key": "da",
      "label": "D&A",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-09-01",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-11",
          "form": "10-K",
          "start": "2025-02-01",
          "value": 22.394
         },
         {
          "end": "2025-07-31",
          "filed": "2026-09-01",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": 10.986
         }
        ],
        "start": "2025-08-01",
        "value": 11.408
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-01",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 11.495
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/DepreciationDepletionAndAmortization.json",
      "source": "filing",
      "tag": "DepreciationDepletionAndAmortization",
      "unit": "usd",
      "value": 22.903
     },
     {
      "key": "ebitda",
      "label": "EBITDA",
      "method": "EBIT plus D&A",
      "pct_of_revenue": 0.00301103,
      "source": "derived",
      "unit": "usd",
      "value": 8.379
     },
     {
      "filed": "2026-09-01",
      "forms": "10-K, 10-Q",
      "key": "sbc",
      "label": "Stock-based compensation",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": 0.202817,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-09-01",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-11",
          "form": "10-K",
          "start": "2025-02-01",
          "value": 550.454
         },
         {
          "end": "2025-07-31",
          "filed": "2026-09-01",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": 272.831
         }
        ],
        "start": "2025-08-01",
        "value": 277.623
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-01",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 286.769
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/ShareBasedCompensation.json",
      "source": "filing",
      "tag": "ShareBasedCompensation",
      "unit": "usd",
      "value": 564.392
     },
     {
      "filed": "2026-09-01",
      "forms": "10-K, 10-Q",
      "key": "net_income",
      "label": "Net income",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-09-01",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-11",
          "form": "10-K",
          "start": "2025-02-01",
          "value": -71.151
         },
         {
          "end": "2025-07-31",
          "filed": "2026-09-01",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": -84.674
         }
        ],
        "start": "2025-08-01",
        "value": 13.523
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-01",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 45.374
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/NetIncomeLoss.json",
      "source": "filing",
      "tag": "NetIncomeLoss",
      "unit": "usd",
      "value": 58.897
     },
     {
      "filed": "2026-09-01",
      "forms": "10-K, 10-Q",
      "key": "capex",
      "label": "Capital expenditure",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-09-01",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-11",
          "form": "10-K",
          "start": "2025-02-01",
          "value": 4.96
         },
         {
          "end": "2025-07-31",
          "filed": "2026-09-01",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": 2.148
         }
        ],
        "start": "2025-08-01",
        "value": 2.812
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-01",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 4.791
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/PaymentsToAcquirePropertyPlantAndEquipment.json",
      "source": "filing",
      "tag": "PaymentsToAcquirePropertyPlantAndEquipment",
      "unit": "usd",
      "value": 7.603
     },
     {
      "filed": "2026-09-01",
      "forms": "10-Q",
      "key": "operating_working_capital",
      "label": "Working capital, ex financing",
      "method": "derived: current assets less cash and short-term investments, less current liabilities other than current debt and leases",
      "note": "16.1mm of current debt and leases taken back out of current liabilities",
      "pct_of_revenue": 0.0317759,
      "periods": [],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent + FinanceLeaseLiabilityCurrent.json",
      "source": "derived",
      "tag": "AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent + FinanceLeaseLiabilityCurrent",
      "unit": "usd",
      "value": 88.425
     },
     {
      "filed": "2026-09-01",
      "forms": "10-K, 10-Q",
      "key": "diluted_shares",
      "label": "Diluted shares (mm)",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "periods": [
       {
        "derived_from": "2025-02-01..2026-01-31 less 2025-02-01..2025-07-31",
        "end": "2026-01-31",
        "filed": "2026-09-01",
        "form": "10-K",
        "operands": [
         {
          "end": "2026-01-31",
          "filed": "2026-03-11",
          "form": "10-K",
          "start": "2025-02-01",
          "value": 81.2465
         },
         {
          "end": "2025-07-31",
          "filed": "2026-09-01",
          "form": "10-Q",
          "start": "2025-02-01",
          "value": 81.3044
         }
        ],
        "start": "2025-08-01",
        "value": -0.057915
       },
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-01",
        "form": "10-Q",
        "start": "2026-02-01",
        "value": 81.8506
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/WeightedAverageNumberOfDilutedSharesOutstanding.json",
      "source": "filing",
      "tag": "WeightedAverageNumberOfDilutedSharesOutstanding",
      "unit": "shares",
      "value": 81.5173
     }
    ],
    "name": "MONGODB, INC.",
    "provenance": [
     {
      "concept": "revenue",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "RevenueFromContractWithCustomerExcludingAssessedTax"
     },
     {
      "concept": "EBIT",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "OperatingIncomeLoss"
     },
     {
      "concept": "long-term debt",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "current debt",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "total debt",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, non-current",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "FinanceLeaseLiabilityNoncurrent"
     },
     {
      "concept": "finance lease liability, current",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "FinanceLeaseLiabilityCurrent"
     },
     {
      "concept": "operating lease liability, non-current",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "OperatingLeaseLiabilityNoncurrent"
     },
     {
      "concept": "operating lease liability, current",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "OperatingLeaseLiabilityCurrent"
     },
     {
      "concept": "convertible notes, non-current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found (ConvertibleDebtNoncurrent (newest 2025-01-31)); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "convertible notes, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "gross profit",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "GrossProfit"
     },
     {
      "concept": "D&A",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "DepreciationDepletionAndAmortization"
     },
     {
      "concept": "stock-based compensation",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "ShareBasedCompensation"
     },
     {
      "concept": "net income",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "NetIncomeLoss"
     },
     {
      "concept": "pre-tax income",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest"
     },
     {
      "concept": "income tax expense",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "IncomeTaxExpenseBenefit"
     },
     {
      "concept": "interest expense",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "InterestExpense"
     },
     {
      "concept": "operating lease cost",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "OperatingLeaseCost"
     },
     {
      "concept": "capital expenditure",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "PaymentsToAcquirePropertyPlantAndEquipment"
     },
     {
      "concept": "cash from operations",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "NetCashProvidedByUsedInOperatingActivities"
     },
     {
      "concept": "diluted shares",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "WeightedAverageNumberOfDilutedSharesOutstanding"
     },
     {
      "concept": "basic shares",
      "filed": "2026-09-01",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "day-weighted average, not a sum",
      "period": "2025-08-01..2026-01-31, 2026-02-01..2026-07-31",
      "tag": "WeightedAverageNumberOfSharesOutstandingBasic"
     },
     {
      "concept": "cash and equivalents",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "CashAndCashEquivalentsAtCarryingValue"
     },
     {
      "concept": "short-term investments",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "AvailableForSaleSecuritiesDebtSecuritiesCurrent"
     },
     {
      "concept": "non-controlling interest",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "preferred stock",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "current assets",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "AssetsCurrent"
     },
     {
      "concept": "current liabilities",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "LiabilitiesCurrent"
     },
     {
      "concept": "deferred revenue, current",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "ContractWithCustomerLiabilityCurrent"
     },
     {
      "concept": "deferred revenue, non-current",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "ContractWithCustomerLiabilityNoncurrent"
     },
     {
      "concept": "operating working capital",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "derived: current assets less cash and short-term investments, less current liabilities other than current debt and leases",
      "note": "16.1mm of current debt and leases taken back out of current liabilities",
      "period": "2026-07-31",
      "tag": "AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent + FinanceLeaseLiabilityCurrent"
     }
    ],
    "short_name": "MongoDB",
    "ticker": "MDB",
    "ttm_end": "2026-07-31"
   },
   "wacc": {
    "notes": [
     "Peer regressions: R-squared runs 0.11 to 0.24 and the slope standard error 0.28 to 0.37 across 3 names, each on at least 104 weekly observations. The median asset beta pools these estimates; it does not sharpen any one of them.",
     "TTM EBIT of -15mm is negative, so interest coverage carries no signal about default risk for a company spending its operating margin on growth. The rating is pinned at Baa2/BBB, the lowest investment grade. Set cost_of_debt.override_rate if the issuer carries an agency rating or has priced debt recently.",
     "MDB is net cash by 2,385mm. Weights still use gross debt of 26mm, because the tax shield attaches to debt outstanding and not to a net position. At a 0.1% debt weight the WACC is 1bp below the cost of equity."
    ],
    "rows": [
     {
      "kind": "rate",
      "label": "Risk-free rate",
      "source": "assumptions file override",
      "value": 0.0483
     },
     {
      "kind": "rate",
      "label": "Equity risk premium",
      "source": "assumption: market.equity_risk_premium",
      "value": 0.05
     },
     {
      "kind": "beta",
      "label": "Levered beta",
      "source": "median of 3 peer unlevered betas (DDOG, CRWD, ZS), relevered at 0.00x D/E and a 24.0% tax rate",
      "value": 1.28634
     },
     {
      "kind": "beta",
      "label": "Unlevered beta",
      "source": "Hamada on each peer at its own D/E and a 24.0% tax rate, then the median. raw adjustment applied to each peer regression",
      "value": 1.28546
     },
     {
      "kind": "rate",
      "label": "Size premium",
      "source": "assumption: market.size_premium",
      "value": 0.0
     },
     {
      "kind": "rate",
      "label": "Pre-tax cost of debt",
      "source": "synthetic: interest coverage not meaningful, pinned at Baa2/BBB, 1.83% over the risk-free rate",
      "value": 0.0666
     },
     {
      "kind": "rate",
      "label": "Tax rate",
      "source": "assumption: tax.marginal_tax_rate",
      "value": 0.24
     },
     {
      "kind": "rate",
      "label": "After-tax cost of debt",
      "source": "6.66% x (1 - 24.0%)",
      "value": 0.050616
     },
     {
      "kind": "usd_mm",
      "label": "Market value of equity",
      "source": "358.38 x 81.5mm diluted shares",
      "value": 29214.2
     },
     {
      "kind": "usd_mm",
      "label": "Total debt (book)",
      "source": "EV bridge at book value, operating leases excluded, EBITDA basis (ASC 842)",
      "value": 26.418
     },
     {
      "kind": "ratio",
      "label": "Debt / equity",
      "source": "book debt over market equity",
      "value": 0.000904287
     },
     {
      "kind": "ratio",
      "label": "Weight of equity",
      "source": "E / (D + E) on 29,241mm",
      "value": 0.999097
     },
     {
      "kind": "ratio",
      "label": "Weight of debt",
      "source": "D / (D + E) on gross debt, not net",
      "value": 0.00090347
     },
     {
      "kind": "rate",
      "label": "Cost of equity",
      "source": "CAPM: risk-free + beta x ERP + size premium",
      "value": 0.112617
     },
     {
      "kind": "rate",
      "label": "WACC",
      "source": "99.9% x 11.26% + 0.1% x 5.06%",
      "value": 0.112561
     }
    ],
    "wacc": 0.112561
   }
  },
  "ZS": {
   "bridge": {
    "convention": "operating leases excluded, EBITDA basis (ASC 842)",
    "enterprise_value": 24834.6,
    "notes": [
     "Convertible notes of 1,696mm are carried as debt because no conversion price was supplied. If they are in the money their shares are already inside diluted WASO and enterprise value is overstated by up to that amount. Set convertibles.conversion_price from the notes footnote to resolve this.",
     "Enterprise value sits 1,778mm below the market capitalisation because cash and short-term investments of 3,474mm exceed the 1,696mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this."
    ],
    "rows": [
     [
      "Share price",
      166.1
     ],
     [
      "Diluted shares (mm)",
      160.219
     ],
     [
      "Equity value",
      26612.4
     ],
     [
      "+ Straight debt",
      0.0
     ],
     [
      "+ Convertible notes",
      1696.36
     ],
     [
      "+ Finance leases",
      0.0
     ],
     [
      "+ Operating leases",
      0.0
     ],
     [
      "+ Preferred stock",
      0.0
     ],
     [
      "+ Non-controlling interest",
      0.0
     ],
     [
      "- Cash and equivalents",
      -928.354
     ],
     [
      "- Short-term investments",
      -2545.8
     ],
     [
      "Enterprise value",
      24834.6
     ]
    ]
   },
   "comps": {
    "exclusions": [],
    "flags": [
     {
      "flag": "Convertible notes of 986mm are carried as debt because no conversion price was supplied. If they are in the money their shares are already inside diluted WASO and enterprise value is overstated by up to that amount. Set convertibles.conversion_price from the notes footnote to resolve this.",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 4,000mm below the market capitalisation because cash and short-term investments of 4,985mm exceed the 986mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBITDA NM: 1,004x exceeds the 100x cut-off on an EBITDA margin of 2.0%",
      "ticker": "DDOG"
     },
     {
      "flag": "EV carries 986mm of convertible notes as debt with no conversion price supplied; if they are in the money EV is overstated by up to that amount",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBIT NM: 4,817x exceeds the 100x cut-off on an EBIT margin of 0.4%",
      "ticker": "DDOG"
     },
     {
      "flag": "P/E NM: 465x exceeds the 75x cut-off on a net margin of 4.5%",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 4,230mm below the market capitalisation because cash and short-term investments of 5,014mm exceed the 784mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBITDA NM: EBITDA (after operating lease cost, per ASC 842) cannot be formed from this filer's tags",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBIT NM: EBIT margin -2.5%",
      "ticker": "CRWD"
     },
     {
      "flag": "P/E NM: 4,724x exceeds the 75x cut-off on a net margin of 0.8%",
      "ticker": "CRWD"
     },
     {
      "flag": "Enterprise value sits 2,385mm below the market capitalisation because cash and short-term investments of 2,411mm exceed the 26mm of debt, preferred and minority interest ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBITDA NM: 3,202x exceeds the 100x cut-off on an EBITDA margin of 0.3%",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBIT NM: EBIT margin -0.5%",
      "ticker": "MDB"
     },
     {
      "flag": "P/E NM: 496x exceeds the 75x cut-off on a net margin of 2.1%",
      "ticker": "MDB"
     }
    ],
    "implied": {
     "columns": [
      "n",
      "Target metric",
      "Peer p25",
      "Peer p75",
      "Implied EV low",
      "Implied EV high",
      "Implied price low",
      "Implied price high"
     ],
     "index": [
      "EV/Revenue",
      "EV/Gross Profit"
     ],
     "values": [
      [
       3,
       3352.52,
       14.7355,
       29.2162,
       49401.2,
       97947.9,
       319.431,
       622.434
      ],
      [
       3,
       2574.89,
       19.1016,
       38.1397,
       49184.6,
       98205.6,
       318.08,
       624.042
      ]
     ]
    },
    "notes": [
     "Enterprise value on the basis: operating leases excluded, EBITDA basis (ASC 842).",
     "Earnings multiples use the figure returned by the EV bridge, so a lease-inclusive enterprise value is never divided by a post-rent EBITDA.",
     "Percentiles use numpy's linear interpolation between order statistics. With a small set they are interpolated values, not observed trades.",
     "Rule of 40 is TTM revenue growth plus TTM EBITDA margin, in points. The free cash flow margin variant is common in growth equity; EBITDA margin is used here because it is available for the whole set from filings alone.",
     "EV/EBITDA: no peer produced a meaningful value.",
     "EV/EBIT: no peer produced a meaningful value.",
     "P/E: no peer produced a meaningful value.",
     "EV/EBITDA is not applied: no peer in the set produced a meaningful EV/EBITDA, so there is no percentile to apply.",
     "EV/EBIT is not applied: ZS's own EBIT of -133mm is not positive. A positive multiple on a negative denominator returns a negative value, which is not a valuation.",
     "P/E is not applied: ZS's own net income of -63mm is not positive. A positive multiple on a negative denominator returns a negative value, which is not a valuation."
    ],
    "peers": [
     "DDOG",
     "CRWD",
     "MDB"
    ],
    "stats": {
     "columns": [
      "EV/Revenue",
      "EV/Gross Profit",
      "EV/EBITDA",
      "EV/EBIT",
      "P/E"
     ],
     "index": [
      "n",
      "Min",
      "p25",
      "Median",
      "p75",
      "Max"
     ],
     "values": [
      [
       3.0,
       3.0,
       0.0,
       0.0,
       0.0
      ],
      [
       9.64124,
       13.2639,
       null,
       null,
       null
      ],
      [
       14.7355,
       19.1016,
       null,
       null,
       null
      ],
      [
       19.8298,
       24.9393,
       null,
       null,
       null
      ],
      [
       29.2162,
       38.1397,
       null,
       null,
       null
      ],
      [
       38.6026,
       51.34,
       null,
       null,
       null
      ]
     ]
    },
    "table": {
     "columns": [
      "Price",
      "Market cap",
      "EV",
      "Revenue",
      "Rev growth",
      "Gross margin",
      "EBITDA margin",
      "EV/Revenue",
      "EV/Gross Profit",
      "EV/EBITDA",
      "EV/EBIT",
      "P/E"
     ],
     "index": [
      "DDOG",
      "CRWD",
      "MDB"
     ],
     "values": [
      [
       225.27,
       82659.3,
       78659.4,
       3966.72,
       0.315203,
       0.795123,
       0.0197465,
       19.8298,
       24.9393,
       null,
       null,
       null
      ],
      [
       207.8,
       212535.0,
       208305.0,
       5396.15,
       0.243036,
       0.7519,
       null,
       38.6026,
       51.34,
       null,
       null,
       null
      ],
      [
       358.38,
       29214.2,
       26829.4,
       2782.77,
       0.254523,
       0.726877,
       0.00301103,
       9.64124,
       13.2639,
       null,
       null,
       null
      ]
     ]
    }
   },
   "dcf": {
    "checks": [
     "Terminal growth of 2.50% sits below the 4.83% risk-free rate, so the perpetuity does not outgrow the long bond.",
     "The Gordon terminal value implies an exit multiple of 7.0x terminal EBITDA of 1,352mm, restated onto the exit method's whole-period discount clock so the comparison is like for like.",
     "FLAG: Gordon terminal value is 83% of enterprise value, above the 75% mark. The valuation is a bet on the terminal assumption, not on the forecast. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Value driver terminal value is 80% of enterprise value, above the 75% mark. The valuation is a bet on the terminal assumption, not on the forecast. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Steady-state reinvestment at 2.50% growth is 23mm on 936mm of NOPAT, a reinvestment rate of 2.5%. It implies a terminal ROIC of 100.5%, above the 60% mark. A perpetual return that far above the cost of capital assumes no competitor ever arrives.",
     "The value driver runs at ROIC equal to the 12.85% WACC, so its terminal value is NOPAT/WACC, 7,286mm, and the 2.50% growth rate changes it by nothing at all. Growth priced at the cost of capital is worth exactly what it costs.",
     "Value-driver terminal value of 7,286mm against 8,821mm for Gordon on the same steady state. The two are one statement whenever the reinvestment agrees: Gordon spends 23mm in the first perpetuity year, capex plus the working-capital change less D&A, and the value driver derives 182mm, being 2.50% growth at a 12.8% return on 936mm of NOPAT. The value driver reinvests 159mm more, which is 1,535mm off the terminal value.",
     "Gordon as reported is 8,890mm, struck on the final explicit year grown at 2.50% rather than on that steady state. The difference between the two Gordon figures is the shortcut flow, not a difference of method.",
     "Capex is assumed at 3.0% of revenue against a trailing 8.3%. The gap is deliberate or it is an oversight; it is not neutral.",
     "NOPAT is struck at a 24.0% tax rate, with no benefit taken on a loss year, since a loss creates a carryforward rather than a refund. Set dcf.nol.track to carry that carryforward forward."
    ],
    "enterprise_value": {
     "exit_multiple": null,
     "gordon": 6245.33,
     "value_driver": 5314.04
    },
    "equity_value": {
     "exit_multiple": null,
     "gordon": 8023.12,
     "value_driver": 7091.84
    },
    "headline": "gordon",
    "notes": [
     "SBC is left inside EBIT, where the filer charged it. Nothing is added back, because nothing was taken out.",
     "Working capital is carried at -5.0% of revenue, so growth releases cash: customers are billed ahead of delivery. The year one change is measured against that same ratio applied to TTM revenue, not against the reported -1,339mm, -40.0% of revenue once current debt and leases are taken out, which keeps the path free of a one-time step that was never an operating event; setting dcf.nwc_pct_revenue to the reported ratio starts the path from the balance instead.",
     "No exit multiple is available, so only the Gordon value is reported. Set dcf.exit_multiple or run the comps to supply a peer median. A multiple is not invented here.",
     "The value-driver terminal value uses a terminal ROIC of 12.85%, the WACC, because dcf.terminal.terminal_roic is null. That is the competitive-equilibrium assumption: growth in perpetuity creates no value, and the terminal value is NOPAT/WACC whatever g is set to."
    ],
    "per_share": {
     "exit_multiple": null,
     "gordon": 50.076,
     "value_driver": 44.2634
    },
    "projection": {
     "columns": [
      "Year 1",
      "Year 2",
      "Year 3",
      "Year 4",
      "Year 5"
     ],
     "index": [
      "Revenue",
      "Growth",
      "EBIT",
      "EBIT margin",
      "Taxes",
      "NOPAT",
      "D&A",
      "Capex",
      "Change in NWC",
      "SBC",
      "FCFF",
      "Discount factor",
      "PV"
     ],
     "values": [
      [
       4023.03,
       4676.77,
       5261.37,
       5721.74,
       6007.82
      ],
      [
       0.2,
       0.1625,
       0.125,
       0.0875,
       0.05
      ],
      [
       -159.92,
       94.4079,
       421.564,
       801.399,
       1201.56
      ],
      [
       -0.0397513,
       0.0201866,
       0.0801244,
       0.140062,
       0.2
      ],
      [
       0.0,
       22.6579,
       101.175,
       192.336,
       288.375
      ],
      [
       -159.92,
       71.75,
       320.388,
       609.063,
       913.189
      ],
      [
       100.576,
       116.919,
       131.534,
       143.043,
       150.196
      ],
      [
       120.691,
       140.303,
       157.841,
       171.652,
       180.235
      ],
      [
       -33.5252,
       -32.6871,
       -29.2298,
       -23.0185,
       -14.3043
      ],
      [
       986.308,
       1146.58,
       1289.91,
       1402.77,
       1472.91
      ],
      [
       -146.51,
       81.0532,
       323.311,
       603.473,
       897.454
      ],
      [
       0.941356,
       0.834183,
       0.739212,
       0.655054,
       0.580477
      ],
      [
       -137.918,
       67.6133,
       238.996,
       395.307,
       520.951
      ]
     ]
    },
    "shares": 160.219,
    "wacc": 0.128476
   },
   "football": {
    "price": 166.1,
    "rows": [
     {
      "high": 336.27,
      "label": "52-week trading range",
      "low": 118.05
     },
     {
      "high": 622.434,
      "label": "Comps: EV/Revenue",
      "low": 319.431
     },
     {
      "high": 624.042,
      "label": "Comps: EV/Gross Profit",
      "low": 318.08
     },
     {
      "high": 63.7861,
      "label": "DCF: Gordon growth",
      "low": 41.7235
     }
    ],
    "subtitle": "TTM to 2026-07-31. DCF bands span the sensitivity grids."
   },
   "price": {
    "close": 166.1,
    "date": "2026-09-09",
    "high_52w": 336.27,
    "low_52w": 118.05
   },
   "sensitivity": {
    "exit": null,
    "growth": {
     "columns": [
      "1.5%",
      "2.0%",
      "2.5%",
      "3.0%",
      "3.5%"
     ],
     "index": [
      "11.3%",
      "12.1%",
      "12.8%",
      "13.6%",
      "14.3%"
     ],
     "values": [
      [
       53.8348,
       55.9234,
       58.2481,
       60.8512,
       63.7861
      ],
      [
       50.1418,
       51.8967,
       53.8344,
       55.9852,
       58.3861
      ],
      [
       46.9511,
       48.4415,
       50.076,
       51.8764,
       53.8694
      ],
      [
       44.169,
       45.4466,
       46.8394,
       48.3636,
       50.0387
      ],
      [
       41.7235,
       42.8278,
       44.0252,
       45.3282,
       46.7513
      ]
     ]
    }
   },
   "statements": {
    "cik": 1713683,
    "edgar_url": "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1713683&type=10-&dateb=&owner=include&count=40",
    "lines": [
     {
      "filed": "2026-09-03",
      "forms": "10-K",
      "key": "revenue",
      "label": "Revenue",
      "method": "single filed annual period",
      "note": null,
      "periods": [
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-03",
        "form": "10-K",
        "start": "2025-08-01",
        "value": 3352.52
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/RevenueFromContractWithCustomerExcludingAssessedTax.json",
      "source": "filing",
      "tag": "RevenueFromContractWithCustomerExcludingAssessedTax",
      "unit": "usd",
      "value": 3352.52
     },
     {
      "filed": "2026-09-03",
      "forms": "10-K",
      "key": "gross_profit",
      "label": "Gross profit",
      "method": "single filed annual period",
      "note": null,
      "pct_of_revenue": 0.768047,
      "periods": [
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-03",
        "form": "10-K",
        "start": "2025-08-01",
        "value": 2574.89
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/GrossProfit.json",
      "source": "filing",
      "tag": "GrossProfit",
      "unit": "usd",
      "value": 2574.89
     },
     {
      "filed": "2026-09-03",
      "forms": "10-K",
      "key": "ebit",
      "label": "EBIT",
      "method": "single filed annual period",
      "note": null,
      "pct_of_revenue": -0.0397513,
      "periods": [
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-03",
        "form": "10-K",
        "start": "2025-08-01",
        "value": -133.267
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/OperatingIncomeLoss.json",
      "source": "filing",
      "tag": "OperatingIncomeLoss",
      "unit": "usd",
      "value": -133.267
     },
     {
      "filed": "2026-09-03",
      "forms": "10-K",
      "key": "da",
      "label": "D&A",
      "method": "single filed annual period",
      "note": null,
      "periods": [
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-03",
        "form": "10-K",
        "start": "2025-08-01",
        "value": 148.544
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/DepreciationDepletionAndAmortization.json",
      "source": "filing",
      "tag": "DepreciationDepletionAndAmortization",
      "unit": "usd",
      "value": 148.544
     },
     {
      "key": "ebitda",
      "label": "EBITDA",
      "method": "EBIT plus D&A",
      "pct_of_revenue": 0.00455687,
      "source": "derived",
      "unit": "usd",
      "value": 15.277
     },
     {
      "filed": "2026-09-03",
      "forms": "10-K",
      "key": "sbc",
      "label": "Stock-based compensation",
      "method": "single filed annual period",
      "note": null,
      "pct_of_revenue": 0.245166,
      "periods": [
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-03",
        "form": "10-K",
        "start": "2025-08-01",
        "value": 821.923
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/ShareBasedCompensation.json",
      "source": "filing",
      "tag": "ShareBasedCompensation",
      "unit": "usd",
      "value": 821.923
     },
     {
      "filed": "2026-09-03",
      "forms": "10-K",
      "key": "net_income",
      "label": "Net income",
      "method": "single filed annual period",
      "note": null,
      "periods": [
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-03",
        "form": "10-K",
        "start": "2025-08-01",
        "value": -63.179
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/NetIncomeLoss.json",
      "source": "filing",
      "tag": "NetIncomeLoss",
      "unit": "usd",
      "value": -63.179
     },
     {
      "filed": "2026-09-03",
      "forms": "10-K",
      "key": "capex",
      "label": "Capital expenditure",
      "method": "single filed annual period",
      "note": null,
      "periods": [
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-03",
        "form": "10-K",
        "start": "2025-08-01",
        "value": 277.304
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/PaymentsToAcquirePropertyPlantAndEquipment.json",
      "source": "filing",
      "tag": "PaymentsToAcquirePropertyPlantAndEquipment",
      "unit": "usd",
      "value": 277.304
     },
     {
      "filed": "2026-09-03",
      "forms": "10-K",
      "key": "operating_working_capital",
      "label": "Working capital, ex financing",
      "method": "derived: current assets less cash and short-term investments, less current liabilities other than current debt and leases",
      "note": "64.9mm of current debt and leases taken back out of current liabilities",
      "pct_of_revenue": -0.399501,
      "periods": [],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent.json",
      "source": "derived",
      "tag": "AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent",
      "unit": "usd",
      "value": -1339.34
     },
     {
      "filed": "2026-09-03",
      "forms": "10-K",
      "key": "diluted_shares",
      "label": "Diluted shares (mm)",
      "method": "single filed annual period",
      "note": "day-weighted average, not a sum",
      "periods": [
       {
        "derived_from": null,
        "end": "2026-07-31",
        "filed": "2026-09-03",
        "form": "10-K",
        "start": "2025-08-01",
        "value": 160.219
       }
      ],
      "raw_url": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/WeightedAverageNumberOfDilutedSharesOutstanding.json",
      "source": "filing",
      "tag": "WeightedAverageNumberOfDilutedSharesOutstanding",
      "unit": "shares",
      "value": 160.219
     }
    ],
    "name": "Zscaler Inc",
    "provenance": [
     {
      "concept": "revenue",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "RevenueFromContractWithCustomerExcludingAssessedTax"
     },
     {
      "concept": "EBIT",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "OperatingIncomeLoss"
     },
     {
      "concept": "long-term debt",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found (LongTermDebt (newest 2025-04-30)); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "current debt",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "total debt",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found (LongTermDebt (newest 2025-04-30)); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, non-current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, total",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "operating lease liability, non-current",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "OperatingLeaseLiabilityNoncurrent"
     },
     {
      "concept": "operating lease liability, current",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "OperatingLeaseLiabilityCurrent"
     },
     {
      "concept": "convertible notes, non-current",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "ConvertibleLongTermNotesPayable"
     },
     {
      "concept": "convertible notes, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found (ConvertibleNotesPayableCurrent (newest 2025-07-31)); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "gross profit",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "GrossProfit"
     },
     {
      "concept": "D&A",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "DepreciationDepletionAndAmortization"
     },
     {
      "concept": "stock-based compensation",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "ShareBasedCompensation"
     },
     {
      "concept": "net income",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "NetIncomeLoss"
     },
     {
      "concept": "pre-tax income",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest"
     },
     {
      "concept": "income tax expense",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "IncomeTaxExpenseBenefit"
     },
     {
      "concept": "interest expense",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "InterestExpenseNonoperating"
     },
     {
      "concept": "operating lease cost",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "OperatingLeaseCost"
     },
     {
      "concept": "capital expenditure",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "PaymentsToAcquirePropertyPlantAndEquipment"
     },
     {
      "concept": "cash from operations",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": null,
      "period": "2025-08-01..2026-07-31",
      "tag": "NetCashProvidedByUsedInOperatingActivities"
     },
     {
      "concept": "diluted shares",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": "day-weighted average, not a sum",
      "period": "2025-08-01..2026-07-31",
      "tag": "WeightedAverageNumberOfDilutedSharesOutstanding"
     },
     {
      "concept": "basic shares",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "single filed annual period",
      "note": "day-weighted average, not a sum",
      "period": "2025-08-01..2026-07-31",
      "tag": "WeightedAverageNumberOfSharesOutstandingBasic"
     },
     {
      "concept": "cash and equivalents",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "CashAndCashEquivalentsAtCarryingValue"
     },
     {
      "concept": "short-term investments",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "DebtSecuritiesAvailableForSaleExcludingAccruedInterestCurrent"
     },
     {
      "concept": "non-controlling interest",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "preferred stock",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "PreferredStockValue"
     },
     {
      "concept": "current assets",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "AssetsCurrent"
     },
     {
      "concept": "current liabilities",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "LiabilitiesCurrent"
     },
     {
      "concept": "deferred revenue, current",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "ContractWithCustomerLiabilityCurrent"
     },
     {
      "concept": "deferred revenue, non-current",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "ContractWithCustomerLiabilityNoncurrent"
     },
     {
      "concept": "operating working capital",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "derived: current assets less cash and short-term investments, less current liabilities other than current debt and leases",
      "note": "64.9mm of current debt and leases taken back out of current liabilities",
      "period": "2026-07-31",
      "tag": "AssetsCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent"
     }
    ],
    "short_name": "Zscaler",
    "ticker": "ZS",
    "ttm_end": "2026-07-31"
   },
   "wacc": {
    "notes": [
     "Peer regressions: R-squared runs 0.11 to 0.24 and the slope standard error 0.28 to 0.39 across 3 names, each on at least 104 weekly observations. The median asset beta pools these estimates; it does not sharpen any one of them.",
     "TTM EBIT of -133mm is negative, so interest coverage carries no signal about default risk for a company spending its operating margin on growth. The rating is pinned at Baa2/BBB, the lowest investment grade. Set cost_of_debt.override_rate if the issuer carries an agency rating or has priced debt recently.",
     "ZS is net cash by 1,778mm. Weights still use gross debt of 1,696mm, because the tax shield attaches to debt outstanding and not to a net position. At a 6.0% debt weight the WACC is 50bp below the cost of equity."
    ],
    "rows": [
     {
      "kind": "rate",
      "label": "Risk-free rate",
      "source": "assumptions file override",
      "value": 0.0483
     },
     {
      "kind": "rate",
      "label": "Equity risk premium",
      "source": "assumption: market.equity_risk_premium",
      "value": 0.05
     },
     {
      "kind": "beta",
      "label": "Levered beta",
      "source": "median of 3 peer unlevered betas (DDOG, CRWD, MDB), relevered at 0.06x D/E and a 24.0% tax rate",
      "value": 1.70278
     },
     {
      "kind": "beta",
      "label": "Unlevered beta",
      "source": "Hamada on each peer at its own D/E and a 24.0% tax rate, then the median. raw adjustment applied to each peer regression",
      "value": 1.6241
     },
     {
      "kind": "rate",
      "label": "Size premium",
      "source": "assumption: market.size_premium",
      "value": 0.0
     },
     {
      "kind": "rate",
      "label": "Pre-tax cost of debt",
      "source": "synthetic: interest coverage not meaningful, pinned at Baa2/BBB, 1.83% over the risk-free rate",
      "value": 0.0666
     },
     {
      "kind": "rate",
      "label": "Tax rate",
      "source": "assumption: tax.marginal_tax_rate",
      "value": 0.24
     },
     {
      "kind": "rate",
      "label": "After-tax cost of debt",
      "source": "6.66% x (1 - 24.0%)",
      "value": 0.050616
     },
     {
      "kind": "usd_mm",
      "label": "Market value of equity",
      "source": "166.10 x 160.2mm diluted shares",
      "value": 26612.4
     },
     {
      "kind": "usd_mm",
      "label": "Total debt (book)",
      "source": "EV bridge at book value, operating leases excluded, EBITDA basis (ASC 842)",
      "value": 1696.36
     },
     {
      "kind": "ratio",
      "label": "Debt / equity",
      "source": "book debt over market equity",
      "value": 0.0637431
     },
     {
      "kind": "ratio",
      "label": "Weight of equity",
      "source": "E / (D + E) on 28,309mm",
      "value": 0.940077
     },
     {
      "kind": "ratio",
      "label": "Weight of debt",
      "source": "D / (D + E) on gross debt, not net",
      "value": 0.0599234
     },
     {
      "kind": "rate",
      "label": "Cost of equity",
      "source": "CAPM: risk-free + beta x ERP + size premium",
      "value": 0.133439
     },
     {
      "kind": "rate",
      "label": "WACC",
      "source": "94.0% x 13.34% + 6.0% x 5.06%",
      "value": 0.128476
     }
    ],
    "wacc": 0.128476
   }
  }
 },
 "encoder": {
  "cold": {
   "ndcg": 0.3702,
   "queries": 56
  },
  "collapse": 0.146,
  "filers": 63,
  "gradient_checks": [
   {
    "broken_on_purpose": false,
    "component": "Linear",
    "max_relative_error": 1.2e-09,
    "what": "the dense layer: weights, bias and input"
   },
   {
    "broken_on_purpose": false,
    "component": "Tanh",
    "max_relative_error": 1.4e-10,
    "what": "the towers' activation"
   },
   {
    "broken_on_purpose": false,
    "component": "ReLU",
    "max_relative_error": 1.4e-10,
    "what": "kept for comparison, held off its kink"
   },
   {
    "broken_on_purpose": false,
    "component": "Dropout",
    "max_relative_error": 4.6e-10,
    "what": "in training, with its mask held fixed"
   },
   {
    "broken_on_purpose": false,
    "component": "L2Normalize",
    "max_relative_error": 2.4e-10,
    "what": "each tower's projection onto the unit sphere"
   },
   {
    "broken_on_purpose": false,
    "component": "A whole tower",
    "max_relative_error": 5.8e-10,
    "what": "Linear, Tanh, Linear, L2Normalize, end to end"
   },
   {
    "broken_on_purpose": false,
    "component": "InfoNCE, in batch",
    "max_relative_error": 1e-09,
    "what": "the training loss, both gradients"
   },
   {
    "broken_on_purpose": true,
    "component": "Tanh, derivative forgotten",
    "max_relative_error": 0.74,
    "what": "broken on purpose"
   },
   {
    "broken_on_purpose": true,
    "component": "L2Normalize as a plain scale",
    "max_relative_error": 0.45,
    "what": "broken on purpose"
   }
  ],
  "groups": 220,
  "headline": {
   "companies": 54,
   "embargo_days": 365,
   "encoder": 0.5407,
   "folds": 5,
   "lift": 0.3193,
   "popularity": 0.2213,
   "queries": 162,
   "random": 0.08021,
   "standard_error": 0.02354,
   "t": 13.6,
   "win_rate": 0.8395
  },
  "k": 10,
  "methods": [
   {
    "method": "encoder",
    "ndcg": 0.5407,
    "precision": 0.4796,
    "recall": 0.3015
   },
   {
    "method": "fundamentals cosine",
    "ndcg": 0.3729,
    "precision": 0.3253,
    "recall": 0.2015
   },
   {
    "method": "text cosine",
    "ndcg": 0.3108,
    "precision": 0.2747,
    "recall": 0.1738
   },
   {
    "method": "text lsa cosine",
    "ndcg": 0.2824,
    "precision": 0.2395,
    "recall": 0.1511
   },
   {
    "method": "size and growth",
    "ndcg": 0.2486,
    "precision": 0.2364,
    "recall": 0.1483
   },
   {
    "method": "popularity prior",
    "ndcg": 0.2213,
    "precision": 0.2111,
    "recall": 0.1311
   }
  ],
  "model": {
   "batch_size": 128,
   "dim": 64,
   "dropout": 0.1,
   "fundamentals": 50,
   "hidden": [
    128
   ],
   "learning_rate": 0.001,
   "missing_flags": 8,
   "parameters": 40576,
   "temperature": 0.07,
   "text_dim": 128,
   "text_weight": 0.5,
   "trained_pairs": 2178,
   "trained_through": "2026-09-08",
   "weight_decay": 0.0001
  },
  "names": {
   "A": "Agilent Technologies, Inc.",
   "AAPL": "Apple Inc.",
   "ABNB": "Airbnb, Inc.",
   "ACIW": "Aci Worldwide, Inc.",
   "ACN": "Accenture plc",
   "ADBE": "Adobe Inc.",
   "ADI": "Analog Devices Inc",
   "ADSK": "Autodesk, Inc.",
   "AKAM": "Akamai Technologies Inc",
   "AMAT": "Applied Materials Inc /de",
   "AMD": "Advanced Micro Devices Inc",
   "AMT": "American Tower Corp /ma",
   "AMZN": "Amazon Com Inc",
   "ANET": "Arista Networks, Inc.",
   "APP": "AppLovin Corp",
   "AVGO": "Broadcom Inc.",
   "AWX": "Avalon Holdings Corp",
   "BKNG": "Booking Holdings Inc.",
   "BR": "Broadridge Financial Solutions, Inc.",
   "BSX": "Boston Scientific Corp",
   "CCI": "Crown Castle Inc.",
   "CDNS": "Cadence Design Systems Inc",
   "CHTR": "Charter Communications, Inc. /mo",
   "CHWY": "Chewy, Inc.",
   "CIEN": "Ciena Corp",
   "CMCSA": "Comcast Corp",
   "COIN": "Coinbase Global, Inc.",
   "CRM": "Salesforce, Inc.",
   "CRWD": "CrowdStrike Holdings, Inc.",
   "CSCO": "Cisco Systems, Inc.",
   "CSGP": "Costar Group, Inc.",
   "CTSH": "Cognizant Technology Solutions Corp",
   "CVLT": "Commvault Systems Inc",
   "DASH": "DoorDash, Inc.",
   "DBD": "DIEBOLD NIXDORF, Inc",
   "DBX": "Dropbox, Inc.",
   "DDOG": "Datadog, Inc.",
   "DELL": "Dell Technologies Inc.",
   "DIS": "Walt Disney Co",
   "DLB": "Dolby Laboratories, Inc.",
   "DLR": "Digital Realty Trust, Inc.",
   "DOCU": "Docusign, Inc.",
   "DOV": "DOVER Corp",
   "DT": "Dynatrace, Inc.",
   "DXC": "DXC Technology Co",
   "EBAY": "Ebay Inc",
   "EEFT": "Euronet Worldwide, Inc.",
   "EPAM": "EPAM Systems, Inc.",
   "EQIX": "Equinix Inc",
   "ESS": "Essex Property Trust, Inc.",
   "ESTC": "Elastic N.V.",
   "ETSY": "Etsy Inc",
   "EXLS": "ExlService Holdings, Inc.",
   "EXPE": "Expedia Group, Inc.",
   "EXR": "Extra Space Storage Inc.",
   "FFIV": "F5, Inc.",
   "FICO": "Fair Isaac Corp",
   "FIS": "Fidelity National Information Services, Inc.",
   "FISV": "Fiserv Inc",
   "FIVN": "Five9, Inc.",
   "FLEX": "Flex Ltd.",
   "FSLR": "First Solar, Inc.",
   "FTNT": "Fortinet, Inc.",
   "G": "Genpact LTD",
   "GEN": "Gen Digital Inc.",
   "GLW": "Corning Inc /ny",
   "GPN": "Global Payments Inc",
   "GTLL": "Global Technologies Ltd",
   "GTM": "ZoomInfo Technologies Inc.",
   "GWRE": "Guidewire Software, Inc.",
   "HPE": "Hewlett Packard Enterprise Co",
   "HPQ": "HP Inc",
   "INTU": "Intuit Inc.",
   "IOT": "Samsara Inc.",
   "IRM": "Iron Mountain Inc",
   "ITW": "Illinois Tool Works Inc",
   "JBL": "Jabil Inc",
   "JKHY": "Jack Henry & Associates Inc",
   "KEYS": "Keysight Technologies, Inc.",
   "LBTYA": "Liberty Global Ltd.",
   "LHX": "L3harris Technologies, Inc. /de",
   "LRCX": "Lam Research Corp",
   "LUMN": "Lumen Technologies, Inc.",
   "LYFT": "Lyft, Inc.",
   "LYV": "Live Nation Entertainment, Inc.",
   "MA": "Mastercard Inc",
   "MCHP": "Microchip Technology Inc",
   "META": "Meta Platforms, Inc.",
   "MPWR": "Monolithic Power Systems, Inc.",
   "MRVL": "Marvell Technology, Inc.",
   "MSFT": "Microsoft Corp",
   "MSI": "Motorola Solutions, Inc.",
   "MTCH": "Match Group, Inc.",
   "MU": "Micron Technology Inc",
   "NEE": "Nextera Energy Inc",
   "NET": "Cloudflare, Inc.",
   "NFLX": "Netflix Inc",
   "NOW": "ServiceNow, Inc.",
   "NTAP": "NetApp, Inc.",
   "NTNX": "Nutanix, Inc.",
   "NVDA": "Nvidia Corp",
   "NXPI": "NXP Semiconductors N.V.",
   "NXST": "Nexstar Media Group, Inc.",
   "NYT": "New York Times Co",
   "OKTA": "Okta, Inc.",
   "OMC": "Omnicom Group Inc.",
   "ON": "On Semiconductor Corp",
   "ORA": "Ormat Technologies, Inc.",
   "ORCL": "Oracle Corp",
   "OTEX": "Open Text Corp",
   "OUT": "OUTFRONT Media Inc.",
   "PANW": "Palo Alto Networks Inc",
   "PATH": "UiPath, Inc.",
   "PAYC": "Paycom Software, Inc.",
   "PAYX": "Paychex Inc",
   "PCTY": "Paylocity Holding Corp",
   "PG": "PROCTER & GAMBLE Co",
   "PH": "Parker-Hannifin Corp",
   "PINS": "Pinterest, Inc.",
   "PLD": "Prologis, Inc.",
   "PLTK": "Playtika Holding Corp.",
   "PLTR": "Palantir Technologies Inc.",
   "PTC": "Ptc Inc.",
   "PYPL": "PayPal Holdings, Inc.",
   "QCOM": "Qualcomm Inc/de",
   "QLYS": "Qualys, Inc.",
   "QRVO": "Qorvo, Inc.",
   "RBLX": "Roblox Corp",
   "RNG": "RingCentral, Inc.",
   "ROK": "Rockwell Automation, Inc",
   "ROKU": "Roku, Inc",
   "ROP": "Roper Technologies Inc",
   "SBAC": "Sba Communications Corp",
   "SHOP": "Shopify Inc.",
   "SIRI": "Sirius Xm Holdings Inc.",
   "SMCI": "Super Micro Computer, Inc.",
   "SNAP": "Snap Inc",
   "SNOW": "Snowflake Inc.",
   "SNPS": "Synopsys Inc",
   "SPG": "Simon Property Group Inc.",
   "SSNC": "SS&C Technologies Holdings Inc",
   "STX": "Seagate Technology Holdings plc",
   "SWKS": "Skyworks Solutions, Inc.",
   "T": "AT&T Inc.",
   "TDC": "Teradata Corp /de",
   "TEAM": "Atlassian Corp",
   "TEL": "TE Connectivity plc",
   "TER": "Teradyne, Inc",
   "TMUS": "T-Mobile US, Inc.",
   "TOST": "Toast, Inc.",
   "TRIP": "TripAdvisor, Inc.",
   "TRMB": "Trimble Inc.",
   "TSLA": "Tesla, Inc.",
   "TTD": "Trade Desk, Inc.",
   "TTWO": "Take Two Interactive Software Inc",
   "TWLO": "Twilio Inc",
   "TXN": "Texas Instruments Inc",
   "TYL": "Tyler Technologies Inc",
   "U": "Unity Software Inc.",
   "UBER": "Uber Technologies, Inc",
   "VEEV": "Veeva Systems Inc",
   "VRSN": "Verisign Inc/ca",
   "VSAT": "Viasat Inc",
   "VZ": "Verizon Communications Inc",
   "WBD": "Warner Bros. Discovery, Inc.",
   "WDAY": "Workday, Inc.",
   "WDC": "Western Digital Corp",
   "WEX": "WEX Inc.",
   "WOLF": "Wolfspeed, Inc.",
   "XYZ": "Block, Inc.",
   "YELP": "Yelp Inc",
   "ZBRA": "Zebra Technologies Corp",
   "ZG": "Zillow Group, Inc.",
   "ZM": "Zoom Communications, Inc.",
   "ZS": "Zscaler, Inc."
  },
  "paired": [
   {
    "baseline": "popularity prior",
    "lift": 0.3193,
    "standard_error": 0.02354,
    "t": 13.6,
    "win_rate": 0.8395
   },
   {
    "baseline": "size and growth",
    "lift": 0.2921,
    "standard_error": 0.02312,
    "t": 12.6,
    "win_rate": 0.8333
   },
   {
    "baseline": "text lsa cosine",
    "lift": 0.2583,
    "standard_error": 0.0238,
    "t": 10.9,
    "win_rate": 0.7654
   },
   {
    "baseline": "text cosine",
    "lift": 0.2298,
    "standard_error": 0.02369,
    "t": 9.7,
    "win_rate": 0.7716
   },
   {
    "baseline": "fundamentals cosine",
    "lift": 0.1678,
    "standard_error": 0.02134,
    "t": 7.86,
    "win_rate": 0.7407
   }
  ],
  "panel_dates": [
   "2021-01-01",
   "2022-01-01",
   "2023-01-01",
   "2024-01-01",
   "2025-01-01",
   "2026-01-01"
  ],
  "queries": [
   {
    "disclosed": [
     "ADBE",
     "BKNG",
     "CRM",
     "DASH",
     "INTU",
     "NFLX",
     "NOW",
     "PINS",
     "SHOP",
     "SPOT",
     "UBER",
     "XYZ",
     "ZM"
    ],
    "filed": "2025-04-25",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.3882,
     "fundamentals cosine": 0.611,
     "popularity prior": 0.2489,
     "size and growth": 0.2462,
     "text cosine": 0.11,
     "text lsa cosine": 0.7116
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1559720/000119312525096938/0001193125-25-096938-index.htm",
    "ranked": {
     "encoder": [
      "BKNG",
      "EXPE",
      "TRIP",
      "XYZ",
      "PLD",
      "WBD",
      "UBER",
      "U",
      "LYV",
      "EBAY"
     ],
     "fundamentals cosine": [
      "INTU",
      "NOW",
      "BKNG",
      "WBD",
      "DDOG",
      "DASH",
      "MRVL",
      "AVGO",
      "ROP",
      "ADBE"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "YELP",
      "RBLX",
      "BKNG",
      "ETSY",
      "EXPE",
      "TRIP",
      "EBAY",
      "ZG",
      "TXN",
      "BSX"
     ]
    },
    "ticker": "ABNB",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "BKNG",
     "CRM",
     "DASH",
     "INTU",
     "NFLX",
     "NOW",
     "PINS",
     "SHOP",
     "SPOT",
     "UBER",
     "XYZ",
     "ZM"
    ],
    "filed": "2026-04-24",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.4226,
     "fundamentals cosine": 0.5101,
     "popularity prior": 0.224,
     "size and growth": 0.1732,
     "text cosine": 0.06625,
     "text lsa cosine": 0.1737
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1559720/000119312526175062/0001193125-26-175062-index.htm",
    "ranked": {
     "encoder": [
      "DASH",
      "XYZ",
      "LYFT",
      "EXPE",
      "WDAY",
      "EQIX",
      "EBAY",
      "LYV",
      "GTLL",
      "INTU"
     ],
     "fundamentals cosine": [
      "INTU",
      "WDAY",
      "CRM",
      "ADBE",
      "NOW",
      "CSCO",
      "AVGO",
      "ADSK",
      "FIS",
      "PYPL"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "QCOM",
      "AMD",
      "MRVL",
      "AVGO",
      "CRWD"
     ],
     "text cosine": [
      "TOST",
      "ETSY",
      "TRIP",
      "YELP",
      "ZG",
      "EBAY",
      "EXPE",
      "RBLX",
      "XYZ",
      "BSX"
     ]
    },
    "ticker": "ABNB",
    "warm": false
   },
   {
    "disclosed": [
     "AAPL",
     "ADSK",
     "AMZN",
     "CRM",
     "CSCO",
     "DOCU",
     "GOOGL",
     "INTU",
     "META",
     "MSFT",
     "NFLX",
     "NOW",
     "NVDA",
     "ORCL",
     "PYPL",
     "SAP",
     "TWLO",
     "WDAY"
    ],
    "filed": "2024-03-01",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.1389,
     "fundamentals cosine": 0.6025,
     "popularity prior": 0.1514,
     "size and growth": 0.2201,
     "text cosine": 0.2837,
     "text lsa cosine": 0.2051
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/796343/000079634324000051/0000796343-24-000051-index.htm",
    "ranked": {
     "encoder": [
      "EXPE",
      "INTU",
      "NTAP",
      "CRWD",
      "CTSH",
      "DBX",
      "ACN",
      "COIN",
      "MU",
      "TRIP"
     ],
     "fundamentals cosine": [
      "CSCO",
      "ADSK",
      "CDNS",
      "INTU",
      "MSFT",
      "PTC",
      "FFIV",
      "AVGO",
      "MCHP",
      "NOW"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "CSCO",
      "FFIV",
      "EBAY",
      "SNPS",
      "ACN",
      "T",
      "PH",
      "LRCX",
      "LUMN",
      "AAPL"
     ]
    },
    "ticker": "ADBE",
    "warm": true
   },
   {
    "disclosed": [
     "AAPL",
     "ADSK",
     "AMZN",
     "AVGO",
     "CRM",
     "CSCO",
     "DOCU",
     "GOOGL",
     "INTU",
     "META",
     "MSFT",
     "NFLX",
     "NOW",
     "NVDA",
     "ORCL",
     "PYPL",
     "SAP",
     "TWLO",
     "WDAY"
    ],
    "filed": "2025-02-28",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.5101,
     "fundamentals cosine": 0.6521,
     "popularity prior": 0.5677,
     "size and growth": 0.1389,
     "text cosine": 0.07336,
     "text lsa cosine": 0.2533
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/796343/000079634325000048/0000796343-25-000048-index.htm",
    "ranked": {
     "encoder": [
      "CRM",
      "EXPE",
      "INTU",
      "NFLX",
      "ADSK",
      "PH",
      "XYZ",
      "MSI",
      "UBER",
      "HPE"
     ],
     "fundamentals cosine": [
      "ADSK",
      "EBAY",
      "CRM",
      "CSCO",
      "MSFT",
      "ORCL",
      "ACN",
      "AMAT",
      "BSX",
      "INTU"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "PINS",
      "AKAM",
      "DLB",
      "HPE",
      "ACN",
      "CTSH",
      "DOCU",
      "OKTA",
      "DELL",
      "EPAM"
     ]
    },
    "ticker": "ADBE",
    "warm": true
   },
   {
    "disclosed": [
     "AAPL",
     "ABNB",
     "ADSK",
     "AMD",
     "AMZN",
     "AVGO",
     "CRM",
     "CSCO",
     "GOOGL",
     "INTU",
     "META",
     "MSFT",
     "NFLX",
     "NOW",
     "NVDA",
     "ORCL",
     "PANW",
     "PYPL",
     "SAP",
     "WDAY"
    ],
    "filed": "2026-02-27",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.5907,
     "fundamentals cosine": 0.6208,
     "popularity prior": 0.767,
     "size and growth": 0.161,
     "text cosine": 0.137,
     "text lsa cosine": 0.3757
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/796343/000079634326000043/0000796343-26-000043-index.htm",
    "ranked": {
     "encoder": [
      "CRM",
      "INTU",
      "ACN",
      "NOW",
      "XYZ",
      "CTSH",
      "PYPL",
      "PH",
      "EXPE",
      "ABNB"
     ],
     "fundamentals cosine": [
      "ADSK",
      "CRM",
      "INTU",
      "MSI",
      "EBAY",
      "AAPL",
      "CSCO",
      "EXPE",
      "ACN",
      "NTAP"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "NVDA",
      "TXN",
      "AVGO",
      "WDAY"
     ],
     "text cosine": [
      "DLB",
      "DOCU",
      "GEN",
      "PINS",
      "TWLO",
      "HPE",
      "NOW",
      "EPAM",
      "ZM",
      "INTU"
     ]
    },
    "ticker": "ADBE",
    "warm": true
   },
   {
    "disclosed": [
     "A",
     "AMAT",
     "AMD",
     "AVGO",
     "BSX",
     "INTC",
     "KLAC",
     "LRCX",
     "MCHP",
     "MRVL",
     "MU",
     "NVDA",
     "NXPI",
     "QCOM",
     "SWKS",
     "TXN"
    ],
    "filed": "2024-01-19",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.6521,
     "fundamentals cosine": 0.4441,
     "popularity prior": 0.7506,
     "size and growth": 0.2212,
     "text cosine": 0.2782,
     "text lsa cosine": 0.09479
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6281/000000628124000014/0000006281-24-000014-index.htm",
    "ranked": {
     "encoder": [
      "AVGO",
      "ON",
      "A",
      "AMAT",
      "MRVL",
      "BSX",
      "WOLF",
      "GLW",
      "KEYS",
      "NXPI"
     ],
     "fundamentals cosine": [
      "NXPI",
      "MCHP",
      "ON",
      "INTU",
      "BSX",
      "DIS",
      "GLW",
      "PYPL",
      "SSNC",
      "TYL"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "AVGO",
      "INTU",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP",
      "NVDA"
     ],
     "text cosine": [
      "KEYS",
      "MPWR",
      "NXPI",
      "AVGO",
      "QRVO",
      "FIS",
      "MU",
      "WDC",
      "PTC",
      "ON"
     ]
    },
    "ticker": "ADI",
    "warm": true
   },
   {
    "disclosed": [
     "A",
     "AMAT",
     "AMD",
     "AVGO",
     "BSX",
     "INTC",
     "KLAC",
     "LRCX",
     "MCHP",
     "MRVL",
     "MU",
     "NVDA",
     "NXPI",
     "QCOM",
     "SWKS",
     "TXN"
    ],
    "filed": "2025-01-27",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.8701,
     "fundamentals cosine": 0.5384,
     "popularity prior": 0.4452,
     "size and growth": 0.1389,
     "text cosine": 0.2462,
     "text lsa cosine": 0.0784
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6281/000000628125000016/0000006281-25-000016-index.htm",
    "ranked": {
     "encoder": [
      "MCHP",
      "NXPI",
      "TXN",
      "AMD",
      "AMAT",
      "MRVL",
      "QCOM",
      "LRCX",
      "GLW",
      "KEYS"
     ],
     "fundamentals cosine": [
      "MCHP",
      "TXN",
      "NXPI",
      "GLW",
      "ZBRA",
      "CIEN",
      "CSCO",
      "SWKS",
      "TRMB",
      "SSNC"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "PANW",
      "NTAP"
     ],
     "text cosine": [
      "QRVO",
      "KEYS",
      "MPWR",
      "NXPI",
      "AVGO",
      "SNPS",
      "EPAM",
      "SMCI",
      "MU",
      "EXLS"
     ]
    },
    "ticker": "ADI",
    "warm": true
   },
   {
    "disclosed": [
     "A",
     "AMAT",
     "AMD",
     "BSX",
     "CDNS",
     "INTC",
     "KLAC",
     "LRCX",
     "MCHP",
     "MRVL",
     "MU",
     "NXPI",
     "ON",
     "QCOM",
     "SNPS",
     "TXN"
    ],
    "filed": "2026-01-23",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.5017,
     "fundamentals cosine": 0.3597,
     "popularity prior": 0.3169,
     "size and growth": 0.3933,
     "text cosine": 0.2247,
     "text lsa cosine": 0.1396
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6281/000000628126000010/0000006281-26-000010-index.htm",
    "ranked": {
     "encoder": [
      "MCHP",
      "TXN",
      "FLEX",
      "GLW",
      "JBL",
      "SWKS",
      "AMD",
      "A",
      "KEYS",
      "TEL"
     ],
     "fundamentals cosine": [
      "GLW",
      "TXN",
      "ZBRA",
      "KEYS",
      "AMD",
      "GPN",
      "SSNC",
      "BSX",
      "NXPI",
      "CSCO"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "NVDA",
      "TXN",
      "AVGO",
      "WDAY",
      "MCHP"
     ],
     "text cosine": [
      "MPWR",
      "QRVO",
      "AVGO",
      "NXPI",
      "KEYS",
      "WDC",
      "SMCI",
      "EPAM",
      "MU",
      "SNPS"
     ]
    },
    "ticker": "ADI",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMD",
     "AVGO",
     "CSCO",
     "GLW",
     "INTC",
     "KLAC",
     "LRCX",
     "MSI",
     "MU",
     "NTAP",
     "NVDA",
     "NXPI",
     "QCOM",
     "TXN",
     "WDC"
    ],
    "filed": "2024-01-24",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.7538,
     "fundamentals cosine": 0.3188,
     "popularity prior": 0.6749,
     "size and growth": 0.11,
     "text cosine": 0.463,
     "text lsa cosine": 0.2837
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6951/000119312524014287/0001193125-24-014287-index.htm",
    "ranked": {
     "encoder": [
      "MU",
      "NXPI",
      "QCOM",
      "ON",
      "MRVL",
      "WDC",
      "GLW",
      "LRCX",
      "TEL",
      "TXN"
     ],
     "fundamentals cosine": [
      "TEL",
      "NXPI",
      "DOV",
      "LRCX",
      "AVGO",
      "JBL",
      "ACN",
      "AAPL",
      "ON",
      "MCHP"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "AVGO",
      "INTU",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "SNPS",
      "LRCX",
      "GLW",
      "MPWR",
      "TER",
      "AVGO",
      "JBL",
      "MU",
      "NXPI",
      "ON"
     ]
    },
    "ticker": "AMAT",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMD",
     "AVGO",
     "CSCO",
     "GLW",
     "IBM",
     "INTC",
     "KLAC",
     "LRCX",
     "MSI",
     "MU",
     "NVDA",
     "NXPI",
     "QCOM",
     "TXN",
     "WDC"
    ],
    "filed": "2025-01-22",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.858,
     "fundamentals cosine": 0.3571,
     "popularity prior": 0.4263,
     "size and growth": 0.06362,
     "text cosine": 0.4229,
     "text lsa cosine": 0.1635
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6951/000119312525010409/0001193125-25-010409-index.htm",
    "ranked": {
     "encoder": [
      "NXPI",
      "LRCX",
      "ADI",
      "AMD",
      "GLW",
      "HPQ",
      "CSCO",
      "QCOM",
      "TXN",
      "BSX"
     ],
     "fundamentals cosine": [
      "NXPI",
      "TEL",
      "DELL",
      "HPQ",
      "DOV",
      "FLEX",
      "LRCX",
      "JBL",
      "TSLA",
      "GLW"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "SNPS",
      "TER",
      "LRCX",
      "AVGO",
      "MCHP",
      "MU",
      "NXPI",
      "FLEX",
      "GLW",
      "MPWR"
     ]
    },
    "ticker": "AMAT",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMD",
     "AVGO",
     "CSCO",
     "GLW",
     "IBM",
     "INTC",
     "KLAC",
     "LRCX",
     "MU",
     "NVDA",
     "NXPI",
     "QCOM",
     "TXN"
    ],
    "filed": "2026-01-28",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.785,
     "fundamentals cosine": 0.3933,
     "popularity prior": 0.3822,
     "size and growth": 0.0,
     "text cosine": 0.3223,
     "text lsa cosine": 0.1795
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6951/000119312526027307/0001193125-26-027307-index.htm",
    "ranked": {
     "encoder": [
      "AMD",
      "NXPI",
      "QCOM",
      "GLW",
      "BSX",
      "AVGO",
      "LRCX",
      "CSCO",
      "FLEX",
      "ITW"
     ],
     "fundamentals cosine": [
      "NXPI",
      "DELL",
      "HPQ",
      "TXN",
      "XYZ",
      "GLW",
      "MSI",
      "NFLX",
      "JBL",
      "AAPL"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "NVDA",
      "TXN",
      "AVGO",
      "WDAY"
     ],
     "text cosine": [
      "SNPS",
      "AVGO",
      "LRCX",
      "FLEX",
      "TER",
      "JBL",
      "NXPI",
      "MPWR",
      "ON",
      "KEYS"
     ]
    },
    "ticker": "AMAT",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "ADI",
     "AMAT",
     "AVGO",
     "CRM",
     "CSCO",
     "INTC",
     "INTU",
     "KLAC",
     "LHX",
     "LRCX",
     "MCHP",
     "MRVL",
     "MSI",
     "MU",
     "NVDA",
     "NXPI",
     "ORCL",
     "QCOM",
     "TXN"
    ],
    "filed": "2024-03-25",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.3133,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.8454,
     "size and growth": 0.1795,
     "text cosine": 0.09479,
     "text lsa cosine": 0.0
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/2488/000119312524076513/0001193125-24-076513-index.htm",
    "ranked": {
     "encoder": [
      "MPWR",
      "TER",
      "MRVL",
      "KEYS",
      "CVLT",
      "SWKS",
      "TXN",
      "DOCU",
      "MU",
      "NXPI"
     ],
     "fundamentals cosine": [
      "WDAY",
      "CVLT",
      "XYZ",
      "DOCU",
      "PLTR",
      "ZM",
      "CHWY",
      "TTD",
      "T",
      "NOW"
     ],
     "popularity prior": [
      "ADI",
      "MRVL",
      "AVGO",
      "INTU",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP",
      "NVDA"
     ],
     "text cosine": [
      "MSFT",
      "CDNS",
      "GTLL",
      "MCHP",
      "ON",
      "PLTR",
      "MA",
      "TER",
      "CCI",
      "QLYS"
     ]
    },
    "ticker": "AMD",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "ADI",
     "AMAT",
     "AVGO",
     "CRM",
     "CSCO",
     "IBM",
     "INTC",
     "INTU",
     "LRCX",
     "MRVL",
     "MU",
     "NVDA",
     "NXPI",
     "ORCL",
     "QCOM",
     "SAP",
     "TXN"
    ],
    "filed": "2025-03-28",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.8512,
     "fundamentals cosine": 0.4035,
     "popularity prior": 0.5112,
     "size and growth": 0.2048,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/2488/000119312525067170/0001193125-25-067170-index.htm",
    "ranked": {
     "encoder": [
      "QCOM",
      "NXPI",
      "ADI",
      "AMAT",
      "BSX",
      "MRVL",
      "AVGO",
      "TXN",
      "LRCX",
      "GLW"
     ],
     "fundamentals cosine": [
      "QCOM",
      "XYZ",
      "NXPI",
      "PYPL",
      "SNPS",
      "DIS",
      "INTU",
      "GLW",
      "LHX",
      "TMUS"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW",
      "NTAP"
     ],
     "text cosine": [
      "MSFT",
      "CDNS",
      "WOLF",
      "DLR",
      "TER",
      "QLYS",
      "ROP",
      "MA",
      "CSGP",
      "ANET"
     ]
    },
    "ticker": "AMD",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "ADI",
     "AMAT",
     "AVGO",
     "CRM",
     "CSCO",
     "IBM",
     "INTC",
     "INTU",
     "LRCX",
     "MRVL",
     "MU",
     "NVDA",
     "NXPI",
     "ORCL",
     "QCOM",
     "SAP",
     "TXN"
    ],
    "filed": "2026-03-27",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.4951,
     "fundamentals cosine": 0.3972,
     "popularity prior": 0.3063,
     "size and growth": 0.2466,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/2488/000119312526129057/0001193125-26-129057-index.htm",
    "ranked": {
     "encoder": [
      "BSX",
      "TXN",
      "QCOM",
      "LRCX",
      "CSCO",
      "FLEX",
      "GLW",
      "STX",
      "MRVL",
      "DELL"
     ],
     "fundamentals cosine": [
      "GLW",
      "ADI",
      "BSX",
      "INTU",
      "MRVL",
      "AVGO",
      "MSFT",
      "TMUS",
      "DIS",
      "PYPL"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "QCOM",
      "MRVL",
      "AVGO",
      "CRWD",
      "TWLO"
     ],
     "text cosine": [
      "CDNS",
      "MSFT",
      "WOLF",
      "IRM",
      "WBD",
      "QLYS",
      "TER",
      "DBD",
      "MA",
      "PYPL"
     ]
    },
    "ticker": "AMD",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "AVGO",
     "BKNG",
     "CCI",
     "CRM",
     "EQIX",
     "FIS",
     "INTU",
     "LHX",
     "MA",
     "MSI",
     "NEE",
     "NVDA",
     "ONON",
     "ORA",
     "PSA",
     "SBAC",
     "SPG",
     "TXN",
     "VTR",
     "WELL"
    ],
    "filed": "2023-04-12",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.5541,
     "fundamentals cosine": 0.3301,
     "popularity prior": 0.3733,
     "size and growth": 0.54,
     "text cosine": 0.4226,
     "text lsa cosine": 0.3301
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1053507/000105350723000107/0001053507-23-000107-index.htm",
    "ranked": {
     "encoder": [
      "CCI",
      "NEE",
      "SBAC",
      "LBTYA",
      "ORA",
      "VSAT",
      "MSFT",
      "IRM",
      "DLR",
      "SIRI"
     ],
     "fundamentals cosine": [
      "CCI",
      "ESS",
      "SBAC",
      "EXR",
      "IRM",
      "COIN",
      "GPN",
      "GEN",
      "TTWO",
      "LBTYA"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "SBAC",
      "CCI",
      "LUMN",
      "CSGP",
      "AWX",
      "CIEN",
      "CMCSA",
      "OUT",
      "PLD",
      "SPG"
     ]
    },
    "ticker": "AMT",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "AVGO",
     "BKNG",
     "CCI",
     "CRM",
     "DLR",
     "EQIX",
     "FIS",
     "INTU",
     "LHX",
     "MA",
     "MSI",
     "NEE",
     "NVDA",
     "ONON",
     "ORA",
     "PLD",
     "PSA",
     "SBAC",
     "SPG",
     "TXN",
     "VTR",
     "WELL"
    ],
    "filed": "2024-04-10",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.5175,
     "fundamentals cosine": 0.3246,
     "popularity prior": 0.2494,
     "size and growth": 0.137,
     "text cosine": 0.4226,
     "text lsa cosine": 0.3301
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1053507/000105350724000075/0001053507-24-000075-index.htm",
    "ranked": {
     "encoder": [
      "PLD",
      "DLR",
      "LUMN",
      "GTLL",
      "INTU",
      "XYZ",
      "FIS",
      "CSGP",
      "EXR",
      "T"
     ],
     "fundamentals cosine": [
      "EXR",
      "LBTYA",
      "GTLL",
      "CCI",
      "FIS",
      "PLD",
      "ESS",
      "WOLF",
      "SBAC",
      "MU"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "AVGO",
      "INTU",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "SBAC",
      "CCI",
      "LUMN",
      "CSGP",
      "OUT",
      "CIEN",
      "AWX",
      "CMCSA",
      "NXST",
      "FIS"
     ]
    },
    "ticker": "AMT",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "AVGO",
     "BKNG",
     "CCI",
     "CRM",
     "DLR",
     "EQIX",
     "FIS",
     "INTU",
     "LHX",
     "MA",
     "MSI",
     "NEE",
     "NVDA",
     "ONON",
     "ORA",
     "PLD",
     "PSA",
     "SBAC",
     "SPG",
     "TXN",
     "VTR",
     "WELL"
    ],
    "filed": "2025-04-02",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.6367,
     "fundamentals cosine": 0.359,
     "popularity prior": 0.316,
     "size and growth": 0.2835,
     "text cosine": 0.4888,
     "text lsa cosine": 0.3301
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1053507/000105350725000092/0001053507-25-000092-index.htm",
    "ranked": {
     "encoder": [
      "SBAC",
      "CCI",
      "OUT",
      "ESS",
      "EXR",
      "ORA",
      "NXST",
      "PLD",
      "NEE",
      "SPG"
     ],
     "fundamentals cosine": [
      "CCI",
      "SBAC",
      "ESS",
      "EXR",
      "GTLL",
      "OUT",
      "COIN",
      "LUMN",
      "MU",
      "VSAT"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "SBAC",
      "CCI",
      "CIEN",
      "CSGP",
      "OUT",
      "VZ",
      "LUMN",
      "ACN",
      "DLR",
      "SPG"
     ]
    },
    "ticker": "AMT",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "AVGO",
     "BKNG",
     "CCI",
     "CRM",
     "DLR",
     "EQIX",
     "FIS",
     "INTU",
     "LHX",
     "MA",
     "MSI",
     "NEE",
     "ONON",
     "ORA",
     "PLD",
     "PSA",
     "SBAC",
     "SPG",
     "TXN",
     "VTR",
     "WELL"
    ],
    "filed": "2026-04-08",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.5894,
     "fundamentals cosine": 0.2489,
     "popularity prior": 0.1514,
     "size and growth": 0.1447,
     "text cosine": 0.4284,
     "text lsa cosine": 0.359
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1053507/000105350726000088/0001053507-26-000088-index.htm",
    "ranked": {
     "encoder": [
      "NEE",
      "ORA",
      "EXR",
      "ADBE",
      "OUT",
      "TSLA",
      "EBAY",
      "MSI",
      "SPG",
      "PH"
     ],
     "fundamentals cosine": [
      "EXR",
      "CCI",
      "SBAC",
      "ESS",
      "LBTYA",
      "ORCL",
      "GEN",
      "MPWR",
      "MRVL",
      "APP"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "AVGO",
      "CRWD"
     ],
     "text cosine": [
      "SBAC",
      "CCI",
      "CIEN",
      "CSGP",
      "OUT",
      "LUMN",
      "VZ",
      "SPG",
      "IRM",
      "ZG"
     ]
    },
    "ticker": "AMT",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "AKAM",
     "CDNS",
     "CIEN",
     "FTNT",
     "NOW",
     "NTAP",
     "PANW",
     "SNPS",
     "WDAY",
     "ZS"
    ],
    "filed": "2024-04-24",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.1799,
     "fundamentals cosine": 0.1389,
     "popularity prior": 0.1447,
     "size and growth": 0.1331,
     "text cosine": 0.5541,
     "text lsa cosine": 0.4284
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1596532/000119312524110073/0001193125-24-110073-index.htm",
    "ranked": {
     "encoder": [
      "DT",
      "FFIV",
      "CRWD",
      "FTNT",
      "AKAM",
      "SNOW",
      "CVLT",
      "ESTC",
      "PATH",
      "VRSN"
     ],
     "fundamentals cosine": [
      "NVDA",
      "CIEN",
      "EXLS",
      "SMCI",
      "ON",
      "TSLA",
      "EPAM",
      "NXPI",
      "MPWR",
      "AVGO"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "AVGO",
      "INTU",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "FTNT",
      "PANW",
      "CIEN",
      "MU",
      "NTAP",
      "AVGO",
      "CRWD",
      "MRVL",
      "TDC",
      "DT"
     ]
    },
    "ticker": "ANET",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "AKAM",
     "CDNS",
     "CIEN",
     "CRWD",
     "EQIX",
     "FTNT",
     "ISRG",
     "NOW",
     "NTAP",
     "PANW",
     "SNPS",
     "WDAY",
     "ZS"
    ],
    "filed": "2025-04-16",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.3024,
     "fundamentals cosine": 0.161,
     "popularity prior": 0.3938,
     "size and growth": 0.5294,
     "text cosine": 0.2895,
     "text lsa cosine": 0.359
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1596532/000119312525082860/0001193125-25-082860-index.htm",
    "ranked": {
     "encoder": [
      "VSAT",
      "FTNT",
      "NVDA",
      "LYV",
      "CDNS",
      "SNPS",
      "QLYS",
      "PTC",
      "OTEX",
      "WEX"
     ],
     "fundamentals cosine": [
      "VEEV",
      "ON",
      "QLYS",
      "CDNS",
      "LRCX",
      "MPWR",
      "AVGO",
      "SMCI",
      "NTAP",
      "NVDA"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "CIEN",
      "DT",
      "AVGO",
      "NVDA",
      "TDC",
      "MRVL",
      "NTNX",
      "PANW",
      "G",
      "MCHP"
     ]
    },
    "ticker": "ANET",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "AKAM",
     "AMD",
     "CDNS",
     "CIEN",
     "CRWD",
     "EQIX",
     "FTNT",
     "ISRG",
     "NOW",
     "NTAP",
     "PANW",
     "SNPS",
     "WDAY",
     "ZS"
    ],
    "filed": "2026-04-16",
    "fiscal_year": 2026,
    "ndcg": {
     "encoder": 0.457,
     "fundamentals cosine": 0.1732,
     "popularity prior": 0.7058,
     "size and growth": 0.1799,
     "text cosine": 0.469,
     "text lsa cosine": 0.5135
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1596532/000119312526158942/0001193125-26-158942-index.htm",
    "ranked": {
     "encoder": [
      "NTAP",
      "CVLT",
      "ZG",
      "YELP",
      "PANW",
      "SNPS",
      "CDNS",
      "TRIP",
      "NTNX",
      "ETSY"
     ],
     "fundamentals cosine": [
      "LRCX",
      "PLTR",
      "CVLT",
      "NTAP",
      "VEEV",
      "CDNS",
      "QLYS",
      "FSLR",
      "NVDA",
      "FFIV"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "AVGO",
      "CRWD"
     ],
     "text cosine": [
      "CIEN",
      "FTNT",
      "PANW",
      "CRM",
      "ROP",
      "AVGO",
      "MCHP",
      "FLEX",
      "DELL",
      "MRVL"
     ]
    },
    "ticker": "ANET",
    "warm": true
   },
   {
    "disclosed": [
     "AKAM",
     "CRWD",
     "DBX",
     "DOCU",
     "FTNT",
     "GDRX",
     "HUBS",
     "MDB",
     "OKTA",
     "PANW",
     "RNG",
     "SNPS",
     "TTD",
     "VRSN",
     "WDAY",
     "ZG"
    ],
    "filed": "2023-04-25",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.1682,
     "fundamentals cosine": 0.0784,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.11,
     "text lsa cosine": 0.06362
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1751008/000175100823000033/0001751008-23-000033-index.htm",
    "ranked": {
     "encoder": [
      "FFIV",
      "CVLT",
      "YELP",
      "DBX",
      "ETSY",
      "PATH",
      "AKAM",
      "NTAP",
      "ROKU",
      "TWLO"
     ],
     "fundamentals cosine": [
      "DLB",
      "ZM",
      "GPN",
      "PLTK",
      "FISV",
      "ZG",
      "EXPE",
      "COIN",
      "XYZ",
      "INTU"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "XYZ",
      "U",
      "OKTA",
      "EXLS",
      "TXN",
      "PLTK",
      "COIN",
      "ADI",
      "EBAY",
      "TDC"
     ]
    },
    "ticker": "APP",
    "warm": false
   },
   {
    "disclosed": [
     "AKAM",
     "CRWD",
     "DBX",
     "DOCU",
     "FTNT",
     "GDRX",
     "HUBS",
     "MDB",
     "OKTA",
     "PANW",
     "RNG",
     "SNPS",
     "TTD",
     "VRSN",
     "WDAY",
     "ZG"
    ],
    "filed": "2024-04-23",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.1447,
     "fundamentals cosine": 0.1584,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.2935,
     "text lsa cosine": 0.0
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1751008/000175100824000028/0001751008-24-000028-index.htm",
    "ranked": {
     "encoder": [
      "MTCH",
      "ZS",
      "SNOW",
      "TWLO",
      "GWRE",
      "OKTA",
      "ESTC",
      "TRIP",
      "FTNT",
      "PATH"
     ],
     "fundamentals cosine": [
      "DASH",
      "ETSY",
      "MTCH",
      "RNG",
      "YELP",
      "INTU",
      "TRIP",
      "SWKS",
      "ROKU",
      "TTD"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "AVGO",
      "INTU",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "TTD",
      "ESTC",
      "IOT",
      "ROKU",
      "GWRE",
      "TDC",
      "OKTA",
      "ZM",
      "YELP",
      "DLB"
     ]
    },
    "ticker": "APP",
    "warm": false
   },
   {
    "disclosed": [
     "CRWD",
     "DBX",
     "DOCU",
     "ESTC",
     "MDB",
     "OKTA",
     "PATH",
     "RBLX",
     "TTD",
     "TWLO",
     "U"
    ],
    "filed": "2025-04-22",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.3811,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.0,
     "size and growth": 0.3341,
     "text cosine": 0.224,
     "text lsa cosine": 0.1389
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1751008/000175100825000041/0001751008-25-000041-index.htm",
    "ranked": {
     "encoder": [
      "DBX",
      "ZM",
      "PINS",
      "DOCU",
      "ROKU",
      "ZG",
      "WDAY",
      "NTNX",
      "OKTA",
      "MTCH"
     ],
     "fundamentals cosine": [
      "MA",
      "MSI",
      "MU",
      "NVDA",
      "COIN",
      "CHWY",
      "NTAP",
      "ACIW",
      "LYFT",
      "AAPL"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "ROKU",
      "TTD",
      "YELP",
      "PINS",
      "U",
      "ADBE",
      "IOT",
      "EXPE",
      "G",
      "EXLS"
     ]
    },
    "ticker": "APP",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "ANET",
     "DLB",
     "FTNT",
     "KEYS",
     "MRVL",
     "NOW",
     "NTNX",
     "PTC",
     "SNPS",
     "SWKS",
     "WDAY"
    ],
    "filed": "2023-03-22",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.7722,
     "fundamentals cosine": 0.06943,
     "popularity prior": 0.11,
     "size and growth": 0.0,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/813672/000119312523076688/0001193125-23-076688-index.htm",
    "ranked": {
     "encoder": [
      "DLB",
      "PTC",
      "SNPS",
      "OTEX",
      "ADSK",
      "FTNT",
      "KEYS",
      "AKAM",
      "SWKS",
      "ETSY"
     ],
     "fundamentals cosine": [
      "FICO",
      "EEFT",
      "ADBE",
      "JKHY",
      "QLYS",
      "TDC",
      "AKAM",
      "PTC",
      "TYL",
      "G"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "MSFT",
      "EXPE",
      "AMD",
      "DIS",
      "AMZN",
      "PINS",
      "PLTR",
      "MCHP",
      "ROP",
      "BR"
     ]
    },
    "ticker": "CDNS",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "ANET",
     "CRWD",
     "DDOG",
     "FTNT",
     "KEYS",
     "MCHP",
     "MRVL",
     "NOW",
     "PANW",
     "PTC",
     "SNPS",
     "SWKS",
     "VEEV",
     "WDAY"
    ],
    "filed": "2024-03-21",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.6458,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.2399,
     "size and growth": 0.2173,
     "text cosine": 0.0784,
     "text lsa cosine": 0.08514
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/813672/000119312524073902/0001193125-24-073902-index.htm",
    "ranked": {
     "encoder": [
      "PTC",
      "DLB",
      "SNPS",
      "ADSK",
      "KEYS",
      "EPAM",
      "TDC",
      "SWKS",
      "FTNT",
      "FFIV"
     ],
     "fundamentals cosine": [
      "EEFT",
      "NYT",
      "FICO",
      "ADBE",
      "EXLS",
      "MTCH",
      "TDC",
      "QLYS",
      "G",
      "JKHY"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "INTU",
      "AVGO",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "MSFT",
      "AMD",
      "EXPE",
      "AMZN",
      "CSGP",
      "MCHP",
      "PLTR",
      "MTCH",
      "PINS",
      "BKNG"
     ]
    },
    "ticker": "CDNS",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "AMD",
     "ANET",
     "CRWD",
     "DDOG",
     "FTNT",
     "KEYS",
     "MCHP",
     "MRVL",
     "NOW",
     "PANW",
     "PTC",
     "SNPS",
     "SWKS",
     "VEEV",
     "WDAY"
    ],
    "filed": "2025-03-25",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.791,
     "fundamentals cosine": 0.06943,
     "popularity prior": 0.6178,
     "size and growth": 0.3125,
     "text cosine": 0.1389,
     "text lsa cosine": 0.1389
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/813672/000119312525062605/0001193125-25-062605-index.htm",
    "ranked": {
     "encoder": [
      "FTNT",
      "SNPS",
      "ANET",
      "PANW",
      "ADSK",
      "PTC",
      "OTEX",
      "FFIV",
      "QLYS",
      "WDAY"
     ],
     "fundamentals cosine": [
      "WEX",
      "PAYX",
      "EBAY",
      "EEFT",
      "BR",
      "PCTY",
      "A",
      "KEYS",
      "ADBE",
      "QLYS"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "MSFT",
      "AMD",
      "AMZN",
      "LUMN",
      "FISV",
      "CSGP",
      "EXPE",
      "ROP",
      "VSAT",
      "NEE"
     ]
    },
    "ticker": "CDNS",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "AMD",
     "ANET",
     "CRWD",
     "DDOG",
     "FTNT",
     "KEYS",
     "MCHP",
     "MRVL",
     "NOW",
     "PANW",
     "PTC",
     "SNPS",
     "SWKS",
     "VEEV",
     "WDAY"
    ],
    "filed": "2026-03-25",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.7632,
     "fundamentals cosine": 0.3882,
     "popularity prior": 0.7779,
     "size and growth": 0.6489,
     "text cosine": 0.1389,
     "text lsa cosine": 0.11
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/813672/000119312526124264/0001193125-26-124264-index.htm",
    "ranked": {
     "encoder": [
      "SNPS",
      "PANW",
      "FTNT",
      "CVLT",
      "ADSK",
      "ZS",
      "PTC",
      "WDAY",
      "KEYS",
      "AKAM"
     ],
     "fundamentals cosine": [
      "VEEV",
      "PLTR",
      "ZM",
      "ANET",
      "TTD",
      "GWRE",
      "KEYS",
      "AKAM",
      "EXLS",
      "TWLO"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "CRWD",
      "TWLO"
     ],
     "text cosine": [
      "MSFT",
      "AMD",
      "WBD",
      "AMZN",
      "DBD",
      "HPE",
      "INTU",
      "BKNG",
      "MU",
      "TEL"
     ]
    },
    "ticker": "CDNS",
    "warm": true
   },
   {
    "disclosed": [
     "CHTR",
     "DIS",
     "FOXA",
     "GOOGL",
     "GTLL",
     "LUMN",
     "META",
     "NFLX",
     "T",
     "TMUS",
     "VZ",
     "WBD"
    ],
    "filed": "2023-04-28",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.3854,
     "fundamentals cosine": 0.7054,
     "popularity prior": 0.0,
     "size and growth": 0.5319,
     "text cosine": 0.5925,
     "text lsa cosine": 0.4415
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1166691/000130817923000809/0001308179-23-000809-index.htm",
    "ranked": {
     "encoder": [
      "PG",
      "LUMN",
      "AMZN",
      "MSFT",
      "ORCL",
      "DIS",
      "SIRI",
      "LBTYA",
      "AAPL",
      "ADBE"
     ],
     "fundamentals cosine": [
      "PYPL",
      "CHTR",
      "TMUS",
      "ORCL",
      "DIS",
      "PG",
      "MSFT",
      "AMZN",
      "NEE",
      "LUMN"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "NXST",
      "DIS",
      "LUMN",
      "AMT",
      "CHTR",
      "OMC",
      "BR",
      "LBTYA",
      "DLB",
      "NYT"
     ]
    },
    "ticker": "CMCSA",
    "warm": false
   },
   {
    "disclosed": [
     "CHTR",
     "DIS",
     "FOXA",
     "GOOGL",
     "GTLL",
     "LUMN",
     "META",
     "NFLX",
     "T",
     "TMUS",
     "VZ",
     "WBD"
    ],
    "filed": "2024-04-26",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.5857,
     "fundamentals cosine": 0.5857,
     "popularity prior": 0.0,
     "size and growth": 0.637,
     "text cosine": 0.2713,
     "text lsa cosine": 0.5039
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1166691/000130817924000600/0001308179-24-000600-index.htm",
    "ranked": {
     "encoder": [
      "TMUS",
      "CHTR",
      "DIS",
      "SIRI",
      "PG",
      "MSFT",
      "NEE",
      "FISV",
      "OMC",
      "AMZN"
     ],
     "fundamentals cosine": [
      "CHTR",
      "DIS",
      "TMUS",
      "PG",
      "PYPL",
      "MSFT",
      "HPE",
      "FISV",
      "AMZN",
      "NEE"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "INTU",
      "AVGO",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "NXST",
      "LUMN",
      "LBTYA",
      "SIRI",
      "NYT",
      "CHTR",
      "ROKU",
      "AMT",
      "BR",
      "OMC"
     ]
    },
    "ticker": "CMCSA",
    "warm": false
   },
   {
    "disclosed": [
     "CHTR",
     "DIS",
     "FOXA",
     "GOOGL",
     "META",
     "NFLX",
     "PSKY",
     "T",
     "TMUS",
     "VZ",
     "WBD"
    ],
    "filed": "2026-04-24",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.7458,
     "fundamentals cosine": 0.738,
     "popularity prior": 0.0,
     "size and growth": 0.6959,
     "text cosine": 0.6856,
     "text lsa cosine": 0.6369
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1166691/000119312526177138/0001193125-26-177138-index.htm",
    "ranked": {
     "encoder": [
      "VZ",
      "TMUS",
      "CHTR",
      "T",
      "DIS",
      "LUMN",
      "MSFT",
      "AAPL",
      "AMZN",
      "OMC"
     ],
     "fundamentals cosine": [
      "DIS",
      "VZ",
      "T",
      "TMUS",
      "PYPL",
      "CHTR",
      "PG",
      "LHX",
      "FISV",
      "AMZN"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "CRWD",
      "TWLO"
     ],
     "text cosine": [
      "DIS",
      "VZ",
      "NXST",
      "CHTR",
      "LBTYA",
      "NYT",
      "WBD",
      "NFLX",
      "YELP",
      "OMC"
     ]
    },
    "ticker": "CMCSA",
    "warm": true
   },
   {
    "disclosed": [
     "DDOG",
     "DOCU",
     "FTNT",
     "HUBS",
     "NET",
     "NOW",
     "OKTA",
     "PANW",
     "PLTR",
     "RBLX",
     "SNOW",
     "TEAM",
     "TTD",
     "TWLO",
     "U",
     "ZM",
     "ZS"
    ],
    "filed": "2023-05-05",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.4537,
     "fundamentals cosine": 0.7543,
     "popularity prior": 0.0,
     "size and growth": 0.3341,
     "text cosine": 0.2876,
     "text lsa cosine": 0.1952
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1535527/000110465923056548/0001104659-23-056548-index.htm",
    "ranked": {
     "encoder": [
      "ZS",
      "FTNT",
      "DT",
      "PANW",
      "VRSN",
      "PATH",
      "INTU",
      "AKAM",
      "PCTY",
      "EQIX"
     ],
     "fundamentals cosine": [
      "ZS",
      "DOCU",
      "DT",
      "SNOW",
      "NET",
      "FTNT",
      "TWLO",
      "WDAY",
      "RNG",
      "U"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "QLYS",
      "PANW",
      "CVLT",
      "DT",
      "ZS",
      "AKAM",
      "ESTC",
      "FIVN",
      "NTNX",
      "OKTA"
     ]
    },
    "ticker": "CRWD",
    "warm": false
   },
   {
    "disclosed": [
     "DDOG",
     "ENPH",
     "FTNT",
     "HUBS",
     "MDB",
     "NET",
     "NOW",
     "OKTA",
     "PANW",
     "PINS",
     "PLTR",
     "RBLX",
     "SHOP",
     "SNAP",
     "SNOW",
     "TEAM",
     "TTD",
     "TWLO",
     "WDAY",
     "XYZ",
     "ZM",
     "ZS"
    ],
    "filed": "2024-05-06",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.09479,
     "fundamentals cosine": 0.7184,
     "popularity prior": 0.0,
     "size and growth": 0.5631,
     "text cosine": 0.3647,
     "text lsa cosine": 0.1396
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1535527/000110465924057449/0001104659-24-057449-index.htm",
    "ranked": {
     "encoder": [
      "DT",
      "AKAM",
      "ANET",
      "SNOW",
      "QLYS",
      "ESTC",
      "FFIV",
      "BR",
      "NTAP",
      "TDC"
     ],
     "fundamentals cosine": [
      "ZS",
      "SNOW",
      "NET",
      "OKTA",
      "NOW",
      "NTNX",
      "DT",
      "PANW",
      "QLYS",
      "ESTC"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "INTU",
      "AVGO",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "PANW",
      "QLYS",
      "CVLT",
      "AKAM",
      "ANET",
      "ZS",
      "IOT",
      "ESTC",
      "OKTA",
      "TDC"
     ]
    },
    "ticker": "CRWD",
    "warm": false
   },
   {
    "disclosed": [
     "BILL",
     "DDOG",
     "ENPH",
     "FTNT",
     "HUBS",
     "MDB",
     "NET",
     "NOW",
     "OKTA",
     "PANW",
     "PINS",
     "PLTR",
     "RBLX",
     "SHOP",
     "SNAP",
     "SNOW",
     "TEAM",
     "TTD",
     "TWLO",
     "WDAY",
     "XYZ",
     "ZM",
     "ZS"
    ],
    "filed": "2025-05-06",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.8454,
     "fundamentals cosine": 0.6204,
     "popularity prior": 0.2122,
     "size and growth": 0.5834,
     "text cosine": 0.3689,
     "text lsa cosine": 0.3647
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1535527/000110465925045047/0001104659-25-045047-index.htm",
    "ranked": {
     "encoder": [
      "ZS",
      "DDOG",
      "OKTA",
      "NET",
      "NTNX",
      "PLTR",
      "TTD",
      "VEEV",
      "FTNT",
      "PANW"
     ],
     "fundamentals cosine": [
      "ZS",
      "NOW",
      "OKTA",
      "DT",
      "NET",
      "ESTC",
      "PATH",
      "IOT",
      "PANW",
      "NTNX"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "PANW",
      "TDC",
      "DT",
      "NTNX",
      "NOW",
      "NTAP",
      "CVLT",
      "IOT",
      "CRM",
      "PLTR"
     ]
    },
    "ticker": "CRWD",
    "warm": true
   },
   {
    "disclosed": [
     "ANET",
     "APP",
     "DDOG",
     "FTNT",
     "HUBS",
     "MDB",
     "NET",
     "NOW",
     "OKTA",
     "PANW",
     "PINS",
     "PLTR",
     "RBLX",
     "SHOP",
     "SNAP",
     "SNOW",
     "TEAM",
     "TTD",
     "WDAY",
     "XYZ",
     "ZM",
     "ZS"
    ],
    "filed": "2026-05-05",
    "fiscal_year": 2026,
    "ndcg": {
     "encoder": 0.9266,
     "fundamentals cosine": 0.7936,
     "popularity prior": 0.3437,
     "size and growth": 0.3569,
     "text cosine": 0.4,
     "text lsa cosine": 0.5619
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1535527/000110465926055599/0001104659-26-055599-index.htm",
    "ranked": {
     "encoder": [
      "SNOW",
      "WDAY",
      "TTD",
      "PANW",
      "NET",
      "PLTR",
      "DOCU",
      "SNAP",
      "ZS",
      "OKTA"
     ],
     "fundamentals cosine": [
      "ZS",
      "SNOW",
      "NOW",
      "RBLX",
      "PANW",
      "NET",
      "ESTC",
      "NTNX",
      "TEAM",
      "IOT"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "PANW",
      "DT",
      "NTNX",
      "ZS",
      "DDOG",
      "CRM",
      "NTAP",
      "CVLT",
      "TDC",
      "IOT"
     ]
    },
    "ticker": "CRWD",
    "warm": true
   },
   {
    "disclosed": [
     "ABNB",
     "CART",
     "CHWY",
     "COIN",
     "EBAY",
     "EXPE",
     "PINS",
     "PYPL",
     "RBLX",
     "SHOP",
     "SNAP",
     "SPOT",
     "TOST",
     "UBER",
     "XYZ"
    ],
    "filed": "2025-04-29",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.3783,
     "fundamentals cosine": 0.3471,
     "popularity prior": 0.0,
     "size and growth": 0.06943,
     "text cosine": 0.5763,
     "text lsa cosine": 0.5101
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1792789/000162828025020666/0001628280-25-020666-index.htm",
    "ranked": {
     "encoder": [
      "LYFT",
      "UBER",
      "U",
      "EXPE",
      "TWLO",
      "ABNB",
      "NOW",
      "WDAY",
      "XYZ",
      "ADBE"
     ],
     "fundamentals cosine": [
      "DDOG",
      "PINS",
      "RNG",
      "NTNX",
      "WDAY",
      "TOST",
      "LYFT",
      "NOW",
      "ABNB",
      "UBER"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "PYPL",
      "ETSY",
      "UBER",
      "TOST",
      "EBAY",
      "YELP",
      "BKNG",
      "MA",
      "COIN",
      "AMZN"
     ]
    },
    "ticker": "DASH",
    "warm": false
   },
   {
    "disclosed": [
     "ABNB",
     "CART",
     "COIN",
     "EXPE",
     "PINS",
     "PYPL",
     "RBLX",
     "SHOP",
     "SNAP",
     "SPOT",
     "TOST",
     "UBER",
     "XYZ"
    ],
    "filed": "2026-04-20",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.41,
     "fundamentals cosine": 0.06362,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.4,
     "text lsa cosine": 0.4946
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1792789/000179278926000018/0001792789-26-000018-index.htm",
    "ranked": {
     "encoder": [
      "LYFT",
      "ABNB",
      "EXPE",
      "XYZ",
      "TRIP",
      "MTCH",
      "CSGP",
      "ETSY",
      "UBER",
      "WDAY"
     ],
     "fundamentals cosine": [
      "INTU",
      "ROKU",
      "BSX",
      "TTD",
      "TEL",
      "BKNG",
      "AMD",
      "CIEN",
      "NFLX",
      "TOST"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "PYPL",
      "ETSY",
      "EBAY",
      "SHOP",
      "UBER",
      "YELP",
      "NFLX",
      "CSGP",
      "AMZN",
      "LYFT"
     ]
    },
    "ticker": "DASH",
    "warm": false
   },
   {
    "disclosed": [
     "CRWD",
     "DOCU",
     "DT",
     "FTNT",
     "HUBS",
     "MDB",
     "NET",
     "OKTA",
     "PLTR",
     "SNOW",
     "TEAM",
     "TTD",
     "TWLO",
     "U",
     "VEEV",
     "ZM",
     "ZS"
    ],
    "filed": "2025-04-18",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.5798,
     "fundamentals cosine": 0.3984,
     "popularity prior": 0.0,
     "size and growth": 0.634,
     "text cosine": 0.2719,
     "text lsa cosine": 0.3629
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1561550/000156155025000108/0001561550-25-000108-index.htm",
    "ranked": {
     "encoder": [
      "CRWD",
      "OKTA",
      "NTNX",
      "RNG",
      "ZS",
      "NOW",
      "WDAY",
      "NET",
      "PLTR",
      "PANW"
     ],
     "fundamentals cosine": [
      "WDAY",
      "NTNX",
      "DT",
      "NOW",
      "NET",
      "PINS",
      "OKTA",
      "ESTC",
      "CRWD",
      "ZS"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "ESTC",
      "DT",
      "IOT",
      "EPAM",
      "QLYS",
      "NTAP",
      "ANET",
      "ZS",
      "PATH",
      "ZM"
     ]
    },
    "ticker": "DDOG",
    "warm": false
   },
   {
    "disclosed": [
     "CRWD",
     "DOCU",
     "DT",
     "FTNT",
     "HUBS",
     "MDB",
     "NET",
     "OKTA",
     "PANW",
     "PLTR",
     "SNOW",
     "TEAM",
     "TTD",
     "VEEV",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2026-04-29",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.5716,
     "fundamentals cosine": 0.4521,
     "popularity prior": 0.2048,
     "size and growth": 0.6372,
     "text cosine": 0.5299,
     "text lsa cosine": 0.4944
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1561550/000162828026028118/0001628280-26-028118-index.htm",
    "ranked": {
     "encoder": [
      "ESTC",
      "ZS",
      "NET",
      "DT",
      "PLTR",
      "NOW",
      "SNOW",
      "CRWD",
      "CDNS",
      "PTC"
     ],
     "fundamentals cosine": [
      "PATH",
      "WDAY",
      "OKTA",
      "GWRE",
      "ZG",
      "NTNX",
      "SNOW",
      "TWLO",
      "TEAM",
      "DOCU"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "DT",
      "ESTC",
      "IOT",
      "CRWD",
      "PANW",
      "NTAP",
      "PTC",
      "EPAM",
      "SNOW",
      "OKTA"
     ]
    },
    "ticker": "DDOG",
    "warm": false
   },
   {
    "disclosed": [
     "AAPL",
     "AMZN",
     "CHTR",
     "CMCSA",
     "CRM",
     "GOOGL",
     "GTLL",
     "META",
     "MSFT",
     "NFLX",
     "NKE",
     "ORCL",
     "T",
     "TMUS",
     "VZ",
     "WBD"
    ],
    "filed": "2025-01-23",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.7885,
     "fundamentals cosine": 0.5474,
     "popularity prior": 0.0,
     "size and growth": 0.678,
     "text cosine": 0.2685,
     "text lsa cosine": 0.2489
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1744489/000174448925000059/0001744489-25-000059-index.htm",
    "ranked": {
     "encoder": [
      "CHTR",
      "VZ",
      "MSFT",
      "NFLX",
      "AAPL",
      "PG",
      "ORCL",
      "CSCO",
      "T",
      "TSLA"
     ],
     "fundamentals cosine": [
      "VZ",
      "CHTR",
      "TMUS",
      "PG",
      "LHX",
      "T",
      "PYPL",
      "FISV",
      "HPE",
      "NEE"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "NXST",
      "DLB",
      "VZ",
      "NFLX",
      "EEFT",
      "LYV",
      "LBTYA",
      "NYT",
      "AKAM",
      "AAPL"
     ]
    },
    "ticker": "DIS",
    "warm": false
   },
   {
    "disclosed": [
     "AAPL",
     "AMZN",
     "CHTR",
     "CMCSA",
     "CRM",
     "GOOGL",
     "IBM",
     "META",
     "MSFT",
     "NFLX",
     "NKE",
     "ORCL",
     "PSKY",
     "T",
     "TMUS",
     "UBER",
     "VZ",
     "WBD"
    ],
    "filed": "2026-01-22",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.7722,
     "fundamentals cosine": 0.6962,
     "popularity prior": 0.0,
     "size and growth": 0.5469,
     "text cosine": 0.4697,
     "text lsa cosine": 0.5101
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1744489/000174448926000013/0001744489-26-000013-index.htm",
    "ranked": {
     "encoder": [
      "CMCSA",
      "VZ",
      "CHTR",
      "PG",
      "NFLX",
      "MSFT",
      "TMUS",
      "TSLA",
      "AAPL",
      "ACN"
     ],
     "fundamentals cosine": [
      "CMCSA",
      "VZ",
      "T",
      "PG",
      "CHTR",
      "TMUS",
      "PYPL",
      "FISV",
      "LHX",
      "AMZN"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "NVDA",
      "TXN",
      "WDAY",
      "AVGO"
     ],
     "text cosine": [
      "NXST",
      "CMCSA",
      "NFLX",
      "DLB",
      "WBD",
      "EEFT",
      "LYV",
      "VZ",
      "AMZN",
      "LBTYA"
     ]
    },
    "ticker": "DIS",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "AKAM",
     "ANET",
     "AWX",
     "DOC",
     "FTNT",
     "NOW",
     "NTAP",
     "PANW",
     "PSA",
     "SNPS",
     "WDAY",
     "WY"
    ],
    "filed": "2023-04-28",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.1089,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.09785,
     "size and growth": 0.0,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1297996/000130817923000815/0001308179-23-000815-index.htm",
    "ranked": {
     "encoder": [
      "SPG",
      "PLD",
      "CCI",
      "AWX",
      "AMT",
      "ORA",
      "ESS",
      "LBTYA",
      "EXR",
      "SBAC"
     ],
     "fundamentals cosine": [
      "PLD",
      "SPG",
      "LBTYA",
      "NEE",
      "ROP",
      "FIS",
      "TMUS",
      "EQIX",
      "NXST",
      "PYPL"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "VSAT",
      "ESS",
      "MRVL",
      "SPG",
      "EQIX",
      "LBTYA",
      "TTWO",
      "WEX",
      "MTCH",
      "FISV"
     ]
    },
    "ticker": "DLR",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "CRWD",
     "CSGP",
     "DBX",
     "HUBS",
     "NOW",
     "OKTA",
     "PAYC",
     "RNG",
     "SHOP",
     "SNOW",
     "TTD",
     "TWLO",
     "VEEV",
     "WDAY",
     "ZM"
    ],
    "filed": "2023-04-18",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.2436,
     "fundamentals cosine": 0.382,
     "popularity prior": 0.0,
     "size and growth": 0.3098,
     "text cosine": 0.1952,
     "text lsa cosine": 0.11
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1261333/000126133323000052/0001261333-23-000052-index.htm",
    "ranked": {
     "encoder": [
      "PATH",
      "FFIV",
      "ROKU",
      "TWLO",
      "ADSK",
      "GWRE",
      "APP",
      "CVLT",
      "YELP",
      "VEEV"
     ],
     "fundamentals cosine": [
      "ZS",
      "RNG",
      "CRWD",
      "DT",
      "FIVN",
      "NET",
      "NTNX",
      "SNOW",
      "PLTR",
      "WDAY"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "PATH",
      "OTEX",
      "OKTA",
      "ZS",
      "DBX",
      "GWRE",
      "TMUS",
      "EXLS",
      "MU",
      "G"
     ]
    },
    "ticker": "DOCU",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "CRWD",
     "CSGP",
     "DBX",
     "HUBS",
     "NTNX",
     "OKTA",
     "PAYC",
     "RNG",
     "SHOP",
     "TOST",
     "TTD",
     "TWLO",
     "U",
     "VEEV",
     "WDAY",
     "ZM"
    ],
    "filed": "2024-04-17",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.0,
     "fundamentals cosine": 0.3569,
     "popularity prior": 0.06625,
     "size and growth": 0.1389,
     "text cosine": 0.2318,
     "text lsa cosine": 0.0
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1261333/000126133324000059/0001261333-24-000059-index.htm",
    "ranked": {
     "encoder": [
      "MPWR",
      "AMD",
      "MRVL",
      "CVLT",
      "NOW",
      "TDC",
      "KEYS",
      "FFIV",
      "TER",
      "SNPS"
     ],
     "fundamentals cosine": [
      "CVLT",
      "WDAY",
      "PLTR",
      "NOW",
      "AMD",
      "TTD",
      "ZM",
      "PANW",
      "RNG",
      "DT"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "INTU",
      "AVGO",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "NOW",
      "HPE",
      "PATH",
      "WDAY",
      "ZS",
      "GWRE",
      "DBX",
      "MU",
      "TMUS",
      "OKTA"
     ]
    },
    "ticker": "DOCU",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "CRWD",
     "CSGP",
     "DBX",
     "HUBS",
     "NTNX",
     "OKTA",
     "PAYC",
     "RNG",
     "TOST",
     "TTD",
     "TWLO",
     "U",
     "VEEV",
     "ZM"
    ],
    "filed": "2025-04-16",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6055,
     "fundamentals cosine": 0.2212,
     "popularity prior": 0.2201,
     "size and growth": 0.09479,
     "text cosine": 0.1331,
     "text lsa cosine": 0.0
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1261333/000126133325000044/0001261333-25-000044-index.htm",
    "ranked": {
     "encoder": [
      "ZM",
      "OKTA",
      "PATH",
      "TWLO",
      "GWRE",
      "DBX",
      "TTD",
      "WDAY",
      "ZG",
      "DT"
     ],
     "fundamentals cosine": [
      "CVLT",
      "ESTC",
      "PANW",
      "DT",
      "WDAY",
      "OKTA",
      "ADSK",
      "ZM",
      "DDOG",
      "FFIV"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "NOW",
      "DXC",
      "ADBE",
      "EXLS",
      "PATH",
      "CRM",
      "HPE",
      "DBX",
      "OTEX",
      "ZM"
     ]
    },
    "ticker": "DOCU",
    "warm": true
   },
   {
    "disclosed": [
     "CSGP",
     "DBX",
     "GEN",
     "HUBS",
     "MDB",
     "NTNX",
     "OKTA",
     "PAYC",
     "RNG",
     "TOST",
     "TTD",
     "TWLO",
     "U",
     "VEEV",
     "ZM",
     "ZS"
    ],
    "filed": "2026-04-16",
    "fiscal_year": 2026,
    "ndcg": {
     "encoder": 0.5115,
     "fundamentals cosine": 0.4477,
     "popularity prior": 0.06625,
     "size and growth": 0.1389,
     "text cosine": 0.0,
     "text lsa cosine": 0.11
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1261333/000126133326000043/0001261333-26-000043-index.htm",
    "ranked": {
     "encoder": [
      "GWRE",
      "VEEV",
      "WDAY",
      "ADSK",
      "ZS",
      "TTD",
      "TWLO",
      "TOST",
      "RNG",
      "CRWD"
     ],
     "fundamentals cosine": [
      "ESTC",
      "NTNX",
      "NOW",
      "DBX",
      "ADSK",
      "OKTA",
      "TEAM",
      "RNG",
      "ZS",
      "CRWD"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "NOW",
      "ADBE",
      "PLTR",
      "CHTR",
      "EXLS",
      "WDAY",
      "TEAM",
      "PYPL",
      "IOT",
      "GWRE"
     ]
    },
    "ticker": "DOCU",
    "warm": true
   },
   {
    "disclosed": [
     "ADP",
     "BR",
     "CNDT",
     "CSCO",
     "FIS",
     "FISV",
     "GPN",
     "HPE",
     "INTC",
     "JKHY",
     "KD",
     "MA",
     "PAYX",
     "PYPL",
     "UIS",
     "V"
    ],
    "filed": "2024-06-14",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.0784,
     "fundamentals cosine": 0.07336,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.1299,
     "text lsa cosine": 0.08514
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1688568/000168856824000060/0001688568-24-000060-index.htm",
    "ranked": {
     "encoder": [
      "WDC",
      "AMAT",
      "NTAP",
      "MRVL",
      "MU",
      "CSCO",
      "STX",
      "QCOM",
      "NXPI",
      "GLW"
     ],
     "fundamentals cosine": [
      "STX",
      "CTSH",
      "EEFT",
      "ACN",
      "SIRI",
      "MTCH",
      "HPE",
      "HPQ",
      "GLW",
      "NYT"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "INTU",
      "AVGO",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "BSX",
      "CTSH",
      "G",
      "GEN",
      "ACN",
      "EPAM",
      "INTU",
      "ZG",
      "FIS",
      "MA"
     ]
    },
    "ticker": "DXC",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "ADSK",
     "AKAM",
     "AMT",
     "CCI",
     "DLR",
     "INTU",
     "NOW",
     "PANW",
     "PLD",
     "SNPS"
    ],
    "filed": "2023-04-12",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.233,
     "fundamentals cosine": 0.2201,
     "popularity prior": 0.07336,
     "size and growth": 0.07336,
     "text cosine": 0.2837,
     "text lsa cosine": 0.06943
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1101239/000110465923044487/0001104659-23-044487-index.htm",
    "ranked": {
     "encoder": [
      "PAYC",
      "ZS",
      "GEN",
      "CRWD",
      "ADSK",
      "AKAM",
      "PATH",
      "INTU",
      "DT",
      "PCTY"
     ],
     "fundamentals cosine": [
      "AKAM",
      "PYPL",
      "SSNC",
      "LUMN",
      "OTEX",
      "DIS",
      "CHTR",
      "NXST",
      "CMCSA",
      "BSX"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "DLR",
      "SNOW",
      "CTSH",
      "ZS",
      "FFIV",
      "WDC",
      "NTAP",
      "CIEN",
      "OKTA",
      "ADBE"
     ]
    },
    "ticker": "EQIX",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "ADSK",
     "AKAM",
     "AMT",
     "CCI",
     "CRM",
     "DLR",
     "EBAY",
     "INTU",
     "NOW",
     "PANW",
     "PLD",
     "SNPS",
     "WDAY"
    ],
    "filed": "2024-04-12",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.06362,
     "fundamentals cosine": 0.2201,
     "popularity prior": 0.161,
     "size and growth": 0.4284,
     "text cosine": 0.2201,
     "text lsa cosine": 0.11
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1101239/000162828024016094/0001628280-24-016094-index.htm",
    "ranked": {
     "encoder": [
      "EXPE",
      "SNOW",
      "PAYX",
      "APP",
      "MTCH",
      "ANET",
      "ADI",
      "NTAP",
      "TRIP",
      "ADBE"
     ],
     "fundamentals cosine": [
      "AKAM",
      "CHTR",
      "PYPL",
      "SSNC",
      "GPN",
      "HPE",
      "DIS",
      "GLW",
      "ORA",
      "FISV"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "INTU",
      "AVGO",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "DLR",
      "ACN",
      "LUMN",
      "SNOW",
      "ZS",
      "OKTA",
      "CTSH",
      "CIEN",
      "TWLO",
      "WEX"
     ]
    },
    "ticker": "EQIX",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "ADSK",
     "AKAM",
     "AMT",
     "ANET",
     "CCI",
     "CDNS",
     "CRM",
     "DLR",
     "FTNT",
     "INTU",
     "NOW",
     "PANW",
     "PLD",
     "PYPL",
     "SNPS",
     "WDAY"
    ],
    "filed": "2025-04-10",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.52,
     "fundamentals cosine": 0.1952,
     "popularity prior": 0.4885,
     "size and growth": 0.2048,
     "text cosine": 0.3558,
     "text lsa cosine": 0.448
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1101239/000162828025017318/0001628280-25-017318-index.htm",
    "ranked": {
     "encoder": [
      "INTU",
      "PLD",
      "XYZ",
      "ADBE",
      "ORCL",
      "EXPE",
      "NEE",
      "NFLX",
      "PANW",
      "WEX"
     ],
     "fundamentals cosine": [
      "CHTR",
      "FISV",
      "PYPL",
      "LHX",
      "AKAM",
      "DIS",
      "NEE",
      "HPE",
      "SSNC",
      "GPN"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "DLR",
      "ACN",
      "DELL",
      "FISV",
      "DXC",
      "ZS",
      "LUMN",
      "ANET",
      "FTNT",
      "OKTA"
     ]
    },
    "ticker": "EQIX",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "ADSK",
     "AKAM",
     "AMT",
     "ANET",
     "CCI",
     "CDNS",
     "CRM",
     "DLR",
     "EBAY",
     "FTNT",
     "INTU",
     "NET",
     "NOW",
     "PANW",
     "PLD",
     "PYPL",
     "SNPS",
     "WDAY",
     "XYZ"
    ],
    "filed": "2026-04-02",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.8454,
     "fundamentals cosine": 0.1952,
     "popularity prior": 0.6489,
     "size and growth": 0.1447,
     "text cosine": 0.2201,
     "text lsa cosine": 0.2985
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1101239/000110123926000073/0001101239-26-000073-index.htm",
    "ranked": {
     "encoder": [
      "XYZ",
      "WDAY",
      "ADBE",
      "INTU",
      "ABNB",
      "CCI",
      "NOW",
      "EXR",
      "PLD",
      "PANW"
     ],
     "fundamentals cosine": [
      "IRM",
      "CHTR",
      "PYPL",
      "FISV",
      "AKAM",
      "NEE",
      "LHX",
      "CMCSA",
      "T",
      "OMC"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "DLR",
      "FISV",
      "ZS",
      "ACN",
      "DT",
      "LUMN",
      "DELL",
      "OKTA",
      "SNOW",
      "FFIV"
     ]
    },
    "ticker": "EQIX",
    "warm": true
   },
   {
    "disclosed": [
     "ABNB",
     "BKNG",
     "CCL",
     "LUMN",
     "MAR",
     "RCL",
     "SNIRF",
     "TRIP"
    ],
    "filed": "2023-04-21",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.7654,
     "fundamentals cosine": 0.7654,
     "popularity prior": 0.0,
     "size and growth": 0.1815,
     "text cosine": 0.0,
     "text lsa cosine": 0.1357
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1324424/000132442423000018/0001324424-23-000018-index.htm",
    "ranked": {
     "encoder": [
      "BKNG",
      "TRIP",
      "NEE",
      "IRM",
      "ZG",
      "SBAC",
      "PLD",
      "AMD",
      "WEX",
      "GEN"
     ],
     "fundamentals cosine": [
      "TRIP",
      "BKNG",
      "ZG",
      "UBER",
      "LYFT",
      "FISV",
      "APP",
      "OUT",
      "INTU",
      "ADI"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "MSFT",
      "AMD",
      "CDNS",
      "AMZN",
      "CMCSA",
      "DIS",
      "TTWO",
      "PLTR",
      "PINS",
      "PG"
     ]
    },
    "ticker": "EXPE",
    "warm": false
   },
   {
    "disclosed": [
     "ABNB",
     "BKNG",
     "CHWY",
     "CZR",
     "DASH",
     "ETSY",
     "LUMN",
     "LYFT",
     "LYV",
     "PINS",
     "RKT",
     "SNIRF",
     "TRIP",
     "UBER",
     "W",
     "WDAY",
     "ZG"
    ],
    "filed": "2024-04-29",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.3301,
     "fundamentals cosine": 0.5669,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.359,
     "text lsa cosine": 0.5836
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1324424/000132442424000017/0001324424-24-000017-index.htm",
    "ranked": {
     "encoder": [
      "TRIP",
      "ADBE",
      "BKNG",
      "EQIX",
      "APP",
      "COIN",
      "MTCH",
      "NTAP",
      "ORCL",
      "CRWD"
     ],
     "fundamentals cosine": [
      "TRIP",
      "IRM",
      "LYV",
      "BKNG",
      "WBD",
      "UBER",
      "INTU",
      "APP",
      "ADI",
      "ZG"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "INTU",
      "AVGO",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "TRIP",
      "BKNG",
      "CSGP",
      "CDNS",
      "MCHP",
      "TTD",
      "YELP",
      "AKAM",
      "MTCH",
      "AVGO"
     ]
    },
    "ticker": "EXPE",
    "warm": false
   },
   {
    "disclosed": [
     "ABNB",
     "BKNG",
     "CCL",
     "CHWY",
     "CZR",
     "DASH",
     "EL",
     "ETSY",
     "LUMN",
     "LYFT",
     "LYV",
     "NFLX",
     "PINS",
     "RKT",
     "SNIRF",
     "TRIP",
     "UBER",
     "W",
     "WDAY",
     "XYZ",
     "ZG"
    ],
    "filed": "2025-04-21",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.7601,
     "fundamentals cosine": 0.2935,
     "popularity prior": 0.07336,
     "size and growth": 0.247,
     "text cosine": 0.5135,
     "text lsa cosine": 0.6047
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1324424/000132442425000019/0001324424-25-000019-index.htm",
    "ranked": {
     "encoder": [
      "ABNB",
      "BKNG",
      "ADBE",
      "UBER",
      "XYZ",
      "LYV",
      "TRIP",
      "DASH",
      "PLD",
      "TSLA"
     ],
     "fundamentals cosine": [
      "LYV",
      "PAYX",
      "INTU",
      "MSI",
      "AAPL",
      "PAYC",
      "BKNG",
      "ORCL",
      "PH",
      "PG"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "TRIP",
      "BKNG",
      "YELP",
      "EPAM",
      "ABNB",
      "TTD",
      "APP",
      "ETSY",
      "AKAM",
      "DELL"
     ]
    },
    "ticker": "EXPE",
    "warm": true
   },
   {
    "disclosed": [
     "ABNB",
     "BKNG",
     "CAR",
     "CCL",
     "CHWY",
     "CVNA",
     "DASH",
     "ETSY",
     "FOXA",
     "H",
     "LUMN",
     "LYFT",
     "LYV",
     "PINS",
     "RKT",
     "SNIRF",
     "TRIP",
     "UBER",
     "W",
     "WDAY",
     "XYZ",
     "ZG",
     "ZM"
    ],
    "filed": "2026-04-29",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.7818,
     "fundamentals cosine": 0.2201,
     "popularity prior": 0.11,
     "size and growth": 0.2337,
     "text cosine": 0.4537,
     "text lsa cosine": 0.469
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1324424/000132442426000022/0001324424-26-000022-index.htm",
    "ranked": {
     "encoder": [
      "LYV",
      "ABNB",
      "DASH",
      "UBER",
      "EBAY",
      "LUMN",
      "TRIP",
      "ADBE",
      "LYFT",
      "TSLA"
     ],
     "fundamentals cosine": [
      "LYV",
      "MA",
      "ADBE",
      "NTAP",
      "PAYX",
      "AAPL",
      "EBAY",
      "ITW",
      "PG",
      "CHTR"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "TRIP",
      "BKNG",
      "YELP",
      "ABNB",
      "SHOP",
      "EPAM",
      "TTD",
      "APP",
      "DXC",
      "DELL"
     ]
    },
    "ticker": "EXPE",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "ADP",
     "AXP",
     "BR",
     "CINT",
     "CRM",
     "CTSH",
     "DXC",
     "FISV",
     "GPN",
     "INTU",
     "MA",
     "NDAQ",
     "PYPL",
     "SSNC",
     "V",
     "XYZ"
    ],
    "filed": "2023-04-14",
    "fiscal_year": 2021,
    "ndcg": {
     "encoder": 0.6325,
     "fundamentals cosine": 0.3038,
     "popularity prior": 0.07336,
     "size and growth": 0.4323,
     "text cosine": 0.5638,
     "text lsa cosine": 0.4944
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1136893/000119312523101385/0001193125-23-101385-index.htm",
    "ranked": {
     "encoder": [
      "GPN",
      "PYPL",
      "FISV",
      "SIRI",
      "ADBE",
      "MA",
      "LUMN",
      "PLTK",
      "EBAY",
      "MSFT"
     ],
     "fundamentals cosine": [
      "GLW",
      "TMUS",
      "BSX",
      "GPN",
      "LUMN",
      "NEE",
      "SSNC",
      "FISV",
      "PYPL",
      "ORCL"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "CTSH",
      "GPN",
      "SSNC",
      "FISV",
      "ADI",
      "G",
      "EXLS",
      "BSX",
      "JKHY",
      "AKAM"
     ]
    },
    "ticker": "FIS",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "ADP",
     "AXP",
     "BR",
     "DXC",
     "FISV",
     "GPN",
     "INTU",
     "MA",
     "NDAQ",
     "PYPL"
    ],
    "filed": "2024-04-26",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.07979,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.1089,
     "size and growth": 0.0,
     "text cosine": 0.2166,
     "text lsa cosine": 0.08431
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1136893/000119312524118098/0001193125-24-118098-index.htm",
    "ranked": {
     "encoder": [
      "CRWD",
      "ANET",
      "NTAP",
      "LUMN",
      "CVLT",
      "QLYS",
      "AKAM",
      "BR",
      "TRMB",
      "DT"
     ],
     "fundamentals cosine": [
      "LUMN",
      "LBTYA",
      "OUT",
      "GTLL",
      "T",
      "MU",
      "EXR",
      "STX",
      "PLD",
      "ROKU"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "INTU",
      "AVGO",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "CTSH",
      "SSNC",
      "GPN",
      "ACN",
      "ADI",
      "FISV",
      "G",
      "JKHY",
      "BSX",
      "WDC"
     ]
    },
    "ticker": "FIS",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "AKAM",
     "ANET",
     "CDNS",
     "CHKP",
     "CRWD",
     "DOCU",
     "MRVL",
     "NET",
     "NTAP",
     "OKTA",
     "PANW",
     "SNPS",
     "TWLO",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2023-05-01",
    "fiscal_year": 2021,
    "ndcg": {
     "encoder": 0.5063,
     "fundamentals cosine": 0.312,
     "popularity prior": 0.1952,
     "size and growth": 0.0,
     "text cosine": 0.5225,
     "text lsa cosine": 0.5934
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1262039/000117494723000676/0001174947-23-000676-index.htm",
    "ranked": {
     "encoder": [
      "VRSN",
      "CRWD",
      "OTEX",
      "PANW",
      "INTU",
      "DT",
      "ZS",
      "SNPS",
      "AKAM",
      "CDNS"
     ],
     "fundamentals cosine": [
      "DT",
      "ADSK",
      "QLYS",
      "CRWD",
      "ADBE",
      "DOCU",
      "VRSN",
      "CVLT",
      "WEX",
      "FFIV"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "PANW",
      "ZS",
      "CIEN",
      "SNOW",
      "AKAM",
      "OKTA",
      "QCOM",
      "AVGO",
      "MSI",
      "CSCO"
     ]
    },
    "ticker": "FTNT",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "AKAM",
     "ANET",
     "CDNS",
     "CHKP",
     "CRWD",
     "DDOG",
     "EQIX",
     "MRVL",
     "NOW",
     "NTAP",
     "PANW",
     "SNPS",
     "TWLO",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2024-04-26",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.4983,
     "fundamentals cosine": 0.1732,
     "popularity prior": 0.2547,
     "size and growth": 0.06625,
     "text cosine": 0.469,
     "text lsa cosine": 0.5984
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1262039/000117494724000602/0001174947-24-000602-index.htm",
    "ranked": {
     "encoder": [
      "ANET",
      "VRSN",
      "ZS",
      "AKAM",
      "FFIV",
      "APP",
      "PANW",
      "OTEX",
      "SNOW",
      "ESTC"
     ],
     "fundamentals cosine": [
      "MSI",
      "MA",
      "ORCL",
      "NTAP",
      "AAPL",
      "ADSK",
      "DBD",
      "QLYS",
      "GEN",
      "LYV"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "INTU",
      "AVGO",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "PANW",
      "ANET",
      "ZS",
      "CIEN",
      "SNOW",
      "AVGO",
      "DT",
      "SWKS",
      "OKTA",
      "QCOM"
     ]
    },
    "ticker": "FTNT",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "AKAM",
     "ANET",
     "CDNS",
     "CHKP",
     "CRWD",
     "DDOG",
     "EQIX",
     "MRVL",
     "NOW",
     "NTAP",
     "PANW",
     "SNOW",
     "SNPS",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2025-04-25",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.63,
     "fundamentals cosine": 0.4537,
     "popularity prior": 0.5175,
     "size and growth": 0.478,
     "text cosine": 0.4035,
     "text lsa cosine": 0.6047
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1262039/000117494725000618/0001174947-25-000618-index.htm",
    "ranked": {
     "encoder": [
      "PANW",
      "SNPS",
      "NTAP",
      "DDOG",
      "PTC",
      "KEYS",
      "TDC",
      "NTNX",
      "CDNS",
      "PAYX"
     ],
     "fundamentals cosine": [
      "PANW",
      "NTAP",
      "MSI",
      "ADSK",
      "CVLT",
      "FFIV",
      "VRSN",
      "GEN",
      "ADBE",
      "QLYS"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "PANW",
      "AVGO",
      "ZS",
      "NTNX",
      "CIEN",
      "NET",
      "ANET",
      "HPE",
      "MCHP",
      "CHTR"
     ]
    },
    "ticker": "FTNT",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "AKAM",
     "ANET",
     "CDNS",
     "CHKP",
     "CRWD",
     "DDOG",
     "EQIX",
     "MRVL",
     "NET",
     "NOW",
     "NTAP",
     "PANW",
     "SNOW",
     "SNPS",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2026-04-29",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.7606,
     "fundamentals cosine": 0.2974,
     "popularity prior": 0.6968,
     "size and growth": 0.1546,
     "text cosine": 0.5068,
     "text lsa cosine": 0.4912
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1262039/000207709626000106/0002077096-26-000106-index.htm",
    "ranked": {
     "encoder": [
      "AKAM",
      "CDNS",
      "PANW",
      "SSNC",
      "ADSK",
      "OTEX",
      "SNPS",
      "NOW",
      "DLR",
      "ZS"
     ],
     "fundamentals cosine": [
      "MSI",
      "ADSK",
      "FFIV",
      "LYV",
      "NTAP",
      "ADBE",
      "PANW",
      "VRSN",
      "NTNX",
      "GEN"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "PANW",
      "ANET",
      "NTNX",
      "CIEN",
      "MCHP",
      "AKAM",
      "DELL",
      "ZS",
      "AVGO",
      "QCOM"
     ]
    },
    "ticker": "FTNT",
    "warm": true
   },
   {
    "disclosed": [
     "ACN",
     "CSCO",
     "DXC",
     "FLEX",
     "HPQ",
     "INTC",
     "JBL",
     "KD",
     "MU",
     "NTAP",
     "QCOM",
     "STX",
     "WDC",
     "XRX"
    ],
    "filed": "2024-02-21",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.7503,
     "fundamentals cosine": 0.08514,
     "popularity prior": 0.0784,
     "size and growth": 0.2201,
     "text cosine": 0.0,
     "text lsa cosine": 0.06943
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1645590/000164559024000044/0001645590-24-000044-index.htm",
    "ranked": {
     "encoder": [
      "CSCO",
      "HPQ",
      "BSX",
      "JBL",
      "DXC",
      "ACN",
      "ORCL",
      "NTAP",
      "PG",
      "WDC"
     ],
     "fundamentals cosine": [
      "CMCSA",
      "CHTR",
      "PG",
      "DIS",
      "CSCO",
      "TMUS",
      "PYPL",
      "BSX",
      "SSNC",
      "FISV"
     ],
     "popularity prior": [
      "AMD",
      "ADI",
      "MRVL",
      "INTU",
      "AVGO",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "OTEX",
      "IOT",
      "G",
      "WDAY",
      "ZS",
      "TDC",
      "EXLS",
      "NOW",
      "ZBRA",
      "ZM"
     ]
    },
    "ticker": "HPE",
    "warm": true
   },
   {
    "disclosed": [
     "ACN",
     "CSCO",
     "DXC",
     "FLEX",
     "HPQ",
     "INTC",
     "JBL",
     "KD",
     "MU",
     "NTAP",
     "QCOM",
     "STX",
     "WDC",
     "XRX"
    ],
    "filed": "2025-02-12",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.1952,
     "fundamentals cosine": 0.06943,
     "popularity prior": 0.0,
     "size and growth": 0.2083,
     "text cosine": 0.06362,
     "text lsa cosine": 0.1514
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1645590/000164559025000024/0001645590-25-000024-index.htm",
    "ranked": {
     "encoder": [
      "CRM",
      "DELL",
      "CSCO",
      "NFLX",
      "JBL",
      "ORCL",
      "ADBE",
      "DIS",
      "CHTR",
      "AMAT"
     ],
     "fundamentals cosine": [
      "DIS",
      "LHX",
      "VZ",
      "TMUS",
      "CHTR",
      "FISV",
      "PYPL",
      "CSCO",
      "OMC",
      "PG"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "OTEX",
      "G",
      "DELL",
      "IOT",
      "TDC",
      "FTNT",
      "NOW",
      "ZS",
      "DT",
      "HPQ"
     ]
    },
    "ticker": "HPE",
    "warm": true
   },
   {
    "disclosed": [
     "ACN",
     "CSCO",
     "DXC",
     "FLEX",
     "HPQ",
     "INTC",
     "JBL",
     "KD",
     "MU",
     "NTAP",
     "QCOM",
     "STX",
     "WDC",
     "XRX"
    ],
    "filed": "2026-02-11",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.5965,
     "fundamentals cosine": 0.2201,
     "popularity prior": 0.0,
     "size and growth": 0.142,
     "text cosine": 0.2122,
     "text lsa cosine": 0.1389
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1645590/000164559026000019/0001645590-26-000019-index.htm",
    "ranked": {
     "encoder": [
      "HPQ",
      "DELL",
      "AMAT",
      "JBL",
      "AMD",
      "DXC",
      "FLEX",
      "BSX",
      "NTAP",
      "CSCO"
     ],
     "fundamentals cosine": [
      "CSCO",
      "DIS",
      "TMUS",
      "LHX",
      "CMCSA",
      "CRM",
      "VZ",
      "MSFT",
      "PYPL",
      "FISV"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "NVDA",
      "TXN",
      "WDAY",
      "AVGO"
     ],
     "text cosine": [
      "ZS",
      "NTAP",
      "NOW",
      "CVLT",
      "WDAY",
      "AKAM",
      "WDC",
      "NTNX",
      "DELL",
      "OTEX"
     ]
    },
    "ticker": "HPE",
    "warm": true
   },
   {
    "disclosed": [
     "ABNB",
     "ADBE",
     "ADSK",
     "AVGO",
     "CRM",
     "CSCO",
     "NFLX",
     "NOW",
     "PANW",
     "PYPL",
     "QCOM",
     "UBER",
     "V",
     "WDAY",
     "XYZ"
    ],
    "filed": "2024-11-27",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.5728,
     "fundamentals cosine": 0.3633,
     "popularity prior": 0.4722,
     "size and growth": 0.2201,
     "text cosine": 0.3125,
     "text lsa cosine": 0.2115
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/896878/000089687824000061/0000896878-24-000061-index.htm",
    "ranked": {
     "encoder": [
      "ADBE",
      "EXPE",
      "UBER",
      "ADSK",
      "EQIX",
      "XYZ",
      "BKNG",
      "PANW",
      "TRIP",
      "DASH"
     ],
     "fundamentals cosine": [
      "ADI",
      "DIS",
      "ADBE",
      "UBER",
      "QCOM",
      "MCHP",
      "PYPL",
      "TMUS",
      "BSX",
      "TTD"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "NTAP",
      "WDAY"
     ],
     "text cosine": [
      "EBAY",
      "PYPL",
      "WDAY",
      "OTEX",
      "JKHY",
      "EXLS",
      "DXC",
      "TDC",
      "HPE",
      "ADBE"
     ]
    },
    "ticker": "INTU",
    "warm": false
   },
   {
    "disclosed": [
     "ABNB",
     "ADBE",
     "ADSK",
     "AVGO",
     "CRM",
     "CSCO",
     "DASH",
     "NFLX",
     "NOW",
     "PANW",
     "PYPL",
     "QCOM",
     "UBER",
     "V",
     "WDAY",
     "XYZ"
    ],
    "filed": "2025-11-26",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.7779,
     "fundamentals cosine": 0.4,
     "popularity prior": 0.5672,
     "size and growth": 0.2973,
     "text cosine": 0.3996,
     "text lsa cosine": 0.3437
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/896878/000089687825000057/0000896878-25-000057-index.htm",
    "ranked": {
     "encoder": [
      "ADBE",
      "WDAY",
      "CRM",
      "NOW",
      "DXC",
      "PYPL",
      "CTSH",
      "XYZ",
      "PANW",
      "GPN"
     ],
     "fundamentals cosine": [
      "CRM",
      "FISV",
      "DIS",
      "PYPL",
      "ADBE",
      "BSX",
      "TMUS",
      "AMD",
      "GPN",
      "MSFT"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO",
      "QCOM"
     ],
     "text cosine": [
      "PYPL",
      "DELL",
      "ADBE",
      "WEX",
      "PAYX",
      "VZ",
      "U",
      "WDAY",
      "EXLS",
      "FISV"
     ]
    },
    "ticker": "INTU",
    "warm": false
   },
   {
    "disclosed": [
     "ACIW",
     "BR",
     "EEFT",
     "EXLS",
     "FICO",
     "FIS",
     "FISV",
     "G",
     "GPN",
     "LTESF",
     "SSNC",
     "TYL",
     "WEX",
     "XYZ"
    ],
    "filed": "2023-10-05",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.8669,
     "fundamentals cosine": 0.501,
     "popularity prior": 0.0,
     "size and growth": 0.08514,
     "text cosine": 0.6547,
     "text lsa cosine": 0.2867
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/779152/000077915223000087/0000779152-23-000087-index.htm",
    "ranked": {
     "encoder": [
      "EEFT",
      "FICO",
      "GPN",
      "FISV",
      "TYL",
      "EXLS",
      "G",
      "NYT",
      "SSNC",
      "WDAY"
     ],
     "fundamentals cosine": [
      "FICO",
      "EEFT",
      "NYT",
      "CDNS",
      "SIRI",
      "G",
      "AWX",
      "A",
      "STX",
      "ACIW"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "FISV",
      "MA",
      "SSNC",
      "FIS",
      "WEX",
      "BR",
      "COIN",
      "ORCL",
      "EEFT",
      "OTEX"
     ]
    },
    "ticker": "JKHY",
    "warm": true
   },
   {
    "disclosed": [
     "ACIW",
     "BR",
     "CPAY",
     "DOCU",
     "EEFT",
     "EXLS",
     "FDS",
     "FICO",
     "G",
     "MORN",
     "PTC",
     "SSNC",
     "TYL",
     "WEX"
    ],
    "filed": "2024-10-03",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.8522,
     "fundamentals cosine": 0.5442,
     "popularity prior": 0.0,
     "size and growth": 0.07336,
     "text cosine": 0.08514,
     "text lsa cosine": 0.1389
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/779152/000077915224000102/0000779152-24-000102-index.htm",
    "ranked": {
     "encoder": [
      "ACIW",
      "EEFT",
      "BR",
      "TYL",
      "FICO",
      "GPN",
      "SSNC",
      "AWX",
      "EXLS",
      "G"
     ],
     "fundamentals cosine": [
      "FICO",
      "NYT",
      "ACIW",
      "AWX",
      "A",
      "G",
      "CDNS",
      "EEFT",
      "EXLS",
      "MTCH"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "NTAP"
     ],
     "text cosine": [
      "FISV",
      "FIS",
      "TOST",
      "COIN",
      "WEX",
      "INTU",
      "PYPL",
      "WDAY",
      "ACN",
      "NTNX"
     ]
    },
    "ticker": "JKHY",
    "warm": true
   },
   {
    "disclosed": [
     "ACIW",
     "BR",
     "CPAY",
     "DOCU",
     "EEFT",
     "EXLS",
     "FDS",
     "FICO",
     "G",
     "MORN",
     "PTC",
     "SSNC",
     "TYL",
     "WEX"
    ],
    "filed": "2025-10-02",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.863,
     "fundamentals cosine": 0.4761,
     "popularity prior": 0.0,
     "size and growth": 0.0784,
     "text cosine": 0.2248,
     "text lsa cosine": 0.06943
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/779152/000077915225000079/0000779152-25-000079-index.htm",
    "ranked": {
     "encoder": [
      "EEFT",
      "BR",
      "ACIW",
      "FICO",
      "TYL",
      "G",
      "FIS",
      "EXLS",
      "SSNC",
      "PLTK"
     ],
     "fundamentals cosine": [
      "NYT",
      "FICO",
      "BR",
      "MTCH",
      "EEFT",
      "ACIW",
      "DBD",
      "A",
      "VRSN",
      "G"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "FISV",
      "TOST",
      "DELL",
      "ZM",
      "EEFT",
      "MA",
      "BR",
      "VZ",
      "TYL",
      "AVGO"
     ]
    },
    "ticker": "JKHY",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMD",
     "ANET",
     "CDNS",
     "KEYS",
     "LRCX",
     "MCHP",
     "MU",
     "NTAP",
     "ON",
     "PANW",
     "QCOM",
     "QRVO",
     "SNPS",
     "STX",
     "SWKS",
     "TER",
     "TXN",
     "WDC"
    ],
    "filed": "2026-05-13",
    "fiscal_year": 2026,
    "ndcg": {
     "encoder": 0.9266,
     "fundamentals cosine": 0.4422,
     "popularity prior": 0.3128,
     "size and growth": 0.4331,
     "text cosine": 0.3149,
     "text lsa cosine": 0.3149
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1835632/000110465926060253/0001104659-26-060253-index.htm",
    "ranked": {
     "encoder": [
      "TXN",
      "SWKS",
      "KEYS",
      "MCHP",
      "AMD",
      "ADI",
      "MPWR",
      "CDNS",
      "TER",
      "SNPS"
     ],
     "fundamentals cosine": [
      "AMD",
      "GLW",
      "LBTYA",
      "MPWR",
      "ADI",
      "PTC",
      "MU",
      "AVGO",
      "GPN",
      "WDC"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "TWLO",
      "NTAP",
      "AVGO"
     ],
     "text cosine": [
      "SWKS",
      "T",
      "VRSN",
      "LRCX",
      "CSCO",
      "ADSK",
      "FICO",
      "NXPI",
      "MPWR",
      "PH"
     ]
    },
    "ticker": "MRVL",
    "warm": false
   },
   {
    "disclosed": [
     "AAPL",
     "ACN",
     "ADBE",
     "CMCSA",
     "CRM",
     "CSCO",
     "DIS",
     "GOOGL",
     "INTC",
     "JNJ",
     "MRK",
     "NFLX",
     "ORCL",
     "PFE",
     "PG",
     "QCOM",
     "TSLA"
    ],
    "filed": "2023-10-19",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.5422,
     "fundamentals cosine": 0.691,
     "popularity prior": 0.0,
     "size and growth": 0.5895,
     "text cosine": 0.0,
     "text lsa cosine": 0.07835
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/789019/000119312523259247/0001193125-23-259247-index.htm",
    "ranked": {
     "encoder": [
      "CMCSA",
      "ORCL",
      "LUMN",
      "SIRI",
      "ADBE",
      "AMT",
      "AMZN",
      "XYZ",
      "PYPL",
      "PG"
     ],
     "fundamentals cosine": [
      "CSCO",
      "AVGO",
      "ORCL",
      "CMCSA",
      "AAPL",
      "CHTR",
      "PG",
      "PYPL",
      "AMZN",
      "DIS"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "EXPE",
      "CDNS",
      "AMD",
      "PLTR",
      "DLB",
      "PINS",
      "BR",
      "DBX",
      "PLD",
      "ETSY"
     ]
    },
    "ticker": "MSFT",
    "warm": false
   },
   {
    "disclosed": [
     "AAPL",
     "ACN",
     "ADBE",
     "CMCSA",
     "CRM",
     "CSCO",
     "DIS",
     "GOOGL",
     "INTC",
     "JNJ",
     "MRK",
     "NFLX",
     "NVDA",
     "ORCL",
     "PFE",
     "PG",
     "QCOM",
     "TSLA"
    ],
    "filed": "2024-10-24",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.7779,
     "fundamentals cosine": 0.6055,
     "popularity prior": 0.06943,
     "size and growth": 0.4199,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/789019/000119312524242883/0001193125-24-242883-index.htm",
    "ranked": {
     "encoder": [
      "AAPL",
      "CMCSA",
      "DIS",
      "CSCO",
      "AMZN",
      "ORCL",
      "CHTR",
      "TSLA",
      "ADBE",
      "PYPL"
     ],
     "fundamentals cosine": [
      "CSCO",
      "CMCSA",
      "AVGO",
      "DIS",
      "CHTR",
      "PG",
      "AAPL",
      "PYPL",
      "TMUS",
      "AMAT"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "NTAP"
     ],
     "text cosine": [
      "CDNS",
      "AMD",
      "YELP",
      "U",
      "NYT",
      "PLTR",
      "HPE",
      "EXLS",
      "OTEX",
      "BR"
     ]
    },
    "ticker": "MSFT",
    "warm": true
   },
   {
    "disclosed": [
     "AAPL",
     "ACN",
     "ADBE",
     "AVGO",
     "CMCSA",
     "CRM",
     "CSCO",
     "DIS",
     "GOOGL",
     "INTC",
     "JNJ",
     "MRK",
     "NFLX",
     "NVDA",
     "ORCL",
     "PFE",
     "PG",
     "QCOM",
     "TSLA"
    ],
    "filed": "2025-10-21",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6902,
     "fundamentals cosine": 0.4448,
     "popularity prior": 0.1299,
     "size and growth": 0.4205,
     "text cosine": 0.0,
     "text lsa cosine": 0.07336
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/789019/000119312525245150/0001193125-25-245150-index.htm",
    "ranked": {
     "encoder": [
      "DIS",
      "AAPL",
      "PG",
      "AMZN",
      "VZ",
      "NFLX",
      "TSLA",
      "ORCL",
      "CHTR",
      "TMUS"
     ],
     "fundamentals cosine": [
      "DIS",
      "VZ",
      "TMUS",
      "CRM",
      "CHTR",
      "AMZN",
      "HPE",
      "PYPL",
      "ORCL",
      "PG"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "CDNS",
      "AMD",
      "YELP",
      "OTEX",
      "NYT",
      "DELL",
      "BR",
      "EXLS",
      "PLD",
      "WDAY"
     ]
    },
    "ticker": "MSFT",
    "warm": true
   },
   {
    "disclosed": [
     "A",
     "ADSK",
     "DOV",
     "FTV",
     "INTU",
     "ITW",
     "LHX",
     "NOW",
     "PH",
     "ROK",
     "ROP",
     "TRMB"
    ],
    "filed": "2023-03-30",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.7041,
     "fundamentals cosine": 0.4025,
     "popularity prior": 0.08671,
     "size and growth": 0.4483,
     "text cosine": 0.1184,
     "text lsa cosine": 0.09791
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/68505/000119312523084527/0001193125-23-084527-index.htm",
    "ranked": {
     "encoder": [
      "DOV",
      "TRMB",
      "A",
      "ROP",
      "STX",
      "AMAT",
      "ZBRA",
      "GLW",
      "WDC",
      "CIEN"
     ],
     "fundamentals cosine": [
      "ZBRA",
      "DOV",
      "TRMB",
      "TEL",
      "G",
      "WDC",
      "A",
      "SSNC",
      "GLW",
      "SIRI"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "CVLT",
      "RNG",
      "AVGO",
      "INTU",
      "CIEN",
      "FTNT",
      "PANW",
      "ZM",
      "EXLS",
      "TYL"
     ]
    },
    "ticker": "MSI",
    "warm": true
   },
   {
    "disclosed": [
     "A",
     "ADBE",
     "ADSK",
     "DOV",
     "FTV",
     "INTU",
     "ITW",
     "LHX",
     "NOW",
     "PH",
     "ROK",
     "ROP",
     "TRMB"
    ],
    "filed": "2025-03-27",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.7859,
     "fundamentals cosine": 0.06362,
     "popularity prior": 0.4249,
     "size and growth": 0.1795,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/68505/000119312525064714/0001193125-25-064714-index.htm",
    "ranked": {
     "encoder": [
      "A",
      "ADSK",
      "TRMB",
      "ADBE",
      "PH",
      "CRM",
      "INTU",
      "NTAP",
      "EXPE",
      "DOV"
     ],
     "fundamentals cosine": [
      "AAPL",
      "CHWY",
      "MA",
      "FTNT",
      "NTAP",
      "JBL",
      "AMAT",
      "TDC",
      "TEL",
      "ADBE"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "TYL",
      "PANW",
      "HPQ",
      "AVGO",
      "GEN",
      "CVLT",
      "IOT",
      "NTAP",
      "MCHP",
      "VZ"
     ]
    },
    "ticker": "MSI",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "ADSK",
     "DOV",
     "FTV",
     "INTU",
     "ITW",
     "LHX",
     "NOW",
     "PH",
     "ROK",
     "ROP",
     "TRMB"
    ],
    "filed": "2026-04-02",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.7156,
     "fundamentals cosine": 0.247,
     "popularity prior": 0.4441,
     "size and growth": 0.0,
     "text cosine": 0.07336,
     "text lsa cosine": 0.0
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/68505/000119312526139004/0001193125-26-139004-index.htm",
    "ranked": {
     "encoder": [
      "DOV",
      "PH",
      "ADSK",
      "ROP",
      "A",
      "TRMB",
      "ROK",
      "SSNC",
      "CSGP",
      "TWLO"
     ],
     "fundamentals cosine": [
      "EBAY",
      "AMAT",
      "ROK",
      "SSNC",
      "AAPL",
      "ZBRA",
      "DOV",
      "NFLX",
      "G",
      "ADBE"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "TYL",
      "ZBRA",
      "PANW",
      "HPQ",
      "ZS",
      "TEAM",
      "LHX",
      "GEN",
      "MCHP",
      "CVLT"
     ]
    },
    "ticker": "MSI",
    "warm": true
   },
   {
    "disclosed": [
     "CRWD",
     "DDOG",
     "DOCU",
     "DT",
     "ESTC",
     "FIVN",
     "HUBS",
     "MDB",
     "OKTA",
     "PATH",
     "PAYC",
     "PLTR",
     "RNG",
     "SNOW",
     "TTD",
     "TWLO",
     "U",
     "ZS"
    ],
    "filed": "2024-04-19",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.6524,
     "fundamentals cosine": 0.9337,
     "popularity prior": 0.0,
     "size and growth": 0.423,
     "text cosine": 0.3188,
     "text lsa cosine": 0.3301
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1477333/000147733324000036/0001477333-24-000036-index.htm",
    "ranked": {
     "encoder": [
      "SNOW",
      "ZS",
      "NOW",
      "AKAM",
      "ESTC",
      "DT",
      "PANW",
      "ANET",
      "CRWD",
      "OKTA"
     ],
     "fundamentals cosine": [
      "SNOW",
      "ZS",
      "FIVN",
      "PATH",
      "OKTA",
      "CRWD",
      "ESTC",
      "DT",
      "NOW",
      "RNG"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NTAP",
      "TXN",
      "ADSK",
      "NVDA"
     ],
     "text cosine": [
      "ORCL",
      "ZS",
      "NTNX",
      "SNOW",
      "RNG",
      "CVLT",
      "PANW",
      "CIEN",
      "WDAY",
      "KEYS"
     ]
    },
    "ticker": "NET",
    "warm": false
   },
   {
    "disclosed": [
     "BILL",
     "CRWD",
     "DDOG",
     "DOCU",
     "DT",
     "ESTC",
     "FIVN",
     "HUBS",
     "IOT",
     "MDB",
     "OKTA",
     "PATH",
     "PAYC",
     "PCTY",
     "PLTR",
     "SNOW",
     "TTD",
     "TWLO",
     "U",
     "ZS"
    ],
    "filed": "2025-04-21",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.8604,
     "fundamentals cosine": 0.9266,
     "popularity prior": 0.0,
     "size and growth": 0.5685,
     "text cosine": 0.2025,
     "text lsa cosine": 0.1428
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1477333/000147733325000065/0001477333-25-000065-index.htm",
    "ranked": {
     "encoder": [
      "PLTR",
      "ZS",
      "DT",
      "ESTC",
      "CRWD",
      "DDOG",
      "NTNX",
      "OKTA",
      "RNG",
      "TTD"
     ],
     "fundamentals cosine": [
      "PATH",
      "ESTC",
      "ZS",
      "IOT",
      "OKTA",
      "DT",
      "ZG",
      "CRWD",
      "FIVN",
      "PLTR"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "NTNX",
      "ZS",
      "FTNT",
      "CVLT",
      "AVGO",
      "WDAY",
      "ZM",
      "AKAM",
      "TDC",
      "FIVN"
     ]
    },
    "ticker": "NET",
    "warm": false
   },
   {
    "disclosed": [
     "BILL",
     "CRWD",
     "DDOG",
     "DOCU",
     "DT",
     "ESTC",
     "HUBS",
     "IOT",
     "MDB",
     "OKTA",
     "PATH",
     "PAYC",
     "PCTY",
     "PLTR",
     "SNOW",
     "TTD",
     "TWLO",
     "U",
     "ZS"
    ],
    "filed": "2026-06-09",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.9216,
     "fundamentals cosine": 0.7936,
     "popularity prior": 0.06625,
     "size and growth": 0.5474,
     "text cosine": 0.2115,
     "text lsa cosine": 0.2122
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1477333/000119312526263809/0001193125-26-263809-index.htm",
    "ranked": {
     "encoder": [
      "PLTR",
      "PATH",
      "ESTC",
      "ZS",
      "TTD",
      "FIVN",
      "OKTA",
      "SNOW",
      "DT",
      "PCTY"
     ],
     "fundamentals cosine": [
      "IOT",
      "ZS",
      "ESTC",
      "SNOW",
      "CRWD",
      "DT",
      "NOW",
      "ZG",
      "OKTA",
      "GWRE"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "NTNX",
      "FIVN",
      "CIEN",
      "PANW",
      "WDAY",
      "ZS",
      "TDC",
      "OKTA",
      "AKAM",
      "DT"
     ]
    },
    "ticker": "NET",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "BKNG",
     "CHTR",
     "CMCSA",
     "CRM",
     "DIS",
     "FOXA",
     "GTLL",
     "MA",
     "META",
     "NOW",
     "ORCL",
     "PYPL",
     "SIRI",
     "T",
     "TSLA",
     "V",
     "VZ",
     "WBD"
    ],
    "filed": "2025-04-17",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.4272,
     "fundamentals cosine": 0.1299,
     "popularity prior": 0.11,
     "size and growth": 0.1389,
     "text cosine": 0.1795,
     "text lsa cosine": 0.3917
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1065280/000119312525084425/0001193125-25-084425-index.htm",
    "ranked": {
     "encoder": [
      "AAPL",
      "DIS",
      "MSFT",
      "AMZN",
      "ADBE",
      "DELL",
      "VZ",
      "ACN",
      "ORCL",
      "PYPL"
     ],
     "fundamentals cosine": [
      "PG",
      "PH",
      "ACN",
      "HPE",
      "OMC",
      "LHX",
      "TMUS",
      "CTSH",
      "PYPL",
      "DIS"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "ROKU",
      "DLB",
      "DIS",
      "AMZN",
      "DASH",
      "GPN",
      "PLTK",
      "VZ",
      "EEFT",
      "ACN"
     ]
    },
    "ticker": "NFLX",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "BKNG",
     "CHTR",
     "CMCSA",
     "CRM",
     "DIS",
     "FOXA",
     "GTLL",
     "MA",
     "META",
     "NOW",
     "ORCL",
     "PYPL",
     "SIRI",
     "T",
     "TSLA",
     "V",
     "VZ",
     "WBD"
    ],
    "filed": "2026-04-16",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.606,
     "fundamentals cosine": 0.1488,
     "popularity prior": 0.1389,
     "size and growth": 0.2201,
     "text cosine": 0.3597,
     "text lsa cosine": 0.3183
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1065280/000119312526159286/0001193125-26-159286-index.htm",
    "ranked": {
     "encoder": [
      "VZ",
      "CHTR",
      "T",
      "TMUS",
      "CTSH",
      "OMC",
      "CMCSA",
      "ACN",
      "DXC",
      "DIS"
     ],
     "fundamentals cosine": [
      "UBER",
      "AAPL",
      "PH",
      "OMC",
      "PYPL",
      "PG",
      "ACN",
      "LHX",
      "DELL",
      "CMCSA"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "DIS",
      "DLB",
      "ROKU",
      "AMZN",
      "DASH",
      "GPN",
      "WBD",
      "PLTK",
      "CMCSA",
      "PINS"
     ]
    },
    "ticker": "NFLX",
    "warm": false
   },
   {
    "disclosed": [
     "ABNB",
     "ADBE",
     "CRM",
     "EBAY",
     "INTU",
     "NFLX",
     "ORCL",
     "PANW",
     "PYPL",
     "SNOW",
     "TEAM",
     "UBER",
     "V",
     "WDAY",
     "XYZ"
    ],
    "filed": "2026-04-06",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6055,
     "fundamentals cosine": 0.2719,
     "popularity prior": 0.3437,
     "size and growth": 0.2426,
     "text cosine": 0.3149,
     "text lsa cosine": 0.3301
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1373715/000137371526000039/0001373715-26-000039-index.htm",
    "ranked": {
     "encoder": [
      "WDAY",
      "INTU",
      "ZS",
      "PANW",
      "ADSK",
      "TEAM",
      "SNOW",
      "CRWD",
      "AKAM",
      "DOCU"
     ],
     "fundamentals cosine": [
      "ADSK",
      "PANW",
      "CRWD",
      "ZS",
      "DOCU",
      "NTNX",
      "OKTA",
      "SNOW",
      "ESTC",
      "WDAY"
     ],
     "popularity prior": [
      "ADSK",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "NTAP",
      "AVGO"
     ],
     "text cosine": [
      "WDAY",
      "EXLS",
      "ESTC",
      "TEAM",
      "DXC",
      "G",
      "TDC",
      "ZM",
      "PATH",
      "DOCU"
     ]
    },
    "ticker": "NOW",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "AKAM",
     "ANET",
     "CRM",
     "CVLT",
     "FFIV",
     "INTU",
     "LCTC",
     "NOW",
     "NTNX",
     "PANW",
     "STX",
     "TDC",
     "WDAY",
     "WDC"
    ],
    "filed": "2023-07-28",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.5206,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.07336,
     "size and growth": 0.06943,
     "text cosine": 0.5728,
     "text lsa cosine": 0.2466
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1002047/000130817923000928/0001308179-23-000928-index.htm",
    "ranked": {
     "encoder": [
      "FFIV",
      "AMAT",
      "CSCO",
      "MU",
      "WDC",
      "CVLT",
      "STX",
      "LRCX",
      "APP",
      "ADBE"
     ],
     "fundamentals cosine": [
      "MA",
      "LRCX",
      "PAYX",
      "CSCO",
      "AAPL",
      "AMAT",
      "MSI",
      "OMC",
      "GEN",
      "NXPI"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NVDA",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "NTNX",
      "DT",
      "WDC",
      "CVLT",
      "SNOW",
      "TDC",
      "AVGO",
      "STX",
      "ESTC",
      "EXLS"
     ]
    },
    "ticker": "NTAP",
    "warm": true
   },
   {
    "disclosed": [
     "AKAM",
     "ANET",
     "CSCO",
     "CVLT",
     "DELL",
     "FFIV",
     "MSFT",
     "NTNX",
     "PANW",
     "STX",
     "TDC",
     "WDC",
     "XRX"
    ],
    "filed": "2024-07-26",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.1428,
     "fundamentals cosine": 0.322,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.4815,
     "text lsa cosine": 0.4545
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1002047/000095017024086897/0000950170-24-086897-index.htm",
    "ranked": {
     "encoder": [
      "KEYS",
      "AMAT",
      "ADSK",
      "BSX",
      "ADBE",
      "HPE",
      "CSCO",
      "FFIV",
      "A",
      "SIRI"
     ],
     "fundamentals cosine": [
      "ADSK",
      "ORCL",
      "ADBE",
      "FFIV",
      "PANW",
      "TDC",
      "LRCX",
      "MA",
      "AVGO",
      "CSCO"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "AMD",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "WDAY"
     ],
     "text cosine": [
      "NTNX",
      "DT",
      "CVLT",
      "OTEX",
      "ANET",
      "ORCL",
      "QLYS",
      "ESTC",
      "TDC",
      "SNOW"
     ]
    },
    "ticker": "NTAP",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "AKAM",
     "ANET",
     "CDNS",
     "CRM",
     "FFIV",
     "FTNT",
     "HPE",
     "INTU",
     "KEYS",
     "NOW",
     "NTNX",
     "PANW",
     "STX",
     "WDAY",
     "WDC"
    ],
    "filed": "2025-07-25",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6115,
     "fundamentals cosine": 0.35,
     "popularity prior": 0.3223,
     "size and growth": 0.3125,
     "text cosine": 0.1682,
     "text lsa cosine": 0.4233
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1002047/000095017025098850/0000950170-25-098850-index.htm",
    "ranked": {
     "encoder": [
      "FTNT",
      "TDC",
      "SNPS",
      "NTNX",
      "PANW",
      "WDAY",
      "AMD",
      "FFIV",
      "DDOG",
      "KEYS"
     ],
     "fundamentals cosine": [
      "FTNT",
      "MSI",
      "QLYS",
      "LRCX",
      "ADSK",
      "MA",
      "ORCL",
      "TDC",
      "FFIV",
      "ADBE"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "DT",
      "CVLT",
      "AVGO",
      "NTNX",
      "TDC",
      "ESTC",
      "STX",
      "SMCI",
      "CRWD",
      "OTEX"
     ]
    },
    "ticker": "NTAP",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "AKAM",
     "ANET",
     "CDNS",
     "CRM",
     "FFIV",
     "FTNT",
     "HPE",
     "INTU",
     "KEYS",
     "NOW",
     "NTNX",
     "P",
     "PANW",
     "STX",
     "WDAY",
     "WDC"
    ],
    "filed": "2026-07-28",
    "fiscal_year": 2026,
    "ndcg": {
     "encoder": 0.5645,
     "fundamentals cosine": 0.2426,
     "popularity prior": 0.4288,
     "size and growth": 0.2863,
     "text cosine": 0.4331,
     "text lsa cosine": 0.2782
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1002047/000119312526321210/0001193125-26-321210-index.htm",
    "ranked": {
     "encoder": [
      "CVLT",
      "ANET",
      "NOW",
      "AKAM",
      "PANW",
      "ZS",
      "SNPS",
      "FTNT",
      "NTNX",
      "SMCI"
     ],
     "fundamentals cosine": [
      "CVLT",
      "QLYS",
      "LRCX",
      "ADBE",
      "EXPE",
      "ANET",
      "LYV",
      "FTNT",
      "ADSK",
      "TDC"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "CVLT",
      "NTNX",
      "DT",
      "TDC",
      "HPE",
      "OTEX",
      "STX",
      "CRM",
      "WDC",
      "ORCL"
     ]
    },
    "ticker": "NTAP",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "AMD",
     "AVGO",
     "CRM",
     "CSCO",
     "IBM",
     "INTC",
     "INTU",
     "NFLX",
     "ORCL",
     "PYPL",
     "QCOM",
     "SAP",
     "TXN"
    ],
    "filed": "2023-05-08",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.07835,
     "fundamentals cosine": 0.3405,
     "popularity prior": 0.6004,
     "size and growth": 0.2601,
     "text cosine": 0.06794,
     "text lsa cosine": 0.0
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581023000080/0001045810-23-000080-index.htm",
    "ranked": {
     "encoder": [
      "GLW",
      "AMAT",
      "SWKS",
      "MU",
      "DLB",
      "DOCU",
      "CSCO",
      "STX",
      "LRCX",
      "A"
     ],
     "fundamentals cosine": [
      "ROKU",
      "AMD",
      "SWKS",
      "INTU",
      "QCOM",
      "QRVO",
      "AMAT",
      "XYZ",
      "TWLO",
      "VEEV"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN",
      "QCOM"
     ],
     "text cosine": [
      "U",
      "SMCI",
      "EPAM",
      "EXLS",
      "SNOW",
      "G",
      "PATH",
      "APP",
      "MCHP",
      "QCOM"
     ]
    },
    "ticker": "NVDA",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "AMD",
     "AVGO",
     "CRM",
     "CSCO",
     "IBM",
     "INTC",
     "NFLX",
     "ORCL",
     "QCOM",
     "SAP",
     "TXN"
    ],
    "filed": "2024-05-14",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.0,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.4728,
     "size and growth": 0.0,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581024000104/0001045810-24-000104-index.htm",
    "ranked": {
     "encoder": [
      "OTEX",
      "FTNT",
      "APP",
      "IOT",
      "ANET",
      "LYV",
      "MCHP",
      "PATH",
      "ESTC",
      "SNPS"
     ],
     "fundamentals cosine": [
      "ANET",
      "WBD",
      "OTEX",
      "BKNG",
      "UBER",
      "FSLR",
      "LYV",
      "TSLA",
      "SMCI",
      "PH"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "TXN",
      "NTAP",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "ESTC",
      "SMCI",
      "TDC",
      "EXLS",
      "WDAY",
      "WEX",
      "SNOW",
      "PATH",
      "GWRE",
      "U"
     ]
    },
    "ticker": "NVDA",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "AMD",
     "AVGO",
     "CRM",
     "CSCO",
     "IBM",
     "INTC",
     "META",
     "NFLX",
     "ORCL",
     "QCOM",
     "SAP"
    ],
    "filed": "2025-05-13",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.5947,
     "fundamentals cosine": 0.07614,
     "popularity prior": 0.1851,
     "size and growth": 0.1089,
     "text cosine": 0.07312,
     "text lsa cosine": 0.1662
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581025000095/0001045810-25-000095-index.htm",
    "ranked": {
     "encoder": [
      "AVGO",
      "ORCL",
      "NTAP",
      "WOLF",
      "ADBE",
      "ANET",
      "CSCO",
      "VSAT",
      "FTNT",
      "EQIX"
     ],
     "fundamentals cosine": [
      "SMCI",
      "WDC",
      "APP",
      "COIN",
      "MU",
      "FSLR",
      "UBER",
      "ANET",
      "AVGO",
      "LYV"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "AVGO",
      "MCHP"
     ],
     "text cosine": [
      "NTNX",
      "ESTC",
      "ANET",
      "EXLS",
      "SMCI",
      "AKAM",
      "DT",
      "HPQ",
      "RNG",
      "AVGO"
     ]
    },
    "ticker": "NVDA",
    "warm": true
   },
   {
    "disclosed": [
     "AAPL",
     "AMZN",
     "AVGO",
     "CRM",
     "CSCO",
     "GOOG",
     "IBM",
     "INTC",
     "META",
     "MSFT",
     "NFLX",
     "ORCL",
     "QCOM",
     "V"
    ],
    "filed": "2026-05-12",
    "fiscal_year": 2026,
    "ndcg": {
     "encoder": 0.3679,
     "fundamentals cosine": 0.161,
     "popularity prior": 0.137,
     "size and growth": 0.1396,
     "text cosine": 0.1389,
     "text lsa cosine": 0.2201
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000036/0001045810-26-000036-index.htm",
    "ranked": {
     "encoder": [
      "AVGO",
      "SMCI",
      "MU",
      "WDC",
      "IRM",
      "QCOM",
      "AMD",
      "ORCL",
      "MA",
      "INTU"
     ],
     "fundamentals cosine": [
      "SMCI",
      "COIN",
      "WDC",
      "AVGO",
      "MU",
      "ANET",
      "UBER",
      "LRCX",
      "NFLX",
      "PLTR"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "NTNX",
      "META",
      "AKAM",
      "SMCI",
      "HPQ",
      "FLEX",
      "TWLO",
      "EXLS",
      "ESTC",
      "SNPS"
     ]
    },
    "ticker": "NVDA",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMAT",
     "AMD",
     "ASML",
     "AVGO",
     "GLW",
     "IFNNY",
     "LRCX",
     "MCHP",
     "MRVL",
     "MU",
     "NVDA",
     "ON",
     "QCOM",
     "QRVO",
     "STM",
     "STX",
     "SWKS",
     "TEL",
     "TXN",
     "WDC"
    ],
    "filed": "2023-04-10",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.8415,
     "fundamentals cosine": 0.9266,
     "popularity prior": 0.8454,
     "size and growth": 0.3747,
     "text cosine": 0.7015,
     "text lsa cosine": 0.7255
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1413447/000141344723000014/0001413447-23-000014-index.htm",
    "ranked": {
     "encoder": [
      "AVGO",
      "TXN",
      "TEL",
      "LRCX",
      "BSX",
      "AMAT",
      "NTAP",
      "QCOM",
      "MU",
      "MCHP"
     ],
     "fundamentals cosine": [
      "AVGO",
      "MCHP",
      "TXN",
      "ON",
      "AMAT",
      "LRCX",
      "MSFT",
      "GLW",
      "SWKS",
      "TEL"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "MPWR",
      "MRVL",
      "ADI",
      "QRVO",
      "AVGO",
      "TER",
      "SWKS",
      "TXN",
      "ON",
      "MU"
     ]
    },
    "ticker": "NXPI",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMAT",
     "AMD",
     "ASML",
     "AVGO",
     "GLW",
     "IFNNY",
     "LRCX",
     "MCHP",
     "MRVL",
     "MU",
     "NVDA",
     "ON",
     "QCOM",
     "QRVO",
     "STM",
     "STX",
     "SWKS",
     "TEL",
     "TXN",
     "WDC"
    ],
    "filed": "2024-04-15",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.9364,
     "fundamentals cosine": 0.7792,
     "popularity prior": 0.7753,
     "size and growth": 0.2521,
     "text cosine": 0.6948,
     "text lsa cosine": 0.4736
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1413447/000141344724000033/0001413447-24-000033-index.htm",
    "ranked": {
     "encoder": [
      "AMAT",
      "ON",
      "TEL",
      "MU",
      "QCOM",
      "MRVL",
      "WDC",
      "TXN",
      "LRCX",
      "TER"
     ],
     "fundamentals cosine": [
      "AMAT",
      "AVGO",
      "MCHP",
      "ON",
      "DOV",
      "ADI",
      "GLW",
      "EBAY",
      "SSNC",
      "TEL"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "TXN",
      "NTAP",
      "ADSK"
     ],
     "text cosine": [
      "MPWR",
      "MRVL",
      "ADI",
      "AVGO",
      "TER",
      "QRVO",
      "SWKS",
      "TXN",
      "MU",
      "AMAT"
     ]
    },
    "ticker": "NXPI",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMAT",
     "AMD",
     "ASML",
     "GLW",
     "IFNNY",
     "LRCX",
     "MCHP",
     "MRVL",
     "MU",
     "ON",
     "QCOM",
     "QRVO",
     "STM",
     "STX",
     "SWKS",
     "TEL",
     "TXN",
     "WDC"
    ],
    "filed": "2025-04-29",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 1.0,
     "fundamentals cosine": 0.6906,
     "popularity prior": 0.3278,
     "size and growth": 0.5101,
     "text cosine": 0.5658,
     "text lsa cosine": 0.5072
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1413447/000141344725000035/0001413447-25-000035-index.htm",
    "ranked": {
     "encoder": [
      "AMAT",
      "AMD",
      "LRCX",
      "ADI",
      "MRVL",
      "GLW",
      "TXN",
      "TEL",
      "QCOM",
      "MCHP"
     ],
     "fundamentals cosine": [
      "AMAT",
      "TXN",
      "EBAY",
      "GLW",
      "TEL",
      "LRCX",
      "ADI",
      "SSNC",
      "DOV",
      "ZBRA"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "MPWR",
      "ADI",
      "MRVL",
      "QRVO",
      "MCHP",
      "SNPS",
      "AMAT",
      "AVGO",
      "TER",
      "TXN"
     ]
    },
    "ticker": "NXPI",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMAT",
     "AMD",
     "ASML",
     "GLW",
     "IFNNY",
     "LRCX",
     "MCHP",
     "MRVL",
     "MU",
     "ON",
     "QCOM",
     "QRVO",
     "STM",
     "STX",
     "SWKS",
     "TEL",
     "TXN",
     "WDC"
    ],
    "filed": "2026-04-27",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6208,
     "fundamentals cosine": 0.4695,
     "popularity prior": 0.2212,
     "size and growth": 0.0,
     "text cosine": 0.5619,
     "text lsa cosine": 0.4288
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1413447/000141344726000026/0001413447-26-000026-index.htm",
    "ranked": {
     "encoder": [
      "ON",
      "MCHP",
      "AMAT",
      "LHX",
      "ITW",
      "GLW",
      "SWKS",
      "FLEX",
      "ROK",
      "A"
     ],
     "fundamentals cosine": [
      "AMAT",
      "EBAY",
      "DOV",
      "SWKS",
      "MCHP",
      "SSNC",
      "XYZ",
      "TXN",
      "PH",
      "NXST"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "MPWR",
      "MRVL",
      "ADI",
      "MCHP",
      "QRVO",
      "AVGO",
      "SNPS",
      "AMAT",
      "TER",
      "TXN"
     ]
    },
    "ticker": "NXPI",
    "warm": true
   },
   {
    "disclosed": [
     "CHTR",
     "CMCSA",
     "FOXA",
     "GTN",
     "PSKY",
     "ROKU",
     "SBGI",
     "SIRI"
    ],
    "filed": "2026-04-30",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.0,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.5543,
     "text lsa cosine": 0.5446
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1142417/000114241726000016/0001142417-26-000016-index.htm",
    "ranked": {
     "encoder": [
      "ETSY",
      "OUT",
      "TRIP",
      "CSGP",
      "PLD",
      "ROP",
      "PLTK",
      "EXPE",
      "CIEN",
      "OMC"
     ],
     "fundamentals cosine": [
      "OUT",
      "KEYS",
      "A",
      "PH",
      "OMC",
      "EEFT",
      "DXC",
      "NXPI",
      "ACIW",
      "AKAM"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "DIS",
      "CMCSA",
      "ROKU",
      "NYT",
      "LYV",
      "OUT",
      "LBTYA",
      "AMT",
      "NFLX",
      "CHTR"
     ]
    },
    "ticker": "NXST",
    "warm": true
   },
   {
    "disclosed": [
     "CRWD",
     "DDOG",
     "DOCU",
     "DT",
     "HUBS",
     "MDB",
     "NET",
     "NOW",
     "PANW",
     "PAYC",
     "RNG",
     "SNOW",
     "TTD",
     "TWLO",
     "VEEV",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2023-05-11",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.0,
     "fundamentals cosine": 0.1299,
     "popularity prior": 0.0,
     "size and growth": 0.2489,
     "text cosine": 0.5353,
     "text lsa cosine": 0.46
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1660134/000166013423000021/0001660134-23-000021-index.htm",
    "ranked": {
     "encoder": [
      "ESTC",
      "SMCI",
      "SNAP",
      "XYZ",
      "HPQ",
      "PG",
      "CSCO",
      "STX",
      "AMAT",
      "WDC"
     ],
     "fundamentals cosine": [
      "ESTC",
      "SNAP",
      "FIVN",
      "SMCI",
      "PLTR",
      "XYZ",
      "NTNX",
      "TTWO",
      "NET",
      "SNOW"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "ZS",
      "SNOW",
      "PANW",
      "QLYS",
      "AKAM",
      "COIN",
      "MA",
      "TDC",
      "TWLO",
      "ESTC"
     ]
    },
    "ticker": "OKTA",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "CRWD",
     "DDOG",
     "DOCU",
     "DT",
     "ESTC",
     "HUBS",
     "MDB",
     "NET",
     "NOW",
     "PANW",
     "PAYC",
     "RNG",
     "SNOW",
     "TTD",
     "TWLO",
     "VEEV",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2024-05-09",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.4807,
     "fundamentals cosine": 0.7543,
     "popularity prior": 0.06362,
     "size and growth": 0.2966,
     "text cosine": 0.753,
     "text lsa cosine": 0.5696
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1660134/000166013424000069/0001660134-24-000069-index.htm",
    "ranked": {
     "encoder": [
      "PATH",
      "SNOW",
      "NOW",
      "TWLO",
      "APP",
      "FFIV",
      "ESTC",
      "TDC",
      "FIVN",
      "ADSK"
     ],
     "fundamentals cosine": [
      "SNOW",
      "ZS",
      "PATH",
      "NET",
      "NOW",
      "CRWD",
      "ESTC",
      "U",
      "FIVN",
      "DT"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "TXN",
      "NTAP",
      "ADSK"
     ],
     "text cosine": [
      "ZS",
      "RNG",
      "AKAM",
      "PANW",
      "TWLO",
      "SNOW",
      "PATH",
      "WDAY",
      "NOW",
      "GEN"
     ]
    },
    "ticker": "OKTA",
    "warm": false
   },
   {
    "disclosed": [
     "CRWD",
     "DOCU",
     "DT",
     "ESTC",
     "GDDY",
     "HUBS",
     "MDB",
     "NET",
     "NTNX",
     "PANW",
     "PATH",
     "PAYC",
     "RNG",
     "TWLO",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2025-05-08",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.618,
     "fundamentals cosine": 0.7273,
     "popularity prior": 0.07336,
     "size and growth": 0.0,
     "text cosine": 0.7066,
     "text lsa cosine": 0.5075
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1660134/000166013425000077/0001660134-25-000077-index.htm",
    "ranked": {
     "encoder": [
      "ZM",
      "DDOG",
      "VEEV",
      "RNG",
      "ZS",
      "CRWD",
      "TWLO",
      "TTD",
      "DOCU",
      "PCTY"
     ],
     "fundamentals cosine": [
      "ESTC",
      "ZS",
      "PATH",
      "CRWD",
      "DT",
      "NET",
      "NOW",
      "IOT",
      "U",
      "GWRE"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "ZS",
      "AKAM",
      "RNG",
      "TWLO",
      "DELL",
      "DT",
      "WDAY",
      "ADBE",
      "NTNX",
      "PANW"
     ]
    },
    "ticker": "OKTA",
    "warm": true
   },
   {
    "disclosed": [
     "CRWD",
     "DOCU",
     "DT",
     "ESTC",
     "GDDY",
     "HUBS",
     "MDB",
     "NET",
     "NTNX",
     "PANW",
     "PATH",
     "PAYC",
     "RNG",
     "TWLO",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2026-05-07",
    "fiscal_year": 2026,
    "ndcg": {
     "encoder": 0.5423,
     "fundamentals cosine": 0.8415,
     "popularity prior": 0.2711,
     "size and growth": 0.2201,
     "text cosine": 0.5321,
     "text lsa cosine": 0.6759
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1660134/000166013426000036/0001660134-26-000036-index.htm",
    "ranked": {
     "encoder": [
      "PCTY",
      "PAYC",
      "PATH",
      "FIVN",
      "ZS",
      "DT",
      "TTD",
      "U",
      "NET",
      "TWLO"
     ],
     "fundamentals cosine": [
      "DT",
      "PATH",
      "WDAY",
      "PANW",
      "NOW",
      "ZS",
      "DDOG",
      "DOCU",
      "NTNX",
      "CRWD"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "ZS",
      "PANW",
      "OTEX",
      "NET",
      "DBX",
      "DT",
      "QLYS",
      "SNOW",
      "DDOG",
      "RBLX"
     ]
    },
    "ticker": "OKTA",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMAT",
     "AMD",
     "FSLR",
     "LRCX",
     "MCHP",
     "MPWR",
     "MRVL",
     "QRVO",
     "SWKS",
     "TXN",
     "WOLF"
    ],
    "filed": "2023-04-06",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.6168,
     "fundamentals cosine": 0.4,
     "popularity prior": 0.5965,
     "size and growth": 0.09479,
     "text cosine": 0.2533,
     "text lsa cosine": 0.2298
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1097864/000109786423000006/0001097864-23-000006-index.htm",
    "ranked": {
     "encoder": [
      "MCHP",
      "ADI",
      "AMD",
      "SNOW",
      "NXPI",
      "WOLF",
      "TSLA",
      "MRVL",
      "LYFT",
      "ZG"
     ],
     "fundamentals cosine": [
      "MCHP",
      "NXPI",
      "TSLA",
      "TXN",
      "ADI",
      "AVGO",
      "TEL",
      "EEFT",
      "JBL",
      "A"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "TSLA",
      "MU",
      "FLEX",
      "QRVO",
      "MCHP",
      "SMCI",
      "ADI",
      "TEL",
      "QCOM",
      "AVGO"
     ]
    },
    "ticker": "ON",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMAT",
     "AMD",
     "FSLR",
     "LRCX",
     "MCHP",
     "MPWR",
     "MRVL",
     "QRVO",
     "SWKS",
     "TXN",
     "WOLF"
    ],
    "filed": "2024-04-04",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.5767,
     "fundamentals cosine": 0.2942,
     "popularity prior": 0.6168,
     "size and growth": 0.0,
     "text cosine": 0.2173,
     "text lsa cosine": 0.1584
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1097864/000109786424000001/0001097864-24-000001-index.htm",
    "ranked": {
     "encoder": [
      "NXPI",
      "AMAT",
      "MRVL",
      "WOLF",
      "TXN",
      "QRVO",
      "GLW",
      "ADI",
      "QCOM",
      "TER"
     ],
     "fundamentals cosine": [
      "TEL",
      "NXPI",
      "ZBRA",
      "DOV",
      "TXN",
      "SSNC",
      "AMAT",
      "MCHP",
      "ADI",
      "G"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "TXN",
      "NTAP",
      "ADSK"
     ],
     "text cosine": [
      "TSLA",
      "MCHP",
      "FLEX",
      "DOV",
      "TER",
      "ADI",
      "MU",
      "UBER",
      "TRMB",
      "TEL"
     ]
    },
    "ticker": "ON",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMAT",
     "AMD",
     "FSLR",
     "LRCX",
     "MCHP",
     "MPWR",
     "MRVL",
     "MU",
     "NXPI",
     "QRVO",
     "SWKS",
     "TXN",
     "WOLF"
    ],
    "filed": "2025-04-03",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.7949,
     "fundamentals cosine": 0.6332,
     "popularity prior": 0.3687,
     "size and growth": 0.2032,
     "text cosine": 0.4351,
     "text lsa cosine": 0.4323
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1097864/000109786425000008/0001097864-25-000008-index.htm",
    "ranked": {
     "encoder": [
      "QRVO",
      "TER",
      "SWKS",
      "NXPI",
      "TXN",
      "MPWR",
      "MCHP",
      "AMD",
      "KEYS",
      "ADI"
     ],
     "fundamentals cosine": [
      "TXN",
      "MCHP",
      "NXPI",
      "ADI",
      "TER",
      "ANET",
      "ZBRA",
      "SWKS",
      "CIEN",
      "TSLA"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "NTAP"
     ],
     "text cosine": [
      "MCHP",
      "TSLA",
      "FLEX",
      "DOV",
      "QRVO",
      "QCOM",
      "TER",
      "GTLL",
      "AMAT",
      "ADI"
     ]
    },
    "ticker": "ON",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMAT",
     "AMD",
     "FSLR",
     "LRCX",
     "MCHP",
     "MPWR",
     "MRVL",
     "MU",
     "NXPI",
     "QRVO",
     "SWKS",
     "TXN",
     "WOLF"
    ],
    "filed": "2026-04-02",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.8669,
     "fundamentals cosine": 0.7273,
     "popularity prior": 0.1478,
     "size and growth": 0.4291,
     "text cosine": 0.4288,
     "text lsa cosine": 0.2711
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1097864/000109786426000010/0001097864-26-000010-index.htm",
    "ranked": {
     "encoder": [
      "MCHP",
      "NXPI",
      "SWKS",
      "MPWR",
      "WOLF",
      "FSLR",
      "TXN",
      "TDC",
      "MRVL",
      "GEN"
     ],
     "fundamentals cosine": [
      "MCHP",
      "SWKS",
      "TXN",
      "NXPI",
      "QRVO",
      "AMAT",
      "TER",
      "AKAM",
      "DBD",
      "DLB"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "TSLA",
      "MCHP",
      "QRVO",
      "MPWR",
      "AMAT",
      "DOV",
      "QCOM",
      "FLEX",
      "AVGO",
      "JBL"
     ]
    },
    "ticker": "ON",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "AKAM",
     "CDNS",
     "CRWD",
     "FTNT",
     "GEN",
     "INTU",
     "KEYS",
     "NOW",
     "NTAP",
     "PAYX",
     "ROP",
     "SNOW",
     "SSNC",
     "WDAY"
    ],
    "filed": "2023-10-27",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.2785,
     "fundamentals cosine": 0.233,
     "popularity prior": 0.1546,
     "size and growth": 0.07336,
     "text cosine": 0.4729,
     "text lsa cosine": 0.5677
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327567/000130817923001049/0001308179-23-001049-index.htm",
    "ranked": {
     "encoder": [
      "ZS",
      "CRWD",
      "PATH",
      "VEEV",
      "OTEX",
      "DT",
      "FTNT",
      "SNPS",
      "ADSK",
      "PAYC"
     ],
     "fundamentals cosine": [
      "TTD",
      "DT",
      "CVLT",
      "PINS",
      "ADSK",
      "FTNT",
      "MRVL",
      "CRWD",
      "ZS",
      "DOCU"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "FTNT",
      "ZS",
      "CRWD",
      "OKTA",
      "QLYS",
      "NET",
      "AKAM",
      "SNOW",
      "CIEN",
      "NTNX"
     ]
    },
    "ticker": "PANW",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "AKAM",
     "CDNS",
     "CRWD",
     "FTNT",
     "GEN",
     "INTU",
     "KEYS",
     "NOW",
     "NTAP",
     "PAYX",
     "ROP",
     "SNOW",
     "SSNC",
     "WDAY"
    ],
    "filed": "2024-10-29",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.4833,
     "fundamentals cosine": 0.5541,
     "popularity prior": 0.5174,
     "size and growth": 0.5077,
     "text cosine": 0.4,
     "text lsa cosine": 0.5167
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327567/000130817924000770/0001308179-24-000770-index.htm",
    "ranked": {
     "encoder": [
      "SNPS",
      "ADSK",
      "NOW",
      "AKAM",
      "ANET",
      "ZS",
      "FTNT",
      "EQIX",
      "INTU",
      "OKTA"
     ],
     "fundamentals cosine": [
      "ADSK",
      "NOW",
      "CRWD",
      "NTNX",
      "NTAP",
      "DT",
      "DOCU",
      "ADBE",
      "QLYS",
      "ZS"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "AMD",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "WDAY"
     ],
     "text cosine": [
      "FTNT",
      "ZS",
      "ANET",
      "CRWD",
      "AKAM",
      "OKTA",
      "CVLT",
      "TDC",
      "NTNX",
      "OTEX"
     ]
    },
    "ticker": "PANW",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "ADSK",
     "AKAM",
     "CDNS",
     "CRWD",
     "FTNT",
     "INTU",
     "KEYS",
     "NOW",
     "NTAP",
     "PAYX",
     "ROP",
     "SNOW",
     "SNPS",
     "SSNC",
     "WDAY"
    ],
    "filed": "2025-11-07",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6844,
     "fundamentals cosine": 0.5887,
     "popularity prior": 0.5424,
     "size and growth": 0.3191,
     "text cosine": 0.4441,
     "text lsa cosine": 0.2863
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327567/000130817925000624/0001308179-25-000624-index.htm",
    "ranked": {
     "encoder": [
      "WDAY",
      "FTNT",
      "NOW",
      "DDOG",
      "NTNX",
      "PAYX",
      "SNPS",
      "OKTA",
      "ZM",
      "CRWD"
     ],
     "fundamentals cosine": [
      "ADSK",
      "FTNT",
      "DT",
      "FFIV",
      "CRWD",
      "NOW",
      "DOCU",
      "OKTA",
      "WDAY",
      "ZS"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "FTNT",
      "CRWD",
      "CVLT",
      "ZS",
      "AKAM",
      "DT",
      "TDC",
      "MSI",
      "OKTA",
      "OTEX"
     ]
    },
    "ticker": "PANW",
    "warm": true
   },
   {
    "disclosed": [
     "ABNB",
     "ADBE",
     "ADSK",
     "ANET",
     "CRWD",
     "DASH",
     "DBX",
     "DOCU",
     "EXPE",
     "INTU",
     "LYFT",
     "NOW",
     "OKTA",
     "PANW",
     "SNAP",
     "SPOT",
     "TRIP",
     "TWLO",
     "UBER",
     "WDAY",
     "XYZ",
     "YELP",
     "ZG"
    ],
    "filed": "2023-04-12",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.3183,
     "fundamentals cosine": 0.2212,
     "popularity prior": 0.06943,
     "size and growth": 0.0,
     "text cosine": 0.5384,
     "text lsa cosine": 0.2934
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1506293/000150629323000060/0001506293-23-000060-index.htm",
    "ranked": {
     "encoder": [
      "PLTK",
      "ADBE",
      "DBX",
      "APP",
      "U",
      "DT",
      "CSGP",
      "ADSK",
      "ROKU",
      "EXLS"
     ],
     "fundamentals cosine": [
      "TTD",
      "VEEV",
      "CSGP",
      "ROKU",
      "NET",
      "SNAP",
      "TWLO",
      "PANW",
      "DLB",
      "FIVN"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "SNAP",
      "DBX",
      "YELP",
      "ETSY",
      "AKAM",
      "COIN",
      "GEN",
      "ADSK",
      "ROKU",
      "ZM"
     ]
    },
    "ticker": "PINS",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "ANET",
     "COIN",
     "CRWD",
     "DASH",
     "DBX",
     "DOCU",
     "EXPE",
     "LYFT",
     "MTCH",
     "OKTA",
     "PANW",
     "SNAP",
     "SOFI",
     "SPOT",
     "TRIP",
     "TWLO",
     "UBER",
     "WDAY",
     "XYZ",
     "YELP",
     "ZG",
     "ZM"
    ],
    "filed": "2024-04-10",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.4085,
     "fundamentals cosine": 0.3719,
     "popularity prior": 0.06362,
     "size and growth": 0.3571,
     "text cosine": 0.6489,
     "text lsa cosine": 0.5326
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1506293/000150629324000055/0001506293-24-000055-index.htm",
    "ranked": {
     "encoder": [
      "YELP",
      "NYT",
      "DBX",
      "NXST",
      "VEEV",
      "ZM",
      "TTD",
      "ROKU",
      "CHWY",
      "GWRE"
     ],
     "fundamentals cosine": [
      "SNAP",
      "ROKU",
      "NET",
      "FIVN",
      "VEEV",
      "YELP",
      "TWLO",
      "ESTC",
      "GWRE",
      "SNOW"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "TXN",
      "NTAP",
      "ADSK"
     ],
     "text cosine": [
      "SNAP",
      "MTCH",
      "TRIP",
      "ZM",
      "DBX",
      "AKAM",
      "BKNG",
      "DLB",
      "NOW",
      "ETSY"
     ]
    },
    "ticker": "PINS",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "ANET",
     "COIN",
     "CRWD",
     "DASH",
     "DBX",
     "DOCU",
     "ETSY",
     "EXPE",
     "MTCH",
     "OKTA",
     "PANW",
     "RBLX",
     "SNAP",
     "SOFI",
     "SPOT",
     "TRIP",
     "TTD",
     "TWLO",
     "UBER",
     "WDAY",
     "XYZ",
     "YELP",
     "ZG",
     "ZM"
    ],
    "filed": "2025-04-09",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.8454,
     "fundamentals cosine": 0.5153,
     "popularity prior": 0.2201,
     "size and growth": 0.0,
     "text cosine": 0.6471,
     "text lsa cosine": 0.6333
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1506293/000150629325000084/0001506293-25-000084-index.htm",
    "ranked": {
     "encoder": [
      "SNAP",
      "YELP",
      "ZG",
      "ZM",
      "ROKU",
      "TWLO",
      "RBLX",
      "PATH",
      "MTCH",
      "DASH"
     ],
     "fundamentals cosine": [
      "DDOG",
      "DASH",
      "PLTR",
      "WDAY",
      "NTNX",
      "SNAP",
      "YELP",
      "MPWR",
      "ZM",
      "TWLO"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "NTAP"
     ],
     "text cosine": [
      "RBLX",
      "ADBE",
      "YELP",
      "SNAP",
      "MTCH",
      "APP",
      "DBX",
      "AKAM",
      "PLTK",
      "ZM"
     ]
    },
    "ticker": "PINS",
    "warm": true
   },
   {
    "disclosed": [
     "ABNB",
     "APP",
     "CART",
     "COIN",
     "DASH",
     "ETSY",
     "EXPE",
     "MTCH",
     "RBLX",
     "RDDT",
     "ROKU",
     "SHOP",
     "SNAP",
     "SOFI",
     "SPOT",
     "TTD",
     "XYZ",
     "ZG",
     "ZM"
    ],
    "filed": "2026-04-08",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.4608,
     "fundamentals cosine": 0.2436,
     "popularity prior": 0.0,
     "size and growth": 0.3679,
     "text cosine": 0.312,
     "text lsa cosine": 0.3706
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1506293/000150629326000058/0001506293-26-000058-index.htm",
    "ranked": {
     "encoder": [
      "YELP",
      "MTCH",
      "TRIP",
      "ZG",
      "ETSY",
      "ZM",
      "ANET",
      "GTM",
      "DBX",
      "APP"
     ],
     "fundamentals cosine": [
      "MPWR",
      "TWLO",
      "VEEV",
      "ZM",
      "ZG",
      "GWRE",
      "FIVN",
      "PATH",
      "DDOG",
      "SHOP"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "META",
      "RBLX",
      "ADBE",
      "APP",
      "YELP",
      "MTCH",
      "ESTC",
      "GTM",
      "NFLX",
      "DBX"
     ]
    },
    "ticker": "PINS",
    "warm": true
   },
   {
    "disclosed": [
     "APP",
     "DKNG",
     "INTR",
     "LNWO",
     "MTCH",
     "PINS",
     "ROKU",
     "TTWO",
     "XPER",
     "ZD"
    ],
    "filed": "2023-04-27",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.3392,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.4078,
     "text lsa cosine": 0.5531
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1828016/000182801623000015/0001828016-23-000015-index.htm",
    "ranked": {
     "encoder": [
      "PINS",
      "ADBE",
      "NYT",
      "BR",
      "FIS",
      "NXST",
      "G",
      "EXLS",
      "FISV",
      "DBX"
     ],
     "fundamentals cosine": [
      "FICO",
      "EPAM",
      "G",
      "DLB",
      "TER",
      "EXLS",
      "QRVO",
      "TDC",
      "EEFT",
      "CTSH"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "U",
      "FISV",
      "TTWO",
      "FIS",
      "APP",
      "VRSN",
      "DBX",
      "ROKU",
      "NYT",
      "AKAM"
     ]
    },
    "ticker": "PLTK",
    "warm": false
   },
   {
    "disclosed": [
     "APP",
     "DKNG",
     "INTR",
     "LNWO",
     "MTCH",
     "PINS",
     "ROKU",
     "TTWO",
     "XPER",
     "ZD"
    ],
    "filed": "2025-04-25",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.7598,
     "fundamentals cosine": 0.3904,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.3814,
     "text lsa cosine": 0.2913
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1828016/000182801625000018/0001828016-25-000018-index.htm",
    "ranked": {
     "encoder": [
      "MTCH",
      "NYT",
      "TRIP",
      "DBX",
      "YELP",
      "ROKU",
      "OUT",
      "TOST",
      "APP",
      "PINS"
     ],
     "fundamentals cosine": [
      "MTCH",
      "KEYS",
      "TER",
      "EPAM",
      "CIEN",
      "YELP",
      "NYT",
      "TDC",
      "DLB",
      "DXC"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "RBLX",
      "U",
      "NFLX",
      "ADBE",
      "APP",
      "BKNG",
      "VRSN",
      "ABNB",
      "PINS",
      "MTCH"
     ]
    },
    "ticker": "PLTK",
    "warm": true
   },
   {
    "disclosed": [
     "BALY",
     "BMBL",
     "DKNG",
     "FUBO",
     "HAS",
     "INTR",
     "LNWO",
     "MTCH",
     "ROKU",
     "RSI",
     "TBLA",
     "TTWO",
     "YELP",
     "ZD"
    ],
    "filed": "2026-04-29",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.8855,
     "fundamentals cosine": 0.4693,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.1564,
     "text lsa cosine": 0.0
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1828016/000182801626000024/0001828016-26-000024-index.htm",
    "ranked": {
     "encoder": [
      "ROKU",
      "NXST",
      "MTCH",
      "DBD",
      "YELP",
      "ETSY",
      "OMC",
      "BR",
      "JKHY",
      "PAYC"
     ],
     "fundamentals cosine": [
      "MTCH",
      "OUT",
      "TRIP",
      "TER",
      "NYT",
      "BR",
      "EEFT",
      "ACIW",
      "DXC",
      "JKHY"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "U",
      "RBLX",
      "NFLX",
      "ADBE",
      "VRSN",
      "TXN",
      "MTCH",
      "ZM",
      "PINS",
      "NYT"
     ]
    },
    "ticker": "PLTK",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "CRWD",
     "DDOG",
     "DOCU",
     "FTNT",
     "HUBS",
     "MDB",
     "NET",
     "OKTA",
     "PANW",
     "PATH",
     "PAYC",
     "SNOW",
     "TTD",
     "TWLO",
     "U",
     "WDAY",
     "ZS"
    ],
    "filed": "2024-04-26",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.0,
     "fundamentals cosine": 0.4986,
     "popularity prior": 0.06362,
     "size and growth": 0.2685,
     "text cosine": 0.2279,
     "text lsa cosine": 0.1447
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1321655/000132165524000059/0001321655-24-000059-index.htm",
    "ranked": {
     "encoder": [
      "TRMB",
      "DT",
      "NTAP",
      "DBX",
      "XYZ",
      "YELP",
      "LUMN",
      "CSGP",
      "CVLT",
      "SMCI"
     ],
     "fundamentals cosine": [
      "DOCU",
      "WDAY",
      "CVLT",
      "AMD",
      "VEEV",
      "ZM",
      "TTD",
      "XYZ",
      "PATH",
      "NOW"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "TXN",
      "NTAP",
      "ADSK"
     ],
     "text cosine": [
      "TOST",
      "TDC",
      "MSFT",
      "COIN",
      "WDAY",
      "OTEX",
      "NET",
      "SNOW",
      "ZBRA",
      "EXLS"
     ]
    },
    "ticker": "PLTR",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "CRWD",
     "DDOG",
     "DOCU",
     "FTNT",
     "HUBS",
     "MDB",
     "NET",
     "OKTA",
     "PANW",
     "PATH",
     "PAYC",
     "SNOW",
     "TTD",
     "TWLO",
     "U",
     "WDAY",
     "ZS"
    ],
    "filed": "2025-04-25",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.63,
     "fundamentals cosine": 0.3031,
     "popularity prior": 0.2935,
     "size and growth": 0.3854,
     "text cosine": 0.2711,
     "text lsa cosine": 0.2083
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1321655/000132165525000057/0001321655-25-000057-index.htm",
    "ranked": {
     "encoder": [
      "NET",
      "ZS",
      "DDOG",
      "CRWD",
      "NTNX",
      "DT",
      "ESTC",
      "RNG",
      "OKTA",
      "ZM"
     ],
     "fundamentals cosine": [
      "ZM",
      "TWLO",
      "VEEV",
      "NET",
      "MPWR",
      "GWRE",
      "ZG",
      "PATH",
      "PINS",
      "FIVN"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "TDC",
      "OTEX",
      "CRWD",
      "PANW",
      "NTNX",
      "ORCL",
      "ESTC",
      "EXLS",
      "WDAY",
      "AVGO"
     ]
    },
    "ticker": "PLTR",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "CRWD",
     "DDOG",
     "DOCU",
     "FTNT",
     "HUBS",
     "MDB",
     "NET",
     "OKTA",
     "PANW",
     "PATH",
     "PAYC",
     "SNOW",
     "TTD",
     "TWLO",
     "U",
     "WDAY",
     "ZS"
    ],
    "filed": "2026-04-24",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.7184,
     "fundamentals cosine": 0.06362,
     "popularity prior": 0.4912,
     "size and growth": 0.137,
     "text cosine": 0.2141,
     "text lsa cosine": 0.224
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1321655/000132165526000019/0001321655-26-000019-index.htm",
    "ranked": {
     "encoder": [
      "NET",
      "SNOW",
      "ZS",
      "CRWD",
      "PATH",
      "NTNX",
      "ESTC",
      "TTD",
      "VEEV",
      "FIVN"
     ],
     "fundamentals cosine": [
      "VEEV",
      "CVLT",
      "ANET",
      "CDNS",
      "ZM",
      "LRCX",
      "QLYS",
      "GWRE",
      "NTAP",
      "TTD"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "ESTC",
      "TDC",
      "NTNX",
      "NOW",
      "EXLS",
      "SNOW",
      "OTEX",
      "WDAY",
      "DOCU",
      "TRMB"
     ]
    },
    "ticker": "PLTR",
    "warm": true
   },
   {
    "disclosed": [
     "AMT",
     "CCI",
     "CPT",
     "DLR",
     "DOC",
     "EQIX",
     "ESS",
     "EXR",
     "IRM",
     "OUT",
     "PLD",
     "PSA",
     "UNIT",
     "VSAT",
     "VTR",
     "WELL"
    ],
    "filed": "2023-04-12",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.791,
     "fundamentals cosine": 0.6422,
     "popularity prior": 0.0,
     "size and growth": 0.1834,
     "text cosine": 0.359,
     "text lsa cosine": 0.359
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1034054/000119312523099284/0001193125-23-099284-index.htm",
    "ranked": {
     "encoder": [
      "ESS",
      "IRM",
      "EXR",
      "VSAT",
      "AMT",
      "PLD",
      "SPG",
      "ORA",
      "NEE",
      "CCI"
     ],
     "fundamentals cosine": [
      "AMT",
      "CCI",
      "ESS",
      "EXR",
      "PH",
      "IRM",
      "COIN",
      "PCTY",
      "U",
      "INTU"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "AMT",
      "CCI",
      "TMUS",
      "CSGP",
      "SWKS",
      "QRVO",
      "ORA",
      "FIS",
      "TXN",
      "CHTR"
     ]
    },
    "ticker": "SBAC",
    "warm": true
   },
   {
    "disclosed": [
     "AMT",
     "AWX",
     "CCI",
     "CPT",
     "DLR",
     "DOC",
     "EQIX",
     "ESS",
     "EXR",
     "IRM",
     "OUT",
     "PLD",
     "PSA",
     "UNIT",
     "VSAT",
     "VTR",
     "WELL"
    ],
    "filed": "2024-04-12",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.7827,
     "fundamentals cosine": 0.4537,
     "popularity prior": 0.0,
     "size and growth": 0.07336,
     "text cosine": 0.4323,
     "text lsa cosine": 0.359
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1034054/000119312524094748/0001193125-24-094748-index.htm",
    "ranked": {
     "encoder": [
      "PLD",
      "SPG",
      "EXR",
      "IRM",
      "VSAT",
      "GTLL",
      "DLR",
      "OUT",
      "AWX",
      "AMT"
     ],
     "fundamentals cosine": [
      "CCI",
      "ESS",
      "PATH",
      "AMT",
      "OKTA",
      "ETSY",
      "GTLL",
      "NTNX",
      "ZS",
      "WEX"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "TXN",
      "NTAP",
      "ADSK"
     ],
     "text cosine": [
      "AMT",
      "CCI",
      "TMUS",
      "PTC",
      "QRVO",
      "ROP",
      "OUT",
      "FIS",
      "TXN",
      "SWKS"
     ]
    },
    "ticker": "SBAC",
    "warm": true
   },
   {
    "disclosed": [
     "AMT",
     "AWX",
     "CCI",
     "CPT",
     "DLR",
     "DOC",
     "EQIX",
     "ESS",
     "EXR",
     "IRM",
     "O",
     "OUT",
     "PLD",
     "PSA",
     "UNIT",
     "VSAT",
     "VTR",
     "WELL"
    ],
    "filed": "2025-04-07",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.7968,
     "fundamentals cosine": 0.6422,
     "popularity prior": 0.0,
     "size and growth": 0.1389,
     "text cosine": 0.4374,
     "text lsa cosine": 0.359
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1034054/000119312525074669/0001193125-25-074669-index.htm",
    "ranked": {
     "encoder": [
      "AMT",
      "CCI",
      "ESS",
      "OUT",
      "EXR",
      "PLD",
      "SPG",
      "VSAT",
      "LYFT",
      "ORA"
     ],
     "fundamentals cosine": [
      "CCI",
      "AMT",
      "ESS",
      "OUT",
      "GTLL",
      "EXR",
      "COIN",
      "MU",
      "LUMN",
      "APP"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "NTAP"
     ],
     "text cosine": [
      "AMT",
      "CCI",
      "TMUS",
      "VZ",
      "LUMN",
      "OUT",
      "TXN",
      "ADI",
      "ROP",
      "LBTYA"
     ]
    },
    "ticker": "SBAC",
    "warm": true
   },
   {
    "disclosed": [
     "AMT",
     "AWX",
     "CCI",
     "CPT",
     "DLR",
     "DOC",
     "EQIX",
     "ESS",
     "EXR",
     "IRM",
     "O",
     "OUT",
     "PLD",
     "PSA",
     "UNIT",
     "VSAT",
     "VTR",
     "WELL"
    ],
    "filed": "2026-04-09",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6969,
     "fundamentals cosine": 0.5638,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.4284,
     "text lsa cosine": 0.4252
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1034054/000119312526149656/0001193125-26-149656-index.htm",
    "ranked": {
     "encoder": [
      "ESS",
      "EXR",
      "CCI",
      "SPG",
      "AMT",
      "ADBE",
      "VSAT",
      "EQIX",
      "ORA",
      "NEE"
     ],
     "fundamentals cosine": [
      "ESS",
      "AMT",
      "CCI",
      "EXR",
      "GEN",
      "PAYC",
      "DLB",
      "ADSK",
      "GTM",
      "PTC"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "AMT",
      "CCI",
      "LBTYA",
      "CIEN",
      "TMUS",
      "VZ",
      "TXN",
      "OUT",
      "LUMN",
      "CTSH"
     ]
    },
    "ticker": "SBAC",
    "warm": true
   },
   {
    "disclosed": [
     "BHE",
     "CIEN",
     "DBD",
     "EXTR",
     "FFIV",
     "LITE",
     "NTAP",
     "NTGR",
     "PLXS",
     "TDC",
     "TTMI",
     "VSAT",
     "VSH"
    ],
    "filed": "2023-04-14",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.0,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.1312,
     "size and growth": 0.0,
     "text cosine": 0.214,
     "text lsa cosine": 0.214
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1375365/000137536523000024/0001375365-23-000024-index.htm",
    "ranked": {
     "encoder": [
      "ESTC",
      "OKTA",
      "ORCL",
      "SNAP",
      "HPQ",
      "NTNX",
      "JBL",
      "WDC",
      "PLTR",
      "CSCO"
     ],
     "fundamentals cosine": [
      "ESTC",
      "OKTA",
      "XYZ",
      "TTWO",
      "MPWR",
      "SNAP",
      "EXLS",
      "EPAM",
      "NYT",
      "JBL"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "AVGO",
      "NTAP",
      "MPWR",
      "MU",
      "ON",
      "STX",
      "ADI",
      "NVDA",
      "WDC",
      "NTNX"
     ]
    },
    "ticker": "SMCI",
    "warm": false
   },
   {
    "disclosed": [
     "BHE",
     "CIEN",
     "DBD",
     "EXTR",
     "FFIV",
     "LITE",
     "NTAP",
     "NTGR",
     "PLXS",
     "TDC",
     "TTMI",
     "VSAT",
     "VSH"
    ],
    "filed": "2023-12-08",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.0,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.1312,
     "size and growth": 0.0,
     "text cosine": 0.214,
     "text lsa cosine": 0.214
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1375365/000137536523000046/0001375365-23-000046-index.htm",
    "ranked": {
     "encoder": [
      "ESTC",
      "OKTA",
      "ORCL",
      "SNAP",
      "HPQ",
      "NTNX",
      "JBL",
      "WDC",
      "PLTR",
      "CSCO"
     ],
     "fundamentals cosine": [
      "ESTC",
      "OKTA",
      "XYZ",
      "TTWO",
      "MPWR",
      "SNAP",
      "EXLS",
      "EPAM",
      "NYT",
      "JBL"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "AVGO",
      "NTAP",
      "MPWR",
      "MU",
      "ON",
      "STX",
      "ADI",
      "NVDA",
      "WDC",
      "NTNX"
     ]
    },
    "ticker": "SMCI",
    "warm": false
   },
   {
    "disclosed": [
     "AKAM",
     "CIEN",
     "GEN",
     "KEYS",
     "MCHP",
     "MRVL",
     "NTAP",
     "ON",
     "STX",
     "TDY",
     "TOST",
     "TRMB",
     "ZBRA"
    ],
    "filed": "2025-04-24",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.1799,
     "fundamentals cosine": 0.1389,
     "popularity prior": 0.08514,
     "size and growth": 0.0,
     "text cosine": 0.3786,
     "text lsa cosine": 0.2048
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1375365/000137536525000009/0001375365-25-000009-index.htm",
    "ranked": {
     "encoder": [
      "ANET",
      "VSAT",
      "NTNX",
      "NTAP",
      "CIEN",
      "NVDA",
      "FTNT",
      "IRM",
      "TDC",
      "OTEX"
     ],
     "fundamentals cosine": [
      "NVDA",
      "TOST",
      "UBER",
      "EXLS",
      "XYZ",
      "ANET",
      "FSLR",
      "APP",
      "VSAT",
      "LYV"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "MCHP",
      "AVGO",
      "NTNX",
      "HPQ",
      "NTAP",
      "ORCL",
      "STX",
      "ADI",
      "NVDA",
      "MU"
     ]
    },
    "ticker": "SMCI",
    "warm": true
   },
   {
    "disclosed": [
     "CDW",
     "GLW",
     "HPE",
     "HPQ",
     "JBL",
     "MCHP",
     "MU",
     "NTAP",
     "ON",
     "SANM",
     "STX"
    ],
    "filed": "2026-03-03",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.2188,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.1922,
     "text lsa cosine": 0.2191
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1375365/000137536526000008/0001375365-26-000008-index.htm",
    "ranked": {
     "encoder": [
      "NVDA",
      "WDC",
      "NTAP",
      "MU",
      "NTNX",
      "CVLT",
      "NOW",
      "AVGO",
      "QCOM",
      "SNAP"
     ],
     "fundamentals cosine": [
      "NVDA",
      "COIN",
      "TOST",
      "DASH",
      "EXLS",
      "WDC",
      "XYZ",
      "ROKU",
      "FSLR",
      "UBER"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "AVGO",
      "WDC",
      "NTNX",
      "MCHP",
      "STX",
      "CIEN",
      "ADI",
      "ORCL",
      "DELL",
      "SNPS"
     ]
    },
    "ticker": "SMCI",
    "warm": true
   },
   {
    "disclosed": [
     "CRWD",
     "DDOG",
     "DOCU",
     "ESTC",
     "MDB",
     "NET",
     "NOW",
     "OKTA",
     "PLTR",
     "TTD",
     "TWLO",
     "XYZ",
     "ZM",
     "ZS"
    ],
    "filed": "2023-05-25",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.3933,
     "fundamentals cosine": 0.6621,
     "popularity prior": 0.0,
     "size and growth": 0.2154,
     "text cosine": 0.4697,
     "text lsa cosine": 0.2895
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1640147/000164014723000082/0001640147-23-000082-index.htm",
    "ranked": {
     "encoder": [
      "ZS",
      "ON",
      "PATH",
      "CRWD",
      "AMD",
      "NET",
      "LYFT",
      "FTNT",
      "PCTY",
      "ADI"
     ],
     "fundamentals cosine": [
      "ZS",
      "NET",
      "PATH",
      "U",
      "CRWD",
      "PLTR",
      "TWLO",
      "FIVN",
      "DOCU",
      "NTNX"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "NTNX",
      "ZS",
      "ESTC",
      "NTAP",
      "OKTA",
      "CVLT",
      "STX",
      "NET",
      "ZM",
      "OTEX"
     ]
    },
    "ticker": "SNOW",
    "warm": false
   },
   {
    "disclosed": [
     "CRWD",
     "DDOG",
     "DOCU",
     "MDB",
     "NET",
     "NOW",
     "OKTA",
     "PANW",
     "PATH",
     "PLTR",
     "TWLO",
     "WDAY",
     "XYZ",
     "ZM",
     "ZS"
    ],
    "filed": "2024-05-22",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.6563,
     "fundamentals cosine": 0.7273,
     "popularity prior": 0.0,
     "size and growth": 0.3785,
     "text cosine": 0.4331,
     "text lsa cosine": 0.1732
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1640147/000164014724000123/0001640147-24-000123-index.htm",
    "ranked": {
     "encoder": [
      "NOW",
      "AKAM",
      "ESTC",
      "DT",
      "OKTA",
      "NET",
      "ZS",
      "PATH",
      "TWLO",
      "CRWD"
     ],
     "fundamentals cosine": [
      "OKTA",
      "ZS",
      "NET",
      "CRWD",
      "PATH",
      "NOW",
      "ESTC",
      "FIVN",
      "U",
      "NTNX"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "TXN",
      "NTAP",
      "ADSK"
     ],
     "text cosine": [
      "NTNX",
      "ZS",
      "ORCL",
      "ESTC",
      "ZM",
      "STX",
      "OKTA",
      "NET",
      "PANW",
      "NTAP"
     ]
    },
    "ticker": "SNOW",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "ADSK",
     "CRM",
     "CRWD",
     "DDOG",
     "FTNT",
     "HUBS",
     "IOT",
     "MDB",
     "NET",
     "NOW",
     "PANW",
     "PLTR",
     "TEAM",
     "VEEV",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2026-05-18",
    "fiscal_year": 2026,
    "ndcg": {
     "encoder": 0.7632,
     "fundamentals cosine": 0.702,
     "popularity prior": 0.5638,
     "size and growth": 0.3684,
     "text cosine": 0.3169,
     "text lsa cosine": 0.2533
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1640147/000164014726000019/0001640147-26-000019-index.htm",
    "ranked": {
     "encoder": [
      "CRWD",
      "PLTR",
      "NET",
      "TTD",
      "TEAM",
      "SNAP",
      "WDAY",
      "NOW",
      "ZS",
      "DOCU"
     ],
     "fundamentals cosine": [
      "TEAM",
      "CRWD",
      "ZS",
      "ESTC",
      "NET",
      "IOT",
      "RBLX",
      "NOW",
      "DOCU",
      "U"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "NTNX",
      "STX",
      "ESTC",
      "IOT",
      "PLTR",
      "OKTA",
      "DDOG",
      "TDC",
      "OTEX",
      "ZS"
     ]
    },
    "ticker": "SNOW",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "ADSK",
     "AKAM",
     "CDNS",
     "FTNT",
     "INTU",
     "KEYS",
     "KLAC",
     "MCHP",
     "MRVL",
     "NOW",
     "NTAP",
     "OTEX",
     "PANW",
     "WDAY"
    ],
    "filed": "2024-02-16",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.4346,
     "fundamentals cosine": 0.3636,
     "popularity prior": 0.4736,
     "size and growth": 0.2426,
     "text cosine": 0.224,
     "text lsa cosine": 0.4734
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/883241/000088324124000006/0000883241-24-000006-index.htm",
    "ranked": {
     "encoder": [
      "TDC",
      "PTC",
      "AKAM",
      "CDNS",
      "KEYS",
      "ADSK",
      "FFIV",
      "TRMB",
      "MRVL",
      "PATH"
     ],
     "fundamentals cosine": [
      "DBX",
      "ADSK",
      "PTC",
      "FFIV",
      "NOW",
      "DT",
      "MRVL",
      "TRMB",
      "INTU",
      "ADBE"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "TXN",
      "NTAP",
      "ADSK"
     ],
     "text cosine": [
      "CSCO",
      "ADSK",
      "AMAT",
      "PH",
      "MRVL",
      "FFIV",
      "ADBE",
      "VRSN",
      "AVGO",
      "T"
     ]
    },
    "ticker": "SNPS",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "ADSK",
     "AKAM",
     "CDNS",
     "CRWD",
     "FTNT",
     "INTU",
     "KEYS",
     "KLAC",
     "MCHP",
     "MRVL",
     "NOW",
     "NTAP",
     "OTEX",
     "PANW",
     "WDAY"
    ],
    "filed": "2025-02-14",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.6212,
     "fundamentals cosine": 0.3052,
     "popularity prior": 0.6399,
     "size and growth": 0.4199,
     "text cosine": 0.343,
     "text lsa cosine": 0.4331
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/883241/000088324125000008/0000883241-25-000008-index.htm",
    "ranked": {
     "encoder": [
      "FTNT",
      "FFIV",
      "PTC",
      "CDNS",
      "NTAP",
      "PANW",
      "ADSK",
      "KEYS",
      "CVLT",
      "TDC"
     ],
     "fundamentals cosine": [
      "ADSK",
      "AMD",
      "DLB",
      "PTC",
      "CDNS",
      "GWRE",
      "ESTC",
      "DOCU",
      "TRMB",
      "FFIV"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "NTAP"
     ],
     "text cosine": [
      "AMAT",
      "MPWR",
      "MRVL",
      "AVGO",
      "ADSK",
      "ADI",
      "NXPI",
      "KEYS",
      "CSCO",
      "ANET"
     ]
    },
    "ticker": "SNPS",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "ADI",
     "ADSK",
     "AKAM",
     "CDNS",
     "CRWD",
     "FTNT",
     "INTU",
     "KEYS",
     "KLAC",
     "MCHP",
     "MRVL",
     "NOW",
     "NTAP",
     "OTEX",
     "PANW",
     "WDAY"
    ],
    "filed": "2026-02-19",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.5469,
     "fundamentals cosine": 0.3273,
     "popularity prior": 0.6988,
     "size and growth": 0.1834,
     "text cosine": 0.3169,
     "text lsa cosine": 0.11
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/883241/000088324126000007/0000883241-26-000007-index.htm",
    "ranked": {
     "encoder": [
      "PTC",
      "CDNS",
      "FTNT",
      "NTAP",
      "MPWR",
      "ANET",
      "PANW",
      "CVLT",
      "WDAY",
      "KEYS"
     ],
     "fundamentals cosine": [
      "DT",
      "ADSK",
      "NOW",
      "NET",
      "U",
      "PANW",
      "CRM",
      "TRMB",
      "CSCO",
      "OKTA"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "NVDA",
      "TXN",
      "WDAY",
      "AVGO"
     ],
     "text cosine": [
      "AMAT",
      "AVGO",
      "MPWR",
      "ADSK",
      "MCHP",
      "SMCI",
      "KEYS",
      "DXC",
      "NXPI",
      "ADI"
     ]
    },
    "ticker": "SNPS",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMAT",
     "AMD",
     "FLEX",
     "GLW",
     "HPE",
     "KEYS",
     "KLAC",
     "LRCX",
     "MCHP",
     "MSI",
     "MU",
     "NTAP",
     "NXPI",
     "WDC",
     "ZBRA"
    ],
    "filed": "2023-09-05",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.7097,
     "fundamentals cosine": 0.2248,
     "popularity prior": 0.5233,
     "size and growth": 0.06943,
     "text cosine": 0.4912,
     "text lsa cosine": 0.4
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1137789/000113778923000062/0001137789-23-000062-index.htm",
    "ranked": {
     "encoder": [
      "WDC",
      "JBL",
      "MU",
      "AMAT",
      "HPQ",
      "MSI",
      "GLW",
      "ZBRA",
      "DOV",
      "NTAP"
     ],
     "fundamentals cosine": [
      "HPQ",
      "CTSH",
      "DXC",
      "JBL",
      "FLEX",
      "NYT",
      "ZBRA",
      "G",
      "WDC",
      "TEL"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "WDC",
      "SNOW",
      "NTAP",
      "MU",
      "SMCI",
      "CVLT",
      "ESTC",
      "ON",
      "LRCX",
      "MPWR"
     ]
    },
    "ticker": "STX",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMAT",
     "FLEX",
     "GLW",
     "HPE",
     "KEYS",
     "KLAC",
     "LRCX",
     "MCHP",
     "MSI",
     "MU",
     "NTAP",
     "NXPI",
     "SWKS",
     "WDC",
     "ZBRA"
    ],
    "filed": "2024-09-03",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.577,
     "fundamentals cosine": 0.2583,
     "popularity prior": 0.06625,
     "size and growth": 0.3281,
     "text cosine": 0.4695,
     "text lsa cosine": 0.5174
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1137789/000113778924000085/0001137789-24-000085-index.htm",
    "ranked": {
     "encoder": [
      "WDC",
      "MU",
      "DXC",
      "HPQ",
      "JBL",
      "LRCX",
      "GLW",
      "TER",
      "AMAT",
      "QCOM"
     ],
     "fundamentals cosine": [
      "DXC",
      "QRVO",
      "LUMN",
      "MU",
      "WDC",
      "SWKS",
      "MTCH",
      "QCOM",
      "TDC",
      "A"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "AMD",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "WDC",
      "SMCI",
      "SNOW",
      "MU",
      "LRCX",
      "CVLT",
      "ANET",
      "HPE",
      "NTNX",
      "MPWR"
     ]
    },
    "ticker": "STX",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMAT",
     "FLEX",
     "GLW",
     "KEYS",
     "KLAC",
     "LRCX",
     "MCHP",
     "MSI",
     "MU",
     "NTAP",
     "NXPI",
     "SWKS",
     "WDC",
     "ZBRA"
    ],
    "filed": "2025-09-09",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6086,
     "fundamentals cosine": 0.06625,
     "popularity prior": 0.0784,
     "size and growth": 0.1389,
     "text cosine": 0.5984,
     "text lsa cosine": 0.5894
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1137789/000113778925000211/0001137789-25-000211-index.htm",
    "ranked": {
     "encoder": [
      "MU",
      "WDC",
      "ZBRA",
      "QRVO",
      "TER",
      "CVLT",
      "FLEX",
      "TDC",
      "GLW",
      "PTC"
     ],
     "fundamentals cosine": [
      "HPQ",
      "TER",
      "DXC",
      "CTSH",
      "ACIW",
      "A",
      "NYT",
      "QCOM",
      "ZBRA",
      "NXST"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "WDC",
      "NTAP",
      "SMCI",
      "MU",
      "AVGO",
      "MCHP",
      "CIEN",
      "NTNX",
      "LRCX",
      "ESTC"
     ]
    },
    "ticker": "STX",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "FLEX",
     "GLW",
     "KEYS",
     "KLAC",
     "LRCX",
     "MCHP",
     "MSI",
     "MU",
     "NTAP",
     "NXPI",
     "ON",
     "SWKS",
     "WDC",
     "ZBRA"
    ],
    "filed": "2026-09-08",
    "fiscal_year": 2026,
    "ndcg": {
     "encoder": 0.662,
     "fundamentals cosine": 0.1584,
     "popularity prior": 0.0,
     "size and growth": 0.06943,
     "text cosine": 0.4545,
     "text lsa cosine": 0.359
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1137789/000113778926000207/0001137789-26-000207-index.htm",
    "ranked": {
     "encoder": [
      "LRCX",
      "WDC",
      "AMD",
      "GLW",
      "QCOM",
      "MU",
      "BSX",
      "HPE",
      "ZBRA",
      "FLEX"
     ],
     "fundamentals cosine": [
      "JBL",
      "EPAM",
      "NFLX",
      "LRCX",
      "HPQ",
      "FICO",
      "CTSH",
      "DELL",
      "BR",
      "FLEX"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "WDC",
      "SNOW",
      "SMCI",
      "NTAP",
      "NTNX",
      "CIEN",
      "MU",
      "PANW",
      "MCHP",
      "AVGO"
     ]
    },
    "ticker": "STX",
    "warm": true
   },
   {
    "disclosed": [
     "AAPL",
     "BA",
     "CMCSA",
     "CSCO",
     "CVX",
     "DIS",
     "FOXA",
     "GE",
     "GOOGL",
     "INTC",
     "MSFT",
     "NFLX",
     "ORCL",
     "TMUS",
     "WMT"
    ],
    "filed": "2024-04-04",
    "fiscal_year": 2021,
    "ndcg": {
     "encoder": 0.07946,
     "fundamentals cosine": 0.5187,
     "popularity prior": 0.0,
     "size and growth": 0.8694,
     "text cosine": 0.08671,
     "text lsa cosine": 0.08671
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/732717/000119312524087253/0001193125-24-087253-index.htm",
    "ranked": {
     "encoder": [
      "PH",
      "INTU",
      "ROP",
      "DOV",
      "ADBE",
      "AVGO",
      "GLW",
      "ADSK",
      "PG",
      "MSFT"
     ],
     "fundamentals cosine": [
      "DIS",
      "LUMN",
      "TMUS",
      "CHTR",
      "CMCSA",
      "MU",
      "FIS",
      "AMZN",
      "PG",
      "HPE"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "TXN",
      "NTAP",
      "ADSK"
     ],
     "text cosine": [
      "VRSN",
      "PH",
      "MRVL",
      "EXR",
      "FICO",
      "PG",
      "FFIV",
      "CSCO",
      "ADSK",
      "LRCX"
     ]
    },
    "ticker": "T",
    "warm": false
   },
   {
    "disclosed": [
     "AAPL",
     "BA",
     "CMCSA",
     "CRM",
     "CSCO",
     "DIS",
     "GE",
     "GM",
     "GOOGL",
     "INTC",
     "MSFT",
     "NFLX",
     "ORCL",
     "TMUS",
     "WMT"
    ],
    "filed": "2025-04-04",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.3085,
     "fundamentals cosine": 0.4125,
     "popularity prior": 0.0,
     "size and growth": 0.5509,
     "text cosine": 0.07614,
     "text lsa cosine": 0.0901
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/732717/000119312525073402/0001193125-25-073402-index.htm",
    "ranked": {
     "encoder": [
      "PH",
      "VZ",
      "DIS",
      "NFLX",
      "PG",
      "AMZN",
      "ACN",
      "PYPL",
      "CHTR",
      "TMUS"
     ],
     "fundamentals cosine": [
      "DIS",
      "TMUS",
      "VZ",
      "CHTR",
      "NEE",
      "PG",
      "FISV",
      "PYPL",
      "AMZN",
      "HPE"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "NTAP"
     ],
     "text cosine": [
      "VRSN",
      "MRVL",
      "PH",
      "EXR",
      "FICO",
      "SWKS",
      "PG",
      "FFIV",
      "CSCO",
      "LRCX"
     ]
    },
    "ticker": "T",
    "warm": false
   },
   {
    "disclosed": [
     "AAPL",
     "BA",
     "CMCSA",
     "CRM",
     "CSCO",
     "DIS",
     "GE",
     "GM",
     "GOOGL",
     "INTC",
     "MSFT",
     "NFLX",
     "ORCL",
     "TMUS",
     "WMT"
    ],
    "filed": "2026-03-23",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.6659,
     "fundamentals cosine": 0.3567,
     "popularity prior": 0.0,
     "size and growth": 0.5728,
     "text cosine": 0.07415,
     "text lsa cosine": 0.07076
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/732717/000119312526119888/0001193125-26-119888-index.htm",
    "ranked": {
     "encoder": [
      "CMCSA",
      "VZ",
      "TMUS",
      "CHTR",
      "DIS",
      "AAPL",
      "LUMN",
      "OMC",
      "MSFT",
      "NFLX"
     ],
     "fundamentals cosine": [
      "VZ",
      "DIS",
      "CMCSA",
      "CHTR",
      "TMUS",
      "FISV",
      "PG",
      "NEE",
      "PYPL",
      "AMZN"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "VRSN",
      "PH",
      "MRVL",
      "FICO",
      "EXR",
      "SWKS",
      "PG",
      "CSCO",
      "LRCX",
      "ADSK"
     ]
    },
    "ticker": "T",
    "warm": true
   },
   {
    "disclosed": [
     "CHTR",
     "CMCSA",
     "CSCO",
     "DIS",
     "IBM",
     "INTC",
     "LBTYA",
     "LUMN",
     "MSFT",
     "ORCL",
     "QCOM",
     "T"
    ],
    "filed": "2023-04-28",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.1959,
     "fundamentals cosine": 0.3875,
     "popularity prior": 0.0,
     "size and growth": 0.6162,
     "text cosine": 0.4233,
     "text lsa cosine": 0.3833
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1283699/000119312523126842/0001193125-23-126842-index.htm",
    "ranked": {
     "encoder": [
      "AMZN",
      "AAPL",
      "CHTR",
      "FISV",
      "CTSH",
      "G",
      "LUMN",
      "DXC",
      "XYZ",
      "MA"
     ],
     "fundamentals cosine": [
      "CMCSA",
      "PYPL",
      "GPN",
      "FISV",
      "FIS",
      "AMZN",
      "DIS",
      "CHTR",
      "PG",
      "GLW"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "CHTR",
      "SBAC",
      "LUMN",
      "SNOW",
      "CHWY",
      "PATH",
      "EPAM",
      "DOCU",
      "QCOM",
      "PTC"
     ]
    },
    "ticker": "TMUS",
    "warm": false
   },
   {
    "disclosed": [
     "CHTR",
     "CMCSA",
     "CSCO",
     "DIS",
     "IBM",
     "INTC",
     "LBTYA",
     "LUMN",
     "MSFT",
     "ORCL",
     "QCOM",
     "T"
    ],
    "filed": "2024-04-26",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.6872,
     "fundamentals cosine": 0.5077,
     "popularity prior": 0.0,
     "size and growth": 0.6718,
     "text cosine": 0.4085,
     "text lsa cosine": 0.359
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1283699/000119312524117940/0001193125-24-117940-index.htm",
    "ranked": {
     "encoder": [
      "CHTR",
      "CMCSA",
      "CSCO",
      "OMC",
      "DIS",
      "PG",
      "HPE",
      "MSFT",
      "AAPL",
      "T"
     ],
     "fundamentals cosine": [
      "CMCSA",
      "DIS",
      "FISV",
      "PG",
      "CHTR",
      "HPE",
      "GPN",
      "NEE",
      "PYPL",
      "MSFT"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "TXN",
      "NTAP",
      "ADSK"
     ],
     "text cosine": [
      "CHTR",
      "EPAM",
      "LUMN",
      "SBAC",
      "PTC",
      "QCOM",
      "DOCU",
      "SNOW",
      "VSAT",
      "FTNT"
     ]
    },
    "ticker": "TMUS",
    "warm": true
   },
   {
    "disclosed": [
     "CHTR",
     "CMCSA",
     "CSCO",
     "DIS",
     "IBM",
     "INTC",
     "LBTYA",
     "LUMN",
     "MSFT",
     "ORCL",
     "QCOM",
     "T"
    ],
    "filed": "2025-04-18",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.435,
     "fundamentals cosine": 0.2759,
     "popularity prior": 0.0,
     "size and growth": 0.5553,
     "text cosine": 0.2392,
     "text lsa cosine": 0.1175
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1283699/000119312525085753/0001193125-25-085753-index.htm",
    "ranked": {
     "encoder": [
      "VZ",
      "CHTR",
      "MSFT",
      "DIS",
      "PG",
      "NFLX",
      "TSLA",
      "AAPL",
      "AMZN",
      "CSCO"
     ],
     "fundamentals cosine": [
      "VZ",
      "PG",
      "FISV",
      "DIS",
      "T",
      "CHTR",
      "PYPL",
      "NEE",
      "HPE",
      "AMZN"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "WDAY",
      "TXN",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "VZ",
      "CHTR",
      "SBAC",
      "ANET",
      "LUMN",
      "DOCU",
      "ABNB",
      "EPAM",
      "AMT",
      "CCI"
     ]
    },
    "ticker": "TMUS",
    "warm": true
   },
   {
    "disclosed": [
     "CHTR",
     "CMCSA",
     "CSCO",
     "DIS",
     "IBM",
     "INTC",
     "LBTYA",
     "LUMN",
     "MSFT",
     "ORCL",
     "QCOM",
     "T"
    ],
    "filed": "2026-04-27",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6906,
     "fundamentals cosine": 0.4288,
     "popularity prior": 0.07336,
     "size and growth": 0.5494,
     "text cosine": 0.2201,
     "text lsa cosine": 0.2201
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1283699/000119312526181884/0001193125-26-181884-index.htm",
    "ranked": {
     "encoder": [
      "CMCSA",
      "CHTR",
      "VZ",
      "DIS",
      "LUMN",
      "T",
      "MSFT",
      "PG",
      "AAPL",
      "NFLX"
     ],
     "fundamentals cosine": [
      "VZ",
      "T",
      "CMCSA",
      "DIS",
      "CHTR",
      "PG",
      "FISV",
      "PYPL",
      "AMZN",
      "NEE"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "CHTR",
      "VZ",
      "CIEN",
      "ZM",
      "NEE",
      "DELL",
      "SBAC",
      "TEAM",
      "VSAT",
      "AKAM"
     ]
    },
    "ticker": "TMUS",
    "warm": true
   },
   {
    "disclosed": [
     "CRWD",
     "DDOG",
     "DOCU",
     "HUBS",
     "OKTA",
     "PINS",
     "RNG",
     "ROKU",
     "SHOP",
     "SNAP",
     "TWLO",
     "ZS"
    ],
    "filed": "2023-04-12",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.09093,
     "fundamentals cosine": 0.2162,
     "popularity prior": 0.0,
     "size and growth": 0.06794,
     "text cosine": 0.3175,
     "text lsa cosine": 0.07415
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1671933/000167193323000016/0001671933-23-000016-index.htm",
    "ranked": {
     "encoder": [
      "PCTY",
      "FICO",
      "PAYC",
      "GWRE",
      "ZS",
      "PAYX",
      "ZM",
      "PATH",
      "PANW",
      "EXLS"
     ],
     "fundamentals cosine": [
      "PANW",
      "PINS",
      "DT",
      "CVLT",
      "CHWY",
      "MRVL",
      "YELP",
      "INTU",
      "VEEV",
      "DOCU"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "OUT",
      "ROKU",
      "OMC",
      "OKTA",
      "YELP",
      "EBAY",
      "DLB",
      "NXST",
      "CTSH",
      "PINS"
     ]
    },
    "ticker": "TTD",
    "warm": true
   },
   {
    "disclosed": [
     "CRWD",
     "DDOG",
     "DOCU",
     "GTM",
     "HUBS",
     "NET",
     "OKTA",
     "PINS",
     "RNG",
     "ROKU",
     "SHOP",
     "SNAP",
     "SNOW",
     "TWLO",
     "ZM",
     "ZS"
    ],
    "filed": "2024-04-12",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.4284,
     "fundamentals cosine": 0.6047,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.3571,
     "text lsa cosine": 0.2337
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1671933/000167193324000037/0001671933-24-000037-index.htm",
    "ranked": {
     "encoder": [
      "SNAP",
      "PCTY",
      "GWRE",
      "PAYX",
      "PAYC",
      "RNG",
      "FICO",
      "VEEV",
      "ZS",
      "ZM"
     ],
     "fundamentals cosine": [
      "SNOW",
      "DOCU",
      "NET",
      "INTU",
      "NOW",
      "PCTY",
      "DT",
      "OKTA",
      "ZS",
      "PLTR"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "TXN",
      "NTAP",
      "ADSK"
     ],
     "text cosine": [
      "ROKU",
      "OUT",
      "YELP",
      "SIRI",
      "APP",
      "OMC",
      "OKTA",
      "EBAY",
      "NXST",
      "TWLO"
     ]
    },
    "ticker": "TTD",
    "warm": true
   },
   {
    "disclosed": [
     "CDNS",
     "CRWD",
     "DDOG",
     "DOCU",
     "FTNT",
     "GTM",
     "HUBS",
     "MDB",
     "NET",
     "NOW",
     "OKTA",
     "PANW",
     "PINS",
     "ROKU",
     "SHOP",
     "SNAP",
     "SNOW",
     "TWLO",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2025-04-09",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.6817,
     "fundamentals cosine": 0.2399,
     "popularity prior": 0.11,
     "size and growth": 0.3128,
     "text cosine": 0.3679,
     "text lsa cosine": 0.3301
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1671933/000167193325000048/0001671933-25-000048-index.htm",
    "ranked": {
     "encoder": [
      "ZS",
      "OKTA",
      "PCTY",
      "TWLO",
      "CRWD",
      "IOT",
      "DOCU",
      "DDOG",
      "GWRE",
      "RBLX"
     ],
     "fundamentals cosine": [
      "PCTY",
      "FIVN",
      "NET",
      "ZG",
      "PLTR",
      "GWRE",
      "DT",
      "ESTC",
      "OKTA",
      "CDNS"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "NTAP"
     ],
     "text cosine": [
      "ROKU",
      "OUT",
      "APP",
      "YELP",
      "OMC",
      "TWLO",
      "EXPE",
      "OKTA",
      "ADBE",
      "AKAM"
     ]
    },
    "ticker": "TTD",
    "warm": true
   },
   {
    "disclosed": [
     "CDNS",
     "CRM",
     "DDOG",
     "DOCU",
     "FICO",
     "FTNT",
     "HUBS",
     "IOT",
     "MDB",
     "NET",
     "NOW",
     "OKTA",
     "PANW",
     "PINS",
     "PLTR",
     "SHOP",
     "SNAP",
     "SNOW",
     "TEAM",
     "WDAY",
     "ZM",
     "ZS"
    ],
    "filed": "2026-04-09",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6505,
     "fundamentals cosine": 0.3188,
     "popularity prior": 0.3437,
     "size and growth": 0.4695,
     "text cosine": 0.0784,
     "text lsa cosine": 0.2141
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1671933/000167193326000034/0001671933-26-000034-index.htm",
    "ranked": {
     "encoder": [
      "OKTA",
      "NET",
      "FIVN",
      "PCTY",
      "SNAP",
      "CRWD",
      "ZS",
      "SNOW",
      "PATH",
      "DOCU"
     ],
     "fundamentals cosine": [
      "PCTY",
      "NET",
      "GWRE",
      "CDNS",
      "IOT",
      "ZG",
      "DT",
      "DASH",
      "ABNB",
      "FIVN"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "ROKU",
      "WBD",
      "OUT",
      "APP",
      "YELP",
      "OKTA",
      "ZG",
      "CHTR",
      "EXPE",
      "GTM"
     ]
    },
    "ticker": "TTD",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMD",
     "AVGO",
     "IFNNY",
     "INTC",
     "MCHP",
     "MRVL",
     "NVDA",
     "NXPI",
     "ON",
     "QCOM",
     "QRVO",
     "STM",
     "SWKS"
    ],
    "filed": "2024-03-12",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.7116,
     "fundamentals cosine": 0.3964,
     "popularity prior": 0.6911,
     "size and growth": 0.1795,
     "text cosine": 0.3191,
     "text lsa cosine": 0.08514
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/97476/000009747624000012/0000097476-24-000012-index.htm",
    "ranked": {
     "encoder": [
      "QRVO",
      "SWKS",
      "ON",
      "QCOM",
      "TER",
      "MRVL",
      "AMAT",
      "NXPI",
      "WOLF",
      "GLW"
     ],
     "fundamentals cosine": [
      "ON",
      "TER",
      "NXPI",
      "AMAT",
      "GLW",
      "CSGP",
      "TEL",
      "A",
      "SWKS",
      "DOV"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "NTAP",
      "ADSK",
      "MCHP"
     ],
     "text cosine": [
      "PTC",
      "KEYS",
      "ADI",
      "ROP",
      "YELP",
      "TSLA",
      "NXPI",
      "SWKS",
      "ON",
      "MPWR"
     ]
    },
    "ticker": "TXN",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMD",
     "AVGO",
     "IFNNY",
     "INTC",
     "MCHP",
     "MRVL",
     "NVDA",
     "NXPI",
     "ON",
     "QCOM",
     "QRVO",
     "STM",
     "SWKS"
    ],
    "filed": "2025-03-05",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.5861,
     "fundamentals cosine": 0.5474,
     "popularity prior": 0.5088,
     "size and growth": 0.1642,
     "text cosine": 0.2032,
     "text lsa cosine": 0.0
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/97476/000009747625000017/0000097476-25-000017-index.htm",
    "ranked": {
     "encoder": [
      "ADI",
      "QCOM",
      "AMAT",
      "GLW",
      "NXPI",
      "AMD",
      "TEL",
      "LRCX",
      "BSX",
      "MRVL"
     ],
     "fundamentals cosine": [
      "NXPI",
      "ADI",
      "SWKS",
      "GLW",
      "AMAT",
      "MCHP",
      "TER",
      "ZBRA",
      "CIEN",
      "TEL"
     ],
     "popularity prior": [
      "ADSK",
      "AMD",
      "NOW",
      "INTU",
      "MRVL",
      "AVGO",
      "NVDA",
      "ADI",
      "NTAP",
      "QCOM"
     ],
     "text cosine": [
      "PTC",
      "YELP",
      "KEYS",
      "SNPS",
      "MPWR",
      "ROP",
      "NXPI",
      "TSLA",
      "ADI",
      "SWKS"
     ]
    },
    "ticker": "TXN",
    "warm": true
   },
   {
    "disclosed": [
     "ADI",
     "AMD",
     "AVGO",
     "IFNNY",
     "INTC",
     "MCHP",
     "MRVL",
     "NVDA",
     "NXPI",
     "ON",
     "QCOM",
     "QRVO",
     "STM",
     "SWKS"
    ],
    "filed": "2026-03-04",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6422,
     "fundamentals cosine": 0.41,
     "popularity prior": 0.2848,
     "size and growth": 0.0,
     "text cosine": 0.1518,
     "text lsa cosine": 0.0
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/97476/000009747626000078/0000097476-26-000078-index.htm",
    "ranked": {
     "encoder": [
      "ADI",
      "MCHP",
      "AMD",
      "MRVL",
      "BSX",
      "SWKS",
      "GLW",
      "FLEX",
      "CSCO",
      "AMAT"
     ],
     "fundamentals cosine": [
      "AMAT",
      "ADI",
      "NXPI",
      "ON",
      "ZBRA",
      "GLW",
      "A",
      "KEYS",
      "SWKS",
      "TEL"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "YELP",
      "MPWR",
      "SNPS",
      "TSLA",
      "KEYS",
      "ADI",
      "NXPI",
      "FLEX",
      "ROP",
      "TER"
     ]
    },
    "ticker": "TXN",
    "warm": true
   },
   {
    "disclosed": [
     "ABNB",
     "ADBE",
     "BKNG",
     "CRM",
     "DASH",
     "GOOGL",
     "LYFT",
     "META",
     "SPOT"
    ],
    "filed": "2024-03-25",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.3127,
     "fundamentals cosine": 0.3904,
     "popularity prior": 0.0,
     "size and growth": 0.1952,
     "text cosine": 0.5856,
     "text lsa cosine": 0.7495
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1543151/000155278124000177/0001552781-24-000177-index.htm",
    "ranked": {
     "encoder": [
      "INTU",
      "EXPE",
      "ADBE",
      "COIN",
      "NTAP",
      "PLTR",
      "EQIX",
      "ON",
      "LYFT",
      "NXPI"
     ],
     "fundamentals cosine": [
      "BKNG",
      "WBD",
      "TSLA",
      "INTU",
      "ADI",
      "SMCI",
      "EXPE",
      "TRIP",
      "LYV",
      "ACN"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "NTAP",
      "ADSK",
      "TXN"
     ],
     "text cosine": [
      "LYFT",
      "ACN",
      "DASH",
      "LUMN",
      "FISV",
      "ON",
      "TOST",
      "WEX",
      "CSCO",
      "MU"
     ]
    },
    "ticker": "UBER",
    "warm": false
   },
   {
    "disclosed": [
     "ADSK",
     "CRWD",
     "DDOG",
     "DOCU",
     "FTNT",
     "NOW",
     "OKTA",
     "PANW",
     "PAYC",
     "RNG",
     "SSNC",
     "TWLO",
     "TYL",
     "WDAY"
    ],
    "filed": "2023-05-10",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.6618,
     "fundamentals cosine": 0.2201,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.06943,
     "text lsa cosine": 0.0
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1393052/000114036123023888/0001140361-23-023888-index.htm",
    "ranked": {
     "encoder": [
      "SSNC",
      "GWRE",
      "PANW",
      "PAYC",
      "DOCU",
      "TYL",
      "ADSK",
      "ZM",
      "EXLS",
      "U"
     ],
     "fundamentals cosine": [
      "TWLO",
      "FIVN",
      "GWRE",
      "NET",
      "DLB",
      "U",
      "PINS",
      "ROKU",
      "DT",
      "QLYS"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "A",
      "PTC",
      "IRM",
      "GLW",
      "PCTY",
      "CTSH",
      "EXLS",
      "WDAY",
      "CVLT",
      "KEYS"
     ]
    },
    "ticker": "VEEV",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "CRWD",
     "DDOG",
     "DOCU",
     "FTNT",
     "NOW",
     "OKTA",
     "PANW",
     "PAYC",
     "SNOW",
     "SSNC",
     "TWLO",
     "TYL",
     "WDAY"
    ],
    "filed": "2024-04-23",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.7273,
     "fundamentals cosine": 0.1514,
     "popularity prior": 0.06625,
     "size and growth": 0.07336,
     "text cosine": 0.0,
     "text lsa cosine": 0.1488
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1393052/000114036124021323/0001140361-24-021323-index.htm",
    "ranked": {
     "encoder": [
      "PAYC",
      "PANW",
      "SSNC",
      "TYL",
      "NOW",
      "ADSK",
      "ZM",
      "GWRE",
      "FIVN",
      "FFIV"
     ],
     "fundamentals cosine": [
      "FIVN",
      "DLB",
      "NET",
      "DBX",
      "NOW",
      "GWRE",
      "PLTR",
      "DT",
      "OKTA",
      "PINS"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "NTAP",
      "ADSK",
      "TXN"
     ],
     "text cosine": [
      "A",
      "BSX",
      "IRM",
      "PTC",
      "PCTY",
      "KEYS",
      "EXLS",
      "GLW",
      "GWRE",
      "DBD"
     ]
    },
    "ticker": "VEEV",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "CRWD",
     "DDOG",
     "DOCU",
     "FTNT",
     "HUBS",
     "MDB",
     "NOW",
     "OKTA",
     "PANW",
     "PAYC",
     "SNOW",
     "SSNC",
     "TWLO",
     "TYL",
     "WDAY"
    ],
    "filed": "2025-05-05",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.5984,
     "fundamentals cosine": 0.09479,
     "popularity prior": 0.4284,
     "size and growth": 0.1584,
     "text cosine": 0.1299,
     "text lsa cosine": 0.1331
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1393052/000114036125017353/0001140361-25-017353-index.htm",
    "ranked": {
     "encoder": [
      "OKTA",
      "DDOG",
      "PCTY",
      "TWLO",
      "ZS",
      "CRWD",
      "RNG",
      "ZM",
      "PAYC",
      "FIVN"
     ],
     "fundamentals cosine": [
      "PLTR",
      "MPWR",
      "ZM",
      "TWLO",
      "GWRE",
      "ANET",
      "QLYS",
      "CDNS",
      "PINS",
      "CSGP"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "TXN",
      "WDAY",
      "NVDA",
      "AVGO"
     ],
     "text cosine": [
      "A",
      "PTC",
      "BSX",
      "IRM",
      "GWRE",
      "GLW",
      "DELL",
      "EXLS",
      "WDAY",
      "NOW"
     ]
    },
    "ticker": "VEEV",
    "warm": true
   },
   {
    "disclosed": [
     "ADSK",
     "CRWD",
     "DDOG",
     "DOCU",
     "FTNT",
     "HUBS",
     "MDB",
     "NOW",
     "OKTA",
     "PANW",
     "PAYX",
     "SNOW",
     "SSNC",
     "TWLO",
     "TYL",
     "WDAY",
     "ZS"
    ],
    "filed": "2026-05-04",
    "fiscal_year": 2026,
    "ndcg": {
     "encoder": 0.6937,
     "fundamentals cosine": 0.0784,
     "popularity prior": 0.63,
     "size and growth": 0.4885,
     "text cosine": 0.0,
     "text lsa cosine": 0.06625
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1393052/000114036126018796/0001140361-26-018796-index.htm",
    "ranked": {
     "encoder": [
      "ZS",
      "DOCU",
      "ADSK",
      "TWLO",
      "GWRE",
      "ESTC",
      "TTD",
      "PCTY",
      "OKTA",
      "WDAY"
     ],
     "fundamentals cosine": [
      "PLTR",
      "ZM",
      "CDNS",
      "CVLT",
      "ANET",
      "TWLO",
      "PINS",
      "GWRE",
      "QLYS",
      "FIVN"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO"
     ],
     "text cosine": [
      "A",
      "DXC",
      "PTC",
      "GLW",
      "BSX",
      "MU",
      "KEYS",
      "ACN",
      "IRM",
      "CTSH"
     ]
    },
    "ticker": "VEEV",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "ADSK",
     "CRM",
     "INTU",
     "NOW",
     "OKTA",
     "PANW",
     "PYPL",
     "SHOP",
     "TWLO",
     "XYZ",
     "ZM"
    ],
    "filed": "2023-05-10",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.0,
     "fundamentals cosine": 0.1012,
     "popularity prior": 0.07415,
     "size and growth": 0.1651,
     "text cosine": 0.1747,
     "text lsa cosine": 0.1491
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327811/000110465923058429/0001104659-23-058429-index.htm",
    "ranked": {
     "encoder": [
      "GWRE",
      "PAYC",
      "TOST",
      "EXLS",
      "TYL",
      "VEEV",
      "ZS",
      "PAYX",
      "DOCU",
      "PCTY"
     ],
     "fundamentals cosine": [
      "SNPS",
      "DBX",
      "DOCU",
      "ADSK",
      "NTNX",
      "CRWD",
      "ZS",
      "U",
      "SNAP",
      "DT"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "PCTY",
      "PAYX",
      "TDC",
      "CVLT",
      "OKTA",
      "ZM",
      "NET",
      "VEEV",
      "PAYC",
      "ORCL"
     ]
    },
    "ticker": "WDAY",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "ADSK",
     "CRM",
     "CRWD",
     "INTU",
     "NOW",
     "OKTA",
     "PANW",
     "SHOP",
     "SNOW",
     "TEAM",
     "TWLO",
     "XYZ",
     "ZM"
    ],
    "filed": "2024-05-07",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.08514,
     "fundamentals cosine": 0.2884,
     "popularity prior": 0.161,
     "size and growth": 0.2686,
     "text cosine": 0.3621,
     "text lsa cosine": 0.3301
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327811/000110465924058010/0001104659-24-058010-index.htm",
    "ranked": {
     "encoder": [
      "VEEV",
      "DT",
      "PLTR",
      "SMCI",
      "NOW",
      "EXLS",
      "CTSH",
      "FIVN",
      "RNG",
      "EEFT"
     ],
     "fundamentals cosine": [
      "AMD",
      "CVLT",
      "DOCU",
      "PLTR",
      "XYZ",
      "TTD",
      "NOW",
      "CHWY",
      "PANW",
      "ZM"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "NTAP",
      "ADSK",
      "TXN"
     ],
     "text cosine": [
      "NOW",
      "EXLS",
      "TDC",
      "GWRE",
      "OTEX",
      "INTU",
      "PAYX",
      "ESTC",
      "HPE",
      "OKTA"
     ]
    },
    "ticker": "WDAY",
    "warm": false
   },
   {
    "disclosed": [
     "ADBE",
     "ADSK",
     "CRM",
     "CRWD",
     "INTU",
     "NOW",
     "OKTA",
     "PANW",
     "SHOP",
     "SNOW",
     "TEAM",
     "TWLO",
     "XYZ",
     "ZM"
    ],
    "filed": "2025-04-23",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6746,
     "fundamentals cosine": 0.2743,
     "popularity prior": 0.469,
     "size and growth": 0.2083,
     "text cosine": 0.3836,
     "text lsa cosine": 0.4636
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327811/000110465925038009/0001104659-25-038009-index.htm",
    "ranked": {
     "encoder": [
      "NOW",
      "PANW",
      "DDOG",
      "INTU",
      "ZM",
      "NTNX",
      "RNG",
      "OKTA",
      "TWLO",
      "DOCU"
     ],
     "fundamentals cosine": [
      "DDOG",
      "DOCU",
      "PANW",
      "NOW",
      "DT",
      "PINS",
      "NTNX",
      "OKTA",
      "DASH",
      "ESTC"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "TXN",
      "NVDA",
      "AVGO",
      "MCHP"
     ],
     "text cosine": [
      "NOW",
      "TDC",
      "DELL",
      "PAYX",
      "CRM",
      "OKTA",
      "GWRE",
      "NET",
      "EXLS",
      "OTEX"
     ]
    },
    "ticker": "WDAY",
    "warm": true
   },
   {
    "disclosed": [
     "ADBE",
     "ADSK",
     "CRM",
     "CRWD",
     "INTU",
     "NOW",
     "PANW",
     "PLTR",
     "PYPL",
     "SHOP",
     "SNOW",
     "TEAM",
     "XYZ",
     "ZM"
    ],
    "filed": "2026-05-05",
    "fiscal_year": 2026,
    "ndcg": {
     "encoder": 0.6867,
     "fundamentals cosine": 0.3309,
     "popularity prior": 0.6274,
     "size and growth": 0.2173,
     "text cosine": 0.4194,
     "text lsa cosine": 0.4252
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327811/000110465926055687/0001104659-26-055687-index.htm",
    "ranked": {
     "encoder": [
      "NOW",
      "PANW",
      "DOCU",
      "CRWD",
      "ADSK",
      "INTU",
      "TWLO",
      "SNOW",
      "ZS",
      "VEEV"
     ],
     "fundamentals cosine": [
      "DDOG",
      "OKTA",
      "NOW",
      "PATH",
      "PANW",
      "DOCU",
      "NTNX",
      "SNOW",
      "CRWD",
      "ABNB"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "PANW",
      "INTU",
      "AMD",
      "QCOM",
      "MRVL",
      "TWLO",
      "AVGO",
      "CRWD"
     ],
     "text cosine": [
      "NOW",
      "TDC",
      "HPE",
      "GWRE",
      "ESTC",
      "OTEX",
      "PCTY",
      "ZM",
      "INTU",
      "CRM"
     ]
    },
    "ticker": "WDAY",
    "warm": true
   },
   {
    "disclosed": [
     "A",
     "ADI",
     "ADSK",
     "CIEN",
     "DBD",
     "KEYS",
     "KLAC",
     "MSI",
     "NOW",
     "NSIT",
     "NTAP",
     "ROK",
     "TRMB"
    ],
    "filed": "2023-03-31",
    "fiscal_year": 2022,
    "ndcg": {
     "encoder": 0.7094,
     "fundamentals cosine": 0.4125,
     "popularity prior": 0.188,
     "size and growth": 0.5082,
     "text cosine": 0.07979,
     "text lsa cosine": 0.0
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/877212/000130817923000459/0001308179-23-000459-index.htm",
    "ranked": {
     "encoder": [
      "CIEN",
      "A",
      "TDC",
      "TRMB",
      "KEYS",
      "MSI",
      "STX",
      "FFIV",
      "TER",
      "DOV"
     ],
     "fundamentals cosine": [
      "MSI",
      "TRMB",
      "DOV",
      "TEL",
      "G",
      "WDC",
      "GLW",
      "NYT",
      "SWKS",
      "BR"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "TER",
      "DOV",
      "PTC",
      "WDC",
      "HPQ",
      "JBL",
      "VEEV",
      "CIEN",
      "OTEX",
      "RNG"
     ]
    },
    "ticker": "ZBRA",
    "warm": true
   },
   {
    "disclosed": [
     "A",
     "ADI",
     "ADSK",
     "AKAM",
     "CIEN",
     "KEYS",
     "KLAC",
     "MSI",
     "NOW",
     "NSIT",
     "NTAP",
     "ROK",
     "TER",
     "TRMB"
    ],
    "filed": "2024-03-29",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.5638,
     "fundamentals cosine": 0.1799,
     "popularity prior": 0.2457,
     "size and growth": 0.3133,
     "text cosine": 0.2835,
     "text lsa cosine": 0.2832
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/877212/000155837024004333/0001558370-24-004333-index.htm",
    "ranked": {
     "encoder": [
      "CIEN",
      "A",
      "KEYS",
      "TRMB",
      "SMCI",
      "DOV",
      "LRCX",
      "TDC",
      "OKTA",
      "GLW"
     ],
     "fundamentals cosine": [
      "DOV",
      "ON",
      "G",
      "TER",
      "TRMB",
      "SSNC",
      "GLW",
      "ACIW",
      "OMC",
      "TEL"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "INTU",
      "AVGO",
      "LRCX",
      "NVDA",
      "NTAP",
      "ADSK",
      "TXN"
     ],
     "text cosine": [
      "IOT",
      "TER",
      "DOV",
      "HPE",
      "PATH",
      "KEYS",
      "WDC",
      "HPQ",
      "TRMB",
      "OTEX"
     ]
    },
    "ticker": "ZBRA",
    "warm": true
   },
   {
    "disclosed": [
     "ANET",
     "CRWD",
     "DDOG",
     "DOCU",
     "DT",
     "GTM",
     "HUBS",
     "MDB",
     "NET",
     "OKTA",
     "PAYC",
     "PLTR",
     "RNG",
     "SNOW",
     "TTD",
     "TWLO",
     "U",
     "VEEV"
    ],
    "filed": "2023-11-22",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.2048,
     "fundamentals cosine": 0.8512,
     "popularity prior": 0.0,
     "size and growth": 0.3183,
     "text cosine": 0.2588,
     "text lsa cosine": 0.2903
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1713683/000162828023039884/0001628280-23-039884-index.htm",
    "ranked": {
     "encoder": [
      "PATH",
      "PANW",
      "CRWD",
      "DT",
      "ADSK",
      "INTU",
      "FTNT",
      "AKAM",
      "ZM",
      "PCTY"
     ],
     "fundamentals cosine": [
      "CRWD",
      "DOCU",
      "SNOW",
      "NET",
      "FIVN",
      "U",
      "DT",
      "RNG",
      "TWLO",
      "PATH"
     ],
     "popularity prior": [
      "AMD",
      "AVGO",
      "NVDA",
      "MRVL",
      "NTAP",
      "ADI",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "FTNT",
      "PANW",
      "OKTA",
      "ESTC",
      "SNOW",
      "TDC",
      "CVLT",
      "NTNX",
      "QLYS",
      "CRWD"
     ]
    },
    "ticker": "ZS",
    "warm": false
   },
   {
    "disclosed": [
     "ANET",
     "CRWD",
     "DDOG",
     "DOCU",
     "DT",
     "FTNT",
     "GTM",
     "HUBS",
     "MDB",
     "NET",
     "OKTA",
     "PANW",
     "PAYC",
     "PLTR",
     "SNOW",
     "TTD",
     "TWLO",
     "U",
     "VEEV"
    ],
    "filed": "2024-11-22",
    "fiscal_year": 2024,
    "ndcg": {
     "encoder": 0.7752,
     "fundamentals cosine": 0.6422,
     "popularity prior": 0.06362,
     "size and growth": 0.6429,
     "text cosine": 0.7058,
     "text lsa cosine": 0.4784
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1713683/000171368324000139/0001713683-24-000139-index.htm",
    "ranked": {
     "encoder": [
      "TTD",
      "OKTA",
      "SNOW",
      "PAYC",
      "NOW",
      "VEEV",
      "GWRE",
      "NET",
      "IOT",
      "TWLO"
     ],
     "fundamentals cosine": [
      "CRWD",
      "SNOW",
      "OKTA",
      "NET",
      "ESTC",
      "DT",
      "NOW",
      "NTNX",
      "PATH",
      "RNG"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "AMD",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "ADI",
      "PANW"
     ],
     "text cosine": [
      "PANW",
      "OKTA",
      "FTNT",
      "SNOW",
      "CVLT",
      "DT",
      "NTNX",
      "QLYS",
      "HPE",
      "NET"
     ]
    },
    "ticker": "ZS",
    "warm": true
   },
   {
    "disclosed": [
     "ANET",
     "CRWD",
     "DDOG",
     "DOCU",
     "DT",
     "FTNT",
     "GTM",
     "HUBS",
     "MDB",
     "NET",
     "OKTA",
     "PANW",
     "PAYC",
     "PLTR",
     "SNOW",
     "TTD",
     "TWLO",
     "U",
     "VEEV"
    ],
    "filed": "2025-11-21",
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.7968,
     "fundamentals cosine": 0.6274,
     "popularity prior": 0.0,
     "size and growth": 0.5965,
     "text cosine": 0.7183,
     "text lsa cosine": 0.7126
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1713683/000171368325000198/0001713683-25-000198-index.htm",
    "ranked": {
     "encoder": [
      "CRWD",
      "TTD",
      "OKTA",
      "NET",
      "DDOG",
      "PLTR",
      "NTNX",
      "VEEV",
      "PCTY",
      "RNG"
     ],
     "fundamentals cosine": [
      "CRWD",
      "OKTA",
      "NET",
      "DT",
      "NOW",
      "PATH",
      "IOT",
      "ESTC",
      "NTNX",
      "DDOG"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "TXN",
      "NVDA",
      "WDAY",
      "AVGO"
     ],
     "text cosine": [
      "OKTA",
      "CVLT",
      "PANW",
      "DT",
      "FTNT",
      "NET",
      "NTNX",
      "QLYS",
      "DDOG",
      "CRWD"
     ]
    },
    "ticker": "ZS",
    "warm": true
   }
  ],
  "recall_ceiling": 0.8554,
  "training": {
   "best_epoch": 11,
   "stopped_early": true,
   "train_loss": [
    4.5739,
    3.5817,
    3.422,
    3.3327,
    3.2488,
    3.1869,
    3.1328,
    3.0805,
    3.0668,
    3.0194,
    3.0002,
    2.9912,
    2.9423,
    2.9321,
    2.9191,
    2.8907,
    2.8817,
    2.848,
    2.8373,
    2.8538
   ],
   "val_loss": [
    2.9292,
    2.8186,
    2.7011,
    2.6432,
    2.5672,
    2.5476,
    2.5241,
    2.5582,
    2.5152,
    2.5259,
    2.5071,
    2.5018,
    2.5432,
    2.5641,
    2.5243,
    2.5694,
    2.5356,
    2.5389,
    2.5472,
    2.6313
   ]
  },
  "universe": 175,
  "warm": {
   "ndcg": 0.6307,
   "queries": 106
  }
 },
 "merger": {
  "accretion": [
   [
    "CRWD net income (standalone)",
    44.995
   ],
   [
    "+ ZS net income",
    -63.179
   ],
   [
    "+ After-tax synergies",
    0.0
   ],
   [
    "- After-tax interest on new debt",
    -723.058
   ],
   [
    "- After-tax interest foregone on cash used",
    0.0
   ],
   [
    "- After-tax financing fee amortisation",
    0.0
   ],
   [
    "- After-tax intangible amortisation",
    0.0
   ],
   [
    "Pro forma net income",
    -741.242
   ],
   [
    "Pro forma diluted shares (mm)",
    1106.03
   ],
   [
    "Acquirer standalone EPS",
    0.0439926
   ],
   [
    "Pro forma EPS",
    -0.670183
   ],
   [
    "Accretion / (dilution), $",
    -0.714176
   ]
  ],
  "acquirer": {
   "name": "CrowdStrike",
   "price": 207.8,
   "ticker": "CRWD"
  },
  "as_of": "2026-09-10",
  "breakeven_synergies": 1039.34,
  "checks": [
   "Stock-funded rule: undefined. ZS earns -63mm, so the yield bought at the offer is negative. Against CRWD's 0.02% the deal is dilutive on any stock mix until synergies turn the target's earnings positive.",
   "Cash-funded rule: undefined. A negative earnings yield cannot be compared with the 4.18% after-tax cost of the cash; the target has to earn something before borrowing to buy it can pay.",
   "Sources and uses balance at 34,596mm: 17,298mm of new debt, 0mm of balance sheet cash and 17,298mm of stock against 34,596mm of equity purchased plus 0mm of fees."
  ],
  "consideration": [
   [
    "Offer price per share",
    215.93
   ],
   [
    "Premium to unaffected price",
    0.3
   ],
   [
    "Equity purchase price",
    34596.1
   ],
   [
    "+ Target net debt assumed",
    -1777.8
   ],
   [
    "Enterprise purchase price",
    32818.3
   ],
   [
    "Cash consideration",
    17298.0
   ],
   [
    "Stock consideration",
    17298.0
   ],
   [
    "Exchange ratio (acquirer shares per target share)",
    1.03912
   ],
   [
    "New acquirer shares issued (mm)",
    83.2437
   ],
   [
    "New debt raised",
    17298.0
   ],
   [
    "Balance sheet cash used",
    0.0
   ],
   [
    "Mix: cash",
    0.5
   ],
   [
    "Mix: stock",
    0.5
   ]
  ],
  "contribution": [
   {
    "acquirer": 5396.15,
    "acquirer_pct": 0.616796,
    "metric": "Revenue",
    "target": 3352.52,
    "target_pct": 0.383204
   },
   {
    "acquirer": -132.954,
    "acquirer_pct": null,
    "metric": "EBIT",
    "target": -133.267,
    "target_pct": null
   },
   {
    "acquirer": 44.995,
    "acquirer_pct": null,
    "metric": "Net income",
    "target": -63.179,
    "target_pct": null
   }
  ],
  "notes": [
   "standalone EPS of 0.04 is below the 0.10 floor this engine will express a percentage against. Dividing by a base that close to zero produces a figure that moves with the denominator rather than with the deal. Read the cents per share instead.",
   "deal fees of 0mm are funded in sources and uses but are excluded from this walk. They are incurred once at close, so charging them against run-rate earnings would understate the earnings the deal actually leaves behind. Financing fees are in the walk, amortised over 7 years, because they are a cost of carrying the debt rather than of doing the deal.",
   "purchase-accounting step-up amortisation is off, so this is a cash EPS basis. That is how the street quotes it, and it is the convention that makes a stock deal and a cash deal comparable.",
   "EBITDA contribution is not shown: one side does not report the components for it, and a share of a combined figure that is missing half its input would be a made-up number",
   "contribution shares for EBIT, Net income are withheld because one side is negative. Dividing by a combined figure that a loss has pulled toward zero produces shares above 100% on one side and below zero on the other, and ranks the larger loss as the larger contributor. The amounts are shown; read those",
   "Exchange ratio: an offer of 215.93 against CRWD at 207.80 is 1.0391 acquirer shares per target share. On 160.2mm target shares a full stock deal would print 166.5mm new shares; at 50% stock it prints 83.2mm.",
   "Target shares are the trailing twelve month diluted weighted average. What an acquirer actually buys is the fully diluted count at close, after change of control vesting of options and restricted stock and after any convertible settles. For a company still issuing equity every quarter the average understates that count, so the equity purchase price here is a floor, not a bid.",
   "Not modelled: the opening balance sheet, goodwill, deferred tax on any step-up, the deferred revenue haircut, debt paydown and buybacks after year one, and the transaction structure. This is year-one EPS on two sets of trailing figures. It screens deals; it does not price one."
  ],
  "ownership": {
   "acquirer": 0.924736,
   "target": 0.0752636
  },
  "sensitivity": {
   "columns": [
    "0% stock",
    "25% stock",
    "50% stock",
    "75% stock",
    "100% stock"
   ],
   "index": [
    "20.0%",
    "25.0%",
    "30.0%",
    "35.0%",
    "40.0%"
   ],
   "label": "Accretion / (dilution), cents per share",
   "values": [
    [
     -136.691,
     -100.454,
     -66.7498,
     -35.321,
     -5.9449
    ],
    [
     -142.129,
     -104.235,
     -69.0904,
     -36.4077,
     -5.93654
    ],
    [
     -147.567,
     -108.003,
     -71.4176,
     -37.4854,
     -5.92826
    ],
    [
     -153.005,
     -111.761,
     -73.7313,
     -38.554,
     -5.92007
    ],
    [
     -158.443,
     -115.507,
     -76.0316,
     -39.6138,
     -5.91197
    ]
   ]
  },
  "sources_uses": [
   [
    "Use",
    "Purchase of target equity",
    34596.1
   ],
   [
    "Use",
    "Advisory and other deal fees",
    0.0
   ],
   [
    "Use",
    "Financing fees",
    0.0
   ],
   [
    "Total",
    "Total uses",
    34596.1
   ],
   [
    "Source",
    "New debt",
    17298.0
   ],
   [
    "Source",
    "Balance sheet cash",
    0.0
   ],
   [
    "Source",
    "Acquirer stock issued",
    17298.0
   ],
   [
    "Total",
    "Total sources",
    34596.1
   ]
  ],
  "target": {
   "name": "Zscaler",
   "price": 166.1,
   "ticker": "ZS"
  }
 },
 "meta": {
  "as_of": "2026-09-10",
  "fixtures": "tests/fixtures",
  "repository": "https://github.com/ruhan-sahasi/techval",
  "risk_free": 0.0483
 },
 "order": [
  "DDOG",
  "CRWD",
  "MDB",
  "ZS",
  "DIS"
 ],
 "sotp": {
  "as_of": "2025-11-14",
  "checks": [
   "Segments add to 96,294mm of revenue against consolidated 94,425mm, 102.0% of the company.",
   "FLAG: Largest segment 'Experiences' is 70.4% of the value of the parts at 13.0x EV/EBITDA and 37.5% of revenue, a wedge of +32.9%. The mix is the valuation: the consolidated multiple this company trades on is the wrong multiple for most of its revenue.",
   "EV/EBITDA multiples supplied span 7.0x to 13.0x, 1.9 times.",
   "Capitalised corporate cost is 12,808mm, 5.4% of the gross value of the parts.",
   "Sum of the parts is -3.9% against the market enterprise value, -9,013mm."
  ],
  "consolidated_revenue": 94425.0,
  "corporate": {
   "cost": 1100.0,
   "multiple": 11.6434,
   "source": "enterprise-value-weighted average of the segment earnings multiples (EV/EBITDA), because corporate overhead is an earnings charge on the businesses it supports",
   "value": -12807.7
  },
  "flags": [],
  "gap": {
   "gap_pct": -0.0387069,
   "market_ev": 232840.0,
   "per_share_gap": -4.97654,
   "sotp_ev": 223827.0
  },
  "name": "WALT DISNEY CO/",
  "notes": [
   "Corporate cost of 1,100mm a year capitalised at 11.6x for 12,808mm. Multiple source: enterprise-value-weighted average of the segment earnings multiples (EV/EBITDA), because corporate overhead is an earnings charge on the businesses it supports.",
   "No conglomerate discount applied. The parts are valued as if each would trade at its peers' multiple on its own, which is the break-up case rather than the status quo."
  ],
  "parts": [
   {
    "basis": "EV/EBITDA",
    "enterprise_value": 49491.0,
    "metric": "EBITDA",
    "metric_value": 5499.0,
    "multiple": 9.0,
    "name": "Entertainment",
    "share": 0.209145,
    "source": "US diversified media peers, spot EV/EBITDA"
   },
   {
    "basis": "EV/EBITDA",
    "enterprise_value": 166634.0,
    "metric": "EBITDA",
    "metric_value": 12818.0,
    "multiple": 13.0,
    "name": "Experiences",
    "share": 0.704182,
    "source": "listed regional park operators at a premium for pricing power"
   },
   {
    "basis": "EV/EBITDA",
    "enterprise_value": 20510.0,
    "metric": "EBITDA",
    "metric_value": 2930.0,
    "multiple": 7.0,
    "name": "Sports",
    "share": 0.0866736,
    "source": "a discount for the affiliate fee runoff"
   }
  ],
  "per_share": 100.823,
  "price": 105.8,
  "reported": [
   {
    "da": 825.0,
    "margin": 0.110065,
    "name": "Entertainment",
    "operating_income": 4674.0,
    "revenue": 42466.0
   },
   {
    "da": 2823.0,
    "margin": 0.276441,
    "name": "Experiences",
    "operating_income": 9995.0,
    "revenue": 36156.0
   },
   {
    "da": 48.0,
    "margin": 0.163083,
    "name": "Sports",
    "operating_income": 2882.0,
    "revenue": 17672.0
   }
  ],
  "segments_from": "0001744489-25-000155",
  "segments_year_end": "2025-09-27",
  "ticker": "DIS",
  "unallocated_revenue": -1869.0,
  "walk": [
   [
    "Entertainment at 9.0x EV/EBITDA",
    49491.0
   ],
   [
    "Experiences at 13.0x EV/EBITDA",
    166634.0
   ],
   [
    "Sports at 7.0x EV/EBITDA",
    20510.0
   ],
   [
    "Gross value of the parts",
    236635.0
   ],
   [
    "Capitalised corporate cost",
    -12807.7
   ],
   [
    "Conglomerate discount",
    0.0
   ],
   [
    "Enterprise value, sum of the parts",
    223827.0
   ],
   [
    "Equity value",
    182591.0
   ],
   [
    "Value per share",
    100.823
   ],
   [
    "Enterprise value, market",
    232840.0
   ],
   [
    "Gap, dollars",
    -9012.52
   ],
   [
    "Gap, % of market EV",
    -0.0387069
   ],
   [
    "Share price",
    105.8
   ],
   [
    "Gap per share",
    -4.97654
   ]
  ]
 }
};
