import Link from "next/link";
import { Building2, Calendar, Info, QrCode } from "lucide-react";
import { BLUEPRINT_2027_PATH } from "../constants";
import type { Tour } from "../data/tours";
import BluePrintButton from "./BluePrintButton";
import BookedTourCard from "./BookedTourCard";

export default function TourDay({ bookedTours }: { bookedTours: Tour[] }) {
  if (!bookedTours.length) {
    return (
      <section className="mt-5">
        <Building2 className="mx-auto text-bp-muted" />
        <h2 className="mt-2.5 text-md font-semibold leading-tight tracking-[-0.02em]">
          No office tour for you today
        </h2>
        <p className="mt-2.5 text-xs leading-[1.45] text-bp-muted">
          You didn’t lock in a tour in Round 2, so there’s nothing to check in
          for today.
        </p>
        <BluePrintButton asChild className="mt-5 w-full">
          <Link href={`${BLUEPRINT_2027_PATH}/schedule`}>
            <Calendar size={16} />
            See Friday’s schedule
          </Link>
        </BluePrintButton>
      </section>
    );
  }

  return (
    <>
      <ul className="mt-5 flex flex-col gap-5">
        {bookedTours.map((tour) => (
          <li key={tour.id}>
            <BookedTourCard tour={tour} label="TODAY" />
          </li>
        ))}
      </ul>
      <BluePrintButton
        asChild
        className="mt-5 w-full bg-bp-ink hover:bg-bp-ink/90"
      >
        <Link href={`${BLUEPRINT_2027_PATH}/pass`}>
          <QrCode size={16} />
          Show my pass
        </Link>
      </BluePrintButton>
      <p className="mt-5 flex gap-2 text-xs leading-[1.45]">
        <Info size={16} className="mt-0.5 shrink-0 text-bp-accent" />
        Check in at the front desk. Staff scan your pass and you get your Office
        tour stamp.
      </p>
    </>
  );
}
