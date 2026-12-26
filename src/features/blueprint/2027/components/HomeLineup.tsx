import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { getCurrentDay } from "../home";
import type { ScheduleSession } from "../schedule";
import { formatTime } from "../time";
import DayPicker from "./DayPicker";
import HomeSection from "./HomeSection";
import { SURFACE } from "../constants";

const MAX_SESSIONS = 3;

export default function HomeLineup({
  sessions,
  now,
}: {
  sessions: ScheduleSession[];
  now: number;
}) {
  const [selectedDate, setSelectedDate] = useState<string>();
  const date = selectedDate ?? getCurrentDay(now).date;
  const daySessions = sessions
    .filter(({ startDate }) => startDate.startsWith(date))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const upcoming = daySessions.filter(
    ({ endDate }) => Date.parse(endDate) > now,
  );
  const visible = (upcoming.length > 0 ? upcoming : daySessions).slice(
    0,
    MAX_SESSIONS,
  );

  return (
    <HomeSection
      title="Your BluePrint lineup"
      link={{ page: "schedule", label: "Full schedule" }}
    >
      <div className={cn("overflow-hidden rounded-[20px] px-4 pb-2", SURFACE)}>
        <DayPicker value={date} onChange={setSelectedDate} />
        <ul className="mt-3 divide-y divide-bp-border">
          {visible.map(({ id, title, location, startDate, endDate }) => {
            const active = Date.parse(startDate) <= now && upcoming.length > 0;
            return (
              <li key={id} className="flex gap-3 py-2.5">
                <span className="w-14 shrink-0 pt-0.5 text-[12px] font-medium text-bp-muted">
                  {formatTime(startDate)}
                </span>
                <Image
                  src={`/assets/2027/blueprint/star-${active ? "active" : "upcoming"}.svg`}
                  alt=""
                  width={active ? 16 : 8}
                  height={active ? 16 : 8}
                  className={cn("mt-1.5 self-start", active && "-mx-1 mt-0.5")}
                />
                <div>
                  {active && (
                    <p className="text-[12px] font-medium uppercase text-bp-accent">
                      Now until {formatTime(endDate)}
                    </p>
                  )}
                  <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-[1.45] text-bp-muted">
                    {location}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </HomeSection>
  );
}
