import { Check, CircleAlert, Plus } from "lucide-react";
import { Dialog, DialogClose, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Tour } from "../data/tours";
import type { TourConflict } from "../tourConflicts";
import BluePrintButton from "./BluePrintButton";
import SheetContent from "./SheetContent";
import TourCard from "./TourCard";
import TourDetails from "./TourDetails";

function ConflictMessage({ conflict }: { conflict: TourConflict }) {
  return conflict.type === "overlap" ? (
    <p>
      <strong className="font-semibold">Overlaps</strong> with your{" "}
      {conflict.company} tour. Pick a different time.
    </p>
  ) : (
    <p>
      <strong className="font-semibold">Tight timing.</strong>{" "}
      {conflict.gapMinutes === 0
        ? "Back to back with"
        : `Only ${conflict.gapMinutes} min between this and`}{" "}
      your {conflict.company} tour.
    </p>
  );
}

export default function BookTourCard({
  tour,
  conflict,
  onBook,
}: {
  tour: Tour;
  conflict?: TourConflict;
  onBook: () => void;
}) {
  const full = tour.spotsLeft === 0;
  const overlaps = conflict?.type === "overlap";
  const spots = full
    ? "Full"
    : `${tour.spotsLeft} ${tour.spotsLeft === 1 ? "spot" : "spots"} left`;

  return (
    <TourCard
      tour={tour}
      spots={spots}
      muted={full || overlaps}
      action={
        <Dialog>
          <DialogTrigger asChild>
            <BluePrintButton
              variant="outline"
              disabled={full || overlaps}
              aria-label={`Book ${tour.company}`}
              className="w-[78px] px-0 py-2"
            >
              {full ? (
                "Full"
              ) : (
                <>
                  <Plus size={16} />
                  Book
                </>
              )}
            </BluePrintButton>
          </DialogTrigger>
          <SheetContent>
            <TourDetails tour={tour} spots={spots} />
            <div
              className={cn(
                "flex gap-2 rounded-xl px-3 py-2.5 text-xs leading-[1.45]",
                conflict
                  ? "bg-bp-warning/10 text-bp-warning"
                  : "bg-bp-success/10 text-bp-success",
              )}
            >
              {conflict ? (
                <>
                  <CircleAlert size={16} className="mt-0.5 shrink-0" />
                  <ConflictMessage conflict={conflict} />
                </>
              ) : (
                <>
                  <Check size={16} className="mt-0.5 shrink-0" />
                  <p>
                    {tour.startDate
                      ? "Fits your day."
                      : "Time to be confirmed."}
                  </p>
                </>
              )}
            </div>
            <p className="text-[12px] leading-[1.4] text-bp-subtle">
              Booking is instant. If you can’t make it, release your spot so
              someone else can go.
            </p>
            <DialogClose asChild>
              <BluePrintButton onClick={onBook}>
                {conflict ? "Book anyway" : "Book this tour"}
              </BluePrintButton>
            </DialogClose>
            <DialogClose className="text-xs font-semibold text-bp-muted">
              Cancel
            </DialogClose>
          </SheetContent>
        </Dialog>
      }
    >
      {conflict && !full && (
        <div
          className={cn(
            "ml-14 mt-2.5 flex gap-1.5 text-xs leading-[1.45]",
            overlaps ? "text-bp-error" : "text-bp-warning",
          )}
        >
          <CircleAlert size={16} className="mt-0.5 shrink-0" />
          <ConflictMessage conflict={conflict} />
        </div>
      )}
    </TourCard>
  );
}
