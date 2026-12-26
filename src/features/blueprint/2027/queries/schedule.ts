import { getSlotRange } from "../chats";
import type { ScheduleSession } from "../schedule";
import { useChatRequests, usePartners } from "./chats";
import { useIsPartner, useStudentChats } from "./partner";
import { useProgram } from "./sessions";
import { useBookedTours, useTourPhase } from "./tours";

const createChatSession = (
  id: string,
  name: string,
  slot: string,
  location = "Coffee corner",
): ScheduleSession => ({
  id,
  type: "chat",
  title: `Chat with ${name}`,
  ...getSlotRange(slot),
  location,
  status: "added",
});

export function useMySchedule() {
  const program = useProgram();
  const isPartner = useIsPartner();
  const bookedTours = useBookedTours();
  const { data: phase } = useTourPhase();
  const { data: partners } = usePartners();
  const { data: requests } = useChatRequests();
  const { data: studentChats } = useStudentChats();

  if (
    !program ||
    isPartner === undefined ||
    !bookedTours ||
    !phase ||
    !partners ||
    !requests ||
    !studentChats
  ) {
    return undefined;
  }

  const saved = program.filter(({ status }) => status);

  if (isPartner) {
    const chats = studentChats
      .filter(({ status }) => status === "confirmed")
      .map(({ id, name, slot, location }) =>
        createChatSession(id, name, slot, location),
      );
    return {
      program,
      mySchedule: [...saved, ...chats],
      waitingForTours: false,
    };
  }

  const waitingForTours = phase === "PHASE_1";
  const tours = bookedTours.flatMap(
    ({
      id,
      company,
      description,
      startDate,
      endDate,
      elocation,
    }): ScheduleSession[] =>
      startDate && endDate && !waitingForTours
        ? [
            {
              id,
              type: "tour",
              title: `${company} office tour`,
              description,
              startDate,
              endDate,
              location: elocation,
              status: "added",
            },
          ]
        : [],
  );
  const chats = requests.flatMap(({ partnerId, slot, status, location }) => {
    const partner = partners.find(({ id }) => id === partnerId);
    return partner && (status === "confirmed" || status === "met")
      ? [createChatSession(partnerId, partner.name, slot, location)]
      : [];
  });

  return {
    program,
    mySchedule: [...saved, ...tours, ...chats],
    waitingForTours,
  };
}
