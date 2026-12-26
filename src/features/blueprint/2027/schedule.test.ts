import assert from "node:assert/strict";
import test from "node:test";
import {
  getReplacedSessions,
  layoutSessions,
  type ScheduleSession,
} from "./schedule";

const createSession = (
  id: string,
  start: string,
  end: string,
  overrides: Partial<ScheduleSession> = {},
): ScheduleSession => ({
  id,
  type: "optional",
  title: id,
  startDate: `2027-01-30T${start}:00-07:00`,
  endDate: `2027-01-30T${end}:00-07:00`,
  location: "",
  ...overrides,
});

const layout = (sessions: ScheduleSession[]) =>
  layoutSessions(sessions).map(({ session, column, columns }) => [
    session.id,
    column,
    columns,
  ]);

test("gives back-to-back sessions the full width", () => {
  assert.deepEqual(
    layout([
      createSession("B", "10:00", "11:00"),
      createSession("A", "09:00", "10:00"),
    ]),
    [
      ["A", 0, 1],
      ["B", 0, 1],
    ],
  );
});

test("reuses columns beside a long session", () => {
  assert.deepEqual(
    layout([
      createSession("Long", "13:00", "15:00"),
      createSession("A", "13:00", "13:30"),
      createSession("B", "13:00", "13:30"),
      createSession("C", "13:30", "14:00"),
      createSession("Later", "15:00", "16:00"),
    ]),
    [
      ["Long", 0, 3],
      ["A", 1, 3],
      ["B", 2, 3],
      ["C", 1, 3],
      ["Later", 0, 1],
    ],
  );
});

test("replaces only overlapping optional sessions that were added", () => {
  const added = { status: "added" } as const;
  const replaced = getReplacedSessions(createSession("New", "13:00", "14:00"), [
    createSession("Overlapping", "13:30", "14:30", added),
    createSession("Adjacent", "14:00", "15:00", added),
    createSession("Interested", "13:00", "14:00", { status: "interested" }),
    createSession("Core", "13:00", "14:00", { ...added, type: "core" }),
  ]);
  assert.deepEqual(
    replaced.map(({ id }) => id),
    ["Overlapping"],
  );
});
