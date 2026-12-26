import assert from "node:assert/strict";
import test from "node:test";
import {
  getCurrentDay,
  getDaysUntilEvent,
  getEventStage,
  getUpNext,
} from "./home";
import type { ScheduleSession } from "./schedule";

const createSession = (id: string, date: string): ScheduleSession => ({
  id,
  type: "core",
  title: id,
  startDate: `${date}:00:00-07:00`,
  endDate: `${date}:30:00-07:00`,
  location: "",
});

const sessions = [
  createSession("closing", "2027-01-30T15"),
  createSession("keynote", "2027-01-28T18"),
  createSession("check-in", "2027-01-28T17"),
];
const at = (date: string) => Date.parse(`${date}:00-07:00`);

test("moves from countdown to event to recap", () => {
  assert.equal(getEventStage(at("2027-01-27T23:59"), sessions), "before");
  assert.equal(getEventStage(at("2027-01-28T00:00"), sessions), "during");
  assert.equal(getEventStage(at("2027-01-30T15:29"), sessions), "during");
  assert.equal(getEventStage(at("2027-01-30T15:30"), sessions), "after");
});

test("counts days and picks the current day", () => {
  assert.equal(getDaysUntilEvent(at("2027-01-27T23:59")), 1);
  assert.equal(getCurrentDay(at("2027-01-01T12:00")).name, "Ignite");
  assert.equal(getCurrentDay(at("2027-01-29T12:00")).name, "Takeoff");
  assert.equal(getCurrentDay(at("2027-02-05T12:00")).name, "Touchdown");
});

test("finds the next session today", () => {
  assert.equal(getUpNext(at("2027-01-28T16:00"), sessions)?.id, "check-in");
  assert.equal(getUpNext(at("2027-01-28T17:10"), sessions)?.id, "keynote");
  assert.equal(getUpNext(at("2027-01-28T19:00"), sessions), undefined);
});
