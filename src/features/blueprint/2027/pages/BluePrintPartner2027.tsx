import type { DynamicPageProps } from "@/constants/companion-events";
import { cn } from "@/lib/utils";
import BluePrintLayout from "../BluePrintLayout";
import {
  formatSlots,
  getActiveRequests,
  getSharedSlots,
  MAX_CHAT_REQUESTS,
} from "../chats";
import BluePrintButton from "../components/BluePrintButton";
import PersonAvatar from "../components/PersonAvatar";
import RequestChatDialog from "../components/RequestChatDialog";
import RequestQuota from "../components/RequestQuota";
import { BLUEPRINT_2027_PATH } from "../constants";
import { attendeeInterests } from "../data/partners";
import {
  useChatAvailability,
  useChatRequests,
  usePartners,
} from "../queries/chats";

const backLink = {
  href: `${BLUEPRINT_2027_PATH}/chats`,
  label: "Find partners",
};
const headingClassName =
  "mb-2 mt-5 text-sm font-semibold leading-[1.35] tracking-[-0.01em]";

export default function BluePrintPartner2027({ params }: DynamicPageProps) {
  const { data: partners } = usePartners();
  const { data: availability } = useChatAvailability();
  const { data: requests } = useChatRequests();
  const partner = partners?.find(({ id }) => id === params.partnerId);

  if (!partner || availability === undefined || !requests) {
    return (
      <BluePrintLayout
        narrow
        title={partners && !partner ? "Partner not found" : "Partner"}
        backLink={backLink}
        hideTitle={!partners || Boolean(partner)}
      />
    );
  }

  const activeRequests = getActiveRequests(requests);
  const request = activeRequests.find(
    ({ partnerId }) => partnerId === partner.id,
  );
  const slots = getSharedSlots(partner, availability ?? [], requests);
  const sharedInterests = partner.interests.filter((interest) =>
    attendeeInterests.includes(interest),
  );
  const left = MAX_CHAT_REQUESTS - activeRequests.length;

  return (
    <BluePrintLayout narrow title={partner.name} backLink={backLink} hideTitle>
      <div className="flex flex-col items-center gap-2 text-center">
        <PersonAvatar name={partner.name} className="size-[88px] text-lg" />
        <h1 className="text-md font-semibold leading-tight tracking-[-0.02em]">
          {partner.name}
        </h1>
        <p className="text-xs text-bp-muted">
          {partner.role} at {partner.company}
        </p>
        <span className="rounded-full bg-bp-accent-wash px-2.5 py-1 text-[12px] font-medium text-bp-accent">
          {partner.type}
        </span>
      </div>
      <h2 className={headingClassName}>Short bio</h2>
      <p className="text-xs leading-[1.45] text-bp-muted">{partner.bio}</p>
      <h2 className={headingClassName}>Areas of interest or expertise</h2>
      <ul className="flex flex-wrap gap-1.5">
        {partner.interests.map((interest) => (
          <li
            key={interest}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium leading-[1.35]",
              sharedInterests.includes(interest)
                ? "border-bp-accent-wash bg-bp-accent-wash text-bp-accent"
                : "border-bp-border",
            )}
          >
            {interest}
          </li>
        ))}
      </ul>
      {sharedInterests.length > 0 && (
        <p className="mt-2 text-[12px] text-bp-subtle">
          You both picked {sharedInterests.join(" and ")}.
        </p>
      )}
      <h2 className={headingClassName}>You’re both free on Saturday</h2>
      <p className="text-xs text-bp-muted">
        {request
          ? `Your chat is ${request.status === "confirmed" || request.status === "met" ? "booked" : "requested"} for ${formatSlots([request.slot])}.`
          : slots.length > 0
            ? formatSlots(slots)
            : "No shared times yet."}
      </p>
      <RequestChatDialog partner={partner} slots={slots} requests={requests}>
        <BluePrintButton
          disabled={Boolean(request) || slots.length === 0 || left === 0}
          className="mt-5 w-full"
        >
          {request ? "Chat already requested" : "Request a chat"}
        </BluePrintButton>
      </RequestChatDialog>
      <p className="mt-2 flex items-center gap-2 rounded-[10px] bg-bp-sunken/50 px-3 py-2.5 text-xs font-medium text-bp-muted">
        <RequestQuota used={activeRequests.length} />
        {left} of {MAX_CHAT_REQUESTS} requests left
      </p>
    </BluePrintLayout>
  );
}
