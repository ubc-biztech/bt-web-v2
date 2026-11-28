import { useEffect, useMemo, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { uploadRegistrationFile } from "@/lib/registrationUpload";
import { useUserProfile, type UserProfile } from "@/queries/userProfile";
import type { User } from "@/types";
import type { RegistrationFormProps } from "../types";
import { FACULTIES, YEAR_LEVELS } from "./demographics";
import {
  attendeeDefaults,
  blueprintAttendeeRegistrationSchema,
  buildRegistrationPayload,
  type BlueprintAttendeeRegistrationValues,
} from "./attendee";
import { AREAS_OF_EXPERTISE, DIETARY_OPTIONS, PRONOUNS } from "./Definition";
import { ChoiceField } from "./components/ChoiceField";
import { FileUploadField } from "./components/FileUploadField";
import type { QuestionControlProps } from "./components/QuestionField";
import { RegistrationLayout } from "./RegistrationLayout";
import styles from "./RegistrationLayout.module.css";

const ATTENDEE_GROUPS = [
  {
    id: "personal",
    label: "Personal details",
    description: "Let us know who you are and how to reach you.",
  },
  {
    id: "demographic",
    label: "Demographic details",
    description: "Tell us a bit about what you study.",
  },
  {
    id: "logistics",
    label: "Event logistics",
    description: "A few details to help us prepare for your visit.",
  },
] as const;

type AttendeeQuestion = {
  group: (typeof ATTENDEE_GROUPS)[number]["id"];
  label: string;
  required: boolean;
  description?: string;
} & (
  | {
      kind: "input";
      field: "email" | "firstName" | "lastName" | "major" | "execReferral";
      type?: "text" | "email" | "url";
      autoComplete?: string;
      readOnly?: boolean;
    }
  | {
      kind: "demographic";
      field: "year" | "faculty";
      options: Record<string, string>;
    }
  | {
      kind: "choice";
      field: "pronouns" | "dietaryRestrictions" | "interests";
    }
  | { kind: "upload"; field: "resume" }
);

const RESUME_OPT_OUT = "Skip resume upload";

const ATTENDEE_QUESTIONS = [
  {
    kind: "input",
    group: "personal",
    field: "firstName",
    label: "First name",
    required: true,
    autoComplete: "given-name",
  },
  {
    kind: "input",
    group: "personal",
    field: "lastName",
    label: "Last name",
    required: true,
    autoComplete: "family-name",
  },
  {
    kind: "input",
    group: "personal",
    field: "email",
    label: "Email",
    required: true,
    type: "email",
    autoComplete: "email",
    readOnly: true,
  },
  {
    kind: "choice",
    group: "personal",
    field: "pronouns",
    label: "What are your pronouns?",
    required: true,
  },
  {
    kind: "demographic",
    group: "demographic",
    field: "year",
    label: "Year level",
    required: true,
    options: YEAR_LEVELS,
  },
  {
    kind: "demographic",
    group: "demographic",
    field: "faculty",
    label: "Faculty",
    required: true,
    options: FACULTIES,
  },
  {
    kind: "input",
    group: "demographic",
    field: "major",
    label: "Major / Specialization",
    required: true,
  },
  {
    kind: "choice",
    group: "logistics",
    field: "dietaryRestrictions",
    label: "Do you have any dietary restrictions?",
    required: false,
  },
  {
    kind: "choice",
    group: "logistics",
    field: "interests",
    label: "What are your areas of interest?",
    required: true,
    description: "Select all that apply.",
  },
  {
    kind: "upload",
    group: "logistics",
    field: "resume",
    label: "Resume",
    required: true,
    description:
      "Upload a PDF up to 3 MB to share with BluePrint organizers and recruiters, or skip this upload.",
  },
  {
    kind: "input",
    group: "logistics",
    field: "execReferral",
    label: "Which BizTech exec referred you?",
    required: false,
  },
] as const satisfies readonly AttendeeQuestion[];

type AttendeeFieldsProps = {
  user: User;
  profile?: Pick<UserProfile, "year" | "major">;
  submitting?: boolean;
  onSubmit?: (
    values: BlueprintAttendeeRegistrationValues,
  ) => Promise<"redirecting">;
};

function AttendeeFields({
  user,
  profile,
  submitting,
  onSubmit,
}: AttendeeFieldsProps) {
  const defaults = useMemo(
    () => attendeeDefaults(user, profile),
    [user, profile],
  );
  const form = useForm<BlueprintAttendeeRegistrationValues>({
    resolver: zodResolver(blueprintAttendeeRegistrationSchema),
    defaultValues: defaults,
    shouldFocusError: false,
  });
  const { register, watch, setValue, resetField, getFieldState } = form;
  const values = watch();

  useEffect(() => {
    for (const field of [
      "year",
      "faculty",
      "major",
      "dietaryRestrictions",
      "otherDietaryRestrictions",
    ] as const) {
      register(field);
      const value = defaults[field];
      if (value !== undefined && !getFieldState(field).isDirty) {
        resetField(field, { defaultValue: value });
      }
    }
  }, [defaults, register, getFieldState, resetField]);

  function control(
    question: AttendeeQuestion,
    common: QuestionControlProps,
    formId: string,
  ) {
    const inputProps = {
      id: common.id,
      form: formId,
      required: common.required,
      "aria-required": common.required,
      "aria-labelledby": common.labelledBy,
      "aria-describedby": common.describedBy,
      "aria-invalid": common.invalid,
      className: styles.textInput,
    };
    if (question.kind === "input") {
      return (
        <Input
          {...inputProps}
          {...register(question.field)}
          type={question.type ?? "text"}
          autoComplete={question.autoComplete}
          readOnly={question.readOnly}
        />
      );
    }
    const choiceProps = { ...common, form: formId };
    if (question.kind === "upload") {
      return (
        <div className={styles.headshot}>
          {!values.keepResumePrivate && (
            <FileUploadField
              {...choiceProps}
              dropzone
              accept=".pdf,application/pdf"
              value={values.resume}
              onChange={(file) =>
                setValue("resume", file, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
          )}
          <ChoiceField
            {...choiceProps}
            id={`${common.id}-sharing`}
            required={false}
            invalid={false}
            multiple
            options={[RESUME_OPT_OUT]}
            value={values.keepResumePrivate ? [RESUME_OPT_OUT] : []}
            onChange={(selected) => {
              setValue("keepResumePrivate", selected.length > 0, {
                shouldDirty: true,
              });
              if (selected.length)
                setValue("resume", undefined, { shouldValidate: true });
            }}
          />
        </div>
      );
    }
    if (question.kind === "demographic") {
      const { field, options } = question;
      return (
        <ChoiceField
          {...choiceProps}
          columns={2}
          options={Object.keys(options)}
          labels={options}
          value={values[field]}
          onChange={(value) =>
            setValue(field, value, { shouldDirty: true, shouldValidate: true })
          }
        />
      );
    }

    switch (question.field) {
      case "pronouns":
        return (
          <ChoiceField
            {...choiceProps}
            columns={2}
            options={PRONOUNS}
            value={values.pronouns}
            onChange={(value) =>
              setValue("pronouns", value, { shouldValidate: true })
            }
            other={{
              value: values.otherPronoun,
              onChange: (value) => setValue("otherPronoun", value),
            }}
          />
        );
      case "dietaryRestrictions":
        return (
          <ChoiceField
            {...choiceProps}
            columns={3}
            options={DIETARY_OPTIONS}
            value={values.dietaryRestrictions}
            onChange={(value) =>
              setValue("dietaryRestrictions", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            other={{
              value: values.otherDietaryRestrictions,
              onChange: (value) =>
                setValue("otherDietaryRestrictions", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                }),
            }}
          />
        );
      case "interests":
        return (
          <ChoiceField
            {...choiceProps}
            multiple
            columns={3}
            options={AREAS_OF_EXPERTISE}
            value={values.interests}
            onChange={(value) =>
              setValue("interests", value, { shouldValidate: true })
            }
            other={{
              value: values.otherInterest,
              onChange: (value) =>
                setValue("otherInterest", value, { shouldValidate: true }),
            }}
          />
        );
    }
  }

  function answer(field: AttendeeQuestion["field"]) {
    if (field === "year" || field === "faculty") {
      const options: Record<string, string> =
        field === "year" ? YEAR_LEVELS : FACULTIES;
      return options[values[field]] || "Not provided";
    }
    if (field === "pronouns" && values.pronouns === "Other") {
      return values.otherPronoun || "Other";
    }
    if (
      field === "dietaryRestrictions" &&
      values.dietaryRestrictions === "Other"
    ) {
      return values.otherDietaryRestrictions;
    }
    if (field === "interests") {
      return (
        values.interests
          .map((interest) =>
            interest === "Other" ? values.otherInterest : interest,
          )
          .join(", ") || "Not provided"
      );
    }
    if (field === "resume") {
      return values.keepResumePrivate
        ? "Upload skipped"
        : values.resume?.name || "Not provided";
    }
    return values[field] || "Not provided";
  }

  return (
    <RegistrationLayout
      form={form}
      groups={ATTENDEE_GROUPS}
      questions={ATTENDEE_QUESTIONS}
      title="BluePrint Tech Week 2027 Registration"
      welcomeBody="Register to attend BluePrint Tech Week 2027. If you have any trouble filling out the form, please reach out to us at"
      isRequired={(question) =>
        question.field === "resume"
          ? !values.keepResumePrivate
          : question.required
      }
      formLabel="BluePrint attendee registration"
      email={values.email}
      renderControl={control}
      answer={answer}
      submitting={submitting}
      onSubmit={onSubmit}
    />
  );
}

export function BluePrintRegistrationPreview() {
  return <AttendeeFields user={{ id: "attendee@example.com" }} />;
}

export function BluePrintRegistrationForm({
  event,
  user,
  submitting,
  onSubmit,
}: RegistrationFormProps) {
  const { data: profile } = useUserProfile();
  const uploaded = useRef<{ file: File; url: string }>();

  async function submit(
    values: BlueprintAttendeeRegistrationValues,
  ): Promise<"redirecting"> {
    let resumeUrl: string | undefined;
    if (!values.keepResumePrivate && values.resume) {
      if (uploaded.current?.file !== values.resume) {
        const url = await uploadRegistrationFile(values.resume, event.id);
        uploaded.current = { file: values.resume, url };
      }
      resumeUrl = uploaded.current.url;
    }
    const payload = buildRegistrationPayload(values, user.studentId, resumeUrl);
    if (!(await onSubmit(payload))) {
      throw new Error("Unable to submit registration. Please try again.");
    }
    return "redirecting";
  }

  return (
    <AttendeeFields
      key={user.email || user.id}
      user={user}
      profile={profile}
      submitting={submitting}
      onSubmit={submit}
    />
  );
}
