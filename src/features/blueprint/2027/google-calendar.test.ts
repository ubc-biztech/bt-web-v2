import assert from "node:assert/strict";
import test from "node:test";
import type { Session } from "./data/sessions";
import { getEventId, saveToGoogleCalendar } from "./google-calendar";

const session: Session = {
  id: "tour-SAP_1",
  type: "tour",
  title: "SAP",
  startDate: "2027-01-29T10:00:00-07:00",
  endDate: "2027-01-29T11:00:00-07:00",
  location: "Room 1",
};

test("event ids only use characters Google accepts", () => {
  assert.match(getEventId(session.id), /^[a-v0-9]{5,1024}$/);
  assert.notEqual(getEventId("a"), getEventId("b"));
});

test("adds new events and updates ones already in the calendar", async (t) => {
  const statuses = [200, 409, 200];
  const request = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("{}", { status: statuses.shift() }),
  );
  await saveToGoogleCalendar([session, { ...session, id: "b" }], "token");

  const calls = request.mock.calls.map(
    ({ arguments: [url, init] }) => [init?.method, String(url)] as const,
  );
  assert.deepEqual(
    calls.map(([method]) => method),
    ["POST", "POST", "PUT"],
  );
  assert.ok(calls[2][1].endsWith(`/${getEventId("b")}`));
  const body = JSON.parse(String(request.mock.calls[0].arguments[1]?.body));
  assert.deepEqual(body.start, {
    dateTime: "2027-01-29T10:00:00",
    timeZone: "America/Vancouver",
  });
});

test("stops when Google rejects an event", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("{}", { status: 403 }),
  );
  await assert.rejects(saveToGoogleCalendar([session], "token"), /403/);
});
