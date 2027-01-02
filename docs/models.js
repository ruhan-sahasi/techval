/* The sums behind the page's levers: the three models a reader can move by hand.
 *
 * Everything else the page shows was worked out by the engine and written to
 * data.js. When a reader turns a lever there is no engine to ask, so these
 * three functions do what src/techval/dcf.py, sotp.py and merger.py do for the
 * figures the page draws, starting from the same inputs. tests/test_showcase.py
 * runs them under node against every cell of the engine's own grids and
 * against fresh runs with the levers moved.
 *
 * Money is USD millions, share counts are millions, per-share figures dollars.
 */
(function (root) {
  "use strict";

  const sum = xs => xs.reduce((a, b) => a + b, 0);

  // Year 1 at `start`, year n at `end`, a straight line between.
  const fade = (start, end, n) =>
    Array.from({ length: n }, (_, i) => (n === 1 ? end : start + ((end - start) * i) / (n - 1)));

  const lineOf = (company, key) => {
    const line = company.statements.lines.find(l => l.key === key);
    return line ? line.value : null;
  };

  /* ---------------------------------------------------- discounted cash flow */

  function dcfInputs(company, assumptions) {
    const revenue = lineOf(company, "revenue");
    const d = company.dcf;
    const tax = company.wacc.rows.find(r => r.label === "Tax rate");
    return {
      revenue,
      marginStart: lineOf(company, "ebit") / revenue,
      tax: tax.value,
      shares: d.shares,
      // What lies between enterprise and equity value: cash and investments less debt.
      netCash: d.equity_value.gordon - d.enterprise_value.gordon,
      wacc: d.wacc,
      years: assumptions.projection_years,
      growthStart: assumptions.revenue_growth_start,
      growthEnd: assumptions.revenue_growth_terminal,
      marginEnd: assumptions.ebit_margin_terminal,
      terminalGrowth: assumptions.terminal_growth,
      capex: assumptions.capex_pct_revenue,
      da: assumptions.da_pct_revenue,
      nwc: assumptions.nwc_pct_revenue,
    };
  }

  function dcf(f) {
    const growth = fade(f.growthStart, f.growthEnd, f.years);
    const margin = fade(f.marginStart, f.marginEnd, f.years);
    let revenue = f.revenue;
    const years = growth.map((g, i) => {
      const before = revenue;
      revenue = before * (1 + g);
      const ebit = revenue * margin[i];
      const taxes = f.tax * Math.max(ebit, 0); // a loss earns no refund
      const fcff = ebit - taxes + (f.da - f.capex) * revenue - f.nwc * (revenue - before);
      const factor = Math.pow(1 + f.wacc, -(i + 0.5)); // cash arrives through the year
      return { revenue, growth: g, margin: margin[i], ebit, taxes, fcff, factor, pv: fcff * factor };
    });
    const last = years[years.length - 1];
    const early = sum(years.map(y => y.pv));
    // Every year after the last, growing at one rate for good.
    const after = ((last.fcff * (1 + f.terminalGrowth)) / (f.wacc - f.terminalGrowth)) * last.factor;
    const enterpriseValue = early + after;
    const equityValue = enterpriseValue + f.netCash;
    return {
      years,
      enterpriseValue,
      equityValue,
      perShare: equityValue / f.shares,
      // The same value, in dollars of one share.
      slices: { cash: f.netCash / f.shares, early: early / f.shares, after: after / f.shares },
    };
  }

  /* -------------------------------------------------------- sum of the parts */

  function sotpInputs(S) {
    const walk = new Map(S.walk);
    return {
      earnings: S.parts.map(p => p.metric_value),
      multiples: S.parts.map(p => p.multiple),
      corporateCost: S.corporate.cost,
      discount: walk.get("Conglomerate discount"),
      netDebt: walk.get("Net debt and other claims"),
      investments: walk.get("Long-term investments"),
      shares: walk.get("Diluted shares (mm)"),
      price: S.price,
      marketValue: S.gap.market_ev,
    };
  }

  function sotp(f) {
    const parts = f.earnings.map((e, i) => e * f.multiples[i]);
    const gross = sum(parts);
    // The overhead is a charge on the businesses it supports, so it is
    // capitalised at their own multiple, weighted by what each is worth.
    const corporateMultiple = sum(parts.map((v, i) => v * f.multiples[i])) / gross;
    const corporate = -f.corporateCost * corporateMultiple;
    const enterpriseValue = gross + corporate + f.discount;
    const equityValue = enterpriseValue + f.netDebt + f.investments;
    const perShare = equityValue / f.shares;
    return {
      parts, gross, corporateMultiple, corporate, enterpriseValue, equityValue,
      perShare, gap: perShare - f.price,
      // The one multiple the close put on everything, overhead included.
      marketMultiple: f.marketValue / (sum(f.earnings) - f.corporateCost),
    };
  }

  /* ------------------------------------------------------------------ merger */

  function mergerInputs(D) {
    const M = D.merger;
    const { acquirer, target } = M;
    const walk = new Map(M.accretion);
    const terms = new Map(M.consideration);
    const interest = -walk.get("- After-tax interest on new debt");
    const tax = D.companies[acquirer.ticker].wacc.rows.find(r => r.label === "Tax rate").value;
    return {
      acquirerIncome: walk.get(`${acquirer.ticker} net income (standalone)`),
      targetIncome: walk.get(`+ ${target.ticker} net income`),
      acquirerShares: lineOf(D.companies[acquirer.ticker], "diluted_shares"),
      targetShares: lineOf(D.companies[target.ticker], "diluted_shares"),
      acquirerPrice: acquirer.price,
      targetPrice: target.price,
      // What a dollar of new debt costs in a year, after tax.
      debtCost: interest / terms.get("New debt raised"),
      tax,
      premium: terms.get("Premium to unaffected price"),
      stock: terms.get("Mix: stock"),
      synergies: 0,
    };
  }

  function merger(f) {
    const offer = f.targetPrice * (1 + f.premium);
    const purchase = offer * f.targetShares;
    const newShares = (f.stock * purchase) / f.acquirerPrice;
    const newDebt = (1 - f.stock) * purchase;
    const interest = newDebt * f.debtCost;
    const shares = f.acquirerShares + newShares;
    const before = f.acquirerIncome + f.targetIncome - interest;
    const income = before + f.synergies * (1 - f.tax);
    const standaloneEps = f.acquirerIncome / f.acquirerShares;
    const proFormaEps = income / shares;
    return {
      offer, purchase, newShares, newDebt, interest, shares, income, standaloneEps, proFormaEps,
      accretion: proFormaEps - standaloneEps,
      // Pre-tax synergies that would leave earnings a share where they were.
      breakeven: (standaloneEps * shares - before) / (1 - f.tax),
      targetOwns: newShares / shares,
    };
  }

  const models = { dcfInputs, dcf, sotpInputs, sotp, mergerInputs, merger };
  if (typeof module !== "undefined" && module.exports) module.exports = models;
  else root.MODELS = models;
})(typeof window !== "undefined" ? window : globalThis);
