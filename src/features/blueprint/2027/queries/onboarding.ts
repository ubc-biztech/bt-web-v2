import { useSaveStored, useStored } from "./storage";

const ONBOARDED_KEY = "onboarded";

export const useOnboarded = () => useStored<boolean>(ONBOARDED_KEY, false);

export const useSaveOnboarded = () => useSaveStored<boolean>(ONBOARDED_KEY);

export const useGuideSeen = (id: string) =>
  useStored<boolean>(`guide-${id}`, false);

export const useSaveGuideSeen = (id: string) =>
  useSaveStored<boolean>(`guide-${id}`);
