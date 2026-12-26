export const BOOTH_GOAL = 5;

export const STAMPS = [
  { id: "day-1", label: "Day 1 check-in", x: -10, y: 3, size: 50, rotate: 6 },
  {
    id: "keynote",
    label: "Opening keynote",
    x: 48,
    y: 81,
    size: 46,
    rotate: -5,
  },
  { id: "day-2", label: "Day 2 check-in", x: -12, y: 167, size: 48, rotate: 3 },
  { id: "tour", label: "Office tour", x: 102, y: 163, size: 54, rotate: -4 },
  { id: "day-3", label: "Day 3 check-in", x: 128, y: 6, size: 44, rotate: 0 },
  { id: "chat", label: "Coffee chat", x: 182, y: 103, size: 46, rotate: -6 },
  {
    id: "booths",
    label: `${BOOTH_GOAL} booths`,
    x: 232,
    y: 4,
    size: 48,
    rotate: 0,
  },
  { id: "sessions", label: "2 sessions", x: 220, y: 207, size: 46, rotate: 0 },
  {
    id: "closing",
    label: "Closing ceremony",
    x: 34,
    y: 238,
    size: 50,
    rotate: 0,
  },
] as const;

export type StampId = (typeof STAMPS)[number]["id"];

export const getCollectedStamps = ({
  scans,
  metPartner,
  boothCount,
  now,
}: {
  scans: Partial<Record<StampId, string>>;
  metPartner: boolean;
  boothCount: number;
  now: number;
}): StampId[] =>
  STAMPS.map(({ id }) => id).filter((id) => {
    if (id === "chat") return metPartner;
    if (id === "booths") return boothCount >= BOOTH_GOAL;
    const scannedAt = scans[id];
    return scannedAt !== undefined && now >= Date.parse(scannedAt);
  });
