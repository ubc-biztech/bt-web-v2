import type { Partner } from "./data/partners";
import { formatTime } from "./time";

export interface ChatRequest {
  partnerId: string;
  slot: string;
  note: string;
}

export const CHAT_MINUTES = 15;
export const MAX_CHAT_REQUESTS = 5;

const createSlots = (start: string, count: number) =>
  Array.from({ length: count }, (_, index) =>
    new Date(Date.parse(start) + index * CHAT_MINUTES * 60_000).toISOString(),
  );

export const CHAT_SLOTS = {
  Morning: createSlots("2027-01-30T10:30:00-07:00", 6),
  Afternoon: createSlots("2027-01-30T13:00:00-07:00", 8),
};

export const getSlotRange = (slot: string) => ({
  startDate: slot,
  endDate: new Date(Date.parse(slot) + CHAT_MINUTES * 60_000).toISOString(),
});

export const getSharedSlots = (
  partner: Partner,
  availability: string[],
  requests: ChatRequest[],
) =>
  partner.slots.filter(
    (slot) =>
      availability.includes(slot) &&
      !requests.some((request) => request.slot === slot),
  );

export const formatSlots = (slots: string[]) =>
  slots.map(formatTime).join(", ");
