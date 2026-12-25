import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import storefront from "@/components/marketing/storefront.module.css";
import { SINGLE_OFFER_PRICE } from "@/lib/marketing/single-offer";
import { simulationHref } from "@/lib/simulation/order-journey";
import { getListedTemplates } from "@/server/marketing/queries";

import { JourneySteps } from "../journey-steps";
import styles from "../simulasi.module.css";

export const metadata: Metadata = { title: "Pilih desain" };

export default async function DesignStepPage() {
  const templates = await getListedTemplates();
  return (
    <>
      <JourneySteps current="Desain" />
      <h1 className={storefront.title}>Pilih desain</h1>
      <p className={storefront.lead}>Semua desain {SINGLE_OFFER_PRICE}. Coba demonya dulu, lalu pilih satu.</p>
      <ul className={styles.designs}>
        {templates.map((template) => (
          <li key={template.id}>
            {template.coverUrl ? (
              <Image src={template.coverUrl} alt="" width={390} height={844} sizes="(max-width: 720px) 45vw, 260px" className={styles.designCover} />
            ) : null}
            <h2>{template.name}</h2>
            <div className={styles.designActions}>
              <Link href={simulationHref("/pesan", { desain: template.slug })} className={storefront.primaryButton}>
                Pilih<span className="sr-only"> {template.name}</span>
              </Link>
              {template.hasDemo ? (
                <a href={`/demo/${template.slug}`} target="_blank" rel="noreferrer" className={styles.quietLink}>
                  Coba demo<span className="sr-only"> {template.name} (tab baru)</span>
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      {templates.length === 0 ? <p className={storefront.empty}>Katalog belum bisa dimuat. Muat ulang halaman ini.</p> : null}
    </>
  );
}
