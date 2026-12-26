import assert from "node:assert/strict";
import test from "node:test";
import type { Tour } from "./data/tours";
import { getTourConflict } from "./tourConflicts";

const createTour = (company: string, start?: string, end?: string): Tour => ({
  id: company,
  company,
  ename: "",
  description: "",
  startDate: start && `2027-01-29T${start}:00-07:00`,
  endDate: end && `2027-01-29T${end}:00-07:00`,
  elocation: "",
  capac: 30,
  spotsLeft: 1,
});

const booked = createTour("Booked", "13:00", "14:00");

test("flags tours that overlap a booked tour", () => {
  const conflict = getTourConflict(createTour("A", "13:30", "14:30"), [booked]);
  assert.equal(conflict?.type, "overlap");
});

test("flags tours too close to a booked tour on either side", () => {
  const after = getTourConflict(createTour("A", "14:15", "15:00"), [booked]);
  const before = getTourConflict(createTour("A", "12:00", "13:00"), [booked]);
  assert.deepEqual([after?.type, after?.gapMinutes], ["tight", 15]);
  assert.deepEqual([before?.type, before?.gapMinutes], ["tight", 0]);
});

test("allows tours with enough travel time or no confirmed time", () => {
  const far = createTour("A", "14:30", "15:30");
  assert.equal(getTourConflict(far, [booked]), undefined);
  assert.equal(getTourConflict(createTour("A"), [booked]), undefined);
});

test("reports an overlap ahead of tight timing", () => {
  const tight = createTour("Tight", "15:15", "16:00");
  const tour = createTour("A", "13:30", "15:00");
  assert.equal(getTourConflict(tour, [tight, booked])?.company, "Booked");
});
