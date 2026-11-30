import Link from "next/link";

import { PageHeader } from "@/components/admin/page-header";
import { isOrderStage, ORDER_STAGES } from "@/lib/marketing/order-stage";
import { getCheckoutOrders } from "@/server/checkout/orders";

import { OrderList } from "./order-list";

export default async function CheckoutOrdersPage({ searchParams }: {
  searchParams: Promise<{ halaman?: string; tahap?: string }>;
}) {
  const params = await searchParams;
  const suppliedPage = Number(params.halaman);
  const page = Number.isSafeInteger(suppliedPage) && suppliedPage > 0 ? Math.min(suppliedPage, 10_000) : 1;
  const stage = isOrderStage(params.tahap) ? params.tahap : undefined;
  const { rows, hasMore } = await getCheckoutOrders(page, { stage });

  function orderUrl(nextPage: number) {
    const query = new URLSearchParams({ halaman: String(nextPage) });
    if (stage) query.set("tahap", stage);
    return `/admin/orders?${query}`;
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Pesanan"
        description="Verifikasi transfer dan lanjutkan pengerjaan undangan dari pesanan."
        actions={<Link href="/admin/orders/account" className="inline-flex min-h-11 items-center rounded-lg border bg-card px-4 text-sm font-medium hover:bg-muted">Atur rekening</Link>}
      />

      <nav aria-label="Tahap pesanan" className="flex flex-wrap gap-2">
        {[["", "Semua"], ...Object.entries(ORDER_STAGES)].map(([value, label]) => {
          const selected = value === (stage ?? "");
          return (
            <Link
              key={value}
              href={value ? `/admin/orders?tahap=${value}` : "/admin/orders"}
              aria-current={selected ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-sm ${selected ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <OrderList rows={rows} />
      {page > 1 || hasMore ? (
        <nav aria-label="Halaman pesanan" className="flex flex-wrap gap-4 text-sm">
          {page > 1 ? <Link className="inline-flex min-h-11 items-center underline" href={orderUrl(page - 1)}>Sebelumnya</Link> : null}
          {hasMore && page < 10_000 ? <Link className="inline-flex min-h-11 items-center underline" href={orderUrl(page + 1)}>Berikutnya</Link> : null}
        </nav>
      ) : null}
    </div>
  );
}
