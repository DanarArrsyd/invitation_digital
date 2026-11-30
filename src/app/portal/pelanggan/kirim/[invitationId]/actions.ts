"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { isDistributionTemplateValid } from "@/lib/portal/distribution";
import { CHECKOUT_PORTAL_PATH } from "@/lib/portal/paths";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function refresh(invitationId: string) {
  revalidatePath(`${CHECKOUT_PORTAL_PATH}/kirim/${invitationId}`);
}

export async function saveDistributionTemplate(invitationId: string, _state: { error?: string; ok?: string }, form: FormData) {
  if (!isCheckoutPortalEnabled() || !z.uuid().safeParse(invitationId).success) return { error: "Undangan tidak ditemukan." };

  const reset = form.get("intent") === "reset";
  const value = form.get("template");
  const template = reset ? null : typeof value === "string" ? value.trim() : "";
  if (template !== null && !isDistributionTemplateValid(template)) {
    return { error: "Gunakan variabel yang tersedia, sertakan {invitation_link}, dan batasi pesan hingga 1.500 karakter." };
  }

  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("save_checkout_distribution_template", {
    p_invitation_id: invitationId,
    p_template: template,
  });
  if (error) return { error: "Template belum tersimpan. Periksa akses ke undangan dan coba lagi." };

  refresh(invitationId);
  return { ok: reset ? "Template bawaan dipulihkan." : "Template pesan tersimpan." };
}

export async function recordDistribution(invitationId: string, guestId: string, action: string) {
  const valid = z.object({ invitationId: z.uuid(), guestId: z.uuid(), action: z.enum(["open", "mark", "undo"]) })
    .safeParse({ invitationId, guestId, action });
  if (!isCheckoutPortalEnabled() || !valid.success) return { error: "Aktivitas belum tercatat." };

  const client = await createSupabaseServerClient();
  const { error } = await client.rpc("record_checkout_distribution", {
    p_invitation_id: invitationId, p_guest_id: guestId, p_action: valid.data.action,
  });
  if (error) {
    return {
      error: error.message === "distribution_unavailable"
        ? "Undangan sudah tidak aktif. Muat ulang halaman."
        : "Aktivitas belum tercatat. Periksa akses dan coba lagi.",
    };
  }
  refresh(invitationId);
  return {};
}
