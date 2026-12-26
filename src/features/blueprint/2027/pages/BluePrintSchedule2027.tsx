import { useState } from "react";
import { formatInTimeZone } from "date-fns-tz";
import { Building2 } from "lucide-react";
import { ToastAction } from "@/components/ui/toast";
import { toast } from "@/components/ui/use-toast";
import BluePrintLayout from "../BluePrintLayout";
import DayPicker from "../components/DayPicker";
import ScheduleAgenda from "../components/ScheduleAgenda";
import ScheduleCalendar from "../components/ScheduleCalendar";
import UnderlineTabs from "../components/UnderlineTabs";
import {
  useSaveSessionStatuses,
  useSessionStatuses,
  useSessions,
} from "../queries/sessions";
import { useBookedTours, useTourPhase } from "../queries/tours";
import {
  DAYS,
  getReplacedSessions,
  type ScheduleSession,
  type SessionStatus,
} from "../schedule";
import { formatTime } from "../time";

const TABS = ["My schedule", "Full program"] as const;
const VIEWS = ["Calendar", "Agenda"] as const;

const getCurrentDay = () => {
  const today = formatInTimeZone(new Date(), "-07:00", "yyyy-MM-dd");
  return DAYS.find(({ date }) => date >= today) ?? DAYS[DAYS.length - 1];
};

export default function BluePrintSchedule2027() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("My schedule");
  const [view, setView] = useState<(typeof VIEWS)[number]>("Calendar");
  const [day, setDay] = useState(getCurrentDay);
  const { data: sessions } = useSessions();
  const { data: statuses } = useSessionStatuses();
  const { data: phase } = useTourPhase();
  const { mutate: saveStatuses } = useSaveSessionStatuses();
  const bookedTours = useBookedTours();
  const waitingForTours = phase === "PHASE_1";

  if (!sessions || !statuses || !phase || !bookedTours) {
    return <BluePrintLayout title="Schedule" />;
  }

  const program = sessions.map(
    (session): ScheduleSession => ({
      ...session,
      status: session.type === "core" ? "added" : statuses[session.id],
    }),
  );
  const tours = bookedTours.flatMap(
    ({ id, company, description, startDate, endDate, elocation }) =>
      startDate && endDate && !waitingForTours
        ? [
            {
              id,
              type: "tour",
              title: `${company} office tour`,
              description,
              startDate,
              endDate,
              location: elocation,
              status: "added",
            } satisfies ScheduleSession,
          ]
        : [],
  );
  const mySchedule = [...program.filter(({ status }) => status), ...tours];
  const visibleSessions = (tab === "My schedule" ? mySchedule : program).filter(
    ({ startDate }) => startDate.startsWith(day.date),
  );

  const changeStatus = (session: ScheduleSession, status?: SessionStatus) => {
    const replaced =
      status === "added" ? getReplacedSessions(session, mySchedule) : [];
    const titles = replaced.map(({ title }) => title).join(", ");

    saveStatuses({
      ...statuses,
      ...Object.fromEntries(replaced.map(({ id }) => [id, undefined])),
      [session.id]: status,
    });
    toast({
      title:
        status === "added"
          ? "Added to My schedule"
          : status === "interested"
            ? "Marked as interested"
            : "Removed from My schedule",
      description: `${session.title} at ${formatTime(session.startDate)}.${titles && ` Removed ${titles}.`}`,
      action: (
        <ToastAction
          altText="Undo"
          onClick={() => saveStatuses(statuses)}
          className="border-0 px-0 text-xs font-semibold text-bp-accent hover:bg-transparent"
        >
          Undo
        </ToastAction>
      ),
    });
  };

  return (
    <BluePrintLayout title="Schedule">
      <UnderlineTabs
        label="Schedule"
        options={TABS}
        value={tab}
        onChange={setTab}
        className="mt-5 border-b border-bp-border"
      />
      <DayPicker
        value={day.date}
        onChange={(date) =>
          setDay(DAYS.find((option) => option.date === date) ?? day)
        }
      />
      <h2 className="mt-5 text-md font-semibold leading-tight tracking-[-0.02em]">
        Day {DAYS.indexOf(day) + 1}: {day.title}
      </h2>
      <div className="mt-4 flex items-center justify-between text-[12px] font-medium text-bp-muted">
        VIEW
        <UnderlineTabs
          label="View"
          options={VIEWS}
          value={view}
          onChange={setView}
          className="gap-4"
        />
      </div>
      {tab === "My schedule" && waitingForTours && day.name === "Takeoff" && (
        <p className="mt-5 flex items-center gap-3 rounded-xl bg-bp-accent-wash p-3.5 text-xs leading-[1.45]">
          <Building2 size={16} className="shrink-0 text-bp-accent" />
          Your office tour shows up here once results are out.
        </p>
      )}
      {view === "Calendar" ? (
        <ScheduleCalendar
          date={day.date}
          sessions={visibleSessions}
          schedule={mySchedule}
          showStatus={tab === "Full program"}
          onStatusChange={changeStatus}
        />
      ) : (
        <ScheduleAgenda
          sessions={visibleSessions}
          onStatusChange={changeStatus}
        />
      )}
    </BluePrintLayout>
  );
}
