import type { BiztechEvent, Registration } from "@/types/types";

export type EventRegistration = {
  registration: Registration;
  /** Null when the event has since been deleted. */
  event: BiztechEvent | null;
  eventID: string;
  year: number;
};

export type EventTiming = "live" | "upcoming" | "past";

export function getEventTiming(
  event: Pick<BiztechEvent, "startDate" | "endDate"> | null,
  now: number,
): EventTiming {
  if (!event) return "past";
  const start = Date.parse(event.startDate);
  const end = Date.parse(event.endDate);
  if (start > now) return "upcoming";
  return end >= now ? "live" : "past";
}

const TIMING_ORDER: Record<EventTiming, number> = {
  live: 0,
  upcoming: 1,
  past: 2,
};

/** Live events first, then the soonest upcoming, then the most recent past. */
export function sortRegistrationsForCheckIn(
  rows: EventRegistration[],
  now: number,
): EventRegistration[] {
  const startOf = ({ event }: EventRegistration) =>
    Date.parse(event?.startDate ?? "") || 0;
  return [...rows].sort((a, b) => {
    const timing = getEventTiming(a.event, now);
    const byTiming =
      TIMING_ORDER[timing] - TIMING_ORDER[getEventTiming(b.event, now)];
    if (byTiming) return byTiming;
    return timing === "upcoming"
      ? startOf(a) - startOf(b)
      : startOf(b) - startOf(a);
  });
}
