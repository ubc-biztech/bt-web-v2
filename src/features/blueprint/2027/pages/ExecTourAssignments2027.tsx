import { useState } from "react";
import { Download, Sparkles } from "lucide-react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { autoAssign, WAITLIST } from "../assignments";
import AssignmentTable from "../components/AssignmentTable";
import BluePrintButton from "../components/BluePrintButton";
import ConfirmSheet from "../components/ConfirmSheet";
import RoundSteps from "../components/RoundSteps";
import SegmentedTabs from "../components/SegmentedTabs";
import { showUndoToast } from "../components/showUndoToast";
import TourDemand from "../components/TourDemand";
import { type ExecAttendee, execAttendees } from "../data/execAttendees";
import { downloadCsv } from "../downloadFile";
import ExecLayout from "../ExecLayout";
import {
  useAssignments,
  useRoundStatus,
  useSaveAssignments,
  useSaveRoundStatus,
} from "../queries/exec";
import { useTours } from "../queries/tours";

type Filter = "unassigned" | "assigned" | "waitlist" | "all";

const PAGE_SIZE = 10;
const ACTIVE_STEPS = { open: 0, closed: 2, released: 4 };
const header = {
  title: "Tour assignments",
  description: "Review ranked demand, assign seats and release results.",
};

export default function ExecTourAssignments2027() {
  const [filter, setFilter] = useState<Filter>("unassigned");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const { data: tours } = useTours();
  const { data: round } = useRoundStatus();
  const { data: assignments } = useAssignments();
  const { mutate: saveRound } = useSaveRoundStatus();
  const { mutate: saveAssignments } = useSaveAssignments();

  if (!tours || !round || !assignments) return <ExecLayout {...header} />;

  const getCompany = (tourId?: string) =>
    tours.find(({ id }) => id === tourId)?.company ??
    (tourId === WAITLIST ? "Waitlist" : "Unassigned");
  const groups: Record<Filter, ExecAttendee[]> = {
    unassigned: execAttendees.filter(({ id }) => !assignments[id]),
    assigned: execAttendees.filter(
      ({ id }) => assignments[id] && assignments[id] !== WAITLIST,
    ),
    waitlist: execAttendees.filter(({ id }) => assignments[id] === WAITLIST),
    all: execAttendees,
  };
  const shown = groups[filter];
  const withoutTour = execAttendees.length - groups.assigned.length;

  const exportRoster = () => {
    downloadCsv("blueprint-2027-tours.csv", [
      ["Name", "Program", "1st pick", "2nd pick", "3rd pick", "Tour"],
      ...execAttendees.map(({ id, name, program, picks }) => [
        name,
        program,
        ...picks.map(getCompany),
        getCompany(assignments[id]),
      ]),
    ]);
    toast({ title: "Roster downloaded" });
  };

  const assign = ({ id, name }: ExecAttendee, tourId?: string) => {
    saveAssignments({ ...assignments, [id]: tourId });
    showUndoToast({
      title: `${name} moved`,
      description: `Now: ${getCompany(tourId)}.`,
      onUndo: () => saveAssignments(assignments),
    });
  };

  const assignEveryone = () => {
    const result = autoAssign(execAttendees, tours, assignments);
    const waitlisted = Object.values(result).filter(
      (tourId) => tourId === WAITLIST,
    ).length;
    saveAssignments(result);
    setFilter("all");
    showUndoToast({
      title: "Seats assigned by ranking",
      description: `${waitlisted} on the waitlist because their picks are full.`,
      onUndo: () => saveAssignments(assignments),
    });
  };

  return (
    <ExecLayout
      {...header}
      actions={
        <>
          <BluePrintButton variant="secondary" onClick={exportRoster}>
            <Download size={16} />
            Export roster
          </BluePrintButton>
          {round === "open" && (
            <BluePrintButton onClick={() => saveRound("closed")}>
              Close preferences
            </BluePrintButton>
          )}
          {round === "closed" && (
            <Dialog>
              <DialogTrigger asChild>
                <BluePrintButton>Release results</BluePrintButton>
              </DialogTrigger>
              <ConfirmSheet
                title="Release Round 1 results?"
                description={`${groups.assigned.length} attendees get a tour and ${withoutTour} without one can book in Round 2. You can still move people after.`}
                confirmLabel="Release results"
                cancelLabel="Cancel"
                onConfirm={() => saveRound("released")}
              />
            </Dialog>
          )}
        </>
      }
    >
      <RoundSteps
        activeStep={ACTIVE_STEPS[round]}
        steps={[
          { title: "Preferences open", detail: "Until Thu, Jan 14, 11:59 PM" },
          { title: "Preferences closed", detail: "Rankings are final" },
          {
            title: "Assign seats",
            detail: `${groups.assigned.length} of ${execAttendees.length} assigned`,
          },
          { title: "Release results", detail: "Fri, Jan 15" },
          { title: "Round 2", detail: "Opens with results" },
        ]}
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="flex min-w-0 flex-col gap-3.5">
          <h2 className="text-md font-semibold leading-tight">
            Assign attendees
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <SegmentedTabs
              label="Filter attendees"
              value={filter}
              onChange={(value) => {
                setFilter(value);
                setVisibleCount(PAGE_SIZE);
              }}
              options={[
                {
                  value: "unassigned",
                  label: `Unassigned (${groups.unassigned.length})`,
                },
                {
                  value: "assigned",
                  label: `Assigned (${groups.assigned.length})`,
                },
                {
                  value: "waitlist",
                  label: `Waitlist (${groups.waitlist.length})`,
                },
                { value: "all", label: "All" },
              ]}
            />
            <BluePrintButton
              variant="secondary"
              disabled={round === "open" || groups.unassigned.length === 0}
              onClick={assignEveryone}
            >
              <Sparkles size={16} />
              Auto-assign by ranking
            </BluePrintButton>
          </div>
          {shown.length > 0 ? (
            <AssignmentTable
              attendees={shown.slice(0, visibleCount)}
              tours={tours}
              assignments={assignments}
              disabled={round === "open"}
              onAssign={assign}
            />
          ) : (
            <p className="rounded-2xl border border-bp-border bg-white p-6 text-xs text-bp-muted">
              No one here right now.
            </p>
          )}
          <div className="flex items-start justify-between gap-4 text-[13px] leading-[1.45] text-bp-subtle">
            {
              {
                open: "Close preferences to start assigning seats.",
                closed: "Assignments stay private until you release results.",
                released:
                  "Results are out. Attendees see any changes you make.",
              }[round]
            }
            {visibleCount < shown.length && (
              <button
                type="button"
                onClick={() => setVisibleCount(visibleCount + PAGE_SIZE)}
                className="shrink-0 text-xs font-semibold text-bp-accent"
              >
                Load more
              </button>
            )}
          </div>
        </section>
        <TourDemand
          tours={tours}
          attendees={execAttendees}
          assignments={assignments}
        />
      </div>
    </ExecLayout>
  );
}
