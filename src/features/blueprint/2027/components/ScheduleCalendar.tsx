import { Check, Plus, Star } from "lucide-react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  getReplacedSessions,
  layoutSessions,
  minutesBetween,
  type ScheduleSession,
  type SessionStatus,
} from "../schedule";
import { formatTime, formatTimeRange } from "../time";
import SessionSheet from "./SessionSheet";

const HOUR_HEIGHT = 88;
const BLOCK_GAP = 3;

const formatHour = (hour: number) =>
  `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;

function StatusIcon({ status }: { status?: SessionStatus }) {
  const Icon =
    status === "added" ? Check : status === "interested" ? Star : Plus;

  return (
    <span
      className={cn(
        "absolute right-1 top-1/2 flex size-[18px] -translate-y-1/2 items-center justify-center rounded-full",
        status === "added" ? "bg-bp-accent text-white" : "bg-white",
        status === "interested" && "text-bp-accent",
      )}
    >
      <Icon
        size={12}
        strokeWidth={2.5}
        className={cn(status === "interested" && "fill-current")}
      />
    </span>
  );
}

export default function ScheduleCalendar({
  date,
  sessions,
  schedule,
  showStatus,
  onStatusChange,
}: {
  date: string;
  sessions: ScheduleSession[];
  schedule: ScheduleSession[];
  showStatus: boolean;
  onStatusChange: (session: ScheduleSession, status?: SessionStatus) => void;
}) {
  const midnight = `${date}T00:00:00-07:00`;
  const toHour = (time: string) => minutesBetween(midnight, time) / 60;
  const firstHour = Math.floor(
    Math.min(...sessions.map(({ startDate }) => toHour(startDate))),
  );
  const lastHour = Math.ceil(
    Math.max(...sessions.map(({ endDate }) => toHour(endDate))),
  );
  const hours = Array.from(
    { length: lastHour - firstHour + 1 },
    (_, index) => firstHour + index,
  );

  return (
    <div
      className="relative mt-7"
      style={{ height: (lastHour - firstHour) * HOUR_HEIGHT }}
    >
      {hours.map((hour, index) => (
        <div
          key={hour}
          className="absolute inset-x-0 flex h-0 items-center gap-2 text-[12px] text-bp-muted"
          style={{ top: index * HOUR_HEIGHT }}
        >
          <span className="w-9 shrink-0 whitespace-nowrap">
            {formatHour(hour)}
          </span>
          <span className="flex-1 border-t border-bp-border" />
        </div>
      ))}
      <ul className="absolute inset-y-0 left-11 right-0 border-l border-bp-border">
        {layoutSessions(sessions).map(({ session, column, columns }) => {
          const { status, type, title, location } = session;
          const minutes = minutesBetween(session.startDate, session.endDate);
          const compact = minutes < 30;
          const showLocation = !compact && columns < 3;

          return (
            <li
              key={session.id}
              className="absolute pl-1"
              style={{
                top: (toHour(session.startDate) - firstHour) * HOUR_HEIGHT + 1,
                height: (minutes / 60) * HOUR_HEIGHT - BLOCK_GAP,
                left: `${(column / columns) * 100}%`,
                width: `${100 / columns}%`,
              }}
            >
              <Dialog>
                <DialogTrigger
                  className={cn(
                    "relative flex size-full flex-col justify-center overflow-hidden rounded-md border-l-[3px] border-bp-border-strong bg-bp-sunken pl-[7px] pr-2 text-left text-[12px] leading-[1.3] text-bp-ink",
                    status === "added" && "border-bp-accent bg-bp-accent-soft",
                    status === "interested" &&
                      "border-[1.5px] border-dashed border-bp-accent bg-white",
                    (type === "tour" || type === "chat") &&
                      "border-bp-accent bg-bp-accent text-white",
                    showStatus && "pr-[26px]",
                  )}
                >
                  <span
                    className={cn(
                      "w-full font-medium",
                      compact || (showLocation && minutes < 40)
                        ? "truncate"
                        : "line-clamp-2",
                    )}
                  >
                    {title}
                    {compact && `, ${formatTime(session.startDate)}`}
                  </span>
                  {showLocation && (
                    <span className="w-full truncate font-normal opacity-85">
                      {columns === 1 && `${formatTimeRange(session)}, `}
                      {location}
                    </span>
                  )}
                  {showStatus && <StatusIcon status={status} />}
                </DialogTrigger>
                <SessionSheet
                  session={session}
                  replacedSessions={getReplacedSessions(session, schedule)}
                  onStatusChange={(next) => onStatusChange(session, next)}
                />
              </Dialog>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
