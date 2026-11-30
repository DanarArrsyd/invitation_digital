import { Plus } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { DashboardSummary } from "@/server/invitations/dashboard";

const number = new Intl.NumberFormat("id-ID");

export function DashboardOverview({
  counts,
  totals,
}: Pick<DashboardSummary, "counts" | "totals">) {
  const metrics = [
    { label: "Undangan terbit", value: counts.published },
    { label: "Draf undangan", value: counts.draft },
    { label: "RSVP masuk", value: totals.rsvps },
    { label: "Ucapan masuk", value: totals.wishes },
  ];

  return (
    <header className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {number.format(counts.total)} undangan dikelola
          </p>
        </div>
        <Link href="/admin/invitations/new" className={cn(buttonVariants({ size: "lg" }), "min-h-11")}>
          <Plus aria-hidden="true" />
          Undangan baru
        </Link>
      </div>

      <dl className="grid grid-cols-2 overflow-hidden rounded-xl border bg-card sm:grid-cols-4">
        {metrics.map((metric, index) => (
          <div
            key={metric.label}
            className={cn(
              "flex min-w-0 flex-col gap-1.5 px-4 py-3.5 sm:px-5",
              index % 2 === 1 && "border-l",
              index >= 2 && "border-t sm:border-t-0",
              index === 2 && "sm:border-l",
            )}
          >
            <dt className="text-sm text-muted-foreground">{metric.label}</dt>
            <dd className="text-2xl font-semibold tracking-tight tabular-nums break-words sm:text-3xl">
              {number.format(metric.value)}
            </dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
