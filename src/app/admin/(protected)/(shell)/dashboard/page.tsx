import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/admin/page-header";
import { StatStrip } from "@/components/admin/stat-strip";
import { buttonVariants } from "@/components/ui/button";
import { isCheckoutEnabled } from "@/lib/marketing/single-offer";
import { cn } from "@/lib/utils";
import { getCheckoutSummary } from "@/server/checkout/orders";
import { getDashboardSummary } from "@/server/invitations/dashboard";

import { AttentionList } from "./AttentionList";
import { DashboardOrders } from "./DashboardOrders";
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
  const hasInvitations = counts.total > 0;

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <PageHeader
        title="Dashboard"
        description={hasInvitations ? `${counts.total} undangan` : undefined}
        actions={
          <Link href="/admin/invitations/new" className={cn(buttonVariants(), "h-11 md:h-9")}>
            <Plus aria-hidden="true" />
            Undangan baru
          </Link>
        }
      />
      <div className={cn("grid items-start gap-4 sm:gap-5", checkout && "xl:grid-cols-[minmax(0,1fr)_18rem]")}>
        {hasInvitations ? <AttentionList items={attention} /> : <GettingStarted />}
        {checkout ? <DashboardOrders summary={checkout} /> : null}
      </div>
      {hasInvitations ? (
        <>
          <StatStrip
            label="Ringkasan semua undangan"
            stats={[
              { label: "Terbit", value: counts.published },
              { label: "Draf", value: counts.draft },
              { label: "RSVP masuk", value: totals.rsvps },
              { label: "Ucapan", value: totals.wishes },
            ]}
          />
          <RecentInvitations invitations={recent} />
        </>
      ) : null}
    </div>
  );
}
