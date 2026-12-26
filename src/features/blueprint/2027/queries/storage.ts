import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const readStored = <T>(key: string, fallback: T): T =>
  JSON.parse(localStorage.getItem(`blueprint-2027-${key}`) ?? "null") ??
  fallback;

export function useStored<T>(key: string, fallback: T) {
  return useQuery({
    queryKey: ["blueprint-2027", key],
    queryFn: async () => readStored(key, fallback),
  });
}

export function useSaveStored<T>(key: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (value: T) => {
      localStorage.setItem(`blueprint-2027-${key}`, JSON.stringify(value));
      return value;
    },
    onSuccess: (value) =>
      queryClient.setQueryData(["blueprint-2027", key], value),
  });
}
