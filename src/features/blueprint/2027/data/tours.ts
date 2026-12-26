export interface Tour {
  id: string;
  company: string;
  logo?: string;
  ename: string;
  description: string;
  startDate?: string;
  endDate?: string;
  elocation: string;
  capac: number;
  spotsLeft: number;
}

export const tours: Tour[] = [
  {
    id: "telus",
    company: "TELUS",
    logo: "/assets/2027/blueprint/companies/telus.png",
    ename: "Inside TELUS",
    description: "Details to be announced.",
    startDate: "2027-01-29T10:00:00-07:00",
    endDate: "2027-01-29T11:00:00-07:00",
    elocation: "Address to be announced",
    capac: 30,
    spotsLeft: 2,
  },
  {
    id: "salesforce",
    company: "Salesforce",
    logo: "/assets/2027/blueprint/companies/salesforce.png",
    ename: "Inside Salesforce",
    description: "Details to be announced.",
    startDate: "2027-01-29T11:00:00-07:00",
    endDate: "2027-01-29T12:00:00-07:00",
    elocation: "Address to be announced",
    capac: 30,
    spotsLeft: 4,
  },
  {
    id: "admare",
    company: "adMare BioInnovations",
    logo: "/assets/2027/blueprint/companies/admare.png",
    ename: "Inside adMare BioInnovations",
    description: "Details to be announced.",
    startDate: "2027-01-29T12:00:00-07:00",
    endDate: "2027-01-29T13:00:00-07:00",
    elocation: "Address to be announced",
    capac: 30,
    spotsLeft: 3,
  },
  {
    id: "gumloop",
    company: "Gumloop",
    logo: "/assets/2027/blueprint/companies/gumloop.png",
    ename: "Inside Gumloop",
    description: "Details to be announced.",
    startDate: "2027-01-29T13:00:00-07:00",
    endDate: "2027-01-29T14:00:00-07:00",
    elocation: "Address to be announced",
    capac: 30,
    spotsLeft: 0,
  },
  {
    id: "ibm",
    company: "IBM",
    logo: "/assets/2027/blueprint/companies/ibm.png",
    ename: "Inside IBM",
    description: "Details to be announced.",
    startDate: "2027-01-29T14:00:00-07:00",
    endDate: "2027-01-29T15:00:00-07:00",
    elocation: "Address to be announced",
    capac: 30,
    spotsLeft: 6,
  },
  {
    id: "ilm",
    company: "Industrial Light & Magic",
    logo: "/assets/2027/blueprint/companies/ilm.png",
    ename: "Inside Industrial Light & Magic",
    description: "Details to be announced.",
    startDate: "2027-01-29T15:00:00-07:00",
    endDate: "2027-01-29T16:00:00-07:00",
    elocation: "Address to be announced",
    capac: 30,
    spotsLeft: 1,
  },
  {
    id: "nutanix",
    company: "Nutanix",
    logo: "/assets/2027/blueprint/companies/nutanix.png",
    ename: "Inside Nutanix",
    description: "Details to be announced.",
    startDate: "2027-01-29T15:30:00-07:00",
    endDate: "2027-01-29T16:30:00-07:00",
    elocation: "Address to be announced",
    capac: 30,
    spotsLeft: 11,
  },
  {
    id: "sap",
    company: "SAP",
    logo: "/assets/2027/blueprint/companies/sap.png",
    ename: "Inside SAP",
    description: "Details to be announced.",
    elocation: "Address to be announced",
    capac: 30,
    spotsLeft: 6,
  },
  {
    id: "geocomply",
    company: "GeoComply",
    ename: "Inside GeoComply",
    description: "Details to be announced.",
    elocation: "Address to be announced",
    capac: 30,
    spotsLeft: 8,
  },
  {
    id: "ccl",
    company: "Connor, Clark & Lunn",
    ename: "Inside Connor, Clark & Lunn",
    description: "Details to be announced.",
    elocation: "Address to be announced",
    capac: 30,
    spotsLeft: 0,
  },
];
