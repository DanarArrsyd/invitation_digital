import { CircleAlert, CircleCheck, CircleDashed, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ConfirmDeleteForm } from "@/components/admin/confirm-delete-form";
import { FormMessage } from "@/components/admin/form-message";
import { InvitationStatusBadge } from "@/components/admin/status-badge";
import { Panel, PanelBody, PanelFooter, SettingsSection } from "@/components/admin/settings-section";
import { SubmitButton } from "@/components/admin/submit-button";
import { findExpiryConflict } from "@/lib/invitations/expiry";
import { getPublishReadiness } from "@/lib/invitations/readiness";
import { effectiveInvitationStatus } from "@/lib/invitations/status";
import { resolveInvitationTimeZone, timeZoneOffsetHours } from "@/lib/invitations/time-zones";
import type { PackageKey } from "@/lib/packages/entitlements";
import { buildPublishedInvitationPath } from "@/lib/share/invitation-share";
import { getInvitationDetail } from "@/server/invitations/queries";
import { resolveInvitationFeatures } from "@/server/public/normalize";

import { CopyLinkButton } from "../guests/CopyLinkButton";
import { deleteInvitationAction, publishAction, unpublishAction } from "./actions";
import { ConfirmInvitationDeleteForm } from "./ConfirmInvitationDeleteForm";

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  });
}

function formatDay(date: Date, timeZone: string): string {
  return date.toLocaleDateString("id-ID", { dateStyle: "long", timeZone });
}

function daysUntil(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
}

export default async function PublishPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const detail = await getInvitationDetail(id);
  if (!detail) notFound();

  const { invitation } = detail;
  const status = effectiveInvitationStatus(invitation.status, invitation.expires_at);
  const isPublished = invitation.status === "published";
  const isLive = status === "published";
  const publicLink = isPublished
    ? buildPublishedInvitationPath({ slug: invitation.slug, publishedAt: invitation.published_at })
    : null;

  const monthsAfterPublish =
    (invitation.settings as { expiration?: { monthsAfterPublish?: number } } | null)?.expiration
      ?.monthsAfterPublish ?? 3;

  const timeZone = resolveInvitationTimeZone(invitation.settings);
  const expiryConflict = invitation.is_demo
    ? null
    : findExpiryConflict({
        expiresAt: invitation.expires_at,
        monthsAfterPublish,
        eventDates: [invitation.event_date, ...detail.events.map((event) => event.event_date)],
        utcOffsetHours: timeZoneOffsetHours(timeZone),
        now: new Date(),
      });

  const readiness = getPublishReadiness({
    features: resolveInvitationFeatures(invitation.package_key as PackageKey, invitation.settings),
    peopleCount: detail.people.length,
    eventCount: detail.events.length,
    hasCoverImage: Boolean(invitation.cover_image_path),
    hasMusic: Boolean(invitation.music_path),
    galleryCount: detail.gallery.length,
    giftCount: detail.gifts.length,
    storyCount: detail.stories.length,
    guestCount: detail.guests.length,
  });
  const missingRequired = readiness.filter((item) => !item.done && item.level === "required").length;
  const missingRecommended = readiness.filter((item) => !item.done && item.level === "recommended").length;

  return (
    <div className="flex flex-col">
      <FormMessage tone="error" className="mb-2">{error}</FormMessage>

      <SettingsSection
        id="status"
        title="Status & link"
        description="Undangan bisa dibuka tamu setelah diterbitkan dan otomatis berhenti di akhir masa berlaku."
      >
        <Panel>
          <PanelBody>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Status</span>
              <InvitationStatusBadge status={invitation.status} expiresAt={invitation.expires_at} />
            </div>
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
              <dt className="text-muted-foreground">Terakhir diterbitkan</dt>
              <dd className="text-foreground">{formatDateTime(invitation.published_at)}</dd>
              <dt className="text-muted-foreground">Berlaku sampai</dt>
              <dd className="text-foreground">
                {invitation.expires_at ? (
                  <>
                    {formatDateTime(invitation.expires_at)}
                    {isLive ? (
                      <span className="text-muted-foreground"> · {daysUntil(invitation.expires_at)} hari lagi</span>
                    ) : null}
                  </>
                ) : (
                  `${monthsAfterPublish} bulan sejak pertama kali diterbitkan`
                )}
              </dd>
            </dl>
            {expiryConflict ? (
              <div role="note" className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/5 px-4 py-3 text-sm">
                <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
                <div className="min-w-0 text-foreground">
                  <p className="font-medium">Masa berlaku habis sebelum acara selesai</p>
                  <p className="leading-6 text-muted-foreground">
                    Acara terakhir {formatDay(new Date(`${expiryConflict.lastEventDate}T00:00:00Z`), "UTC")}.{" "}
                    {expiryConflict.publishFrom
                      ? `Jika diterbitkan sekarang, undangan berhenti bisa dibuka pada ${formatDay(expiryConflict.expiresAt, timeZone)}. Terbitkan mulai ${formatDay(expiryConflict.publishFrom, timeZone)} supaya tetap aktif sampai acara selesai.`
                      : `Undangan berhenti bisa dibuka pada ${formatDay(expiryConflict.expiresAt, timeZone)}. Menerbitkan ulang tidak memperpanjang masa berlaku.`}
                  </p>
                </div>
              </div>
            ) : null}
            {publicLink ? (
              <div className="flex min-w-0 items-center gap-2 rounded-[10px] border border-border bg-[color-mix(in_oklch,var(--card),var(--muted)_40%)] py-1.5 pr-1.5 pl-3">
                <Link
                  href={publicLink}
                  target="_blank"
                  className="min-w-0 flex-1 truncate font-mono text-xs text-foreground hover:underline"
                >
                  {publicLink}
                </Link>
                <CopyLinkButton link={publicLink} />
              </div>
            ) : null}
          </PanelBody>
          <PanelFooter className="justify-between">
            <Link
              href={`/admin/invitations/${invitation.id}/preview`}
              target="_blank"
              className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Lihat pratinjau dulu<span className="sr-only"> (tab baru)</span>
            </Link>
            {isPublished ? (
              <ConfirmDeleteForm
                action={unpublishAction}
                hiddenFields={{ invitationId: invitation.id }}
                title="Tarik undangan dari publik?"
                description="Link undangan dan semua link personal tamu berhenti bisa dibuka sampai diterbitkan lagi. Data, RSVP dan ucapan tidak dihapus, dan masa berlaku tidak di-reset."
                triggerLabel="Tarik dari publik"
                confirmLabel="Ya, tarik"
                triggerVariant="outline"
                triggerSize="default"
              />
            ) : (
              <form action={publishAction}>
                <input type="hidden" name="invitationId" value={invitation.id} />
                <SubmitButton pendingText="Menerbitkan...">
                  {invitation.published_at ? "Terbitkan lagi" : "Terbitkan undangan"}
                </SubmitButton>
              </form>
            )}
          </PanelFooter>
        </Panel>
      </SettingsSection>

      {!invitation.is_demo ? (
        <SettingsSection
          id="delete"
          title="Hapus undangan"
          description="Data undangan dan seluruh respons tamu tetap tersimpan setelah masa berlaku habis, sampai admin menghapusnya."
        >
          <Panel>
            <PanelBody>
              <p className="text-sm text-muted-foreground">
                Penghapusan bersifat permanen dan mencakup data tamu, RSVP, ucapan, statistik, serta file media.
                {isPublished ? " Tarik undangan dari publik terlebih dahulu." : ""}
              </p>
            </PanelBody>
            {!isPublished ? (
              <PanelFooter className="justify-end">
                <ConfirmInvitationDeleteForm
                  action={deleteInvitationAction}
                  invitationId={invitation.id}
                  slug={invitation.slug}
                />
              </PanelFooter>
            ) : null}
          </Panel>
        </SettingsSection>
      ) : null}

      <SettingsSection
        id="readiness"
        title="Kesiapan"
        description={
          missingRequired > 0
            ? `${missingRequired} hal wajib belum lengkap. Undangan tetap bisa diterbitkan, tapi tamu akan melihat bagian yang kosong.`
            : missingRecommended > 0
              ? `Bagian wajib lengkap. ${missingRecommended} hal disarankan masih kosong.`
              : "Semua bagian sudah terisi."
        }
      >
        <Panel>
          <ul className="divide-y divide-border">
            {readiness.map((item) => {
              const Icon = item.done ? CircleCheck : item.level === "required" ? CircleAlert : CircleDashed;
              return (
                <li key={item.key} className="flex items-start gap-3 px-5 py-3.5 sm:px-6">
                  <Icon
                    aria-hidden="true"
                    className={`mt-0.5 size-4 shrink-0 ${
                      item.done ? "text-success" : item.level === "required" ? "text-destructive" : "text-muted-foreground"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {item.label}
                      <span className="sr-only">
                        {item.done ? " — sudah" : item.level === "required" ? " — wajib, belum" : " — disarankan, belum"}
                      </span>
                    </p>
                    {!item.done ? <p className="text-sm leading-6 text-muted-foreground">{item.hint}</p> : null}
                  </div>
                  {!item.done ? (
                    <Link
                      href={`/admin/invitations/${invitation.id}/${item.section}`}
                      className="shrink-0 rounded-lg px-2 py-1 text-sm font-medium text-foreground hover:bg-muted"
                    >
                      Lengkapi
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Panel>
      </SettingsSection>
    </div>
  );
}
