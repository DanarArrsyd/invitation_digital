import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OrderLink } from "@/components/marketing/order-link";
import styles from "@/components/marketing/storefront.module.css";
import { isCheckoutEnabled, SINGLE_OFFER_INQUIRY } from "@/lib/marketing/single-offer";
import { getCheckoutAvailability } from "@/server/checkout/orders";
import { isCheckoutPilotEnabled } from "@/server/checkout/pilot-access";
import { getListedTemplate, getSiteSettings } from "@/server/marketing/queries";

import { CheckoutForm } from "./checkout-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pesan undangan", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function CheckoutPage({ params }: { params: Promise<{ themeSlug: string }> }) {
  if (!isCheckoutEnabled()) notFound();
  const { themeSlug } = await params;
  const [template, settings, checkoutAvailable] = await Promise.all([
    getListedTemplate(themeSlug), getSiteSettings(), getCheckoutAvailability(),
  ]);
  if (!template) notFound();
  const canOrder = checkoutAvailable && template.eventTypes.length > 0
    && Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY);

  return (
    <div className={`${styles.container} ${styles.catalogue}`}>
      <Link href={`/template/${template.slug}`} className={styles.breadcrumb}>Kembali ke detail desain</Link>
      <h1 className={styles.title}>Pesan {template.name}</h1>
      {canOrder ? (
        <CheckoutForm
          themeSlug={template.slug}
          submissionId={randomUUID()}
          eventTypes={template.eventTypes}
          whatsappNumber={settings.whatsappNumber}
          requiresPilotCode={isCheckoutPilotEnabled()}
        />
      ) : (
        <p className={styles.lead}>Pemesanan lewat transfer sedang tidak tersedia.</p>
      )}
      <OrderLink className={`${styles.secondaryButton} mt-4`} settings={settings} message={SINGLE_OFFER_INQUIRY} values={{ template: template.name }}>
        Hubungi Temuraya
      </OrderLink>
    </div>
  );
}
