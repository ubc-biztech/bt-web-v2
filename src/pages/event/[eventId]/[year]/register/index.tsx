"use client";
import {
  ApplicationStatus,
  BiztechEvent,
  DBRegistrationStatus,
  User,
} from "@/types";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { fetchBackend } from "@/lib/db";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, Loader2 } from "lucide-react";
import { fetchUserAttributes } from "@aws-amplify/auth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { extractMonthDay } from "@/util/extractDate";
import Image from "next/image";
import Link from "next/link";
import { RegistrationStateOld } from "@/lib/registrationStrategy/registrationStateOld";
import { getCompanionByEventIdYear } from "@/lib/companionHelpers";
import { checkMembership } from "@/lib/membership";
import { getRegistrationForm } from "@/features/registrationForms/registry";
import type { RegistrationPayload } from "@/lib/registrationStrategy/registrationStrategy";
import { getMembershipHref } from "@/util/url";

export default function AttendeeFormRegister() {
  const router = useRouter();
  const { eventId, year } = router.query;
  const membershipHref = getMembershipHref(router.asPath);
  const [event, setEvent] = useState<BiztechEvent>({} as BiztechEvent);
  const [isEventFull, setIsEventFull] = useState<boolean>(false);
  const [regAlert, setRegAlert] = useState<JSX.Element | null>(null);
  const [user, setUser] = useState<User>({} as User);
  const [isNonMemberModalOpen, setIsNonMemberModalOpen] =
    useState<boolean>(true);
  const [userRegistered, setUserRegistered] = useState<boolean | undefined>(
    undefined,
  );
  const [userLoggedIn, setUserLoggedIn] = useState<boolean>(false);
  const [userLoading, setUserLoading] = useState<boolean>(true);
  const [hasMembership, setHasMembership] = useState<boolean>(false);
  const [hasShownMemberToast, setHasShownMemberToast] =
    useState<boolean>(false);
  const [registrationStatus, setRegistrationStatus] =
    useState<DBRegistrationStatus>(DBRegistrationStatus.INCOMPLETE);
  const [applicationStatus, setApplicationStatus] =
    useState<ApplicationStatus | null>(null);
  const [regState, setRegState] = useState<RegistrationStateOld | null>(null);
  const [companionAvailable, setCompanionAvailable] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { toast } = useToast();

  const samePricing = useCallback(() => {
    return event.pricing?.members === event.pricing?.nonMembers;
  }, [event.pricing?.members, event.pricing?.nonMembers]);

  const getRegistrationState = async () => {
    if (regState) return regState;
    if (!event?.id || !user?.id) return null;
    const state = await RegistrationStateOld.load(event, user.id, user);
    setRegState(state);
    return state;
  };

  const priceDiff = useCallback(() => {
    return event.pricing?.nonMembers - event.pricing?.members;
  }, [event.pricing?.members, event.pricing?.nonMembers]);

  const isDeadlinePassed = () => {
    const deadline = Date.parse(event.deadline);

    return deadline < Date.now();
  };

  const checkRegistered = useCallback(
    async (email: string): Promise<boolean> => {
      const registrations = await fetchBackend({
        endpoint: `/registrations?email=${encodeURIComponent(email)}`,
        method: "GET",
        authenticatedCall: false,
      });
      const exists: boolean = registrations.data.some(
        (reg: any) => reg["eventID;year"] === event.id + ";" + event.year,
      );
      if (exists) {
        const registration = registrations.data.find(
          (reg: any) => reg["eventID;year"] === event.id + ";" + event.year,
        );
        setRegistrationStatus(registration.registrationStatus);
        setApplicationStatus(registration.applicationStatus ?? null);
      }
      setUserRegistered(exists);
      return exists;
    },
    [event.id, event.year],
  );

  useEffect(() => {
    if (!userLoggedIn || !user?.id || !event?.id || !event?.year) return;

    const loadRegistrationState = async () => {
      try {
        const state = await RegistrationStateOld.load(event, user.id, user);
        setRegState(state);
        setUserRegistered(state.exists());
        setRegistrationStatus(
          state.registrationStatus() ?? DBRegistrationStatus.INCOMPLETE,
        );
        setApplicationStatus(
          state.applicationStatus() as ApplicationStatus | null,
        );
      } catch (err) {
        console.error(err);
      }
    };
    loadRegistrationState();
  }, [userLoggedIn, user, event]);

  useEffect(() => {
    if (!router.isReady) return;

    const fetchUser = async () => {
      try {
        const attributes = await fetchUserAttributes();
        const email = attributes?.email;

        if (!email) throw new Error("Email not found for user");

        setUser({
          id: email,
          email,
          fname: attributes?.name || undefined,
        });
        setUserLoggedIn(true);

        const [userData, membershipStatus] = await Promise.all([
          fetchBackend({
            endpoint: `/users/${email}`,
            method: "GET",
          }).catch((backendErr) => {
            console.log("Backend error:", backendErr);
          }),
          checkMembership(email).catch((membershipError) => {
            console.log("Membership check error:", membershipError);
            return false;
          }),
        ]);

        if (userData) {
          setUser({
            ...userData,
            id: userData.id || email,
            email: userData.email || email,
          });
        }
        setHasMembership(membershipStatus);
        setUserLoading(false);
      } catch (err: any) {
        const callbackPath = `/event/${eventId}/${year}/register`;
        await router.push(
          `/login?redirect=${encodeURIComponent(callbackPath)}`,
        );
      }
    };

    fetchUser();
  }, [router, eventId, year]);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!eventId || !year) {
        return;
      }
      const eventData = await fetchBackend({
        endpoint: `/events/${eventId}/${year}`,
        method: "GET",
        data: undefined,
        authenticatedCall: false,
      });

      const params = new URLSearchParams({
        count: String(true),
      });
      const regData = await fetchBackend({
        endpoint: `/events/${eventId}/${year}?${params}`,
        method: "GET",
        data: undefined,
        authenticatedCall: false,
      });
      eventData.counts = regData;
      setEvent(eventData);

      // Check if companion exists for this event
      const companion = getCompanionByEventIdYear(
        eventId as string,
        parseInt(year as string),
      );
      setCompanionAvailable(!!companion);
    };
    fetchEvent();
  }, [eventId, year]);

  useEffect(() => {
    if (userLoggedIn) checkRegistered(user.id);

    const remaining =
      event.capac -
      (event.counts?.registeredCount + event.counts?.checkedInCount);
    if (remaining > 0 && remaining <= 20) {
      setRegAlert(
        <Alert className="mx-4 my-5 w-auto">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Warning</AlertTitle>
          <AlertDescription>
            {event.ename || "This event"} only has {remaining} spot
            {remaining > 1 ? "s" : ""} left!
          </AlertDescription>
        </Alert>,
      );
    } else if (remaining <= 0) {
      // } else if (remaining <= 0 && !user) {
      setIsEventFull(true);
    } else {
      setRegAlert(null);
    }

    if (
      !(
        hasMembership ||
        user?.admin ||
        event.pricing?.nonMembers === undefined ||
        samePricing()
      )
    ) {
      setIsNonMemberModalOpen(true);
    }

    // Show member discount toast for non-signed-in users
    if (
      !userLoading &&
      !userLoggedIn &&
      priceDiff() > 0 &&
      !hasShownMemberToast
    ) {
      toast({
        title: "💡 Member Discount Available!",
        description: `Sign in as a member to save $${priceDiff().toFixed(2)} on this event!`,
        duration: 8000, // Show for 8 seconds
      });
      setHasShownMemberToast(true);
    }
  }, [
    event,
    user,
    userLoggedIn,
    userLoading,
    hasMembership,
    hasShownMemberToast,
    toast,
    checkRegistered,
    priceDiff,
    samePricing,
  ]);

  // TODO: implement dynamic workshop counts

  const submitRegistration = async (
    payload: RegistrationPayload,
  ): Promise<boolean> => {
    if (isSubmitting) return false;

    // Carry the application flag even when payment is skipped (free events or
    // admins).
    const successUrl = () => {
      const query = new URLSearchParams();
      if (event.isApplicationBased) query.set("isApplicationBased", "true");
      const avatar = payload.dynamicResponses?.hh_avatar;

      if (avatar) query.set("avatar", String(avatar));

      const search = query.toString();

      return `/event/${eventId}/${year}/register/success${search ? `?${search}` : ""}`;
    };

    setIsSubmitting(true);
    try {
      if (!userLoggedIn && (await checkRegistered(payload.email))) {
        return false;
      }

      const state = await getRegistrationState();
      if (!state) {
        throw new Error("Unable to initialize registration state");
      }

      const requiresPayment =
        !user.admin &&
        (event.pricing?.nonMembers > 0 || event.pricing?.members > 0);

      if (requiresPayment) {
        const result = event.isApplicationBased
          ? await state.regForPaidApp(payload)
          : await state.regForPaid(payload);

        if (event.isApplicationBased) {
          await router.push(successUrl());
          return true;
        }

        if (!result?.paymentUrl) {
          throw new Error("No payment URL returned");
        }

        window.open(result.paymentUrl, "_self");
        return true;
      }

      try {
        if (event.isApplicationBased) {
          await state.regForFreeApp(payload);
        } else {
          await state.regForFree(payload);
        }
      } catch (submissionError) {
        if (
          !userLoggedIn ||
          payload.email.toLowerCase() !== user.id.toLowerCase()
        ) {
          throw submissionError;
        }

        const saved = await RegistrationStateOld.load(
          event,
          payload.email,
          user,
        ).catch(() => null);
        const status = saved?.registrationStatus();
        if (
          !saved ||
          !saved.isAttendee() ||
          (status !== DBRegistrationStatus.REGISTERED &&
            status !== DBRegistrationStatus.WAITLISTED) ||
          (event.isApplicationBased &&
            saved.applicationStatus() !== ApplicationStatus.REVIEWING)
        ) {
          throw submissionError;
        }
      }

      const url = successUrl();
      const navigated = await router.push(url).catch(() => false);
      if (!navigated) window.location.assign(url);
      return true;
    } catch (error) {
      console.error("Registration submission failed:", error);
      alert("An error has occurred. Please contact an exec for support.");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderErrorText = (children: JSX.Element) => {
    return {
      content: (
        <div className="flex text-white">
          <div className="space-y-4 p-4 max-w-lg mx-auto py-10">
            <div
              className={`aspect-video bg-gray-200 rounded-lg flex relative items-center justify-center overflow-hidden`}
            >
              {event?.imageUrl ? (
                <Image
                  src={event.imageUrl}
                  alt="Event Cover"
                  fill
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-gray-400">Event Cover Photo</span>
              )}
            </div>
            {children}
          </div>
        </div>
      ),
    };
  };

  const renderIsNonMemberDialog = () => {
    return (
      <Dialog
        open={isNonMemberModalOpen}
        onOpenChange={setIsNonMemberModalOpen}
      >
        <DialogContent className="sm:max-w-[425px] p-4 sm:p-6">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-2xl font-bold">Hey there!</DialogTitle>
            <DialogDescription className="mt-2 space-y-4">
              <p>
                We noticed you aren&apos;t a member yet. This may be because you
                aren&apos;t signed in, or your account hasn&apos;t been
                registered to become a member for this academic year.
              </p>
              <p>
                This event is available to non-members, but please note that you
                will be paying $
                {event?.pricing?.nonMembers && event?.pricing?.members
                  ? (
                      event.pricing?.nonMembers - event.pricing?.members
                    ).toFixed(2)
                  : "7.00"}{" "}
                more.
              </p>
              <p>
                Consider registering as a member this year to get access to ALL
                of our events at the best price!
              </p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2 mt-4">
            <Button
              className="w-full sm:w-auto"
              onClick={() => (window.location.href = "/signup")}
            >
              Register
            </Button>
            <Button
              className="w-full sm:w-auto"
              onClick={() => (window.location.href = "/login")}
            >
              Sign-in
            </Button>
            <Button
              className="w-full sm:w-auto"
              variant="outline"
              onClick={() => setIsNonMemberModalOpen(false)}
            >
              Continue anyway
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  const renderConditionalViews = (): {
    content: JSX.Element;
    fullWidth?: boolean;
  } | null => {
    if (userLoading) return null;

    // wait for fields to load, otherwise the views will display a flash change
    if (!event || !user || !event.pricing) return null;
    // deadline passed

    if (userRegistered === undefined) return null;

    // TODO: Maybe put stripe link here if user registers, but doesn't complete payment. There status will be
    // INCOMPLETE, but they won't have access to the same checkout session.
    if (userRegistered) {
      if (registrationStatus === DBRegistrationStatus.CANCELLED) {
        return renderErrorText(
          <p className="text-center text-white">
            Your registration has been cancelled. If you change your mind,
            contact the event team to register again.
          </p>,
        );
      }
      if (
        event.isApplicationBased &&
        applicationStatus === ApplicationStatus.REVIEWING &&
        (registrationStatus === DBRegistrationStatus.INCOMPLETE ||
          registrationStatus === DBRegistrationStatus.REGISTERED)
      ) {
        return renderErrorText(
          <div className="text-center">
            <h2 className="mb-3 text-2xl font-semibold text-white">
              Your application is under review
            </h2>
            <p className="mb-5 text-white/80">
              We&apos;ve received your application. No action or payment is
              needed unless you are accepted. We&apos;ll email you when a
              decision is ready.
            </p>
            <Link
              href="/events"
              className="inline-block rounded bg-blue-500 px-4 py-2 font-bold text-white shadow-md hover:bg-blue-600"
            >
              Upcoming Events
            </Link>
          </div>,
        );
      }
      if (regState?.isConfirmed && regState.isConfirmed()) {
        return renderErrorText(
          <div className="text-center">
            <p className="text-l mb-4 text-white">
              You&apos;ve already been accepted and confirmed your attendance!
              There&apos;s no further action required and we&apos;ll see you at
              the event!
            </p>
            <Link
              href={`/event/${event.id}/${event.year}`}
              className="inline-block rounded bg-blue-500 px-4 py-2 font-bold text-white shadow-md hover:bg-blue-600"
            >
              Back to event page
            </Link>
          </div>,
        );
      } else if (
        regState?.needsConfirmation(hasMembership) ||
        regState?.needsPayment(hasMembership)
      ) {
        const PaymentButton = () => {
          const currentState = regState;
          const [isLoading, setIsLoading] = useState(false);
          const [error, setError] = useState<string | null>(null);
          if (!currentState) return null;

          const handleConfirmClick = async () => {
            if (!event || isLoading) return;

            setIsLoading(true);
            setError(null);

            try {
              const state = await getRegistrationState();
              if (!state) throw new Error("Unable to confirm attendance");
              await state.confirmAttendance();
              window.location.reload(); // show updated state
            } catch (error) {
              setError("An error occurred. Please try again.");
            } finally {
              setIsLoading(false);
            }
          };

          const handlePaymentClick = async () => {
            if (!event || isLoading) return;

            setIsLoading(true);
            setError(null);

            try {
              const state = await getRegistrationState();
              if (!state) throw new Error("Unable to generate payment link");
              const result = await state.confirmAndPay(
                state.registrationStatus() ?? registrationStatus,
              );
              if (!result?.paymentUrl)
                throw new Error("Failed to generate payment link");
              window.open(result.paymentUrl, "_blank");
            } catch (err) {
              console.error("Payment error:", err);
              setError("An error occurred. Please try again.");
            } finally {
              setIsLoading(false);
            }
          };

          return (
            <div className="w-full">
              <div className="w-full max-w-xl mx-auto rounded-xl border border-white/10 bg-bt-blue-500/40 backdrop-blur p-5 sm:p-6 shadow-lg">
                <h3 className="text-xl font-semibold text-white mb-1">
                  You&apos;re accepted!
                </h3>

                <div className="text-white/90 space-y-3">
                  <p className="text-base">
                    You have been accepted to{" "}
                    <span className="font-semibold text-white">
                      {event.ename}
                    </span>
                    .
                  </p>
                  <p className="text-sm sm:text-base">
                    {currentState.needsConfirmation(hasMembership) ? (
                      `If you will be attending our event on ${extractMonthDay(event.startDate)} please submit your confirmation below.`
                    ) : (
                      <>
                        To confirm your attendance on{" "}
                        {extractMonthDay(event.startDate)}, please complete your
                        payment or purchase a membership. After buying a
                        membership, you&apos;ll return here to confirm.
                      </>
                    )}
                  </p>

                  {/* #292: don't show at all if already member or no price difference */}
                  {!currentState.needsConfirmation(hasMembership) &&
                    !hasMembership &&
                    !samePricing() && (
                      <div className="mt-1 rounded-lg bg-black/20 border border-white/10 p-3">
                        <div className="text-sm sm:text-base text-white">
                          Become a member and save
                        </div>
                        <div className="mt-1 text-lg sm:text-xl font-semibold text-bt-green-300">
                          ${priceDiff().toFixed(2)}
                          <span className="ml-2 text-white/80 text-sm font-normal">
                            (
                            {`$${event.pricing?.nonMembers.toFixed(2)} vs $${event.pricing?.members.toFixed(2)}`}
                            )
                          </span>
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-white/80">
                          Plus, enjoy discounted pricing for future events.
                        </p>
                      </div>
                    )}
                </div>

                <div className="mt-5 flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={
                      currentState.needsConfirmation(hasMembership)
                        ? handleConfirmClick
                        : handlePaymentClick
                    }
                    disabled={isLoading}
                    className={`${isLoading ? "opacity-75 cursor-not-allowed" : ""}`}
                  >
                    {isLoading ? (
                      <span className="flex items-center">
                        <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        Processing...
                      </span>
                    ) : currentState.needsConfirmation(hasMembership) ? (
                      "Confirm Attendance"
                    ) : (
                      "Pay and Confirm Attendance"
                    )}
                  </Button>

                  {currentState.needsPayment(hasMembership) &&
                    !hasMembership && (
                      <Button
                        variant="outline"
                        className="border-white/20 text-white hover:bg-white/10"
                        onClick={() => (window.location.href = membershipHref)}
                      >
                        Become a Member
                      </Button>
                    )}
                </div>

                {error && <p className="mt-3 text-red-300 text-sm">{error}</p>}
              </div>
            </div>
          );
        };

        return renderErrorText(<PaymentButton />);
      }
      if (companionAvailable) {
        return renderErrorText(
          <div className="text-center">
            <p className="text-l mb-4 text-white">
              You&apos;re already registered for this event!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded shadow-md"
                onClick={() => router.push(`/companion/${eventId}/${year}`)}
              >
                Go to Event Companion
              </button>
              <button
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded shadow-md"
                onClick={() => (window.location.href = "/events")}
              >
                Upcoming Events
              </button>
            </div>
          </div>,
        );
      } else {
        return renderErrorText(
          <div className="text-center">
            <p className="text-l mb-4 text-white">
              You&apos;ve already registered!
            </p>
            <button
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded shadow-md"
              onClick={() => (window.location.href = "/events")}
            >
              Upcoming Events
            </button>
          </div>,
        );
      }
    } else if (isDeadlinePassed()) {
      return renderErrorText(
        <div className="text-center">
          <p className="text-l mb-4 text-white">
            Sorry, the deadline for registration has passed on{" "}
            {new Date(event.deadline).toDateString()}.
          </p>
          <button
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded shadow-md"
            onClick={() => (window.location.href = "/events")}
          >
            Upcoming Events
          </button>
        </div>,
      );
      // Event full
    } else if (isEventFull) {
      return renderErrorText(
        <>
          <div className="text-center">
            <p className="text-xl mb-4 text-white">
              Sorry, this event is full.
            </p>
            <p className="text-lg mb-4 text-white">
              Please check back for future events.
            </p>
            <button
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded shadow-md"
              onClick={() => (window.location.href = "/events")}
            >
              Upcoming Events
            </button>
          </div>
        </>,
      );
    }
    // members only
    else if (!hasMembership && event.pricing?.nonMembers === undefined) {
      return renderErrorText(
        <div className="text-center">
          <p className="text-l mb-4 text-white">
            Sorry, this event is for members only. To access the form, please
            sign in or register for a membership.
          </p>
          <button
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded shadow-md"
            onClick={() => (window.location.href = membershipHref)}
          >
            Register
          </button>
        </div>,
      );

      // regular
    } else {
      {
        event?.pricing?.nonMembers &&
          event?.pricing?.members &&
          event?.pricing?.members != event?.pricing?.nonMembers &&
          renderIsNonMemberDialog();
      }
      const definition = getRegistrationForm(event.registrationFormKey);

      if (!definition) {
        return renderErrorText(
          <div className="text-center">
            <p className="text-lg mb-4 text-white">
              This event&apos;s registration form is not available.
            </p>
            <p className="text-sm text-white/75">
              Please contact a BizTech exec for support.
            </p>
          </div>,
        );
      }

      const RegistrationForm = definition.Component;

      return {
        fullWidth: definition.fullWidth,
        content: (
          <RegistrationForm
            key={`${event.id};${event.year}`}
            event={event}
            user={user}
            hasMembership={hasMembership}
            submitting={isSubmitting}
            onSubmit={submitRegistration}
          />
        ),
      };
    }
  };

  const view = event ? renderConditionalViews() : null;

  return (
    <main
      className={
        view?.fullWidth
          ? "min-h-screen"
          : "bg-bt-blue-600 min-h-screen pb-8 md:pt-8 md:px-12 md:pb-12 lg:p-16"
      }
    >
      <div className="mx-auto flex flex-col">
        {regAlert}
        {view?.content}
      </div>
    </main>
  );
}
