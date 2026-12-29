import { useState } from "react";
import { useRouter } from "next/router";
import { AnimatePresence, motion } from "framer-motion";
import BluePrintLayout from "../BluePrintLayout";
import OnboardingPass from "../components/OnboardingPass";
import OnboardingPicks from "../components/OnboardingPicks";
import OnboardingWelcome from "../components/OnboardingWelcome";
import { BLUEPRINT_2027_PATH } from "../constants";
import { useHasPass } from "../queries/home";
import { useSaveOnboarded } from "../queries/onboarding";
import { useIsPartner } from "../queries/partner";
import { useProfile, useSaveProfile } from "../queries/profile";

export default function BluePrintOnboarding2027() {
  const router = useRouter();
  const [step, setStep] = useState<"welcome" | "picks" | "pass">("welcome");
  const hasPass = useHasPass();
  const isPartner = useIsPartner();
  const { data: profile } = useProfile();
  const { mutate: saveProfile } = useSaveProfile();
  const { mutate: saveOnboarded } = useSaveOnboarded();

  if (!profile || hasPass === undefined || isPartner === undefined) {
    return <BluePrintLayout title="Welcome" hideTitle immersive />;
  }

  const goTo = (next: typeof step) => {
    window.scrollTo(0, 0);
    setStep(next);
  };
  const finish = () =>
    saveOnboarded(true, {
      onSuccess: () => router.replace(BLUEPRINT_2027_PATH),
    });

  return (
    <BluePrintLayout title="Welcome" hideTitle immersive>
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {step === "welcome" && (
            <OnboardingWelcome
              ticketName={hasPass ? profile.name : undefined}
              onStart={() => (hasPass ? goTo("picks") : finish())}
              onSkip={finish}
            />
          )}
          {step === "picks" && (
            <OnboardingPicks
              profile={profile}
              onSave={(updated) =>
                saveProfile(updated, { onSuccess: () => goTo("pass") })
              }
            />
          )}
          {step === "pass" && (
            <OnboardingPass
              profile={profile}
              isPartner={isPartner}
              onFinish={finish}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </BluePrintLayout>
  );
}
