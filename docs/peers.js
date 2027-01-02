/* The peer model as a dial of every proxy it was scored on.
 *
 * Each proxy is a spoke from what the same ten most-named companies would have
 * scored for it to what the model scored, and the spokes stand in the order of
 * the model's lead, so the ones it loses are one stretch of the rim. Two pens
 * read the spoke at three o'clock, blue the model and rust the list, and beside
 * them stand the lists those scores are of.
 *
 * The dial turns by hand, by the arrow keys, by pressing a spoke, or to a
 * company whose name is typed.
 */
(function (root) {
  "use strict";

  const { MINUS, pct, fixed, day, capital, h, append, clear, table, cap, notes, count, penned, fold, fitted, keepFocus, showTip, hideTip } = PAGE;
  const { PAD } = CHARTS;
  const { R, at, lag, moment, piece, net, rim, pen, pivot, el, spring, clamp, mix, sized, bearing } = DISC;

  const HUB = 92, ZERO = 103, FULL = 402, INNER = 416; // the hub, where the scores 0 and 1 stand, and the rim's inner edge
  const PEN = 90; // the pens read at three o'clock, beside the lists
  const reach = (score) => ZERO + clamp(score) * (FULL - ZERO);
  const LIST = "popularity prior";

  // A legal ending says nothing in a list: "Fortinet, Inc." is Fortinet.
  const plain = (name) => name.replace(/,? (Inc|Corp|Corporation|Co|Company|plc|N\.V|Ltd)\.?$/i, "").replace(/ Holdings?$/, "")
    .replace("International Business Machines", "IBM");

  /** The dial. onTurn(i) hears which proxy stands under the pens. */
  function draw(E, { onTurn }) {
    const queries = E.queries, n = queries.length;
    const model = queries.map((q) => q.ndcg.encoder), list = queries.map((q) => q.ndcg[LIST]);
    const lead = (i) => model[i] - list[i];
    const groups = []; // a company's proxies, oldest first
    queries.forEach((q, i) => {
      const last = groups[groups.length - 1];
      if (last && last.ticker === q.ticker) last.at.push(i); else groups.push({ ticker: q.ticker, at: [i] });
    });

    // The spokes stand in the order of the model's lead. So the proxies it wins, the
    // ones that are level and the ones the list wins are three stretches of the rim,
    // each as long as its share.
    const order = queries.map((_, i) => i).sort((a, b) => lead(b) - lead(a));
    const sides = [["value", "to the model", (d) => d > 0], ["even", "level", (d) => d === 0], ["rust", "to the list", (d) => d < 0]]
      .map(([pen, words, is]) => ({ pen, words, at: order.filter((i) => is(lead(i))) })).filter((side) => side.at.length);
    const GAP = 3, step = (360 - sides.length * GAP) / n;
    const angle = [], place = [];
    order.forEach((i, k) => { place[i] = k; });
    let a = 0;
    for (const side of sides) {
      side.from = a + GAP / 2;
      for (const i of side.at) { angle[i] = a + GAP / 2 + step / 2; a += step; }
      side.to = a + GAP / 2;
      a += GAP;
    }
    const stands = order.map((i) => angle[i]);
    const wrap = (t) => ((t % 360) + 360) % 360;

    // A spoke runs from the list's score to the model's, in the ink of the one ahead.
    const dot = (i, score, pen) => { const [cx, cy] = at(angle[i], reach(score)); return el("circle", { class: "dot " + pen, cx, cy, r: 5 }); };
    const spoke = queries.map((_, i) => {
      const pen = lead(i) > 0 ? "value" : "rust", [low, high] = [list[i], model[i]].sort((x, y) => x - y).map(reach);
      const line = (cls) => el("path", { class: "line " + cls, d: moment(angle[i], low, high) });
      return el("g", { class: "spoke " + pen }, line("white"), line(pen), dot(i, list[i], "rust"), dot(i, model[i], "value"));
    });
    const spokes = el("g", {}, order.map((i) => spoke[i]));

    // What a stretch counts is written along it, clear of the window and the arms, and
    // the other way round once the paper has turned that upside down.
    const MID = (R + INNER) / 2 + 6;
    const on = (t, r) => [r * Math.sin(t * Math.PI / 180), -r * Math.cos(t * Math.PI / 180)].map((v) => v.toFixed(1));
    const words = sides.map((side) => {
      const mid = (side.from + side.to) / 2, half = Math.min(80, (side.to - side.from) / 2 + 6);
      const ways = [[mid - half, mid + half, 1], [mid + half, mid - half, 0]].map(([from, to, way]) => {
        const id = "rim-" + side.pen + "-" + way;
        return el("g", { class: "side " + side.pen },
          el("path", { id, d: "M" + on(from, MID) + "A" + MID + " " + MID + " 0 0 " + way + " " + on(to, MID) }),
          el("text", { "text-anchor": "middle", dy: "0.34em" }, el("textPath", { href: "#" + id, startOffset: "50%" }, side.at.length + " " + side.words)));
      });
      return { mid, ways, room: (side.to - side.from) / 2, letters: ways[0].textContent.length };
    });
    const TAKEN = [[PEN, 9], [PEN + 61, 11]]; // the window, and where the arms cross the rim
    const apart = (x, y) => Math.abs(((x - y + 540) % 360) - 180);
    function write(v) {
      const px = parseFloat(paper.style.getPropertyValue("--px")) || 1.8;
      for (const w of words) {
        const half = (w.letters * 0.25 * 17 * px / MID) * 180 / Math.PI;
        const free = (by) => TAKEN.every(([t, wide]) => apart(w.mid + v + by, t) > half + wide);
        let by = 0;
        while (by <= w.room - half + 5 && !free(by) && !free(-by)) by += 1.5;
        const off = free(by) ? by : -by, b = wrap(w.mid + v + off), over = b > 95 && b < 265;
        w.ways.forEach((g, k) => {
          g.style.display = !free(off) || (k === 1) !== over ? "none" : "";
          g.setAttribute("transform", "rotate(" + off + ")");
        });
      }
    }
    const bands = sides.map((side) => el("path", { class: "band " + side.pen, d: piece(side.from, side.to, INNER, INNER + 15) }));
    const hover = el("path", { class: "spoke-hover" });
    const paper = el("svg", { class: "paper", viewBox: "-500 -500 1000 1000", "aria-hidden": "true" },
      el("circle", { class: "paper-body", r: R }), net({ rings: { step: 0.05, top: 1 }, radius: reach }),
      hover, spokes, rim([], INNER), bands, words.map((w) => w.ways),
      el("circle", { class: "paper-body", r: HUB - 2 }), el("circle", { class: "edge", r: HUB }));
    const pens = { value: pen("value"), list: pen("rust") };
    const H = E.headline;
    const hub = (text, cls, y) => el("text", { class: "hub " + cls, "text-anchor": "middle", y }, text);
    const chosen = hub("", "chosen", 0);
    // The proxy under the pens is named in a window over the rim.
    const who = ["", ""].map((_, i) => el("text", { class: i ? "year" : "", x: (R + INNER) / 2, y: 0, dy: i ? "1.05em" : "-0.14em", "text-anchor": "middle" }));
    const named = el("g", { class: "window" }, el("path", { class: "paper-body", d: piece(PEN - 7.5, PEN + 7.5, INNER - 1, R - 1) }),
      el("path", { class: "edge", d: piece(PEN - 7.5, PEN + 7.5, INNER, R - 2) }), who);
    const fixedPart = el("svg", { class: "arms", viewBox: "-500 -500 1000 1000", "aria-hidden": "true" },
      named, el("g", { transform: "rotate(" + PEN + ")" }, pens.list, pens.value, pivot()),
      hub("model " + fixed(H.encoder, 2), "value", -14), hub("list " + fixed(H.popularity, 2), "rust", 18), hub("on average", "", 48), chosen,
      el("path", { class: "index", d: "M" + (R - 6) + " 0l34 -15v30z" }));
    const shadow = el("svg", { class: "shadows", viewBox: "-500 -500 1000 1000", "aria-hidden": "true" }, el("circle", { class: "shadow", r: R, cx: 12, cy: 15 }));
    const dial = h("div", { class: "dial", role: "slider", tabindex: "0", "data-dial": "peers", "aria-label": "Proxy statements, from the model’s widest lead to the list’s", "aria-valuemin": "1", "aria-valuemax": String(n) },
      shadow, paper, fixedPart);
    sized(paper, 1000, 560);
    sized(fixedPart, 1000, 560);
    new ResizeObserver(() => write(turned)).observe(paper); // its words keep their size, so they take more of a small rim

    /* -- turning ---------------------------------------------------------- */

    // Between two spokes the pens stand between their scores. While the dial runs
    // they read the mean of the spokes that are passing, not every one of them.
    function scoreAt(scores, t, passing) {
      const k = stands.findIndex((x) => x >= t), after = k < 0 ? 0 : k, before = (after + n - 1) % n;
      const gap = wrap(stands[after] - stands[before]) || 360;
      const exact = mix(scores[order[before]], scores[order[after]], wrap(t - stands[before]) / gap);
      if (passing <= 1) return exact;
      let sum = 0, many = 0;
      for (let j = -Math.round(passing); j <= passing; j++, many++) sum += scores[order[(before + j + n) % n]];
      return mix(exact, sum / many, clamp(passing - 1));
    }
    function nearest(t) {
      let best = 0, least = 361;
      angle.forEach((x, i) => { const d = Math.abs(((x - t + 540) % 360) - 180); if (d < least) { least = d; best = i; } });
      return best;
    }
    let turned = 0, under = -1, picked = -1;
    const turn = spring(0, (v) => {
      const passing = Math.min(9, Math.abs(v - turned) / step * 2);
      turned = v;
      paper.style.transform = "rotate(" + v + "deg)";
      const t = wrap(PEN - v);
      pens.value.to(reach(scoreAt(model, t, passing)));
      pens.list.to(reach(scoreAt(list, t, passing)));
      write(v);
      const i = nearest(t);
      if (i !== under && (grab || picked === i || picked < 0)) { under = i; tell(i); }
    }, { stiff: 60, damp: 14 });
    function tell(i) {
      const q = queries[i];
      dial.setAttribute("aria-valuenow", String(place[i] + 1));
      dial.setAttribute("aria-valuetext", plain(E.names[q.ticker] || q.ticker) + ", proxy filed " + day(q.filed) + ": model " + fixed(model[i], 2) + ", most-named list " + fixed(list[i], 2));
      for (const g of groups) {
        const its = g.at.includes(i);
        if (g.its === its) continue;
        g.its = its;
        for (const k of g.at) { spoke[k].classList.toggle("is-on", its); if (its) spokes.append(spoke[k]); }
      }
      chosen.textContent = who[0].textContent = q.ticker;
      who[1].textContent = q.filed.slice(0, 4);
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
      else { leave(); to(g.i); } // the spoke the note named turns away from under it
    };
    dial.addEventListener("pointerup", release);
    dial.addEventListener("pointercancel", release);
    dial.addEventListener("keydown", (ev) => {
      const k = place[under];
      const next = { ArrowRight: k + 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowUp: k - 1, PageDown: k + 10, PageUp: k - 10, Home: 0, End: n - 1 }[ev.key];
      if (next === undefined) return;
      ev.preventDefault();
      leave();
      to(order[(next + n) % n]);
    });

    return { dial, to, groups, order };
  }

  /** The dial beside the lists of the proxy it is turned to. */
  function bench(E, own) {
    const name = (t) => plain(E.names[t] || t);
    const said = h("p", { class: "result", "aria-live": "polite" });
    const keys = h("div", { class: "switcher", role: "group", "aria-label": "Company" });
    const years = h("div", { class: "switcher", role: "group", "aria-label": "Proxy" });
    const body = h("div", null);
    const input = h("input", { id: "peer-company", type: "text", list: "peer-companies", autocomplete: "off", spellcheck: "false", "data-control": "company" });
    const miss = h("p", { class: "find-miss", role: "status" });
    let dial = null, current = null, at = null; // the company under the pens, and its proxy
    const option = (g) => name(g.ticker) + " (" + g.ticker + ")";
    // A proxy goes by its year, and by its month as well where a year has two.
    const when = (g, k) => {
      const year = E.queries[k].filed.slice(0, 4), twice = g.at.filter((j) => E.queries[j].filed.startsWith(year)).length > 1;
      return twice ? day(E.queries[k].filed).replace(/^\d+\s/, "") : year;
    };

    // A name as people type it: no capitals, no article, no legal ending, no punctuation.
    const typed = (text) => plain(text.trim()).toLowerCase().replace(/^the /, "").replace(/[^a-z0-9& ]/g, "");
    const close = (text) => text.replace(/ /g, "");
    /** Whom the text can mean: the one with that ticker or that name, or else those whose
     * name starts that way, or else those with a word in it that does. */
    const read = () => {
      const text = input.value.trim().toLowerCase(), word = typed(text);
      if (!word) return [];
      const names = (g) => [name(g.ticker), E.registered[g.ticker] || ""].map(typed); // Disney, and Walt Disney
      const ways = [
        (g) => option(g).toLowerCase() === text || g.ticker.toLowerCase() === text,
        (g) => names(g).includes(word),
        (g) => names(g).some((n) => close(n).startsWith(close(word))),
        (g) => names(g).some((n) => (" " + n).includes(" " + word)),
      ];
      return ways.map((way) => dial.groups.filter(way)).filter((hits) => hits.length);
    };
    const find = () => read()[0] || [];
    const go = (g) => dial.to(g.at[g.at.length - 1]);
    // While it is typed the dial turns once it can be nobody else: T is AT&T, and the start of Twilio.
    // A name that turns out to be nobody's leaves the dial where it stood.
    let stood = null;
    input.addEventListener("input", () => {
      miss.textContent = "";
      const all = new Set(read().flat());
      if (all.size === 1) go([...all][0]);
    });
    input.addEventListener("focus", () => { input.select(); stood = at; });
    input.addEventListener("change", () => {
      const text = input.value.trim(), hits = find();
      if (hits.length === 1) go(hits[0]);
      if (hits.length === 1 || !text) {
        input.value = option(hits[0] || current);
        if (document.activeElement === input) input.select(); // the next name takes this one's place
        stood = at;
        return;
      }
      dial.to(stood);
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
      at = i;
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
        h("h3", null, title + " ", penned(pen, fixed(q.ndcg[method], 2))),
        h("ol", { class: "ten" }, [...q.ranked[method]].sort((a, b) => named.has(b) - named.has(a) || place(method, a) - place(method, b)).map((t) =>
          h("li", { class: named.has(t) ? "hit" : null, value: String(place(method, t) + 1) },
            h("span", { class: "place" }, place(method, t) + 1 + " "), h("span", { class: "who" }, name(t) + " ", h("span", { class: "tk" }, t)),
            named.has(t) ? [h("i", { class: "tick " + pen }), h("span", { class: "sr-only" }, ", named in the proxy")] : null))));
      const finders = (t) => [["value", "encoder", "the model"], ["rust", LIST, "the most-named list"]].filter(([, m]) => place(m, t) >= 0);
      const order = (t) => place("encoder", t) >= 0 ? place("encoder", t) : 20 + place(LIST, t);
      const met = known.filter((t) => finders(t).length).sort((a, b) => order(a) - order(b)), unmet = known.filter((t) => !finders(t).length);
      said.textContent = name(q.ticker) + " named " + q.disclosed.length + " peers that techval could match to a ticker. The model has " + number(hits("encoder")) + " of them in its ten; the most-named list has " + number(hits(LIST)) + ".";
      clear(body).append(
        h("div", { class: "tens" },
          ten("The model’s ten", "encoder", "value"),
          h("div", null, h("h3", null, "Named on " + day(q.filed)), h("div", null,
            met.length ? h("ul", { class: "ten" }, met.map((t) => h("li", { class: "hit" }, h("span", { class: "who" }, name(t)),
              finders(t).map(([pen, , who], k) => [h("i", { class: "tick " + pen }), h("span", { class: "sr-only" }, (k ? " and " : ", found by ") + who)])))) : null,
            unmet.length ? h("p", { class: "unmet" }, h("strong", null, met.length ? "In neither ten: " : "None is in either ten: "), unmet.map(name).join(", ") + ".") : null,
            outside.length ? h("p", { class: "unmet" }, h("strong", null, "Outside the " + E.universe + " any list here can rank: "), outside.map((t) => plain(E.recorded.outside_names[t] || t)).join(", ") + ".") : null)),
          ten("Most-named ten", LIST, "rust")),
        h("p", { class: "note" }, "The model that ranked these had trained on " + (q.warm ? "an earlier proxy of " + name(q.ticker) + "’s own. "
          : "no " + name(q.ticker) + " proxy. ") +
          "On such proxies it averages " + fixed((q.warm ? E.warm : E.cold).ndcg, 2) + ", and " + fixed((q.warm ? E.cold : E.warm).ndcg, 2) + " on the rest. " +
          "It ranked them on what was known on " + day(q.panel_date) + ". ",
          q.proxy_url ? [h("a", { href: q.proxy_url }, "Open the proxy on sec.gov"), "."] : null));
    }

    dial = draw(E, { onTurn: show });
    own = own.map((t) => dial.groups.find((g) => g.ticker === t)).filter(Boolean);
    dial.to(Math.max(E.queries.map((q) => q.ticker).lastIndexOf("DDOG"), 0), true);
    // The last spoke is the one where the list is furthest ahead.
    const worst = dial.order[dial.order.length - 1], most = E.queries[worst];
    const toWorst = most.ndcg.encoder < most.ndcg[LIST] ? h("button", { class: "back", type: "button", "data-proxy": "worst", on: { click: () => {
      dial.to(worst);
      dial.dial.scrollIntoView({ block: "nearest" });
    } } }, "Turn to its widest miss") : null;
    return { worst: toWorst, node: h("div", { class: "bench peer-bench" },
      dial.dial,
      h("div", { class: "peer-hands" },
        keys,
        h("div", { class: "find" },
          h("label", { class: "field", for: "peer-company" }, h("span", null, "Or type any of the " + dial.groups.length + " companies"), input),
          h("datalist", { id: "peer-companies" }, dial.groups.map((g) => h("option", { value: option(g) }))),
          years),
        miss, h("div", { class: "peer-lists" }, said, body))) };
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
    const lost = E.queries.filter((q) => q.ndcg.encoder < q.ndcg[LIST]).length, level = E.queries.length - wins - lost;
    const integer = (n) => n.toLocaleString("en-US");
    const work = bench(E, own.map((c) => c.ticker));
    append(clear(box), [
      h("div", { class: "bench peer-head" },
        h("div", null,
          h("h2", { id: "peers-title" }, "Who are a company’s peers?"),
          h("p", null, "Every year a company’s proxy statement names the peer group its board benchmarks pay against: a dated, signed statement of whom it considers comparable. Two small neural networks, written from scratch in NumPy, learn to predict that group. The valuations above do not use their picks."),
          h("p", null, "On the dial each proxy is a spoke, drawn from the list’s score to the model’s and set in the order of the model’s lead. Further out is better."),
          lost ? h("p", { class: "lost" }, "The list does better on " + (count(lost, "", "").trim()) + (level ? ", and " + count(level, "is", "are") + " level" : "") + ". ", work.worst) : null),
        h("div", null,
          h("p", { class: "result" }, "The model’s ten picks beat a list of the most-named companies on ", penned("value", wins + " of " + H.queries), " proxy statements."),
          h("p", null, "That list holds whoever earlier proxies named most often, in one order for everybody. Each proxy was ranked by a model that had not seen it. Scored out of 1 for putting the named peers at the top of its ten (NDCG@" + E.k + "), the model averages " + fixed(H.encoder, 2) + " and the list " + fixed(H.popularity, 2) + "."))),
      work.node,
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
          fold("Where it is weak", fixed(E.cold.ndcg, 2) + " on a company new to it, " + fixed(E.warm.ndcg, 2) + " on one it has seen", weak(E, H, integer))))),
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
    h("span", null, "A company with an earlier proxy among those the model had trained on scores " + fixed(E.warm.ndcg, 2) + "; one without scores " + fixed(E.cold.ndcg, 2) + ". ", h("code", null, "techval peers"), " says which case a company is before it prints the list."),
    "The labels are compensation peer groups, which lean toward the filer’s labour market and size band, and the model inherits both.",
    integer(E.named_outside_universe) + " of the " + integer(E.named_peers) + " peers named in the scored proxies are outside the universe. Most are listed companies whose features or business description could not be built (" + E.outside_most_named.map((o) => plain(E.recorded.outside_names[o.ticker] || o.ticker)).join(", ") + "); most of the rest were named in too few proxies to be brought in. No method can rank them, which caps recall at " + pct(E.recall_ceiling) + " for all of them alike. A company bought since, such as Splunk, matches no ticker and is not counted.",
    "The panel was recorded without prices, so " + E.recorded.empty_fundamentals + " of its " + E.model.fundamentals + " fundamentals, market value and momentum among them, are empty for every company, and only the first " + integer(E.recorded.text_kept) + " characters of each business description were read.",
    "Each company is scored once per proxy, and a company’s proxies repeat most of one peer table, so the " + H.queries + " are not independent. Counting each company once, by averaging its proxies, the model still beats the most-named list for " + pct(H.company_win_rate, 0) + " of the " + H.companies + " companies, with a t-statistic of " + fixed(H.company_t, 1) + " against " + fixed(H.t, 1) + " on the proxies.",
    "Its wins don’t come from naming popular companies: the rank correlation between its orderings and the popularity order is " + fixed(E.collapse, 2) + ".",
  ]);

  root.PEERS = { render };
})(window);
