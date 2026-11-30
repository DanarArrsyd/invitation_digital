import type { Metadata } from "next";

import { EventTypeChips } from "@/components/marketing/event-type-chips";
import { OrderLink } from "@/components/marketing/order-link";
import styles from "@/components/marketing/storefront.module.css";
import { mk } from "@/components/marketing/styles";
import { TemplateCard } from "@/components/marketing/template-card";
import { EVENT_TYPE_LABELS, isEventType } from "@/lib/marketing/event-types";
import { shareMetadata } from "@/lib/marketing/share-metadata";
import { isSingleOfferEnabled, SINGLE_OFFER_INQUIRY, SINGLE_OFFER_PRICE } from "@/lib/marketing/single-offer";
import { getListedTemplates, getSiteSettings } from "@/server/marketing/queries";

export function generateMetadata(): Metadata {
  const description = isSingleOfferEnabled()
    ? `Lihat desain dan demo undangan digital Temuraya. Semua desain standar ${SINGLE_OFFER_PRICE} sekali bayar.`
    : "Semua template undangan digital Temuraya. Lihat demo setiap template sesuai paket sebelum memesan.";
  return {
    title: "Template undangan",
    description,
    ...shareMetadata("Template undangan digital | Temuraya", description),
  };
}

export default async function TemplateCataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ acara?: string }>;
}) {
  const { acara } = await searchParams;
  const singleOffer = isSingleOfferEnabled();
  const [templates, settings] = await Promise.all([getListedTemplates(), getSiteSettings()]);
  const active = isEventType(acara) ? acara : null;
  const available = new Set(templates.flatMap((template) => template.eventTypes));
  const shown = active ? templates.filter((template) => template.eventTypes.includes(active)) : templates;

  return (
    <div className={singleOffer ? `${styles.container} ${styles.catalogue}` : `${mk.container} py-12 sm:py-16`}>
      <h1 className={singleOffer ? styles.title : "text-[clamp(2.1rem,5vw,3.4rem)] leading-[1.04] font-semibold tracking-[-0.045em] text-tr-ink"}>
        {active ? `${singleOffer ? "Desain" : "Template"} ${EVENT_TYPE_LABELS[active].toLowerCase()}` : singleOffer ? "Desain undangan" : "Template undangan"}
      </h1>
      <p className={singleOffer ? styles.lead : `${mk.lead} mt-4`}>
        {singleOffer
          ? `Pilih desain sesuai acaramu. Semua desain standar ${SINGLE_OFFER_PRICE} sekali bayar.`
          : "Buka detail untuk melihat screenshot, fitur tiap paket, dan demo yang bisa dicoba langsung."}
      </p>

      <div className={singleOffer ? undefined : "mt-8"}>
        <EventTypeChips available={available} active={active} includeAll editorial={singleOffer} />
      </div>

      {shown.length > 0 ? (
        <ul className={singleOffer ? styles.designGrid : "mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"}>
          {shown.map((template, index) => (
            <li key={template.id} className={singleOffer ? undefined : "flex"}>
              <TemplateCard template={template} headingLevel="h2" editorial={singleOffer} editorialIndex={index} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={singleOffer ? styles.emptyPanel : "mt-10 rounded-2xl border border-dashed border-tr-line bg-tr-card px-6 py-12 text-center"}>
          <p className="font-medium text-tr-ink">
            {active ? `Template ${EVENT_TYPE_LABELS[active].toLowerCase()} segera hadir.` : "Template sedang kami siapkan."}
          </p>
          <p className="mt-2 text-sm text-tr-muted">Ceritakan acara Anda, kami bantu carikan pilihan terdekat.</p>
          <OrderLink
            settings={settings}
            message={singleOffer ? SINGLE_OFFER_INQUIRY : undefined}
            values={{ acara: active ? EVENT_TYPE_LABELS[active] : undefined }}
            className={`${singleOffer ? styles.primaryButton : mk.buttonPrimary} mt-4`}
          >
            Tanya lewat WhatsApp
          </OrderLink>
        </div>
      )}
    </div>
  );
}
