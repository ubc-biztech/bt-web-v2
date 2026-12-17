import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { fetchBackendFromServer } from "./lib/db";
import { User } from "./types";
import { isNotFound, needsOnboarding } from "./lib/user";
import { getSafeRedirect } from "./util/url";

function redirectTo(path: string, request: NextRequest, returnTo?: string) {
  const url = new URL(path, request.url);
  if (returnTo) url.searchParams.set("redirect", returnTo);
  return NextResponse.redirect(url);
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const url = request.nextUrl.clone();
  const pathname = url.pathname;
  const returnTo = `${pathname}${url.search}`;

  if (pathname === "/productplus/audience") return NextResponse.next();

  // NFC and shared BizCard links use the same scan URL.
  if (
    url.searchParams.getAll("scan").length === 1 &&
    url.searchParams.get("scan") === "true" &&
    /^\/profile\/[a-zA-Z0-9_-]+$/.test(pathname) &&
    pathname.toLowerCase() !== "/profile/edit"
  ) {
    return NextResponse.next();
  }

  // Always allow these paths
  const allowedPrefixes = [
    "/admin/live-wall",
    "/companion",
    "/companions",
    "/btx",
    "/events",
    "/event",
    "/become-a-member",
    "/membership",
    "/login",
    "/register",
    "/forgot-password",
    "/verify",
    "/investments",
    "/assets",
    "/favicon",
    "/_next",
    "/static",
    "/fonts",
    "/videos",
  ];

  if (
    allowedPrefixes.some((prefix) => pathname.startsWith(prefix)) ||
    pathname.match(/\.(woff|woff2|ttf|otf)$/)
  ) {
    return NextResponse.next();
  }

  const isOnboarding = request.nextUrl.pathname === "/onboarding";
  const onboardingDestination = getSafeRedirect(
    url.searchParams.get("redirect") ?? undefined,
  );

  try {
    const userProfile: User = await fetchBackendFromServer({
      endpoint: `/users/self`,
      method: "GET",
      nextServerContext: { request: request as any, response: response as any },
    });
    if (isOnboarding) {
      if (needsOnboarding(userProfile)) return NextResponse.next();

      // Onboarding is also how a user without a profile creates one, and a
      // migrated account can be marked onboarded before its profile exists.
      try {
        await fetchBackendFromServer({
          endpoint: "/profiles/user",
          method: "GET",
          nextServerContext: {
            request: request as any,
            response: response as any,
          },
        });
      } catch (error) {
        if (isNotFound(error)) return NextResponse.next();
        throw error;
      }
      return redirectTo(onboardingDestination, request);
    }

    if (pathname.startsWith("/admin") && !userProfile.admin) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
  } catch (error: any) {
    if (isOnboarding) {
      if (isNotFound(error)) return NextResponse.next();
      return redirectTo(
        "/login",
        request,
        onboardingDestination === "/" ? undefined : onboardingDestination,
      );
    }

    // Signing in again creates a missing user record, so a 404 is handled
    // like any other session problem.
    return redirectTo("/login", request, returnTo);
  }
}

export const config = {
  matcher: "/:path*",
};
