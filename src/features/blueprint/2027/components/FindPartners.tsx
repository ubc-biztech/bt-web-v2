import { useState } from "react";
import Link from "next/link";
import { Clock, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  type ChatRequest,
  getActiveRequests,
  getSharedSlots,
  MAX_CHAT_REQUESTS,
} from "../chats";
import { BLUEPRINT_2027_PATH, DESKTOP_GRID } from "../constants";
import { attendeeInterests, type Partner } from "../data/partners";
import BluePrintButton from "./BluePrintButton";
import PartnerCard from "./PartnerCard";
import RequestQuota from "./RequestQuota";

const FILTERS = ["All", "Speakers", "Product", "Design", "VC"];
const MAX_RECOMMENDED = 3;

export default function FindPartners({
  partners,
  availability,
  requests,
}: {
  partners: Partner[];
  availability: string[];
  requests: ChatRequest[];
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(FILTERS[0]);

  const activeRequests = getActiveRequests(requests);
  const query = search.trim().toLowerCase();
  const availablePartners = partners.filter(
    (partner) =>
      activeRequests.some(({ partnerId }) => partnerId === partner.id) ||
      getSharedSlots(partner, availability, requests).length > 0,
  );
  const recommended = availablePartners
    .filter(({ interests }) =>
      interests.some((interest) => attendeeInterests.includes(interest)),
    )
    .slice(0, MAX_RECOMMENDED);
  const results = partners.filter(
    ({ name, role, company, type, interests }) =>
      `${name} ${role} ${company}`.toLowerCase().includes(query) &&
      (filter === "All" ||
        (filter === "Speakers" && type === "Speaker") ||
        interests.includes(filter)),
  );
  const renderPartner = (partner: Partner) => (
    <PartnerCard
      key={partner.id}
      partner={partner}
      availability={availability}
      requests={requests}
    />
  );

  return (
    <>
      <div className="border-b border-bp-border py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
            {MAX_CHAT_REQUESTS - activeRequests.length} of {MAX_CHAT_REQUESTS}{" "}
            requests left
          </h2>
          <RequestQuota used={activeRequests.length} />
        </div>
        <p className="mt-1.5 text-xs leading-[1.45] text-bp-muted">
          Chats are first come, first served.
        </p>
      </div>
      {availablePartners.length === 0 ? (
        <div className="mt-12 text-center">
          <h2 className="text-md font-semibold leading-tight tracking-[-0.02em]">
            No one’s free right now.
          </h2>
          <p className="mb-4 mt-2 text-xs leading-[1.45] text-bp-muted">
            No partners share your open times. Add more times, or check back
            since slots open up when people cancel.
          </p>
          <BluePrintButton asChild className="w-full lg:w-fit">
            <Link href={`${BLUEPRINT_2027_PATH}/chats/availability`}>
              <Clock size={16} />
              Edit availability
            </Link>
          </BluePrintButton>
        </div>
      ) : (
        <>
          <div className="relative mt-5">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-bp-muted"
            />
            <Input
              type="search"
              aria-label="Search partners and speakers"
              placeholder="Search partners & speakers"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 rounded-md border-0 border-b border-bp-border-strong bg-white/70 pl-10 text-bp-ink placeholder:text-bp-subtle"
            />
          </div>
          {!query && recommended.length > 0 && (
            <section className="mt-5">
              <h2 className="text-[12px] font-medium uppercase text-bp-accent">
                Recommended for you: {attendeeInterests.join(", ")}
              </h2>
              <ul className={DESKTOP_GRID}>{recommended.map(renderPartner)}</ul>
            </section>
          )}
          <section className="mt-5">
            <h2 className="text-[12px] font-medium uppercase text-bp-muted">
              All partners &amp; speakers ({results.length})
            </h2>
            <div
              role="group"
              aria-label="Filter partners"
              className="mt-2 flex gap-1 overflow-x-auto"
            >
              {FILTERS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={option === filter}
                  onClick={() => setFilter(option)}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium leading-[1.35] text-bp-ink aria-pressed:bg-bp-accent-soft aria-pressed:font-semibold aria-pressed:text-bp-accent"
                >
                  {option}
                </button>
              ))}
            </div>
            {results.length > 0 ? (
              <ul className={DESKTOP_GRID}>{results.map(renderPartner)}</ul>
            ) : (
              <p className="mt-4 text-xs text-bp-muted">No matches found.</p>
            )}
          </section>
        </>
      )}
    </>
  );
}
