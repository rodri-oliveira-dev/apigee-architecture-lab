import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Script, runInNewContext } from "node:vm";
import { patchSpeakerView } from "../scripts/patch-speaker-view.mjs";

const bundle = readFileSync(new URL("../node_modules/reveal.js/dist/plugin/notes.js", import.meta.url), "utf8");
const version = JSON.parse(readFileSync(new URL("../node_modules/reveal.js/package.json", import.meta.url), "utf8")).version;

test("patch matches the pinned distributed bundle exactly once and preserves valid JavaScript", () => {
  const patched = patchSpeakerView(bundle, version);
  assert.notEqual(patched, bundle);
  assert.doesNotThrow(() => new Script(patched));
  assert.throws(() => patchSpeakerView(patched, version), /inequívoca/);
  assert.throws(() => patchSpeakerView(bundle, "6.0.3"), /Reavalie/);
  assert.throws(() => patchSpeakerView("", version), /inequívoca/);
});

test("message guard ignores invalid payloads and accepts the actual protocol from expected windows", () => {
  const patched = patchSpeakerView(bundle, version);
  const start = patched.indexOf("if( typeof event.data !== 'string' ) return;");
  const end = patched.indexOf("connectionStatus.style.display = 'none';", start);
  assert.ok(start >= 0 && end > start);
  const guard = patched.slice(start, end);
  const opener = {};
  const preview = {};
  const upcoming = {};
  const callback = () => {};
  const accept = runInNewContext("(function(event) {" + guard + "return true;})", {
    window: { opener },
    currentSlide: { contentWindow: preview },
    upcomingSlide: { contentWindow: upcoming },
    pendingCalls: { 1: callback },
    connectionTimeout: 1,
    clearTimeout: () => {}
  });
  for (const data of [{}, "not JSON", "null", "[]", "{}", '{"namespace":"reveal-notes","type":"return","callId":2}']) {
    assert.equal(accept({ data, source: opener }), undefined);
  }
  const state = { indexh: 1, indexv: 0 };
  const connect = JSON.stringify({ namespace: "reveal-notes", type: "connect", url: "https://example.com/lab/", state });
  const notes = JSON.stringify({ namespace: "reveal-notes", type: "state", state });
  const slide = JSON.stringify({ namespace: "reveal", eventName: "slidechanged", state });
  const response = JSON.stringify({ namespace: "reveal-notes", type: "return", callId: 1 });
  for (const data of [connect, notes, response]) {
    assert.equal(accept({ data, source: opener }), true);
    assert.equal(accept({ data, source: preview }), undefined);
  }
  assert.equal(accept({ data: slide, source: preview }), true);
  assert.equal(accept({ data: slide, source: opener }), undefined);
  assert.equal(accept({ data: slide, source: upcoming }), undefined);
  const ready = JSON.stringify({ namespace: "reveal", eventName: "ready", state });
  assert.equal(accept({ data: ready, source: upcoming }), true);
});

test("both previews report readiness before the initial state handshake", () => {
  const patched = patchSpeakerView(bundle, version);
  assert.ok(patched.includes("var currentPreviewReady = false, upcomingPreviewReady = false;"));
  assert.ok(patched.includes("if( !currentPreviewReady || !upcomingPreviewReady ) return;"));
  assert.ok(patched.includes("&scrollActivationWidth=false&controls=false&postMessageEvents=true"));
});
