import { CHAT_SLOTS } from "../chats";

export interface StudentChat {
  id: string;
  name: string;
  program: string;
  slot: string;
  note: string;
  status: "pending" | "suggested" | "confirmed";
  requestedSlot?: string;
  suggestedSlot?: string;
  location: string;
}

const { Afternoon: slots } = CHAT_SLOTS;

export const partnerSlots = slots.slice(2);

export const studentChats: StudentChat[] = [
  {
    id: "noor-ali",
    name: "Noor Ali",
    program: "3rd-year Commerce, UBC",
    slot: slots[4],
    note: "I’m into product. How does your team decide what to build next?",
    status: "pending",
    location: "Coffee corner, table 1",
  },
  {
    id: "theo-park",
    name: "Theo Park",
    program: "4th-year Computer Science, UBC",
    slot: slots[4],
    note: "I’d love to hear how you moved from engineering into strategy.",
    status: "pending",
    location: "Coffee corner, table 1",
  },
  {
    id: "maya-brooks",
    name: "Maya Brooks",
    program: "2nd-year Cognitive Systems, UBC",
    slot: slots[6],
    note: "How do you land a first product role without an internship?",
    status: "pending",
    location: "Coffee corner, table 2",
  },
  {
    id: "liam-costa",
    name: "Liam Costa",
    program: "4th-year Economics, UBC",
    slot: slots[2],
    note: "What does a typical week look like for you?",
    status: "confirmed",
    location: "Coffee corner, table 2",
  },
  {
    id: "ines-duarte",
    name: "Ines Duarte",
    program: "3rd-year Business and Computer Science, UBC",
    slot: slots[3],
    requestedSlot: slots[7],
    note: "What do you look for in new grads?",
    status: "confirmed",
    location: "Coffee corner, table 5",
  },
];
