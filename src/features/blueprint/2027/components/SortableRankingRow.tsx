import { Reorder, useDragControls } from "framer-motion";
import { GripVertical } from "lucide-react";
import type { Tour } from "../data/tours";
import RankingRow from "./RankingRow";

export default function SortableRankingRow({
  tour,
  rank,
  onMove,
}: {
  tour: Tour;
  rank: number;
  onMove: (offset: number) => void;
}) {
  const dragControls = useDragControls();

  return (
    <Reorder.Item
      value={tour.id}
      dragListener={false}
      dragControls={dragControls}
      whileDrag={{
        borderColor: "#1447e6",
        boxShadow: "0 4px 18px rgba(13, 15, 38, 0.15)",
      }}
      className="relative rounded-[13px] border border-bp-border bg-white"
    >
      <RankingRow tour={tour} rank={rank}>
        <button
          type="button"
          aria-label={`Reorder ${tour.company}, ranked ${rank}. Use the up and down arrow keys.`}
          onPointerDown={(event) => dragControls.start(event)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            onMove(event.key === "ArrowUp" ? -1 : 1);
          }}
          className="-m-2 cursor-grab touch-none p-2 text-bp-muted"
        >
          <GripVertical size={22} />
        </button>
      </RankingRow>
    </Reorder.Item>
  );
}
