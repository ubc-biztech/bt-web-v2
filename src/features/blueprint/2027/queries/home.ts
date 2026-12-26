import { useChatAvailability, useChatRequests, usePartners } from "./chats";
import {
  useIsPartner,
  usePartnerAvailability,
  useStudentChats,
} from "./partner";
import { usePreview } from "./preview";
import { useSaveStored, useStored } from "./storage";
import { useSubmittedTourRanking, useTourPhase } from "./tours";
import type { HomeStep } from "../components/NextStep";

const SMS_NUDGE_KEY = "sms-nudge-dismissed";

export interface HomeChat {
  id: string;
  name: string;
  subtitle: string;
  slot: string;
  location?: string;
  met: boolean;
}

export const useSmsNudgeDismissed = () =>
  useStored<boolean>(SMS_NUDGE_KEY, false);

export const useDismissSmsNudge = () => useSaveStored<boolean>(SMS_NUDGE_KEY);

export function useHasPass() {
  const { data: pass, isSuccess } = usePreview("pass");
  return isSuccess ? pass !== "none" : undefined;
}

export function useHomeChats() {
  const isPartner = useIsPartner();
  const { data: partners } = usePartners();
  const { data: requests } = useChatRequests();
  const { data: studentChats } = useStudentChats();

  if (isPartner === undefined || !partners || !requests || !studentChats) {
    return undefined;
  }

  const chats: HomeChat[] = isPartner
    ? studentChats
        .filter(({ status }) => status === "confirmed")
        .map((chat) => ({ ...chat, subtitle: chat.program, met: true }))
    : requests.flatMap(({ partnerId, slot, location, status }) => {
        const partner = partners.find(({ id }) => id === partnerId);
        return partner && (status === "confirmed" || status === "met")
          ? {
              id: partnerId,
              name: partner.name,
              subtitle: `${partner.role} at ${partner.company}`,
              slot,
              location,
              met: status === "met",
            }
          : [];
      });

  return {
    chats: chats.sort((a, b) => a.slot.localeCompare(b.slot)),
    waitingCount: isPartner
      ? studentChats.filter(
          ({ status, requestedSlot }) => status === "pending" || requestedSlot,
        ).length
      : requests.filter(
          ({ status }) => status === "proposed" || status === "declined",
        ).length,
  };
}

export function useHomeSteps(): HomeStep[] | undefined {
  const isPartner = useIsPartner();
  const { data: ranking } = useSubmittedTourRanking();
  const { data: phase } = useTourPhase();
  const { data: availability } = useChatAvailability();
  const { data: requests } = useChatRequests();
  const { data: partnerAvailability } = usePartnerAvailability();

  if (
    isPartner === undefined ||
    !ranking ||
    !phase ||
    availability === undefined ||
    !requests ||
    !partnerAvailability
  ) {
    return undefined;
  }

  if (isPartner) {
    return [
      {
        title: "Open your chat times",
        description: "Students can only request times you open.",
        action: "Set my availability",
        page: "chats/availability",
        done: partnerAvailability.length > 0,
        doneTitle: "Chat times open",
      },
    ];
  }

  const rankingStep = {
    title: "Rank your top 3 office tours",
    description: "Closes Thu, Jan 14 at 11:59 PM. First come, first served.",
    action: "Start ranking",
    page: "tours",
    done: ranking.length > 0,
    doneTitle: "Office tours ranked",
  };

  return [
    ...(phase === "PHASE_1" ? [rankingStep] : []),
    {
      title: "Pick your coffee chat times",
      description: "15-minute chats with partners on Sat, Jan 30.",
      action: "Set my availability",
      page: "chats",
      done: availability !== null,
      doneTitle: "Coffee chat times set",
    },
    {
      title: "Request your coffee chats",
      description: "Send up to 5 requests. Partners accept or decline.",
      action: "Find partners",
      page: "chats",
      done: requests.length > 0,
      doneTitle: "Coffee chats requested",
    },
  ];
}
