import { Clock } from "lucide-react";
import { ToastAction } from "@/components/ui/toast";
import { toast } from "@/components/ui/use-toast";
import { type ChatRequest, getSlotRange } from "../chats";
import type { Partner } from "../data/partners";
import { useSaveChatRequests } from "../queries/chats";
import { formatTimeRange } from "../time";
import PersonAvatar from "./PersonAvatar";

export default function ChatRequests({
  partners,
  requests,
}: {
  partners: Partner[];
  requests: ChatRequest[];
}) {
  const { mutate: saveRequests } = useSaveChatRequests();

  const withdraw = (request: ChatRequest, name: string) => {
    saveRequests(requests.filter((other) => other !== request));
    toast({
      title: "Request withdrawn",
      description: `Your chat request to ${name} was withdrawn.`,
      action: (
        <ToastAction
          altText="Undo"
          onClick={() => saveRequests(requests)}
          className="border-0 px-0 text-xs font-semibold text-bp-accent hover:bg-transparent"
        >
          Undo
        </ToastAction>
      ),
    });
  };

  if (requests.length === 0) {
    return (
      <p className="mt-5 text-xs leading-[1.45] text-bp-muted">
        No pending requests. Find a partner to send your first one.
      </p>
    );
  }

  return (
    <ul>
      {requests.map((request) => {
        const partner = partners.find(({ id }) => id === request.partnerId);
        if (!partner) return null;

        return (
          <li
            key={partner.id}
            className="flex flex-col gap-3 border-b border-bp-border py-4"
          >
            <div className="flex items-center gap-3">
              <PersonAvatar name={partner.name} />
              <div>
                <h2 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
                  {partner.name}
                </h2>
                <p className="text-xs leading-[1.45] text-bp-muted">
                  {partner.role} at {partner.company}
                </p>
              </div>
            </div>
            <p className="flex items-center gap-2 text-xs font-medium">
              <Clock size={16} />
              Sat, Jan 30, {formatTimeRange(getSlotRange(request.slot))}
            </p>
            <p className="break-words border-l-2 border-bp-accent-soft pl-3 text-xs leading-[1.45] text-bp-muted">
              “{request.note}”
            </p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-bp-subtle">Waiting for a reply</span>
              <button
                type="button"
                aria-label={`Withdraw request to ${partner.name}`}
                onClick={() => withdraw(request, partner.name)}
                className="text-xs font-semibold text-bp-accent"
              >
                Withdraw
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
