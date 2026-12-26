import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { PageHeader } from "@/components/admin/page-header";
import { SubmitButton } from "@/components/admin/submit-button";
import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { getCheckoutCustomer, getCheckoutOrders, getCheckoutPortalApproval } from "@/server/checkout/orders";

import { approveCheckoutPortalAction } from "../../actions";
import { OrderList } from "../../order-list";

export default async function CheckoutCustomerPage({ params, searchParams }: {
  params: Promise<{ customerId: string }>;
  searchParams: Promise<{ halaman?: string }>;
}) {
  const id = z.uuid().safeParse((await params).customerId);
  if (!id.success) notFound();
  const customer = await getCheckoutCustomer(id.data);
  if (!customer) notFound();

  const suppliedPage = Number((await searchParams).halaman);
  const page = Number.isSafeInteger(suppliedPage) && suppliedPage > 0 ? Math.min(suppliedPage, 10_000) : 1;
  const [{ rows, hasMore }, portal] = await Promise.all([
    getCheckoutOrders(page, { customerId: customer.id }),
    isCheckoutPortalEnabled() ? getCheckoutPortalApproval(customer.id) : null,
  ]);
  const path = `/admin/orders/customers/${customer.id}`;

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <PageHeader title={customer.full_name} description={customer.email} back={{ href: "/admin/orders", label: "Kembali ke pesanan" }} />
      <p className="text-sm break-all text-muted-foreground md:hidden">{customer.email}</p>
      {portal ? (
        <section aria-labelledby="customer-portal" className="grid gap-3 rounded-xl border bg-card p-4">
          <h2 id="customer-portal" className="font-semibold">Akses portal</h2>
          {portal.owner_user_id ? (
            <p className="text-sm text-muted-foreground">Akun sudah terhubung.</p>
          ) : portal.portal_claimed_at ? (
            <p className="text-sm text-muted-foreground">Akun sudah dihapus. Cek identitas sebelum memulihkan.</p>
          ) : portal.portal_approved_at ? (
            <p className="text-sm text-muted-foreground">Akses aktif. Kode masuk ada di <Link className="underline underline-offset-4" href="/portal/pelanggan">portal pelanggan</Link>.</p>
          ) : (
            <form action={approveCheckoutPortalAction} className="grid gap-3">
              <p className="text-sm text-muted-foreground">Cek transfer dan email sebelum mengaktifkan.</p>
              <input type="hidden" name="customerId" value={customer.id} />
              <SubmitButton className="min-h-11 w-fit">Aktifkan</SubmitButton>
            </form>
          )}
        </section>
      ) : null}
      <section aria-labelledby="customer-orders" className="space-y-3">
        <h2 id="customer-orders" className="text-sm font-semibold">Pesanan</h2>
        <OrderList rows={rows} showCustomer={false} />
        {page > 1 || hasMore ? (
          <nav aria-label="Halaman pesanan pelanggan" className="flex gap-4 text-sm">
            {page > 1 ? <Link className="inline-flex min-h-11 items-center underline" href={`${path}?halaman=${page - 1}`}>Sebelumnya</Link> : null}
            {hasMore && page < 10_000 ? <Link className="inline-flex min-h-11 items-center underline" href={`${path}?halaman=${page + 1}`}>Berikutnya</Link> : null}
          </nav>
        ) : null}
      </section>
    </div>
  );
}
