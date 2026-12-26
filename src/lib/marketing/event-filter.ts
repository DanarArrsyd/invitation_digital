import { EVENT_TYPES, isEventType, type EventType } from "./event-types";

interface HasEventTypes {
  eventTypes: readonly EventType[];
}

/** The `?acara=` value of a URL search string; null (every design) when missing or unknown. */
export function readEventFilter(search: string): EventType | null {
  const value = new URLSearchParams(search).get("acara");
  return isEventType(value) ? value : null;
}

/** The same search string with `?acara=` replaced, keeping campaign parameters such as utm_source. */
export function withEventFilter(search: string, eventType: EventType | null): string {
  const params = new URLSearchParams(search);
  if (eventType) params.set("acara", eventType);
  else params.delete("acara");
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function filterByEvent<T extends HasEventTypes>(templates: readonly T[], eventType: EventType | null): T[] {
  return eventType ? templates.filter((template) => template.eventTypes.includes(eventType)) : [...templates];
}

export function countByEvent(templates: readonly HasEventTypes[]): Record<EventType, number> {
  return Object.fromEntries(
    EVENT_TYPES.map((type) => [type, filterByEvent(templates, type).length]),
  ) as Record<EventType, number>;
}
