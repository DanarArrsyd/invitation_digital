import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VisibleInvitationVisit } from "@/components/analytics/visible-invitation-visit";
import { getInvitationShareData } from "@/lib/share/invitation-share";
import { getPublicInvitationBySlug } from "@/server/public/invitation-loader";
import "@/themes/theme-fonts";
import { ThemeRenderer } from "@/themes/ThemeRenderer";

import { ExpiredState } from "./ExpiredState";

type PublicInvitationPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ guest?: string }>;
};

/** Invitations hold names, addresses and bank accounts: shared by link, never searchable. */
const PRIVATE_ROBOTS: Metadata["robots"] = { index: false, follow: false };

export async function generateMetadata({
  params,
}: Pick<PublicInvitationPageProps, "params">): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublicInvitationBySlug(slug);

  if (result.kind !== "ok") {
    return {
      title: "Undangan tidak tersedia",
      description: "Undangan digital ini tidak tersedia.",
      robots: PRIVATE_ROBOTS,
    };
  }

  const share = getInvitationShareData(result.invitation);

  return {
    title: share.title,
    description: share.description,
    robots: PRIVATE_ROBOTS,
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: "Temuraya",
      title: share.title,
      description: share.description,
    },
    twitter: {
      card: "summary_large_image",
      title: share.title,
      description: share.description,
    },
  };
}

export default async function PublicInvitationPage({
  params,
  searchParams,
}: PublicInvitationPageProps) {
  const { slug } = await params;
  const { guest: guestToken } = await searchParams;

  const result = await getPublicInvitationBySlug(slug, guestToken);

  if (result.kind === "not_found") {
    notFound();
  }

  if (result.kind === "expired") {
    return <ExpiredState displayName={result.displayName} eventDate={result.eventDate} />;
  }

  return (
    <>
      <VisibleInvitationVisit invitationId={result.invitation.id} />
      <ThemeRenderer invitation={result.invitation} guest={result.guest} />
    </>
  );
}
