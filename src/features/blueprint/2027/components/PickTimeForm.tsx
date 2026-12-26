import { useState } from "react";
import { ArrowUpRight, Info } from "lucide-react";
import {
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import BluePrintButton from "./BluePrintButton";
import SlotPicker from "./SlotPicker";

export default function PickTimeForm({
  title,
  description,
  label,
  slots,
  hint,
  submitLabel,
  onSubmit,
}: {
  title: string;
  description: string;
  label: string;
  slots: string[];
  hint: string;
  submitLabel: string;
  onSubmit: (slot: string) => void;
}) {
  const [slot, setSlot] = useState<string>();

  return (
    <>
      <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
        {title}
      </DialogTitle>
      <DialogDescription className="-mt-1.5 text-xs leading-[1.45] text-bp-muted">
        {description}
      </DialogDescription>
      {slots.length > 0 ? (
        <>
          <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
            {label}
          </h3>
          <SlotPicker slots={slots} value={slot} onChange={setSlot} />
          <p className="flex gap-1.5 text-[12px] leading-[1.4] text-bp-subtle">
            <Info size={14} className="mt-px shrink-0" />
            {hint}
          </p>
          <DialogClose asChild>
            <BluePrintButton
              disabled={!slot}
              onClick={() => slot && onSubmit(slot)}
            >
              {submitLabel}
              <ArrowUpRight size={16} />
            </BluePrintButton>
          </DialogClose>
        </>
      ) : (
        <p className="text-xs leading-[1.45]">
          No other times are open. Edit your availability to add more.
        </p>
      )}
      <DialogClose className="text-xs font-semibold text-bp-muted">
        Cancel
      </DialogClose>
    </>
  );
}
