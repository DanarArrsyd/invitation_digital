import assert from "node:assert/strict";
import test from "node:test";
import { computeExpiresAt, findExpiryConflict } from "../src/lib/invitations/expiry.ts";

const now = new Date("2026-12-25T03:00:00Z");
const base = { expiresAt: null, monthsAfterPublish: 3, eventDates: [], utcOffsetHours: 7, now };

test("expiry is the publish time plus the configured months", () => {
  assert.equal(computeExpiresAt(now, 3).toISOString(), "2027-03-25T03:00:00.000Z");
});

test("no conflict without event dates, or when the invitation outlives the last event", () => {
  assert.equal(findExpiryConflict(base), null);
  assert.equal(findExpiryConflict({ ...base, eventDates: [null, "2027-02-14"] }), null);
});

test("an unpublished invitation reports the earliest safe publish time for its last event", () => {
  const conflict = findExpiryConflict({ ...base, eventDates: ["2027-02-14", "2027-06-20", null] });
  assert.equal(conflict.lastEventDate, "2027-06-20");
  assert.equal(conflict.expiresAt.toISOString(), "2027-03-25T03:00:00.000Z");
  assert.equal(conflict.publishFrom.toISOString(), "2027-03-20T17:00:00.000Z");
  assert.equal(findExpiryConflict({ ...base, now: conflict.publishFrom, eventDates: ["2027-06-20"] }), null);
});

test("a stored expiry is compared as is, and later publishing cannot move it", () => {
  const conflict = findExpiryConflict({
    ...base, expiresAt: "2027-01-10T03:00:00Z", eventDates: ["2027-01-20"],
  });
  assert.equal(conflict.expiresAt.toISOString(), "2027-01-10T03:00:00.000Z");
  assert.equal(conflict.publishFrom, null);
});

test("the event day counts until midnight in the invitation's time zone", () => {
  const input = { ...base, eventDates: ["2027-01-20"] };
  // 20 January ends at 17:00Z in WIB and 15:00Z in WIT.
  assert.ok(findExpiryConflict({ ...input, expiresAt: "2027-01-20T16:00:00Z" }));
  assert.equal(findExpiryConflict({ ...input, expiresAt: "2027-01-20T16:00:00Z", utcOffsetHours: 9 }), null);
  assert.equal(findExpiryConflict({ ...input, expiresAt: "2027-01-20T17:00:00Z" }), null);
});

test("the suggested publish time is safe across short months", () => {
  for (const day of ["2027-05-29", "2027-05-30", "2027-05-31", "2027-11-30", "2028-05-29"]) {
    const conflict = findExpiryConflict({ ...base, eventDates: [day] });
    assert.equal(findExpiryConflict({ ...base, eventDates: [day], now: conflict.publishFrom }), null, day);
  }
});
