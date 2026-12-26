import type { ReactNode } from "react";
import { type StampId, STAMPS } from "../stamps";
import PassCard from "./PassCard";
import StampMap from "./StampMap";

export default function StampCard({
  name,
  collected,
  boothCount,
  action,
}: {
  name: string;
  collected: StampId[];
  boothCount: number;
  action?: ReactNode;
}) {
  const complete = collected.length === STAMPS.length;

  return (
    <PassCard
      subtitle={`Stamp card for ${name}`}
      footer={
        <>
          {action ?? (complete ? "Card complete" : "Stamps")}
          <span>
            {collected.length}/{STAMPS.length}
          </span>
        </>
      }
    >
      <div className="py-4">
        <div className="mb-3 flex items-center justify-between px-[18px]">
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em]">
            Stamp card
          </h2>
          <p className="text-xs font-semibold text-bp-accent">
            {collected.length} of {STAMPS.length} collected
          </p>
        </div>
        <StampMap collected={collected} boothCount={boothCount} />
      </div>
    </PassCard>
  );
}
