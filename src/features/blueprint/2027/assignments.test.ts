import assert from "node:assert/strict";
import test from "node:test";
import { autoAssign, countSeats, WAITLIST } from "./assignments";
import { execAttendees } from "./data/execAttendees";
import { tours } from "./data/tours";

const [first, second] = tours.map((tour) => ({ ...tour, capac: 1 }));
const attendee = (id: string, picks: string[]) => ({
  id,
  name: id,
  program: "",
  picks,
});

test("people get their highest pick with a seat, then the waitlist", () => {
  const picks = [first.id, second.id];
  const attendees = ["a", "b", "c"].map((id) => attendee(id, picks));

  assert.deepEqual(autoAssign(attendees, [first, second], {}), {
    a: first.id,
    b: second.id,
    c: WAITLIST,
  });
});

test("seats already given out by hand are kept", () => {
  const attendees = [attendee("a", [first.id]), attendee("b", [first.id])];

  assert.deepEqual(autoAssign(attendees, [first], { b: first.id }), {
    a: WAITLIST,
    b: first.id,
  });
});

test("no tour goes over capacity and everyone is placed", () => {
  const result = autoAssign(execAttendees, tours, {});

  assert.equal(Object.keys(result).length, execAttendees.length);
  tours.forEach(({ id, capac }) =>
    assert.ok(countSeats(result, id) <= capac, id),
  );
});

test("example attendees have unique names and three picks", () => {
  assert.equal(
    new Set(execAttendees.map(({ name }) => name)).size,
    execAttendees.length,
  );
  assert.ok(execAttendees.every(({ picks }) => picks.length === 3));
});
