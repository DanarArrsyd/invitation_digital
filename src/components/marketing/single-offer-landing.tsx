import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";

import { BrandMark } from "@/components/marketing/brand-mark";
import { PhoneMockup } from "@/components/marketing/phone-mockup";
import { SINGLE_OFFER_INQUIRY, SINGLE_OFFER_PRICE } from "@/lib/marketing/single-offer";
import type { MarketingTemplate, SiteSettings } from "@/server/marketing/queries";

import { OrderLink } from "./order-link";
import { TemplateCard } from "./template-card";
import styles from "./storefront.module.css";

const featuredSlugs = ["nusantara-ivory", "janji-kota", "benang-sriwijaya"];

function featuredDesigns(templates: MarketingTemplate[]): MarketingTemplate[] {
  const preferred = featuredSlugs.flatMap((slug) => templates.filter((template) => template.slug === slug));
  return [...preferred, ...templates.filter((template) => !featuredSlugs.includes(template.slug))].slice(0, 3);
}

export function SingleOfferHeader({ home = "/" }: { home?: string }) {
  return (
    <header id="atas" className={styles.header}>
      <div className={styles.container}>
        <Link href={home} aria-label="Temuraya, beranda" className={styles.homeLink}><BrandMark /></Link>
        <nav aria-label="Navigasi utama">
          <Link href={home === "/" ? "/template" : `${home}#desain`}>Desain</Link>
          <Link className={styles.desktopNav} href={`${home}#cara-pesan`}>Cara pesan</Link>
          <Link className={styles.desktopNav} href={`${home}#faq`}>FAQ</Link>
          <Link className={styles.headerPrice} href={`${home}#paket`}>Harga</Link>
        </nav>
      </div>
    </header>
  );
}

export const SINGLE_OFFER_FEATURES = [
  "Semua pilihan desain standar",
  "Detail acara, peta, galeri, dan musik",
  "Link personal dengan nama tamu",
  "Bagikan lewat WhatsApp",
  "Rekap RSVP dan ucapan tamu",
];

const steps = [
  { title: "Pilih desain", text: "Buka demo untuk melihat tampilan undangan dari sisi tamu." },
  { title: "Pesan dan kirim data acara", text: "Setelah pembayaran terverifikasi, kami siapkan undangan sesuai detail yang kamu kirim." },
  { title: "Cek, lalu bagikan", text: "Periksa hasilnya. Setelah terbit, buka portal untuk mengirim link dan memantau RSVP." },
];

const questions = [
  {
    question: "Apakah semua desain harganya sama?",
    answer: "Ya. Semua desain standar yang tersedia untuk jenis acaramu berharga sama.",
  },
  {
    question: "Apakah tamu perlu mengunduh aplikasi?",
    answer: "Tamu cukup membuka link dari browser untuk melihat detail acara, mengisi RSVP, dan menulis ucapan.",
  },
  {
    question: "Bagaimana cara membagikan undangan?",
    answer: "Buat link untuk tiap tamu di portal. Salin linknya atau buka WhatsApp dengan pesan yang sudah terisi, lalu kirim dari akunmu.",
  },
];

export function SingleOfferLanding({
  templates,
  settings,
  preview = false,
}: {
  templates: MarketingTemplate[];
  settings?: SiteSettings;
  preview?: boolean;
}) {
  const designs = featuredDesigns(templates);
  const [front, back] = designs.filter((template) => template.coverUrl);
  const copy = preview ? {
    lead: "Pilih desain yang cocok dengan acaramu. Kami siapkan undangannya, lalu kamu bisa kelola tamu dan bagikan link dari satu tempat.",
    orderStep: steps[1].text,
    closingStep: steps[2].text,
    sharingAnswer: questions[2].answer,
  } : {
    lead: "Pilih desain yang cocok dengan acaramu. Kami siapkan undangannya, lalu kamu bisa bagikan link personal ke tamu dan menerima RSVP.",
    orderStep: "Hubungi kami lewat WhatsApp untuk mengirim detail acara dan menyepakati pembayaran.",
    closingStep: "Periksa hasilnya sebelum terbit. Setelah undangan aktif, bagikan link ke tamu lewat WhatsApp.",
    sharingAnswer: "Setelah undangan terbit, kamu bisa menyalin link yang kami siapkan dan membagikannya lewat WhatsApp.",
  };

  const stepDetails = [steps[0].text, copy.orderStep, copy.closingStep];
  return (
    <div className={styles.page}>
      <section className={`${styles.container} ${styles.hero}`} aria-labelledby="judul-landing">
        <div className={styles.intro}>
          <h1 id="judul-landing" className={styles.heroTitle}>Bagikan undangan.<br /><em>Pantau siapa yang hadir.</em></h1>
          <p className={styles.lead}>
            {copy.lead}
          </p>
          <div className={styles.heroPrice}>
            <strong>{SINGLE_OFFER_PRICE}</strong>
            <span>Sekali bayar<br />Fitur standar termasuk</span>
          </div>
          <div className={styles.actions}>
            <a className={styles.primaryButton} href="#desain">
              Pilih desain <ArrowRight aria-hidden="true" size={17} />
            </a>
            <a className={styles.textButton} href="#cara-pesan">Cara pesan</a>
          </div>
        </div>

        {front ? (
          <figure className={styles.heroFigure}>
            <div className={styles.arch} aria-hidden="true" />
            {back ? (
              <PhoneMockup
                src={back.coverUrl}
                alt={`Tampilan undangan ${back.name}`}
                className={styles.backPhone}
              />
            ) : null}
            <PhoneMockup
              src={front.coverUrl}
              alt={`Tampilan undangan ${front.name}`}
              className={styles.frontPhone}
              priority
            />
            <figcaption>{back ? `${back.name} dan ${front.name}` : front.name}</figcaption>
          </figure>
        ) : null}
      </section>

      <section className={styles.collection} id="desain" aria-labelledby="judul-desain">
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <h2 id="judul-desain">Temukan desainmu.</h2>
            <p>
              Coba demonya untuk melihat cara tamu membuka undangan.
              {preview ? null : <><br /><Link href="/template">Lihat semua desain</Link></>}
            </p>
          </div>
          {designs.length > 0 ? (
            <ul className={styles.designGrid}>
              {designs.map((design, index) => (
                <li key={design.id}>
                  <TemplateCard
                    template={design}
                    editorial
                    editorialIndex={index}
                    href={preview ? `/qa-matrix/${design.slug}?paket=grand` : undefined}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>Desain sedang kami siapkan.</p>
          )}
        </div>
      </section>

      <section className={`${styles.container} ${styles.how}`} id="cara-pesan" aria-labelledby="judul-cara">
        <h2 id="judul-cara">Dari pilih desain sampai siap dibagikan.</h2>
        <ol>
          {steps.map((step, index) => (
            <li key={step.title}>
              <span aria-hidden="true">{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{stepDetails[index]}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.priceSection} id="paket" aria-labelledby="judul-harga">
        <div className={`${styles.container} ${styles.priceGrid}`} id="harga">
          <div>
            <h2 id="judul-harga">Satu paket undangan digital.</h2>
            <p className={styles.priceAmount}>{SINGLE_OFFER_PRICE}</p>
            <p className={styles.paymentLabel}>Sekali bayar per undangan</p>
            <a className={styles.lightButton} href="#desain">Pilih desain <ArrowRight size={17} aria-hidden="true" /></a>
          </div>
          <ul className={styles.included}>
            {SINGLE_OFFER_FEATURES.map((feature) => <li key={feature}><Check size={19} aria-hidden="true" />{feature}</li>)}
          </ul>
        </div>
      </section>

      <section className={`${styles.container} ${styles.faq}`} id="faq" aria-labelledby="judul-faq">
        <h2 id="judul-faq">Pertanyaan umum.</h2>
        <div className={styles.questions}>
          {questions.map((item, index) => (
            <details key={item.question}>
              <summary>{item.question}<span aria-hidden="true">+</span></summary>
              <p>{index === 2 ? copy.sharingAnswer : item.answer}</p>
            </details>
          ))}
        </div>
        {settings ? (
          <OrderLink settings={settings} message={SINGLE_OFFER_INQUIRY} className={styles.support}>Tanya lewat WhatsApp</OrderLink>
        ) : null}
      </section>
    </div>
  );
}
