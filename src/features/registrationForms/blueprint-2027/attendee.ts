import { z } from "zod";
import type { User } from "@/types";
import type { UserProfile } from "@/queries/userProfile";
import type { RegistrationPayload } from "@/lib/registrationStrategy/registrationStrategy";
import {
  isPhoneNumber,
  normalizePhoneNumber,
  PHONE_NUMBER_ERROR,
} from "@/lib/profileContact";
import { FACULTIES, YEAR_LEVELS } from "./demographics";
import type { ResumeUpload } from "@/lib/profileResume";
import {
  AREAS_OF_EXPERTISE,
  DIETARY_OPTIONS,
  PRONOUNS,
  interestsQuestion,
  referralQuestion,
  resumeQuestion,
  resumeConsentQuestion,
} from "./Definition";

export const blueprintAttendeeRegistrationSchema = z
  .object({
    email: z.string().email("Enter a valid email address."),
    phoneNumber: z
      .string()
      .transform(normalizePhoneNumber)
      .refine(isPhoneNumber, PHONE_NUMBER_ERROR),
    allowSmsNotifications: z.boolean(),
    firstName: z.string().trim().min(1, "Enter your first name."),
    lastName: z.string().trim().min(1, "Enter your last name."),
    pronouns: z.enum(PRONOUNS, { required_error: "Select your pronouns." }),
    otherPronoun: z.string().trim(),
    year: z.string().refine((value) => Object.hasOwn(YEAR_LEVELS, value), {
      message: "Select your year level.",
    }),
    faculty: z.string().refine((value) => Object.hasOwn(FACULTIES, value), {
      message: "Select your faculty.",
    }),
    major: z.string().trim().min(1, "Enter your major or specialization."),
    dietaryRestrictions: z.enum(DIETARY_OPTIONS).optional(),
    otherDietaryRestrictions: z.string().trim(),
    interests: z
      .array(z.enum(AREAS_OF_EXPERTISE))
      .min(1, "Select at least one area of interest."),
    otherInterest: z.string().trim(),
    resume: z.string().trim(),
    keepResumePrivate: z.boolean(),
    execReferral: z.string().trim(),
  })
  .superRefine((values, validation) => {
    if (!values.keepResumePrivate && !values.resume) {
      validation.addIssue({
        code: "custom",
        path: ["resume"],
        message: "Upload a PDF, use your saved resume, or skip this step.",
      });
    }
    if (
      values.dietaryRestrictions === "Other" &&
      !values.otherDietaryRestrictions
    ) {
      validation.addIssue({
        code: "custom",
        path: ["dietaryRestrictions"],
        message: "Enter your dietary restrictions.",
      });
    }
    if (values.interests.includes("Other") && !values.otherInterest) {
      validation.addIssue({
        code: "custom",
        path: ["interests"],
        message: "Enter your other area of interest.",
      });
    }
  });

export type BlueprintAttendeeRegistrationValues = z.infer<
  typeof blueprintAttendeeRegistrationSchema
>;

export type BlueprintAttendeeProfile = Pick<
  UserProfile,
  | "year"
  | "major"
  | "phoneNumber"
  | "allowSmsNotifications"
  | "resume"
  | "resumeURL"
>;

const normalizeOption = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9+]/g, "");

function registrationYear(savedYear?: string | number): string {
  const value = normalizeOption(String(savedYear ?? ""));
  const year = value.match(
    /^(?:year)?([1-5])(?:st|nd|rd|th)?[+]?(?:year)?$/,
  )?.[1];
  if (year) return year === "5" ? "year5+" : `year${year}`;
  return value === "notapplicable" || value === "na" || value === "other"
    ? "notApplicable"
    : "";
}

export function attendeeDefaults(
  user: User,
  profile?: BlueprintAttendeeProfile,
): Partial<BlueprintAttendeeRegistrationValues> {
  const faculty = normalizeOption(user.faculty ?? "");
  const facultyOption = Object.entries(FACULTIES).find(
    ([value, label]) =>
      normalizeOption(value) === faculty || normalizeOption(label) === faculty,
  )?.[0];
  const diet = user.diet?.trim() ?? "";
  const dietOption = DIETARY_OPTIONS.find(
    (option) => normalizeOption(option) === normalizeOption(diet),
  );

  return {
    email: user.email || user.id,
    phoneNumber: profile?.phoneNumber ?? "",
    allowSmsNotifications: profile?.allowSmsNotifications ?? false,
    firstName: user.fname ?? "",
    lastName: user.lname ?? "",
    otherPronoun: "",
    year: registrationYear(profile?.year) || registrationYear(user.year),
    faculty: facultyOption ?? (faculty ? "other" : ""),
    major: profile?.major?.trim() || user.major || "",
    dietaryRestrictions: dietOption ?? (diet ? "Other" : undefined),
    otherDietaryRestrictions: dietOption ? "" : diet.replace(/^other:\s*/i, ""),
    interests: [],
    otherInterest: "",
    resume: "",
    keepResumePrivate: false,
    execReferral: "",
  };
}

const PROFILE_YEAR_LEVELS: Record<string, string> = {
  year1: "1st Year",
  year2: "2nd Year",
  year3: "3rd Year",
  year4: "4th Year",
  "year5+": "5+ Year",
  notApplicable: "Other",
};

export function buildBlueprintProfilePayload(
  values: BlueprintAttendeeRegistrationValues,
  user: User,
  resumeUpload?: ResumeUpload,
) {
  const pronouns =
    values.pronouns === "Other"
      ? values.otherPronoun || values.pronouns
      : values.pronouns;
  const dietaryRestrictions =
    values.dietaryRestrictions === "Other"
      ? values.otherDietaryRestrictions || "Other"
      : (values.dietaryRestrictions ?? "None");
  const levelOfStudy = PROFILE_YEAR_LEVELS[values.year] ?? "Other";
  const faculty =
    FACULTIES[values.faculty as keyof typeof FACULTIES] ?? "Other";

  return {
    email: values.email,
    firstName: values.firstName,
    lastName: values.lastName,
    studentNumber: user.studentId === undefined ? "" : String(user.studentId),
    education: user.education || "NA",
    pronouns,
    pronounsOther: "",
    linkedIn: "",
    levelOfStudy,
    levelOfStudyOther: levelOfStudy === "Other" ? "Not Applicable" : "",
    faculty,
    major: values.major,
    internationalStudent:
      typeof user.international === "boolean"
        ? user.international
          ? "Yes"
          : "No"
        : "No",
    previousMember:
      typeof user.prevMember === "boolean"
        ? user.prevMember
          ? "Yes"
          : "No"
        : "No",
    dietaryRestrictions,
    dietaryRestrictionsOther: "",
    referral:
      user.referral || (values.execReferral ? "Word of Mouth" : "Other"),
    topics: values.interests.map((interest) =>
      interest === "Other" ? values.otherInterest : interest,
    ),
    phoneNumber: normalizePhoneNumber(values.phoneNumber),
    allowSmsNotifications: values.allowSmsNotifications,
    ...(!values.keepResumePrivate &&
      values.resume &&
      resumeUpload && { resumeUpload }),
  };
}

export function buildRegistrationPayload(
  values: BlueprintAttendeeRegistrationValues,
  studentId: User["studentId"],
): RegistrationPayload {
  return {
    email: values.email,
    fname: values.firstName,
    studentId,
    blueprintContact: {
      phoneNumber: values.phoneNumber,
      allowSmsNotifications: values.allowSmsNotifications,
    },
    basicInformation: {
      fname: values.firstName,
      lname: values.lastName,
      gender:
        values.pronouns === "Other"
          ? values.otherPronoun || values.pronouns
          : values.pronouns,
      year: values.year,
      faculty: values.faculty,
      major: values.major,
      diet:
        values.dietaryRestrictions === "Other"
          ? `Other: ${values.otherDietaryRestrictions}`
          : (values.dietaryRestrictions ?? ""),
    },
    dynamicResponses: {
      ...(!values.keepResumePrivate &&
        values.resume && { [resumeQuestion.questionId]: "Saved on profile" }),
      [interestsQuestion.questionId]: values.interests
        .map((interest) =>
          interest === "Other" ? values.otherInterest : interest,
        )
        .join(","),
      [resumeConsentQuestion.questionId]: values.keepResumePrivate
        ? "No"
        : "Yes",
      ...(values.execReferral && {
        [referralQuestion.questionId]: values.execReferral,
      }),
    },
  };
}
