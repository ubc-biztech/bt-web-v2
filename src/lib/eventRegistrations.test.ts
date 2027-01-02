import assert from "node:assert/strict";
import test from "node:test";
import {
  sortRegistrationsForCheckIn,
  type EventRegistration,
} from "./eventRegistrations";

const now = Date.parse("2027-01-15T12:00:00Z");
const row = (eventID: string, startDate?: string, endDate = startDate) =>
  ({
    eventID,
    event: startDate ? { startDate, endDate } : null,
  }) as EventRegistration;

test("live events come first, then the soonest upcoming, then recent past", () => {
  const sorted = sortRegistrationsForCheckIn(
    [
      row("deleted"),
      row("last-year", "2026-01-01T00:00:00Z"),
      row("march", "2027-03-01T00:00:00Z"),
      row("last-week", "2027-01-08T00:00:00Z"),
      row("tomorrow", "2027-01-16T00:00:00Z"),
      row("today", "2027-01-15T09:00:00Z", "2027-01-15T18:00:00Z"),
    ],
    now,
  );
  assert.deepEqual(
    sorted.map(({ eventID }) => eventID),
    ["today", "tomorrow", "march", "last-week", "last-year", "deleted"],
  );
});
