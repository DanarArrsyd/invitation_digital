import type { Metadata } from "next";
import Link from "next/link";

import storefront from "@/components/marketing/storefront.module.css";
import { SINGLE_OFFER_PRICE } from "@/lib/marketing/single-offer";
import { PAYMENT_METHODS, resolvePaymentMethod, SAMPLE_ORDER, simulationHref, type PaymentMethod } from "@/lib/simulation/order-journey";

import { JourneySteps } from "../journey-steps";
import { getSelectedDesign, type DesignSearchParams } from "../selected-design";
import styles from "../simulasi.module.css";
import { SampleQr } from "./sample-qr";

export const metadata: Metadata = { title: "Pembayaran" };

export default async function PaymentStepPage({ searchParams }: { searchParams: Promise<DesignSearchParams & { metode?: string | string[] }> }) {
  const params = await searchParams;
  const design = await getSelectedDesign(params);
  const method = resolvePaymentMethod(params.metode);
  return (
    <>
      <JourneySteps current="Bayar" design={design?.slug} />
      <div className={styles.split}>
        <div>
          <h1 className={storefront.title}>Bayar {SINGLE_OFFER_PRICE}</h1>
          <p className={storefront.lead}>Pesanan {SAMPLE_ORDER.number}. QRIS dan virtual account masih rencana pengembangan, jadi langkah ini hanya simulasi.</p>
          <nav aria-label="Metode pembayaran" className={storefront.filters}>
            {(Object.keys(PAYMENT_METHODS) as PaymentMethod[]).map((key) => (
              <Link
                key={key}
                href={simulationHref("/bayar", { desain: design?.slug, metode: key })}
                aria-current={key === method ? "true" : undefined}
                className={storefront.filter}
                scroll={false}
              >
                {PAYMENT_METHODS[key]}
              </Link>
            ))}
          </nav>
        </div>
        <section className={styles.payment} aria-label={`Instruksi ${PAYMENT_METHODS[method]}`}>
          {method === "qris" ? (
            <><SampleQr className={styles.qr} /><p>Pindai dengan aplikasi bank atau dompet digital.</p></>
          ) : (
            <dl className={storefront.checkoutReceipt}>
              <div><dt>Bank</dt><dd>Bank Contoh</dd></div>
              <div><dt>Nomor virtual account</dt><dd>0000 0000 CONTOH</dd></div>
              <div><dt>Total</dt><dd>{SINGLE_OFFER_PRICE}</dd></div>
            </dl>
          )}
          <div className={styles.stack}>
            <Link href={simulationHref("/status", { desain: design?.slug, tahap: "lunas" })} className={storefront.primaryButton}>Simulasikan pembayaran berhasil</Link>
            <Link href={simulationHref("/status", { desain: design?.slug, tahap: "menunggu" })} className={storefront.secondaryButton}>Simulasikan konfirmasi terlambat</Link>
          </div>
        </section>
      </div>
    </>
  );
}
