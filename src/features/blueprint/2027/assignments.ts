import type { ExecAttendee } from "./data/execAttendees";
import type { Tour } from "./data/tours";

export const WAITLIST = "waitlist";

export type Assignments = Record<string, string | undefined>;

export const countSeats = (assignments: Assignments, tourId: string) =>
  Object.values(assignments).filter((id) => id === tourId).length;

export function autoAssign(
  attendees: ExecAttendee[],
  tours: Tour[],
  assignments: Assignments,
): Assignments {
  const result = { ...assignments };
  const seatsLeft = Object.fromEntries(
    tours.map(({ id, capac }) => [id, capac - countSeats(assignments, id)]),
  );

  attendees
    .filter(({ id }) => !result[id])
    .forEach(({ id, picks }) => {
      const tourId = picks.find((pick) => seatsLeft[pick] > 0);
      result[id] = tourId ?? WAITLIST;
      if (tourId) seatsLeft[tourId] -= 1;
    });

  return result;
}
