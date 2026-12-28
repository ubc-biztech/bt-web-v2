import Papa from "papaparse";
import type { Session } from "./data/sessions";
import { DAYS } from "./schedule";
import { formatTime } from "./time";

export const PROGRAM_COLUMNS = [
  "Title",
  "Type",
  "Day",
  "Start",
  "End",
  "Location",
  "Description",
];

export const SESSION_TYPES = {
  core: "Everyone",
  optional: "Optional",
  tour: "Office tour",
  chat: "Coffee chat",
};

export const toProgramRow = ({
  title,
  type,
  day,
  startDate,
  endDate,
  location,
  description = "",
}: Partial<Session> & Pick<Session, "title" | "type"> & { day: string }) => [
  title,
  SESSION_TYPES[type],
  day,
  startDate ? formatTime(startDate) : "",
  endDate ? formatTime(endDate) : "",
  location ?? "",
  description,
];

function parseDay(value: string) {
  const text = value.toLowerCase();
  const dayOfMonth =
    /^\d{4}-0?1-(\d{1,2})$/.exec(text)?.[1] ??
    /^0?1\/(\d{1,2})(\/\d{2,4})?$/.exec(text)?.[1] ??
    /jan\w*\.? (\d{1,2})\b/.exec(text)?.[1] ??
    /^(\d{1,2})[- ]jan/.exec(text)?.[1];

  return DAYS.find(
    ({ date }, index) =>
      text === `day ${index + 1}` || date.slice(8) === dayOfMonth,
  )?.date;
}

function parseTime(value: string) {
  const match =
    /^(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*([ap])?\.?(?:m\.?)?$/i.exec(value);
  if (!match) return undefined;

  const [, hourText, minutes = "00", period] = match;
  const hour = period
    ? (Number(hourText) % 12) + (period.toLowerCase() === "p" ? 12 : 0)
    : Number(hourText);
  const valid =
    hour < 24 &&
    Number(minutes) < 60 &&
    (period
      ? Number(hourText) >= 1 && Number(hourText) <= 12
      : value.includes(":"));

  return valid ? `${String(hour).padStart(2, "0")}:${minutes}` : undefined;
}

export function parseProgram(csv: string) {
  const { data, meta } = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim().toLowerCase(),
    transform: (value) => value.trim().replace(/^'(?=[=+\-@])/, ""),
  });
  const missing = PROGRAM_COLUMNS.slice(0, 6).filter(
    (column) => !meta.fields?.includes(column.toLowerCase()),
  );
  if (missing.length > 0) {
    return { sessions: [], errors: [`Missing columns: ${missing.join(", ")}`] };
  }

  const sessions: Omit<Session, "id">[] = [];
  const errors: string[] = [];

  data.forEach((row, index) => {
    const {
      type = "",
      day: dayText = "",
      start: startText = "",
      end: endText = "",
    } = row;
    const audience = type.toLowerCase();
    if (audience === "office tour") return;

    const day = parseDay(dayText);
    const start = parseTime(startText);
    const end = parseTime(endText);
    const problem =
      (!row.title && "add a title") ||
      (!["everyone", "optional"].includes(audience) &&
        "type must be Everyone or Optional") ||
      (!day && "day must be Jan 28, 29 or 30") ||
      ((!start || !end) && "times must look like 5:30 PM") ||
      (start! >= end! && "end must be after start") ||
      (!row.location && "add a location");

    if (problem) {
      errors.push(`Row ${index + 2}: ${problem}`);
      return;
    }
    sessions.push({
      title: row.title,
      type: audience === "everyone" ? "core" : "optional",
      startDate: `${day}T${start}:00-07:00`,
      endDate: `${day}T${end}:00-07:00`,
      location: row.location,
      ...(row.description && { description: row.description }),
    });
  });

  return { sessions, errors };
}

export function mergeProgram(
  current: Session[],
  imported: Omit<Session, "id">[],
) {
  const merged = [...current];
  let added = 0;

  imported.forEach((session) => {
    const index = merged.findIndex(
      ({ title, startDate }) =>
        title.toLowerCase() === session.title.toLowerCase() &&
        startDate.slice(0, 10) === session.startDate.slice(0, 10),
    );
    if (index >= 0) {
      merged[index] = { ...merged[index], ...session };
    } else {
      merged.push({ ...session, id: crypto.randomUUID() });
      added += 1;
    }
  });

  return { sessions: merged, added, updated: imported.length - added };
}
