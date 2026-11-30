import "server-only";

import { notFound, redirect } from "next/navigation";

import type { OrderStage } from "@/lib/marketing/order-stage";
import { isCheckoutEnabled } from "@/lib/marketing/single-offer";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentAdmin } from "@/server/auth/current-admin";

export const CHECKOUT_PAGE_SIZE = 20;

export async function getCheckoutAvailability(): Promise<boolean> {
  if (!isCheckoutEnabled()) return false;
  const { data, error } = await createSupabaseAdminClient()
    .from("checkout_payment_account").select("id").eq("id", true).eq("is_active", true).maybeSingle();

  return !error && data !== null;
}

export async function requireCheckoutAdmin() {
  if (!isCheckoutEnabled()) notFound();
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function getCheckoutOrders(page: number, {
  stage, customerId,
}: { stage?: OrderStage; customerId?: string } = {}) {
  await requireCheckoutAdmin();
  const offset = (page - 1) * CHECKOUT_PAGE_SIZE;
  let query = (await createSupabaseServerClient())
    .from("admin_checkout_queue")
    .select("id, created_at, price_idr, template_name, customer_name, stage");
  if (stage) query = query.eq("stage", stage);
  if (customerId) query = query.eq("customer_id", customerId);
  const { data, error } = await query
    .order("created_at", { ascending: false }).order("id")
    .range(offset, offset + CHECKOUT_PAGE_SIZE);

  if (error) throw new Error("Gagal memuat daftar pesanan.");
  return { rows: data.slice(0, CHECKOUT_PAGE_SIZE), hasMore: data.length > CHECKOUT_PAGE_SIZE };
}

export async function getCheckoutSummary() {
  await requireCheckoutAdmin();
  const { data, error } = await (await createSupabaseServerClient()).rpc("get_admin_checkout_summary").single();
  if (error || !data) throw new Error("Gagal memuat ringkasan pesanan.");
  return data;
}

export async function getCheckoutCustomer(id: string) {
  await requireCheckoutAdmin();
  const { data, error } = await (await createSupabaseServerClient())
    .from("checkout_customers").select("id, full_name, email").eq("id", id).maybeSingle();
  if (error) throw new Error("Gagal memuat pelanggan.");
  return data;
}

export async function getCheckoutOrder(id: string) {
  await requireCheckoutAdmin();
  const { data, error } = await (await createSupabaseServerClient())
    .from("checkout_orders")
    .select("id, customer_id, created_at, price_idr, template_name, event_type, transfer_bank, transfer_account_number, transfer_account_holder, checkout_customers(full_name,email), checkout_payments(amount_idr,reference,verified_at), invitations(id,slug,title,status,expires_at)")
    .eq("id", id).maybeSingle();

  if (error) throw new Error("Gagal memuat detail pesanan.");
  return data;
}

export async function getCheckoutAccount() {
  await requireCheckoutAdmin();
  const { data, error } = await (await createSupabaseServerClient())
    .from("checkout_payment_account").select("bank, account_number, account_holder, is_active").eq("id", true).maybeSingle();

  if (error) throw new Error("Gagal memuat pengaturan rekening.");
  return data;
}

export async function getCheckoutPortalApproval(customerId: string) {
  await requireCheckoutAdmin();
  const { data, error } = await (await createSupabaseServerClient())
    .from("checkout_customers")
    .select("portal_approved_at, portal_claimed_at, owner_user_id")
    .eq("id", customerId)
    .maybeSingle();
  if (error) throw new Error("Gagal memuat status akses portal.");
  return data;
}
