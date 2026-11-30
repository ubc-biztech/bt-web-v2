import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { RegistrationQuestion } from "@/types";
import type { RegistrationFormProps } from "./types";
import { MISRegistrationForm } from "./mis-2026/RegistrationForm";
import { MIS_REGISTRATION_QUESTIONS } from "./mis-2026/Definition";
import { HelloHacksRegistrationForm } from "./hello-hacks-2026/RegistrationForm";
import { HELLO_HACKS_REGISTRATION_QUESTIONS } from "./hello-hacks-2026/Definition";
import {
  BluePrintRegistrationForm,
  BluePrintRegistrationPreview,
} from "./blueprint-2027/RegistrationForm";
import { BLUEPRINT_REGISTRATION_QUESTIONS } from "./blueprint-2027/Definition";

const DefaultRegistrationForm = dynamic(() =>
  import("@/components/Events/AttendeeEventRegistrationForm").then(
    ({ AttendeeEventRegistrationForm }) => AttendeeEventRegistrationForm,
  ),
);

export type RegistrationFormDefinition = {
  label: string;
  Component: ComponentType<RegistrationFormProps>;
  Preview?: ComponentType;
  fullWidth?: boolean;
  questions?: readonly RegistrationQuestion[];
};

export const REGISTRATION_FORMS = {
  default: {
    label: "Default registration form",
    Component: DefaultRegistrationForm,
  },

  "mis-night-2026": {
    label: "MIS 2026 registration form",
    Component: MISRegistrationForm,
    questions: MIS_REGISTRATION_QUESTIONS,
  },

  "hello-hacks-2026": {
    label: "HelloHacks 2026 registration form",
    Component: HelloHacksRegistrationForm,
    questions: HELLO_HACKS_REGISTRATION_QUESTIONS,
  },

  "blueprint-2027": {
    label: "BluePrint 2027 registration form",
    Component: BluePrintRegistrationForm,
    Preview: BluePrintRegistrationPreview,
    fullWidth: true,
    questions: BLUEPRINT_REGISTRATION_QUESTIONS,
  },
} as const satisfies Record<string, RegistrationFormDefinition>;

export type RegistrationFormKey = keyof typeof REGISTRATION_FORMS;

export const DEFAULT_REGISTRATION_FORM_KEY: RegistrationFormKey = "default";

export const REGISTRATION_FORM_OPTIONS = Object.entries(REGISTRATION_FORMS).map(
  ([value, definition]) => ({
    value,
    label: definition.label,
  }),
);

export function isRegistrationFormKey(
  value: string,
): value is RegistrationFormKey {
  return Object.prototype.hasOwnProperty.call(REGISTRATION_FORMS, value);
}

export function getRegistrationForm(
  key?: string,
): RegistrationFormDefinition | undefined {
  const resolvedKey = key ?? DEFAULT_REGISTRATION_FORM_KEY;

  return isRegistrationFormKey(resolvedKey)
    ? REGISTRATION_FORMS[resolvedKey]
    : undefined;
}
