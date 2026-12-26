import type { UseFormReturn } from "react-hook-form";
import type { Profile } from "../data/profile";
import ProfileSwitch from "./ProfileSwitch";

export default function PrivacySwitches({
  resumeHint,
  form: { register, watch },
}: {
  resumeHint: string;
  form: UseFormReturn<Profile>;
}) {
  const resume = watch("resume");

  return (
    <>
      <h2 className="border-t border-bp-border pt-5 text-sm font-semibold">
        What others can see
      </h2>
      <ProfileSwitch
        {...register("visible")}
        label="Make my profile visible in People"
      />
      <ProfileSwitch
        {...register("shareResume")}
        disabled={!resume}
        label="Allow partners to see my resume"
        hint={resume ? undefined : resumeHint}
      />
      <ProfileSwitch
        {...register("openToChats")}
        label="Open to coffee chats"
      />
    </>
  );
}
