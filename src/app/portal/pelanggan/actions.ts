"use server";

import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { CHECKOUT_PORTAL_PATH } from "@/lib/portal/paths";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { verifyTurnstileToken } from "@/lib/turnstile/verify";
import { hasAdminRole } from "@/server/auth/current-admin";

interface LoginState {
  email?: string;
  error?: string;
}

const emailSchema = z.string().trim().max(254).toLowerCase().pipe(z.email());
const tokenSchema = z.string().trim().regex(/^[0-9]{6,10}$/);

export async function requestCheckoutPortalCode(_state: LoginState, form: FormData): Promise<LoginState> {
  if (!isCheckoutPortalEnabled()) notFound();

  const email = emailSchema.safeParse(form.get("email"));
  if (!email.success) return { error: "Masukkan alamat email yang valid." };

  const turnstile = z.string().min(1).max(2048).safeParse(form.get("cf-turnstile-response"));
  if (!turnstile.success || !await verifyTurnstileToken(turnstile.data).catch(() => false)) {
    return { error: "Verifikasi keamanan belum berhasil. Coba lagi." };
  }

  try {
    const { data: eligible, error } = await createSupabaseAdminClient().rpc("can_request_checkout_portal_code", {
      p_email: email.data,
    });
    if (!error && eligible) {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signInWithOtp({ email: email.data, options: { shouldCreateUser: true } });
    }
  } catch {
    // Use the same response for unknown addresses and delivery errors.
  }
  return { email: email.data };
}

export async function verifyCheckoutPortalCode(_state: LoginState, form: FormData): Promise<LoginState> {
  if (!isCheckoutPortalEnabled()) notFound();

  const email = emailSchema.safeParse(form.get("email"));
  const token = tokenSchema.safeParse(form.get("token"));
  if (!email.success || !token.success) return { error: "Masukkan kode angka dari email." };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.verifyOtp({ email: email.data, token: token.data, type: "email" });
  if (error || !data.user) return { error: "Kode salah atau kedaluwarsa. Coba lagi atau minta kode baru." };
  if (data.user.is_anonymous || !data.user.email_confirmed_at || hasAdminRole(data.user)) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "Akses portal belum tersedia untuk akun ini." };
  }
  const claim = await supabase.rpc("claim_checkout_portal");
  if (claim.error) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "Portal belum bisa dibuka. Coba minta kode baru." };
  }

  redirect(CHECKOUT_PORTAL_PATH);
}

export async function signOutCheckoutPortal() {
  if (!isCheckoutPortalEnabled()) notFound();
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect(CHECKOUT_PORTAL_PATH);
}
