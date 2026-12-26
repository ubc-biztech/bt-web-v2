import Link from "next/link";
import { ArrowRight, Building2, Calendar, Ticket } from "lucide-react";
import { WAITLIST } from "../assignments";
import BluePrintButton from "../components/BluePrintButton";
import { BLUEPRINT_2027_PATH, EXEC_2027_PATH } from "../constants";
import { execAttendees } from "../data/execAttendees";
import ExecLayout from "../ExecLayout";
import {
  useAssignments,
  useRoundStatus,
  useSaveRoundStatus,
} from "../queries/exec";
import { useTours } from "../queries/tours";

const KEY_DATES = [
  { date: "Thu, Jan 14", title: "Round 1 rankings close", detail: "11:59 PM" },
  {
    date: "Fri, Jan 15",
    title: "Results and Round 2",
    detail: "Release from Tour assignments",
  },
  { date: "Thu, Jan 28", title: "Day 1, Ignite", detail: "Opening night" },
  { date: "Fri, Jan 29", title: "Day 2, Takeoff", detail: "Office tours" },
  { date: "Sat, Jan 30", title: "Day 3, Touchdown", detail: "Coffee chats" },
];

const QUICK_ACTIONS = [
  {
    page: "tours",
    title: "Tour assignments",
    detail: "Assign seats and release results",
    icon: Building2,
  },
  {
    page: "program",
    title: "Edit the program",
    detail: "Sessions, times and rooms",
    icon: Calendar,
  },
];

const header = {
  title: "Event overview",
  description: "Plan the program and run BluePrint 2027 from one place.",
  actions: (
    <BluePrintButton asChild variant="secondary">
      <Link href={BLUEPRINT_2027_PATH}>View attendee app</Link>
    </BluePrintButton>
  ),
};

export default function ExecOverview2027() {
  const { data: round } = useRoundStatus();
  const { data: assignments } = useAssignments();
  const { data: tours } = useTours();
  const { mutate: saveRound } = useSaveRoundStatus();

  if (!round || !assignments || !tours) return <ExecLayout {...header} />;

  const total = execAttendees.length;
  const placements = Object.values(assignments).filter(Boolean);
  const waitlisted = placements.filter((id) => id === WAITLIST).length;
  const assigned = placements.length - waitlisted;
  const seats = tours.reduce((sum, { capac }) => sum + capac, 0);
  const banner = {
    open: {
      title: "Preferences are open",
      detail: "Rankings close Thu, Jan 14, 11:59 PM.",
    },
    closed: {
      title: "Preferences are closed",
      detail: `${assigned} of ${total} attendees have a tour. Release results on Fri, Jan 15.`,
    },
    released: {
      title: "Results are out",
      detail: `${assigned} attendees have a tour. Round 2 is open for the rest.`,
    },
  }[round];

  return (
    <ExecLayout {...header}>
      <section className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-[20px] bg-bp-ink px-7 py-6 text-white">
        <div className="mr-auto">
          <p className="text-[12px] font-semibold uppercase tracking-[0.06em]">
            Office tours, Round 1
          </p>
          <h2 className="mt-1.5 text-lg font-semibold leading-tight">
            {banner.title}
          </h2>
          <p className="mt-1.5 text-xs font-normal leading-[1.45]">
            {banner.detail}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {round !== "released" && (
            <BluePrintButton
              variant="secondary"
              onClick={() => saveRound(round === "open" ? "closed" : "open")}
            >
              {round === "open" ? "Close preferences" : "Reopen preferences"}
            </BluePrintButton>
          )}
          <BluePrintButton asChild>
            <Link href={`${EXEC_2027_PATH}/tours`}>Review assignments</Link>
          </BluePrintButton>
        </div>
      </section>
      <dl className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Attendees",
            icon: Ticket,
            value: total,
            detail: `${seats} tour seats`,
          },
          {
            label: "Tours assigned",
            icon: Building2,
            value: assigned,
            detail: `${waitlisted} on the waitlist`,
          },
          {
            label: "Need a tour",
            icon: Calendar,
            value: total - placements.length,
            detail: "Not assigned or waitlisted",
          },
        ].map(({ label, icon: Icon, value, detail }) => (
          <div
            key={label}
            className="rounded-2xl border border-bp-border bg-white px-6 py-5"
          >
            <dt className="flex items-center justify-between text-xs font-medium text-bp-muted">
              {label}
              <Icon size={18} strokeWidth={1.75} />
            </dt>
            <dd>
              <span className="my-1.5 block text-[36px] font-semibold leading-tight tracking-[-0.02em]">
                {value}
              </span>
              <span className="text-[13px] text-bp-subtle">{detail}</span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <section>
          <h2 className="mb-3 text-md font-semibold leading-tight">
            Quick actions
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {QUICK_ACTIONS.map(({ page, title, detail, icon: Icon }) => (
              <Link
                key={page}
                href={`${EXEC_2027_PATH}/${page}`}
                className="flex items-center gap-4 rounded-2xl border border-bp-border bg-white px-5 py-[18px] hover:border-bp-border-strong"
              >
                <span className="rounded-xl bg-bp-accent-wash p-2.5 text-bp-accent">
                  <Icon size={20} />
                </span>
                <span className="mr-auto text-sm font-semibold leading-tight">
                  {title}
                  <span className="mt-0.5 block text-[13px] font-normal text-bp-subtle">
                    {detail}
                  </span>
                </span>
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-bp-border bg-white px-6 pb-2 pt-5">
          <h2 className="text-md font-semibold leading-tight">Key dates</h2>
          <ul className="divide-y divide-bp-border">
            {KEY_DATES.map(({ date, title, detail }) => (
              <li key={title} className="flex items-center gap-3.5 py-3.5">
                <span className="w-24 shrink-0 text-[13px] font-semibold text-bp-muted">
                  {date}
                </span>
                <span className="text-xs font-semibold leading-tight">
                  {title}
                  <span className="mt-0.5 block text-[13px] font-normal text-bp-subtle">
                    {detail}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ExecLayout>
  );
}
