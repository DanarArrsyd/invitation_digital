"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { normalizeWhatsAppNumber } from "@/lib/marketing/whatsapp";
import { isGuestCategory } from "@/lib/portal/guests";
import { CHECKOUT_PORTAL_PATH } from "@/lib/portal/paths";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const guestSchema = z.object({
  id: z.union([z.uuid(), z.literal("")]),
  name: z.string().max(200).trim().min(1),
  phone: z.string().max(40).trim(),
  category: z.string().refine((value) => value === "none" || isGuestCategory(value)),
  notes: z.string().max(300).trim(),
});

function guestPage(invitationId: string) {
  return `${CHECKOUT_PORTAL_PATH}/tamu/${invitationId}`;
}

export async function savePortalGuest(invitationId: string, form: FormData) {
  if (!isCheckoutPortalEnabled() || !z.uuid().safeParse(invitationId).success) notFound();
  const path = guestPage(invitationId);
  const parsed = guestSchema.safeParse({
    id: form.get("guestId"),
    name: form.get("name"),
    phone: form.get("phone"),
    category: form.get("category"),
    notes: form.get("notes"),
  });
  if (!parsed.success) redirect(`${path}?hasil=invalid`);
  const input = parsed.data;
  const number = input.phone ? normalizeWhatsAppNumber(input.phone) : null;
  if (input.phone && !number) redirect(`${path}?hasil=phone`);

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("save_checkout_portal_guest", {
    p_invitation_id: invitationId,
    p_guest_id: input.id || null,
    p_display_name: input.name,
    p_phone_number: number,
    p_category: input.category === "none" ? null : input.category,
    p_notes: input.notes || null,
  });
  if (error?.message === "checkout_forbidden" || error?.code === "42501") notFound();
  if (error) redirect(`${path}?hasil=${error.message === "guest_duplicate" ? "duplicate" : "save-error"}`);
  redirect(`${path}?hasil=saved`);
}

export async function deletePortalGuest(invitationId: string, form: FormData) {
  if (!isCheckoutPortalEnabled() || !z.uuid().safeParse(invitationId).success) notFound();
  const path = guestPage(invitationId);
  const id = z.uuid().safeParse(form.get("guestId"));
  if (!id.success) redirect(`${path}?hasil=delete-error`);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("delete_checkout_portal_guest", {
    p_invitation_id: invitationId,
    p_guest_id: id.data,
  });
  if (error?.message === "checkout_forbidden" || error?.code === "42501") notFound();
  redirect(`${path}?hasil=${data && !error ? "deleted" : "delete-error"}`);
}
