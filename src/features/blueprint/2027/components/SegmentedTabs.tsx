export default function SegmentedTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-[10px] bg-bp-sunken p-[3px]"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="shrink-0 rounded-lg px-3 py-1.5 text-[13px] font-medium leading-tight text-bp-muted aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-bp-ink"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
