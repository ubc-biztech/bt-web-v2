import type { Tour } from "./data/tours";

const TRAVEL_BUFFER_MINUTES = 30;

export interface TourConflict {
  type: "overlap" | "tight";
  company: string;
  gapMinutes: number;
}

export function getTourConflict(
  tour: Tour,
  bookedTours: Tour[],
): TourConflict | undefined {
  const conflicts = bookedTours.flatMap((booked): TourConflict[] => {
    if (!tour.startDate || !tour.endDate) return [];
    if (!booked.startDate || !booked.endDate) return [];

    const gapMinutes =
      Math.max(
        Date.parse(tour.startDate) - Date.parse(booked.endDate),
        Date.parse(booked.startDate) - Date.parse(tour.endDate),
      ) / 60_000;

    if (gapMinutes >= TRAVEL_BUFFER_MINUTES) return [];

    return [
      {
        type: gapMinutes < 0 ? "overlap" : "tight",
        company: booked.company,
        gapMinutes,
      },
    ];
  });

  return conflicts.sort((a, b) => a.gapMinutes - b.gapMinutes)[0];
}
