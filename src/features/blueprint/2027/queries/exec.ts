import type { Assignments } from "../assignments";
import { useSaveStored, useStored } from "./storage";

export type RoundStatus = "open" | "closed" | "released";

const ROUND_KEY = "exec-round";
const ASSIGNMENTS_KEY = "exec-assignments";

export const useRoundStatus = () => useStored<RoundStatus>(ROUND_KEY, "open");

export const useSaveRoundStatus = () => useSaveStored<RoundStatus>(ROUND_KEY);

export const useAssignments = () => useStored<Assignments>(ASSIGNMENTS_KEY, {});

export const useSaveAssignments = () =>
  useSaveStored<Assignments>(ASSIGNMENTS_KEY);
