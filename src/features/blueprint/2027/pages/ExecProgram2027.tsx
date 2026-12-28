import { useState } from "react";
import Link from "next/link";
import { Download, Plus, Search } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import BluePrintButton from "../components/BluePrintButton";
import ImportProgram from "../components/ImportProgram";
import SegmentedTabs from "../components/SegmentedTabs";
import SessionForm from "../components/SessionForm";
import SheetContent from "../components/SheetContent";
import { showUndoToast } from "../components/showUndoToast";
import { EXEC_2027_PATH } from "../constants";
import type { Session } from "../data/sessions";
import { downloadCsv } from "../downloadFile";
import ExecLayout from "../ExecLayout";
import { PROGRAM_COLUMNS, SESSION_TYPES, toProgramRow } from "../program-csv";
import { useSaveSessions, useSessions } from "../queries/sessions";
import { useTours } from "../queries/tours";
import { DAYS } from "../schedule";
import { formatTimeRange } from "../time";

const TOUR_DAY = DAYS[1].date;

export default function ExecProgram2027() {
  const [day, setDay] = useState("all");
  const [type, setType] = useState("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Session | "new">();
  const { data: sessions } = useSessions();
  const { data: tours } = useTours();
  const { mutate: saveSessions } = useSaveSessions();

  const header = {
    title: "Program",
    description: "Create and edit sessions, and see every office tour.",
  };

  if (!sessions || !tours) return <ExecLayout {...header} />;

  const items = [
    ...sessions.map((session) => ({
      ...session,
      day: session.startDate.slice(0, 10),
      session,
    })),
    ...tours.map((tour) => ({
      id: tour.id,
      type: "tour" as const,
      title: `${tour.company} office tour`,
      day: TOUR_DAY,
      startDate: tour.startDate,
      endDate: tour.endDate,
      location: tour.elocation,
      session: undefined,
    })),
  ].sort((a, b) =>
    (a.startDate ?? `${a.day}T99`).localeCompare(b.startDate ?? `${b.day}T99`),
  );
  const query = search.trim().toLowerCase();
  const shown = items.filter(
    (item) =>
      (day === "all" || item.day === day) &&
      (type === "all" || item.type === type) &&
      `${item.title} ${item.location}`.toLowerCase().includes(query),
  );
  const getDayLabel = (date: string) =>
    DAYS.find((option) => option.date === date)?.label ?? date;

  const exportProgram = () => {
    downloadCsv("blueprint-2027-program.csv", [
      PROGRAM_COLUMNS,
      ...shown.map((item) =>
        toProgramRow({ ...item.session, ...item, day: getDayLabel(item.day) }),
      ),
    ]);
    toast({ title: "Program downloaded" });
  };

  const saveSession = (session: Session) => {
    saveSessions([...sessions.filter(({ id }) => id !== session.id), session]);
    setEditing(undefined);
    showUndoToast({
      title: editing === "new" ? "Event added" : "Changes saved",
      description: `${session.title} is updated in the attendee schedule.`,
      onUndo: () => saveSessions(sessions),
    });
  };

  const deleteSession = (session: Session) => {
    saveSessions(sessions.filter(({ id }) => id !== session.id));
    setEditing(undefined);
    showUndoToast({
      title: "Event deleted",
      description: session.title,
      onUndo: () => saveSessions(sessions),
    });
  };

  return (
    <ExecLayout
      {...header}
      actions={
        <>
          <ImportProgram sessions={sessions} onSave={saveSessions} />
          <BluePrintButton variant="secondary" onClick={exportProgram}>
            <Download size={16} />
            Export CSV
          </BluePrintButton>
          <BluePrintButton onClick={() => setEditing("new")}>
            <Plus size={16} />
            New event
          </BluePrintButton>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedTabs
          label="Day"
          value={day}
          onChange={setDay}
          options={[
            { value: "all", label: "All days" },
            ...DAYS.map(({ date, label }) => ({ value: date, label })),
          ]}
        />
        <select
          aria-label="Event type"
          value={type}
          onChange={({ target }) => setType(target.value)}
          className="rounded-[10px] border border-bp-border bg-white px-3.5 py-2 text-xs font-medium"
        >
          <option value="all">All event types</option>
          <option value="core">{SESSION_TYPES.core}</option>
          <option value="optional">{SESSION_TYPES.optional}</option>
          <option value="tour">{SESSION_TYPES.tour}</option>
        </select>
        <label className="flex w-full items-center gap-2 rounded-[10px] border border-bp-border bg-white px-3.5 py-2 focus-within:ring-1 focus-within:ring-bp-accent sm:ml-auto sm:w-[280px]">
          <Search size={16} className="shrink-0 text-bp-muted" />
          <input
            type="search"
            aria-label="Search the program"
            placeholder="Search the program"
            value={search}
            onChange={({ target }) => setSearch(target.value)}
            className="w-full bg-transparent text-xs text-bp-ink outline-none placeholder:text-bp-subtle"
          />
        </label>
      </div>
      <div>
        <div className="relative overflow-x-auto rounded-2xl border border-bp-border bg-white">
          <table className="w-full min-w-[760px] text-left text-xs text-bp-ink">
            <thead className="bg-bp-canvas text-[12px] uppercase tracking-[0.05em] text-bp-subtle">
              <tr>
                {["Program item", "Date and time", "Location", ""].map(
                  (heading) => (
                    <th key={heading} className="px-6 py-3 font-semibold">
                      {heading || <span className="sr-only">Actions</span>}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {shown.map((item) => (
                <tr key={item.id} className="border-t border-bp-border">
                  <td className="px-6 py-3.5">
                    <span className="block font-semibold leading-tight">
                      {item.title}
                    </span>
                    <span
                      className={cn(
                        "mt-1 inline-block rounded-full bg-bp-sunken px-2.5 py-1 text-[12px] font-semibold leading-tight text-bp-muted",
                        item.type === "tour" &&
                          "bg-bp-accent-soft text-bp-accent",
                      )}
                    >
                      {SESSION_TYPES[item.type]}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 font-medium leading-tight">
                    {getDayLabel(item.day)}
                    <span className="mt-1 block text-[13px] font-normal text-bp-subtle">
                      {formatTimeRange(item)}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 font-medium">{item.location}</td>
                  <td className="px-6 py-3.5 text-right font-semibold text-bp-accent">
                    {item.session ? (
                      <button
                        type="button"
                        aria-label={`Edit ${item.title}`}
                        onClick={() => setEditing(item.session)}
                        className="text-xs font-semibold text-bp-accent"
                      >
                        Edit
                      </button>
                    ) : (
                      <Link href={`${EXEC_2027_PATH}/tours`}>Roster</Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && (
            <p className="border-t border-bp-border p-6 text-xs text-bp-muted">
              No matches found.
            </p>
          )}
        </div>
        <p className="mt-3.5 text-[13px] text-bp-subtle">
          Showing {shown.length} of {items.length} program items
        </p>
      </div>
      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(undefined)}
      >
        <SheetContent
          aria-describedby={undefined}
          className="lg:left-auto lg:right-0 lg:m-0 lg:h-full lg:max-h-none lg:w-[480px] lg:max-w-none lg:rounded-none lg:data-[state=closed]:slide-out-to-right lg:data-[state=open]:slide-in-from-right"
        >
          {editing && (
            <SessionForm
              session={editing === "new" ? undefined : editing}
              onSave={saveSession}
              onDelete={deleteSession}
            />
          )}
        </SheetContent>
      </Dialog>
    </ExecLayout>
  );
}
