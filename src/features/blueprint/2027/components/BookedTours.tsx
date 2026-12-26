import Link from "next/link";
import { Check } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BLUEPRINT_2027_PATH } from "../constants";
import type { Tour } from "../data/tours";
import { useSaveTourBookings } from "../queries/tours";
import BluePrintButton from "./BluePrintButton";
import BookedTourCard from "./BookedTourCard";
import SheetContent from "./SheetContent";

const tips = [
  "Arrive 10 minutes early.",
  "Staff scan your BluePrint pass at the door for your Office tour stamp.",
  "Can’t make it? Release your spot so someone else can take it in Round 2.",
];

export default function BookedTours({ bookedTours }: { bookedTours: Tour[] }) {
  const { mutate: saveBookings } = useSaveTourBookings();

  const releaseTour = (tourId: string) =>
    saveBookings(bookedTours.map(({ id }) => id).filter((id) => id !== tourId));

  return (
    <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-10">
      <ul className="mt-5 flex flex-col gap-5">
        {bookedTours.map((tour) => (
          <li key={tour.id}>
            <BookedTourCard tour={tour} label="YOU’RE BOOKED" />
            <Dialog>
              <DialogTrigger className="mt-2.5 text-xs font-semibold text-bp-accent">
                Release my spot
              </DialogTrigger>
              <SheetContent>
                <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
                  Release your {tour.company} spot?
                </DialogTitle>
                <DialogDescription className="text-xs leading-[1.45] text-bp-muted">
                  Someone else can book it right away, so you might not get it
                  back.
                </DialogDescription>
                <DialogClose asChild>
                  <BluePrintButton>Keep my spot</BluePrintButton>
                </DialogClose>
                <DialogClose
                  onClick={() => releaseTour(tour.id)}
                  className="text-xs font-semibold text-bp-error"
                >
                  Release my spot
                </DialogClose>
              </SheetContent>
            </Dialog>
          </li>
        ))}
      </ul>
      <div>
        <h2 className="mt-5 text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
          Good to know
        </h2>
        <ul className="mt-2.5 flex flex-col gap-2.5 text-xs leading-[1.45] text-bp-muted">
          {tips.map((tip) => (
            <li key={tip} className="flex gap-2">
              <Check size={16} className="mt-0.5 shrink-0 text-bp-success" />
              {tip}
            </li>
          ))}
        </ul>
        <BluePrintButton
          asChild
          variant="secondary"
          className="mt-5 w-full lg:w-fit"
        >
          <Link href={`${BLUEPRINT_2027_PATH}/tours/open`}>
            See tours with spots left
          </Link>
        </BluePrintButton>
      </div>
    </div>
  );
}
