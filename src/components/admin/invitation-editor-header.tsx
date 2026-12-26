import { ExternalLink, Eye } from "lucide-react";
import Link from "next/link";

import { eventCountdownLabel, formatLongEventDate } from "@/components/admin/format";
import { PageHeader } from "@/components/admin/page-header";
import { InvitationStatusBadge } from "@/components/admin/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Which invitation, in what state, and the actions for the whole of it. */
export function InvitationEditorHeader({
  invitationId,
  title,
  status,
  expiresAt,
  eventDate,
  publicLink,
}: {
  invitationId: string;
  title: string;
  status: string;
  expiresAt: string | null;
  eventDate: string | null;
  /** Set only while the invitation is live. */
  publicLink: string | null;
}) {
  const description = [formatLongEventDate(eventDate), eventCountdownLabel(eventDate)].filter(Boolean).join(" · ");
  const size = "h-11 md:h-9";
  return (
    <PageHeader
      title={title}
      description={description || "Tanggal belum diisi"}
      back={{ href: "/admin/invitations", label: "Kembali ke daftar undangan" }}
      actions={
        <>
          <InvitationStatusBadge status={status} expiresAt={expiresAt} className="hidden sm:inline-flex" />
          <Link href={`/admin/invitations/${invitationId}/preview`} target="_blank" className={cn(buttonVariants({ variant: "outline" }), size, "px-3")}>
            <Eye aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Pratinjau</span>
            <span className="sr-only"> (tab baru)</span>
          </Link>
          {publicLink ? (
            <Link href={publicLink} target="_blank" className={cn(buttonVariants(), size)}>
              Buka
              <ExternalLink aria-hidden="true" />
              <span className="sr-only">(tab baru)</span>
            </Link>
          ) : (
            <Link href={`/admin/invitations/${invitationId}/publish`} className={cn(buttonVariants(), size)}>
              {status === "published" ? "Status" : "Terbitkan"}
            </Link>
          )}
        </>
      }
    />
  );
}
