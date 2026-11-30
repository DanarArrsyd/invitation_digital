import { z } from "zod";

import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { GUEST_CSV_HEADERS, RSVP_CSV_HEADERS, writeCsv } from "@/lib/portal/guest-csv";
import { GUEST_CATEGORIES, isGuestCategory } from "@/lib/portal/guests";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

function failure(message: string, status: number) {
  return new Response(message, { status, headers: { ...PRIVATE_HEADERS, "Content-Type": "text/plain; charset=utf-8" } });
}

function csvFile(filename: string, content: string) {
  return new Response(content, {
    headers: {
      ...PRIVATE_HEADERS,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

const exportQuery = z.object({
  kind: z.enum(["template", "guests", "rsvp"]),
  q: z.string().trim().max(100),
  category: z.string().refine(isGuestCategory).nullable(),
  attendance: z.enum(["attending", "not_attending"]).nullable(),
  source: z.enum(["personal", "general"]).nullable(),
});

export async function GET(request: Request, context: RouteContext<"/portal/pelanggan/tamu/[invitationId]/csv/unduh">) {
  const id = z.uuid().safeParse((await context.params).invitationId);
  if (!id.success || !isCheckoutPortalEnabled()) return failure("Unduhan tidak tersedia.", 404);

  const query = new URL(request.url).searchParams;
  const filter = (key: string) => {
    const value = query.get(key);
    return !value || value === "all" ? null : value;
  };
  const parsed = exportQuery.safeParse({
    kind: query.get("kind"), q: query.get("q") ?? "", category: filter("category"),
    attendance: filter("attendance"), source: filter("source"),
  });
  if (!parsed.success) return failure("Filter CSV tidak valid.", 400);

  const client = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return failure("Masuk kembali untuk mengunduh CSV.", 401);

  const { kind, q, category, attendance, source } = parsed.data;
  if (kind === "template") {
    const { data, error } = await client.rpc("get_checkout_csv_context", { p_invitation_id: id.data }).maybeSingle();
    if (error || !data) return failure("Unduhan tidak tersedia.", 404);
    return csvFile("temuraya-template-tamu.csv", writeCsv(GUEST_CSV_HEADERS, []));
  }

  const { data, error } = await client.rpc("export_checkout_csv", {
    p_invitation_id: id.data, p_kind: kind, p_search: q,
    p_category: category, p_attendance: attendance, p_source: source,
  });
  if (error?.message === "checkout_forbidden" || error?.message === "csv_export_unavailable" || error?.code === "42501") {
    return failure("Unduhan tidak tersedia.", 404);
  }
  if (error?.message === "csv_export_limit") return failure("Hasil melebihi 5.000 baris. Gunakan filter untuk mempersempit hasil.", 422);
  if (error || !data) return failure("CSV belum bisa diunduh. Coba lagi.", 503);

  if (kind === "guests") {
    return csvFile("temuraya-tamu.csv", writeCsv(GUEST_CSV_HEADERS, data.map((row) => [
      row.name, row.phone ? `+${row.phone}` : null,
      isGuestCategory(row.category) ? GUEST_CATEGORIES[row.category] : null, row.notes ?? null,
    ])));
  }
  return csvFile("temuraya-rsvp.csv", writeCsv(RSVP_CSV_HEADERS, data.map((row) => [
    row.name, row.attendance === "attending" ? "Hadir" : "Tidak hadir",
    row.source === "personal" ? "Tautan personal" : "Tanpa tautan personal",
    row.updated_at ? new Date(row.updated_at).toISOString() : null,
  ])));
}
