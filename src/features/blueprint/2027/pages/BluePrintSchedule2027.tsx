import { useState } from "react";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import BluePrintLayout from "../BluePrintLayout";
import DayPicker from "../components/DayPicker";
import ExportScheduleButton from "../components/ExportScheduleButton";
import ScheduleAgenda from "../components/ScheduleAgenda";
import ScheduleCalendar from "../components/ScheduleCalendar";
import { showUndoToast } from "../components/showUndoToast";
import UnderlineTabs from "../components/UnderlineTabs";
import { getCurrentDay } from "../home";
import { useNow } from "../queries/preview";
import { useMySchedule } from "../queries/schedule";
import {
  useSaveSessionStatuses,
  useSessionStatuses,
} from "../queries/sessions";
import {
  DAYS,
  getReplacedSessions,
  type ScheduleSession,
  type SessionStatus,
} from "../schedule";
import { formatTime } from "../time";

const TABS = ["My schedule", "Full program"] as const;
const VIEWS = ["Calendar", "Agenda"] as const;

export default function BluePrintSchedule2027() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("My schedule");
  const [view, setView] = useState<(typeof VIEWS)[number]>("Calendar");
  const [selectedDay, setSelectedDay] = useState<(typeof DAYS)[number]>();
  const { data: now } = useNow();
  const schedule = useMySchedule();
  const { data: statuses } = useSessionStatuses();
  const { mutate: saveStatuses } = useSaveSessionStatuses();

  if (!schedule || !statuses || !now) {
    return <BluePrintLayout title="Schedule" />;
  }

  const { program, mySchedule, waitingForTours } = schedule;

  const day = selectedDay ?? getCurrentDay(now);
  const sessions = tab === "My schedule" ? mySchedule : program;

  const changeStatus = (session: ScheduleSession, status?: SessionStatus) => {
    const replaced =
      status === "added" ? getReplacedSessions(session, mySchedule) : [];
    const titles = replaced.map(({ title }) => title).join(", ");

    saveStatuses({
      ...statuses,
      ...Object.fromEntries(replaced.map(({ id }) => [id, undefined])),
      [session.id]: status,
    });
    showUndoToast({
      title:
        status === "added"
          ? "Added to My schedule"
          : status === "interested"
            ? "Marked as interested"
            : "Removed from My schedule",
      description: `${session.title} at ${formatTime(session.startDate)}.${titles && ` Removed ${titles}.`}`,
      onUndo: () => saveStatuses(statuses),
    });
  };

  return (
    <BluePrintLayout
      title="Schedule"
      action={
        <ExportScheduleButton
          sessions={mySchedule.filter(({ status }) => status === "added")}
        />
      }
    >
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
          setSelectedDay(DAYS.find((option) => option.date === date))
        }
        className="lg:hidden"
      />
      <div className="mt-4 flex items-center justify-between text-[12px] font-medium text-bp-muted lg:justify-end lg:gap-4">
        VIEW
        <UnderlineTabs
          label="View"
          options={VIEWS}
          value={view}
          onChange={setView}
          className="gap-4 lg:gap-0"
        />
      </div>
      <div className="lg:grid lg:grid-cols-3 lg:gap-8">
        {DAYS.map(({ date, label, name, title }, index) => {
          const daySessions = sessions.filter(({ startDate }) =>
            startDate.startsWith(date),
          );
          return (
            <section
              key={date}
              className={cn("mt-5", date !== day.date && "hidden lg:block")}
            >
              <h2 className="text-md font-semibold leading-tight tracking-[-0.02em]">
                Day {index + 1}: {title}
              </h2>
              <p className="mt-1 text-xs text-bp-muted">{label}</p>
              {tab === "My schedule" &&
                waitingForTours &&
                name === "Takeoff" && (
                  <p className="mt-5 flex items-center gap-3 rounded-xl bg-bp-accent-wash p-3.5 text-xs leading-[1.45]">
                    <Building2 size={16} className="shrink-0 text-bp-accent" />
                    Your office tour shows up here once results are out.
                  </p>
                )}
              {view === "Calendar" ? (
                <ScheduleCalendar
                  date={date}
                  sessions={daySessions}
                  schedule={mySchedule}
                  showStatus={tab === "Full program"}
                  onStatusChange={changeStatus}
                />
              ) : (
                <ScheduleAgenda
                  sessions={daySessions}
                  onStatusChange={changeStatus}
                />
              )}
            </section>
          );
        })}
      </div>
    </BluePrintLayout>
  );
}
