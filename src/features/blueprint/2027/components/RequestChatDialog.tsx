import { type ReactNode, useId, useState } from "react";
import { ArrowUpRight, Info } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { CHAT_MINUTES, type ChatRequest, MAX_CHAT_REQUESTS } from "../chats";
import type { Partner } from "../data/partners";
import { useSaveChatRequests } from "../queries/chats";
import { formatTime } from "../time";
import BluePrintButton from "./BluePrintButton";
import PersonAvatar from "./PersonAvatar";
import RequestQuota from "./RequestQuota";
import SheetContent from "./SheetContent";
import SlotChip from "./SlotChip";

const MAX_NOTE_LENGTH = 300;

interface RequestChatProps {
  partner: Partner;
  slots: string[];
  requests: ChatRequest[];
}

function RequestChatForm({ partner, slots, requests }: RequestChatProps) {
  const [slot, setSlot] = useState(slots.length === 1 ? slots[0] : undefined);
  const [note, setNote] = useState("");
  const noteId = useId();
  const { mutate: saveRequests } = useSaveChatRequests();
  const firstName = partner.name.split(" ")[0];
  const used = requests.length + 1;

  const sendRequest = () => {
    if (!slot) return;
    saveRequests([
      ...requests,
      { partnerId: partner.id, slot, note: note.trim() },
    ]);
    toast({
      title: "Request sent",
      description: `${firstName} can accept your ${formatTime(slot)} chat.`,
    });
  };

  return (
    <>
      <div className="flex items-center gap-3">
        <PersonAvatar name={partner.name} className="size-12" />
        <div>
          <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
            Request a chat with {firstName}
          </DialogTitle>
          <DialogDescription className="text-xs leading-[1.45] text-bp-muted">
            {partner.role} at {partner.company}
          </DialogDescription>
        </div>
      </div>
      <h3 className="mt-1.5 text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
        Pick a time you’re both free
      </h3>
      <div className="grid auto-cols-fr grid-flow-col gap-2">
        {slots.map((option) => (
          <SlotChip
            key={option}
            slot={option}
            selected={option === slot}
            onClick={() => setSlot(option)}
          />
        ))}
      </div>
      <p className="-mt-1 flex items-center gap-1.5 text-[12px] text-bp-subtle">
        <Info size={14} />
        Only overlapping times are shown. Each chat is {CHAT_MINUTES} min.
      </p>
      <div>
        <label
          htmlFor={noteId}
          className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]"
        >
          What do you want to talk about?
        </label>
        <p className="mt-1 text-xs leading-[1.45] text-bp-muted">
          {firstName} picks who to meet from this. Say who you are and one thing
          you want to ask.
        </p>
        <Textarea
          id={noteId}
          value={note}
          maxLength={MAX_NOTE_LENGTH}
          onChange={(event) => setNote(event.target.value)}
          className="mt-2 min-h-[92px] rounded-xl border-bp-border-strong bg-white px-3.5 py-3 text-bp-ink focus-visible:border-bp-accent focus-visible:ring-1 focus-visible:ring-bp-accent focus-visible:ring-offset-0"
        />
        <p className="mt-1 text-[12px] text-bp-subtle">
          {note.length}/{MAX_NOTE_LENGTH}
        </p>
      </div>
      <p className="flex items-center gap-2 rounded-[10px] bg-bp-sunken/50 px-3 py-2.5 text-xs font-medium text-bp-muted">
        <RequestQuota used={used} />
        Uses 1 of your {MAX_CHAT_REQUESTS} requests ({MAX_CHAT_REQUESTS - used}{" "}
        left after this)
      </p>
      <DialogClose asChild>
        <BluePrintButton disabled={!slot || !note.trim()} onClick={sendRequest}>
          Send request
          <ArrowUpRight size={16} />
        </BluePrintButton>
      </DialogClose>
      <DialogClose className="text-xs font-semibold text-bp-muted">
        Cancel
      </DialogClose>
    </>
  );
}

export default function RequestChatDialog({
  children,
  ...props
}: RequestChatProps & { children: ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <SheetContent>
        <RequestChatForm {...props} />
      </SheetContent>
    </Dialog>
  );
}
