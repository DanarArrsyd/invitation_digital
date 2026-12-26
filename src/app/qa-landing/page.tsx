import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SingleOfferHeader } from "@/components/marketing/single-offer-header";
import { SingleOfferLanding } from "@/components/marketing/single-offer-landing";
import type { MarketingTemplate } from "@/server/marketing/queries";

export const metadata: Metadata = {
  title: "Pratinjau landing | Temuraya",
  robots: { index: false, follow: false },
};

const templates: MarketingTemplate[] = [
  ["nusantara-ivory", "Nusantara Ivory", "Palet gading dengan detail melati."],
  ["janji-kota", "Janji Kota", "Tata letak editorial yang tegas."],
  ["benang-sriwijaya", "Benang Sriwijaya", "Motif songket dengan aksen keemasan."],
].map(([slug, name, tagline]) => ({
  id: slug,
  slug,
  name,
  tagline,
  coverUrl: `/demo/${slug}/screen-1.jpg`,
  description: null,
  eventTypes: ["wedding"],
  screenshotUrls: [],
  hasDemo: true,
}));

export default function LandingPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <>
      <SingleOfferHeader home="/qa-landing" />
      <main><SingleOfferLanding templates={templates} preview /></main>
    </>
  );
}
