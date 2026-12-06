import { useQuery } from "@tanstack/react-query";
import { fetchBackend } from "@/lib/db";
import { getProfileIdFromSource, normalizeViewableMap } from "@/util/profile";
import type { SavedProfileResume } from "@/lib/profileResume";
import { useUserAttributes } from "./user";

export interface PrivateProfileFields {
  resume?: SavedProfileResume;
  phoneNumber?: string | null;
  allowSmsNotifications?: boolean;
}

export interface UserProfile extends PrivateProfileFields {
  profileID?: string;
  compositeID?: string;
  profileType: "ATTENDEE" | "EXEC" | "PARTNER";
  fname?: string;
  lname?: string;
  pronouns?: string;
  year?: string | number;
  major?: string;
  hobby1?: string;
  hobby2?: string;
  funQuestion1?: string;
  funQuestion2?: string;
  linkedIn?: string;
  profilePictureURL?: string;
  additionalLink?: string;
  resumeURL?: string;
  description?: string;
  company?: string;
  position?: string;
  viewableMap?: Record<string, boolean>;
}

export interface UserProfileByEmail {
  "favedEventsID;year"?: string[];
  [key: string]: unknown;
}

function normalizeStringSet(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  if (value instanceof Set) {
    return Array.from(value).filter(
      (item): item is string => typeof item === "string",
    );
  }

  if (value && typeof value === "object" && "values" in value) {
    return normalizeStringSet((value as { values?: unknown }).values);
  }

  return [];
}

async function fetchUserProfile(): Promise<UserProfile> {
  const response = await fetchBackend({
    endpoint: "/profiles/user",
    method: "GET",
    authenticatedCall: true,
  });
  return {
    ...response,
    resumeURL: response?.resumeURL ?? "",
    viewableMap: normalizeViewableMap(response?.viewableMap),
  };
}

// The signed-in user hasn't created a BizTech profile yet.
export function isProfileNotFound(error: unknown): boolean {
  return (
    !!error &&
    typeof error === "object" &&
    "status" in error &&
    error.status === 404
  );
}

export function useUserProfile() {
  const { data: attributes, isLoading: authLoading } = useUserAttributes();
  const email = attributes?.email;
  const profile = useQuery({
    queryKey: ["userProfile", email],
    queryFn: fetchUserProfile,
    enabled: !!email,
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, error) =>
      !isProfileNotFound(error) && failureCount < 1,
  });
  return { ...profile, isLoading: authLoading || profile.isLoading };
}

async function fetchUserProfileByEmail(
  email: string,
): Promise<UserProfileByEmail> {
  const response = await fetchBackend({
    endpoint: `/users/${email}`,
    method: "GET",
  });
  if (!response) return {};

  return {
    ...response,
    "favedEventsID;year": normalizeStringSet(response["favedEventsID;year"]),
  };
}

export function useUserProfileByEmail(email: string | undefined) {
  return useQuery({
    queryKey: ["userProfileByEmail", email],
    queryFn: () => fetchUserProfileByEmail(email!),
    enabled: !!email,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

export function getProfileId(
  profile: string | Pick<UserProfile, "profileID" | "compositeID"> | undefined,
): string {
  return getProfileIdFromSource(profile);
}
