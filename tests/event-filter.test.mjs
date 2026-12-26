import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

import ts from "typescript";

function loadTs(path, dependencies = {}) {
  const source = ts.transpileModule(readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  vm.runInNewContext(source, { exports, URLSearchParams, require: (name) => dependencies[name] });
  return exports;
}

const filter = loadTs("lib/marketing/event-filter.ts", { "./event-types": loadTs("lib/marketing/event-types.ts") });
const designs = [
  { slug: "a", eventTypes: ["wedding"] },
  { slug: "b", eventTypes: ["wedding", "aqiqah"] },
];
const slugs = (list) => Array.from(list, ({ slug }) => slug);

test("only known event types are read from the URL", () => {
  assert.equal(filter.readEventFilter("?acara=aqiqah"), "aqiqah");
  assert.equal(filter.readEventFilter("?acara=pesta"), null);
  assert.equal(filter.readEventFilter("?acara=toString"), null);
  assert.equal(filter.readEventFilter(""), null);
});

test("changing the filter keeps campaign parameters", () => {
  assert.equal(filter.withEventFilter("?utm_source=instagram", "aqiqah"), "?utm_source=instagram&acara=aqiqah");
  assert.equal(filter.withEventFilter("?utm_source=instagram&acara=aqiqah", null), "?utm_source=instagram");
  assert.equal(filter.withEventFilter("?acara=aqiqah", "wedding"), "?acara=wedding");
  assert.equal(filter.withEventFilter("?acara=aqiqah", null), "");
});

test("designs are filtered and counted per event type", () => {
  assert.deepEqual(slugs(filter.filterByEvent(designs, null)), ["a", "b"]);
  assert.deepEqual(slugs(filter.filterByEvent(designs, "aqiqah")), ["b"]);
  assert.deepEqual(slugs(filter.filterByEvent(designs, "corporate")), []);
  const counts = filter.countByEvent(designs);
  assert.deepEqual([counts.wedding, counts.aqiqah, counts.corporate], [2, 1, 0]);
});
