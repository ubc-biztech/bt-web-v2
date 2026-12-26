import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatTime } from "../time";

export default function SlotChip({
  slot,
  note,
  selected,
  onClick,
}: {
  slot: string;
  note?: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex h-[52px] min-w-0 flex-col items-center justify-center rounded-[10px] border border-bp-border px-2 text-xs font-medium leading-[1.35] text-bp-ink",
        note && "border-dashed border-bp-border-strong",
        selected &&
          "border-2 border-solid border-bp-accent bg-bp-accent-soft text-bp-accent",
      )}
    >
      <span className="flex items-center gap-1.5">
        {selected && <Check size={14} />}
        {formatTime(slot)}
      </span>
      {note && !selected && (
        <span className="w-full truncate text-[12px] font-normal text-bp-muted">
          {note}
        </span>
      )}
    </button>
  );
}
