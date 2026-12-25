import type { Metadata } from "next";
import Link from "next/link";

import storefront from "@/components/marketing/storefront.module.css";
import { GUEST_STATUS, GUEST_TOTALS, resolveGuestFilter, SAMPLE_GUESTS, SAMPLE_ORDER, simulationHref, type GuestStatus } from "@/lib/simulation/order-journey";

import { JourneySteps } from "../journey-steps";
import type { DesignSearchParams } from "../selected-design";
import styles from "../simulasi.module.css";

export const metadata: Metadata = { title: "Pantau tamu" };

const statuses = Object.keys(GUEST_STATUS) as GuestStatus[];
const total = statuses.reduce((sum, status) => sum + GUEST_TOTALS[status], 0);

export default async function GuestStepPage({ searchParams }: { searchParams: Promise<DesignSearchParams & { status?: string | string[] }> }) {
  const params = await searchParams;
  const design = typeof params.desain === "string" ? params.desain : undefined;
  const filter = resolveGuestFilter(params.status);
  const guests = SAMPLE_GUESTS.filter((guest) => !filter || guest.status === filter);
  return (
    <>
      <JourneySteps current="Pantau" design={design} />
      <h1 className={storefront.title}>{GUEST_TOTALS.hadir} tamu akan hadir</h1>
      <p className={storefront.lead}>{SAMPLE_ORDER.event}. Dari {total} undangan, {total - GUEST_TOTALS.belum} sudah menjawab. Angka ini yang dipakai untuk memesan katering.</p>
      <nav aria-label="Saring tamu" className={storefront.filters}>
        <Link href={simulationHref("/tamu", { desain: design })} aria-current={filter ? undefined : "true"} className={storefront.filter} scroll={false}>Semua {total}</Link>
        {statuses.map((status) => (
          <Link key={status} href={simulationHref("/tamu", { desain: design, status })} aria-current={filter === status ? "true" : undefined} className={storefront.filter} scroll={false}>
            {GUEST_STATUS[status]} {GUEST_TOTALS[status]}
          </Link>
        ))}
      </nav>
      <div className={styles.split}>
        <section aria-label="Daftar tamu">
          <ul className={styles.guests}>
            {guests.map((guest) => (
              <li key={guest.name}>
                <span><strong>{guest.name}</strong>{guest.group}</span>
                <span className={styles.badge} data-status={guest.status}>{GUEST_STATUS[guest.status]}</span>
              </li>
            ))}
          </ul>
          <p className={styles.caption}>Menampilkan {guests.length} tamu contoh.</p>
        </section>
        <section className={styles.panel} aria-labelledby="pesan-wa">
          <h2 id="pesan-wa">Pesan WhatsApp untuk tamu</h2>
          <p className={styles.message}>
            Yth. Tamu Contoh D,<br />kami mengundang Anda ke {SAMPLE_ORDER.event}. Buka undangan dan konfirmasi kehadiran lewat link pribadi Anda.
          </p>
          <p className={styles.caption}>Di aplikasi asli, tombol kirim membuka WhatsApp dengan pesan ini. Setiap tamu punya link sendiri.</p>
          <div className={storefront.actions}>
            <Link href={simulationHref("/dashboard", {})} className={storefront.primaryButton}>Lihat dashboard bisnis</Link>
            <Link href={simulationHref("", {})} className={styles.quietLink}>Ulangi dari awal</Link>
          </div>
        </section>
      </div>
    </>
  );
}
