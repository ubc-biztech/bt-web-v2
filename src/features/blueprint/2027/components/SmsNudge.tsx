import { cn } from "@/lib/utils";
import { MessageSquare } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { useSmsNudgeDismissed, useDismissSmsNudge } from "../queries/home";
import { useProfile, useSaveProfile } from "../queries/profile";
import BluePrintButton from "./BluePrintButton";
import { SURFACE } from "../constants";

export default function SmsNudge() {
  const { data: profile } = useProfile();
  const { data: dismissed } = useSmsNudgeDismissed();
  const { mutate: saveProfile } = useSaveProfile();
  const { mutate: dismiss } = useDismissSmsNudge();

  if (!profile?.phone || profile.smsUpdates || dismissed !== false) return null;

  return (
    <section className={cn("flex gap-3.5 rounded-[20px] p-5", SURFACE)}>
      <MessageSquare size={22} className="mt-0.5 shrink-0 text-bp-accent" />
      <div>
        <h2 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
          Opt in to SMS notifications
        </h2>
        <p className="mt-0.5 text-xs leading-[1.45] text-bp-muted">
          Receive texts on room changes, tour reminders and coffee chat updates.
        </p>
        <div className="mt-3 flex gap-2">
          <BluePrintButton
            variant="secondary"
            onClick={() => {
              dismiss(true);
              toast({
                title: "Texts are off",
                description: "Turn them on anytime in Notifications.",
              });
            }}
          >
            Not now
          </BluePrintButton>
          <BluePrintButton
            onClick={() => {
              saveProfile({ ...profile, smsUpdates: true });
              toast({
                title: "Texts turned on",
                description: `We’ll text ${profile.phone}. Change this in Notifications.`,
              });
            }}
          >
            Turn on texts
          </BluePrintButton>
        </div>
      </div>
    </section>
  );
}
