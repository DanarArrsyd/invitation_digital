import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

import ts from "typescript";

function load(file) {
  const source = readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
  const text = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports = {};
  vm.runInNewContext(text, { exports });
  return exports;
}

const { DEFAULT_DISTRIBUTION_MESSAGE, isDistributionTemplateValid, renderDistributionMessage, MESSAGE_LIMIT } = load("lib/portal/distribution.ts");
const { buildWhatsAppUrl } = load("lib/marketing/whatsapp.ts");

test("distribution templates require a personal link and accept only supported variables", () => {
  assert.equal(isDistributionTemplateValid(DEFAULT_DISTRIBUTION_MESSAGE), true);
  assert.equal(isDistributionTemplateValid("Halo {guest_name}"), false);
  assert.equal(isDistributionTemplateValid("{guest_name} {invitation_link} {unknown}"), false);
  assert.equal(isDistributionTemplateValid("{{guest_name}} {invitation_link}"), false);
  assert.equal(isDistributionTemplateValid("x".repeat(MESSAGE_LIMIT) + "{invitation_link}"), false);
});

test("WhatsApp preserves paragraphs, non-ASCII names and the existing personal link", () => {
  const link = "https://temuraya.example/hari-bahagia?guest=old-token&v=1234";
  const content = renderDistributionMessage("Halo {guest_name}\n\n{event_name}\n{event_date} · {event_location}\n{invitation_link}", {
    guest_name: "Déwi & Dimas {invitation_link}",
    event_name: "Pernikahan Raka dan Ayu",
    event_date: "Menyusul",
    event_location: "Kota Baru",
    invitation_link: link,
  });
  assert.equal(content, `Halo Déwi & Dimas {invitation_link}\n\nPernikahan Raka dan Ayu\nMenyusul · Kota Baru\n${link}`);
  const whatsapp = new URL(buildWhatsAppUrl("628123456789", content));
  assert.equal(whatsapp.pathname, "/628123456789");
  assert.equal(whatsapp.searchParams.get("text"), content);
});
