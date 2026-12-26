import Image from "next/image";
import { Check, Plus, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScheduleSession, SessionStatus } from "../schedule";
import { formatTime, formatTimeRange } from "../time";
import SessionDetails, { SessionLabel } from "./SessionDetails";

const pillClassName =
  "flex items-center gap-1.5 rounded-full border border-bp-border-strong bg-white py-1.5 pl-2.5 pr-3 text-[12px] font-medium leading-[1.3] text-bp-ink";

function AgendaSession({
  session,
  onStatusChange,
}: {
  session: ScheduleSession;
  onStatusChange: (status?: SessionStatus) => void;
}) {
  const { type, status, title } = session;
  const added = status === "added";
  const interested = status === "interested";

  return (
    <li
      className={cn(
        "flex flex-col gap-1.5",
        status ? "rounded-xl p-3.5" : "py-2",
        added &&
          (type === "core" || type === "optional"
            ? "bg-bp-accent-wash"
            : "bg-bp-accent-soft"),
        interested && "border-[1.5px] border-dashed border-bp-accent",
      )}
    >
      {type !== "optional" && <SessionLabel session={session} />}
      <h4 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
        {title}
      </h4>
      <p className="text-xs leading-[1.45] text-bp-muted">
        {formatTimeRange(session)}
      </p>
      <SessionDetails session={session} />
      {type === "optional" && (
        <div className="mt-1.5 flex gap-2">
          {!added && (
            <button
              type="button"
              aria-pressed={interested}
              aria-label={`Interested in ${title}`}
              onClick={() =>
                onStatusChange(interested ? undefined : "interested")
              }
              className={cn(
                pillClassName,
                interested &&
                  "border-bp-accent bg-bp-accent-wash text-bp-accent",
              )}
            >
              <Star size={16} className={cn(interested && "fill-current")} />
              Interested
            </button>
          )}
          <button
            type="button"
            aria-pressed={added}
            aria-label={`${added ? "Remove" : "Add"} ${title}`}
            onClick={() => onStatusChange(added ? undefined : "added")}
            className={cn(
              pillClassName,
              added && "border-bp-accent bg-bp-accent text-white",
            )}
          >
            {added ? <Check size={16} /> : <Plus size={16} />}
            {added ? "Added" : "Add"}
          </button>
        </div>
      )}
    </li>
  );
}

export default function ScheduleAgenda({
  sessions,
  onStatusChange,
}: {
  sessions: ScheduleSession[];
  onStatusChange: (session: ScheduleSession, status?: SessionStatus) => void;
}) {
  const startDates = Array.from(
    new Set(sessions.map(({ startDate }) => startDate)),
  ).sort();

  return (
    <ol className="mt-5">
      {startDates.map((startDate) => {
        const group = sessions.filter(
          (session) => session.startDate === startDate,
        );
        return (
          <li key={startDate} className="flex gap-3 pb-5">
            <div className="flex flex-col items-center gap-1 pt-[7px]">
              <Image
                src="/assets/2027/blueprint/star-active.svg"
                alt=""
                width={16}
                height={16}
                className="-m-1 max-w-none"
              />
              <div className="flex-1 border-l border-dashed border-bp-border-strong" />
            </div>
            <div className="min-w-0 flex-1 border-b border-bp-border pb-6">
              <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
                {formatTime(startDate)}
              </h3>
              <ul className="mt-2 flex flex-col gap-2">
                {group.map((session) => (
                  <AgendaSession
                    key={session.id}
                    session={session}
                    onStatusChange={(status) => onStatusChange(session, status)}
                  />
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
