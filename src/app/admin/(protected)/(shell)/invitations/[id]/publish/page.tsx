import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ConfirmDeleteForm } from "@/components/admin/confirm-delete-form";
import { FormMessage } from "@/components/admin/form-message";
import { InvitationStatusBadge } from "@/components/admin/status-badge";
import { Panel, PanelBody, PanelFooter, SettingsSection } from "@/components/admin/settings-section";
import { ReadinessList } from "@/components/admin/readiness-list";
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
  if (!iso) return "Belum pernah";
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

  return (
    <div className="grid items-start gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0">
      <FormMessage tone="error" className="mb-2">{error}</FormMessage>

      <SettingsSection
        id="status"
        title="Status & link"
        description="Aktif setelah terbit sampai masa berlaku habis."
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
              <div className="flex min-w-0 items-center gap-2 rounded-[10px] border border-border bg-muted/50 py-1.5 pr-1.5 pl-3">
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
              Pratinjau<span className="sr-only"> (tab baru)</span>
            </Link>
            {isPublished ? (
              <ConfirmDeleteForm
                action={unpublishAction}
                hiddenFields={{ invitationId: invitation.id }}
                title="Tarik undangan?"
                description="Semua link mati sampai diterbitkan lagi. Data tetap aman, masa berlaku tetap berjalan."
                triggerLabel="Tarik"
                confirmLabel="Ya, tarik"
                triggerVariant="outline"
                triggerSize="default"
              />
            ) : (
              <form action={publishAction}>
                <input type="hidden" name="invitationId" value={invitation.id} />
                <SubmitButton pendingText="Menerbitkan...">
                  {invitation.published_at ? "Terbitkan lagi" : "Terbitkan"}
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
          description="Permanen."
        >
          <Panel>
            <PanelBody>
              <p className="text-sm text-muted-foreground">
                Tamu, RSVP, ucapan, statistik, dan semua file ikut terhapus.
                {isPublished ? " Tarik undangan dulu." : ""}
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

      </div>
      <ReadinessList id="publish-readiness" invitationId={invitation.id} items={readiness} />
    </div>
  );
}
