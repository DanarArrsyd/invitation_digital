import "server-only";

import { getPublishReadiness, type ReadinessItem } from "@/lib/invitations/readiness";
import type { PackageKey } from "@/lib/packages/entitlements";
import { resolveInvitationFeatures } from "@/server/public/normalize";

import type { InvitationDetail } from "./queries";

/** The publish checklist for one loaded invitation. */
export function getInvitationReadiness(detail: InvitationDetail): ReadinessItem[] {
  const { invitation } = detail;
  return getPublishReadiness({
    features: resolveInvitationFeatures(invitation.package_key as PackageKey, invitation.settings),
    peopleCount: detail.people.length,
    eventCount: detail.events.length,
    hasCoverImage: Boolean(invitation.cover_image_path),
    hasMusic: Boolean(invitation.music_path),
    galleryCount: detail.gallery.length,
    giftCount: detail.gifts.length,
    storyCount: detail.stories.length,
    guestCount: detail.guests.length,
  });
}
