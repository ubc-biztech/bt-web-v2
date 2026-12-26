import { cn } from "@/lib/utils";
import { type Assignments, countSeats, WAITLIST } from "../assignments";
import { RANK_ORDINALS } from "../constants";
import type { ExecAttendee } from "../data/execAttendees";
import type { Tour } from "../data/tours";
import PersonAvatar from "./PersonAvatar";

const getStatus = ({ picks }: ExecAttendee, tourId?: string) => {
  if (!tourId) {
    return { label: "Needs a seat", style: "bg-bp-sunken text-bp-muted" };
  }
  if (tourId === WAITLIST) {
    return { label: "No tour yet", style: "bg-bp-error/15 text-bp-error" };
  }
  const rank = RANK_ORDINALS[picks.indexOf(tourId)];
  return {
    label: rank ? `${rank} choice` : "Not in their picks",
    style: "bg-bp-accent-soft text-bp-accent",
  };
};

export default function AssignmentTable({
  attendees,
  tours,
  assignments,
  disabled,
  onAssign,
}: {
  attendees: ExecAttendee[];
  tours: Tour[];
  assignments: Assignments;
  disabled: boolean;
  onAssign: (attendee: ExecAttendee, tourId?: string) => void;
}) {
  const fullTours = tours
    .filter(({ id, capac }) => countSeats(assignments, id) >= capac)
    .map(({ id }) => id);

  return (
    <div className="overflow-x-auto rounded-2xl border border-bp-border bg-white">
      <table className="w-full min-w-[640px] text-left text-xs text-bp-ink">
        <thead className="bg-bp-canvas text-[12px] uppercase tracking-[0.05em] text-bp-subtle">
          <tr>
            {["Attendee", "Ranked picks", "Round 1 tour"].map((heading) => (
              <th key={heading} className="px-5 py-3 font-semibold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {attendees.map((attendee) => {
            const { id, name, program, picks } = attendee;
            const tourId = assignments[id];
            const status = getStatus(attendee, tourId);
            return (
              <tr key={id} className="border-t border-bp-border">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <PersonAvatar
                      name={name}
                      className="size-9 bg-bp-accent-soft text-bp-accent"
                    />
                    <span className="font-semibold leading-tight">
                      {name}
                      <span className="mt-0.5 block text-[13px] font-normal text-bp-subtle">
                        {program}
                      </span>
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <ol className="flex flex-col gap-1.5">
                    {picks.map((pick, index) => {
                      const full = fullTours.includes(pick) && pick !== tourId;
                      return (
                        <li
                          key={pick}
                          className={cn(
                            "flex items-center gap-2 font-medium leading-tight",
                            full && "text-bp-subtle",
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-5 shrink-0 items-center justify-center rounded-md text-[12px] font-semibold",
                              full
                                ? "bg-bp-sunken"
                                : "bg-bp-accent-wash text-bp-accent",
                            )}
                          >
                            {index + 1}
                          </span>
                          {tours.find((tour) => tour.id === pick)?.company}
                          {full && (
                            <span className="text-[12px] font-semibold text-bp-error">
                              Full
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </td>
                <td className="px-5 py-3.5">
                  <select
                    aria-label={`Round 1 tour for ${name}`}
                    value={tourId ?? ""}
                    disabled={disabled}
                    onChange={({ target }) =>
                      onAssign(attendee, target.value || undefined)
                    }
                    className={cn(
                      "block w-[200px] rounded-[10px] border px-3 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-60",
                      tourId
                        ? "border-bp-border bg-bp-accent-wash"
                        : "border-bp-border-strong bg-white text-bp-subtle",
                    )}
                  >
                    <option value="">Choose a tour</option>
                    {tours.map((tour) => {
                      const full =
                        fullTours.includes(tour.id) && tour.id !== tourId;
                      return (
                        <option key={tour.id} value={tour.id} disabled={full}>
                          {tour.company}
                          {full && " (full)"}
                        </option>
                      );
                    })}
                    <option value={WAITLIST}>Waitlist</option>
                  </select>
                  <span
                    className={cn(
                      "mt-1 inline-block rounded-full px-2.5 py-1 text-[12px] font-semibold leading-tight",
                      status.style,
                    )}
                  >
                    {status.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
