import { useEffect, useRef, useState } from "react";
import { ChoiceField } from "./components/ChoiceField";
import { FileUploadField } from "./components/FileUploadField";
import type { QuestionControlProps } from "./components/QuestionField";
import { RegistrationLayout } from "./RegistrationLayout";
import { formatPartnerExpertise } from "./partner";
import styles from "./RegistrationLayout.module.css";
import { PARTNER_LINKEDIN_PREFIX, normalizePartnerLinkedin } from "./linkedin";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import {
  AREAS_OF_EXPERTISE,
  DIETARY_OPTIONS,
  PRONOUNS,
  blueprintPartnerRegistrationSchema,
  blueprintHeadshotSchema,
  type BluePrintPartnerRegistrationValues,
} from "./Definition";
import {
  PARTNER_GROUPS,
  PARTNER_QUESTIONS,
  PARTNER_WELCOME_BODY,
  type PartnerQuestion,
  type PartnerQuestionField,
} from "./partnerFlow";

const INDEPENDENT_PARTICIPATION = "I’m participating independently";

type Props =
  | { mode: "preview" }
  | {
      mode: "live";
      onSubmit: (values: BluePrintPartnerRegistrationValues) => Promise<void>;
    };

export function BluePrintPartnerRegistrationForm(props: Props) {
  const form = useForm<BluePrintPartnerRegistrationValues>({
    resolver: zodResolver(blueprintPartnerRegistrationSchema),
    defaultValues: {
      email: "",
      firstName: "",
      lastName: "",
      nametag: "",
      linkedin: PARTNER_LINKEDIN_PREFIX,
      companyName: "",
      participatingIndependently: false,
      role: "",
      otherPronoun: "",
      areasOfExpertise: [],
      otherExpertise: "",
      otherDietaryRestrictions: "",
      askMeAbout: "",
    },
    shouldFocusError: false,
  });
  const [imageUrl, setImageUrl] = useState<string>();
  const textarea = useRef<HTMLTextAreaElement | null>(null);
  const nametagCustomized = useRef(false);
  const values = form.watch();
  const headshot = values.headshot;

  useEffect(() => {
    form.register("headshot");
  }, [form]);

  useEffect(() => {
    if (nametagCustomized.current || form.getFieldState("nametag").isDirty)
      return;
    form.setValue(
      "nametag",
      [values.firstName, values.lastName].filter(Boolean).join(" "),
      { shouldDirty: false },
    );
  }, [form, values.firstName, values.lastName]);

  useEffect(() => {
    if (
      !(headshot instanceof File) ||
      !blueprintHeadshotSchema.safeParse(headshot).success
    ) {
      setImageUrl(undefined);
      return;
    }
    const url = URL.createObjectURL(headshot);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [headshot]);

  function resizeAskMeAbout(element: HTMLTextAreaElement) {
    element.style.height = "44px";
    if (element.value) element.style.height = `${element.scrollHeight + 1}px`;
  }

  useEffect(() => {
    if (textarea.current) resizeAskMeAbout(textarea.current);
  }, [values.askMeAbout]);

  function validateSection(group: string) {
    if (
      group !== "professional" ||
      form.getValues("participatingIndependently") ||
      form.getValues("companyName").trim()
    )
      return true;
    form.setError("companyName", {
      type: "required",
      message: "Organization name is required",
    });
    return false;
  }

  function control(
    question: PartnerQuestion,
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
    };
    const choiceProps = { ...common, form: formId };
    switch (question.kind) {
      case "input": {
        if (question.field === "linkedin") {
          return (
            <Input
              {...inputProps}
              {...form.register("linkedin")}
              type="text"
              value={values.linkedin}
              placeholder={question.placeholder ?? " "}
              onChange={(event) => {
                form.setValue("linkedin", event.target.value, {
                  shouldDirty: true,
                });
              }}
              onPaste={(event) => {
                const pasted = event.clipboardData.getData("text").trim();
                if (
                  !/^(?:https?:\/\/|(?:www\.)?linkedin\.com\/in\/)/i.test(
                    pasted,
                  )
                )
                  return;
                event.preventDefault();
                form.setValue("linkedin", normalizePartnerLinkedin(pasted), {
                  shouldDirty: true,
                });
              }}
              onBlur={(event) => {
                form.setValue(
                  "linkedin",
                  normalizePartnerLinkedin(event.target.value),
                  {
                    shouldDirty: true,
                    shouldTouch: true,
                    shouldValidate: true,
                  },
                );
              }}
              autoComplete={question.autoComplete}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className={styles.textInput}
            />
          );
        }
        if (question.field === "companyName") {
          return (
            <div className={styles.organization}>
              <Input
                {...inputProps}
                {...form.register("companyName")}
                required={!values.participatingIndependently}
                aria-required={!values.participatingIndependently}
                disabled={values.participatingIndependently}
                autoComplete={question.autoComplete}
                placeholder={question.placeholder ?? " "}
                className={styles.textInput}
              />
              <ChoiceField
                {...choiceProps}
                id={`${common.id}-independent`}
                required={false}
                invalid={false}
                multiple
                options={[INDEPENDENT_PARTICIPATION]}
                value={
                  values.participatingIndependently
                    ? [INDEPENDENT_PARTICIPATION]
                    : []
                }
                onChange={(selected) => {
                  const independent = selected.length > 0;
                  form.setValue("participatingIndependently", independent, {
                    shouldDirty: true,
                  });
                  if (independent) form.clearErrors("companyName");
                  else void form.trigger("companyName");
                }}
              />
            </div>
          );
        }
        const registration = form.register(question.field);
        return (
          <Input
            {...inputProps}
            {...registration}
            onChange={(event) => {
              if (question.field === "nametag")
                nametagCustomized.current = true;
              void registration.onChange(event);
            }}
            type={question.type}
            autoComplete={question.autoComplete}
            placeholder={question.placeholder ?? " "}
            autoCapitalize={question.type === "url" ? "none" : undefined}
            autoCorrect={question.type === "url" ? "off" : undefined}
            spellCheck={question.type === "url" ? false : undefined}
            className={styles.textInput}
          />
        );
      }
      case "textarea": {
        const registration = form.register(question.field);
        return (
          <textarea
            {...inputProps}
            {...registration}
            ref={(element) => {
              registration.ref(element);
              textarea.current = element;
              if (element) resizeAskMeAbout(element);
            }}
            placeholder={question.placeholder ?? " "}
            rows={1}
            className={`${styles.textInput} ${styles.textarea}`}
          />
        );
      }
      case "multiple-choice":
        return (
          <ChoiceField
            {...choiceProps}
            multiple
            columns={question.columns}
            options={AREAS_OF_EXPERTISE}
            value={values.areasOfExpertise}
            onChange={(value) =>
              form.setValue(question.field, value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            other={{
              value: values.otherExpertise ?? "",
              onChange: (value) =>
                form.setValue("otherExpertise", value, { shouldDirty: true }),
            }}
          />
        );
      case "upload":
        return (
          <div className={styles.headshot}>
            <ChoiceField
              {...choiceProps}
              multiple
              required={false}
              options={["Permission to use LinkedIn headshot"]}
              value={
                headshot === "linkedin-permission"
                  ? ["Permission to use LinkedIn headshot"]
                  : []
              }
              onChange={(selected) => {
                if (selected.length)
                  form.setValue("headshot", "linkedin-permission", {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                else form.resetField("headshot");
              }}
            />
            <div className={styles.orDivider}>
              <span>or</span>
            </div>
            <p className={styles.uploadLabel}>Upload your own</p>
            <FileUploadField
              {...choiceProps}
              dropzone
              id={`${common.id}-file`}
              required={false}
              disabled={headshot === "linkedin-permission"}
              accept={question.accept}
              value={headshot instanceof File ? headshot : undefined}
              onChange={(file) =>
                form.setValue(question.field, file, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Selected headshot"
                className={styles.headshotImage}
              />
            )}
          </div>
        );
      case "choice": {
        if (question.field === "pronouns")
          return (
            <ChoiceField
              {...choiceProps}
              columns={question.columns}
              options={PRONOUNS}
              value={values.pronouns}
              onChange={(value) =>
                form.setValue("pronouns", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              other={{
                value: values.otherPronoun ?? "",
                onChange: (value) =>
                  form.setValue("otherPronoun", value, { shouldDirty: true }),
              }}
            />
          );
        if (question.field === "dietaryRestrictions")
          return (
            <ChoiceField
              {...choiceProps}
              columns={question.columns}
              options={DIETARY_OPTIONS}
              value={values.dietaryRestrictions}
              onChange={(value) =>
                form.setValue("dietaryRestrictions", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              other={{
                value: values.otherDietaryRestrictions ?? "",
                onChange: (value) =>
                  form.setValue("otherDietaryRestrictions", value, {
                    shouldDirty: true,
                  }),
              }}
            />
          );
        const field = question.field;
        const yes = "Yes";
        return (
          <ChoiceField
            {...choiceProps}
            columns={question.columns}
            options={[yes, "No"]}
            value={
              values[field] === undefined
                ? undefined
                : values[field]
                  ? yes
                  : "No"
            }
            onChange={(value) =>
              form.setValue(field, value !== "No", {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
        );
      }
    }
  }

  function answer(field: PartnerQuestionField) {
    if (field === "companyName" && values.participatingIndependently)
      return "Participating independently";
    if (field === "headshot")
      return headshot === "linkedin-permission"
        ? "Permission to use LinkedIn headshot"
        : headshot?.name || "Not provided";
    if (field === "areasOfExpertise")
      return formatPartnerExpertise(values) || "Not provided";
    if (field === "pronouns" && values.pronouns === "Other")
      return values.otherPronoun || "Other";
    if (
      field === "dietaryRestrictions" &&
      values.dietaryRestrictions === "Other"
    )
      return values.otherDietaryRestrictions || "Other";
    const value = values[field];
    return typeof value === "boolean"
      ? value
        ? "Yes"
        : "No"
      : String(value || "Not provided");
  }

  return (
    <RegistrationLayout
      variant="partner"
      form={form}
      groups={PARTNER_GROUPS}
      questions={PARTNER_QUESTIONS}
      welcomeBody={PARTNER_WELCOME_BODY}
      formLabel="BluePrint partner registration"
      email={values.email}
      renderControl={control}
      answer={answer}
      isRequired={(question) =>
        question.required &&
        !(question.field === "companyName" && values.participatingIndependently)
      }
      validateSection={validateSection}
      onSubmit={props.mode === "live" ? props.onSubmit : undefined}
    />
  );
}
