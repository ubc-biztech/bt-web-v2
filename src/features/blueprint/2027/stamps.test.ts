import assert from "node:assert/strict";
import test from "node:test";
import { getCollectedStamps } from "./stamps";

const scans = {
  "day-1": "2027-01-28T17:30:00-07:00",
  "day-2": "2027-01-29T10:00:00-07:00",
};

test("collects scanned stamps once they happen", () => {
  assert.deepEqual(
    getCollectedStamps({
      scans,
      metPartner: false,
      boothCount: 4,
      now: Date.parse("2027-01-28T18:00:00-07:00"),
    }),
    ["day-1"],
  );
});

test("collects chat and booth stamps from progress", () => {
  assert.deepEqual(
    getCollectedStamps({ scans: {}, metPartner: true, boothCount: 5, now: 0 }),
    ["chat", "booths"],
  );
});
