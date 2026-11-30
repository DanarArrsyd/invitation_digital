import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { formatEventDate } from "@/components/admin/format";
import { FormMessage } from "@/components/admin/form-message";
import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { getSiteUrl } from "@/lib/marketing/site-url";
import { DEFAULT_DISTRIBUTION_MESSAGE, renderDistributionMessage } from "@/lib/portal/distribution";
import { CHECKOUT_PORTAL_PATH } from "@/lib/portal/paths";
import { buildPublishedInvitationPath, toAbsoluteInvitationUrl } from "@/lib/share/invitation-share";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasAdminRole } from "@/server/auth/current-admin";

import { DistributionControls, TemplateEditor } from "./distribution-controls";

const PAGE_SIZE = 20;
const MAX_PAGE = 10_000;

export default async function DistributionPage({ params, searchParams }: {
  params: Promise<{ invitationId: string }>;
  searchParams: Promise<{ halaman?: string }>;
}) {
  if (!isCheckoutPortalEnabled()) notFound();
  const id = z.uuid().safeParse((await params).invitationId);
  if (!id.success) notFound();

  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect(CHECKOUT_PORTAL_PATH);
  const back = hasAdminRole(user) ? "/admin/orders" : CHECKOUT_PORTAL_PATH;

  const requestedPage = Number((await searchParams).halaman);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, MAX_PAGE) : 1;
  const { data, error } = await supabase.rpc("list_checkout_distribution", {
    p_invitation_id: id.data, p_offset: (page - 1) * PAGE_SIZE,
  }).maybeSingle();
  if ((!error && !data) || error?.message === "checkout_forbidden" || error?.code === "42501") notFound();

  if (error || !data) {
    return <main className="mx-auto grid w-full max-w-4xl gap-4 px-4 py-8 sm:px-6">
      <Link href={back} className="w-fit text-sm underline underline-offset-4">Kembali</Link>
      <FormMessage tone="error">Daftar distribusi belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.</FormMessage>
    </main>;
  }

  const invitationId = id.data;
  const path = `${CHECKOUT_PORTAL_PATH}/kirim/${invitationId}`;
  const template = data.template ?? DEFAULT_DISTRIBUTION_MESSAGE;
  const guests = data.guests.slice(0, PAGE_SIZE);
  const origin = getSiteUrl();
  const event = {
    event_name: data.title,
    event_date: data.event_date ? formatEventDate(data.event_date) : "Menyusul",
    event_location: data.event_location ?? "Menyusul",
  };

  function personalLink(token: string | null) {
    if (!data?.is_live || !data.slug || !token) return null;
    return toAbsoluteInvitationUrl(buildPublishedInvitationPath({
      slug: data.slug, publishedAt: data.published_at, guestToken: token,
    }), origin);
  }

  const example = guests[0];
  const summary = [
    { label: "Hadir", value: data.rsvp.attending },
    { label: "Tidak hadir", value: data.rsvp.not_attending },
    { label: "Respons tanpa tautan personal", value: data.rsvp.unlinked },
  ];

  return (
    <main className="mx-auto grid w-full max-w-4xl gap-5 px-4 py-8 sm:px-6 sm:py-12">
      <Link href={back} className="inline-flex min-h-11 w-fit items-center text-sm underline underline-offset-4">
        {back === CHECKOUT_PORTAL_PATH ? "Kembali ke portal" : "Kembali ke pesanan"}
      </Link>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Kirim undangan</h1>
        <p className="mt-1 text-sm text-muted-foreground [overflow-wrap:anywhere]">{data.title}</p>
      </header>
      {data.is_live
        ? <p className="text-sm text-muted-foreground">Kirim pesan dari WhatsApp, lalu tandai terkirim di sini.</p>
        : <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">Link bisa dibagikan saat undangan berstatus terbit dan masih aktif.</p>}
      <Link href={`${CHECKOUT_PORTAL_PATH}/tamu/${invitationId}/csv`} className="inline-flex min-h-11 w-fit items-center text-sm font-medium underline underline-offset-4">
        Impor tamu dan ekspor CSV
      </Link>
      <TemplateEditor
        invitationId={invitationId}
        template={template}
        example={{
          ...event,
          guest_name: example?.display_name ?? "Nama tamu",
          invitation_link: personalLink(example?.token ?? null) ?? "Link personal undangan",
        }}
      />
      <section aria-labelledby="distribution-list" className="grid gap-3">
        <h2 id="distribution-list" className="text-lg font-semibold">Daftar pengiriman dan RSVP</h2>
        <dl className="grid grid-cols-1 gap-2 rounded-xl border bg-card p-4 sm:grid-cols-3">
          {summary.map(({ label, value }) => (
            <div key={label} className="flex items-baseline justify-between gap-2 sm:flex-col">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-lg font-semibold tabular-nums">{value.toLocaleString("id-ID")}</dd>
            </div>
          ))}
        </dl>
        {guests.length ? (
          <ul className="divide-y rounded-xl border bg-card">
            {guests.map((guest) => {
              const url = personalLink(guest.token);
              const message = url ? renderDistributionMessage(template, {
                ...event, guest_name: guest.display_name, invitation_link: url,
              }) : null;
              const rsvp = guest.attendance === "attending" ? "Hadir"
                : guest.attendance === "not_attending" ? "Tidak hadir" : "Belum konfirmasi";
              const status = guest.sent_at ? "Ditandai terkirim" : guest.opened_at ? "Link WhatsApp dibuka" : "Belum dikirim";
              return (
                <li key={guest.id} className="grid gap-3 p-4 sm:p-5">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <p className="font-semibold [overflow-wrap:anywhere]">{guest.display_name}</p>
                    <p className="text-sm text-muted-foreground">{status} · RSVP {rsvp.toLowerCase()}</p>
                  </div>
                  <DistributionControls invitationId={invitationId} guestId={guest.id} url={url} message={message}
                    phone={guest.phone_number} sent={Boolean(guest.sent_at)} previewPath={`${path}/pratinjau/${guest.id}`} />
                </li>
              );
            })}
          </ul>
        ) : <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          {page > 1 ? "Tidak ada tamu di halaman ini." : "Tambahkan tamu untuk membuat link personal."}
        </p>}
      </section>
      {page > 1 || (data.guests.length > PAGE_SIZE && page < MAX_PAGE) ? (
        <nav aria-label="Halaman distribusi" className="flex flex-wrap gap-4 text-sm">
          {page > 1 ? <Link href={`${path}?halaman=${page - 1}`} className="inline-flex min-h-11 items-center underline">Sebelumnya</Link> : null}
          {data.guests.length > PAGE_SIZE && page < MAX_PAGE
            ? <Link href={`${path}?halaman=${page + 1}`} className="inline-flex min-h-11 items-center underline">Berikutnya</Link>
            : null}
        </nav>
      ) : null}
    </main>
  );
}
