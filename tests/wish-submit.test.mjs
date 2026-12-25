import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const session = "11111111-1111-4111-8111-111111111111";

function createSubmit({ insertError = null, sessionId = session } = {}) {
  const inserts = [];
  const events = [];
  const load = (path, dependencies) => {
    const exports = {};
    vm.runInNewContext(ts.transpileModule(readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText, {
      exports,
      require(name) {
        if (name in dependencies) return dependencies[name];
        throw new Error(`Unexpected import: ${name}`);
      },
    });
    return exports;
  };
  const invitation = {
    id: "invitation", status: "published", package_key: "grand", is_demo: false, expires_at: null,
    settings: { features: { wishes: true } },
  };
  const { submitWish } = load("server/public/wishes.ts", {
    "server-only": {},
    "@/lib/analytics/request": load("lib/analytics/request.ts", {}),
    "@/lib/analytics/session": { getSessionId: async () => sessionId },
    "@/lib/packages/entitlements": {
      isPackageKey: () => true, PACKAGE_DEFINITIONS: { grand: { invitationFeatures: { wishes: true } } },
    },
    "@/lib/security/sanitize": { sanitizePlainText: (value) => value.trim() },
    "@/lib/turnstile/verify": { verifyTurnstileToken: async () => true },
    "@/lib/validation/public-wish": { publicWishSchema: { safeParse: (data) => ({ success: true, data }) } },
    "./analytics": { trackEvent: async (event) => events.push(event) },
    "@/lib/supabase/admin": {
      createSupabaseAdminClient: () => ({
        from: () => ({
          select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: invitation }) }) }),
          insert: async (row) => { inserts.push(row); return { error: insertError }; },
        }),
      }),
    },
  });
  const submit = () => submitWish({
    invitationId: "invitation", guestName: "Tamu", message: "Selamat", turnstileToken: "token",
  });
  return { submit, inserts, events };
}

test("a wish records the browser session used by the database limit", async () => {
  const { submit, inserts, events } = createSubmit();
  assert.equal((await submit()).ok, true);
  assert.equal(inserts[0].request_session_id, session);
  assert.equal(events[0].sessionId, session);
});

test("a tampered session cookie does not block the wish", async () => {
  const { submit, inserts } = createSubmit({ sessionId: "not-a-uuid" });
  assert.equal((await submit()).ok, true);
  assert.equal(inserts[0].request_session_id, null);
});

test("a rate-limited wish asks the guest to wait and records no event", async () => {
  const { submit, events } = createSubmit({ insertError: { code: "P0001", message: "wish_rate_limit" } });
  const result = await submit();
  assert.equal(result.ok, false);
  assert.match(result.error, /Tunggu sebentar/);
  assert.equal(events.length, 0);
});
