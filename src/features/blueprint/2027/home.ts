import { formatInTimeZone } from "date-fns-tz";
import { DAYS, minutesBetween, type ScheduleSession } from "./schedule";

const getDate = (now: number) => formatInTimeZone(now, "-07:00", "yyyy-MM-dd");

export const getCurrentDay = (now: number) =>
  DAYS.find(({ date }) => date >= getDate(now)) ?? DAYS[DAYS.length - 1];

export const getEventStage = (now: number, sessions: ScheduleSession[]) => {
  if (getDate(now) < DAYS[0].date) return "before";
  return sessions.some(({ endDate }) => Date.parse(endDate) > now)
    ? "during"
    : "after";
};

export const getDaysUntilEvent = (now: number) =>
  minutesBetween(getDate(now), DAYS[0].date) / (24 * 60);

export const getUpNext = (now: number, sessions: ScheduleSession[]) =>
  sessions
    .filter(
      ({ startDate }) =>
        Date.parse(startDate) > now && startDate.startsWith(getDate(now)),
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
