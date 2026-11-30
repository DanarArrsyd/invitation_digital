import Link from "next/link";
import { notFound } from "next/navigation";

import { formatDay } from "@/components/admin/format";
import { SubmitButton } from "@/components/admin/submit-button";
import { TemurayaMark } from "@/components/brand/temuraya-mark";
import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { CHECKOUT_PORTAL_PATH } from "@/lib/portal/paths";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasAdminRole } from "@/server/auth/current-admin";

import { signOutCheckoutPortal } from "./actions";
import { PortalLoginForm } from "./login-form";

const PAGE_SIZE = 20;
const MAX_PAGE = 10_000;

const STAGES = {
  ready: "Menyiapkan undangan",
  draft: "Dalam pengerjaan",
  published: "Sudah terbit",
  closed: "Masa aktif berakhir",
} as const;

export default async function CheckoutPortalPage({ searchParams }: { searchParams: Promise<{ halaman?: string }> }) {
  if (!isCheckoutPortalEnabled()) notFound();
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  const admin = hasAdminRole(user);
  const signedIn = Boolean(!authError && user?.email_confirmed_at && !user.is_anonymous && !admin);
  const inputPage = Number((await searchParams).halaman);
  const page = Number.isSafeInteger(inputPage) && inputPage > 0 ? Math.min(inputPage, MAX_PAGE) : 1;
  const orders = signedIn
    ? await supabase.rpc("list_checkout_portal_orders", { p_offset: (page - 1) * PAGE_SIZE })
    : null;

  return (
    <main className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 font-semibold">
          <TemurayaMark className="h-9" />
          Temuraya
        </Link>
        {signedIn ? (
          <form action={signOutCheckoutPortal}>
            <SubmitButton variant="outline" className="min-h-11">Keluar</SubmitButton>
          </form>
        ) : null}
      </header>

      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Portal pelanggan</h1>
        {!signedIn && !admin ? <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Masuk dengan email pesanan setelah Temuraya mengaktifkan akses Anda.</p> : null}
      </div>

      {admin ? (
        <Link href="/admin/dashboard" className="inline-flex min-h-11 w-fit items-center font-medium underline underline-offset-4">Buka dashboard admin</Link>
      ) : !signedIn ? (
        <PortalLoginForm />
      ) : orders?.error ? (
        <p role="alert" className="rounded-xl border bg-card p-4">Pesanan belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.</p>
      ) : orders?.data?.length ? (
        <section aria-labelledby="portal-order-heading" className="rounded-xl border bg-card">
          <h2 id="portal-order-heading" className="border-b px-4 py-4 font-semibold">Pesanan undangan</h2>
          <ul className="divide-y">
            {orders.data.slice(0, PAGE_SIZE).map((order) => (
              <li key={order.order_id} className="grid gap-2 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div>
                  <h3 className="font-medium [overflow-wrap:anywhere]">{order.invitation_title ?? order.template_name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{order.invitation_title ? `${order.template_name} · ` : ""}{formatDay(order.created_at)}</p>
                  <p className="mt-1 text-sm">
                    {Object.hasOwn(STAGES, order.stage) ? STAGES[order.stage as keyof typeof STAGES] : "Dalam pengerjaan"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-4">
                  {order.invitation_id ? (
                    <>
                      <Link href={`${CHECKOUT_PORTAL_PATH}/tamu/${order.invitation_id}`} className="inline-flex min-h-11 w-fit items-center text-sm font-medium underline underline-offset-4">Kelola tamu</Link>
                      <Link href={`${CHECKOUT_PORTAL_PATH}/kirim/${order.invitation_id}`} className="inline-flex min-h-11 w-fit items-center text-sm font-medium underline underline-offset-4">Kirim dan RSVP</Link>
                      {order.has_access_analytics ? (
                        <Link prefetch={false} href={`${CHECKOUT_PORTAL_PATH}/akses/${order.invitation_id}`} className="inline-flex min-h-11 w-fit items-center text-sm font-medium underline underline-offset-4">Statistik akses</Link>
                      ) : null}
                    </>
                  ) : null}
                  {order.public_slug ? (
                    <Link href={`/${encodeURIComponent(order.public_slug)}`} className="inline-flex min-h-11 w-fit items-center text-sm font-medium underline underline-offset-4">Buka undangan</Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          {page > 1 ? "Tidak ada pesanan di halaman ini." : "Belum ada pesanan yang terhubung. Hubungi Temuraya jika transfer sudah terverifikasi dan akses telah diaktifkan."}
        </p>
      )}
      {signedIn && !orders?.error && (page > 1 || (orders?.data?.length ?? 0) > PAGE_SIZE) ? (
        <nav aria-label="Halaman pesanan" className="flex flex-wrap gap-4 text-sm">
          {page > 1 ? <Link className="inline-flex min-h-11 items-center underline" href={`${CHECKOUT_PORTAL_PATH}?halaman=${page - 1}`}>Sebelumnya</Link> : null}
          {(orders?.data?.length ?? 0) > PAGE_SIZE && page < MAX_PAGE
            ? <Link className="inline-flex min-h-11 items-center underline" href={`${CHECKOUT_PORTAL_PATH}?halaman=${page + 1}`}>Berikutnya</Link> : null}
        </nav>
      ) : null}
    </main>
  );
}
