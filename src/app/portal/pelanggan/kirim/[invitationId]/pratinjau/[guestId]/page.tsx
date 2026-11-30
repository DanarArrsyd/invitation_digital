import { notFound } from "next/navigation";
import { z } from "zod";

import { asReadOnlyInvitationPreview } from "@/lib/invitations/preview";
import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPublicInvitationBySlug } from "@/server/public/invitation-loader";
import "@/themes/theme-fonts";
import { ThemeRenderer } from "@/themes/ThemeRenderer";

export default async function DistributionPreview({ params }: {
  params: Promise<{ invitationId: string; guestId: string }>;
}) {
  if (!isCheckoutPortalEnabled()) notFound();
  const ids = z.object({ invitationId: z.uuid(), guestId: z.uuid() }).safeParse(await params);
  if (!ids.success) notFound();

  const { invitationId, guestId } = ids.data;
  const client = await createSupabaseServerClient();
  const { data, error } = await client.rpc("get_checkout_distribution_preview", {
    p_invitation_id: invitationId, p_guest_id: guestId,
  }).maybeSingle();
  if (error || !data) notFound();
  const result = await getPublicInvitationBySlug(data.slug, data.token);
  if (result.kind !== "ok" || result.invitation.id !== invitationId || result.guest?.id !== guestId) notFound();

  return (
    <div>
      <div className="sticky top-0 z-[60] bg-primary px-4 py-2 text-center text-sm text-primary-foreground">
        Pratinjau undangan tamu. Form respons dinonaktifkan.
      </div>
      <ThemeRenderer guest={{ ...result.guest, token: "" }} invitation={asReadOnlyInvitationPreview(result.invitation)} />
    </div>
  );
}
