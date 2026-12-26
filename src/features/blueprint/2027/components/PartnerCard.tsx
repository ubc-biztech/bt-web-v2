import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  type ChatRequest,
  formatSlots,
  getActiveRequests,
  getSharedSlots,
  MAX_CHAT_REQUESTS,
} from "../chats";
import { BLUEPRINT_2027_PATH } from "../constants";
import type { Partner } from "../data/partners";
import BluePrintButton from "./BluePrintButton";
import PersonIdentity from "./PersonIdentity";
import RequestChatDialog from "./RequestChatDialog";

export default function PartnerCard({
  partner,
  availability,
  requests,
}: {
  partner: Partner;
  availability: string[];
  requests: ChatRequest[];
}) {
  const activeRequests = getActiveRequests(requests);
  const request = activeRequests.find(
    ({ partnerId }) => partnerId === partner.id,
  );
  const slots = getSharedSlots(partner, availability, requests);
  const unavailable = !request && slots.length === 0;
  const status = request
    ? `${request.status === "pending" || request.status === "proposed" ? "Requested" : "Chat"} for ${formatSlots([request.slot])}`
    : slots.length > 0
      ? `You’re both free: ${formatSlots(slots)}`
      : partner.slots.length > 0
        ? "No shared times yet"
        : "Hasn’t opened times yet";

  return (
    <li
      className={cn(
        "flex flex-col gap-3 border-b border-bp-border py-4",
        unavailable && "opacity-55",
      )}
    >
      <Link href={`${BLUEPRINT_2027_PATH}/chats/partners/${partner.id}`}>
        <PersonIdentity
          name={partner.name}
          subtitle={`${partner.role} at ${partner.company}`}
        />
      </Link>
      <p className="flex items-center gap-2 text-xs font-medium leading-[1.35] text-bp-success">
        <Image
          src="/assets/2027/blueprint/star-success.svg"
          alt=""
          width={8}
          height={8}
        />
        {status}
      </p>
      <div className="flex items-center gap-2">
        {partner.interests.map((interest) => (
          <span
            key={interest}
            className="rounded-md bg-bp-sunken px-2 py-1 text-[12px] font-medium leading-[1.3] text-bp-muted"
          >
            {interest}
          </span>
        ))}
        <RequestChatDialog partner={partner} slots={slots} requests={requests}>
          <BluePrintButton
            variant="outline"
            aria-label={`Request chat with ${partner.name}`}
            disabled={
              Boolean(request) ||
              unavailable ||
              activeRequests.length >= MAX_CHAT_REQUESTS
            }
            className="ml-auto px-3.5"
          >
            {request
              ? request.status === "pending" || request.status === "proposed"
                ? "Requested"
                : "Booked"
              : "Request chat"}
          </BluePrintButton>
        </RequestChatDialog>
      </div>
    </li>
  );
}
