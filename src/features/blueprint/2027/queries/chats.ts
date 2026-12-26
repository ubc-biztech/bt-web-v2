import { useQuery } from "@tanstack/react-query";
import type { ChatRequest } from "../chats";
import { partners } from "../data/partners";
import { useSaveStored, useStored } from "./storage";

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

export const useChatRequests = () => useStored<ChatRequest[]>(REQUESTS_KEY, []);

export const useSaveChatRequests = () =>
  useSaveStored<ChatRequest[]>(REQUESTS_KEY);
