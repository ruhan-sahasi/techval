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
  function pct(v, dp = 1) {
    return isNum(v) ? nf(dp).format(v * 100) + "%" : "NM";
  }
  function mult(v, dp = 1) {
    return isNum(v) ? nf(dp).format(v) + "x" : "NM";
  }
  function fixed(v, dp) {
    return isNum(v) ? nf(dp).format(v) : "NM";
  }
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
  function append(node, kids) {
    for (const kid of kids.flat(Infinity)) {
      if (kid === null || kid === undefined || kid === false) continue;
      node.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
  }
  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
    return node;
  }
  const byId = (id) => document.getElementById(id);

  // Charts are drawn at the width they will occupy, so a 12px label stays
  // 12px on a phone instead of being scaled down with the whole drawing.
  function widthOf(id, share) {
    const full = (byId(id) && byId(id).clientWidth) || 1080;
    const w = share === "half" && full > 900 ? (full - 48) / 2 : full;
    return Math.max(300, Math.min(Math.round(w), share === "half" ? 560 : 1080));
  }
  const narrow = (W) => W < 520;

  // A figure the engine read straight from a tagged fact wears the mark.
  function mark(text, source) {
    const cls = source === "filing" ? "tagged" : source === "default" ? "defaulted" : "formed";
    return h("span", { class: cls }, text);
  }

  function table(columns, rows, opts = {}) {
    const head = h("tr", null, columns.map((c, i) =>
      h("th", { scope: "col", class: i && opts.numeric !== false ? "num" : null }, c)));
    return h("div", { class: "scroll" },
      h("table", { class: "ledger" + (opts.class ? " " + opts.class : "") },
        opts.caption ? h("caption", null, opts.caption) : null,
        h("thead", null, head),
        h("tbody", null, rows)));
  }
  function notes(items) {
    if (!items || !items.length) return null;
    return h("ul", { class: "notes" }, items.map((n) =>
      h("li", { class: /^FLAG/.test(n) ? "flag" : null }, n.replace(/^FLAG: /, ""))));
  }
  function figure(n, label, cls) {
    return h("div", { class: "figure-num" + (cls ? " " + cls : "") },
      h("span", { class: "n" }, n), h("span", { class: "l" }, label));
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
    if (again) again.focus();
  }

  function choose(t) {
    keepFocus(() => {
      ticker = t;
      if (D.valued.includes(t)) valued = t;
      if (history.replaceState) history.replaceState(null, "", "#" + t);
      renderSwitchers();
      renderStatements();
      renderValuation();
    });
  }

  // -------------------------------------------------------------- the hero

  function renderHero() {
    const e = D.encoder;
    if (e) {
      const H = e.headline;
      append(clear(byId("hero-claim")), [
        "Ranked before each proxy statement was filed, the peer model finds the peers it names with an NDCG@10 of ",
        h("strong", null, fixed(H.encoder, 2)),
        ", against ",
        h("strong", null, fixed(H.popularity, 2)),
        " for always naming the most-named companies. It beats that baseline on ",
        h("strong", null, pct(H.win_rate, 0)),
        " of ",
        h("strong", null, String(H.queries)),
        " proxies, filed by ",
        h("strong", null, String(H.companies)),
        " companies.",
      ]);
    }

    const c = companies.DDOG || companies[D.order[0]];
    const line = c.statements.lines.find((l) => l.key === "revenue");
    const rows = [];
    let first = true;
    for (const p of line.periods || []) {
      const filedAs = (q) => q.form + " filed " + day(q.filed);
      if (p.operands) {
        const [whole, part] = p.operands;
        rows.push(h("tr", null,
          h("td", { class: "op" }, first ? "" : "plus"),
          h("td", { class: "what" }, span(whole.start, whole.end), h("small", null, filedAs(whole))),
          h("td", { class: "val" }, mark(money(whole.value), "filing"))));
        rows.push(h("tr", null,
          h("td", { class: "op" }, "less"),
          h("td", { class: "what" }, span(part.start, part.end), h("small", null, filedAs(part))),
          h("td", { class: "val" }, mark(money(part.value), "filing"))));
        rows.push(h("tr", null,
          h("td", { class: "op" }, "="),
          h("td", { class: "what" }, span(p.start, p.end), h("small", null, "never filed on its own, recovered by subtraction")),
          h("td", { class: "val" }, mark(money(p.value), "formed"))));
      } else {
        rows.push(h("tr", null,
          h("td", { class: "op" }, first ? "" : "plus"),
          h("td", { class: "what" }, span(p.start, p.end), h("small", null, filedAs(p))),
          h("td", { class: "val" }, mark(money(p.value), "filing"))));
      }
      first = false;
    }
    rows.push(h("tr", { class: "total" },
      h("td", { class: "op" }, "="),
      h("td", { class: "what" }, "Revenue, twelve months to " + day(c.statements.ttm_end)),
      h("td", { class: "val" }, money(line.value))));
    append(clear(byId("specimen")), [
      h("p", { class: "specimen-title" }, c.statements.short_name + "'s revenue, rebuilt from its filings, USD millions"),
      h("p", { class: "specimen-tag" }, "us-gaap:" + line.tag),
      h("table", { class: "specimen-rows" }, h("tbody", null, rows)),
      h("figcaption", null,
        "Highlighted figures are read straight from tagged facts. The rest are formed from them. ",
        h("a", { href: line.raw_url }, "See the raw facts on data.sec.gov"), "."),
    ]);
  }

  // --------------------------------------------------------- the switchers

  function renderSwitchers() {
    for (const box of document.querySelectorAll("[data-switcher]")) {
      clear(box);
      const which = box.dataset.switcher;
      const list = which === "valued" ? D.valued : D.order;
      const current = which === "valued" ? valued : ticker;
      for (const t of list) {
        const c = companies[t];
        box.append(h("button", {
          class: "switch",
          type: "button",
          "aria-pressed": String(t === current),
          "data-switch": which + "-" + t,
          on: { click: () => choose(t) },
        }, h("strong", null, c.statements.short_name), h("span", null, t)));
      }
    }
  }

  // --------------------------------------------------------- the statements

  function renderStatements() {
    const c = companies[ticker];
    const st = c.statements;
    if (!st.lines.some((l) => l.key === lineKey)) lineKey = "revenue";
    const rows = st.lines.map((l) => {
      const selected = l.key === lineKey;
      const pick = (ev) => { if (ev) ev.stopPropagation(); keepFocus(() => { lineKey = l.key; renderStatements(); }); };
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
        h("td", { class: "num" }, isNum(l.value) ? mark(money(l.value), l.source) : mark("not reported", "default")),
        h("td", { class: "num note" }, isNum(l.pct_of_revenue) ? pct(l.pct_of_revenue) + " of revenue" : ""));
    });
    append(clear(byId("statement-table")), [
      h("p", { class: "sub" }, st.name + ", CIK " + st.cik + ". Twelve months to " + day(st.ttm_end) + ", USD millions."),
      table(["", "TTM", ""], rows, { class: "statement" }),
      h("details", { class: "more" },
        h("summary", null, "All " + st.provenance.length + " concepts the statements read, and their tags"),
        table(["Concept", "Tag", "Method", "Last filed"], st.provenance.map((p) =>
          h("tr", null,
            h("th", { scope: "row" }, p.concept),
            h("td", { class: "mono small" }, p.tag || "none"),
            h("td", { class: "small" }, p.method + (p.note ? ". " + p.note : "")),
            h("td", { class: "num small" }, p.filed ? day(p.filed) : ""))), { numeric: false })),
    ]);
    renderProvenance(st.lines.find((l) => l.key === lineKey), st);
  }

  function renderProvenance(l, st) {
    const box = clear(byId("provenance"));
    box.append(h("h3", null, l.unit === "shares"
      ? l.label.replace(/ \(mm\)$/, "") + ", " + money(l.value) + " million"
      : l.label + ", " + money(l.value)));
    if (l.key === "ebitda") {
      const ebit = st.lines.find((x) => x.key === "ebit");
      const da = st.lines.find((x) => x.key === "da");
      box.append(h("p", { class: "tag" }, isNum(l.value) ? "formed, not read" : "not formed"));
      box.append(isNum(l.value)
        ? h("p", null, "EBITDA is not a GAAP line, so nothing tags it. It is formed from the two lines that are: EBIT of ",
          mark(money(ebit.value), ebit.source), " plus D&A of ", mark(money(da.value), da.source), ".")
        : h("p", null, "EBITDA is EBIT plus D&A, and no twelve-month D&A could be built, so it is left empty rather than formed from part of a year."));
      return;
    }
    if (l.source === "derived") {
      box.append(h("p", { class: "tag" }, l.tag ? "us-gaap: " + l.tag.replace(/ ([+-]) /g, " $1 ") : "formed, not read"));
      box.append(h("p", null, "Formed from tagged balances rather than read as one: " + l.method.replace(/^derived: /, "") + "."));
      if (l.filed) box.append(h("p", null, "Balances as last filed on " + day(l.filed) + "."));
      return;
    }
    if (l.source === "default" && !isNum(l.value)) {
      box.append(h("p", { class: "tag" }, "not reported"));
      box.append(h("p", null, "No twelve-month figure could be built from what " + st.short_name + " tags for this line, so the statement leaves it empty and nothing downstream divides by it." + (l.note ? " " + l.note : "")));
      return;
    }
    box.append(h("p", { class: "tag" }, l.tag ? "us-gaap:" + l.tag : "no tag reports this concept"));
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
            h("td", { class: "num" }, mark(money(p.value), "formed"))));
        } else {
          rows.push(h("tr", null,
            h("td", null, span(p.start, p.end), h("small", null, p.form + " filed " + day(p.filed))),
            h("td", { class: "num" }, mark(money(p.value), "filing"))));
        }
      }
      if (l.periods.length > 1) {
        rows.push(h("tr", { class: "sum" }, h("td", null, "Twelve months"), h("td", { class: "num" }, money(l.value))));
      }
      box.append(h("table", { class: "periods" }, h("tbody", null, rows)));
    }
    if (l.unit === "shares") {
      box.append(h("p", null, "A weighted-average share count cannot be added or subtracted across periods, so the engine combines the periods as share-days and divides by the days in the year."));
    }
    if (l.note) box.append(h("p", null, l.note));
    const links = [];
    if (l.raw_url) links.push(h("a", { href: l.raw_url }, "Raw facts for this tag on data.sec.gov"));
    links.push(h("a", { href: st.edgar_url }, st.name + " on EDGAR"));
    box.append(h("p", null, links.map((a, i) => [i ? ". " : "", a]), "."));
  }

  function renderLegend() {
    append(clear(byId("statement-legend")), [
      h("span", null, mark("3,966.7", "filing"), " read from tagged facts in the filings"),
      h("span", null, mark("78.3", "formed"), " formed from other figures"),
      h("span", null, mark("not reported", "default"), " left empty, never guessed"),
    ]);
  }

  // ---------------------------------------------------------- the charts

  function football(fb, opts = {}) {
    const rows = fb.rows;
    const W = opts.width || 760, rowH = 34, top = 34, right = 48;
    const left = narrow(W) ? 116 : 190;
    const shortLabel = (l) => narrow(W) ? l.replace("52-week trading range", "52-week range").replace("Comps: ", "").replace("DCF: Gordon growth", "DCF, Gordon").replace("DCF: exit multiple", "DCF, exit") : l;
    const H = top + rows.length * rowH + 30;
    const vals = rows.flatMap((r) => [r.low, r.high]).concat([fb.price]).filter(isNum);
    const lo = 0, hi = Math.max(...vals) * 1.08;
    const x = (v) => left + ((v - lo) / (hi - lo)) * (W - left - right);
    const step = niceStep(hi - lo, narrow(W) ? 3 : 6);
    const ticks = [];
    for (let v = 0; v <= hi; v += step) ticks.push(v);
    const kids = [];
    for (const t of ticks) {
      kids.push(s("line", { class: "gridline", x1: x(t), x2: x(t), y1: top - 8, y2: H - 22 }));
      kids.push(s("text", { class: "chart-label", x: x(t), y: H - 6, "text-anchor": "middle" }, "$" + nf(0).format(t)));
    }
    rows.forEach((r, i) => {
      const y = top + i * rowH;
      const kind = /^52-week/.test(r.label) ? "range" : /^Comps/.test(r.label) ? "comps" : "dcf";
      const fill = kind === "range" ? "var(--range)" : kind === "comps" ? "var(--ink)" : "var(--model)";
      kids.push(s("text", { class: "chart-label", x: left - 12, y: y + rowH / 2 + 4, "text-anchor": "end" }, shortLabel(r.label)));
      const w = Math.max(x(r.high) - x(r.low), 2);
      kids.push(s("rect", { x: x(r.low), y: y + 8, width: w, height: rowH - 16, fill, rx: 1 },
        s("title", null, r.label + ": " + dollars(r.low) + " to " + dollars(r.high))));
      if (x(r.low) - left < 46) {
        // Too close to the row label for a value on its left: both go on the right.
        kids.push(s("text", { class: "chart-value", x: x(r.low) + w + 6, y: y + rowH / 2 + 4 }, dollars(r.low, 0) + " to " + dollars(r.high, 0)));
      } else {
        kids.push(s("text", { class: "chart-value", x: x(r.low) - 6, y: y + rowH / 2 + 4, "text-anchor": "end" }, dollars(r.low, 0)));
        kids.push(s("text", { class: "chart-value", x: x(r.low) + w + 6, y: y + rowH / 2 + 4 }, dollars(r.high, 0)));
      }
    });
    kids.push(s("line", { class: "price-line", x1: x(fb.price), x2: x(fb.price), y1: top - 14, y2: H - 22 }));
    const px = x(fb.price), flip = px > W - 120;
    kids.push(s("text", { class: "price-label", x: flip ? px - 6 : px + 6, y: top - 18, "text-anchor": flip ? "end" : "start" }, (opts.priceLabel || "Close") + " " + dollars(fb.price)));
    return h("figure", { class: "figure" },
      s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Football field: each method's value per share against the market price" }, kids),
      h("figcaption", null, "Value per share by method" + (opts.ttmEnd ? ", on the twelve months to " + day(opts.ttmEnd) : "") + ". The comps apply the peers' 25th to 75th percentile multiples, and each DCF bar spans its sensitivity grid."));
  }

  function niceStep(range, target) {
    const raw = range / target;
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const n = raw / pow;
    return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * pow;
  }

  // A grid of values, shaded from its own lowest to its highest cell, with
  // the base case outlined. ``diverging`` shades around zero instead.
  function heat(grid, opts) {
    const flat = grid.values.flat().filter(isNum);
    const min = Math.min(...flat), max = Math.max(...flat);
    const mid = [Math.floor(grid.index.length / 2), Math.floor(grid.columns.length / 2)];
    const shade = (v) => {
      if (!isNum(v)) return "";
      if (opts.diverging) {
        const m = Math.max(Math.abs(min), Math.abs(max)) || 1;
        const a = Math.min(Math.abs(v) / m, 1) * 0.55;
        return v < 0 ? "background: color-mix(in srgb, var(--bad) " + Math.round(a * 100) + "%, transparent)"
          : "background: color-mix(in srgb, var(--good) " + Math.round(a * 100) + "%, transparent)";
      }
      const a = max > min ? 0.08 + ((v - min) / (max - min)) * 0.5 : 0.2;
      return "background: color-mix(in srgb, var(--model) " + Math.round(a * 100) + "%, transparent)";
    };
    const head = h("tr", null, h("th", { scope: "col" }, opts.corner || ""), grid.columns.map((c) => h("th", { scope: "col" }, c)));
    const body = grid.index.map((r, i) => h("tr", null,
      h("th", { scope: "row" }, r),
      grid.values[i].map((v, j) => h("td", {
        style: shade(v),
        class: opts.markBase && i === mid[0] && j === mid[1] ? "base" : null,
      }, opts.format(v)))));
    return h("div", null,
      h("div", { class: "scroll" }, h("table", { class: "heat" }, h("thead", null, head), h("tbody", null, body))),
      opts.caption ? h("p", { class: "heat-caption" }, opts.caption) : null);
  }

  function bars(items, opts) {
    const W = opts.width || 560, rowH = 30, right = 52, top = 6;
    const left = narrow(W) ? 124 : 210;
    const H = top + items.length * rowH + 8;
    const max = opts.max || Math.max(...items.map((d) => d.value));
    const x = (v) => left + (v / max) * (W - left - right);
    const kids = [];
    items.forEach((d, i) => {
      const y = top + i * rowH;
      kids.push(s("text", { class: "chart-label" + (d.strong ? " chart-strong" : ""), x: left - 10, y: y + rowH / 2 + 4, "text-anchor": "end" }, d.label));
      kids.push(s("rect", { x: left, y: y + 6, width: Math.max(x(d.value) - left, 1), height: rowH - 12, fill: d.color || "var(--baseline)", "stroke-dasharray": d.dashed ? "3 2" : null, stroke: d.dashed ? "var(--ink-faint)" : null, "fill-opacity": d.dashed ? 0 : 1 }));
      kids.push(s("text", { class: "chart-value" + (d.strong ? " chart-strong" : ""), x: x(d.value) + 6, y: y + rowH / 2 + 4 }, fixed(d.value, 3)));
    });
    return s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": opts.label }, kids);
  }

  // ------------------------------------------------------- the valuation

  function renderValuation() {
    const c = companies[valued];
    const box = clear(byId("valuation-body"));
    const dcf = c.dcf || {};
    const comps = c.comps;
    const head = [
      figure(dollars(c.price.close), "close on " + day(c.price.date), "price"),
    ];
    if (dcf.per_share) {
      head.push(figure(dollars(dcf.per_share.gordon), "DCF per share, Gordon growth", "model"));
      if (isNum(dcf.per_share.value_driver)) head.push(figure(dollars(dcf.per_share.value_driver), "DCF per share, value driver"));
      head.push(figure(pct(dcf.wacc, 2), "WACC"));
    }
    if (comps && comps.implied && comps.implied.values.length) {
      const lows = comps.implied.values.map((r) => r[comps.implied.columns.indexOf("Implied price low")]);
      const highs = comps.implied.values.map((r) => r[comps.implied.columns.indexOf("Implied price high")]);
      head.push(figure(dollars(Math.min(...lows), 0) + " to " + dollars(Math.max(...highs), 0), "comps, interquartile multiples"));
    }
    box.append(h("div", { class: "figures" }, head));
    box.append(h("div", { class: "block" }, football(c.football, { width: widthOf("valuation-body"), ttmEnd: c.statements.ttm_end })));

    if (dcf.refused) {
      box.append(h("p", { class: "sub" }, "The DCF could not be formed: " + dcf.refused));
    } else if (dcf.projection) {
      const P = dcf.projection;
      const pctRows = new Set(["Growth", "EBIT margin"]);
      const shown = ["Revenue", "Growth", "EBIT", "EBIT margin", "NOPAT", "D&A", "Capex", "Change in NWC", "FCFF", "Discount factor", "PV"];
      const rows = shown.filter((r) => P.index.includes(r)).map((r) => {
        const vals = P.values[P.index.indexOf(r)];
        return h("tr", { class: r === "FCFF" ? "strong" : null },
          h("th", { scope: "row" }, r),
          vals.map((v) => h("td", { class: "num" }, pctRows.has(r) ? pct(v) : r === "Discount factor" ? fixed(v, 3) : money(v, Math.abs(v) >= 100 ? 0 : 1))));
      });
      const ev = dcf.enterprise_value, eq = dcf.equity_value, ps = dcf.per_share;
      const methods = [["gordon", "Gordon growth"], ["exit_multiple", "Exit multiple"], ["value_driver", "Value driver"]].filter(([k]) => isNum(ps[k]));
      const summary = methods.map(([k, label]) => h("tr", { class: dcf.headline === k ? "strong" : null },
        h("th", { scope: "row" }, label + (dcf.headline === k ? ", the headline" : "")),
        h("td", { class: "num" }, money(ev[k], 0)),
        h("td", { class: "num" }, money(eq[k], 0)),
        h("td", { class: "num" }, isNum(ps[k]) ? dollars(ps[k]) : "not formed")));
      box.append(h("div", { class: "grid-2 block" },
        h("div", null,
          h("h3", null, "Five-year projection, USD millions"),
          table(["", ...P.columns], rows),
          h("h3", { style: "margin-top:1.6rem" }, "Terminal values on the same cash flows"),
          table(["", "Enterprise value", "Equity value", "Per share"], summary),
          isNum(ps.exit_multiple) ? null : h("p", { class: "heat-caption" }, "No exit-multiple value: none of the peers has an EV/EBITDA the comps can use, and the engine does not invent one."),
          assumptionsTable()),
        h("div", null,
          h("h3", null, "Price per share as the WACC and terminal growth move"),
          c.sensitivity && c.sensitivity.growth
            ? heat(c.sensitivity.growth, { corner: "WACC", format: (v) => fixed(v, 1), markBase: true, caption: "Rows are the WACC, columns terminal growth. The base case is outlined, and shading runs from the grid's lowest value to its highest." })
            : null,
          c.sensitivity && c.sensitivity.exit
            ? [h("h3", { style: "margin-top:1.6rem" }, "Price per share as the WACC and exit multiple move"), heat(c.sensitivity.exit, { corner: "WACC", format: (v) => fixed(v, 1), markBase: true })]
            : null,
          h("h3", { style: "margin-top:1.6rem" }, "What the DCF checked"),
          notes(dcf.checks.slice(0, 4)))));
    }

    const bridgeRows = c.bridge.rows.map(([label, v]) => h("tr", { class: /^Enterprise value|^Equity value/.test(label) ? "strong" : null },
      h("th", { scope: "row" }, label), h("td", { class: "num" }, label === "Share price" ? dollars(v) : money(v))));
    const waccRows = c.wacc.rows.map((r) => h("tr", { class: r.label === "WACC" || r.label === "Cost of equity" ? "strong" : null },
      h("th", { scope: "row" }, r.label),
      h("td", { class: "num" }, r.kind === "rate" ? pct(r.value, 2) : r.kind === "beta" ? fixed(r.value, 3) : r.kind === "ratio" ? fixed(r.value, 2) : money(r.value, 0)),
      h("td", { class: "note" }, r.source)));
    box.append(h("div", { class: "grid-2 block" },
      h("div", null, h("h3", null, "Enterprise value bridge, USD millions"), table(["", ""], bridgeRows),
        h("p", { class: "heat-caption" }, "Convention: " + c.bridge.convention + ".")),
      h("div", null, h("h3", null, "Cost of capital"), table(["Input", "Value", "Source"], waccRows))));

    if (comps) {
      const T = comps.table;
      const fmtCol = (col, v) => /growth|margin/i.test(col) ? pct(v) : /^EV\/|^P\/E/.test(col) ? mult(v) : col === "Price" ? fixed(v, 2) : money(v, 0);
      const cols = ["Price", "Market cap", "EV", "Revenue", "Rev growth", "Gross margin", "EV/Revenue", "EV/Gross Profit", "EV/EBITDA", "P/E"].filter((x) => T.columns.includes(x));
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
        h("h3", null, "Trading comparables"),
        h("p", { class: "sub" }, "A multiple that cannot be formed, because EBITDA is a rounding error or a P/E runs to hundreds, prints as NM with its reason rather than being averaged in."),
        table(["", ...cols], rows),
        h("div", { style: "margin-top:1.4rem" }, table(["Implied value", "Peer p25", "Peer p75", "Price low", "Price high"], implied)),
        h("details", { class: "more" }, h("summary", null, "Why each NM is NM"), notes(comps.flags.map((f) => f.ticker + ": " + f.flag)))));
    }

    box.append(h("details", { class: "more" },
      h("summary", null, "Everything the engine noted while valuing " + valued),
      notes([...(dcf.checks || []), ...(dcf.notes || []), ...c.bridge.notes, ...c.wacc.notes, ...(comps ? comps.notes : [])])));
  }

  function assumptionsTable() {
    const A = D.dcf_assumptions;
    const rows = [
      ["Revenue growth", pct(A.revenue_growth_start, 0) + " in year 1, fading to " + pct(A.revenue_growth_terminal, 0) + " in year " + A.projection_years],
      ["EBIT margin", "today's, rising to " + pct(A.ebit_margin_terminal, 0)],
      ["Capex and D&A", pct(A.capex_pct_revenue, 1) + " and " + pct(A.da_pct_revenue, 1) + " of revenue"],
      ["Working capital", pct(A.nwc_pct_revenue, 0) + " of revenue"],
      ["Stock compensation", A.sbc_treatment === "expense" ? "charged as the expense it is" : "added back"],
      ["Terminal growth", pct(A.terminal_growth, 1)],
      ["Equity risk premium", pct(A.equity_risk_premium, 1)],
    ];
    return h("div", { style: "margin-top:1.6rem" },
      h("h3", null, "The assumptions, the same for all four"),
      h("p", { class: "sub" }, "The engine's defaults, written for a growth software company. Every one is a line in the assumptions file, so a different view is a different file, not different code."),
      table(["", ""], rows.map(([a, b]) => h("tr", null, h("th", { scope: "row" }, a), h("td", { class: "note" }, b))), { numeric: false }));
  }

  // ------------------------------------------------------- sum of the parts

  function renderSotp() {
    const S = D.sotp;
    const box = clear(byId("sotp-body"));
    box.append(h("div", { class: "section-head" },
      h("h2", { id: "sotp-title" }, "Disney, valued in parts"),
      h("p", null, "Disney reports three segments with very different economics, and a single multiple on the blended margin prices a theme park like a streaming service. The sum of the parts values each segment on its own multiple, read from the segment axis of the filing's XBRL, then takes off the corporate cost and walks down to a price per share."),
      h("p", null, "The multiples are typed into a plan, each with the sentence that justifies it; the engine has no default multiple. These are illustrative. Run on the filings known on " + day(S.as_of) + ", the day after the fiscal 2025 10-K, so the segments and the trailing twelve months cover the same year.")));

    const total = S.reported.reduce((a, r) => a + (r.revenue || 0), 0);
    const econ = S.reported.map((r) => h("tr", null, h("th", { scope: "row" }, r.name),
      h("td", { class: "num" }, mark(money(r.revenue, 0), "filing")),
      h("td", { class: "num" }, mark(money(r.operating_income, 0), "filing")),
      h("td", { class: "num" }, pct(r.margin)),
      h("td", { class: "num" }, pct(r.revenue / total))));
    const parts = S.parts.map((p) => h("tr", null, h("th", { scope: "row" }, p.name),
      h("td", { class: "num" }, money(p.metric_value, 0)),
      h("td", { class: "num" }, mult(p.multiple)),
      h("td", { class: "num" }, money(p.enterprise_value, 0)),
      h("td", { class: "note" }, p.source)));
    parts.push(h("tr", null, h("th", { scope: "row" }, "Corporate cost"),
      h("td", { class: "num" }, money(-S.corporate.cost, 0)),
      h("td", { class: "num" }, mult(S.corporate.multiple)),
      h("td", { class: "num" }, money(S.corporate.value, 0)),
      h("td", { class: "note" }, S.corporate.source)));

    const walk = new Map(S.walk);
    box.append(h("div", { class: "figures" },
      figure(dollars(S.per_share), "sum of the parts per share", "model"),
      figure(dollars(S.price), "close on " + day(S.as_of), "price"),
      figure(pct(S.gap.gap_pct), "gap to the market's enterprise value")));
    box.append(h("div", { class: "grid-2 block" },
      h("div", null, h("h3", null, "Fiscal 2025 segments, USD millions"),
        table(["", "Revenue", "Operating income", "Margin", "Share of revenue"], econ),
        h("p", { class: "heat-caption" }, "Experiences earns " + pct(S.reported.find((r) => r.name === "Experiences").margin) + " on its revenue and Entertainment " + pct(S.reported.find((r) => r.name === "Entertainment").margin) + "; no single multiple describes both.")),
      h("div", null, h("h3", null, "From the parts to a price per share"), waterfall(S, walk, widthOf("sotp-body", "half")))));
    box.append(h("div", { class: "block" }, h("h3", null, "Each part on its own multiple, USD millions"),
      table(["", "EBITDA", "Multiple", "Enterprise value", "Where the multiple came from"], parts)));
    box.append(h("details", { class: "more" }, h("summary", null, "What the sum of the parts checked"), notes([...S.checks, ...S.flags, ...S.notes])));
  }

  function waterfall(S, walk, W = 520) {
    const steps = [
      ...S.parts.map((p) => ({ label: p.name, value: p.enterprise_value, kind: "part" })),
      { label: "Corporate cost", value: S.corporate.value, kind: "less" },
      { label: "Enterprise value", value: walk.get("Enterprise value, sum of the parts"), kind: "total" },
      { label: "Net debt and other claims", value: walk.get("Equity value") - walk.get("Enterprise value, sum of the parts"), kind: "less" },
      { label: "Equity value", value: walk.get("Equity value"), kind: "total" },
    ];
    const rowH = 32, right = 64, top = 4;
    const left = narrow(W) ? 140 : 170;
    const H = top + steps.length * rowH + 4;
    const max = Math.max(...steps.map((d) => d.kind === "total" ? d.value : 0), walk.get("Gross value of the parts"));
    const x = (v) => left + (v / max) * (W - left - right);
    let run = 0;
    const kids = [];
    steps.forEach((d, i) => {
      const y = top + i * rowH;
      let a, b;
      if (d.kind === "total") { a = 0; b = d.value; run = d.value; }
      else { a = run; b = run + d.value; run = b; }
      const lo = Math.min(a, b), hi = Math.max(a, b);
      const fill = d.kind === "total" ? "var(--ink)" : d.kind === "less" ? "var(--price)" : "var(--model)";
      kids.push(s("text", { class: "chart-label" + (d.kind === "total" ? " chart-strong" : ""), x: left - 10, y: y + rowH / 2 + 4, "text-anchor": "end" }, d.label));
      kids.push(s("rect", { x: x(lo), y: y + 7, width: Math.max(x(hi) - x(lo), 1.5), height: rowH - 14, fill }));
      kids.push(s("text", { class: "chart-value", x: x(hi) + 6, y: y + rowH / 2 + 4 }, money(d.value, 0)));
    });
    return h("figure", { class: "figure" }, s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Waterfall from segment values to equity value" }, kids),
      h("figcaption", null, "USD millions. Equity value " + money(walk.get("Equity value"), 0) + " over the diluted share count is " + dollars(S.per_share) + " a share."));
  }

  // --------------------------------------------------------------- merger

  function renderMerger() {
    const M = D.merger;
    const box = clear(byId("merger-body"));
    const C = new Map(M.consideration), A = new Map(M.accretion);
    box.append(h("div", { class: "section-head" },
      h("h2", { id: "merger-title" }, M.acquirer.name + " buys " + M.target.name),
      h("p", null, "The merger model runs on the same statements. " + M.acquirer.ticker + " pays a " + pct(C.get("Premium to unaffected price"), 0) + " premium for " + M.target.ticker + ", " + pct(C.get("Mix: cash"), 0) + " in cash raised as new debt and " + pct(C.get("Mix: stock"), 0) + " in its own stock. Year one on trailing figures, before any synergies.")));
    box.append(h("div", { class: "figures" },
      figure(dollars(C.get("Offer price per share")), "offer per " + M.target.ticker + " share"),
      figure(money(C.get("Equity purchase price"), 0), "equity purchase price, USD mm"),
      figure(dollars(A.get("Accretion / (dilution), $")), "EPS accretion or (dilution)", "price"),
      figure(money(M.breakeven_synergies, 0), "pre-tax synergies to break even, USD mm", "model")));
    const accRows = M.accretion.map(([label, v]) => h("tr", { class: /^Pro forma net income|^Accretion/.test(label) ? "strong" : null },
      h("th", { scope: "row" }, label),
      h("td", { class: "num" }, /EPS|Accretion/.test(label) ? dollars(v, 3) : money(v, 1))));
    const su = M.sources_uses.map(([side, label, v]) => h("tr", { class: side === "Total" ? "strong" : null },
      h("th", { scope: "row" }, label), h("td", { class: "note" }, side === "Total" ? "" : side), h("td", { class: "num" }, money(v, 0))));
    box.append(h("div", { class: "grid-2 block" },
      h("div", null, h("h3", null, "Year-one accretion, USD millions"), table(["", ""], accRows)),
      h("div", null, h("h3", null, M.sensitivity.label + ", by premium and the share paid in stock"),
        heat(M.sensitivity, { corner: "Premium", diverging: true, format: (v) => fixed(v, 1), markBase: false,
          caption: "Red is dilutive, green accretive. Debt is the dearer currency here: the after-tax interest on the new debt is " +
            money(-A.get("- After-tax interest on new debt"), 0) + "mm a year against " + M.acquirer.ticker + "'s " +
            money(A.get(M.acquirer.ticker + " net income (standalone)"), 0) + "mm of net income, so paying in stock dilutes far less." }))));
    const contrib = M.contribution.map((r) => h("tr", null, h("th", { scope: "row" }, r.metric),
      h("td", { class: "num" }, money(r.acquirer, 0)), h("td", { class: "num" }, pct(r.acquirer_pct)),
      h("td", { class: "num" }, money(r.target, 0)), h("td", { class: "num" }, pct(r.target_pct))));
    box.append(h("div", { class: "grid-2 block" },
      h("div", null, h("h3", null, "Sources and uses, USD millions"), table(["", "", ""], su)),
      h("div", null, h("h3", null, "Contribution against ownership"), table(["", M.acquirer.ticker, "%", M.target.ticker, "%"], contrib),
        h("p", { class: "heat-caption" }, M.target.ticker + "'s holders end up with " + pct(M.ownership.target) + " of the combined shares for " + pct(M.contribution[0].target_pct) + " of the combined revenue, because " + pct(new Map(M.consideration).get("Mix: cash"), 0) + " of the price is paid in cash."))));
    box.append(h("details", { class: "more" }, h("summary", null, "What the merger model checked"), notes([...M.checks, ...M.notes])));
  }

  // ----------------------------------------------------------- peer model

  let queryIndex = null;

  function renderPeers() {
    const E = D.encoder;
    const box = clear(byId("peers-body"));
    if (!E) return;
    const H = E.headline;
    box.append(h("div", { class: "section-head" },
      h("h2", { id: "peers-title" }, "Who are a company's peers?"),
      h("p", null, "Every year a company's proxy statement names the peer group its board benchmarks pay against: a dated, signed statement of whom it considers comparable. The model learns from " + E.groups + " of those groups, disclosed by " + E.filers + " companies, and ranks a universe of " + E.universe + " companies by similarity to each one: " + E.universe_from_seed + " from a technology, media and telecom seed, and " + (E.universe - E.universe_from_seed) + " more that at least three of their proxies named, which brings in the odd utility or REIT."),
      h("p", null, "Two towers, written from scratch in NumPy, embed each company: one from " + E.model.fundamentals + " point-in-time fundamentals built from its XBRL, one from the business description in its 10-K. Training pulls a company toward the peers it named, with the InfoNCE loss. The score below is walked forward through time over " + H.folds + " folds with a " + H.embargo_days + "-day embargo: each of the " + H.queries + " proxy statements scored, filed by " + H.companies + " companies over several years, is ranked by a model that had not seen it.")));
    box.append(h("div", { class: "figures" },
      figure(fixed(H.encoder, 3), "NDCG@" + E.k + ", the model", "model"),
      figure(fixed(H.popularity, 3), "NDCG@" + E.k + ", naming the most-named companies"),
      figure(pct(H.win_rate, 0), "of " + H.queries + " proxies where the model ranks better"),
      figure(pct(H.company_win_rate, 0), "of the " + H.companies + " companies, counting each once")));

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
    const items = order.map((m) => ({ label: label[m.method] || m.method, value: m.ndcg, color: m.method === "encoder" ? "var(--model)" : "var(--baseline)", strong: m.method === "encoder" }));
    items.push({ label: "Random order", value: H.random, dashed: true });
    const diffs = E.queries.map((q) => q.ndcg.encoder - q.ndcg["popularity prior"]).sort((a, b) => b - a);
    box.append(h("div", { class: "grid-2 block" },
      h("figure", { class: "figure" }, h("h3", null, "NDCG@" + E.k + " on the same " + H.queries + " proxies"), bars(items, { label: "NDCG at 10 by method", max: 1, width: widthOf("peers-body", "half") }),
        h("figcaption", null, "The four middle rows are what each input scores with no learning on top. The model beats every one of them, and the most-named companies score " + fixed(H.popularity, 2) + ".")),
      h("figure", { class: "figure" }, h("h3", null, "Proxy by proxy, the model against the most-named list"), strip(diffs, widthOf("peers-body", "half")),
        h("figcaption", null, "One bar per proxy statement: the model's NDCG@" + E.k + " less the baseline's, sorted. " + pct(H.win_rate, 0) + " sit above the line. The paired mean lift is " + fixed(H.lift, 3) + " with a standard error of " + fixed(H.standard_error, 3) + "."))));

    box.append(explorer(E));

    box.append(h("div", { class: "grid-2 block", style: "margin-top:3rem" },
      h("figure", { class: "figure" }, h("h3", null, "Training: InfoNCE loss by epoch"), E.training ? lossChart(E.training, widthOf("peers-body", "half")) : null,
        h("figcaption", null, "The production fit, " + E.model.parameters.toLocaleString("en-US") + " parameters, on the " + E.model.pairs_through.toLocaleString("en-US") + " pairs disclosed through " + day(E.model.trained_through) + ": the most recent " + E.model.held_out_pairs.toLocaleString("en-US") + " are held out to decide when to stop, the other " + E.model.trained_pairs.toLocaleString("en-US") + " trained on, and the epoch with the lowest held-out loss, " + (E.training ? E.training.best_epoch : "") + ", is kept. The held-out loss sits lower because its batches are smaller, and InfoNCE scores each pair against everything else in its batch.")),
      h("figure", { class: "figure" }, h("h3", null, "Every gradient, checked against finite differences"), gradChart(E.gradient_checks, widthOf("peers-body", "half")),
        h("figcaption", null, "The largest relative gap between each hand-written gradient and a central finite difference. The test suite holds every one under 1e-6. The two red rows are broken on purpose and the check catches both."))));

    const M = E.model;
    box.append(h("div", { class: "grid-2 block" },
      h("div", null, h("h3", null, "The model"), table(["", ""], [
        ["Towers", "fundamentals and business description, each " + M.hidden.join(", ") + " hidden units with tanh, then " + M.dim + " dimensions on the unit sphere"],
        ["Blend", "the two embeddings weighted " + fixed(1 - M.text_weight, 1) + " and " + fixed(M.text_weight, 1) + ", so a dot product is the weighted mean of the two cosines"],
        ["Loss", "InfoNCE with in-batch negatives, temperature " + M.temperature],
        ["Optimiser", "Adam, learning rate " + M.learning_rate + ", decoupled weight decay " + M.weight_decay + ", dropout " + M.dropout],
        ["Inputs", M.fundamentals + " fundamentals and " + M.missing_flags + " missing-data flags, and a " + M.text_dim + "-dimension SVD of the 10-K's Item 1"],
        ["Parameters", M.parameters.toLocaleString("en-US")],
      ].map(([a, b]) => h("tr", null, h("th", { scope: "row" }, a), h("td", { class: "note" }, b))), { numeric: false })),
      h("div", null, h("h3", null, "Where it is weak"), notes([
        "A company that had disclosed a peer group inside its training window scores " + fixed(E.warm.ndcg, 2) + "; one that had not scores " + fixed(E.cold.ndcg, 2) + ". techval peers says which case a company is before it prints the list.",
        "The labels are compensation peer groups, which lean toward the filer's labour market and size band, and the model inherits both.",
        E.named_outside_universe.toLocaleString("en-US") + " of the " + E.named_peers.toLocaleString("en-US") + " peers named in the scored proxies are outside the universe, mostly listed companies whose features or business description could not be built (" + E.outside_most_named.map((o) => o.ticker).join(", ") + ") and some acquired mid-sample. No method can rank them, which caps recall at " + pct(E.recall_ceiling) + " for all of them alike.",
        "The labels are parsed out of proxy text automatically, and a few names resolve to the wrong company: " + E.misread.map((m, i) => m.ticker + (m.name ? " (" + m.name + ")" : "") + (i ? " in " : " appears in ") + m.groups).join(", and ") + " of the groups the model learns from. The scores are on the labels as parsed.",
        "Each company is scored once per proxy, and a company's proxies repeat most of one peer table, so the " + H.queries + " are not independent. Counting each company once, by averaging its proxies, the model still beats the baseline for " + pct(H.company_win_rate, 0) + " of the " + H.companies + " companies, with a t-statistic of " + fixed(H.company_t, 1) + " against " + fixed(H.t, 1) + " on the proxies.",
        "It does not win by naming popular companies: the rank correlation between its orderings and the popularity order is " + fixed(E.collapse, 2) + ".",
      ]))));
  }

  function strip(diffs, W = 560) {
    const H = 190, left = 34, right = 6, top = 10, bottom = 24;
    const lo = Math.min(...diffs, -0.4), hi = Math.max(...diffs, 0.8);
    const y = (v) => top + ((hi - v) / (hi - lo)) * (H - top - bottom);
    const bw = (W - left - right) / diffs.length;
    const kids = [];
    for (const t of [-0.5, 0, 0.5, 1]) {
      if (t < lo || t > hi) continue;
      kids.push(s("line", { class: "gridline", x1: left, x2: W - right, y1: y(t), y2: y(t), stroke: t === 0 ? "var(--ink)" : null }));
      kids.push(s("text", { class: "chart-label", x: left - 6, y: y(t) + 4, "text-anchor": "end" }, (t > 0 ? "+" : "") + t.toFixed(1)));
    }
    diffs.forEach((d, i) => {
      const x = left + i * bw;
      kids.push(s("rect", { x, y: Math.min(y(d), y(0)), width: Math.max(bw - 0.6, 0.6), height: Math.max(Math.abs(y(d) - y(0)), 0.8), fill: d > 0 ? "var(--model)" : "var(--baseline)" }));
    });
    const wins = diffs.filter((d) => d > 0).length;
    kids.push(s("line", { x1: left + wins * bw, x2: left + wins * bw, y1: top, y2: H - bottom, stroke: "var(--ink-faint)", "stroke-dasharray": "3 3" }));
    kids.push(s("text", { class: "chart-label", x: left + wins * bw - 6, y: H - 8, "text-anchor": "end" }, wins + " of " + diffs.length + " above zero"));
    return s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": wins + " of " + diffs.length + " proxies where the model beats the baseline" }, kids);
  }

  function lossChart(T, W = 560) {
    const H = 214, left = 40, right = 14, top = 28, bottom = 30;
    const all = T.train_loss.concat(T.val_loss).filter(isNum);
    const lo = Math.floor(Math.min(...all) * 2) / 2, hi = Math.ceil(Math.max(...all) * 2) / 2;
    const n = T.train_loss.length;
    const x = (i) => left + (i / Math.max(n - 1, 1)) * (W - left - right);
    const y = (v) => top + ((hi - v) / (hi - lo)) * (H - top - bottom);
    const kids = [];
    for (let v = lo; v <= hi + 1e-9; v += 0.5) {
      kids.push(s("line", { class: "gridline", x1: left, x2: W - right, y1: y(v), y2: y(v) }));
      kids.push(s("text", { class: "chart-label", x: left - 8, y: y(v) + 4, "text-anchor": "end" }, v.toFixed(1)));
    }
    const path = (arr) => arr.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
    const best = T.best_epoch - 1;
    kids.push(s("line", { x1: x(best), x2: x(best), y1: top, y2: H - bottom, stroke: "var(--ink-faint)", "stroke-dasharray": "3 3" }));
    kids.push(s("text", { class: "chart-label", x: x(best) + 5, y: H - bottom - 6 }, "kept: epoch " + T.best_epoch));
    kids.push(s("path", { d: path(T.train_loss), fill: "none", stroke: "var(--ink)", "stroke-width": 2 }));
    kids.push(s("path", { d: path(T.val_loss), fill: "none", stroke: "var(--model)", "stroke-width": 2 }));
    const key = (x0, color, label) => [
      s("line", { x1: x0, x2: x0 + 18, y1: 10, y2: 10, stroke: color, "stroke-width": 2 }),
      s("text", { class: "chart-label", x: x0 + 24, y: 14 }, label)];
    kids.push(key(left, "var(--ink)", "training pairs"), key(left + 130, "var(--model)", "held-out pairs"));
    for (const e of [1, Math.round(n / 2), n]) {
      kids.push(s("text", { class: "chart-label", x: x(e - 1), y: H - 8, "text-anchor": e === 1 ? "start" : e === n ? "end" : "middle" }, "epoch " + e));
    }
    return s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Training and held-out loss by epoch" }, kids);
  }

  function gradChart(checks, W = 560) {
    const rowH = 26, right = 52, top = 22;
    const left = narrow(W) ? 150 : 190;
    const H = top + checks.length * rowH + 22;
    const lo = -12, hi = 0;
    const x = (v) => left + ((Math.log10(Math.max(v, 1e-12)) - lo) / (hi - lo)) * (W - left - right);
    const kids = [];
    for (let e = lo; e <= hi; e += 3) {
      kids.push(s("line", { class: "gridline", x1: x(Math.pow(10, e)), x2: x(Math.pow(10, e)), y1: top - 6, y2: H - 18 }));
      kids.push(s("text", { class: "chart-label", x: x(Math.pow(10, e)), y: H - 4, "text-anchor": "middle" }, e === 0 ? "1" : "1e" + e));
    }
    kids.push(s("line", { x1: x(1e-6), x2: x(1e-6), y1: top - 14, y2: H - 18, stroke: "var(--price)", "stroke-width": 1.5, "stroke-dasharray": "4 3" }));
    kids.push(s("text", { class: "price-label", x: x(1e-6) + 5, y: top - 8 }, "the test's bar, 1e-6"));
    checks.forEach((c, i) => {
      const yy = top + i * rowH + rowH / 2;
      const color = c.broken_on_purpose ? "var(--price)" : "var(--model)";
      kids.push(s("text", { class: "chart-label", x: left - 10, y: yy + 4, "text-anchor": "end" }, c.component));
      kids.push(s("line", { x1: x(1e-12), x2: x(c.max_relative_error), y1: yy, y2: yy, stroke: "var(--rule)" }));
      kids.push(s("circle", { cx: x(c.max_relative_error), cy: yy, r: 5, fill: color }, s("title", null, c.component + ": " + c.what + ", " + c.max_relative_error.toExponential(1))));
      kids.push(s("text", { class: "chart-value", x: x(c.max_relative_error) + 9, y: yy + 4 }, c.max_relative_error.toExponential(1)));
    });
    return s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Largest relative gradient error per component, log scale" }, kids);
  }

  // -------------------------------------------------------------- explorer

  function explorer(E) {
    const queries = E.queries;
    if (queryIndex === null) {
      const start = queries.findIndex((q) => q.ticker === "DDOG");
      queryIndex = start >= 0 ? start : 0;
    }
    const name = (t) => E.names[t] || "";
    const select = h("select", { id: "query", on: { change: (ev) => { queryIndex = Number(ev.target.value); draw(); } } },
      queries.map((q, i) => h("option", { value: String(i) }, name(q.ticker) + " (" + q.ticker + "), proxy filed " + day(q.filed))));
    const body = h("div");
    const wrap = h("div", { class: "explorer block" },
      h("h3", null, "Pick a company and compare the lists"),
      h("p", { class: "sub" }, "For each company, the peers its proxy named, beside the ten the model ranked highest before that proxy was filed, and the baseline's ten: the companies earlier proxies named most often, in the same order whoever is asking. Blue marks a named peer that the list found."),
      h("div", { class: "explorer-controls" },
        h("label", { for: "query" }, "Company and proxy", select),
        h("button", { class: "step", type: "button", on: { click: () => { queryIndex = (queryIndex - 1 + queries.length) % queries.length; draw(); } } }, "Previous"),
        h("button", { class: "step", type: "button", on: { click: () => { queryIndex = (queryIndex + 1) % queries.length; draw(); } } }, "Next")),
      body);

    function draw() {
      select.value = String(queryIndex);
      const q = queries[queryIndex];
      const disclosed = new Set(q.disclosed);
      const ranked = (method) => q.ranked[method].map((t, i) => h("li", { class: disclosed.has(t) ? "hit" : null },
        h("span", { class: "rank" }, String(i + 1)), h("span", { class: "tk" }, t), h("span", { class: "nm" }, name(t))));
      const foundByModel = new Set(q.ranked.encoder);
      const hits = (m) => q.ranked[m].filter((t) => disclosed.has(t)).length;
      clear(body).append(
        h("div", { class: "query-head" },
          h("h3", null, (name(q.ticker) || q.ticker) + ", proxy filed " + day(q.filed)),
          h("p", null,
            h("span", { class: "start-note", title: q.warm
              ? "An earlier proxy of this company's was in the model's training window, so it was fitted toward this company's own answer."
              : "No proxy of this company's was in the training window: the harder case, where the model scores " + fixed(E.cold.ndcg, 2) + " on average against " + fixed(E.warm.ndcg, 2) + "." },
              q.warm ? "Warm start: its earlier proxies were trained on" : "Cold start: no proxy of its own in training"),
            "Ranked on the features of " + day(q.panel_date) + ", the panel before the proxy. ",
            q.proxy_url ? h("a", { href: q.proxy_url }, "Open the proxy on sec.gov") : null)),
        h("div", { class: "lists" },
          h("div", { class: "list" },
            h("h4", null, "Named in the proxy"),
            h("p", { class: "score" }, q.disclosed.length + " peers"),
            h("ul", null, q.disclosed.map((t) => h("li", { class: foundByModel.has(t) ? "found" : null },
              h("span", { class: "tk" }, t), h("span", { class: "nm" }, name(t)))))),
          h("div", { class: "list" },
            h("h4", null, "The model's top 10"),
            h("p", { class: "score" }, hits("encoder") + " of 10 named, NDCG@10 " + fixed(q.ndcg.encoder, 2)),
            h("ol", null, ranked("encoder"))),
          h("div", { class: "list" },
            h("h4", null, "Most-named companies"),
            h("p", { class: "score" }, hits("popularity prior") + " of 10 named, NDCG@10 " + fixed(q.ndcg["popularity prior"], 2)),
            h("ol", null, ranked("popularity prior")))));
    }
    draw();
    return wrap;
  }

  // ---------------------------------------------------------------- footer

  function renderFooter() {
    append(clear(byId("footer-body")), [
      h("p", null, "Built by ", h("code", null, "python -m techval.showcase"), " from the filings recorded on " + day(D.meta.as_of) + " and committed under tests/fixtures. Prices are the recorded daily closes and the risk-free rate is pinned at " + pct(D.meta.risk_free, 2) + ", so the page is the same on every machine."),
      h("p", null, h("a", { href: D.meta.repository }, "Source on GitHub"), ". ",
        h("a", { href: D.meta.repository + "/blob/main/docs/methodology.md" }, "Methodology"), ". MIT licence."),
    ]);
  }

  let drawnAt = window.innerWidth;
  window.addEventListener("resize", () => {
    clearTimeout(window.__techvalResize);
    window.__techvalResize = setTimeout(() => {
      if (Math.abs(window.innerWidth - drawnAt) < 40) return;
      drawnAt = window.innerWidth;
      renderValuation();
      renderSotp();
      renderPeers();
    }, 150);
  });

  renderHero();
  renderSwitchers();
  renderStatements();
  renderLegend();
  renderValuation();
  renderSotp();
  renderMerger();
  renderPeers();
  renderFooter();
})();
