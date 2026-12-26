import Image from "next/image";
import { cn } from "@/lib/utils";
import BluePrintLayout from "../BluePrintLayout";
import TourCard from "../components/TourCard";
import { MAX_RANKED_TOURS } from "../constants";
import { useSaveTourRanking, useTourRanking, useTours } from "../queries/tours";

export default function BluePrintTours2027() {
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
    <BluePrintLayout
      title="Office tours"
      description="Takeoff (Day 2), Fri, Jan 29."
    >
      <section className="mt-6">
        <p className="text-[12px] text-bp-muted">
          <span className="mr-2 font-medium text-bp-accent">Round 1</span>
          Closes Thu, Jan 14, 11:59 PM
        </p>
        <h2 className="mt-1 text-md font-semibold leading-tight tracking-[-0.02em]">
          Rank your top 3 tours
        </h2>
        <div className="mt-3 flex items-center gap-1.5 text-[12px]">
          <Image
            src="/assets/2027/blueprint/star-active.svg"
            alt=""
            width={16}
            height={16}
            className="-m-1"
          />
          <span className="font-medium text-bp-accent">Rank by Jan 14</span>
          <span className="flex-1 border-t border-dashed border-bp-border-strong" />
          <Image
            src="/assets/2027/blueprint/star-upcoming.svg"
            alt=""
            width={8}
            height={8}
          />
          <span className="text-bp-muted">Results and Round 2, Jan 15</span>
        </div>
      </section>
      <section className="mb-16 mt-6">
        <div className="mb-1.5 flex items-center justify-between">
          <h2 className="text-xs font-semibold tracking-[-0.01em]">
            FRI, JAN 29
          </h2>
          <p className="text-[12px] text-bp-subtle">
            {tours.length} tours, sorted by time
          </p>
        </div>
        <ul className="flex flex-col gap-1.5">
          {tours.map((tour) => (
            <TourCard
              key={tour.id}
              tour={tour}
              rankIndex={ranking.indexOf(tour.id)}
              rankingFull={ranking.length === MAX_RANKED_TOURS}
              onToggleRank={() => toggleRank(tour.id)}
            />
          ))}
        </ul>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t border-bp-border bg-white px-5 pb-[calc(96px+env(safe-area-inset-bottom))] pt-3.5">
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
    </BluePrintLayout>
  );
}
