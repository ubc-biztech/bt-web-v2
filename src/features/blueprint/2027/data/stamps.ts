import type { StampId } from "../stamps";

export const stampScans: Partial<Record<StampId, string>> = {
  "day-1": "2027-01-28T17:30:00-07:00",
  keynote: "2027-01-28T18:15:00-07:00",
  "day-2": "2027-01-29T10:00:00-07:00",
  tour: "2027-01-29T14:00:00-07:00",
  "day-3": "2027-01-30T09:00:00-07:00",
  sessions: "2027-01-30T13:30:00-07:00",
  closing: "2027-01-30T15:00:00-07:00",
};

export const booths: Record<string, string> = {
  "BP27-BOOTH-1": "Booth 1",
  "BP27-BOOTH-2": "Booth 2",
  "BP27-BOOTH-3": "Booth 3",
  "BP27-BOOTH-4": "Booth 4",
  "BP27-BOOTH-5": "Booth 5",
  "BP27-BOOTH-6": "Booth 6",
};
