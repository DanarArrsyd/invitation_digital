import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { FormField } from "@/components/admin/form-field";
import { PageHeader } from "@/components/admin/page-header";
import { SubmitButton } from "@/components/admin/submit-button";
import { Input } from "@/components/ui/input";
import { effectiveInvitationStatus } from "@/lib/invitations/status";
import { EVENT_TYPE_LABELS, isEventType } from "@/lib/marketing/event-types";
import { ORDER_STAGES } from "@/lib/marketing/order-stage";
import { CHECKOUT_PORTAL_PATH } from "@/lib/portal/paths";
import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { formatRupiah } from "@/lib/marketing/price";
import { getCheckoutOrder } from "@/server/checkout/orders";

import { createCheckoutInvitationAction, verifyCheckoutPayment } from "../actions";

export default async function CheckoutOrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  const parsed = z.uuid().safeParse((await params).orderId);
  if (!parsed.success) notFound();
  const order = await getCheckoutOrder(parsed.data);
  if (!order) notFound();
  const payment = order.checkout_payments;
  const invitation = order.invitations;
  const editorPath = invitation ? `/admin/invitations/${invitation.id}` : null;
  const status = invitation ? effectiveInvitationStatus(invitation.status, invitation.expires_at) : null;
  const stage = status === "draft" ? "draft" : status === "published" ? "published" : "closed";

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <Link href="/admin/orders" className="w-fit text-sm underline underline-offset-4">Kembali ke pesanan</Link>
      <PageHeader title={order.template_name} description={payment ? "Transfer terverifikasi" : "Menunggu verifikasi transfer"} />
      <dl className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2">
        <div><dt className="text-sm text-muted-foreground">Nomor pesanan</dt><dd className="break-all">{order.id}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Total</dt><dd>{formatRupiah(order.price_idr)}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Nama pelanggan</dt><dd><Link href={`/admin/orders/customers/${order.customer_id}`} className="underline underline-offset-4">{order.checkout_customers?.full_name}</Link></dd></div>
        <div><dt className="text-sm text-muted-foreground">Email</dt><dd className="break-all">{order.checkout_customers?.email}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Jenis acara</dt><dd>{isEventType(order.event_type) ? EVENT_TYPE_LABELS[order.event_type] : order.event_type}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Rekening tujuan</dt><dd>{order.transfer_bank} · {order.transfer_account_number}<br />{order.transfer_account_holder}</dd></div>
        {payment ? <div><dt className="text-sm text-muted-foreground">Nominal terverifikasi</dt><dd>{formatRupiah(payment.amount_idr)}</dd></div> : null}
        {payment ? <div><dt className="text-sm text-muted-foreground">Referensi transfer</dt><dd className="break-all">{payment.reference}</dd></div> : null}
      </dl>
      {payment ? null : (
        <form action={verifyCheckoutPayment} className="grid gap-4 rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Cocokkan nominal dan referensi dengan mutasi rekening sebelum memverifikasi.</p>
          <input type="hidden" name="orderId" value={order.id} />
          <FormField id="amountIdr" label="Nominal yang masuk">
            <Input id="amountIdr" name="amountIdr" inputMode="numeric" pattern="[0-9]{1,10}" maxLength={10} required />
          </FormField>
          <FormField id="reference" label="Referensi transfer">
            <Input id="reference" name="reference" minLength={3} maxLength={120} required />
          </FormField>
          <SubmitButton className="w-fit">Verifikasi transfer</SubmitButton>
        </form>
      )}
      <section className="grid gap-3 rounded-xl border bg-card p-5" aria-labelledby="invitation-work">
        <h2 id="invitation-work" className="font-semibold">Pengerjaan undangan</h2>
        {invitation && editorPath ? (
          <>
            <p>{invitation.title} <span className="text-sm text-muted-foreground">· {ORDER_STAGES[stage]}</span></p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`${editorPath}/general`}>Buka editor</Link>
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`${editorPath}/publish`}>Kelola publikasi</Link>
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`${editorPath}/responses`}>Lihat tanggapan</Link>
              {isCheckoutPortalEnabled() ? (
                <>
                  <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`${CHECKOUT_PORTAL_PATH}/kirim/${invitation.id}`}>Kirim dan RSVP</Link>
                  <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`${CHECKOUT_PORTAL_PATH}/tamu/${invitation.id}/csv`}>Impor dan ekspor CSV</Link>
                </>
              ) : null}
            </div>
          </>
        ) : payment ? (
          <form action={createCheckoutInvitationAction} className="grid gap-4">
            <input type="hidden" name="orderId" value={order.id} />
            <FormField id="title" label="Judul undangan">
              <Input id="title" name="title" maxLength={200} required />
            </FormField>
            <SubmitButton className="w-fit" pendingText="Membuat draf…">Buat draf</SubmitButton>
          </form>
        ) : (
          <p className="text-sm text-muted-foreground">Draf bisa dibuat setelah transfer terverifikasi.</p>
        )}
      </section>
    </div>
  );
}
