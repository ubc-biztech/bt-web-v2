import { useEffect } from "react";
import { useRouter } from "next/router";
import { cn } from "@/lib/utils";
import BluePrintLayout from "./BluePrintLayout";
import BookedTourCard from "./components/BookedTourCard";
import FinishedSteps from "./components/FinishedSteps";
import HomeChats from "./components/HomeChats";
import HomeHero from "./components/HomeHero";
import HomeLineup from "./components/HomeLineup";
import HomeRecap from "./components/HomeRecap";
import HomeSection from "./components/HomeSection";
import NextStep from "./components/NextStep";
import NoPassHome from "./components/NoPassHome";
import PersonIdentity from "./components/PersonIdentity";
import SmsNudge from "./components/SmsNudge";
import StampCard from "./components/StampCard";
import UpNext from "./components/UpNext";
import { BLUEPRINT_2027_PATH, DESKTOP_PANEL } from "./constants";
import {
  getCurrentDay,
  getDaysUntilEvent,
  getEventStage,
  getUpNext,
} from "./home";
import { useHasPass, useHomeChats, useHomeSteps } from "./queries/home";
import { useOnboarded } from "./queries/onboarding";
import { useIsPartner } from "./queries/partner";
import { useNow } from "./queries/preview";
import { useProfile } from "./queries/profile";
import { useMySchedule } from "./queries/schedule";
import { useBoothVisits, useCollectedStamps } from "./queries/stamps";
import { useStickers } from "./queries/stickers";
import { useBookedTours } from "./queries/tours";
import { DAYS } from "./schedule";
import { STAMPS } from "./stamps";

export default function BluePrint2027() {
  const router = useRouter();
  const { data: onboarded } = useOnboarded();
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
  const { data: stickers } = useStickers();

  useEffect(() => {
    if (onboarded === false) {
      router.replace(`${BLUEPRINT_2027_PATH}/onboarding`);
    }
  }, [onboarded, router]);

  if (!onboarded) return <BluePrintLayout title="Home" hideTitle immersive />;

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
    !collected ||
    !stickers
  ) {
    return <BluePrintLayout title="Home" hideTitle />;
  }

  const { mySchedule, waitingForTours } = schedule;
  const { chats, waitingCount } = homeChats;
  const stage = getEventStage(now, mySchedule);
  const day = getCurrentDay(now);
  const daysLeft = getDaysUntilEvent(now);
  const upNext = getUpNext(now, mySchedule);
  const finishedSteps = steps.filter(({ done }) => done);
  const peopleMet = chats.filter(({ met }) => met);
  const tours = isPartner || waitingForTours ? [] : bookedTours;
  const status = {
    before: `BluePrint starts in ${daysLeft} ${daysLeft === 1 ? "day" : "days"}`,
    during: `Day ${DAYS.indexOf(day) + 1}, ${day.name}`,
    after: "BluePrint 2027 is a wrap!",
  }[stage];

  return (
    <BluePrintLayout title="Home" hideTitle>
      <HomeHero name={profile.name.split(" ")[0]} status={status}>
        {stage === "before" && <NextStep steps={steps} />}
        {stage === "during" && upNext && <UpNext session={upNext} now={now} />}
        {stage === "after" && (
          <HomeRecap
            highlights={[
              `${peopleMet.length} coffee ${peopleMet.length === 1 ? "chat" : "chats"}`,
              ...(isPartner
                ? []
                : [`${collected.length} of ${STAMPS.length} stamps`]),
            ]}
          />
        )}
      </HomeHero>
      <div className="mt-6 flex flex-col gap-6 lg:mt-8 lg:gap-8">
        <div className="flex flex-col gap-6 lg:order-last lg:flex-row lg:gap-8 lg:[&>*]:flex-1">
          <div className="flex flex-col gap-6 empty:hidden lg:order-last">
            {stage === "before" && <SmsNudge />}
            {stage === "before" && finishedSteps.length > 0 && (
              <FinishedSteps steps={finishedSteps} />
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
                      label={
                        stage === "after" ? "YOU VISITED" : "YOU’RE BOOKED"
                      }
                    />
                  ))}
                </div>
              </HomeSection>
            )}
          </div>
          {stage !== "after" && (
            <HomeChats chats={chats} waitingCount={waitingCount} />
          )}
          {stage === "after" && peopleMet.length > 0 && (
            <HomeSection title="People you met">
              <ul className={cn("divide-y divide-bp-border", DESKTOP_PANEL)}>
                {peopleMet.map(({ id, name, subtitle }) => (
                  <li key={id} className="py-3">
                    <PersonIdentity name={name} subtitle={subtitle} />
                  </li>
                ))}
              </ul>
            </HomeSection>
          )}
          {stage === "after" && !isPartner && (
            <HomeSection
              title="Your stamp card"
              link={{ page: "pass", label: "View pass" }}
            >
              <StampCard
                name={profile.name}
                collected={collected}
                boothCount={boothVisits.length}
                stickers={stickers}
              />
            </HomeSection>
          )}
        </div>
        {stage !== "after" && <HomeLineup sessions={mySchedule} now={now} />}
      </div>
    </BluePrintLayout>
  );
}
