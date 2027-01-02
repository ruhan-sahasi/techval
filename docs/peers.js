/* The peer model as a dial of every proxy it was scored on.
 *
 * Each company has a stretch of the rim and each of its proxies a spoke there,
 * oldest first. Two pens read the spoke that stands at three o'clock: blue
 * what the model scored for it, rust what the same ten most-named companies
 * would have scored. Beside the pens stand the lists those scores are of.
 *
 * The dial turns by hand, by the arrow keys, by pressing a spoke, or to a
 * company whose name is typed.
 */
(function (root) {
  "use strict";

  const { MINUS, pct, fixed, day, capital, h, append, clear, table, cap, notes, count, penned, fold, fitted, keepFocus, showTip, hideTip } = PAGE;
  const { PAD } = CHARTS;
  const { R, at, lag, moment, piece, net, rim, word, upright, pen, pivot, el, spring, clamp, mix, sized, bearing } = DISC;

  const HUB = 92, FULL = 402, INNER = 416; // where the scores 0 and 1 stand, and the rim's inner edge
  const PEN = 90; // the pens read at three o'clock, beside the lists
  const reach = (score) => HUB + clamp(score) * (FULL - HUB);
  const LIST = "popularity prior";

  // A legal ending says nothing in a list: "Fortinet, Inc." is Fortinet.
  const plain = (name) => name.replace(/,? (Inc|Corp|Corporation|Co|Company|plc|N\.V|Ltd)\.?$/i, "").replace(/ Holdings?$/, "")
    .replace("International Business Machines", "IBM");

  /** The dial. onTurn(i) hears which proxy stands under the pens. */
  function draw(E, { onTurn }) {
    const queries = E.queries;
    const groups = [];
    queries.forEach((q, i) => {
      const last = groups[groups.length - 1];
      if (last && last.ticker === q.ticker) last.at.push(i); else groups.push({ ticker: q.ticker, at: [i] });
    });
    const GAP = 1.4, step = (360 - groups.length * GAP) / queries.length;
    const angle = [];
    let a = 0;
    for (const g of groups) {
      g.from = a;
      for (const i of g.at) { angle[i] = a + GAP / 2 + step / 2; a += step; }
      a += GAP;
      g.to = a;
    }
    const model = queries.map((q) => q.ndcg.encoder), list = queries.map((q) => q.ndcg[LIST]);

    const spans = groups.map((g) => g.from);
    // Every company's spokes are faint but those of the one under the pens.
    const line = (g, scores, pen) => g.at.length < 2 ? null : ["white", pen].map((cls) =>
      el("path", { class: "line " + cls, d: g.at.map((i, k) => (k ? "L" : "M") + at(angle[i], reach(scores[i]))).join("") }));
    const dots = (g, scores, pen, r) => g.at.map((i) => { const [cx, cy] = at(angle[i], reach(scores[i])); return el("circle", { class: "dot " + pen, cx, cy, r }); });
    for (const g of groups) g.node = el("g", { class: "spokes" }, line(g, list, "rust"), dots(g, list, "rust", 5), line(g, model, "value"), dots(g, model, "value", 6.5));
    const spokes = el("g", {}, groups.map((g) => g.node));
    const names = groups.map((g) => {
      const t = (g.from + g.to) / 2 + lag((R + INNER) / 2);
      const up = el("g", { class: "up" }, el("text", { "text-anchor": "middle", dy: "0.35em" }, g.ticker));
      const w = el("g", { class: "spoke-name", transform: "rotate(" + t + ")translate(0 " + -(R + INNER) / 2 + ")" }, up);
      w.bearing = t;
      return w;
    });
    // A small dial has no room for a name to a company: its rim is lettered like
    // an index, and its middle names the company under the pens.
    const initials = [];
    for (const g of groups) {
      const last = initials[initials.length - 1];
      if (last && last.letter === g.ticker[0]) last.to = g.to; else initials.push({ letter: g.ticker[0], from: g.from, to: g.to });
    }
    const letters = initials.map((g) => word(g.letter, (g.from + g.to) / 2, (R + INNER) / 2));
    letters.forEach((w) => w.classList.add("spoke-letter"));
    const hover = el("path", { class: "spoke-hover" });
    const stretch = el("path", { class: "tint" }); // of the company under the pens
    const paper = el("svg", { class: "paper", viewBox: "-500 -500 1000 1000", "aria-hidden": "true" },
      el("circle", { class: "paper-body", r: R }),
      stretch, net({ rings: { step: 0.05, top: 1 }, radius: reach }),
      hover, spokes, rim(spans, INNER, true), names, letters,
      el("circle", { class: "paper-body", r: HUB - 2 }), el("circle", { class: "edge", r: HUB }));
    const pens = { value: pen("value"), list: pen("rust") };
    const H = E.headline;
    const hub = (text, cls, y) => el("text", { class: "hub " + cls, "text-anchor": "middle", y }, text);
    const chosen = hub("", "chosen", 0);
    const fixedPart = el("svg", { class: "arms", viewBox: "-500 -500 1000 1000", "aria-hidden": "true" },
      el("g", { transform: "rotate(" + PEN + ")" }, pens.list, pens.value, pivot()),
      hub("model " + fixed(H.encoder, 2), "value", -14), hub("list " + fixed(H.popularity, 2), "rust", 18), hub("on average", "", 48), chosen,
      el("path", { class: "index", d: "M" + (R - 6) + " 0l34 -15v30z" }));
    const shadow = el("svg", { class: "shadows", viewBox: "-500 -500 1000 1000", "aria-hidden": "true" }, el("circle", { class: "shadow", r: R, cx: 12, cy: 15 }));
    const dial = h("div", { class: "dial", role: "slider", tabindex: "0", "data-dial": "peers", "aria-label": "Proxy statements, by company", "aria-valuemin": "1", "aria-valuemax": String(queries.length) },
      shadow, paper, fixedPart);
    sized(paper, 1000, 560);
    sized(fixedPart, 1000, 560);

    /* -- turning ---------------------------------------------------------- */

    const wrap = (t) => ((t % 360) + 360) % 360;
    // Between two spokes the pens stand between their scores.
    function scoreAt(scores, t) {
      let k = angle.findIndex((x) => x >= t);
      const after = k < 0 ? 0 : k, before = (after + queries.length - 1) % queries.length;
      const gap = wrap(angle[after] - angle[before]) || 360;
      return mix(scores[before], scores[after], wrap(t - angle[before]) / gap);
    }
    function nearest(t) {
      let best = 0, least = 361;
      angle.forEach((x, i) => { const d = Math.abs(((x - t + 540) % 360) - 180); if (d < least) { least = d; best = i; } });
      return best;
    }
    let turned = 0, under = -1, picked = -1;
    const turn = spring(0, (v) => {
      turned = v;
      paper.style.transform = "rotate(" + v + "deg)";
      const t = wrap(PEN - v);
      pens.value.to(reach(scoreAt(model, t)));
      pens.list.to(reach(scoreAt(list, t)));
      for (const w of names) {
        const over = wrap(w.bearing + v) > 180;
        if (w.over !== over) { w.over = over; w.firstChild.style.transform = over ? "rotate(90deg)" : "rotate(-90deg)"; }
      }
      upright(letters, v);
      const i = nearest(t);
      if (i !== under && (grab || picked === i || picked < 0)) { under = i; tell(i); }
    }, { stiff: 60, damp: 14 });
    function tell(i) {
      const q = queries[i];
      dial.setAttribute("aria-valuenow", String(i + 1));
      dial.setAttribute("aria-valuetext", plain(E.names[q.ticker] || q.ticker) + ", proxy filed " + day(q.filed) + ": model " + fixed(q.ndcg.encoder, 2) + ", most-named list " + fixed(q.ndcg[LIST], 2));
      groups.forEach((g, k) => {
        const on = g.at.includes(i);
        names[k].classList.toggle("is-on", on);
        g.node.classList.toggle("is-on", on);
        if (!on) return;
        spokes.append(g.node);
        stretch.setAttribute("d", piece(g.from, g.to, HUB, INNER));
      });
      chosen.textContent = q.ticker;
      onTurn(i);
    }
    /** Turn proxy i under the pens, the shorter way round. */
    function to(i, at_once) {
      picked = i;
      const goal = turn.goal + (((PEN - angle[i] - turn.goal) % 360) + 540) % 360 - 180;
      if (at_once) turn.set(goal); else turn.to(goal);
      if (under !== i) { under = i; tell(i); }
    }

    let grab = null;
    const spokeAt = (ev) => {
      const box = dial.getBoundingClientRect(), k = 1000 / box.width;
      const r = Math.hypot(ev.clientX - box.left - box.width / 2, ev.clientY - box.top - box.height / 2) * k;
      return r > R || r < HUB ? -1 : nearest(wrap(bearing(dial, ev) - lag(Math.min(r, INNER)) - turned));
    };
    dial.addEventListener("pointermove", (ev) => {
      if (grab && !grab.moved && !ev.buttons) grab = null; // let go outside, where the dial does not hear it
      if (grab && grab.id === ev.pointerId) {
        const now = bearing(dial, ev), by = ((now - grab.at + 540) % 360) - 180, time = performance.now();
        grab.at = now;
        grab.sum += Math.abs(by);
        if (!grab.moved && grab.sum < 2) return;
        if (!grab.moved) { grab.moved = true; dial.setPointerCapture(ev.pointerId); dial.classList.add("is-held"); hideTip(); hover.removeAttribute("d"); }
        grab.speed = mix(grab.speed, by / Math.max(8, time - grab.time), 0.5);
        grab.time = time;
        turn.set(turned + by);
      } else if (ev.pointerType === "mouse") {
        const i = spokeAt(ev);
        if (i < 0) { leave(); return; }
        hover.setAttribute("d", moment(angle[i], HUB, INNER));
        const q = queries[i];
        showTip({ left: ev.clientX, top: ev.clientY - 6, width: 0, bottom: ev.clientY + 16 },
          [plain(E.names[q.ticker] || q.ticker) + ", " + q.filed.slice(0, 4), "model " + fixed(model[i], 2) + ", most-named list " + fixed(list[i], 2)]);
      }
    });
    const leave = () => { hover.removeAttribute("d"); hideTip(); };
    dial.addEventListener("pointerleave", () => { if (!grab) leave(); });
    dial.addEventListener("pointerdown", (ev) => {
      if (ev.button) return;
      const i = spokeAt(ev);
      if (i < 0) return;
      grab = { id: ev.pointerId, at: bearing(dial, ev), was: picked, sum: 0, speed: 0, time: performance.now(), i };
    });
    const release = (ev) => {
      if (!grab || grab.id !== ev.pointerId) return;
      const g = grab;
      grab = null;
      dial.classList.remove("is-held");
      // A finger that turns out to be scrolling the page leaves the dial as it was.
      // Otherwise it runs on a little and settles on the nearest spoke.
      if (ev.type === "pointercancel") to(g.was);
      else if (g.moved) to(nearest(wrap(PEN - turned - (performance.now() - g.time < 80 ? g.speed * 220 : 0))));
      else to(g.i);
    };
    dial.addEventListener("pointerup", release);
    dial.addEventListener("pointercancel", release);
    dial.addEventListener("keydown", (ev) => {
      const n = queries.length, g = groups.findIndex((x) => x.at.includes(under));
      const next = { ArrowRight: under + 1, ArrowDown: under + 1, ArrowLeft: under - 1, ArrowUp: under - 1, Home: 0, End: n - 1,
        PageDown: groups[(g + 1) % groups.length].at[0], PageUp: groups[(g + groups.length - 1) % groups.length].at[0] }[ev.key];
      if (next === undefined) return;
      ev.preventDefault();
      to((next + n) % n);
    });

    return { dial, to, groups };
  }

  /** The dial beside the lists of the proxy it is turned to. */
  function bench(E, own) {
    const name = (t) => plain(E.names[t] || t);
    const status = h("p", { class: "sr-only", "aria-live": "polite" });
    const keys = h("div", { class: "switcher", role: "group", "aria-label": "Company" });
    const years = h("div", { class: "switcher", role: "group", "aria-label": "Proxy" });
    const body = h("div", { class: "peer-lists" });
    const input = h("input", { id: "peer-company", type: "text", list: "peer-companies", autocomplete: "off", spellcheck: "false", "data-control": "company" });
    const miss = h("p", { class: "find-miss", role: "status" });
    let dial = null, current = null;
    const option = (g) => name(g.ticker) + " (" + g.ticker + ")";
    // A proxy goes by its year, and by its month as well where a year has two.
    const when = (g, k) => {
      const year = E.queries[k].filed.slice(0, 4), twice = g.at.filter((j) => E.queries[j].filed.startsWith(year)).length > 1;
      return twice ? day(E.queries[k].filed).replace(/^\d+ /, "") : year;
    };

    // A name as people type it: no capitals, no article, no legal ending, no punctuation.
    const typed = (text) => plain(text.trim()).toLowerCase().replace(/^the /, "").replace(/[^a-z0-9& ]/g, "");
    const close = (text) => text.replace(/ /g, "");
    /** Whom the text can mean: the one with that ticker or that name, or else those whose
     * name starts that way, or else those with a word in it that does. */
    const find = () => {
      const text = input.value.trim().toLowerCase(), word = typed(text);
      if (!word) return [];
      const names = (g) => [name(g.ticker), E.registered[g.ticker] || ""].map(typed); // Disney, and Walt Disney
      const ways = [
        (g) => option(g).toLowerCase() === text || g.ticker.toLowerCase() === text,
        (g) => names(g).includes(word),
        (g) => names(g).some((n) => close(n).startsWith(close(word))),
        (g) => names(g).some((n) => (" " + n).includes(" " + word)),
      ];
      return ways.map((way) => dial.groups.filter(way)).find((hits) => hits.length) || [];
    };
    const go = (g) => dial.to(g.at[g.at.length - 1]);
    input.addEventListener("input", () => { const hits = find(); miss.textContent = ""; if (hits.length === 1) go(hits[0]); });
    input.addEventListener("focus", () => input.select());
    input.addEventListener("change", () => {
      const text = input.value.trim(), hits = find();
      if (hits.length === 1) go(hits[0]);
      if (hits.length === 1 || !text) { input.value = option(hits[0] || current); return; }
      const some = hits.slice(0, 6).map((g) => name(g.ticker)).join(", ");
      miss.textContent = hits.length ? "“" + text + "” fits " + hits.length + " companies: " + some + (hits.length > 6 ? " and " + (hits.length - 6) + " more." : ".")
        : "No scored proxy for “" + text + "”. Type one letter to see the companies that have one.";
    });

    function show(i) {
      if (!dial) return;
      const q = E.queries[i], g = dial.groups.find((x) => x.at.includes(i));
      const named = new Set(q.disclosed);
      const known = q.disclosed.filter((t) => E.names[t]), outside = q.disclosed.filter((t) => !E.names[t]);
      const hits = (m) => q.ranked[m].filter((t) => named.has(t)).length;
      const number = (n) => (n ? count(n, "", "").trim() : "none");
      current = g;
      miss.textContent = "";
      if (document.activeElement !== input) input.value = option(g);
      const key = (on, attr, text, go) => h("button", { class: "switch", type: "button", "aria-pressed": String(on), ...attr, on: { click: go } }, text);
      keepFocus(() => {
        append(clear(keys), own.map((x) => key(x === g, { "data-peers-of": x.ticker }, name(x.ticker), () => go(x))));
        append(clear(years), g.at.map((k) => key(k === i, { "data-proxy": String(k) }, when(g, k), () => dial.to(k))));
      });
      // What the proxy names stands between the two tens, and in all three lists
      // the names that match come first; a pick keeps the place it was given.
      const place = (m, t) => q.ranked[m].indexOf(t);
      const ten = (title, method, pen) => h("div", { class: pen },
        h("h3", null, title, " ", penned(pen, fixed(q.ndcg[method], 2))),
        h("ol", { class: "ten" }, [...q.ranked[method]].sort((a, b) => named.has(b) - named.has(a) || place(method, a) - place(method, b)).map((t) =>
          h("li", { class: named.has(t) ? "hit" : null, value: String(place(method, t) + 1) },
            h("span", { class: "place", "aria-hidden": "true" }, String(place(method, t) + 1)), h("span", { class: "who" }, name(t) + " ", h("span", { class: "tk" }, t)),
            named.has(t) ? [h("i", { class: "tick " + pen }), h("span", { class: "sr-only" }, ", named in the proxy")] : null))));
      const finders = (t) => [["value", "encoder", "the model"], ["rust", LIST, "the most-named list"]].filter(([, m]) => place(m, t) >= 0);
      const order = (t) => place("encoder", t) >= 0 ? place("encoder", t) : 20 + place(LIST, t);
      const met = known.filter((t) => finders(t).length).sort((a, b) => order(a) - order(b)), unmet = known.filter((t) => !finders(t).length);
      clear(body).append(
        h("p", { class: "result" }, name(q.ticker) + " named " + q.disclosed.length + " peers that techval could match to a ticker. The model has " + number(hits("encoder")) + " of them in its ten; the most-named list has " + number(hits(LIST)) + "."),
        h("div", { class: "tens" },
          ten("The model’s ten", "encoder", "value"),
          h("div", null, h("h3", null, "Named on " + day(q.filed)), h("div", null,
            met.length ? h("ul", { class: "ten" }, met.map((t) => h("li", { class: "hit" }, h("span", { class: "who" }, name(t)),
              finders(t).map(([pen, , who], k) => [h("i", { class: "tick " + pen }), h("span", { class: "sr-only" }, (k ? " and " : ", found by ") + who)])))) : null,
            unmet.length ? h("p", { class: "unmet" }, h("strong", null, met.length ? "In neither ten: " : "None is in either ten: "), unmet.map(name).join(", ") + ".") : null,
            outside.length ? h("p", { class: "unmet" }, h("strong", null, "Outside the " + E.universe + " any list here can rank: "), outside.map((t) => plain(E.recorded.outside_names[t] || t)).join(", ") + ".") : null)),
          ten("Most-named ten", LIST, "rust")),
        h("p", { class: "note" }, "The model that ranked these had trained on " + (q.warm ? "an earlier proxy of " + name(q.ticker) + "’s own. "
          : "no " + name(q.ticker) + " proxy: its training stops a year before each test period begins. ") +
          "On such proxies it averages " + fixed((q.warm ? E.warm : E.cold).ndcg, 2) + ", and " + fixed((q.warm ? E.cold : E.warm).ndcg, 2) + " on the rest. " +
          "It ranked them on what was known on " + day(q.panel_date) + ". ",
          q.proxy_url ? [h("a", { href: q.proxy_url }, "Open the proxy on sec.gov"), "."] : null));
      status.textContent = name(q.ticker) + ", proxy filed " + day(q.filed) + ": of the " + q.disclosed.length + " named peers techval matched to a ticker, the model found " + hits("encoder") + " in its top 10 and the most-named list " + hits(LIST) + ".";
    }

    dial = draw(E, { onTurn: show });
    own = own.map((t) => dial.groups.find((g) => g.ticker === t)).filter(Boolean);
    dial.to(Math.max(E.queries.map((q) => q.ticker).lastIndexOf("DDOG"), 0), true);
    return h("div", { class: "bench peer-bench" },
      dial.dial,
      h("div", { class: "peer-hands" },
        keys,
        h("div", { class: "find" },
          h("label", { class: "field", for: "peer-company" }, h("span", null, "Or type any of the " + dial.groups.length + " companies"), input),
          h("datalist", { id: "peer-companies" }, dial.groups.map((g) => h("option", { value: option(g) }))),
          years),
        miss, status, body));
  }

  const LABELS = {
    "encoder": "Two-tower model",
    "fundamentals cosine": "Fundamentals alone",
    "text cosine": "Business description alone",
    "text lsa cosine": "Description after SVD",
    "size and growth": "Nearest by size and growth",
    "popularity prior": "Most-named companies",
  };

  function render(box, { E, own }) {
    // The companies valued on this page go by the names they have on it.
    E = { ...E, registered: E.names, names: { ...E.names, ...Object.fromEntries(own.filter((c) => E.names[c.ticker]).map((c) => [c.ticker, c.name])) } };
    const H = E.headline, T = E.training, M = E.model;
    const wins = E.queries.filter((q) => q.ndcg.encoder > q.ndcg[LIST]).length;
    const order = [...E.methods].sort((a, b) => b.ndcg - a.ndcg);
    const integer = (n) => n.toLocaleString("en-US");
    append(clear(box), [
      h("div", { class: "bench peer-head" },
        h("div", null,
          h("h2", { id: "peers-title" }, "Who are a company’s peers?"),
          h("p", null, "Every year a company’s proxy statement names the peer group its board benchmarks pay against: a dated, signed statement of whom it considers comparable. Two small neural networks, written from scratch in NumPy, learn to predict that group. The valuations above do not use their picks."),
          h("p", null, "Each spoke is one proxy, in its company’s stretch of the rim, oldest first. Blue is the model’s score and rust the most-named list’s; further out is better.")),
        h("div", null,
          h("p", { class: "result" }, "The model’s ten picks beat a list of the most-named companies on ", penned("value", wins + " of " + H.queries), " proxy statements."),
          h("p", null, "That list holds whoever earlier proxies named most often, in one order for everybody. Each proxy was ranked by a model that had not seen it. Scored out of 1 for putting the named peers at the top of its ten (NDCG@" + E.k + "), the model averages " + fixed(H.encoder, 2) + " and the list " + fixed(H.popularity, 2) + "."))),
      bench(E, own.map((c) => c.ticker)),
      h("div", { class: "leaf" }, h("div", { class: "wrap" },
        h("div", { class: "pair" },
          h("figure", { class: "chart" },
            h("figcaption", null, cap(order[0].method === "encoder" ? "The model beats every simpler method" : "How each method ranks the named peers", "NDCG@" + E.k)),
            fitted((width) => CHARTS.scores(order.map((m) => ({ label: LABELS[m.method] || m.method, value: m.ndcg, pen: m.method === "encoder" ? "value" : "rust" })),
              { width, name: "peer-methods", label: "NDCG at " + E.k + " by method", ref: { value: H.random, label: "a random order" } }), { pad: PAD }),
          ),
          h("div", null, cap("How it was scored and tested"),
            h("p", null, "NDCG@" + E.k + " scores a ranking’s first " + E.k + " picks from 0, when none is a peer the proxy named, to 1, when the named peers fill the top places; a higher place counts for more. The middle rows score each input with no learning on top."),
            h("p", { class: "after" }, "The score is walked forward through time over " + H.folds + " folds with a " + H.embargo_days + "-day embargo, so each of the " + H.queries + " proxy statements, filed by " + H.companies + " companies over several years, is ranked by a model fitted before it."),
            h("p", { class: "after" }, "The model wins on " + pct(H.win_rate, 0) + " of the proxies, and for " + pct(H.company_win_rate, 0) + " of the " + H.companies + " companies when each company is counted once. The paired mean lift is " + fixed(H.lift, 3) + ", with a standard error of " + fixed(H.standard_error, 3) + "."))),
        h("div", { class: "folds" },
          fold("How it was built", "Two towers and " + integer(M.parameters) + " parameters, in NumPy alone", built(E, M, integer)),
          fold((T ? "Its loss curve, and its" : "Its") + " gradients against finite differences", tested(E), h("div", { class: "pair" }, T ? loss(T, M, integer) : null, gradients(E))),
          fold("Where it is weak", [penned("value", fixed(E.cold.ndcg, 2)), " on a company new to it, " + fixed(E.warm.ndcg, 2) + " on one it has seen"], weak(E, H, integer))))),
    ]);
  }

  // Every gradient written by hand agrees with a finite difference, and the
  // check is itself checked on bugs planted for it to find.
  function tested(E) {
    const right = E.gradient_checks.filter((g) => !g.broken_on_purpose), planted = E.gradient_checks.filter((g) => g.broken_on_purpose);
    const fine = right.filter((g) => g.max_relative_error < 1e-6), caught = planted.filter((g) => g.max_relative_error >= 1e-6);
    return (fine.length === right.length ? "All " + count(right.length, "", "").trim() : count(fine.length, "", "").trim() + " of " + right.length) + " gradients match, and " +
      (caught.length === 2 && planted.length === 2 ? "both planted bugs are" : count(caught.length, "planted bug is", "planted bugs are")) + " caught";
  }

  function built(E, M, integer) {
    return h("div", { class: "pair" },
      h("div", null, h("p", null, "The model learns from " + E.groups + " of those groups, disclosed by " + E.filers + " companies, and ranks a universe of " + E.universe + " companies by similarity to each one: " + E.universe_from_seed + " from a technology, media and telecom seed, and " + (E.universe - E.universe_from_seed) + " more that at least " + count(E.recorded.added_named_by, "", "").trim() + " of the proxies read named, which brings in the odd utility or REIT."),
      h("p", { class: "after" }, "Two towers embed each company: one from " + M.fundamentals + " point-in-time fundamentals built from its XBRL, one from the business description in its ", h("span", { class: "nobr" }, "10-K"), ". Training pulls a company toward the peers it named, with the InfoNCE loss.")),
      h("div", null, cap("The model"), table(["", ""], [
        ["Towers", "fundamentals and business description, each " + M.hidden.join(", ") + " hidden units with tanh, then " + M.dim + " dimensions on the unit sphere"],
        ["Blend", "the two embeddings weighted " + fixed(1 - M.text_weight, 1) + " and " + fixed(M.text_weight, 1) + ", so a dot product is the weighted mean of the two cosines"],
        ["Loss", "InfoNCE with in-batch negatives, temperature " + M.temperature],
        ["Optimiser", "Adam, learning rate " + M.learning_rate + ", decoupled weight decay " + M.weight_decay + ", dropout " + M.dropout],
        ["Inputs", M.fundamentals + " fundamentals and " + M.missing_flags + " missing-data flags, and a " + M.text_dim + "-dimension SVD of the 10-K’s Item 1"],
        ["Parameters", integer(M.parameters)],
      ].map(([a, b]) => h("tr", null, h("th", { scope: "row" }, a), h("td", { class: "words" }, b))))));
  }

  const loss = (T, M, integer) => h("figure", { class: "chart" },
    h("figcaption", null, cap("Held-out loss bottoms out at epoch " + T.best_epoch + ", and that fit is the one kept")),
    fitted((width) => CHARTS.losses(T, width), { pad: PAD }),
    h("p", { class: "note" }, "InfoNCE loss by epoch for the production fit of " + integer(M.parameters) + " parameters. It trains on " + integer(M.trained_pairs) + " of the " + integer(M.pairs_through) + " pairs disclosed through " + day(M.trained_through) +
      " and holds out the most recent " + integer(M.held_out_pairs) + " to decide when to stop. The held-out loss sits lower because its batches are smaller, and InfoNCE scores each pair against everything else in its batch."));

  const gradients = (E) => h("figure", { class: "chart" },
    h("figcaption", null, cap("Every hand-written gradient matches, and both planted bugs fail")),
    fitted((width) => CHARTS.gradients(E.gradient_checks, width), { pad: PAD }),
    h("p", { class: "note" }, "The largest relative gap between each gradient and a central finite difference, on a log scale. The test suite holds every one under 1e" + MINUS + "6. Run when the page was built."));

  const weak = (E, H, integer) => notes([
    h("span", null, "A company that had disclosed a peer group inside its training window scores " + fixed(E.warm.ndcg, 2) + "; one that had not scores " + fixed(E.cold.ndcg, 2) + ". ", h("code", null, "techval peers"), " says which case a company is before it prints the list."),
    "The labels are compensation peer groups, which lean toward the filer’s labour market and size band, and the model inherits both.",
    integer(E.named_outside_universe) + " of the " + integer(E.named_peers) + " peers named in the scored proxies are outside the universe. Most are listed companies whose features or business description could not be built (" + E.outside_most_named.map((o) => plain(E.recorded.outside_names[o.ticker] || o.ticker)).join(", ") + "); most of the rest were named in too few proxies to be brought in. No method can rank them, which caps recall at " + pct(E.recall_ceiling) + " for all of them alike. A company bought since, such as Splunk, matches no ticker and is not counted.",
    "The panel was recorded without prices, so " + E.recorded.empty_fundamentals + " of its " + E.model.fundamentals + " fundamentals, market value and momentum among them, are empty for every company, and only the first " + integer(E.recorded.text_kept) + " characters of each business description were read.",
    "Each company is scored once per proxy, and a company’s proxies repeat most of one peer table, so the " + H.queries + " are not independent. Counting each company once, by averaging its proxies, the model still beats the most-named list for " + pct(H.company_win_rate, 0) + " of the " + H.companies + " companies, with a t-statistic of " + fixed(H.company_t, 1) + " against " + fixed(H.t, 1) + " on the proxies.",
    "Its wins don’t come from naming popular companies: the rank correlation between its orderings and the popularity order is " + fixed(E.collapse, 2) + ".",
  ]);

  root.PEERS = { render };
})(window);
