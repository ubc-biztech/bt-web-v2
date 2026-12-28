import type { Session } from "./data/sessions";

export const TIME_ZONE = "America/Vancouver";

export const formatLocalDateTime = (date: string) => date.slice(0, 19);

export const getEventTitle = ({ title }: Pick<Session, "title">) =>
  `BluePrint: ${title}`;

const formatLocal = (date: string) =>
  formatLocalDateTime(date).replace(/[-:]/g, "");

const escapeText = (text: string) =>
  text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");

export const getGoogleCalendarUrl = ({
  title,
  description = "",
  location,
  startDate,
  endDate,
}: Session) =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: getEventTitle({ title }),
    dates: `${formatLocal(startDate)}/${formatLocal(endDate)}`,
    ctz: TIME_ZONE,
    details: description,
    location,
  })}`;

export const createCalendarFile = (sessions: Session[], now: Date) =>
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//UBC BizTech//BluePrint 2027//EN",
    ...sessions.flatMap(
      ({ id, title, description = "", location, startDate, endDate }) => [
        "BEGIN:VEVENT",
        `UID:${id}@blueprint-2027.ubcbiztech.com`,
        `DTSTAMP:${now.toISOString().slice(0, 19).replace(/[-:]/g, "")}Z`,
        `DTSTART;TZID=${TIME_ZONE}:${formatLocal(startDate)}`,
        `DTEND;TZID=${TIME_ZONE}:${formatLocal(endDate)}`,
        `SUMMARY:${escapeText(getEventTitle({ title }))}`,
        `DESCRIPTION:${escapeText(description)}`,
        `LOCATION:${escapeText(location)}`,
        "END:VEVENT",
      ],
    ),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
