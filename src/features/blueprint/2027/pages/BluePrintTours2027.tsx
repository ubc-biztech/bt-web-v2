import { useState } from "react";
import BluePrintLayout from "../BluePrintLayout";
import BookedTours from "../components/BookedTours";
import HowItWorks from "../components/HowItWorks";
import OpenTours from "../components/OpenTours";
import RankTours from "../components/RankTours";
import TourDay from "../components/TourDay";
import WaitingForResults from "../components/WaitingForResults";
import { MAX_RANKED_TOURS } from "../constants";
import type { Tour } from "../data/tours";
import {
  useBookedTours,
  useSubmittedTourRanking,
  useTourPhase,
  useTourRanking,
  useTours,
} from "../queries/tours";

export default function BluePrintTours2027() {
  const [editing, setEditing] = useState(false);
  const { data: phase } = useTourPhase();
  const { data: tours = [] } = useTours();
  const { data: ranking } = useTourRanking();
  const { data: submittedRanking } = useSubmittedTourRanking();
  const bookedTours = useBookedTours();

  const renderPhase = () => {
    if (!phase || !ranking || !submittedRanking || !bookedTours) return null;

    if (phase === "CLOSED") return <TourDay bookedTours={bookedTours} />;

    if (phase === "PHASE_2") {
      return bookedTours.length ? (
        <BookedTours bookedTours={bookedTours} />
      ) : (
        <OpenTours bookedTours={bookedTours} />
      );
    }

    const submitted =
      submittedRanking.length > 0 && ranking.join() === submittedRanking.join();

    if (submitted && !editing) {
      return (
        <WaitingForResults
          rankedTours={submittedRanking.flatMap(
            (id): Tour[] | Tour => tours.find((tour) => tour.id === id) ?? [],
          )}
          onEdit={() => {
            window.scrollTo(0, 0);
            setEditing(true);
          }}
        />
      );
    }

    return (
      <>
        <HowItWorks
          id="tours"
          title="How office tours work"
          steps={[
            {
              title: `Browse the ${tours.length} tours`,
              description: "All on Friday, Jan 29, at company offices.",
            },
            {
              title: `Rank ${MAX_RANKED_TOURS} tours`,
              description:
                "Put the tour you want most at #1. We aim to give everyone one of their top 3.",
            },
            {
              title: "Submit by Jan 14, 11:59 PM",
              description: "You can change your picks until then.",
            },
          ]}
          note={{
            title: "Round 2: claim extra spots",
            description:
              "Results come out Jan 15, and leftover spots open right away, first come, first served.",
          }}
          action="Got it, start browsing"
        />
        <RankTours />
      </>
    );
  };

  return (
    <BluePrintLayout
      title="Office tours"
      description={
        phase === "CLOSED"
          ? "Today, Fri, Jan 29."
          : "Takeoff (Day 2), Fri, Jan 29."
      }
    >
      {renderPhase()}
    </BluePrintLayout>
  );
}
