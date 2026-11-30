import "server-only";

import { getSessionId } from "@/lib/analytics/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sanitizePlainText } from "@/lib/security/sanitize";
import { verifyTurnstileToken } from "@/lib/turnstile/verify";
import { publicRsvpSchema, TURNSTILE_PENDING_MESSAGE } from "@/lib/validation/public-rsvp";
import { trackEvent } from "./analytics";

export interface SubmitRsvpResult {
  ok: boolean;
  error?: string;
}

export async function submitRsvp(input: unknown): Promise<SubmitRsvpResult> {
  const parsed = publicRsvpSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const { invitationId, guestToken, guestName, attendance, turnstileToken } = parsed.data;

  const supabase = createSupabaseAdminClient();

  // Confirm the invitation exists and is actually published — never trust
  // client-supplied invitationId alone for a write.
  const { data: invitation } = await supabase
    .from("invitations")
    .select("id, status, is_demo")
    .eq("id", invitationId)
    .maybeSingle();

  // Demos show the real confirmation so visitors see the full experience,
  // but nothing is written.
  if (invitation?.is_demo) return { ok: true };

  if (!turnstileToken) {
    return { ok: false, error: TURNSTILE_PENDING_MESSAGE };
  }

  const verified = await verifyTurnstileToken(turnstileToken);
  if (!verified) {
    return { ok: false, error: "Verifikasi keamanan gagal. Silakan coba lagi." };
  }

  if (!invitation || invitation.status !== "published") {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  const sessionId = await getSessionId();
  const { data: guestId, error } = await supabase.rpc("submit_public_rsvp", {
    p_invitation_id: invitationId,
    p_guest_token: guestToken || null,
    p_guest_name: guestName ? sanitizePlainText(guestName) : null,
    p_attendance: attendance,
    p_session_id: sessionId,
  });

  if (error) {
    const messages: Record<string, string> = {
      rsvp_unavailable: "RSVP tidak tersedia untuk undangan ini.",
      rsvp_invalid_link: "Link personal tidak valid. Minta link terbaru kepada pengundang.",
      rsvp_name_required: "Nama wajib diisi.",
      rsvp_rate_limit: "Terlalu banyak konfirmasi. Tunggu sebentar lalu coba lagi.",
    };
    return { ok: false, error: Object.hasOwn(messages, error.message) ? messages[error.message] : "Gagal menyimpan RSVP. Coba lagi." };
  }

  await trackEvent({
    invitationId,
    eventType: "rsvp_submitted",
    sessionId,
    guestId,
    metadata: { attendance },
  });

  return { ok: true };
}
