import { useState } from "react";
import { getSlotRange } from "../chats";
import type { StudentChat } from "../data/studentChats";
import { useSaveStudentChats } from "../queries/partner";
import { getOpenSlots, isSlotBooked } from "../studentChats";
import { formatTime } from "../time";
import ConfirmedStudentChat from "./ConfirmedStudentChat";
import { showUndoToast } from "./showUndoToast";
import StudentMoveRequest from "./StudentMoveRequest";
import StudentRequest from "./StudentRequest";
import UnderlineTabs from "./UnderlineTabs";
import { DESKTOP_GRID } from "../constants";

export default function PartnerChats({
  chats,
  availability,
  now,
}: {
  chats: StudentChat[];
  availability: string[];
  now: number;
}) {
  const [tab, setTab] = useState(0);
  const { mutate: saveChats } = useSaveStudentChats();

  const updateChat = (
    chat: StudentChat,
    changes: Partial<StudentChat> | undefined,
    title: string,
    description: string,
  ) => {
    saveChats(
      chats.flatMap((other) => {
        if (other.id !== chat.id) return other;
        return changes ? { ...other, ...changes } : [];
      }),
    );
    showUndoToast({ title, description, onUndo: () => saveChats(chats) });
  };

  const sorted = [...chats].sort((a, b) => a.slot.localeCompare(b.slot));
  const requests = sorted.filter(({ status }) => status !== "confirmed");
  const confirmed = sorted.filter(({ status }) => status === "confirmed");
  const hasEnded = ({ slot }: StudentChat) =>
    now >= Date.parse(getSlotRange(slot).endDate);
  const upcoming = confirmed.filter((chat) => !hasEnded(chat));
  const past = confirmed.filter(hasEnded);
  const moveRequests = upcoming.filter(({ requestedSlot }) => requestedSlot);
  const requestSlots = Array.from(new Set(requests.map(({ slot }) => slot)));
  const openSlots = getOpenSlots(availability, chats);
  const tabs = [
    `Requests (${requests.length + moveRequests.length})`,
    `Confirmed (${upcoming.length})`,
    "Past",
  ];
  const visibleChats = tab === 1 ? upcoming : past;

  return (
    <>
      <UnderlineTabs
        label="Coffee chats"
        options={tabs}
        value={tabs[tab]}
        onChange={(option) => setTab(tabs.indexOf(option))}
        className="mt-5 border-b border-bp-border"
      />
      {tab === 0 ? (
        <>
          {moveRequests.length > 0 && (
            <section className="mt-5">
              <h2 className="text-[12px] font-medium uppercase text-bp-error">
                Needs your answer
              </h2>
              <ul className={DESKTOP_GRID}>
                {moveRequests.map(
                  (chat) =>
                    chat.requestedSlot && (
                      <StudentMoveRequest
                        key={chat.id}
                        chat={chat}
                        newSlot={chat.requestedSlot}
                        slotBooked={isSlotBooked(chat.requestedSlot, chats)}
                        onAccept={() =>
                          updateChat(
                            chat,
                            {
                              slot: chat.requestedSlot,
                              requestedSlot: undefined,
                            },
                            "Chat moved",
                            `${chat.name} is now at ${formatTime(chat.requestedSlot ?? chat.slot)}.`,
                          )
                        }
                        onKeep={() =>
                          updateChat(
                            chat,
                            { requestedSlot: undefined },
                            "Time kept",
                            `${chat.name} stays at ${formatTime(chat.slot)}.`,
                          )
                        }
                      />
                    ),
                )}
              </ul>
            </section>
          )}
          {requestSlots.map((slot) => (
            <section key={slot} className="mt-5">
              <h2 className="text-md font-semibold leading-tight tracking-[-0.02em]">
                {formatTime(slot)}
              </h2>
              <ul className={DESKTOP_GRID}>
                {requests
                  .filter((chat) => chat.slot === slot)
                  .map((chat) => (
                    <StudentRequest
                      key={chat.id}
                      chat={chat}
                      openSlots={openSlots}
                      slotBooked={isSlotBooked(slot, chats)}
                      onAccept={() =>
                        updateChat(
                          chat,
                          { status: "confirmed" },
                          "Chat confirmed",
                          `${chat.name} at ${formatTime(slot)}.`,
                        )
                      }
                      onSuggest={(suggestedSlot) =>
                        updateChat(
                          chat,
                          { status: "suggested", suggestedSlot },
                          "Suggestion sent",
                          `${chat.name} can accept ${formatTime(suggestedSlot)}.`,
                        )
                      }
                      onDecline={() =>
                        updateChat(
                          chat,
                          undefined,
                          "Request declined",
                          `${chat.name} can pick another time.`,
                        )
                      }
                    />
                  ))}
              </ul>
            </section>
          ))}
          {requests.length + moveRequests.length === 0 && (
            <p className="mt-5 text-xs text-bp-muted">
              No requests waiting. New ones show up here.
            </p>
          )}
        </>
      ) : visibleChats.length > 0 ? (
        <ul className={DESKTOP_GRID}>
          {visibleChats.map((chat) => (
            <ConfirmedStudentChat
              key={chat.id}
              chat={chat}
              now={now}
              onCancel={() =>
                updateChat(
                  chat,
                  undefined,
                  "Chat cancelled",
                  `We’ll let ${chat.name} know.`,
                )
              }
            />
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-xs text-bp-muted">
          {tab === 1 ? "No upcoming chats yet." : "No past chats yet."}
        </p>
      )}
    </>
  );
}
