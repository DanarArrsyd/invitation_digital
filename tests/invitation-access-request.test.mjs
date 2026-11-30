import assert from "node:assert/strict";
import { test } from "node:test";

import { isBrowserSession, isInteractiveAccessRequest } from "../src/lib/analytics/request.ts";

test("browser analytics accepts a rendered-browser request and ignores preview and prefetched traffic", () => {
  const mobile = "Mozilla/5.0 Android WebView WhatsApp/2.24 Mobile Safari/537.36";
  assert.equal(isInteractiveAccessRequest(new Headers({ "user-agent": mobile })), true);
  for (const agent of ["Googlebot/2.1", "WhatsApp/2.23", "facebookexternalhit/1.1", "TelegramBot/1", ""]) {
    assert.equal(isInteractiveAccessRequest(new Headers({ "user-agent": agent })), false);
  }
  for (const field of ["purpose", "sec-purpose"]) {
    assert.equal(isInteractiveAccessRequest(new Headers({ "user-agent": mobile, [field]: "prefetch;prerender" })), false);
  }
  assert.equal(isInteractiveAccessRequest(new Headers({ "user-agent": mobile, "next-router-prefetch": "1" })), false);
});

test("browser analytics accepts only a UUID-form session cookie", () => {
  assert.equal(isBrowserSession("11111111-1111-4111-8111-111111111111"), true);
  for (const value of [undefined, "", "other", "11111111-1111-4111-8111-111111111111 trailing"]) {
    assert.equal(isBrowserSession(value), false);
  }
});
