import { Calendar } from "lucide-react";
import BluePrintLayout from "./BluePrintLayout";
import BookedTourCard from "./components/BookedTourCard";
import HomeChats from "./components/HomeChats";
import HomeLineup from "./components/HomeLineup";
import HomeRecap from "./components/HomeRecap";
import HomeSection from "./components/HomeSection";
import NextStep from "./components/NextStep";
import NoPassHome from "./components/NoPassHome";
import SmsNudge from "./components/SmsNudge";
import StampCard from "./components/StampCard";
import UpNext from "./components/UpNext";
import {
  getCurrentDay,
  getDaysUntilEvent,
  getEventStage,
  getUpNext,
} from "./home";
import { useHasPass, useHomeChats, useHomeSteps } from "./queries/home";
import { useIsPartner } from "./queries/partner";
import { useNow } from "./queries/preview";
import { useProfile } from "./queries/profile";
import { useMySchedule } from "./queries/schedule";
import { useBoothVisits, useCollectedStamps } from "./queries/stamps";
import { useBookedTours } from "./queries/tours";
import { DAYS } from "./schedule";
import { STAMPS } from "./stamps";

export default function BluePrint2027() {
  const hasPass = useHasPass();
  const isPartner = useIsPartner();
  const { data: now } = useNow();
  const { data: profile } = useProfile();
  const { data: boothVisits } = useBoothVisits();
  const schedule = useMySchedule();
  const homeChats = useHomeChats();
  const steps = useHomeSteps();
  const bookedTours = useBookedTours();
  const collected = useCollectedStamps();

  if (hasPass === false) {
    return (
      <BluePrintLayout title="Home" hideTitle>
        <NoPassHome />
      </BluePrintLayout>
    );
  }

  if (
    !hasPass ||
    !now ||
    !profile ||
    !boothVisits ||
    !schedule ||
    !homeChats ||
    !steps ||
    !bookedTours ||
    !collected
  ) {
    return <BluePrintLayout title="Home" hideTitle />;
  }

  const { mySchedule, waitingForTours } = schedule;
  const { chats, waitingCount } = homeChats;
  const stage = getEventStage(now, mySchedule);
  const day = getCurrentDay(now);
  const daysLeft = getDaysUntilEvent(now);
  const upNext = getUpNext(now, mySchedule);
  const peopleMet = chats.filter(({ met }) => met);
  const tours = isPartner || waitingForTours ? [] : bookedTours;
  const status = {
    before: `BluePrint starts in ${daysLeft} ${daysLeft === 1 ? "day" : "days"}`,
    during: `Day ${DAYS.indexOf(day) + 1}, ${day.name}`,
    after: "BluePrint 2027 is a wrap!",
  }[stage];

  return (
    <BluePrintLayout title="Home" hideTitle>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-xl font-semibold leading-[1.1] tracking-[-0.03em]">
            Welcome,{" "}
            <em className="font-source-serif font-normal">
              {profile.name.split(" ")[0]}.
            </em>
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-bp-muted">
            <Calendar size={16} />
            {status}
          </p>
        </div>
        {stage === "before" && (
          <>
            <SmsNudge />
            {steps.some(({ done }) => !done) && <NextStep steps={steps} />}
          </>
        )}
        {stage === "during" && upNext && <UpNext session={upNext} now={now} />}
        {stage === "after" ? (
          <>
            <HomeRecap
              peopleMet={peopleMet}
              highlights={[
                `${peopleMet.length} coffee ${peopleMet.length === 1 ? "chat" : "chats"}`,
                ...(isPartner
                  ? []
                  : [`${collected.length} of ${STAMPS.length} stamps`]),
              ]}
            />
            {!isPartner && (
              <HomeSection
                title="Your stamp card"
                link={{ page: "pass", label: "View pass" }}
              >
                <StampCard
                  name={profile.name}
                  collected={collected}
                  boothCount={boothVisits.length}
                />
              </HomeSection>
            )}
          </>
        ) : (
          <>
            {(chats.length > 0 || waitingCount > 0) && (
              <HomeChats chats={chats} waitingCount={waitingCount} />
            )}
            <HomeLineup sessions={mySchedule} now={now} />
          </>
        )}
        {tours.length > 0 && (
          <HomeSection
            title="Your office tour"
            link={{ page: "tours", label: "Details" }}
          >
            <div className="flex flex-col gap-3">
              {tours.map((tour) => (
                <BookedTourCard
                  key={tour.id}
                  tour={tour}
                  label={stage === "after" ? "YOU VISITED" : "YOU’RE BOOKED"}
                />
              ))}
            </div>
          </HomeSection>
        )}
      </div>
    </BluePrintLayout>
  );
}
