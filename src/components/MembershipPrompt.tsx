import Link from "next/link";
import { useRouter } from "next/router";
import { Bell } from "lucide-react";
import { useMembershipStatus } from "@/lib/membership";
import { needsOnboarding } from "@/lib/user";
import { useAuthenticatedUser } from "@/queries/user";

export default function MembershipPrompt() {
  const router = useRouter();
  const { data: user } = useAuthenticatedUser();
  const { data: hasMembership, isError: membershipUnknown } =
    useMembershipStatus(user?.email ?? user?.id);

  // Unknown membership (still loading or failed) shows no membership offer.
  const prompt = !user
    ? null
    : needsOnboarding(user)
      ? "profile"
      : hasMembership === false && !membershipUnknown
        ? "membership"
        : null;

  if (!prompt) return null;

  const linkClassName =
    "font-semibold text-bt-green-300 underline underline-offset-2 hover:text-bt-green-500";

  return (
    <aside
      aria-label={
        prompt === "profile" ? "Finish your profile" : "Membership offer"
      }
      className="mb-6 w-full rounded-lg border border-bt-green-300/40 bg-bt-blue-500 px-4 py-3 text-white shadow-lg sm:px-5 md:-mt-3"
    >
      <div className="flex items-start gap-3 sm:items-center">
        <Bell
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-bt-green-300 sm:mt-0"
        />
        {prompt === "profile" ? (
          <p className="text-xs text-bt-blue-0">
            Your BizTech profile isn&apos;t finished yet.{" "}
            <Link
              href={`/onboarding?redirect=${encodeURIComponent(router.asPath)}`}
              className={linkClassName}
            >
              Finish your profile
            </Link>{" "}
            to make connections and become a member.
          </p>
        ) : (
          <p className="text-xs text-bt-blue-0">
            Looks like you aren&apos;t a member yet!{" "}
            <Link href="/membership" className={linkClassName}>
              Buy a membership
            </Link>{" "}
            now to gain access to exclusive features.
          </p>
        )}
      </div>
    </aside>
  );
}
