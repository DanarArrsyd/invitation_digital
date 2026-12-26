import assert from "node:assert/strict";
import test from "node:test";

import { countPerDay, sortByDeadline, summarizeAttendance, workDeadline } from "../src/lib/invitations/monitoring.ts";

const item = (id, reason, eventDate, expiresAt = null) => ({ id, reason, invitation: { eventDate, expiresAt } });

test("work is ordered by the nearest deadline, then undated, then past dates", () => {
  const sorted = sortByDeadline([
    item("past", "draft", "2026-12-01"),
    item("undated", "draft", null),
    item("february", "draft", "2027-02-14"),
    item("expiring", "expiring", "2026-10-11", "2027-01-02T03:00:00Z"),
    item("january", "no_guests", "2027-01-10"),
    item("today", "draft", "2026-12-26"),
  ], "2026-12-26");
  assert.deepEqual(sorted.map(({ id }) => id), ["today", "expiring", "january", "february", "undated", "past"]);
});

test("an expiring invitation is due on its Jakarta expiry date", () => {
  assert.equal(workDeadline(item("x", "expiring", "2026-10-11", "2027-01-01T18:00:00Z")), "2027-01-02");
  assert.equal(workDeadline(item("x", "draft", "2026-10-11", "2027-01-01T18:00:00Z")), "2026-10-11");
});

test("attendance counts general RSVPs and keeps unanswered guests separate", () => {
  const guests = [{ id: "a" }, { id: "b" }, { id: "c" }];
  const rsvps = [
    { guest_id: "a", attendance: "attending" },
    { guest_id: "b", attendance: "not_attending" },
    { guest_id: null, attendance: "attending" },
  ];
  assert.deepEqual(summarizeAttendance(guests, rsvps), { attending: 2, notAttending: 1, answered: 2, pending: 1 });
  assert.deepEqual(summarizeAttendance([], []), { attending: 0, notAttending: 0, answered: 0, pending: 0 });
});

test("daily counts use Jakarta days and include empty days", () => {
  const now = Date.parse("2026-12-26T05:00:00Z");
  const days = countPerDay(["2026-12-25T18:00:00Z", "2026-12-26T01:00:00Z", "2026-12-23T01:00:00Z", "2026-11-01T01:00:00Z"], 4, now);
  assert.deepEqual(days, [
    { date: "2026-12-23", count: 1 },
    { date: "2026-12-24", count: 0 },
    { date: "2026-12-25", count: 0 },
    { date: "2026-12-26", count: 2 },
  ]);
});
