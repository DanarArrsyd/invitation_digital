import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { formatEventDate } from "@/components/admin/format";
import { InvitationStatusBadge } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { DashboardInvitation } from "@/server/invitations/dashboard";

const QUICK_LINKS = [
  { section: "general", label: "Edit" },
  { section: "guests", label: "Tamu" },
  { section: "responses", label: "Respons" },
] as const;

const rowLayout = "@xl:grid-cols-[minmax(0,1fr)_6.4rem_7.4rem_9rem] @xl:items-center @xl:gap-3";
const number = new Intl.NumberFormat("id-ID");

export function RecentInvitations({ invitations }: { invitations: DashboardInvitation[] }) {
  return (
    <section aria-labelledby="recent-heading" className="@container min-w-0 rounded-xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-x-3 border-b px-4 py-2 sm:px-5">
        <h2 id="recent-heading" className="text-base font-semibold">Undangan terakhir diubah</h2>
        <Link href="/admin/invitations" className={cn(buttonVariants({ variant: "ghost" }), "min-h-11 px-2")}>
          Semua undangan
          <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>

      <div aria-hidden="true" className={cn("hidden border-b bg-muted/55 px-5 py-2.5 text-xs font-medium text-muted-foreground @xl:grid", rowLayout)}>
        <span>Undangan</span>
        <span>Status</span>
        <div className="grid grid-cols-3 gap-1 text-center">
          <span>Tamu</span>
          <span>RSVP</span>
          <span>Ucapan</span>
        </div>
        <span className="pl-2">Aksi</span>
      </div>

      <ul className="divide-y">
        {invitations.map((invitation) => {
          const href = `/admin/invitations/${invitation.id}`;
          const stats = [
            { label: "Tamu", value: invitation.guestCount },
            { label: "RSVP", value: invitation.rsvpCount },
            { label: "Ucapan", value: invitation.wishCount },
          ];
          return (
            <li key={invitation.id} className={cn("grid gap-2 px-4 py-3 sm:px-5", rowLayout)}>
              <div className="min-w-0">
                <Link
                  href={`${href}/general`}
                  className="block w-fit max-w-full truncate rounded-sm text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                  title={invitation.title}
                >
                  {invitation.title}
                </Link>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere] @xl:truncate">
                  {formatEventDate(invitation.eventDate)}
                  {invitation.themeName ? ` · ${invitation.themeName}` : ""}
                </p>
              </div>

              <InvitationStatusBadge status={invitation.status} />

              <dl className="flex flex-wrap gap-x-4 gap-y-2 text-sm @xl:grid @xl:grid-cols-3 @xl:gap-x-1 @xl:text-center">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex items-baseline gap-1 @xl:block">
                    <dt className="text-muted-foreground @xl:sr-only">{stat.label}</dt>
                    <dd className="font-medium tabular-nums [overflow-wrap:anywhere]">{number.format(stat.value)}</dd>
                  </div>
                ))}
              </dl>

              <div role="group" aria-label={`Aksi untuk ${invitation.title}`} className="flex flex-wrap @xl:flex-nowrap">
                {QUICK_LINKS.map((link) => (
                  <Link
                    key={link.section}
                    href={`${href}/${link.section}`}
                    className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "min-h-11 px-2 @xl:min-h-9 @xl:px-1.5")}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
