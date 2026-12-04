import assert from "node:assert/strict";
import test from "node:test";
import {
  buildBlueprintProfilePayload,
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

test("buildBlueprintProfilePayload maps Blueprint fields and staged resume into POST /profiles body", () => {
  const resumeUpload = { id: "upload-123", fileName: "jane-resume.pdf" };
  const payload = buildBlueprintProfilePayload(
    baseValues,
    { id: "attendee@example.com" },
    resumeUpload,
  );

  assert.deepEqual(payload, {
    email: "attendee@example.com",
    firstName: "Jane",
    lastName: "Doe",
    studentNumber: "",
    education: "NA",
    pronouns: "She/Her",
    pronounsOther: "",
    linkedIn: "",
    levelOfStudy: "3rd Year",
    levelOfStudyOther: "",
    faculty: "Science",
    major: "Computer Science",
    internationalStudent: "No",
    previousMember: "No",
    dietaryRestrictions: "None",
    dietaryRestrictionsOther: "",
    referral: "Word of Mouth",
    topics: ["Software Engineering", "Product Management"],
    phoneNumber: "+16045550199",
    allowSmsNotifications: true,
    resumeUpload,
  });
});

test("buildBlueprintProfilePayload omits resumeUpload when resume is skipped and maps Other/Not Applicable values", () => {
  const payload = buildBlueprintProfilePayload(
    {
      ...baseValues,
      pronouns: "Other",
      otherPronoun: "Xe/Xem",
      year: "notApplicable",
      faculty: "landFoodSystems",
      dietaryRestrictions: "Other",
      otherDietaryRestrictions: "Nut allergy",
      interests: ["Other"],
      otherInterest: "Robotics",
      resume: "",
      keepResumePrivate: true,
      execReferral: "",
    },
    {
      id: "attendee@example.com",
      studentId: 87654321,
      education: "UBC",
      international: true,
      prevMember: true,
      referral: "Instagram",
    },
    { id: "stale-upload", fileName: "stale.pdf" },
  );

  assert.equal("resumeUpload" in payload, false);
  assert.equal(payload.studentNumber, "87654321");
  assert.equal(payload.education, "UBC");
  assert.equal(payload.pronouns, "Xe/Xem");
  assert.equal(payload.levelOfStudy, "Other");
  assert.equal(payload.levelOfStudyOther, "Not Applicable");
  assert.equal(payload.faculty, "Land and Food Systems");
  assert.equal(payload.dietaryRestrictions, "Nut allergy");
  assert.equal(payload.internationalStudent, "Yes");
  assert.equal(payload.previousMember, "Yes");
  assert.equal(payload.referral, "Instagram");
  assert.deepEqual(payload.topics, ["Robotics"]);
});
