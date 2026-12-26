import SlotChip from "./SlotChip";

export default function SlotPicker({
  slots,
  value,
  onChange,
}: {
  slots: string[];
  value?: string;
  onChange: (slot: string) => void;
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(100px,1fr))] gap-2">
      {slots.map((slot) => (
        <SlotChip
          key={slot}
          slot={slot}
          selected={slot === value}
          onClick={() => onChange(slot)}
        />
      ))}
    </div>
  );
}
