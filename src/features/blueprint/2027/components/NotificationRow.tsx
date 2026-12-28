import Link from "next/link";
import { Bell, Building2, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { BLUEPRINT_2027_PATH } from "../constants";
import type { Notification } from "../data/notifications";

const types = {
  chat: { label: "Coffee chat", icon: Users },
  tour: { label: "Office tours", icon: Building2 },
  update: { label: "Event update", icon: Bell },
};

export default function NotificationRow({
  notification,
  read,
  onOpen,
}: {
  notification: Notification;
  read: boolean;
  onOpen: () => void;
}) {
  const { type, title, description, sent, page } = notification;
  const { label, icon: Icon } = types[type];

  return (
    <li className="-mx-5 border-b border-bp-border">
      <Link
        href={`${BLUEPRINT_2027_PATH}/${page}`}
        onClick={onOpen}
        className={cn(
          "relative flex gap-3 py-3.5 pl-[30px] pr-5",
          !read && "bg-bp-accent-wash",
        )}
      >
        {!read && (
          <span className="absolute left-3 top-7 size-1.5 rounded-full bg-bp-accent">
            <span className="sr-only">Unread</span>
          </span>
        )}
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg",
            read
              ? "bg-bp-sunken text-bp-muted"
              : "bg-bp-accent-soft text-bp-accent",
          )}
        >
          <Icon size={18} />
        </span>
        <div className="flex-1">
          <p
            className={cn(
              "text-[12px] font-medium uppercase",
              read ? "text-bp-subtle" : "text-bp-accent",
            )}
          >
            {label}
          </p>
          <h3 className="mt-0.5 text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
            {title}
          </h3>
          <p className="mt-0.5 text-xs leading-[1.45] text-bp-muted">
            {description}
          </p>
          <p className="mt-1 text-[12px] text-bp-subtle lg:hidden">{sent}</p>
        </div>
        <p className="hidden self-center text-[12px] text-bp-subtle lg:block">
          {sent}
        </p>
      </Link>
    </li>
  );
}
