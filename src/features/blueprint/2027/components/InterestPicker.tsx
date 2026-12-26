import type { UseFormReturn } from "react-hook-form";
import { AREAS_OF_EXPERTISE } from "@/features/registrationForms/blueprint-2027/Definition";
import type { Profile } from "../data/profile";

export default function InterestPicker({
  label,
  form: {
    register,
    formState: { errors },
  },
}: {
  label: string;
  form: UseFormReturn<Profile>;
}) {
  return (
    <fieldset>
      <legend className="text-xs font-medium">
        {label}
        <span className="text-bp-accent"> *</span>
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
  );
}
