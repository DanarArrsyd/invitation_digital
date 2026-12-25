const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setUTCMonth(result.getUTCMonth() + months);
  return result;
}

/** `expires_at` for a first publish at `publishedAt`. */
export function computeExpiresAt(publishedAt: Date, monthsAfterPublish: number): Date {
  return addMonths(publishedAt, monthsAfterPublish);
}

export type ExpiryConflict = {
  /** Last event day, `YYYY-MM-DD`. */
  lastEventDate: string;
  expiresAt: Date;
  /** Earliest first publish that covers the event; null once the expiry is fixed. */
  publishFrom: Date | null;
};

/**
 * Finds an invitation that would stop opening before its last event day is
 * over. Without a stored expiry, it assumes the invitation is published now.
 */
export function findExpiryConflict(input: {
  expiresAt: string | null;
  monthsAfterPublish: number;
  /** `YYYY-MM-DD` dates, in the invitation's time zone. */
  eventDates: readonly (string | null)[];
  utcOffsetHours: number;
  now: Date;
}): ExpiryConflict | null {
  const lastEventDate = input.eventDates.filter((date): date is string => Boolean(date)).sort().at(-1);
  if (!lastEventDate) return null;

  const eventEnd = new Date(Date.parse(`${lastEventDate}T00:00:00Z`) + DAY_MS - input.utcOffsetHours * HOUR_MS);
  const expiresAt = input.expiresAt
    ? new Date(input.expiresAt)
    : computeExpiresAt(input.now, input.monthsAfterPublish);
  if (expiresAt >= eventEnd) return null;

  return {
    lastEventDate,
    expiresAt,
    publishFrom: input.expiresAt ? null : addMonths(eventEnd, -input.monthsAfterPublish),
  };
}
