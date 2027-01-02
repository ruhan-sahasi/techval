/* Charts on strips of the recorder's paper.
 *
 * The disc is for what comes round once a year. What only has to be compared
 * lies on a straight strip of the same paper, with the same net: a line each
 * fifth step, heavier and with its figure each tenth. Each mark is in the ink
 * of the pen it belongs to.
 *
 * Every function here takes figures the engine printed and a width, and
 * returns the drawing. Nothing is computed but where things go.
 */
(function (root) {
  "use strict";

  const { MINUS, isNum, dollars, cash, share, about, fixed, sci, s, h, rover, svgX } = PAGE;
  const { rings } = DISC;

  // The sheet a chart is drawn on runs a little past the words above it.
  const PAD = 16;
  const sheet = (W, H, kids, pad = PAD) => s("svg", { class: "strip-chart", viewBox: [-pad, -10, W + 2 * pad, H + 20].join(" ") }, kids);

  /** A strip of paper from lo to hi, and the x of any value on it. after: room past
   * the end of the scale, for a figure that stands beyond its stroke. */
  function paper({ W, left = 0, top, height, lo = 0, hi, step, every = 10, pad = 16, after = 0, bands = 0, figure }) {
    const end = top + height;
    const x = (v) => left + pad + ((v - lo) / (hi - lo)) * (W - left - 2 * pad - after);
    const kids = [s("rect", { class: "paper-body", x: left, y: top, width: W - left, height })];
    for (let i = 0; i < bands; i += 2) kids.push(s("rect", { class: "tint", x: left, y: top + (i * height) / bands, width: W - left, height: height / bands }));
    for (let k = Math.ceil(lo / step - 1e-6); k * step <= hi + step * 1e-6; k++) {
      const at = x(k * step), heavy = k % every === 0;
      if (!heavy && k % (every / 2)) continue;
      kids.push(s("line", { class: "net " + (heavy ? "heavy" : "mid"), x1: at, x2: at, y1: top, y2: end }));
      if (heavy) {
        const first = at - left < 30, last = W - at < 30;
        kids.push(s("text", { class: "strip-figure", x: first ? left + 2 : last ? W - 2 : at, y: end + 21, "text-anchor": first ? "start" : last ? "end" : "middle" }, figure(k * step || 0)));
      }
    }
    kids.push(s("path", { class: "edge", d: "M" + left + " " + top + "H" + W + "M" + left + " " + end + "H" + W }));
    return { x, end, kids };
  }

  // A pen's nib seen from above its point, standing on (x, y).
  const nibDown = (x, y) => "M" + x + " " + y + "l-8 -12v-20h16v20z";

  // The labels stand left of the paper, or over each stroke where the strip is slim.
  const roomFor = (labels, W) => W < 640 ? 0 : Math.round(Math.max(...labels.map((t) => t.length)) * 7.9) + 22;

  const ROW = 48; // as tall as the buttons its rows stand level with

  /** What techval makes of each company beside its price, all on one scale: two
   * pens to a row, and the distance between them. */
  function gaps(rows, { width: W, choose }) {
    const scale = rings(Math.max(...rows.flatMap((r) => [r.price, r.value]).filter(isNum)) * 1.04, 32);
    const { x, end, kids } = paper({ W, top: 0, height: rows.length * ROW, hi: scale.top, step: scale.step, bands: rows.length, figure: (v) => about(v, scale.top) });
    rows.forEach((r, i) => {
      const y = (i + 1) * ROW - 7;
      const marks = [["value", r.value], ["price", r.price]].filter(([, v]) => isNum(v)).map(([pen, v]) => ({ pen, x: x(Math.max(v, 0)), text: v <= 0 ? "nothing" : W < 420 ? about(v, v) : cash(v) })).sort((a, b) => a.x - b.x);
      const g = s("g", { class: "row gap" + (r.on ? " is-on" : ""), on: { click: () => choose(r.key) } }, s("rect", { class: "hit", y: i * ROW, width: W, height: ROW }));
      if (marks.length > 1) g.append(s("line", { class: "gap-line", x1: marks[0].x, x2: marks[1].x, y1: y, y2: y }));
      // A figure stands right of its own pen. Where two pens are too close for that,
      // or the scale ends, the two stand in a row, in the order of the pens, and on
      // the narrowest strip one over the other.
      const [a, b] = marks, wide = (m) => m.text.length * 10.2, before = a && a.x - 14;
      const put = (m, at, anchor, lower = 0) => g.append(s("path", { class: "nib-down " + m.pen, d: nibDown(m.x, y) }),
        s("text", { class: "strip-value " + m.pen, x: at, y: y - 11 + lower, "text-anchor": anchor }, m.text));
      if (!b) { if (a) put(a, a.x + 14, "start"); }
      else {
        const between = b.x - a.x - 26, after = W - b.x - 14;
        if (between > wide(a) && after > wide(b)) { put(a, a.x + 14, "start"); put(b, b.x + 14, "start"); }
        else if (between > wide(a) + wide(b) + 12) { put(a, a.x + 14, "start"); put(b, b.x - 14, "end"); }
        else if (before > wide(a) && after > wide(b)) { put(a, before, "end"); put(b, b.x + 14, "start"); }
        else if (before > wide(a) && between > wide(b)) { put(a, before, "end"); put(b, b.x - 14, "end"); }
        else if (after > wide(a) + wide(b) + 12) { put(a, b.x + 14, "start"); put(b, b.x + 26 + wide(a), "start"); }
        else if (before > wide(a) + wide(b) + 12) { put(a, before - wide(b) - 12, "end"); put(b, before, "end"); }
        else {
          const most = Math.max(wide(a), wide(b));
          const spot = after > most ? [b.x + 14, "start"] : between > most ? [a.x + 14, "start"] : [before, "end"];
          put(a, ...spot, -10);
          put(b, ...spot, 9);
        }
      }
      kids.push(g);
    });
    const svg = sheet(W, end + 24, kids, 0);
    svg.setAttribute("viewBox", "0 0 " + W + " " + (end + 30));
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", rows.map((r) => r.name + (isNum(r.value) ? ", techval’s value " + share(r.value) : "") + ", price " + cash(r.price)).join("; ") + ".");
    return svg;
  }

  /** The ways of valuing one share, each from its lowest to its highest. */
  function methods(fb, { width: W, point, priceWord }) {
    const rows = fb.rows.filter((r) => isNum(r.low) && isNum(r.high));
    const left = roomFor(rows.map((r) => r.label), W), slim = !left;
    const rowH = slim ? 68 : 54, top = 46;
    const scale = rings(Math.max(fb.price, ...rows.map((r) => r.high)) * 1.06, W < 800 ? 16 : 32);
    // Too near the strip's edge for a figure before the stroke, both stand after it,
    // and the scale ends early enough for them.
    const near = (x, r) => x(r.low) - left < 64;
    const beyond = (x, r) => near(x, r) ? about(r.low, r.high) + " to " + about(r.high, r.high) : about(r.high, r.high);
    let strip, after = slim ? 44 : 34;
    for (let over = 1; over > 0; after += over) {
      strip = paper({ W, left, top, height: rows.length * rowH, hi: scale.top, step: scale.step, bands: rows.length, after, figure: (v) => about(v, scale.top) });
      over = Math.ceil(Math.max(...rows.map((r) => strip.x(r.high) + 17 + beyond(strip.x, r).length * 9.4 - W)));
    }
    const { x, end, kids } = strip;
    const items = [], names = []; // the names lie over the price's line, which runs past them
    rows.forEach((r, i) => {
      const pen = /^52-week/.test(r.label) ? "price" : /^Comps/.test(r.label) ? "peers" : "value";
      const y = top + i * rowH + (slim ? 47 : rowH / 2);
      // The round ends of the stroke lie inside what it spans.
      const a = x(r.low), b = Math.max(x(r.high), a + 1), cap = Math.min(6, (b - a) / 2 - 0.5);
      const d = "M" + (a + cap) + " " + y + "H" + (b - cap);
      const on = point && point.label === r.label && isNum(point.value) ? point.value : null;
      const stroke = s("path", { class: "stroke " + pen, d });
      // Over its stroke, a label stands clear of the nib there: before it, or else after it.
      const nibAt = on === null ? W : x(Math.max(on, 0)), long = r.label.length * 7.9;
      names.push(s("text", { class: "strip-label" + (slim ? " on-paper" : ""), x: !slim ? 0 : nibAt > long + 22 ? 10 : Math.min(nibAt + 16, W - long), y: slim ? y - 23 : y + 6 }, r.label));
      const g = s("g", { class: "row" }, s("path", { class: "stroke white", d }), stroke);
      const value = (at, anchor, text) => g.append(s("text", { class: "strip-value " + pen, x: at, y: y + 6, "text-anchor": anchor }, text));
      if (!near(x, r)) value(a - 15, "end", about(r.low, r.high));
      value(b + 15, "start", beyond(x, r));
      if (on !== null) g.append(s("path", { class: "nib-down value", d: nibDown(nibAt, y - 5) }));
      kids.push(g);
      items.push({
        el: g,
        lines: [dollars(r.low) + " to " + dollars(r.high), r.label + (on !== null ? ", headline " + dollars(on) : "")],
        anchor: () => stroke.getBoundingClientRect(),
      });
    });
    const px = x(fb.price), flip = px > W - 190;
    kids.push(
      s("line", { class: "price-line", x1: px, x2: px, y1: top, y2: end }),
      s("path", { class: "nib-down price", d: nibDown(px, top + 2) }),
      s("text", { class: "strip-value price", x: px + (flip ? -18 : 18), y: top - 16, "text-anchor": flip ? "end" : "start" }, cash(fb.price) + " " + priceWord), names);
    const svg = sheet(W, end + 24, kids);
    rover(svg, "methods", items, "Value per share by method against the " + priceWord + " of " + dollars(fb.price) + ": " +
      rows.map((r) => r.label + ", " + dollars(r.low) + " to " + dollars(r.high)).join("; ") + ".");
    return svg;
  }

  /** One score each, drawn from nothing: {label, value, pen}. */
  function scores(items, { width: W, name, label, ref }) {
    const left = roomFor(items.map((d) => d.label), W), slim = !left;
    const rowH = slim ? 62 : 46, top = 40;
    const { x, end, kids } = paper({ W, left, top, height: items.length * rowH, hi: 1, step: 0.05, bands: items.length, figure: (v) => fixed(v, v ? 1 : 0) });
    if (ref) kids.push(s("line", { class: "ref-line", x1: x(ref.value), x2: x(ref.value), y1: top - 10, y2: end }));
    const marks = items.map((d, i) => {
      const y = top + i * rowH + (slim ? 43 : rowH / 2), path = "M" + (x(0) + 6) + " " + y + "H" + Math.max(x(d.value) - 6, x(0) + 7);
      const stroke = s("path", { class: "stroke " + d.pen, d: path });
      const g = s("g", { class: "row" },
        s("text", { class: "strip-label" + (slim ? " on-paper" : ""), x: slim ? 10 : 0, y: slim ? y - 20 : y + 6 }, d.label),
        s("path", { class: "stroke white", d: path }), stroke,
        s("text", { class: "strip-value " + d.pen, x: x(d.value) + 12, y: y + 6 }, fixed(d.value, 3)));
      kids.push(g);
      return { el: g, lines: [fixed(d.value, 3), d.label], anchor: () => stroke.getBoundingClientRect() };
    });
    if (ref) kids.push(s("text", { class: "strip-label", x: x(ref.value) + 8, y: top - 12 }, ref.label + ", " + fixed(ref.value, 2)));
    const svg = sheet(W, end + 24, kids);
    rover(svg, name, marks, label + ": " + items.map((d) => d.label + " " + fixed(d.value, 3)).join("; ") + (ref ? "; " + ref.label + " " + fixed(ref.value, 3) : "") + ".");
    return svg;
  }

  /** The held-out and the training loss of each epoch, as two traces. */
  function losses(T, W) {
    const n = T.train_loss.length, best = T.best_epoch - 1;
    const all = T.train_loss.concat(T.val_loss).filter(isNum);
    const lo = Math.floor(Math.min(...all) * 2) / 2, hi = Math.ceil(Math.max(...all) * 2) / 2;
    const left = 40, top = 44, height = 230;
    const every = n > 40 ? 10 : 5;
    const { x, end, kids } = paper({ W, left, top, height, lo: 1, hi: n, step: 1, every, pad: 14, figure: (v) => "epoch " + v });
    const y = (v) => top + 10 + ((hi - v) / (hi - lo)) * (height - 20);
    for (let v = lo; v <= hi + 1e-9; v += 0.5) {
      kids.push(s("line", { class: "net mid", x1: left, x2: W, y1: y(v), y2: y(v) }));
      kids.push(s("text", { class: "strip-figure", x: left - 8, y: y(v) + 5, "text-anchor": "end" }, v.toFixed(1)));
    }
    const path = (arr) => arr.map((v, i) => (i ? "L" : "M") + x(i + 1).toFixed(1) + " " + y(v).toFixed(1)).join("");
    for (const [arr, pen] of [[T.train_loss, "rust"], [T.val_loss, "value"]]) {
      kids.push(s("path", { class: "line white", d: path(arr) }), s("path", { class: "line " + pen, d: path(arr) }));
    }
    kids.push(s("path", { class: "nib-down value", d: nibDown(x(best + 1), y(T.val_loss[best]) - 2) }));
    const flip = x(best + 1) > W - 150;
    kids.push(s("text", { class: "strip-label", x: x(best + 1) + (flip ? -14 : 14), y: top - 14, "text-anchor": flip ? "end" : "start" }, "kept: epoch " + T.best_epoch));
    // Each trace is named over its own end.
    const [yt, yv] = [y(T.train_loss[n - 1]), y(T.val_loss[n - 1])];
    kids.push(s("text", { class: "strip-value rust", x: W - 8, y: yt + (yt < yv ? -14 : 26), "text-anchor": "end" }, "training"));
    kids.push(s("text", { class: "strip-value value", x: W - 8, y: yv + (yt < yv ? 26 : -14), "text-anchor": "end" }, "held-out"));
    const epochs = T.train_loss.map((tv, i) => {
      const g = s("g", { class: "epoch" },
        s("line", { class: "reading-line", x1: x(i + 1), x2: x(i + 1), y1: top, y2: end }),
        s("circle", { class: "dot rust", cx: x(i + 1), cy: y(tv), r: 5 }),
        isNum(T.val_loss[i]) ? s("circle", { class: "dot value anchor", cx: x(i + 1), cy: y(T.val_loss[i]), r: 5 }) : null);
      kids.push(g);
      return g;
    });
    const overlay = s("rect", { class: "hit", x: left, y: top, width: W - left, height });
    kids.push(overlay);
    const svg = sheet(W, end + 24, kids);
    rover(svg, "loss", epochs.map((g, i) => ({
      el: g,
      lines: ["Epoch " + (i + 1) + (i === best ? ", kept" : ""), fixed(T.val_loss[i], 3) + " held-out", fixed(T.train_loss[i], 3) + " training"],
      anchor: () => (g.querySelector(".anchor") || g).getBoundingClientRect(),
    })), "InfoNCE loss over " + n + " epochs: held-out loss is lowest at epoch " + T.best_epoch + ", " + fixed(T.val_loss[best], 3) +
      ", against " + fixed(T.train_loss[best], 3) + " on the training pairs.", {
      overlay,
      pick: (ev) => Math.max(0, Math.min(n - 1, Math.round(((svgX(svg, ev) - x(1)) / (x(n) - x(1))) * (n - 1)))),
    });
    return svg;
  }

  /** How far each hand-written gradient is from a finite difference, on a log scale. */
  function gradients(checks, W) {
    const left = roomFor(checks.map((c) => c.component), W), slim = !left;
    const rowH = slim ? 54 : 36, top = 40;
    const at = (v) => Math.log10(Math.max(v, 1e-12));
    const { x, end, kids } = paper({ W, left, top, height: checks.length * rowH, lo: -12, hi: 0, step: 0.5, every: 6, bands: checks.length, figure: (e) => (e ? "1e" + MINUS + Math.abs(e) : "1") });
    kids.push(s("line", { class: "ref-line", x1: x(-6), x2: x(-6), y1: top - 10, y2: end }));
    kids.push(s("text", { class: "strip-label", x: x(-6) + 8, y: top - 12 }, "the test’s bar, 1e" + MINUS + "6"));
    const items = checks.map((c, i) => {
      const y = top + i * rowH + (slim ? 37 : rowH / 2), pen = c.broken_on_purpose ? "rust" : "value", cx = x(at(c.max_relative_error));
      const dot = s("circle", { class: "dot " + pen, cx, cy: y, r: 7 });
      const g = s("g", { class: "row" },
        s("text", { class: "strip-label" + (slim ? " on-paper" : ""), x: slim ? 10 : 0, y: slim ? y - 17 : y + 6 }, c.component),
        dot, s("text", { class: "strip-value " + pen, x: cx + (cx > W - 90 ? -14 : 14), y: y + 6, "text-anchor": cx > W - 90 ? "end" : "start" }, sci(c.max_relative_error)));
      kids.push(g);
      return { el: g, lines: [sci(c.max_relative_error), c.component + ": " + c.what], anchor: () => dot.getBoundingClientRect() };
    });
    const svg = sheet(W, end + 24, kids);
    rover(svg, "gradients", items, "Largest relative gradient error per component, log scale: " +
      checks.map((c) => c.component + " " + sci(c.max_relative_error)).join("; ") + ".");
    return svg;
  }

  /** A grid of values in one ink, the deeper the higher, with the case the page is
   * built on outlined. ``diverging`` shades around zero instead: blue above, rust below. */
  function heat(grid, opts) {
    const flat = grid.values.flat().filter(isNum);
    const min = Math.min(...flat), max = Math.max(...flat);
    const base = opts.base || (opts.markBase ? [Math.floor(grid.index.length / 2), Math.floor(grid.columns.length / 2)] : null);
    const shade = (v) => {
      if (!isNum(v)) return null;
      const far = opts.diverging ? Math.abs(v) / (Math.max(Math.abs(min), Math.abs(max)) || 1) : (v - min) / (max - min || 1);
      return "background: color-mix(in srgb, var(" + (opts.diverging && v < 0 ? "--net" : "--value") + ") " + Math.round(5 + far * 31) + "%, var(--paper))";
    };
    const across = h("tr", null, h("td", null), h("th", { scope: "colgroup", colspan: String(grid.columns.length), class: "across" }, opts.across));
    const head = h("tr", null, h("th", { scope: "col" }, opts.corner), (opts.heads || grid.columns).map((c) => h("th", { scope: "col" }, c)));
    const body = grid.index.map((r, i) => h("tr", null,
      h("th", { scope: "row" }, r),
      grid.values[i].map((v, j) => h("td", { style: shade(v), class: base && i === base[0] && j === base[1] ? "base" : null }, opts.format(v)))));
    return h("div", { class: "scroll heat-sheet" }, h("table", { class: "heat" }, h("thead", null, across, head), h("tbody", null, body)));
  }

  root.CHARTS = { PAD, ROW, paper, nibDown, gaps, methods, scores, losses, gradients, heat };
})(window);
