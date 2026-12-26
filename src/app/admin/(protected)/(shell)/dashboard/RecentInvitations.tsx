import Link from "next/link";

import { Box, boxLink } from "@/components/admin/box";
import { formatEventDate } from "@/components/admin/format";
import { InvitationThumb } from "@/components/admin/invitation-thumb";
import { InvitationStatusBadge } from "@/components/admin/status-badge";
import { cn } from "@/lib/utils";
import type { DashboardInvitation } from "@/server/invitations/dashboard";

const rowLayout = "md:grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)_6rem_minmax(0,1fr)_minmax(0,1fr)_5rem]";
const number = new Intl.NumberFormat("id-ID");

export function RecentInvitations({ invitations }: { invitations: DashboardInvitation[] }) {
  return (
    <Box id="recent-heading" title="Terakhir diubah" action={<Link href="/admin/invitations" className={boxLink}>Lihat semua</Link>}>
      <div aria-hidden="true" className={cn("hidden gap-4 border-b border-border bg-muted/55 px-4 py-2 text-xs font-medium text-muted-foreground md:grid", rowLayout)}>
        <span>Undangan</span><span>Acara</span><span>Status</span><span>RSVP</span><span>Ucapan</span><span />
      </div>
      <ul className="divide-y divide-border">
        {invitations.map((invitation) => {
          const href = `/admin/invitations/${invitation.id}`;
          return (
            <li key={invitation.id} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-2.5 text-sm", rowLayout)}>
              <div className="flex min-w-0 items-center gap-3">
                <InvitationThumb path={invitation.coverPath} />
                <div className="min-w-0">
                  <Link href={`${href}/overview`} title={invitation.title} className="block truncate rounded-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                    {invitation.title}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">{invitation.themeName}</p>
                </div>
              </div>
              <InvitationStatusBadge status={invitation.status} className="justify-self-end md:order-1 md:justify-self-start" />
              <p>{formatEventDate(invitation.eventDate)}</p>
              <p className="tabular-nums md:order-2"><span className="text-muted-foreground md:sr-only">RSVP </span>{number.format(invitation.rsvpCount)}<span className="text-muted-foreground"> / {number.format(invitation.guestCount)} tamu</span></p>
              <p className="hidden tabular-nums md:order-3 md:block">{number.format(invitation.wishCount)}<span className="sr-only"> ucapan</span></p>
              <Link href={`${href}/general`} className={cn(boxLink, "hidden justify-self-end md:order-4 md:inline-flex")}>
                Edit<span className="sr-only"> {invitation.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Box>
  );
}
