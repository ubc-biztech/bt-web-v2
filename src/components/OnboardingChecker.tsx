import { useEffect } from "react";
import { useRouter } from "next/router";
import { fetchAuthSession } from "@aws-amplify/auth";
import { getAuthenticatedUser, needsOnboarding } from "@/lib/user";
import { isEventOnboardingDeferredPath } from "@/util/url";
// checks if a signed-in user must complete this year’s onboarding
export default function OnboardingChecker() {
  const router = useRouter();

  useEffect(() => {
    if (!router.isReady || isEventOnboardingDeferredPath(router.asPath)) {
      return;
    }

    let cancelled = false;

    async function checkOnboarding() {
      try {
        const session = await fetchAuthSession();
        if (cancelled || !session.tokens?.accessToken) return;

        const user = await getAuthenticatedUser();
        if (cancelled) return;
        if (needsOnboarding(user)) {
          await router.replace(
            `/onboarding?redirect=${encodeURIComponent(router.asPath)}`,
          );
        }
      } catch (error) {
        console.error("Failed to check onboarding:", error);
      }
    }

    checkOnboarding();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return null;
}
