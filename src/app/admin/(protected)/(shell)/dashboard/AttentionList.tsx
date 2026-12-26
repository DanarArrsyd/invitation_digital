import { CircleCheck } from "lucide-react";
import Link from "next/link";

import { Box } from "@/components/admin/box";
import { daysUntil, eventCountdownLabel, formatDay, formatEventDate } from "@/components/admin/format";
import { InvitationThumb } from "@/components/admin/invitation-thumb";
import { InvitationStatusBadge } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AttentionItem } from "@/server/invitations/dashboard";

const REASONS = {
  expiring: { text: "Hampir berakhir", action: "Cek", section: "publish" },
  draft: { text: "Belum terbit", action: "Lengkapi", section: "publish" },
  no_guests: { text: "Belum ada tamu", action: "Tambah tamu", section: "guests" },
} as const;

const SOON_DAYS = 14;
const rowLayout = "md:grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)_6rem_minmax(0,1.3fr)_7.5rem]";

function deadline({ reason, invitation }: AttentionItem): { date: string; left: string | null; soon: boolean } {
  if (reason === "expiring" && invitation.expiresAt) {
    return { date: formatDay(invitation.expiresAt), left: `${daysUntil(invitation.expiresAt)} hari lagi`, soon: true };
  }
  const left = eventCountdownLabel(invitation.eventDate);
  const days = left?.startsWith("H-") ? Number(left.slice(2)) : left === "Hari H" ? 0 : null;
  return { date: formatEventDate(invitation.eventDate), left, soon: days !== null && days <= SOON_DAYS };
}

export function AttentionList({ items }: { items: AttentionItem[] }) {
  return (
    <Box id="attention-heading" title="Perlu dikerjakan">
      {items.length === 0 ? (
        <p className="flex items-center gap-2.5 px-4 py-5 text-sm text-muted-foreground">
          <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
          Semua beres.
        </p>
      ) : (
        <>
          <div aria-hidden="true" className={cn("hidden gap-4 border-b border-border bg-muted/55 px-4 py-2 text-xs font-medium text-muted-foreground md:grid", rowLayout)}>
            <span>Undangan</span><span>Tenggat</span><span>Status</span><span>Kendala</span><span />
          </div>
          <ul className="divide-y divide-border">
            {items.map((item) => {
              const { invitation } = item;
              const reason = REASONS[item.reason];
              const due = deadline(item);
              const href = `/admin/invitations/${invitation.id}`;
              return (
                <li key={invitation.id} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-4 py-2.5", rowLayout)}>
                  <div className="flex min-w-0 items-center gap-3">
                    <InvitationThumb path={invitation.coverPath} />
                    <div className="min-w-0">
                      <Link href={`${href}/overview`} title={invitation.title} className="block truncate rounded-sm text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                        {invitation.title}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">{invitation.themeName}</p>
                    </div>
                  </div>
                  <InvitationStatusBadge status={invitation.status} className="justify-self-end md:order-1 md:justify-self-start" />
                  <p className="text-sm">
                    {due.date}
                    {due.left ? <span className={cn("ml-2 text-xs text-muted-foreground md:ml-0 md:block", due.soon && "font-semibold text-[#7a4d0c]")}>{due.left}</span> : null}
                  </p>
                  <p className="col-start-1 text-sm text-muted-foreground md:order-2 md:col-start-auto">{reason.text}</p>
                  <Link
                    href={`${href}/${reason.section}`}
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }), "col-start-2 row-span-2 row-start-2 h-11 self-center md:order-3 md:col-start-auto md:row-span-1 md:row-start-auto md:h-8 md:justify-self-end")}
                  >
                    {reason.action}<span className="sr-only"> {invitation.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Box>
  );
}
