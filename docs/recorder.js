/* The recorder: the disc that opens the page and stays beside the statements.
 *
 * Two sheets lie on one pin. The upper one is a year of a company's closes.
 * Two pens stand on its last day, at the price and at what techval's cash flow
 * model makes of it, over the range its peers' multiples give. The lower one
 * is a year of its filings. Scrolling takes the first sheet off and then does to the
 * second what the engine does to the facts: the annual report is a whole
 * turn, the part that is a year old is cut out of it, and the part filed
 * since is put in its place.
 *
 * app.js says which company and which line, and hears which day is under the
 * pen. Every figure here is one it was given in data.js.
 */
(function (root) {
  "use strict";

  const { R, RIM, FULL, at, lag, moment, piece, trace, net, rim, word, upright, nibAt, pen, pivot, pin, el,
    rings, spring, clamp, mix, ease, part, scaled, sized, bearing, calm } = DISC;
  const { MONTHS, LONG_MONTHS, isNum, money, cash, share, about, inside, day, asFiled, h } = PAGE;

  const DAY = 864e5;
  const time = iso => Date.parse(iso + "T00:00:00Z");
  const BOX = "-500 -500 1000 1000";
  const layer = (name, ...kids) => el("svg", { class: name, viewBox: BOX, "aria-hidden": "true" }, ...kids);

  /* ------------------------------------------------------------ the scales */

  const reading = (v, scale) => clamp(v / scale.top) * FULL;

  const ring = r => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;

  /* ------------------------------------------------- the sheet of closes */

  /** A year of daily closes, one turn to the last day, which stands at twelve o'clock. */
  function closesSheet(c, reach) {
    const P = c.price;
    const days = Object.entries(P.year || {}).filter(([, v]) => isNum(v));
    const last = P.date ? time(P.date) : Date.now();
    const angle = t => 360 - ((last - t) / (365 * DAY)) * 360;
    const comps = c.comps && (c.football.rows || []).find(r => /^Comps: EV\/Revenue/.test(r.label));
    const drawn = [P.close, P.low_52w, P.high_52w, c.value, comps && comps.high, ...days.map(([, v]) => v)].filter(isNum);
    let largest = Math.max(...drawn) * 1.01;
    // Room for the levers' furthest answer, as far as that does not squeeze the year;
    // a price alone has no year to squeeze.
    if (isNum(reach) && reach > largest) largest = !days.length ? Math.min(reach * 1.01, largest * 3) : reach < largest * 1.15 ? reach * 1.01 : largest;
    const scale = rings(largest);

    const months = [];
    const from = new Date(last - 365 * DAY);
    for (let i = 1; i <= 12; i++) {
      const m = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i, 1));
      months.push({ a: angle(+m), k: m.getUTCMonth(), year: m.getUTCFullYear() });
    }
    const spans = months.map(m => m.a);
    // Every second month is named, January among them with its year. One price typed
    // in by the reader has no year behind it, and its rim names none.
    const names = !days.length ? [] : months.flatMap((m, i) => m.k % 2 ? [] :
      [word(MONTHS[m.k] + (m.k ? "" : " " + m.year), (m.a + (i < 11 ? spans[i + 1] : spans[0] + 360)) / 2, (R + RIM) / 2)]);
    const points = days.map(([d, v]) => [angle(time(d)), reading(v, scale)]);
    // The scale is printed once, on the side of the paper the arms do not cross:
    // down the month line nearest to six o'clock, where it reads level, that the
    // year's own line leaves free, or failing that the one it leaves most room.
    const marks = [];
    for (let k = 10; k * scale.step < scale.top * 0.99; k += 10) marks.push(k * scale.step);
    const room = a => Math.min(80, ...points.filter(p => Math.abs(p[0] - a) < 13).flatMap(p => marks.map(v => Math.abs(p[1] - reading(v, scale)))));
    const free = spans.filter(a => a > 160 && a < 325);
    const along = free.find(a => room(a) > 34) ?? free.reduce((best, a) => (room(a) > room(best) ? a : best));
    // A figure that the year's line or the value's ring would cross is left out, as
    // long as one stays.
    const bare = v => Math.min(...points.filter(p => Math.abs(p[0] - along) < 13).map(p => Math.abs(p[1] - reading(v, scale))),
      isNum(c.value) ? Math.abs(reading(c.value, scale) - reading(v, scale)) : 80, 80);
    const clearOf = marks.filter(v => bare(v) > 15);
    const figures = (clearOf.length ? clearOf : marks.slice(0, 1)).map(v => word(about(v, scale.top), along, reading(v, scale)));
    figures.forEach(f => f.classList.add("figure"));
    const under = el("path", { class: "trace white" });
    const line = el("path", { class: "trace price" });
    const range = comps ? { low: reading(comps.low, scale), high: reading(comps.high, scale) } : null;
    const rangeUnder = el("path", { class: "range white" }), rangeLine = el("path", { class: "range" });
    const read = el("g", { class: "reading" }, el("path", { class: "reading-line" }), el("circle", { class: "reading-dot", r: 8 }));

    const words = [...names, ...figures];
    const paper = layer("paper",
      el("circle", { class: "paper-body", r: R }),
      net({ rings: scale, spans }),
      rangeUnder, rangeLine, under, line, figures, read, rim(spans), names);

    // The line as far as the paper has been written: up to angle a.
    let wrote = null;
    function write(a) {
      if (a === wrote) return;
      wrote = a;
      const done = points.filter(p => p[0] <= a);
      const next = points[done.length], prev = done[done.length - 1];
      if (next && prev) {
        const t = (a - prev[0]) / (next[0] - prev[0]);
        done.push([a, mix(prev[1], next[1], t)]);
      }
      const d = done.length > 1 ? trace(done) : "";
      under.setAttribute("d", d);
      line.setAttribute("d", d);
    }
    function stretch(t) {
      const d = range && t > 0 ? moment(360, range.low, mix(range.low, range.high, t)) : "";
      rangeUnder.setAttribute("d", d);
      rangeLine.setAttribute("d", d);
    }
    /** The close the pen reads with angle a under it, between days as well. */
    function radiusAt(a) {
      if (!points.length) return reading(P.close, scale);
      const i = points.findIndex(p => p[0] >= a);
      if (i < 0) return points[points.length - 1][1];
      if (i === 0) return points[0][1];
      const [p, q] = [points[i - 1], points[i]];
      return mix(p[1], q[1], (a - p[0]) / (q[0] - p[0]));
    }
    /** The day nearest to angle a. */
    function dayAt(a) {
      let best = points.length - 1;
      points.forEach((p, i) => { if (Math.abs(p[0] - a) < Math.abs(points[best][0] - a)) best = i; });
      return best;
    }
    return { paper, scale, words, days, points, range, comps, write, stretch, radiusAt, dayAt, read };
  }

  /* ------------------------------------------------ the sheet of filings */

  const monthsIn = days => Math.max(1, Math.round(days / 30.44));
  const daysIn = p => Math.round((time(p.end) - time(p.start)) / DAY) + 1;
  const turnOf = iso => {
    const t = time(iso), y = new Date(t).getUTCFullYear();
    return ((t - Date.UTC(y, 0, 1)) / (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1))) * 360;
  };
  /** "January to June 2026": a period in the months it covers. A fiscal month may end a few days either side. */
  function inMonths(p, names = LONG_MONTHS) {
    const near = (iso, by) => new Date(time(iso) + by * DAY);
    const a = near(p.start, 7), b = near(p.end, -7);
    const [ya, yb] = [a.getUTCFullYear(), b.getUTCFullYear()];
    return names[a.getUTCMonth()] + (ya === yb ? "" : " " + ya) + " to " + names[b.getUTCMonth()] + " " + yb;
  }
  const inShort = p => inMonths(p, MONTHS); // as the rim names them
  const sign = v => (v < 0 ? " loss" : "");

  /** How far each line of a figure reaches about the point the figure is set at. */
  const extent = tag => Array.from(tag.children).map((t, i) => {
    const em = parseFloat(getComputedStyle(t).fontSize), base = [0, 1.5, 2.75][i] * em;
    return { wide: t.getComputedTextLength() / 2, top: base - 0.74 * em, foot: base + (i ? 0.22 : 0.02) * em };
  }).filter(l => l.wide);
  /** Where a figure stands over the middle, its last line clear of the pin, and how deep an amount it needs to lie on one. */
  function overPin(lines, least = 96) {
    const y = -Math.max(least, ...lines.map(l => l.foot + 26));
    return [y, 9 + Math.max(0, ...lines.map(l => Math.hypot(l.wide, y + l.top)))];
  }

  /** One piece of the year's paper: its own months, its own stretch of rim, and what was earned in it.
   * fine: the scale it is read on once a larger piece has gone, if that is another. */
  function paperPiece(a1, a2, period, scale, kind, fine = scale) {
    const whole = a2 - a1 > 359.9;
    const id = `cut-${++cuts}`;
    const outline = piece(a1, a2, 0, R);
    const spans = [], names = [];
    // The months, by their own first days, for as long as the piece runs.
    const first = time(period.start);
    const per = (a2 - a1) / daysIn(period);
    const d0 = new Date(first);
    let seen = 0; // every second month is named, from the piece's first
    for (let k = 0; ; k++) {
      const t = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + k, 1);
      const next = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + k + 1, 1);
      const a = a1 + ((t - first) / DAY) * per, b = a1 + ((next - first) / DAY) * per;
      if (a > a2 - 2) break;
      if (a > a1 - 2) spans.push(a);
      const mid = (Math.max(a, a1) + Math.min(b, a2)) / 2;
      if (Math.min(b, a2) - Math.max(a, a1) > 15 && seen++ % 2 === 0) {
        const when = new Date(t);
        names.push(word(MONTHS[when.getUTCMonth()] + (seen > 1 ? "" : " " + when.getUTCFullYear()), mid, (R + RIM) / 2));
      }
    }
    const level = el("path", { class: "level-fill" });
    const edge = el("path", { class: "level-edge" });
    const coarse = net({ rings: scale, spans: tiled(spans, a1, a2) }), close = fine === scale ? null : net({ rings: fine });
    let top = scale.top;
    const svg = layer(`piece ${kind}`,
      el("clipPath", { id }, el("path", { d: outline })),
      el("path", { class: "paper-body", d: outline }),
      el("g", { "clip-path": `url(#${id})` },
        coarse, close, level, edge, rim(spans)),
      whole ? null : el("path", { class: "cut-edge", d: outline }),
      names);
    const shadow = el("g", {}, el("path", { class: "shadow", d: outline, transform: "translate(12 15)" }));
    const arc = r => `M${at(a1, r)}A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${at(a2, r)}`;
    svg.words = names;
    return {
      svg, shadow, a1, a2, period,
      mid: (a1 + a2) / 2,
      /** From the scale it was cut on, 0, to the finer one, 1: the rings open out as the amount grows. */
      zoom(t) {
        if (!close) return;
        top = scale.top ** (1 - t) * fine.top ** t;
        for (const [rings, own, shown] of [[coarse.querySelector(".net"), scale, 1 - t], [close, fine, t]]) {
          rings.setAttribute("transform", `scale(${own.top / top})`);
          rings.style.opacity = shown;
        }
      },
      level(v) {
        const r = Math.max(reading(Math.abs(v), { top }), 2);
        level.setAttribute("d", piece(a1, a2, 0, r));
        edge.setAttribute("d", whole ? ring(r) : arc(r));
        return r;
      },
      /** Off its place by so many of the paper's units; px is how many of the window's each takes. */
      move(x, y, turn, px) {
        const still = !x && !y && !turn;
        svg.style.transform = still ? "" : `translate(${x * px}px, ${y * px}px) rotate(${turn}deg)`;
        shadow.style.transform = still ? "" : `translate(${x}px, ${y}px) rotate(${turn}deg)`;
      },
      show(on) {
        svg.style.visibility = shadow.style.visibility = on ? "" : "hidden";
      },
    };
  }
  let cuts = 0;
  // The net tints every second month all the way round; a piece shows its own.
  const tiled = (spans, a1, a2) => {
    const out = spans.length ? [...spans] : [a1];
    while (out.length < 12 && out[out.length - 1] + 30 < out[0] + 359) out.push(out[out.length - 1] + 30);
    return out;
  };

  /** What one line of the statement looks like on the sheet of filings. */
  function filingsSheet(st, line) {
    const box = h("div", { class: "sheet filings" });
    const shadows = layer("shadows");
    const labels = layer("labels");
    const periods = line.source === "derived" ? [] : line.periods || [];
    const label = (cls) => {
      const big = el("text", { class: "amount" }), when = el("text", { class: "what" }), whence = el("text", { class: "what from" });
      const g = el("g", { class: `tag ${cls}` }, big, when, whence);
      labels.append(g);
      g.say = (figure, months, source = "") => { big.textContent = figure; when.textContent = months; whence.textContent = source; };
      g.at = (x, y) => g.setAttribute("transform", `translate(${x} ${y})`);
      return g;
    };
    const add = p => { shadows.append(p.shadow); box.append(p.svg); return p; };
    box.append(shadows);

    if (!periods.length) return flatSheet(st, line, { box, labels, add, label });

    const total = periods.reduce((n, p) => n + daysIn(p), 0);
    const rate = p => Math.abs(p.value) / monthsIn(daysIn(p));
    const known = periods.flatMap(p => [p, ...(p.operands || [])]);
    const most = Math.max(...known.map(rate), 1e-6), left = Math.max(...periods.map(rate), 1e-6);
    const scale = rings(most * 1.2);
    // What is left can be a small part of what was cut out of it, a year's loss all
    // but made good. Then the paper is read on a finer scale once the old part has gone.
    const fine = left < most * 0.45 ? rings(left * 1.25) : scale;
    const dp = digits(Math.max(...known.map(p => Math.abs(p.value)))); // one precision for a line's parts

    // The periods laid end to end, each as wide as its days, make one turn.
    let a = turnOf(periods[0].start);
    const laid = periods.map(p => {
      const from = a;
      a += (daysIn(p) / total) * 360;
      return { p, from, to: a };
    });
    const out = { box, key: depthOf(line, known.some(p => p.value < 0)), fine: fine !== scale, kept: null, cut: null, fresh: [], words: [], remeasure: () => all.forEach(p => { p.spot = null; }) };
    for (const { p, from, to } of laid) {
      if (p.operands && !out.kept) {
        const [whole, old] = p.operands;
        out.kept = add(paperPiece(from, to, p, scale, "kept" + sign(p.value), fine));
        out.cut = add(paperPiece(to - 360, from, old, scale, "old filed" + sign(old.value)));
        Object.assign(out.kept, { whole, tag: label("on-filed") });
        out.cut.tag = label("on-filed" + sign(old.value));
      } else {
        const f = add(paperPiece(from, to, p, scale, "filed" + sign(p.value), fine));
        f.tag = label("on-filed" + sign(p.value));
        out.fresh.push(f);
      }
    }
    box.append(labels);
    const all = [out.kept, out.cut, ...out.fresh].filter(Boolean);
    out.words = all.flatMap(p => p.svg.words);
    upright(out.words, 0);

    const size = p => reading(rate(p.period), p === out.cut ? scale : fine);
    /** Where a figure stands on the amount it names, or beyond an amount too small for it: with
     * its months and its source under it if there is room for all three, alone if not, and
     * always within its own months. Worked out once for each size of the disc. */
    function spotOf(p, words) {
      if (p.spot) return p.spot;
      const half = (p.a2 - p.a1) / 2, r = size(p);
      p.tag.classList.remove("is-bare");
      p.tag.say(...words);
      const lines = extent(p.tag);
      [p.over, p.needs] = overPin(lines);
      p.bare = false;
      if (half > 179.9) return (p.spot = [0, p.over]);
      p.needs = 215;
      const on = r > p.needs, near = (v, l) => Math.max(0, Math.abs(v) - l);
      const holds = (x, y) => {
        const q = Math.hypot(x, y), a = Math.atan2(x, -y) * (180 / Math.PI) - lag(q) - p.mid;
        return q > 24 && q < (on ? r : RIM) - 9 && Math.abs((((a % 360) + 540) % 360) - 180) < half - 515 / q;
      };
      const fits = (x, y) => l => (on || Math.hypot(near(x, l.wide), Math.max(0, y + l.top, -(y + l.foot))) > r + 12) &&
        [-l.wide, l.wide].every(dx => holds(x + dx, y + l.top) && holds(x + dx, y + l.foot));
      const places = on
        ? [0, 0.04, -0.04, 0.08, -0.08, 0.12, -0.12, -0.16, -0.2].map(d => at(p.mid, r * (d + (half < 60 ? 0.6 : 0.54))))
        : [0, 8, -8, 16, -16, 24, -24, 32, -32, 40, -40].flatMap(d => Array.from({ length: 28 }, (_, i) => at(p.mid + d, r + 50 + i * 10)));
      const find = some => places.find(([x, y]) => some.every(fits(x, y)));
      const all = find(lines);
      p.bare = !all;
      return (p.spot = all || find(lines.slice(0, 1)) || (on ? places[0] : at(p.mid, Math.max(r + 96, 190))));
    }
    const settle = (p, r, words, { x = 0, y = 0, centre = 0 } = {}) => {
      const [px, py] = spotOf(p, words);
      p.tag.at(mix(px, 0, centre) + x, mix(py, p.over, centre) + y);
      p.tag.classList.toggle("outside", r <= p.needs);
      p.tag.classList.toggle("is-bare", p.bare && centre < 0.5); // in the middle there is room
    };
    const whence = p => `${p.form} filed ${day(p.filed)}`;
    /** apart: how far the old part has come away. gone: how far it has left. put: how far the new part
     * has come. zoom: how far the paper has gone over to its finer scale. */
    out.set = ({ apart, gone, put, zoom, aside, off, px }) => {
      const { kept, cut: old, fresh } = out;
      for (const p of [kept, ...fresh]) if (p) p.zoom(ease(clamp(zoom)));
      if (kept) {
        // The year was filed as one figure, so it is one level until the cut:
        // then each part stands at its own.
        const own = ease(clamp(apart / 0.5)), worked = own > 0.5;
        const r = kept.level(mix(rate(kept.whole), rate(kept.period), own));
        const loss = (worked ? kept.period : kept.whole).value < 0;
        kept.svg.style.setProperty("--worked", own);
        kept.svg.classList.toggle("loss", loss);
        kept.tag.classList.toggle("loss", loss);
        kept.tag.classList.toggle("is-worked", worked);
        kept.tag.classList.toggle("is-whole", own < 0.02);
        // The report's figure stands in the middle of its turn until half of it
        // has gone; then what is left has a figure of its own.
        settle(kept, r, [money(kept.period.value, dp), inShort(kept.period), "never filed on its own"], { centre: 1 - own });
        kept.tag.say(money((worked ? kept.period : kept.whole).value, dp),
          inShort(worked ? kept.period : kept.whole), worked ? "never filed on its own" : whence(kept.whole));
        const ro = old.level(mix(rate(kept.whole), rate(old.period), own));
        const out1 = ease(clamp((apart - 0.3) / 0.7)), out2 = ease(clamp(gone));
        const x = out1 * aside + out2 * off, y = out1 * aside * 0.16, turn = out1 * 2.5 + out2 * 9;
        old.move(x, y, turn, px);
        const words = [money(old.period.value, dp), inShort(old.period), whence(old.period)];
        settle(old, ro, words, { x, y });
        old.tag.say(...words);
        old.tag.style.visibility = own > 0.72 && gone < 1 ? "" : "hidden"; // once the other figure has moved over
        old.show(gone < 1);
      }
      for (const f of fresh) {
        const here = kept ? ease(clamp(put)) : 1, r = f.level(rate(f.period)), lift = (here - 1) * 1130;
        f.move(0, lift, (1 - here) * 7, px);
        const words = [money(f.period.value, dp), inShort(f.period), whence(f.period)];
        settle(f, r, words, { y: lift });
        f.tag.say(...words);
        f.show(here > 0);
        f.tag.style.visibility = here > 0 ? "" : "hidden";
      }
    };
    return out;
  }
  const digits = v => (Math.abs(v) >= 1000 ? 0 : 1);
  // What a sheet's depth measures, by the line's own name: "more revenue a month".
  const depthOf = (line, loss) => `Further out is more ${inside(line.label)} a month.` + (loss ? " Hatched is a loss." : "");

  /** A line that is not laid out of periods: a sum of two lines, a balance, an average, or nothing. */
  function flatSheet(st, line, { box, labels, add, label }) {
    const year = { start: st.ttm_start || back(st.ttm_end), end: st.ttm_end };
    const v = line.value;
    const from = turnOf(year.start);
    const of = key => (st.lines.find(l => l.key === key) || {}).value;
    const kind = !isNum(v) ? "missing" : line.key === "operating_working_capital" ? "balance" : line.unit === "shares" ? "average" : "sum";
    const size = !isNum(v) ? 10 : kind === "sum" ? Math.max(Math.abs(v), Math.abs(of("ebit") || 0), Math.abs(of("da") || 0)) / 12 : Math.abs(v);
    const scale = rings(size * (kind === "balance" ? 1.35 : 1.5));
    const filed = asFiled(line);
    const sheet = add(paperPiece(from, from + 360, year, scale, kind + (filed ? " as-filed" : "") + (kind === "sum" ? sign(v) : "")));
    const tag = label(kind === "missing" ? "on-paper missing" : "on-paper");
    const [level, edge] = [sheet.svg.querySelector(".level-fill"), sheet.svg.querySelector(".level-edge")];
    let deep = 0;
    if (kind === "missing") {
      tag.say("not reported", line.key === "operating_working_capital" ? "no figure can be built" : "no twelve months can be built");
    } else if (kind === "balance") {
      const a = turnOf(st.ttm_end), r = reading(Math.abs(v), scale);
      edge.setAttribute("d", moment(a, 0, r));
      sheet.svg.append(el("circle", { class: "balance-dot", r: 13, cx: at(a, r)[0], cy: at(a, r)[1] }));
      tag.say(money(v, digits(v)), "on " + day(st.ttm_end));
    } else if (kind === "average") {
      sheet.level(v);
      level.removeAttribute("d");
      tag.classList.toggle("as-filed", filed);
      tag.say(money(v), "million shares,", filed ? "the year’s filed average" : "averaged over the days");
    } else {
      deep = sheet.level(v / 12);
      tag.say(money(v), isNum(of("ebit")) && isNum(of("da")) && line.key === "ebitda"
        ? `EBIT of ${money(of("ebit"))}` : "worked out from tagged lines", line.key === "ebitda" ? `plus D&A of ${money(of("da"))}` : "");
    }
    // On its own amount the figure is white; on one too small for it, or a hatched one, it keeps the paper round it.
    const stand = () => {
      const [y, needs] = overPin(extent(tag), kind === "balance" ? 120 : 96), on = deep > needs && v > 0;
      tag.at(0, y);
      tag.classList.toggle("on-filed", on);
      tag.classList.toggle("on-paper", !on);
    };
    stand();
    box.append(labels);
    upright(sheet.svg.words, 0);
    const key = { missing: "", balance: "Further out is a larger balance.", average: "Further out is more shares.", sum: depthOf(line, v < 0) }[kind];
    return { box, key, kept: null, cut: null, fresh: [], words: sheet.svg.words, set() {}, remeasure: stand };
  }
  /** The same sheet at rest, to stand in the page beside its line's sources. */
  function picture(st, line) {
    const { box, set, cut, remeasure } = filingsSheet(st, line), still = () => set({ apart: 1, gone: 1, put: 1, zoom: 1, aside: 0, off: 0, px: 1 });
    still();
    // The part that was cut out is gone for good here, and would only make the table wider.
    if (cut) for (const node of [cut.svg, cut.shadow, cut.tag]) node.remove();
    sized(box, 2 * R);
    // Its words can be measured once it stands in the page, after sized() has given them their size.
    new ResizeObserver(() => { remeasure(); still(); }).observe(box);
    return box;
  }
  const back = iso => new Date(time(iso) - 364 * DAY).toISOString().slice(0, 10);

  /* ------------------------------------------------------------ the whole */

  function build(stage, { onDay = () => {} } = {}) {
    const paperShadow = layer("shadows", el("circle", { class: "shadow", r: R, cx: 12, cy: 15 }));
    const closes = h("div", { class: "sheet closes" });
    const pens = { price: pen("price"), value: pen("value") };
    const target = el("circle", { class: "target" }), level = el("circle", { class: "level" });
    const says = { peers: el("text", { class: "say peers" }), price: el("text", { class: "say price" }), value: el("text", { class: "say value" }) };
    const note = el("text", { class: "say reading-words" }), noteDay = el("text", { class: "say reading-day" });
    const arms = layer("arms", target, level, pens.price, pens.value, pivot(), Object.values(says), note, noteDay);
    const middle = layer("middle", pin());
    // A loss is hatched, not solid: it is money that went the other way.
    const hatch = (id, colour) => el("pattern", { id, width: 13, height: 13, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" },
      el("path", { class: "hatch", d: "M0 0V13", stroke: `var(--${colour})` }));
    const hatches = el("svg", { class: "hatches", width: 0, height: 0, "aria-hidden": "true" }, hatch("hatch-filed", "ink"), hatch("hatch-worked", "value"));
    const disc = h("div", { class: "disc" }, closes, arms, middle);
    // What the depth of a sheet of filings measures, in the corner the disc leaves.
    const depth = h("p", { class: "stage-key depth" });
    stage.prepend(hatches, disc);
    stage.append(depth);

    let company = null, sheet = null, filings = null, shown = null;
    let box = null; // where the disc stands in each of its two places
    let stops = 1; // how many stops the scene has before the statement
    let pressed = null; // where the scene stood when a line was pressed ahead of the statement's turn, as a tall window lets one
    let scene = 0;
    let lineKey = "revenue";
    let value = 0, trying = false;
    let turned = 0, written = 360, drawnPeers = 1;
    let drawnAt = 1; // the part of its size the disc is drawn at
    let frame = 0;

    const draw = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; render(); }); };

    const turn = spring(0, v => { turned = v; heard(); draw(); }, { stiff: 70, damp: 13 });
    const reach = spring(0, v => { value = v; draw(); }, { stiff: 120, damp: 16 });

    // Turning the paper clockwise brings an earlier day under the pens.
    let under = null;
    function heard() {
      if (!sheet || !sheet.points.length || writing) return;
      const i = sheet.dayAt(360 - turned);
      if (i === under) return;
      under = i;
      const [d, close] = sheet.days[i];
      says.price.textContent = cash(close); // the pen's own figure is the close it stands on
      onDay({ day: d, close, last: i === sheet.days.length - 1 });
      tellSlider();
    }

    function render() {
      if (!sheet || !box) return;
      let covered = false; // the corner with the words, by the old part
      const off = calm.matches ? (scene >= 0.5 ? 1 : 0) : part(scene, 0.3, 0.86);
      const aside = calm.matches ? (scene >= stops + 0.5 ? 1 : 0) : part(scene, stops + 0.25, stops + 0.85);
      // The disc moves over to make room for the statement beside it.
      const k = mix(1, box.beside.r / box.open.r, aside) * drawnAt;
      disc.style.transform = `translate(${mix(box.open.x, box.beside.x, aside) - box.open.r}px, ${mix(box.open.y, box.beside.y, aside) * drawnAt - box.open.r}px) scale(${k})`;

      // The sheet of closes, and the pens that read it.
      const away = off * (box.width - box.open.x + box.open.r + 60);
      closes.style.transform = off ? `translate(${away}px, ${off * 30}px) rotate(${off * 46}deg)` : "";
      closes.style.visibility = arms.style.visibility = off < 1 ? "" : "hidden";
      sheet.paper.style.transform = `rotate(${turned}deg)`;
      upright(sheet.words, turned);
      sheet.write(written);
      sheet.stretch(drawnPeers);
      const a = 360 - turned;
      const swingOff = v => mix(v, 560, clamp(off * 2.2));
      const price = sheet.radiusAt(Math.min(a, written));
      const mine = reading(value, sheet.scale);
      pens.price.to(swingOff(price));
      pens.value.to(swingOff(mine));
      arms.style.transform = off ? `translateX(${part(off, 0.25, 1) * (box.width - box.open.x + box.open.r)}px)` : "";
      for (const c of [level, target]) c.style.visibility = off > 0 ? "hidden" : "";
      level.setAttribute("r", Math.max(mine, 1));
      placeWords(off, price, mine);

      if (filings) {
        const px = box.open.r / R, off = (box.width - box.open.x + box.open.r) / px;
        const p = calm.matches ? Math.round(scene) : scene;
        const step = replay !== null
          ? { apart: clamp(replay / 0.5), gone: clamp((replay - 0.42) / 0.4), put: clamp((replay - 0.5) / 0.3), zoom: clamp((replay - 0.72) / 0.28) }
          : stops > 1 ? { apart: clamp((p - 1.3) / 0.6), gone: clamp((p - 2.2) / 0.5), put: clamp((p - 2.42) / 0.48), zoom: clamp((p - 2.7) / 0.25) }
            : { apart: 1, gone: 1, put: 1, zoom: 1 };
        filings.set({ aside: (box.aside || 0) / px, off, px, ...step });
        covered = step.gone < 1 && (step.gone > 0 || box.covered && step.apart > 0.3);
        filings.box.style.visibility = scene > 0.29 ? "" : "hidden";
      }
      paperShadow.style.visibility = off > 0 ? "hidden" : "";
      stage.classList.toggle("is-open", off < 0.02);
      stage.classList.toggle("is-filed", off === 1 && !covered);
    }

    /* --------------------------------------------------- words at the nibs */

    let places = null;
    // The pens' figures are 28 px on a large disc, 24 on a middling one and 18 on a phone's.
    // They keep that when the disc is drawn smaller.
    const saying = r => (r < 230 ? 0.64 : r < 340 ? 0.86 : 1) / drawnAt;
    function placeWords(off, price, mine) {
      const rest = Math.abs(turned) < 0.6 && written >= 360;
      const show = (t, on) => { t.style.visibility = on ? "" : "hidden"; };
      show(says.price, off === 0 && written >= 360);
      show(says.value, off === 0 && isNum(company.value));
      if (off > 0 || !places) { show(says.peers, false); if (off > 0) clearReading(); return; }
      const nib = at(0, price);
      says.price.setAttribute("x", nib[0] + places.price[0]);
      says.price.setAttribute("y", nib[1] + places.price[1]);
      show(says.peers, rest && places.peers && drawnPeers === 1);
      if (places.peers) {
        const top = at(0, sheet.range.high);
        says.peers.setAttribute("x", top[0] + places.peers[0]);
        says.peers.setAttribute("y", top[1] + places.peers[1]);
      }
      // The value is named on its own ring, at four o'clock, clear of the arms:
      // outside it, or inside a ring that has no paper left beyond it.
      const size = places.size, r = Math.max(mine, 16), within = r > 290;
      says.value.setAttribute("text-anchor", within ? "end" : "start");
      says.value.setAttribute("x", within ? r * 0.87 - size * 0.5 : r * 0.9 + size * 0.42);
      says.value.setAttribute("y", r * 0.43 + size * (within ? 0.3 : 0.72));
    }

    let valued = 0; // where the blue pen is, or is on its way to
    /** Above or below its arm, or at the other side of its nib: wherever the year's own
     * line leaves room and no other pen's nib is hidden. */
    function findPlaces() {
      if (!sheet || !box) return;
      const size = Math.max(32, 28 * (R / box.open.r) * saying(box.open.r)); // as .say is set
      const near = sheet.points.filter(([a]) => a < 55 || a > 270).map(([a, r]) => at(a, r));
      const price = reading(company.price.close, sheet.scale);
      const nibs = [price, ...(isNum(company.value) ? [reading(valued, sheet.scale)] : [])].map(nibAt);
      const within = (x, y, w) => ([px, py]) => px > x - 6 && px < x + w + 6 && py > y - size && py < y + 6;
      const wide = t => t.length * size * 0.52;
      const pick = (r, text, taken, peers) => {
        const [nx, ny] = at(0, r), w = wide(text);
        const options = [[20, size * 1.32], [20, -size * 0.55]];
        if (peers) options.reverse();
        options.push(...(peers ? [-0.2, 0.9, 1.6, 2.3] : [-0.2, 0.9]).map(k => [-16 - w, size * k])); // the peers' stroke reaches down, a nib does not
        const cost = ([dx, dy]) => {
          const x = nx + dx, y = ny + dy, over = within(x, y, w);
          const past = Math.hypot(Math.max(-x, x + w), y - size * 0.8) > R - 4; // over the edge of the paper
          return near.filter(over).length + (past ? 60 : 0) + (taken.some(([tx, ty]) => Math.abs(y - ty) < size * 1.1 && x < tx + 170 && tx < x + w) ? 400 : 0) +
            (y - size < -FULL ? 300 : 0) +
            (nibs.some((points, i) => (peers || i) && points.some(([px, py]) => [-10, 0, 10].some(d => over([px, py + d])))) ? 200 : 0);
        };
        const [least, place] = options.map(o => [cost(o), o]).reduce((best, o) => (o[0] < best[0] ? o : best));
        // The range is in the sentence too, so on a disc too small for it here it stands only there.
        return peers && least >= 60 ? null : place;
      };
      // So near the middle a figure under its arm would stand on the pin. With no
      // year drawn there, the side its nib points to is free.
      const beside = !sheet.points.length && price < 130;
      says.price.setAttribute("text-anchor", beside ? "end" : "start");
      const taken = [];
      places = { size };
      if (sheet.range) {
        places.peers = pick(sheet.range.high, says.peers.textContent, taken, true);
        const [tx, ty] = at(0, sheet.range.high);
        if (places.peers) taken.push([tx + places.peers[0], ty + places.peers[1]]);
      }
      places.price = beside ? [-size * 0.5, size * 0.36] : pick(price, says.price.textContent, taken);
    }

    /* ------------------------------------------------------- the reading line */

    const clearReading = () => {
      if (sheet) sheet.read.classList.remove("on");
      note.style.visibility = noteDay.style.visibility = "hidden";
      for (const t of Object.values(says)) t.style.opacity = "";
    };
    function readAt(event) {
      const b = disc.getBoundingClientRect();
      const x = ((event.clientX - b.left) / b.width) * 1000 - R, y = ((event.clientY - b.top) / b.height) * 1000 - R;
      const r = Math.hypot(x, y);
      if (r > R || !sheet || !sheet.points.length || writing || scene > 0.28) return null;
      const t = bearing(disc, event);
      const a = (((t - lag(Math.min(r, RIM)) - turned) % 360) + 360) % 360;
      return { a, r, i: sheet.dayAt(a) };
    }
    function showReading(event) {
      const hit = readAt(event);
      if (!hit) { clearReading(); return; }
      const [a, r] = sheet.points[hit.i], [d, close] = sheet.days[hit.i];
      const [line, dot] = sheet.read.children;
      line.setAttribute("d", moment(a, 0, FULL));
      const [x, y] = at(a, r);
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", y);
      sheet.read.classList.add("on");
      // Its words stand level beside the dot, on the side with more paper, and
      // a pen's figure makes way for them.
      const [wx, wy] = at(a + turned, r);
      const left = r < 230 ? wx < 0 : wx > 60, down = r < 230 ? wy >= 0 : wy < 0;
      note.style.visibility = noteDay.style.visibility = "";
      for (const [t, dy, words] of [[note, 0, cash(close)], [noteDay, places.size * 0.8, day(d)]]) {
        t.textContent = words;
        t.setAttribute("text-anchor", left ? "end" : "start");
        t.setAttribute("x", wx + (left ? -18 : 18));
        t.setAttribute("y", wy + (down ? places.size * 1.1 : -places.size * 0.9) + dy);
      }
      const over = (p, q) => p.x < q.x + q.width && q.x < p.x + p.width && p.y < q.y + q.height && q.y < p.y + p.height;
      const words = [note.getBBox(), noteDay.getBBox()];
      for (const t of Object.values(says)) t.style.opacity = words.some(w => over(w, t.getBBox())) ? 0 : "";
    }

    /* ----------------------------------------------------------- the hands */

    let grab = null;
    const limit = v => clamp(v, 0, 360);
    disc.addEventListener("pointermove", event => {
      if (grab && !grab.moved && !event.buttons) grab = null; // let go outside, where the disc does not hear it
      if (grab && grab.id === event.pointerId) {
        let by = bearing(disc, event) - grab.at;
        by = ((by + 540) % 360) - 180;
        grab.at = bearing(disc, event);
        grab.sum += Math.abs(by);
        if (!grab.moved && grab.sum < 2) return;
        if (!grab.moved) { grab.moved = true; disc.setPointerCapture(event.pointerId); disc.classList.add("is-held"); clearReading(); }
        const now = performance.now();
        grab.speed = mix(grab.speed, by / Math.max(8, now - grab.time), 0.5);
        grab.time = now;
        grab.turn = limit(grab.turn + by);
        turn.set(grab.turn);
      } else if (event.pointerType === "mouse") showReading(event);
    });
    disc.addEventListener("pointerdown", event => {
      if (event.button || trying || !readAt(event)) return; // a lever's answer is measured from the last day
      grab = { id: event.pointerId, at: bearing(disc, event), from: turn.goal, turn: turned, sum: 0, speed: 0, time: performance.now(), hit: readAt(event) };
    });
    const release = event => {
      if (!grab || grab.id !== event.pointerId) return;
      const g = grab;
      grab = null;
      disc.classList.remove("is-held");
      // A finger that turns out to be scrolling the page leaves the paper as it was.
      if (event.type === "pointercancel") turn.to(g.from);
      else if (g.moved) turn.to(limit(g.turn + (performance.now() - g.time < 80 ? g.speed * 260 : 0))); // thrown, it runs on a little
      else if (g.hit) api.turnTo(g.hit.i);
    };
    disc.addEventListener("pointerup", release);
    disc.addEventListener("pointercancel", release);
    disc.addEventListener("pointerleave", () => { if (!grab) clearReading(); });
    disc.addEventListener("keydown", event => {
      if (!sheet || !sheet.points.length || scene > 0.5) return;
      const n = sheet.points.length - 1, i = writing ? n : sheet.dayAt(360 - turn.goal);
      const to = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, PageUp: i + 21, PageDown: i - 21, Home: 0, End: n }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      if (trying) return;
      if (writing) write(0); // the year is there at once, and then it turns
      api.turnTo(clamp(to, 0, n));
    });
    function tellSlider() {
      const can = sheet && sheet.points.length && scene < 0.5 && !trying;
      if (!can) { for (const k of ["role", "tabindex", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext"]) disc.removeAttribute(k); return; }
      // The day it is going to, so that one key gives one value and not every day on the way.
      const i = writing ? sheet.points.length - 1 : sheet.dayAt(360 - turn.goal), [d, close] = sheet.days[i];
      const attrs = {
        role: "slider", tabindex: 0, "aria-label": `${company.statements.short_name}’s year of closes: turn the paper to a day`,
        "aria-valuemin": 0, "aria-valuemax": sheet.points.length - 1, "aria-valuenow": i,
        "aria-valuetext": `${day(d)}, ${cash(close)}`,
      };
      for (const [k, v] of Object.entries(attrs)) if (disc.getAttribute(k) !== String(v)) disc.setAttribute(k, v);
    }

    /* -------------------------------------------------- writing it by itself */

    let writing = 0, replay = null, replayFrame = 0;
    /** The paper turns once under the pens and the year appears behind them. */
    function write(seconds) {
      cancelAnimationFrame(writing);
      writing = 0;
      const finish = () => { writing = 0; written = 360; drawnPeers = 1; under = null; turn.set(0); draw(); tellSlider(); };
      if (calm.matches || !sheet.points.length || seconds === 0) return finish();
      const began = performance.now();
      const step = now => {
        const t = (now - began) / (seconds * 1000);
        if (t >= 1.25) { finish(); return; }
        // Slow to start, steady, and slow to stop, as a motor would.
        const u = clamp(t), e = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
        written = 360 * e;
        turned = 360 - written;
        drawnPeers = ease(clamp((t - 0.98) / 0.27));
        writing = requestAnimationFrame(step);
        render();
      };
      writing = requestAnimationFrame(step);
    }
    /** The sheet of filings does its sum again for the line that was pressed. */
    function again(seconds = filings.fine ? 2.1 : 1.5) {
      cancelAnimationFrame(replayFrame);
      if (calm.matches || !filings.kept) { replay = 1; draw(); return; }
      const began = performance.now();
      const step = now => {
        replay = clamp((now - began) / (seconds * 1000));
        render();
        if (replay < 1) replayFrame = requestAnimationFrame(step);
      };
      replayFrame = requestAnimationFrame(step);
    }

    /* ------------------------------------------------------------- the calls */

    function useLine(key) {
      const st = company.statements;
      const line = st.lines.find(l => l.key === key) || st.lines[0];
      if (filings) filings.box.remove();
      filings = filingsSheet(st, line);
      shown = key;
      disc.prepend(filings.box);
      filings.remeasure();
      depth.textContent = filings.key;
    }

    const api = {
      /** Put a company on the pin. Its value a share is c.value: the model's, or the sum of its parts. */
      show(c, { furthest, seconds = 2.3 } = {}) {
        company = c;
        sheet = closesSheet(c, furthest);
        closes.replaceChildren(paperShadow, sheet.paper);
        under = null;
        trying = false;
        stage.classList.remove("is-trying");
        says.price.textContent = cash(c.price.close);
        says.peers.textContent = sheet.comps ? about(sheet.comps.low, sheet.comps.high) + " to " + about(sheet.comps.high, sheet.comps.high) : "";
        pens.value.style.visibility = isNum(c.value) ? "" : "hidden";
        level.style.display = isNum(c.value) ? "" : "none";
        target.setAttribute("r", reading(c.price.close, sheet.scale));
        api.value(c.value || 0, true);
        lineKey = "revenue";
        useLine("revenue");
        replay = null;
        stops = (c.statements.lines.find(l => l.key === "revenue").periods || []).some(p => p.operands) ? 3 : 1;
        findPlaces();
        write(scene > 0.3 ? 0 : seconds);
        render();
      },
      /** The levers' answer: the blue pen goes there, and the close becomes the ring to reach. */
      value(v, at_once) {
        says.value.textContent = share(v);
        valued = v;
        findPlaces();
        if (at_once) reach.set(v); else reach.to(v);
      },
      trying(on) {
        trying = on;
        stage.classList.toggle("is-trying", on);
        if (on && turn.goal) turn.to(0);
        clearReading();
        tellSlider();
      },
      turnTo(i) {
        clearReading(); // the day it named is about to turn away
        turn.to(limit(360 - sheet.points[i][0]));
      },
      /** The line whose sum the disc shows from the statement on, or at once when a reader presses it. */
      line(key, byHand) {
        lineKey = key;
        const turned = scene > stops + 0.2;
        if (byHand && !turned && scene >= 1) pressed = scene;
        if ((turned || pressed !== null) && shown !== key) { useLine(key); again(); }
      },
      /** Where the page has been scrolled to: 0 the opening, 1 and on the stops, then the statement. */
      scroll(p) {
        if (p === scene) return;
        const was = scene;
        scene = p;
        const turned = p > stops + 0.2;
        if (turned || p < pressed - 0.3) pressed = null;
        const wanted = turned || pressed !== null ? lineKey : "revenue";
        if (company && wanted !== shown) { useLine(wanted); replay = wanted === "revenue" ? null : 1; }
        if (!turned && pressed === null) { cancelAnimationFrame(replayFrame); replay = null; }
        if ((was < 0.5) !== (p < 0.5)) tellSlider();
        if (p > 0.28) clearReading();
        draw();
      },
      /** Have the year written out now, for a page that is about to be printed. */
      finish() { if (writing) write(0); },
      /** Draw the disc at a part of its size, with the top of its stage where it was. */
      shrink(part) {
        if (part === drawnAt || !box) return;
        drawnAt = part;
        disc.classList.toggle("is-low", part < 0.85);
        disc.style.setProperty("--say", saying(box.open.r));
        findPlaces();
        draw();
      },
      /** How many stops the scene has before the statement. */
      get stops() { return stops; },
      /** The price at the edge of the scale, past which a pen cannot follow. */
      get top() { return sheet.scale.top; },
      layout(b) {
        box = b;
        disc.style.width = disc.style.height = `${2 * b.open.r}px`;
        disc.style.setProperty("--say", saying(b.open.r));
        scaled(disc, 2 * R, 2 * b.open.r);
        if (filings) filings.remeasure();
        findPlaces();
        render();
      },
    };
    return api;
  }

  root.RECORDER = { build, picture, inMonths, digits };
})(window);
