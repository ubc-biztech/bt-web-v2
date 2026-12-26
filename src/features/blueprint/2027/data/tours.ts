export interface Tour {
  id: string;
  company: string;
  ename: string;
  description: string;
  startDate?: string;
  endDate?: string;
  elocation: string;
  capac: number;
}

export const tours: Tour[] = [
  {
    id: "northwind",
    company: "Northwind Mobile",
    ename: "Becoming Leaders in Tech",
    description:
      "Meet product leads across three teams and see how a national network ships software.",
    startDate: "2027-01-29T11:00:00-07:00",
    endDate: "2027-01-29T12:30:00-07:00",
    elocation: "100 Example St",
    capac: 30,
  },
  {
    id: "cloudbank",
    company: "Cloudbank",
    ename: "The B2B Playbook",
    description:
      "Follow a customer request from first call to release, then join a Q&A with the sales engineers.",
    startDate: "2027-01-29T12:00:00-07:00",
    endDate: "2027-01-29T13:30:00-07:00",
    elocation: "200 Example St",
    capac: 25,
  },
  {
    id: "helix",
    company: "Helix Labs",
    ename: "Product Thinking to Patient Safety",
    description:
      "Walk through a working lab and learn how health products are tested before launch.",
    startDate: "2027-01-29T13:00:00-07:00",
    endDate: "2027-01-29T14:30:00-07:00",
    elocation: "300 Example St",
    capac: 20,
  },
  {
    id: "bluepeak",
    company: "Bluepeak Consulting",
    ename: "Beyond the Slide Deck",
    description:
      "Work through a short case with consultants and hear how projects run day to day.",
    startDate: "2027-01-29T14:00:00-07:00",
    endDate: "2027-01-29T16:00:00-07:00",
    elocation: "400 Example St",
    capac: 30,
  },
  {
    id: "lanternlight",
    company: "Lanternlight Studios",
    ename: "The Art of Storytelling",
    description:
      "See how a visual effects studio builds a shot, then a panel with artists and producers.",
    startDate: "2027-01-29T14:45:00-07:00",
    endDate: "2027-01-29T16:15:00-07:00",
    elocation: "500 Example St",
    capac: 25,
  },
  {
    id: "geomark",
    company: "Geomark",
    ename: "Title to be announced",
    description: "Details are being confirmed with the host.",
    elocation: "Address to be announced",
    capac: 30,
  },
];
