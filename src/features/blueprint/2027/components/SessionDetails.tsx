import { Check, MapPin } from "lucide-react";
import type { ScheduleSession } from "../schedule";

export function SessionLabel({ session }: { session: ScheduleSession }) {
  const labels = {
    core: "Included for everyone",
    tour: "Office tour, booked",
    optional: session.status === "added" && "In your schedule",
  };
  const label = labels[session.type];

  return label ? (
    <p className="flex items-center gap-1 text-[12px] font-medium leading-[1.3] text-bp-muted">
      <Check size={12} />
      {label}
    </p>
  ) : (
    <p className="text-[12px] font-semibold uppercase leading-[1.3] tracking-[0.06em] text-bp-accent">
      Optional
    </p>
  );
}

export default function SessionDetails({
  session,
}: {
  session: ScheduleSession;
}) {
  return (
    <>
      <p className="flex items-center gap-1 text-xs font-medium leading-[1.35] text-bp-accent">
        <MapPin size={14} />
        {session.location}
      </p>
      {session.description && (
        <p className="text-xs leading-[1.45] text-bp-muted">
          {session.description}
        </p>
      )}
      {session.speakers?.map(({ name, role }) => (
        <div key={name} className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-full bg-[#e0e3ff] text-[11px] font-semibold uppercase text-[#4338ca]">
            {name.slice(0, 2)}
          </span>
          <div className="leading-[1.35]">
            <p className="text-xs font-semibold tracking-[-0.01em]">{name}</p>
            {role && <p className="text-[12px] text-bp-muted">{role}</p>}
          </div>
        </div>
      ))}
    </>
  );
}
