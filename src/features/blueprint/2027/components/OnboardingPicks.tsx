import { useForm } from "react-hook-form";
import { Info } from "lucide-react";
import type { Profile } from "../data/profile";
import BluePrintButton from "./BluePrintButton";
import InterestPicker from "./InterestPicker";
import PrivacySwitches from "./PrivacySwitches";

export default function OnboardingPicks({
  profile,
  onSave,
}: {
  profile: Profile;
  onSave: (profile: Profile) => void;
}) {
  const form = useForm<Profile>({ defaultValues: profile });

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSave)}
      className="mx-auto flex max-w-xl flex-col gap-5"
    >
      <div>
        <h1 className="text-xl font-semibold leading-[1.1] tracking-[-0.03em] lg:text-[44px]">
          A few quick picks
        </h1>
        <p className="mt-1.5 text-xs leading-[1.45] text-bp-muted">
          Helps people find you for coffee chats and tours.
        </p>
      </div>
      <InterestPicker label="What are you interested in?" form={form} />
      <PrivacySwitches
        resumeHint="Add a resume anytime in your profile."
        form={form}
      />
      <p className="flex items-center gap-2 text-[12px] text-bp-muted">
        <Info size={16} className="shrink-0" />
        Dietary, accessibility and phone live in your profile.
      </p>
      <BluePrintButton type="submit">Save and view my pass</BluePrintButton>
    </form>
  );
}
