import { useState } from "react";
import { Clock } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { StudentChat } from "../data/studentChats";
import { formatTime } from "../time";
import BluePrintButton from "./BluePrintButton";
import PersonIdentity from "./PersonIdentity";
import PickTimeForm from "./PickTimeForm";
import SheetContent from "./SheetContent";

export default function StudentRequest({
  chat,
  openSlots,
  slotBooked,
  onAccept,
  onSuggest,
  onDecline,
}: {
  chat: StudentChat;
  openSlots: string[];
  slotBooked: boolean;
  onAccept: () => void;
  onSuggest: (slot: string) => void;
  onDecline: () => void;
}) {
  const [suggesting, setSuggesting] = useState(false);
  const firstName = chat.name.split(" ")[0];
  const time = formatTime(chat.slot);

  return (
    <li className="flex flex-col gap-3 border-b border-bp-border py-4">
      <PersonIdentity name={chat.name} subtitle={chat.program} />
      <p className="ml-14 break-words border-l-2 border-bp-accent-soft pl-3 text-xs leading-[1.45] text-bp-muted">
        “{chat.note}”
      </p>
      {chat.suggestedSlot ? (
        <p className="ml-14 text-xs font-medium text-bp-warning">
          You suggested {formatTime(chat.suggestedSlot)}. Waiting on {firstName}
          .
        </p>
      ) : (
        <div className="ml-14 flex flex-wrap items-center gap-4">
          <BluePrintButton
            variant="outline"
            disabled={slotBooked}
            aria-label={`Accept ${chat.name}`}
            onClick={onAccept}
          >
            {slotBooked ? "Time booked" : "Accept"}
          </BluePrintButton>
          <Dialog onOpenChange={() => setSuggesting(false)}>
            <DialogTrigger
              aria-label={`Can’t make it for ${chat.name}`}
              className="text-xs font-semibold text-bp-muted"
            >
              Can’t make it
            </DialogTrigger>
            <SheetContent>
              {suggesting ? (
                <PickTimeForm
                  title={`Suggest a time to ${firstName}`}
                  description={`They asked for ${time}.`}
                  label="Your open times"
                  slots={openSlots.filter((slot) => slot !== chat.slot)}
                  hint={`Only times you’ve opened are shown. ${firstName} gets your suggestion and can accept it or pick another.`}
                  submitLabel="Send suggestion"
                  onSubmit={onSuggest}
                />
              ) : (
                <>
                  <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
                    Can’t do {time}?
                  </DialogTitle>
                  <DialogDescription className="text-xs leading-[1.45] text-bp-muted">
                    Suggest a time that works better, and {firstName} can accept
                    it. Or decline, and {firstName} can pick another time.
                  </DialogDescription>
                  <BluePrintButton onClick={() => setSuggesting(true)}>
                    <Clock size={16} />
                    Suggest another time
                  </BluePrintButton>
                  <DialogClose asChild>
                    <BluePrintButton variant="secondary" onClick={onDecline}>
                      Decline
                    </BluePrintButton>
                  </DialogClose>
                  <DialogClose className="text-xs font-semibold text-bp-muted">
                    Cancel
                  </DialogClose>
                </>
              )}
            </SheetContent>
          </Dialog>
        </div>
      )}
    </li>
  );
}
