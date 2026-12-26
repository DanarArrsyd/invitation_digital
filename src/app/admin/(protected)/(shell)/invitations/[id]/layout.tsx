import { notFound } from "next/navigation";

import { EditorFrame } from "@/components/admin/editor-frame";
import { EditorSectionTabs } from "@/components/admin/editor-section-tabs";
import { InvitationEditorHeader } from "@/components/admin/invitation-editor-header";
import { ReadinessList } from "@/components/admin/readiness-list";
import { effectiveInvitationStatus } from "@/lib/invitations/status";
import { buildPublishedInvitationPath } from "@/lib/share/invitation-share";
import { getInvitationDetail } from "@/server/invitations/queries";
import { getInvitationReadiness } from "@/server/invitations/readiness";

/**
 * Header, section tabs and readiness shared by every section of one
 * invitation. The detail query is request-cached, so the section page reuses it.
 */
export default async function InvitationEditLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getInvitationDetail(id);
  if (!detail) notFound();

  const { invitation } = detail;
  const isLive = effectiveInvitationStatus(invitation.status, invitation.expires_at) === "published";
  const readiness = getInvitationReadiness(detail);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <InvitationEditorHeader
        invitationId={id}
        title={invitation.title}
        status={invitation.status}
        expiresAt={invitation.expires_at}
        eventDate={invitation.event_date}
        publicLink={isLive ? buildPublishedInvitationPath({ slug: invitation.slug, publishedAt: invitation.published_at }) : null}
      />
      <EditorSectionTabs
        invitationId={id}
        missing={[...new Set(readiness.filter((item) => !item.done).map((item) => item.section))]}
      />
      <EditorFrame aside={<ReadinessList id="editor-readiness" invitationId={id} items={readiness} />}>{children}</EditorFrame>
    </div>
  );
}
