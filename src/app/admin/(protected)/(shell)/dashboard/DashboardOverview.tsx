import { CalendarCheck, FilePenLine, MailCheck, MessageSquareHeart, Plus } from "lucide-react";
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
    { label: "Undangan terbit", value: counts.published, icon: CalendarCheck },
    { label: "Draf undangan", value: counts.draft, icon: FilePenLine },
    { label: "RSVP masuk", value: totals.rsvps, icon: MailCheck },
    { label: "Ucapan masuk", value: totals.wishes, icon: MessageSquareHeart },
  ];

  return (
    <header className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.28fr)]">
      <div className="grid content-between gap-6 rounded-2xl border border-tr-forest-soft bg-tr-forest p-5 text-tr-paper sm:p-6">
        <div>
          <h1 className="admin-display text-[clamp(2.6rem,4vw,3.75rem)] leading-[0.98]">Dashboard</h1>
          <p className="mt-2 text-sm leading-6 text-tr-paper/75">
            {number.format(counts.total)} undangan dikelola
          </p>
        </div>
        <Link href="/admin/invitations/new" className={cn(buttonVariants({ size: "lg", variant: "secondary" }), "min-h-11 w-fit")}>
          <Plus aria-hidden="true" />
          Undangan baru
        </Link>
      </div>

      <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border bg-card">
        {metrics.map(({ label, value, icon: Icon }, index) => (
          <div
            key={label}
            className={cn(
              "grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1 px-3.5 py-3.5 sm:px-4",
              index % 2 === 1 && "border-l",
              index >= 2 && "border-t",
            )}
          >
            <dt className="min-w-0 text-sm text-muted-foreground">{label}</dt>
            <dd className="col-start-1 text-2xl font-semibold tracking-tight tabular-nums wrap-break-word sm:text-3xl">
              {number.format(value)}
            </dd>
            <Icon aria-hidden="true" className="col-start-2 row-start-1 size-4 shrink-0 text-tr-sage" />
          </div>
        ))}
      </dl>
    </header>
  );
}
