import Link from "next/link";

import { isOrderStage, ORDER_STAGES } from "@/lib/marketing/order-stage";
import { formatRupiah } from "@/lib/marketing/price";
import { cn } from "@/lib/utils";
import type { getCheckoutOrders } from "@/server/checkout/orders";

const formatter = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
const rowLayout = "md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_8rem_8rem_10rem]";

export function OrderList({ rows, showCustomer = true }: {
  rows: Awaited<ReturnType<typeof getCheckoutOrders>>["rows"];
  showCustomer?: boolean;
}) {
  if (!rows.length) {
    return <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Belum ada pesanan.</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div aria-hidden="true" className={cn("hidden gap-4 border-b bg-muted/55 px-4 py-2 text-xs font-medium text-muted-foreground md:grid", rowLayout)}>
        <span>{showCustomer ? "Pelanggan" : "Desain"}</span><span>{showCustomer ? "Desain" : null}</span><span>Masuk</span><span>Total</span><span>Tahap</span>
      </div>
      <ul className="divide-y">
        {rows.map((order) => (
          <li key={order.id}>
            <Link
              href={`/admin/orders/${order.id}`}
              className={cn("grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 px-4 py-2.5 text-sm hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", rowLayout)}
            >
              <span className="truncate font-semibold">{showCustomer ? order.customer_name : order.template_name}</span>
              <span className="truncate text-muted-foreground max-md:order-last">{showCustomer ? order.template_name : null}</span>
              <span className="text-muted-foreground max-md:justify-self-end">{formatter.format(new Date(order.created_at))}</span>
              <span className="tabular-nums max-md:order-last max-md:justify-self-end">{formatRupiah(order.price_idr)}</span>
              <span className={cn("w-fit rounded-md px-2 py-0.5 text-xs font-medium max-md:order-last", order.stage === "payment" ? "bg-[#f6efdc] text-[#6a5220]" : "bg-secondary text-secondary-foreground")}>
                {isOrderStage(order.stage) ? ORDER_STAGES[order.stage] : order.stage}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
