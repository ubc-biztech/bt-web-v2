import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { tours } from "../data/tours";

const RANKING_STORAGE_KEY = "blueprint-2027-tour-ranking";
const SUBMITTED_STORAGE_KEY = "blueprint-2027-tour-ranking-submitted";
const rankingQueryKey = ["blueprint-2027", "tour-ranking"];
const submittedQueryKey = ["blueprint-2027", "tour-ranking-submitted"];

const readRanking = (key: string): string[] =>
  JSON.parse(localStorage.getItem(key) ?? "[]");

export function useTours() {
  return useQuery({
    queryKey: ["blueprint-2027", "tours"],
    queryFn: async () => tours,
  });
}

export function useTourRanking() {
  return useQuery({
    queryKey: rankingQueryKey,
    queryFn: async () => readRanking(RANKING_STORAGE_KEY),
  });
}

export function useSaveTourRanking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tourIds: string[]) => {
      localStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(tourIds));
      return tourIds;
    },
    onSuccess: (tourIds) => queryClient.setQueryData(rankingQueryKey, tourIds),
  });
}

export function useSubmittedTourRanking() {
  return useQuery({
    queryKey: submittedQueryKey,
    queryFn: async () => readRanking(SUBMITTED_STORAGE_KEY),
  });
}

export function useSubmitTourRanking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tourIds: string[]) => {
      localStorage.setItem(SUBMITTED_STORAGE_KEY, JSON.stringify(tourIds));
      return tourIds;
    },
    onSuccess: (tourIds) =>
      queryClient.setQueryData(submittedQueryKey, tourIds),
  });
}
