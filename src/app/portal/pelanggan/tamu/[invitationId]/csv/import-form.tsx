"use client";

import { useActionState, useState } from "react";

import { FormField } from "@/components/admin/form-field";
import { FormMessage } from "@/components/admin/form-message";
import { SubmitButton } from "@/components/admin/submit-button";
import { Input } from "@/components/ui/input";
import { GUEST_CATEGORIES } from "@/lib/portal/guests";

import { importGuestCsv, type CsvImportState } from "./actions";

const LABELS = { ready: "Siap ditambahkan", conflict: "Perlu keputusan", duplicate: "Duplikat" };

export function CsvImportForm({ invitationId }: { invitationId: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [revision, setRevision] = useState(0);
  return (
    <section className="grid gap-4 rounded-xl border bg-card p-4 sm:p-5" aria-labelledby="csv-import">
      <h2 id="csv-import" className="text-base font-semibold">Impor tamu</h2>
      <FormField id="guest-csv-file" label="File CSV" hint="Gunakan template dan simpan dalam format CSV UTF-8. Maksimal 250 baris data dan 256 KB.">
        <Input id="guest-csv-file" type="file" accept=".csv,text/csv" className="min-h-11 text-base"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setRevision((current) => current + 1);
          }} />
      </FormField>
      {file ? <ImportReview key={revision} invitationId={invitationId} file={file} /> : null}
    </section>
  );
}

function ImportReview({ invitationId, file }: { invitationId: string; file: File }) {
  const [selected, setSelected] = useState<number[]>([]);
  const [state, action, pending] = useActionState<CsvImportState, FormData>(async (previous, form) => {
    form.set("file", file);
    const committing = form.get("mode") === "commit";
    if (committing && previous.preview) {
      form.set("batch", previous.preview.batch);
      form.set("digest", previous.preview.digest);
      for (const line of selected) form.append("conflict", String(line));
    }
    try {
      const result = await importGuestCsv(invitationId, form);
      return committing && result.error ? { ...previous, error: result.error } : result;
    } catch {
      return { ...previous, error: "Permintaan belum berhasil. Coba lagi." };
    }
  }, {});

  const preview = state.preview;
  const ready = preview?.rows.filter((row) => row.status === "ready").length ?? 0;
  const duplicate = preview?.rows.filter((row) => row.status === "duplicate").length ?? 0;
  const conflicts = preview?.rows.filter((row) => row.status === "conflict").length ?? 0;

  return (
    <form action={action} className="grid gap-4">
      {!preview && !state.result ? (
        <SubmitButton className="min-h-11 w-fit" name="mode" value="preview" pendingText="Memeriksa…">Periksa file</SubmitButton>
      ) : null}
      {state.error ? <FormMessage tone="error">{state.error}</FormMessage> : null}
      {state.result ? (
        <FormMessage tone="success">
          {state.result.inserted} tamu ditambahkan, {state.result.duplicates} duplikat dilewati,
          {" "}{state.result.conflicts} potensi bentrok dilewati, dan {state.result.invalid} baris tidak valid.
        </FormMessage>
      ) : null}
      {preview ? (
        <section aria-labelledby="guest-csv-preview" className="grid gap-3">
          <h3 id="guest-csv-preview" className="font-semibold">Pratinjau impor</h3>
          <p role="status" className="text-sm text-muted-foreground">
            {ready} siap ditambahkan, {duplicate} duplikat, {conflicts} potensi bentrok, dan {preview.issues.length} baris tidak valid.
          </p>
          {preview.issues.length ? (
            <ul className="max-h-64 divide-y overflow-auto rounded-lg border text-sm">
              {preview.issues.map((item) => (
                <li key={item.line} className="px-3 py-2">Baris {item.line} · {item.message}</li>
              ))}
            </ul>
          ) : null}
          {preview.rows.length ? (
            <ul className="max-h-[29rem] divide-y overflow-auto rounded-lg border">
              {preview.rows.map((row) => (
                <li key={row.line} className="grid gap-2 p-3 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <p className="font-medium">{row.name}</p>
                    <p className="text-muted-foreground">
                      Baris {row.line} · {LABELS[row.status]}
                      {row.phone ? ` · +${row.phone}` : ""}
                      {row.category ? ` · ${GUEST_CATEGORIES[row.category]}` : ""}
                    </p>
                    {row.notes ? <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{row.notes}</p> : null}
                  </div>
                  {row.status === "conflict" ? (
                    <label className="flex min-h-11 cursor-pointer items-center gap-2">
                      <input type="checkbox" className="size-4 accent-primary"
                        checked={selected.includes(row.line)} disabled={pending}
                        onChange={(event) => setSelected((current) => event.target.checked
                          ? [...current, row.line]
                          : current.filter((line) => line !== row.line))}
                      />
                      Tambahkan baris {row.line}
                    </label>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
          {conflicts ? (
            <p className="text-sm text-muted-foreground">
              Nama atau nomor cocok dengan tamu lain. Centang baris jika itu memang tamu berbeda.
            </p>
          ) : null}
          {ready || selected.length ? (
            <SubmitButton className="min-h-11 w-fit" name="mode" value="commit" pendingText="Mengimpor…">
              Impor {ready + selected.length} tamu
            </SubmitButton>
          ) : null}
        </section>
      ) : null}
    </form>
  );
}
