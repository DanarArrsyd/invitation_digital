import Link from "next/link";

import { Box, boxLink } from "@/components/admin/box";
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
    <Box id="checkout-dashboard" title="Pesanan" action={<Link href="/admin/orders" className={boxLink}>Semua ({number.format(summary.total_orders)})</Link>}>
      <ul className="divide-y divide-border">
        {stages.map(({ stage, count }) => (
          <li key={stage}>
            <Link
              href={`/admin/orders?tahap=${stage}`}
              className="flex min-h-11 items-center justify-between gap-3 px-4 py-1.5 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              {ORDER_STAGES[stage]}
              <span className={cn(
                "min-w-7 rounded-md px-1.5 py-0.5 text-center font-semibold tabular-nums",
                stage === "payment" && count > 0 ? "bg-[#f6efdc] text-[#6a5220]" : "bg-muted",
              )}>{number.format(count)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="flex items-center justify-between gap-3 border-t border-border bg-muted/55 px-4 py-2.5 text-sm">
        <span className="text-muted-foreground">Sudah masuk</span>
        <strong className="font-semibold tabular-nums">{formatRupiah(summary.verified_total_idr)}</strong>
      </p>
    </Box>
  );
}
