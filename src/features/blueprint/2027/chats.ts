import type { Partner } from "./data/partners";
import { addMinutes, formatTime } from "./time";

export interface ChatRequest {
  partnerId: string;
  slot: string;
  note: string;
  status: "pending" | "proposed" | "declined" | "confirmed" | "met" | "missed";
  proposedSlot?: string;
  newSlot?: string;
  location?: string;
}

export const CHAT_MINUTES = 15;
export const MAX_CHAT_REQUESTS = 5;

const createSlots = (start: string, count: number) =>
  Array.from({ length: count }, (_, index) =>
    addMinutes(start, index * CHAT_MINUTES),
  );

export const CHAT_SLOTS = {
  Morning: createSlots("2027-01-30T10:30:00-07:00", 6),
  Afternoon: createSlots("2027-01-30T13:00:00-07:00", 8),
};

export const getSlotRange = (slot: string) => ({
  startDate: slot,
  endDate: addMinutes(slot, CHAT_MINUTES),
});

export const getActiveRequests = (requests: ChatRequest[]) =>
  requests.filter(({ status }) => status !== "declined" && status !== "missed");

export const getSharedSlots = (
  partner: Partner,
  availability: string[],
  requests: ChatRequest[],
) => {
  const usedSlots = getActiveRequests(requests).flatMap(
    ({ slot, newSlot, proposedSlot }) => [slot, newSlot, proposedSlot],
  );
  return partner.slots.filter(
    (slot) => availability.includes(slot) && !usedSlots.includes(slot),
  );
};

export const formatSlots = (slots: string[]) =>
  slots.map(formatTime).join(", ");
