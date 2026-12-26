import { ChevronRight, Clock, MapPin, Plus, Users, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { RANK_ORDINALS } from "../constants";
import type { Tour } from "../data/tours";
import { formatTourTime } from "../tourTime";
import BluePrintButton from "./BluePrintButton";
import CompanyLogo from "./CompanyLogo";
import SheetContent from "./SheetContent";

export default function TourCard({
  tour,
  rankIndex,
  rankingFull,
  onToggleRank,
}: {
  tour: Tour;
  rankIndex: number;
  rankingFull: boolean;
  onToggleRank: () => void;
}) {
  const ranked = rankIndex >= 0;
  const time = formatTourTime(tour);
  const details = [
    { icon: Clock, text: `Fri, Jan 29, ${time}` },
    { icon: MapPin, text: tour.elocation },
    { icon: Users, text: `${tour.capac} spots` },
  ];

  return (
    <li
      className={cn(
        "flex items-start gap-3 px-3 py-4",
        ranked ? "rounded-xl bg-bp-accent-wash" : "border-b border-bp-border",
      )}
    >
      <CompanyLogo company={tour.company} logo={tour.logo} />
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
          {tour.company}
        </h3>
        <p className="text-xs leading-[1.45]">{tour.ename}</p>
        <p className="mt-0.5 text-[12px] font-medium text-bp-muted">{time}</p>
        <Dialog>
          <DialogTrigger className="mt-1.5 flex items-center gap-0.5 text-[12px] font-medium text-bp-accent">
            View details
            <ChevronRight size={12} />
          </DialogTrigger>
          <SheetContent>
            <div className="flex items-center gap-3">
              <CompanyLogo company={tour.company} logo={tour.logo} />
              <div>
                <p className="text-xs font-semibold text-bp-muted">
                  {tour.company}
                </p>
                <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
                  {tour.ename}
                </DialogTitle>
              </div>
            </div>
            <ul className="flex flex-col gap-1.5 text-xs">
              {details.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2">
                  <Icon size={16} className="text-bp-muted" />
                  {text}
                </li>
              ))}
            </ul>
            <DialogDescription className="text-xs leading-[1.45] text-bp-muted">
              {tour.description}
            </DialogDescription>
            <DialogClose asChild>
              <BluePrintButton>Done</BluePrintButton>
            </DialogClose>
            <button
              type="button"
              disabled={!ranked && rankingFull}
              onClick={onToggleRank}
              className="text-xs font-semibold text-bp-muted disabled:opacity-40"
            >
              {ranked ? "Remove from my ranking" : "Add to my ranking"}
            </button>
          </SheetContent>
        </Dialog>
      </div>
      <BluePrintButton
        variant={ranked ? "default" : "outline"}
        disabled={!ranked && rankingFull}
        onClick={onToggleRank}
        aria-label={`${ranked ? "Remove" : "Rank"} ${tour.company}`}
        className="w-[78px] px-0 py-2"
      >
        {ranked ? (
          <>
            {RANK_ORDINALS[rankIndex]}
            <X size={12} />
          </>
        ) : (
          <>
            <Plus size={16} />
            Rank
          </>
        )}
      </BluePrintButton>
    </li>
  );
}
