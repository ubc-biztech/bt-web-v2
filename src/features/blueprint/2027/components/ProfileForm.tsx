import { useForm } from "react-hook-form";
import {
  AREAS_OF_EXPERTISE,
  DIETARY_OPTIONS,
} from "@/features/registrationForms/blueprint-2027/Definition";
import type { Profile } from "../data/profile";
import BluePrintButton from "./BluePrintButton";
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
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Profile>({ defaultValues: profile });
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
      <fieldset>
        <legend className="text-xs font-medium">
          Areas of interest<span className="text-bp-accent"> *</span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {AREAS_OF_EXPERTISE.map((interest) => (
            <label
              key={interest}
              className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-bp-muted focus-within:ring-1 focus-within:ring-bp-accent has-[:checked]:bg-bp-accent-soft has-[:checked]:font-semibold has-[:checked]:text-bp-accent"
            >
              <input
                {...register("interests", {
                  validate: (interests) =>
                    interests.length > 0 || "Pick at least one interest",
                })}
                type="checkbox"
                value={interest}
                className="sr-only"
              />
              {interest}
            </label>
          ))}
        </div>
        {errors.interests && (
          <p role="alert" className="mt-2 text-[12px] text-bp-error">
            {errors.interests.message}
          </p>
        )}
      </fieldset>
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
        hint={resume ? undefined : "Add a resume first."}
      />
      <ProfileSwitch
        {...register("openToChats")}
        label="Open to coffee chats"
      />
      <BluePrintButton type="submit">Save changes</BluePrintButton>
    </form>
  );
}
