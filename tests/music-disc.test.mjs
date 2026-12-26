import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import vm from "node:vm";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";

const nodeRequire = createRequire(import.meta.url);
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const THEMES = readdirSync(new URL("../src/themes/", import.meta.url))
  .filter((name) => existsSync(new URL(`../src/themes/${name}/CoverGate.tsx`, import.meta.url)));

function loadDisc() {
  const compiled = ts.transpileModule(read("src/themes/shared/MusicDisc.tsx"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, { exports, module: { exports }, require: nodeRequire });
  return exports.MusicDisc;
}

function render(playing) {
  const html = renderToStaticMarkup(
    React.createElement(loadDisc(), { playing, onToggle() {}, className: "xx-music" }),
  );
  return new JSDOM(html).window.document.querySelector("button");
}

test("the disc names its action and exposes whether music is playing", () => {
  const playing = render(true);
  assert.equal(playing.getAttribute("aria-label"), "Jeda musik");
  assert.equal(playing.getAttribute("aria-pressed"), "true");
  assert.equal(playing.type, "button");
  assert.ok(playing.classList.contains("xx-music"));

  const paused = render(false);
  assert.equal(paused.getAttribute("aria-label"), "Putar musik");
  assert.equal(paused.getAttribute("aria-pressed"), "false");
});

test("only the record turns, so the play and pause glyph stays upright", () => {
  const button = render(true);
  const record = button.querySelector(".theme-music-record");
  const glyph = button.querySelector(".theme-music-glyph");
  assert.ok(record && glyph);
  assert.equal(record.contains(glyph), false);
});

test("the record spins only while playing and rests under reduced motion", () => {
  const css = read("src/app/globals.css");
  assert.match(css, /\.theme-music-record\s*\{[^}]*animation:[^;}]*infinite[^;}]*paused/s);
  assert.match(css, /\.theme-music\[aria-pressed="true"\] \.theme-music-record\s*\{\s*animation-play-state:\s*running/s);
  assert.match(css, /prefers-reduced-motion: reduce\)\s*\{\s*\.theme-music-record\s*\{\s*animation:\s*none/s);
});

test("every theme uses the shared disc with its own colours", () => {
  assert.equal(THEMES.length, 8);
  for (const theme of THEMES) {
    const gate = read(`src/themes/${theme}/CoverGate.tsx`);
    assert.match(gate, /<MusicDisc\b/, `${theme} renders the shared disc`);
    assert.doesNotMatch(gate, /"Jeda musik"/, `${theme} keeps no private music button`);
    const css = read(`src/themes/${theme}/ThemeStyles.tsx`);
    assert.match(css, /--music-disc:\s*var\(--/, `${theme} sets the disc colour`);
    assert.match(css, /--music-label:\s*var\(--/, `${theme} sets the label colour`);
  }
});
