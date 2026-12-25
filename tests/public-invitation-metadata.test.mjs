import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

function loadMetadata(result) {
  const source = readFileSync(new URL("../src/app/(public)/[slug]/page.tsx", import.meta.url), "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  vm.runInNewContext(code, {
    exports,
    require(name) {
      if (name === "@/server/public/invitation-loader") return { getPublicInvitationBySlug: async () => result };
      if (name === "@/lib/share/invitation-share") {
        return { getInvitationShareData: () => ({ title: "Undangan Uji", description: "Deskripsi uji" }) };
      }
      return {};
    },
  });
  return exports.generateMetadata({ params: Promise.resolve({ slug: "uji" }) });
}

test("a published invitation stays out of search and keeps its share preview", async () => {
  const metadata = await loadMetadata({ kind: "ok", invitation: {}, guest: null });
  assert.equal(metadata.robots?.index, false);
  assert.equal(metadata.robots?.follow, false);
  assert.equal(metadata.openGraph.title, "Undangan Uji");
  assert.equal(metadata.twitter.card, "summary_large_image");
});

test("missing and expired invitations stay out of search", async () => {
  for (const kind of ["not_found", "expired"]) {
    const metadata = await loadMetadata({ kind });
    assert.equal(metadata.robots?.index, false, kind);
  }
});
