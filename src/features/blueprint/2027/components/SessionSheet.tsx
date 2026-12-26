import { CircleAlert, Plus, Star } from "lucide-react";
import {
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { DAYS, type ScheduleSession, type SessionStatus } from "../schedule";
import { formatTimeRange } from "../time";
import BluePrintButton from "./BluePrintButton";
import SessionDetails, { SessionLabel } from "./SessionDetails";
import SheetContent from "./SheetContent";

export default function SessionSheet({
  session,
  replacedSessions,
  onStatusChange,
}: {
  session: ScheduleSession;
  replacedSessions: ScheduleSession[];
  onStatusChange: (status?: SessionStatus) => void;
}) {
  const { type, status, title, startDate } = session;
  const day = DAYS.find(({ date }) => startDate.startsWith(date));
  const interested = status === "interested";

  return (
    <SheetContent>
      <SessionLabel session={session} />
      <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
        {title}
      </DialogTitle>
      <DialogDescription className="-mt-1.5 text-xs leading-[1.45] text-bp-muted">
        {day?.label}, {formatTimeRange(session)}
      </DialogDescription>
      <SessionDetails session={session} />
      {type !== "optional" ? (
        <DialogClose asChild>
          <BluePrintButton variant="secondary">Close</BluePrintButton>
        </DialogClose>
      ) : status === "added" ? (
        <DialogClose asChild>
          <BluePrintButton variant="secondary" onClick={() => onStatusChange()}>
            Remove from my schedule
          </BluePrintButton>
        </DialogClose>
      ) : (
        <>
          {replacedSessions.length > 0 && (
            <div className="flex gap-2 rounded-xl border border-bp-error/30 bg-bp-error/10 px-3 py-2.5 text-xs leading-[1.45] text-bp-error">
              <CircleAlert size={16} className="mt-0.5 shrink-0" />
              <p className="text-xs leading-[1.45]">
                <strong className="font-semibold">Time conflict.</strong>{" "}
                Overlaps{" "}
                {replacedSessions
                  .map(
                    (replaced) =>
                      `${replaced.title} (${formatTimeRange(replaced)})`,
                  )
                  .join(", ")}
                , already in your schedule. Adding this one swaps it out.
              </p>
            </div>
          )}
          <DialogClose asChild>
            <BluePrintButton onClick={() => onStatusChange("added")}>
              <Plus size={16} />
              {replacedSessions.length > 0
                ? "Add and swap"
                : "Add to my schedule"}
            </BluePrintButton>
          </DialogClose>
          <DialogClose asChild>
            <BluePrintButton
              variant={interested ? "secondary" : "outline"}
              className="-mt-1"
              onClick={() =>
                onStatusChange(interested ? undefined : "interested")
              }
            >
              {interested ? (
                "Remove interest"
              ) : (
                <>
                  <Star size={16} className="fill-current" />
                  Mark as interested
                </>
              )}
            </BluePrintButton>
          </DialogClose>
        </>
      )}
    </SheetContent>
  );
}
