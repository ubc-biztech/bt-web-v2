import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Dialog, DialogClose, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Tour } from "../data/tours";
import { formatTourTime } from "../tourTime";
import BluePrintButton from "./BluePrintButton";
import CompanyLogo from "./CompanyLogo";
import SheetContent from "./SheetContent";
import TourDetails from "./TourDetails";

export default function TourCard({
  tour,
  spots,
  selected,
  muted,
  action,
  sheetAction,
  children,
}: {
  tour: Tour;
  spots?: string;
  selected?: boolean;
  muted?: boolean;
  action: ReactNode;
  sheetAction?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li
      className={cn(
        "px-3 py-4",
        selected ? "rounded-xl bg-bp-accent-wash" : "border-b border-bp-border",
      )}
    >
      <div className={cn("flex items-start gap-3", muted && "opacity-55")}>
        <CompanyLogo company={tour.company} logo={tour.logo} />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
            {tour.company}
          </h3>
          <p className="text-xs leading-[1.45]">{tour.ename}</p>
          <p className="mt-0.5 text-[12px] font-medium text-bp-muted">
            {[formatTourTime(tour), spots].filter(Boolean).join(", ")}
          </p>
          <Dialog>
            <DialogTrigger className="mt-1.5 flex items-center gap-0.5 text-[12px] font-medium text-bp-accent">
              View details
              <ChevronRight size={12} />
            </DialogTrigger>
            <SheetContent>
              <TourDetails tour={tour} spots={spots ?? `${tour.capac} spots`} />
              <DialogClose asChild>
                <BluePrintButton>Done</BluePrintButton>
              </DialogClose>
              {sheetAction}
            </SheetContent>
          </Dialog>
        </div>
        {action}
      </div>
      {children}
    </li>
  );
}
