/* Values a companyfacts file the reader drops in.
 *
 * The engine runs in the reader's browser, in a worker so the page stays
 * responsive, and the file never leaves the computer. What comes back has the
 * shape of a company in data.js, and app.js adds it to the switchers.
 */
(function (root) {
  "use strict";

  const { nf, isNum, cash, capital, dcfPuts, h, append, clear, byId, say } = PAGE;
  const { R, at, net, rim, el, spring } = DISC;

  const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.29.5/full/";
  let version = "";
  let worker = null;
  let calls = 0;
  let onProgress = null;
  const pending = new Map();

  function engineWorker() {
    if (worker) return worker;
    worker = new Worker("upload-worker.js?v=" + version);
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
      engineWorker().postMessage({ id, text, args, label, pyodide: PYODIDE, engine: "engine.zip?v=" + version });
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

  /** Is this a file the engine can read? Its name and size if so, and a sentence if not. */
  function check(text, size) {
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
    const n = Object.keys(gaap).length;
    return {
      entity: json.entityName || "the company",
      facts: ["CIK " + json.cik, n.toLocaleString("en-US") + " tagged concept" + (n === 1 ? "" : "s"),
        size >= 1e6 ? nf(1).format(size / 1e6) + " MB" : Math.max(1, Math.round(size / 1e3)) + " KB"],
    };
  }

  /** A blank disc, waiting for a company. While the engine starts its pen
   * writes round it, a quarter of a turn for each of the four stages. */
  function blankDisc() {
    const quarters = [0, 90, 180, 270], level = 350;
    const line = el("path", { class: "line value" }), under = el("path", { class: "line white" }), nib = el("circle", { class: "dot value", r: 17 });
    const written = el("g", { class: "written" }, under, line, nib);
    const svg = el("svg", { class: "blank", viewBox: "-510 -510 1030 1030", "aria-hidden": "true" },
      el("circle", { class: "shadow", r: R, cx: 9, cy: 12 }), el("circle", { class: "paper-body", r: R }),
      net({ rings: { step: 1, top: 30 }, spans: Array.from({ length: 12 }, (_, i) => i * 30) }),
      rim(quarters), el("circle", { class: "paper-body", r: 272 }), el("circle", { class: "edge", r: 272 }), written);
    const pen = spring(0, (a) => {
      const d = a > 0 ? "M" + at(0, level) + "A" + [level, level, 0, a > 180 ? 1 : 0, 1, ...at(Math.min(a, 359.9), level)] : "";
      line.setAttribute("d", d);
      under.setAttribute("d", d);
      const [cx, cy] = at(a, level);
      nib.setAttribute("cx", cx);
      nib.setAttribute("cy", cy);
    }, { stiff: 9, damp: 6.2 });
    return {
      svg,
      start() { pen.set(0); written.classList.add("on"); },
      reach(part) { pen.to(part * 360); },
      stop() { written.classList.remove("on"); },
    };
  }

  // One recorded file comes with the page, for a reader who has none to hand.
  const SAMPLE = "companyfacts_DDOG.json";

  /** Wire the form up. onValued(company) puts what comes back on the page.
   * sample: the company of the recorded file, with its price and the value it came to here. */
  function wire({ engine, peer_betas }, onValued, sample) {
    const form = byId("upload-form");
    version = engine;
    form.hidden = false;
    const cik = byId("upload-cik"), link = byId("upload-link"), input = byId("upload-file"), drop = byId("upload-drop");
    const fileName = byId("upload-file-name"), status = byId("upload-status"), go = byId("upload-go"), paper = blankDisc();
    const field = (id) => byId(id).value;
    drop.prepend(paper.svg);
    let picked = null;
    let reading = 0;
    const tell = (...kids) => append(clear(status), kids);

    cik.addEventListener("input", () => {
      const digits = cik.value.replace(/\D/g, "").slice(0, 10);
      link.href = "https://data.sec.gov/api/xbrl/companyfacts/CIK" + (digits || "1561550").padStart(10, "0") + ".json";
      link.textContent = digits ? "Open the companyfacts file for CIK " + Number(digits) : "Open Datadog’s companyfacts file";
    });

    let lent = {}; // what the recorded file brought into the form, which goes with it unless it was typed over
    async function take(file) {
      if (!file) return;
      for (const [id, value] of Object.entries(lent)) if (byId(id).value === value) byId(id).value = "";
      lent = {};
      const mine = ++reading;
      picked = null;
      fileName.textContent = "";
      drop.classList.remove("has-file");
      tell();
      try {
        const text = await file.text();
        // A file chosen while this one was read replaces it.
        if (mine !== reading) return;
        const { entity, facts } = check(text, file.size);
        picked = { text, entity };
        append(clear(fileName), [h("strong", null, entity), facts.map((f, i) => [" ", h("span", i ? { class: "rest" } : null, f)])]);
        drop.classList.add("has-file");
        tell(h("span", { class: "sr-only" }, [entity.replace(/\.$/, ""), ...facts].join(", ") + ", is ready to value."));
      } catch (err) {
        if (mine === reading) tell(h("strong", null, "Can’t use that file. "), err.message);
      }
    }
    input.addEventListener("change", () => take(input.files[0]));
    input.addEventListener("click", () => { input.value = ""; }); // so that the same file, chosen again, is read again
    byId("upload-sample").addEventListener("click", async () => {
      tell("Fetching the recorded file.");
      let file = null;
      try {
        const res = await fetch(SAMPLE + "?v=" + version);
        if (res.ok) file = new File([await res.blob()], SAMPLE);
      } catch (err) {
        file = null;
      }
      if (!file) { tell(h("strong", null, "The recorded file could not be fetched from this site.")); return; }
      await take(file);
      if (!picked) return;
      lent = { "upload-price": String(sample.price), "upload-ticker": sample.ticker };
      for (const [id, value] of Object.entries(lent)) byId(id).value = value;
      tell(sample.name + "’s facts and its " + cash(sample.price) + " close are filled in. Press the button: in your browser the engine should come to the same " + cash(sample.value) + ".");
      go.focus({ preventScroll: true });
    });
    drop.addEventListener("dragover", (ev) => { ev.preventDefault(); drop.classList.add("is-over"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("is-over"));
    drop.addEventListener("drop", (ev) => {
      ev.preventDefault();
      drop.classList.remove("is-over");
      take(ev.dataTransfer.files[0]);
    });

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (go.getAttribute("aria-disabled")) return; // it is at it, and keeps the keyboard's focus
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
      go.setAttribute("aria-disabled", "true");
      paper.start();
      onProgress = (text, step, of) => {
        tell(text);
        paper.reach((step || 0) / of);
      };
      try {
        const out = await valueInWorker(picked.text, {
          price,
          ticker: field("upload-ticker").trim() || null,
          name: field("upload-name").trim() || null,
          range: low !== null ? [low, high] : null,
          betas: peer_betas,
        }, picked.entity.replace(/\.$/, "")); // the worker ends its sentence with it
        if (out.refused) {
          tell(h("strong", null, "The engine refused it. "), capital(out.refused));
          return;
        }
        const c = out.ok;
        onValued(c);
        const ps = c.dcf && c.dcf.per_share;
        tell(h("strong", null, "Done. "),
          ps && isNum(ps[c.dcf.headline]) ? dcfPuts(c.statements.short_name, ps[c.dcf.headline]) + ". " : "",
          "It is now on ", h("a", { href: "#top" }, "the disc"), ", in the ", h("a", { href: "#statements" }, "statements"), " and in the ", h("a", { href: "#valuation" }, "valuation"), " above.");
      } catch (err) {
        tell(h("strong", null, "It couldn’t be valued. "), reason(err));
      } finally {
        go.removeAttribute("aria-disabled");
        onProgress = null;
        paper.stop();
      }
    });
  }

  root.UPLOAD = { wire };
})(window);
