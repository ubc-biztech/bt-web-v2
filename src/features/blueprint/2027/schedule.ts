import type { Session } from "./data/sessions";

export type SessionStatus = "added" | "interested";

export interface ScheduleSession extends Session {
  status?: SessionStatus;
}

export const DAYS = [
  {
    date: "2027-01-28",
    label: "Thu, Jan 28",
    name: "Ignite",
    title: "Opening night",
  },
  {
    date: "2027-01-29",
    label: "Fri, Jan 29",
    name: "Takeoff",
    title: "Office tours",
  },
  {
    date: "2027-01-30",
    label: "Sat, Jan 30",
    name: "Touchdown",
    title: "Networking",
  },
];

export const minutesBetween = (start: string, end: string) =>
  (Date.parse(end) - Date.parse(start)) / 60_000;

type TimeRange = Pick<Session, "startDate" | "endDate">;

export const sessionsOverlap = (a: TimeRange, b: TimeRange) =>
  minutesBetween(a.startDate, b.endDate) > 0 &&
  minutesBetween(b.startDate, a.endDate) > 0;

export const getReplacedSessions = (
  session: Session,
  schedule: ScheduleSession[],
) =>
  schedule.filter(
    (other) =>
      other.id !== session.id &&
      other.type === "optional" &&
      other.status === "added" &&
      sessionsOverlap(session, other),
  );

export function layoutSessions<T extends Session>(sessions: T[]) {
  const clusters: { session: T; column: number }[][] = [];

  [...sessions]
    .sort(
      (a, b) =>
        minutesBetween(b.startDate, a.startDate) ||
        minutesBetween(a.endDate, b.endDate),
    )
    .forEach((session) => {
      const current = clusters.at(-1);
      const cluster = current?.some((block) =>
        sessionsOverlap(block.session, session),
      )
        ? current
        : [];
      const taken = cluster
        .filter((block) => sessionsOverlap(block.session, session))
        .map((block) => block.column);
      const column = cluster.findIndex((_, index) => !taken.includes(index));

      if (cluster !== current) clusters.push(cluster);
      cluster.push({ session, column: column < 0 ? cluster.length : column });
    });

  return clusters.flatMap((cluster) => {
    const columns = Math.max(...cluster.map((block) => block.column)) + 1;
    return cluster.map((block) => ({ ...block, columns }));
  });
}
