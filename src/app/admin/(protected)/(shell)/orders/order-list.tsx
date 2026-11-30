import Link from "next/link";

import { isOrderStage, ORDER_STAGES } from "@/lib/marketing/order-stage";
import { formatRupiah } from "@/lib/marketing/price";
import type { getCheckoutOrders } from "@/server/checkout/orders";

const formatter = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });

export function OrderList({ rows, showCustomer = true }: {
  rows: Awaited<ReturnType<typeof getCheckoutOrders>>["rows"];
  showCustomer?: boolean;
}) {
  if (!rows.length) {
    return <p className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">Belum ada pesanan di halaman ini.</p>;
  }

  return (
    <ul className="divide-y rounded-xl border bg-card">
      {rows.map((order) => (
        <li key={order.id}>
          <Link href={`/admin/orders/${order.id}`} className="grid gap-1 px-4 py-4 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
            <span className="min-w-0">
              <span className="block break-words font-medium">{showCustomer ? order.customer_name : order.template_name}</span>
              <span className="text-sm text-muted-foreground">
                {showCustomer ? `${order.template_name} · ` : ""}{formatter.format(new Date(order.created_at))}
              </span>
            </span>
            <span className="text-sm sm:text-right">
              <span className="font-medium">{formatRupiah(order.price_idr)}</span>
              {isOrderStage(order.stage) ? <span className="block text-muted-foreground">{ORDER_STAGES[order.stage]}</span> : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
