import assert from "node:assert/strict";
import { createHash, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";
import { z } from "zod";

function load(path, dependencies = {}, env = {}) {
  const source = readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  vm.runInNewContext(code, {
    exports,
    Buffer,
    process: { env },
    require(name) {
      if (name in dependencies) return dependencies[name];
      throw new Error(`Unexpected import: ${name}`);
    },
  });
  return exports;
}

const schema = load("lib/validation/checkout.ts", {
  zod: { z },
  "@/lib/marketing/event-types": load("lib/marketing/event-types.ts"),
  "@/lib/security/sanitize": load("lib/security/sanitize.ts"),
});

function createCheckout({ available = true, verified = true, pilotEnv = {} } = {}) {
  const calls = [];
  let challenges = 0;
  const pilotAccess = load("server/checkout/pilot-access.ts", {
    "server-only": {},
    "node:crypto": { createHash, timingSafeEqual },
  }, pilotEnv);

  const marketing = load("lib/marketing/single-offer.ts", { "./price": load("lib/marketing/price.ts") }, {
    TEMURAYA_SINGLE_OFFER: "1", TEMURAYA_CHECKOUT: available ? "1" : undefined,
  });
  const { submitCheckout } = load("app/(marketing)/template/[themeSlug]/pesan/actions.ts", {
    "@/lib/marketing/single-offer": marketing,
    "@/lib/validation/checkout": schema,
    "@/lib/turnstile/verify": {
      verifyTurnstileToken: async () => {
        challenges++;
        return verified;
      },
    },
    "@/server/checkout/pilot-access": pilotAccess,
    "@/lib/supabase/admin": {
      createSupabaseAdminClient() {
        return {
          rpc(name, params) {
            calls.push({ name, params });
            return { single: async () => ({ data: {
              order_id: "22222222-2222-4222-8222-222222222222",
              total_idr: 150_000,
              transfer_bank: "Bank Uji",
              transfer_account_number: "00012345",
              transfer_account_holder: "Temuraya Uji",
            }, error: null }) };
          },
        };
      },
    },
  });

  const form = new FormData();
  form.set("eventType", "wedding");
  form.set("fullName", "  Pelanggan Uji  ");
  form.set("email", " UJI@example.test ");
  form.set("cf-turnstile-response", "synthetic-token");
  const submit = () => submitCheckout("nusantara-ivory", "11111111-1111-4111-8111-111111111111", {}, form);
  return { submit, form, calls, get challenges() { return challenges; } };
}

test("public checkout uses the shared server price and sends only the normalized order fields", async () => {
  const { submit, form, calls } = createCheckout();
  form.set("priceIdr", "1");
  form.set("status", "paid");
  const { receipt } = await submit();

  assert.equal(receipt.totalIdr, 150_000);
  assert.equal(receipt.accountNumber, "00012345");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].name, "create_checkout_order");
  assert.equal(calls[0].params.p_price_idr, 150_000);
  assert.equal(calls[0].params.p_email, "uji@example.test");
  assert.equal(calls[0].params.p_full_name, "Pelanggan Uji");
  assert.equal(Object.hasOwn(calls[0].params, "status"), false);
});

test("checkout disabled, failed Turnstile, and invalid form submissions write nothing", async () => {
  for (const checkout of [createCheckout({ available: false }), createCheckout({ verified: false })]) {
    assert.equal(typeof (await checkout.submit()).error, "string");
    assert.equal(checkout.calls.length, 0);
  }
  const checkout = createCheckout();
  checkout.form.set("email", "bukan-email");
  assert.match((await checkout.submit()).error, /email/);
  assert.equal(checkout.calls.length, 0);
});

const pilotCode = "a".repeat(32);
const pilotEnv = {
  TEMURAYA_CHECKOUT_PILOT: "1",
  TEMURAYA_CHECKOUT_PILOT_INVITES: JSON.stringify({
    "uji@example.test": createHash("sha256").update(pilotCode).digest("hex"),
  }),
};

test("a participant code works only for its invited email and is never sent to the database", async () => {
  const checkout = createCheckout({ pilotEnv });
  checkout.form.set("pilotCode", pilotCode);
  const { receipt } = await checkout.submit();
  assert.equal(receipt.totalIdr, 150_000);
  assert.equal(checkout.challenges, 1);
  assert.equal(checkout.calls[0].params.p_email, "uji@example.test");
  assert.equal(JSON.stringify(checkout.calls).includes(pilotCode), false);
});

test("pilot checkout rejects missing codes, wrong codes, other emails, and invalid configuration before any external call", async () => {
  for (const [email, code, env] of [
    ["uji@example.test", null, pilotEnv],
    ["uji@example.test", "b".repeat(32), pilotEnv],
    ["lain@example.test", pilotCode, pilotEnv],
    ["uji@example.test", pilotCode, { TEMURAYA_CHECKOUT_PILOT: "1" }],
    ["uji@example.test", pilotCode, { ...pilotEnv, TEMURAYA_CHECKOUT_PILOT_INVITES: "{" }],
  ]) {
    const checkout = createCheckout({ pilotEnv: env });
    checkout.form.set("email", email);
    if (code !== null) checkout.form.set("pilotCode", code);
    assert.match((await checkout.submit()).error, /kode undangan pilot/);
    assert.equal(checkout.calls.length, 0);
    assert.equal(checkout.challenges, 0);
  }
});
