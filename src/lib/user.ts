import { fetchBackend } from "@/lib/db";
import { User } from "@/types";

export function ensureAuthenticatedUser() {
  return fetchBackend({
    endpoint: "/users/ensure",
    method: "POST",
  });
}

// The backend responded 404, e.g. no users row or no profile yet.
export function isNotFound(error: unknown): boolean {
  return (
    !!error &&
    typeof error === "object" &&
    "status" in error &&
    error.status === 404
  );
}

export function needsOnboarding(user: User) {
  return user.needsOnboarding !== false;
}

export function getAuthenticatedUser(): Promise<User> {
  return fetchBackend({ endpoint: "/users/self", method: "GET" });
}
