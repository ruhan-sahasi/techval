/* What every part of the page is written with: figures, dates, elements,
 * tables and the one note that follows the pointer.
 *
 * Nothing here knows a company or computes a valuation. data.js carries what
 * the engine worked out; app.js and recorder.js say where it goes, and they
 * set every figure through the functions below, so a loss, a date or a
 * multiple looks the same wherever it stands.
 */
(function (root) {
  "use strict";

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
  // In a sentence it takes a minus sign instead, unless it rounds to nothing.
  function cash(v, dp = 2) {
    return isNum(v) ? (v < 0 && Math.round(-v * 10 ** dp) ? MINUS : "") + "$" + nf(dp).format(Math.abs(v)) : "NM";
  }
  // A share is worth nothing at worst: a price below zero is debt the enterprise
  // value does not cover, and the engine's first check gives the shortfall.
  const share = (v) => (isNum(v) && v <= 0 ? "nothing" : cash(v));
  function dcfPuts(name, perShare) {
    return "The DCF puts " + (perShare <= 0 ? "a share of " + name + " at nothing" : name + " at " + cash(perShare) + " a share");
  }
  // A scale or a range is set in whole dollars, unless it ends below ten of them. Zero has no cents.
  const about = (v, most) => cash(v, v && Math.abs(most) < 10 ? 2 : 0);
  function pct(v, dp = 1) {
    return isNum(v) ? signed(nf(dp).format(v * 100)) + "%" : "NM";
  }
  function mult(v, dp = 1) {
    return isNum(v) ? signed(nf(dp).format(v)) + "x" : "NM";
  }
  function fixed(v, dp) {
    return isNum(v) ? signed(nf(dp).format(v)) : "NM";
  }
  const billions = (mm) => "$" + nf(1).format(mm / 1000) + " billion";
  const sci = (v) => signed(v.toExponential(1)).replace("e-", "e" + MINUS).replace("e+", "e");
  // The engine writes its notes as fragments; one that opens a sentence gets
  // its capital.
  const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  // A label inside a sentence: its first letter small, unless it starts with letters that stay, as EBIT does.
  const inside = (label) => label.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
  // How a line was put together, for a reader who has not seen the engine.
  const METHODS = [
    [/^([\d,]+) periods tiled to twelve months/, "$1 periods laid end to end"],
    [/^balance sheet, latest instant/, "the latest balance sheet"],
    [/^absent, defaulted/, "not reported"],
  ];
  const method = (text) => METHODS.reduce((t, [was, is]) => t.replace(was, is), text);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const LONG_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function day(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return [d, MONTHS[m - 1], y].join("\u00a0");
  }
  const longDay = (iso) => { const [y, m, d] = iso.split("-").map(Number); return [d, LONG_MONTHS[m - 1], y].join("\u00a0"); };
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
  // before a figure, as in "EBIT of -133mm" or "EPS of -$0.25", millions in
  // full, and a date, or a span of dates written 2025-02-01..2026-01-31, as the
  // page writes its own. Code keeps its own characters.
  const ISO_DAYS = /\b(\d{4}-\d{2}-\d{2})(?:\.\.(\d{4}-\d{2}-\d{2}))?\b/g;
  function typeset(text) {
    return text
      .replace(ISO_DAYS, (_, start, end) => (end ? span(start, end) : day(start)))
      .replace(/(^|[\s(])'(?=\S)/g, "$1\u2018")
      .replace(/'/g, "\u2019")
      .replace(/(^|[\s(])-(?=\$?\d)/g, "$1" + MINUS)
      .replace(/(\d)mm\b/g, "$1\u00a0million");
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

  // ------------------------------------------------------ words with a pen in

  // A figure set with the pen that wrote it, so its ink is known by name:
  // magenta the market, green its peers, blue what techval works out.
  const nibMark = (pen) => h("i", { class: "nib-mark " + pen, "aria-hidden": "true" });
  const penned = (pen, text) => h("span", { class: "penned" }, nibMark(pen), text);

  // What unfolds when it is asked for. Its first line says what is inside and
  // what was found there, so most of them need not be opened.
  const fold = (title, found, ...kids) => h("details", { class: "more" },
    h("summary", null, h("span", { class: "fold-name" }, title), found ? [" ", h("span", { class: "found" }, found)] : null),
    h("div", { class: "unfolded" }, kids));

  const SMALL = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const count = (n, one, many) => (SMALL[n] || String(n)) + " " + (n === 1 ? one : many);

  // Redrawing a control loses keyboard focus, so the control that had it is
  // found again by its data attributes and focused once the redraw is done.
  function keepFocus(redraw) {
    const was = document.activeElement;
    const key = was && was.dataset ? Object.assign({}, was.dataset) : null;
    redraw();
    if (!key || !Object.keys(key).length || was.isConnected) return;
    const sel = Object.entries(key).map(([k, v]) => "[data-" + k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()) + '="' + v + '"]').join("");
    const again = document.querySelector(sel);
    if (again) again.focus({ preventScroll: true });
  }

  // A sentence over something in the reader's hand keeps the most room it has had,
  // so that what is under it does not move when it takes a line more or one fewer.
  // false gives the room back, and so does a window of another width.
  const held = new Set();
  function hold(node, on = true) {
    if (on) held.add(node); else held.delete(node);
    node.style.minHeight = on ? Math.max(node.offsetHeight, parseFloat(node.style.minHeight) || 0) + "px" : "";
  }
  // The page's own width, which a pinch does not change.
  const pageWidth = () => document.documentElement.clientWidth;
  let wide = pageWidth();
  window.addEventListener("resize", () => {
    if (pageWidth() === wide) return; // a phone's bars come and go as it scrolls
    wide = pageWidth();
    for (const node of held) node.style.minHeight = "";
  });

  // -------------------------------------------------------------- levers

  /** Sliders over one model. At rest each holds the engine's own figure, so the
   * page says what the engine says until somebody moves one.
   *
   * defs: {key, label, min, max, step, ticks, show}, and if a lever's far end
   * is worth naming, end: what it gives there; leftward: its scale runs to the
   * left, so that turning any of them right does the same. base: the engine's figures.
   * tell(now, moved) redraws whatever depends on them and returns the answer in
   * a few words, which a screen reader hears after the slider's own value.
   */
  function levers(defs, base, tell, back) {
    const now = Object.assign({}, base);
    const reset = h("button", { class: "back", type: "button", on: { click: () => {
      Object.assign(now, base);
      refresh();
      rows[0].input.focus({ preventScroll: true }); // the button has gone, and would take the focus with it
    } } }, back);
    const rows = defs.map((l) => {
      // Not an <output>: a label names the first field in it, and that would be one.
      const out = h("b", { "aria-hidden": "true" });
      let was = base[l.key];
      const input = h("input", {
        type: "range", min: l.min, max: l.max, step: l.step, "data-lever": l.key, style: "--ticks:" + l.ticks, dir: l.leftward ? "rtl" : null, "aria-describedby": l.end ? "end-" + l.key : null,
        on: {
          input: () => {
            // The notch nearest the engine's own setting is that setting, to its last decimal.
            const v = Number(input.value);
            now[l.key] = Math.abs(v - base[l.key]) < l.step / 2 ? base[l.key] : v;
            refresh();
          },
          // A finger that lands on a slider and goes on to scroll the page leaves it as it was.
          pointerdown: () => { was = now[l.key]; },
          pointercancel: () => { now[l.key] = was; refresh(); },
        },
      });
      return { l, out, input, row: h("label", { class: "lever" + (l.end ? " has-end" : "") }, h("span", null, l.label), out, input, l.end ? h("span", { class: "lever-end", id: "end-" + l.key, "aria-hidden": "true" }, l.end) : null) };
    });
    function refresh() {
      const moved = defs.some((l) => now[l.key] !== base[l.key]);
      const answer = tell(now, moved);
      for (const { l, out, input } of rows) {
        const text = l.show(now[l.key]);
        out.textContent = text;
        input.value = now[l.key];
        input.setAttribute("aria-valuetext", text + ", " + answer);
      }
    }
    return { rows: rows.map((r) => r.row), reset, refresh, set(key, v) { now[key] = v; refresh(); } };
  }

  // ------------------------------------------- charts that fit their place

  // A chart is drawn at the width it has, so its words keep their size. It is
  // drawn again when that width changes, when the note around it is opened,
  // and for the paper when the page is printed.
  const PRINT_WIDTH = 700;
  // pad: how far its sheet of paper runs past the words above it at each side.
  // beside: how much of a printed page's width is taken by what stands next to it.
  const fits = [];
  let forPaper = false;
  const watch = new ResizeObserver(() => refit());
  function fitted(draw, { pad = 0, beside = 0 } = {}) {
    const box = h("div", { class: "fitted" + (pad ? " is-sheet" : "") });
    fits.push({ box, draw, pad, beside, at: 0 });
    watch.observe(box);
    return box;
  }
  function refit() {
    for (const f of [...fits]) {
      if (f.at && !f.box.isConnected) { watch.unobserve(f.box); fits.splice(fits.indexOf(f), 1); continue; }
      const W = forPaper ? PRINT_WIDTH - f.beside : Math.round(f.box.clientWidth) - 2 * f.pad;
      if (W <= 0 || Math.abs(W - f.at) < 2) continue;
      f.at = W;
      keepFocus(() => quietly(() => f.box.replaceChildren(f.draw(W))));
    }
  }
  const printing = (on) => { forPaper = on; refit(); };

  // ---------------------------------------------------------------- tables

  // Whose figure it is, said by its ink: black as it was filed, blue as
  // techval worked it out. A line no filing supports is set in words.
  const ink = (text, whose) => h("span", { class: "ink-" + whose }, text);
  // A twelve-month figure is as filed only when one filed period covers the
  // year. A sum of periods or of tags, or a day-weighted share count, is not.
  // A share count comes without its periods, and its method says which it is.
  const summed = (l) => (l.tag || "").includes(" + ");
  const asFiled = (l) => l.source === "filing" && !summed(l) && (l.unit === "shares" ? /^single filed annual period/.test(l.method)
    : (l.periods || []).length === 1 && !l.periods[0].operands);
  const lineFigure = (l) => isNum(l.value) ? ink(money(l.value), asFiled(l) ? "filed" : "worked") : ink("not reported", "missing");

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
  const SETTING = /\b(?:(?:market|tax|convertibles|cost_of_debt|dcf|comps|merger|ml)\.[a-z_]+(?:\.[a-z_]+)*|conglomerate_discount(?![a-z_]))/g;
  function keyed(text, breakable) {
    const out = [];
    let at = 0;
    for (const m of text.matchAll(SETTING)) {
      const key = breakable ? m[0].match(/[^._]+[._]?/g).flatMap((part, i) => (i ? [h("wbr"), part] : [part])) : m[0];
      out.push(text.slice(at, m.index), h("code", null, key));
      at = m.index + m[0].length;
    }
    out.push(text.slice(at));
    return out.filter((part) => part !== "");
  }
  function notes(items) {
    if (!items || !items.length) return null;
    return h("ul", { class: "notes" + (items.length > 5 ? " many" : "") }, items.map((n) => typeof n !== "string" ? h("li", null, n)
      : /^FLAG: /.test(n) ? h("li", null, h("strong", null, "Flag. "), keyed(n.replace(/^FLAG: /, "")))
        : h("li", null, keyed(n))));
  }
  // A peer's flags sit under its ticker, as its row sits under it in the
  // table, rather than each flag repeating the ticker ahead of a colon.
  function flagsByPeer(flags, nameOf) {
    if (!flags || !flags.length) return null;
    const tickers = [...new Set(flags.map((f) => f.ticker))];
    return h("div", { class: "flag-groups" }, tickers.map((t) => h("div", { class: "flag-group" },
      h("h4", null, nameOf(t), ", ", t),
      notes(flags.filter((f) => f.ticker === t).map((f) => f.flag)))));
  }

  // Each table is named by the caption set above it, so a screen reader that
  // moves from table to table hears what each one holds, not just "table". A
  // table under no caption takes the line that describes it, and one alone in
  // a fold or under a section's heading takes the name of that.
  let tableNames = 0;
  function nameTables() {
    for (const t of document.querySelectorAll("table:not([aria-labelledby], [aria-label])")) {
      let by = null;
      for (let at = t; at && !by && !at.matches("section, main"); at = at.parentElement) {
        let sub = null;
        for (let el = at.previousElementSibling; el && !by; el = el.previousElementSibling) {
          if (el.matches(".caption, h2, h3")) by = el;
          else if (el.matches("summary")) by = el.querySelector(".fold-name") || el;
          else if (!sub && el.matches(".sub")) sub = el;
        }
        by = by || sub;
      }
      if (!by) continue;
      if (!by.id) by.id = "table-name-" + ++tableNames;
      t.setAttribute("aria-labelledby", by.id);
    }
  }

  const called = (t) => t.getAttribute("aria-label") || (byId(t.getAttribute("aria-labelledby")) || {}).textContent || "Table";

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
        box.setAttribute("aria-label", box.tagName === "PRE" ? "Commands to run techval" : called(box.querySelector("table")) + ", scrolls sideways");
      } else {
        box.removeAttribute("tabindex");
        box.removeAttribute("role");
        box.removeAttribute("aria-label");
      }
      if (!box.matches(".scroll")) continue;
      const label = box.querySelector("tbody tr > :first-child");
      box.classList.toggle("pin", Boolean(over && label && label.offsetWidth <= box.clientWidth * 0.45));
      nameBeyond(box, over);
      markEdges(box);
    }
  }
  // A table cut between two columns looks whole, so the columns past its right
  // edge are named under it.
  function nameBeyond(box, over) {
    const old = box.nextElementSibling;
    if (old && old.matches(".beyond")) old.remove();
    if (!over) return;
    const left = box.getBoundingClientRect().left - box.scrollLeft, room = box.clientWidth;
    const names = Array.from(box.querySelectorAll("thead tr:last-child > *"), (th) => [th.textContent.trim(), th.getBoundingClientRect()])
      .filter(([, r]) => room - (r.left - left) < r.width * 0.4).map(([name]) => name);
    if (!names.length) return;
    const told = names.length < 3 && names.every((n) => /[a-z]/i.test(n)) ? names.join(" and ")
      : count(names.length, "more column", "more columns");
    box.after(h("p", { class: "beyond", "aria-hidden": "true" }, "Scroll the table sideways for " + told + "."));
  }
  // Once figures have moved under the labels, a rule marks the labels' edge,
  // and another the right edge for as long as there is more behind it.
  function markEdges(box) {
    box.classList.toggle("moved", box.scrollLeft > 0);
    box.classList.toggle("cut", box.scrollWidth - box.clientWidth - box.scrollLeft > 1);
  }
  document.addEventListener("scroll", (ev) => {
    if (ev.target.matches && ev.target.matches(".scroll")) markEdges(ev.target);
  }, { capture: true, passive: true });

  // ------------------------------------------------------------- tooltips

  // One tooltip serves every chart. It enhances and never gates: each value it
  // shows is also printed on the chart, in its label, or in a table beside it.
  // While a chart is redrawn for the paper or a new width it keeps its focus
  // but shows and says nothing.
  let hush = false;
  const quietly = (redraw) => { hush = true; try { redraw(); } finally { hush = false; } };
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
    const x = Math.max(8, Math.min(rect.left + rect.width / 2 - tw / 2, pageWidth() - tw - 8));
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
  function svgX(svg, ev) {
    const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal;
    return v.x + (ev.clientX - r.left) * (v.width / r.width);
  }

  root.PAGE = {
    MINUS, MONTHS, LONG_MONTHS, ROUNDING, nf, isNum, money, dollars, cash, share, about, dcfPuts, pct, mult, fixed, billions, sci,
    capital, inside, method, day, longDay, span, foots, h, s, append, clear, byId, say, keepHyphens, tagText, ink, summed, asFiled, lineFigure,
    padNumbers, table, cap, keyed, notes, flagsByPeer, markScrollers, showTip, hideTip, rover, svgX,
    penned, fold, count, keepFocus, hold, pageWidth, levers, fitted, refit, printing,
  };
})(window);
