import { useState } from "react";
import { formatInTimeZone } from "date-fns-tz";
import { Building2 } from "lucide-react";
import BluePrintLayout from "../BluePrintLayout";
import { getSlotRange } from "../chats";
import DayPicker from "../components/DayPicker";
import ScheduleAgenda from "../components/ScheduleAgenda";
import ScheduleCalendar from "../components/ScheduleCalendar";
import { showUndoToast } from "../components/showUndoToast";
import UnderlineTabs from "../components/UnderlineTabs";
import { useChatRequests, usePartners } from "../queries/chats";
import { useNow } from "../queries/preview";
import {
  useProgram,
  useSaveSessionStatuses,
  useSessionStatuses,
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

const getCurrentDay = (now: number) => {
  const today = formatInTimeZone(now, "-07:00", "yyyy-MM-dd");
  return DAYS.find(({ date }) => date >= today) ?? DAYS[DAYS.length - 1];
};

export default function BluePrintSchedule2027() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("My schedule");
  const [view, setView] = useState<(typeof VIEWS)[number]>("Calendar");
  const [selectedDay, setSelectedDay] = useState<(typeof DAYS)[number]>();
  const { data: now } = useNow();
  const { data: partners } = usePartners();
  const { data: requests } = useChatRequests();
  const program = useProgram();
  const { data: statuses } = useSessionStatuses();
  const { data: phase } = useTourPhase();
  const { mutate: saveStatuses } = useSaveSessionStatuses();
  const bookedTours = useBookedTours();
  const waitingForTours = phase === "PHASE_1";

  if (
    !program ||
    !statuses ||
    !phase ||
    !bookedTours ||
    !now ||
    !partners ||
    !requests
  ) {
    return <BluePrintLayout title="Schedule" />;
  }

  const day = selectedDay ?? getCurrentDay(now);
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
  const chats = requests.flatMap(({ partnerId, slot, status, location }) => {
    const partner = partners.find(({ id }) => id === partnerId);
    return partner && location && (status === "confirmed" || status === "met")
      ? [
          {
            id: partnerId,
            type: "chat",
            title: `Chat with ${partner.name}`,
            ...getSlotRange(slot),
            location,
            status: "added",
          } satisfies ScheduleSession,
        ]
      : [];
  });
  const mySchedule = [
    ...program.filter(({ status }) => status),
    ...tours,
    ...chats,
  ];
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
          setSelectedDay(DAYS.find((option) => option.date === date))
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
