import { useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import BluePrintLayout from "../BluePrintLayout";
import NotificationRow from "../components/NotificationRow";
import SmsSwitch from "../components/SmsSwitch";
import { BLUEPRINT_2027_PATH, SURFACE } from "../constants";
import { useMarkAsRead, useNotifications } from "../queries/notifications";

const FILTERS = [
  "All",
  "Unread",
  "Office tours",
  "Coffee chats",
  "Event updates",
] as const;

const filterTypes = {
  "Office tours": "tour",
  "Coffee chats": "chat",
  "Event updates": "update",
};

export default function BluePrintNotifications2027() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const notifications = useNotifications();
  const markAsRead = useMarkAsRead();

  const visible = notifications?.filter(({ type, read }) => {
    if (filter === "All") return true;
    return filter === "Unread" ? !read : type === filterTypes[filter];
  });
  const unread = visible?.filter(({ read }) => !read) ?? [];
  const sections = [
    { title: `New (${unread.length})`, items: unread },
    { title: "Earlier", items: visible?.filter(({ read }) => read) ?? [] },
  ].filter(({ items }) => items.length > 0);

  return (
    <BluePrintLayout
      title="Notifications"
      backLink={{ href: BLUEPRINT_2027_PATH, label: "Home" }}
    >
      <div className={cn("mt-4 rounded-2xl px-4 py-3.5", SURFACE)}>
        <SmsSwitch />
      </div>
      <div
        role="group"
        aria-label="Filter notifications"
        className="-mx-5 mt-4 flex gap-1.5 overflow-x-auto px-5"
      >
        {FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === filter}
            onClick={() => setFilter(option)}
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-bp-muted aria-pressed:bg-bp-accent-soft aria-pressed:font-semibold aria-pressed:text-bp-accent"
          >
            {option}
          </button>
        ))}
      </div>
      {sections.map(({ title, items }) => (
        <section key={title} className="mt-5">
          <div className="flex items-center justify-between pb-2">
            <h2 className="text-[12px] font-medium uppercase text-bp-subtle">
              {title}
            </h2>
            {items === unread && (
              <button
                type="button"
                onClick={() => markAsRead(unread.map(({ id }) => id))}
                className="flex items-center gap-1.5 text-xs font-semibold text-bp-accent"
              >
                <Check size={16} />
                Mark all as read
              </button>
            )}
          </div>
          <ul className="lg:mt-2 lg:overflow-hidden lg:rounded-2xl lg:border lg:border-bp-border lg:bg-white lg:px-5 lg:[&>li]:-mb-px">
            {items.map(({ read, ...notification }) => (
              <NotificationRow
                key={notification.id}
                notification={notification}
                read={read}
                onOpen={() => markAsRead([notification.id])}
              />
            ))}
          </ul>
        </section>
      ))}
      {visible?.length === 0 && (
        <div className="mt-14 flex flex-col items-center text-center">
          <Image
            src="/assets/2027/blueprint/bizbot-celebrate.png"
            alt=""
            width={104}
            height={120}
          />
          <h2 className="mt-4 text-md font-semibold tracking-[-0.02em]">
            You’re all{" "}
            <em className="font-source-serif text-lg font-normal">
              caught up.
            </em>
          </h2>
          <p className="mt-1.5 text-xs leading-[1.45] text-bp-muted">
            Updates about your tours, chats and room changes show up here.
          </p>
        </div>
      )}
    </BluePrintLayout>
  );
}
