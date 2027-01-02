/* The circular chart the page draws on.
 *
 * A chart recorder turns a paper disc under a pen on a pivoted arm. One turn
 * is one cycle, here a year, and the further out the pen stands the more it
 * reads. Because the arm swings round a pivot, the lines of equal time are
 * arcs of the arm's own length, and every line on this page is drawn that way:
 * the pen could have drawn it.
 *
 * This file knows circles and nothing about companies. What each disc shows is
 * said by the file that draws it.
 *
 * Units: the disc is 500 in radius about (0, 0), y runs down, and angles are
 * degrees clockwise from twelve o'clock, read at the rim.
 */
(function (root) {
  "use strict";

  const R = 500; // the disc
  const RIM = 440; // the rim's inner edge
  const FULL = 428; // the end of the scale: nothing is drawn further out
  const ARM = 560; // from pivot to nib, and from pivot to centre, so every time line starts at zero

  const DEG = 180 / Math.PI;
  const half = r => Math.asin(Math.min(1, r / (2 * ARM))) * DEG;
  // How far the time line has fallen behind the rim by the time it is at r.
  const lag = r => half(r) - half(R);
  // The pivot stands where a nib at the rim is at twelve o'clock.
  const PIVOT = { x: ARM * Math.cos(half(R) / DEG), y: -ARM * Math.sin(half(R) / DEG) };
  const TO_CENTRE = 180 - half(R); // the arm's bearing when its nib is at the centre

  const round = v => Math.round(v * 100) / 100;

  /** Where the pen stands at radius r when the paper's angle a is under it. */
  function at(a, r) {
    const t = (a + lag(r)) / DEG;
    return [round(r * Math.sin(t)), round(-r * Math.cos(t))];
  }

  /** The line of one moment, from r1 out to r2. */
  const moment = (a, r1, r2) => `M${at(a, r1)}A${ARM} ${ARM} 0 0 1 ${at(a, r2)}`;

  /** The line of one value, all the way round. */
  const ring = (r, way = 1) => `M${-r} 0A${r} ${r} 0 1 ${way} ${r} 0A${r} ${r} 0 1 ${way} ${-r} 0Z`;

  /** A piece of the paper between two moments and two radii. */
  function piece(a1, a2, r1, r2) {
    const sweep = a2 - a1;
    if (sweep >= 359.99) return ring(r2) + (r1 > 0 ? ring(r1, 0) : "");
    const big = sweep > 180 ? 1 : 0;
    const inner = r1 > 0 ? `A${r1} ${r1} 0 ${big} 0 ${at(a1, r1)}` : "";
    return `M${at(a1, r1)}A${ARM} ${ARM} 0 0 1 ${at(a1, r2)}A${r2} ${r2} 0 ${big} 1 ${at(a2, r2)}` +
      `A${ARM} ${ARM} 0 0 0 ${at(a2, r1)}${inner}Z`;
  }

  /** A line through many readings: [[angle, radius], …]. */
  const trace = points => points.map(([a, r], i) => (i ? "L" : "M") + at(a, r)).join("");

  /** How far the arm has turned from the centre when its nib is at r. */
  const swing = r => 2 * half(r);

  const STEPS = [-2, -1, 0, 1, 2, 3, 4, 5, 6].flatMap(k => [1, 2, 5].map(n => n * 10 ** k));
  /** Rings a reader can count in, at most `most` of them, and a scale that ends on one. */
  function rings(largest, most = 32) {
    const step = STEPS.find(s => largest / s <= most) || largest;
    return { step, top: Math.ceil(largest / step - 1e-9) * step };
  }

  /* ------------------------------------------------------------- elements */

  function el(tag, attrs, ...children) {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) e.setAttribute(k, v);
    for (const c of children.flat(Infinity)) if (c != null) e.append(c);
    return e;
  }

  /** The net: a few rings of equal value, and every second span tinted.
   *
   * rings: {step, top}: a ring at each tenth step, or at each `every`.
   * spans: angles at which a span begins; without any the paper is plain.
   * radius: where a value stands, if not in proportion.
   */
  function net({ rings, spans = [], every = 10, radius = v => (v / rings.top) * FULL }) {
    const ends = [...spans.slice(1), spans[0] + 360];
    const tints = spans.map((a, i) => (i % 2 ? el("path", { class: "tint", d: piece(a, ends[i], 0, FULL) }) : null));
    let lines = "";
    for (let k = every; k * rings.step <= rings.top + 1e-9; k += every) lines += ring(round(radius(k * rings.step)));
    return el("g", {}, tints, el("path", { class: "net", d: lines }));
  }

  /** Words that turn with the paper and stay the right way up. */
  function word(text, a, r) {
    const t = a + lag(r);
    const inner = el("g", { class: "up" }, el("text", { "text-anchor": "middle", dy: "0.35em" }, text));
    const g = el("g", { class: "word", transform: `rotate(${round(t)})translate(0 ${-r})` }, inner);
    g.bearing = t;
    return g;
  }

  /** Words written along a circle from one bearing to another: clockwise they stand on it,
   * the other way round they hang in it, which is how they read below the middle. */
  function along(id, text, from, to, r) {
    const on = t => [r * Math.sin(t / DEG), -r * Math.cos(t / DEG)].map(round).join(" ");
    return [
      el("path", { id, class: "course", d: `M${on(from)}A${r} ${r} 0 0 ${to > from ? 1 : 0} ${on(to)}` }),
      el("text", { "text-anchor": "middle", dy: "0.35em" }, el("textPath", { href: "#" + id, startOffset: "50%" }, text)),
    ];
  }

  /** Turn every word on the paper the right way up once the paper has turned. */
  function upright(words, turn) {
    for (const w of words) {
      const t = (((w.bearing + turn) % 360) + 360) % 360;
      const over = t > 95 && t < 265;
      if (w.over !== over) {
        w.over = over;
        w.firstChild.style.transform = over ? "rotate(180deg)" : "";
      }
    }
  }

  /** The rim: white paper outside the net, its edge, and a mark between spans.
   * short: marks at its two edges only, where the names between them need the room. */
  function rim(spans, inner = RIM, short = false) {
    const marks = short ? [[inner, inner + 11], [R - 13, R - 2]] : [[inner + 12, R - 14]];
    return el("g", {},
      el("circle", { class: "rim", r: (R + inner) / 2, "stroke-width": R - inner }),
      el("path", { class: "edge", d: ring(inner) + ring(R - 2) }),
      el("path", { class: "mark", d: marks.flatMap(([r1, r2]) => spans.map(a => moment(a, r1, r2))).join("") }));
  }

  /** Three points along a nib that stands at r: its tip, its middle and its foot on the arm. */
  const nibAt = r => {
    const [x, y] = at(0, r);
    return [0, 0.04, 0.08].map(k => [x + (PIVOT.x - x) * k, y + (PIVOT.y - y) * k]);
  };
  /** A pen: an arm hung on the pivot with a nib that stands at the radius it is given. */
  function pen(name) {
    const tip = ARM;
    const nib = `M${tip} 0L${tip - 15} -8.5H${tip - 40}Q${tip - 48} -8.5 ${tip - 48} 0Q${tip - 48} 8.5 ${tip - 40} 8.5H${tip - 15}Z`;
    const shadow = el("path", { class: "arm-shadow", d: `M0 0H${tip - 44}` });
    const arm = el("g", {}, el("path", { class: "arm", d: `M0 0H${tip - 40}` }), el("path", { class: "nib", d: nib }));
    const g = el("g", { class: `pen ${name}` }, shadow, arm);
    g.to = r => {
      const turn = round(TO_CENTRE + swing(r));
      shadow.setAttribute("transform", `translate(${PIVOT.x + 7} ${PIVOT.y + 11})rotate(${turn})`);
      arm.setAttribute("transform", `translate(${PIVOT.x} ${PIVOT.y})rotate(${turn})`);
    };
    g.to(0);
    return g;
  }

  /** The screw the arms hang on. */
  const pivot = () => el("g", { class: "pivot", transform: `translate(${PIVOT.x} ${PIVOT.y})` },
    el("circle", { class: "pivot-shadow", r: 24, cx: 6, cy: 9 }),
    el("circle", { class: "pivot-rim", r: 24 }),
    el("circle", { class: "pivot-face", r: 16 }),
    el("path", { class: "pivot-slot", d: "M-12 -9L12 9" }));

  /** The pin through the middle. */
  const pin = () => el("g", { class: "pin" }, el("circle", { class: "pin-body", r: 11 }), el("circle", { class: "pin-eye", r: 3.5 }));

  /* ------------------------------------------------------------- movement */

  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  /** A value with weight: it goes to where it is sent, starting slowly and settling. */
  function spring(start, on, { stiff = 90, damp = 17 } = {}) {
    let now = start, goal = start, speed = 0, frame = 0, last = 0;
    const step = time => {
      let left = Math.min(0.05, (time - last) / 1000 || 0.016);
      last = time;
      for (; left > 0; left -= 0.008) {
        const h = Math.min(0.008, left);
        speed += ((goal - now) * stiff - speed * damp) * h;
        now += speed * h;
      }
      const size = 1e-4 * (1 + Math.abs(goal));
      if (Math.abs(goal - now) < size && Math.abs(speed) < size * 10) { now = goal; speed = 0; frame = 0; }
      else frame = requestAnimationFrame(step);
      on(now);
    };
    return {
      get now() { return now; },
      get goal() { return goal; },
      to(v) {
        goal = v;
        if (calm.matches) return this.set(v);
        if (!frame && goal !== now) { last = performance.now(); frame = requestAnimationFrame(step); }
      },
      set(v) { cancelAnimationFrame(frame); frame = 0; now = goal = v; speed = 0; on(v); },
    };
  }

  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  /** The part of p that lies between a and b, eased. */
  const part = (p, a, b) => ease(clamp((p - a) / (b - a)));

  /** Keep --px at how many of a drawing's units one pixel takes, so its words
   * can have a size on the screen, and say when it is too small to hold many. */
  function scaled(drawing, units, width, small = 460) {
    drawing.style.setProperty("--px", units / width);
    drawing.classList.toggle("is-small", width < small);
  }
  function sized(drawing, units, small) {
    new ResizeObserver(() => { if (drawing.clientWidth) scaled(drawing, units, drawing.clientWidth, small); }).observe(drawing);
    return drawing;
  }

  /** The angle of a pointer about the middle of an element, clockwise from twelve. */
  function bearing(element, event) {
    const box = element.getBoundingClientRect();
    return Math.atan2(event.clientX - box.left - box.width / 2, -(event.clientY - box.top - box.height / 2)) * DEG;
  }

  root.DISC = {
    R, RIM, FULL, at, lag, moment, piece, trace, rings, net, rim, word, along, upright, nibAt, pen, pivot, pin,
    el, spring, clamp, mix, ease, part, scaled, sized, bearing, calm,
  };
})(window);
