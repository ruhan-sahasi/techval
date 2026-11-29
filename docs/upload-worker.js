/* techval in a worker, so the page stays responsive while Python works.
 *
 * The first message loads Pyodide, the scientific stack and the engine archive
 * that `python -m techval.showcase` writes beside the page; every message after
 * that only values. Each message carries one companyfacts file as text and the
 * reader's price, and gets back the JSON `techval.upload.value` returns, or the
 * reason the engine refused it.
 */
"use strict";

let ready = null;

function progress(text) {
  self.postMessage({ progress: text });
}

function start(msg) {
  if (!ready) {
    ready = (async () => {
      progress("Starting Python in your browser. The first run downloads about 30 MB.");
      importScripts(msg.pyodide + "pyodide.js");
      const py = await self.loadPyodide({ indexURL: msg.pyodide });
      progress("Loading numpy, pandas and pydantic.");
      await py.loadPackage(["numpy", "pandas", "pydantic", "pyyaml", "requests"]);
      progress("Loading the techval engine.");
      const res = await fetch(msg.engine);
      if (!res.ok) throw new Error("The engine archive could not be fetched (HTTP " + res.status + ").");
      py.unpackArchive(await res.arrayBuffer(), "zip", { extractDir: "/home/pyodide/engine" });
      py.runPython("import sys\nsys.path.insert(0, '/home/pyodide/engine')\nimport techval.upload");
      return py;
    })();
    // A failed start can be retried with the next message.
    ready.catch(() => { ready = null; });
  }
  return ready;
}

// A refusal is the engine's own sentence; anything else is a bug, and its
// traceback stays in the console while the page shows its last line.
const RUN = [
  "import json",
  "from techval.errors import TechvalError",
  "from techval.upload import value",
  "_a = json.loads(upload_args)",
  "try:",
  "    _out = json.dumps({'ok': value(json.loads(upload_text), _a['price'], peer_betas=_a['betas'],",
  "        settings='/home/pyodide/engine/showcase.yaml', ticker=_a.get('ticker'), trading_range=_a.get('range'))})",
  "except TechvalError as exc:",
  "    _out = json.dumps({'refused': str(exc)})",
  "finally:",
  "    del upload_text",
  "_out",
].join("\n");

self.onmessage = async (ev) => {
  const msg = ev.data;
  try {
    const py = await start(msg);
    progress("Valuing " + msg.label + ".");
    py.globals.set("upload_text", msg.text);
    py.globals.set("upload_args", JSON.stringify(msg.args));
    self.postMessage({ id: msg.id, result: py.runPython(RUN) });
  } catch (err) {
    const text = String((err && err.message) || err);
    console.error(text);
    self.postMessage({ id: msg.id, error: text });
  }
};
