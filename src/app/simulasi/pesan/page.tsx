import type { Metadata } from "next";
import Link from "next/link";

import storefront from "@/components/marketing/storefront.module.css";
import { SINGLE_OFFER_PRICE } from "@/lib/marketing/single-offer";
import { SAMPLE_ORDER, simulationHref } from "@/lib/simulation/order-journey";

import { JourneySteps } from "../journey-steps";
import { getSelectedDesign, type DesignSearchParams } from "../selected-design";
import styles from "../simulasi.module.css";

export const metadata: Metadata = { title: "Ringkasan pesanan" };

export default async function OrderStepPage({ searchParams }: { searchParams: Promise<DesignSearchParams> }) {
  const design = await getSelectedDesign(await searchParams);
  return (
    <>
      <JourneySteps current="Bayar" design={design?.slug} />
      <div className={styles.narrow}>
        <h1 className={storefront.title}>Ringkasan pesanan</h1>
        <p className={storefront.lead}>Data pemesan sudah diisi dengan contoh.</p>
        <dl className={storefront.checkoutReceipt}>
          <div><dt>Desain</dt><dd>{design?.name ?? "Desain contoh"}</dd></div>
          <div><dt>Acara</dt><dd>{SAMPLE_ORDER.event}</dd></div>
          <div><dt>Nama</dt><dd>{SAMPLE_ORDER.customer}</dd></div>
          <div><dt>Email</dt><dd>{SAMPLE_ORDER.email}</dd></div>
          <div><dt>Total</dt><dd>{SINGLE_OFFER_PRICE}, sekali bayar</dd></div>
        </dl>
        <div className={storefront.actions}>
          <Link href={simulationHref("/bayar", { desain: design?.slug })} className={storefront.primaryButton}>Lanjut bayar</Link>
          <Link href={simulationHref("/desain", {})} className={styles.quietLink}>Ganti desain</Link>
        </div>
      </div>
    </>
  );
}
