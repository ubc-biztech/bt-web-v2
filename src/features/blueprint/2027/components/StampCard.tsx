import Image from "next/image";
import { type StampId, STAMPS } from "../stamps";
import { getStickerSrc, type Sticker } from "../stickers";
import { TICKET } from "../ticket-faces";
import PassCard from "./PassCard";
import StampMap from "./StampMap";

export default function StampCard({
  name,
  collected,
  boothCount,
  stickers,
}: {
  name: string;
  collected: StampId[];
  boothCount: number;
  stickers: Sticker[];
}) {
  const complete = collected.length === STAMPS.length;

  return (
    <div className="relative mx-auto max-w-md overflow-hidden">
      <PassCard
        subtitle={`Stamp card for ${name}`}
        footer={
          <>
            {complete ? "Card complete" : "Stamps"}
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
      {stickers.map(({ id, type, x, y, size, rotate }) => (
        <Image
          key={id}
          src={getStickerSrc(type)}
          alt=""
          width={96}
          height={96}
          className="absolute"
          style={{
            left: `${x * 100}%`,
            top: `${y * 100}%`,
            width: `${(size / TICKET.width) * 100}%`,
            transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}
