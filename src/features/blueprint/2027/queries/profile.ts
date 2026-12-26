import { defaultProfile, type Profile } from "../data/profile";
import { useSaveStored, useStored } from "./storage";

const PROFILE_KEY = "profile";

export const useProfile = () => useStored<Profile>(PROFILE_KEY, defaultProfile);

export const useSaveProfile = () => useSaveStored<Profile>(PROFILE_KEY);
