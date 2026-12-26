import assert from "node:assert/strict";
import test from "node:test";
import { CHAT_SLOTS } from "./chats";
import type { StudentChat } from "./data/studentChats";
import { getOpenSlots, isSlotBooked } from "./studentChats";

const [first, second, third] = CHAT_SLOTS.Afternoon;

const createChat = (overrides: Partial<StudentChat>): StudentChat => ({
  id: "student",
  name: "",
  program: "",
  slot: first,
  note: "",
  status: "pending",
  location: "",
  ...overrides,
});

test("keeps a time open until a chat for it is confirmed", () => {
  const pending = createChat({});
  assert.deepEqual(getOpenSlots([first, second], [pending]), [first, second]);
  assert.equal(isSlotBooked(first, [pending]), false);

  const confirmed = createChat({ status: "confirmed" });
  assert.deepEqual(getOpenSlots([first, second], [confirmed]), [second]);
  assert.equal(isSlotBooked(first, [confirmed]), true);
});

test("holds times already suggested to a student", () => {
  const suggested = createChat({ status: "suggested", suggestedSlot: third });
  assert.deepEqual(getOpenSlots([second, third], [suggested]), [second]);
});
