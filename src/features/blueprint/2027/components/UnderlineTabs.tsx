import { cn } from "@/lib/utils";

export default function UnderlineTabs<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex", className)}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className="flex-1 border-b-2 border-transparent px-0.5 py-2 text-xs font-medium leading-[1.35] text-bp-muted aria-pressed:border-bp-accent aria-pressed:font-semibold aria-pressed:text-bp-ink lg:flex-none lg:px-5"
        >
          {option}
        </button>
      ))}
    </div>
  );
}
