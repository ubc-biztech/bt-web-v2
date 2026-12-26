import { toast } from "@/components/ui/use-toast";
import { type ChatRequest, getSharedSlots } from "../chats";
import type { Partner } from "../data/partners";
import { useSaveChatRequests } from "../queries/chats";
import ConfirmedChat from "./ConfirmedChat";
import { DESKTOP_GRID } from "../constants";

export default function ConfirmedChats({
  partners,
  availability,
  requests,
  now,
  onFindPartner,
}: {
  partners: Partner[];
  availability: string[];
  requests: ChatRequest[];
  now: number;
  onFindPartner: () => void;
}) {
  const { mutate: saveRequests } = useSaveChatRequests();
  const chats = requests
    .filter(({ status }) => status === "confirmed" || status === "met")
    .sort((a, b) => a.slot.localeCompare(b.slot));

  if (chats.length === 0) {
    return (
      <p className="mt-5 text-xs leading-[1.45] text-bp-muted">
        No confirmed chats yet. They show up here once a partner accepts.
      </p>
    );
  }

  return (
    <ul className={DESKTOP_GRID}>
      {chats.map((request) => {
        const partner = partners.find(({ id }) => id === request.partnerId);
        return (
          partner && (
            <ConfirmedChat
              key={partner.id}
              partner={partner}
              request={request}
              slots={getSharedSlots(partner, availability, requests)}
              now={now}
              onCancel={() => {
                saveRequests(requests.filter((other) => other !== request));
                toast({
                  title: "Chat cancelled",
                  description: "You get your request back.",
                });
              }}
              onFindPartner={onFindPartner}
            />
          )
        );
      })}
    </ul>
  );
}
