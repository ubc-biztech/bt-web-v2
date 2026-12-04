import { fetchAuthSession, signOut } from "@aws-amplify/auth";
import { clearCognitoCookies } from "@/lib/dbUtils";
import { generateStageURL } from "@/util/url";

export async function logout(options?: { redirectTo?: string }) {
  const origin =
    typeof window !== "undefined" && window.location.hostname === "localhost"
      ? window.location.origin
      : generateStageURL();
  const oauthRedirectUrl = `${origin}/login`;
  const localRedirectUrl = options?.redirectTo ?? oauthRedirectUrl;

  let isOAuthSession = false;
  try {
    const session = await fetchAuthSession();
    const identities = session.tokens?.idToken?.payload?.identities;
    isOAuthSession = Array.isArray(identities) && identities.length > 0;
  } catch {
    isOAuthSession = false;
  }

  try {
    await signOut({
      global: false,
      oauth: { redirectUrl: oauthRedirectUrl },
    });
  } catch (error) {
    console.error("Error signing out:", error);
    clearCognitoCookies();
    window.location.assign(localRedirectUrl);
    return;
  }

  if (!isOAuthSession && options?.redirectTo) {
    clearCognitoCookies();
    window.location.assign(localRedirectUrl);
  }
}
