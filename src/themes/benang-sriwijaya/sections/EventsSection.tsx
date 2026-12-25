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

/** Weekday and month flank the day, as on a formal invitation. */
function EventDate({ value }: { value: string }) {
  const date = new Date(`${value}T00:00:00Z`);
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { ...options, timeZone: "UTC" }).format(date);
  return (
    <time className="bs-event-date" dateTime={value}>
      <span>{format({ weekday: "long" })}</span>{" "}
      <strong>{format({ day: "numeric" })}</strong>{" "}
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
    <Section id="bs-acara" labelledBy="bs-acara-heading" tone="blush" className="bs-gathering">
      <SectionHeading id="bs-acara-heading" title="Rangkaian acara">
        <p>Informasi acara untuk hadir dan berbagi waktu bersama.</p>
      </SectionHeading>
      <ol className="bs-event-list">
        {events.map((event) => {
          const dateIsValid = validEventDate(event.eventDate);
          const start = normalizedEventTime(event.startTime);
          const end = normalizedEventTime(event.endTime);
          const mapUrl = mapsEnabled ? usableExternalUrl(event.mapsUrl) : null;
          return (
            <li key={event.id} data-event-item={event.id} className="bs-event">
              <div className="bs-event-main">
                {dateIsValid ? <EventDate value={event.eventDate} /> : null}
                <h3>{event.title}</h3>
                {start ? <p className="bs-event-time">{`${start}${end ? ` – ${end}` : ""} ${timeZoneLabel(timeZone)}`}</p> : null}
              </div>
              <div className="bs-event-place">
                {event.venueName ? <p className="bs-event-venue">{event.venueName}</p> : null}
                {event.address ? <p className="bs-event-address">{event.address}</p> : null}
                {mapUrl ? <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="bs-text-action" aria-label={`Buka Maps untuk ${event.title}`}>Buka Maps <ExternalArrowIcon /></a> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
