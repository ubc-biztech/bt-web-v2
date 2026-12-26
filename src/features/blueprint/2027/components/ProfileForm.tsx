import { useForm } from "react-hook-form";
import { DIETARY_OPTIONS } from "@/features/registrationForms/blueprint-2027/Definition";
import type { Profile } from "../data/profile";
import BluePrintButton from "./BluePrintButton";
import InterestPicker from "./InterestPicker";
import PrivacySwitches from "./PrivacySwitches";
import ProfileField, { fieldClassName } from "./ProfileField";
import ProfileSwitch from "./ProfileSwitch";
import ResumeField from "./ResumeField";

const MAX_BIO_LENGTH = 160;

export default function ProfileForm({
  profile,
  onSave,
}: {
  profile: Profile;
  onSave: (profile: Profile) => void;
}) {
  const form = useForm<Profile>({ defaultValues: profile });
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = form;
  const resume = watch("resume");

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSave)}
      className="mt-5 flex flex-col gap-5"
    >
      <ProfileField label="Full name" required error={errors.name?.message}>
        <input
          {...register("name", {
            validate: (name) => Boolean(name.trim()) || "Enter your name",
          })}
          autoComplete="name"
          className={fieldClassName}
        />
      </ProfileField>
      <ProfileField
        label="School or company"
        required
        error={errors.school?.message}
      >
        <input
          {...register("school", {
            validate: (school) =>
              Boolean(school.trim()) || "Enter your school or company",
          })}
          autoComplete="organization"
          className={fieldClassName}
        />
      </ProfileField>
      <ProfileField label="Program or role">
        <input {...register("program")} className={fieldClassName} />
      </ProfileField>
      <ProfileField label="LinkedIn" error={errors.linkedin?.message}>
        <input
          {...register("linkedin", {
            pattern: {
              value: /^https:\/\/([a-z]+\.)?linkedin\.com\/.+/,
              message: "Use a link that starts with https://www.linkedin.com/",
            },
          })}
          type="url"
          className={fieldClassName}
        />
      </ProfileField>
      <ProfileField
        label="Short bio"
        hint={`Optional, ${MAX_BIO_LENGTH} characters. Partners see this on your profile.`}
      >
        <textarea
          {...register("bio")}
          maxLength={MAX_BIO_LENGTH}
          rows={3}
          className={fieldClassName}
        />
      </ProfileField>
      <InterestPicker label="Areas of interest" form={form} />
      <ResumeField
        value={resume}
        onChange={(fileName) => {
          setValue("resume", fileName);
          if (!fileName) setValue("shareResume", false);
        }}
      />
      <h2 className="border-t border-bp-border pt-5 text-sm font-semibold">
        Event details
      </h2>
      <ProfileField label="Dietary restrictions">
        <select
          {...register("dietary")}
          className="w-full rounded-[10px] border border-bp-border-strong bg-white px-3.5 py-3 text-sm text-bp-ink"
        >
          {DIETARY_OPTIONS.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </ProfileField>
      {watch("dietary") === "Other" && (
        <ProfileField label="What should we avoid?">
          <input {...register("otherDietary")} className={fieldClassName} />
        </ProfileField>
      )}
      <ProfileField label="Accessibility and accommodations">
        <input
          {...register("accessibility")}
          placeholder="Anything that helps you take part"
          className={fieldClassName}
        />
      </ProfileField>
      <ProfileField label="Phone number">
        <input
          {...register("phone")}
          type="tel"
          autoComplete="tel"
          className={fieldClassName}
        />
      </ProfileField>
      <ProfileSwitch
        {...register("smsUpdates")}
        label="Get important SMS updates"
        hint="Only for things like room changes or your tour starting soon."
      />
      <PrivacySwitches resumeHint="Add a resume first." form={form} />
      <BluePrintButton type="submit">Save changes</BluePrintButton>
    </form>
  );
}
