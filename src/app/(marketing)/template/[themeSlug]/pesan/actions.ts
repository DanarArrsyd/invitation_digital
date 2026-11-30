"use server";

import { isCheckoutEnabled, SINGLE_OFFER_PRICE_IDR } from "@/lib/marketing/single-offer";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { verifyTurnstileToken } from "@/lib/turnstile/verify";
import { checkoutOrderSchema } from "@/lib/validation/checkout";
import { canPlaceCheckoutOrder } from "@/server/checkout/pilot-access";

type Receipt = {
  orderId: string;
  totalIdr: number;
  bank: string;
  accountNumber: string;
  accountHolder: string;
};
export type CheckoutState = { error?: string; receipt?: Receipt };

const CHECKOUT_ERRORS: Record<string, string> = {
  checkout_unavailable: "Pembayaran lewat transfer sedang tidak tersedia. Coba hubungi Temuraya.",
  checkout_invalid_template: "Desain ini belum tersedia untuk jenis acara yang kamu pilih.",
  checkout_rate_limit: "Terlalu banyak pesanan untuk email ini. Coba lagi satu jam kemudian.",
  checkout_conflict: "Pesanan ini sudah tercatat dengan data berbeda. Muat ulang halaman untuk membuat pesanan baru.",
};

export async function submitCheckout(
  themeSlug: string,
  submissionId: string,
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  if (!isCheckoutEnabled()) return { error: CHECKOUT_ERRORS.checkout_unavailable };
  const input = checkoutOrderSchema.safeParse({
    submissionId,
    themeSlug,
    eventType: formData.get("eventType"),
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    turnstileToken: formData.get("cf-turnstile-response") ?? "",
  });
  if (!input.success) {
    const field = input.error.issues[0]?.path[0];
    if (field === "turnstileToken") return { error: "Tunggu verifikasi keamanan selesai, lalu coba lagi." };
    if (field === "email") return { error: "Masukkan alamat email yang valid." };
    if (field === "fullName") return { error: "Masukkan nama lengkap, minimal dua karakter." };
    return { error: "Periksa kembali pilihan desain dan jenis acara." };
  }

  const order = input.data;
  if (!canPlaceCheckoutOrder(order.email, formData.get("pilotCode"))) {
    return { error: "Email atau kode undangan pilot tidak cocok." };
  }

  try {
    if (!await verifyTurnstileToken(order.turnstileToken)) {
      return { error: "Verifikasi keamanan gagal. Silakan coba lagi." };
    }
  } catch {
    return { error: "Verifikasi keamanan sedang bermasalah. Silakan coba lagi." };
  }

  const { data, error } = await createSupabaseAdminClient().rpc("create_checkout_order", {
    p_submission_id: order.submissionId,
    p_theme_slug: order.themeSlug,
    p_event_type: order.eventType,
    p_full_name: order.fullName,
    p_email: order.email,
    p_price_idr: SINGLE_OFFER_PRICE_IDR,
  }).single();

  if (error || !data) {
    const message = error?.message ?? "";
    return { error: Object.hasOwn(CHECKOUT_ERRORS, message) ? CHECKOUT_ERRORS[message] : "Pesanan belum bisa diproses. Silakan coba lagi." };
  }

  return {
    receipt: {
      orderId: data.order_id,
      totalIdr: data.total_idr,
      bank: data.transfer_bank,
      accountNumber: data.transfer_account_number,
      accountHolder: data.transfer_account_holder,
    },
  };
}
