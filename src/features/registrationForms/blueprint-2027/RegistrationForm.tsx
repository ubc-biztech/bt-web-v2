import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchBackend } from "@/lib/db";
import { normalizePhoneNumber } from "@/lib/profileContact";
import {
  RESUME_ACCEPT,
  RESUME_MAX_BYTES,
  saveProfileResume,
  stageProfileResume,
  type ResumeUpload,
} from "@/lib/profileResume";
import { useUserProfile } from "@/queries/userProfile";
import type { User } from "@/types";
import type { RegistrationFormProps } from "../types";
import { FACULTIES, YEAR_LEVELS } from "./demographics";
import {
  attendeeDefaults,
  blueprintAttendeeRegistrationSchema,
  buildBlueprintProfilePayload,
  buildRegistrationPayload,
  type BlueprintAttendeeProfile,
  type BlueprintAttendeeRegistrationValues,
} from "./attendee";
import { AREAS_OF_EXPERTISE, DIETARY_OPTIONS, PRONOUNS } from "./Definition";
import {
  PhoneNumberField,
  type PhoneDraft,
} from "./components/PhoneNumberField";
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
      field:
        | "email"
        | "firstName"
        | "lastName"
        | "major"
        | "execReferral"
        | "phoneNumber";
      type?: "text" | "email" | "tel";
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
  | { kind: "checkbox"; field: "allowSmsNotifications" }
);

const RESUME_OPT_OUT = "Skip resume for this registration";
const SMS_OPT_IN = "Allow SMS notifications";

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
    kind: "input",
    group: "personal",
    field: "phoneNumber",
    label: "Phone number",
    description: "Choose your country code and enter your phone number.",
    required: true,
    type: "tel",
    autoComplete: "tel",
  },
  {
    kind: "checkbox",
    group: "personal",
    field: "allowSmsNotifications",
    label: "SMS notifications",
    description: "Choose whether BizTech can text you event updates.",
    required: false,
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
      "Upload a PDF up to 3 MB, use your saved resume, or skip. Uploads save to your BizTech profile immediately. Your profile visibility setting controls who can view the file.",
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
  profile?: BlueprintAttendeeProfile;
  hasProfile?: boolean;
  submitting?: boolean;
  onUpload?: (file: File) => Promise<string>;
  onSubmit?: (
    values: BlueprintAttendeeRegistrationValues,
  ) => Promise<"redirecting">;
};

function AttendeeFields({
  user,
  profile,
  hasProfile = true,
  submitting,
  onUpload,
  onSubmit,
}: AttendeeFieldsProps) {
  const questions = useMemo(
    () =>
      hasProfile
        ? ATTENDEE_QUESTIONS
        : ATTENDEE_QUESTIONS.map((question) =>
            question.field === "resume"
              ? {
                  ...question,
                  description: "Upload a PDF up to 3 MB, or skip this step.",
                }
              : question,
          ),
    [hasProfile],
  );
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
  const [phoneDraft, setPhoneDraft] = useState<PhoneDraft>();
  const [uploading, setUploading] = useState(false);
  const [uploadedName, setUploadedName] = useState<string>();
  const uploadPending = useRef(false);
  const savedResumeName =
    uploadedName ??
    profile?.resume?.fileName ??
    (profile?.resumeURL ? "Existing profile resume" : undefined);

  useEffect(() => {
    for (const field of [
      "year",
      "faculty",
      "major",
      "dietaryRestrictions",
      "otherDietaryRestrictions",
      "phoneNumber",
      "allowSmsNotifications",
    ] as const) {
      register(field);
      const value = defaults[field];
      if (value !== undefined && !getFieldState(field).isDirty) {
        resetField(field, { defaultValue: value });
      }
    }
  }, [defaults, register, getFieldState, resetField]);

  async function uploadResume(file: File) {
    if (uploadPending.current) return;
    form.clearErrors("resume");
    if (
      !/\.pdf$/i.test(file.name) ||
      (file.type && file.type !== "application/pdf")
    ) {
      form.setError("resume", { message: "Choose a PDF file." });
      return;
    }
    if (!file.size || file.size > RESUME_MAX_BYTES) {
      form.setError("resume", { message: "Choose a PDF file up to 3 MB." });
      return;
    }

    uploadPending.current = true;
    setUploading(true);
    try {
      const fileName = onUpload ? await onUpload(file) : file.name;
      setUploadedName(fileName);
      setValue("resume", fileName, { shouldDirty: true, shouldValidate: true });
    } catch (error) {
      const message =
        error &&
        typeof error === "object" &&
        "message" in error &&
        typeof error.message === "string"
          ? error.message
          : "Unable to save your resume. Please try again.";
      form.setError("resume", { message });
    } finally {
      uploadPending.current = false;
      setUploading(false);
    }
  }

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
      if (question.field === "phoneNumber") {
        return (
          <PhoneNumberField
            {...inputProps}
            value={values.phoneNumber}
            draft={phoneDraft}
            onEdit={(draft) => {
              setPhoneDraft(draft);
              setValue("phoneNumber", draft.value, {
                shouldDirty: true,
                shouldValidate: form.formState.isSubmitted || common.invalid,
              });
              if (
                normalizePhoneNumber(draft.value) !==
                normalizePhoneNumber(values.phoneNumber)
              ) {
                setValue("allowSmsNotifications", false, { shouldDirty: true });
              }
            }}
          />
        );
      }
      return (
        <Input
          {...inputProps}
          {...register(question.field)}
          type={question.type ?? "text"}
          placeholder=" "
          autoComplete={question.autoComplete}
          readOnly={question.readOnly}
        />
      );
    }
    const choiceProps = { ...common, form: formId };
    if (question.kind === "checkbox") {
      return (
        <ChoiceField
          {...choiceProps}
          multiple
          options={[SMS_OPT_IN]}
          value={values.allowSmsNotifications ? [SMS_OPT_IN] : []}
          onChange={(selected) =>
            setValue("allowSmsNotifications", selected.length > 0, {
              shouldDirty: true,
            })
          }
        />
      );
    }
    if (question.kind === "upload") {
      return (
        <div className={styles.headshot}>
          <FileUploadField
            {...choiceProps}
            dropzone
            accept={RESUME_ACCEPT}
            displayName={values.resume || undefined}
            disabled={uploading || values.keepResumePrivate}
            onChange={(file) => void uploadResume(file)}
          />
          {uploading && (
            <p role="status">
              {hasProfile
                ? "Saving resume to your profile…"
                : "Uploading resume…"}
            </p>
          )}
          {savedResumeName && !values.resume && (
            <Button
              type="button"
              variant="outline"
              className={styles.secondaryButton}
              disabled={uploading || values.keepResumePrivate}
              onClick={() =>
                setValue("resume", savedResumeName, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            >
              {hasProfile ? "Use saved resume" : "Use uploaded resume"}
            </Button>
          )}
          {values.resume && (
            <p role="status">
              {!onUpload
                ? "Resume selected for preview."
                : hasProfile
                  ? "Saved to your BizTech profile."
                  : "Resume uploaded for this registration."}
            </p>
          )}
          <ChoiceField
            {...choiceProps}
            id={`${common.id}-sharing`}
            required={false}
            invalid={false}
            disabled={uploading}
            multiple
            options={[RESUME_OPT_OUT]}
            value={values.keepResumePrivate ? [RESUME_OPT_OUT] : []}
            onChange={(selected) => {
              setValue("keepResumePrivate", selected.length > 0, {
                shouldDirty: true,
              });
              if (selected.length)
                setValue("resume", "", { shouldValidate: true });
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
        ? "Skipped for this registration"
        : values.resume || "Not provided";
    }
    if (field === "allowSmsNotifications") {
      return values.allowSmsNotifications ? "Yes" : "No";
    }
    return values[field] || "Not provided";
  }

  return (
    <RegistrationLayout
      variant="attendee"
      form={form}
      groups={ATTENDEE_GROUPS}
      questions={questions}
      welcomeBody="Register to attend BluePrint Tech Week. If you have any trouble filling out the form, please reach out to us at"
      isRequired={(question) =>
        question.field === "resume"
          ? !values.keepResumePrivate
          : question.required
      }
      formLabel="BluePrint attendee registration"
      email={values.email}
      renderControl={control}
      answer={answer}
      submitting={submitting || uploading}
      busyLabel={
        uploading
          ? hasProfile
            ? "Saving resume…"
            : "Uploading resume…"
          : undefined
      }
      onSubmit={onSubmit}
    />
  );
}

export function BluePrintRegistrationPreview() {
  return <AttendeeFields user={{ id: "attendee@example.com" }} />;
}

export function BluePrintRegistrationForm({
  user,
  submitting,
  onSubmit,
}: RegistrationFormProps) {
  const { data: profile, isLoading, error, refetch } = useUserProfile();
  const queryClient = useQueryClient();
  const stagedResumeRef = useRef<ResumeUpload>();
  const profileCreatedRef = useRef(false);

  if (isLoading) {
    return <p className="mx-auto p-8 text-center">Loading registration…</p>;
  }

  const isMissingProfile =
    !profile &&
    !!error &&
    typeof error === "object" &&
    "status" in error &&
    error.status === 404;

  if (!profile && !isMissingProfile) {
    return (
      <div className="mx-auto max-w-xl space-y-4 p-8 text-center">
        <p role="alert">We couldn’t load your BizTech profile.</p>
        <Button type="button" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const hasProfile = !!profile;

  async function upload(file: File) {
    if (hasProfile || profileCreatedRef.current) {
      const { resume } = await saveProfileResume(file);
      void queryClient.invalidateQueries({ queryKey: ["userProfile"] });
      return resume.fileName;
    }
    const staged = await stageProfileResume(file);
    stagedResumeRef.current = staged;
    return staged.fileName;
  }

  async function submit(
    values: BlueprintAttendeeRegistrationValues,
  ): Promise<"redirecting"> {
    if (!hasProfile && !profileCreatedRef.current) {
      if (
        !values.keepResumePrivate &&
        values.resume &&
        !stagedResumeRef.current
      ) {
        throw new Error("Please re-upload your resume before submitting.");
      }
      try {
        await fetchBackend({
          endpoint: "/profiles",
          method: "POST",
          data: buildBlueprintProfilePayload(
            values,
            user,
            stagedResumeRef.current,
          ),
        });
      } catch (profileError) {
        const isConflict =
          profileError &&
          typeof profileError === "object" &&
          "status" in profileError &&
          profileError.status === 409;
        if (!isConflict) throw profileError;
        if (
          !values.keepResumePrivate &&
          values.resume &&
          stagedResumeRef.current
        ) {
          await fetchBackend({
            endpoint: "/profiles/user/resume",
            method: "POST",
            data: stagedResumeRef.current,
          });
        }
      }
      profileCreatedRef.current = true;
    }

    const payload = buildRegistrationPayload(values, user.studentId);
    if (!(await onSubmit(payload))) {
      throw new Error("Unable to submit registration. Please try again.");
    }
    void queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    return "redirecting";
  }

  return (
    <AttendeeFields
      key={user.email || user.id}
      user={user}
      profile={profile}
      hasProfile={hasProfile}
      submitting={submitting}
      onUpload={upload}
      onSubmit={submit}
    />
  );
}
