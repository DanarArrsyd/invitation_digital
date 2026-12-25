import type { Metadata } from "next";
import Link from "next/link";

import storefront from "@/components/marketing/storefront.module.css";
import { nextProgressKey, ORDER_PROGRESS, resolveProgressIndex, SAMPLE_ORDER, simulationHref } from "@/lib/simulation/order-journey";

import { JourneySteps } from "../journey-steps";
import { getSelectedDesign, type DesignSearchParams } from "../selected-design";
import styles from "../simulasi.module.css";

export const metadata: Metadata = { title: "Status pesanan" };

const NEXT_LABELS = ["Cek status lagi", "Simulasikan mulai dikerjakan", "Simulasikan undangan terbit"];

export default async function StatusStepPage({ searchParams }: { searchParams: Promise<DesignSearchParams & { tahap?: string | string[] }> }) {
  const params = await searchParams;
  const design = await getSelectedDesign(params);
  const index = resolveProgressIndex(params.tahap);
  const stage = ORDER_PROGRESS[index];
  const next = nextProgressKey(index);
  return (
    <>
      <JourneySteps current="Terbit" design={design?.slug} />
      <div className={styles.split}>
        <div>
          <h1 className={storefront.title}>{stage.current}</h1>
          <p className={storefront.lead}>{stage.detail}</p>
          <div className={storefront.actions}>
            {next ? (
              <Link href={simulationHref("/status", { desain: design?.slug, tahap: next })} className={storefront.primaryButton}>{NEXT_LABELS[index]}</Link>
            ) : (
              <>
                <Link href={simulationHref("/tamu", { desain: design?.slug })} className={storefront.primaryButton}>Bagikan ke tamu</Link>
                {design?.hasDemo ? (
                  <a href={`/demo/${design.slug}?to=Tamu%20Contoh%20A`} target="_blank" rel="noreferrer" className={styles.quietLink}>
                    Buka undangan<span className="sr-only"> (tab baru)</span>
                  </a>
                ) : null}
              </>
            )}
          </div>
        </div>
        <section className={styles.panel} aria-labelledby="riwayat">
          <h2 id="riwayat">Pesanan {SAMPLE_ORDER.number}</h2>
          <p>{design ? `${design.name}, ` : ""}{SAMPLE_ORDER.event}</p>
          <ol className={styles.progress}>
            {ORDER_PROGRESS.map((item, position) => (
              <li key={item.key} data-state={position < index ? "done" : position === index ? "current" : "next"} aria-current={position === index ? "step" : undefined}>
                <span>{item.label}</span>
                <span>{position < index ? "Selesai" : position === index ? "Sekarang" : "Berikutnya"}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
