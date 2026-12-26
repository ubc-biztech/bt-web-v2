import { useQuery } from "@tanstack/react-query";
import { sessions } from "../data/sessions";
import type { ScheduleSession, SessionStatus } from "../schedule";
import { useSaveStored, useStored } from "./storage";

export type SessionStatuses = Record<string, SessionStatus | undefined>;

const STATUSES_KEY = "session-statuses";

export const useSessions = () =>
  useQuery({
    queryKey: ["blueprint-2027", "sessions"],
    queryFn: async () => sessions,
  });

export const useSessionStatuses = () =>
  useStored<SessionStatuses>(STATUSES_KEY, {});

export const useSaveSessionStatuses = () =>
  useSaveStored<SessionStatuses>(STATUSES_KEY);

export function useProgram(): ScheduleSession[] | undefined {
  const { data: sessions } = useSessions();
  const { data: statuses } = useSessionStatuses();

  return (
    statuses &&
    sessions?.map((session) => ({
      ...session,
      status: session.type === "core" ? "added" : statuses[session.id],
    }))
  );
}
