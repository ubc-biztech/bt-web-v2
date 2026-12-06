import React, { useState, useEffect } from "react";
import { LinkIcon } from "lucide-react";
import { useRouter } from "next/router";
import Link from "next/link";
import { CLIENT_URL } from "@/lib/dbconfig";
import { getCompanionByEventIdYear } from "@/lib/companionHelpers";
import { isMISNightEventId } from "@/features/registrationForms/mis-2026/constants";
import { MISRegistrationSuccessPage } from "@/features/registrationForms/mis-2026/pages/RegistrationSuccessPage";
import { isHelloHacksEventId } from "@/features/registrationForms/hello-hacks-2026/constants";
import { HelloHacksRegistrationSuccessPage } from "@/features/registrationForms/hello-hacks-2026/pages/RegistrationSuccessPage";
import { getAuthenticatedUser, needsOnboarding } from "@/lib/user";

const GenericSuccessPage = () => {
  const router = useRouter();
  const [linkCopied, setLinkCopied] = useState(false);
  const [companionAvailable, setCompanionAvailable] = useState(false);
  const [showProfileCta, setShowProfileCta] = useState(false);
  const { eventId, year } = router.query;
  const { isApplicationBased } = router.query;
  const isApplicationBasedBoolean = isApplicationBased === "true";

  useEffect(() => {
    if (router.isReady && eventId && year) {
      const companion = getCompanionByEventIdYear(
        eventId as string,
        parseInt(year as string),
      );
      setCompanionAvailable(!!companion);
    }
  }, [router.isReady, eventId, year]);

  useEffect(() => {
    let active = true;
    getAuthenticatedUser()
      .then((user) => {
        if (active) setShowProfileCta(needsOnboarding(user));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const copyLinkToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(
        CLIENT_URL + `event/${eventId}/${year}`,
      );
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 3000); // Reset after 3 seconds
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };
  return (
    <div className="bg-bt-blue-600 text-white min-h-screen px-4 py-8 sm:p-8">
      <div className="max-w-2xl mx-auto">
        {isApplicationBasedBoolean ? (
          <>
            <h1 className="text-white text-[32px] sm:text-[40px] leading-tight font-bold mb-4">
              We&apos;ve got your application!
            </h1>

            <div className="mb-8 space-y-3">
              <p className="mb-2 text-white">
                Thanks for applying! Your application is under review.
                We&apos;ll email you when a decision is ready.
              </p>
              <Link
                href={`/event/${eventId}/${year}`}
                className="inline-block text-bt-green-300 underline underline-offset-4"
              >
                View application status
              </Link>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-white text-[32px] sm:text-[40px] leading-tight font-bold mb-4">
              See you soon!
            </h1>

            <div className="mb-8 space-y-3">
              <p className="mb-2">
                You&apos;ve successfully registered to the event.
              </p>
              <p className="mb-4">
                We&apos;ve sent you two emails, one with a calendar invite and
                one with a QR code to check-in to our event!
              </p>
              <p className="font-semibold">
                Please be sure to check your Spam or Promotions inboxes as well.
              </p>
            </div>
          </>
        )}

        <div className="text-white rounded-lg">
          <h2 className="text-white text-lg sm:text-xl leading-tight font-bold mb-4">
            What&apos;s next?
          </h2>
          {companionAvailable && (
            <div className="mb-4">
              <button
                onClick={() => router.push(`/companion/${eventId}/${year}`)}
                className="flex items-center bg-bt-green-300 hover:bg-bt-green-400 text-black font-bold py-3 px-6 rounded-lg transition duration-300"
              >
                <span className="mr-2">Access Event Companion</span>
              </button>
            </div>
          )}
          {showProfileCta && (
            <div className="mb-4 rounded-lg border border-bt-green-300/40 bg-bt-blue-500 p-4">
              <p className="font-semibold">Finish your BizTech profile</p>
              <p className="mt-1 text-sm text-bt-blue-0">
                Set up your profile to make connections at events and unlock
                membership.
              </p>
              <Link
                href={`/onboarding?redirect=${encodeURIComponent(
                  `/event/${eventId}/${year}`,
                )}`}
                className="mt-3 inline-block font-semibold text-bt-green-300 underline underline-offset-4"
              >
                Finish your profile
              </Link>
            </div>
          )}
          <div className="mb-4">
            <button
              onClick={copyLinkToClipboard}
              className="flex items-center bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300"
            >
              <span className="mr-2">Share the event with friends!</span>
              <LinkIcon className="h-5 w-5" />
            </button>
            {linkCopied && (
              <p className="text-yellow-400 font-semibold mt-2 animate-pulse ml-6">
                Registration Link Copied to Clipboard!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const SuccessPage = () => {
  const router = useRouter();

  if (!router.isReady) return null;

  const eventId = Array.isArray(router.query.eventId)
    ? router.query.eventId[0]
    : router.query.eventId;
  const year = Array.isArray(router.query.year)
    ? router.query.year[0]
    : router.query.year;

  if (isMISNightEventId(eventId)) {
    return (
      <MISRegistrationSuccessPage eventId={eventId} year={year ?? "2026"} />
    );
  }

  if (isHelloHacksEventId(eventId)) {
    return (
      <HelloHacksRegistrationSuccessPage
        eventId={eventId}
        year={year ?? "2026"}
        avatar={router.query.avatar}
      />
    );
  }

  return (
    <div className="pb-8 md:pt-8 md:px-12 md:pb-12 lg:p-16">
      <GenericSuccessPage />
    </div>
  );
};

export default SuccessPage;
