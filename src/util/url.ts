export const generateStageURL = (): string => {
  const stage = process.env.NEXT_PUBLIC_REACT_APP_STAGE;

  if (stage === "production") {
    return `https://app.ubcbiztech.com`;
  } else if (stage === "local") {
    return `http://localhost:3000`;
  } else {
    return `https://dev.app.ubcbiztech.com`;
  }
};

export const getQueryString = (
  value: string | string[] | undefined,
): string | undefined => {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
};

export const getSafeRedirect = (
  value: string | string[] | undefined,
): string => {
  const path = getQueryString(value);
  // Only root-relative app paths may be used as checkout return destinations.
  if (
    !path?.startsWith("/") ||
    path.startsWith("//") ||
    /[\\\x00-\x1f\x7f]/.test(path)
  ) {
    return "/";
  }
  return path;
};

export const getLoginRedirect = (
  redirect: string | string[] | undefined,
  state: string | string[] | undefined,
): string => {
  // Amplify appends the hex-encoded custom destination to its OAuth state.
  const customState = getQueryString(state)?.match(
    /^[^-]+-((?:[\da-f]{2})+)$/i,
  )?.[1];
  const oauthRedirect = customState?.replace(/../g, (byte) =>
    String.fromCharCode(parseInt(byte, 16)),
  );
  return getSafeRedirect(oauthRedirect ?? redirect);
};

export const getMembershipHref = (
  redirect: string | string[] | undefined,
): string => {
  const path = getSafeRedirect(redirect);
  if (path === "/") return "/membership";
  // Onboarding may already be returning to membership with an event attached.
  if (path === "/membership" || path.startsWith("/membership?")) return path;
  return `/membership?redirect=${encodeURIComponent(path)}`;
};

export const buildAuthHref = (
  basePath: "/login" | "/register",
  redirect: string | string[] | undefined,
): string => {
  const path = getSafeRedirect(redirect);
  if (path === "/") return basePath;
  return `${basePath}?redirect=${encodeURIComponent(path)}`;
};

// Events whose attendee form collects everything registration needs, so new
// attendees can register before onboarding. Other events' forms still rely on
// onboarding data (e.g. studentId), so they keep the onboarding gate.
const ONBOARDING_DEFERRED_EVENTS = new Set(["blueprint/2027"]);

// The event page, attendee registration, and its success page. Partner
// registration, Q&A, and feedback still require onboarding.
const ONBOARDING_DEFERRED_EVENT_PAGES = /^(?:\/register(?:\/success)?)?\/?$/;

export const isEventOnboardingDeferredPath = (
  value: string | string[] | undefined,
): boolean => {
  const safePath = getSafeRedirect(value);
  if (safePath === "/") return false;
  const rawPathname = safePath.split(/[?#]/)[0];
  let pathname = rawPathname;
  try {
    pathname = decodeURIComponent(rawPathname);
  } catch {
    return false;
  }
  const match = pathname.match(/^\/event\/([^/]+)\/([^/]+)(\/.*)?$/);
  if (!match) return false;
  const [, eventId, year, page = ""] = match;
  return (
    ONBOARDING_DEFERRED_EVENTS.has(`${eventId}/${year}`) &&
    ONBOARDING_DEFERRED_EVENT_PAGES.test(page)
  );
};
