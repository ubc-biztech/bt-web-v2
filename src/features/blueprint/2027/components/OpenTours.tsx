import { useRouter } from "next/router";
import { Check } from "lucide-react";
import { BLUEPRINT_2027_PATH, DESKTOP_GRID } from "../constants";
import type { Tour } from "../data/tours";
import { useSaveTourBookings, useTours } from "../queries/tours";
import { getTourConflict } from "../tourConflicts";
import { formatTimeRange } from "../time";
import BookTourCard from "./BookTourCard";
import RoundBanner from "./RoundBanner";

export default function OpenTours({ bookedTours }: { bookedTours: Tour[] }) {
  const router = useRouter();
  const { data: tours = [] } = useTours();
  const { mutate: saveBookings } = useSaveTourBookings();

  const otherTours = tours.filter((tour) => !bookedTours.includes(tour));
  const openCount = otherTours.filter((tour) => tour.spotsLeft > 0).length;

  const bookTour = (tourId: string) =>
    saveBookings([...bookedTours.map(({ id }) => id), tourId], {
      onSuccess: () => {
        window.scrollTo(0, 0);
        void router.push(`${BLUEPRINT_2027_PATH}/tours`);
      },
    });

  return (
    <>
      <RoundBanner
        round={2}
        status="Open until spots run out"
        heading={
          bookedTours.length ? "Tours with spots left" : "Lock in a tour"
        }
        steps={["Rank by Jan 14", "Round 2 open now"]}
        activeStep={1}
      />
      {bookedTours.length ? (
        <ul className="mt-5 flex flex-col gap-1 text-xs font-semibold text-bp-success">
          {bookedTours.map((tour) => (
            <li key={tour.id} className="flex items-center gap-2">
              <Check size={16} className="shrink-0" />
              Your tour: {tour.company}, {formatTimeRange(tour)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-xs leading-[1.45] text-bp-muted">
          You don’t have a tour yet. Book one that still has room.
        </p>
      )}
      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-[-0.01em]">
          FRI, JAN 29
        </h2>
        <p className="text-[12px] text-bp-subtle">
          {openCount} of {otherTours.length} tours have room
        </p>
      </div>
      <ul className={DESKTOP_GRID}>
        {otherTours.map((tour) => (
          <BookTourCard
            key={tour.id}
            tour={tour}
            conflict={getTourConflict(tour, bookedTours)}
            onBook={() => bookTour(tour.id)}
          />
        ))}
      </ul>
    </>
  );
}
