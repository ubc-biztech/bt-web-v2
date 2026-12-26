import { useQuery } from "@tanstack/react-query";

const readPreview = (name: string) => {
  const key = `blueprint-2027-${name}`;
  const value =
    new URLSearchParams(window.location.search).get(name) ??
    sessionStorage.getItem(key);
  if (value) sessionStorage.setItem(key, value);
  return value;
};

export const usePreview = (name: string) =>
  useQuery({
    queryKey: ["blueprint-2027", "preview", name],
    queryFn: async () => readPreview(name),
  });

export const useNow = () =>
  useQuery({
    queryKey: ["blueprint-2027", "now"],
    queryFn: async () => {
      const preview = readPreview("now");
      return preview ? Date.parse(preview) : Date.now();
    },
    refetchInterval: 60_000,
  });
