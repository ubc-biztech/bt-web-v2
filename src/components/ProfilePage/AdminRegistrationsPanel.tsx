import { useId, useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { GenericCardNFC } from "@/components/Common/Cards";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";
import {
  getEventTiming,
  type EventRegistration,
} from "@/lib/eventRegistrations";
import {
  RegistrationStatusOptions,
  getStatusColor,
  getStatusLabel,
  isCancelled,
  isWaitlisted,
} from "@/lib/registrationStatus";
import { cn } from "@/lib/utils";
import {
  useProfileRegistrations,
  useSetRegistrationStatus,
  useSetSubCheckIn,
} from "@/queries/adminRegistrations";
import type { DBRegistrationStatus, SubCheckIn } from "@/types";

const RECENT_COUNT = 3;

function showError(title: string, error: unknown) {
  const message = (error as { message?: unknown } | null)?.message;
  toast({
    title,
    description:
      typeof message === "string" && message ? message : "Try again.",
    variant: "destructive",
  });
}

/** Lets execs check a scanned attendee in to their events and sub-check-ins. */
export function AdminRegistrationsPanel({ profileID }: { profileID: string }) {
  return (
    <div className="text-white">
      <GenericCardNFC title="Recent registrations">
        <RegistrationList profileID={profileID} />
      </GenericCardNFC>
    </div>
  );
}

/**
 * Shows only the event matching `eventKey` ("id;year"), or the most recent
 * registrations when there is no key or the person isn't registered for it.
 */
export function RegistrationList({
  profileID,
  eventKey,
}: {
  profileID: string;
  eventKey?: string;
}) {
  const { data, isPending, isError, refetch, isFetching } =
    useProfileRegistrations(profileID);
  const [showAll, setShowAll] = useState(false);

  const match = data?.find(
    ({ registration }) => registration["eventID;year"] === eventKey,
  );
  const rows = match ? [match] : showAll ? data : data?.slice(0, RECENT_COUNT);

  if (isPending) {
    return (
      <div role="status" className="flex items-center gap-2 text-sm">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading registrations…
      </div>
    );
  }
  if (isError && !data) {
    return (
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <p>Couldn&apos;t load this person&apos;s registrations.</p>
        <Button
          variant="outline"
          size="sm"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          Try again
        </Button>
      </div>
    );
  }
  if (!rows?.length) {
    return (
      <p className="text-sm text-bt-blue-0">
        This person hasn&apos;t registered for any events.
      </p>
    );
  }
  return (
    <>
      {eventKey && !match && (
        <p className="text-sm text-bt-blue-0">
          Not registered for this event. Showing recent registrations.
        </p>
      )}
      <ul className="divide-y divide-bt-blue-300">
        {rows.map((row, index) => (
          <RegistrationRow
            key={row.registration["eventID;year"]}
            profileID={profileID}
            row={row}
            defaultOpen={
              !!match ||
              (index === 0 && getEventTiming(row.event, Date.now()) !== "past")
            }
          />
        ))}
      </ul>
      {!match && data.length > RECENT_COUNT && (
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show fewer" : `Show all ${data.length}`}
        </Button>
      )}
    </>
  );
}

function RegistrationRow({
  profileID,
  row,
  defaultOpen,
}: {
  profileID: string;
  row: EventRegistration;
  defaultOpen: boolean;
}) {
  const { registration, event } = row;
  const timing = getEventTiming(event, Date.now());
  const [isOpen, setOpen] = useState(defaultOpen);
  const listId = useId();

  const subCheckIns = event?.subCheckIns ?? [];
  const checkedIds = new Set(registration.subCheckIns);
  const checkedCount = subCheckIns.filter(({ id }) =>
    checkedIds.has(id),
  ).length;
  const name = event?.ename || `${row.eventID} ${row.year}`;
  const isBlocked =
    isCancelled(registration.registrationStatus) ||
    isWaitlisted(registration.registrationStatus);

  return (
    <li className="space-y-3 py-4 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words font-medium">{name}</p>
          <p
            className={cn(
              "text-xs",
              timing === "live" ? "text-bt-green-300" : "text-bt-blue-0",
            )}
          >
            {timing === "live"
              ? "Happening now"
              : event
                ? new Date(event.startDate).toLocaleDateString("en-CA", {
                    dateStyle: "medium",
                  })
                : "Event deleted"}
          </p>
        </div>
        <StatusSelect profileID={profileID} row={row} eventName={name} />
      </div>

      {subCheckIns.length > 0 && (
        <div>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={listId}
            onClick={() => setOpen(!isOpen)}
            className="flex min-h-11 w-full items-center justify-between gap-2 text-left text-sm text-bt-blue-0 hover:text-white"
          >
            Sub-check-ins · {checkedCount} of {subCheckIns.length}
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform",
                isOpen && "rotate-180",
              )}
            />
          </button>
          <div id={listId} hidden={!isOpen}>
            {isBlocked && (
              <p className="pb-2 text-xs text-bt-blue-0">
                Cancelled and waitlisted people can&apos;t be checked in.
              </p>
            )}
            <ul className="space-y-2">
              {subCheckIns.map((subCheckIn) => (
                <SubCheckInRow
                  key={subCheckIn.id}
                  profileID={profileID}
                  row={row}
                  subCheckIn={subCheckIn}
                  checked={checkedIds.has(subCheckIn.id)}
                  isBlocked={isBlocked}
                />
              ))}
            </ul>
          </div>
        </div>
      )}
    </li>
  );
}

function SubCheckInRow({
  profileID,
  row,
  subCheckIn,
  checked,
  isBlocked,
}: {
  profileID: string;
  row: EventRegistration;
  subCheckIn: SubCheckIn;
  checked: boolean;
  isBlocked: boolean;
}) {
  const { mutate, isPending } = useSetSubCheckIn(profileID, row);

  return (
    <li>
      <label
        className={cn(
          "flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-4 text-sm",
          checked
            ? "border-bt-green-300 bg-bt-green-300/10"
            : "border-bt-blue-300",
        )}
      >
        <Checkbox
          className="h-5 w-5"
          checked={checked}
          disabled={isPending || (isBlocked && !checked)}
          onCheckedChange={(value) =>
            mutate(
              { subCheckInId: subCheckIn.id, checkedIn: value === true },
              {
                onError: (error) =>
                  showError(`${subCheckIn.label} was not updated`, error),
              },
            )
          }
        />
        <span className="min-w-0 break-words">{subCheckIn.label}</span>
        {isPending && (
          <Loader2 aria-label="Saving" className="h-4 w-4 animate-spin" />
        )}
      </label>
    </li>
  );
}

function StatusSelect({
  profileID,
  row,
  eventName,
}: {
  profileID: string;
  row: EventRegistration;
  eventName: string;
}) {
  const { mutate, isPending } = useSetRegistrationStatus(profileID, row);
  const status = row.registration.registrationStatus ?? "";

  const onSelect = (value: string) => {
    if (!value || value === status) return;
    mutate(value as DBRegistrationStatus, {
      onSuccess: (saved) =>
        toast({ title: `${eventName}: ${getStatusLabel(saved)}` }),
      onError: (error) => showError("Status was not updated", error),
    });
  };

  return (
    <Select value={status} onValueChange={onSelect} disabled={isPending}>
      <SelectTrigger
        aria-label={`Registration status for ${eventName}`}
        className="h-fit w-fit shrink-0 gap-2 rounded-full border-none py-2 text-xs text-bt-blue-500 shadow-inner-md"
        style={{ backgroundColor: getStatusColor(status) }}
      >
        <SelectValue>
          {isPending ? "Saving…" : getStatusLabel(status) || "No status"}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {RegistrationStatusOptions.map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
