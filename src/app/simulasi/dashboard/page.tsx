import type { Metadata } from "next";
import Link from "next/link";

import storefront from "@/components/marketing/storefront.module.css";
import { BREAK_EVEN_ORDERS, HEALTH_LABELS, healthOf, SAMPLE_KPIS, SAMPLE_MONTHLY_ORDERS, simulationHref } from "@/lib/simulation/order-journey";

import styles from "../simulasi.module.css";

export const metadata: Metadata = { title: "Dashboard bisnis" };

const percent = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
const peak = Math.max(...SAMPLE_MONTHLY_ORDERS.map((item) => item.orders));

export default function BusinessDashboardPage() {
  return (
    <>
      <h1 className={storefront.title}>Dashboard bisnis</h1>
      <p className={storefront.lead}>Dipakai pengelola Temuraya untuk melihat bagian yang perlu diperbaiki. Semua angka simulasi.</p>
      <ul className={styles.kpis}>
        {SAMPLE_KPIS.map((kpi) => {
          const health = healthOf(kpi.value, kpi.target);
          return (
            <li key={kpi.label}>
              <h2>{kpi.label}</h2>
              <p className={styles.kpiValue}>{percent.format(kpi.value)}%</p>
              <p className={styles.health} data-health={health}>{HEALTH_LABELS[health]} ({kpi.target}%)</p>
              <p className={styles.caption}>{kpi.hint}. Sumber: {kpi.source}.</p>
            </li>
          );
        })}
      </ul>
      <section className={styles.panel} aria-labelledby="pesanan-bulanan">
        <h2 id="pesanan-bulanan">Kapan pesanan melewati titik impas?</h2>
        <p>Titik impas {BREAK_EVEN_ORDERS} pesanan lunas per bulan.</p>
        <ul className={styles.bars}>
          {SAMPLE_MONTHLY_ORDERS.map(({ month, orders }) => (
            <li key={month} data-above={orders >= BREAK_EVEN_ORDERS}>
              <span>{month}</span>
              <span className={styles.bar} style={{ inlineSize: `${(orders / peak) * 100}%` }} aria-hidden="true" />
              <span>{orders}<span className="sr-only"> pesanan, {orders >= BREAK_EVEN_ORDERS ? "di atas" : "di bawah"} titik impas</span></span>
            </li>
          ))}
        </ul>
      </section>
      <div className={storefront.actions}>
        <Link href={simulationHref("/tamu", {})} className={storefront.secondaryButton}>Kembali ke daftar tamu</Link>
        <Link href={simulationHref("", {})} className={styles.quietLink}>Ulangi dari awal</Link>
      </div>
    </>
  );
}
