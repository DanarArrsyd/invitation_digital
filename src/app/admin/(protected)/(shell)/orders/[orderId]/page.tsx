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
    <div className="flex flex-col gap-4 sm:gap-5">
      <PageHeader
        title={order.checkout_customers?.full_name ?? order.template_name}
        description={`${order.template_name} · ${payment ? "Sudah dibayar" : "Belum terverifikasi"}`}
        back={{ href: "/admin/orders", label: "Kembali ke pesanan" }}
      />
      <div className="grid items-start gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <dl className="grid gap-4 rounded-xl border bg-card p-4 text-sm sm:grid-cols-2 lg:grid-cols-3 [&_dt]:text-xs [&_dd]:mt-0.5 [&_dd]:font-medium">
        <div><dt className="text-sm text-muted-foreground">Nomor pesanan</dt><dd className="break-all">{order.id}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Total</dt><dd>{formatRupiah(order.price_idr)}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Pelanggan</dt><dd><Link href={`/admin/orders/customers/${order.customer_id}`} className="underline underline-offset-4">{order.checkout_customers?.full_name}</Link></dd></div>
        <div><dt className="text-sm text-muted-foreground">Email</dt><dd className="break-all">{order.checkout_customers?.email}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Jenis acara</dt><dd>{isEventType(order.event_type) ? EVENT_TYPE_LABELS[order.event_type] : order.event_type}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Rekening tujuan</dt><dd>{order.transfer_bank} · {order.transfer_account_number}<br />{order.transfer_account_holder}</dd></div>
        {payment ? <div><dt className="text-sm text-muted-foreground">Dibayar</dt><dd>{formatRupiah(payment.amount_idr)}</dd></div> : null}
        {payment ? <div><dt className="text-sm text-muted-foreground">Referensi</dt><dd className="break-all">{payment.reference}</dd></div> : null}
      </dl>
      <div className="grid gap-4 sm:gap-5">
      {payment ? null : (
        <form action={verifyCheckoutPayment} className="grid gap-4 rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Cocokkan dulu dengan mutasi rekening.</p>
          <input type="hidden" name="orderId" value={order.id} />
          <FormField id="amountIdr" label="Nominal masuk">
            <Input id="amountIdr" name="amountIdr" inputMode="numeric" pattern="[0-9]{1,10}" maxLength={10} required />
          </FormField>
          <FormField id="reference" label="Referensi transfer">
            <Input id="reference" name="reference" minLength={3} maxLength={120} required />
          </FormField>
          <SubmitButton className="w-fit">Verifikasi</SubmitButton>
        </form>
      )}
      <section className="grid gap-3 rounded-xl border bg-card p-4" aria-labelledby="invitation-work">
        <h2 id="invitation-work" className="font-semibold">Undangan</h2>
        {invitation && editorPath ? (
          <>
            <p>{invitation.title} <span className="text-sm text-muted-foreground">· {ORDER_STAGES[stage]}</span></p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`${editorPath}/general`}>Edit</Link>
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`${editorPath}/publish`}>Terbitkan</Link>
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`${editorPath}/overview`}>Ringkasan</Link>
              {isCheckoutPortalEnabled() ? (
                <>
                  <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`${CHECKOUT_PORTAL_PATH}/kirim/${invitation.id}`}>Kirim dan RSVP</Link>
                  <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={`${CHECKOUT_PORTAL_PATH}/tamu/${invitation.id}/csv`}>CSV tamu</Link>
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
          <p className="text-sm text-muted-foreground">Verifikasi transfer dulu.</p>
        )}
      </section>
      </div>
      </div>
    </div>
  );
}
