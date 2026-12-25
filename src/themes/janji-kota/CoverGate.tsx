"use client";

import type { ReactNode } from "react";
import { useInvitationCover } from "@/themes/shared/use-invitation-cover";
import { FloatingNav, type NavItem } from "./components/FloatingNav";

function formatEventDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  }).format(date);
}

export function CoverGate({
  invitationId, label, displayName, eventDate, guestDisplayName,
  musicEnabled, musicUrl, navItems, children,
}: {
  invitationId: string;
  label: string;
  displayName: string;
  eventDate: string | null;
  guestDisplayName: string | null;
  musicEnabled: boolean;
  musicUrl: string | null;
  navItems: NavItem[];
  children: ReactNode;
}) {
  const { opened, playing, canPlayMusic, audioRef, contentRef, openInvitation, toggleMusic } =
    useInvitationCover({ invitationId, musicEnabled, musicUrl });
  const dateLabel = formatEventDate(eventDate);
  const names = displayName.split(/\s+&\s+/);

  return (
    <div className="jk-gate" data-opened={opened}>
      {canPlayMusic ? <audio ref={audioRef} src={musicUrl ?? undefined} loop preload="none" /> : null}
      <div id="jk-cover" className="jk-cover" aria-hidden={opened || undefined} inert={opened}>
        <div className="jk-cover-frame">
          <div className="jk-cover-layout">
            <p className="jk-cover-label">{label}</p>
            <h1 className="jk-cover-names" data-count={names.length === 2 ? 2 : 1}>
              {names.length === 2 ? <><span>{names[0]}</span><span className="sr-only"> &amp; </span><span>{names[1]}</span></> : <span>{displayName}</span>}
            </h1>
            {/* Two routes that become one; a single line when the invitation has one name. */}
            <svg className="jk-cover-route" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              {names.length === 2 ? <path className="jk-route-steel" d="M285 0V60Q285 100 245 100H190Q150 100 150 140V200" /> : null}
              <path className="jk-route-lamp" d="M15 0V60Q15 100 55 100H110Q150 100 150 140V200" />
            </svg>
            <div className="jk-cover-stop">{dateLabel ? <time dateTime={eventDate ?? undefined}>{dateLabel}</time> : <span>Tanggal menyusul</span>}</div>
            <div className="jk-cover-recipient">
              <div><p>Kepada Yth.</p><p className="jk-guest-name">{guestDisplayName || "Bapak/Ibu/Saudara/i"}</p></div>
              <button type="button" className="jk-action" onClick={openInvitation} disabled={opened} aria-controls="jk-content">Buka Undangan</button>
            </div>
          </div>
        </div>
      </div>
      <div id="jk-content" className="jk-content" ref={contentRef} tabIndex={-1} role="region" aria-label="Isi undangan" hidden={!opened}>{children}</div>
      {opened ? <FloatingNav items={navItems} /> : null}
      {opened && canPlayMusic ? (
        <button type="button" className="jk-music" onClick={toggleMusic} aria-label={playing ? "Jeda musik" : "Putar musik"} aria-pressed={playing}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false">
            {playing ? <path d="M6 5h4v14H6zm8 0h4v14h-4z" /> : <path d="M7 4v16l13-8z" />}
          </svg>
        </button>
      ) : null}
    </div>
  );
}
