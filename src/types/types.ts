import type { EventPageConfig } from "@/lib/eventPageConfig";
import type { SubCheckIn } from "@/types";

export type BiztechEvent = {
  id: string;
  year: number;
  capac: number;
  createdAt: number;
  description: string;
  elocation: string;
  ename: string;
  startDate: string;
  endDate: string;
  imageUrl: string;
  updatedAt: number;
  isPublished: boolean;
  latitude: number;
  longitude: number;
  facebookUrl: string;
  deadline: string;
  registrationFormKey?: string;
  partnerRegistrationFormKey?: string;
  registrationStatus: any;
  registrationQuestions?: RegistrationQuestion[];
  pricing: any;
  partnerRegistrationQuestions: RegistrationQuestion[];
  feedback: string;
  attendeeFeedbackEnabled?: boolean;
  partnerFeedbackEnabled?: boolean;
  attendeeFeedbackQuestions?: FeedbackQuestion[];
  partnerFeedbackQuestions?: FeedbackQuestion[];
  partnerDescription: string;
  isApplicationBased: boolean;
  nonBizTechAllowed: boolean;
  isCompleted: boolean;
  hasDomainSpecificQuestions: boolean;
  eventPage?: EventPageConfig;
  subCheckIns?: SubCheckIn[];
  counts?: any;
};

export type RegistrationQuestion = {
  label: string;
  questionId: string;
  type: string;
  required: boolean;
  choices?: string[];
  charLimit?: number;
  questionImageUrl?: string;
};

// One stored grid definition; responses use each row's stable id as the answer key.
export type FeedbackGridDefinition = {
  rows: { id: string; label: string }[];
  columns: string[];
};

export type FeedbackQuestion = {
  label: string;
  questionId: string;
  type:
    | "SHORT_TEXT"
    | "LONG_TEXT"
    | "MULTIPLE_CHOICE"
    | "CHECKBOXES"
    | "LINEAR_SCALE"
    | "MULTIPLE_CHOICE_GRID";
  required: boolean;
  choices?: string;
  grid?: FeedbackGridDefinition;
  scaleMin?: number;
  scaleMax?: number;
  scaleMinLabel?: string;
  scaleMaxLabel?: string;
};

export enum DBRegistrationStatus {
  WAITLISTED = "waitlist",
  REGISTERED = "registered",
  CHECKED_IN = "checkedIn",
  CANCELLED = "cancelled",
  INCOMPLETE = "incomplete",
  ACCEPTED = "accepted",
  ACCEPTED_COMPLETE = "acceptedComplete",
  ACCEPTED_PENDING = "acceptedPending",
}

export type BasicInformation = {
  fname: string;
  lname: string;
  gender: string;
};

export type PartnerBasicInformation = BasicInformation & {
  role: string;
  companyName: string;
};

export type AttendeeBasicInformation = BasicInformation & {
  major: string;
  year: string;
  diet: string;
  heardFrom: string;
  faculty: string;
};

export type MembershipBasicInformation = BasicInformation & {
  membershipType: string;
  year: string;
  faculty: string;
  major: string;
  pronouns: string;
  dietaryRestrictions: string;
  isInternational: string;
  wasPreviousMember: string;
  topicsOfInterest: string;
  heardFrom: string;
};

export type Registration = {
  "eventID;year": string;
  id: string;
  applicationStatus: string;
  registrationStatus: string;
  basicInformation: AttendeeBasicInformation;
  checkoutLink: string;
  dynamicResponses: { [key: string]: string };
  fname: string;
  isPartner: boolean;
  points: number;
  scannedQRs: string[];
  /** IDs of completed sub-check-ins. Only the admin endpoint returns these. */
  subCheckIns?: string[];
  studentId: string;
  updatedAt: number;
  createdAt?: number;
};

export type StatsChartData = { label: string; value: number };
