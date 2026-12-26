import { type ReactNode, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { CHAT_SLOTS, getSlotRange } from "../chats";
import { type ScheduleSession, sessionsOverlap } from "../schedule";
import { formatTime, formatTimeRange } from "../time";
import BluePrintButton from "./BluePrintButton";
import SheetContent from "./SheetContent";
import SlotChip from "./SlotChip";

export default function AvailabilityForm({
  initialSlots,
  program,
  submitLabel,
  hint,
  onSave,
}: {
  initialSlots: string[];
  program: ScheduleSession[];
  submitLabel: ReactNode;
  hint: string;
  onSave: (slots: string[]) => void;
}) {
  const [selectedSlots, setSelectedSlots] = useState(initialSlots);
  const [slotToConfirm, setSlotToConfirm] = useState<string>();

  const getOverlap = (slot: string) =>
    program.find(
      (session) =>
        session.status === "added" &&
        sessionsOverlap(session, getSlotRange(slot)),
    );
  const addSlot = (slot: string) => setSelectedSlots([...selectedSlots, slot]);
  const toggleSlot = (slot: string) => {
    if (selectedSlots.includes(slot)) {
      setSelectedSlots(selectedSlots.filter((selected) => selected !== slot));
    } else if (getOverlap(slot)) {
      setSlotToConfirm(slot);
    } else {
      addSlot(slot);
    }
  };
  const overlap = slotToConfirm && getOverlap(slotToConfirm);

  return (
    <>
      {Object.entries(CHAT_SLOTS).map(([period, slots]) => (
        <section key={period} className="mt-5">
          <h3 className="text-[12px] font-medium uppercase text-bp-muted">
            {period}
          </h3>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {slots.map((slot) => (
              <SlotChip
                key={slot}
                slot={slot}
                note={getOverlap(slot)?.title}
                selected={selectedSlots.includes(slot)}
                onClick={() => toggleSlot(slot)}
              />
            ))}
          </div>
        </section>
      ))}
      <BluePrintButton
        disabled={selectedSlots.length === 0}
        onClick={() => onSave([...selectedSlots].sort())}
        className="mt-5 w-full"
      >
        {submitLabel}
      </BluePrintButton>
      <p className="mt-2 text-center text-[12px] text-bp-subtle">{hint}</p>
      <Dialog
        open={Boolean(overlap)}
        onOpenChange={() => setSlotToConfirm(undefined)}
      >
        {slotToConfirm && overlap && (
          <SheetContent>
            <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
              {formatTime(slotToConfirm)} overlaps a session
            </DialogTitle>
            <DialogDescription className="text-xs leading-[1.45] text-bp-muted">
              {overlap.title} ({formatTimeRange(overlap)}) is in your schedule.
              It’s optional, so you can still open this time. If a chat gets
              booked, we’ll take the session off your schedule.
            </DialogDescription>
            <DialogClose asChild>
              <BluePrintButton onClick={() => addSlot(slotToConfirm)}>
                Open it for chats
              </BluePrintButton>
            </DialogClose>
            <DialogClose asChild>
              <BluePrintButton variant="secondary">
                Keep the session
              </BluePrintButton>
            </DialogClose>
          </SheetContent>
        )}
      </Dialog>
    </>
  );
}
