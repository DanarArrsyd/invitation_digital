import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { ConfirmDeleteForm } from "@/components/admin/confirm-delete-form";
import { FormField } from "@/components/admin/form-field";
import { FormMessage } from "@/components/admin/form-message";
import { SubmitButton } from "@/components/admin/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { GUEST_CATEGORIES, isGuestCategory } from "@/lib/portal/guests";
import { CHECKOUT_PORTAL_PATH } from "@/lib/portal/paths";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

import { deletePortalGuest, savePortalGuest } from "./actions";

type Guest = Database["public"]["Functions"]["list_checkout_portal_guests"]["Returns"][number]["guests"][number];

const PAGE_SIZE = 20;
const MAX_PAGE = 10000;
const FEEDBACK = {
  saved: { tone: "success", message: "Data tamu tersimpan." },
  deleted: { tone: "success", message: "Tamu dihapus." },
  invalid: { tone: "error", message: "Periksa nama, kategori, dan panjang catatan." },
  phone: { tone: "error", message: "Periksa nomor WhatsApp, atau kosongkan kolom tersebut." },
  duplicate: { tone: "error", message: "Tamu dengan data yang sama sudah ada." },
  "save-error": { tone: "error", message: "Perubahan belum tersimpan. Coba lagi." },
  "delete-error": { tone: "error", message: "Tamu belum bisa dihapus. Muat ulang daftar dan coba lagi." },
} as const;

function CategoryField({ id, value, filter }: { id: string; value: string; filter?: boolean }) {
  const items = filter ? { all: "Semua kategori", ...GUEST_CATEGORIES } : { none: "Tanpa kategori", ...GUEST_CATEGORIES };
  return (
    <FormField id={id} label="Kategori">
      <Select name="category" defaultValue={value} items={items}>
        <SelectTrigger id={id} className="min-h-11 w-full text-base sm:text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="start">
          {Object.entries(items).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
    </FormField>
  );
}

function GuestForm({ invitationId, guest }: { invitationId: string; guest?: Guest }) {
  const suffix = guest?.id ?? "new";
  return (
    <form action={savePortalGuest.bind(null, invitationId)} className="grid min-w-0 gap-4 sm:grid-cols-2">
      <input type="hidden" name="guestId" value={guest?.id ?? ""} />
      <FormField id={`guest-name-${suffix}`} label="Nama tamu">
        <Input id={`guest-name-${suffix}`} name="name" required maxLength={200} defaultValue={guest?.display_name}
          className="min-h-11 text-base" />
      </FormField>
      <FormField id={`guest-phone-${suffix}`} label="Nomor WhatsApp (opsional)">
        <Input id={`guest-phone-${suffix}`} name="phone" type="tel" maxLength={40} defaultValue={guest?.phone_number ?? ""}
          className="min-h-11 text-base" />
      </FormField>
      <CategoryField id={`guest-category-${suffix}`} value={guest?.category ?? "none"} />
      <FormField id={`guest-notes-${suffix}`} label="Catatan (opsional)" className="sm:col-span-2">
        <Textarea id={`guest-notes-${suffix}`} name="notes" maxLength={300} defaultValue={guest?.notes ?? ""} />
      </FormField>
      <SubmitButton className="min-h-11 w-fit">{guest ? "Simpan perubahan" : "Tambah tamu"}</SubmitButton>
    </form>
  );
}

export default async function PortalGuestsPage({ params, searchParams }: {
  params: Promise<{ invitationId: string }>;
  searchParams: Promise<{ q?: string; category?: string; halaman?: string; hasil?: string }>;
}) {
  if (!isCheckoutPortalEnabled()) notFound();
  const id = z.uuid().safeParse((await params).invitationId);
  if (!id.success) notFound();

  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect(CHECKOUT_PORTAL_PATH);

  const input = await searchParams;
  const q = typeof input.q === "string" ? input.q.trim().slice(0, 100) : "";
  const category = isGuestCategory(input.category) ? input.category : null;
  const requestedPage = Number(input.halaman);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, MAX_PAGE) : 1;
  const { data, error } = await supabase.rpc("list_checkout_portal_guests", {
    p_invitation_id: id.data, p_search: q, p_category: category, p_offset: (page - 1) * PAGE_SIZE,
  }).maybeSingle();
  if (error?.message === "checkout_forbidden" || error?.code === "42501" || (!error && !data)) notFound();
  const path = `${CHECKOUT_PORTAL_PATH}/tamu/${id.data}`;

  if (error || !data) {
    return (
      <main className="mx-auto grid w-full max-w-3xl gap-4 px-4 py-8 sm:px-6">
        <Link href={CHECKOUT_PORTAL_PATH} className="w-fit text-sm underline underline-offset-4">Kembali ke portal</Link>
        <FormMessage tone="error">Daftar tamu belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.</FormMessage>
      </main>
    );
  }
  function pageHref(nextPage: number) {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (category) query.set("category", category);
    if (nextPage > 1) query.set("halaman", String(nextPage));
    return query.size ? `${path}?${query}` : path;
  }

  const downloadQuery = new URLSearchParams({ kind: "guests" });
  if (q) downloadQuery.set("q", q);
  if (category) downloadQuery.set("category", category);

  const guests = data.guests.slice(0, PAGE_SIZE);
  const hasNext = data.guests.length > PAGE_SIZE && page < MAX_PAGE;
  const status = typeof input.hasil === "string" && Object.hasOwn(FEEDBACK, input.hasil)
    ? FEEDBACK[input.hasil as keyof typeof FEEDBACK]
    : null;

  return (
    <main className="mx-auto grid w-full max-w-3xl gap-5 px-4 py-8 sm:px-6 sm:py-12">
      <Link href={CHECKOUT_PORTAL_PATH} className="inline-flex min-h-11 w-fit items-center text-sm underline underline-offset-4">Kembali ke portal</Link>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Daftar tamu</h1>
        <p className="mt-1 text-sm text-muted-foreground [overflow-wrap:anywhere]">{data.invitation_title}</p>
      </header>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link href={`${path}/csv`} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">Impor dan ekspor CSV</Link>
        <a href={`${path}/csv/unduh?${downloadQuery}`} download className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
          {q || category ? "Unduh hasil filter" : "Unduh daftar tamu"}
        </a>
      </div>
      {status ? <FormMessage tone={status.tone}>{status.message}</FormMessage> : null}
      <details className="rounded-xl border bg-card">
        <summary className="min-h-11 cursor-pointer px-4 py-3 text-sm font-semibold sm:px-5">Tambah tamu</summary>
        <div className="border-t p-4 sm:p-5"><GuestForm invitationId={id.data} /></div>
      </details>
      <section className="grid gap-4" aria-labelledby="guest-list-heading">
        <h2 id="guest-list-heading" className="text-lg font-semibold">Tamu undangan</h2>
        <form action={path} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,12rem)_auto] sm:items-end">
          <FormField id="search-guest" label="Cari nama">
            <Input id="search-guest" name="q" type="search" defaultValue={q} maxLength={100} className="min-h-11 text-base" />
          </FormField>
          <CategoryField id="filter-category" value={category ?? "all"} filter />
          <Button type="submit" variant="outline" className="min-h-11 w-fit">Tampilkan</Button>
        </form>
        {guests.length ? (
          <ul className="divide-y rounded-xl border bg-card">
            {guests.map((guest) => (
              <li key={guest.id} className="grid min-w-0 gap-3 p-4 sm:p-5">
                <div className="min-w-0 text-sm">
                  <p className="font-semibold [overflow-wrap:anywhere]">{guest.display_name}</p>
                  <p className="mt-1 text-muted-foreground">
                    {isGuestCategory(guest.category) ? GUEST_CATEGORIES[guest.category] : "Tanpa kategori"}
                    {guest.phone_number ? ` · +${guest.phone_number}` : ""}
                  </p>
                  {guest.notes ? <p className="mt-1 whitespace-pre-wrap text-muted-foreground [overflow-wrap:anywhere]">{guest.notes}</p> : null}
                </div>
                <details className="rounded-lg border">
                  <summary className="min-h-11 cursor-pointer px-3 py-3 text-sm font-medium">Edit tamu</summary>
                  <div className="grid gap-4 border-t p-3">
                    <GuestForm invitationId={id.data} guest={guest} />
                    <div className="[&_button]:min-h-11">
                      <ConfirmDeleteForm
                        action={deletePortalGuest.bind(null, id.data)}
                        hiddenFields={{ guestId: guest.id }}
                        title="Hapus tamu?"
                        description="Tamu dihapus dari daftar dan link personalnya berhenti mengenali nama tamu."
                        triggerLabel="Hapus tamu"
                      />
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
            {q || category || page > 1 ? "Tidak ada tamu di hasil ini." : "Belum ada tamu. Tambahkan nama untuk mulai menyusun daftar."}
          </p>
        )}
      </section>
      {page > 1 || hasNext ? (
        <nav aria-label="Halaman tamu" className="flex flex-wrap gap-4 text-sm">
          {page > 1 ? <Link className="inline-flex min-h-11 items-center underline" href={pageHref(page - 1)}>Sebelumnya</Link> : null}
          {hasNext ? <Link className="inline-flex min-h-11 items-center underline" href={pageHref(page + 1)}>Berikutnya</Link> : null}
        </nav>
      ) : null}
    </main>
  );
}
