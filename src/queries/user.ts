import {
  fetchAuthSession,
  fetchUserAttributes,
  getCurrentUser,
  AuthError,
} from "@aws-amplify/auth";
import { useQuery } from "@tanstack/react-query";
import { getAuthenticatedUser } from "@/lib/user";

export interface UserAttributes {
  email?: string;
  email_verified?: string | boolean;
  sub?: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  isAdmin?: boolean;
}

export async function getUserAttributes(): Promise<UserAttributes | null> {
  try {
    // Check for a signed-in user before fetching session credentials. Guest
    // sessions can otherwise make a network request and mask the login state.
    await getCurrentUser();
    const [attributes, session] = await Promise.all([
      fetchUserAttributes(),
      fetchAuthSession(),
    ]);
    const emailVerified = String(attributes?.email_verified) === "true";
    const email = emailVerified ? (attributes?.email || "").toLowerCase() : "";
    const groups = session.tokens?.idToken?.payload["cognito:groups"];
    const isAdmin =
      emailVerified &&
      ((Array.isArray(groups) && groups.includes("admin")) ||
        email.endsWith("@ubcbiztech.com"));
    return { ...attributes, isAdmin, email };
  } catch (e) {
    if (e instanceof AuthError && e.name === "UserUnAuthenticatedException") {
      return null;
    }
    throw e;
  }
}

export function useUserAttributes() {
  return useQuery({
    queryKey: ["userAttributes"],
    queryFn: getUserAttributes,
    staleTime: 20 * 60 * 1000, // stale time can be long as this is rarely modified
    retry: 1,
  });
}

/**
 * Sign-in state for components that gate UI on it. Shares the cached
 * `useUserAttributes` query, so it is safe to call from as many components as
 * need it rather than threading `signedIn` down through props.
 *
 * `authLoading` matters: until the query settles, `signedIn` is false for a
 * signed-in user, so acting on it (e.g. redirecting to /login) is wrong.
 */
export function useAuthState() {
  const { data, isLoading } = useUserAttributes();
  return {
    email: data?.email,
    signedIn: !!data?.email,
    isAdmin: data?.isAdmin ?? false,
    authLoading: isLoading,
  };
}

/**
 * The signed-in user's BizTech record (`/users/self`). Disabled while signed
 * out. React Query drops results for unmounted components and shares one
 * request between the components that need it.
 */
export function useAuthenticatedUser() {
  const { data: attributes, isLoading: authLoading } = useUserAttributes();
  const email = attributes?.email;
  const query = useQuery({
    queryKey: ["authenticatedUser", email],
    queryFn: getAuthenticatedUser,
    enabled: !!email,
    retry: 1,
  });
  return { ...query, isLoading: authLoading || query.isLoading };
}
