import type { ReactNode } from "react";
import Image from "next/image";
import { Clock, MapPin } from "lucide-react";
import { getSlotRange } from "../chats";
import { formatTimeRange } from "../time";
import PersonIdentity from "./PersonIdentity";

export default function ChatCard({
  label,
  name,
  subtitle,
  slot,
  location,
  banner,
  children,
}: {
  label: string;
  name: string;
  subtitle: string;
  slot: string;
  location?: string;
  banner?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 border-b border-bp-border py-5">
      <p className="flex items-center gap-2 text-[12px] font-medium uppercase text-bp-success">
        <Image
          src="/assets/2027/blueprint/star-success.svg"
          alt=""
          width={8}
          height={8}
        />
        {label}
      </p>
      <PersonIdentity name={name} subtitle={subtitle}>
        <h2 className="text-md font-semibold leading-tight tracking-[-0.02em]">
          Chat with {name}
        </h2>
      </PersonIdentity>
      {banner}
      <ul className="flex flex-col gap-2.5 text-xs font-medium">
        <li className="flex items-center gap-2">
          <Clock size={16} className="text-bp-muted" />
          Sat, Jan 30, {formatTimeRange(getSlotRange(slot))}
        </li>
        <li className="flex items-center gap-2">
          <MapPin size={16} className="text-bp-muted" />
          {location}
        </li>
      </ul>
      {children}
    </li>
  );
}
