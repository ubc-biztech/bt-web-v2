import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Info, QrCode, RotateCcw, Sticker, Ticket } from "lucide-react";
import BluePrintLayout from "../BluePrintLayout";
import BluePrintButton from "../components/BluePrintButton";
import QrPass from "../components/QrPass";
import StampCard from "../components/StampCard";
import StampMap from "../components/StampMap";
import StickerEditor from "../components/StickerEditor";
import Ticket3D from "../components/Ticket3D";
import { BLUEPRINT_2027_PATH } from "../constants";
import { useIsPartner } from "../queries/partner";
import { useProfile } from "../queries/profile";
import { useBoothVisits, useCollectedStamps } from "../queries/stamps";
import { useSaveStickers, useStickers } from "../queries/stickers";
import { STAMPS } from "../stamps";

export default function BluePrintPass2027() {
  const { query } = useRouter();
  const [showStamps, setShowStamps] = useState(query.side === "stamps");
  const [decorating, setDecorating] = useState(false);
  const { data: profile } = useProfile();
  const { data: stickers } = useStickers();
  const { mutate: saveStickers } = useSaveStickers();
  const { data: boothVisits } = useBoothVisits();
  const isPartner = useIsPartner();
  const collected = useCollectedStamps();

  if (
    !profile ||
    !boothVisits ||
    !collected ||
    !stickers ||
    isPartner === undefined
  ) {
    return <BluePrintLayout title="My pass" />;
  }

  const stampsLeft = STAMPS.length - collected.length;
  const stampsVisible = showStamps && !isPartner;
  const pass = {
    name: profile.name,
    code: profile.passCode,
    type: isPartner ? ("Partner" as const) : ("Attendee" as const),
  };

  return (
    <BluePrintLayout title="My pass">
      <div className="mt-4 lg:grid lg:grid-cols-2 lg:gap-10">
        <div className="lg:order-last lg:-mt-14">
          <Ticket3D
            {...pass}
            collected={isPartner ? undefined : collected}
            boothCount={boothVisits.length}
            stickers={stickers}
            showStamps={showStamps}
            onFlip={setShowStamps}
          >
            {stampsVisible ? (
              <StampCard
                name={profile.name}
                collected={collected}
                boothCount={boothVisits.length}
                stickers={stickers}
              />
            ) : (
              <QrPass {...pass} />
            )}
          </Ticket3D>
        </div>
        <div className="mt-4 flex flex-col gap-4 lg:mt-2">
          {!isPartner && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <BluePrintButton
                  variant="outline"
                  onClick={() => setShowStamps(!showStamps)}
                >
                  <RotateCcw size={16} />
                  {showStamps ? "Back to QR" : "See stamps"}
                </BluePrintButton>
                <BluePrintButton
                  variant="outline"
                  onClick={() => setDecorating(true)}
                >
                  <Sticker size={16} />
                  Add stickers
                </BluePrintButton>
              </div>
              {decorating && (
                <StickerEditor
                  name={profile.name}
                  collected={collected}
                  boothCount={boothVisits.length}
                  stickers={stickers}
                  onSave={(updated) => {
                    saveStickers(updated);
                    setShowStamps(true);
                  }}
                  onClose={() => setDecorating(false)}
                />
              )}
              <section className="hidden rounded-2xl border border-bp-border bg-white py-5 lg:block">
                <h2 className="mb-3 flex justify-between px-6 text-sm font-semibold">
                  Stamp card
                  <span className="text-xs text-bp-accent">
                    {collected.length} of {STAMPS.length} collected
                  </span>
                </h2>
                <StampMap
                  collected={collected}
                  boothCount={boothVisits.length}
                />
              </section>
              <div className="flex items-center gap-3 rounded-xl bg-bp-accent-wash p-3.5">
                <Ticket size={20} className="shrink-0 text-bp-accent" />
                <div>
                  <h2 className="text-xs font-semibold text-bp-accent">
                    {stampsLeft
                      ? "Fill your card to enter the raffle"
                      : "You’re in the raffle"}
                  </h2>
                  <p className="text-xs leading-[1.45] text-bp-muted">
                    {stampsLeft > 0 &&
                      `${stampsLeft} more ${stampsLeft === 1 ? "stamp" : "stamps"} to go. `}
                    Winners drawn at closing.
                  </p>
                </div>
              </div>
              <BluePrintButton asChild>
                <Link href={`${BLUEPRINT_2027_PATH}/pass/scan`}>
                  <QrCode size={16} />
                  Scan a booth code
                </Link>
              </BluePrintButton>
            </>
          )}
          <p className="flex items-center gap-2 text-xs leading-[1.45] text-bp-muted">
            <Info size={16} className="shrink-0" />
            {stampsVisible
              ? "Staff scan your QR at check-ins and tours. At booths, you scan the booth’s code."
              : "Turn your brightness up at check-in."}
          </p>
        </div>
      </div>
    </BluePrintLayout>
  );
}
