import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { ORDER_STAGES, type OrderStage } from "@/lib/marketing/order-stage";
import { formatRupiah } from "@/lib/marketing/price";
import { cn } from "@/lib/utils";
import type { getCheckoutSummary } from "@/server/checkout/orders";

const number = new Intl.NumberFormat("id-ID");

export function DashboardOrders({ summary }: { summary: Awaited<ReturnType<typeof getCheckoutSummary>> }) {
  const stages: { stage: OrderStage; count: number }[] = [
    { stage: "payment", count: summary.awaiting_payment },
    { stage: "ready", count: summary.ready_orders },
    { stage: "draft", count: summary.draft_invitations },
    { stage: "published", count: summary.published_invitations },
    { stage: "closed", count: summary.closed_invitations },
  ];

  return (
    <section aria-labelledby="checkout-dashboard" className="min-w-0 rounded-xl border bg-card">
      <div className="space-y-3 border-b px-4 pt-4 pb-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 id="checkout-dashboard" className="text-base font-semibold">Antrean pesanan</h2>
          <Link href="/admin/orders" className="inline-flex min-h-11 items-center text-sm font-medium underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring">
            Semua ({number.format(summary.total_orders)})
          </Link>
        </div>
        <dl className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-lg bg-secondary px-3 py-2.5">
          <dt className="text-sm text-secondary-foreground">Transfer terverifikasi</dt>
          <dd className="font-semibold tabular-nums">{formatRupiah(summary.verified_total_idr)}</dd>
        </dl>
      </div>
      <ul className="divide-y px-2 py-1">
        {stages.map(({ stage, count }) => (
          <li key={stage}>
            <Link
              href={`/admin/orders?tahap=${stage}`}
              className="grid min-h-11 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-[-2px]"
            >
              <span className={cn(stage === "payment" && count > 0 && "font-semibold")}>{ORDER_STAGES[stage]}</span>
              <span className={cn(
                "min-w-7 rounded-md px-1.5 py-0.5 text-center font-semibold tabular-nums",
                stage === "payment" && count > 0 ? "bg-[#f6efdc] text-[#6a5220]" : "bg-muted text-foreground",
              )}>{number.format(count)}</span>
              <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
