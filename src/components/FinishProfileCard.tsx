import Link from "next/link";
import { useRouter } from "next/router";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

// Shown in place of a feature that needs a BizTech profile the user hasn't
// created yet. Onboarding creates the profile and returns them here.
export default function FinishProfileCard({ purpose }: { purpose: string }) {
  const router = useRouter();
  const onboardingHref = `/onboarding?redirect=${encodeURIComponent(router.asPath)}`;

  return (
    <div className="mx-auto w-full max-w-xl rounded-lg border border-bt-green-300/40 bg-bt-blue-500 p-6 text-center text-white">
      <UserRound
        aria-hidden="true"
        className="mx-auto mb-3 h-6 w-6 text-bt-green-300"
      />
      <p className="font-semibold">Finish your BizTech profile</p>
      <p className="mt-2 text-sm text-bt-blue-0">
        Set up your profile to {purpose}. It only takes a couple of minutes.
      </p>
      <Button asChild className="mt-4">
        <Link href={onboardingHref}>Set up profile</Link>
      </Button>
    </div>
  );
}
