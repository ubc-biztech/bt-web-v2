import assert from "node:assert/strict";
import test from "node:test";
import {
  CHAT_SLOTS,
  type ChatRequest,
  getSharedSlots,
  getSlotRange,
} from "./chats";
import type { Partner } from "./data/partners";
import { formatTimeRange } from "./time";

const [first, second, third] = CHAT_SLOTS.Afternoon;

const partner: Partner = {
  id: "partner",
  name: "",
  role: "",
  company: "",
  type: "Partner",
  bio: "",
  interests: [],
  slots: [first, second],
};

const createRequest = (status: ChatRequest["status"]): ChatRequest => ({
  partnerId: "other",
  slot: first,
  note: "",
  status,
});

test("offers times both people marked free", () => {
  assert.deepEqual(getSharedSlots(partner, [second, third], []), [second]);
});

test("leaves out times already used by another request", () => {
  const requests = [createRequest("pending")];
  assert.deepEqual(getSharedSlots(partner, [first, second], requests), [
    second,
  ]);
});

test("frees up times from declined requests", () => {
  assert.deepEqual(
    getSharedSlots(partner, [first], [createRequest("declined")]),
    [first],
  );
});

test("runs chats for 15 minutes", () => {
  assert.equal(formatTimeRange(getSlotRange(first)), "1:00 – 1:15 PM");
});
