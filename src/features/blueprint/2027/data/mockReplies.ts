import { CHAT_SLOTS, type ChatRequest } from "../chats";

const mockReplies: Record<string, Partial<ChatRequest>> = {
  "avery-chen": { status: "confirmed", location: "Coffee corner, table 4" },
  "jordan-lee": {
    status: "proposed",
    proposedSlot: CHAT_SLOTS.Afternoon[0],
    location: "Coffee corner, table 2",
  },
  "sam-rivera": { status: "declined" },
};

export const applyMockReplies = (requests: ChatRequest[]) =>
  requests.map((request) =>
    request.status === "pending"
      ? { ...request, ...mockReplies[request.partnerId] }
      : request,
  );
