import {
  partnerSlots,
  type StudentChat,
  studentChats,
} from "../data/studentChats";
import { usePreview } from "./preview";
import { useSaveStored, useStored } from "./storage";

const AVAILABILITY_KEY = "partner-availability";
const CHATS_KEY = "partner-chats";

export function useIsPartner() {
  const { data: role, isSuccess } = usePreview("role");
  return isSuccess ? role === "partner" : undefined;
}

export const usePartnerAvailability = () =>
  useStored<string[]>(AVAILABILITY_KEY, partnerSlots);

export const useSavePartnerAvailability = () =>
  useSaveStored<string[]>(AVAILABILITY_KEY);

export const useStudentChats = () =>
  useStored<StudentChat[]>(CHATS_KEY, studentChats);

export const useSaveStudentChats = () =>
  useSaveStored<StudentChat[]>(CHATS_KEY);
