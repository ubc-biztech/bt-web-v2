import assert from "node:assert/strict";
import test from "node:test";
import Papa from "papaparse";
import { sessions } from "./data/sessions";
import {
  mergeProgram,
  parseProgram,
  PROGRAM_COLUMNS,
  toProgramRow,
} from "./program-csv";

const HEADER = PROGRAM_COLUMNS.join(",");

test("an exported program imports back unchanged", () => {
  const csv = Papa.unparse([
    PROGRAM_COLUMNS,
    ...sessions.map((session) =>
      toProgramRow({ ...session, day: session.startDate.slice(0, 10) }),
    ),
  ]);
  const { sessions: imported, errors } = parseProgram(csv);
  const merged = mergeProgram(sessions, imported);

  assert.deepEqual(errors, []);
  assert.equal(merged.added, 0);
  assert.equal(merged.updated, sessions.length);
  assert.deepEqual(
    merged.sessions.map(({ id, startDate, endDate }) => [
      id,
      startDate,
      endDate,
    ]),
    sessions.map(({ id, startDate, endDate }) => [id, startDate, endDate]),
  );
});

test("reads the day and time formats spreadsheets write", () => {
  const { sessions: imported, errors } = parseProgram(
    [
      HEADER,
      'A,Everyone,"Thu, Jan 28",5:30 PM,18:15,Hall,',
      "B,optional,1/29/2027,9:00:00 AM,12:00 PM,Hall,",
      "C,Optional,30-Jan,1 pm,2 pm,Hall,",
      "D,Optional,Day 3,12:00 AM,12:30 AM,Hall,",
      "E,Office tour,Day 2,,,,",
    ].join("\n"),
  );

  assert.deepEqual(errors, []);
  assert.deepEqual(
    imported.map(({ startDate, endDate }) => [
      startDate.slice(8, 16),
      endDate.slice(11, 16),
    ]),
    [
      ["28T17:30", "18:15"],
      ["29T09:00", "12:00"],
      ["30T13:00", "14:00"],
      ["30T00:00", "00:30"],
    ],
  );
});

test("reports each row it cannot use", () => {
  const { sessions: imported, errors } = parseProgram(
    [
      HEADER,
      ",Everyone,Jan 28,5 PM,6 PM,Hall,",
      "B,VIP,Jan 28,5 PM,6 PM,Hall,",
      "C,Everyone,Jan 31,5 PM,6 PM,Hall,",
      "D,Everyone,Jan 28,25:00,6 PM,Hall,",
      "E,Everyone,Jan 28,6 PM,5 PM,Hall,",
      "F,Everyone,Jan 28,5 PM,6 PM,,",
      "G",
    ].join("\n"),
  );

  assert.equal(imported.length, 0);
  assert.deepEqual(
    errors.map((error) => error.slice(0, 5)),
    ["Row 2", "Row 3", "Row 4", "Row 5", "Row 6", "Row 7", "Row 8"],
  );
  assert.match(parseProgram("Title,Day\nA,Jan 28").errors[0], /Type, Start/);
});
