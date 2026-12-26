import { toast } from "@/components/ui/use-toast";
import { type ChatRequest, formatSlots, getSharedSlots } from "../chats";
import type { Partner } from "../data/partners";
import { useSaveChatRequests, useUpdateChatRequest } from "../queries/chats";
import { formatTime } from "../time";
import BluePrintButton from "./BluePrintButton";
import PersonIdentity from "./PersonIdentity";
import RequestChatDialog from "./RequestChatDialog";
import { showUndoToast } from "./showUndoToast";
import { DESKTOP_GRID } from "../constants";

const sections = [
  { status: "proposed", label: "Needs your answer" },
  { status: "declined", label: "Needs a new time" },
  { status: "pending", label: "Waiting for a reply" },
] as const;

const linkClassName = "text-xs font-semibold text-bp-muted";

export default function ChatRequests({
  partners,
  availability,
  requests,
}: {
  partners: Partner[];
  availability: string[];
  requests: ChatRequest[];
}) {
  const { mutate: saveRequests } = useSaveChatRequests();
  const updateRequest = useUpdateChatRequest();

  const removeRequest = (
    request: ChatRequest,
    title: string,
    description: string,
  ) => {
    saveRequests(requests.filter((other) => other !== request));
    showUndoToast({
      title,
      description,
      onUndo: () => saveRequests(requests),
    });
  };

  const visibleSections = sections.flatMap(({ status, label }) => {
    const items = requests.filter((request) => request.status === status);
    return items.length > 0 ? [{ label, status, items }] : [];
  });

  if (visibleSections.length === 0) {
    return (
      <p className="mt-5 text-xs leading-[1.45] text-bp-muted">
        No open requests. Find a partner to send one.
      </p>
    );
  }

  return visibleSections.map(({ label, status, items }) => (
    <section key={status} className="mt-5">
      <h2
        className={
          status === "pending"
            ? "text-[12px] font-medium uppercase text-bp-muted"
            : "text-[12px] font-medium uppercase text-bp-error"
        }
      >
        {label}
      </h2>
      <ul className={DESKTOP_GRID}>
        {items.map((request) => {
          const partner = partners.find(({ id }) => id === request.partnerId);
          if (!partner) return null;
          const { proposedSlot, slot } = request;
          const slots = getSharedSlots(partner, availability, requests);

          return (
            <li
              key={partner.id}
              className="flex flex-col gap-3 border-b border-bp-border py-4"
            >
              <PersonIdentity
                name={partner.name}
                subtitle={`${partner.role} at ${partner.company}`}
              />
              {status === "proposed" && proposedSlot && (
                <>
                  <p className="text-xs leading-[1.45]">
                    Can’t make {formatTime(slot)}. Proposed{" "}
                    {formatTime(proposedSlot)} instead.
                  </p>
                  <div className="flex items-center gap-4">
                    <BluePrintButton
                      variant="outline"
                      onClick={() => {
                        updateRequest(partner.id, {
                          status: "confirmed",
                          slot: proposedSlot,
                          proposedSlot: undefined,
                        });
                        toast({
                          title: "Chat confirmed",
                          description: `You’re meeting ${partner.name} at ${formatTime(proposedSlot)}.`,
                        });
                      }}
                    >
                      Accept {formatTime(proposedSlot)}
                    </BluePrintButton>
                    <button
                      type="button"
                      onClick={() =>
                        removeRequest(
                          request,
                          "New time declined",
                          "You get your request back.",
                        )
                      }
                      className={linkClassName}
                    >
                      Decline
                    </button>
                  </div>
                </>
              )}
              {status === "declined" && (
                <>
                  <p className="text-xs leading-[1.45]">
                    Can’t do {formatTime(slot)} anymore. Your request is back
                    {slots.length > 0
                      ? `, and you’re both free: ${formatSlots(slots)}.`
                      : "."}
                  </p>
                  <div className="flex items-center gap-4">
                    {slots.length > 0 && (
                      <RequestChatDialog
                        partner={partner}
                        slots={slots}
                        requests={requests}
                      >
                        <BluePrintButton variant="outline">
                          Pick a time
                        </BluePrintButton>
                      </RequestChatDialog>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        removeRequest(
                          request,
                          "Request dismissed",
                          `You can still request ${partner.name} again.`,
                        )
                      }
                      className={linkClassName}
                    >
                      Dismiss
                    </button>
                  </div>
                </>
              )}
              {status === "pending" && (
                <>
                  <p className="text-xs leading-[1.45]">
                    Requested {formatTime(slot)}
                  </p>
                  <button
                    type="button"
                    aria-label={`Withdraw request to ${partner.name}`}
                    onClick={() =>
                      removeRequest(
                        request,
                        "Request withdrawn",
                        "You get your request back.",
                      )
                    }
                    className={`self-start ${linkClassName}`}
                  >
                    Withdraw
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  ));
}
