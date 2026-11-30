"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkoutAccountSchema, checkoutPaymentSchema } from "@/lib/validation/checkout";
import { requireCheckoutAdmin } from "@/server/checkout/orders";
import { getDefaultInvitationSettings } from "@/server/invitations/mutations";

const ordersPath = "/admin/orders";
const accountPath = `${ordersPath}/account`;

function notify(path: string, key: "ok" | "error", message: string): never {
  redirect(`${path}?${new URLSearchParams({ [key]: message })}`);
}

export async function saveCheckoutAccount(formData: FormData) {
  const admin = await requireCheckoutAdmin();
  const input = checkoutAccountSchema.safeParse({
    bank: formData.get("bank"),
    accountNumber: formData.get("accountNumber"),
    accountHolder: formData.get("accountHolder"),
    isActive: formData.get("isActive") === "on",
  });
  if (!input.success) notify(accountPath, "error", "Periksa nama bank, nomor rekening, dan nama pemilik rekening.");

  const account = input.data;
  const { error } = await (await createSupabaseServerClient()).from("checkout_payment_account").upsert({
    id: true,
    bank: account.bank,
    account_number: account.accountNumber,
    account_holder: account.accountHolder,
    is_active: account.isActive,
    updated_by: admin.id,
  });
  if (error) notify(accountPath, "error", "Rekening belum bisa disimpan. Coba lagi.");

  revalidatePath(accountPath);
  notify(accountPath, "ok", "Rekening pembayaran disimpan.");
}

const paymentErrors: Record<string, string> = {
  checkout_amount_mismatch: "Nominal harus sama dengan total pesanan.",
  checkout_already_verified: "Transfer untuk pesanan ini sudah diverifikasi.",
  checkout_reference_used: "Referensi transfer ini sudah dipakai pada pesanan lain.",
  checkout_order_missing: "Pesanan tidak ditemukan.",
};

export async function verifyCheckoutPayment(formData: FormData) {
  await requireCheckoutAdmin();
  const orderId = z.uuid().safeParse(formData.get("orderId"));
  if (!orderId.success) notify(ordersPath, "error", "Nomor pesanan tidak valid.");

  const path = `${ordersPath}/${orderId.data}`;
  const input = checkoutPaymentSchema.safeParse({
    orderId: orderId.data,
    amountIdr: formData.get("amountIdr"),
    reference: formData.get("reference"),
  });
  if (!input.success) notify(path, "error", "Isi nominal transfer dalam angka dan referensinya.");

  const payment = input.data;
  const { data, error } = await (await createSupabaseServerClient()).rpc("verify_checkout_transfer", {
    p_order_id: payment.orderId,
    p_amount_idr: payment.amountIdr,
    p_reference: payment.reference,
  });
  if (error || !data) {
    const message = error?.message ?? "";
    notify(path, "error", Object.hasOwn(paymentErrors, message) ? paymentErrors[message] : "Transfer belum bisa diverifikasi. Coba lagi.");
  }

  revalidatePath(ordersPath);
  revalidatePath("/admin/dashboard");
  revalidatePath(path);
  notify(path, "ok", "Transfer berhasil diverifikasi.");
}

export async function createCheckoutInvitationAction(formData: FormData) {
  await requireCheckoutAdmin();
  const orderId = z.uuid().safeParse(formData.get("orderId"));
  if (!orderId.success) notify(ordersPath, "error", "Nomor pesanan tidak valid.");

  const path = `${ordersPath}/${orderId.data}`;
  const title = z.string().trim().min(1).max(200).safeParse(formData.get("title"));
  if (!title.success) notify(path, "error", "Isi judul undangan, maksimal 200 karakter.");

  const { data, error } = await (await createSupabaseServerClient()).rpc("create_checkout_invitation", {
    p_order_id: orderId.data,
    p_title: title.data,
    p_settings: getDefaultInvitationSettings("grand"),
  });
  if (error || !data) {
    notify(
      path,
      "error",
      error?.message === "checkout_payment_required"
        ? "Verifikasi transfer sebelum membuat draf."
        : "Draf belum bisa dibuat. Coba lagi.",
    );
  }

  revalidatePath(ordersPath);
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/invitations");
  revalidatePath(path);
  notify(path, "ok", "Draf terhubung ke pesanan.");
}

export async function approveCheckoutPortalAction(formData: FormData) {
  if (!isCheckoutPortalEnabled()) notFound();
  await requireCheckoutAdmin();
  const customer = z.uuid().safeParse(formData.get("customerId"));
  if (!customer.success) notify(ordersPath, "error", "Pelanggan tidak ditemukan.");

  const path = `${ordersPath}/customers/${customer.data}`;
  const { data, error } = await (await createSupabaseServerClient()).rpc("approve_checkout_portal", {
    p_customer_id: customer.data,
  });
  if (error || !data) {
    notify(path, "error", "Akses belum bisa diaktifkan. Periksa verifikasi transfer dan alamat email pelanggan.");
  }

  revalidatePath(path);
  notify(path, "ok", "Akses portal diaktifkan untuk email pesanan.");
}
