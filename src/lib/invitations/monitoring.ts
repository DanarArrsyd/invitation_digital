/** `YYYY-MM-DD` in Jakarta time, the calendar day the admin works in. */
export function jakartaDate(value: string | number | Date): string {
  return new Date(value).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

export interface AttendanceSummary {
  attending: number;
  notAttending: number;
  /** Invited guests who have not answered yet. */
  pending: number;
  /** Invited guests who answered through their personal link. */
  answered: number;
}

/**
 * Attendance over everyone known: every RSVP (personal or general link) plus
 * the invited guests who have not answered.
 */
export function summarizeAttendance(
  guests: readonly { id: string }[],
  rsvps: readonly { guest_id: string | null; attendance: string }[],
): AttendanceSummary {
  const answeredIds = new Set(rsvps.map((rsvp) => rsvp.guest_id));
  const answered = guests.filter((guest) => answeredIds.has(guest.id)).length;
  const attending = rsvps.filter((rsvp) => rsvp.attendance === "attending").length;
  return { attending, notAttending: rsvps.length - attending, answered, pending: guests.length - answered };
}

/** How many timestamps fall on each of the last `days` Jakarta days, oldest first. */
export function countPerDay(timestamps: readonly string[], days: number, now = Date.now()): { date: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const timestamp of timestamps) {
    const date = jakartaDate(timestamp);
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  return Array.from({ length: days }, (_, index) => {
    const date = jakartaDate(now - (days - 1 - index) * 86_400_000);
    return { date, count: counts.get(date) ?? 0 };
  });
}

interface WorkItem {
  reason: "expiring" | "draft" | "no_guests";
  invitation: { eventDate: string | null; expiresAt: string | null };
}

/** The date that makes a work item urgent: end of the active period, otherwise the event. */
export function workDeadline({ reason, invitation }: WorkItem): string | null {
  if (reason === "expiring" && invitation.expiresAt) return jakartaDate(invitation.expiresAt);
  return invitation.eventDate;
}

/** Nearest deadline first, then items without a date, then dates already past. */
export function sortByDeadline<T extends WorkItem>(items: readonly T[], today = jakartaDate(Date.now())): T[] {
  const rank = (date: string | null) => (date === null ? 1 : date >= today ? 0 : 2);
  return [...items].sort((a, b) => {
    const [first, second] = [workDeadline(a), workDeadline(b)];
    if (rank(first) !== rank(second)) return rank(first) - rank(second);
    if (first === null || second === null) return 0;
    return rank(first) === 0 ? first.localeCompare(second) : second.localeCompare(first);
  });
}
