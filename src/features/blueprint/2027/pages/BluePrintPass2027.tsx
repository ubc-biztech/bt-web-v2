import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Info, QrCode, RotateCcw, Ticket } from "lucide-react";
import BluePrintLayout from "../BluePrintLayout";
import BluePrintButton from "../components/BluePrintButton";
import QrPass from "../components/QrPass";
import StampCard from "../components/StampCard";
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
  const flipButton = (
    <button
      type="button"
      onClick={() => setShowStamps(!showStamps)}
      className="flex items-center gap-2 text-xs font-medium uppercase text-white"
    >
      <RotateCcw size={16} />
      {showStamps ? "Back to QR" : "See stamps"}
    </button>
  );

  return (
    <BluePrintLayout title="My pass">
      <div className="mt-4 flex flex-col gap-4 lg:mx-auto lg:max-w-md">
        {showStamps && !isPartner ? (
          <>
            <StampCard
              name={profile.name}
              collected={collected}
              boothCount={boothVisits.length}
              action={flipButton}
            />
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
              Staff scan your QR at check-ins and tours. At booths, you scan the
              booth’s code.
            </PassTip>
            <BluePrintButton asChild>
              <Link href={`${BLUEPRINT_2027_PATH}/pass/scan`}>
                <QrCode size={16} />
                Scan a booth code
              </Link>
            </BluePrintButton>
          </>
        ) : (
          <>
            <QrPass
              name={profile.name}
              code={profile.passCode}
              type={isPartner ? "Partner" : "Attendee"}
              action={isPartner ? undefined : flipButton}
            />
            <PassTip>Turn your brightness up at check-in.</PassTip>
          </>
        )}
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
