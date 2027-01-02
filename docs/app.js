/* techval showcase: draws the page from window.TECHVAL.
 *
 * data.js is written by `python -m techval.showcase` from the filings committed
 * under tests/fixtures. Nothing here computes a valuation: a figure on the page
 * is a figure the engine printed, except where a reader moves a lever, and
 * those sums are in models.js, held to the engine's by the tests.
 */
(function () {
  "use strict";

  const D = window.TECHVAL;
  if (!D) return;

  const {
    MINUS, ROUNDING, isNum, money, dollars, cash, share, about, pct, mult, fixed, capital, inside, method, day, longDay, span, foots,
    h, append, clear, byId, say, keepHyphens, tagText, ink, summed, asFiled, lineFigure, padNumbers, table, cap, keyed, notes,
    flagsByPeer, markScrollers, penned, fold, count, keepFocus, hold, pageWidth, levers, fitted, refit, printing,
  } = PAGE;

  // ---------------------------------------------------------------- state

  const companies = D.companies;
  const fromHash = location.hash.slice(1).toUpperCase();
  let ticker = D.order.includes(fromHash) ? fromHash : D.order[0];
  let valued = D.valued.includes(ticker) ? ticker : D.valued[0];
  let lineKey = "revenue";

  const shortName = (c) => c.statements.short_name;
  const nameOf = (t) => (companies[t] ? shortName(companies[t]) : t);
  const listed = (words) => words.length < 2 ? words.join("") : words.slice(0, -1).join(", ") + " and " + words[words.length - 1];
  const lineOf = (c, key) => c.statements.lines.find((l) => l.key === key);

  // What techval makes a share of this company worth, and by which model: the
  // cash flow model's headline, or Disney's parts on the day they were valued.
  function worth(t) {
    const c = companies[t];
    if (c.dcf && !c.dcf.refused && isNum((c.dcf.per_share || {})[c.dcf.headline])) return { model: "dcf", value: c.dcf.per_share[c.dcf.headline] };
    if (D.sotp && D.sotp.ticker === t) return { model: "parts", value: D.sotp.per_share };
    return { model: null, value: null };
  }

  // What was pressed stays where it is on the screen, whatever grows or goes above
  // it. It may be drawn anew, so it is found by its selector before and after.
  function inPlace(pressed, redraw) {
    const was = pressed && document.querySelector(pressed), at = was ? was.getBoundingClientRect().top : 0;
    redraw();
    refit(); // the charts take their height now, not with the next frame
    const now = was && document.querySelector(pressed);
    if (now) window.scrollBy({ top: now.getBoundingClientRect().top - at, behavior: "instant" });
  }

  // A fold goes by a name that does not change with the company, so one the reader
  // opened is open for the next company too.
  const named = (key, node) => { node.dataset.fold = key; return node; };
  function keepOpen(redraw) {
    const open = Array.from(document.querySelectorAll("details[data-fold][open]"), (d) => d.dataset.fold);
    redraw();
    for (const d of document.querySelectorAll("details[data-fold]")) if (open.includes(d.dataset.fold)) d.open = true;
  }

  function choose(t, pressed) {
    inPlace(pressed, () => keepOpen(() => keepFocus(() => {
      ticker = t;
      if (D.valued.includes(t)) valued = t;
      if (history.replaceState) history.replaceState({ company: t }, "", "#" + t);
      renderSwitchers();
      renderOpening();
      renderScene();
      renderStatements();
      renderValuation();
    })));
    recorder.line(lineKey); // a line left open keeps its place on the disc
    markScrollers();
    measure();
  }

  // Too narrow for the disc to stand beside the words: it stands over them.
  // style.css turns on the same query.
  const narrow = window.matchMedia("(max-width: 639px), (max-width: 1179px) and (max-aspect-ratio: 5/4)");

  // --------------------------------------------------------- the switchers

  function renderSwitchers() {
    for (const box of document.querySelectorAll("[data-switcher]")) {
      clear(box);
      const which = box.dataset.switcher;
      const where = box.closest("section").id;
      const list = which === "valued" ? D.valued : D.order;
      const current = which === "valued" ? valued : ticker;
      for (const t of list) {
        const name = shortName(companies[t]), id = where + "-" + t;
        // The narrow column beside the prices says it only of a name that stands there twice.
        const aside = which === "valued" && !list.some((x) => x !== t && shortName(companies[x]) === name);
        box.append(h("button", {
          class: "switch",
          type: "button",
          "aria-pressed": String(t === current),
          "data-switch": id,
          on: { click: () => choose(t, '[data-switch="' + id + '"]') },
        }, name, companies[t].upload ? h("span", { class: aside ? "sr-only" : null }, ", uploaded") : null));
      }
    }
  }

  // ------------------------------------------------------------ the opening

  const stage = byId("stage");
  const recorder = RECORDER.build(stage, { onDay: readDay });

  // The levers start where the engine stands, so at rest they say what it says.
  const LEVERS = [
    { key: "growthStart", label: "Revenue growth in year one", min: 0, max: 0.6, step: 0.01, ticks: 6, show: (v) => pct(v, 0) },
    { key: "marginEnd", label: "EBIT margin in year five", min: 0, max: 0.5, step: 0.01, ticks: 5, show: (v) => pct(v, 0) },
    { key: "wacc", label: "Cost of capital", min: 0.07, max: 0.16, step: 0.001, ticks: 3, show: (v) => pct(v) },
  ];

  // The first sentence follows the paper: turned to another day, it reads that
  // day's close. The other two were worked out once, on the last day, and say so
  // then. It follows the levers too: its last part is what they make.
  let closedOn = null, itsPeers = null, makes = null;
  function readDay({ day: d, close, last }) {
    if (!closedOn) return;
    const c = companies[ticker];
    append(clear(closedOn), [shortName(c) + " closed at ", penned("price", cash(close)), " on " + longDay(d) + ". "]);
    itsPeers.textContent = last ? "Its peers’" : "On " + longDay(c.price.date) + " its peers’";
    if (!last) hold(byId("answer")); // a longer date can take another line
  }

  const KEY = byId("stage-key").textContent;
  function renderOpening() {
    const c = companies[ticker], name = shortName(c), w = worth(ticker), upload = !!c.upload;
    byId("stage-key").textContent = upload ? "Further out is higher." : KEY;
    const comps = c.comps && c.football.rows.find((r) => /^Comps: EV\/Revenue/.test(r.label));
    closedOn = h("span", null);
    itsPeers = h("span", null, "Its peers’");
    makes = h("span", null);
    append(clear(byId("answer")), [
      upload ? [name + " at the ", penned("price", cash(c.price.close)), " you entered. "] : closedOn,
      comps ? [itsPeers, " revenue multiples put it at ", penned("peers", about(comps.low, comps.high) + " to " + about(comps.high, comps.high)), w.model === "dcf" ? ", " : ". "] : null,
      makes,
    ]);
    if (w.model === "dcf") putsAt(w.value, false, comps);
    else append(makes, w.model === "parts" ? ["techval values it in three parts, which come to ", penned("value", cash(w.value)), " a share on " + longDay(D.sotp.as_of) + "."]
      : ["No cash flow value could be formed for it."]);
    if (!upload) readDay({ day: c.price.date, close: c.price.close, last: true });
    hold(byId("answer"), false);
    const inputs = w.model === "dcf" ? MODELS.dcfInputs(c, D.dcf_assumptions) : null;
    const reach = inputs ? MODELS.dcf(Object.assign({}, inputs, { growthStart: 0.6, marginEnd: 0.5, wacc: 0.07 })).perShare : null;
    recorder.show(Object.assign({}, c, { value: w.value }), { furthest: reach });
    renderLevers(c, inputs);
  }

  // The end of the sentence: techval's own value, or what the reader's settings give.
  function putsAt(value, moved, afterPeers) {
    append(clear(makes), [moved ? afterPeers ? "your settings at " : "Your settings put it at "
      : afterPeers ? "techval’s cash flow model at " : "techval’s cash flow model puts it at ", penned("value", share(value)), "."]);
  }

  function renderLevers(c, inputs) {
    const box = clear(byId("levers"));
    if (!inputs) {
      if (D.sotp && D.sotp.ticker === ticker) {
        append(box, [h("p", null, "Its three multiples can be moved too, ", h("a", { href: "#sotp" }, "further down the page"), ".")]);
      }
      return;
    }
    // A share is worth nothing at worst, so nothing is measured from below that.
    const close = c.price.close, stands = Math.max(worth(ticker).value, 0), below = stands < close;
    const run = (moved) => Math.max(MODELS.dcf(Object.assign({}, inputs, moved)).perShare, 0);
    // Each lever by itself, turned as far towards the price as its scale goes. That
    // end lies to the right and says what it makes: no one is solved for.
    const ends = {};
    const defs = LEVERS.map((l) => {
      const low = run({ [l.key]: l.min }), high = run({ [l.key]: l.max }), leftward = below ? low > high : low < high;
      ends[l.key] = leftward ? l.min : l.max;
      return Object.assign({ leftward, end: pct(ends[l.key], 0) + " makes " + cash(leftward ? low : high) }, l);
    });
    const there = (v) => (below ? v >= close : v <= close);
    const alone = LEVERS.filter((l) => there(run({ [l.key]: ends[l.key] }))).length, together = run(ends);
    const finding = (alone === LEVERS.length ? "Each gets there alone" : alone ? capital(count(alone, "gets", "get")) + " there alone" : "None gets there alone, even at its far end") +
      (there(together) ? "; all three make " : below ? ", and all three make only " : ", and all three still make ") + cash(together) + ".";

    const reply = h("p", { class: "reply" });
    const set = levers(defs, Object.fromEntries(LEVERS.map((l) => [l.key, inputs[l.key]])), (now, moved) => {
      const v = run(now), short = close - v, far = cash(Math.abs(short));
      if (moved) hold(byId("answer"));
      putsAt(moved ? v : stands, moved, c.comps);
      append(clear(reply), moved
        ? [h("span", null, Math.abs(short) < 0.005 ? "That is the price." : (short > 0) === below ? "Still " + far + (below ? " short." : " above.") : far + (below ? " above it." : " below it."),
          v > recorder.top ? " The paper ends at " + about(recorder.top, recorder.top) + ", so its pen waits at the edge." : null), set.reset]
        : [finding]);
      recorder.trying(moved);
      byId("turn-hint").classList.toggle("is-off", moved);
      recorder.value(moved ? v : stands);
      return v > 0 ? cash(v) + " a share" : "nothing";
    }, "Back to techval’s settings");
    append(box, [h("h2", null, (below ? "What would it take to reach " : "What would bring it down to ") + cash(close) + "?"), set.rows, reply]);
    set.refresh();
  }

  // -------------------------------------------------------------- the scene

  // The sum stands whole beside the disc. Scrolling does it on the paper, one step
  // after another, and a nib stands at the row that is being done.
  let steps = null;
  function renderScene() {
    const c = companies[ticker], st = c.statements, l = lineOf(c, "revenue"), name = st.short_name;
    const periods = l.periods || [], worked = periods.find((p) => p.operands);
    // As many decimals as the disc gives the same figures.
    const dp = RECORDER.digits(Math.max(...periods.flatMap((p) => [p, ...(p.operands || [])]).map((p) => Math.abs(p.value)), 0)), total = money(l.value, dp);
    let words;
    if (worked) {
      const old = worked.operands[1], days = (Date.parse(old.end) - Date.parse(old.start)) / 864e5;
      const part = days > 150 && days < 200 ? "half" : "part";
      words = name + " took in $" + total + " million in the twelve months to " + day(st.ttm_end) + ", and no filing says so. techval takes its last annual report, cuts out the " + part + " that is a year old and puts in the " + part + " that is new.";
    } else if (periods.length === 1) {
      const p = periods[0];
      words = "The " + p.form + " filed on " + day(p.filed) + " covers exactly the twelve months being valued, " + RECORDER.inMonths(p) + ", so its $" + total + " million of revenue is used as it was filed.";
    } else words = "Its $" + total + " million of revenue is " + count(periods.length, "filed period", "filed periods") + " laid end to end.";
    const table = periods.length > 1 ? sumTable(l, dp) : null, rounded = table && !adds(l, dp), nib = h("i", { class: "sum-nib", "aria-hidden": "true" });
    steps = table && worked ? { rows: [...table.rows], nib, now: null } : null;
    append(clear(byId("scene")), [h("div", { class: "scene-words" },
      h("h2", null, "Where " + name + "’s $" + total + " million comes from"),
      h("p", null, words),
      table ? h("div", { class: "sum-stand" }, table, worked ? nib : null, rounded ? h("p", { class: "note" }, ROUNDING) : null) : null,
      l.tag ? h("p", { class: "after-sum" }, "Its tag in the filings is ", h("code", null, tagText("us-gaap:" + l.tag)), ". ", linksOf(l, st)) : null)]);
  }

  // How far the page has come when the disc goes on to each step of the sum.
  const TURNS = [[1.3, "whole"], [1.82, "old"], [2.42, "kept"], [2.94, "new"], [Infinity, "total"]];
  function followSum(p) {
    if (!steps) return;
    const now = TURNS.find(([until]) => p < until)[1];
    if (now === steps.now) return;
    steps.now = now;
    const rows = steps.rows.filter((r) => r.dataset.step === now), row = rows[rows.length - 1];
    steps.rows.forEach((r) => r.classList.toggle("is-now", r.dataset.step === now));
    if (row) {
      steps.nib.style.transform = "translateY(" + (row.offsetTop + row.offsetHeight / 2) + "px)";
      steps.nib.classList.toggle("value", now === "kept" || now === "total");
    }
  }

  // Do the figures of a line's sum add up as they are printed?
  const adds = (l, dp) => foots(l.periods.map((p) => p.value), l.value, dp) &&
    l.periods.every((p) => !p.operands || foots([p.operands[0].value, -p.operands[1].value], p.value, dp));

  // How a twelve-month figure was put together, a step to a line: the figure, the
  // days it covers and the filing it stands in.
  function sumTable(l, dp = 1) {
    const rows = [];
    const filing = (p) => [p.form + " filed " + day(p.filed), Date.parse(p.filed) - Date.parse(p.end) > 300 * 864e5 ? [", ", h("span", { class: "nobr" }, "prior-year column")] : null];
    const row = (step, cls, op, p, whose, what, from) => rows.push(h("tr", { class: cls, "data-step": step },
      h("td", { class: "op" }, op), h("td", { class: "num" }, ink(money(p.value, dp), whose)),
      h("th", { scope: "row" }, what, from ? h("small", null, from) : null)));
    const days = (p) => span(p.start, p.end), single = l.periods.length === 1 && !l.periods[0].operands;
    l.periods.forEach((p, i) => {
      const plus = i ? "+" : "", last = !single && i === l.periods.length - 1;
      if (p.operands) {
        const [whole, old] = p.operands;
        row("whole", null, plus, whole, "filed", days(whole), filing(whole));
        row("old", "rule", MINUS, old, "filed", days(old), filing(old));
        row("kept", last ? "rule" : null, "", p, "worked", days(p), "never filed on its own");
      } else row("new", last ? "rule" : null, plus, p, summed(l) ? "worked" : "filed", days(p), filing(p));
    });
    if (!single) row("total", "total", "", l, "worked", "the twelve months");
    return h("table", { class: "sum-rows", "aria-label": "How " + inside(l.label) + " was put together" }, h("tbody", null, rows));
  }

  // Where a line's tag can be read on the SEC's own pages.
  function linksOf(l, st) {
    const raw = Object.entries(l.raw_urls);
    const links = raw.map(([tag, url]) =>
      h("a", { href: url }, "Raw facts for ", raw.length > 1 ? tagText(tag) : "this tag", " on data.sec.gov"));
    links.push(h("a", { href: st.edgar_url }, registered(st) + " on EDGAR"));
    return [links.map((a, i) => [i ? ". " : "", a]), "."];
  }

  // --------------------------------------------------------- the statements

  // EDGAR registers some names in capitals, "CROWDSTRIKE HOLDINGS, INC.", and
  // some with a trailing slash, "WALT DISNEY CO/". Such a name is set in
  // sentence case: a word of four letters or more, or a corporate suffix, is
  // lowered after its first letter, so a short acronym such as IBM or AT&T is
  // left alone, and the company's own spelling of its short name is kept.
  function registered(st) {
    let n = st.name.replace(/\s*\/[A-Za-z.]*\/?$/, "");
    if (/[A-Z]/.test(n) && n === n.toUpperCase()) {
      n = n.replace(/[A-Z][A-Z.']*/g, (w) => (w.replace(/[^A-Z]/g, "").length >= 4 || /^(INC|CO|CORP|LTD)\.?$/.test(w)
        ? w.charAt(0) + w.slice(1).toLowerCase() : w));
      const short = st.short_name || "";
      if (short && n.toLowerCase().startsWith(short.toLowerCase())) n = short + n.slice(short.length);
    }
    return n;
  }

  let lineOpen = false;
  function pressLine(key) {
    inPlace(`[data-line="${key}"]`, () => keepOpen(() => keepFocus(() => {
      lineOpen = key !== lineKey || !lineOpen;
      lineKey = key;
      renderStatements();
    })));
    recorder.line(key, true);
    markScrollers();
    measure();
  }

  function renderStatements() {
    const c = companies[ticker], st = c.statements;
    if (!st.lines.some((l) => l.key === lineKey)) { lineKey = "revenue"; lineOpen = false; }
    const rows = st.lines.flatMap((l) => {
      const chosen = l.key === lineKey, open = chosen && lineOpen;
      // Beside the strip the disc redraws itself for the line; under it there
      // is no room for a disc, so the line's own stands with its sources.
      const line = h("tr", { class: "line" + (chosen ? " is-chosen" : "") + (open ? " is-open" : ""), on: { click: () => { if (getSelection().isCollapsed) pressLine(l.key); } } }, // a figure may be marked, to be copied
        h("th", { scope: "row" }, h("button", {
          type: "button", "aria-expanded": String(open), "aria-controls": open ? "line-sources" : null, "data-line": l.key,
          on: { click: (ev) => { ev.stopPropagation(); pressLine(l.key); } },
        }, l.label)),
        // What the blue says, for a reader who does not see it.
        h("td", { class: "num" }, isNum(l.value) && !asFiled(l) ? h("span", { class: "sr-only" }, "worked out ") : null, lineFigure(l)),
        h("td", { class: "num share" }, isNum(l.pct_of_revenue) ? pct(l.pct_of_revenue) : ""));
      return open ? [line, h("tr", { class: "sources", id: "line-sources" }, h("td", { colspan: "3" }, !narrow.matches ? null : h("div", { class: "line-disc" }, RECORDER.picture(st, l)), sourcesOf(l, st)))] : [line];
    });
    append(clear(byId("statement-table")), [
      h("p", { class: "sub" }, registered(st) + ", CIK " + st.cik + ". Twelve months to " + day(st.ttm_end) + ", USD millions."),
      table(["", "TTM", "% of revenue"], rows, { class: "statement" }),
      legendFor(st),
    ]);
    append(clear(byId("statement-notes")), [
      st.warnings && st.warnings.length
        ? [cap("What the engine flagged while reading the filings"), notes(st.warnings.map(capital))]
        : null,
      h("div", { class: "folds" }, named("tags", fold("All " + st.provenance.length + " items the statements read, and their tags", untagged(st),
        table(["Item", "Tag", "Method", "Last filed"], st.provenance.map((p) =>
          h("tr", null,
            h("th", { scope: "row" }, keepHyphens(p.concept)),
            h("td", { class: "code" }, p.tag ? tagText(p.tag.replace(/ - /g, " " + MINUS + " ")) : "none"),
            h("td", null, method(p.method) + (p.note ? ". " + capital(p.note) : "")),
            h("td", { class: "num" }, p.filed ? day(p.filed) : ""))), { class: "concepts" })))),
    ]);
  }
  const untagged = (st) => {
    const without = st.provenance.filter((p) => !p.tag).length;
    return without ? capital(count(without, "has", "have")) + " no tag techval could use" : "Each has a tag in the filings";
  };

  const isBalance = (l) => l.key === "operating_working_capital";

  // Where one line came from: how it was put together, its tag, its filings.
  function sourcesOf(l, st) {
    const out = [];
    if (l.key === "ebitda") {
      const ebit = st.lines.find((x) => x.key === "ebit"), da = st.lines.find((x) => x.key === "da");
      out.push(isNum(l.value)
        ? h("p", null, "EBITDA has no GAAP tag of its own. It is EBIT of ", lineFigure(ebit), " plus D&A of ", lineFigure(da), ".", foots([ebit.value, da.value], l.value, 1) ? "" : " " + ROUNDING)
        : h("p", null, "EBITDA is EBIT plus D&A, and no twelve-month D&A could be built from the filings, so the line is left empty."));
      return out;
    }
    if (l.source === "derived" && l.method) {
      out.push(h("p", null, "Formed from tagged lines: " + l.method.replace(/^derived: /, "") + "."));
      if (l.note) out.push(h("p", null, capital(l.note) + "."));
      if (l.tag) out.push(h("p", { class: "code" }, tagText("us-gaap: " + l.tag.replace(/ - /g, " " + MINUS + " "))));
      if (l.filed) out.push(h("p", null, "Last filed on " + day(l.filed) + "."));
      return out;
    }
    if (!isNum(l.value)) {
      out.push(h("p", null, "No " + (isBalance(l) ? "" : "twelve-month ") + "figure could be built from what " + st.short_name + " tags for this line, so the statement leaves it empty and nothing downstream divides by it." + (l.note ? " " + capital(l.note) + "." : "")));
      return out;
    }
    if (l.periods && l.periods.length) {
      out.push(padNumbers(sumTable(l), ".num"));
      if (l.periods.length > 1 && !adds(l, 1)) out.push(h("p", { class: "note" }, ROUNDING));
    }
    if (l.unit === "shares" && !asFiled(l)) {
      out.push(h("p", null, "A weighted-average share count can’t be added or subtracted across periods, so the engine combines the periods as share-days and divides by the days in the year."));
    }
    out.push(h("p", { class: "code" }, l.tag ? tagText("us-gaap:" + l.tag) : "no tag reports this concept"));
    out.push(h("p", null, [capital(method(l.method)), l.forms ? "Read from " + l.forms : null, l.filed ? "Last filed " + day(l.filed) : null, l.note ? capital(l.note) : null].filter(Boolean).join(". ") + "."));
    out.push(h("p", null, linksOf(l, st)));
    return out;
  }

  // What the inks mean, said once, beside the figures they colour and with
  // the company's own.
  function legendFor(st) {
    const whole = st.lines.find(asFiled);
    let fact = whole ? whole.value : null;
    for (const l of st.lines) {
      if (summed(l)) continue;
      for (const p of l.periods || []) {
        if (fact === null && !p.operands && isNum(p.value)) fact = p.value;
      }
    }
    const worked = st.lines.find((l) => isNum(l.value) && !asFiled(l));
    const missing = st.lines.some((l) => !isNum(l.value));
    return h("p", { class: "legend" },
      worked ? ["A figure in bold blue is one techval worked out from filed figures, such as ", ink(money(worked.value), "worked"), ". "] : null,
      isNum(fact) ? ["One in plain ink stands as it was filed, such as ", ink(money(fact), "filed"), ". "] : null,
      missing ? "“Not reported” stands where no twelve months can be built." : null);
  }

  // ------------------------------------------------------- the valuation

  // The note under a DCF grid names the base case its outline marks.
  function baseCase(grid, what) {
    const i = Math.floor(grid.index.length / 2), k = Math.floor(grid.columns.length / 2);
    return "The base case is outlined: a WACC of " + grid.index[i] + " and " + what + " of " + grid.columns[k] + ".";
  }

  // The companies side by side, so that nobody has to go through them one by one
  // to see how far each stands from its price.
  function renderGaps() {
    const rows = D.valued.map((t) => ({ key: t, name: shortName(companies[t]), price: companies[t].price.close, value: worth(t).value, on: t === valued }));
    append(clear(byId("gaps")), [fitted((width) => CHARTS.gaps(rows, { width, choose: (t) => choose(t, "#gaps") }), { beside: 130 })]);
  }

  function renderValuation() {
    renderGaps();
    const c = companies[valued], name = shortName(c), upload = !!c.upload;
    const box = clear(byId("valuation-body")), said = clear(byId("valuation-result"));
    const dcf = c.dcf || {}, ps = dcf.per_share || {}, comps = c.comps;
    const formed = !dcf.refused && isNum(ps[dcf.headline]);
    const pointLabel = { gordon: "DCF: Gordon growth", exit_multiple: "DCF: exit multiple" }[dcf.headline];
    const pointed = formed && c.football && c.football.rows.some((r) => r.label === pointLabel);

    const against = upload ? ["the ", penned("price", cash(c.price.close)), " you entered."] : ["a close of ", penned("price", cash(c.price.close)), " on " + day(c.price.date) + "."];
    const P = formed && dcf.projection, puts = ps[dcf.headline] < 0 ? "The DCF puts a share of " + name + " at nothing" : ["The DCF puts " + name + " at ", penned("value", cash(ps[dcf.headline])), " a share"];
    if (!P) {
      said.append(h("p", { class: "result" }, formed ? [puts, ", against ", against]
        : ["No DCF could be formed for " + name + (upload ? "." : ", which closed at " + cash(c.price.close) + ".")]));
    } else {
      // The price stands beside it in the chart; here is what the value takes and what it is made of.
      const row = (name) => P.values[P.index.indexOf(name)], last = P.columns.length - 1;
      const ev = dcf.enterprise_value[dcf.headline], eq = dcf.equity_value[dcf.headline];
      const later = 1 - row("PV").reduce((n, v) => n + v, 0) / ev;
      said.append(h("p", { class: "result" }, puts, (ps[dcf.headline] < 0 ? ", even" : "") + " if year " + (last + 1) + " brings " + cash(row("Revenue")[last], 0) + " million of revenue at a " + pct(row("EBIT margin")[last]) + " EBIT margin."),
        h("p", { class: "result-why" },
          "That makes the business worth " + cash(ev, 0) + " million" + (later > 0 && later < 1 ? ", " + pct(later, 0) + " of it from the years after that" : "") + ", and " +
          (eq >= ev ? "its net cash and investments of " + cash(eq - ev, 0) + " million bring" : "net debt of " + cash(ev - eq, 0) + " million takes") + " it to " + cash(eq, 0) + " million, over " + money(dcf.shares) + " million shares."));
    }

    const drawn = c.football && c.football.rows.some((r) => isNum(r.low) && isNum(r.high));
    if (drawn) {
      const stopped = c.football.rows.some((r) => r.low === 0);
      box.append(h("figure", { class: "chart block" },
        h("figcaption", null, cap("Value per share by method", "dollars")),
        fitted((width) => CHARTS.methods(c.football, { width, priceWord: upload ? "price" : "close", point: pointed ? { label: pointLabel, value: ps[dcf.headline] } : null }), { pad: CHARTS.PAD }),
        h("p", { class: "note" }, "On the twelve months to " + day(c.statements.ttm_end) + "." +
          (comps ? " The comps apply the 25th to 75th percentile multiples of the other " + count(comps.table.index.length, "company", "companies") + "." : "") +
          (c.football.rows.some((r) => /^DCF/.test(r.label)) ? " Each DCF stroke spans its sensitivity grid, which moves only the WACC and terminal growth" + (pointed ? "; the nib marks the headline value." : ".") : "") +
          (stopped ? " A stroke stops at zero, since a share is worth nothing at worst." : "") +
          " Source: " + (upload
          ? "techval, on the companyfacts file you uploaded and the price you entered."
          : "techval, on SEC filings and the " + day(c.price.date) + " close, as recorded on " + day(D.meta.as_of) + "."))));
    }

    if (dcf.refused) box.append(h("p", { class: "block" }, "The DCF could not be formed: " + dcf.refused));
    else if (dcf.projection) {
      const G = c.sensitivity && c.sensitivity.growth, X = c.sensitivity && c.sensitivity.exit;
      box.append(h("div", { class: "pair block" },
        assumptionsTable(),
        G ? h("div", null, cap("Price per share as the WACC and terminal growth move", "dollars"),
          CHARTS.heat(G, { corner: "WACC", across: "Terminal growth", format: (v) => fixed(v, 1), markBase: true }),
          h("p", { class: "note" }, baseCase(G, "terminal growth"))) : null,
        X ? h("div", null, cap("Price per share as the WACC and exit multiple move", "dollars"),
          CHARTS.heat(X, { corner: "WACC", across: "Exit multiple", format: (v) => fixed(v, 1), markBase: true }),
          h("p", { class: "note" }, baseCase(X, "an exit multiple"))) : null));
    }

    const all = [...(c.statements.warnings || []), ...(dcf.checks || []), ...(dcf.notes || []), ...c.bridge.notes, ...c.wacc.notes, ...(comps ? comps.notes : [])];
    const flagged = (dcf.checks || []).filter((n) => /^FLAG: /.test(n));
    if (flagged.length) box.append(h("div", { class: "block flagged" }, cap("The engine raised " + count(flagged.length, "flag", "flags") + " on this value"), notes(flagged.map((n) => n.replace(/^FLAG: /, "")))));

    // Each fold says at once what was found in it.
    const ways = [["gordon", "Gordon growth"], ["exit_multiple", "an exit multiple"], ["value_driver", "a value driver"]].filter(([k]) => isNum(ps[k]));
    const ev = c.bridge.rows.find(([l]) => /^Enterprise value/.test(l));
    const rate = (label) => (c.wacc.rows.find((r) => r.label === label) || {}).value;
    const implied = comps ? comps.implied.index.map((m, i) => {
      const [low, high] = ["Implied price low", "Implied price high"].map((k) => comps.implied.values[i][comps.implied.columns.indexOf(k)]);
      return isNum(low) && isNum(high) ? about(low, high) + " to " + about(high, high) + " on " + m.replace(/^EV\/|^P\//, "").toLowerCase() : null; // EV/Gross Profit: on gross profit
    }).filter(Boolean) : [];
    const flags = all.filter((n) => /^FLAG: /.test(n)).length;
    box.append(h("div", { class: "folds" },
      dcf.projection ? named("cash flows", fold("Five years of cash flows, and the years after them", ways.map(([k, by]) => share(ps[k]) + " by " + by).join(", "), cashFlows(c))) : null,
      named("bridge", fold("From the price to the enterprise value", ev ? "The price puts " + cash(ev[1], 0) + " million on the business" : null, bridgeTable(c))),
      named("wacc", fold("How the " + pct(dcf.wacc || c.wacc.wacc) + " cost of capital is built", isNum(rate("Levered beta")) ? pct(rate("Risk-free rate")) + " risk-free, and a beta of " + fixed(rate("Levered beta"), 2) + " on a " + pct(rate("Equity risk premium")) + " premium" : null, waccTable(c))),
      comps ? named("comps", fold(capital(count(comps.table.index.length, "peer", "peers")) + ", what their multiples imply and what was flagged", implied.join(", "), compsTables(c), flagsByPeer(comps.flags, nameOf))) : null,
      named("notes", fold("All " + all.length + " of the engine’s notes on " + name, flags ? capital(count(flags, "is a flag", "are flags")) : "None is a flag", notes(all)))));
  }

  function assumptionsTable() {
    const A = D.dcf_assumptions;
    const rows = [
      ["Revenue growth", pct(A.revenue_growth_start, 0) + " in year 1, fading to " + pct(A.revenue_growth_terminal, 0) + " in year\u00a0" + A.projection_years],
      ["EBIT margin", "today’s, moving to " + pct(A.ebit_margin_terminal, 0) + " in year\u00a0" + A.projection_years],
      ["Capex and D&A", pct(A.capex_pct_revenue, 1) + " and " + pct(A.da_pct_revenue, 1) + " of revenue"],
      ["Working capital", pct(A.nwc_pct_revenue, 0) + " of revenue"],
      ["Stock compensation", "charged as the expense it is"],
      ["Terminal growth", pct(A.terminal_growth, 1)],
      ["Equity risk premium", pct(A.equity_risk_premium, 1)],
    ];
    return h("div", null,
      cap("The assumptions, the same for every company valued here"),
      table(["", ""], rows.map(([a, b]) => h("tr", null, h("th", { scope: "row" }, a), h("td", null, b)))),
      h("p", { class: "note" }, "The engine’s defaults, written for a growth software company. Each is one line in the assumptions file, so a different view is a one-line change."));
  }

  function cashFlows(c) {
    const dcf = c.dcf, P = dcf.projection, ps = dcf.per_share, ev = dcf.enterprise_value, eq = dcf.equity_value;
    const pctRows = new Set(["Growth", "EBIT margin"]);
    const shown = ["Revenue", "Growth", "EBIT", "EBIT margin", "NOPAT", "D&A", "Capex", "Change in NWC", "FCFF", "Discount factor", "PV"];
    // The money rows share one precision, so each year's figures line up down
    // its column: whole millions once revenue runs to a billion.
    const moneyRows = shown.filter((r) => P.index.includes(r) && !pctRows.has(r) && r !== "Discount factor");
    const largest = Math.max(0, ...moneyRows.flatMap((r) => P.values[P.index.indexOf(r)]).filter(isNum).map(Math.abs));
    const dp = largest >= 1000 ? 0 : 1;
    const rows = shown.filter((r) => P.index.includes(r)).map((r) => h("tr", { class: r === "FCFF" ? "key" : null },
      h("th", { scope: "row" }, r),
      P.values[P.index.indexOf(r)].map((v) => h("td", { class: "num" }, pctRows.has(r) ? pct(v) : r === "Discount factor" ? fixed(v, 3) : money(v, dp)))));
    const methods = [["gordon", "Gordon growth"], ["exit_multiple", "Exit multiple"], ["value_driver", "Value driver"]].filter(([k]) => isNum(ps[k]));
    const summary = methods.map(([k, label]) => h("tr", { class: dcf.headline === k ? "key" : null },
      h("th", { scope: "row" }, label + (dcf.headline === k ? ", the headline" : "")),
      h("td", { class: "num" }, money(ev[k], 0)),
      h("td", { class: "num" }, money(eq[k], 0)),
      h("td", { class: "num" }, dollars(ps[k]))));
    return [
      h("div", null, cap("Five-year projection", "USD millions"), table(["", ...P.columns], rows)),
      h("div", null, cap("Terminal values on the same cash flows", "USD millions, per share in dollars"),
        table(["", "Enterprise value", "Equity value", "Per share"], summary),
        isNum(ps.exit_multiple) ? null : h("p", { class: "note" }, c.comps
          ? "No exit-multiple value: none of the peers has an EV/EBITDA the comps can use, so the engine leaves that method out."
          : "No exit-multiple value: an upload has no peers to take an EV/EBITDA multiple from, so the engine leaves that method out.")),
    ];
  }

  // The bridge adds from the equity value down to the enterprise value; the
  // equity value itself is a price times a count, so it is bold, not ruled.
  function bridgeTable(c) {
    const B = c.bridge.rows;
    const iEq = B.findIndex(([l]) => /^Equity value/.test(l)), iEv = B.findIndex(([l]) => /^Enterprise value/.test(l));
    const adds = iEq < 0 || iEv < 0 || foots(B.slice(iEq, iEv).map(([, v]) => v), B[iEv][1], 1);
    const rows = B.map(([label, v]) => h("tr", { class: /^Enterprise value/.test(label) ? "total" : /^Equity value/.test(label) ? "key" : null },
      h("th", { scope: "row" }, label.replace(/^- /, MINUS + " ")),
      h("td", { class: "num" }, label === "Share price" ? dollars(v) : money(v))));
    return h("div", { class: "narrow" }, cap("Enterprise value bridge", "USD millions"), table(["", ""], rows),
      h("p", { class: "note" }, "Convention: " + c.bridge.convention + "." + (adds ? "" : " " + ROUNDING)));
  }

  // The cost of capital is built up, not added up: its results are bold. Its
  // working is set with true signs: the engine's spaced " x " is always a
  // product and " - " a difference, while a multiple such as 1.4x has no space.
  // A short bracket, "(1 − 24.0%)", holds together on a narrow line.
  function waccTable(c) {
    const working = (text) => text.replace(/ x /g, " × ").replace(/ - /g, " " + MINUS + " ")
      .replace(/\([^()]{1,12}\)/g, (group) => group.replace(/ /g, "\u00a0"));
    const rows = c.wacc.rows.map((r) => h("tr", { class: r.label === "WACC" || r.label === "Cost of equity" ? "key" : null },
      h("th", { scope: "row" }, r.label),
      h("td", { class: "num" }, r.kind === "rate" ? pct(r.value, 2) : r.kind === "weight" ? pct(r.value, 1) : r.kind === "beta" ? fixed(r.value, 3) : r.kind === "ratio" ? fixed(r.value, 2) : money(r.value, 0)),
      h("td", { class: "words" }, keyed(working(r.source), true))));
    return h("div", null, cap("Cost of capital"), table(["Input", "Value", "Source"], rows, { class: "sourced" }));
  }

  function compsTables(c) {
    const T = c.comps.table, I = c.comps.implied;
    const fmt = (col, v) => /growth|margin/i.test(col) ? pct(v) : /^EV\/|^P\/E/.test(col) ? mult(v) : col === "Price" ? fixed(v, 2) : money(v, 0);
    const cols = ["Price", "Market cap", "EV", "Revenue", "Rev growth", "Gross margin", "EV/Revenue", "EV/Gross Profit", "EV/EBITDA", "EV/EBIT", "P/E"].filter((x) => T.columns.includes(x));
    const rows = T.index.map((t, i) => h("tr", null, h("th", { scope: "row" }, t),
      cols.map((col) => {
        const v = T.values[i][T.columns.indexOf(col)];
        return h("td", { class: "num" + (isNum(v) ? "" : " nm") }, fmt(col, v));
      })));
    const implied = I.index.map((m, i) => h("tr", null, h("th", { scope: "row" }, m),
      ["Peer p25", "Peer p75", "Implied price low", "Implied price high"].map((col) => {
        const v = I.values[i][I.columns.indexOf(col)];
        return h("td", { class: "num" }, /^Peer/.test(col) ? mult(v) : dollars(v));
      })));
    return [
      h("div", null, cap("Trading comparables", "USD millions, prices in dollars"),
        table(["", ...cols.map((name) => /^EV\//.test(name) ? ["EV/", h("wbr"), name.slice(3)] : name)], rows, { class: "wide" }),
        h("p", { class: "note" }, listed(T.index.map((t) => t + " is " + nameOf(t))) + ". NM, not meaningful, stands where earnings are negative, missing or so small that the multiple runs into the hundreds. It stays out of the peer percentiles, and the reasons are listed under what the comps flagged.")),
      h("div", { class: "narrow" }, cap("What the peers’ multiples imply", "dollars per share"),
        table(["", "Peer p25", "Peer p75", "Price low", "Price high"], implied),
        h("p", { class: "note" }, "p25 and p75 are the 25th and 75th percentiles of the peers’ multiples" +
          (T.index.length === 3 ? "; with three peers, each lies halfway between two of them." : "."))),
    ];
  }

  // --------------------------------------------------------------- uploads

  // A company the reader values joins the page as one more in the switchers.
  const MINE = "UPLOAD";
  function addUpload(c) {
    companies[MINE] = c;
    for (const list of [D.order, D.valued]) {
      const i = list.indexOf(MINE);
      if (i >= 0) list.splice(i, 1);
    }
    D.order.push(MINE);
    if (c.valued) D.valued.push(MINE);
    lineKey = "revenue";
    lineOpen = false;
    choose(MINE, "#upload-go");
  }

  // --------------------------------------------------- the masthead's links

  // On a narrow screen the links stand behind one button.
  function wireMenu() {
    const button = document.querySelector(".menu"), nav = byId("nav");
    const open = (on) => {
      button.setAttribute("aria-expanded", String(on));
      nav.classList.toggle("is-open", on);
    };
    button.hidden = false;
    button.addEventListener("click", () => open(button.getAttribute("aria-expanded") !== "true"));
    const masthead = button.closest(".masthead");
    masthead.addEventListener("click", (ev) => { if (ev.target.closest("a")) open(false); });
    masthead.addEventListener("focusout", (ev) => { if (ev.relatedTarget && !masthead.contains(ev.relatedTarget)) open(false); });
    document.addEventListener("keydown", (ev) => {
      if (ev.key !== "Escape" || button.getAttribute("aria-expanded") !== "true") return;
      open(false);
      button.focus();
    });
    document.addEventListener("pointerdown", (ev) => { if (!masthead.contains(ev.target)) open(false); });
  }

  // The masthead marks the section being read: the one crossing the middle
  // of the window, so a section counts once its heading is well in view.
  function followSections() {
    const links = new Map();
    for (const a of document.querySelectorAll('.nav a[href^="#"]')) {
      const section = byId(a.getAttribute("href").slice(1));
      if (section) links.set(section, a);
    }
    const showing = new Set();
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) showing.add(e.target);
        else showing.delete(e.target);
      }
      const current = [...links.keys()].find((section) => showing.has(section));
      for (const [section, a] of links) {
        if (section === current) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    for (const section of links.keys()) watch.observe(section);
  }

  // ------------------------------------------------------ the page's close

  function renderFooter() {
    append(clear(byId("footer")), [
      h("p", null, "Built by ", h("code", null, "python -m techval.showcase"), " from the filings recorded on " + day(D.meta.as_of) + " and committed under ",
        h("a", { href: D.meta.repository + "/tree/main/tests/fixtures" }, h("code", null, "tests/fixtures")),
        ". Prices are the recorded daily closes and the risk-free rate is pinned at " + pct(D.meta.risk_free, 2) + ", so the page is the same on every machine."),
      h("p", null, "The disc is a chart recorder’s: paper that turns once in a cycle under pens on pivoted arms, which is why its months curve. Every chart is drawn as plain SVG, with no chart library, and set in Special Gothic."),
      h("p", null, h("a", { href: D.meta.repository }, "Source on GitHub"), ". ",
        h("a", { href: D.meta.repository + "/blob/main/docs/methodology.md" }, "Methodology"), ". MIT licence."),
    ]);
  }

  // The commands copy in one go. Where the page may not write to the
  // clipboard, the button selects them instead, ready for the reader's copy.
  function wireCopy() {
    const box = document.querySelector(".code-box"), code = box.querySelector("code");
    let reset = null;
    const button = h("button", { class: "copy", type: "button", on: { click: async () => {
      let copied = false;
      try {
        // Without the remarks: pasted at a prompt, zsh takes them for arguments.
        const bare = code.cloneNode(true);
        bare.querySelectorAll(".cm").forEach((x) => x.remove());
        await navigator.clipboard.writeText(bare.textContent.replace(/[ \t]+$/gm, ""));
        copied = true;
      } catch (err) {
        window.getSelection().selectAllChildren(code);
      }
      button.textContent = copied ? "Copied" : "Selected";
      say(copied ? "Copied the commands." : "The commands are selected for you to copy.");
      clearTimeout(reset);
      reset = setTimeout(() => { button.textContent = "Copy"; }, 2000);
    } } }, "Copy");
    box.prepend(button);
  }

  // ----------------------------------------------------------- on paper

  // A printed copy has its charts drawn for the paper and every note open,
  // since paper cannot unfold one; afterwards the page is as the reader left
  // it, with the tables scrolled sideways put back.
  let opened = [], scrolled = [], onPaper = false;
  window.addEventListener("beforeprint", () => {
    onPaper = true;
    scrolled = Array.from(document.querySelectorAll(".scroll"), (box) => [box, box.scrollLeft]);
    opened = Array.from(document.querySelectorAll("details:not([open])"));
    for (const d of opened) d.open = true;
    printing(true);
    // The disc as it opens the page, in the middle of a sheet 184 mm wide.
    const middle = { x: 347, y: 236, r: 226 };
    recorder.finish();
    recorder.shrink(1);
    recorder.scroll(0);
    recorder.layout({ width: 695, open: middle, beside: middle });
  });
  window.addEventListener("afterprint", () => {
    for (const d of opened) d.open = false;
    printing(false);
    for (const [box, left] of scrolled) box.scrollLeft = left;
    measure();
    opened = [];
    scrolled = [];
    onPaper = false;
  });

  // ------------------------------------------------- where the disc stands

  let marks = [], lever = null; // how the disc gives way to the levers, where it lies over the words
  function measure() {
    const W = stage.clientWidth, H = stage.clientHeight;
    let box;
    if (!narrow.matches) {
      const r = Math.min(0.47 * H, 0.285 * W);
      const beside = Math.min(0.455 * H, (0.54 * W - 64) / 2);
      // Open, its right edge stands where the page's own does.
      const edge = parseFloat(getComputedStyle(document.querySelector(".masthead")).paddingLeft);
      box = { width: W, open: { x: W - edge - r, y: H / 2, r }, beside: { x: 0.73 * W, y: H / 2, r: beside } };
      byId("recorder").style.setProperty("--col", Math.round(box.open.x - r - edge - 44) + "px");
    } else {
      const r = Math.min(W / 2 - 14, H / 2 - 8);
      const at = { x: W / 2, y: H / 2, r };
      box = { width: W, open: at, beside: at };
    }
    // The part that is cut out rests beside the disc, as far off as there is room for it.
    const { x, y, r } = box.open, aside = box.aside = Math.max(0, Math.min(W - 14 - x - r, 0.24 * r));
    // What a turn means, and what the depth does, stand in the corner where the disc leaves one.
    for (const key of stage.querySelectorAll(".stage-key")) {
      const over = (at) => Math.hypot(key.offsetLeft - at.x, key.offsetTop - at.y) < at.r + 20, depth = key.classList.contains("depth");
      key.hidden = false;
      if (depth) box.covered = over({ x: x + aside, y: y + 0.16 * aside, r }); // by that part, while it rests there
      key.hidden = over(box.open) || depth && over(box.beside);
    }
    byId("turn-hint").hidden = Boolean(companies[ticker].upload) || !(narrow.matches || byId("stage-key").hidden);
    recorder.layout(box);
    // How far the page has to have come for each step of what the disc does. The
    // first sheet stays as long as the levers under it can be read, and the sum
    // stands still while it is done on the second.
    const words = document.querySelector(".scene-words");
    if (!words) return; // measured once for the disc alone, before there are any
    const V = window.innerHeight, top = byId("recorder").getBoundingClientRect().top;
    const from = (el, side = "top") => el.getBoundingClientRect()[side] - top;
    // Under a disc only the sum has room to stand; beside one its words stand with it,
    // and in a low window they go up until the last line of the sum is in it.
    const stand = document.querySelector(".sum-stand"), sum = narrow.matches && stand, set = getComputedStyle(sum || words);
    words.style.top = narrow.matches || !stand ? "" : "min(var(--bar) + 5svh, 100svh - " + Math.ceil(from(stand, "bottom") - from(words) + 12) + "px)";
    const first = (sum ? from(sum.previousElementSibling, "bottom") + parseFloat(set.marginTop) : from(byId("scene"))) - (parseFloat(set.top) - BAR || 0);
    const hands = byId("levers"), over = narrow.matches && getComputedStyle(stage).position === "sticky" && hands.querySelector("input");
    // Pinned over the words, the disc is pushed smaller by the levers coming up to it,
    // until they are all in the window for a good stretch of the way, and is its full
    // size again for the sum.
    const least = over ? Math.max(0.6, Math.min((V - BAR - hands.offsetHeight - 200) / H, 1)) : 1;
    const last = narrow.matches ? from(hands, "bottom") - least * H - 30 : first - 0.6 * V;
    marks = [Math.max(0, Math.min(last, first - 120)), ...Array.from({ length: recorder.stops }, (_, i) => first + (0.03 + 0.38 * i) * V), from(byId("statements"))];
    lever = least < 1 ? { H, least, from: from(hands) - H - 10, back: (marks[0] + marks[1]) / 2, full: marks[1] } : null;
    follow();
  }
  // The part of its size the disc is drawn at when the page has come to y.
  function partShown(y) {
    if (!lever) return 1;
    const { H, least, from, back, full } = lever, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gone = Math.max(0, Math.min((y - from) / ((1 - least) * H), 1)), returned = Math.max(0, Math.min((y - back) / (full - back), 1));
    const away = calm ? Math.round(gone) - Math.round(returned) : gone - returned;
    return 1 - (1 - least) * away;
  }
  // How far the page has come: 0 at the opening, a whole number at each stop.
  const BAR = 56; // the masthead
  function follow() {
    const y = BAR - byId("recorder").getBoundingClientRect().top;
    let i = marks.length - 1;
    while (i > 0 && marks[i] > y) i--;
    const next = marks[i + 1], p = next === undefined ? i : Math.max(0, i + (y - marks[i]) / (next - marks[i]));
    const shown = partShown(y);
    stage.style.setProperty("--shown", 100 * shown + "%");
    recorder.shrink(shown);
    recorder.scroll(p);
    followSum(p);
  }
  window.addEventListener("scroll", follow, { passive: true });

  // What is being read stays under the masthead when the window gets another width,
  // as it does when a phone is turned on its side, though all above it gets another height.
  let place = null, wide = pageWidth();
  const LINE = BAR; // where a section comes to stand, as in style.css
  window.addEventListener("scroll", () => {
    if (pageWidth() !== wide) return; // not the reader's scroll, but the window's
    const on = Array.from(document.querySelectorAll("main section[id]")).filter((s) => s.getBoundingClientRect().top <= LINE + 1).pop();
    place = on && { on, part: (LINE - on.getBoundingClientRect().top) / on.offsetHeight };
  }, { passive: true });
  function refitAll() {
    markScrollers();
    refit();
    measure();
    if (pageWidth() === wide) return;
    if (place) window.scrollBy({ top: place.on.getBoundingClientRect().top - LINE + place.part * place.on.offsetHeight, behavior: "instant" });
    requestAnimationFrame(() => { wide = pageWidth(); });
  }
  window.addEventListener("resize", refitAll);
  // A line's own disc stands in the table only where the page has no room for one beside it.
  narrow.addEventListener("change", () => {
    if (onPaper) return; // a sheet is as narrow as a phone, and what was opened for it has to stay open
    keepOpen(() => keepFocus(renderStatements));
    refitAll();
  });

  // A reader who goes back to a company, or types one into the address, gets it.
  window.addEventListener("hashchange", () => {
    const at = location.hash.slice(1), t = at === "upload" ? at : at.toUpperCase(); // #upload is a section
    if (!D.order.includes(t) || t === ticker) return;
    const back = history.state && history.state.company, y = window.scrollY;
    choose(t);
    if (back) window.scrollTo({ top: y, behavior: "instant" }); // the browser had already put the page where it was left
  });

  renderSwitchers();
  measure();
  renderOpening();
  renderScene();
  renderStatements();
  renderValuation();
  const disney = companies[D.sotp.ticker];
  PARTS.render(byId("sotp"), { D, who: (disney && shortName(disney)) || D.sotp.name });
  MERGER.render(byId("merger"), { D });
  PEERS.render(byId("peers"), { E: D.encoder, own: D.order.map((t) => ({ ticker: t, name: shortName(companies[t]) })) });
  renderFooter();
  const first = companies[D.valued[0]], canUpload = D.upload && typeof Worker !== "undefined", peers = D.encoder.headline;
  append(clear(byId("lede-peers")), ["A neural network built from scratch in NumPy ", h("a", { href: "#peers" }, "predicts their peers"), ": it scores " + fixed(peers.encoder, 2) + " out of 1, a list of the most-named companies " + fixed(peers.popularity, 2) + ".",
    canUpload ? [" You can also ", h("a", { href: "#upload" }, "value a company yourself"), "."] : null]);
  if (canUpload) UPLOAD.wire(D.upload, addUpload, { ticker: D.valued[0], name: shortName(first), price: first.price.close, value: worth(D.valued[0]).value });
  else byId("upload").hidden = true;
  wireMenu();
  wireCopy();
  followSections();
  markScrollers();
  measure();
  // The web font changes how wide and how tall the words set.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { markScrollers(); measure(); });
})();
