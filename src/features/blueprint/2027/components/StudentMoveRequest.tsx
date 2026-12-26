import type { StudentChat } from "../data/studentChats";
import { formatTime } from "../time";
import BluePrintButton from "./BluePrintButton";
import PersonIdentity from "./PersonIdentity";

export default function StudentMoveRequest({
  chat,
  newSlot,
  slotBooked,
  onAccept,
  onKeep,
}: {
  chat: StudentChat;
  newSlot: string;
  slotBooked: boolean;
  onAccept: () => void;
  onKeep: () => void;
}) {
  const time = formatTime(chat.slot);

  return (
    <li className="flex flex-col gap-3 border-b border-bp-border py-4">
      <PersonIdentity
        name={chat.name}
        subtitle={`Was ${time}. If you say no, ${time} stays booked.`}
      >
        <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
          {chat.name} asked to move to {formatTime(newSlot)}
        </h3>
      </PersonIdentity>
      <div className="ml-14 flex items-center gap-4">
        <BluePrintButton
          variant="outline"
          disabled={slotBooked}
          onClick={onAccept}
        >
          {slotBooked ? "Time booked" : `Accept ${formatTime(newSlot)}`}
        </BluePrintButton>
        <button
          type="button"
          onClick={onKeep}
          className="text-xs font-semibold text-bp-muted"
        >
          Keep {time}
        </button>
      </div>
    </li>
  );
}
