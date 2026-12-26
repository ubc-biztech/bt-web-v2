import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { type ChatRequest, getSlotRange } from "../chats";
import { BLUEPRINT_2027_PATH } from "../constants";
import type { Partner } from "../data/partners";
import { useUpdateChatRequest } from "../queries/chats";
import { formatTime, formatTimeRange } from "../time";
import BluePrintButton from "./BluePrintButton";
import ChatCard from "./ChatCard";
import ChatFollowUp from "./ChatFollowUp";
import ChatNote from "./ChatNote";
import ConfirmSheet from "./ConfirmSheet";
import PickTimeForm from "./PickTimeForm";
import SheetContent from "./SheetContent";

const linkClassName = "text-xs font-semibold text-bp-accent";

export default function ConfirmedChat({
  partner,
  request,
  slots,
  now,
  onCancel,
  onFindPartner,
}: {
  partner: Partner;
  request: ChatRequest;
  slots: string[];
  now: number;
  onCancel: () => void;
  onFindPartner: () => void;
}) {
  const updateRequest = useUpdateChatRequest();
  const { slot, newSlot, note, status, location } = request;
  const { endDate } = getSlotRange(slot);
  const firstName = partner.name.split(" ")[0];
  const met = status === "met";
  const started = now >= Date.parse(slot);
  const ended = now >= Date.parse(endDate);

  return (
    <ChatCard
      label={
        met
          ? "Met"
          : ended
            ? `Chat ended at ${formatTime(endDate)}`
            : "Confirmed"
      }
      name={partner.name}
      subtitle={`${partner.role} at ${partner.company}`}
      slot={slot}
      location={location}
      banner={
        newSlot &&
        !started && (
          <div className="flex items-start gap-2 rounded-xl border border-bp-warning/40 bg-bp-warning/10 px-3 py-2.5 text-xs leading-[1.45] text-bp-warning">
            <Clock size={16} className="mt-0.5 shrink-0" />
            <p className="flex-1 text-xs leading-[1.45]">
              <strong className="font-semibold">
                Pending: new time {formatTime(newSlot)}
              </strong>
              <br />
              Waiting on {firstName}. Your {formatTime(slot)} chat holds until
              they answer.
            </p>
            <button
              type="button"
              onClick={() => updateRequest(partner.id, { newSlot: undefined })}
              className="text-xs font-semibold text-bp-warning"
            >
              Withdraw
            </button>
          </div>
        )
      }
    >
      {met ? (
        <div className="flex flex-col gap-2.5 text-center">
          <Image
            src="/assets/2027/blueprint/bizbot-celebrate.png"
            alt=""
            width={104}
            height={120}
            className="mx-auto"
          />
          <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
            Chat logged. Coffee chat stamp unlocked!
          </h3>
          <BluePrintButton asChild>
            <Link href={`${BLUEPRINT_2027_PATH}/pass?side=stamps`}>
              See your stamp
            </Link>
          </BluePrintButton>
          <BluePrintButton variant="secondary" onClick={onFindPartner}>
            Find another partner
          </BluePrintButton>
        </div>
      ) : ended ? (
        <ChatFollowUp partner={partner} request={request} />
      ) : (
        <>
          <ChatNote
            title="What you want to talk about"
            note={note}
            hint={`${firstName} sees this before you meet.`}
          />
          <div className="flex gap-4">
            <Link
              href={`${BLUEPRINT_2027_PATH}/schedule`}
              className={linkClassName}
            >
              Go to calendar
            </Link>
            {!started && (
              <>
                <Dialog>
                  <DialogTrigger className={linkClassName}>
                    Reschedule
                  </DialogTrigger>
                  <SheetContent>
                    <PickTimeForm
                      title={`Reschedule with ${firstName}`}
                      description={`Now: Sat, ${formatTimeRange(getSlotRange(slot))}`}
                      label="Pick a new time you’re both free"
                      slots={slots}
                      hint={`Your ${formatTime(slot)} chat stays booked until ${firstName} accepts the new time.`}
                      submitLabel="Send new time"
                      onSubmit={(time) => {
                        updateRequest(partner.id, { newSlot: time });
                        toast({
                          title: `New time sent to ${firstName}`,
                          description: "We’ll let you know when they answer.",
                        });
                      }}
                    />
                  </SheetContent>
                </Dialog>
                <Dialog>
                  <DialogTrigger className="text-xs font-semibold text-bp-muted">
                    Cancel chat
                  </DialogTrigger>
                  <ConfirmSheet
                    title={`Cancel your chat with ${firstName}?`}
                    description={`${firstName}’s ${formatTime(slot)} opens up for someone else, and you get your request back.`}
                    confirmLabel="Cancel chat"
                    cancelLabel="Keep my chat"
                    onConfirm={onCancel}
                  />
                </Dialog>
              </>
            )}
          </div>
        </>
      )}
    </ChatCard>
  );
}
