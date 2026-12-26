import Link from "next/link";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { getSlotRange } from "../chats";
import { BLUEPRINT_2027_PATH } from "../constants";
import type { StudentChat } from "../data/studentChats";
import { formatTime } from "../time";
import ChatCard from "./ChatCard";
import ChatNote from "./ChatNote";
import ConfirmSheet from "./ConfirmSheet";

export default function ConfirmedStudentChat({
  chat,
  now,
  onCancel,
}: {
  chat: StudentChat;
  now: number;
  onCancel: () => void;
}) {
  const { name, program, slot, location, note } = chat;
  const { endDate } = getSlotRange(slot);
  const firstName = name.split(" ")[0];
  const ended = now >= Date.parse(endDate);

  return (
    <ChatCard
      label={ended ? `Chat ended at ${formatTime(endDate)}` : "Confirmed"}
      name={name}
      subtitle={program}
      slot={slot}
      location={location}
    >
      <ChatNote
        title={`What ${firstName} wants to talk about`}
        note={note}
        hint={`${firstName} added this when they requested the chat.`}
      />
      {!ended && (
        <div className="flex gap-4 text-xs font-semibold">
          <Link
            href={`${BLUEPRINT_2027_PATH}/schedule`}
            className="text-bp-accent"
          >
            Go to calendar
          </Link>
          {now < Date.parse(slot) && (
            <Dialog>
              <DialogTrigger
                aria-label={`Cancel chat with ${name}`}
                className="text-xs font-semibold text-bp-muted"
              >
                Cancel chat
              </DialogTrigger>
              <ConfirmSheet
                title={`Cancel your chat with ${firstName}?`}
                description={`We’ll let ${firstName} know so they can pick another time.`}
                confirmLabel="Cancel chat"
                cancelLabel="Keep my chat"
                onConfirm={onCancel}
              />
            </Dialog>
          )}
        </div>
      )}
    </ChatCard>
  );
}
