import { Building2, Calendar, type LucideIcon, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { SURFACE } from "../constants";
import type { Profile } from "../data/profile";
import BluePrintButton from "./BluePrintButton";
import QrPass from "./QrPass";
import Ticket3D from "./Ticket3D";

const attendeeFeatures: [LucideIcon, string, string][] = [
  [Building2, "Office tours", "Rank your top 3 by Jan 14"],
  [Users, "Coffee chats", "Request chats with partners"],
  [Calendar, "My schedule", "Save sessions and plan your days"],
];

const partnerFeatures: [LucideIcon, string, string][] = [
  [Users, "Coffee chats", "Open times for students to request"],
  [Calendar, "My schedule", "Save sessions and plan your days"],
];

const ignoreFlip = () => undefined;

export default function OnboardingPass({
  profile,
  isPartner,
  onFinish,
}: {
  profile: Profile;
  isPartner: boolean;
  onFinish: () => void;
}) {
  const pass = {
    name: profile.name,
    code: profile.passCode,
    type: isPartner ? ("Partner" as const) : ("Attendee" as const),
  };

  return (
    <div className="lg:grid lg:grid-cols-2 lg:gap-x-10">
      <div className="lg:self-end">
        <h1 className="text-xl font-semibold leading-[1.1] tracking-[-0.03em] lg:text-[56px]">
          You’re in,{" "}
          <em className="font-source-serif font-normal">
            {profile.name.split(" ")[0]}!
          </em>
        </h1>
        <p className="mt-2 max-w-md text-sm leading-[1.45] text-bp-muted">
          Your BluePrint pass is active. Show the QR code at check-in on Jan 28.
        </p>
      </div>
      <div className="mt-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
        <Ticket3D
          {...pass}
          collected={isPartner ? undefined : []}
          boothCount={0}
          showStamps={false}
          onFlip={ignoreFlip}
        >
          <QrPass {...pass} />
        </Ticket3D>
      </div>
      <div>
        <h2 className="mt-6 text-xs font-semibold">Now unlocked</h2>
        <ul className={cn("mt-2 max-w-md rounded-[20px] px-4", SURFACE)}>
          {(isPartner ? partnerFeatures : attendeeFeatures).map(
            ([Icon, title, description]) => (
              <li
                key={title}
                className="flex items-center gap-3 border-b border-bp-border py-3 last:border-0"
              >
                <Icon size={20} className="shrink-0 text-bp-accent" />
                <div>
                  <h3 className="text-xs font-semibold">{title}</h3>
                  <p className="text-[12px] text-bp-muted">{description}</p>
                </div>
              </li>
            ),
          )}
        </ul>
        <BluePrintButton
          onClick={onFinish}
          className="mt-5 w-full max-w-md max-lg:fixed max-lg:inset-x-5 max-lg:bottom-5 max-lg:z-10 max-lg:mx-auto max-lg:w-auto"
        >
          Go to Home
        </BluePrintButton>
      </div>
    </div>
  );
}
