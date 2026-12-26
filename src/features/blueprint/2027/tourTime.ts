import { formatInTimeZone } from "date-fns-tz";
import type { Tour } from "./data/tours";

const formatTime = (date: string) => formatInTimeZone(date, "-07:00", "h:mm a");

export function formatTourTime({ startDate, endDate }: Tour) {
  if (!startDate || !endDate) return "Time TBC";

  const start = formatTime(startDate);
  const end = formatTime(endDate);
  const samePeriod = start.slice(-2) === end.slice(-2);

  return `${samePeriod ? start.slice(0, -3) : start} – ${end}`;
}
