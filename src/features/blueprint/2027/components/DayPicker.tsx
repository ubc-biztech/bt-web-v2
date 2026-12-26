import Image from "next/image";
import { cn } from "@/lib/utils";
import { DAYS } from "../schedule";

export default function DayPicker({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (date: string) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Day"
      className={cn(
        "relative mt-5 flex before:absolute before:inset-x-[16.67%] before:top-[22px] before:border-t before:border-dashed before:border-bp-border-strong",
        className,
      )}
    >
      {DAYS.map(({ date, label, name }, index) => {
        const active = date === value;
        return (
          <button
            key={date}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(date)}
            className="group relative flex-1 pt-[50px] text-[12px] font-normal leading-[1.4] text-bp-subtle"
          >
            <Image
              src={`/assets/2027/blueprint/day-star${active ? "-active" : ""}.svg`}
              alt=""
              width={active ? 66 : 52}
              height={active ? 66 : 52}
              className="absolute left-1/2 top-[22px] max-w-none -translate-x-1/2 -translate-y-1/2"
            />
            <span className="block font-semibold uppercase tracking-[0.06em] group-aria-pressed:text-bp-accent">
              Day {index + 1}
            </span>
            <span className="block text-xs font-medium leading-[1.35] text-bp-muted group-aria-pressed:font-semibold group-aria-pressed:text-bp-ink">
              {name}
            </span>
            {label}
          </button>
        );
      })}
    </div>
  );
}
