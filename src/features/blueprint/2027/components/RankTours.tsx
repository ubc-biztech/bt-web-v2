import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BLUEPRINT_2027_PATH,
  DESKTOP_GRID,
  MAX_RANKED_TOURS,
} from "../constants";
import { useSaveTourRanking, useTourRanking, useTours } from "../queries/tours";
import BluePrintButton from "./BluePrintButton";
import RankTourCard from "./RankTourCard";
import RoundBanner from "./RoundBanner";

const rankingPath = `${BLUEPRINT_2027_PATH}/tours/ranking`;

export default function RankTours() {
  const { data: tours = [] } = useTours();
  const { data: ranking = [] } = useTourRanking();
  const { mutate: saveRanking } = useSaveTourRanking();

  const toggleRank = (tourId: string) =>
    saveRanking(
      ranking.includes(tourId)
        ? ranking.filter((id) => id !== tourId)
        : [...ranking, tourId],
    );

  return (
    <>
      <RoundBanner
        round={1}
        status="Closes Thu, Jan 14, 11:59 PM"
        heading="Rank your top 3 tours"
        steps={["Rank by Jan 14", "Results and Round 2, Jan 15"]}
        activeStep={0}
      />
      <div className="mt-5 flex border-b border-bp-border text-center text-xs font-medium leading-[1.35]">
        <span className="flex-1 border-b-2 border-bp-accent py-2.5 lg:flex-none lg:px-5 font-semibold tracking-[-0.01em]">
          All tours
        </span>
        <Link
          href={rankingPath}
          className="flex-1 py-2.5 text-bp-muted lg:flex-none lg:px-5"
        >
          My ranking ({ranking.length})
        </Link>
      </div>
      <section className="mb-16 mt-5 lg:mb-20">
        <div className="mb-1.5 flex items-center justify-between">
          <h2 className="text-xs font-semibold tracking-[-0.01em]">
            FRI, JAN 29
          </h2>
          <p className="text-[12px] text-bp-subtle">
            {tours.length} tours, sorted by time
          </p>
        </div>
        <ul className={cn("flex flex-col gap-1.5", DESKTOP_GRID)}>
          {tours.map((tour) => (
            <RankTourCard
              key={tour.id}
              tour={tour}
              rankIndex={ranking.indexOf(tour.id)}
              rankingFull={ranking.length === MAX_RANKED_TOURS}
              onToggleRank={() => toggleRank(tour.id)}
            />
          ))}
        </ul>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-md items-center justify-between border-t border-bp-border bg-white px-5 pb-[calc(96px+env(safe-area-inset-bottom))] pt-3.5 md:max-w-2xl lg:bottom-6 lg:left-[248px] lg:max-w-xl lg:rounded-2xl lg:border lg:pb-3.5 lg:shadow-[0_8px_24px_rgba(13,26,51,0.1)]">
        <div>
          <p className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
            {ranking.length} of {MAX_RANKED_TOURS} ranked
          </p>
          <div className="mt-1 flex gap-1">
            {Array.from({ length: MAX_RANKED_TOURS }, (_, index) => (
              <span
                key={index}
                className={cn(
                  "h-1 w-6 rounded-[1px]",
                  index < ranking.length ? "bg-bp-accent" : "bg-bp-border",
                )}
              />
            ))}
          </div>
        </div>
        <BluePrintButton asChild>
          <Link href={rankingPath}>
            Review & submit
            <ArrowUpRight size={16} />
          </Link>
        </BluePrintButton>
      </div>
    </>
  );
}
