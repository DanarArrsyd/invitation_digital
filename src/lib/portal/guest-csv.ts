import { normalizeWhatsAppNumber } from "@/lib/marketing/whatsapp";

import { GUEST_CATEGORIES, isGuestCategory, type GuestCategory } from "./guests";

export const GUEST_CSV_MAX_BYTES = 256 * 1024;
export const GUEST_CSV_MAX_ROWS = 250;
export const GUEST_CSV_HEADERS = ["nama", "whatsapp", "kategori", "catatan"] as const;
export const RSVP_CSV_HEADERS = ["nama", "kehadiran", "sumber", "diperbarui_utc"] as const;

type Header = (typeof GUEST_CSV_HEADERS)[number];

export interface GuestCsvRow {
  line: number;
  name: string;
  phone: string | null;
  category: GuestCategory | null;
  notes: string | null;
}

export type GuestCsvIssue = { line: number; message: string };
type CsvRecord = { line: number; fields: string[] };

class CsvError extends Error {}

function readRecords(source: string): CsvRecord[] {
  const firstLine = source.split(/\r\n|\r|\n/).find((line) => line.trim()) ?? "";
  const separator = firstLine.includes(";") && !firstLine.includes(",") ? ";" : ",";
  const records: CsvRecord[] = [];
  let fields: string[] = [];
  let value = "";
  let mode: "unquoted" | "quoted" | "closed" = "unquoted";
  let line = 1;
  let recordLine = 1;

  function finishField() {
    fields.push(value);
    if (fields.length > 32) throw new CsvError(`Baris ${recordLine} memiliki terlalu banyak kolom.`);
    value = "";
    mode = "unquoted";
  }

  function finishRecord() {
    finishField();
    if (fields.some((field) => field.trim())) {
      records.push({ line: recordLine, fields });
      if (records.length > GUEST_CSV_MAX_ROWS + 1) throw new CsvError("Maksimal 250 baris data per file.");
    }
    fields = [];
  }

  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    const newline = char === "\n" || char === "\r";
    if (newline && char === "\r" && source[index + 1] === "\n") index++;

    if (mode === "quoted") {
      if (char === '"') {
        if (source[index + 1] === '"') {
          value += '"';
          index++;
        } else {
          mode = "closed";
        }
      } else {
        value += newline ? "\n" : char;
      }
      if (newline) line++;
      continue;
    }

    if (newline) {
      finishRecord();
      line++;
      recordLine = line;
    } else if (char === separator) {
      finishField();
    } else if (char === '"' && mode === "unquoted" && !value) {
      mode = "quoted";
    } else if (char === '"' || mode === "closed") {
      throw new CsvError(`Format tanda kutip salah di baris ${line}.`);
    } else {
      value += char;
    }
  }

  if (mode === "quoted") throw new CsvError(`Tanda kutip belum ditutup di baris ${recordLine}.`);
  finishRecord();
  return records;
}

function parseCategory(value: string): GuestCategory | null {
  if (isGuestCategory(value)) return value;
  const match = Object.entries(GUEST_CATEGORIES)
    .find(([, label]) => label.toLocaleLowerCase("id-ID") === value)?.[0];
  return isGuestCategory(match) ? match : null;
}

export function parseGuestCsv(source: string): { rows: GuestCsvRow[]; issues: GuestCsvIssue[] } | { error: string } {
  if (source.includes("\0")) return { error: "File harus berupa CSV UTF-8 yang valid." };

  try {
    const [header, ...records] = readRecords(source.replace(/^\uFEFF/, ""));
    if (!header || !records.length) return { error: "CSV belum berisi data tamu." };
    const columns = header.fields.map((field) => field.trim().toLowerCase());
    if (!columns.includes("nama") || new Set(columns).size !== columns.length ||
        columns.some((column) => !GUEST_CSV_HEADERS.includes(column as Header))) {
      return { error: "Header CSV harus memiliki kolom nama. Gunakan kolom dari template." };
    }

    const rows: GuestCsvRow[] = [];
    const issues: GuestCsvIssue[] = [];
    for (const { line, fields } of records) {
      const addIssue = (message: string) => issues.push({ line, message });
      if (fields.length !== columns.length) {
        addIssue("Jumlah kolom berbeda dari header.");
        continue;
      }
      const cell = (column: Header) => (fields[columns.indexOf(column)] ?? "").trim();
      const name = cell("nama").replace(/\s+/g, " ");
      const rawPhone = cell("whatsapp").replace(/^'(?=\+?[0-9])/, "");
      const phone = rawPhone.length <= 40 && rawPhone ? normalizeWhatsAppNumber(rawPhone) : null;
      const rawCategory = cell("kategori").toLocaleLowerCase("id-ID");
      const category = parseCategory(rawCategory);
      const notes = cell("catatan");
      if (!name || name.length > 200) addIssue("Nama harus berisi 1–200 karakter.");
      else if (rawPhone && !phone) addIssue("Nomor WhatsApp tidak valid.");
      else if (rawCategory && !category) addIssue("Kategori tidak dikenal. Gunakan Keluarga, Teman, Rekan kerja, atau Lainnya.");
      else if (notes.length > 300) addIssue("Catatan melebihi 300 karakter.");
      else rows.push({ line, name, phone, category, notes: notes || null });
    }
    return { rows, issues };
  } catch (error) {
    if (error instanceof CsvError) return { error: error.message };
    throw error;
  }
}

function encodeCsvCell(value: string | null): string {
  const raw = value ?? "";
  // Keep text formula-like cells inert in common spreadsheet programs.
  const safe = /^(?:[\t\r\n]|[\s\uFEFF]*[=+\-@＝＋－＠])/.test(raw) ? "'" + raw : raw;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function writeCsv(headers: readonly string[], rows: readonly (readonly (string | null)[])[]): string {
  return "\uFEFF" + [headers, ...rows].map((row) => row.map(encodeCsvCell).join(",")).join("\r\n") + "\r\n";
}
