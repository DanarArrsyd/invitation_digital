"use client";

import { useActionState, useState, type CSSProperties } from "react";

import { TurnstileWidget } from "@/components/TurnstileWidget";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import styles from "@/components/marketing/storefront.module.css";
import { EVENT_TYPE_LABELS, type EventType } from "@/lib/marketing/event-types";
import { formatRupiah } from "@/lib/marketing/price";
import { buildWhatsAppUrl } from "@/lib/marketing/whatsapp";
import { SINGLE_OFFER_PRICE } from "@/lib/marketing/single-offer";

import { submitCheckout } from "./actions";

// Keep the field box consistent even if a browser is still holding an older preview stylesheet.
const fieldStyle = {
  appearance: "none",
  boxSizing: "border-box",
  width: "100%",
  height: "2.75rem",
  minWidth: 0,
  border: "1px solid var(--line, #dcded1)",
  borderRadius: "0.45rem",
  padding: "0.55rem 0.75rem",
  background: "#fffdf6",
  color: "var(--ink, #20302a)",
  fontFamily: "inherit",
  fontSize: "1rem",
  fontWeight: 400,
  lineHeight: 1.35,
} satisfies CSSProperties;

const triggerStyle = {
  ...fieldStyle,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "0.5rem",
  textAlign: "start",
  cursor: "pointer",
} satisfies CSSProperties;

const menuStyle = {
  boxSizing: fieldStyle.boxSizing,
  width: "var(--anchor-width)",
  minWidth: 0,
  border: fieldStyle.border,
  borderRadius: fieldStyle.borderRadius,
  background: fieldStyle.background,
  color: fieldStyle.color,
} satisfies CSSProperties;

export function CheckoutForm({
  themeSlug, submissionId, eventTypes, whatsappNumber, requiresPilotCode,
}: {
  themeSlug: string;
  submissionId: string;
  eventTypes: EventType[];
  whatsappNumber: string | null;
  requiresPilotCode: boolean;
}) {
  const [state, action, pending] = useActionState(submitCheckout.bind(null, themeSlug, submissionId), {});
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [eventType, setEventType] = useState<EventType | null>(eventTypes.length === 1 ? eventTypes[0] : null);
  const receipt = state.receipt;

  if (receipt) {
    return (
      <section className={styles.checkoutForm} aria-labelledby="transfer-title">
        <h2 id="transfer-title" className={styles.sectionTitle} tabIndex={-1} ref={(node) => node?.focus()}>Instruksi transfer</h2>
        <p role="status">Pesanan sudah dicatat. Gunakan detail berikut untuk transfer.</p>
        <dl className={styles.checkoutReceipt}>
          <div><dt>Total transfer</dt><dd>{formatRupiah(receipt.totalIdr)}</dd></div>
          <div><dt>Bank</dt><dd>{receipt.bank}</dd></div>
          <div><dt>Nomor rekening</dt><dd>{receipt.accountNumber}</dd></div>
          <div><dt>Atas nama</dt><dd>{receipt.accountHolder}</dd></div>
          <div><dt>Nomor pesanan</dt><dd>{receipt.orderId}</dd></div>
        </dl>
        <p>Simpan nomor pesanan dan bukti transfer untuk konfirmasi ke Temuraya.</p>
        {whatsappNumber ? (
          <a
            className={styles.secondaryButton}
            href={buildWhatsAppUrl(whatsappNumber, `Halo Temuraya, saya mau konfirmasi transfer untuk pesanan ${receipt.orderId}.`)}
            target="_blank"
            rel="noreferrer"
          >
            Konfirmasi via WhatsApp
          </a>
        ) : null}
      </section>
    );
  }

  return (
    <form className={styles.checkoutForm} action={action}>
      <label htmlFor="fullName">Nama lengkap</label>
      <input className={styles.checkoutControl} style={fieldStyle} id="fullName" name="fullName" autoComplete="name" minLength={2} maxLength={120} required value={fullName} onChange={(event) => setFullName(event.target.value)} />
      <label htmlFor="email">Email</label>
      <input className={styles.checkoutControl} style={fieldStyle} id="email" name="email" autoComplete="email" type="email" maxLength={254} required value={email} onChange={(event) => setEmail(event.target.value)} />
      {requiresPilotCode ? (
        <>
          <label htmlFor="pilotCode">Kode undangan pilot</label>
          <input
            className={styles.checkoutControl}
            style={fieldStyle}
            id="pilotCode"
            name="pilotCode"
            type="password"
            autoComplete="off"
            aria-describedby="pilotCode-help"
            minLength={32}
            maxLength={32}
            required
          />
          <p id="pilotCode-help">Gunakan email dan kode yang diberikan Temuraya.</p>
        </>
      ) : null}
      <label id="eventType-label" htmlFor="eventType">Jenis acara</label>
      <Select<EventType> name="eventType" required value={eventType} onValueChange={setEventType} items={EVENT_TYPE_LABELS}>
        <SelectTrigger id="eventType" aria-labelledby="eventType-label" unstyled className={styles.checkoutControl} style={triggerStyle}>
          <SelectValue placeholder="Pilih jenis acara" />
        </SelectTrigger>
        <SelectContent className={styles.checkoutSelectMenu} style={menuStyle} align="start">
          {eventTypes.map((type) => <SelectItem key={type} value={type}>{EVENT_TYPE_LABELS[type]}</SelectItem>)}
        </SelectContent>
      </Select>
      <p>Bayar {SINGLE_OFFER_PRICE} sekali lewat transfer. Detail rekening muncul setelah pesanan dicatat.</p>
      <TurnstileWidget compact />
      {state.error ? <p className={styles.checkoutError} role="alert">{state.error}</p> : null}
      <button type="submit" className={styles.primaryButton} disabled={pending}>
        {pending ? "Mencatat pesanan…" : "Buat pesanan"}
      </button>
    </form>
  );
}
