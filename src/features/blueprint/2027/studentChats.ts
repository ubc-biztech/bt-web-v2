import type { StudentChat } from "./data/studentChats";

export const getOpenSlots = (availability: string[], chats: StudentChat[]) =>
  availability.filter(
    (slot) =>
      !chats.some(
        (chat) =>
          (chat.status === "confirmed" && chat.slot === slot) ||
          chat.suggestedSlot === slot,
      ),
  );

export const isSlotBooked = (slot: string, chats: StudentChat[]) =>
  chats.some((chat) => chat.status === "confirmed" && chat.slot === slot);
