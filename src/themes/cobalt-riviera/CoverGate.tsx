"use client";

import type { ReactNode } from "react";

import { MusicDisc } from "@/themes/shared/MusicDisc";
import { useInvitationCover } from "@/themes/shared/use-invitation-cover";

import { RecedingWaves } from "./components/RecedingWaves";
import { RouteNavigation, type RivieraRouteItem } from "./components/RouteNavigation";
import { SunMark } from "./components/SunMark";

function formatEventDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

interface CoverGateProps {
  invitationId: string;
  label: string;
  intro: string;
  displayName: string;
  eventDate: string | null;
  guestDisplayName: string | null;
  musicEnabled: boolean;
  musicUrl: string | null;
  routeItems: RivieraRouteItem[];
  children: ReactNode;
}

export function CoverGate({
  invitationId,
  label,
  intro,
  displayName,
  eventDate,
  guestDisplayName,
  musicEnabled,
  musicUrl,
  routeItems,
  children,
}: CoverGateProps) {
  const {
    opened,
    playing,
    canPlayMusic,
    audioRef,
    contentRef,
    openInvitation,
    toggleMusic,
  } = useInvitationCover({ invitationId, musicEnabled, musicUrl });
  const dateLabel = formatEventDate(eventDate);
  const names = displayName.split(/\s+&\s+/);

  return (
    <div className="cr-gate" data-opened={opened}>
      {canPlayMusic ? <audio ref={audioRef} src={musicUrl ?? undefined} loop preload="none" /> : null}

      <div id="cr-cover" className="cr-cover" aria-hidden={opened || undefined} inert={opened}>
        <RecedingWaves names={displayName} />

        <div className="cr-cover-frame">
          <header className="cr-cover-masthead">
            <span lang="it">Saluti dalla Costa</span>
            <span>{label}</span>
          </header>

          <div className="cr-cover-stage">
            <p className="cr-cover-intro">{intro}</p>
            <h1 className="cr-cover-names cr-script">
              {names.length === 2 ? (
                <>
                  <span>{names[0]}</span>
                  <span className="cr-cover-amp">&amp;</span>
                  <span>{names[1]}</span>
                </>
              ) : displayName}
            </h1>
            {dateLabel ? <time dateTime={eventDate ?? undefined}>{dateLabel}</time> : null}
          </div>

          <div className="cr-cover-recipient">
            <div>
              <p>Undangan untuk</p>
              <p className="cr-cover-guest-name">{guestDisplayName || "Bapak/Ibu/Saudara/i"}</p>
            </div>
            <button
              type="button"
              className="cr-cover-open"
              onClick={openInvitation}
              disabled={opened}
              aria-controls="cr-content"
            >
              <SunMark />
              <span>Buka undangan</span>
            </button>
          </div>
        </div>
      </div>

      <div
        id="cr-content"
        className="cr-content"
        ref={contentRef}
        tabIndex={-1}
        role="region"
        aria-label="Isi undangan"
        hidden={!opened}
      >
        {children}
      </div>

      {opened ? <RouteNavigation items={routeItems} /> : null}

      {opened && canPlayMusic ? (
        <MusicDisc playing={playing} onToggle={toggleMusic} className="cr-music" />
      ) : null}
    </div>
  );
}
