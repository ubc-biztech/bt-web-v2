import Link from "next/link";
import { ChevronRight, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { getSlotRange } from "../chats";
import { BLUEPRINT_2027_PATH, DESKTOP_PANEL } from "../constants";
import type { HomeChat } from "../queries/home";
import { formatTimeRange } from "../time";
import HomeSection from "./HomeSection";
import PersonIdentity from "./PersonIdentity";

export default function HomeChats({
  chats,
  waitingCount,
}: {
  chats: HomeChat[];
  waitingCount: number;
}) {
  return (
    <HomeSection
      title="Your coffee chats"
      link={{ page: "chats", label: "View all" }}
    >
      {waitingCount > 0 && (
        <Link
          href={`${BLUEPRINT_2027_PATH}/chats`}
          className="mb-1 flex items-center lg:mb-3 justify-between rounded-xl bg-bp-accent-wash p-3.5 text-xs font-semibold text-bp-accent"
        >
          {waitingCount} {waitingCount === 1 ? "chat needs" : "chats need"} your
          answer
          <ChevronRight size={16} />
        </Link>
      )}
      {chats.length === 0 && (
        <p
          className={cn(
            "text-xs leading-[1.45] text-bp-muted lg:py-5",
            DESKTOP_PANEL,
          )}
        >
          Confirmed chats show up here.
        </p>
      )}
      <ul
        className={cn(
          "divide-y divide-bp-border",
          chats.length > 0 && DESKTOP_PANEL,
        )}
      >
        {chats.map(({ id, name, subtitle, slot, location }) => (
          <li key={id}>
            <Link
              href={`${BLUEPRINT_2027_PATH}/chats`}
              className="flex items-center justify-between gap-3 py-3.5"
            >
              <div>
                <PersonIdentity name={name} subtitle={subtitle} />
                <p className="ml-14 mt-0.5 flex items-center gap-1.5 text-[12px] font-medium">
                  <Clock size={14} className="shrink-0 text-bp-muted" />
                  {formatTimeRange(getSlotRange(slot))}, {location}
                </p>
              </div>
              <ChevronRight size={18} className="shrink-0 text-bp-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
