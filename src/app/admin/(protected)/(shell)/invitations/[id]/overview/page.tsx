import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Box, boxLink } from "@/components/admin/box";
import { daysUntil, eventCountdownLabel, formatDay, formatEventDate } from "@/components/admin/format";
import { ReadinessList } from "@/components/admin/readiness-list";
import { StatStrip } from "@/components/admin/stat-strip";
import { countPerDay, summarizeAttendance } from "@/lib/invitations/monitoring";
import { effectiveInvitationStatus } from "@/lib/invitations/status";
import { PACKAGE_DEFINITIONS, type PackageKey } from "@/lib/packages/entitlements";
import { buildPublishedInvitationPath } from "@/lib/share/invitation-share";
import { getInvitationAnalyticsSummary, getInvitationDetail, getInvitationResponses } from "@/server/invitations/queries";
import { getInvitationReadiness } from "@/server/invitations/readiness";

import { CopyLinkButton } from "../guests/CopyLinkButton";
import { AttendanceBar } from "./AttendanceBar";
import { RsvpTrend } from "./RsvpTrend";

export const metadata: Metadata = { title: "Ringkasan undangan" };

const TREND_DAYS = 14;
const LATEST_LIMIT = 5;

export default async function InvitationOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [detail, { rsvps, wishes }] = await Promise.all([getInvitationDetail(id), getInvitationResponses(id)]);
  if (!detail) notFound();

  const { invitation, guests } = detail;
  const base = `/admin/invitations/${id}`;
  const hasAnalytics = PACKAGE_DEFINITIONS[invitation.package_key as PackageKey].capabilities.analytics;
  const visits = hasAnalytics ? await getInvitationAnalyticsSummary(id).catch(() => null) : null;

  const attendance = summarizeAttendance(guests, rsvps);
  const answeredShare = guests.length > 0 ? `${Math.round((attendance.answered / guests.length) * 100)}%` : undefined;
  const readiness = getInvitationReadiness(detail);
  const status = effectiveInvitationStatus(invitation.status, invitation.expires_at);
  const isLive = status === "published";
  const link = isLive ? buildPublishedInvitationPath({ slug: invitation.slug, publishedAt: invitation.published_at }) : null;

  const schedule = [
    { label: "Acara", value: formatEventDate(invitation.event_date), note: eventCountdownLabel(invitation.event_date) },
    {
      label: "Aktif sampai",
      value: invitation.expires_at ? formatDay(invitation.expires_at) : "Belum terbit",
      note: isLive && invitation.expires_at ? `${daysUntil(invitation.expires_at)} hari lagi` : null,
    },
    { label: "Tempat", value: invitation.venue_summary || "Belum diisi", note: null },
  ];

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <StatStrip
        label="Angka utama"
        stats={[
          { label: "Tamu", value: guests.length },
          { label: "Sudah jawab", value: attendance.answered, note: answeredShare },
          { label: "Ucapan", value: wishes.length },
          ...(visits ? [
            { label: "Dibuka", value: visits.totalOpens },
            { label: "Pengunjung harian", value: visits.uniqueDailyVisitors },
          ] : []),
        ]}
      />
      {hasAnalytics && !visits ? <p role="status" className="text-sm text-destructive">Data kunjungan gagal dimuat. Muat ulang halaman.</p> : null}

      <div className="grid items-start gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="grid min-w-0 gap-4 sm:gap-5 lg:grid-cols-2">
          <Box
            id="attendance"
            title="Kehadiran"
            action={attendance.pending > 0 ? <Link href={`${base}/guests?rsvp=pending`} className={boxLink}>Cek tamu</Link> : null}
          >
            <AttendanceBar summary={attendance} />
          </Box>
          <Box id="trend" title={`RSVP ${TREND_DAYS} hari`}>
            <RsvpTrend days={countPerDay(rsvps.map((rsvp) => rsvp.created_at), TREND_DAYS)} />
          </Box>

          <Box id="latest-rsvps" title="RSVP terbaru" action={rsvps.length > 0 ? <Link href={`${base}/responses`} className={boxLink}>Lihat semua</Link> : null}>
            {rsvps.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">Belum ada RSVP.</p>
            ) : (
              <ul className="divide-y divide-border">
                {rsvps.slice(0, LATEST_LIMIT).map((rsvp) => (
                  <li key={rsvp.id} className="flex min-h-11 items-center justify-between gap-3 px-4 py-1.5 text-sm">
                    <span className="min-w-0 truncate font-medium">{rsvp.guest_name ?? "Tanpa nama"}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">{rsvp.attendance === "attending" ? "Hadir" : "Tidak hadir"}</span> · {formatDay(rsvp.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Box>
          <Box id="latest-wishes" title="Ucapan terbaru" action={wishes.length > 0 ? <Link href={`${base}/responses#wishes`} className={boxLink}>Lihat semua</Link> : null}>
            {wishes.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">Belum ada ucapan.</p>
            ) : (
              <ul className="divide-y divide-border">
                {wishes.slice(0, LATEST_LIMIT).map((wish) => (
                  <li key={wish.id} className="px-4 py-2 text-sm">
                    <p className="flex justify-between gap-3">
                      <span className="min-w-0 truncate font-medium">{wish.guest_name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{wish.is_visible ? formatDay(wish.created_at) : "Disembunyikan"}</span>
                    </p>
                    <p className="truncate text-muted-foreground">{wish.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </Box>
        </div>

        <div className="grid min-w-0 gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-1">
          <Box id="schedule-summary" title="Jadwal">
            <dl className="divide-y divide-border">
              {schedule.map(({ label, value, note }) => (
                <div key={label} className="px-4 py-2.5 text-sm">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="font-medium break-words">{value}{note ? <span className="font-normal text-muted-foreground"> · {note}</span> : null}</dd>
                </div>
              ))}
            </dl>
            {link ? <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/55 px-4 py-2 text-sm"><span className="truncate text-muted-foreground">/{invitation.slug}</span><CopyLinkButton link={link} /></div> : null}
          </Box>
          <ReadinessList id="overview-readiness" invitationId={id} items={readiness} />
        </div>
      </div>
    </div>
  );
}
