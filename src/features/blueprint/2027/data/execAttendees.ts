import { tours } from "./tours";

export interface ExecAttendee {
  id: string;
  name: string;
  program: string;
  picks: string[];
}

const FIRST_NAMES =
  "Avery Blake Casey Devon Emery Finley Gray Harper Indigo Jules Kendall Logan Micah Noel Parker Quinn".split(
    " ",
  );
const LAST_NAMES =
  "Adler Bose Cho Diaz Ellis Fong Grant Huang Iqbal Jones Khan Lam Mora Ng Owens Patel Reyes Singh Tran Wong".split(
    " ",
  );
const PROGRAMS = [
  "2nd-year Computer Science, UBC",
  "3rd-year Commerce, UBC",
  "4th-year Economics, UBC",
  "2nd-year Cognitive Systems, UBC",
  "3rd-year Business and CS, UBC",
];

const getPicks = (attendee: number) => {
  const picks = Array.from({ length: 12 }, (_, choice) => {
    const spread = ((attendee * 37 + choice * 61) % 101) / 101;
    return tours[Math.floor(spread ** 2 * tours.length)].id;
  });
  return Array.from(new Set(picks)).slice(0, 3);
};

export const execAttendees: ExecAttendee[] = Array.from(
  { length: FIRST_NAMES.length * LAST_NAMES.length },
  (_, index) => ({
    id: `attendee-${index}`,
    name: `${FIRST_NAMES[index % FIRST_NAMES.length]} ${
      LAST_NAMES[(index * 7 + Math.floor(index / 80)) % LAST_NAMES.length]
    }`,
    program: PROGRAMS[index % PROGRAMS.length],
    picks: getPicks(index),
  }),
);
