import Link from "next/link";

import { PhoneMockup } from "@/components/marketing/phone-mockup";
import storefront from "@/components/marketing/storefront.module.css";
import { SINGLE_OFFER_PRICE } from "@/lib/marketing/single-offer";
import { simulationHref } from "@/lib/simulation/order-journey";

import { JourneySteps } from "./journey-steps";
import styles from "./simulasi.module.css";

export default function AdStepPage() {
  return (
    <>
      <JourneySteps current="Iklan" />
      <div className={styles.split}>
        <div>
          <h1 className={storefront.title}>Fatsaid melihat iklan Temuraya di Instagram</h1>
          <p className={storefront.lead}>
            Ia menikah empat bulan lagi dan harus mengundang 300 tamu. Ketuk tombol di iklan untuk mengikuti perjalanannya sampai undangan terkirim.
          </p>
        </div>
        <article className={styles.ad} aria-label="Contoh iklan">
          <p className={styles.adHeader}><strong>Temuraya</strong> Contoh iklan</p>
          <div className={styles.adImage}>
            <PhoneMockup src="/demo/nusantara-ivory/screen-1.jpg" alt="Undangan Nusantara Ivory di layar HP" className={styles.adPhone} priority />
          </div>
          <div className={styles.adCopy}>
            <p>Bagikan undangan. Pantau siapa yang hadir.</p>
            <p><strong>{SINGLE_OFFER_PRICE}</strong> sekali bayar</p>
            <Link href={simulationHref("/desain", {})} className={storefront.primaryButton}>Lihat pilihan desain</Link>
          </div>
        </article>
      </div>
    </>
  );
}
