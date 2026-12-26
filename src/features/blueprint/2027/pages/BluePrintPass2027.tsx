import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Info, QrCode, RotateCcw, Ticket } from "lucide-react";
import BluePrintLayout from "../BluePrintLayout";
import BluePrintButton from "../components/BluePrintButton";
import QrPass from "../components/QrPass";
import StampCard from "../components/StampCard";
import Ticket3D from "../components/Ticket3D";
import { BLUEPRINT_2027_PATH } from "../constants";
import { useIsPartner } from "../queries/partner";
import { useProfile } from "../queries/profile";
import { useBoothVisits, useCollectedStamps } from "../queries/stamps";
import { STAMPS } from "../stamps";

export default function BluePrintPass2027() {
  const { query } = useRouter();
  const [showStamps, setShowStamps] = useState(query.side === "stamps");
  const { data: profile } = useProfile();
  const { data: boothVisits } = useBoothVisits();
  const isPartner = useIsPartner();
  const collected = useCollectedStamps();

  if (!profile || !boothVisits || !collected || isPartner === undefined) {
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
        <div className="lg:order-last lg:-mt-24">
          <Ticket3D
            {...pass}
            collected={isPartner ? undefined : collected}
            boothCount={boothVisits.length}
            showStamps={showStamps}
            onFlip={setShowStamps}
          >
            {stampsVisible ? (
              <StampCard
                name={profile.name}
                collected={collected}
                boothCount={boothVisits.length}
              />
            ) : (
              <QrPass {...pass} />
            )}
          </Ticket3D>
        </div>
        <div className="mt-4 flex flex-col gap-4 lg:mt-2 lg:max-w-md">
          {!isPartner && (
            <BluePrintButton
              variant="outline"
              onClick={() => setShowStamps(!showStamps)}
            >
              <RotateCcw size={16} />
              {showStamps ? "Back to QR" : "See stamps"}
            </BluePrintButton>
          )}
          {stampsVisible ? (
            <>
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
              <PassTip>
                Staff scan your QR at check-ins and tours. At booths, you scan
                the booth’s code.
              </PassTip>
              <BluePrintButton asChild>
                <Link href={`${BLUEPRINT_2027_PATH}/pass/scan`}>
                  <QrCode size={16} />
                  Scan a booth code
                </Link>
              </BluePrintButton>
            </>
          ) : (
            <PassTip>Turn your brightness up at check-in.</PassTip>
          )}
        </div>
      </div>
    </BluePrintLayout>
  );
}

function PassTip({ children }: { children: string }) {
  return (
    <p className="flex items-center gap-2 text-xs leading-[1.45] text-bp-muted">
      <Info size={16} className="shrink-0" />
      {children}
    </p>
  );
}
