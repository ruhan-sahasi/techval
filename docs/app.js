/* techval showcase: draws every table and chart from window.TECHVAL.
 *
 * data.js is written by `python -m techval.showcase` from the filings committed
 * under tests/fixtures. Nothing here computes a valuation; it only lays out
 * what the engine produced, so a figure on the page is a figure the engine
 * printed.
 */
(function () {
  "use strict";

  const D = window.TECHVAL;
  if (!D) return;

  // ------------------------------------------------------------- formatting

  const MINUS = "−";
  const formats = {};
  function nf(dp) {
    if (!formats[dp]) {
      formats[dp] = new Intl.NumberFormat("en-US", {
        minimumFractionDigits: dp,
        maximumFractionDigits: dp,
      });
    }
    return formats[dp];
  }
  const isNum = (v) => typeof v === "number" && isFinite(v);
  // A true minus sign, as a typesetter would set it, not a hyphen.
  const signed = (text) => text.replace(/^-/, MINUS);
  // In a table a negative takes an accountant's brackets.
  function money(v, dp = 1) {
    if (!isNum(v)) return "NM";
    const s = nf(dp).format(Math.abs(v));
    return v < 0 ? "(" + s + ")" : s;
  }
  function dollars(v, dp = 2) {
    if (!isNum(v)) return "NM";
    const s = "$" + nf(dp).format(Math.abs(v));
    return v < 0 ? "(" + s + ")" : s;
  }
  // In a sentence it takes a minus sign instead.
  function cash(v, dp = 2) {
    return isNum(v) ? (v < 0 ? MINUS : "") + "$" + nf(dp).format(Math.abs(v)) : "NM";
  }
  // A share is worth nothing at worst: a price below zero is debt the enterprise
  // value does not cover, and the engine's first check gives the shortfall.
  function dcfPuts(name, perShare) {
    return "The DCF puts " + (perShare < 0 ? "a share of " + name + " at nothing" : name + " at " + cash(perShare) + " a share");
  }
  function pct(v, dp = 1) {
    return isNum(v) ? signed(nf(dp).format(v * 100)) + "%" : "NM";
  }
  function mult(v, dp = 1) {
    return isNum(v) ? signed(nf(dp).format(v)) + "x" : "NM";
  }
  function fixed(v, dp) {
    return isNum(v) ? signed(nf(dp).format(v)) : "NM";
  }
  const plus = (v, dp) => (v > 0 ? "+" : "") + fixed(v, dp);
  const billions = (mm) => "$" + nf(1).format(mm / 1000) + " billion";
  const sci = (v) => signed(v.toExponential(1)).replace("e-", "e" + MINUS).replace("e+", "e");
  // The engine writes its notes as fragments; one that opens a sentence gets
  // its capital.
  const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function day(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return d + " " + MONTHS[m - 1] + " " + y;
  }
  function span(start, end) {
    const [ys, ms, ds] = start.split("-").map(Number);
    const [ye, me, de] = end.split("-").map(Number);
    const left = ds + " " + MONTHS[ms - 1] + (ys !== ye ? " " + ys : "");
    return left + " to " + de + " " + MONTHS[me - 1] + " " + ye;
  }

  // Rows rounded one by one need not add to their rounded total. Where they
  // don't, the table says so rather than let its rules imply that they do.
  function foots(parts, total, dp) {
    const k = Math.pow(10, dp);
    const r = (v) => Math.sign(v) * Math.round(Math.abs(v) * k);
    return parts.reduce((a, v) => a + r(v), 0) === r(total);
  }
  const ROUNDING = "Each figure is rounded on its own, so the rows can miss the total in the last digit.";

  // ----------------------------------------------------------------- DOM

  function h(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    setAttrs(node, attrs);
    append(node, kids);
    return node;
  }
  const SVGNS = "http://www.w3.org/2000/svg";
  function s(tag, attrs, ...kids) {
    const node = document.createElementNS(SVGNS, tag);
    setAttrs(node, attrs);
    append(node, kids);
    return node;
  }
  function setAttrs(node, attrs) {
    if (!attrs) return;
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "on") {
        for (const [ev, fn] of Object.entries(v)) node.addEventListener(ev, fn);
      } else if (k === "class") {
        node.setAttribute("class", v);
      } else {
        node.setAttribute(k, v === true ? "" : v);
      }
    }
  }
  // The engine writes plain ASCII. Its text is set as a typesetter would set
  // it: a quotation in curly quotes, an apostrophe curled, a true minus
  // before a figure, as in "EBIT of -133mm" or "EPS of -$0.25", and a date,
  // or a span of dates written 2025-02-01..2026-01-31, as the page writes its
  // own. Code keeps its own characters.
  const ISO_DAYS = /\b(\d{4}-\d{2}-\d{2})(?:\.\.(\d{4}-\d{2}-\d{2}))?\b/g;
  function typeset(text) {
    return text
      .replace(ISO_DAYS, (_, start, end) => (end ? span(start, end) : day(start)))
      .replace(/(^|[\s(])'(?=\S)/g, "$1\u2018")
      .replace(/'/g, "\u2019")
      .replace(/(^|[\s(])-(?=\$?\d)/g, "$1" + MINUS);
  }
  function append(node, kids) {
    const literal = node.tagName === "CODE" || node.tagName === "PRE";
    for (const kid of kids.flat(Infinity)) {
      if (kid === null || kid === undefined || kid === false) continue;
      node.append(kid instanceof Node ? kid : document.createTextNode(literal ? String(kid) : typeset(String(kid))));
    }
  }
  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
    return node;
  }
  const byId = (id) => document.getElementById(id);
  const live = byId("chart-live");
  const say = (text) => { if (live) live.textContent = text; };

  // A hyphenated word such as non-current wraps as a whole, never at its hyphen.
  function keepHyphens(text) {
    return String(text).split(/(\S+-\S+)/).map((part, i) => i % 2 ? h("span", { class: "nobr" }, part) : part);
  }

  // XBRL tags run to sixty letters with no spaces; they may break between words.
  function tagText(tag) {
    const out = [];
    String(tag).split(/(?=[A-Z])/).forEach((part, i) => {
      if (i) out.push(h("wbr"));
      out.push(part);
    });
    return out;
  }

  // Charts are drawn at the width they will occupy, so a 13px label stays
  // 13px instead of being scaled with the whole drawing. A half-width chart
  // sits in a two-column grid that the stylesheet folds to one column at 960px.
  const oneColumn = window.matchMedia ? window.matchMedia("(max-width: 960px)") : { matches: false };
  // While the page prints, every chart is drawn for the paper, one to a row.
  // Those redraws are quiet: a chart that gets its focus back shows no
  // tooltip and announces nothing.
  const PRINT_WIDTH = 700;
  let printing = false;
  let hush = false;
  function widthOf(id, share) {
    if (printing) return PRINT_WIDTH;
    const full = (byId(id) && byId(id).clientWidth) || 1080;
    const w = share === "half" && !oneColumn.matches ? (full - 48) / 2 : full;
    return Math.max(280, Math.min(Math.round(w), 1080));
  }
  const narrow = (W) => W < 520;
  // Room for a chart's longest row label, at about 6.6px a character of 13px text.
  function labelRoom(labels, W) {
    const longest = Math.max(...labels.map((l) => String(l).length));
    return Math.min(Math.round(longest * 6.6) + 18, Math.round(W * 0.48));
  }

  // The mark: a tagged fact, exactly as filed. A figure techval works out from
  // such facts is set plain, and a line no filing supports is set grey.
  function mark(text, source, n) {
    if (source === "filing") return h("span", { class: "tagged", style: n === undefined ? null : "--n:" + n }, text);
    if (source === "default") return h("span", { class: "defaulted" }, text);
    return text;
  }
  // A twelve-month figure is itself a tagged fact only when one filed period
  // covers the year. A sum of periods or of tags, or a day-weighted share count,
  // is not.
  const summed = (l) => (l.tag || "").includes(" + ");
  const asFiled = (l) => l.source === "filing" && !summed(l) && (l.periods || []).length === 1 && !l.periods[0].operands;
  const lineFigure = (l) => isNum(l.value) ? mark(money(l.value), asFiled(l) ? "filing" : "worked") : mark("not reported", "default");

  // A positive figure in a column carries an invisible ")" so its digits line
  // up with the bracketed negatives beside it, as they do in a filing.
  function padNumbers(root, selector) {
    for (const cell of root.querySelectorAll(selector)) {
      if (!/\)$/.test(cell.textContent.trim())) cell.classList.add("pad");
    }
    return root;
  }

  // A column head sits over its figures: right-aligned where the first row's
  // cell is a number, left where it is words.
  function table(columns, rows, opts = {}) {
    const first = rows[0] ? Array.from(rows[0].children) : [];
    const head = columns.some(Boolean)
      ? h("thead", null, h("tr", null, columns.map((c, i) =>
        h("th", { scope: "col", class: first[i] && first[i].classList.contains("num") ? "num" : null }, c))))
      : null;
    const t = h("table", { class: "ledger" + (opts.class ? " " + opts.class : "") }, head, h("tbody", null, rows));
    padNumbers(t, "td.num");
    // A row label long enough to crowd the figures on a phone may wrap there.
    for (const th of t.querySelectorAll('tbody th[scope="row"]')) {
      if (th.textContent.length > 14) th.classList.add("long");
    }
    return h("div", { class: "scroll" }, t);
  }
  function cap(title, unit) {
    return h("h3", { class: "caption" }, title, unit ? h("span", { class: "unit" }, ", " + unit) : null);
  }
  // A setting the engine names by its key, in the assumptions file, such as
  // dcf.nwc_pct_revenue, or in the sum of the parts plan, conglomerate_discount,
  // is set as code, so it reads as a name to look up.
  // In a narrow table column a key may break after a dot or an underscore;
  // in a sentence it stays whole, since the line can break at a space.
  const SETTING = /\b(?:(?:market|tax|leases|convertibles|cost_of_debt|dcf|comps|merger|dilution|ml)\.[a-z_]+(?:\.[a-z_]+)*|conglomerate_discount(?![a-z_]))/g;
  function keyed(text, breakable) {
    const out = [];
    let at = 0;
    for (const m of text.matchAll(SETTING)) {
      const key = breakable ? m[0].split(/(?<=[._])/).flatMap((part, i) => (i ? [h("wbr"), part] : [part])) : m[0];
      out.push(text.slice(at, m.index), h("code", null, key));
      at = m.index + m[0].length;
    }
    out.push(text.slice(at));
    return out.filter((part) => part !== "");
  }
  function notes(items) {
    if (!items || !items.length) return null;
    return h("ul", { class: "notes" }, items.map((n) => typeof n !== "string" ? h("li", null, n)
      : /^FLAG: /.test(n) ? h("li", null, h("strong", null, "Flag. "), keyed(n.replace(/^FLAG: /, "")))
        : h("li", null, keyed(n))));
  }
  // A peer's flags sit under its ticker, as its row sits under it in the
  // table, rather than each flag repeating the ticker ahead of a colon.
  function flagsByPeer(flags) {
    if (!flags || !flags.length) return null;
    const tickers = [...new Set(flags.map((f) => f.ticker))];
    return tickers.map((t) => h("div", { class: "flag-group" },
      h("h4", null, t),
      notes(flags.filter((f) => f.ticker === t).map((f) => f.flag))));
  }

  // A chart says its finding, names its measure, then cites its source.
  // Its three parts, the caption, the drawing and the notes under it, are the
  // rows a pair of charts lines up across its two columns.
  function chart(o) {
    return h("figure", { class: "chart" },
      h("figcaption", null,
        h("h3", { class: "chart-title" }, o.title),
        o.sub ? h("p", { class: "chart-sub" }, o.sub) : null,
        o.keys ? h("p", { class: "chart-keys" }, o.keys.map(([color, label]) =>
          h("span", null, h("span", { class: "key", style: "background:" + color }), label))) : null),
      h("div", { class: "chart-body" }, o.svg),
      h("div", { class: "chart-foot" },
        o.note ? h("p", { class: "chart-note" }, o.note) : null,
        o.source ? h("p", { class: "chart-source" }, "Source: ", o.source) : null));
  }

  // Each table is named by the caption set above it, so a screen reader that
  // moves from table to table hears what each one holds, not just "table". A
  // table under no caption takes the line that describes it instead.
  let tableNames = 0;
  function nameTables() {
    for (const t of document.querySelectorAll("table:not([aria-labelledby])")) {
      let caption = null, sub = null;
      for (let el = (t.closest(".heat-grid") || t.closest(".scroll") || t).previousElementSibling; el && !caption; el = el.previousElementSibling) {
        if (el.matches(".caption, summary, .specimen-head, h3")) caption = el;
        else if (!sub && el.matches(".sub")) sub = el;
      }
      const by = caption || sub;
      if (!by) continue;
      if (!by.id) by.id = "table-name-" + ++tableNames;
      t.setAttribute("aria-labelledby", by.id);
    }
  }

  // A table wider than its box scrolls inside it. The box is then reachable
  // from the keyboard, so the scroll is not for the mouse alone, and its row
  // labels stay put while the figures move under them, unless the labels
  // would take up most of the box themselves.
  function markScrollers() {
    nameTables();
    for (const box of document.querySelectorAll(".scroll, pre.code")) {
      const over = box.scrollWidth > box.clientWidth + 1;
      if (over) {
        box.setAttribute("tabindex", "0");
        box.setAttribute("role", "region");
        box.setAttribute("aria-label", box.tagName === "PRE" ? "Commands to run techval" : "Table, scrolls sideways");
      } else {
        box.removeAttribute("tabindex");
        box.removeAttribute("role");
        box.removeAttribute("aria-label");
      }
      const label = box.matches(".scroll") && box.querySelector("tbody tr > :first-child");
      box.classList.toggle("pin", Boolean(over && label && label.offsetWidth <= box.clientWidth * 0.45));
      box.classList.toggle("moved", box.scrollLeft > 0);
    }
  }
  // Once figures have moved under the labels, a rule marks the labels' edge.
  document.addEventListener("scroll", (ev) => {
    const box = ev.target;
    if (box.classList && box.classList.contains("pin")) box.classList.toggle("moved", box.scrollLeft > 0);
  }, { capture: true, passive: true });

  // ------------------------------------------------------------- tooltips

  // One tooltip serves every chart. It enhances and never gates: each value it
  // shows is also printed on the chart, in its label, or in a table beside it.
  const tip = h("div", { class: "tip", "aria-hidden": "true" });
  document.body.append(tip);
  let tipTimer = null;
  let litOff = null;
  function showTip(rect, lines) {
    clearTimeout(tipTimer);
    clear(tip);
    lines.forEach((line, i) => tip.append(h(i ? "span" : "strong", null, line)));
    // Measured at the origin, so its last position cannot squeeze it.
    tip.style.left = "0px";
    tip.style.top = "0px";
    tip.classList.add("on");
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    const x = Math.max(8, Math.min(rect.left + rect.width / 2 - tw / 2, window.innerWidth - tw - 8));
    const y = rect.top - th - 10 >= 8 ? rect.top - th - 10 : rect.bottom + 10;
    tip.style.left = Math.round(x) + "px";
    tip.style.top = Math.round(y) + "px";
  }
  function hideTip() {
    clearTimeout(tipTimer);
    tipTimer = setTimeout(() => tip.classList.remove("on"), 60);
  }
  window.addEventListener("scroll", () => {
    tip.classList.remove("on");
    if (litOff) litOff();
  }, { passive: true });

  // A chart is one stop for the keyboard: the arrow keys step through its
  // marks and the tooltip follows, as it follows the pointer. A screen reader
  // reads the chart's label, which carries the values.
  function rover(svg, name, items, label, opts = {}) {
    svg.setAttribute("tabindex", "0");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
    svg.setAttribute("data-chart", name);
    let at = -1, last = 0;
    const off = () => {
      if (at >= 0 && items[at]) items[at].el.classList.remove("is-hot");
      if (at >= 0) last = at;
      at = -1;
      hideTip();
      if (litOff === off) litOff = null;
    };
    const on = (i, announce) => {
      if (i < 0 || i >= items.length) return;
      if (at >= 0 && at !== i && items[at]) items[at].el.classList.remove("is-hot");
      at = i;
      last = i;
      items[i].el.classList.add("is-hot");
      showTip(items[i].anchor(), items[i].lines);
      litOff = off;
      if (announce) say(items[i].lines.join(". "));
    };
    if (opts.pick) {
      opts.overlay.addEventListener("pointermove", (ev) => on(opts.pick(ev)));
      opts.overlay.addEventListener("pointerleave", off);
    } else {
      items.forEach((it, i) => {
        it.el.addEventListener("pointerenter", () => on(i));
        it.el.addEventListener("pointerleave", off);
      });
    }
    svg.addEventListener("focus", () => { if (!hush && svg.matches(":focus-visible")) on(last, true); });
    svg.addEventListener("blur", off);
    svg.addEventListener("keydown", (ev) => {
      const n = items.length;
      let i;
      switch (ev.key) {
        case "ArrowRight": case "ArrowDown": i = at < 0 ? last : Math.min(n - 1, at + 1); break;
        case "ArrowLeft": case "ArrowUp": i = at < 0 ? last : Math.max(0, at - 1); break;
        case "Home": i = 0; break;
        case "End": i = n - 1; break;
        case "Escape": off(); return;
        case "Enter": case " ":
          if (!opts.choose || at < 0) return;
          ev.preventDefault();
          opts.choose(at);
          return;
        default: return;
      }
      ev.preventDefault();
      on(i, true);
    });
  }
  // The pointer's position along a chart's x axis, in the drawing's units.
  function svgX(svg, ev, W) {
    const r = svg.getBoundingClientRect();
    return (ev.clientX - r.left) * (W / r.width);
  }

  // ---------------------------------------------------------------- state

  const companies = D.companies;
  const fromHash = location.hash.slice(1).toUpperCase();
  let ticker = D.order.includes(fromHash) ? fromHash : D.order[0];
  let valued = D.valued.includes(ticker) ? ticker : D.valued[0];
  let lineKey = "revenue";

  // Redrawing a control loses keyboard focus, so the control that had it is
  // found again by its data attributes and focused once the redraw is done.
  function keepFocus(redraw) {
    const was = document.activeElement;
    const key = was && was.dataset ? Object.assign({}, was.dataset) : null;
    redraw();
    if (!key || !Object.keys(key).length) return;
    const sel = Object.entries(key).map(([k, v]) => "[data-" + k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()) + '="' + v + '"]').join("");
    const again = document.querySelector(sel);
    if (again) again.focus({ preventScroll: true });
  }

  // What changed settles in over 180ms instead of jumping.
  function settle(...ids) {
    for (const id of ids) {
      const node = byId(id);
      if (!node) continue;
      node.classList.remove("settle");
      void node.offsetWidth;
      node.classList.add("settle");
      node.addEventListener("animationend", () => node.classList.remove("settle"), { once: true });
    }
  }

  function choose(t) {
    const was = [ticker, valued];
    keepFocus(() => {
      ticker = t;
      if (D.valued.includes(t)) valued = t;
      if (history.replaceState) history.replaceState(null, "", "#" + t);
      renderSwitchers();
      renderStatements();
      renderValuation();
    });
    if (was[0] !== ticker) settle("statement-table", "provenance");
    if (was[1] !== valued) settle("valuation-body");
    markScrollers();
  }

  // -------------------------------------------------------------- the hero

  function renderHero() {
    const E = D.encoder;
    if (E) {
      const H = E.headline;
      byId("hero-peers").append(" Tested on proxy statements filed after its training data, it scores an NDCG@" + E.k + " of " +
        fixed(H.encoder, 2) + ", against " + fixed(H.popularity, 2) + " for always naming the most-named companies.");
    }

    // Set in whole millions, the figures foot as printed; if a rebuild ever
    // rounds them apart, the caption says so.
    const c = companies.DDOG || companies[D.order[0]];
    const line = c.statements.lines.find((l) => l.key === "revenue");
    const dp = 0;
    const filedAs = (q) => q.form + " filed " + day(q.filed);
    const row = (cls, op, period, note, value) => h("tr", { class: cls },
      h("td", { class: "op" }, op), h("td", { class: "what" }, period, note ? h("span", { class: "src" }, note) : null),
      h("td", { class: "val" }, value));
    const rows = [];
    let first = true, n = 0, adds = true;
    for (const p of line.periods || []) {
      if (p.operands) {
        const [whole, part] = p.operands;
        rows.push(row(null, first ? "" : "plus", span(whole.start, whole.end), filedAs(whole), mark(money(whole.value, dp), "filing", n++)));
        rows.push(row(null, "less", span(part.start, part.end), filedAs(part), mark(money(part.value, dp), "filing", n++)));
        rows.push(row("subtotal", "", span(p.start, p.end), "never filed on its own, recovered by subtraction", money(p.value, dp)));
        adds = adds && foots([whole.value, -part.value], p.value, dp);
      } else {
        rows.push(row(null, first ? "" : "plus", span(p.start, p.end), filedAs(p), mark(money(p.value, dp), "filing", n++)));
      }
      first = false;
    }
    adds = adds && foots((line.periods || []).map((p) => p.value), line.value, dp);
    rows.push(row("total", "", "Twelve months to " + day(c.statements.ttm_end), null, money(line.value, dp)));
    append(clear(byId("specimen")), [
      h("div", { class: "specimen-head" },
        h("p", { class: "specimen-title" }, c.statements.short_name + "’s revenue, rebuilt from its filings"),
        h("p", { class: "specimen-unit" }, "USD millions")),
      padNumbers(h("table", null, h("tbody", null, rows)), "td.val"),
      h("div", { class: "specimen-periods", id: "specimen-periods" }, periodDiagram(line, specimenWidth(), false)),
      h("p", { class: "specimen-tag" }, tagText("us-gaap:" + line.tag)),
      h("figcaption", null,
        "Highlighted figures are tagged facts, exactly as filed; techval works out the others from them. ",
        adds ? null : ROUNDING + " ",
        h("a", { href: Object.values(line.raw_urls)[0] }, "See the raw facts on data.sec.gov"), "."),
    ]);
  }

  const specimenWidth = () => Math.max(240, (printing ? PRINT_WIDTH : byId("specimen").clientWidth || 600) - 48);

  // The periods behind a trailing twelve months, on one time line: each filed
  // period highlighted as its figure is, the half-year recovered by taking one
  // from another, and the year they make together. The bars grow as their
  // figures are highlighted, once, when the page opens.
  function periodDiagram(line, W, still) {
    const DAY = 864e5;
    const t = (iso) => Date.parse(iso + "T00:00:00Z");
    const pieces = [];
    let n = 0;
    for (const p of line.periods || []) {
      if (p.operands) {
        const [whole, part] = p.operands;
        pieces.push({ from: whole.start, to: whole.end, kind: "filed", label: whole.form, n: n++ });
        pieces.push({ from: part.start, to: part.end, kind: "filed", label: part.form + ", less", n: n++ });
        pieces.push({ from: p.start, to: p.end, kind: "left", label: "recovered", n });
      } else {
        pieces.push({ from: p.start, to: p.end, kind: "filed", label: p.form, n: n++ });
      }
    }
    if (!pieces.length) return null;
    const lo = Math.min(...pieces.map((q) => t(q.from)));
    const hi = Math.max(...pieces.map((q) => t(q.to) + DAY));
    const rowH = 26, barH = 18, top = 2;
    const axisY = top + pieces.length * rowH + 14;
    const spanY = axisY + 14;
    const H = spanY + 24;
    const x = (ms) => ((ms - lo) / (hi - lo)) * W;
    const kids = [];
    for (let y = new Date(lo).getUTCFullYear(); y <= new Date(hi).getUTCFullYear(); y++) {
      for (const m of [0, 6]) {
        const ms = Date.UTC(y, m, 1);
        if (ms < lo || ms > hi) continue;
        const gx = x(ms);
        kids.push(s("line", { class: "grid", x1: gx, x2: gx, y1: 0, y2: axisY - 12 }));
        kids.push(s("text", { x: gx, y: axisY, "text-anchor": gx < 30 ? "start" : gx > W - 30 ? "end" : "middle" }, MONTHS[m] + " " + y));
      }
    }
    pieces.forEach((q, i) => {
      const y = top + i * rowH;
      const x0 = x(t(q.from)), x1 = x(t(q.to) + DAY);
      kids.push(s("rect", { class: "bar " + q.kind, x: x0, y, width: Math.max(x1 - x0, 2), height: barH, rx: 2, style: "--n:" + q.n }));
      kids.push(s("text", { class: "bar-label later", x: x0 + 6, y: y + 13, style: "--n:" + q.n }, q.label));
    });
    const periods = line.periods || [];
    const s0 = x(Math.min(...periods.map((p) => t(p.start))));
    const s1 = x(Math.max(...periods.map((p) => t(p.end) + DAY)));
    kids.push(s("g", { class: "later", style: "--n:" + (n + 1) },
      s("line", { class: "span", x1: s0, x2: s1, y1: spanY, y2: spanY }),
      s("line", { class: "span", x1: s0, x2: s0, y1: spanY - 5, y2: spanY + 5 }),
      s("line", { class: "span", x1: s1, x2: s1, y1: spanY - 5, y2: spanY + 5 }),
      s("text", { class: "span-label", x: (s0 + s1) / 2, y: spanY + 18, "text-anchor": "middle" }, "the twelve months")));
    return s("svg", {
      class: still ? "still" : null,
      viewBox: "0 0 " + W + " " + H,
      role: "img",
      "aria-label": "The periods behind the twelve months: " + pieces.map((q) => q.label + ", " + span(q.from, q.to)).join("; ") + ".",
    }, kids);
  }

  // --------------------------------------------------------- the switchers

  function renderSwitchers() {
    for (const box of document.querySelectorAll("[data-switcher]")) {
      clear(box);
      const which = box.dataset.switcher;
      const list = which === "valued" ? D.valued : D.order;
      const current = which === "valued" ? valued : ticker;
      for (const t of list) {
        box.append(h("button", {
          class: "switch",
          type: "button",
          "aria-pressed": String(t === current),
          "data-switch": which + "-" + t,
          on: { click: () => choose(t) },
        }, companies[t].statements.short_name, " ", companies[t].upload
          ? h("span", { class: "tk keep" }, "uploaded")
          : h("span", { class: "tk" }, companies[t].statements.ticker || t)));
      }
      // On a phone the row scrolls sideways; keep the chosen company in view.
      const on = box.querySelector('[aria-pressed="true"]');
      if (on && box.scrollWidth > box.clientWidth) box.scrollLeft = Math.max(0, on.offsetLeft - 16);
    }
  }

  // --------------------------------------------------------- the statements

  // EDGAR registers some names in capitals, "CROWDSTRIKE HOLDINGS, INC.", and
  // some with a trailing slash, "WALT DISNEY CO/". Such a name is set in
  // sentence case: a word of four letters or more, or a corporate suffix, is
  // lowered after its first letter, so a short acronym such as IBM or AT&T is
  // left alone, and the company's own spelling of its short name is kept.
  function registered(st) {
    let n = st.name.replace(/\s*\/[A-Z]{0,2}$/, "");
    if (/[A-Z]/.test(n) && n === n.toUpperCase()) {
      n = n.replace(/[A-Z][A-Z.']*/g, (w) => (w.replace(/[^A-Z]/g, "").length >= 4 || /^(INC|CO|CORP|LTD)\.?$/.test(w)
        ? w.charAt(0) + w.slice(1).toLowerCase() : w));
      const short = st.short_name || "";
      if (short && n.toLowerCase().startsWith(short.toLowerCase())) n = short + n.slice(short.length);
    }
    return n;
  }

  function renderStatements() {
    const c = companies[ticker];
    const st = c.statements;
    if (!st.lines.some((l) => l.key === lineKey)) lineKey = "revenue";
    const rows = st.lines.map((l) => {
      const selected = l.key === lineKey;
      const pick = (ev) => {
        if (ev) ev.stopPropagation();
        keepFocus(() => { lineKey = l.key; renderStatements(); });
        markScrollers();
        say(l.label + ", " + (isNum(l.value) ? money(l.value) : "not reported") + (l.method ? ". " + l.method : ""));
      };
      return h("tr", {
        class: "line" + (selected ? " is-selected" : ""),
        on: { click: () => pick() },
      },
        h("th", { scope: "row" }, h("button", {
          type: "button",
          "aria-pressed": String(selected),
          "data-line": l.key,
          "aria-label": l.label + ": show where it came from",
          on: { click: pick },
        }, l.label)),
        h("td", { class: "num" }, lineFigure(l)),
        h("td", { class: "num desc" }, isNum(l.pct_of_revenue) ? pct(l.pct_of_revenue) : ""));
    });
    append(clear(byId("statement-table")), [
      h("p", { class: "sub" }, registered(st) + ", CIK " + st.cik + ". Twelve months to " + day(st.ttm_end) + ", USD millions."),
      table(["", "TTM", "% of revenue"], rows, { class: "statement" }),
      legendFor(st),
      st.warnings && st.warnings.length
        ? h("div", { class: "mt" }, cap("What the engine flagged while reading the filings"),
          notes(st.warnings.map(capital)))
        : null,
      h("details", { class: "more" },
        h("summary", null, "All " + st.provenance.length + " concepts the statements read, and their tags"),
        table(["Concept", "Tag", "Method", "Last filed"], st.provenance.map((p) =>
          h("tr", null,
            h("th", { scope: "row" }, keepHyphens(p.concept)),
            h("td", { class: "mono small" }, p.tag ? tagText(p.tag.replace(/ - /g, " " + MINUS + " ")) : "none"),
            h("td", { class: "desc small" }, p.method + (p.note ? ". " + capital(p.note) : "")),
            h("td", { class: "num small" }, p.filed ? day(p.filed) : ""))), { class: "concepts" })),
    ]);
    renderProvenance(st.lines.find((l) => l.key === lineKey), st);
  }

  function renderProvenance(l, st) {
    const box = clear(byId("provenance"));
    const name = l.label.replace(/ \(mm\)$/, "");
    box.append(h("h3", null, !isNum(l.value) ? name + ", not reported"
      : l.unit === "shares" ? name + ", " + money(l.value) + " million"
        : l.label + ", " + money(l.value)));
    if (l.key === "ebitda") {
      const ebit = st.lines.find((x) => x.key === "ebit");
      const da = st.lines.find((x) => x.key === "da");
      box.append(h("p", { class: "tag" }, isNum(l.value) ? "formed from two lines" : "not formed"));
      box.append(isNum(l.value)
        ? h("p", null, "EBITDA has no GAAP tag of its own. It is EBIT of ", lineFigure(ebit), " plus D&A of ", lineFigure(da), ".")
        : h("p", null, "EBITDA is EBIT plus D&A, and no twelve-month D&A could be built from the filings, so the line is left empty."));
      return;
    }
    if (l.source === "derived") {
      box.append(h("p", { class: "tag" }, l.tag ? tagText("us-gaap: " + l.tag.replace(/ - /g, " " + MINUS + " ")) : "formed from tagged lines"));
      box.append(h("p", null, "Formed from tagged lines: " + l.method.replace(/^derived: /, "") + "."));
      if (l.note) box.append(h("p", null, capital(l.note) + "."));
      if (l.filed) box.append(h("p", null, "Last filed on " + day(l.filed) + "."));
      return;
    }
    if (l.source === "default" && !isNum(l.value)) {
      box.append(h("p", { class: "tag" }, "not reported"));
      box.append(h("p", null, "No twelve-month figure could be built from what " + st.short_name + " tags for this line, so the statement leaves it empty and nothing downstream divides by it." + (l.note ? " " + capital(l.note) + "." : "")));
      return;
    }
    box.append(h("p", { class: "tag" }, l.tag ? tagText("us-gaap:" + l.tag) : "no tag reports this concept"));
    box.append(h("dl", null,
      h("dt", null, "How"), h("dd", null, l.method),
      l.forms ? [h("dt", null, "Read from"), h("dd", null, l.forms)] : null,
      l.filed ? [h("dt", null, "Last filed"), h("dd", null, day(l.filed))] : null));
    if (l.periods && l.periods.length) {
      const rows = [];
      for (const p of l.periods) {
        if (p.operands) {
          const [whole, part] = p.operands;
          rows.push(h("tr", null,
            h("td", null, span(p.start, p.end),
              h("small", null, "recovered: " + span(whole.start, whole.end) + " (" + whole.form + ") less " + span(part.start, part.end) + " (" + part.form + "), " + money(whole.value) + " less " + money(part.value))),
            h("td", { class: "num" }, money(p.value))));
        } else {
          rows.push(h("tr", null,
            h("td", null, span(p.start, p.end), h("small", null, p.form + " filed " + day(p.filed))),
            h("td", { class: "num" }, summed(l) ? money(p.value) : mark(money(p.value), "filing"))));
        }
      }
      if (l.periods.length > 1) {
        rows.push(h("tr", { class: "total" }, h("td", null, "Twelve months"), h("td", { class: "num" }, money(l.value))));
      }
      box.append(padNumbers(h("table", { class: "periods" }, h("tbody", null, rows)), "td.num"));
      if (l.periods.length > 1 && !foots(l.periods.map((p) => p.value), l.value, 1)) box.append(h("p", { class: "note" }, ROUNDING));
    }
    if (l.unit === "shares") {
      box.append(h("p", null, "A weighted-average share count can’t be added or subtracted across periods, so the engine combines the periods as share-days and divides by the days in the year."));
    }
    if (l.note) box.append(h("p", null, capital(l.note) + "."));
    const raw = Object.entries(l.raw_urls);
    const links = raw.map(([tag, url]) =>
      h("a", { href: url }, "Raw facts for ", raw.length > 1 ? tagText(tag) : "this tag", " on data.sec.gov"));
    links.push(h("a", { href: st.edgar_url }, registered(st) + " on EDGAR"));
    box.append(h("p", null, links.map((a, i) => [i ? ". " : "", a]), "."));
  }

  // The key sits under the table it explains and uses the company's own
  // figures, so it always matches the table and the panel beside it.
  function legendFor(st) {
    const whole = st.lines.find(asFiled);
    let fact = whole ? whole.value : null;
    for (const l of st.lines) {
      if (summed(l)) continue;
      for (const p of l.periods || []) if (fact === null && !p.operands && isNum(p.value)) fact = p.value;
    }
    const worked = st.lines.find((l) => isNum(l.value) && !asFiled(l));
    return h("p", { class: "legend" },
      isNum(fact) ? h("span", null, mark(money(fact), "filing"), " as filed, a tagged fact") : null,
      worked ? h("span", null, money(worked.value), " worked out from filed facts") : null,
      h("span", null, mark("not reported", "default"), " where no twelve months can be built"));
  }

  // ---------------------------------------------------------- the charts

  // A horizontal bar square at its baseline and rounded at its data end.
  function hbar(x0, x1, y, hgt, r, attrs) {
    const w = Math.max(x1 - x0, 1);
    const k = Math.min(r, w / 2, hgt / 2);
    const d = "M" + x0 + " " + y + "H" + (x0 + w - k) +
      "A" + k + " " + k + " 0 0 1 " + (x0 + w) + " " + (y + k) +
      "V" + (y + hgt - k) +
      "A" + k + " " + k + " 0 0 1 " + (x0 + w - k) + " " + (y + hgt) +
      "H" + x0 + "Z";
    return s("path", Object.assign({ d }, attrs));
  }

  function niceStep(range, target) {
    const raw = range / target;
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const n = raw / pow;
    return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * pow;
  }

  function football(fb, opts = {}) {
    const rows = fb.rows.filter((r) => isNum(r.low) && isNum(r.high));
    const W = opts.width || 760, rowH = 40, top = 32, right = 56, barH = 16;
    const shortLabel = (l) => narrow(W) ? l.replace("52-week trading range", "52-week range").replace("Comps: ", "").replace("DCF: Gordon growth", "DCF, Gordon").replace("DCF: exit multiple", "DCF, exit") : l;
    const left = labelRoom(rows.map((r) => shortLabel(r.label)), W);
    const H = top + rows.length * rowH + 30;
    const vals = rows.flatMap((r) => [r.low, r.high]).concat([fb.price]).filter(isNum);
    const hi = Math.max(...vals) * 1.08;
    const x = (v) => left + (v / hi) * (W - left - right);
    const step = niceStep(hi, narrow(W) ? 3 : 6);
    const kids = [];
    for (let t = 0; t <= hi; t += step) {
      kids.push(s("line", { class: "grid", x1: x(t), x2: x(t), y1: top - 4, y2: H - 26 }));
      kids.push(s("text", { x: x(t), y: H - 8, "text-anchor": "middle" }, "$" + nf(0).format(t)));
    }
    const items = [];
    rows.forEach((r, i) => {
      const y = top + i * rowH;
      const kind = /^52-week/.test(r.label) ? "range" : /^Comps/.test(r.label) ? "comps" : "dcf";
      const fill = kind === "range" ? "var(--range)" : kind === "comps" ? "var(--mid)" : "var(--blue)";
      const w = Math.max(x(r.high) - x(r.low), 4);
      const bar = s("rect", { x: x(r.low), y: y + (rowH - barH) / 2, width: w, height: barH, rx: 4, fill });
      const g = s("g", { class: "row" },
        s("rect", { class: "row-band", x: 0, y: y + 2, width: W, height: rowH - 4, rx: 2 }),
        s("text", { x: left - 12, y: y + rowH / 2 + 4, "text-anchor": "end" }, shortLabel(r.label)),
        bar);
      const mid = y + rowH / 2 + 4;
      if (x(r.low) - left < 50) {
        // Too close to the row label for a value on its left: both go on the right.
        g.append(s("text", { class: "val halo", x: x(r.low) + w + 6, y: mid }, dollars(r.low, 0) + " to " + dollars(r.high, 0)));
      } else {
        g.append(s("text", { class: "val halo", x: x(r.low) - 6, y: mid, "text-anchor": "end" }, dollars(r.low, 0)));
        g.append(s("text", { class: "val halo", x: x(r.low) + w + 6, y: mid }, dollars(r.high, 0)));
      }
      const point = opts.point && opts.point.label === r.label && isNum(opts.point.value) ? opts.point.value : null;
      if (point !== null) {
        const by = y + (rowH - barH) / 2;
        const at = x(Math.max(point, 0));
        g.append(s("line", { class: "point", x1: at, x2: at, y1: by - 4, y2: by + barH + 4 }));
      }
      kids.push(g);
      items.push({
        el: g,
        lines: [dollars(r.low) + " to " + dollars(r.high), r.label + (point !== null ? ", headline " + dollars(point) : "")],
        anchor: () => bar.getBoundingClientRect(),
      });
    });
    const px = x(fb.price), flip = px > W - 140;
    kids.push(s("line", { x1: px, x2: px, y1: top - 12, y2: H - 26, stroke: "var(--price)", "stroke-width": 2 }));
    const priceLabel = opts.priceLabel || "Close";
    kids.push(s("text", { class: "strong halo", x: flip ? px - 6 : px + 6, y: top - 16, "text-anchor": flip ? "end" : "start" }, priceLabel + " " + dollars(fb.price)));
    const svg = s("svg", { viewBox: "0 0 " + W + " " + H }, kids);
    rover(svg, "football", items, "Value per share by method against the " + priceLabel.toLowerCase() + " of " + dollars(fb.price) + ": " +
      rows.map((r) => r.label + ", " + dollars(r.low) + " to " + dollars(r.high)).join("; ") + ".");
    return svg;
  }

  // A grid of values, shaded from its own lowest to its highest cell in one
  // hue, with the base case outlined. ``diverging`` shades around zero instead:
  // blue above, orange below, nothing at zero. The row variable is named in
  // the corner and the column variable once, over the columns it spans.
  function heat(grid, opts) {
    const flat = grid.values.flat().filter(isNum);
    const min = Math.min(...flat), max = Math.max(...flat);
    const base = opts.base || (opts.markBase ? [Math.floor(grid.index.length / 2), Math.floor(grid.columns.length / 2)] : null);
    const tint = (v) => {
      if (opts.diverging) {
        const m = Math.max(Math.abs(min), Math.abs(max)) || 1;
        const a = Math.round(Math.min(Math.abs(v) / m, 1) * 46);
        return "color-mix(in srgb, " + (v < 0 ? "var(--orange)" : "var(--blue)") + " " + a + "%, transparent)";
      }
      const a = max > min ? Math.round(8 + ((v - min) / (max - min)) * 42) : 20;
      return "color-mix(in srgb, var(--blue) " + a + "%, transparent)";
    };
    const shade = (v) => isNum(v) ? "background: " + tint(v) : null;
    // The key runs across the values the grid holds, in the cells' own
    // colours: one hue from low to high, or two either side of zero.
    const stops = opts.diverging && min < 0 && max > 0
      ? [tint(min) + " 0%", "transparent " + Math.round((-min / (max - min)) * 100) + "%", tint(max) + " 100%"]
      : [tint(min) + " 0%", tint(max) + " 100%"];
    const key = h("p", { class: "scale-key", "aria-hidden": "true" },
      h("span", null, opts.format(min)),
      h("span", { class: "scale-bar", style: "background: linear-gradient(to right, " + stops.join(", ") + ")" },
        opts.diverging && min < 0 && max > 0
          ? h("span", { class: "scale-zero", style: "left: " + Math.round((-min / (max - min)) * 100) + "%" })
          : null),
      h("span", null, opts.format(max)),
      opts.diverging ? h("span", { class: "scale-words" }, max <= 0 ? "all dilutive" : min >= 0 ? "all accretive" : "dilutive to accretive") : null);
    const across = opts.across
      ? h("tr", null, h("td", { class: "corner" }), h("th", { scope: "colgroup", colspan: String(grid.columns.length), class: "across" }, opts.across))
      : null;
    const head = h("tr", null, h("th", { scope: "col" }, opts.corner || ""), (opts.heads || grid.columns).map((c) => h("th", { scope: "col" }, c)));
    const body = grid.index.map((r, i) => h("tr", null,
      h("th", { scope: "row" }, r),
      grid.values[i].map((v, j) => h("td", {
        style: shade(v),
        class: base && i === base[0] && j === base[1] ? "base" : null,
      }, opts.format(v)))));
    return h("div", { class: "heat-grid" },
      h("div", { class: "scroll" }, h("table", { class: "heat" }, h("thead", null, across, head), h("tbody", null, body))),
      key);
  }

  // The note under a DCF grid names the base case its outline marks.
  function baseCase(grid, what) {
    const i = Math.floor(grid.index.length / 2), k = Math.floor(grid.columns.length / 2);
    return "The base case is outlined: a WACC of " + grid.index[i] + " and " + what + " of " + grid.columns[k] + ".";
  }

  function bars(items, opts) {
    const W = opts.width || 560, rowH = 32, right = 56, top = 4, barH = 14;
    const left = labelRoom(items.map((d) => d.label), W);
    const plotBottom = top + items.length * rowH;
    const H = plotBottom + (opts.ref ? 30 : 8);
    const max = opts.max || Math.max(...items.map((d) => d.value));
    const x = (v) => left + (v / max) * (W - left - right);
    const kids = [];
    const rows = [];
    items.forEach((d, i) => {
      const y = top + i * rowH;
      const bar = hbar(left, x(d.value), y + (rowH - barH) / 2, barH, 4, { fill: d.color || "var(--grey)" });
      const g = s("g", { class: "row" },
        s("rect", { class: "row-band", x: 0, y: y + 2, width: W, height: rowH - 4, rx: 2 }),
        s("text", { class: d.strong ? "strong" : null, x: left - 10, y: y + rowH / 2 + 4, "text-anchor": "end" }, d.label),
        bar,
        s("text", { class: "val" + (d.strong ? " strong" : ""), x: x(d.value) + 6, y: y + rowH / 2 + 4 }, fixed(d.value, 3)));
      kids.push(g);
      rows.push({ el: g, lines: [fixed(d.value, 3), d.label], anchor: () => bar.getBoundingClientRect() });
    });
    kids.push(s("line", { class: "axis", x1: left, x2: left, y1: top, y2: plotBottom }));
    if (opts.ref) {
      const rx = x(opts.ref.value);
      kids.push(s("line", { class: "ref", x1: rx, x2: rx, y1: top, y2: plotBottom + 4 }));
      kids.push(s("text", { x: rx - 4, y: H - 8, "text-anchor": "start" }, opts.ref.label + ", " + fixed(opts.ref.value, 3)));
    }
    const svg = s("svg", { viewBox: "0 0 " + W + " " + H }, kids);
    rover(svg, opts.name, rows, opts.label + ": " + items.map((d) => d.label + " " + fixed(d.value, 3)).join("; ") +
      (opts.ref ? "; " + opts.ref.label + " " + fixed(opts.ref.value, 3) : "") + ".");
    return svg;
  }

  // ------------------------------------------------------- the valuation

  function renderValuation() {
    const c = companies[valued];
    const box = clear(byId("valuation-body"));
    const dcf = c.dcf || {};
    const comps = c.comps;
    const ps = dcf.per_share || {};
    const name = c.statements.short_name;
    const formed = !dcf.refused && isNum(ps[dcf.headline]);
    const upload = !!c.upload;
    const pointLabel = { gordon: "DCF: Gordon growth", exit_multiple: "DCF: exit multiple" }[dcf.headline];
    const pointed = formed && c.football && c.football.rows.some((r) => r.label === pointLabel);
    const how = [
      comps ? "the comps apply the peers’ 25th to 75th percentile multiples" : null,
      c.football && c.football.rows.some((r) => /^DCF/.test(r.label))
        ? "each DCF bar spans its sensitivity grid" + (pointed ? ", with the headline value marked" : "")
        : null,
    ].filter(Boolean).join(", and ");
    const drawn = c.football && c.football.rows.some((r) => isNum(r.low) && isNum(r.high));
    const stopped = drawn && c.football.rows.some((r) => r.low === 0);
    box.append(h("div", { class: "block" }, chart({
      title: formed
        ? dcfPuts(name, ps[dcf.headline]) + ", against " +
          (upload ? "the " + cash(c.price.close) + " you entered." : "a close of " + cash(c.price.close) + ".")
        : "No DCF could be formed for " + name + (upload ? "." : ", which closed at " + cash(c.price.close) + "."),
      sub: "Value per share by method, in dollars, on the twelve months to " + day(c.statements.ttm_end) + "." +
        (how ? " " + capital(how) + "." : "") +
        (stopped ? " A bar stops at zero, since a share is worth nothing at worst." : ""),
      svg: drawn ? football(c.football, {
        width: widthOf("valuation-body"),
        priceLabel: upload ? "Price" : "Close",
        point: pointed ? { label: pointLabel, value: ps[dcf.headline] } : null,
      }) : null,
      source: upload
        ? "techval, on the companyfacts file you uploaded and the price you entered."
        : "techval, on SEC filings and the " + day(c.price.date) + " close, as recorded on " + day(D.meta.as_of) + ".",
    })));

    if (dcf.refused) {
      box.append(h("p", { class: "sub block" }, "The DCF could not be formed: " + dcf.refused));
    } else if (dcf.projection) {
      const P = dcf.projection;
      const pctRows = new Set(["Growth", "EBIT margin"]);
      const shown = ["Revenue", "Growth", "EBIT", "EBIT margin", "NOPAT", "D&A", "Capex", "Change in NWC", "FCFF", "Discount factor", "PV"];
      // Free cash flow is NOPAT plus D&A less capex and the working capital
      // build, so the rows above it are signed as printed, not added: it is set
      // in bold, without the subtotal rule that would say they foot.
      // The money rows share one precision, so each year's figures line up
      // down its column: whole millions once revenue runs to a billion.
      const moneyRows = shown.filter((r) => P.index.includes(r) && !pctRows.has(r) && r !== "Discount factor");
      const largest = Math.max(0, ...moneyRows.flatMap((r) => P.values[P.index.indexOf(r)]).filter(isNum).map(Math.abs));
      const dp = largest >= 1000 ? 0 : 1;
      const rows = shown.filter((r) => P.index.includes(r)).map((r) => {
        const vals = P.values[P.index.indexOf(r)];
        return h("tr", { class: r === "FCFF" ? "key" : null },
          h("th", { scope: "row" }, r),
          vals.map((v) => h("td", { class: "num" }, pctRows.has(r) ? pct(v) : r === "Discount factor" ? fixed(v, 3) : money(v, dp))));
      });
      const ev = dcf.enterprise_value, eq = dcf.equity_value;
      const methods = [["gordon", "Gordon growth"], ["exit_multiple", "Exit multiple"], ["value_driver", "Value driver"]].filter(([k]) => isNum(ps[k]));
      const summary = methods.map(([k, label]) => h("tr", { class: dcf.headline === k ? "key" : null },
        h("th", { scope: "row" }, label + (dcf.headline === k ? ", the headline" : "")),
        h("td", { class: "num" }, money(ev[k], 0)),
        h("td", { class: "num" }, money(eq[k], 0)),
        h("td", { class: "num" }, dollars(ps[k]))));
      box.append(h("div", { class: "grid-2 block" },
        h("div", { class: "stack" },
          h("div", null, cap("Five-year projection", "USD millions"), table(["", ...P.columns], rows)),
          h("div", null, cap("Terminal values on the same cash flows", "USD millions"),
            table(["", "Enterprise value", "Equity value", "Per share"], summary),
            isNum(ps.exit_multiple) ? null : h("p", { class: "note" }, comps
              ? "No exit-multiple value: none of the peers has an EV/EBITDA the comps can use, so the engine leaves that method out."
              : "No exit-multiple value: an upload has no peers to take an EV/EBITDA multiple from, so the engine leaves that method out.")),
          assumptionsTable()),
        h("div", { class: "stack" },
          c.sensitivity && c.sensitivity.growth
            ? h("div", null, cap("Price per share as the WACC and terminal growth move", "dollars"),
              heat(c.sensitivity.growth, { corner: "WACC", across: "Terminal growth", format: (v) => fixed(v, 1), markBase: true }),
              h("p", { class: "note" }, baseCase(c.sensitivity.growth, "terminal growth")))
            : null,
          c.sensitivity && c.sensitivity.exit
            ? h("div", null, cap("Price per share as the WACC and exit multiple move", "dollars"),
              heat(c.sensitivity.exit, { corner: "WACC", across: "Exit multiple", format: (v) => fixed(v, 1), markBase: true }),
              h("p", { class: "note" }, baseCase(c.sensitivity.exit, "an exit multiple")))
            : null,
          h("div", null, cap("What the DCF checked"), notes((dcf.checks || []).slice(0, 4))))));
    }

    // The bridge adds from the equity value down to the enterprise value; the
    // equity value itself is a price times a count, so it is bold, not ruled.
    const B = c.bridge.rows;
    const iEq = B.findIndex(([l]) => /^Equity value/.test(l)), iEv = B.findIndex(([l]) => /^Enterprise value/.test(l));
    const bridgeAdds = iEq < 0 || iEv < 0 || foots(B.slice(iEq, iEv).map(([, v]) => v), B[iEv][1], 1);
    const bridgeRows = B.map(([label, v]) => h("tr", { class: /^Enterprise value/.test(label) ? "total" : /^Equity value/.test(label) ? "key" : null },
      h("th", { scope: "row" }, label.replace(/^- /, MINUS + " ")),
      h("td", { class: "num" }, label === "Share price" ? dollars(v) : money(v))));
    // The cost of capital is built up, not added up: its results are bold.
    // Its working is set with true signs: the engine's spaced " x " is always a
    // product and " - " a difference, while a multiple such as 1.4x has no space.
    // A short bracket, "(1 − 24.0%)", holds together on a narrow line rather
    // than leave its sign at the end of one line and its figure on the next.
    const working = (text) => text.replace(/ x /g, " × ").replace(/ - /g, " " + MINUS + " ")
      .replace(/\([^()]{1,12}\)/g, (group) => group.replace(/ /g, "\u00a0"));
    const waccRows = c.wacc.rows.map((r) => h("tr", { class: r.label === "WACC" || r.label === "Cost of equity" ? "key" : null },
      h("th", { scope: "row" }, r.label),
      h("td", { class: "num" }, r.kind === "rate" ? pct(r.value, 2) : r.kind === "weight" ? pct(r.value, 1) : r.kind === "beta" ? fixed(r.value, 3) : r.kind === "ratio" ? fixed(r.value, 2) : money(r.value, 0)),
      h("td", { class: "desc small" }, keyed(working(r.source), true))));
    box.append(h("div", { class: "grid-2 block" },
      h("div", null, cap("Enterprise value bridge", "USD millions"), table(["", ""], bridgeRows),
        h("p", { class: "note" }, "Convention: " + c.bridge.convention + "." + (bridgeAdds ? "" : " " + ROUNDING))),
      h("div", null, cap("Cost of capital"), table(["Input", "Value", "Source"], waccRows))));

    if (comps) {
      const T = comps.table;
      const fmtCol = (col, v) => /growth|margin/i.test(col) ? pct(v) : /^EV\/|^P\/E/.test(col) ? mult(v) : col === "Price" ? fixed(v, 2) : money(v, 0);
      const cols = ["Price", "Market cap", "EV", "Revenue", "Rev growth", "Gross margin", "EV/Revenue", "EV/Gross Profit", "EV/EBITDA", "EV/EBIT", "P/E"].filter((x) => T.columns.includes(x));
      const rows = T.index.map((t, i) => h("tr", null, h("th", { scope: "row" }, t),
        cols.map((col) => {
          const v = T.values[i][T.columns.indexOf(col)];
          return h("td", { class: "num" + (isNum(v) ? "" : " nm") }, fmtCol(col, v));
        })));
      const I = comps.implied;
      const implied = I.index.map((m, i) => h("tr", null, h("th", { scope: "row" }, m),
        ["Peer p25", "Peer p75", "Implied price low", "Implied price high"].map((col) => {
          const v = I.values[i][I.columns.indexOf(col)];
          return h("td", { class: "num" }, /^Peer/.test(col) ? mult(v) : dollars(v));
        })));
      box.append(h("div", { class: "block" },
        cap("Trading comparables", "USD millions, prices in dollars"),
        h("p", { class: "sub" }, "A multiple that can’t be formed, because EBITDA is a rounding error or a P/E runs into the hundreds, prints as NM and stays out of the peer percentiles. The reasons are listed under the tables."),
        table(["", ...cols], rows, { class: "wide" }),
        h("div", { class: "mt" }, cap("What the peers’ multiples imply", "dollars per share"),
          table(["", "Peer p25", "Peer p75", "Price low", "Price high"], implied, { class: "fit" }))));
    }

    // The notes that close the section, kept together as one list of extras.
    box.append(h("div", { class: "more-group" },
      comps ? h("details", { class: "more" }, h("summary", null, "What the comps flagged"), flagsByPeer(comps.flags)) : null,
      h("details", { class: "more" },
        h("summary", null, "Everything the engine noted while valuing " + name),
        notes([...(c.statements.warnings || []), ...(dcf.checks || []), ...(dcf.notes || []), ...c.bridge.notes, ...c.wacc.notes, ...(comps ? comps.notes : [])]))));
  }

  function assumptionsTable() {
    const A = D.dcf_assumptions;
    const rows = [
      ["Revenue growth", pct(A.revenue_growth_start, 0) + " in year 1, fading to " + pct(A.revenue_growth_terminal, 0) + " in year " + A.projection_years],
      ["EBIT margin", "today’s, rising to " + pct(A.ebit_margin_terminal, 0)],
      ["Capex and D&A", pct(A.capex_pct_revenue, 1) + " and " + pct(A.da_pct_revenue, 1) + " of revenue"],
      ["Working capital", pct(A.nwc_pct_revenue, 0) + " of revenue"],
      ["Stock compensation", A.sbc_treatment === "expense" ? "charged as the expense it is" : "added back"],
      ["Terminal growth", pct(A.terminal_growth, 1)],
      ["Equity risk premium", pct(A.equity_risk_premium, 1)],
    ];
    return h("div", null,
      cap("The assumptions, the same for every company valued here"),
      h("p", { class: "sub" }, "The engine’s defaults, written for a growth software company. Each is one line in the assumptions file, so a different view is a one-line change."),
      table(["", ""], rows.map(([a, b]) => h("tr", null, h("th", { scope: "row" }, a), h("td", { class: "desc" }, b)))));
  }

  // ------------------------------------------------------- sum of the parts

  function renderSotp() {
    const S = D.sotp;
    const box = clear(byId("sotp-body"));
    const who = (companies[S.ticker] && companies[S.ticker].statements.short_name) || S.name;
    box.append(h("div", { class: "section-head" },
      h("h2", { id: "sotp-title" }, who + " is three businesses"),
      h("p", null, who + " reports three segments with very different economics, and one multiple on the blended margin prices a theme park like a streaming service. The sum of the parts values each segment on its own multiple, read from the segment axis of the filing’s XBRL, then takes off the corporate cost and walks down to a price per share."),
      h("p", null, "The multiples are typed into a plan, each with the sentence that justifies it; the engine has no default multiple, and these are illustrative. The run uses the filings known on " + day(S.as_of) + ", the day after the fiscal 2025 ", h("span", { class: "nobr" }, "10-K"), ", so the segments and the trailing twelve months cover the same year.")));

    const gap = isNum(S.gap.per_share_gap) ? S.gap.per_share_gap : S.per_share - S.price;
    box.append(h("p", { class: "finding" }, "Valued in parts, " + who + " comes to " + cash(S.per_share) + " a share, " +
      cash(Math.abs(gap)) + (gap < 0 ? " below" : " above") + " its close of " + cash(S.price) + " on " + day(S.as_of) + "."));

    const total = S.reported.reduce((a, r) => a + (r.revenue || 0), 0);
    const econ = S.reported.map((r) => h("tr", null, h("th", { scope: "row" }, r.name),
      h("td", { class: "num" }, mark(money(r.revenue, 0), "filing")),
      h("td", { class: "num" }, mark(money(r.operating_income, 0), "filing")),
      h("td", { class: "num" }, pct(r.margin)),
      h("td", { class: "num" }, pct(r.revenue / total))));
    const walk = new Map(S.walk);
    const discount = walk.get("Conglomerate discount");
    const hasDiscount = isNum(discount) && Math.abs(discount) >= 0.5;
    const evParts = walk.get("Enterprise value, sum of the parts");
    const parts = S.parts.map((p) => h("tr", null, h("th", { scope: "row" }, p.name),
      h("td", { class: "num" }, money(p.metric_value, 0)),
      h("td", { class: "num" }, mult(p.multiple)),
      h("td", { class: "num" }, money(p.enterprise_value, 0)),
      h("td", { class: "desc small" }, p.source)));
    parts.push(h("tr", null, h("th", { scope: "row" }, "Corporate cost"),
      h("td", { class: "num" }, money(-S.corporate.cost, 0)),
      h("td", { class: "num" }, mult(S.corporate.multiple)),
      h("td", { class: "num" }, money(S.corporate.value, 0)),
      h("td", { class: "desc small" }, S.corporate.source)));
    if (hasDiscount) {
      parts.push(h("tr", null, h("th", { scope: "row" }, "Conglomerate discount"), h("td"), h("td"),
        h("td", { class: "num" }, money(discount, 0)), h("td")));
    }
    const partsAdd = isNum(evParts) && foots([...S.parts.map((p) => p.enterprise_value), S.corporate.value, hasDiscount ? discount : 0], evParts, 0);
    if (isNum(evParts)) {
      parts.push(h("tr", { class: "total" }, h("th", { scope: "row" }, "Enterprise value"),
        h("td"), h("td"), h("td", { class: "num" }, money(evParts, 0)), h("td")));
    }

    const exp = S.reported.find((r) => r.name === "Experiences"), ent = S.reported.find((r) => r.name === "Entertainment");
    box.append(h("div", { class: "grid-2 block" },
      h("div", null, cap("Fiscal 2025 segments", "USD millions"),
        table(["", "Revenue", "Operating income", "Margin", "Share of revenue"], econ),
        exp && ent ? h("p", { class: "note" }, "Experiences earns " + pct(exp.margin) + " on its revenue and Entertainment " + pct(ent.margin) + "; no single multiple describes both.") : null),
      chart({
        title: "Corporate cost" + (hasDiscount ? ", a conglomerate discount" : "") + " and net debt" +
          (walk.get("Long-term investments") ? ", less investments," : "") + " take " + billions(walk.get("Gross value of the parts")) +
          " of parts down to " + billions(walk.get("Equity value")) + " of equity",
        sub: "From each part’s value to the equity, USD millions. Over the diluted share count the equity is " + cash(S.per_share) + " a share.",
        svg: waterfall(S, walk, hasDiscount ? discount : 0, widthOf("sotp-body", "half")),
        source: ["techval, on " + who + "’s filings known on " + day(S.as_of) + " and the plan in ",
          h("a", { href: D.meta.repository + "/blob/main/examples/dis_sotp_plan.yaml" }, h("code", null, "examples/dis_sotp_plan.yaml")), "."],
      })));
    box.append(h("div", { class: "block" }, cap("Each part on its own multiple", "USD millions"),
      table(["", "EBITDA", "Multiple", "Enterprise value", "Where the multiple came from"], parts),
      partsAdd ? null : h("p", { class: "note" }, ROUNDING)));
    box.append(h("details", { class: "more" }, h("summary", null, "What the sum of the parts checked"), notes([...S.checks, ...S.flags, ...S.notes])));
  }

  function waterfall(S, walk, discount, W = 520) {
    const steps = [
      ...S.parts.map((p) => ({ label: p.name, value: p.enterprise_value, kind: "part" })),
      { label: "Corporate cost", value: S.corporate.value, kind: "less" },
      discount ? { label: "Conglomerate discount", value: discount, kind: "less" } : null,
      { label: "Enterprise value", value: walk.get("Enterprise value, sum of the parts"), kind: "total" },
      { label: "Net debt and other claims", value: walk.get("Net debt and other claims"), kind: "less" },
      walk.get("Long-term investments") ? { label: "Long-term investments", value: walk.get("Long-term investments"), kind: "part" } : null,
      { label: "Equity value", value: walk.get("Equity value"), kind: "total" },
    ].filter(Boolean);
    const rowH = 34, right = 64, top = 2, barH = 16;
    const left = labelRoom(steps.map((d) => d.label), W);
    const H = top + steps.length * rowH + 4;
    const max = Math.max(...steps.map((d) => d.kind === "total" ? d.value : 0), walk.get("Gross value of the parts"));
    const x = (v) => left + (v / max) * (W - left - right);
    let run = 0;
    const kids = [];
    const links = [s("line", { class: "axis", x1: x(0), x2: x(0), y1: top, y2: H - 4 })];
    const items = [];
    let below = null;
    steps.forEach((d, i) => {
      const y = top + i * rowH;
      const by = y + (rowH - barH) / 2;
      // Each bar starts where the last one ended; a hairline shows the hand-off.
      if (below !== null) links.push(s("line", { class: "step-link", x1: x(run), x2: x(run), y1: below, y2: by }));
      let a, b;
      if (d.kind === "total") { a = 0; b = d.value; run = d.value; }
      else { a = run; b = run + d.value; run = b; }
      below = by + barH;
      const lo = Math.min(a, b), hi = Math.max(a, b);
      const fill = d.kind === "total" ? "var(--ink)" : d.kind === "less" ? "var(--orange)" : "var(--blue)";
      const bar = d.kind === "total"
        ? hbar(x(lo), x(hi), by, barH, 4, { fill })
        : s("rect", { x: x(lo), y: by, width: Math.max(x(hi) - x(lo), 2), height: barH, rx: 3, fill });
      const g = s("g", { class: "row" },
        s("rect", { class: "row-band", x: 0, y: y + 1, width: W, height: rowH - 2, rx: 2 }),
        s("text", { class: d.kind === "total" ? "strong" : null, x: left - 10, y: y + rowH / 2 + 4, "text-anchor": "end" }, d.label),
        bar,
        s("text", { class: "val halo", x: x(hi) + 6, y: y + rowH / 2 + 4 }, money(d.value, 0)));
      kids.push(g);
      items.push({ el: g, lines: [money(d.value, 0) + " million", d.label], anchor: () => bar.getBoundingClientRect() });
    });
    const svg = s("svg", { viewBox: "0 0 " + W + " " + H }, kids, links);
    rover(svg, "waterfall", items, "From the parts to the equity, USD millions: " + steps.map((d) => d.label + " " + money(d.value, 0)).join("; ") + ".");
    return svg;
  }

  // --------------------------------------------------------------- merger

  function renderMerger() {
    const M = D.merger;
    const box = clear(byId("merger-body"));
    const C = new Map(M.consideration), A = new Map(M.accretion);
    const acq = M.acquirer, tgt = M.target;
    const cashMix = C.get("Mix: cash"), stockMix = C.get("Mix: stock");
    const debt = C.get("New debt raised") || 0, onHand = C.get("Balance sheet cash used") || 0;
    const funding = debt > 0 && onHand > 0 ? " in cash, from new debt and its own balance sheet,"
      : debt > 0 ? " in cash raised as new debt" : " in cash from its balance sheet";
    const terms = cashMix > 0
      ? ", " + pct(cashMix, 0) + funding + (stockMix > 0 ? " and " + pct(stockMix, 0) + " in its own stock" : "")
      : ", all in its own stock";
    box.append(h("div", { class: "section-head" },
      h("h2", { id: "merger-title" }, "If " + acq.name + " bought " + tgt.name),
      h("p", null, "The merger model runs on the same statements. In this example " + acq.ticker + " pays a " + pct(C.get("Premium to unaffected price"), 0) + " premium for " + tgt.ticker + terms + ". The figures are for year one, on trailing results, before any synergies.")));

    const before = A.get("Acquirer standalone EPS"), after = A.get("Pro forma EPS");
    const eps = (v) => v < 0 ? "a loss of " + cash(-v) : cash(v);
    const offer = "Paying " + cash(C.get("Offer price per share")) + " a share for " + tgt.name;
    box.append(h("p", { class: "finding" },
      isNum(before) && isNum(after)
        ? offer + (after < before ? " cuts " : " lifts ") + acq.name + "’s year-one EPS from " + eps(before) + " to " + eps(after) + ". "
        : offer + " changes " + acq.name + "’s year-one EPS by " + cash(A.get("Accretion / (dilution), $"), 3) + ". ",
      isNum(M.breakeven_synergies) && M.breakeven_synergies > 0
        ? "Breaking even would take " + cash(M.breakeven_synergies, 0) + " million a year of pre-tax synergies."
        : null));

    // Pro forma net income adds up the rows above it; the per-share lines
    // below are divisions, so the accretion is bold rather than ruled.
    const iPf = M.accretion.findIndex(([l]) => /^Pro forma net income/.test(l));
    const accAdds = iPf < 0 || foots(M.accretion.slice(0, iPf).map(([, v]) => v), M.accretion[iPf][1], 1);
    const accRows = M.accretion.map(([label, v]) => h("tr", { class: /^Accretion/.test(label) ? "key" : /^Pro forma net income/.test(label) ? "subtotal" : null },
      h("th", { scope: "row" }, label.replace(/^- /, MINUS + " ")),
      h("td", { class: "num" }, /EPS|Accretion/.test(label) ? dollars(v, 3) : money(v, 1))));
    const sideSum = (side) => M.sources_uses.filter(([s]) => s === side).map(([, , v]) => v);
    const totals = M.sources_uses.filter(([s]) => s === "Total").map(([, , v]) => v);
    const suAdds = totals.length !== 2 || (foots(sideSum("Use"), totals[0], 0) && foots(sideSum("Source"), totals[1], 0));
    // Uses and sources are two groups, each headed once and closed by its
    // total, rather than a column that says "Use" or "Source" on every row.
    const su = [];
    let side = null;
    for (const [kind, label, v] of M.sources_uses) {
      if (kind !== "Total" && kind !== side) {
        side = kind;
        su.push(h("tr", { class: "group" }, h("th", { scope: "rowgroup", colspan: "2" }, kind === "Use" ? "Uses" : "Sources")));
      }
      su.push(h("tr", { class: kind === "Total" ? "total" : null }, h("th", { scope: "row" }, label), h("td", { class: "num" }, money(v, 0))));
    }

    // The deal as modelled, found in the grid by its labels.
    const S = M.sensitivity;
    const bi = S.index.indexOf(nf(1).format(C.get("Premium to unaffected price") * 100) + "%");
    const bj = S.columns.indexOf(nf(0).format(stockMix * 100) + "% stock");
    const base = bi >= 0 && bj >= 0 ? [bi, bj] : null;
    const interest = -A.get("- After-tax interest on new debt"), income = A.get(acq.ticker + " net income (standalone)");
    const row = base ? S.values[base[0]] : null;
    const stockCheaper = row && isNum(row[0]) && isNum(row[row.length - 1]) && row[row.length - 1] > row[0];
    const why = isNum(interest) && interest > 0 && isNum(income) && stockCheaper
      ? " Debt is the dearer currency here: the after-tax interest on the new debt is " + cash(interest, 0) + " million a year, against " +
        (income >= 0 ? acq.ticker + "’s " + cash(income, 0) + " million of net income" : "a net loss of " + cash(-income, 0) + " million at " + acq.ticker) +
        ", so paying in stock dilutes far less."
      : "";
    box.append(h("div", { class: "grid-2 block" },
      h("div", null, cap("Year-one accretion", "USD millions, per share in dollars"), table(["", ""], accRows),
        accAdds ? null : h("p", { class: "note" }, ROUNDING)),
      h("div", null, cap(S.label.replace(/, cents per share$/, ""), "cents per share, by premium and the share paid in stock"),
        heat(S, { corner: "Premium", across: "Share paid in stock", heads: S.columns.map((c) => c.replace(/ stock$/, "")), diverging: true, format: (v) => fixed(v, 1), base }),
        h("p", { class: "note" }, "Orange cells dilute earnings and blue ones would add to them" + (base ? "; the deal as modelled is outlined" : "") + "." + why))));
    const contrib = M.contribution.map((r) => h("tr", null, h("th", { scope: "row" }, r.metric),
      h("td", { class: "num" }, money(r.acquirer, 0)), h("td", { class: "num" }, pct(r.acquirer_pct)),
      h("td", { class: "num" }, money(r.target, 0)), h("td", { class: "num" }, pct(r.target_pct))));
    box.append(h("div", { class: "grid-2 block" },
      h("div", null, cap("Sources and uses", "USD millions"), table(["", ""], su), suAdds ? null : h("p", { class: "note" }, ROUNDING)),
      h("div", null, cap("Contribution against ownership", "USD millions"), table(["", acq.ticker, "% of total", tgt.ticker, "% of total"], contrib),
        h("p", { class: "note" }, tgt.ticker + "’s holders end up with " + pct(M.ownership.target) + " of the combined shares for " + pct(M.contribution[0].target_pct) + " of the combined " + M.contribution[0].metric.toLowerCase() + "."))));
    box.append(h("details", { class: "more" }, h("summary", null, "What the merger model checked"), notes([...M.checks, ...M.notes])));
  }

  // ----------------------------------------------------------- peer model

  let queryIndex = null;
  // The strip chart and the explorer below it show the same proxies: picking
  // a bar opens its lists, and the open proxy is marked on the strip.
  let markStrip = null;
  let openQuery = null;

  function renderPeers() {
    const E = D.encoder;
    const box = clear(byId("peers-body"));
    if (!E) return;
    const H = E.headline;
    box.append(h("div", { class: "section-head" },
      h("h2", { id: "peers-title" }, "Who are a company’s peers?"),
      h("p", null, "Every year a company’s proxy statement names the peer group its board benchmarks pay against: a dated, signed statement of whom it considers comparable. The model learns from " + E.groups + " of those groups, disclosed by " + E.filers + " companies, and ranks a universe of " + E.universe + " companies by similarity to each one: " + E.universe_from_seed + " from a technology, media and telecom seed, and " + (E.universe - E.universe_from_seed) + " more that at least three of their proxies named, which brings in the odd utility or REIT."),
      h("p", null, "Two towers, written from scratch in NumPy, embed each company: one from " + E.model.fundamentals + " point-in-time fundamentals built from its XBRL, one from the business description in its ", h("span", { class: "nobr" }, "10-K"), ". Training pulls a company toward the peers it named, with the InfoNCE loss. The score is walked forward through time over " + H.folds + " folds with a " + H.embargo_days + "-day embargo: each of the " + H.queries + " proxy statements scored, filed by " + H.companies + " companies over several years, is ranked by a model that had not seen it.")));
    box.append(h("p", { class: "finding" }, "Across the " + H.queries + " proxy statements, the model’s ten picks beat the most-named list on " +
      pct(H.win_rate, 0) + " of them, and for " + pct(H.company_win_rate, 0) + " of the " + H.companies + " companies when each company is counted once."));

    const order = [...E.methods].sort((a, b) => b.ndcg - a.ndcg);
    const short = widthOf("peers-body", "half") < 520;
    const label = short ? {
      "encoder": "Two-tower model",
      "fundamentals cosine": "Fundamentals",
      "text cosine": "Description",
      "text lsa cosine": "Description, SVD",
      "size and growth": "Size and growth",
      "popularity prior": "Most-named",
    } : {
      "encoder": "Two-tower model",
      "fundamentals cosine": "Fundamentals, cosine",
      "text cosine": "Business description, cosine",
      "text lsa cosine": "Description after SVD, cosine",
      "size and growth": "Nearest by size and growth",
      "popularity prior": "Most-named companies",
    };
    const items = order.map((m) => ({ label: label[m.method] || m.method, value: m.ndcg, color: m.method === "encoder" ? "var(--blue)" : "var(--grey)", strong: m.method === "encoder" }));
    const scored = E.queries.map((q) => ({ q, d: q.ndcg.encoder - q.ndcg["popularity prior"] })).sort((a, b) => b.d - a.d);
    const wins = scored.filter((o) => o.d > 0).length;
    box.append(h("div", { class: "block" },
      h("div", { class: "grid-2 chart-pair" },
        chart({
          title: order[0].method === "encoder" ? "The two-tower model beats every simpler method" : "How each method ranks the named peers",
          sub: "NDCG@" + E.k + " on the same " + H.queries + " proxy statements. It scores a ranking’s first " + E.k + " picks from 0, when none is a peer the proxy named, to 1, when the named peers fill the top places; a higher place counts for more. The middle rows score each input with no learning on top; the dashed line is a random order.",
          svg: bars(items, { name: "methods", label: "NDCG at 10 by method", max: 1, width: widthOf("peers-body", "half"), ref: { value: H.random, label: "random order" } }),
        }),
        chart({
          title: "The model beats the most-named list on " + wins + " of " + H.queries + " proxies",
          sub: "The model’s NDCG@" + E.k + " less the baseline’s, one bar per proxy statement, sorted. The paired mean lift is " + fixed(H.lift, 3) + ", with a standard error of " + fixed(H.standard_error, 3) + ". Pick a bar to open its lists below.",
          svg: strip(scored, E, widthOf("peers-body", "half")),
        })),
      h("p", { class: "chart-source" }, "Source: techval’s walk-forward evaluation, " + H.folds + " folds with a " + H.embargo_days + "-day embargo.")));

    box.append(explorer(E));

    const T = E.training, M = E.model;
    box.append(h("div", { class: "block" },
      h("div", { class: "grid-2 chart-pair" },
        T ? chart({
          title: "Held-out loss bottoms out at epoch " + T.best_epoch + ", and that fit is the one kept",
          sub: "InfoNCE loss by epoch for the production fit of " + M.parameters.toLocaleString("en-US") + " parameters.",
          keys: [["var(--blue)", "held-out pairs"], ["var(--grey)", "training pairs"]],
          svg: lossChart(T, widthOf("peers-body", "half")),
          note: "It trains on " + M.trained_pairs.toLocaleString("en-US") + " of the " + M.pairs_through.toLocaleString("en-US") + " pairs disclosed through " + day(M.trained_through) +
            " and holds out the most recent " + M.held_out_pairs.toLocaleString("en-US") + " to decide when to stop. The held-out loss sits lower because its batches are smaller, and InfoNCE scores each pair against everything else in its batch.",
        }) : null,
        chart({
          title: "Every hand-written gradient matches finite differences, and both planted bugs fail",
          sub: "The largest relative gap between each gradient and a central finite difference, on a log scale. The test suite holds every one under 1e" + MINUS + "6.",
          svg: gradChart(E.gradient_checks, widthOf("peers-body", "half")),
        })),
      h("p", { class: "chart-source" }, "Source: techval’s production fit and gradient checks, run when the page was built.")));

    box.append(h("div", { class: "grid-2 block" },
      h("div", null, cap("The model"), table(["", ""], [
        ["Towers", "fundamentals and business description, each " + M.hidden.join(", ") + " hidden units with tanh, then " + M.dim + " dimensions on the unit sphere"],
        ["Blend", "the two embeddings weighted " + fixed(1 - M.text_weight, 1) + " and " + fixed(M.text_weight, 1) + ", so a dot product is the weighted mean of the two cosines"],
        ["Loss", "InfoNCE with in-batch negatives, temperature " + M.temperature],
        ["Optimiser", "Adam, learning rate " + M.learning_rate + ", decoupled weight decay " + M.weight_decay + ", dropout " + M.dropout],
        ["Inputs", M.fundamentals + " fundamentals and " + M.missing_flags + " missing-data flags, and a " + M.text_dim + "-dimension SVD of the 10-K’s Item 1"],
        ["Parameters", M.parameters.toLocaleString("en-US")],
      ].map(([a, b]) => h("tr", null, h("th", { scope: "row" }, a), h("td", { class: "desc" }, b))))),
      h("div", null, cap("Where it is weak"), notes([
        ["A company that had disclosed a peer group inside its training window scores " + fixed(E.warm.ndcg, 2) + "; one that had not scores " + fixed(E.cold.ndcg, 2) + ". ",
          h("code", null, "techval peers"), " says which case a company is before it prints the list."],
        "The labels are compensation peer groups, which lean toward the filer’s labour market and size band, and the model inherits both.",
        E.named_outside_universe.toLocaleString("en-US") + " of the " + E.named_peers.toLocaleString("en-US") + " peers named in the scored proxies are outside the universe, mostly listed companies whose features or business description could not be built (" + E.outside_most_named.map((o) => o.ticker).join(", ") + ") and some acquired mid-sample. No method can rank them, which caps recall at " + pct(E.recall_ceiling) + " for all of them alike.",
        "Each company is scored once per proxy, and a company’s proxies repeat most of one peer table, so the " + H.queries + " are not independent. Counting each company once, by averaging its proxies, the model still beats the baseline for " + pct(H.company_win_rate, 0) + " of the " + H.companies + " companies, with a t-statistic of " + fixed(H.company_t, 1) + " against " + fixed(H.t, 1) + " on the proxies.",
        "Its wins don’t come from naming popular companies: the rank correlation between its orderings and the popularity order is " + fixed(E.collapse, 2) + ".",
      ]))));
  }

  function strip(scored, E, W = 560) {
    const H = 214, left = 36, right = 8, top = 26, bottom = 26;
    const diffs = scored.map((o) => o.d);
    const lo = Math.min(...diffs, -0.4), hi = Math.max(...diffs, 0.8);
    const y = (v) => top + ((hi - v) / (hi - lo)) * (H - top - bottom);
    const bw = (W - left - right) / diffs.length;
    const kids = [];
    for (const t of [-0.5, 0, 0.5, 1]) {
      if (t < lo || t > hi) continue;
      kids.push(s("line", { class: t === 0 ? "axis" : "grid", x1: left, x2: W - right, y1: y(t), y2: y(t) }));
      kids.push(s("text", { x: left - 6, y: y(t) + 4, "text-anchor": "end" }, t === 0 ? "0" : plus(t, 1)));
    }
    const marks = scored.map((o, i) => {
      const r = s("rect", { class: "bar", x: left + i * bw, y: Math.min(y(o.d), y(0)), width: Math.max(bw - 0.8, 0.6), height: Math.max(Math.abs(y(o.d) - y(0)), 1), fill: o.d > 0 ? "var(--blue)" : "var(--orange)" });
      kids.push(r);
      return r;
    });
    const wins = diffs.filter((d) => d > 0).length;
    kids.push(s("line", { class: "ref", x1: left + wins * bw, x2: left + wins * bw, y1: top, y2: H - bottom }));
    kids.push(s("text", { class: "halo", x: left + wins * bw - 6, y: H - 8, "text-anchor": "end" }, wins + " of " + diffs.length + " above zero"));
    // The proxy the explorer has open: its bar in ink, named above the plot.
    const chosen = s("g", { class: "chosen-mark" });
    kids.push(chosen);
    markStrip = (q) => {
      const i = scored.findIndex((o) => o.q === q);
      marks.forEach((m, j) => m.classList.toggle("chosen", j === i));
      clear(chosen);
      if (i < 0) return;
      const cx = left + i * bw + bw / 2;
      const label = q.ticker + ", " + q.filed.slice(0, 4);
      const anchor = cx < left + 40 ? "start" : cx > W - right - 40 ? "end" : "middle";
      chosen.append(
        s("line", { x1: cx, x2: cx, y1: top - 8, y2: Math.min(y(scored[i].d), y(0)) - 2 }),
        s("text", { class: "strong halo", x: cx, y: top - 12, "text-anchor": anchor }, label));
    };
    const overlay = s("rect", { class: "hit pickable", x: left, y: top, width: W - left - right, height: H - top - bottom });
    kids.push(overlay);
    const svg = s("svg", { viewBox: "0 0 " + W + " " + H }, kids);
    const name = (t) => E.names[t] || t;
    const pick = (ev) => Math.max(0, Math.min(diffs.length - 1, Math.floor((svgX(svg, ev, W) - left) / bw)));
    overlay.addEventListener("click", (ev) => { if (openQuery) openQuery(scored[pick(ev)].q, true); });
    rover(svg, "strip", scored.map((o, i) => ({
      el: marks[i],
      lines: [plus(o.d, 2), name(o.q.ticker) + ", proxy filed " + day(o.q.filed), "model " + fixed(o.q.ndcg.encoder, 2) + ", most-named " + fixed(o.q.ndcg["popularity prior"], 2)],
      anchor: () => marks[i].getBoundingClientRect(),
    })), "The model’s NDCG at 10 less the baseline’s for each of " + diffs.length + " proxy statements, sorted: " + wins + " above zero, from " +
      plus(diffs[0], 2) + " down to " + plus(diffs[diffs.length - 1], 2) + ".", {
      overlay,
      pick,
      choose: (i) => { if (openQuery) openQuery(scored[i].q, false); },
    });
    return svg;
  }

  function lossChart(T, W = 560) {
    const H = 220, left = 40, right = 78, top = 12, bottom = 30;
    const all = T.train_loss.concat(T.val_loss).filter(isNum);
    const lo = Math.floor(Math.min(...all) * 2) / 2, hi = Math.ceil(Math.max(...all) * 2) / 2;
    const n = T.train_loss.length;
    const x = (i) => left + (i / Math.max(n - 1, 1)) * (W - left - right);
    const y = (v) => top + ((hi - v) / (hi - lo)) * (H - top - bottom);
    const kids = [];
    for (let v = lo; v <= hi + 1e-9; v += 0.5) {
      kids.push(s("line", { class: "grid", x1: left, x2: W - right, y1: y(v), y2: y(v) }));
      kids.push(s("text", { x: left - 8, y: y(v) + 4, "text-anchor": "end" }, v.toFixed(1)));
    }
    for (const e of [1, Math.round(n / 2), n]) {
      kids.push(s("text", { x: x(e - 1), y: H - 8, "text-anchor": e === 1 ? "start" : e === n ? "end" : "middle" }, "epoch " + e));
    }
    const path = (arr) => arr.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
    const best = T.best_epoch - 1;
    kids.push(s("line", { class: "ref", x1: x(best), x2: x(best), y1: top, y2: H - bottom }));
    kids.push(s("text", { class: "halo", x: x(best) + 6, y: top + 10 }, "kept: epoch " + T.best_epoch));
    kids.push(s("path", { d: path(T.train_loss), fill: "none", stroke: "var(--grey)", "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }));
    kids.push(s("path", { d: path(T.val_loss), fill: "none", stroke: "var(--blue)", "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }));
    kids.push(s("circle", { cx: x(best), cy: y(T.val_loss[best]), r: 4.5, fill: "var(--blue)", stroke: "var(--paper)", "stroke-width": 2 }));
    // Each line is named at its end; if the ends nearly meet, the names part.
    let yt = y(T.train_loss[n - 1]) + 4, yv = y(T.val_loss[n - 1]) + 4;
    if (Math.abs(yt - yv) < 15) {
      const mid = (yt + yv) / 2, up = yv <= yt ? -1 : 1;
      yv = mid + up * 7.5;
      yt = mid - up * 7.5;
    }
    kids.push(s("text", { x: x(n - 1) + 8, y: yv }, "held-out"));
    kids.push(s("text", { x: x(n - 1) + 8, y: yt }, "training"));
    const epochs = T.train_loss.map((tv, i) => {
      const g = s("g", { class: "epoch" },
        s("line", { class: "cursor", x1: x(i), x2: x(i), y1: top, y2: H - bottom }),
        s("circle", { cx: x(i), cy: y(tv), r: 4, fill: "var(--grey)", stroke: "var(--paper)", "stroke-width": 2 }),
        isNum(T.val_loss[i]) ? s("circle", { class: "anchor", cx: x(i), cy: y(T.val_loss[i]), r: 4, fill: "var(--blue)", stroke: "var(--paper)", "stroke-width": 2 }) : null);
      kids.push(g);
      return g;
    });
    const overlay = s("rect", { class: "hit", x: left, y: top, width: W - left - right, height: H - top - bottom });
    kids.push(overlay);
    const svg = s("svg", { viewBox: "0 0 " + W + " " + H }, kids);
    rover(svg, "loss", epochs.map((g, i) => ({
      el: g,
      lines: ["Epoch " + (i + 1) + (i === best ? ", kept" : ""), fixed(T.val_loss[i], 3) + " held-out", fixed(T.train_loss[i], 3) + " training"],
      anchor: () => (g.querySelector(".anchor") || g).getBoundingClientRect(),
    })), "InfoNCE loss over " + n + " epochs: held-out loss is lowest at epoch " + T.best_epoch + ", " + fixed(T.val_loss[best], 3) +
      ", against " + fixed(T.train_loss[best], 3) + " on the training pairs.", {
      overlay,
      pick: (ev) => Math.max(0, Math.min(n - 1, Math.round(((svgX(svg, ev, W) - left) / (W - left - right)) * (n - 1)))),
    });
    return svg;
  }

  function gradChart(checks, W = 560) {
    const rowH = 28, right = 60, top = 24;
    const left = labelRoom(checks.map((c) => c.component), W);
    const H = top + checks.length * rowH + 24;
    const lo = -12, hi = 0;
    const x = (v) => left + ((Math.log10(Math.max(v, 1e-12)) - lo) / (hi - lo)) * (W - left - right);
    const kids = [];
    for (let e = lo; e <= hi; e += 3) {
      kids.push(s("line", { class: "grid", x1: x(Math.pow(10, e)), x2: x(Math.pow(10, e)), y1: top - 4, y2: H - 20 }));
      kids.push(s("text", { x: x(Math.pow(10, e)), y: H - 4, "text-anchor": "middle" }, e === 0 ? "1" : "1e" + MINUS + Math.abs(e)));
    }
    kids.push(s("line", { class: "ref", x1: x(1e-6), x2: x(1e-6), y1: top - 12, y2: H - 20 }));
    kids.push(s("text", { class: "val halo", x: x(1e-6) + 6, y: top - 10 }, "the test’s bar, 1e" + MINUS + "6"));
    const items = [];
    checks.forEach((c, i) => {
      const yy = top + i * rowH + rowH / 2;
      const color = c.broken_on_purpose ? "var(--orange)" : "var(--blue)";
      const dot = s("circle", { cx: x(c.max_relative_error), cy: yy, r: 4.5, fill: color, stroke: "var(--paper)", "stroke-width": 2 });
      const g = s("g", { class: "row" },
        s("rect", { class: "row-band", x: 0, y: yy - rowH / 2 + 1, width: W, height: rowH - 2, rx: 2 }),
        s("text", { x: left - 10, y: yy + 4, "text-anchor": "end" }, c.component),
        s("line", { x1: x(1e-12), x2: x(c.max_relative_error), y1: yy, y2: yy, stroke: "var(--rule-strong)" }),
        dot,
        s("text", { class: "val halo", x: x(c.max_relative_error) + 10, y: yy + 4 }, sci(c.max_relative_error)));
      kids.push(g);
      items.push({ el: g, lines: [sci(c.max_relative_error), c.component + ": " + c.what], anchor: () => dot.getBoundingClientRect() });
    });
    const svg = s("svg", { viewBox: "0 0 " + W + " " + H }, kids);
    rover(svg, "grad", items, "Largest relative gradient error per component, log scale: " +
      checks.map((c) => c.component + " " + sci(c.max_relative_error)).join("; ") + ".");
    return svg;
  }

  // -------------------------------------------------------------- explorer

  function explorer(E) {
    const queries = E.queries;
    if (queryIndex === null) {
      const start = queries.findIndex((q) => q.ticker === "DDOG");
      queryIndex = start >= 0 ? start : 0;
    }
    const name = (t) => E.names[t] || "";
    const select = h("select", { id: "query", "data-control": "query", on: { change: (ev) => { queryIndex = Number(ev.target.value); draw(true); } } },
      queries.map((q, i) => h("option", { value: String(i) }, name(q.ticker) + " (" + q.ticker + "), proxy filed " + day(q.filed))));
    const body = h("div");
    const status = h("p", { class: "sr-only", "aria-live": "polite" });
    const step = (by) => { queryIndex = (queryIndex + by + queries.length) % queries.length; draw(true); };
    const wrap = h("div", { class: "explorer block" },
      h("h3", { class: "chart-title" }, "Pick a company and compare the lists"),
      h("p", { class: "chart-sub" }, "For each company, the peers its proxy named, beside the ten the model ranked highest before that proxy was filed, and the baseline’s ten: the companies earlier proxies named most often, in the same order whoever is asking. A tick marks a named peer the list found."),
      h("div", { class: "explorer-controls" },
        h("label", { for: "query" }, "Company and proxy", select),
        h("button", { class: "step", type: "button", "data-control": "previous", on: { click: () => step(-1) } }, "Previous"),
        h("button", { class: "step", type: "button", "data-control": "next", on: { click: () => step(1) } }, "Next")),
      status,
      body);

    const tick = (yes, what) => h("span", { class: "tick" }, yes ? [h("span", { "aria-hidden": "true" }, "✓"), h("span", { class: "sr-only" }, what)] : null);
    // A click scrolls only as far as the lists need, smoothly unless the
    // reader has asked for less motion: the page's scroll-behavior decides. A
    // pick from the keyboard leaves the page where it is, so the chart that has
    // focus stays in view; the marker moves and the choice is announced.
    openQuery = (q, reveal) => {
      const i = queries.indexOf(q);
      if (i < 0) return;
      queryIndex = i;
      draw(true);
      if (reveal) body.scrollIntoView({ block: "nearest" });
    };

    function draw(announce) {
      select.value = String(queryIndex);
      const q = queries[queryIndex];
      const disclosed = new Set(q.disclosed);
      // A row's parts sit in grid cells, which drop the spaces between them
      // from the layout; the spaces stay in the text a screen reader speaks.
      const ranked = (method) => q.ranked[method].map((t, i) => h("li", { class: disclosed.has(t) ? "hit" : null },
        h("span", { class: "rank" }, String(i + 1)), " ", h("span", { class: "tk" }, t), " ", h("span", { class: "nm" }, name(t)), " ",
        tick(disclosed.has(t), "named in the proxy")));
      const foundByModel = new Set(q.ranked.encoder);
      const hits = (m) => q.ranked[m].filter((t) => disclosed.has(t)).length;
      // A named peer the model has no features for is in no list but the proxy's.
      const outside = q.disclosed.filter((t) => !E.names[t]).length;
      clear(body).append(
        h("div", { class: "query-head" },
          h("h3", null, (name(q.ticker) || q.ticker) + ", proxy filed " + day(q.filed)),
          h("p", null,
            (q.warm
              ? "Warm start: an earlier proxy of its own was in the training window, the easier case, where the model averages " + fixed(E.warm.ndcg, 2) + ", against " + fixed(E.cold.ndcg, 2) + " from a cold start. "
              : "Cold start: no proxy of its own was in the training window, the harder case, where the model averages " + fixed(E.cold.ndcg, 2) + ", against " + fixed(E.warm.ndcg, 2) + " from a warm start. ") +
            "Ranked on the features of " + day(q.panel_date) + ", the panel before the proxy. ",
            q.proxy_url ? [h("a", { href: q.proxy_url }, "Open the proxy on sec.gov"), "."] : null)),
        h("div", { class: "lists" },
          h("div", { class: "list" },
            h("h4", null, "Named in the proxy"),
            h("p", { class: "score" }, q.disclosed.length + " peers" + (outside ? ", " + outside + " outside the universe" : "")),
            h("ul", null, q.disclosed.map((t) => h("li", { class: foundByModel.has(t) ? "hit" : null },
              h("span", { class: "tk" }, t), " ",
              E.names[t] ? h("span", { class: "nm" }, name(t)) : h("span", { class: "nm out" }, "outside the universe"), " ",
              tick(foundByModel.has(t), "found by the model"))))),
          h("div", { class: "list" },
            h("h4", null, "The model’s top 10"),
            h("p", { class: "score" }, hits("encoder") + " of 10 named, NDCG@10 " + fixed(q.ndcg.encoder, 2)),
            h("ol", null, ranked("encoder"))),
          h("div", { class: "list" },
            h("h4", null, "Most-named companies"),
            h("p", { class: "score" }, hits("popularity prior") + " of 10 named, NDCG@10 " + fixed(q.ndcg["popularity prior"], 2)),
            h("ol", null, ranked("popularity prior")))));
      if (announce) {
        status.textContent = (name(q.ticker) || q.ticker) + ", proxy filed " + day(q.filed) + ": the model found " + hits("encoder") +
          " of its " + q.disclosed.length + " named peers in its top 10, the most-named list " + hits("popularity prior") + ".";
      }
      if (markStrip) markStrip(q);
    }
    draw(false);
    return wrap;
  }

  // --------------------------------------------------------------- uploads

  // An upload is valued by the same engine, run in the reader's browser by a
  // worker so the page stays responsive, and joins the page as one more
  // company in both switchers.
  const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.29.5/full/";
  const UPLOAD = "UPLOAD";
  let worker = null;
  let calls = 0;
  let onProgress = null;
  const pending = new Map();

  function engineWorker() {
    if (worker) return worker;
    worker = new Worker("upload-worker.js?v=" + D.upload.engine);
    worker.onmessage = (ev) => {
      const m = ev.data;
      if (m.progress) {
        if (onProgress) onProgress(m.progress, m.step, m.of);
        return;
      }
      const p = pending.get(m.id);
      if (!p) return;
      pending.delete(m.id);
      if (m.error) p.reject(Object.assign(new Error(m.error), { kind: m.kind }));
      else p.resolve(JSON.parse(m.result));
    };
    worker.onerror = (ev) => {
      for (const p of pending.values()) p.reject(new Error(ev.message || "The engine stopped."));
      pending.clear();
      worker.terminate();
      worker = null;
    };
    return worker;
  }

  function valueInWorker(text, args, label) {
    return new Promise((resolve, reject) => {
      const id = ++calls;
      pending.set(id, { resolve, reject });
      engineWorker().postMessage({ id, text, args, label, pyodide: PYODIDE, engine: "engine.zip?v=" + D.upload.engine });
    });
  }

  // What went wrong, said once: the worker names the kind of failure, and an
  // engine bug is told by the last line of its traceback.
  function reason(err) {
    const kind = err && err.kind;
    const text = String((err && err.message) || err);
    if (kind === "download") return "Python could not be downloaded from cdn.jsdelivr.net. Check the connection and try again.";
    if (kind === "engine") return text;
    if (kind === "fatal") return "Python stopped in a way it cannot recover from. Try again, and it will start afresh.";
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    return lines[lines.length - 1] || "The engine stopped without saying why.";
  }

  // "$1,234.50" and "1234.5" are the same price, and so is "1234,50" where a
  // comma marks the decimals. A blank is no answer at all.
  function amount(text) {
    let raw = String(text || "").trim().replace(/^\$\s*/, "").replace(/\s/g, "");
    if (!raw) return null;
    if (/^\d+,\d{1,2}$/.test(raw)) raw = raw.replace(",", ".");
    else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)) raw = raw.replace(/,/g, "");
    return /^\d*\.?\d+$/.test(raw) ? Number(raw) : NaN;
  }

  function addUpload(c) {
    companies[UPLOAD] = c;
    for (const list of [D.order, D.valued]) {
      const i = list.indexOf(UPLOAD);
      if (i >= 0) list.splice(i, 1);
    }
    D.order.push(UPLOAD);
    if (c.valued) D.valued.push(UPLOAD);
    lineKey = "revenue";
    choose(UPLOAD);
  }

  function wireUpload() {
    const form = byId("upload-form");
    if (!form) return;
    if (!D.upload || typeof Worker === "undefined") {
      byId("upload").hidden = true;
      return;
    }
    form.hidden = false;
    const cik = byId("upload-cik"), link = byId("upload-link"), input = byId("upload-file"), drop = byId("upload-drop");
    const fileName = byId("upload-file-name"), status = byId("upload-status"), go = byId("upload-go");
    const field = (id) => byId(id).value;
    let picked = null;
    let reading = 0;
    const tell = (...kids) => append(clear(status), kids);

    cik.addEventListener("input", () => {
      const digits = cik.value.replace(/\D/g, "").slice(0, 10);
      link.href = "https://data.sec.gov/api/xbrl/companyfacts/CIK" + (digits || "1561550").padStart(10, "0") + ".json";
      link.textContent = digits ? "Open the companyfacts file for CIK " + Number(digits) : "Open Datadog’s companyfacts file";
    });

    async function take(file) {
      if (!file) return;
      const mine = ++reading;
      picked = null;
      fileName.textContent = "";
      tell();
      try {
        const text = await file.text();
        // A file chosen while this one was read replaces it.
        if (mine !== reading) return;
        let json;
        try {
          json = JSON.parse(text);
        } catch (e) {
          throw new Error("That file is not JSON. The file to upload is the companyfacts JSON from data.sec.gov.");
        }
        const facts = json && json.facts;
        const gaap = facts && facts["us-gaap"];
        if (!gaap && facts && facts["ifrs-full"]) throw new Error("That company reports under IFRS, and techval reads US GAAP tags only.");
        if (!gaap) throw new Error("That file is not a companyfacts file: it has no facts.us-gaap section.");
        picked = { text, entity: json.entityName || "the company" };
        const n = Object.keys(gaap).length;
        const size = file.size >= 1e6 ? nf(1).format(file.size / 1e6) + " MB" : Math.max(1, Math.round(file.size / 1e3)) + " KB";
        append(clear(fileName), [
          h("strong", null, picked.entity),
          h("span", null, "CIK " + json.cik + ", " + n.toLocaleString("en-US") + " tagged concept" + (n === 1 ? "" : "s") + ", " + size),
        ]);
      } catch (err) {
        if (mine === reading) tell(h("strong", null, "Can’t use that file. "), err.message);
      } finally {
        // Cleared so choosing the same file again reads it again.
        input.value = "";
      }
    }
    input.addEventListener("change", () => take(input.files[0]));
    drop.addEventListener("dragover", (ev) => { ev.preventDefault(); drop.classList.add("is-over"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("is-over"));
    drop.addEventListener("drop", (ev) => {
      ev.preventDefault();
      drop.classList.remove("is-over");
      take(ev.dataTransfer.files[0]);
    });

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const price = amount(field("upload-price"));
      const low = amount(field("upload-low")), high = amount(field("upload-high"));
      if (!picked) {
        tell(h("strong", null, "Choose a file first. "), "The companyfacts file from step 2 is what gets valued.");
        return;
      }
      if (!(price > 0)) {
        tell(h("strong", null, "Type a share price. "), "The engine needs it for the market value of the equity.");
        byId("upload-price").focus();
        return;
      }
      if ((low === null) !== (high === null) || (low !== null && !(low > 0 && high >= low))) {
        tell(h("strong", null, "Give both ends of the 52-week range, low then high, or neither."));
        return;
      }
      go.disabled = true;
      const steps = Array.from(byId("upload-progress").children);
      byId("upload-progress").hidden = false;
      steps.forEach((li) => li.classList.remove("done"));
      onProgress = (text, step) => {
        tell(text);
        steps.forEach((li, i) => li.classList.toggle("done", i < (step || 0)));
      };
      try {
        const out = await valueInWorker(picked.text, {
          price,
          ticker: field("upload-ticker").trim() || null,
          name: field("upload-name").trim() || null,
          range: low !== null ? [low, high] : null,
          betas: D.upload.peer_betas,
        }, picked.entity);
        if (out.refused) {
          tell(h("strong", null, "The engine refused it. "), capital(out.refused));
          return;
        }
        const c = out.ok;
        addUpload(c);
        const ps = c.dcf && c.dcf.per_share;
        const per = ps && isNum(ps[c.dcf.headline]);
        tell(h("strong", null, "Done. "),
          per ? dcfPuts(c.statements.short_name, ps[c.dcf.headline]) + ". " : "",
          "It is now in the ", h("a", { href: "#statements" }, "statements"), " and the ", h("a", { href: "#valuation" }, "valuation"), " above.");
      } catch (err) {
        tell(h("strong", null, "It couldn’t be valued. "), reason(err));
      } finally {
        go.disabled = false;
        onProgress = null;
        byId("upload-progress").hidden = true;
      }
    });
  }

  // ------------------------------------------------------------ masthead

  // The masthead marks the section being read: the one crossing the middle
  // of the window, so a section counts once its heading is well in view.
  function followSections() {
    if (!("IntersectionObserver" in window)) return;
    const links = new Map();
    for (const a of document.querySelectorAll('.nav a[href^="#"]')) {
      const section = byId(a.getAttribute("href").slice(1));
      if (section) links.set(section, a);
    }
    const showing = new Set();
    const mark = () => {
      const current = [...links.keys()].find((section) => showing.has(section));
      for (const [section, a] of links) {
        if (section === current) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      }
    };
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) showing.add(e.target);
        else showing.delete(e.target);
      }
      mark();
    }, { rootMargin: "-45% 0px -50% 0px" });
    for (const section of links.keys()) watch.observe(section);
  }

  // ---------------------------------------------------------------- footer

  function renderFooter() {
    append(clear(byId("footer-body")), [
      h("p", null, "Built by ", h("code", null, "python -m techval.showcase"), " from the filings recorded on " + day(D.meta.as_of) + " and committed under ",
        h("a", { href: D.meta.repository + "/tree/main/tests/fixtures" }, h("code", null, "tests/fixtures")),
        ". Prices are the recorded daily closes and the risk-free rate is pinned at " + pct(D.meta.risk_free, 2) + ", so the page is the same on every machine."),
      h("p", null, h("a", { href: D.meta.repository }, "Source on GitHub"), ". ",
        h("a", { href: D.meta.repository + "/blob/main/docs/methodology.md" }, "Methodology"), ". MIT licence."),
      h("p", { class: "colophon" }, "Set in Source Serif 4 and Source Sans 3, with IBM Plex Mono for tags and code. " +
        "The tables are set as a filing sets them, and the charts are drawn as plain SVG, by hand, with no chart library."),
    ]);
  }

  // The commands copy in one go. Where the page may not write to the
  // clipboard, the button selects them instead, ready for the reader's copy.
  function wireCopy() {
    const box = document.querySelector(".code-box");
    if (!box) return;
    const code = box.querySelector("code");
    let reset = null;
    const button = h("button", { class: "copy", type: "button", on: { click: async () => {
      let copied = false;
      try {
        await navigator.clipboard.writeText(code.textContent);
        copied = true;
      } catch (err) {
        window.getSelection().selectAllChildren(code);
      }
      button.textContent = copied ? "Copied" : "Selected";
      say(copied ? "Copied the commands." : "The commands are selected for you to copy.");
      clearTimeout(reset);
      reset = setTimeout(() => { button.textContent = "Copy"; }, 2000);
    } } }, "Copy");
    box.append(button);
  }

  // Redraws the sections whose charts are sized to the page; the reader keeps
  // their focus, their open notes and no stray tooltip.
  function redrawCharts() {
    tip.classList.remove("on");
    const open = new Set(Array.from(document.querySelectorAll("details[open] > summary"), (el) => el.textContent));
    keepFocus(() => {
      renderValuation();
      renderSotp();
      renderPeers();
    });
    const periods = byId("specimen-periods");
    const c = companies.DDOG || companies[D.order[0]];
    if (periods) append(clear(periods), [periodDiagram(c.statements.lines.find((l) => l.key === "revenue"), specimenWidth(), true)]);
    for (const el of document.querySelectorAll("details > summary")) {
      if (open.has(el.textContent)) el.parentElement.open = true;
    }
    markScrollers();
  }

  // A width change big enough to need new charts redraws them. A smaller one
  // still measures the scrolling tables again: a few pixels can tip one over.
  let drawnAt = window.innerWidth;
  window.addEventListener("resize", () => {
    clearTimeout(window.__techvalResize);
    window.__techvalResize = setTimeout(() => {
      if (printing) return;
      if (Math.abs(window.innerWidth - drawnAt) < 40) { markScrollers(); return; }
      drawnAt = window.innerWidth;
      redrawCharts();
    }, 150);
  });

  // A printed copy has its charts drawn for the paper and every note open,
  // since paper cannot unfold one; afterwards the page is as the reader left it.
  // The notes open without their transition, which a print taken at once
  // would catch half open, and the tables scrolled sideways are put back.
  let openedForPrint = [];
  let scrolledForPrint = [];
  const quietly = (redraw) => { hush = true; try { redraw(); } finally { hush = false; } };
  window.addEventListener("beforeprint", () => {
    scrolledForPrint = Array.from(document.querySelectorAll(".scroll"), (box) => box.scrollLeft);
    printing = true;
    quietly(redrawCharts);
    document.documentElement.classList.add("printing");
    openedForPrint = Array.from(document.querySelectorAll("details:not([open])"));
    openedForPrint.forEach((d) => { d.open = true; });
  });
  window.addEventListener("afterprint", () => {
    openedForPrint.forEach((d) => { d.open = false; });
    openedForPrint = [];
    document.documentElement.classList.remove("printing");
    printing = false;
    quietly(redrawCharts);
    document.querySelectorAll(".scroll").forEach((box, i) => { if (scrolledForPrint[i]) box.scrollLeft = scrolledForPrint[i]; });
    scrolledForPrint = [];
  });

  renderHero();
  renderSwitchers();
  renderStatements();
  renderValuation();
  renderSotp();
  renderMerger();
  renderPeers();
  renderFooter();
  wireUpload();
  wireCopy();
  followSections();
  markScrollers();
  // The web fonts change how wide the tables set, so the scrolling boxes are
  // measured again once they have loaded.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(markScrollers);
})();
