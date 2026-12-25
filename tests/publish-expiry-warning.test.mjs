import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import vm from "node:vm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import * as expiry from "../src/lib/invitations/expiry.ts";
import * as readiness from "../src/lib/invitations/readiness.ts";
import * as status from "../src/lib/invitations/status.ts";
import * as timeZones from "../src/lib/invitations/time-zones.ts";

const nodeRequire = createRequire(import.meta.url);
const day = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString();

async function render(invitation, eventDates) {
  const source = readFileSync(
    new URL("../src/app/admin/(protected)/(shell)/invitations/[id]/publish/page.tsx", import.meta.url), "utf8",
  );
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const passthrough = ({ children }) => createElement("div", null, children);
  const stubs = new Proxy({}, { get: (_, key) => (key === "__esModule" ? true : passthrough) });
  const modules = {
    "react/jsx-runtime": nodeRequire("react/jsx-runtime"),
    "@/lib/invitations/expiry": expiry,
    "@/lib/invitations/readiness": readiness,
    "@/lib/invitations/status": status,
    "@/lib/invitations/time-zones": timeZones,
    "@/lib/share/invitation-share": { buildPublishedInvitationPath: () => "/uji" },
    "@/server/public/normalize": { resolveInvitationFeatures: () => ({}) },
    "@/server/invitations/queries": {
      getInvitationDetail: async () => ({
        invitation: {
          id: "uji", slug: "uji", status: "draft", is_demo: false, expires_at: null, published_at: null,
          event_date: null, settings: {}, package_key: "grand", ...invitation,
        },
        people: [], events: eventDates.map((event_date) => ({ event_date })), gallery: [], gifts: [], stories: [], guests: [],
      }),
    },
  };
  const exports = {};
  vm.runInNewContext(code, { exports, Date, require: (name) => modules[name] ?? stubs });
  return renderToStaticMarkup(await exports.default({
    params: Promise.resolve({ id: "uji" }), searchParams: Promise.resolve({}),
  }));
}

const WARNING = /Masa berlaku habis sebelum acara selesai/;

test("a draft whose event is too far away tells the admin when to publish", async () => {
  const html = await render({}, [day(10).slice(0, 10), day(200).slice(0, 10)]);
  assert.match(html, WARNING);
  assert.match(html, /Terbitkan mulai/);
});

test("a fixed expiry before the event says republishing does not extend it", async () => {
  const html = await render({ status: "published", published_at: day(-80), expires_at: day(10) }, [day(30).slice(0, 10)]);
  assert.match(html, WARNING);
  assert.match(html, /tidak memperpanjang masa berlaku/);
});

test("covered events and demos show no warning", async () => {
  assert.doesNotMatch(await render({}, [day(30).slice(0, 10)]), WARNING);
  assert.doesNotMatch(await render({ is_demo: true }, [day(200).slice(0, 10)]), WARNING);
});
