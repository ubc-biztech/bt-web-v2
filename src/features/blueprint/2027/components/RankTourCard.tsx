import { Plus, X } from "lucide-react";
import { RANK_ORDINALS } from "../constants";
import type { Tour } from "../data/tours";
import BluePrintButton from "./BluePrintButton";
import TourCard from "./TourCard";

export default function RankTourCard({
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
  const disabled = !ranked && rankingFull;

  return (
    <TourCard
      tour={tour}
      selected={ranked}
      action={
        <BluePrintButton
          variant={ranked ? "default" : "outline"}
          disabled={disabled}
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
      }
      sheetAction={
        <button
          type="button"
          disabled={disabled}
          onClick={onToggleRank}
          className="text-xs font-semibold text-bp-muted disabled:opacity-40"
        >
          {ranked ? "Remove from my ranking" : "Add to my ranking"}
        </button>
      }
    />
  );
}
