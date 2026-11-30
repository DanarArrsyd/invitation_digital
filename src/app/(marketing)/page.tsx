import type { Metadata } from "next";
import { SingleOfferLanding } from "@/components/marketing/single-offer-landing";
import { shareMetadata } from "@/lib/marketing/share-metadata";
import { isSingleOfferEnabled, SINGLE_OFFER_PRICE } from "@/lib/marketing/single-offer";
import {
  ClosingSection,
  EventTypesBand,
  FaqSection,
  FeaturesSection,
  HeroSection,
  HowToOrderSection,
  PackagesSection,
  ShowcaseSection,
} from "@/components/marketing/landing-sections";
import { getListedTemplates, getPackageOffers, getSiteSettings } from "@/server/marketing/queries";

export const revalidate = 600;

export function generateMetadata(): Metadata {
  if (!isSingleOfferEnabled()) return {};
  const title = "Temuraya | Undangan digital untuk setiap perayaan";
  const description = `Undangan digital ${SINGLE_OFFER_PRICE} sekali bayar. Pilih desain, bagikan link personal, dan terima RSVP dari tamu.`;
  return { description, ...shareMetadata(title, description) };
}

export default async function LandingPage() {
  const singleOffer = isSingleOfferEnabled();
  const [templates, settings, offers] = await Promise.all([
    getListedTemplates(),
    getSiteSettings(),
    singleOffer ? [] : getPackageOffers(),
  ]);
  if (singleOffer) return <SingleOfferLanding templates={templates} settings={settings} />;

  const available = new Set(templates.flatMap((template) => template.eventTypes));

  return (
    <>
      <HeroSection templates={templates} />
      <EventTypesBand available={available} />
      <ShowcaseSection templates={templates} />
      <HowToOrderSection />
      <FeaturesSection spotlight={templates[0] ?? null} />
      <PackagesSection offers={offers} settings={settings} />
      <FaqSection templates={templates} />
      <ClosingSection settings={settings} />
    </>
  );
}
