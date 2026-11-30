"use server";

import { createHash, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { GUEST_CSV_MAX_BYTES, GUEST_CSV_MAX_ROWS, parseGuestCsv, type GuestCsvIssue, type GuestCsvRow } from "@/lib/portal/guest-csv";
import { CHECKOUT_PORTAL_PATH } from "@/lib/portal/paths";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type ReviewRow = GuestCsvRow & { status: "ready" | "conflict" | "duplicate" };

export type CsvImportState = {
  error?: string;
  preview?: { batch: string; digest: string; rows: ReviewRow[]; issues: GuestCsvIssue[] };
  result?: { inserted: number; duplicates: number; conflicts: number; invalid: number };
};

export async function importGuestCsv(invitationId: string, form: FormData): Promise<CsvImportState> {
  if (!isCheckoutPortalEnabled() || !z.uuid().safeParse(invitationId).success) {
    return { error: "Impor CSV tidak tersedia untuk undangan ini." };
  }

  const client = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return { error: "Sesi berakhir. Masuk kembali untuk melanjutkan." };

  const scope = await client.rpc("get_checkout_csv_context", { p_invitation_id: invitationId }).maybeSingle();
  if (scope.error || !scope.data) return { error: "Impor CSV tidak tersedia untuk undangan ini." };

  const file = form.get("file");
  if (!(file instanceof File) || !/\.csv$/i.test(file.name) || !file.size || file.size > GUEST_CSV_MAX_BYTES) {
    return { error: "Pilih file CSV berukuran maksimal 256 KB." };
  }
  const mode = form.get("mode");
  if (mode !== "preview" && mode !== "commit") return { error: "Pilih tindakan impor yang valid." };

  const bytes = await file.arrayBuffer();
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return { error: "Simpan file sebagai CSV UTF-8, lalu coba lagi." };
  }
  const parsed = parseGuestCsv(text);
  if ("error" in parsed) return { error: parsed.error };
  const digest = createHash("sha256").update(Buffer.from(bytes)).digest("hex");

  if (mode === "preview") {
    const review = parsed.rows.length
      ? await client.rpc("process_checkout_guest_csv", {
        p_invitation_id: invitationId,
        p_rows: parsed.rows.map((row) => ({ ...row })),
      })
      : null;
    if (review && (review.error || !review.data || !("review" in review.data))) {
      return { error: "File belum bisa diperiksa. Coba lagi." };
    }
    const statuses = new Map(review?.data && "review" in review.data
      ? review.data.review.map(({ line, status }) => [line, status])
      : []);
    return {
      preview: {
        digest,
        batch: randomUUID(),
        rows: parsed.rows.flatMap((row) => {
          const status = statuses.get(row.line);
          return status ? [{ ...row, status }] : [];
        }),
        issues: parsed.issues,
      },
    };
  }

  const batch = z.uuid().safeParse(form.get("batch"));
  const lines = z.array(z.string().regex(/^[1-9][0-9]{0,5}$/).transform(Number))
    .max(GUEST_CSV_MAX_ROWS).safeParse(form.getAll("conflict"));
  if (!batch.success || !lines.success || form.get("digest") !== digest || !parsed.rows.length) {
    return { error: "File berubah atau pratinjau tidak tersedia. Periksa ulang sebelum mengimpor." };
  }

  const { data, error } = await client.rpc("process_checkout_guest_csv", {
    p_invitation_id: invitationId,
    p_rows: parsed.rows.map((row) => ({ ...row })),
    p_batch_id: batch.data,
    p_approved_lines: [...new Set(lines.data)].sort((a, b) => a - b),
  });
  if (error || !data || !("inserted" in data)) {
    return { error: error?.message === "csv_batch_conflict"
      ? "Pilihan impor berubah setelah batch disimpan. Periksa file untuk memulai batch baru."
      : "Impor belum berhasil. Coba lagi untuk batch yang sama." };
  }

  revalidatePath(`${CHECKOUT_PORTAL_PATH}/tamu/${invitationId}`);
  revalidatePath(`${CHECKOUT_PORTAL_PATH}/kirim/${invitationId}`);
  revalidatePath(`/admin/invitations/${invitationId}/guests`);
  return {
    result: {
      inserted: data.inserted, duplicates: data.duplicates,
      conflicts: data.conflicts_skipped, invalid: parsed.issues.length,
    },
  };
}
