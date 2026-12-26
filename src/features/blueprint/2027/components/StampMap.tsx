import Image from "next/image";
import { cn } from "@/lib/utils";
import { BOOTH_GOAL, type StampId, STAMPS } from "../stamps";

export default function StampMap({
  collected,
  boothCount,
}: {
  collected: StampId[];
  boothCount: number;
}) {
  return (
    <div className="relative mx-auto h-[314px] w-[312px]">
      <Image
        src="/assets/2027/blueprint/stamps/path.svg"
        alt=""
        width={312}
        height={314}
      />
      <ul>
        {STAMPS.map(({ id, label, x, y, size, rotate }) => {
          const done = collected.includes(id);
          return (
            <li
              key={id}
              style={{ left: x, top: y }}
              className={cn(
                "absolute flex w-[100px] flex-col items-center text-center text-[12px] font-medium leading-[1.3]",
                !done && "text-bp-subtle",
              )}
            >
              <Image
                src={`/assets/2027/blueprint/stamps/${id}.svg`}
                alt=""
                width={size}
                height={size}
                style={{ rotate: done ? `${rotate}deg` : undefined }}
                className={cn("mb-[3px]", !done && "opacity-40 grayscale")}
              />
              {label}
              <span className="sr-only">
                {done ? "collected" : "not collected"}
              </span>
              {id === "booths" && !done && (
                <span className="text-bp-accent">
                  {boothCount} of {BOOTH_GOAL}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
