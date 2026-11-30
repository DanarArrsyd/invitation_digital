import type { Metadata } from "next";

import { isCheckoutEnabled } from "@/lib/marketing/single-offer";
import { cn } from "@/lib/utils";
import { getCheckoutSummary } from "@/server/checkout/orders";
import { getDashboardSummary } from "@/server/invitations/dashboard";

import { AttentionList } from "./AttentionList";
import { DashboardOrders } from "./DashboardOrders";
import { DashboardOverview } from "./DashboardOverview";
import { GettingStarted } from "./GettingStarted";
import { RecentInvitations } from "./RecentInvitations";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function AdminDashboardPage() {
  const [{ counts, totals, recent, attention }, checkout] = await Promise.all([
    getDashboardSummary(),
    isCheckoutEnabled() ? getCheckoutSummary() : null,
  ]);
  const showWorkQueue = checkout || counts.total > 0;

  return (
    <div className="space-y-6">
      <DashboardOverview counts={counts} totals={totals} />

      <div className={cn(
        "grid items-start gap-5",
        showWorkQueue && "xl:grid-cols-[minmax(17rem,0.95fr)_minmax(0,2fr)]",
      )}>
        {showWorkQueue ? (
          <div className="grid min-w-0 gap-5">
            {checkout ? <DashboardOrders summary={checkout} /> : null}
            {counts.total > 0 ? <AttentionList items={attention} /> : null}
          </div>
        ) : null}
        {counts.total > 0 ? <RecentInvitations invitations={recent} /> : <GettingStarted />}
      </div>
    </div>
  );
}
