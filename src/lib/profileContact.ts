import { z } from "zod";

export const PHONE_NUMBER_ERROR =
  "Enter a phone number with its country code, such as +1 604 555 0123.";

export function normalizePhoneNumber(value: string) {
  return value.trim().replace(/[\s().-]/g, "");
}

export function isPhoneNumber(value: string) {
  return /^\+[1-9]\d{7,14}$/.test(normalizePhoneNumber(value));
}

export const optionalPhoneNumberSchema = z
  .string()
  .trim()
  .refine((value) => !value || isPhoneNumber(value), PHONE_NUMBER_ERROR);

export function validateSmsPhone(
  values: { phoneNumber: string; allowSmsNotifications: boolean },
  context: z.RefinementCtx,
) {
  if (values.allowSmsNotifications && !values.phoneNumber) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["phoneNumber"],
      message: "Enter a phone number to enable SMS notifications.",
    });
  }
}
