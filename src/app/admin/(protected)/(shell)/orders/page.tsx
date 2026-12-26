import Link from "next/link";

import { PageHeader } from "@/components/admin/page-header";
import { buttonVariants } from "@/components/ui/button";
import { isOrderStage, ORDER_STAGES } from "@/lib/marketing/order-stage";
import { cn } from "@/lib/utils";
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
    <div className="flex flex-col gap-4 sm:gap-5">
      <PageHeader
        title="Pesanan"
        actions={<Link href="/admin/orders/account" className={cn(buttonVariants({ variant: "outline" }), "h-11 md:h-9")}>Rekening</Link>}
      />

      <nav aria-label="Tahap pesanan" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {[["", "Semua"], ...Object.entries(ORDER_STAGES)].map(([value, label]) => {
          const selected = value === (stage ?? "");
          return (
            <Link
              key={value}
              href={value ? `/admin/orders?tahap=${value}` : "/admin/orders"}
              aria-current={selected ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-lg border px-3 text-sm md:min-h-9 ${selected ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}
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
