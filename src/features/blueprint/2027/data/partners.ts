import { CHAT_SLOTS } from "../chats";

export interface Partner {
  id: string;
  name: string;
  role: string;
  company: string;
  type: "Partner" | "Speaker";
  bio: string;
  interests: string[];
  slots: string[];
}

export const attendeeInterests = ["Design", "Product"];

const { Afternoon: slots } = CHAT_SLOTS;

export const partners: Partner[] = [
  {
    id: "avery-chen",
    name: "Avery Chen",
    role: "Product Manager",
    company: "Example Co.",
    type: "Partner",
    bio: "Bio to be announced.",
    interests: ["Product", "AI"],
    slots: [slots[4], slots[7]],
  },
  {
    id: "jordan-lee",
    name: "Jordan Lee",
    role: "Software Engineer",
    company: "Example Co.",
    type: "Partner",
    bio: "Bio to be announced.",
    interests: ["Engineering", "Product"],
    slots: [slots[5], slots[6]],
  },
  {
    id: "sam-rivera",
    name: "Sam Rivera",
    role: "Product Designer",
    company: "Example Co.",
    type: "Speaker",
    bio: "Bio to be announced.",
    interests: ["Design"],
    slots: [slots[4], slots[5]],
  },
  {
    id: "morgan-patel",
    name: "Morgan Patel",
    role: "Venture Associate",
    company: "Example Co.",
    type: "Speaker",
    bio: "Bio to be announced.",
    interests: ["VC"],
    slots: [slots[6], slots[7]],
  },
  {
    id: "riley-kim",
    name: "Riley Kim",
    role: "Data Scientist",
    company: "Example Co.",
    type: "Partner",
    bio: "Bio to be announced.",
    interests: ["AI", "Engineering"],
    slots: [slots[0], slots[1]],
  },
  {
    id: "casey-wong",
    name: "Casey Wong",
    role: "Design Lead",
    company: "Example Co.",
    type: "Partner",
    bio: "Bio to be announced.",
    interests: ["Design", "Product"],
    slots: [slots[2], slots[3]],
  },
  {
    id: "taylor-singh",
    name: "Taylor Singh",
    role: "Technical Recruiter",
    company: "Example Co.",
    type: "Partner",
    bio: "Bio to be announced.",
    interests: ["Recruiting"],
    slots: [],
  },
];
