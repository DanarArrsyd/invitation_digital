import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { EVENT_TYPE_LABELS } from "@/lib/marketing/event-types";
import type { MarketingTemplate } from "@/server/marketing/queries";

import { PhoneMockup } from "./phone-mockup";
import styles from "./storefront.module.css";

export function TemplateCard({
  template,
  headingLevel = "h3",
  editorial = false,
  href = `/template/${template.slug}`,
  demoHref = `/demo/${template.slug}`,
}: {
  template: MarketingTemplate;
  headingLevel?: "h2" | "h3";
  editorial?: boolean;
  href?: string;
  demoHref?: string;
}) {
  const Heading = headingLevel;
  if (editorial) {
    return (
      <article className={styles.designCard}>
        {/* The Detail link below goes to the same page, so the image stays out of the tab order. */}
        <Link href={href} className={styles.designImage} tabIndex={-1} aria-hidden="true" draggable={false}>
          {template.coverUrl ? (
            <Image
              src={template.coverUrl}
              alt=""
              width={390}
              height={844}
              sizes="(max-width: 720px) 52vw, 20rem"
              draggable={false}
            />
          ) : null}
        </Link>
        <Heading>{template.name}</Heading>
        {template.tagline ? <p>{template.tagline}</p> : null}
        <div className={styles.designActions}>
          {template.hasDemo ? (
            <Link href={demoHref} className={styles.primaryButton} draggable={false}>
              Coba demo<span className="sr-only"> {template.name}</span>
            </Link>
          ) : null}
          <Link href={href} className={styles.quietLink} draggable={false}>
            Detail<span className="sr-only"> {template.name}</span>
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex w-full flex-col rounded-2xl border border-tr-line bg-tr-card p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-30px_rgba(23,32,27,0.4)] sm:p-5">
      <div className="rounded-xl bg-tr-mist px-[18%] pt-6 pb-0">
        <PhoneMockup src={template.coverUrl} alt={`Tampilan template ${template.name}`} className="rounded-b-none border-b-0" />
      </div>
      <div className="mt-4 flex flex-1 flex-col">
        <Heading className="text-lg font-semibold tracking-[-0.02em] text-tr-ink">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
            {template.name}
          </Link>
        </Heading>
        {template.tagline ? <p className="mt-1 text-sm leading-6 text-tr-muted">{template.tagline}</p> : null}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {template.eventTypes.map((type) => (
            <span key={type} className="rounded-full bg-tr-mist px-2.5 py-1 text-xs font-medium text-tr-sage">
              {EVENT_TYPE_LABELS[type]}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm font-medium">
          <span className="text-tr-ink">{template.hasDemo ? "Lihat detail & demo" : "Lihat detail"}</span>
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 text-tr-sage transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </div>
      </div>
    </article>
  );
}
