import Image from "next/image";

import { PhoneMockup } from "@/components/marketing/phone-mockup";
import { formatRupiah } from "@/lib/marketing/price";
import { SERVICE_TERMS } from "@/lib/marketing/service-terms";
import { SINGLE_OFFER_INQUIRY, SINGLE_OFFER_PRICE, SINGLE_OFFER_PRICE_IDR } from "@/lib/marketing/single-offer";
import type { MarketingTemplate, SiteSettings } from "@/server/marketing/queries";

import { DesignRail } from "./design-rail";
import { OfferBar } from "./offer-bar";
import { OrderLink } from "./order-link";
import styles from "./storefront.module.css";

/** Front phone first, then the left and right ones. */
const heroSlugs = ["nusantara-ivory", "janji-kota", "rona-cetak"];

function heroDesigns(templates: MarketingTemplate[]): MarketingTemplate[] {
  const withCover = templates.filter((template) => template.coverUrl);
  const preferred = heroSlugs.flatMap((slug) => withCover.filter((template) => template.slug === slug));
  return [...preferred, ...withCover.filter((template) => !heroSlugs.includes(template.slug))].slice(0, 3);
}

export const SINGLE_OFFER_FEATURES = [
  "Semua pilihan desain standar",
  "Detail acara, peta, galeri, dan musik",
  "Link personal dengan nama tamu",
  "Bagikan lewat WhatsApp",
  "Rekap RSVP dan ucapan tamu",
];

const guestView = [
  { title: "Namanya di sampul", text: "Setiap tamu mendapat link dengan namanya sendiri." },
  { title: "Jadwal dan peta", text: "Jam, alamat, dan tombol peta untuk tiap acara." },
  { title: "Konfirmasi hadir", text: "Tamu memilih Hadir atau Tidak Hadir, dan jawabannya tercatat." },
  { title: "Galeri, musik, dan ucapan", text: "Musik baru diputar setelah undangan dibuka." },
];

const downPayment = formatRupiah((SINGLE_OFFER_PRICE_IDR * SERVICE_TERMS.downPaymentPercent) / 100);

/** `preview` describes ordering through the customer portal, which is closed in production. */
function buildCopy(preview: boolean) {
  return {
    stages: [
      { title: "Pilih", customer: "Coba demo dan tentukan desain.", temuraya: "Menjawab pertanyaanmu lewat WhatsApp." },
      {
        title: "Siapkan",
        customer: preview ? "Bayar pesanan, lalu kirim data acara dan foto." : `Kirim data acara dan foto, lalu bayar DP ${SERVICE_TERMS.downPaymentPercent}%.`,
        temuraya: "Menyusun undangan sesuai data yang kamu kirim.",
      },
      { title: "Periksa", customer: "Cek nama, jam, alamat, dan foto.", temuraya: "Menerbitkan undangan setelah kamu setuju." },
      {
        title: "Bagikan",
        customer: preview ? "Kirim link ke tamu dari portal." : "Kirim link ke tamu lewat WhatsApp.",
        temuraya: "Merekap RSVP dan ucapan yang masuk.",
      },
    ],
    questions: [
      {
        question: "Berapa lama pengerjaannya?",
        answer: `${SERVICE_TERMS.workingDays} hari kerja sejak datamu lengkap, termasuk revisi hingga ${SERVICE_TERMS.revisions} kali.`,
      },
      // The portal checkout takes the full amount up front, so its preview leaves the down payment out.
      ...(preview ? [] : [{
        question: "Bagaimana cara bayarnya?",
        answer: `DP ${SERVICE_TERMS.downPaymentPercent}% (${downPayment}) di awal, sisanya saat undangan terbit. Totalnya ${SINGLE_OFFER_PRICE}.`,
      }]),
      { question: "Berapa lama undangan bisa dibuka?", answer: "Undangan aktif selama 3 bulan sejak diterbitkan." },
      {
        question: "Kalau jam atau lokasi berubah setelah terbit?",
        answer: "Isi undangan tetap bisa diperbarui. Link yang sudah dibagikan tidak berubah.",
      },
      {
        question: "Boleh pakai lagu pilihan sendiri?",
        answer: "Boleh. Kirim file mp3 yang ingin dipakai. Musik diputar setelah tamu membuka undangan.",
      },
      {
        question: "Bagaimana cara membagikan undangan?",
        answer: preview
          ? "Buat link untuk tiap tamu di portal. Salin linknya atau buka WhatsApp dengan pesan yang sudah terisi, lalu kirim dari akunmu."
          : "Setelah undangan terbit, kamu bisa menyalin link yang kami siapkan dan membagikannya lewat WhatsApp.",
      },
      { question: "Apakah tamu perlu memasang aplikasi?", answer: "Tidak. Tamu cukup membuka link dari browser." },
    ],
  };
}

export function SingleOfferLanding({
  templates,
  settings,
  preview = false,
}: {
  templates: MarketingTemplate[];
  settings?: SiteSettings;
  preview?: boolean;
}) {
  const [front, left, right] = heroDesigns(templates);
  const { stages, questions } = buildCopy(preview);

  return (
    <div className={styles.page}>
      <section className={`${styles.wide} ${styles.hero}`} aria-labelledby="judul-landing">
        <div>
          <h1 id="judul-landing" className={styles.heroBrand}>Temuraya</h1>
          <p className={styles.heroStatement}>Undangan digital untuk setiap perayaan.</p>
          <p className={styles.lead}>Pilih desainnya. Kami siapkan undangannya. Kamu tinggal bagikan ke tamu.</p>
          <p className={styles.heroPrice}><strong>{SINGLE_OFFER_PRICE}</strong> <span>Sekali bayar per undangan</span></p>
          <div className={styles.actions}>
            <a className={styles.primaryButton} href="#desain">Pilih desain</a>
            {settings ? (
              <OrderLink settings={settings} message={SINGLE_OFFER_INQUIRY} className={`${styles.secondaryButton} ${styles.heroOrder}`}>
                Tanya via WhatsApp
              </OrderLink>
            ) : null}
          </div>
        </div>
        {front ? (
          <div className={styles.heroStage}>
            {left ? <PhoneMockup src={left.coverUrl} alt={`Undangan desain ${left.name}`} className={styles.leftPhone} /> : null}
            <PhoneMockup src={front.coverUrl} alt={`Undangan desain ${front.name}`} className={styles.frontPhone} priority />
            {right ? <PhoneMockup src={right.coverUrl} alt={`Undangan desain ${right.name}`} className={styles.rightPhone} /> : null}
          </div>
        ) : null}
      </section>

      <section className={styles.designs} id="desain" aria-labelledby="judul-desain">
        <DesignRail templates={templates} settings={settings} preview={preview} />
      </section>

      <section className={styles.guestBand} aria-labelledby="judul-tamu">
        <div className={`${styles.wide} ${styles.guestGrid}`}>
          <div className={styles.guestCopy}>
            <h2 id="judul-tamu">Yang dilihat tamu saat membuka link.</h2>
            <dl>
              {guestView.map((item) => (
                <div key={item.title}><dt>{item.title}</dt><dd>{item.text}</dd></div>
              ))}
            </dl>
          </div>
          <div className={`${styles.guestShot} ${styles.guestCover}`}>
            <Image src="/demo/rona-cetak/screen-1.jpg" alt="Sampul undangan dengan nama tamu" fill sizes="(max-width: 720px) 45vw, 20rem" />
          </div>
          <div className={styles.guestShot}>
            <Image src="/demo/janji-kota/screen-3.jpg" alt="Jadwal acara dengan tautan peta" fill sizes="(max-width: 720px) 45vw, 20rem" />
          </div>
        </div>
      </section>

      <section className={`${styles.wide} ${styles.how}`} id="cara-pesan" aria-labelledby="judul-cara">
        <h2 id="judul-cara">Siapa mengerjakan apa.</h2>
        <ol>
          {stages.map((stage) => (
            <li key={stage.title}>
              <h3>{stage.title}</h3>
              <p><strong>Kamu</strong> {stage.customer}</p>
              <p><strong>Temuraya</strong> {stage.temuraya}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.offer} id="paket" aria-label="Harga dan pertanyaan">
        <div className={`${styles.wide} ${styles.offerGrid}`}>
          <div id="harga">
            <h2>Satu harga untuk semua desain.</h2>
            <p className={styles.priceAmount}>{SINGLE_OFFER_PRICE}</p>
            <p>Sekali bayar per undangan</p>
            <ul className={styles.offerList}>
              {SINGLE_OFFER_FEATURES.map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
            {settings ? (
              <OrderLink settings={settings} message={SINGLE_OFFER_INQUIRY} className={styles.primaryButton}>Tanya via WhatsApp</OrderLink>
            ) : null}
          </div>
          <div className={styles.questions} id="faq">
            <h2>Sebelum kamu pesan.</h2>
            {questions.map((item, index) => (
              <details key={item.question} open={index === 0}>
                <summary>{item.question}<span aria-hidden="true">+</span></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      {settings ? <OfferBar settings={settings} /> : null}
    </div>
  );
}
