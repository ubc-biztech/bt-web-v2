import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type Tour, tours } from "../data/tours";
import { usePreview } from "./preview";

export type TourPhase = "PHASE_1" | "PHASE_2" | "CLOSED";

const RANKING_STORAGE_KEY = "blueprint-2027-tour-ranking";
const SUBMITTED_STORAGE_KEY = "blueprint-2027-tour-ranking-submitted";
const rankingQueryKey = ["blueprint-2027", "tour-ranking"];
const submittedQueryKey = ["blueprint-2027", "tour-ranking-submitted"];
const BOOKINGS_STORAGE_KEY = "blueprint-2027-tour-bookings";
const bookingsQueryKey = ["blueprint-2027", "tour-bookings"];

const readTourIds = (key: string): string[] =>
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
    queryFn: async () => readTourIds(RANKING_STORAGE_KEY),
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
    queryFn: async () => readTourIds(SUBMITTED_STORAGE_KEY),
  });
}

export function useSubmitTourRanking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tourIds: string[]) => {
      localStorage.setItem(SUBMITTED_STORAGE_KEY, JSON.stringify(tourIds));
      return tourIds;
    },
    onSuccess: (tourIds) => {
      queryClient.setQueryData(submittedQueryKey, tourIds);
      return queryClient.invalidateQueries({ queryKey: bookingsQueryKey });
    },
  });
}

export function useTourPhase() {
  const query = usePreview("phase");
  return {
    ...query,
    data: query.isSuccess
      ? ((query.data ?? "PHASE_1") as TourPhase)
      : undefined,
  };
}

export function useBookedTours(): Tour[] | undefined {
  const { data: bookings } = useQuery({
    queryKey: bookingsQueryKey,
    queryFn: async () =>
      localStorage.getItem(BOOKINGS_STORAGE_KEY)
        ? readTourIds(BOOKINGS_STORAGE_KEY)
        : readTourIds(SUBMITTED_STORAGE_KEY).slice(0, 1),
  });

  return bookings && tours.filter((tour) => bookings.includes(tour.id));
}

export function useSaveTourBookings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tourIds: string[]) => {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(tourIds));
      return tourIds;
    },
    onSuccess: (tourIds) => queryClient.setQueryData(bookingsQueryKey, tourIds),
  });
}
