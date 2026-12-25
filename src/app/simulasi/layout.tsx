import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";

import { BrandMark } from "@/components/marketing/brand-mark";
import storefront from "@/components/marketing/storefront.module.css";
import { SIMULATION_PATH } from "@/lib/simulation/order-journey";

import styles from "./simulasi.module.css";

export const metadata: Metadata = {
  title: { default: "Simulasi pemesanan | Temuraya", template: "%s | Simulasi Temuraya" },
  description: "Contoh alur pemesanan undangan digital Temuraya dengan data simulasi.",
  robots: { index: false, follow: false },
};

export default function SimulationLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={storefront.shell}>
      <a href="#konten" className="sr-only z-50 rounded-lg bg-tr-forest px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Langsung ke konten
      </a>
      <header className={styles.header}>
        <div className={`${storefront.container} ${styles.headerInner}`}>
          <Link href={SIMULATION_PATH} aria-label="Mulai ulang simulasi" className={storefront.homeLink}><BrandMark /></Link>
          <p className={styles.notice}>Simulasi. Semua data contoh, tidak ada pembayaran asli.</p>
        </div>
      </header>
      <main id="konten" className={`${storefront.container} ${styles.main}`}>{children}</main>
    </div>
  );
}
