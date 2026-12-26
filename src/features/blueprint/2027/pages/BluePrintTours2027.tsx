import { useState } from "react";
import BluePrintLayout from "../BluePrintLayout";
import BookedTours from "../components/BookedTours";
import OpenTours from "../components/OpenTours";
import RankTours from "../components/RankTours";
import TourDay from "../components/TourDay";
import WaitingForResults from "../components/WaitingForResults";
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

    return <RankTours />;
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
