/* The merger on a strip-chart recorder.
 *
 * Two pens run along a rail over a sheet of paper that feeds from under them.
 * Across is what one CrowdStrike share earns in a year. The black pen stands
 * where it is today and does not move; the blue one stands where the deal
 * leaves it. Move the terms and the blue pen moves, the paper feeds, and the
 * line it leaves is the history of what was tried. The working is under it.
 */
(function (root) {
  "use strict";

  const { MINUS, ROUNDING, nf, isNum, money, dollars, cash, pct, fixed, inside, foots, h, s, append, clear,
    table, cap, notes, penned, fold, hold, levers, fitted } = PAGE;
  const { spring, calm } = DISC;
  const { paper, nibDown, heat } = CHARTS;

  const LOW = -2, HIGH = 2; // dollars a share: as far as the levers can send the pen, either side of nothing
  const RAIL = 26, TOP = 74, TALL = 250; // the rail, the sheet's edge, and how far the net runs down it
  const FEED = 2.5; // how much paper passes with each reading

  /** The rail, the two pens and the paper under them, drawn anew at each width. */
  function recorder(names) {
    let W = 0, x = null, parts = null, before = 0, past = [];
    const after = spring(0, (v) => {
      // The paper feeds only while the pen is moving.
      if (!calm.matches && parts) { past.unshift(v); past.length = Math.min(past.length, Math.ceil(TALL / FEED)); }
      place();
    }, { stiff: 110, damp: 17 });

    function place() {
      if (!parts) return;
      const line = TOP + 26, end = TOP + TALL;
      const a = x(before), b = x(after.now);
      parts.still.setAttribute("transform", "translate(" + a + " 0)");
      parts.moving.setAttribute("transform", "translate(" + b + " 0)");
      const trail = past.map((v, i) => "L" + x(v).toFixed(1) + " " + Math.min(end, line + (i + 1) * FEED).toFixed(1)).join("");
      const d = "M" + b + " " + line + trail + "V" + end;
      parts.trace.forEach((t) => t.setAttribute("d", d));
      parts.was.forEach((t) => t.setAttribute("d", "M" + a + " " + line + "V" + end));
      // The names stand either side of the two lines, whichever way they have crossed.
      const left = b <= a, gap = W < 400 ? 12 : 20;
      const set = (g, at, side, y) => {
        g.setAttribute("transform", "translate(" + (at + (side === "left" ? -gap : gap)) + " " + y + ")");
        g.setAttribute("text-anchor", side === "left" ? "end" : "start");
      };
      const fits = (left ? b : W - b) > gap + 102;
      set(parts.says[0], a, left ? "right" : "left", TOP + 82);
      set(parts.says[1], b, left === fits ? "left" : "right", fits ? TOP + 82 : TOP + 170);
      parts.says[1].lastChild.textContent = cash(after.goal);
    }

    const carriage = (pen, wide) => s("g", { class: "carriage " + pen },
      s("rect", { x: -wide / 2, y: RAIL - 12, width: wide, height: 24 }),
      s("path", { class: "hanger", d: "M0 " + RAIL + "V" + (TOP + 2) }),
      s("path", { class: "nib-down on-paper-inks " + pen, d: nibDown(0, TOP + 26) }));
    // The holes the paper is fed by, down both its edges.
    function holes(W, end) {
      const at = Math.min(36, W * 0.0195 + 3), out = [];
      for (let y = TOP + 19; y < end - 8; y += 38) out.push(s("circle", { class: "hole", cx: at, cy: y, r: 6 }), s("circle", { class: "hole", cx: W - at, cy: y, r: 6 }));
      return out;
    }

    const box = fitted((width) => {
      W = width;
      // The scale starts clear of the holes that run down the sheet's edges.
      const edge = Math.max(42, Math.min(72, W * 0.039) + 16);
      const P = paper({ W, top: TOP, height: TALL, lo: LOW, hi: HIGH, step: W < 640 ? 0.1 : 0.05, pad: edge, figure: (v) => cash(Math.abs(v) < 1e-9 ? 0 : v) });
      x = P.x;
      const line = (pen) => [s("path", { class: "line white" }), s("path", { class: "line " + pen })];
      const was = line("still"), trace = line("value");
      const named = (pen, name, value) => s("g", { class: "roll-name " + pen }, s("text", { class: "who" }, name), s("text", { class: "amount", y: 38 }, value));
      const says = [named("still", W < 400 ? "alone" : names.alone, cash(before)), named("value", names.joined, "")];
      const [still, moving] = ["still", "value"].map((pen) => carriage(pen, W < 400 ? 32 : 44));
      parts = { was, trace, says, still, moving };
      const zero = s("line", { class: "zero", x1: x(0), x2: x(0), y1: TOP, y2: P.end });
      const svg = s("svg", { class: "roll", viewBox: "0 0 " + W + " " + (P.end + 30), role: "img", "aria-label": names.label(before, after.goal) },
        s("path", { class: "rail", d: "M0 " + RAIL + "H" + W }),
        s("g", { class: "on-paper-inks" }, s("rect", { class: "paper-body", y: TOP, width: W, height: TALL + 30 }), P.kids, holes(W, P.end + 30), zero, was, trace, says),
        still, moving);
      place();
      return svg;
    });

    return {
      box,
      show(standalone, proForma, at_once) {
        before = standalone;
        const drawn = box.querySelector("svg");
        if (drawn) drawn.setAttribute("aria-label", names.label(standalone, proForma));
        if (at_once || calm.matches) { past = []; after.set(proForma); past = []; } else after.to(proForma);
        place();
      },
    };
  }

  function render(box, { D }) {
    const M = D.merger, base = MODELS.mergerInputs(D);
    const C = new Map(M.consideration), A = new Map(M.accretion);
    const acq = M.acquirer, tgt = M.target;
    const cashMix = C.get("Mix: cash"), stockMix = C.get("Mix: stock");
    const debt = C.get("New debt raised") || 0, onHand = C.get("Balance sheet cash used") || 0;
    const funding = debt > 0 && onHand > 0 ? " in cash, from new debt and its own balance sheet,"
      : debt > 0 ? " in cash raised as new debt" : " in cash from its balance sheet";
    const terms = cashMix > 0
      ? ", " + pct(cashMix, 0) + funding + (stockMix > 0 ? " and " + pct(stockMix, 0) + " in its own stock" : "")
      : ", all in its own stock";
    const result = h("p", { class: "result" }), why = h("p", null), foot = h("p", { class: "reply" });
    const roll = recorder({
      alone: acq.name + " alone",
      joined: "with " + tgt.name,
      label: (alone, joined) => "Earnings a share in year one: " + acq.name + " alone " + cash(alone) + ", with " + tgt.name + " " + cash(joined) + ".",
    });

    const words = h("div", { class: "bench-words" },
      h("h2", { id: "merger-title" }, "If " + acq.name + " bought " + tgt.name),
      h("p", null, "The merger model runs on the same statements. As modelled, " + acq.name + " pays a " + pct(C.get("Premium to unaffected price"), 0) + " premium for " + tgt.name + terms + ", and there are no synergies. The figures are for year one, on trailing results."),
      result, why);
    let first = true;
    const set = levers([
      { key: "premium", label: "Premium over " + tgt.name + "’s price", min: 0, max: 0.6, step: 0.01, ticks: 12, show: (v) => pct(v, 0) },
      { key: "stock", label: "Share of the price paid in stock", min: 0, max: 1, step: 0.05, ticks: 20, show: (v) => pct(v, 0) },
      { key: "synergies", label: "Synergies a year, before tax", min: 0, max: 2500, step: 50, ticks: 10, show: (v) => "$" + money(v, 0) + " million" },
    ], { premium: base.premium, stock: base.stock, synergies: base.synergies }, (now, moved) => {
      const r = MODELS.merger(Object.assign({}, base, now));
      const up = r.accretion >= 0, by = Math.abs(r.accretion);
      if (moved) hold(words);
      append(clear(result), ["Paying " + cash(r.offer) + " a share for " + tgt.name, by < 0.005 ? " changes what a " + acq.name + " share earns in the first year by less than a cent."
        : [(up ? " adds " : " takes "), penned("value", cash(by)), (up ? " to" : " off") + " what a " + acq.name + " share earns in the first year."]]);
      append(clear(why), [
        r.interest > 0 ? "After tax, interest on the new debt costs " + cash(r.interest, 0) + " million a year, and " + acq.name + (base.acquirerIncome >= 0 ? " earns " + cash(base.acquirerIncome, 0) : " loses " + cash(-base.acquirerIncome, 0)) + " million. " : "",
        r.breakeven <= 0 ? "It needs no synergies to do it. "
          : up ? "The first " + cash(r.breakeven, 0) + " million of those synergies only bring it back to " + cash(r.standaloneEps) + ". "
            : "Getting back to " + cash(r.standaloneEps) + " would take " + cash(r.breakeven, 0) + " million a year of pre-tax synergies. ",
        tgt.name + "’s holders would " + (r.targetOwns > 0 ? "own " + pct(r.targetOwns) + " of the company" + (r.newDebt > 0 ? " and take " + cash(r.newDebt, 0) + " million in cash." : ".") : "take " + cash(r.newDebt, 0) + " million in cash and own none of it."),
      ]);
      append(clear(foot), moved ? [set.reset] : ["These are the terms as modelled."]);
      roll.show(r.standaloneEps, r.proFormaEps, first);
      return cash(r.proFormaEps) + " a share";
    }, "Back to the deal as modelled");

    append(clear(box), [
      h("div", { class: "bench merger-bench" }, words,
        h("div", { class: "bench-hands" }, h("div", { class: "levers" }, h("h3", null, "Change the terms"), set.rows, foot))),
      h("div", { class: "roll-sheet" }, roll.box),
      h("div", { class: "leaf" }, h("div", { class: "wrap" },
        h("div", { class: "pair" }, walk(M), grid(M, A, C, acq, stockMix)),
        h("div", { class: "folds" },
          fold("Who brings what, and who owns the result", tgt.name + " brings " + pct(M.contribution[0].target_pct) + " of the " + inside(M.contribution[0].metric) + ", and its holders own " + pct(M.ownership.target), contribution(M, C, acq, tgt)),
          fold("Where the money comes from, and what it pays for", paidWith(M), sourcesAndUses(M)),
          fold("What the merger model checked, and what it leaves out", M.notes.some((n) => /step-up amortisation is left out/.test(n)) ? "The step-up amortisation is left out, so this is cash EPS" : null, notes([...M.checks, ...M.notes])))))
    ]);
    set.refresh();
    first = false;
  }

  // A step that comes to nothing is named under its table and not given a row.
  const nil = (names) => names.length ? "Nil in this deal: " + names.map((n) => inside(n.replace(/^[-+] (After-tax )?/, ""))).join(", ") + "." : "";

  // Each step is a stroke that starts where the one before it ended. Pro forma
  // net income adds up the rows above it; the per-share lines below are
  // divisions, so the accretion is bold rather than ruled.
  function walk(M) {
    const iPf = M.accretion.findIndex(([l]) => /^Pro forma net income/.test(l));
    const adds = iPf < 0 || foots(M.accretion.slice(0, iPf).map(([, v]) => v), M.accretion[iPf][1], 1);
    let sum = 0;
    const strokes = M.accretion.slice(0, iPf + 1).map(([, v], i) => { const from = i === iPf ? 0 : sum; sum = from + v; return [from, sum]; });
    const lo = Math.min(0, ...strokes.flat()), hi = Math.max(0, ...strokes.flat()), part = (v) => ((v - lo) / (hi - lo || 1)) * 100;
    const drawn = ([a, b], pen) => h("td", { class: "stroke-cell" }, h("span", null,
      h("i", { class: "zero-mark", style: "left:" + part(0).toFixed(2) + "%" }),
      h("i", { class: "pen-stroke " + pen, style: "left:" + part(Math.min(a, b)).toFixed(2) + "%;width:" + (part(Math.max(a, b)) - part(Math.min(a, b))).toFixed(2) + "%" })));
    const rows = M.accretion.map(([label, v], i) => v === 0 && i < iPf ? null : h("tr", { class: /^Accretion/.test(label) ? "key" : i === iPf ? "subtotal" : null },
      h("th", { scope: "row", colspan: i > iPf ? "2" : null }, label.replace(/^- /, MINUS + " ").replace(" / ", " or ")),
      i > iPf ? null : drawn(strokes[i], i ? "value" : "still"),
      h("td", { class: "num" }, /EPS|Accretion/.test(label) ? dollars(v, 3) : money(v, 1))));
    const said = [nil(M.accretion.slice(0, iPf).filter(([, v]) => v === 0).map(([l]) => l)), adds ? "" : ROUNDING].filter(Boolean).join(" ");
    return h("div", null, cap("Year-one accretion, as modelled", "USD millions, per share in dollars"), table(["", "", ""], rows, { class: "walk" }),
      said ? h("p", { class: "note" }, said) : null);
  }

  // The deal as modelled is found in the grid by its labels.
  function grid(M, A, C, acq, stockMix) {
    const S = M.sensitivity;
    const bi = S.index.indexOf(nf(1).format(C.get("Premium to unaffected price") * 100) + "%");
    const bj = S.columns.indexOf(nf(0).format(stockMix * 100) + "% stock");
    const base = bi >= 0 && bj >= 0 ? [bi, bj] : null;
    const interest = -A.get("- After-tax interest on new debt");
    const row = base ? S.values[base[0]] : null;
    const stockCheaper = row && isNum(row[0]) && isNum(row[row.length - 1]) && row[row.length - 1] > row[0];
    const why = isNum(interest) && interest > 0 && stockCheaper ? " Debt is the dearer currency here, so paying in stock dilutes far less." : "";
    return h("div", null, cap(S.label.replace(/, cents per share$/, "").replace(" / ", " or "), "cents per share, by premium and the share paid in stock"),
      heat(S, { corner: "Premium", across: "Share paid in stock", heads: S.columns.map((c) => c.replace(/ stock$/, "")), diverging: true, format: (v) => fixed(v, 1), base }),
      h("p", { class: "note" }, "Rust cells dilute earnings and blue ones would add to them" + (base ? "; the deal as modelled is outlined" : "") + "." + why));
  }

  function contribution(M, C, acq, tgt) {
    const rows = M.contribution.map((r) => h("tr", null, h("th", { scope: "row" }, r.metric),
      h("td", { class: "num" }, money(r.acquirer, 0)), h("td", { class: "num" }, pct(r.acquirer_pct)),
      h("td", { class: "num" }, money(r.target, 0)), h("td", { class: "num" }, pct(r.target_pct))));
    const debt = C.get("Cash consideration");
    return h("div", { class: "narrow" }, cap("The two side by side", "USD millions"), table(["", acq.name, "% of total", tgt.name, "% of total"], rows, { class: "tight" }),
      h("p", { class: "note" }, "As modelled, " + tgt.name + "’s holders end up with " + pct(M.ownership.target) + " of the combined shares" + (debt > 0 ? " and " + cash(debt, 0) + " million in cash" : "") +
        " for " + pct(M.contribution[0].target_pct) + " of the combined " + inside(M.contribution[0].metric) + "."));
  }

  // The sources in a line, the largest first.
  function paidWith(M) {
    const from = M.sources_uses.filter(([side, , v]) => side === "Source" && v > 0).sort((a, b) => b[2] - a[2]);
    return from.map(([, label, v]) => cash(v, 0) + " million of " + inside(label).replace("acquirer stock issued", "new stock")).join(" and ");
  }

  // Uses and sources are two groups, each headed once and closed by its
  // total, rather than a column that says "Use" or "Source" on every row.
  function sourcesAndUses(M) {
    const of = (side) => M.sources_uses.filter(([kind]) => kind === side).map(([, , v]) => v);
    const totals = of("Total");
    const adds = totals.length !== 2 || (foots(of("Use"), totals[0], 0) && foots(of("Source"), totals[1], 0));
    const rows = [], none = [];
    let side = null;
    for (const [kind, label, v] of M.sources_uses) {
      if (v === 0 && kind !== "Total") { none.push(label); continue; }
      if (kind !== "Total" && kind !== side) {
        side = kind;
        rows.push(h("tr", { class: "group" }, h("th", { scope: "rowgroup", colspan: "2" }, kind === "Use" ? "Uses" : "Sources")));
      }
      rows.push(h("tr", { class: kind === "Total" ? "total" : null }, h("th", { scope: "row" }, label), h("td", { class: "num" }, money(v, 0))));
    }
    const said = [nil(none), adds ? "" : ROUNDING].filter(Boolean).join(" ");
    return h("div", { class: "narrow" }, cap("Sources and uses, as modelled", "USD millions"), table(["", ""], rows), said ? h("p", { class: "note" }, said) : null);
  }

  root.MERGER = { render };
})(window);
