import { ExternalLink, Eye } from "lucide-react";
import Link from "next/link";

import { eventCountdownLabel, formatEventDate } from "@/components/admin/format";
import { InvitationThumb } from "@/components/admin/invitation-thumb";
import { InvitationStatusBadge } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { effectiveInvitationStatus } from "@/lib/invitations/status";
import { isSingleOfferEnabled } from "@/lib/marketing/single-offer";
import { PACKAGE_DEFINITIONS, type PackageKey } from "@/lib/packages/entitlements";
import { buildPublishedInvitationPath } from "@/lib/share/invitation-share";
import { cn } from "@/lib/utils";
import type { InvitationListItem } from "@/server/invitations/queries";

/** Column template shared by the list header and every row (lg and up). */
export const INVITATION_LIST_COLUMNS =
  "lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.4fr)_7rem_minmax(0,1.2fr)_5rem_9.5rem]";

const iconAction =
  "relative z-10 flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

/** One invitation in the list. The row opens its overview; the actions sit above that link. */
export function InvitationListRow({ invitation }: { invitation: InvitationListItem }) {
  const isLive = effectiveInvitationStatus(invitation.status, invitation.expires_at) === "published";
  const guests = invitation.guests[0]?.count ?? 0;
  const rsvps = invitation.rsvps[0]?.count ?? 0;
  const wishes = invitation.wishes[0]?.count ?? 0;
  const countdown = eventCountdownLabel(invitation.event_date);
  const soon = countdown === "Hari H" || (countdown?.startsWith("H-") && Number(countdown.slice(2)) <= 14);
  const packageLabel = isSingleOfferEnabled() ? null : PACKAGE_DEFINITIONS[invitation.package_key as PackageKey]?.label;
  const rsvpShare = guests > 0 ? Math.min(100, Math.round((rsvps / guests) * 100)) : 0;
  const base = `/admin/invitations/${invitation.id}`;

  return (
    <li
      className={cn(
        "relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-b border-border px-4 py-2.5 text-sm last:border-b-0 hover:bg-muted/40",
        INVITATION_LIST_COLUMNS,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <InvitationThumb path={invitation.cover_image_path ?? invitation.gallery_items[0]?.image_path ?? null} />
        <div className="min-w-0">
          <Link
            href={`${base}/overview`}
            className="block truncate font-semibold after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
            title={invitation.title}
          >
            {invitation.title}
          </Link>
          <p className="truncate text-xs text-muted-foreground">{[invitation.theme?.name, packageLabel].filter(Boolean).join(" · ")}</p>
        </div>
      </div>

      <InvitationStatusBadge status={invitation.status} expiresAt={invitation.expires_at} className="justify-self-end lg:order-1 lg:justify-self-start" />

      <p className="min-w-0 truncate">
        {formatEventDate(invitation.event_date)}
        {countdown ? <span className={cn("ml-2 text-xs text-muted-foreground", soon && "font-semibold text-[#7a4d0c]")}>{countdown}</span> : null}
      </p>

      <div className="flex items-center gap-2 justify-self-end lg:order-2 lg:justify-self-stretch">
        <span className="tabular-nums"><span className="text-xs text-muted-foreground lg:sr-only">RSVP </span>{rsvps}/{guests}</span>
        <span aria-hidden="true" className="hidden h-1.5 max-w-24 flex-1 overflow-hidden rounded-full bg-muted lg:block">
          <span className="block h-full bg-[var(--tr-sage)]" style={{ width: `${rsvpShare}%` }} />
        </span>
      </div>

      <p className="hidden tabular-nums lg:order-3 lg:block">{wishes}<span className="sr-only"> ucapan</span></p>

      <div className="hidden items-center justify-end gap-1 lg:order-4 lg:flex">
        <Link href={`${base}/preview`} target="_blank" className={iconAction} title="Pratinjau">
          <Eye aria-hidden="true" className="size-4" />
          <span className="sr-only">Pratinjau {invitation.title} (tab baru)</span>
        </Link>
        {isLive ? (
          <Link
            href={buildPublishedInvitationPath({ slug: invitation.slug, publishedAt: invitation.published_at })}
            target="_blank"
            className={iconAction}
            title="Buka"
          >
            <ExternalLink aria-hidden="true" className="size-4" />
            <span className="sr-only">Buka {invitation.title} (tab baru)</span>
          </Link>
        ) : null}
        <Link href={`${base}/general`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "relative z-10")}>
          Edit<span className="sr-only"> {invitation.title}</span>
        </Link>
      </div>
    </li>
  );
}
