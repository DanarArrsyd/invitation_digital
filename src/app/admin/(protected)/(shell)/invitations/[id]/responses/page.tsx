import Link from "next/link";
import { notFound } from "next/navigation";

import { ConfirmDeleteForm } from "@/components/admin/confirm-delete-form";
import { EmptyState } from "@/components/admin/empty-state";
import { FormMessage } from "@/components/admin/form-message";
import { StatStrip } from "@/components/admin/stat-strip";
import { SubmitButton } from "@/components/admin/submit-button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CHECKOUT_PORTAL_PATH } from "@/lib/portal/paths";
import { getRequiredPackageForFeature, PACKAGE_DEFINITIONS, type PackageKey } from "@/lib/packages/entitlements";
import { getInvitationAnalyticsSummary, getInvitationDetail, getInvitationResponses } from "@/server/invitations/queries";

import { deleteWishAction, hideWishAction, unhideWishAction } from "./actions";

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  });
}

export default async function ResponsesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const [{ rsvps, wishes }, detail] = await Promise.all([
    getInvitationResponses(id),
    getInvitationDetail(id),
  ]);
  if (!detail) notFound();
  const hasAnalytics = PACKAGE_DEFINITIONS[detail.invitation.package_key as PackageKey].capabilities.analytics;
  const analytics = hasAnalytics ? await getInvitationAnalyticsSummary(id).catch(() => null) : null;
  const analyticsPackage = getRequiredPackageForFeature("analytics");
  const attending = rsvps.filter((r) => r.attendance === "attending").length;
  const notAttending = rsvps.filter((r) => r.attendance === "not_attending").length;
  const hiddenWishes = wishes.filter((wish) => !wish.is_visible).length;

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <FormMessage tone="error" className="xl:col-span-2">{error}</FormMessage>

      <section className="flex min-w-0 flex-col gap-3 xl:col-span-2">
        <h2 className="sr-only">Angka</h2>
        <StatStrip
          label="Respons tamu"
          stats={[
            { label: "RSVP masuk", value: rsvps.length },
            { label: "Hadir", value: attending },
            { label: "Tidak hadir", value: notAttending },
            { label: "Ucapan", value: wishes.length },
          ]}
        />
        {hasAnalytics ? (
          <div className="grid gap-2">
            {analytics ? (
              <StatStrip
                label="Kunjungan"
                stats={[
                  { label: "Dibuka", value: analytics.totalOpens },
                  { label: "Pengunjung harian", value: analytics.uniqueDailyVisitors },
                  { label: "Buka sampul", value: analytics.coverOpened },
                ]}
              />
            ) : <FormMessage tone="error">Data kunjungan gagal dimuat. Muat ulang halaman.</FormMessage>}
            <Link prefetch={false} href={`${CHECKOUT_PORTAL_PATH}/akses/${id}`} className="inline-flex min-h-11 w-fit items-center text-sm font-medium underline underline-offset-4">
              Lihat kunjungan terbaru
            </Link>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Data kunjungan ada di {analyticsPackage ? PACKAGE_DEFINITIONS[analyticsPackage].label : "paket lebih tinggi"}.
          </p>
        )}
      </section>

      <section className="flex min-w-0 flex-col gap-3">
        <h2 className="text-sm font-semibold text-foreground">RSVP</h2>

        {rsvps.length === 0 ? (
          <EmptyState
            title="Belum ada RSVP"
            description="Muncul setelah undangan dibagikan."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Kehadiran</TableHead>
                  <TableHead>Dikirim</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rsvps.map((rsvp) => (
                  <TableRow key={rsvp.id}>
                    <TableCell className="font-medium">
                      {rsvp.guest_name ?? "Tanpa nama"}
                      {rsvp.guest_id ? (
                        <span className="ml-2 text-xs font-normal text-muted-foreground">link personal</span>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <Badge variant={rsvp.attendance === "attending" ? "default" : "secondary"}>
                        {rsvp.attendance === "attending" ? "Hadir" : "Tidak hadir"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDateTime(rsvp.created_at)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <section id="wishes" className="flex min-w-0 scroll-mt-28 flex-col gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="text-sm font-semibold text-foreground">Ucapan</h2>
          <p className="text-sm text-muted-foreground">
            Langsung tampil di undangan.
            {hiddenWishes > 0 ? ` ${hiddenWishes} disembunyikan.` : ""}
          </p>
        </div>

        {wishes.length === 0 ? (
          <EmptyState title="Belum ada ucapan" />
        ) : (
          <ul className="flex flex-col gap-3">
            {wishes.map((wish) => (
              <li
                key={wish.id}
                className={`flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-start sm:justify-between sm:px-5 ${
                  wish.is_visible ? "bg-card" : "border-dashed bg-muted/50 opacity-80"
                }`}
              >
                <div className="flex min-w-0 gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-xs font-semibold text-secondary-foreground uppercase"
                  >
                    {wish.guest_name.trim().charAt(0) || "?"}
                  </span>
                  <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{wish.guest_name}</p>
                    {!wish.is_visible ? <Badge variant="outline">Disembunyikan</Badge> : null}
                  </div>
                  <p className="mt-1 text-sm break-words whitespace-pre-line text-muted-foreground">{wish.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(wish.created_at)}</p>
                  </div>
                </div>

                <div className="flex shrink-0 gap-2">
                  <form action={wish.is_visible ? hideWishAction : unhideWishAction}>
                    <input type="hidden" name="id" value={wish.id} />
                    <input type="hidden" name="invitationId" value={id} />
                    <SubmitButton variant="outline" size="sm">
                      {wish.is_visible ? "Sembunyikan" : "Tampilkan"}
                    </SubmitButton>
                  </form>

                  <ConfirmDeleteForm
                    action={deleteWishAction}
                    hiddenFields={{ id: wish.id, invitationId: id }}
                    title="Hapus ucapan ini?"
                    description={`Ucapan dari ${wish.guest_name} dihapus permanen. Atau pakai Sembunyikan.`}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
