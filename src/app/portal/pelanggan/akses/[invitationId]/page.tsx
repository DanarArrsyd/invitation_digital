import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { formatEventDate } from "@/components/admin/format";
import { FormMessage } from "@/components/admin/form-message";
import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { CHECKOUT_PORTAL_PATH } from "@/lib/portal/paths";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { hasAdminRole } from "@/server/auth/current-admin";

const count = new Intl.NumberFormat("id-ID");

function LoadingAccess() {
  return (
    <div role="status" className="grid gap-3 rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">Memuat statistik akses…</p>
      <div aria-hidden="true" className="grid grid-cols-3 gap-3 motion-safe:animate-pulse">
        {[1, 2, 3].map((index) => <div className="h-14 rounded-lg bg-muted" key={index} />)}
      </div>
    </div>
  );
}

export default async function InvitationAccessPage({ params, searchParams }: {
  params: Promise<{ invitationId: string }>;
  searchParams: Promise<{ hari?: string }>;
}) {
  const id = z.uuid().safeParse((await params).invitationId);
  if (!id.success) notFound();

  const client = await createSupabaseServerClient();
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) redirect(CHECKOUT_PORTAL_PATH);
  const admin = hasAdminRole(user);
  if (!admin && !isCheckoutPortalEnabled()) notFound();
  const days = (await searchParams).hari === "30" ? 30 : 7;
  const path = `${CHECKOUT_PORTAL_PATH}/akses/${id.data}`;

  return (
    <main className="mx-auto grid w-full max-w-4xl gap-5 px-4 py-8 sm:px-6 sm:py-12">
      <Link href={admin ? `/admin/invitations/${id.data}/responses` : CHECKOUT_PORTAL_PATH}
        className="inline-flex min-h-11 w-fit items-center text-sm underline underline-offset-4">
        {admin ? "Kembali ke tanggapan" : "Kembali ke portal"}
      </Link>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Statistik akses</h1>
      </header>
      <nav aria-label="Periode statistik" className="flex flex-wrap gap-2">
        {([7, 30] as const).map((period) => (
          <Link
            key={period}
            href={`${path}?hari=${period}`}
            prefetch={false}
            aria-current={period === days ? "page" : undefined}
            className={cn("inline-flex min-h-11 items-center rounded-lg border px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              period === days ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}
          >
            {period} hari
          </Link>
        ))}
      </nav>
      <Suspense key={days} fallback={<LoadingAccess />}>
        <AccessReport invitationId={id.data} days={days} client={client} />
      </Suspense>
    </main>
  );
}

async function AccessReport({ invitationId, days, client }: {
  invitationId: string;
  days: 7 | 30;
  client: Awaited<ReturnType<typeof createSupabaseServerClient>>;
}) {
  const { data, error } = await client.rpc("get_invitation_access_report", {
    p_invitation_id: invitationId,
    p_days: days,
  });
  if (error) {
    return <FormMessage tone="error">Statistik belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.</FormMessage>;
  }
  if (!data?.length) notFound();

  const totals = data.reduce((sum, day) => ({
    visits: sum.visits + day.visits,
    browsers: sum.browsers + day.browsers,
    cover: sum.cover + day.cover_opens,
  }), { visits: 0, browsers: 0, cover: 0 });
  const metrics = [
    { label: "Kunjungan", value: totals.visits, help: "Satu hitungan per browser dalam tiap slot 30 menit." },
    { label: "Browser harian", value: totals.browsers, help: "Browser berbeda per hari, dijumlahkan selama periode." },
    { label: "Buka sampul", value: totals.cover, help: "Satu hitungan per browser dalam tiap slot 30 menit." },
  ];
  const peak = Math.max(1, ...data.map((day) => day.visits));
  const dateRange = `${formatEventDate(data[0].day)} – ${formatEventDate(data.at(-1)?.day ?? null)}`;

  return (
    <section className="grid gap-4" aria-labelledby="access-report-title">
      <div>
        <h2 id="access-report-title" className="font-semibold [overflow-wrap:anywhere]">{data[0].title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{dateRange} · WIB</p>
      </div>
      <dl className="grid divide-y rounded-xl border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {metrics.map(({ label, value, help }) => (
          <div key={label} className="grid gap-1 px-4 py-3 sm:p-4">
            <dt className="text-sm font-medium">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{count.format(value)}</dd>
            <dd className="text-sm text-muted-foreground">{help}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted-foreground">
        Akses dari tautan yang diteruskan ikut tercatat. Jumlah browser bisa berbeda dari jumlah orang.
      </p>
      {totals.visits || totals.cover ? (
        <section className="grid gap-4 rounded-xl border bg-card p-4 sm:p-5" aria-labelledby="access-chart">
          <h3 id="access-chart" className="font-semibold">Kunjungan per hari</h3>
          <div aria-hidden="true" className="grid h-32 items-end gap-1 border-b pb-1"
            style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
            {data.map((day) => (
              <div key={day.day} className={cn("mx-auto w-full max-w-10 rounded-t-sm", day.visits ? "bg-primary" : "bg-border")}
                style={{ height: day.visits ? `${Math.max(4, (day.visits / peak) * 100)}%` : "2px" }}
                title={`${formatEventDate(day.day)} · ${count.format(day.visits)} kunjungan`} />
            ))}
          </div>
          <div aria-hidden="true" className="flex justify-between gap-3 text-xs text-muted-foreground">
            <span>{formatEventDate(data[0].day)}</span>
            <span>{formatEventDate(data.at(-1)?.day ?? null)}</span>
          </div>
          <details className="rounded-lg border">
            <summary className="min-h-11 cursor-pointer px-3 py-3 text-sm font-medium">Lihat data harian</summary>
            <div className="overflow-x-auto border-t">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Statistik akses per hari dalam WIB</caption>
                <thead className="bg-muted">
                  <tr>{["Tanggal", "Kunjungan", "Browser", "Buka sampul"].map((label) =>
                    <th scope="col" className="px-2 py-2 font-medium sm:px-3" key={label}>{label}</th>)}</tr>
                </thead>
                <tbody className="divide-y">
                  {data.map((day) => (
                    <tr key={day.day} className="tabular-nums">
                      <th scope="row" className="px-2 py-2 font-medium sm:px-3">{formatEventDate(day.day)}</th>
                      <td className="px-2 py-2 sm:px-3">{count.format(day.visits)}</td>
                      <td className="px-2 py-2 sm:px-3">{count.format(day.browsers)}</td>
                      <td className="px-2 py-2 sm:px-3">{count.format(day.cover_opens)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>
      ) : (
        <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          Belum ada akses tercatat pada periode ini. Data mulai terisi saat undangan tampil di browser tamu.
        </p>
      )}
    </section>
  );
}
