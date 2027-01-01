import { fetchBackend } from "@/lib/db";
import { useUserAttributes } from "@/queries/user";
import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Member } from "@/types";

export type { Member } from "@/types";

export async function getMembers(): Promise<Member[]> {
  const response = await fetchBackend({
    endpoint: "/members",
    method: "GET",
  });
  return response || [];
}

export function membersQuery(account: string) {
  return queryOptions({
    queryKey: ["members", account],
    retry: false,
    queryFn: getMembers,
    staleTime: 60 * 1000,
  });
}

export function useMembers() {
  const user = useUserAttributes();
  const account = user.data?.sub || user.data?.email;
  const result = useQuery({
    ...membersQuery(account ?? ""),
    enabled: !!account,
  });
  return {
    ...result,
    isError: result.isError || (!user.isPending && !account),
    retry: () => (account ? result.refetch() : user.refetch()),
  };
}

export function useInvalidateMembers() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["members"] });
  };
}
