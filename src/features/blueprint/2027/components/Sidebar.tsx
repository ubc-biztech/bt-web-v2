import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import PersonAvatar from "./PersonAvatar";

export type SidebarGroup = {
  label: string;
  links: {
    href: string;
    label: string;
    icon: LucideIcon;
    hasBadge?: boolean;
  }[];
};

export default function Sidebar({
  tag,
  groups,
  activeHref,
  person,
}: {
  tag: string;
  groups: SidebarGroup[];
  activeHref: string;
  person: { name: string; href: string };
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col gap-7 overflow-y-auto border-r border-bp-border bg-white px-4 pb-5 pt-6 lg:flex">
      <div className="flex items-center gap-2.5 px-2">
        <Image
          src="/assets/2027/blueprint/biztech-logo.svg"
          alt="UBC BizTech"
          width={108}
          height={16}
          className="brightness-0"
        />
        <span className="rounded-full bg-bp-accent-soft px-2 py-[3px] text-[12px] font-semibold leading-tight text-bp-accent">
          {tag}
        </span>
      </div>
      {groups.map(({ label, links }) => (
        <nav key={label} aria-label={label} className="flex flex-col gap-0.5">
          <h2 className="px-3 pb-2 text-[12px] font-semibold uppercase leading-tight tracking-[0.06em] text-bp-subtle">
            {label}
          </h2>
          {links.map(({ href, label, icon: Icon, hasBadge }) => (
            <Link
              key={href}
              href={href}
              aria-current={href === activeHref ? "page" : undefined}
              className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-xs font-medium leading-tight text-bp-muted hover:bg-bp-sunken aria-[current=page]:bg-bp-accent-wash aria-[current=page]:font-semibold aria-[current=page]:text-bp-accent"
            >
              <Icon size={18} strokeWidth={1.75} absoluteStrokeWidth />
              {label}
              {hasBadge && (
                <span
                  role="status"
                  aria-label="Unread"
                  className="ml-auto size-2 rounded-full bg-bp-error"
                />
              )}
            </Link>
          ))}
        </nav>
      ))}
      <Link
        href={person.href}
        className="mt-auto flex items-center gap-2.5 rounded-xl border border-bp-border p-3 hover:bg-bp-sunken"
      >
        <PersonAvatar
          name={person.name}
          className="size-9 bg-bp-accent-soft text-bp-accent"
        />
        <span className="min-w-0 text-xs font-semibold leading-tight">
          <span className="block truncate">{person.name}</span>
          <span className="text-[12px] font-normal text-bp-subtle">{tag}</span>
        </span>
      </Link>
    </aside>
  );
}
