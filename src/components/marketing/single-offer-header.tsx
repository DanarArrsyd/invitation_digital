import Link from "next/link";
import "@fontsource/instrument-serif/400.css";

import { SINGLE_OFFER_INQUIRY } from "@/lib/marketing/single-offer";
import type { SiteSettings } from "@/server/marketing/queries";

import { BrandMark } from "./brand-mark";
import { OrderLink } from "./order-link";
import styles from "./storefront.module.css";

export function SingleOfferHeader({ home = "/", settings }: { home?: string; settings?: SiteSettings }) {
  return (
    <header id="atas" className={styles.header}>
      <div className={styles.wide}>
        <Link href={home} aria-label="Temuraya, beranda" className={styles.homeLink}><BrandMark /></Link>
        <nav aria-label="Navigasi utama">
          <Link href={`${home}#desain`}>Desain</Link>
          <Link className={styles.desktopNav} href={`${home}#cara-pesan`}>Cara pesan</Link>
          <Link href={`${home}#paket`}>Harga</Link>
          <Link className={styles.desktopNav} href={`${home}#faq`}>FAQ</Link>
        </nav>
        {settings ? (
          <OrderLink settings={settings} message={SINGLE_OFFER_INQUIRY} className={`${styles.primaryButton} ${styles.headerOrder}`}>
            Tanya via WhatsApp
          </OrderLink>
        ) : null}
      </div>
    </header>
  );
}
