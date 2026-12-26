import type { ReactNode } from "react";
import type { Tour } from "../data/tours";
import { formatTourTime } from "../tourTime";
import CompanyLogo from "./CompanyLogo";

export default function RankingRow({
  tour,
  rank,
  children,
}: {
  tour: Tour;
  rank: number;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 p-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-bp-accent text-sm font-semibold text-white">
        {rank}
      </span>
      <CompanyLogo
        company={tour.company}
        logo={tour.logo}
        className="size-9 text-[12px]"
      />
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
          {tour.company}
        </h3>
        <p className="mt-[3px] text-xs leading-[1.45] text-bp-muted">
          {formatTourTime(tour)}, {tour.ename}
        </p>
      </div>
      {children}
    </div>
  );
}
