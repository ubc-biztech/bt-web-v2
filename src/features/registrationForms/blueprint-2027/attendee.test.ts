import assert from "node:assert/strict";
import test from "node:test";
import {
  buildRegistrationPayload,
  type BlueprintAttendeeRegistrationValues,
} from "./attendee";
import {
  interestsQuestion,
  referralQuestion,
  resumeConsentQuestion,
  resumeQuestion,
} from "./Definition";

const baseValues: BlueprintAttendeeRegistrationValues = {
  email: "attendee@example.com",
  phoneNumber: "+16045550199",
  allowSmsNotifications: true,
  firstName: "Jane",
  lastName: "Doe",
  pronouns: "She/Her",
  otherPronoun: "",
  year: "year3",
  faculty: "science",
  major: "Computer Science",
  dietaryRestrictions: "None",
  otherDietaryRestrictions: "",
  interests: ["Software Engineering", "Product Management"],
  otherInterest: "",
  resume: "jane-resume.pdf",
  keepResumePrivate: false,
  execReferral: "Kevin",
};

test("buildRegistrationPayload sends blueprintContact and Saved on profile resume marker", () => {
  const payload = buildRegistrationPayload(baseValues, 12345678);

  assert.deepEqual(payload.blueprintContact, {
    phoneNumber: "+16045550199",
    allowSmsNotifications: true,
  });
  assert.deepEqual(payload.dynamicResponses, {
    [resumeQuestion.questionId]: "Saved on profile",
    [interestsQuestion.questionId]: "Software Engineering,Product Management",
    [resumeConsentQuestion.questionId]: "Yes",
    [referralQuestion.questionId]: "Kevin",
  });
});

test("buildRegistrationPayload carries a staged resume for attendees without a profile", () => {
  const resumeUpload = { id: "upload-123", fileName: "jane-resume.pdf" };
  const payload = buildRegistrationPayload(baseValues, undefined, resumeUpload);

  assert.deepEqual(payload.resumeUpload, resumeUpload);
  assert.equal(payload.basicInformation.lname, "Doe");
  assert.equal(
    payload.dynamicResponses?.[resumeConsentQuestion.questionId],
    "Yes",
  );
});

test("buildRegistrationPayload drops the staged resume when it is kept private", () => {
  const payload = buildRegistrationPayload(
    { ...baseValues, resume: "", keepResumePrivate: true },
    undefined,
    { id: "stale-upload", fileName: "stale.pdf" },
  );

  assert.equal("resumeUpload" in payload, false);
  assert.equal(
    payload.dynamicResponses?.[resumeConsentQuestion.questionId],
    "No",
  );
  assert.equal(
    resumeQuestion.questionId in (payload.dynamicResponses ?? {}),
    false,
  );
});
