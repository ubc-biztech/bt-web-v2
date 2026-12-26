import { cn } from "@/lib/utils";
import { type Assignments, countSeats } from "../assignments";
import type { ExecAttendee } from "../data/execAttendees";
import type { Tour } from "../data/tours";

export default function TourDemand({
  tours,
  attendees,
  assignments,
}: {
  tours: Tour[];
  attendees: ExecAttendee[];
  assignments: Assignments;
}) {
  return (
    <section className="rounded-2xl border border-bp-border bg-white px-5 pb-2 pt-5">
      <h2 className="pb-3 text-md font-semibold leading-tight">
        Demand by tour
      </h2>
      <ul>
        {tours.map(({ id, company, ename, capac }) => {
          const seats = countSeats(assignments, id);
          const full = seats >= capac;
          return (
            <li key={id} className="border-t border-bp-border py-3.5">
              <div className="flex items-center justify-between gap-3 text-xs font-semibold leading-tight">
                <span>
                  {company}
                  <span className="mt-0.5 block text-[12px] font-normal text-bp-subtle">
                    {ename}
                  </span>
                </span>
                <span className={cn("shrink-0", full && "text-bp-error")}>
                  {seats} / {capac}
                </span>
              </div>
              <div className="my-2 h-1.5 overflow-hidden rounded-full bg-bp-sunken">
                <div
                  className={cn(
                    "h-full rounded-full",
                    full ? "bg-bp-error" : "bg-bp-accent",
                  )}
                  style={{ width: `${(seats / capac) * 100}%` }}
                />
              </div>
              <p className="text-[12px] leading-tight text-bp-muted">
                {attendees.filter(({ picks }) => picks[0] === id).length} ranked
                it #1
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
