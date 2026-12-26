import { formatInTimeZone } from "date-fns-tz";

export const formatTime = (date: string) =>
  formatInTimeZone(date, "-07:00", "h:mm a");

export function formatTimeRange({
  startDate,
  endDate,
}: {
  startDate?: string;
  endDate?: string;
}) {
  if (!startDate || !endDate) return "Time TBC";

  const start = formatTime(startDate);
  const end = formatTime(endDate);
  const samePeriod = start.slice(-2) === end.slice(-2);

  return `${samePeriod ? start.slice(0, -3) : start} – ${end}`;
}

export const addMinutes = (date: string, minutes: number) =>
  formatInTimeZone(
    Date.parse(date) + minutes * 60_000,
    "-07:00",
    "yyyy-MM-dd'T'HH:mm:ssxxx",
  );
