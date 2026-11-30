import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

import ts from "typescript";

function load(file, modules = {}) {
  const source = readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
  const text = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports = {};
  vm.runInNewContext(text, {
    exports,
    require(name) {
      if (!Object.hasOwn(modules, name)) throw new Error(`Unexpected import ${name}`);
      return modules[name];
    },
  });
  return exports;
}

const { GUEST_CSV_HEADERS, parseGuestCsv, writeCsv } = load("lib/portal/guest-csv.ts", {
  "./guests": load("lib/portal/guests.ts"),
  "@/lib/marketing/whatsapp": load("lib/marketing/whatsapp.ts"),
});
const plain = (value) => JSON.parse(JSON.stringify(value));

test("CSV parser preserves quoting, physical row numbers and leading zeros on phone input", () => {
  const csv = '\uFEFFnama;whatsapp;kategori;catatan\r\n"Déwi; Rani";081234567890;Teman;"Meja ""B""\r\nSisi kiri"\r\nNia;;;\r\n';
  assert.deepEqual(plain(parseGuestCsv(csv)), {
    rows: [
      { line: 2, name: "Déwi; Rani", phone: "6281234567890", category: "friends", notes: 'Meja "B"\nSisi kiri' },
      { line: 4, name: "Nia", phone: null, category: null, notes: null },
    ], issues: [],
  });
});

test("CSV parser reports malformed rows and rejects malformed files or excessive records", () => {
  const csv = "nama,whatsapp,kategori\nRani,081234567890,family,lebih\nNia,,kantor\nAyu,123,\nYuni,,\n";
  const reviewed = parseGuestCsv(csv);
  assert.deepEqual(plain(reviewed.issues.map((item) => item.line)), [2, 3, 4]);
  assert.equal(reviewed.rows[0].name, "Yuni");
  assert.match(parseGuestCsv('nama\n"Nama').error, /kutip/);
  assert.match(parseGuestCsv("alamat\nRumah").error, /kolom nama/);
  assert.match(parseGuestCsv("nama\n\0").error, /UTF-8/);
  assert.match(parseGuestCsv("nama\n" + "Nia\n".repeat(251)).error, /250/);
});

test("CSV export quotes separators, escapes quotes and neutralizes spreadsheet cell leaders", () => {
  const csv = writeCsv(GUEST_CSV_HEADERS, [
    ["Ayu, Nia", "+6281234567890", "Teman", 'Meja "B"\nSisi kiri'],
    ["＝teks", null, null, "  @catatan"],
  ]);
  assert.match(csv, /^\uFEFF"nama","whatsapp","kategori","catatan"\r\n/);
  assert.ok(csv.includes('"Ayu, Nia","\'+6281234567890"'));
  assert.ok(csv.includes('"Meja ""B""\nSisi kiri"'));
  assert.ok(csv.includes('"\'＝teks"'));
  assert.ok(csv.includes('"\'  @catatan"'));
  const imported = parseGuestCsv(csv);
  assert.equal(imported.rows[0].phone, "6281234567890");
  assert.equal(imported.rows[0].notes, 'Meja "B"\nSisi kiri');
});
