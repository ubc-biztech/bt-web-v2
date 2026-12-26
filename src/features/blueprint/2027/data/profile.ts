import type { AREAS_OF_EXPERTISE } from "@/features/registrationForms/blueprint-2027/Definition";

export interface Profile {
  name: string;
  email: string;
  passCode: string;
  school: string;
  program: string;
  linkedin: string;
  bio: string;
  interests: (typeof AREAS_OF_EXPERTISE)[number][];
  resume: string;
  dietary: string;
  otherDietary: string;
  accessibility: string;
  phone: string;
  smsUpdates: boolean;
  visible: boolean;
  shareResume: boolean;
  openToChats: boolean;
}

export const defaultProfile: Profile = {
  name: "Riley Quinn",
  email: "riley.quinn@example.com",
  passCode: "BP27-RILEY",
  school: "UBC Sauder School of Business",
  program: "BCom, Year 3",
  linkedin: "https://www.linkedin.com/in/example",
  bio: "3rd-year student into product and design. Ask me about side projects.",
  interests: ["Product Management", "Design"],
  resume: "",
  dietary: "None",
  otherDietary: "",
  accessibility: "",
  phone: "604-555-0123",
  smsUpdates: false,
  visible: true,
  shareResume: false,
  openToChats: true,
};
