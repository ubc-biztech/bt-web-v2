import assert from "node:assert/strict";
import test from "node:test";
import { createCalendarFile, getGoogleCalendarUrl } from "./calendar";
import type { Session } from "./data/sessions";

const session: Session = {
  id: "keynote",
  type: "core",
  title: "Keynote, part 1; Q&A",
  startDate: "2027-01-28T17:30:00-07:00",
  endDate: "2027-01-28T18:15:00-07:00",
  location: "Room 1",
};

test("Google Calendar links keep Vancouver wall-clock times", () => {
  const params = new URL(getGoogleCalendarUrl(session)).searchParams;

  assert.equal(params.get("dates"), "20270128T173000/20270128T181500");
  assert.equal(params.get("ctz"), "America/Vancouver");
  assert.equal(params.get("text"), "BluePrint: Keynote, part 1; Q&A");
});

test("calendar files hold every session with escaped text", () => {
  const lines = createCalendarFile(
    [session, { ...session, id: "panel" }],
    new Date("2026-12-26T08:00:00Z"),
  ).split("\r\n");

  assert.equal(lines.filter((line) => line === "BEGIN:VEVENT").length, 2);
  assert.ok(lines.includes("DTSTAMP:20261226T080000Z"));
  assert.ok(lines.includes("DTSTART;TZID=America/Vancouver:20270128T173000"));
  assert.ok(lines.includes("SUMMARY:BluePrint: Keynote\\, part 1\\; Q&A"));
});
