import type { InvitationEvent } from "@/types/invitation";
import {
  normalizedEventTime,
  timeZoneLabel,
  validEventDate,
  type InvitationTimeZone,
} from "@/themes/shared/calendar";
import { usableExternalUrl } from "@/themes/shared/external-url";
import { ExternalArrowIcon } from "@/themes/shared/action-icons";

import { Section } from "../components/Section";
import { SectionHeading } from "../components/SectionHeading";

/** The day fills the ticket; month and year follow on their own line. */
function TicketDate({ value }: { value: string }) {
  const date = new Date(`${value}T00:00:00Z`);
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { ...options, timeZone: "UTC" }).format(date);
  return (
    <time dateTime={value}>
      <span className="rc-event-day">{format({ day: "numeric" })}</span>{" "}
      <span>{format({ month: "long", year: "numeric" })}</span>
    </time>
  );
}

export function EventsSection({ events, mapsEnabled, timeZone }: {
  events: InvitationEvent[];
  mapsEnabled: boolean;
  timeZone?: InvitationTimeZone;
}) {
  if (events.length === 0) return null;

  return (
    <Section id="rc-acara" labelledBy="rc-acara-heading" tone="blush" className="rc-gathering">
      <SectionHeading id="rc-acara-heading" title="Rangkaian acara">
        <p>Informasi acara untuk hadir dan berbagi waktu bersama.</p>
      </SectionHeading>
      {/* Tickets sit side by side; the strip itself takes focus so keyboards can scroll it. */}
      <ol className="rc-event-list" data-count={events.length} tabIndex={events.length > 1 ? 0 : undefined} aria-label={events.length > 1 ? "Tiket acara, geser untuk melihat semua" : undefined}>
        {events.map((event, index) => {
          const dateIsValid = validEventDate(event.eventDate);
          const start = normalizedEventTime(event.startTime);
          const end = normalizedEventTime(event.endTime);
          const mapUrl = mapsEnabled ? usableExternalUrl(event.mapsUrl) : null;
          return (
            <li key={event.id} data-event-item={event.id} className="rc-event">
              <div className="rc-event-main">
                <p className="rc-event-index">{`${index + 1} dari ${events.length}`}</p>
                <h3>{event.title}</h3>
                {dateIsValid ? <TicketDate value={event.eventDate} /> : null}
                {start ? <p className="rc-event-time">{`${start}${end ? ` – ${end}` : ""} ${timeZoneLabel(timeZone)}`}</p> : null}
              </div>
              <div className="rc-event-place">
                {event.venueName ? <p className="rc-event-venue">{event.venueName}</p> : null}
                {event.address ? <p className="rc-event-address">{event.address}</p> : null}
                {mapUrl ? <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="rc-text-action" aria-label={`Buka Maps untuk ${event.title}`}>Buka Maps <ExternalArrowIcon /></a> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
