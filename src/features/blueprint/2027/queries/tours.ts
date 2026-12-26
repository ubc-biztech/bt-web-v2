import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { tours } from "../data/tours";

const RANKING_STORAGE_KEY = "blueprint-2027-tour-ranking";
const rankingQueryKey = ["blueprint-2027", "tour-ranking"];

export function useTours() {
  return useQuery({
    queryKey: ["blueprint-2027", "tours"],
    queryFn: async () => tours,
  });
}

export function useTourRanking() {
  return useQuery({
    queryKey: rankingQueryKey,
    queryFn: async (): Promise<string[]> =>
      JSON.parse(localStorage.getItem(RANKING_STORAGE_KEY) ?? "[]"),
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
