// Written by `python -m techval.showcase` from the fixtures under tests/fixtures.
// Do not edit by hand: rebuild it.
window.TECHVAL = {
 "companies": {
  "CRWD": {
   "bridge": {
    "convention": "operating leases excluded, EBITDA basis (ASC 842)",
    "enterprise_value": 208236.0,
    "notes": [
     "Enterprise value sits 4,299mm below the market capitalisation because cash and investments of 5,083mm exceed the 784mm ahead of the common: 746mm of debt and 38mm of minority interest. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this."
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
      "- Long-term investments",
      -69.263
     ],
     [
      "Enterprise value",
      208236.0
     ]
    ]
   },
   "comps": {
    "exclusions": [],
    "flags": [
     {
      "flag": "Convertible notes of 986mm are carried as debt because no conversion price was supplied. If they are in the money, their shares are already inside diluted WASO, so enterprise value is overstated by up to that amount. Value DDOG as the target, with the conversion price from its notes footnote, to resolve this.",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 4,000mm below the market capitalisation because cash and investments of 4,985mm exceed the 986mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBITDA is NM: 921x exceeds the 100x cut-off on an EBITDA margin of 2.2%.",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBIT is NM: 4,817x exceeds the 100x cut-off on an EBIT margin of 0.4%.",
      "ticker": "DDOG"
     },
     {
      "flag": "P/E is NM: 465x exceeds the 75x cut-off on a net margin of 4.5%.",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 2,422mm below the market capitalisation because cash and investments of 2,448mm exceed the 26mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBITDA is NM: 3,198x exceeds the 100x cut-off on an EBITDA margin of 0.3%.",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBIT is NM: the EBIT margin is -0.5%.",
      "ticker": "MDB"
     },
     {
      "flag": "P/E is NM: 496x exceeds the 75x cut-off on a net margin of 2.1%.",
      "ticker": "MDB"
     },
     {
      "flag": "Convertible notes of 1,696mm are carried as debt because no conversion price was supplied. If they are in the money, their shares are already inside diluted WASO, so enterprise value is overstated by up to that amount. Value ZS as the target, with the conversion price from its notes footnote, to resolve this.",
      "ticker": "ZS"
     },
     {
      "flag": "Enterprise value sits 1,795mm below the market capitalisation because cash and investments of 3,491mm exceed the 1,696mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBITDA is NM: 1,624x exceeds the 100x cut-off on an EBITDA margin of 0.5%.",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBIT is NM: the EBIT margin is -4.0%.",
      "ticker": "ZS"
     },
     {
      "flag": "P/E is NM: GAAP net income is a loss of 63mm.",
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
       8.51524,
       14.7289,
       45949.5,
       79479.1,
       49.1291,
       81.9117
      ],
      [
       3,
       4057.36,
       11.4419,
       19.0924,
       46423.8,
       77465.0,
       49.5929,
       79.9425
      ]
     ]
    },
    "notes": [
     "Enterprise value follows one lease convention for the target and every peer: operating leases excluded, EBITDA basis (ASC 842).",
     "Earnings multiples divide by EBITDA and EBIT after rent, so the lease liability is left out of the enterprise value above them.",
     "Percentiles use numpy's linear interpolation between order statistics. With a small set they are interpolated values, not observed trades.",
     "Rule of 40 is TTM revenue growth plus TTM EBITDA margin, in points. The free cash flow margin variant is common in growth equity; EBITDA margin is used here because it is available for the whole set from filings alone.",
     "EV/EBITDA is not applied: CRWD's own EBITDA is not reported, so there is nothing to apply the peers' multiple to. No peer produced a meaningful EV/EBITDA either.",
     "EV/EBIT is not applied: CRWD's own EBIT of -133mm is not positive. A positive multiple on a negative denominator returns a negative value, which is not a valuation. No peer produced a meaningful EV/EBIT either.",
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
       7.40257,
       9.63818,
       null,
       null,
       null
      ],
      [
       8.51524,
       11.4419,
       null,
       null,
       null
      ],
      [
       9.62791,
       13.2456,
       null,
       null,
       null
      ],
      [
       14.7289,
       19.0924,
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
       0.0215341,
       19.8298,
       24.9393,
       null,
       null,
       null
      ],
      [
       358.38,
       29214.2,
       26792.3,
       2782.77,
       0.254523,
       0.726877,
       0.00301103,
       9.62791,
       13.2456,
       null,
       null,
       null
      ],
      [
       166.1,
       26612.4,
       24817.3,
       3352.52,
       0.254163,
       0.768047,
       0.00455687,
       7.40257,
       9.63818,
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
     "FLAG: Gordon terminal value is 84% of enterprise value, above the 75% mark, so the terminal assumption decides most of this valuation. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Value-driver terminal value is 80% of enterprise value, above the 75% mark, so the terminal assumption decides most of this valuation. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Steady-state reinvestment at 2.50% growth is 37mm on 1,507mm of NOPAT, a reinvestment rate of 2.5%. It implies a terminal ROIC of 100.5%, above the 60% mark. A perpetual return that far above the cost of capital assumes no competitor ever arrives.",
     "The value driver runs at ROIC equal to the 11.25% WACC, so its terminal value is NOPAT/WACC, 13,389mm, and the 2.50% growth rate changes it by nothing at all. Growth priced at the cost of capital is worth exactly what it costs.",
     "Value-driver terminal value of 13,389mm against 16,785mm for Gordon on the same steady state. The two are one statement whenever the reinvestment agrees: Gordon spends 37mm in the first perpetuity year, capex plus the working-capital change less D&A, and the value driver derives 335mm, being 2.50% growth at an 11.25% return on 1,507mm of NOPAT. The value driver reinvests 297mm more, which is 3,396mm off the terminal value.",
     "Gordon as reported is 16,916mm, struck on the final explicit year grown at 2.50% rather than on that steady state. The difference between the two Gordon figures is the shortcut flow, not a difference of method.",
     "Capex is assumed at 3.0% of revenue against a trailing 7.6%. The gap is deliberate or it is an oversight; it is not neutral.",
     "NOPAT is struck at a 24.0% tax rate, with no benefit taken on a loss year, since a loss creates a carryforward rather than a refund, and the carryforward is not valued."
    ],
    "enterprise_value": {
     "exit_multiple": null,
     "gordon": 12521.5,
     "value_driver": 10338.4
    },
    "equity_value": {
     "exit_multiple": null,
     "gordon": 16820.6,
     "value_driver": 14637.5
    },
    "headline": "gordon",
    "notes": [
     "SBC is left inside EBIT, where the filer charged it. Nothing is added back, because nothing was taken out.",
     "Working capital is carried at -5.0% of revenue, so growth releases cash: customers are billed ahead of delivery. The year-one change is measured against that same ratio applied to TTM revenue, not against the reported -2,466mm, which is -45.7% of revenue once current debt and leases are taken out. Measuring from the ratio keeps the path free of a one-time step that was never an operating event. Setting dcf.nwc_pct_revenue to the reported ratio starts the path from the balance instead.",
     "The exit method is omitted: dcf.exit_multiple is not set, and the comps supplied no peer median EV/EBITDA to use in its place. A multiple is not invented here.",
     "The value-driver terminal value uses a terminal ROIC of 11.25%, the WACC, because dcf.terminal.terminal_roic is null. That is the competitive-equilibrium assumption: growth in perpetuity creates no value, and the terminal value is NOPAT/WACC whatever g is set to."
    ],
    "per_share": {
     "exit_multiple": null,
     "gordon": 16.4459,
     "value_driver": 14.3114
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
      "high": 81.9117,
      "label": "Comps: EV/Revenue",
      "low": 49.1291
     },
     {
      "high": 79.9425,
      "label": "Comps: EV/Gross Profit",
      "low": 49.5929
     },
     {
      "high": 21.6945,
      "label": "DCF: Gordon growth",
      "low": 13.5347
     }
    ],
    "subtitle": "TTM to 2026-07-31. DCF bands span the sensitivity grids."
   },
   "price": {
    "close": 207.8,
    "date": "2026-09-09",
    "high_52w": 231.0,
    "low_52w": 87.5625,
    "year": {
     "2025-09-09": 105.877,
     "2025-09-10": 106.218,
     "2025-09-11": 108.345,
     "2025-09-12": 109.025,
     "2025-09-15": 111.192,
     "2025-09-16": 111.245,
     "2025-09-17": 111.375,
     "2025-09-18": 125.657,
     "2025-09-19": 125.638,
     "2025-09-22": 123.285,
     "2025-09-23": 121.025,
     "2025-09-24": 119.082,
     "2025-09-25": 118.272,
     "2025-09-26": 120.355,
     "2025-09-29": 122.112,
     "2025-09-30": 122.595,
     "2025-10-01": 124.99,
     "2025-10-02": 124.2,
     "2025-10-03": 122.47,
     "2025-10-06": 123.987,
     "2025-10-07": 121.155,
     "2025-10-08": 127.487,
     "2025-10-09": 127.282,
     "2025-10-10": 123.415,
     "2025-10-13": 127.153,
     "2025-10-14": 122.235,
     "2025-10-15": 122.255,
     "2025-10-16": 120.558,
     "2025-10-17": 121.162,
     "2025-10-20": 125.903,
     "2025-10-21": 125.987,
     "2025-10-22": 125.028,
     "2025-10-23": 130.495,
     "2025-10-24": 131.83,
     "2025-10-27": 132.425,
     "2025-10-28": 136.735,
     "2025-10-29": 136.375,
     "2025-10-30": 134.67,
     "2025-10-31": 135.752,
     "2025-11-03": 137.98,
     "2025-11-04": 133.48,
     "2025-11-05": 133.535,
     "2025-11-06": 133.13,
     "2025-11-07": 134.952,
     "2025-11-10": 139.382,
     "2025-11-11": 139.183,
     "2025-11-12": 136.465,
     "2025-11-13": 132.445,
     "2025-11-14": 134.387,
     "2025-11-17": 132.445,
     "2025-11-18": 128.417,
     "2025-11-19": 130.148,
     "2025-11-20": 125.328,
     "2025-11-21": 122.668,
     "2025-11-24": 126.705,
     "2025-11-25": 128.085,
     "2025-11-26": 125.385,
     "2025-11-28": 127.29,
     "2025-12-01": 126.032,
     "2025-12-02": 129.137,
     "2025-12-03": 131.042,
     "2025-12-04": 128.28,
     "2025-12-05": 128.007,
     "2025-12-08": 128.798,
     "2025-12-09": 129.495,
     "2025-12-10": 129.885,
     "2025-12-11": 129.412,
     "2025-12-12": 126.195,
     "2025-12-15": 121.868,
     "2025-12-16": 122.132,
     "2025-12-17": 117.505,
     "2025-12-18": 119.315,
     "2025-12-19": 120.32,
     "2025-12-22": 120.785,
     "2025-12-23": 119.71,
     "2025-12-24": 119.278,
     "2025-12-26": 120.297,
     "2025-12-29": 118.978,
     "2025-12-30": 118.907,
     "2025-12-31": 117.19,
     "2026-01-02": 113.395,
     "2026-01-05": 114.138,
     "2026-01-06": 114.58,
     "2026-01-07": 119.728,
     "2026-01-08": 115.968,
     "2026-01-09": 117.653,
     "2026-01-12": 116.748,
     "2026-01-13": 117.005,
     "2026-01-14": 115.175,
     "2026-01-15": 113.75,
     "2026-01-16": 113.47,
     "2026-01-20": 110.683,
     "2026-01-21": 111.47,
     "2026-01-22": 113.442,
     "2026-01-23": 113.123,
     "2026-01-26": 117.082,
     "2026-01-27": 119.165,
     "2026-01-28": 117.297,
     "2026-01-29": 111.155,
     "2026-01-30": 110.351,
     "2026-02-02": 109.713,
     "2026-02-03": 105.433,
     "2026-02-04": 103.84,
     "2026-02-05": 94.29,
     "2026-02-06": 98.875,
     "2026-02-09": 102.01,
     "2026-02-10": 103.347,
     "2026-02-11": 103.953,
     "2026-02-12": 102.885,
     "2026-02-13": 107.41,
     "2026-02-17": 103.571,
     "2026-02-18": 103.94,
     "2026-02-19": 105.535,
     "2026-02-20": 97.15,
     "2026-02-23": 87.5825,
     "2026-02-24": 87.5625,
     "2026-02-25": 90.8275,
     "2026-02-26": 95.275,
     "2026-02-27": 92.995,
     "2026-03-02": 96.215,
     "2026-03-03": 97.855,
     "2026-03-04": 101.92,
     "2026-03-05": 106.54,
     "2026-03-06": 107.248,
     "2026-03-09": 108.532,
     "2026-03-10": 109.082,
     "2026-03-11": 110.507,
     "2026-03-12": 110.385,
     "2026-03-13": 110.445,
     "2026-03-16": 105.96,
     "2026-03-17": 108.3,
     "2026-03-18": 108.953,
     "2026-03-19": 107.045,
     "2026-03-20": 102.25,
     "2026-03-23": 103.328,
     "2026-03-24": 98.2475,
     "2026-03-25": 96.465,
     "2026-03-26": 98.155,
     "2026-03-27": 92.395,
     "2026-03-30": 95.015,
     "2026-03-31": 97.6025,
     "2026-04-01": 98.3275,
     "2026-04-02": 99.78,
     "2026-04-06": 99.6525,
     "2026-04-07": 105.808,
     "2026-04-08": 106.627,
     "2026-04-09": 98.67,
     "2026-04-10": 94.755,
     "2026-04-13": 100.56,
     "2026-04-14": 99.6225,
     "2026-04-15": 102.79,
     "2026-04-16": 104.55,
     "2026-04-17": 105.987,
     "2026-04-20": 108.287,
     "2026-04-21": 112.403,
     "2026-04-22": 116.67,
     "2026-04-23": 111.347,
     "2026-04-24": 112.032,
     "2026-04-27": 113.653,
     "2026-04-28": 113.748,
     "2026-04-29": 113.095,
     "2026-04-30": 111.438,
     "2026-05-01": 113.91,
     "2026-05-04": 117.31,
     "2026-05-05": 119.132,
     "2026-05-06": 117.017,
     "2026-05-07": 126.43,
     "2026-05-08": 131.942,
     "2026-05-11": 135.565,
     "2026-05-12": 136.545,
     "2026-05-13": 140.643,
     "2026-05-14": 144.988,
     "2026-05-15": 148.52,
     "2026-05-18": 154.708,
     "2026-05-19": 154.22,
     "2026-05-20": 162.528,
     "2026-05-21": 162.058,
     "2026-05-22": 165.865,
     "2026-05-26": 167.887,
     "2026-05-27": 161.34,
     "2026-05-28": 167.75,
     "2026-05-29": 182.75,
     "2026-06-01": 195.542,
     "2026-06-02": 192.238,
     "2026-06-03": 186.903,
     "2026-06-04": 179.773,
     "2026-06-05": 167.755,
     "2026-06-08": 164.697,
     "2026-06-09": 161.232,
     "2026-06-10": 161.935,
     "2026-06-11": 172.882,
     "2026-06-12": 170.7,
     "2026-06-15": 173.227,
     "2026-06-16": 169.873,
     "2026-06-17": 170.74,
     "2026-06-18": 171.215,
     "2026-06-22": 168.86,
     "2026-06-23": 170.23,
     "2026-06-24": 168.255,
     "2026-06-25": 169.662,
     "2026-06-26": 175.273,
     "2026-06-29": 185.727,
     "2026-06-30": 190.785,
     "2026-07-01": 193.185,
     "2026-07-02": 193.98,
     "2026-07-06": 199.38,
     "2026-07-07": 194.62,
     "2026-07-08": 191.12,
     "2026-07-09": 198.4,
     "2026-07-10": 187.18,
     "2026-07-13": 187.91,
     "2026-07-14": 210.73,
     "2026-07-15": 206.77,
     "2026-07-16": 203.76,
     "2026-07-17": 203.08,
     "2026-07-20": 198.49,
     "2026-07-21": 191.15,
     "2026-07-22": 188.42,
     "2026-07-23": 183.42,
     "2026-07-24": 183.28,
     "2026-07-27": 180.11,
     "2026-07-28": 181.8,
     "2026-07-29": 179.38,
     "2026-07-30": 185.22,
     "2026-07-31": 190.86,
     "2026-08-03": 202.54,
     "2026-08-04": 211.22,
     "2026-08-05": 209.86,
     "2026-08-06": 207.39,
     "2026-08-07": 214.42,
     "2026-08-10": 225.16,
     "2026-08-11": 221.9,
     "2026-08-12": 221.78,
     "2026-08-13": 225.53,
     "2026-08-14": 216.95,
     "2026-08-17": 213.9,
     "2026-08-18": 212.92,
     "2026-08-19": 201.63,
     "2026-08-20": 190.34,
     "2026-08-21": 191.95,
     "2026-08-24": 190.68,
     "2026-08-25": 185.38,
     "2026-08-26": 189.18,
     "2026-08-27": 227.96,
     "2026-08-28": 218.4,
     "2026-08-31": 231.0,
     "2026-09-01": 215.07,
     "2026-09-02": 203.42,
     "2026-09-03": 214.97,
     "2026-09-04": 213.1,
     "2026-09-08": 210.02,
     "2026-09-09": 207.8
    }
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
       17.7422,
       18.5391,
       19.4459,
       20.4869,
       21.6945
      ],
      [
       16.4207,
       17.0711,
       17.8028,
       18.632,
       19.5796
      ],
      [
       15.3067,
       15.8455,
       16.4459,
       17.119,
       17.8789
      ],
      [
       14.3556,
       14.8077,
       15.3073,
       15.8624,
       16.4828
      ],
      [
       13.5347,
       13.9182,
       14.339,
       14.803,
       15.3171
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
      "raw_urls": {
       "RevenueFromContractWithCustomerIncludingAssessedTax": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/RevenueFromContractWithCustomerIncludingAssessedTax.json"
      },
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
      "raw_urls": {
       "GrossProfit": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/GrossProfit.json"
      },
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
      "raw_urls": {
       "OperatingIncomeLoss": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/OperatingIncomeLoss.json"
      },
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
      "raw_urls": {},
      "source": "default",
      "tag": null,
      "unit": "usd",
      "value": null
     },
     {
      "key": "ebitda",
      "label": "EBITDA",
      "method": "EBIT plus D&A",
      "source": "default",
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
      "raw_urls": {
       "ShareBasedCompensation": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/ShareBasedCompensation.json"
      },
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
      "pct_of_revenue": 0.00833836,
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
      "raw_urls": {
       "NetIncomeLoss": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/NetIncomeLoss.json"
      },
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
      "pct_of_revenue": 0.0755904,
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
      "raw_urls": {
       "PaymentsToAcquirePropertyPlantAndEquipment": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/PaymentsToAcquirePropertyPlantAndEquipment.json"
      },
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
      "raw_urls": {},
      "source": "derived",
      "tag": "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent",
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
      "periods": [],
      "raw_urls": {
       "WeightedAverageNumberOfDilutedSharesOutstanding": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001535527/us-gaap/WeightedAverageNumberOfDilutedSharesOutstanding.json"
      },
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
      "note": "only stale tags found: ShortTermInvestments (last dated 2025-01-31); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "long-term investments",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "EquityMethodInvestments"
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
      "concept": "common equity",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "StockholdersEquity"
     },
     {
      "concept": "goodwill",
      "filed": "2026-08-27",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "Goodwill"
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
      "tag": "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent"
     }
    ],
    "short_name": "CrowdStrike",
    "ticker": "CRWD",
    "ttm_end": "2026-07-31",
    "warnings": [
     "Operating lease cost is reported only annually, so the figure used covers 2025-02-01..2026-01-31, not the trailing twelve months.",
     "A 4-for-1 share split was in effect by the filing of 2026-08-27. Share counts and per-share figures from earlier filings have been restated into current units before any period was aggregated."
    ]
   },
   "valued": true,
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
      "source": "Hamada on each peer's raw OLS slope at its own D/E and a 24.0% tax rate, then the median",
      "value": 1.28546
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
      "source": "$207.80 x 1,022.8mm diluted shares",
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
      "kind": "weight",
      "label": "Weight of equity",
      "source": "E / (D + E) on 213,281mm",
      "value": 0.996501
     },
     {
      "kind": "weight",
      "label": "Weight of debt",
      "source": "D / (D + E) on gross debt, not net",
      "value": 0.00349874
     },
     {
      "kind": "rate",
      "label": "Cost of equity",
      "source": "CAPM: risk-free + beta x ERP",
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
     "Convertible notes of 986mm are carried as debt because no conversion price was supplied. If they are in the money, their shares are already inside diluted WASO, so enterprise value is overstated by up to that amount. Set convertibles.conversion_price from the notes footnote to resolve this.",
     "Enterprise value sits 4,000mm below the market capitalisation because cash and investments of 4,985mm exceed the 986mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this."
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
      "- Long-term investments",
      0.0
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
      "flag": "Enterprise value sits 4,299mm below the market capitalisation because cash and investments of 5,083mm exceed the 784mm ahead of the common: 746mm of debt and 38mm of minority interest. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBITDA is NM: EBITDA (after operating lease cost, per ASC 842) cannot be formed from this filer's tags.",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBIT is NM: the EBIT margin is -2.5%.",
      "ticker": "CRWD"
     },
     {
      "flag": "P/E is NM: 4,724x exceeds the 75x cut-off on a net margin of 0.8%.",
      "ticker": "CRWD"
     },
     {
      "flag": "Enterprise value sits 2,422mm below the market capitalisation because cash and investments of 2,448mm exceed the 26mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBITDA is NM: 3,198x exceeds the 100x cut-off on an EBITDA margin of 0.3%.",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBIT is NM: the EBIT margin is -0.5%.",
      "ticker": "MDB"
     },
     {
      "flag": "P/E is NM: 496x exceeds the 75x cut-off on a net margin of 2.1%.",
      "ticker": "MDB"
     },
     {
      "flag": "Convertible notes of 1,696mm are carried as debt because no conversion price was supplied. If they are in the money, their shares are already inside diluted WASO, so enterprise value is overstated by up to that amount. Value ZS as the target, with the conversion price from its notes footnote, to resolve this.",
      "ticker": "ZS"
     },
     {
      "flag": "Enterprise value sits 1,795mm below the market capitalisation because cash and investments of 3,491mm exceed the 1,696mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBITDA is NM: 1,624x exceeds the 100x cut-off on an EBITDA margin of 0.5%.",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBIT is NM: the EBIT margin is -4.0%.",
      "ticker": "ZS"
     },
     {
      "flag": "P/E is NM: GAAP net income is a loss of 63mm.",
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
       8.51524,
       24.1088,
       33777.6,
       95633.1,
       102.954,
       271.528
      ],
      [
       3,
       3154.03,
       11.4419,
       32.2843,
       36088.1,
       101826.0,
       109.251,
       288.404
      ]
     ]
    },
    "notes": [
     "Enterprise value follows one lease convention for the target and every peer: operating leases excluded, EBITDA basis (ASC 842).",
     "Earnings multiples divide by EBITDA and EBIT after rent, so the lease liability is left out of the enterprise value above them.",
     "Percentiles use numpy's linear interpolation between order statistics. With a small set they are interpolated values, not observed trades.",
     "Rule of 40 is TTM revenue growth plus TTM EBITDA margin, in points. The free cash flow margin variant is common in growth equity; EBITDA margin is used here because it is available for the whole set from filings alone.",
     "EV/EBITDA, EV/EBIT and P/E are not applied: no peer in the set produced a meaningful figure for any of them, so there is no percentile to apply."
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
       7.40257,
       9.63818,
       null,
       null,
       null
      ],
      [
       8.51524,
       11.4419,
       null,
       null,
       null
      ],
      [
       9.62791,
       13.2456,
       null,
       null,
       null
      ],
      [
       24.1088,
       32.2843,
       null,
       null,
       null
      ],
      [
       38.5897,
       51.3229,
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
       208236.0,
       5396.15,
       0.243036,
       0.7519,
       null,
       38.5897,
       51.3229,
       null,
       null,
       null
      ],
      [
       358.38,
       29214.2,
       26792.3,
       2782.77,
       0.254523,
       0.726877,
       0.00301103,
       9.62791,
       13.2456,
       null,
       null,
       null
      ],
      [
       166.1,
       26612.4,
       24817.3,
       3352.52,
       0.254163,
       0.768047,
       0.00455687,
       7.40257,
       9.63818,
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
     "FLAG: Gordon terminal value is 78% of enterprise value, above the 75% mark, so the terminal assumption decides most of this valuation. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "Value-driver terminal value is 74% of enterprise value.",
     "FLAG: Steady-state reinvestment at 2.50% growth is 28mm on 1,108mm of NOPAT, a reinvestment rate of 2.5%. It implies a terminal ROIC of 100.5%, above the 60% mark. A perpetual return that far above the cost of capital assumes no competitor ever arrives.",
     "The value driver runs at ROIC equal to the 12.97% WACC, so its terminal value is NOPAT/WACC, 8,538mm, and the 2.50% growth rate changes it by nothing at all. Growth priced at the cost of capital is worth exactly what it costs.",
     "Value-driver terminal value of 8,538mm against 10,313mm for Gordon on the same steady state. The two are one statement whenever the reinvestment agrees: Gordon spends 28mm in the first perpetuity year, capex plus the working-capital change less D&A, and the value driver derives 213mm, being 2.50% growth at a 12.97% return on 1,108mm of NOPAT. The value driver reinvests 186mm more, which is 1,775mm off the terminal value.",
     "Gordon as reported is 10,394mm, struck on the final explicit year grown at 2.50% rather than on that steady state. The difference between the two Gordon figures is the shortcut flow, not a difference of method.",
     "NOPAT is struck at a 24.0% tax rate, with no benefit taken on a loss year, since a loss creates a carryforward rather than a refund, and the carryforward is not valued."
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
     "Working capital is carried at -5.0% of revenue, so growth releases cash: customers are billed ahead of delivery. The year-one change is measured against that same ratio applied to TTM revenue, not against the reported -808mm, which is -20.4% of revenue once current debt and leases are taken out. Measuring from the ratio keeps the path free of a one-time step that was never an operating event. Setting dcf.nwc_pct_revenue to the reported ratio starts the path from the balance instead.",
     "The exit method is omitted: dcf.exit_multiple is not set, and the comps supplied no peer median EV/EBITDA to use in its place. A multiple is not invented here.",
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
      "high": 271.528,
      "label": "Comps: EV/Revenue",
      "low": 102.954
     },
     {
      "high": 288.404,
      "label": "Comps: EV/Gross Profit",
      "low": 109.251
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
    "low_52w": 102.615,
    "year": {
     "2025-09-09": 140.46,
     "2025-09-10": 139.13,
     "2025-09-11": 139.15,
     "2025-09-12": 136.5,
     "2025-09-15": 138.65,
     "2025-09-16": 134.59,
     "2025-09-17": 134.23,
     "2025-09-18": 136.81,
     "2025-09-19": 138.82,
     "2025-09-22": 138.35,
     "2025-09-23": 137.49,
     "2025-09-24": 136.57,
     "2025-09-25": 136.6,
     "2025-09-26": 139.07,
     "2025-09-29": 145.26,
     "2025-09-30": 142.4,
     "2025-10-01": 152.7,
     "2025-10-02": 151.57,
     "2025-10-03": 151.82,
     "2025-10-06": 157.36,
     "2025-10-07": 154.52,
     "2025-10-08": 164.12,
     "2025-10-09": 164.07,
     "2025-10-10": 158.74,
     "2025-10-13": 164.2,
     "2025-10-14": 160.88,
     "2025-10-15": 160.02,
     "2025-10-16": 151.17,
     "2025-10-17": 152.87,
     "2025-10-20": 156.295,
     "2025-10-21": 156.25,
     "2025-10-22": 154.21,
     "2025-10-23": 156.59,
     "2025-10-24": 156.47,
     "2025-10-27": 157.62,
     "2025-10-28": 157.27,
     "2025-10-29": 156.0,
     "2025-10-30": 157.07,
     "2025-10-31": 162.81,
     "2025-11-03": 162.08,
     "2025-11-04": 157.51,
     "2025-11-05": 154.98,
     "2025-11-06": 190.82,
     "2025-11-07": 191.24,
     "2025-11-10": 199.72,
     "2025-11-11": 197.86,
     "2025-11-12": 190.89,
     "2025-11-13": 185.97,
     "2025-11-14": 185.01,
     "2025-11-17": 180.26,
     "2025-11-18": 176.46,
     "2025-11-19": 176.31,
     "2025-11-20": 159.57,
     "2025-11-21": 157.55,
     "2025-11-24": 158.44,
     "2025-11-25": 158.99,
     "2025-11-26": 158.4,
     "2025-11-28": 160.01,
     "2025-12-01": 157.9,
     "2025-12-02": 156.48,
     "2025-12-03": 155.83,
     "2025-12-04": 153.0,
     "2025-12-05": 151.41,
     "2025-12-08": 154.28,
     "2025-12-09": 152.57,
     "2025-12-10": 151.2,
     "2025-12-11": 149.9,
     "2025-12-12": 146.0,
     "2025-12-15": 142.05,
     "2025-12-16": 140.05,
     "2025-12-17": 136.71,
     "2025-12-18": 138.29,
     "2025-12-19": 140.39,
     "2025-12-22": 141.84,
     "2025-12-23": 141.23,
     "2025-12-24": 138.04,
     "2025-12-26": 138.315,
     "2025-12-29": 137.94,
     "2025-12-30": 137.48,
     "2025-12-31": 135.99,
     "2026-01-02": 133.77,
     "2026-01-05": 133.64,
     "2026-01-06": 137.1,
     "2026-01-07": 141.445,
     "2026-01-08": 130.68,
     "2026-01-09": 125.49,
     "2026-01-12": 126.57,
     "2026-01-13": 125.5,
     "2026-01-14": 122.41,
     "2026-01-15": 120.86,
     "2026-01-16": 119.02,
     "2026-01-20": 117.0,
     "2026-01-21": 123.46,
     "2026-01-22": 131.25,
     "2026-01-23": 130.13,
     "2026-01-26": 136.64,
     "2026-01-27": 138.21,
     "2026-01-28": 140.56,
     "2026-01-29": 128.18,
     "2026-01-30": 129.32,
     "2026-02-02": 129.05,
     "2026-02-03": 119.66,
     "2026-02-04": 115.71,
     "2026-02-05": 106.73,
     "2026-02-06": 111.69,
     "2026-02-09": 114.01,
     "2026-02-10": 129.67,
     "2026-02-11": 127.33,
     "2026-02-12": 126.13,
     "2026-02-13": 125.2,
     "2026-02-17": 122.56,
     "2026-02-18": 121.78,
     "2026-02-19": 120.6,
     "2026-02-20": 115.66,
     "2026-02-23": 102.615,
     "2026-02-24": 104.43,
     "2026-02-25": 110.33,
     "2026-02-26": 116.46,
     "2026-02-27": 111.96,
     "2026-03-02": 111.11,
     "2026-03-03": 111.77,
     "2026-03-04": 118.33,
     "2026-03-05": 122.36,
     "2026-03-06": 125.75,
     "2026-03-09": 128.56,
     "2026-03-10": 123.08,
     "2026-03-11": 127.49,
     "2026-03-12": 127.16,
     "2026-03-13": 124.52,
     "2026-03-16": 126.57,
     "2026-03-17": 128.87,
     "2026-03-18": 131.26,
     "2026-03-19": 129.94,
     "2026-03-20": 125.08,
     "2026-03-23": 129.23,
     "2026-03-24": 122.57,
     "2026-03-25": 123.29,
     "2026-03-26": 124.3,
     "2026-03-27": 114.48,
     "2026-03-30": 115.81,
     "2026-03-31": 118.05,
     "2026-04-01": 118.67,
     "2026-04-02": 120.36,
     "2026-04-06": 116.5,
     "2026-04-07": 116.54,
     "2026-04-08": 116.5,
     "2026-04-09": 108.98,
     "2026-04-10": 105.37,
     "2026-04-13": 110.08,
     "2026-04-14": 110.57,
     "2026-04-15": 121.06,
     "2026-04-16": 123.47,
     "2026-04-17": 126.61,
     "2026-04-20": 129.74,
     "2026-04-21": 129.29,
     "2026-04-22": 132.14,
     "2026-04-23": 127.86,
     "2026-04-24": 129.48,
     "2026-04-27": 132.66,
     "2026-04-28": 131.55,
     "2026-04-29": 133.98,
     "2026-04-30": 132.19,
     "2026-05-01": 140.53,
     "2026-05-04": 146.69,
     "2026-05-05": 145.73,
     "2026-05-06": 143.71,
     "2026-05-07": 188.73,
     "2026-05-08": 200.16,
     "2026-05-11": 202.32,
     "2026-05-12": 199.94,
     "2026-05-13": 205.31,
     "2026-05-14": 202.84,
     "2026-05-15": 207.98,
     "2026-05-18": 208.82,
     "2026-05-19": 215.15,
     "2026-05-20": 212.24,
     "2026-05-21": 218.04,
     "2026-05-22": 222.32,
     "2026-05-26": 223.65,
     "2026-05-27": 221.81,
     "2026-05-28": 225.24,
     "2026-05-29": 247.35,
     "2026-06-01": 277.49,
     "2026-06-02": 269.13,
     "2026-06-03": 250.33,
     "2026-06-04": 243.6,
     "2026-06-05": 234.11,
     "2026-06-08": 231.68,
     "2026-06-09": 227.34,
     "2026-06-10": 227.63,
     "2026-06-11": 234.24,
     "2026-06-12": 229.9,
     "2026-06-15": 233.09,
     "2026-06-16": 231.11,
     "2026-06-17": 226.63,
     "2026-06-18": 223.0,
     "2026-06-22": 221.37,
     "2026-06-23": 220.57,
     "2026-06-24": 222.65,
     "2026-06-25": 220.94,
     "2026-06-26": 239.77,
     "2026-06-29": 248.57,
     "2026-06-30": 260.36,
     "2026-07-01": 264.48,
     "2026-07-02": 260.36,
     "2026-07-06": 255.37,
     "2026-07-07": 256.81,
     "2026-07-08": 261.09,
     "2026-07-09": 269.0,
     "2026-07-10": 257.54,
     "2026-07-13": 260.24,
     "2026-07-14": 270.73,
     "2026-07-15": 264.46,
     "2026-07-16": 262.32,
     "2026-07-17": 258.69,
     "2026-07-20": 263.2,
     "2026-07-21": 254.79,
     "2026-07-22": 245.77,
     "2026-07-23": 244.39,
     "2026-07-24": 246.86,
     "2026-07-27": 251.86,
     "2026-07-28": 250.88,
     "2026-07-29": 264.2,
     "2026-07-30": 268.56,
     "2026-07-31": 267.97,
     "2026-08-03": 273.6,
     "2026-08-04": 288.15,
     "2026-08-05": 283.17,
     "2026-08-06": 229.29,
     "2026-08-07": 233.93,
     "2026-08-10": 260.78,
     "2026-08-11": 246.78,
     "2026-08-12": 240.91,
     "2026-08-13": 252.24,
     "2026-08-14": 255.46,
     "2026-08-17": 247.32,
     "2026-08-18": 246.0,
     "2026-08-19": 233.52,
     "2026-08-20": 232.55,
     "2026-08-21": 235.62,
     "2026-08-24": 225.77,
     "2026-08-25": 222.99,
     "2026-08-26": 227.67,
     "2026-08-27": 242.93,
     "2026-08-28": 236.98,
     "2026-08-31": 237.04,
     "2026-09-01": 223.84,
     "2026-09-02": 209.23,
     "2026-09-03": 214.76,
     "2026-09-04": 212.93,
     "2026-09-08": 210.23,
     "2026-09-09": 225.27
    }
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
      "raw_urls": {
       "RevenueFromContractWithCustomerExcludingAssessedTax": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/RevenueFromContractWithCustomerExcludingAssessedTax.json"
      },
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
      "raw_urls": {
       "GrossProfit": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/GrossProfit.json"
      },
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
      "raw_urls": {
       "OperatingIncomeLoss": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/OperatingIncomeLoss.json"
      },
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
      "pct_of_revenue": 0.0174176,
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
          "value": 55.756
         },
         {
          "end": "2025-06-30",
          "filed": "2026-08-06",
          "form": "10-Q",
          "start": "2025-01-01",
          "value": 24.077
         }
        ],
        "start": "2025-07-01",
        "value": 31.679
       },
       {
        "derived_from": null,
        "end": "2026-06-30",
        "filed": "2026-08-06",
        "form": "10-Q",
        "start": "2026-01-01",
        "value": 37.412
       }
      ],
      "raw_urls": {
       "DepreciationAndAmortization": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/DepreciationAndAmortization.json"
      },
      "source": "filing",
      "tag": "DepreciationAndAmortization",
      "unit": "usd",
      "value": 69.091
     },
     {
      "key": "ebitda",
      "label": "EBITDA",
      "method": "EBIT plus D&A",
      "pct_of_revenue": 0.0215341,
      "source": "derived",
      "unit": "usd",
      "value": 85.42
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
      "raw_urls": {
       "ShareBasedCompensation": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/ShareBasedCompensation.json"
      },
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
      "pct_of_revenue": 0.0447684,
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
      "raw_urls": {
       "NetIncomeLoss": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/NetIncomeLoss.json"
      },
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
      "pct_of_revenue": 0.0118297,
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
      "raw_urls": {
       "PaymentsToAcquirePropertyPlantAndEquipment": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/PaymentsToAcquirePropertyPlantAndEquipment.json"
      },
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
      "raw_urls": {},
      "source": "derived",
      "tag": "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue - AvailableForSaleSecuritiesDebtSecuritiesCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent",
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
      "periods": [],
      "raw_urls": {
       "WeightedAverageNumberOfDilutedSharesOutstanding": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001561550/us-gaap/WeightedAverageNumberOfDilutedSharesOutstanding.json"
      },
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
      "note": "only stale tags found: ConvertibleNotesPayableCurrent (last dated 2025-12-31); read as zero",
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
      "tag": "DepreciationAndAmortization"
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
      "concept": "long-term investments",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "no tag reports this; read as zero",
      "period": null,
      "tag": null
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
      "concept": "common equity",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-30",
      "tag": "StockholdersEquity"
     },
     {
      "concept": "goodwill",
      "filed": "2026-08-06",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-30",
      "tag": "Goodwill"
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
      "tag": "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue - AvailableForSaleSecuritiesDebtSecuritiesCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent"
     }
    ],
    "short_name": "Datadog",
    "ticker": "DDOG",
    "ttm_end": "2026-06-30",
    "warnings": []
   },
   "valued": true,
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
      "source": "Hamada on each peer's raw OLS slope at its own D/E and a 24.0% tax rate, then the median",
      "value": 1.6241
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
      "source": "$225.27 x 366.9mm diluted shares",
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
      "kind": "weight",
      "label": "Weight of equity",
      "source": "E / (D + E) on 83,645mm",
      "value": 0.988218
     },
     {
      "kind": "weight",
      "label": "Weight of debt",
      "source": "D / (D + E) on gross debt, not net",
      "value": 0.0117825
     },
     {
      "kind": "rate",
      "label": "Cost of equity",
      "source": "CAPM: risk-free + beta x ERP",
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
   "price": {
    "close": 105.82,
    "date": "2026-09-10",
    "year": {
     "2025-09-10": 115.79,
     "2025-09-11": 117.08,
     "2025-09-12": 115.96,
     "2025-09-15": 115.62,
     "2025-09-16": 115.23,
     "2025-09-17": 116.1,
     "2025-09-18": 114.86,
     "2025-09-19": 113.76,
     "2025-09-22": 112.56,
     "2025-09-23": 112.25,
     "2025-09-24": 113.43,
     "2025-09-25": 112.99,
     "2025-09-26": 113.47,
     "2025-09-29": 114.78,
     "2025-09-30": 114.5,
     "2025-10-01": 112.95,
     "2025-10-02": 112.14,
     "2025-10-03": 112.47,
     "2025-10-06": 112.75,
     "2025-10-07": 112.53,
     "2025-10-08": 111.89,
     "2025-10-09": 110.99,
     "2025-10-10": 109.19,
     "2025-10-13": 110.27,
     "2025-10-14": 111.17,
     "2025-10-15": 111.71,
     "2025-10-16": 109.88,
     "2025-10-17": 110.67,
     "2025-10-20": 111.96,
     "2025-10-21": 114.3,
     "2025-10-22": 113.08,
     "2025-10-23": 113.03,
     "2025-10-24": 111.68,
     "2025-10-27": 112.34,
     "2025-10-28": 111.65,
     "2025-10-29": 110.24,
     "2025-10-30": 111.84,
     "2025-10-31": 112.62,
     "2025-11-03": 112.12,
     "2025-11-04": 111.47,
     "2025-11-05": 111.36,
     "2025-11-06": 110.49,
     "2025-11-07": 110.74,
     "2025-11-10": 112.24,
     "2025-11-11": 114.85,
     "2025-11-12": 116.65,
     "2025-11-13": 107.61,
     "2025-11-14": 105.8,
     "2025-11-17": 105.69,
     "2025-11-18": 106.28,
     "2025-11-19": 104.67,
     "2025-11-20": 102.7,
     "2025-11-21": 104.28,
     "2025-11-24": 101.94,
     "2025-11-25": 103.31,
     "2025-11-26": 103.43,
     "2025-11-28": 104.47,
     "2025-12-01": 106.77,
     "2025-12-02": 104.83,
     "2025-12-03": 105.74,
     "2025-12-04": 105.47,
     "2025-12-05": 105.3,
     "2025-12-08": 107.63,
     "2025-12-09": 107.02,
     "2025-12-10": 108.83,
     "2025-12-11": 111.46,
     "2025-12-12": 111.6,
     "2025-12-15": 110.49,
     "2025-12-16": 111.62,
     "2025-12-17": 110.63,
     "2025-12-18": 111.87,
     "2025-12-19": 111.24,
     "2025-12-22": 112.38,
     "2025-12-23": 113.22,
     "2025-12-24": 114.48,
     "2025-12-26": 113.56,
     "2025-12-29": 114.19,
     "2025-12-30": 114.79,
     "2025-12-31": 113.77,
     "2026-01-02": 111.85,
     "2026-01-05": 114.07,
     "2026-01-06": 114.57,
     "2026-01-07": 112.91,
     "2026-01-08": 114.17,
     "2026-01-09": 115.88,
     "2026-01-12": 112.82,
     "2026-01-13": 112.98,
     "2026-01-14": 113.53,
     "2026-01-15": 113.41,
     "2026-01-16": 111.2,
     "2026-01-20": 110.34,
     "2026-01-21": 113.19,
     "2026-01-22": 113.21,
     "2026-01-23": 110.98,
     "2026-01-26": 111.31,
     "2026-01-27": 110.61,
     "2026-01-28": 109.56,
     "2026-01-29": 111.58,
     "2026-01-30": 112.8,
     "2026-02-02": 104.45,
     "2026-02-03": 104.22,
     "2026-02-04": 107.05,
     "2026-02-05": 104.97,
     "2026-02-06": 108.7,
     "2026-02-09": 107.13,
     "2026-02-10": 109.96,
     "2026-02-11": 108.12,
     "2026-02-12": 102.38,
     "2026-02-13": 105.45,
     "2026-02-17": 105.44,
     "2026-02-18": 107.1,
     "2026-02-19": 106.0,
     "2026-02-20": 105.58,
     "2026-02-23": 104.41,
     "2026-02-24": 106.05,
     "2026-02-25": 105.05,
     "2026-02-26": 105.55,
     "2026-02-27": 106.04,
     "2026-03-02": 104.33,
     "2026-03-03": 103.3,
     "2026-03-04": 103.04,
     "2026-03-05": 102.41,
     "2026-03-06": 101.54,
     "2026-03-09": 101.66,
     "2026-03-10": 101.32,
     "2026-03-11": 100.89,
     "2026-03-12": 99.43,
     "2026-03-13": 99.29,
     "2026-03-16": 98.66,
     "2026-03-17": 100.3,
     "2026-03-18": 99.42,
     "2026-03-19": 99.2,
     "2026-03-20": 99.51,
     "2026-03-23": 97.95,
     "2026-03-24": 96.39,
     "2026-03-25": 95.95,
     "2026-03-26": 94.75,
     "2026-03-27": 92.42,
     "2026-03-30": 94.32,
     "2026-03-31": 96.38,
     "2026-04-01": 96.56,
     "2026-04-02": 96.61,
     "2026-04-06": 96.28,
     "2026-04-07": 95.78,
     "2026-04-08": 99.18,
     "2026-04-09": 99.79,
     "2026-04-10": 99.17,
     "2026-04-13": 101.18,
     "2026-04-14": 102.59,
     "2026-04-15": 103.04,
     "2026-04-16": 103.9,
     "2026-04-17": 106.29,
     "2026-04-20": 106.3,
     "2026-04-21": 104.29,
     "2026-04-22": 104.82,
     "2026-04-23": 103.65,
     "2026-04-24": 102.6,
     "2026-04-27": 102.35,
     "2026-04-28": 101.47,
     "2026-04-29": 101.3,
     "2026-04-30": 103.75,
     "2026-05-01": 103.08,
     "2026-05-04": 101.31,
     "2026-05-05": 100.48,
     "2026-05-06": 108.06,
     "2026-05-07": 108.66,
     "2026-05-08": 108.02,
     "2026-05-11": 104.72,
     "2026-05-12": 106.16,
     "2026-05-13": 104.9,
     "2026-05-14": 105.42,
     "2026-05-15": 102.72,
     "2026-05-18": 103.91,
     "2026-05-19": 102.29,
     "2026-05-20": 104.08,
     "2026-05-21": 103.58,
     "2026-05-22": 103.0,
     "2026-05-26": 103.28,
     "2026-05-27": 104.18,
     "2026-05-28": 103.73,
     "2026-05-29": 101.83,
     "2026-06-01": 102.85,
     "2026-06-02": 101.41,
     "2026-06-03": 99.39,
     "2026-06-04": 99.34,
     "2026-06-05": 99.71,
     "2026-06-08": 98.87,
     "2026-06-09": 99.33,
     "2026-06-10": 98.61,
     "2026-06-11": 100.34,
     "2026-06-12": 100.04,
     "2026-06-15": 101.69,
     "2026-06-16": 101.28,
     "2026-06-17": 100.86,
     "2026-06-18": 103.89,
     "2026-06-22": 102.45,
     "2026-06-23": 103.53,
     "2026-06-24": 101.12,
     "2026-06-25": 98.05,
     "2026-06-26": 98.79,
     "2026-06-29": 98.63,
     "2026-06-30": 96.25,
     "2026-07-01": 95.71,
     "2026-07-02": 99.5,
     "2026-07-06": 97.41,
     "2026-07-07": 97.48,
     "2026-07-08": 96.7,
     "2026-07-09": 96.17,
     "2026-07-10": 95.62,
     "2026-07-13": 96.0,
     "2026-07-14": 95.87,
     "2026-07-15": 97.15,
     "2026-07-16": 99.71,
     "2026-07-17": 97.67,
     "2026-07-20": 96.41,
     "2026-07-21": 96.14,
     "2026-07-22": 95.87,
     "2026-07-23": 92.83,
     "2026-07-24": 94.85,
     "2026-07-27": 96.65,
     "2026-07-28": 98.89,
     "2026-07-29": 98.48,
     "2026-07-30": 96.16,
     "2026-07-31": 96.19,
     "2026-08-03": 98.14,
     "2026-08-04": 98.18,
     "2026-08-05": 101.76,
     "2026-08-06": 104.68,
     "2026-08-07": 104.91,
     "2026-08-10": 103.18,
     "2026-08-11": 103.53,
     "2026-08-12": 103.22,
     "2026-08-13": 104.8,
     "2026-08-14": 106.85,
     "2026-08-17": 103.5,
     "2026-08-18": 103.95,
     "2026-08-19": 106.93,
     "2026-08-20": 107.32,
     "2026-08-21": 107.78,
     "2026-08-24": 110.61,
     "2026-08-25": 111.25,
     "2026-08-26": 109.63,
     "2026-08-27": 106.82,
     "2026-08-28": 108.1,
     "2026-08-31": 107.55,
     "2026-09-01": 106.22,
     "2026-09-02": 107.98,
     "2026-09-03": 107.16,
     "2026-09-04": 105.31,
     "2026-09-08": 105.06,
     "2026-09-09": 104.18,
     "2026-09-10": 105.82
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
      "raw_urls": {
       "Revenues": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/Revenues.json"
      },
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
      "raw_urls": {},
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
      "method": "derived: pre-tax income before interest and other non-operating income",
      "note": "the 18,238mm the filer tags as operating income is the total of its segments, more than revenue less costs leaves",
      "pct_of_revenue": 0.136616,
      "periods": [],
      "raw_urls": {},
      "source": "derived",
      "tag": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest - InterestIncomeExpenseNonoperatingNet - IncomeLossFromEquityMethodInvestments",
      "unit": "usd",
      "value": 13506.0
     },
     {
      "filed": "2026-08-05",
      "forms": "10-K, 10-Q",
      "key": "da",
      "label": "D&A",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "pct_of_revenue": 0.055927,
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
      "raw_urls": {
       "DepreciationDepletionAndAmortization": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/DepreciationDepletionAndAmortization.json"
      },
      "source": "filing",
      "tag": "DepreciationDepletionAndAmortization",
      "unit": "usd",
      "value": 5529.0
     },
     {
      "key": "ebitda",
      "label": "EBITDA",
      "method": "EBIT plus D&A",
      "pct_of_revenue": 0.192543,
      "source": "derived",
      "unit": "usd",
      "value": 19035.0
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
      "raw_urls": {
       "ShareBasedCompensation": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/ShareBasedCompensation.json"
      },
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
      "pct_of_revenue": 0.0869908,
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
      "raw_urls": {
       "NetIncomeLoss": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/NetIncomeLoss.json"
      },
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
      "pct_of_revenue": 0.0879619,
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
      "raw_urls": {
       "PaymentsToAcquirePropertyPlantAndEquipment": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/PaymentsToAcquirePropertyPlantAndEquipment.json"
      },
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
      "raw_urls": {},
      "source": "derived",
      "tag": "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue - LiabilitiesCurrent + LongTermDebtCurrent",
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
      "periods": [],
      "raw_urls": {
       "WeightedAverageNumberOfDilutedSharesOutstanding": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001744489/us-gaap/WeightedAverageNumberOfDilutedSharesOutstanding.json"
      },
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
      "method": "derived: pre-tax income before interest and other non-operating income",
      "note": "the 18,238mm the filer tags as operating income is the total of its segments, more than revenue less costs leaves",
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest - InterestIncomeExpenseNonoperatingNet - IncomeLossFromEquityMethodInvestments"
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
      "concept": "interest expense",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": "InterestExpense carries a minus sign on some of this filer's facts; each is read as its size, since the concept is an expense",
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "InterestExpense"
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
      "note": "only stale tags found: FinanceLeaseLiabilityNoncurrent (last dated 2025-09-27); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found: FinanceLeaseLiabilityCurrent (last dated 2025-09-27); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "finance lease liability, total",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found: FinanceLeaseLiability (last dated 2025-09-27); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "operating lease liability, non-current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found: OperatingLeaseLiabilityNoncurrent (last dated 2025-09-27); read as zero",
      "period": null,
      "tag": null
     },
     {
      "concept": "operating lease liability, current",
      "filed": null,
      "form": null,
      "method": "absent, defaulted",
      "note": "only stale tags found: OperatingLeaseLiabilityCurrent (last dated 2025-09-27); read as zero",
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
      "concept": "income tax expense",
      "filed": "2026-08-05",
      "form": "10-K, 10-Q",
      "method": "2 periods tiled to twelve months, some recovered by subtraction",
      "note": null,
      "period": "2025-06-29..2025-09-27, 2025-09-28..2026-06-27",
      "tag": "IncomeTaxExpenseBenefit"
     },
     {
      "concept": "capitalised interest",
      "filed": "2025-11-13",
      "form": "10-K",
      "method": "latest filed fiscal year, not trailing twelve months",
      "note": "the filer reports this only annually, so the twelve months ending on the latest balance-sheet date cannot be constructed; this is the most recent full year",
      "period": "2024-09-29..2025-09-27",
      "tag": "InterestCostsCapitalized"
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
      "concept": "long-term investments",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "LongTermInvestments"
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
      "concept": "common equity",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "StockholdersEquity"
     },
     {
      "concept": "goodwill",
      "filed": "2026-08-05",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-06-27",
      "tag": "Goodwill"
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
      "tag": "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue - LiabilitiesCurrent + LongTermDebtCurrent"
     }
    ],
    "short_name": "Disney",
    "ticker": "DIS",
    "ttm_end": "2026-06-27",
    "warnings": [
     "EBIT: the 18,238mm the filer tags as operating income is the total of its segments, more than revenue less costs leaves, so EBIT is pre-tax income before interest, investees' income and other non-operating income, as far as those are tagged.",
     "Capitalised interest is reported only annually, so the figure used covers 2024-09-29..2025-09-27, not the trailing twelve months.",
     "Operating lease cost is reported only annually, so the figure used covers 2024-09-29..2025-09-27, not the trailing twelve months."
    ]
   },
   "valued": false
  },
  "MDB": {
   "bridge": {
    "convention": "operating leases excluded, EBITDA basis (ASC 842)",
    "enterprise_value": 26792.3,
    "notes": [
     "Enterprise value sits 2,422mm below the market capitalisation because cash and investments of 2,448mm exceed the 26mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this."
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
      "- Long-term investments",
      -37.1
     ],
     [
      "Enterprise value",
      26792.3
     ]
    ]
   },
   "comps": {
    "exclusions": [],
    "flags": [
     {
      "flag": "Convertible notes of 986mm are carried as debt because no conversion price was supplied. If they are in the money, their shares are already inside diluted WASO, so enterprise value is overstated by up to that amount. Value DDOG as the target, with the conversion price from its notes footnote, to resolve this.",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 4,000mm below the market capitalisation because cash and investments of 4,985mm exceed the 986mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBITDA is NM: 921x exceeds the 100x cut-off on an EBITDA margin of 2.2%.",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBIT is NM: 4,817x exceeds the 100x cut-off on an EBIT margin of 0.4%.",
      "ticker": "DDOG"
     },
     {
      "flag": "P/E is NM: 465x exceeds the 75x cut-off on a net margin of 4.5%.",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 4,299mm below the market capitalisation because cash and investments of 5,083mm exceed the 784mm ahead of the common: 746mm of debt and 38mm of minority interest. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBITDA is NM: EBITDA (after operating lease cost, per ASC 842) cannot be formed from this filer's tags.",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBIT is NM: the EBIT margin is -2.5%.",
      "ticker": "CRWD"
     },
     {
      "flag": "P/E is NM: 4,724x exceeds the 75x cut-off on a net margin of 0.8%.",
      "ticker": "CRWD"
     },
     {
      "flag": "Convertible notes of 1,696mm are carried as debt because no conversion price was supplied. If they are in the money, their shares are already inside diluted WASO, so enterprise value is overstated by up to that amount. Value ZS as the target, with the conversion price from its notes footnote, to resolve this.",
      "ticker": "ZS"
     },
     {
      "flag": "Enterprise value sits 1,795mm below the market capitalisation because cash and investments of 3,491mm exceed the 1,696mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBITDA is NM: 1,624x exceeds the 100x cut-off on an EBITDA margin of 0.5%.",
      "ticker": "ZS"
     },
     {
      "flag": "EV/EBIT is NM: the EBIT margin is -4.0%.",
      "ticker": "ZS"
     },
     {
      "flag": "P/E is NM: GAAP net income is a loss of 63mm.",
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
       13.6162,
       29.2098,
       37890.7,
       81284.1,
       494.529,
       1026.85
      ],
      [
       3,
       2022.73,
       17.2887,
       38.1311,
       34970.5,
       77129.0,
       458.705,
       975.878
      ]
     ]
    },
    "notes": [
     "Enterprise value follows one lease convention for the target and every peer: operating leases excluded, EBITDA basis (ASC 842).",
     "Earnings multiples divide by EBITDA and EBIT after rent, so the lease liability is left out of the enterprise value above them.",
     "Percentiles use numpy's linear interpolation between order statistics. With a small set they are interpolated values, not observed trades.",
     "Rule of 40 is TTM revenue growth plus TTM EBITDA margin, in points. The free cash flow margin variant is common in growth equity; EBITDA margin is used here because it is available for the whole set from filings alone.",
     "EV/EBITDA and P/E are not applied: no peer in the set produced a meaningful figure for either of them, so there is no percentile to apply.",
     "EV/EBIT is not applied: MDB's own EBIT of -15mm is not positive. A positive multiple on a negative denominator returns a negative value, which is not a valuation. No peer produced a meaningful EV/EBIT either."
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
       7.40257,
       9.63818,
       null,
       null,
       null
      ],
      [
       13.6162,
       17.2887,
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
       29.2098,
       38.1311,
       null,
       null,
       null
      ],
      [
       38.5897,
       51.3229,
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
       0.0215341,
       19.8298,
       24.9393,
       null,
       null,
       null
      ],
      [
       207.8,
       212535.0,
       208236.0,
       5396.15,
       0.243036,
       0.7519,
       null,
       38.5897,
       51.3229,
       null,
       null,
       null
      ],
      [
       166.1,
       26612.4,
       24817.3,
       3352.52,
       0.254163,
       0.768047,
       0.00455687,
       7.40257,
       9.63818,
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
     "FLAG: Gordon terminal value is 82% of enterprise value, above the 75% mark, so the terminal assumption decides most of this valuation. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Value-driver terminal value is 78% of enterprise value, above the 75% mark, so the terminal assumption decides most of this valuation. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Steady-state reinvestment at 2.50% growth is 19mm on 777mm of NOPAT, a reinvestment rate of 2.5%. It implies a terminal ROIC of 100.5%, above the 60% mark. A perpetual return that far above the cost of capital assumes no competitor ever arrives.",
     "The value driver runs at ROIC equal to the 11.26% WACC, so its terminal value is NOPAT/WACC, 6,902mm, and the 2.50% growth rate changes it by nothing at all. Growth priced at the cost of capital is worth exactly what it costs.",
     "Value-driver terminal value of 6,902mm against 8,652mm for Gordon on the same steady state. The two are one statement whenever the reinvestment agrees: Gordon spends 19mm in the first perpetuity year, capex plus the working-capital change less D&A, and the value driver derives 173mm, being 2.50% growth at an 11.26% return on 777mm of NOPAT. The value driver reinvests 153mm more, which is 1,750mm off the terminal value.",
     "Gordon as reported is 8,720mm, struck on the final explicit year grown at 2.50% rather than on that steady state. The difference between the two Gordon figures is the shortcut flow, not a difference of method.",
     "Capex is assumed at 3.0% of revenue against a trailing 0.3%. The gap is deliberate or it is an oversight; it is not neutral.",
     "NOPAT is struck at a 24.0% tax rate, with no benefit taken on a loss year, since a loss creates a carryforward rather than a refund, and the carryforward is not valued."
    ],
    "enterprise_value": {
     "exit_multiple": null,
     "gordon": 6589.19,
     "value_driver": 5464.32
    },
    "equity_value": {
     "exit_multiple": null,
     "gordon": 9011.12,
     "value_driver": 7886.25
    },
    "headline": "gordon",
    "notes": [
     "SBC is left inside EBIT, where the filer charged it. Nothing is added back, because nothing was taken out.",
     "Working capital is carried at -5.0% of revenue, so growth releases cash: customers are billed ahead of delivery. The year-one change is measured against that same ratio applied to TTM revenue, not against the reported 88mm, which is 3.2% of revenue once current debt and leases are taken out. Measuring from the ratio keeps the path free of a one-time step that was never an operating event. Setting dcf.nwc_pct_revenue to the reported ratio starts the path from the balance instead.",
     "The exit method is omitted: dcf.exit_multiple is not set, and the comps supplied no peer median EV/EBITDA to use in its place. A multiple is not invented here.",
     "The value-driver terminal value uses a terminal ROIC of 11.26%, the WACC, because dcf.terminal.terminal_roic is null. That is the competitive-equilibrium assumption: growth in perpetuity creates no value, and the terminal value is NOPAT/WACC whatever g is set to."
    ],
    "per_share": {
     "exit_multiple": null,
     "gordon": 110.542,
     "value_driver": 96.7433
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
      "high": 1026.85,
      "label": "Comps: EV/Revenue",
      "low": 494.529
     },
     {
      "high": 975.878,
      "label": "Comps: EV/Gross Profit",
      "low": 458.705
     },
     {
      "high": 144.502,
      "label": "DCF: Gordon growth",
      "low": 91.6893
     }
    ],
    "subtitle": "TTM to 2026-07-31. DCF bands span the sensitivity grids."
   },
   "price": {
    "close": 358.38,
    "date": "2026-09-09",
    "high_52w": 472.29,
    "low_52w": 225.95,
    "year": {
     "2025-09-09": 331.09,
     "2025-09-10": 334.87,
     "2025-09-11": 332.1,
     "2025-09-12": 330.1,
     "2025-09-15": 333.97,
     "2025-09-16": 327.37,
     "2025-09-17": 315.38,
     "2025-09-18": 316.3,
     "2025-09-19": 323.43,
     "2025-09-22": 323.59,
     "2025-09-23": 318.96,
     "2025-09-24": 315.3,
     "2025-09-25": 315.32,
     "2025-09-26": 318.41,
     "2025-09-29": 317.0,
     "2025-09-30": 310.38,
     "2025-10-01": 321.53,
     "2025-10-02": 326.29,
     "2025-10-03": 321.21,
     "2025-10-06": 321.93,
     "2025-10-07": 318.46,
     "2025-10-08": 326.78,
     "2025-10-09": 331.48,
     "2025-10-10": 314.44,
     "2025-10-13": 319.21,
     "2025-10-14": 313.81,
     "2025-10-15": 317.83,
     "2025-10-16": 314.35,
     "2025-10-17": 318.53,
     "2025-10-20": 327.41,
     "2025-10-21": 325.76,
     "2025-10-22": 325.1,
     "2025-10-23": 330.01,
     "2025-10-24": 333.57,
     "2025-10-27": 340.17,
     "2025-10-28": 336.46,
     "2025-10-29": 340.53,
     "2025-10-30": 347.54,
     "2025-10-31": 359.82,
     "2025-11-03": 369.05,
     "2025-11-04": 355.84,
     "2025-11-05": 350.28,
     "2025-11-06": 355.83,
     "2025-11-07": 361.04,
     "2025-11-10": 373.89,
     "2025-11-11": 371.42,
     "2025-11-12": 365.38,
     "2025-11-13": 351.14,
     "2025-11-14": 352.61,
     "2025-11-17": 339.6,
     "2025-11-18": 337.86,
     "2025-11-19": 337.19,
     "2025-11-20": 329.09,
     "2025-11-21": 321.18,
     "2025-11-24": 330.63,
     "2025-11-25": 331.75,
     "2025-11-26": 326.27,
     "2025-11-28": 332.37,
     "2025-12-01": 328.87,
     "2025-12-02": 401.99,
     "2025-12-03": 405.94,
     "2025-12-04": 396.73,
     "2025-12-05": 409.62,
     "2025-12-08": 418.71,
     "2025-12-09": 414.06,
     "2025-12-10": 427.41,
     "2025-12-11": 420.39,
     "2025-12-12": 419.0,
     "2025-12-15": 416.0,
     "2025-12-16": 421.5,
     "2025-12-17": 412.35,
     "2025-12-18": 425.2,
     "2025-12-19": 430.64,
     "2025-12-22": 439.68,
     "2025-12-23": 437.13,
     "2025-12-24": 435.51,
     "2025-12-26": 435.85,
     "2025-12-29": 423.14,
     "2025-12-30": 421.23,
     "2025-12-31": 419.69,
     "2026-01-02": 399.65,
     "2026-01-05": 420.82,
     "2026-01-06": 435.86,
     "2026-01-07": 440.6,
     "2026-01-08": 413.52,
     "2026-01-09": 408.12,
     "2026-01-12": 418.19,
     "2026-01-13": 411.19,
     "2026-01-14": 386.89,
     "2026-01-15": 389.2,
     "2026-01-16": 399.76,
     "2026-01-20": 384.82,
     "2026-01-21": 381.44,
     "2026-01-22": 404.64,
     "2026-01-23": 398.69,
     "2026-01-26": 411.25,
     "2026-01-27": 411.89,
     "2026-01-28": 411.04,
     "2026-01-29": 374.02,
     "2026-01-30": 371.33,
     "2026-02-02": 372.68,
     "2026-02-03": 346.06,
     "2026-02-04": 337.6,
     "2026-02-05": 326.5,
     "2026-02-06": 344.35,
     "2026-02-09": 357.77,
     "2026-02-10": 377.26,
     "2026-02-11": 364.46,
     "2026-02-12": 356.74,
     "2026-02-13": 368.4,
     "2026-02-17": 354.36,
     "2026-02-18": 363.07,
     "2026-02-19": 355.89,
     "2026-02-20": 344.56,
     "2026-02-23": 305.37,
     "2026-02-24": 312.51,
     "2026-02-25": 314.99,
     "2026-02-26": 336.61,
     "2026-02-27": 328.47,
     "2026-03-02": 325.01,
     "2026-03-03": 252.73,
     "2026-03-04": 248.01,
     "2026-03-05": 263.93,
     "2026-03-06": 270.47,
     "2026-03-09": 271.74,
     "2026-03-10": 270.56,
     "2026-03-11": 270.57,
     "2026-03-12": 260.68,
     "2026-03-13": 260.5,
     "2026-03-16": 266.95,
     "2026-03-17": 272.27,
     "2026-03-18": 268.52,
     "2026-03-19": 270.16,
     "2026-03-20": 261.16,
     "2026-03-23": 273.25,
     "2026-03-24": 253.76,
     "2026-03-25": 246.54,
     "2026-03-26": 241.28,
     "2026-03-27": 235.51,
     "2026-03-30": 235.21,
     "2026-03-31": 244.77,
     "2026-04-01": 249.36,
     "2026-04-02": 253.12,
     "2026-04-06": 255.01,
     "2026-04-07": 254.08,
     "2026-04-08": 250.32,
     "2026-04-09": 229.49,
     "2026-04-10": 225.95,
     "2026-04-13": 236.14,
     "2026-04-14": 233.6,
     "2026-04-15": 244.06,
     "2026-04-16": 251.14,
     "2026-04-17": 263.38,
     "2026-04-20": 264.11,
     "2026-04-21": 261.43,
     "2026-04-22": 269.54,
     "2026-04-23": 258.11,
     "2026-04-24": 253.59,
     "2026-04-27": 264.38,
     "2026-04-28": 258.2,
     "2026-04-29": 258.29,
     "2026-04-30": 250.83,
     "2026-05-01": 263.46,
     "2026-05-04": 264.69,
     "2026-05-05": 266.68,
     "2026-05-06": 265.26,
     "2026-05-07": 293.42,
     "2026-05-08": 299.47,
     "2026-05-11": 294.65,
     "2026-05-12": 308.72,
     "2026-05-13": 303.0,
     "2026-05-14": 303.09,
     "2026-05-15": 312.16,
     "2026-05-18": 330.0,
     "2026-05-19": 334.68,
     "2026-05-20": 329.14,
     "2026-05-21": 317.5,
     "2026-05-22": 326.13,
     "2026-05-26": 307.35,
     "2026-05-27": 294.46,
     "2026-05-28": 325.68,
     "2026-05-29": 335.55,
     "2026-06-01": 403.88,
     "2026-06-02": 398.46,
     "2026-06-03": 368.32,
     "2026-06-04": 380.18,
     "2026-06-05": 350.74,
     "2026-06-08": 352.56,
     "2026-06-09": 340.28,
     "2026-06-10": 348.28,
     "2026-06-11": 354.41,
     "2026-06-12": 342.8,
     "2026-06-15": 354.18,
     "2026-06-16": 348.81,
     "2026-06-17": 334.69,
     "2026-06-18": 332.75,
     "2026-06-22": 319.16,
     "2026-06-23": 320.97,
     "2026-06-24": 302.44,
     "2026-06-25": 294.1,
     "2026-06-26": 314.01,
     "2026-06-29": 338.18,
     "2026-06-30": 335.9,
     "2026-07-01": 359.38,
     "2026-07-02": 354.88,
     "2026-07-06": 357.91,
     "2026-07-07": 361.32,
     "2026-07-08": 359.4,
     "2026-07-09": 362.87,
     "2026-07-10": 342.08,
     "2026-07-13": 337.97,
     "2026-07-14": 344.67,
     "2026-07-15": 333.04,
     "2026-07-16": 328.6,
     "2026-07-17": 312.33,
     "2026-07-20": 323.36,
     "2026-07-21": 307.65,
     "2026-07-22": 304.97,
     "2026-07-23": 299.14,
     "2026-07-24": 298.22,
     "2026-07-27": 309.71,
     "2026-07-28": 310.62,
     "2026-07-29": 321.1,
     "2026-07-30": 325.88,
     "2026-07-31": 337.48,
     "2026-08-03": 357.97,
     "2026-08-04": 380.04,
     "2026-08-05": 376.36,
     "2026-08-06": 370.0,
     "2026-08-07": 398.8,
     "2026-08-10": 416.67,
     "2026-08-11": 439.16,
     "2026-08-12": 437.83,
     "2026-08-13": 472.29,
     "2026-08-14": 460.33,
     "2026-08-17": 438.7,
     "2026-08-18": 434.62,
     "2026-08-19": 440.53,
     "2026-08-20": 420.37,
     "2026-08-21": 430.83,
     "2026-08-24": 402.69,
     "2026-08-25": 404.92,
     "2026-08-26": 406.11,
     "2026-08-27": 440.58,
     "2026-08-28": 446.62,
     "2026-08-31": 453.37,
     "2026-09-01": 434.21,
     "2026-09-02": 375.4,
     "2026-09-03": 384.45,
     "2026-09-04": 368.74,
     "2026-09-08": 356.0,
     "2026-09-09": 358.38
    }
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
       118.956,
       124.107,
       129.968,
       136.697,
       144.502
      ],
      [
       110.396,
       114.601,
       119.331,
       124.69,
       130.815
      ],
      [
       103.178,
       106.661,
       110.542,
       114.894,
       119.806
      ],
      [
       97.0126,
       99.9353,
       103.165,
       106.754,
       110.765
      ],
      [
       91.6893,
       94.1684,
       96.8893,
       99.8891,
       103.213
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
      "raw_urls": {
       "RevenueFromContractWithCustomerExcludingAssessedTax": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/RevenueFromContractWithCustomerExcludingAssessedTax.json"
      },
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
      "raw_urls": {
       "GrossProfit": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/GrossProfit.json"
      },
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
      "raw_urls": {
       "OperatingIncomeLoss": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/OperatingIncomeLoss.json"
      },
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
      "pct_of_revenue": 0.00823029,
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
      "raw_urls": {
       "DepreciationDepletionAndAmortization": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/DepreciationDepletionAndAmortization.json"
      },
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
      "raw_urls": {
       "ShareBasedCompensation": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/ShareBasedCompensation.json"
      },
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
      "pct_of_revenue": 0.0211649,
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
      "raw_urls": {
       "NetIncomeLoss": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/NetIncomeLoss.json"
      },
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
      "pct_of_revenue": 0.00273217,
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
      "raw_urls": {
       "PaymentsToAcquirePropertyPlantAndEquipment": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/PaymentsToAcquirePropertyPlantAndEquipment.json"
      },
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
      "raw_urls": {},
      "source": "derived",
      "tag": "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue - AvailableForSaleSecuritiesDebtSecuritiesCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent + FinanceLeaseLiabilityCurrent",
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
      "periods": [],
      "raw_urls": {
       "WeightedAverageNumberOfDilutedSharesOutstanding": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001441816/us-gaap/WeightedAverageNumberOfDilutedSharesOutstanding.json"
      },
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
      "note": "only stale tags found: SeniorNotesCurrent (last dated 2024-10-31); read as zero",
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
      "note": "only stale tags found: ConvertibleDebtNoncurrent (last dated 2025-01-31); read as zero",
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
      "concept": "long-term investments",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "EquitySecuritiesWithoutReadilyDeterminableFairValueAmount"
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
      "concept": "common equity",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "StockholdersEquity"
     },
     {
      "concept": "goodwill",
      "filed": "2026-09-01",
      "form": "10-Q",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "Goodwill"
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
      "tag": "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue - AvailableForSaleSecuritiesDebtSecuritiesCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent + FinanceLeaseLiabilityCurrent"
     }
    ],
    "short_name": "MongoDB",
    "ticker": "MDB",
    "ttm_end": "2026-07-31",
    "warnings": []
   },
   "valued": true,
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
      "source": "Hamada on each peer's raw OLS slope at its own D/E and a 24.0% tax rate, then the median",
      "value": 1.28546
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
      "source": "$358.38 x 81.5mm diluted shares",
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
      "kind": "weight",
      "label": "Weight of equity",
      "source": "E / (D + E) on 29,241mm",
      "value": 0.999097
     },
     {
      "kind": "weight",
      "label": "Weight of debt",
      "source": "D / (D + E) on gross debt, not net",
      "value": 0.00090347
     },
     {
      "kind": "rate",
      "label": "Cost of equity",
      "source": "CAPM: risk-free + beta x ERP",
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
    "enterprise_value": 24817.3,
    "notes": [
     "Convertible notes of 1,696mm are carried as debt because no conversion price was supplied. If they are in the money, their shares are already inside diluted WASO, so enterprise value is overstated by up to that amount. Set convertibles.conversion_price from the notes footnote to resolve this.",
     "Enterprise value sits 1,795mm below the market capitalisation because cash and investments of 3,491mm exceed the 1,696mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this."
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
      "- Long-term investments",
      -17.3
     ],
     [
      "Enterprise value",
      24817.3
     ]
    ]
   },
   "comps": {
    "exclusions": [],
    "flags": [
     {
      "flag": "Convertible notes of 986mm are carried as debt because no conversion price was supplied. If they are in the money, their shares are already inside diluted WASO, so enterprise value is overstated by up to that amount. Value DDOG as the target, with the conversion price from its notes footnote, to resolve this.",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 4,000mm below the market capitalisation because cash and investments of 4,985mm exceed the 986mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBITDA is NM: 921x exceeds the 100x cut-off on an EBITDA margin of 2.2%.",
      "ticker": "DDOG"
     },
     {
      "flag": "EV/EBIT is NM: 4,817x exceeds the 100x cut-off on an EBIT margin of 0.4%.",
      "ticker": "DDOG"
     },
     {
      "flag": "P/E is NM: 465x exceeds the 75x cut-off on a net margin of 4.5%.",
      "ticker": "DDOG"
     },
     {
      "flag": "Enterprise value sits 4,299mm below the market capitalisation because cash and investments of 5,083mm exceed the 784mm ahead of the common: 746mm of debt and 38mm of minority interest. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBITDA is NM: EBITDA (after operating lease cost, per ASC 842) cannot be formed from this filer's tags.",
      "ticker": "CRWD"
     },
     {
      "flag": "EV/EBIT is NM: the EBIT margin is -2.5%.",
      "ticker": "CRWD"
     },
     {
      "flag": "P/E is NM: 4,724x exceeds the 75x cut-off on a net margin of 0.8%.",
      "ticker": "CRWD"
     },
     {
      "flag": "Enterprise value sits 2,422mm below the market capitalisation because cash and investments of 2,448mm exceed the 26mm of debt ahead of the common. Read it against the balance sheet: a debt figure that failed to resolve looks exactly like this.",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBITDA is NM: 3,198x exceeds the 100x cut-off on an EBITDA margin of 0.3%.",
      "ticker": "MDB"
     },
     {
      "flag": "EV/EBIT is NM: the EBIT margin is -0.5%.",
      "ticker": "MDB"
     },
     {
      "flag": "P/E is NM: 496x exceeds the 75x cut-off on a net margin of 2.1%.",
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
       14.7289,
       29.2098,
       49378.8,
       97926.4,
       319.4,
       622.408
      ],
      [
       3,
       2574.89,
       19.0924,
       38.1311,
       49161.0,
       98183.6,
       318.04,
       624.013
      ]
     ]
    },
    "notes": [
     "Enterprise value follows one lease convention for the target and every peer: operating leases excluded, EBITDA basis (ASC 842).",
     "Earnings multiples divide by EBITDA and EBIT after rent, so the lease liability is left out of the enterprise value above them.",
     "Percentiles use numpy's linear interpolation between order statistics. With a small set they are interpolated values, not observed trades.",
     "Rule of 40 is TTM revenue growth plus TTM EBITDA margin, in points. The free cash flow margin variant is common in growth equity; EBITDA margin is used here because it is available for the whole set from filings alone.",
     "EV/EBITDA is not applied: no peer in the set produced a meaningful EV/EBITDA, so there is no percentile to apply.",
     "EV/EBIT is not applied: ZS's own EBIT of -133mm is not positive. A positive multiple on a negative denominator returns a negative value, which is not a valuation. No peer produced a meaningful EV/EBIT either.",
     "P/E is not applied: ZS's own net income of -63mm is not positive. A positive multiple on a negative denominator returns a negative value, which is not a valuation. No peer produced a meaningful P/E either."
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
       9.62791,
       13.2456,
       null,
       null,
       null
      ],
      [
       14.7289,
       19.0924,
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
       29.2098,
       38.1311,
       null,
       null,
       null
      ],
      [
       38.5897,
       51.3229,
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
       0.0215341,
       19.8298,
       24.9393,
       null,
       null,
       null
      ],
      [
       207.8,
       212535.0,
       208236.0,
       5396.15,
       0.243036,
       0.7519,
       null,
       38.5897,
       51.3229,
       null,
       null,
       null
      ],
      [
       358.38,
       29214.2,
       26792.3,
       2782.77,
       0.254523,
       0.726877,
       0.00301103,
       9.62791,
       13.2456,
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
     "FLAG: Gordon terminal value is 83% of enterprise value, above the 75% mark, so the terminal assumption decides most of this valuation. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Value-driver terminal value is 80% of enterprise value, above the 75% mark, so the terminal assumption decides most of this valuation. Extending the explicit period until the business is mature moves the judgment into years that can be argued about.",
     "FLAG: Steady-state reinvestment at 2.50% growth is 23mm on 936mm of NOPAT, a reinvestment rate of 2.5%. It implies a terminal ROIC of 100.5%, above the 60% mark. A perpetual return that far above the cost of capital assumes no competitor ever arrives.",
     "The value driver runs at ROIC equal to the 12.85% WACC, so its terminal value is NOPAT/WACC, 7,286mm, and the 2.50% growth rate changes it by nothing at all. Growth priced at the cost of capital is worth exactly what it costs.",
     "Value-driver terminal value of 7,286mm against 8,821mm for Gordon on the same steady state. The two are one statement whenever the reinvestment agrees: Gordon spends 23mm in the first perpetuity year, capex plus the working-capital change less D&A, and the value driver derives 182mm, being 2.50% growth at a 12.85% return on 936mm of NOPAT. The value driver reinvests 159mm more, which is 1,535mm off the terminal value.",
     "Gordon as reported is 8,890mm, struck on the final explicit year grown at 2.50% rather than on that steady state. The difference between the two Gordon figures is the shortcut flow, not a difference of method.",
     "Capex is assumed at 3.0% of revenue against a trailing 8.3%. The gap is deliberate or it is an oversight; it is not neutral.",
     "NOPAT is struck at a 24.0% tax rate, with no benefit taken on a loss year, since a loss creates a carryforward rather than a refund, and the carryforward is not valued."
    ],
    "enterprise_value": {
     "exit_multiple": null,
     "gordon": 6245.33,
     "value_driver": 5314.04
    },
    "equity_value": {
     "exit_multiple": null,
     "gordon": 8040.42,
     "value_driver": 7109.14
    },
    "headline": "gordon",
    "notes": [
     "SBC is left inside EBIT, where the filer charged it. Nothing is added back, because nothing was taken out.",
     "Working capital is carried at -5.0% of revenue, so growth releases cash: customers are billed ahead of delivery. The year-one change is measured against that same ratio applied to TTM revenue, not against the reported -1,339mm, which is -40.0% of revenue once current debt and leases are taken out. Measuring from the ratio keeps the path free of a one-time step that was never an operating event. Setting dcf.nwc_pct_revenue to the reported ratio starts the path from the balance instead.",
     "The exit method is omitted: dcf.exit_multiple is not set, and the comps supplied no peer median EV/EBITDA to use in its place. A multiple is not invented here.",
     "The value-driver terminal value uses a terminal ROIC of 12.85%, the WACC, because dcf.terminal.terminal_roic is null. That is the competitive-equilibrium assumption: growth in perpetuity creates no value, and the terminal value is NOPAT/WACC whatever g is set to."
    ],
    "per_share": {
     "exit_multiple": null,
     "gordon": 50.184,
     "value_driver": 44.3714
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
      "high": 622.408,
      "label": "Comps: EV/Revenue",
      "low": 319.4
     },
     {
      "high": 624.013,
      "label": "Comps: EV/Gross Profit",
      "low": 318.04
     },
     {
      "high": 63.8941,
      "label": "DCF: Gordon growth",
      "low": 41.8315
     }
    ],
    "subtitle": "TTM to 2026-07-31. DCF bands span the sensitivity grids."
   },
   "price": {
    "close": 166.1,
    "date": "2026-09-09",
    "high_52w": 336.27,
    "low_52w": 118.05,
    "year": {
     "2025-09-09": 282.29,
     "2025-09-10": 278.79,
     "2025-09-11": 286.66,
     "2025-09-12": 283.19,
     "2025-09-15": 285.66,
     "2025-09-16": 281.96,
     "2025-09-17": 279.46,
     "2025-09-18": 291.11,
     "2025-09-19": 294.27,
     "2025-09-22": 291.57,
     "2025-09-23": 289.29,
     "2025-09-24": 284.42,
     "2025-09-25": 286.66,
     "2025-09-26": 294.65,
     "2025-09-29": 296.9,
     "2025-09-30": 299.66,
     "2025-10-01": 304.53,
     "2025-10-02": 307.58,
     "2025-10-03": 305.41,
     "2025-10-06": 305.24,
     "2025-10-07": 292.75,
     "2025-10-08": 313.89,
     "2025-10-09": 315.21,
     "2025-10-10": 309.88,
     "2025-10-13": 313.04,
     "2025-10-14": 301.8,
     "2025-10-15": 302.35,
     "2025-10-16": 299.24,
     "2025-10-17": 300.25,
     "2025-10-20": 305.9,
     "2025-10-21": 310.37,
     "2025-10-22": 307.92,
     "2025-10-23": 318.77,
     "2025-10-24": 323.0,
     "2025-10-27": 326.33,
     "2025-10-28": 328.98,
     "2025-10-29": 320.96,
     "2025-10-30": 322.04,
     "2025-10-31": 331.14,
     "2025-11-03": 336.27,
     "2025-11-04": 328.3,
     "2025-11-05": 323.9,
     "2025-11-06": 317.92,
     "2025-11-07": 320.01,
     "2025-11-10": 328.9,
     "2025-11-11": 331.29,
     "2025-11-12": 317.08,
     "2025-11-13": 308.6,
     "2025-11-14": 299.45,
     "2025-11-17": 294.92,
     "2025-11-18": 293.11,
     "2025-11-19": 291.81,
     "2025-11-20": 279.73,
     "2025-11-21": 275.01,
     "2025-11-24": 280.35,
     "2025-11-25": 289.73,
     "2025-11-26": 251.97,
     "2025-11-28": 251.5,
     "2025-12-01": 243.28,
     "2025-12-02": 241.68,
     "2025-12-03": 243.66,
     "2025-12-04": 241.85,
     "2025-12-05": 242.68,
     "2025-12-08": 244.88,
     "2025-12-09": 243.01,
     "2025-12-10": 243.29,
     "2025-12-11": 242.08,
     "2025-12-12": 236.28,
     "2025-12-15": 230.31,
     "2025-12-16": 232.78,
     "2025-12-17": 226.43,
     "2025-12-18": 231.09,
     "2025-12-19": 232.55,
     "2025-12-22": 232.05,
     "2025-12-23": 229.32,
     "2025-12-24": 229.6,
     "2025-12-26": 230.52,
     "2025-12-29": 228.02,
     "2025-12-30": 227.42,
     "2025-12-31": 224.92,
     "2026-01-02": 220.57,
     "2026-01-05": 222.76,
     "2026-01-06": 222.03,
     "2026-01-07": 231.16,
     "2026-01-08": 220.32,
     "2026-01-09": 216.73,
     "2026-01-12": 216.63,
     "2026-01-13": 216.845,
     "2026-01-14": 214.27,
     "2026-01-15": 210.58,
     "2026-01-16": 213.98,
     "2026-01-20": 206.32,
     "2026-01-21": 208.66,
     "2026-01-22": 208.31,
     "2026-01-23": 209.62,
     "2026-01-26": 214.55,
     "2026-01-27": 219.67,
     "2026-01-28": 213.95,
     "2026-01-29": 200.63,
     "2026-01-30": 200.01,
     "2026-02-02": 200.61,
     "2026-02-03": 188.05,
     "2026-02-04": 185.79,
     "2026-02-05": 169.39,
     "2026-02-06": 167.33,
     "2026-02-09": 170.18,
     "2026-02-10": 174.34,
     "2026-02-11": 171.0,
     "2026-02-12": 170.9,
     "2026-02-13": 177.72,
     "2026-02-17": 172.59,
     "2026-02-18": 172.13,
     "2026-02-19": 168.99,
     "2026-02-20": 159.75,
     "2026-02-23": 143.28,
     "2026-02-24": 149.36,
     "2026-02-25": 155.7,
     "2026-02-26": 167.36,
     "2026-02-27": 146.99,
     "2026-03-02": 148.58,
     "2026-03-03": 154.67,
     "2026-03-04": 156.21,
     "2026-03-05": 161.96,
     "2026-03-06": 164.06,
     "2026-03-09": 162.62,
     "2026-03-10": 156.61,
     "2026-03-11": 153.81,
     "2026-03-12": 151.61,
     "2026-03-13": 153.76,
     "2026-03-16": 153.69,
     "2026-03-17": 156.0,
     "2026-03-18": 155.99,
     "2026-03-19": 155.4,
     "2026-03-20": 151.47,
     "2026-03-23": 151.8,
     "2026-03-24": 139.41,
     "2026-03-25": 139.44,
     "2026-03-26": 141.5,
     "2026-03-27": 133.16,
     "2026-03-30": 137.26,
     "2026-03-31": 140.29,
     "2026-04-01": 136.67,
     "2026-04-02": 138.56,
     "2026-04-06": 139.52,
     "2026-04-07": 142.09,
     "2026-04-08": 137.85,
     "2026-04-09": 122.23,
     "2026-04-10": 118.05,
     "2026-04-13": 122.62,
     "2026-04-14": 122.68,
     "2026-04-15": 131.01,
     "2026-04-16": 134.33,
     "2026-04-17": 134.68,
     "2026-04-20": 134.8,
     "2026-04-21": 139.61,
     "2026-04-22": 142.66,
     "2026-04-23": 132.97,
     "2026-04-24": 135.5,
     "2026-04-27": 134.11,
     "2026-04-28": 136.07,
     "2026-04-29": 134.73,
     "2026-04-30": 130.68,
     "2026-05-01": 139.81,
     "2026-05-04": 142.2,
     "2026-05-05": 141.36,
     "2026-05-06": 138.83,
     "2026-05-07": 152.79,
     "2026-05-08": 152.13,
     "2026-05-11": 148.87,
     "2026-05-12": 146.17,
     "2026-05-13": 152.43,
     "2026-05-14": 153.7,
     "2026-05-15": 161.05,
     "2026-05-18": 174.69,
     "2026-05-19": 175.25,
     "2026-05-20": 174.45,
     "2026-05-21": 171.01,
     "2026-05-22": 182.37,
     "2026-05-26": 184.6,
     "2026-05-27": 126.41,
     "2026-05-28": 130.04,
     "2026-05-29": 139.73,
     "2026-06-01": 155.71,
     "2026-06-02": 144.15,
     "2026-06-03": 134.37,
     "2026-06-04": 135.26,
     "2026-06-05": 130.78,
     "2026-06-08": 129.25,
     "2026-06-09": 125.84,
     "2026-06-10": 124.73,
     "2026-06-11": 126.11,
     "2026-06-12": 129.52,
     "2026-06-15": 130.42,
     "2026-06-16": 127.23,
     "2026-06-17": 124.38,
     "2026-06-18": 124.85,
     "2026-06-22": 124.06,
     "2026-06-23": 126.17,
     "2026-06-24": 127.27,
     "2026-06-25": 123.8,
     "2026-06-26": 132.26,
     "2026-06-29": 137.6,
     "2026-06-30": 141.15,
     "2026-07-01": 146.45,
     "2026-07-02": 147.33,
     "2026-07-06": 150.42,
     "2026-07-07": 149.5,
     "2026-07-08": 143.55,
     "2026-07-09": 147.12,
     "2026-07-10": 139.27,
     "2026-07-13": 141.82,
     "2026-07-14": 152.09,
     "2026-07-15": 148.19,
     "2026-07-16": 146.43,
     "2026-07-17": 149.94,
     "2026-07-20": 149.82,
     "2026-07-21": 148.72,
     "2026-07-22": 142.26,
     "2026-07-23": 139.7,
     "2026-07-24": 142.32,
     "2026-07-27": 147.3,
     "2026-07-28": 151.63,
     "2026-07-29": 153.77,
     "2026-07-30": 148.39,
     "2026-07-31": 151.2,
     "2026-08-03": 154.46,
     "2026-08-04": 163.22,
     "2026-08-05": 161.65,
     "2026-08-06": 162.6,
     "2026-08-07": 168.68,
     "2026-08-10": 176.68,
     "2026-08-11": 178.55,
     "2026-08-12": 177.32,
     "2026-08-13": 188.18,
     "2026-08-14": 183.6,
     "2026-08-17": 184.44,
     "2026-08-18": 185.7,
     "2026-08-19": 184.6,
     "2026-08-20": 174.95,
     "2026-08-21": 181.745,
     "2026-08-24": 176.06,
     "2026-08-25": 168.42,
     "2026-08-26": 170.31,
     "2026-08-27": 187.3,
     "2026-08-28": 184.23,
     "2026-08-31": 188.385,
     "2026-09-01": 178.37,
     "2026-09-02": 172.73,
     "2026-09-03": 177.8,
     "2026-09-04": 169.8,
     "2026-09-08": 161.94,
     "2026-09-09": 166.1
    }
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
       53.9428,
       56.0314,
       58.3561,
       60.9592,
       63.8941
      ],
      [
       50.2497,
       52.0046,
       53.9424,
       56.0932,
       58.4941
      ],
      [
       47.0591,
       48.5495,
       50.184,
       51.9844,
       53.9774
      ],
      [
       44.277,
       45.5546,
       46.9474,
       48.4716,
       50.1467
      ],
      [
       41.8315,
       42.9358,
       44.1332,
       45.4362,
       46.8593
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
      "raw_urls": {
       "RevenueFromContractWithCustomerExcludingAssessedTax": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/RevenueFromContractWithCustomerExcludingAssessedTax.json"
      },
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
      "raw_urls": {
       "GrossProfit": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/GrossProfit.json"
      },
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
      "raw_urls": {
       "OperatingIncomeLoss": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/OperatingIncomeLoss.json"
      },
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
      "pct_of_revenue": 0.0443081,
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
      "raw_urls": {
       "DepreciationDepletionAndAmortization": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/DepreciationDepletionAndAmortization.json"
      },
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
      "raw_urls": {
       "ShareBasedCompensation": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/ShareBasedCompensation.json"
      },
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
      "pct_of_revenue": -0.0188452,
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
      "raw_urls": {
       "NetIncomeLoss": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/NetIncomeLoss.json"
      },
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
      "pct_of_revenue": 0.082715,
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
      "raw_urls": {
       "PaymentsToAcquirePropertyPlantAndEquipment": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/PaymentsToAcquirePropertyPlantAndEquipment.json"
      },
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
      "raw_urls": {},
      "source": "derived",
      "tag": "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue - DebtSecuritiesAvailableForSaleExcludingAccruedInterestCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent",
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
      "periods": [],
      "raw_urls": {
       "WeightedAverageNumberOfDilutedSharesOutstanding": "https://data.sec.gov/api/xbrl/companyconcept/CIK0001713683/us-gaap/WeightedAverageNumberOfDilutedSharesOutstanding.json"
      },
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
      "note": "only stale tags found: LongTermDebt (last dated 2025-04-30); read as zero",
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
      "note": "only stale tags found: LongTermDebt (last dated 2025-04-30); read as zero",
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
      "note": "only stale tags found: ConvertibleNotesPayableCurrent (last dated 2025-07-31); read as zero",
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
      "concept": "long-term investments",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "EquitySecuritiesWithoutReadilyDeterminableFairValueAmount"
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
      "concept": "common equity",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "StockholdersEquity"
     },
     {
      "concept": "goodwill",
      "filed": "2026-09-03",
      "form": "10-K",
      "method": "balance sheet, latest instant",
      "note": null,
      "period": "2026-07-31",
      "tag": "Goodwill"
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
      "tag": "AssetsCurrent - CashAndCashEquivalentsAtCarryingValue - DebtSecuritiesAvailableForSaleExcludingAccruedInterestCurrent - LiabilitiesCurrent + OperatingLeaseLiabilityCurrent"
     }
    ],
    "short_name": "Zscaler",
    "ticker": "ZS",
    "ttm_end": "2026-07-31",
    "warnings": []
   },
   "valued": true,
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
      "source": "Hamada on each peer's raw OLS slope at its own D/E and a 24.0% tax rate, then the median",
      "value": 1.6241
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
      "source": "$166.10 x 160.2mm diluted shares",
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
      "kind": "weight",
      "label": "Weight of equity",
      "source": "E / (D + E) on 28,309mm",
      "value": 0.940077
     },
     {
      "kind": "weight",
      "label": "Weight of debt",
      "source": "D / (D + E) on gross debt, not net",
      "value": 0.0599234
     },
     {
      "kind": "rate",
      "label": "Cost of equity",
      "source": "CAPM: risk-free + beta x ERP",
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
 "dcf_assumptions": {
  "capex_pct_revenue": 0.03,
  "da_pct_revenue": 0.025,
  "ebit_margin_terminal": 0.2,
  "equity_risk_premium": 0.05,
  "nwc_pct_revenue": -0.05,
  "projection_years": 5,
  "revenue_growth_start": 0.2,
  "revenue_growth_terminal": 0.05,
  "terminal_growth": 0.025
 },
 "encoder": {
  "cold": {
   "ndcg": 0.3833,
   "queries": 57
  },
  "collapse": 0.155,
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
  "groups": 218,
  "headline": {
   "companies": 54,
   "company_lift": 0.3021,
   "company_t": 9.44,
   "company_win_rate": 0.9074,
   "embargo_days": 365,
   "encoder": 0.5245,
   "folds": 5,
   "lift": 0.3032,
   "popularity": 0.2214,
   "queries": 161,
   "random": 0.08124,
   "standard_error": 0.0233,
   "t": 13.0,
   "win_rate": 0.8509
  },
  "k": 10,
  "methods": [
   {
    "method": "encoder",
    "ndcg": 0.5245,
    "precision": 0.4689,
    "recall": 0.2978
   },
   {
    "method": "fundamentals cosine",
    "ndcg": 0.3712,
    "precision": 0.3267,
    "recall": 0.2023
   },
   {
    "method": "text cosine",
    "ndcg": 0.3151,
    "precision": 0.2795,
    "recall": 0.1785
   },
   {
    "method": "text lsa cosine",
    "ndcg": 0.2885,
    "precision": 0.2453,
    "recall": 0.1559
   },
   {
    "method": "size and growth",
    "ndcg": 0.2504,
    "precision": 0.2385,
    "recall": 0.15
   },
   {
    "method": "popularity prior",
    "ndcg": 0.2214,
    "precision": 0.2093,
    "recall": 0.1299
   }
  ],
  "model": {
   "batch_size": 128,
   "dim": 64,
   "dropout": 0.1,
   "fundamentals": 50,
   "held_out_pairs": 355,
   "hidden": [
    128
   ],
   "learning_rate": 0.001,
   "missing_flags": 8,
   "pairs_through": 2517,
   "parameters": 40576,
   "temperature": 0.07,
   "text_dim": 128,
   "text_weight": 0.5,
   "trained_pairs": 2162,
   "trained_through": "2026-09-08",
   "weight_decay": 0.0001
  },
  "named_outside_universe": 356,
  "named_peers": 2540,
  "names": {
   "A": "Agilent Technologies, Inc.",
   "AAPL": "Apple Inc.",
   "ABNB": "Airbnb, Inc.",
   "ACIW": "ACI Worldwide, Inc.",
   "ACN": "Accenture plc",
   "ADBE": "Adobe Inc.",
   "ADI": "Analog Devices Inc",
   "ADSK": "Autodesk, Inc.",
   "AKAM": "Akamai Technologies Inc",
   "AMAT": "Applied Materials Inc",
   "AMD": "Advanced Micro Devices Inc",
   "AMT": "American Tower Corp",
   "AMZN": "Amazon.com Inc",
   "ANET": "Arista Networks, Inc.",
   "APP": "AppLovin Corp",
   "AVGO": "Broadcom Inc.",
   "BKNG": "Booking Holdings Inc.",
   "BR": "Broadridge Financial Solutions, Inc.",
   "BSX": "Boston Scientific Corp",
   "CCI": "Crown Castle Inc.",
   "CDNS": "Cadence Design Systems Inc",
   "CHTR": "Charter Communications, Inc.",
   "CHWY": "Chewy, Inc.",
   "CIEN": "Ciena Corp",
   "CMCSA": "Comcast Corp",
   "COIN": "Coinbase Global, Inc.",
   "CRM": "Salesforce, Inc.",
   "CRWD": "CrowdStrike Holdings, Inc.",
   "CSCO": "Cisco Systems, Inc.",
   "CSGP": "CoStar Group, Inc.",
   "CTSH": "Cognizant Technology Solutions Corp",
   "CVLT": "Commvault Systems Inc",
   "DASH": "DoorDash, Inc.",
   "DBD": "Diebold Nixdorf, Inc",
   "DBX": "Dropbox, Inc.",
   "DDOG": "Datadog, Inc.",
   "DELL": "Dell Technologies Inc.",
   "DIS": "Walt Disney Co",
   "DLB": "Dolby Laboratories, Inc.",
   "DLR": "Digital Realty Trust, Inc.",
   "DOCU": "Docusign, Inc.",
   "DOV": "Dover Corp",
   "DT": "Dynatrace, Inc.",
   "DXC": "DXC Technology Co",
   "EBAY": "eBay Inc",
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
   "G": "Genpact Ltd",
   "GEN": "Gen Digital Inc.",
   "GLW": "Corning Inc",
   "GPN": "Global Payments Inc",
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
   "LHX": "L3Harris Technologies, Inc.",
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
   "NEE": "NextEra Energy Inc",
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
   "ON": "ON Semiconductor Corp",
   "ORCL": "Oracle Corp",
   "OTEX": "Open Text Corp",
   "OUT": "Outfront Media Inc.",
   "PANW": "Palo Alto Networks Inc",
   "PATH": "UiPath, Inc.",
   "PAYC": "Paycom Software, Inc.",
   "PAYX": "Paychex Inc",
   "PCTY": "Paylocity Holding Corp",
   "PG": "Procter & Gamble Co",
   "PH": "Parker-Hannifin Corp",
   "PINS": "Pinterest, Inc.",
   "PLD": "Prologis, Inc.",
   "PLTK": "Playtika Holding Corp.",
   "PLTR": "Palantir Technologies Inc.",
   "PTC": "PTC Inc.",
   "PYPL": "PayPal Holdings, Inc.",
   "QCOM": "Qualcomm Inc",
   "QLYS": "Qualys, Inc.",
   "QRVO": "Qorvo, Inc.",
   "RBLX": "Roblox Corp",
   "RNG": "RingCentral, Inc.",
   "ROK": "Rockwell Automation, Inc",
   "ROKU": "Roku, Inc",
   "ROP": "Roper Technologies Inc",
   "SBAC": "SBA Communications Corp",
   "SHOP": "Shopify Inc.",
   "SIRI": "Sirius XM Holdings Inc.",
   "SMCI": "Super Micro Computer, Inc.",
   "SNAP": "Snap Inc",
   "SNOW": "Snowflake Inc.",
   "SNPS": "Synopsys Inc",
   "SPG": "Simon Property Group Inc.",
   "SSNC": "SS&C Technologies Holdings Inc",
   "STX": "Seagate Technology Holdings plc",
   "SWKS": "Skyworks Solutions, Inc.",
   "T": "AT&T Inc.",
   "TDC": "Teradata Corp",
   "TEAM": "Atlassian Corp",
   "TEL": "TE Connectivity plc",
   "TER": "Teradyne, Inc",
   "TMUS": "T-Mobile US, Inc.",
   "TOST": "Toast, Inc.",
   "TRIP": "TripAdvisor, Inc.",
   "TRMB": "Trimble Inc.",
   "TSLA": "Tesla, Inc.",
   "TTD": "Trade Desk, Inc.",
   "TTWO": "Take-Two Interactive Software Inc",
   "TWLO": "Twilio Inc",
   "TXN": "Texas Instruments Inc",
   "TYL": "Tyler Technologies Inc",
   "U": "Unity Software Inc.",
   "UBER": "Uber Technologies, Inc",
   "VEEV": "Veeva Systems Inc",
   "VRSN": "Verisign Inc",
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
  "outside_most_named": [
   {
    "mentions": 32,
    "ticker": "HUBS"
   },
   {
    "mentions": 30,
    "ticker": "INTC"
   },
   {
    "mentions": 29,
    "ticker": "MDB"
   },
   {
    "mentions": 16,
    "ticker": "KLAC"
   },
   {
    "mentions": 15,
    "ticker": "GOOGL"
   },
   {
    "mentions": 13,
    "ticker": "IBM"
   }
  ],
  "paired": [
   {
    "baseline": "popularity prior",
    "lift": 0.3032,
    "standard_error": 0.0233,
    "t": 13.0,
    "win_rate": 0.8509
   },
   {
    "baseline": "size and growth",
    "lift": 0.2742,
    "standard_error": 0.02123,
    "t": 12.9,
    "win_rate": 0.8261
   },
   {
    "baseline": "text lsa cosine",
    "lift": 0.2361,
    "standard_error": 0.02235,
    "t": 10.6,
    "win_rate": 0.8075
   },
   {
    "baseline": "text cosine",
    "lift": 0.2095,
    "standard_error": 0.02211,
    "t": 9.47,
    "win_rate": 0.764
   },
   {
    "baseline": "fundamentals cosine",
    "lift": 0.1534,
    "standard_error": 0.01945,
    "t": 7.89,
    "win_rate": 0.7391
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
     "encoder": 0.3558,
     "fundamentals cosine": 0.5424,
     "popularity prior": 0.2489,
     "size and growth": 0.2462,
     "text cosine": 0.11,
     "text lsa cosine": 0.7223
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1559720/000119312525096938/0001193125-25-096938-index.htm",
    "ranked": {
     "encoder": [
      "BKNG",
      "U",
      "DBX",
      "EXPE",
      "WBD",
      "PLD",
      "TRIP",
      "DASH",
      "NOW",
      "TOST"
     ],
     "fundamentals cosine": [
      "INTU",
      "NOW",
      "BKNG",
      "WBD",
      "MRVL",
      "AVGO",
      "DASH",
      "DDOG",
      "ROP",
      "SIRI"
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
     "encoder": 0.4153,
     "fundamentals cosine": 0.5101,
     "popularity prior": 0.224,
     "size and growth": 0.1732,
     "text cosine": 0.06943,
     "text lsa cosine": 0.1518
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1559720/000119312526175062/0001193125-26-175062-index.htm",
    "ranked": {
     "encoder": [
      "XYZ",
      "EBAY",
      "DASH",
      "FIS",
      "ADBE",
      "EQIX",
      "WDAY",
      "PYPL",
      "EXPE",
      "WBD"
     ],
     "fundamentals cosine": [
      "INTU",
      "WDAY",
      "ADBE",
      "CRM",
      "NOW",
      "CSCO",
      "AVGO",
      "PYPL",
      "FIS",
      "ADSK"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "QCOM",
      "AMD",
      "TWLO",
      "AVGO",
      "CRWD"
     ],
     "text cosine": [
      "TOST",
      "ETSY",
      "YELP",
      "TRIP",
      "ZG",
      "EBAY",
      "EXPE",
      "XYZ",
      "RBLX",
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
     "encoder": 0.224,
     "fundamentals cosine": 0.5384,
     "popularity prior": 0.1546,
     "size and growth": 0.2201,
     "text cosine": 0.2863,
     "text lsa cosine": 0.2201
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/796343/000079634324000051/0000796343-24-000051-index.htm",
    "ranked": {
     "encoder": [
      "EXPE",
      "MSFT",
      "CSGP",
      "TSLA",
      "ORCL",
      "ACN",
      "TRIP",
      "APP",
      "MU",
      "NYT"
     ],
     "fundamentals cosine": [
      "CSCO",
      "ADSK",
      "MSFT",
      "AVGO",
      "NTAP",
      "FFIV",
      "CDNS",
      "INTU",
      "PTC",
      "AMAT"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "AVGO",
      "ADI",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "CSCO",
      "FFIV",
      "EBAY",
      "SNPS",
      "ACN",
      "T",
      "LRCX",
      "PH",
      "ADSK",
      "EXR"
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
     "encoder": 0.6722,
     "fundamentals cosine": 0.6521,
     "popularity prior": 0.6722,
     "size and growth": 0.1389,
     "text cosine": 0.07336,
     "text lsa cosine": 0.2736
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/796343/000079634325000048/0000796343-25-000048-index.htm",
    "ranked": {
     "encoder": [
      "CRM",
      "INTU",
      "NFLX",
      "EXPE",
      "HPE",
      "XYZ",
      "CSCO",
      "EQIX",
      "ORCL",
      "MSFT"
     ],
     "fundamentals cosine": [
      "ADSK",
      "EBAY",
      "CRM",
      "CSCO",
      "MSFT",
      "ORCL",
      "AMAT",
      "ACN",
      "BSX",
      "INTU"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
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
     "encoder": 0.5424,
     "fundamentals cosine": 0.6208,
     "popularity prior": 0.7631,
     "size and growth": 0.161,
     "text cosine": 0.137,
     "text lsa cosine": 0.3977
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/796343/000079634326000043/0000796343-26-000043-index.htm",
    "ranked": {
     "encoder": [
      "CRM",
      "INTU",
      "NOW",
      "EXPE",
      "ACN",
      "XYZ",
      "ABNB",
      "WBD",
      "UBER",
      "NEE"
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
      "NTAP",
      "ACN"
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
      "DLB",
      "GEN",
      "DOCU",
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
     "encoder": 0.5767,
     "fundamentals cosine": 0.4441,
     "popularity prior": 0.8365,
     "size and growth": 0.2212,
     "text cosine": 0.2782,
     "text lsa cosine": 0.1737
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6281/000000628124000014/0000006281-24-000014-index.htm",
    "ranked": {
     "encoder": [
      "MCHP",
      "ON",
      "AVGO",
      "BSX",
      "EXPE",
      "AMD",
      "A",
      "CSCO",
      "MSI",
      "WOLF"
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
      "NVDA",
      "AVGO",
      "MRVL",
      "INTU",
      "NTAP",
      "MCHP",
      "LRCX",
      "TXN",
      "QCOM"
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
     "encoder": 0.8604,
     "fundamentals cosine": 0.5384,
     "popularity prior": 0.3979,
     "size and growth": 0.1389,
     "text cosine": 0.2614,
     "text lsa cosine": 0.06362
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6281/000000628125000016/0000006281-25-000016-index.htm",
    "ranked": {
     "encoder": [
      "NXPI",
      "AMAT",
      "MCHP",
      "AMD",
      "TXN",
      "LRCX",
      "GLW",
      "A",
      "TEL",
      "QCOM"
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
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
     ],
     "text cosine": [
      "QRVO",
      "KEYS",
      "NXPI",
      "MPWR",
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
     "encoder": 0.5474,
     "fundamentals cosine": 0.3667,
     "popularity prior": 0.322,
     "size and growth": 0.3933,
     "text cosine": 0.2247,
     "text lsa cosine": 0.1737
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6281/000000628126000010/0000006281-26-000010-index.htm",
    "ranked": {
     "encoder": [
      "TXN",
      "MRVL",
      "MCHP",
      "GLW",
      "FLEX",
      "A",
      "SWKS",
      "ZBRA",
      "KEYS",
      "JBL"
     ],
     "fundamentals cosine": [
      "GLW",
      "TXN",
      "ZBRA",
      "AMD",
      "KEYS",
      "GPN",
      "SSNC",
      "BSX",
      "CSCO",
      "NXPI"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "NVDA",
      "WDAY",
      "AVGO",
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
     "encoder": 0.791,
     "fundamentals cosine": 0.4003,
     "popularity prior": 0.7183,
     "size and growth": 0.1737,
     "text cosine": 0.4451,
     "text lsa cosine": 0.2835
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6951/000119312524014287/0001193125-24-014287-index.htm",
    "ranked": {
     "encoder": [
      "NXPI",
      "LRCX",
      "WDC",
      "QCOM",
      "MU",
      "TXN",
      "MRVL",
      "DXC",
      "STX",
      "CSCO"
     ],
     "fundamentals cosine": [
      "TEL",
      "NXPI",
      "LRCX",
      "DOV",
      "AVGO",
      "JBL",
      "AAPL",
      "ON",
      "CSCO",
      "MSFT"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "AVGO",
      "ADI",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "SNPS",
      "LRCX",
      "MPWR",
      "GLW",
      "TER",
      "AVGO",
      "JBL",
      "NXPI",
      "KEYS",
      "MU"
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
     "encoder": 0.767,
     "fundamentals cosine": 0.2719,
     "popularity prior": 0.3128,
     "size and growth": 0.06362,
     "text cosine": 0.4229,
     "text lsa cosine": 0.1546
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6951/000119312525010409/0001193125-25-010409-index.htm",
    "ranked": {
     "encoder": [
      "NXPI",
      "AMD",
      "ADI",
      "LRCX",
      "TEL",
      "JBL",
      "GLW",
      "HPE",
      "QCOM",
      "TXN"
     ],
     "fundamentals cosine": [
      "TEL",
      "NXPI",
      "DELL",
      "HPQ",
      "DOV",
      "FLEX",
      "JBL",
      "LRCX",
      "TSLA",
      "GLW"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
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
     "encoder": 0.6294,
     "fundamentals cosine": 0.3031,
     "popularity prior": 0.3796,
     "size and growth": 0.0,
     "text cosine": 0.3223,
     "text lsa cosine": 0.1795
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/6951/000119312526027307/0001193125-26-027307-index.htm",
    "ranked": {
     "encoder": [
      "NXPI",
      "HPQ",
      "AMD",
      "FLEX",
      "GLW",
      "CSCO",
      "BSX",
      "LRCX",
      "AVGO",
      "JBL"
     ],
     "fundamentals cosine": [
      "DELL",
      "NXPI",
      "HPQ",
      "TXN",
      "XYZ",
      "JBL",
      "MSI",
      "GLW",
      "AAPL",
      "FLEX"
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
     "encoder": 0.3012,
     "fundamentals cosine": 0.06943,
     "popularity prior": 0.8512,
     "size and growth": 0.1795,
     "text cosine": 0.09479,
     "text lsa cosine": 0.11
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/2488/000119312524076513/0001193125-24-076513-index.htm",
    "ranked": {
     "encoder": [
      "QRVO",
      "SWKS",
      "MPWR",
      "TXN",
      "CVLT",
      "A",
      "QCOM",
      "MU",
      "TER",
      "ADI"
     ],
     "fundamentals cosine": [
      "WDAY",
      "XYZ",
      "CVLT",
      "DOCU",
      "PLTR",
      "ZM",
      "TTD",
      "MRVL",
      "CHWY",
      "T"
     ],
     "popularity prior": [
      "MRVL",
      "AVGO",
      "ADI",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN",
      "ADSK"
     ],
     "text cosine": [
      "MSFT",
      "CDNS",
      "DLR",
      "MCHP",
      "TER",
      "ON",
      "QLYS",
      "CSGP",
      "DOCU",
      "NYT"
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
     "encoder": 0.791,
     "fundamentals cosine": 0.4035,
     "popularity prior": 0.5014,
     "size and growth": 0.2048,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/2488/000119312525067170/0001193125-25-067170-index.htm",
    "ranked": {
     "encoder": [
      "AMAT",
      "NXPI",
      "ADI",
      "QCOM",
      "TXN",
      "LRCX",
      "GLW",
      "TEL",
      "NTAP",
      "AVGO"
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
      "NOW",
      "ADSK",
      "INTU",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY",
      "ADI"
     ],
     "text cosine": [
      "MSFT",
      "CDNS",
      "WOLF",
      "DLR",
      "TER",
      "ROP",
      "QLYS",
      "CSGP",
      "MA",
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
     "encoder": 0.6212,
     "fundamentals cosine": 0.3922,
     "popularity prior": 0.233,
     "size and growth": 0.2466,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/2488/000119312526129057/0001193125-26-129057-index.htm",
    "ranked": {
     "encoder": [
      "QCOM",
      "GLW",
      "BSX",
      "TXN",
      "LRCX",
      "CSCO",
      "AVGO",
      "AMAT",
      "FLEX",
      "TEL"
     ],
     "fundamentals cosine": [
      "GLW",
      "ADI",
      "BSX",
      "INTU",
      "MRVL",
      "MSFT",
      "AVGO",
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
      "TWLO",
      "AVGO",
      "CRWD",
      "NTAP"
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
     "encoder": 0.5036,
     "fundamentals cosine": 0.3301,
     "popularity prior": 0.3183,
     "size and growth": 0.54,
     "text cosine": 0.4252,
     "text lsa cosine": 0.3938
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1053507/000105350723000107/0001053507-23-000107-index.htm",
    "ranked": {
     "encoder": [
      "SBAC",
      "NEE",
      "MSFT",
      "IRM",
      "LBTYA",
      "CCI",
      "CMCSA",
      "EXR",
      "FIS",
      "ORCL"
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
      "NVDA",
      "AVGO",
      "MRVL",
      "MCHP",
      "ADI",
      "NTAP",
      "INTU",
      "LRCX",
      "QCOM"
     ],
     "text cosine": [
      "SBAC",
      "CCI",
      "LUMN",
      "CSGP",
      "CIEN",
      "CMCSA",
      "OUT",
      "PLD",
      "SPG",
      "ZG"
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
     "encoder": 0.5384,
     "fundamentals cosine": 0.3566,
     "popularity prior": 0.3282,
     "size and growth": 0.137,
     "text cosine": 0.4252,
     "text lsa cosine": 0.359
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1053507/000105350724000075/0001053507-24-000075-index.htm",
    "ranked": {
     "encoder": [
      "DLR",
      "FIS",
      "PLD",
      "OUT",
      "EXR",
      "ESS",
      "LUMN",
      "ADBE",
      "CSGP",
      "LBTYA"
     ],
     "fundamentals cosine": [
      "EXR",
      "LBTYA",
      "CCI",
      "FIS",
      "ESS",
      "PLD",
      "SBAC",
      "WOLF",
      "LUMN",
      "MU"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "AVGO",
      "ADI",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "SBAC",
      "CCI",
      "CSGP",
      "CIEN",
      "OUT",
      "LUMN",
      "TMUS",
      "CMCSA",
      "PLD",
      "NXST"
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
     "encoder": 0.4986,
     "fundamentals cosine": 0.359,
     "popularity prior": 0.3281,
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
      "EXR",
      "ESS",
      "GPN",
      "OUT",
      "DLR",
      "NXST",
      "SPG",
      "AKAM"
     ],
     "fundamentals cosine": [
      "CCI",
      "SBAC",
      "ESS",
      "EXR",
      "OUT",
      "COIN",
      "LUMN",
      "MU",
      "VSAT",
      "APP"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
     ],
     "text cosine": [
      "SBAC",
      "CCI",
      "CSGP",
      "CIEN",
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
     "encoder": 0.5107,
     "fundamentals cosine": 0.2489,
     "popularity prior": 0.1514,
     "size and growth": 0.2083,
     "text cosine": 0.4284,
     "text lsa cosine": 0.359
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1053507/000105350726000088/0001053507-26-000088-index.htm",
    "ranked": {
     "encoder": [
      "NEE",
      "TXN",
      "EXR",
      "MRVL",
      "OUT",
      "DLR",
      "PLD",
      "DOV",
      "SWKS",
      "KEYS"
     ],
     "fundamentals cosine": [
      "EXR",
      "CCI",
      "SBAC",
      "ESS",
      "LBTYA",
      "ORCL",
      "GEN",
      "MRVL",
      "MPWR",
      "APP"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "QCOM",
      "AMD",
      "TWLO",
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
     "encoder": 0.1478,
     "fundamentals cosine": 0.1389,
     "popularity prior": 0.0784,
     "size and growth": 0.137,
     "text cosine": 0.5638,
     "text lsa cosine": 0.6844
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1596532/000119312524110073/0001193125-24-110073-index.htm",
    "ranked": {
     "encoder": [
      "FFIV",
      "VRSN",
      "EQIX",
      "ZG",
      "DT",
      "CIEN",
      "TDC",
      "AKAM",
      "OKTA",
      "ESTC"
     ],
     "fundamentals cosine": [
      "NVDA",
      "CIEN",
      "EXLS",
      "SMCI",
      "MPWR",
      "MCHP",
      "AVGO",
      "TSLA",
      "PCTY",
      "ON"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "AVGO",
      "ADI",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "FTNT",
      "PANW",
      "CIEN",
      "NTAP",
      "TDC",
      "AVGO",
      "CRWD",
      "NTNX",
      "MU",
      "CVLT"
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
     "encoder": 0.3647,
     "fundamentals cosine": 0.1514,
     "popularity prior": 0.492,
     "size and growth": 0.5294,
     "text cosine": 0.2895,
     "text lsa cosine": 0.359
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1596532/000119312525082860/0001193125-25-082860-index.htm",
    "ranked": {
     "encoder": [
      "FTNT",
      "NVDA",
      "WEX",
      "FSLR",
      "VSAT",
      "CDNS",
      "QLYS",
      "LYV",
      "PANW",
      "SMCI"
     ],
     "fundamentals cosine": [
      "VEEV",
      "ON",
      "QLYS",
      "LRCX",
      "CDNS",
      "MPWR",
      "AVGO",
      "SMCI",
      "NTAP",
      "NVDA"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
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
     "encoder": 0.3191,
     "fundamentals cosine": 0.1732,
     "popularity prior": 0.7008,
     "size and growth": 0.1799,
     "text cosine": 0.469,
     "text lsa cosine": 0.4946
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1596532/000119312526158942/0001193125-26-158942-index.htm",
    "ranked": {
     "encoder": [
      "CVLT",
      "ZG",
      "SNPS",
      "LYFT",
      "PLTR",
      "PATH",
      "CDNS",
      "CIEN",
      "FTNT",
      "TRMB"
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
      "QCOM",
      "AMD",
      "TWLO",
      "AVGO",
      "CRWD"
     ],
     "text cosine": [
      "CIEN",
      "FTNT",
      "PANW",
      "ROP",
      "CRM",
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
     "encoder": 0.0,
     "fundamentals cosine": 0.0784,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.11,
     "text lsa cosine": 0.0
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1751008/000175100823000033/0001751008-23-000033-index.htm",
    "ranked": {
     "encoder": [
      "EXLS",
      "PCTY",
      "ROKU",
      "PAYX",
      "PATH",
      "FFIV",
      "TOST",
      "EPAM",
      "PAYC",
      "MTCH"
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
      "NXST"
     ],
     "popularity prior": [
      "AMD",
      "NVDA",
      "AVGO",
      "MRVL",
      "MCHP",
      "ADI",
      "NTAP",
      "INTU",
      "LRCX",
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
     "encoder": 0.0,
     "fundamentals cosine": 0.1642,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.2837,
     "text lsa cosine": 0.0
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1751008/000175100824000028/0001751008-24-000028-index.htm",
    "ranked": {
     "encoder": [
      "TRIP",
      "NTNX",
      "U",
      "ADBE",
      "EXPE",
      "MTCH",
      "CSGP",
      "ESTC",
      "ETSY",
      "BKNG"
     ],
     "fundamentals cosine": [
      "DASH",
      "ETSY",
      "MTCH",
      "RNG",
      "YELP",
      "COIN",
      "SWKS",
      "TTD",
      "INTU",
      "TRIP"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "AVGO",
      "ADI",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "TTD",
      "YELP",
      "ROKU",
      "ESTC",
      "DLB",
      "IOT",
      "GWRE",
      "ZM",
      "TDC",
      "OKTA"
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
     "encoder": 0.11,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.0,
     "size and growth": 0.3341,
     "text cosine": 0.224,
     "text lsa cosine": 0.09479
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1751008/000175100825000041/0001751008-25-000041-index.htm",
    "ranked": {
     "encoder": [
      "NXST",
      "ROKU",
      "DBX",
      "PLTK",
      "PINS",
      "ZG",
      "ZM",
      "CSGP",
      "NYT",
      "PANW"
     ],
     "fundamentals cosine": [
      "MA",
      "MU",
      "MSI",
      "NVDA",
      "COIN",
      "CHWY",
      "NTAP",
      "LYFT",
      "ACIW",
      "CVLT"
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
     "encoder": 0.6489,
     "fundamentals cosine": 0.07336,
     "popularity prior": 0.09479,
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
      "FTNT",
      "KEYS",
      "NXST",
      "FSLR",
      "OTEX",
      "VRSN",
      "AKAM"
     ],
     "fundamentals cosine": [
      "FICO",
      "EEFT",
      "JKHY",
      "ADBE",
      "QLYS",
      "TDC",
      "PTC",
      "AKAM",
      "TYL",
      "G"
     ],
     "popularity prior": [
      "AMD",
      "NVDA",
      "AVGO",
      "MRVL",
      "MCHP",
      "ADI",
      "NTAP",
      "INTU",
      "LRCX",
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
     "encoder": 0.6431,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.2122,
     "size and growth": 0.224,
     "text cosine": 0.09479,
     "text lsa cosine": 0.0
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/813672/000119312524073902/0001193125-24-073902-index.htm",
    "ranked": {
     "encoder": [
      "PTC",
      "DLB",
      "SNPS",
      "ADSK",
      "FTNT",
      "AKAM",
      "TDC",
      "SWKS",
      "ZG",
      "KEYS"
     ],
     "fundamentals cosine": [
      "EEFT",
      "NYT",
      "FICO",
      "EXLS",
      "JKHY",
      "TDC",
      "MTCH",
      "G",
      "QLYS",
      "ADBE"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "MSFT",
      "AMD",
      "EXPE",
      "MCHP",
      "AMZN",
      "CSGP",
      "PLTR",
      "BKNG",
      "MTCH",
      "PINS"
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
     "encoder": 0.7752,
     "fundamentals cosine": 0.07336,
     "popularity prior": 0.6719,
     "size and growth": 0.3125,
     "text cosine": 0.1389,
     "text lsa cosine": 0.1389
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/813672/000119312525062605/0001193125-25-062605-index.htm",
    "ranked": {
     "encoder": [
      "SNPS",
      "FTNT",
      "PANW",
      "ANET",
      "WEX",
      "PTC",
      "GEN",
      "ADSK",
      "OTEX",
      "NOW"
     ],
     "fundamentals cosine": [
      "WEX",
      "PAYX",
      "EBAY",
      "EEFT",
      "BR",
      "PCTY",
      "KEYS",
      "A",
      "QLYS",
      "DLB"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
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
     "encoder": 0.7952,
     "fundamentals cosine": 0.3882,
     "popularity prior": 0.7034,
     "size and growth": 0.6489,
     "text cosine": 0.1389,
     "text lsa cosine": 0.11
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/813672/000119312526124264/0001193125-26-124264-index.htm",
    "ranked": {
     "encoder": [
      "SNPS",
      "FTNT",
      "ZS",
      "CVLT",
      "PANW",
      "PTC",
      "KEYS",
      "NOW",
      "VEEV",
      "WDAY"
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
      "EPAM"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "QCOM",
      "AMD",
      "TWLO",
      "CRWD",
      "NTAP"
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
     "encoder": 0.5414,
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
      "TMUS",
      "MSFT",
      "OMC",
      "ORCL",
      "LUMN",
      "NEE",
      "PG",
      "LBTYA",
      "AMT",
      "AMZN"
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
      "NVDA",
      "AVGO",
      "MRVL",
      "MCHP",
      "ADI",
      "NTAP",
      "INTU",
      "LRCX",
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
     "encoder": 0.7359,
     "fundamentals cosine": 0.6448,
     "popularity prior": 0.0,
     "size and growth": 0.7013,
     "text cosine": 0.1963,
     "text lsa cosine": 0.3771
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1166691/000130817924000600/0001308179-24-000600-index.htm",
    "ranked": {
     "encoder": [
      "CHTR",
      "TMUS",
      "DIS",
      "PG",
      "MSFT",
      "PH",
      "AAPL",
      "HPE",
      "T",
      "CSCO"
     ],
     "fundamentals cosine": [
      "CHTR",
      "TMUS",
      "DIS",
      "PG",
      "PYPL",
      "HPE",
      "MSFT",
      "AMZN",
      "FISV",
      "NEE"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "NXST",
      "ROKU",
      "LBTYA",
      "OMC",
      "SIRI",
      "NYT",
      "LUMN",
      "CHTR",
      "AMT",
      "BR"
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
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.738,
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
      "T",
      "TMUS",
      "CHTR",
      "LUMN",
      "DIS",
      "OMC",
      "AAPL",
      "MSFT",
      "AMZN"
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
      "AMZN",
      "FISV"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "QCOM",
      "AMD",
      "TWLO",
      "CRWD",
      "NTAP"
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
     "encoder": 0.316,
     "fundamentals cosine": 0.7543,
     "popularity prior": 0.0,
     "size and growth": 0.3341,
     "text cosine": 0.224,
     "text lsa cosine": 0.2337
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1535527/000110465923056548/0001104659-23-056548-index.htm",
    "ranked": {
     "encoder": [
      "DT",
      "QLYS",
      "AKAM",
      "ZS",
      "PATH",
      "PANW",
      "FTNT",
      "SNOW",
      "FFIV",
      "VRSN"
     ],
     "fundamentals cosine": [
      "ZS",
      "DOCU",
      "DT",
      "SNOW",
      "NET",
      "FTNT",
      "TWLO",
      "RNG",
      "WDAY",
      "U"
     ],
     "popularity prior": [
      "AMD",
      "NVDA",
      "AVGO",
      "MRVL",
      "MCHP",
      "ADI",
      "NTAP",
      "INTU",
      "LRCX",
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
      "ORCL"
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
     "encoder": 0.06625,
     "fundamentals cosine": 0.7152,
     "popularity prior": 0.0,
     "size and growth": 0.5631,
     "text cosine": 0.3843,
     "text lsa cosine": 0.2844
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1535527/000110465924057449/0001104659-24-057449-index.htm",
    "ranked": {
     "encoder": [
      "QLYS",
      "DT",
      "AKAM",
      "EXLS",
      "SSNC",
      "ANET",
      "TRIP",
      "NTNX",
      "ZS",
      "WEX"
     ],
     "fundamentals cosine": [
      "ZS",
      "SNOW",
      "OKTA",
      "NET",
      "NOW",
      "DT",
      "NTNX",
      "ESTC",
      "PANW",
      "QLYS"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "PANW",
      "QLYS",
      "CVLT",
      "ZS",
      "IOT",
      "ANET",
      "AKAM",
      "OKTA",
      "TDC",
      "HPE"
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
     "encoder": 0.9306,
     "fundamentals cosine": 0.6204,
     "popularity prior": 0.2051,
     "size and growth": 0.5834,
     "text cosine": 0.3715,
     "text lsa cosine": 0.4351
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1535527/000110465925045047/0001104659-25-045047-index.htm",
    "ranked": {
     "encoder": [
      "ZS",
      "OKTA",
      "DDOG",
      "NET",
      "PLTR",
      "TTD",
      "NOW",
      "NTNX",
      "PANW",
      "ZM"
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
      "NVDA",
      "TXN",
      "WDAY",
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
      "PLTR",
      "CRM"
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
     "encoder": 0.8604,
     "fundamentals cosine": 0.7936,
     "popularity prior": 0.3437,
     "size and growth": 0.3601,
     "text cosine": 0.4,
     "text lsa cosine": 0.5737
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1535527/000110465926055599/0001104659-26-055599-index.htm",
    "ranked": {
     "encoder": [
      "SNOW",
      "NET",
      "PLTR",
      "NOW",
      "WDAY",
      "TTD",
      "DOCU",
      "PANW",
      "PATH",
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
      "QCOM",
      "AMD",
      "TWLO",
      "NTAP",
      "MRVL"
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
      "IOT",
      "TDC"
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
     "encoder": 0.4284,
     "fundamentals cosine": 0.3471,
     "popularity prior": 0.0,
     "size and growth": 0.06625,
     "text cosine": 0.5763,
     "text lsa cosine": 0.4221
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1792789/000162828025020666/0001628280-25-020666-index.htm",
    "ranked": {
     "encoder": [
      "TOST",
      "ABNB",
      "BKNG",
      "INTU",
      "ETSY",
      "NOW",
      "WDAY",
      "XYZ",
      "YELP",
      "U"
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
      "UBER",
      "ABNB"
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
      "PYPL",
      "ETSY",
      "UBER",
      "TOST",
      "EBAY",
      "YELP",
      "MA",
      "BKNG",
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
     "encoder": 0.3967,
     "fundamentals cosine": 0.06943,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.4,
     "text lsa cosine": 0.5017
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1792789/000179278926000018/0001792789-26-000018-index.htm",
    "ranked": {
     "encoder": [
      "LYFT",
      "ABNB",
      "EXPE",
      "ZG",
      "EBAY",
      "XYZ",
      "TRIP",
      "UBER",
      "ADBE",
      "ETSY"
     ],
     "fundamentals cosine": [
      "INTU",
      "ROKU",
      "BSX",
      "TTD",
      "TEL",
      "BKNG",
      "AMD",
      "TOST",
      "NFLX",
      "CIEN"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "QCOM",
      "AMD",
      "TWLO",
      "NTAP",
      "MRVL"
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
     "encoder": 0.6817,
     "fundamentals cosine": 0.4016,
     "popularity prior": 0.0,
     "size and growth": 0.634,
     "text cosine": 0.2719,
     "text lsa cosine": 0.3558
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1561550/000156155025000108/0001561550-25-000108-index.htm",
    "ranked": {
     "encoder": [
      "OKTA",
      "NTNX",
      "RNG",
      "ZS",
      "CRWD",
      "TWLO",
      "DT",
      "NOW",
      "PLTR",
      "NET"
     ],
     "fundamentals cosine": [
      "WDAY",
      "NTNX",
      "DT",
      "NOW",
      "NET",
      "PINS",
      "CRWD",
      "OKTA",
      "ESTC",
      "ZS"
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
     "encoder": 0.6332,
     "fundamentals cosine": 0.4521,
     "popularity prior": 0.2048,
     "size and growth": 0.6372,
     "text cosine": 0.5299,
     "text lsa cosine": 0.4748
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1561550/000162828026028118/0001628280-26-028118-index.htm",
    "ranked": {
     "encoder": [
      "ZS",
      "ESTC",
      "DT",
      "SNOW",
      "TWLO",
      "NET",
      "NOW",
      "ADSK",
      "DOCU",
      "VEEV"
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
      "QCOM",
      "AMD",
      "TWLO",
      "NTAP",
      "MRVL"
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
     "encoder": 0.6489,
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
      "VZ",
      "MSFT",
      "CHTR",
      "TMUS",
      "NFLX",
      "PG",
      "ACN",
      "NEE",
      "HPE",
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
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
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
     "encoder": 0.9149,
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
      "TMUS",
      "CHTR",
      "PG",
      "MSFT",
      "NFLX",
      "AAPL",
      "WBD",
      "AMZN"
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
      "TXN",
      "NVDA",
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
     "encoder": 0.0,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.09163,
     "size and growth": 0.0,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1297996/000130817923000815/0001308179-23-000815-index.htm",
    "ranked": {
     "encoder": [
      "CCI",
      "ESS",
      "SPG",
      "SBAC",
      "PLD",
      "EXR",
      "AMT",
      "IRM",
      "DIS",
      "TXN"
     ],
     "fundamentals cosine": [
      "PLD",
      "SPG",
      "LBTYA",
      "NEE",
      "ROP",
      "FIS",
      "TMUS",
      "NXST",
      "EQIX",
      "PYPL"
     ],
     "popularity prior": [
      "AMD",
      "NVDA",
      "AVGO",
      "MRVL",
      "MCHP",
      "ADI",
      "NTAP",
      "INTU",
      "LRCX",
      "QCOM"
     ],
     "text cosine": [
      "VSAT",
      "ESS",
      "SPG",
      "MRVL",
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
     "encoder": 0.08514,
     "fundamentals cosine": 0.382,
     "popularity prior": 0.0,
     "size and growth": 0.3098,
     "text cosine": 0.1952,
     "text lsa cosine": 0.1834
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1261333/000126133323000052/0001261333-23-000052-index.htm",
    "ranked": {
     "encoder": [
      "ROKU",
      "PATH",
      "ADBE",
      "APP",
      "ADSK",
      "ZS",
      "FFIV",
      "TOST",
      "EXLS",
      "CTSH"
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
      "NVDA",
      "AVGO",
      "MRVL",
      "MCHP",
      "ADI",
      "NTAP",
      "INTU",
      "LRCX",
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
     "encoder": 0.1331,
     "fundamentals cosine": 0.4381,
     "popularity prior": 0.0,
     "size and growth": 0.1389,
     "text cosine": 0.3156,
     "text lsa cosine": 0.0784
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1261333/000126133324000059/0001261333-24-000059-index.htm",
    "ranked": {
     "encoder": [
      "FIVN",
      "EPAM",
      "FFIV",
      "MPWR",
      "MRVL",
      "SNPS",
      "NYT",
      "DBX",
      "CDNS",
      "ADSK"
     ],
     "fundamentals cosine": [
      "CVLT",
      "WDAY",
      "NOW",
      "PLTR",
      "RNG",
      "TTD",
      "DT",
      "ZM",
      "NTNX",
      "ZS"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "NOW",
      "GWRE",
      "HPE",
      "DBX",
      "OKTA",
      "ZS",
      "PATH",
      "WDAY",
      "PAYC",
      "TMUS"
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
     "encoder": 0.4284,
     "fundamentals cosine": 0.2279,
     "popularity prior": 0.1389,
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
      "ZG",
      "PTC",
      "ESTC",
      "WDAY",
      "GWRE",
      "TWLO",
      "CVLT",
      "DDOG"
     ],
     "fundamentals cosine": [
      "CVLT",
      "ESTC",
      "PANW",
      "DT",
      "OKTA",
      "WDAY",
      "ADSK",
      "ZM",
      "DDOG",
      "FFIV"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
     ],
     "text cosine": [
      "NOW",
      "DXC",
      "ADBE",
      "PATH",
      "EXLS",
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
     "encoder": 0.3996,
     "fundamentals cosine": 0.4477,
     "popularity prior": 0.06943,
     "size and growth": 0.1389,
     "text cosine": 0.0,
     "text lsa cosine": 0.11
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1261333/000126133326000043/0001261333-26-000043-index.htm",
    "ranked": {
     "encoder": [
      "ZS",
      "ADSK",
      "VEEV",
      "WDAY",
      "PANW",
      "NOW",
      "ESTC",
      "OKTA",
      "GWRE",
      "SNOW"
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
      "QCOM",
      "AMD",
      "TWLO",
      "NTAP",
      "MRVL"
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
     "encoder": 0.06362,
     "fundamentals cosine": 0.08514,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.1396,
     "text lsa cosine": 0.0
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1688568/000168856824000060/0001688568-24-000060-index.htm",
    "ranked": {
     "encoder": [
      "AMAT",
      "STX",
      "WDC",
      "MU",
      "NXPI",
      "JBL",
      "NTAP",
      "LRCX",
      "QCOM",
      "CSCO"
     ],
     "fundamentals cosine": [
      "STX",
      "CTSH",
      "HPQ",
      "ACN",
      "HPE",
      "EEFT",
      "SIRI",
      "MTCH",
      "NYT",
      "GLW"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "BSX",
      "ACN",
      "G",
      "GEN",
      "CTSH",
      "EPAM",
      "MA",
      "ZG",
      "FIS",
      "EXLS"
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
     "encoder": 0.3149,
     "fundamentals cosine": 0.2201,
     "popularity prior": 0.06943,
     "size and growth": 0.07336,
     "text cosine": 0.2837,
     "text lsa cosine": 0.06943
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1101239/000110465923044487/0001104659-23-044487-index.htm",
    "ranked": {
     "encoder": [
      "AKAM",
      "GEN",
      "FTNT",
      "INTU",
      "CRWD",
      "ETSY",
      "DT",
      "VRSN",
      "SSNC",
      "FFIV"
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
      "PH",
      "BSX"
     ],
     "popularity prior": [
      "AMD",
      "NVDA",
      "AVGO",
      "MRVL",
      "MCHP",
      "ADI",
      "NTAP",
      "INTU",
      "LRCX",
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
     "encoder": 0.2122,
     "fundamentals cosine": 0.2201,
     "popularity prior": 0.06943,
     "size and growth": 0.4284,
     "text cosine": 0.2201,
     "text lsa cosine": 0.2083
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1101239/000162828024016094/0001628280-24-016094-index.htm",
    "ranked": {
     "encoder": [
      "FFIV",
      "ADSK",
      "ANET",
      "ADI",
      "TDC",
      "NTAP",
      "AKAM",
      "ESTC",
      "ZG",
      "A"
     ],
     "fundamentals cosine": [
      "AKAM",
      "CHTR",
      "PYPL",
      "GPN",
      "SSNC",
      "HPE",
      "DIS",
      "CMCSA",
      "FISV",
      "GLW"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "DLR",
      "ACN",
      "ZS",
      "LUMN",
      "SNOW",
      "OKTA",
      "CSCO",
      "WEX",
      "TWLO",
      "FFIV"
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
     "encoder": 0.4986,
     "fundamentals cosine": 0.1952,
     "popularity prior": 0.6021,
     "size and growth": 0.2048,
     "text cosine": 0.3558,
     "text lsa cosine": 0.4595
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1101239/000162828025017318/0001628280-25-017318-index.htm",
    "ranked": {
     "encoder": [
      "ADBE",
      "INTU",
      "EXPE",
      "HPE",
      "XYZ",
      "ORCL",
      "CRM",
      "WEX",
      "AKAM",
      "UBER"
     ],
     "fundamentals cosine": [
      "CHTR",
      "FISV",
      "PYPL",
      "LHX",
      "AKAM",
      "NEE",
      "DIS",
      "HPE",
      "GPN",
      "LBTYA"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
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
     "encoder": 0.9216,
     "fundamentals cosine": 0.1952,
     "popularity prior": 0.6489,
     "size and growth": 0.1447,
     "text cosine": 0.2201,
     "text lsa cosine": 0.3571
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1101239/000110123926000073/0001101239-26-000073-index.htm",
    "ranked": {
     "encoder": [
      "PANW",
      "WDAY",
      "INTU",
      "ADBE",
      "XYZ",
      "ABNB",
      "NOW",
      "PLD",
      "CCI",
      "FTNT"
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
      "OMC",
      "DIS"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "QCOM",
      "AMD",
      "TWLO",
      "NTAP",
      "MRVL"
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
      "FFIV",
      "SNOW"
     ]
    },
    "ticker": "EQIX",
    "warm": true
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
     "TRIP",
     "UBER",
     "W",
     "WDAY",
     "ZG"
    ],
    "filed": "2024-04-29",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.5321,
     "fundamentals cosine": 0.4883,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.359,
     "text lsa cosine": 0.5271
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1324424/000132442424000017/0001324424-24-000017-index.htm",
    "ranked": {
     "encoder": [
      "BKNG",
      "TRIP",
      "ADBE",
      "DASH",
      "APP",
      "LYV",
      "ORCL",
      "MSFT",
      "AVGO",
      "FISV"
     ],
     "fundamentals cosine": [
      "IRM",
      "LYV",
      "TRIP",
      "BKNG",
      "WBD",
      "UBER",
      "INTU",
      "APP",
      "ZG",
      "ADI"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "TRIP",
      "BKNG",
      "CDNS",
      "CSGP",
      "TTD",
      "MCHP",
      "YELP",
      "AKAM",
      "OMC",
      "CVLT"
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
     "encoder": 0.501,
     "fundamentals cosine": 0.3052,
     "popularity prior": 0.06625,
     "size and growth": 0.247,
     "text cosine": 0.5135,
     "text lsa cosine": 0.6021
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1324424/000132442425000019/0001324424-25-000019-index.htm",
    "ranked": {
     "encoder": [
      "UBER",
      "BKNG",
      "ADBE",
      "INTU",
      "WBD",
      "ABNB",
      "IRM",
      "NEE",
      "PH",
      "XYZ"
     ],
     "fundamentals cosine": [
      "LYV",
      "PAYX",
      "INTU",
      "PAYC",
      "BKNG",
      "MSI",
      "AAPL",
      "ORCL",
      "PG",
      "PH"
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
      "TRIP",
      "BKNG",
      "YELP",
      "EPAM",
      "ABNB",
      "TTD",
      "APP",
      "ETSY",
      "AKAM",
      "CSGP"
     ]
    },
    "ticker": "EXPE",
    "warm": false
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
     "encoder": 0.7264,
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
      "DASH",
      "ADBE",
      "UBER",
      "EBAY",
      "TSLA",
      "ABNB",
      "LUMN",
      "TRIP",
      "LYFT"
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
      "CHTR",
      "PG"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "QCOM",
      "AMD",
      "TWLO",
      "NTAP",
      "MRVL"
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
     "encoder": 0.5767,
     "fundamentals cosine": 0.3038,
     "popularity prior": 0.06943,
     "size and growth": 0.4323,
     "text cosine": 0.5638,
     "text lsa cosine": 0.4937
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1136893/000119312523101385/0001193125-23-101385-index.htm",
    "ranked": {
     "encoder": [
      "ADBE",
      "LUMN",
      "FISV",
      "CTSH",
      "OMC",
      "DXC",
      "XYZ",
      "PLTR",
      "PG",
      "MSFT"
     ],
     "fundamentals cosine": [
      "GLW",
      "TMUS",
      "BSX",
      "GPN",
      "LUMN",
      "NEE",
      "FISV",
      "SSNC",
      "PYPL",
      "ORCL"
     ],
     "popularity prior": [
      "AMD",
      "NVDA",
      "AVGO",
      "MRVL",
      "MCHP",
      "ADI",
      "NTAP",
      "INTU",
      "LRCX",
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
      "AKAM",
      "JKHY"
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
     "encoder": 0.09785,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.07979,
     "size and growth": 0.0,
     "text cosine": 0.2497,
     "text lsa cosine": 0.2354
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1136893/000119312524118098/0001193125-24-118098-index.htm",
    "ranked": {
     "encoder": [
      "AMT",
      "LUMN",
      "CSGP",
      "ACN",
      "ADBE",
      "OUT",
      "DLR",
      "NYT",
      "DOCU",
      "EXLS"
     ],
     "fundamentals cosine": [
      "LUMN",
      "LBTYA",
      "OUT",
      "T",
      "EXR",
      "MU",
      "PLD",
      "AMT",
      "ROKU",
      "STX"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "SSNC",
      "GPN",
      "CTSH",
      "ACN",
      "ADI",
      "FISV",
      "JKHY",
      "G",
      "WDC",
      "BSX"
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
     "encoder": 0.3854,
     "fundamentals cosine": 0.312,
     "popularity prior": 0.1682,
     "size and growth": 0.0,
     "text cosine": 0.5225,
     "text lsa cosine": 0.558
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1262039/000117494723000676/0001174947-23-000676-index.htm",
    "ranked": {
     "encoder": [
      "VRSN",
      "PANW",
      "SSNC",
      "AKAM",
      "FFIV",
      "CDNS",
      "CRWD",
      "GEN",
      "INTU",
      "TYL"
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
      "NVDA",
      "AVGO",
      "MRVL",
      "MCHP",
      "ADI",
      "NTAP",
      "INTU",
      "LRCX",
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
     "encoder": 0.5573,
     "fundamentals cosine": 0.1952,
     "popularity prior": 0.2173,
     "size and growth": 0.06625,
     "text cosine": 0.469,
     "text lsa cosine": 0.6236
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1262039/000117494724000602/0001174947-24-000602-index.htm",
    "ranked": {
     "encoder": [
      "ZS",
      "DLB",
      "PANW",
      "VRSN",
      "CDNS",
      "SNPS",
      "OTEX",
      "ZG",
      "FFIV",
      "ADSK"
     ],
     "fundamentals cosine": [
      "MSI",
      "MA",
      "ADSK",
      "ORCL",
      "NTAP",
      "AAPL",
      "DBD",
      "GEN",
      "QLYS",
      "LYV"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "PANW",
      "ANET",
      "ZS",
      "CIEN",
      "AVGO",
      "SWKS",
      "QLYS",
      "SNOW",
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
     "encoder": 0.3273,
     "fundamentals cosine": 0.4537,
     "popularity prior": 0.5104,
     "size and growth": 0.478,
     "text cosine": 0.4035,
     "text lsa cosine": 0.5326
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1262039/000117494725000618/0001174947-25-000618-index.htm",
    "ranked": {
     "encoder": [
      "DT",
      "PANW",
      "DDOG",
      "PTC",
      "NTNX",
      "NTAP",
      "ESTC",
      "TDC",
      "OKTA",
      "NET"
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
      "NVDA",
      "TXN",
      "WDAY",
      "AVGO"
     ],
     "text cosine": [
      "PANW",
      "AVGO",
      "ZS",
      "NTNX",
      "NET",
      "CIEN",
      "ANET",
      "HPE",
      "MU",
      "MCHP"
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
     "encoder": 0.7695,
     "fundamentals cosine": 0.2974,
     "popularity prior": 0.6937,
     "size and growth": 0.1546,
     "text cosine": 0.5068,
     "text lsa cosine": 0.4819
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1262039/000207709626000106/0002077096-26-000106-index.htm",
    "ranked": {
     "encoder": [
      "CDNS",
      "SNPS",
      "AKAM",
      "OTEX",
      "ZS",
      "WDAY",
      "PANW",
      "GEN",
      "PTC",
      "NOW"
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
      "QCOM",
      "AMD",
      "TWLO",
      "NTAP",
      "MRVL"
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
     "encoder": 0.5233,
     "fundamentals cosine": 0.0784,
     "popularity prior": 0.0784,
     "size and growth": 0.2201,
     "text cosine": 0.0,
     "text lsa cosine": 0.218
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1645590/000164559024000044/0001645590-24-000044-index.htm",
    "ranked": {
     "encoder": [
      "CSCO",
      "DIS",
      "BSX",
      "CHTR",
      "DXC",
      "JBL",
      "HPQ",
      "PH",
      "NTAP",
      "NOW"
     ],
     "fundamentals cosine": [
      "CMCSA",
      "CHTR",
      "PG",
      "TMUS",
      "DIS",
      "CSCO",
      "PYPL",
      "BSX",
      "OMC",
      "FISV"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "NVDA",
      "NTAP",
      "MCHP",
      "INTU",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "OTEX",
      "G",
      "IOT",
      "ZS",
      "TDC",
      "WDAY",
      "PAYX",
      "NOW",
      "ZBRA",
      "KEYS"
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
     "encoder": 0.224,
     "fundamentals cosine": 0.06943,
     "popularity prior": 0.0,
     "size and growth": 0.2083,
     "text cosine": 0.06362,
     "text lsa cosine": 0.1546
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1645590/000164559025000024/0001645590-25-000024-index.htm",
    "ranked": {
     "encoder": [
      "CRM",
      "ACN",
      "DELL",
      "NFLX",
      "CSCO",
      "ADBE",
      "AMAT",
      "MSFT",
      "LHX",
      "ORCL"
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
      "PG",
      "OMC"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
     ],
     "text cosine": [
      "OTEX",
      "G",
      "DELL",
      "IOT",
      "FTNT",
      "TDC",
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
     "encoder": 0.4194,
     "fundamentals cosine": 0.2201,
     "popularity prior": 0.0,
     "size and growth": 0.142,
     "text cosine": 0.2122,
     "text lsa cosine": 0.09479
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1645590/000164559026000019/0001645590-26-000019-index.htm",
    "ranked": {
     "encoder": [
      "HPQ",
      "LRCX",
      "CRM",
      "BSX",
      "GLW",
      "AMD",
      "AMAT",
      "JBL",
      "STX",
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
      "PYPL",
      "MSFT",
      "FISV"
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
     "encoder": 0.5384,
     "fundamentals cosine": 0.3633,
     "popularity prior": 0.573,
     "size and growth": 0.2201,
     "text cosine": 0.3125,
     "text lsa cosine": 0.2394
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/896878/000089687824000061/0000896878-24-000061-index.htm",
    "ranked": {
     "encoder": [
      "ADBE",
      "NOW",
      "PANW",
      "EQIX",
      "EXPE",
      "WEX",
      "BKNG",
      "UBER",
      "AKAM",
      "ORCL"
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
      "NXPI"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "PANW",
      "WDAY",
      "ADI"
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
     "encoder": 0.8643,
     "fundamentals cosine": 0.3933,
     "popularity prior": 0.4946,
     "size and growth": 0.2973,
     "text cosine": 0.3996,
     "text lsa cosine": 0.4374
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/896878/000089687825000057/0000896878-25-000057-index.htm",
    "ranked": {
     "encoder": [
      "ADBE",
      "WDAY",
      "CRM",
      "XYZ",
      "NOW",
      "UBER",
      "PYPL",
      "EXPE",
      "MSI",
      "ADSK"
     ],
     "fundamentals cosine": [
      "CRM",
      "FISV",
      "DIS",
      "PYPL",
      "BSX",
      "ADBE",
      "TMUS",
      "GPN",
      "AMD",
      "VZ"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "AMD",
      "MRVL",
      "ADI",
      "NVDA",
      "TXN",
      "WDAY",
      "AVGO",
      "NTAP"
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
     "encoder": 0.9306,
     "fundamentals cosine": 0.4748,
     "popularity prior": 0.0,
     "size and growth": 0.08514,
     "text cosine": 0.6521,
     "text lsa cosine": 0.2686
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/779152/000077915223000087/0000779152-23-000087-index.htm",
    "ranked": {
     "encoder": [
      "ACIW",
      "EEFT",
      "BR",
      "WEX",
      "FICO",
      "GPN",
      "EXLS",
      "NYT",
      "SSNC",
      "TYL"
     ],
     "fundamentals cosine": [
      "FICO",
      "NYT",
      "EEFT",
      "CDNS",
      "SIRI",
      "G",
      "A",
      "STX",
      "ACIW",
      "VRSN"
     ],
     "popularity prior": [
      "AMD",
      "NVDA",
      "AVGO",
      "MRVL",
      "MCHP",
      "ADI",
      "NTAP",
      "INTU",
      "LRCX",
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
      "OTEX",
      "EEFT"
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
     "encoder": 0.8643,
     "fundamentals cosine": 0.5442,
     "popularity prior": 0.0,
     "size and growth": 0.07336,
     "text cosine": 0.08514,
     "text lsa cosine": 0.2201
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/779152/000077915224000102/0000779152-24-000102-index.htm",
    "ranked": {
     "encoder": [
      "ACIW",
      "FICO",
      "EEFT",
      "EXLS",
      "TYL",
      "SSNC",
      "BR",
      "PAYC",
      "VRSN",
      "G"
     ],
     "fundamentals cosine": [
      "FICO",
      "NYT",
      "ACIW",
      "MTCH",
      "A",
      "EEFT",
      "CDNS",
      "EXLS",
      "G",
      "SIRI"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "PANW",
      "WDAY"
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
     "encoder": 0.791,
     "fundamentals cosine": 0.3972,
     "popularity prior": 0.0,
     "size and growth": 0.0784,
     "text cosine": 0.218,
     "text lsa cosine": 0.06943
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/779152/000077915225000079/0000779152-25-000079-index.htm",
    "ranked": {
     "encoder": [
      "EEFT",
      "ACIW",
      "BR",
      "FICO",
      "EXLS",
      "G",
      "GPN",
      "FIS",
      "FISV",
      "SSNC"
     ],
     "fundamentals cosine": [
      "NYT",
      "FICO",
      "MTCH",
      "BR",
      "EEFT",
      "ACIW",
      "DBD",
      "A",
      "VRSN",
      "PLTK"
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
      "FISV",
      "TOST",
      "DELL",
      "ZM",
      "MA",
      "EEFT",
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
     "encoder": 0.785,
     "fundamentals cosine": 0.3786,
     "popularity prior": 0.3128,
     "size and growth": 0.4331,
     "text cosine": 0.3149,
     "text lsa cosine": 0.3301
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1835632/000110465926060253/0001104659-26-060253-index.htm",
    "ranked": {
     "encoder": [
      "SWKS",
      "ADI",
      "MCHP",
      "TXN",
      "EPAM",
      "KEYS",
      "TER",
      "AMD",
      "FLEX",
      "JBL"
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
      "APP"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "WDAY",
      "PANW",
      "INTU",
      "QCOM",
      "AMD",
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
     "encoder": 0.6755,
     "fundamentals cosine": 0.691,
     "popularity prior": 0.06794,
     "size and growth": 0.5895,
     "text cosine": 0.0,
     "text lsa cosine": 0.07076
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/789019/000119312523259247/0001193125-23-259247-index.htm",
    "ranked": {
     "encoder": [
      "ORCL",
      "PG",
      "CMCSA",
      "AMT",
      "ADBE",
      "DIS",
      "TMUS",
      "LUMN",
      "FIS",
      "PYPL"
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
      "NVDA",
      "AVGO",
      "MRVL",
      "ADI",
      "NTAP",
      "INTU",
      "MCHP",
      "LRCX",
      "QCOM"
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
      "OTEX"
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
     "encoder": 0.6524,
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
      "DIS",
      "CMCSA",
      "TMUS",
      "CHTR",
      "CSCO",
      "ACN",
      "HPE",
      "PYPL",
      "PG",
      "ADBE"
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
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "PANW",
      "WDAY"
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
     "encoder": 0.7289,
     "fundamentals cosine": 0.4479,
     "popularity prior": 0.137,
     "size and growth": 0.4205,
     "text cosine": 0.0,
     "text lsa cosine": 0.07336
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/789019/000119312525245150/0001193125-25-245150-index.htm",
    "ranked": {
     "encoder": [
      "AAPL",
      "DIS",
      "AMZN",
      "VZ",
      "ORCL",
      "PG",
      "TSLA",
      "NFLX",
      "TMUS",
      "ACN"
     ],
     "fundamentals cosine": [
      "DIS",
      "VZ",
      "TMUS",
      "CRM",
      "AMZN",
      "CHTR",
      "HPE",
      "ORCL",
      "PYPL",
      "PG"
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
     "encoder": 0.7715,
     "fundamentals cosine": 0.4025,
     "popularity prior": 0.09163,
     "size and growth": 0.4483,
     "text cosine": 0.1184,
     "text lsa cosine": 0.1063
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/68505/000119312523084527/0001193125-23-084527-index.htm",
    "ranked": {
     "encoder": [
      "DOV",
      "TRMB",
      "ROP",
      "AMAT",
      "A",
      "GLW",
      "ZBRA",
      "STX",
      "WDC",
      "ADSK"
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
      "SIRI",
      "GLW"
     ],
     "popularity prior": [
      "AMD",
      "NVDA",
      "AVGO",
      "MRVL",
      "ADI",
      "NTAP",
      "INTU",
      "MCHP",
      "LRCX",
      "QCOM"
     ],
     "text cosine": [
      "CVLT",
      "RNG",
      "AVGO",
      "INTU",
      "CIEN",
      "FTNT",
      "PANW",
      "EXLS",
      "ZM",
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
     "encoder": 0.6212,
     "fundamentals cosine": 0.06362,
     "popularity prior": 0.469,
     "size and growth": 0.1795,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/68505/000119312525064714/0001193125-25-064714-index.htm",
    "ranked": {
     "encoder": [
      "ADSK",
      "NTAP",
      "CRM",
      "TRMB",
      "ADBE",
      "LHX",
      "A",
      "ROP",
      "TEL",
      "HPE"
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
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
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
    "fiscal_year": 2025,
    "ndcg": {
     "encoder": 0.6867,
     "fundamentals cosine": 0.1682,
     "popularity prior": 0.4441,
     "size and growth": 0.0,
     "text cosine": 0.07336,
     "text lsa cosine": 0.06943
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/68505/000119312526139004/0001193125-26-139004-index.htm",
    "ranked": {
     "encoder": [
      "PH",
      "DOV",
      "A",
      "TRMB",
      "INTU",
      "LHX",
      "NYT",
      "ADSK",
      "OTEX",
      "NXPI"
     ],
     "fundamentals cosine": [
      "EBAY",
      "AMAT",
      "SSNC",
      "ROK",
      "AAPL",
      "ZBRA",
      "DOV",
      "G",
      "DELL",
      "NFLX"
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
     "encoder": 0.5366,
     "fundamentals cosine": 1.0,
     "popularity prior": 0.0,
     "size and growth": 0.423,
     "text cosine": 0.3786,
     "text lsa cosine": 0.06625
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1477333/000147733324000036/0001477333-24-000036-index.htm",
    "ranked": {
     "encoder": [
      "SNOW",
      "TRMB",
      "OKTA",
      "ADSK",
      "A",
      "FFIV",
      "RNG",
      "PLTR",
      "NOW",
      "DT"
     ],
     "fundamentals cosine": [
      "SNOW",
      "ZS",
      "ESTC",
      "FIVN",
      "OKTA",
      "PATH",
      "CRWD",
      "DT",
      "U",
      "RNG"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "NVDA",
      "MCHP",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "ZS",
      "ORCL",
      "NTNX",
      "CVLT",
      "RNG",
      "PANW",
      "SNOW",
      "KEYS",
      "CIEN",
      "WDAY"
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
     "encoder": 0.839,
     "fundamentals cosine": 0.9266,
     "popularity prior": 0.0,
     "size and growth": 0.5716,
     "text cosine": 0.2025,
     "text lsa cosine": 0.1428
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1477333/000147733325000065/0001477333-25-000065-index.htm",
    "ranked": {
     "encoder": [
      "DT",
      "PLTR",
      "OKTA",
      "NTNX",
      "CRWD",
      "ESTC",
      "DDOG",
      "ZS",
      "FTNT",
      "FIVN"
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
      "NVDA",
      "TXN",
      "WDAY",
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
     "encoder": 0.8512,
     "fundamentals cosine": 0.7936,
     "popularity prior": 0.06625,
     "size and growth": 0.5474,
     "text cosine": 0.2182,
     "text lsa cosine": 0.2985
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1477333/000119312526263809/0001193125-26-263809-index.htm",
    "ranked": {
     "encoder": [
      "ESTC",
      "TTD",
      "PLTR",
      "OKTA",
      "FIVN",
      "CRWD",
      "PATH",
      "PAYC",
      "SNOW",
      "NTNX"
     ],
     "fundamentals cosine": [
      "IOT",
      "ZS",
      "ESTC",
      "SNOW",
      "CRWD",
      "DT",
      "ZG",
      "NOW",
      "OKTA",
      "GWRE"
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
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "NTNX",
      "FIVN",
      "CIEN",
      "PANW",
      "ZS",
      "WDAY",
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
     "encoder": 0.4807,
     "fundamentals cosine": 0.1299,
     "popularity prior": 0.2201,
     "size and growth": 0.1389,
     "text cosine": 0.1763,
     "text lsa cosine": 0.4671
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1065280/000119312525084425/0001193125-25-084425-index.htm",
    "ranked": {
     "encoder": [
      "MSFT",
      "DIS",
      "ADBE",
      "VZ",
      "HPE",
      "TMUS",
      "CHTR",
      "ACN",
      "PG",
      "CRM"
     ],
     "fundamentals cosine": [
      "PG",
      "PH",
      "HPE",
      "ACN",
      "OMC",
      "LHX",
      "TMUS",
      "CTSH",
      "DIS",
      "PYPL"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "NVDA",
      "WDAY"
     ],
     "text cosine": [
      "ROKU",
      "DLB",
      "DIS",
      "GPN",
      "PLTK",
      "AMZN",
      "EEFT",
      "ACN",
      "VZ",
      "DASH"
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
     "encoder": 0.2903,
     "fundamentals cosine": 0.1584,
     "popularity prior": 0.1389,
     "size and growth": 0.2201,
     "text cosine": 0.3597,
     "text lsa cosine": 0.3693
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1065280/000119312526159286/0001193125-26-159286-index.htm",
    "ranked": {
     "encoder": [
      "HPE",
      "CRM",
      "CSCO",
      "ACN",
      "DIS",
      "PG",
      "AMD",
      "DXC",
      "NOW",
      "AMAT"
     ],
     "fundamentals cosine": [
      "UBER",
      "AAPL",
      "PH",
      "PYPL",
      "OMC",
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
      "QCOM",
      "AMD",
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
     "encoder": 0.5017,
     "fundamentals cosine": 0.2758,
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
      "PANW",
      "ADSK",
      "DOCU",
      "ZS",
      "CRWD",
      "SNOW",
      "CRM",
      "SNPS",
      "DDOG"
     ],
     "fundamentals cosine": [
      "ADSK",
      "PANW",
      "CRWD",
      "ZS",
      "DOCU",
      "NTNX",
      "SNOW",
      "OKTA",
      "ESTC",
      "WDAY"
     ],
     "popularity prior": [
      "ADSK",
      "WDAY",
      "PANW",
      "INTU",
      "QCOM",
      "AMD",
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
     "encoder": 0.6204,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.0784,
     "size and growth": 0.06943,
     "text cosine": 0.5728,
     "text lsa cosine": 0.2466
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1002047/000130817923000928/0001308179-23-000928-index.htm",
    "ranked": {
     "encoder": [
      "STX",
      "FFIV",
      "CVLT",
      "AMAT",
      "NTNX",
      "MU",
      "LRCX",
      "CSCO",
      "WDC",
      "ZBRA"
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
      "NVDA",
      "AVGO",
      "MRVL",
      "ADI",
      "INTU",
      "MCHP",
      "LRCX",
      "QCOM",
      "TXN"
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
      "SMCI"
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
     "encoder": 0.2903,
     "fundamentals cosine": 0.2583,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.4815,
     "text lsa cosine": 0.5299
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1002047/000095017024086897/0000950170-24-086897-index.htm",
    "ranked": {
     "encoder": [
      "ADI",
      "FFIV",
      "LRCX",
      "DXC",
      "NTNX",
      "AMAT",
      "MU",
      "NXPI",
      "CSCO",
      "NOW"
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
      "FTNT"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "NVDA",
      "MCHP",
      "LRCX",
      "TXN",
      "ADSK"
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
     "encoder": 0.4487,
     "fundamentals cosine": 0.35,
     "popularity prior": 0.3152,
     "size and growth": 0.3125,
     "text cosine": 0.1682,
     "text lsa cosine": 0.4265
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1002047/000095017025098850/0000950170-25-098850-index.htm",
    "ranked": {
     "encoder": [
      "TDC",
      "FTNT",
      "AMD",
      "FFIV",
      "NTNX",
      "SNPS",
      "AMAT",
      "MSI",
      "AKAM",
      "PANW"
     ],
     "fundamentals cosine": [
      "FTNT",
      "MSI",
      "QLYS",
      "LRCX",
      "ADSK",
      "MA",
      "TDC",
      "ORCL",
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
      "NVDA",
      "TXN",
      "WDAY",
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
     "encoder": 0.3792,
     "fundamentals cosine": 0.2466,
     "popularity prior": 0.4288,
     "size and growth": 0.2863,
     "text cosine": 0.4331,
     "text lsa cosine": 0.3476
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1002047/000119312526321210/0001193125-26-321210-index.htm",
    "ranked": {
     "encoder": [
      "CVLT",
      "SNPS",
      "GEN",
      "AKAM",
      "FTNT",
      "IOT",
      "ZS",
      "WDAY",
      "HPE",
      "NOW"
     ],
     "fundamentals cosine": [
      "CVLT",
      "QLYS",
      "LRCX",
      "ADBE",
      "EXPE",
      "ANET",
      "FTNT",
      "LYV",
      "ADSK",
      "TDC"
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
     "encoder": 0.1922,
     "fundamentals cosine": 0.3405,
     "popularity prior": 0.6058,
     "size and growth": 0.1922,
     "text cosine": 0.06794,
     "text lsa cosine": 0.0
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581023000080/0001045810-23-000080-index.htm",
    "ranked": {
     "encoder": [
      "RNG",
      "FIVN",
      "AMAT",
      "PYPL",
      "CSCO",
      "NTAP",
      "AAPL",
      "NTNX",
      "GLW",
      "GPN"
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
      "INTU",
      "MCHP",
      "LRCX",
      "QCOM",
      "TXN"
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
     "fundamentals cosine": 0.07946,
     "popularity prior": 0.476,
     "size and growth": 0.0,
     "text cosine": 0.0,
     "text lsa cosine": 0.0
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581024000104/0001045810-24-000104-index.htm",
    "ranked": {
     "encoder": [
      "U",
      "GPN",
      "BKNG",
      "DASH",
      "WBD",
      "EXPE",
      "EEFT",
      "FISV",
      "COIN",
      "ETSY"
     ],
     "fundamentals cosine": [
      "ANET",
      "OTEX",
      "WBD",
      "FSLR",
      "BKNG",
      "UBER",
      "LYV",
      "TSLA",
      "SMCI",
      "AVGO"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NTAP",
      "LRCX",
      "TXN",
      "ADSK"
     ],
     "text cosine": [
      "ESTC",
      "SMCI",
      "TDC",
      "EXLS",
      "WEX",
      "YELP",
      "GWRE",
      "U",
      "PATH",
      "WDAY"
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
     "encoder": 0.5902,
     "fundamentals cosine": 0.07979,
     "popularity prior": 0.1851,
     "size and growth": 0.1089,
     "text cosine": 0.07312,
     "text lsa cosine": 0.1641
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581025000095/0001045810-25-000095-index.htm",
    "ranked": {
     "encoder": [
      "AVGO",
      "ORCL",
      "LBTYA",
      "VSAT",
      "CSCO",
      "SMCI",
      "FSLR",
      "AMD",
      "WOLF",
      "LHX"
     ],
     "fundamentals cosine": [
      "SMCI",
      "WDC",
      "APP",
      "COIN",
      "MU",
      "FSLR",
      "UBER",
      "AVGO",
      "ANET",
      "LYV"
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
      "AVGO",
      "NTAP"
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
     "encoder": 0.4131,
     "fundamentals cosine": 0.161,
     "popularity prior": 0.0784,
     "size and growth": 0.1396,
     "text cosine": 0.1389,
     "text lsa cosine": 0.2201
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000036/0001045810-26-000036-index.htm",
    "ranked": {
     "encoder": [
      "MU",
      "AVGO",
      "QCOM",
      "MSFT",
      "WDC",
      "TEAM",
      "AMD",
      "ORCL",
      "SNOW",
      "DDOG"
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
      "TOST"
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
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "NTNX",
      "META",
      "AKAM",
      "SMCI",
      "HPQ",
      "FLEX",
      "TWLO",
      "ESTC",
      "EXLS",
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
     "encoder": 0.9266,
     "fundamentals cosine": 0.9266,
     "popularity prior": 0.8415,
     "size and growth": 0.3747,
     "text cosine": 0.7015,
     "text lsa cosine": 0.6529
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1413447/000141344723000014/0001413447-23-000014-index.htm",
    "ranked": {
     "encoder": [
      "TXN",
      "TEL",
      "LRCX",
      "AVGO",
      "MCHP",
      "QCOM",
      "BSX",
      "ON",
      "SWKS",
      "AMD"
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
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "LRCX",
      "QCOM"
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
     "encoder": 0.9306,
     "fundamentals cosine": 0.9149,
     "popularity prior": 0.8454,
     "size and growth": 0.2521,
     "text cosine": 0.6948,
     "text lsa cosine": 0.4794
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1413447/000141344724000033/0001413447-24-000033-index.htm",
    "ranked": {
     "encoder": [
      "MRVL",
      "AMAT",
      "QCOM",
      "TEL",
      "WDC",
      "LRCX",
      "TXN",
      "DXC",
      "ADI",
      "AVGO"
     ],
     "fundamentals cosine": [
      "AMAT",
      "ON",
      "AVGO",
      "MCHP",
      "DOV",
      "TEL",
      "GLW",
      "LRCX",
      "ADI",
      "TXN"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "MPWR",
      "ADI",
      "MRVL",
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
     "encoder": 0.9266,
     "fundamentals cosine": 0.6906,
     "popularity prior": 0.3278,
     "size and growth": 0.5101,
     "text cosine": 0.5658,
     "text lsa cosine": 0.6173
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1413447/000141344725000035/0001413447-25-000035-index.htm",
    "ranked": {
     "encoder": [
      "AMAT",
      "LRCX",
      "ADI",
      "TXN",
      "AMD",
      "TEL",
      "FLEX",
      "GLW",
      "MCHP",
      "MRVL"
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
      "ZBRA",
      "DOV"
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
     "encoder": 0.6332,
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
      "AMAT",
      "MCHP",
      "TEL",
      "ITW",
      "MSI",
      "JBL",
      "GLW",
      "PH",
      "MPWR"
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
      "TRMB"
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
      "TWLO",
      "NTAP"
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
     "encoder": 0.2463,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.5543,
     "text lsa cosine": 0.5925
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1142417/000114241726000016/0001142417-26-000016-index.htm",
    "ranked": {
     "encoder": [
      "WBD",
      "ROKU",
      "ETSY",
      "PLTK",
      "CSGP",
      "RNG",
      "OMC",
      "FFIV",
      "ABNB",
      "PAYX"
     ],
     "fundamentals cosine": [
      "OUT",
      "KEYS",
      "A",
      "PH",
      "EEFT",
      "OMC",
      "DXC",
      "NXPI",
      "AKAM",
      "ACIW"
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
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "DIS",
      "CMCSA",
      "ROKU",
      "LYV",
      "NYT",
      "OUT",
      "AMT",
      "LBTYA",
      "NFLX",
      "CHTR"
     ]
    },
    "ticker": "NXST",
    "warm": false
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
     "text lsa cosine": 0.3647
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1660134/000166013423000021/0001660134-23-000021-index.htm",
    "ranked": {
     "encoder": [
      "ESTC",
      "PLTR",
      "MU",
      "HPQ",
      "WDC",
      "JBL",
      "SNAP",
      "CSCO",
      "STX",
      "SMCI"
     ],
     "fundamentals cosine": [
      "ESTC",
      "SNAP",
      "FIVN",
      "SMCI",
      "PLTR",
      "NTNX",
      "XYZ",
      "TTWO",
      "NET",
      "SNOW"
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
      "LRCX",
      "QCOM"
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
     "encoder": 0.7695,
     "fundamentals cosine": 0.7569,
     "popularity prior": 0.0,
     "size and growth": 0.2992,
     "text cosine": 0.8166,
     "text lsa cosine": 0.574
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1660134/000166013424000069/0001660134-24-000069-index.htm",
    "ranked": {
     "encoder": [
      "TWLO",
      "SNOW",
      "NOW",
      "FFIV",
      "RNG",
      "ADSK",
      "ZS",
      "GWRE",
      "PATH",
      "DT"
     ],
     "fundamentals cosine": [
      "SNOW",
      "ZS",
      "PATH",
      "CRWD",
      "NET",
      "NOW",
      "ESTC",
      "U",
      "DT",
      "IOT"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "ZS",
      "PANW",
      "AKAM",
      "TWLO",
      "RNG",
      "WDAY",
      "PATH",
      "NOW",
      "CRWD",
      "DT"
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
     "encoder": 0.65,
     "fundamentals cosine": 0.7273,
     "popularity prior": 0.06625,
     "size and growth": 0.0,
     "text cosine": 0.7066,
     "text lsa cosine": 0.5264
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1660134/000166013425000077/0001660134-25-000077-index.htm",
    "ranked": {
     "encoder": [
      "DDOG",
      "ZM",
      "ZS",
      "CRWD",
      "NET",
      "RNG",
      "TWLO",
      "PANW",
      "NOW",
      "PLTR"
     ],
     "fundamentals cosine": [
      "ESTC",
      "ZS",
      "PATH",
      "CRWD",
      "DT",
      "NET",
      "IOT",
      "NOW",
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
      "NVDA",
      "TXN",
      "WDAY",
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
     "encoder": 0.618,
     "fundamentals cosine": 0.8415,
     "popularity prior": 0.2711,
     "size and growth": 0.2201,
     "text cosine": 0.5958,
     "text lsa cosine": 0.5919
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1660134/000166013426000036/0001660134-26-000036-index.htm",
    "ranked": {
     "encoder": [
      "PAYC",
      "FIVN",
      "PCTY",
      "DT",
      "TWLO",
      "ZS",
      "NET",
      "TTD",
      "ESTC",
      "VEEV"
     ],
     "fundamentals cosine": [
      "DT",
      "PATH",
      "WDAY",
      "PANW",
      "NOW",
      "ZS",
      "DDOG",
      "NTNX",
      "DOCU",
      "CRWD"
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
      "TWLO",
      "NTAP"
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
      "RBLX",
      "NTNX"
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
     "encoder": 0.684,
     "fundamentals cosine": 0.4,
     "popularity prior": 0.5442,
     "size and growth": 0.09479,
     "text cosine": 0.2533,
     "text lsa cosine": 0.2369
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1097864/000109786423000006/0001097864-23-000006-index.htm",
    "ranked": {
     "encoder": [
      "MCHP",
      "ADI",
      "AMD",
      "NXPI",
      "MRVL",
      "EXPE",
      "TSLA",
      "BKNG",
      "TXN",
      "WOLF"
     ],
     "fundamentals cosine": [
      "MCHP",
      "NXPI",
      "TSLA",
      "TXN",
      "ADI",
      "TEL",
      "AVGO",
      "JBL",
      "EEFT",
      "A"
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
      "LRCX",
      "QCOM"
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
     "encoder": 0.4595,
     "fundamentals cosine": 0.3089,
     "popularity prior": 0.6773,
     "size and growth": 0.0,
     "text cosine": 0.2579,
     "text lsa cosine": 0.142
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1097864/000109786424000001/0001097864-24-000001-index.htm",
    "ranked": {
     "encoder": [
      "WOLF",
      "NXPI",
      "NOW",
      "QRVO",
      "PAYX",
      "AMAT",
      "DBX",
      "TRMB",
      "TXN",
      "CIEN"
     ],
     "fundamentals cosine": [
      "TEL",
      "NXPI",
      "ZBRA",
      "TXN",
      "DOV",
      "AMAT",
      "SSNC",
      "MCHP",
      "ADI",
      "G"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "TSLA",
      "FLEX",
      "MCHP",
      "DOV",
      "QCOM",
      "ADI",
      "TER",
      "FSLR",
      "JBL",
      "UBER"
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
     "encoder": 0.8572,
     "fundamentals cosine": 0.6332,
     "popularity prior": 0.2583,
     "size and growth": 0.2032,
     "text cosine": 0.5045,
     "text lsa cosine": 0.4374
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1097864/000109786425000008/0001097864-25-000008-index.htm",
    "ranked": {
     "encoder": [
      "NXPI",
      "ADI",
      "AMD",
      "MCHP",
      "QRVO",
      "TXN",
      "TER",
      "GLW",
      "SWKS",
      "AMAT"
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
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "PANW",
      "WDAY"
     ],
     "text cosine": [
      "MCHP",
      "TSLA",
      "FLEX",
      "DOV",
      "QRVO",
      "QCOM",
      "TER",
      "FSLR",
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
     "encoder": 0.791,
     "fundamentals cosine": 0.7273,
     "popularity prior": 0.1428,
     "size and growth": 0.4291,
     "text cosine": 0.4288,
     "text lsa cosine": 0.2743
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1097864/000109786426000010/0001097864-26-000010-index.htm",
    "ranked": {
     "encoder": [
      "MPWR",
      "MCHP",
      "NXPI",
      "SWKS",
      "FSLR",
      "WOLF",
      "DLB",
      "TDC",
      "A",
      "AMAT"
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
      "ROK"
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
      "TWLO",
      "NTAP"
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
      "ROK"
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
     "encoder": 0.3188,
     "fundamentals cosine": 0.233,
     "popularity prior": 0.1585,
     "size and growth": 0.07336,
     "text cosine": 0.4729,
     "text lsa cosine": 0.5677
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327567/000130817923001049/0001308179-23-001049-index.htm",
    "ranked": {
     "encoder": [
      "VEEV",
      "FTNT",
      "ZS",
      "CRWD",
      "SSNC",
      "TYL",
      "DT",
      "FFIV",
      "U",
      "GWRE"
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
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "LRCX",
      "QCOM"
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
     "encoder": 0.6618,
     "fundamentals cosine": 0.5541,
     "popularity prior": 0.5384,
     "size and growth": 0.5077,
     "text cosine": 0.4,
     "text lsa cosine": 0.4499
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327567/000130817924000770/0001308179-24-000770-index.htm",
    "ranked": {
     "encoder": [
      "NOW",
      "ANET",
      "CRWD",
      "INTU",
      "ADSK",
      "NTAP",
      "FTNT",
      "EXPE",
      "OKTA",
      "SNPS"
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
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "WDAY",
      "NVDA",
      "ADI"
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
     "encoder": 0.6719,
     "fundamentals cosine": 0.5887,
     "popularity prior": 0.5353,
     "size and growth": 0.3191,
     "text cosine": 0.4441,
     "text lsa cosine": 0.2837
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327567/000130817925000624/0001308179-25-000624-index.htm",
    "ranked": {
     "encoder": [
      "FTNT",
      "WDAY",
      "OKTA",
      "NOW",
      "AKAM",
      "DDOG",
      "ZM",
      "CRWD",
      "NTNX",
      "ADSK"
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
      "NVDA",
      "TXN",
      "WDAY",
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
     "encoder": 0.3811,
     "fundamentals cosine": 0.2212,
     "popularity prior": 0.07336,
     "size and growth": 0.06362,
     "text cosine": 0.5384,
     "text lsa cosine": 0.2298
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1506293/000150629323000060/0001506293-23-000060-index.htm",
    "ranked": {
     "encoder": [
      "ADSK",
      "ETSY",
      "VEEV",
      "TWLO",
      "TOST",
      "NXST",
      "GWRE",
      "U",
      "ADBE",
      "PAYC"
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
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "LRCX",
      "QCOM"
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
     "encoder": 0.2489,
     "fundamentals cosine": 0.4449,
     "popularity prior": 0.0,
     "size and growth": 0.3571,
     "text cosine": 0.791,
     "text lsa cosine": 0.7126
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1506293/000150629324000055/0001506293-24-000055-index.htm",
    "ranked": {
     "encoder": [
      "VEEV",
      "ADSK",
      "ZM",
      "CSGP",
      "NXST",
      "CDNS",
      "AKAM",
      "PTC",
      "NYT",
      "ROKU"
     ],
     "fundamentals cosine": [
      "SNAP",
      "FIVN",
      "ROKU",
      "NET",
      "TWLO",
      "VEEV",
      "YELP",
      "PATH",
      "ZM",
      "GWRE"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "SNAP",
      "MTCH",
      "TRIP",
      "TWLO",
      "ZM",
      "DBX",
      "AKAM",
      "DLB",
      "ETSY",
      "YELP"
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
     "encoder": 0.7479,
     "fundamentals cosine": 0.5153,
     "popularity prior": 0.2687,
     "size and growth": 0.0,
     "text cosine": 0.6471,
     "text lsa cosine": 0.6307
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1506293/000150629325000084/0001506293-25-000084-index.htm",
    "ranked": {
     "encoder": [
      "YELP",
      "SNAP",
      "ROKU",
      "RBLX",
      "ZG",
      "DDOG",
      "TWLO",
      "ZM",
      "DASH",
      "PATH"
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
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "PANW",
      "WDAY"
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
     "encoder": 0.4923,
     "fundamentals cosine": 0.2436,
     "popularity prior": 0.0,
     "size and growth": 0.3679,
     "text cosine": 0.312,
     "text lsa cosine": 0.4331
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1506293/000150629326000058/0001506293-26-000058-index.htm",
    "ranked": {
     "encoder": [
      "TRIP",
      "YELP",
      "ZG",
      "APP",
      "DBD",
      "MTCH",
      "ETSY",
      "ZM",
      "DASH",
      "GTM"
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
      "QCOM",
      "AMD",
      "MRVL",
      "TWLO",
      "NTAP"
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
     "encoder": 0.252,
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
      "BR",
      "U",
      "NXST",
      "NYT",
      "APP",
      "PINS",
      "TOST",
      "ADSK",
      "DOCU",
      "EXLS"
     ],
     "fundamentals cosine": [
      "FICO",
      "EPAM",
      "G",
      "DLB",
      "TER",
      "EXLS",
      "EEFT",
      "TDC",
      "QRVO",
      "NYT"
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
      "LRCX",
      "QCOM"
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
     "encoder": 0.5307,
     "fundamentals cosine": 0.3904,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.3814,
     "text lsa cosine": 0.3072
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1828016/000182801625000018/0001828016-25-000018-index.htm",
    "ranked": {
     "encoder": [
      "NXST",
      "DBX",
      "NYT",
      "YELP",
      "APP",
      "ROKU",
      "ZG",
      "PINS",
      "MTCH",
      "GWRE"
     ],
     "fundamentals cosine": [
      "MTCH",
      "KEYS",
      "TER",
      "EPAM",
      "YELP",
      "NYT",
      "CIEN",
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
      "NVDA",
      "TXN",
      "WDAY",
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
     "encoder": 0.6797,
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
      "NXST",
      "ROKU",
      "ETSY",
      "MTCH",
      "YELP",
      "LBTYA",
      "SNAP",
      "JKHY",
      "NTNX",
      "OMC"
     ],
     "fundamentals cosine": [
      "MTCH",
      "TRIP",
      "OUT",
      "TER",
      "NYT",
      "BR",
      "EEFT",
      "JKHY",
      "ACIW",
      "TDC"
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
      "TWLO",
      "NTAP"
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
     "encoder": 0.1447,
     "fundamentals cosine": 0.5321,
     "popularity prior": 0.0,
     "size and growth": 0.2711,
     "text cosine": 0.2208,
     "text lsa cosine": 0.1488
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1321655/000132165524000059/0001321655-24-000059-index.htm",
    "ranked": {
     "encoder": [
      "A",
      "TRMB",
      "CIEN",
      "ZBRA",
      "KEYS",
      "NET",
      "DT",
      "CVLT",
      "SNOW",
      "SMCI"
     ],
     "fundamentals cosine": [
      "DOCU",
      "WDAY",
      "CVLT",
      "PATH",
      "VEEV",
      "TTD",
      "AMD",
      "FIVN",
      "GWRE",
      "ETSY"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "TDC",
      "TOST",
      "COIN",
      "MSFT",
      "NET",
      "OTEX",
      "JKHY",
      "WDAY",
      "SNOW",
      "MCHP"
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
     "encoder": 0.5735,
     "fundamentals cosine": 0.3031,
     "popularity prior": 0.2863,
     "size and growth": 0.3854,
     "text cosine": 0.2711,
     "text lsa cosine": 0.2051
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1321655/000132165525000057/0001321655-25-000057-index.htm",
    "ranked": {
     "encoder": [
      "ESTC",
      "NET",
      "DDOG",
      "ZS",
      "OKTA",
      "CRWD",
      "DT",
      "NTNX",
      "TWLO",
      "FIVN"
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
      "ESTC"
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
     "encoder": 0.7538,
     "fundamentals cosine": 0.06362,
     "popularity prior": 0.4912,
     "size and growth": 0.137,
     "text cosine": 0.2141,
     "text lsa cosine": 0.2122
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1321655/000132165526000019/0001321655-26-000019-index.htm",
    "ranked": {
     "encoder": [
      "NET",
      "PATH",
      "CRWD",
      "NTNX",
      "ESTC",
      "SNOW",
      "ZS",
      "TTD",
      "NOW",
      "DDOG"
     ],
     "fundamentals cosine": [
      "VEEV",
      "CVLT",
      "ANET",
      "CDNS",
      "ZM",
      "QLYS",
      "LRCX",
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
      "QCOM",
      "AMD",
      "MRVL",
      "TWLO",
      "NTAP"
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
     "encoder": 0.7728,
     "fundamentals cosine": 0.6422,
     "popularity prior": 0.0,
     "size and growth": 0.1834,
     "text cosine": 0.4226,
     "text lsa cosine": 0.359
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1034054/000119312523099284/0001193125-23-099284-index.htm",
    "ranked": {
     "encoder": [
      "AMT",
      "IRM",
      "EXR",
      "PLD",
      "NEE",
      "SPG",
      "CCI",
      "VSAT",
      "ESS",
      "EXPE"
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
      "YELP"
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
      "LRCX",
      "QCOM"
     ],
     "text cosine": [
      "AMT",
      "CCI",
      "TMUS",
      "CSGP",
      "SWKS",
      "QRVO",
      "FIS",
      "TXN",
      "CHTR",
      "OUT"
     ]
    },
    "ticker": "SBAC",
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
    "filed": "2024-04-12",
    "fiscal_year": 2023,
    "ndcg": {
     "encoder": 0.5342,
     "fundamentals cosine": 0.4441,
     "popularity prior": 0.0,
     "size and growth": 0.07336,
     "text cosine": 0.4441,
     "text lsa cosine": 0.359
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1034054/000119312524094748/0001193125-24-094748-index.htm",
    "ranked": {
     "encoder": [
      "SPG",
      "CCI",
      "NEE",
      "PLD",
      "ESS",
      "IRM",
      "DLR",
      "LYV",
      "BKNG",
      "AMT"
     ],
     "fundamentals cosine": [
      "CCI",
      "ESS",
      "PATH",
      "OKTA",
      "AMT",
      "IOT",
      "ETSY",
      "NTNX",
      "ZS",
      "PLTR"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "AMT",
      "CCI",
      "TMUS",
      "PTC",
      "OUT",
      "ROP",
      "TXN",
      "QRVO",
      "ADI",
      "FIS"
     ]
    },
    "ticker": "SBAC",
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
     "encoder": 0.7184,
     "fundamentals cosine": 0.6489,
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
      "EXR",
      "OUT",
      "LUMN",
      "ZM",
      "PLD",
      "TWLO",
      "ZG"
     ],
     "fundamentals cosine": [
      "CCI",
      "AMT",
      "ESS",
      "OUT",
      "EXR",
      "COIN",
      "MU",
      "LUMN",
      "APP",
      "FIS"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "PANW",
      "WDAY"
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
     "encoder": 0.8263,
     "fundamentals cosine": 0.5638,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.4284,
     "text lsa cosine": 0.359
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1034054/000119312526149656/0001193125-26-149656-index.htm",
    "ranked": {
     "encoder": [
      "ESS",
      "CCI",
      "SPG",
      "VSAT",
      "EXR",
      "EQIX",
      "OUT",
      "PLD",
      "IRM",
      "BKNG"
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
      "PCTY"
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
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "AMT",
      "CCI",
      "CIEN",
      "LBTYA",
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
      "MU",
      "AAPL",
      "HPQ",
      "CSCO",
      "ORCL",
      "JBL",
      "WDC",
      "NTNX"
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
      "JBL",
      "NYT"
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
      "LRCX",
      "QCOM"
     ],
     "text cosine": [
      "AVGO",
      "NTAP",
      "MPWR",
      "MU",
      "ON",
      "STX",
      "NVDA",
      "ADI",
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
      "MU",
      "AAPL",
      "HPQ",
      "CSCO",
      "ORCL",
      "JBL",
      "WDC",
      "NTNX"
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
      "JBL",
      "NYT"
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
      "LRCX",
      "QCOM"
     ],
     "text cosine": [
      "AVGO",
      "NTAP",
      "MPWR",
      "MU",
      "ON",
      "STX",
      "NVDA",
      "ADI",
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
     "encoder": 0.08514,
     "fundamentals cosine": 0.1389,
     "popularity prior": 0.08514,
     "size and growth": 0.0,
     "text cosine": 0.3786,
     "text lsa cosine": 0.2999
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1375365/000137536525000009/0001375365-25-000009-index.htm",
    "ranked": {
     "encoder": [
      "NVDA",
      "VSAT",
      "NTNX",
      "AVGO",
      "NTAP",
      "ANET",
      "FFIV",
      "LBTYA",
      "XYZ",
      "TDC"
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
      "NVDA",
      "TXN",
      "WDAY",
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
     "encoder": 0.3333,
     "fundamentals cosine": 0.0,
     "popularity prior": 0.06794,
     "size and growth": 0.0,
     "text cosine": 0.185,
     "text lsa cosine": 0.287
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1375365/000137536526000008/0001375365-26-000008-index.htm",
    "ranked": {
     "encoder": [
      "WDC",
      "NTAP",
      "TEAM",
      "MU",
      "NVDA",
      "STX",
      "DDOG",
      "CVLT",
      "IOT",
      "IRM"
     ],
     "fundamentals cosine": [
      "NVDA",
      "COIN",
      "TOST",
      "DASH",
      "WDC",
      "EXLS",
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
      "QCOM",
      "AMD",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "AVGO",
      "WDC",
      "NTNX",
      "MCHP",
      "CIEN",
      "STX",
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
     "encoder": 0.4833,
     "fundamentals cosine": 0.6621,
     "popularity prior": 0.0,
     "size and growth": 0.2154,
     "text cosine": 0.4697,
     "text lsa cosine": 0.2935
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1640147/000164014723000082/0001640147-23-000082-index.htm",
    "ranked": {
     "encoder": [
      "PATH",
      "ZS",
      "CRWD",
      "NET",
      "PCTY",
      "DT",
      "PLTR",
      "APP",
      "TWLO",
      "TOST"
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
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "LRCX",
      "QCOM"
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
      "FTNT"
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
     "encoder": 0.501,
     "fundamentals cosine": 0.7066,
     "popularity prior": 0.0,
     "size and growth": 0.3785,
     "text cosine": 0.4284,
     "text lsa cosine": 0.1396
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1640147/000164014724000123/0001640147-24-000123-index.htm",
    "ranked": {
     "encoder": [
      "NOW",
      "OKTA",
      "DBX",
      "RNG",
      "FFIV",
      "TWLO",
      "TRMB",
      "ADI",
      "MRVL",
      "NET"
     ],
     "fundamentals cosine": [
      "OKTA",
      "ZS",
      "NET",
      "CRWD",
      "ESTC",
      "U",
      "PATH",
      "NOW",
      "FIVN",
      "DT"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "ZS",
      "NTNX",
      "STX",
      "ORCL",
      "OTEX",
      "NET",
      "NTAP",
      "ESTC",
      "OKTA",
      "ZM"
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
     "encoder": 0.6282,
     "fundamentals cosine": 0.702,
     "popularity prior": 0.5638,
     "size and growth": 0.3684,
     "text cosine": 0.3169,
     "text lsa cosine": 0.2583
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1640147/000164014726000019/0001640147-26-000019-index.htm",
    "ranked": {
     "encoder": [
      "CRWD",
      "ESTC",
      "NET",
      "NOW",
      "SNAP",
      "DOCU",
      "WDAY",
      "TTD",
      "PLTR",
      "DDOG"
     ],
     "fundamentals cosine": [
      "TEAM",
      "ZS",
      "CRWD",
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
      "QCOM",
      "AMD",
      "MRVL",
      "TWLO",
      "NTAP"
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
     "encoder": 0.4545,
     "fundamentals cosine": 0.2903,
     "popularity prior": 0.4819,
     "size and growth": 0.2426,
     "text cosine": 0.1834,
     "text lsa cosine": 0.2376
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/883241/000088324124000006/0000883241-24-000006-index.htm",
    "ranked": {
     "encoder": [
      "TDC",
      "CDNS",
      "PTC",
      "AKAM",
      "ADSK",
      "FFIV",
      "DLB",
      "KEYS",
      "INTU",
      "TER"
     ],
     "fundamentals cosine": [
      "DBX",
      "ADSK",
      "PTC",
      "FFIV",
      "NOW",
      "DT",
      "ADBE",
      "TRMB",
      "CDNS",
      "TYL"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "VRSN",
      "CSCO",
      "ADSK",
      "AMAT",
      "PH",
      "FFIV",
      "MRVL",
      "ADBE",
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
     "encoder": 0.5716,
     "fundamentals cosine": 0.3052,
     "popularity prior": 0.684,
     "size and growth": 0.4199,
     "text cosine": 0.343,
     "text lsa cosine": 0.3854
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/883241/000088324125000008/0000883241-25-000008-index.htm",
    "ranked": {
     "encoder": [
      "PTC",
      "FFIV",
      "ADSK",
      "KEYS",
      "NTAP",
      "CDNS",
      "NOW",
      "TRMB",
      "FTNT",
      "PANW"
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
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "PANW",
      "WDAY"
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
     "encoder": 0.4787,
     "fundamentals cosine": 0.312,
     "popularity prior": 0.6988,
     "size and growth": 0.1834,
     "text cosine": 0.2533,
     "text lsa cosine": 0.11
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/883241/000088324126000007/0000883241-26-000007-index.htm",
    "ranked": {
     "encoder": [
      "PTC",
      "CDNS",
      "AKAM",
      "ANET",
      "FTNT",
      "PANW",
      "CVLT",
      "DT",
      "NOW",
      "MPWR"
     ],
     "fundamentals cosine": [
      "DT",
      "ADSK",
      "U",
      "NOW",
      "NET",
      "PANW",
      "TRMB",
      "CRM",
      "OKTA",
      "CSCO"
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
      "FLEX"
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
     "encoder": 0.6157,
     "fundamentals cosine": 0.2248,
     "popularity prior": 0.5193,
     "size and growth": 0.06943,
     "text cosine": 0.4912,
     "text lsa cosine": 0.3933
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1137789/000113778923000062/0001137789-23-000062-index.htm",
    "ranked": {
     "encoder": [
      "JBL",
      "WDC",
      "NTAP",
      "HPQ",
      "MU",
      "AMAT",
      "MSI",
      "CTSH",
      "ZBRA",
      "GLW"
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
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
      "LRCX",
      "QCOM"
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
     "encoder": 0.5068,
     "fundamentals cosine": 0.2583,
     "popularity prior": 0.0,
     "size and growth": 0.3281,
     "text cosine": 0.4695,
     "text lsa cosine": 0.5232
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1137789/000113778924000085/0001137789-24-000085-index.htm",
    "ranked": {
     "encoder": [
      "WDC",
      "MU",
      "DXC",
      "LUMN",
      "QRVO",
      "FLEX",
      "HPQ",
      "GLW",
      "TDC",
      "JBL"
     ],
     "fundamentals cosine": [
      "DXC",
      "QRVO",
      "LUMN",
      "MU",
      "SWKS",
      "WDC",
      "MTCH",
      "QCOM",
      "A",
      "TDC"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "PANW",
      "WDAY",
      "NVDA"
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
     "encoder": 0.6055,
     "fundamentals cosine": 0.06625,
     "popularity prior": 0.0784,
     "size and growth": 0.1389,
     "text cosine": 0.5984,
     "text lsa cosine": 0.5232
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1137789/000113778925000211/0001137789-25-000211-index.htm",
    "ranked": {
     "encoder": [
      "MU",
      "WDC",
      "QRVO",
      "ZBRA",
      "HPQ",
      "GLW",
      "FLEX",
      "DOV",
      "TRMB",
      "CVLT"
     ],
     "fundamentals cosine": [
      "TER",
      "DXC",
      "HPQ",
      "ACIW",
      "CTSH",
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
      "NVDA",
      "TXN",
      "WDAY",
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
     "encoder": 0.52,
     "fundamentals cosine": 0.1584,
     "popularity prior": 0.06362,
     "size and growth": 0.06943,
     "text cosine": 0.4545,
     "text lsa cosine": 0.3301
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1137789/000113778926000207/0001137789-26-000207-index.htm",
    "ranked": {
     "encoder": [
      "WDC",
      "LRCX",
      "AMD",
      "GLW",
      "EPAM",
      "QCOM",
      "DELL",
      "BSX",
      "MU",
      "HPE"
     ],
     "fundamentals cosine": [
      "EPAM",
      "JBL",
      "NFLX",
      "LRCX",
      "HPQ",
      "FICO",
      "CTSH",
      "DELL",
      "BR",
      "ZBRA"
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
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "WDC",
      "SNOW",
      "SMCI",
      "NTAP",
      "CIEN",
      "NTNX",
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
     "encoder": 0.21,
     "fundamentals cosine": 0.5307,
     "popularity prior": 0.0,
     "size and growth": 0.8694,
     "text cosine": 0.08671,
     "text lsa cosine": 0.09163
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/732717/000119312524087253/0001193125-24-087253-index.htm",
    "ranked": {
     "encoder": [
      "PH",
      "DOV",
      "GLW",
      "DIS",
      "SIRI",
      "AMAT",
      "CSCO",
      "ACN",
      "ADBE",
      "FLEX"
     ],
     "fundamentals cosine": [
      "DIS",
      "CHTR",
      "TMUS",
      "CMCSA",
      "LUMN",
      "PG",
      "MU",
      "AMZN",
      "FIS",
      "FISV"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "PH",
      "VRSN",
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
     "encoder": 0.3351,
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
      "ACN",
      "PG",
      "MSFT",
      "PYPL",
      "DIS",
      "NFLX",
      "HPE",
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
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "PANW",
      "WDAY"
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
     "encoder": 0.5841,
     "fundamentals cosine": 0.367,
     "popularity prior": 0.0,
     "size and growth": 0.5728,
     "text cosine": 0.07415,
     "text lsa cosine": 0.07415
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/732717/000119312526119888/0001193125-26-119888-index.htm",
    "ranked": {
     "encoder": [
      "VZ",
      "CMCSA",
      "TMUS",
      "AAPL",
      "CHTR",
      "LUMN",
      "DIS",
      "OMC",
      "CSCO",
      "MSFT"
     ],
     "fundamentals cosine": [
      "VZ",
      "DIS",
      "CMCSA",
      "TMUS",
      "CHTR",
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
      "QCOM",
      "AMD",
      "MRVL",
      "TWLO",
      "NTAP"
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
     "encoder": 0.4435,
     "fundamentals cosine": 0.4555,
     "popularity prior": 0.06794,
     "size and growth": 0.6162,
     "text cosine": 0.4233,
     "text lsa cosine": 0.3526
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1283699/000119312523126842/0001193125-23-126842-index.htm",
    "ranked": {
     "encoder": [
      "CMCSA",
      "PG",
      "ORCL",
      "PYPL",
      "MSFT",
      "ADBE",
      "MU",
      "OMC",
      "FIS",
      "AMZN"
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
      "LRCX",
      "QCOM"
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
     "encoder": 0.6122,
     "fundamentals cosine": 0.4441,
     "popularity prior": 0.0,
     "size and growth": 0.6718,
     "text cosine": 0.3933,
     "text lsa cosine": 0.2201
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1283699/000119312524117940/0001193125-24-117940-index.htm",
    "ranked": {
     "encoder": [
      "CHTR",
      "CMCSA",
      "PG",
      "CSCO",
      "DIS",
      "HPE",
      "MSFT",
      "PH",
      "BSX",
      "AAPL"
     ],
     "fundamentals cosine": [
      "CMCSA",
      "DIS",
      "FISV",
      "PG",
      "CHTR",
      "HPE",
      "PYPL",
      "GPN",
      "NEE",
      "AMZN"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "CHTR",
      "EPAM",
      "SBAC",
      "LUMN",
      "PTC",
      "QCOM",
      "DOCU",
      "AMT",
      "VSAT",
      "ANET"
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
     "encoder": 0.6309,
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
      "DIS",
      "CHTR",
      "VZ",
      "MSFT",
      "PG",
      "NFLX",
      "LBTYA",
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
      "NVDA",
      "TXN",
      "WDAY",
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
      "AMT",
      "EPAM",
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
     "encoder": 0.7281,
     "fundamentals cosine": 0.4288,
     "popularity prior": 0.0784,
     "size and growth": 0.5494,
     "text cosine": 0.2201,
     "text lsa cosine": 0.2201
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1283699/000119312526181884/0001193125-26-181884-index.htm",
    "ranked": {
     "encoder": [
      "CHTR",
      "VZ",
      "CMCSA",
      "DIS",
      "T",
      "LUMN",
      "MSFT",
      "OMC",
      "CSCO",
      "AAPL"
     ],
     "fundamentals cosine": [
      "VZ",
      "CMCSA",
      "T",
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
      "QCOM",
      "AMD",
      "MRVL",
      "TWLO",
      "NTAP"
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
     "encoder": 0.3342,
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
      "PAYC",
      "FICO",
      "PINS",
      "ZS",
      "PATH",
      "SNOW",
      "ROKU",
      "ZM",
      "SNAP"
     ],
     "fundamentals cosine": [
      "PANW",
      "PINS",
      "DT",
      "CVLT",
      "MRVL",
      "CHWY",
      "YELP",
      "INTU",
      "VEEV",
      "DOCU"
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
      "LRCX",
      "QCOM"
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
     "encoder": 0.4323,
     "fundamentals cosine": 0.6173,
     "popularity prior": 0.0,
     "size and growth": 0.0,
     "text cosine": 0.2895,
     "text lsa cosine": 0.359
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1671933/000167193324000037/0001671933-24-000037-index.htm",
    "ranked": {
     "encoder": [
      "SNAP",
      "ZM",
      "PCTY",
      "GWRE",
      "FIVN",
      "VEEV",
      "TWLO",
      "MTCH",
      "PAYC",
      "FICO"
     ],
     "fundamentals cosine": [
      "SNOW",
      "NET",
      "PCTY",
      "DOCU",
      "OKTA",
      "ZS",
      "FIVN",
      "ESTC",
      "DT",
      "U"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "ROKU",
      "OUT",
      "SIRI",
      "YELP",
      "OMC",
      "NXST",
      "APP",
      "OKTA",
      "DLB",
      "EBAY"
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
     "encoder": 0.5321,
     "fundamentals cosine": 0.2399,
     "popularity prior": 0.35,
     "size and growth": 0.3128,
     "text cosine": 0.3629,
     "text lsa cosine": 0.3149
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1671933/000167193325000048/0001671933-25-000048-index.htm",
    "ranked": {
     "encoder": [
      "OKTA",
      "ZS",
      "TRIP",
      "DDOG",
      "PCTY",
      "TWLO",
      "QLYS",
      "FIVN",
      "DT",
      "GWRE"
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
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "NVDA",
      "PANW",
      "WDAY"
     ],
     "text cosine": [
      "ROKU",
      "OUT",
      "APP",
      "YELP",
      "OMC",
      "EXPE",
      "TWLO",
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
     "encoder": 0.4226,
     "fundamentals cosine": 0.3188,
     "popularity prior": 0.3437,
     "size and growth": 0.4695,
     "text cosine": 0.0784,
     "text lsa cosine": 0.2115
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1671933/000167193326000034/0001671933-26-000034-index.htm",
    "ranked": {
     "encoder": [
      "NET",
      "OKTA",
      "GWRE",
      "FIVN",
      "ROKU",
      "PCTY",
      "PAYC",
      "CRWD",
      "ESTC",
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
      "FIVN",
      "DASH",
      "ABNB"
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
      "TWLO",
      "NTAP"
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
     "encoder": 0.5959,
     "fundamentals cosine": 0.4986,
     "popularity prior": 0.7156,
     "size and growth": 0.1795,
     "text cosine": 0.3165,
     "text lsa cosine": 0.07336
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/97476/000009747624000012/0000097476-24-000012-index.htm",
    "ranked": {
     "encoder": [
      "QRVO",
      "SWKS",
      "AMAT",
      "TER",
      "QCOM",
      "NXPI",
      "AMD",
      "MPWR",
      "WOLF",
      "LRCX"
     ],
     "fundamentals cosine": [
      "ON",
      "NXPI",
      "TER",
      "AMAT",
      "GLW",
      "TEL",
      "SWKS",
      "LRCX",
      "QRVO",
      "ZBRA"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "NVDA",
      "NTAP",
      "LRCX",
      "ADSK"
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
      "MPWR",
      "ON"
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
     "encoder": 0.6489,
     "fundamentals cosine": 0.5474,
     "popularity prior": 0.3953,
     "size and growth": 0.1642,
     "text cosine": 0.2032,
     "text lsa cosine": 0.0
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/97476/000009747625000017/0000097476-25-000017-index.htm",
    "ranked": {
     "encoder": [
      "QCOM",
      "NXPI",
      "AMD",
      "ADI",
      "MCHP",
      "GLW",
      "AMAT",
      "TEL",
      "JBL",
      "FLEX"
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
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "AVGO",
      "NVDA",
      "PANW",
      "WDAY",
      "ADI"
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
     "encoder": 0.5638,
     "fundamentals cosine": 0.4131,
     "popularity prior": 0.2212,
     "size and growth": 0.0,
     "text cosine": 0.1478,
     "text lsa cosine": 0.0
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/97476/000009747626000078/0000097476-26-000078-index.htm",
    "ranked": {
     "encoder": [
      "ADI",
      "AMD",
      "MCHP",
      "MRVL",
      "GLW",
      "FLEX",
      "CSCO",
      "JBL",
      "BSX",
      "NEE"
     ],
     "fundamentals cosine": [
      "AMAT",
      "ADI",
      "NXPI",
      "ON",
      "ZBRA",
      "GLW",
      "A",
      "SWKS",
      "KEYS",
      "TEL"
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
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "YELP",
      "MPWR",
      "SNPS",
      "TSLA",
      "KEYS",
      "ADI",
      "FLEX",
      "NXPI",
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
     "encoder": 0.3633,
     "fundamentals cosine": 0.3904,
     "popularity prior": 0.0,
     "size and growth": 0.1952,
     "text cosine": 0.5856,
     "text lsa cosine": 0.6367
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1543151/000155278124000177/0001552781-24-000177-index.htm",
    "ranked": {
     "encoder": [
      "ESTC",
      "INTU",
      "LYFT",
      "ADBE",
      "OMC",
      "RNG",
      "MSI",
      "OKTA",
      "PH",
      "TRMB"
     ],
     "fundamentals cosine": [
      "BKNG",
      "WBD",
      "TSLA",
      "ADI",
      "INTU",
      "SMCI",
      "EXPE",
      "LYV",
      "TRIP",
      "EPAM"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "TXN",
      "NVDA",
      "NTAP",
      "LRCX"
     ],
     "text cosine": [
      "LYFT",
      "ACN",
      "DASH",
      "FISV",
      "LUMN",
      "CSCO",
      "ON",
      "DBD",
      "KEYS",
      "WEX"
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
     "encoder": 0.5482,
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
      "PANW",
      "GWRE",
      "TYL",
      "NXST",
      "U",
      "ADSK",
      "SSNC",
      "FFIV",
      "PAYC",
      "PINS"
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
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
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
      "KEYS",
      "CVLT"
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
     "encoder": 0.6325,
     "fundamentals cosine": 0.07336,
     "popularity prior": 0.0,
     "size and growth": 0.0784,
     "text cosine": 0.06362,
     "text lsa cosine": 0.1884
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1393052/000114036124021323/0001140361-24-021323-index.htm",
    "ranked": {
     "encoder": [
      "TYL",
      "SSNC",
      "PAYC",
      "GWRE",
      "ADSK",
      "PANW",
      "FIVN",
      "ZM",
      "AKAM",
      "ZS"
     ],
     "fundamentals cosine": [
      "FIVN",
      "DLB",
      "GWRE",
      "CSGP",
      "DBX",
      "PLTR",
      "TWLO",
      "PINS",
      "MPWR",
      "NET"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "TXN",
      "NVDA",
      "NTAP",
      "LRCX"
     ],
     "text cosine": [
      "A",
      "BSX",
      "PTC",
      "IRM",
      "KEYS",
      "GWRE",
      "PCTY",
      "DBD",
      "EXLS",
      "TWLO"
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
     "encoder": 0.5361,
     "fundamentals cosine": 0.09479,
     "popularity prior": 0.4284,
     "size and growth": 0.1763,
     "text cosine": 0.1299,
     "text lsa cosine": 0.1299
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1393052/000114036125017353/0001140361-25-017353-index.htm",
    "ranked": {
     "encoder": [
      "OKTA",
      "FIVN",
      "ZS",
      "DDOG",
      "PCTY",
      "TYL",
      "CRWD",
      "TWLO",
      "PLTR",
      "TTD"
     ],
     "fundamentals cosine": [
      "PLTR",
      "MPWR",
      "ZM",
      "TWLO",
      "GWRE",
      "ANET",
      "QLYS",
      "PINS",
      "CDNS",
      "CSGP"
     ],
     "popularity prior": [
      "ADSK",
      "NOW",
      "INTU",
      "AMD",
      "MRVL",
      "ADI",
      "NVDA",
      "WDAY",
      "TXN",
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
     "encoder": 0.6691,
     "fundamentals cosine": 0.0784,
     "popularity prior": 0.63,
     "size and growth": 0.4885,
     "text cosine": 0.0,
     "text lsa cosine": 0.137
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1393052/000114036126018796/0001140361-26-018796-index.htm",
    "ranked": {
     "encoder": [
      "ZS",
      "DOCU",
      "ESTC",
      "OKTA",
      "DT",
      "TYL",
      "ADSK",
      "GWRE",
      "TTD",
      "SSNC"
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
      "QCOM",
      "AMD",
      "MRVL",
      "TWLO",
      "NTAP"
     ],
     "text cosine": [
      "A",
      "DXC",
      "PTC",
      "GLW",
      "BSX",
      "MU",
      "ACN",
      "KEYS",
      "CTSH",
      "IRM"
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
     "encoder": 0.08372,
     "fundamentals cosine": 0.1012,
     "popularity prior": 0.07835,
     "size and growth": 0.1651,
     "text cosine": 0.1747,
     "text lsa cosine": 0.1693
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327811/000110465923058429/0001104659-23-058429-index.htm",
    "ranked": {
     "encoder": [
      "TDC",
      "FFIV",
      "ZBRA",
      "TRMB",
      "NET",
      "ADSK",
      "CVLT",
      "SNPS",
      "RNG",
      "DBX"
     ],
     "fundamentals cosine": [
      "SNPS",
      "DBX",
      "NTNX",
      "ADSK",
      "DOCU",
      "CRWD",
      "ZS",
      "U",
      "SNAP",
      "NET"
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
      "LRCX",
      "TXN"
     ],
     "text cosine": [
      "PCTY",
      "PAYX",
      "TDC",
      "CVLT",
      "ZM",
      "OKTA",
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
     "encoder": 0.2051,
     "fundamentals cosine": 0.2916,
     "popularity prior": 0.08514,
     "size and growth": 0.2533,
     "text cosine": 0.2895,
     "text lsa cosine": 0.2201
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327811/000110465924058010/0001104659-24-058010-index.htm",
    "ranked": {
     "encoder": [
      "TTD",
      "NOW",
      "FIVN",
      "EXLS",
      "DBX",
      "VEEV",
      "G",
      "CVLT",
      "ZM",
      "SNAP"
     ],
     "fundamentals cosine": [
      "CVLT",
      "AMD",
      "DOCU",
      "PLTR",
      "XYZ",
      "TTD",
      "NOW",
      "ZM",
      "DBX",
      "PANW"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "TXN",
      "NVDA",
      "NTAP",
      "LRCX"
     ],
     "text cosine": [
      "NOW",
      "EXLS",
      "TDC",
      "PAYX",
      "GWRE",
      "OTEX",
      "HPE",
      "OKTA",
      "ESTC",
      "TOST"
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
     "encoder": 0.7538,
     "fundamentals cosine": 0.2743,
     "popularity prior": 0.469,
     "size and growth": 0.2083,
     "text cosine": 0.3836,
     "text lsa cosine": 0.4663
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327811/000110465925038009/0001104659-25-038009-index.htm",
    "ranked": {
     "encoder": [
      "NOW",
      "PANW",
      "INTU",
      "DDOG",
      "NTNX",
      "OKTA",
      "ZM",
      "TWLO",
      "AKAM",
      "XYZ"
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
      "NVDA",
      "TXN",
      "AVGO",
      "QCOM"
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
     "popularity prior": 0.5638,
     "size and growth": 0.2173,
     "text cosine": 0.4194,
     "text lsa cosine": 0.492
    },
    "panel_date": "2026-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1327811/000110465926055687/0001104659-26-055687-index.htm",
    "ranked": {
     "encoder": [
      "PANW",
      "NOW",
      "DOCU",
      "CRWD",
      "ADSK",
      "INTU",
      "ZS",
      "SNOW",
      "FTNT",
      "SNPS"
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
      "QCOM",
      "AMD",
      "MRVL",
      "TWLO",
      "NTAP",
      "AVGO"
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
     "encoder": 0.8219,
     "fundamentals cosine": 0.4125,
     "popularity prior": 0.188,
     "size and growth": 0.5082,
     "text cosine": 0.07614,
     "text lsa cosine": 0.0
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/877212/000130817923000459/0001308179-23-000459-index.htm",
    "ranked": {
     "encoder": [
      "A",
      "CIEN",
      "TRMB",
      "KEYS",
      "MSI",
      "TDC",
      "DOV",
      "STX",
      "NTAP",
      "FFIV"
     ],
     "fundamentals cosine": [
      "MSI",
      "TRMB",
      "DOV",
      "TEL",
      "G",
      "WDC",
      "GLW",
      "SWKS",
      "NYT",
      "BR"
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
      "OTEX",
      "CIEN",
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
     "encoder": 0.6275,
     "fundamentals cosine": 0.2337,
     "popularity prior": 0.1763,
     "size and growth": 0.3133,
     "text cosine": 0.3529,
     "text lsa cosine": 0.3562
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/877212/000155837024004333/0001558370-24-004333-index.htm",
    "ranked": {
     "encoder": [
      "CIEN",
      "TRMB",
      "KEYS",
      "SMCI",
      "A",
      "OMC",
      "NOW",
      "DOV",
      "RNG",
      "PLTR"
     ],
     "fundamentals cosine": [
      "DOV",
      "TER",
      "G",
      "TRMB",
      "SSNC",
      "ON",
      "GLW",
      "SIRI",
      "TEL",
      "ACIW"
     ],
     "popularity prior": [
      "AMD",
      "MRVL",
      "ADI",
      "AVGO",
      "INTU",
      "MCHP",
      "TXN",
      "NVDA",
      "NTAP",
      "LRCX"
     ],
     "text cosine": [
      "IOT",
      "TER",
      "DOV",
      "HPE",
      "HPQ",
      "KEYS",
      "WDC",
      "NOW",
      "TRMB",
      "JBL"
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
     "encoder": 0.3421,
     "fundamentals cosine": 0.8512,
     "popularity prior": 0.0,
     "size and growth": 0.3183,
     "text cosine": 0.2588,
     "text lsa cosine": 0.4315
    },
    "panel_date": "2023-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1713683/000162828023039884/0001628280-23-039884-index.htm",
    "ranked": {
     "encoder": [
      "PATH",
      "CRWD",
      "CVLT",
      "FFIV",
      "PANW",
      "ROKU",
      "SNOW",
      "GWRE",
      "PAYC",
      "DT"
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
      "MRVL",
      "NVDA",
      "NTAP",
      "ADI",
      "INTU",
      "MCHP",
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
     "encoder": 0.7753,
     "fundamentals cosine": 0.6422,
     "popularity prior": 0.06625,
     "size and growth": 0.6429,
     "text cosine": 0.6962,
     "text lsa cosine": 0.4007
    },
    "panel_date": "2024-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1713683/000171368324000139/0001713683-24-000139-index.htm",
    "ranked": {
     "encoder": [
      "OKTA",
      "CRWD",
      "TTD",
      "FIVN",
      "NET",
      "TWLO",
      "SNOW",
      "DT",
      "QLYS",
      "NOW"
     ],
     "fundamentals cosine": [
      "CRWD",
      "SNOW",
      "OKTA",
      "NET",
      "ESTC",
      "DT",
      "NOW",
      "PATH",
      "NTNX",
      "RNG"
     ],
     "popularity prior": [
      "NOW",
      "ADSK",
      "INTU",
      "AMD",
      "MRVL",
      "TXN",
      "AVGO",
      "WDAY",
      "PANW",
      "NVDA"
     ],
     "text cosine": [
      "PANW",
      "OKTA",
      "FTNT",
      "CVLT",
      "SNOW",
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
     "encoder": 0.8643,
     "fundamentals cosine": 0.6274,
     "popularity prior": 0.0,
     "size and growth": 0.5965,
     "text cosine": 0.7183,
     "text lsa cosine": 0.6489
    },
    "panel_date": "2025-01-01",
    "proxy_url": "https://www.sec.gov/Archives/edgar/data/1713683/000171368325000198/0001713683-25-000198-index.htm",
    "ranked": {
     "encoder": [
      "CRWD",
      "OKTA",
      "TTD",
      "DDOG",
      "PLTR",
      "NET",
      "DT",
      "PCTY",
      "RNG",
      "VEEV"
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
      "WDAY",
      "NVDA",
      "TXN",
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
  "recall_ceiling": 0.8598,
  "recorded": {
   "added_named_by": 5,
   "empty_fundamentals": 14,
   "outside_names": {
    "ADP": "Automatic Data Processing Inc",
    "ASML": "ASML Holding NV",
    "AXP": "American Express Co",
    "CHKP": "Check Point Software Technologies Ltd",
    "CPT": "Camden Property Trust",
    "DOC": "Healthpeak Properties, Inc.",
    "FOX": "Fox Corp",
    "FOXA": "Fox Corp",
    "GE": "General Electric Co",
    "GOOGL": "Alphabet Inc.",
    "HUBS": "HubSpot Inc",
    "IBM": "International Business Machines Corp",
    "IFNNY": "Infineon Technologies AG",
    "INTC": "Intel Corp",
    "JNJ": "Johnson & Johnson",
    "KLAC": "KLA Corp",
    "MDB": "MongoDB, Inc.",
    "MRK": "Merck & Co., Inc.",
    "PFE": "Pfizer Inc",
    "PSA": "Public Storage",
    "PSKY": "Paramount Skydance Corp",
    "SAP": "SAP SE",
    "SPOT": "Spotify Technology S.A.",
    "STM": "STMicroelectronics N.V.",
    "UNIT": "Uniti Group Inc.",
    "V": "Visa Inc.",
    "VNO": "Vornado Realty Trust",
    "VTR": "Ventas, Inc.",
    "WELL": "Welltower Inc.",
    "WMG": "Warner Music Group Corp.",
    "XRX": "Xerox Holdings Corp"
   },
   "text_kept": 2500
  },
  "training": {
   "best_epoch": 9,
   "stopped_early": true,
   "train_loss": [
    4.575,
    3.5606,
    3.4064,
    3.3011,
    3.2206,
    3.1398,
    3.1006,
    3.055,
    3.02,
    2.9874,
    2.9687,
    2.9352,
    2.9242,
    2.8973,
    2.8677,
    2.8423,
    2.8355
   ],
   "val_loss": [
    2.889,
    2.7699,
    2.6896,
    2.6181,
    2.5836,
    2.5412,
    2.5199,
    2.5375,
    2.4881,
    2.5148,
    2.5128,
    2.5111,
    2.5484,
    2.594,
    2.5625,
    2.615,
    2.6205
   ]
  },
  "universe": 172,
  "universe_from_seed": 94,
  "warm": {
   "ndcg": 0.602,
   "queries": 104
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
   "Stock-funded rule: does not apply. ZS earns -63mm, so the yield bought at the offer is negative. Against CRWD's 0.02% the deal is dilutive on any stock mix until synergies turn the target's earnings positive.",
   "Cash-funded rule: does not apply. A negative earnings yield cannot be compared with the 4.18% after-tax cost of the cash; the target has to earn something before borrowing to buy it can pay.",
   "Sources and uses balance at 34,596mm: 17,298mm of new debt and 17,298mm of stock against 34,596mm of equity purchased.",
   "Pro forma leverage is not shown: it is quoted on EBITDA, and no twelve months of D&A can be built for CRWD."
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
    "- Target net cash acquired",
    -1777.8
   ],
   [
    "- Target long-term investments acquired",
    -17.3
   ],
   [
    "Enterprise purchase price",
    32801.0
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
   "Standalone EPS of $0.04 is below the $0.10 floor this engine will express a percentage against. Dividing by a base that close to zero produces a figure that moves with the denominator rather than with the deal. Read the cents per share instead.",
   "No deal fees are set; any would be funded in sources and uses but excluded from this walk. They are incurred once at close, so charging them against run-rate earnings would understate the earnings the deal actually leaves behind. Financing fees are in the walk, amortised over 7 years, because they are a cost of carrying the debt rather than of doing the deal.",
   "The step-up amortisation is left out, so this is a cash EPS basis. That is how the street quotes it, and it is the convention that makes a stock deal and a cash deal comparable.",
   "ZS's 1,696mm of convertible notes are carried as debt, because merger.target_conversion_price is not set, and whether the $215.93 offer converts them turns on that strike. Set it from ZS's notes footnote to resolve this.",
   "EBITDA contribution is not shown: one side has no twelve months of the components for it, and a share of a combined figure that is missing half its input would be a made-up number.",
   "Contribution shares for EBIT and net income are withheld because at least one side is negative. Dividing by a combined figure that a loss has pulled toward zero produces shares above 100% on one side and below zero on the other, and ranks the larger loss as the larger contributor. The amounts are shown; read those.",
   "Exchange ratio: an offer of $215.93 against CRWD at $207.80 is 1.0391 acquirer shares per target share. On 160.2mm target shares a full stock deal would print 166.5mm new shares; at 50% stock it prints 83.2mm.",
   "Target shares are the trailing-twelve-month diluted weighted average. What an acquirer actually buys is the fully diluted count at close, after change-of-control vesting of options and restricted stock and after any convertible settles. ZS's basic count averaged 160.2mm over the year and 161.9mm in its latest quarter, so the equity purchase price here is a floor, not a bid.",
   "Not modelled: the opening balance sheet, goodwill, deferred tax on any step-up, debt paydown and buybacks after year one, and the transaction structure. This is year-one EPS on two sets of trailing figures. It screens deals; it does not price one."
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
  "risk_free": 0.0483,
  "settings": "examples/showcase.yaml"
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
   "Segments add to 96,294mm of revenue, 94,425mm after the 1,869mm the filer eliminates, against consolidated 94,425mm: 100.0% of the company.",
   "FLAG: The largest segment is Experiences: 71.8% of the value of the parts at 13.0x EV/EBITDA and 37.5% of segment revenue, a wedge of +34.2 points. The mix is the valuation: the consolidated multiple this company trades on is the wrong multiple for most of its revenue.",
   "EV/EBITDA multiples supplied span 7.0x to 13.0x, the highest 1.9 times the lowest.",
   "Capitalised corporate cost is 12,868mm, 5.5% of the gross value of the parts.",
   "Sum of the parts is 5,395mm (2.4%) below the market enterprise value."
  ],
  "consolidated_revenue": 94425.0,
  "corporate": {
   "cost": 1100.0,
   "multiple": 11.6977,
   "source": "enterprise-value-weighted average of the segment earnings multiples (EV/EBITDA), because corporate overhead is an earnings charge on the businesses it supports",
   "value": -12867.5
  },
  "flags": [],
  "gap": {
   "gap_pct": -0.0240066,
   "market_ev": 224743.0,
   "per_share_gap": -2.97919,
   "sotp_ev": 219347.0
  },
  "name": "WALT DISNEY CO/",
  "notes": [
   "Operating income includes what companies the filer holds stakes in earned: 439mm for Entertainment and 67mm for Sports. That is left out of the earnings a multiple is applied to, because a multiple of a business does not value a stake in another one. The stakes count once, in the 8,097mm of long-term investments added on the way to equity.",
   "Corporate cost of 1,100mm a year capitalised at 11.7x for 12,868mm. Multiple source: enterprise-value-weighted average of the segment earnings multiples (EV/EBITDA), because corporate overhead is an earnings charge on the businesses it supports.",
   "No conglomerate discount is applied. The parts are valued as if each would trade at its peers' multiple on its own, which is the break-up case rather than the status quo. Berger and Ofek measured diversified firms, on average from 1986 to 1991, at 13% to 15% below the sum of their imputed segment values; against that, a discount assumed rather than observed can be set to make any sum of the parts agree with any price. Set conglomerate_discount in the plan to apply one deliberately."
  ],
  "parts": [
   {
    "basis": "EV/EBITDA",
    "enterprise_value": 45540.0,
    "metric": "EBITDA",
    "metric_value": 5060.0,
    "multiple": 9.0,
    "name": "Entertainment",
    "share": 0.196111,
    "source": "US diversified media peers, spot EV/EBITDA"
   },
   {
    "basis": "EV/EBITDA",
    "enterprise_value": 166634.0,
    "metric": "EBITDA",
    "metric_value": 12818.0,
    "multiple": 13.0,
    "name": "Experiences",
    "share": 0.717585,
    "source": "listed regional park operators at a premium for pricing power"
   },
   {
    "basis": "EV/EBITDA",
    "enterprise_value": 20041.0,
    "metric": "EBITDA",
    "metric_value": 2863.0,
    "multiple": 7.0,
    "name": "Sports",
    "share": 0.0863036,
    "source": "a discount for the affiliate fee runoff"
   }
  ],
  "per_share": 102.821,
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
    45540.0
   ],
   [
    "Experiences at 13.0x EV/EBITDA",
    166634.0
   ],
   [
    "Sports at 7.0x EV/EBITDA",
    20041.0
   ],
   [
    "Gross value of the parts",
    232215.0
   ],
   [
    "Capitalised corporate cost",
    -12867.5
   ],
   [
    "Conglomerate discount",
    0.0
   ],
   [
    "Enterprise value, sum of the parts",
    219347.0
   ],
   [
    "Net debt and other claims",
    -41236.0
   ],
   [
    "Long-term investments",
    8097.0
   ],
   [
    "Equity value",
    186208.0
   ],
   [
    "Diluted shares (mm)",
    1811.0
   ],
   [
    "Value per share",
    102.821
   ],
   [
    "Enterprise value, market",
    224743.0
   ],
   [
    "Gap, USD millions",
    -5395.31
   ],
   [
    "Gap, % of market EV",
    -0.0240066
   ],
   [
    "Share price",
    105.8
   ],
   [
    "Gap per share",
    -2.97919
   ]
  ]
 },
 "upload": {
  "engine": "21652daf2c48e30a",
  "peer_betas": [
   {
    "cik": 1561550,
    "debt_to_equity": 0.011923,
    "first_week": "2024-09-20",
    "last_week": "2026-09-09",
    "n_observations": 104,
    "note": "raw OLS slope, unadjusted; 104 weekly returns vs SPY, R2 0.11, s.e. 0.37; unlevered at 0.01x D/E and a 24.0% tax rate",
    "r_squared": 0.106986,
    "raw_beta": 1.29711,
    "stderr": 0.371058,
    "tax_rate": 0.24,
    "ticker": "DDOG",
    "unlevered_beta": 1.28546
   },
   {
    "cik": 1535527,
    "debt_to_equity": 0.00351103,
    "first_week": "2024-09-20",
    "last_week": "2026-09-09",
    "n_observations": 104,
    "note": "raw OLS slope, unadjusted; 104 weekly returns vs SPY, R2 0.24, s.e. 0.28; unlevered at 0.00x D/E and a 24.0% tax rate",
    "r_squared": 0.242984,
    "raw_beta": 1.62843,
    "stderr": 0.284599,
    "tax_rate": 0.24,
    "ticker": "CRWD",
    "unlevered_beta": 1.6241
   },
   {
    "cik": 1441816,
    "debt_to_equity": 0.000904287,
    "first_week": "2024-09-20",
    "last_week": "2026-09-09",
    "n_observations": 104,
    "note": "raw OLS slope, unadjusted; 104 weekly returns vs SPY, R2 0.20, s.e. 0.39; unlevered at 0.00x D/E and a 24.0% tax rate",
    "r_squared": 0.200053,
    "raw_beta": 1.987,
    "stderr": 0.39342,
    "tax_rate": 0.24,
    "ticker": "MDB",
    "unlevered_beta": 1.98564
   },
   {
    "cik": 1713683,
    "debt_to_equity": 0.0637431,
    "first_week": "2024-09-20",
    "last_week": "2026-09-09",
    "n_observations": 104,
    "note": "raw OLS slope, unadjusted; 104 weekly returns vs SPY, R2 0.13, s.e. 0.29; unlevered at 0.06x D/E and a 24.0% tax rate",
    "r_squared": 0.131301,
    "raw_beta": 1.15543,
    "stderr": 0.294269,
    "tax_rate": 0.24,
    "ticker": "ZS",
    "unlevered_beta": 1.10204
   }
  ]
 },
 "valued": [
  "DDOG",
  "CRWD",
  "MDB",
  "ZS"
 ]
};
