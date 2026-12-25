import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import {
  GUEST_STATUS, GUEST_TOTALS, healthOf, JOURNEY_STEPS, nextProgressKey, ORDER_PROGRESS, resolveGuestFilter,
  resolvePaymentMethod, resolveProgressIndex, SAMPLE_GUESTS, SAMPLE_KPIS, simulationHref,
} from "../src/lib/simulation/order-journey.ts";

const root = new URL("../src/app/simulasi/", import.meta.url);

test("every journey step has a page", () => {
  for (const { path } of JOURNEY_STEPS) {
    assert.ok(existsSync(new URL(`..${path}/page.tsx`, root)), path);
  }
});

test("the order moves from payment to published, and unknown input starts at the beginning", () => {
  assert.equal(resolveProgressIndex("asal"), 0);
  assert.equal(resolveProgressIndex(["lunas"]), 0);
  const visited = [ORDER_PROGRESS[0].key];
  while (nextProgressKey(resolveProgressIndex(visited.at(-1)))) visited.push(nextProgressKey(resolveProgressIndex(visited.at(-1))));
  assert.deepEqual(visited, ["menunggu", "lunas", "dikerjakan", "terbit"]);
});

test("query values fall back to safe choices", () => {
  assert.equal(resolvePaymentMethod("va"), "va");
  assert.equal(resolvePaymentMethod("kartu"), "qris");
  assert.equal(resolveGuestFilter("hadir"), "hadir");
  assert.equal(resolveGuestFilter("toString"), null);
  assert.equal(simulationHref("/bayar", { desain: "janji-kota", metode: null }), "/simulasi/bayar?desain=janji-kota");
  assert.equal(simulationHref("", {}), "/simulasi");
});

test("sample guests cover every status shown in the totals", () => {
  // The persona in step 1 invites 300 guests.
  assert.equal(Object.values(GUEST_TOTALS).reduce((sum, count) => sum + count, 0), 300);
  for (const status of Object.keys(GUEST_STATUS)) {
    assert.ok(GUEST_TOTALS[status] > 0);
    assert.ok(SAMPLE_GUESTS.some((guest) => guest.status === status), status);
  }
});

test("the sample dashboard shows one KPI in each health state", () => {
  assert.deepEqual(SAMPLE_KPIS.map(({ value, target }) => healthOf(value, target)), ["baik", "waspada", "buruk"]);
});

test("the walkthrough cannot write data, take input or reach a payment service", () => {
  const files = readdirSync(root, { recursive: true }).filter((name) => /\.tsx?$/.test(name));
  assert.ok(files.length >= 8);
  for (const name of files) {
    const source = readFileSync(new URL(name, root), "utf8");
    assert.doesNotMatch(source, /supabase|"use server"|"use client"|<form|<input|fetch\(|wa\.me/, name);
  }
  assert.match(readFileSync(new URL("layout.tsx", root), "utf8"), /index: false/);
});

test("customers cannot take the walkthrough's address", () => {
  const source = readFileSync(new URL("../src/lib/validation/invitation.ts", import.meta.url), "utf8");
  assert.match(source, /"simulasi"/);
});
