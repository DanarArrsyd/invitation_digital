import { SINGLE_OFFER_INQUIRY, SINGLE_OFFER_PRICE } from "@/lib/marketing/single-offer";
import type { OrderMessageValues } from "@/lib/marketing/whatsapp";
import type { SiteSettings } from "@/server/marketing/queries";

import { OrderLink } from "./order-link";
import styles from "./storefront.module.css";

/** Price and WhatsApp within thumb reach on phones; larger screens use the header. */
export function OfferBar({ settings, values }: { settings: SiteSettings; values?: Partial<OrderMessageValues> }) {
  if (!settings.whatsappNumber) return null;
  return (
    <div className={styles.offerBar} data-offer-bar="">
      <p><strong>{SINGLE_OFFER_PRICE}</strong><span>Sekali bayar</span></p>
      <OrderLink settings={settings} message={SINGLE_OFFER_INQUIRY} values={values} className={styles.primaryButton}>
        Tanya via WhatsApp
      </OrderLink>
    </div>
  );
}
