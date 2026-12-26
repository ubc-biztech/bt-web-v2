import { useQuery } from "@tanstack/react-query";
import type { ChatRequest } from "../chats";
import { applyMockReplies } from "../data/mockReplies";
import { partners } from "../data/partners";
import { readStored, useSaveStored, useStored } from "./storage";

const AVAILABILITY_KEY = "chat-availability";
const REQUESTS_KEY = "chat-requests";

export const usePartners = () =>
  useQuery({
    queryKey: ["blueprint-2027", "partners"],
    queryFn: async () => partners,
  });

export const useChatAvailability = () =>
  useStored<string[] | null>(AVAILABILITY_KEY, null);

export const useSaveChatAvailability = () =>
  useSaveStored<string[]>(AVAILABILITY_KEY);

export const useChatRequests = () =>
  useQuery({
    queryKey: ["blueprint-2027", REQUESTS_KEY],
    queryFn: async () =>
      applyMockReplies(readStored<ChatRequest[]>(REQUESTS_KEY, [])),
    staleTime: Infinity,
  });

export const useSaveChatRequests = () =>
  useSaveStored<ChatRequest[]>(REQUESTS_KEY);

export function useUpdateChatRequest() {
  const { data: requests = [] } = useChatRequests();
  const { mutate: saveRequests } = useSaveChatRequests();

  return (partnerId: string, changes: Partial<ChatRequest>) =>
    saveRequests(
      requests.map((request) =>
        request.partnerId === partnerId ? { ...request, ...changes } : request,
      ),
    );
}
