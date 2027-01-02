/* The sum of the parts: one turn of the paper is a year of Disney's earnings.
 *
 * Each segment's slice is as wide as the EBITDA it earned and as deep as the
 * multiple put on it. The rings close up outwards, as the square-root paper of
 * a flow recorder does, so a slice's area is what it is worth. The overhead is
 * a slice as well, cut out because it is taken off. The market's close stands
 * on the same scale as the one multiple it puts on everything.
 *
 * The multiples are levers: a slice can be pulled, or its slider moved. At rest
 * every figure is the engine's own.
 */
(function (root) {
  "use strict";

  const { MINUS, isNum, money, cash, pct, mult, day, foots, billions, ROUNDING, h, append, clear, ink,
    table, cap, notes, count, penned, fold, hold, levers } = PAGE;
  const { R, RIM, FULL, at, piece, net, rim, word, along, pin, el, spring, clamp, sized, lag, calm } = DISC;

  const TOP = 20; // the multiple at the end of the scale
  const LEAST = 4;
  const depth = (m) => Math.sqrt(clamp(m / TOP)) * FULL;
  const multipleAt = (r) => (r / FULL) ** 2 * TOP;
  const minus = (v) => MINUS + money(Math.abs(v), 0);

  /** The disc. pull(i, multiple) is called while a slice is dragged. */
  function draw(S, { who, pull }) {
    const all = S.parts.reduce((n, p) => n + p.metric_value, 0) + S.corporate.cost;
    let a = 0;
    const slices = S.parts.map((p) => {
      const from = a;
      a += (p.metric_value / all) * 360;
      return { p, from, to: a, mid: (from + a) / 2 };
    });
    const cut = a, mid = (cut + 360) / 2;
    const starts = [...slices.map((x) => x.from), cut];

    // The scale is printed where the year begins, beyond the slice that starts there.
    const figures = [5, 10, 15].map((m) => Object.assign(word(m + "x", slices[0].from + 7, depth(m)), { multiple: m }));
    figures.forEach((f) => f.classList.add("figure"));
    // Each slice's name follows the rim over its middle.
    const names = slices.map((x, i) => {
      const r = (R + RIM) / 2, t = x.mid + lag(r), by = t > 95 && t < 265 ? -60 : 60;
      return el("g", { class: "word" }, along("part-" + i, x.p.name, t - by, t + by, r));
    });
    const levels = slices.map(() => el("path", { class: "slice" }));
    const less = el("path", { class: "slice less" });

    const sheet = (id, from, to, ...kids) => {
      const outline = piece(from, to, 0, R);
      return [
        el("path", { class: "shadow", d: outline, transform: "translate(12 15)" }),
        el("g", {},
          el("clipPath", { id }, el("path", { d: outline })),
          el("path", { class: "paper-body", d: outline }),
          el("g", { "clip-path": "url(#" + id + ")" },
            net({ rings: { step: 1, top: TOP }, every: 5, spans: starts, radius: depth }), kids, rim(starts)),
          el("path", { class: "cut-edge", d: outline })),
      ];
    };
    const [shadow, paper] = sheet("parts-kept", 0, cut, figures, levels);
    const [cutShadow, cutPaper] = sheet("parts-cut", cut, 360, less);

    // What the close paid for the whole: a line of the market's, with the paper round it.
    const market = el("g", { class: "market-ring" }, el("circle", { class: "white" }), el("circle", { class: "line" }));
    const tags = [...slices, null].map((x) => el("g", { class: "tag part" + (x ? "" : " off") },
      el("text", { class: "amount" }), el("text", { class: "what" }), x ? null : el("text", { class: "what from" })));
    const marketTag = el("text", { class: "market-figure", "text-anchor": "middle", dy: "0.35em" });

    const svg = sized(el("svg", { class: "parts-disc", viewBox: "-520 -540 1040 1060", role: "img" },
      shadow, cutShadow, paper, cutPaper, market, names, tags, marketTag, pin()), 1040, 570);

    // The overhead comes away once it is in sight, as the year-old half did.
    const out = spring(0, (v) => {
      const [x, y] = at(mid, 500).map((n) => (n / 500) * 46 * v);
      for (const g of [cutPaper, cutShadow]) g.style.transform = "translate(" + x + "px, " + y + "px)";
    }, { stiff: 60, damp: 12 });
    if (calm.matches || !("IntersectionObserver" in window)) out.set(1);
    else new IntersectionObserver((seen, watch) => { if (seen.some((e) => e.isIntersecting)) { out.to(1); watch.disconnect(); } }, { threshold: 0.55 }).observe(svg);

    let ring = FULL; // where the market's stands
    const grow = slices.map((x, i) => spring(x.p.multiple, (m) => {
      const r = depth(m);
      levels[i].setAttribute("d", piece(x.from, x.to, 0, r));
      if (!i) for (const f of figures) {
        const room = depth(f.multiple) - r;
        f.style.visibility = room > 13 ? "" : "hidden";
        f.classList.toggle("is-tight", room < 26); // the words of a small disc are larger on it
      }
      settle(i, r);
    }, { stiff: 190, damp: 22 }));

    /** A slice's figures stand on it where there is room, and beyond it where there is
     * not, and on a slice that reaches past the market's ring they stand within that. */
    function settle(i, r) {
      const { from, to, mid: middle } = slices[i], small = svg.classList.contains("is-small");
      const wide = 2 * r * 0.64 * Math.sin((Math.min(to - from, 180) / 360) * Math.PI) > 232;
      const inside = wide || r > (small ? 250 : 238);
      const [x, y] = at(middle, inside ? Math.min(Math.max(r * 0.64, wide ? 0 : Math.min(r - 68, 224)), ring - 88) : r + 82);
      tags[i].setAttribute("transform", "translate(" + x + " " + (y - 4) + ")");
      tags[i].classList.toggle("outside", !inside);
      tags[i].classList.toggle("slim", !wide);
    }
    new ResizeObserver(() => grow.forEach((g, i) => settle(i, depth(g.now)))).observe(svg); // a small disc's words are larger on it

    /* -- pulling a slice ------------------------------------------------- */

    const where = (ev) => {
      const box = svg.getBoundingClientRect(), k = 1040 / box.width;
      const x = (ev.clientX - box.left) * k - 520, y = (ev.clientY - box.top) * k - 540, r = Math.hypot(x, y);
      const t = (((Math.atan2(x, -y) * 180) / Math.PI - lag(Math.min(r, RIM)) + 720) % 360);
      return { r, i: r > R ? -1 : slices.findIndex((x) => t >= x.from && t < x.to) };
    };
    let held = -1;
    svg.addEventListener("pointermove", (ev) => {
      if (ev.pointerType === "touch") return;
      const hit = where(ev);
      if (held >= 0) pull(held, clamp(Math.round(multipleAt(hit.r) * 2) / 2, LEAST, TOP));
      levels.forEach((l, i) => l.classList.toggle("is-hot", i === (held >= 0 ? held : hit.i)));
      svg.classList.toggle("can-pull", hit.i >= 0 || held >= 0);
    });
    svg.addEventListener("pointerdown", (ev) => {
      if (ev.pointerType === "touch" || ev.button) return;
      held = where(ev).i;
      if (held < 0) return;
      svg.setPointerCapture(ev.pointerId);
      ev.preventDefault();
      pull(held, clamp(Math.round(multipleAt(where(ev).r) * 2) / 2, LEAST, TOP));
    });
    const drop = () => { held = -1; };
    svg.addEventListener("pointerup", drop);
    svg.addEventListener("pointercancel", drop);
    svg.addEventListener("pointerleave", () => { if (held < 0) levels.forEach((l) => l.classList.remove("is-hot")); });

    return {
      svg,
      show(multiples, answer, at_once) {
        ring = depth(answer.marketMultiple);
        multiples.forEach((m, i) => {
          if (at_once) grow[i].set(m); else grow[i].to(m);
          const [amount, what] = tags[i].children;
          amount.textContent = money(answer.parts[i], 0);
          what.textContent = money(slices[i].p.metric_value, 0) + " at " + mult(m);
        });
        less.setAttribute("d", piece(cut, 360, 0, depth(answer.corporateMultiple)));
        const [amount, what, whence] = tags[slices.length].children;
        amount.textContent = minus(answer.corporate);
        what.textContent = "overhead";
        whence.textContent = money(S.corporate.cost, 0) + " at " + mult(answer.corporateMultiple);
        tags[slices.length].setAttribute("transform", "translate(-516 -486)");
        for (const c of market.children) c.setAttribute("r", ring);
        // Printed on its ring, as the net's own figures are on theirs.
        marketTag.textContent = mult(answer.marketMultiple);
        const [mx, my] = at(slices[0].to - 7, ring);
        marketTag.setAttribute("transform", "translate(" + mx + " " + my + ")");
        svg.setAttribute("aria-label", who + "’s three segments and its overhead, as slices of one turn. " + slices.map((x, i) =>
          x.p.name + ", EBITDA of " + money(x.p.metric_value, 0) + " million at " + mult(multiples[i]) + ", is worth " + money(answer.parts[i], 0) + " million").join(". ") +
          ". Overhead of " + money(S.corporate.cost, 0) + " million at " + mult(answer.corporateMultiple) + " takes off " + money(-answer.corporate, 0) +
          " million. The market pays " + mult(answer.marketMultiple) + " for all of it.");
      },
    };
  }

  function render(box, { D, who }) {
    const S = D.sotp, base = MODELS.sotpInputs(S);
    const discount = isNum(base.discount) && Math.abs(base.discount) >= 0.5 ? base.discount : 0;
    const result = h("p", { class: "result" }), paid = h("p", null), foot = h("p", { class: "reply" }), sum = h("div", null);
    const keyOf = (i) => "multiple-" + i;
    const given = Object.fromEntries(S.parts.map((p, i) => [keyOf(i), p.multiple]));

    const disc = draw(S, { who, pull: (i, m) => set.set(keyOf(i), m) });
    let first = true;
    const set = levers(
      S.parts.map((p, i) => ({ key: keyOf(i), label: p.name, min: LEAST, max: TOP, step: 0.5, ticks: TOP - LEAST, show: (v) => mult(v) })),
      given,
      (now, moved) => {
        const multiples = S.parts.map((_, i) => now[keyOf(i)]);
        const answer = MODELS.sotp(Object.assign({}, base, { multiples }));
        const gap = answer.gap;
        disc.show(multiples, answer, first);
        if (moved) hold(result);
        append(clear(result), [(moved ? "On those multiples, " : "On illustrative multiples, ") + who + "’s parts come to ", penned("value", cash(answer.perShare)), " a share, " +
          cash(Math.abs(gap)) + (gap < 0 ? " below" : " above") + " its close of ", penned("price", cash(S.price)), " on " + day(S.as_of) + "."]);
        paid.textContent = "That close, the magenta ring, paid " + mult(answer.marketMultiple) + " for all of it.";
        append(clear(foot), moved ? [set.reset] : ["These are the plan’s own. Move one" + (matchMedia("(any-pointer: fine)").matches ? ", or pull a slice." : " and its slice follows.")]);
        clear(sum).append(sumOf(S, multiples, answer, base, discount));
        return cash(answer.perShare) + " a share";
      },
      "Back to the plan’s multiples");

    append(clear(box), [
      h("div", { class: "bench parts-bench" },
        h("div", { class: "bench-words" },
          h("h2", { id: "sotp-title" }, who + " is three businesses"),
          h("p", null, who + " reports three segments with very different economics, and one multiple on the blended margin prices a theme park like a streaming service. The sum of the parts puts each segment on its own."),
          h("p", null, "A slice is as wide as the EBITDA it stands for and as deep as the multiple put on it, so its area is what it is worth, in USD millions. The hatched one is overhead, and comes off.")),
        h("div", { class: "bench-disc" }, disc.svg),
        h("div", { class: "bench-hands" }, result, paid,
          h("div", { class: "levers" }, h("h3", null, "What each dollar of EBITDA is worth"), set.rows, foot))),
      h("div", { class: "leaf" }, h("div", { class: "wrap" },
        h("div", { class: "pair" },
          sum,
          h("div", null, segments(S),
            h("p", { class: "note" }, "The segments are read from the segment axis of the filing’s XBRL. The run uses the filings known on " + day(S.as_of) + ", the day after the fiscal 2025 ",
              h("span", { class: "nobr" }, "10-K"), ", so the segments and the trailing twelve months cover the same year."),
            h("p", { class: "note" }, "The multiples are typed into a plan, each with the sentence that justifies it; the engine has no default multiple, and these are illustrative. The plan is ",
              h("a", { href: D.meta.repository + "/blob/main/examples/dis_sotp_plan.yaml" }, h("code", null, "examples/dis_sotp_plan.yaml")), "."))),
        h("div", { class: "folds" },
          fold("What the engine checked" + (flagged(S) ? ", and " + count(flagged(S), "flag", "flags") + " it raised" : ""), heaviest(S), notes([...S.checks, ...S.flags, ...S.notes]))))),
    ]);
    set.refresh();
    first = false;
  }
  const flagged = (S) => [...S.checks, ...S.flags].filter((n) => /^FLAG: /.test(n)).length;
  const sales = (S) => S.reported.reduce((n, r) => n + (r.revenue || 0), 0);
  function heaviest(S) {
    const p = [...S.parts].sort((a, b) => b.share - a.share)[0], r = S.reported.find((x) => x.name === p.name);
    return r ? p.name + " is " + pct(p.share) + " of the value on " + pct(r.revenue / sales(S)) + " of the revenue" : null;
  }

  /** The way from the parts to a share, one step to a line. */
  function sumOf(S, multiples, answer, base, discount) {
    const row = (cls, op, v, what, text) => h("tr", { class: cls },
      h("td", { class: "op" }, op), h("td", { class: "num" }, text || money(Math.abs(v), 0)), h("th", { scope: "row" }, what));
    // A multiple keeps the reason the plan gives for it until it is moved.
    const of = (name, earns, m, was, why) => [name, h("small", null, money(earns, 0) + " of EBITDA at " + mult(m) + ", " + (m === was ? why : "your multiple"))];
    const steps = [...answer.parts, answer.corporate, discount];
    const adds = foots(steps, answer.enterpriseValue, 0) && foots([answer.enterpriseValue, base.netDebt, base.investments], answer.equityValue, 0);
    return h("div", null,
      cap("From the parts to a share", "USD millions"),
      h("table", { class: "sum-rows" }, h("tbody", null,
        answer.parts.map((v, i) => row(null, i ? "+" : "", v, of(S.parts[i].name, S.parts[i].metric_value, multiples[i], S.parts[i].multiple, S.parts[i].source))),
        row(discount ? null : "rule", MINUS, answer.corporate, ["Overhead", h("small", null, money(S.corporate.cost, 0) + " a year at " + mult(answer.corporateMultiple) + ", " + S.corporate.source)]),
        discount ? row("rule", MINUS, discount, "Conglomerate discount") : null,
        row(null, "", answer.enterpriseValue, h("strong", null, "Enterprise value")),
        row(null, MINUS, base.netDebt, "Net debt and other claims"),
        row("rule", "+", base.investments, "Long-term investments"),
        row(null, "", answer.equityValue, h("strong", null, "Equity value")),
        row("rule", "÷", 0, "million diluted shares", money(base.shares, 0)),
        row("total", "", 0, "a share", ink(cash(answer.perShare), "worked")))),
      h("p", { class: "note" }, "Overhead and net debt, less investments, take " + billions(answer.gross) + " of parts down to " + billions(answer.equityValue) + " of equity." +
        (adds ? "" : " " + ROUNDING)));
  }

  function segments(S) {
    const total = sales(S);
    const [high, low] = [...S.reported].sort((a, b) => b.margin - a.margin).filter((r, i, list) => i === 0 || i === list.length - 1);
    return h("div", null,
      cap("What each segment earned in fiscal 2025", "USD millions"),
      table(["", "Revenue", "Operating income", "Margin", "Share\u00a0of revenue"], S.reported.map((r) => h("tr", null, h("th", { scope: "row" }, r.name),
        h("td", { class: "num" }, money(r.revenue, 0)),
        h("td", { class: "num" }, money(r.operating_income, 0)),
        h("td", { class: "num" }, pct(r.margin)),
        h("td", { class: "num" }, pct(r.revenue / total)))), { class: "tight" }),
      h("p", { class: "note" }, high.name + " earns " + pct(high.margin) + " on its revenue and " + low.name + " " + pct(low.margin) + "; no single multiple describes both."));
  }

  root.PARTS = { render };
})(window);
