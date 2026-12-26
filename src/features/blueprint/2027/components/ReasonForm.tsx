import { useId, useState } from "react";
import { Lock } from "lucide-react";
import {
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import BluePrintButton from "./BluePrintButton";

export default function ReasonForm({
  title,
  description,
  reasons,
  hint,
  submitLabel,
  onSubmit,
}: {
  title: string;
  description: string;
  reasons: string[];
  hint: string;
  submitLabel: string;
  onSubmit: () => void;
}) {
  const [reason, setReason] = useState("");
  const id = useId();

  return (
    <>
      <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
        {title}
      </DialogTitle>
      <DialogDescription className="-mt-2 text-xs leading-[1.45] text-bp-muted">
        {description}
      </DialogDescription>
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">Reason</legend>
        {reasons.map((option) => (
          <label
            key={option}
            className="flex items-center gap-3 rounded-[10px] border border-bp-border px-3.5 py-3 text-xs font-medium leading-[1.35] has-[:checked]:border-bp-accent has-[:checked]:bg-bp-accent-wash"
          >
            <input
              type="radio"
              name={id}
              checked={option === reason}
              onChange={() => setReason(option)}
              className="size-5 accent-bp-accent"
            />
            {option}
          </label>
        ))}
      </fieldset>
      <label htmlFor={`${id}-details`} className="text-xs font-medium">
        Anything else? (optional)
      </label>
      <Textarea
        id={`${id}-details`}
        maxLength={300}
        className="-mt-2 min-h-16 rounded-[10px] border-bp-border-strong bg-bp-sunken text-bp-ink focus-visible:ring-1 focus-visible:ring-bp-accent focus-visible:ring-offset-0"
      />
      <p className="flex items-center gap-1.5 text-[12px] text-bp-subtle">
        <Lock size={14} />
        {hint}
      </p>
      <DialogClose asChild>
        <BluePrintButton disabled={!reason} onClick={onSubmit}>
          {submitLabel}
        </BluePrintButton>
      </DialogClose>
      <DialogClose className="text-xs font-semibold text-bp-muted">
        Cancel
      </DialogClose>
    </>
  );
}
