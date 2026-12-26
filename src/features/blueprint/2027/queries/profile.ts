import { useQuery } from "@tanstack/react-query";
import { defaultProfile } from "../data/profile";

export const useProfile = () =>
  useQuery({
    queryKey: ["blueprint-2027", "profile"],
    queryFn: async () => defaultProfile,
  });
