import { DESKTOP_GRID, RANK_ORDINALS } from "../constants";
import type { Tour } from "../data/tours";
import BluePrintButton from "./BluePrintButton";
import RoundBanner from "./RoundBanner";
import TourCard from "./TourCard";

export default function WaitingForResults({
  rankedTours,
  onEdit,
}: {
  rankedTours: Tour[];
  onEdit: () => void;
}) {
  return (
    <>
      <RoundBanner
        round={1}
        status="Ranking submitted"
        heading="Waiting on results"
        steps={["Rank by Jan 14", "Results and Round 2, Jan 15"]}
        activeStep={1}
      />
      <h2 className="mt-6 text-xs font-semibold tracking-[-0.01em]">
        YOUR TOP 3
      </h2>
      <ol className={DESKTOP_GRID}>
        {rankedTours.map((tour, index) => (
          <TourCard
            key={tour.id}
            tour={tour}
            action={
              <span className="w-[78px] rounded-lg bg-bp-accent py-2 text-center text-xs font-semibold leading-[1.35] text-white">
                {RANK_ORDINALS[index]}
              </span>
            }
          />
        ))}
      </ol>
      <BluePrintButton
        variant="secondary"
        onClick={onEdit}
        className="mt-5 w-full lg:w-fit"
      >
        Edit ranking
      </BluePrintButton>
      <p className="mt-2 text-[12px] leading-[1.4] text-bp-muted">
        You can edit until Thu, Jan 14, 11:59 PM.
      </p>
    </>
  );
}
