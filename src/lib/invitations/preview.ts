import type { PublicInvitation } from "@/types/invitation";

export function asReadOnlyInvitationPreview(invitation: PublicInvitation): PublicInvitation {
  return {
    ...invitation,
    id: `preview-${invitation.id}`,
    features: { ...invitation.features, rsvp: false, wishes: false },
  };
}
