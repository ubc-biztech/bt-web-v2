import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sessions } from "../data/sessions";
import type { SessionStatus } from "../schedule";

export type SessionStatuses = Record<string, SessionStatus | undefined>;

const STATUSES_STORAGE_KEY = "blueprint-2027-session-statuses";
const statusesQueryKey = ["blueprint-2027", "session-statuses"];

export function useSessions() {
  return useQuery({
    queryKey: ["blueprint-2027", "sessions"],
    queryFn: async () => sessions,
  });
}

export function useSessionStatuses() {
  return useQuery({
    queryKey: statusesQueryKey,
    queryFn: async (): Promise<SessionStatuses> =>
      JSON.parse(localStorage.getItem(STATUSES_STORAGE_KEY) ?? "{}"),
  });
}

export function useSaveSessionStatuses() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (statuses: SessionStatuses) => {
      localStorage.setItem(STATUSES_STORAGE_KEY, JSON.stringify(statuses));
      return statuses;
    },
    onSuccess: (statuses) =>
      queryClient.setQueryData(statusesQueryKey, statuses),
  });
}
