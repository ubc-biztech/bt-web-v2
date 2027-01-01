import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import type { Registration } from "@/types/types";
import { isWaitlisted } from "@/lib/registrationStatus";

export type Audience = "attendees" | "partners" | "all";

export interface AudienceProps {
  audience: Audience;
  onAudienceChange: (value: Audience) => void;
}

// Keep the existing attendee view off the waitlist unless explicitly requested.
export function getRegistrationView(
  registrations: Registration[],
  audience: Audience,
  status = "",
) {
  let waitlistedAttendees = 0;
  const rows = registrations.filter((row) => {
    if (audience === "partners" && !row.isPartner) return false;
    if (audience === "attendees") {
      if (row.isPartner) return false;
      if (isWaitlisted(row.registrationStatus)) {
        waitlistedAttendees++;
        if (!status) return false;
      }
    }
    return !status || row.registrationStatus === status;
  });
  return { rows, waitlistedAttendees };
}

export function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-bt-blue-0">
      {label}
      <span className="relative">
        <select
          aria-label={label}
          className="h-10 w-full appearance-none truncate rounded-md border border-bt-blue-300 bg-bt-blue-500 pl-3 pr-8 text-sm font-medium text-white hover:border-bt-blue-200 focus-visible:outline-bt-green-300"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-bt-blue-100"
        />
      </span>
    </label>
  );
}

export function AudienceSelect({ audience, onAudienceChange }: AudienceProps) {
  return (
    <FilterSelect
      label="Audience"
      value={audience}
      onChange={(value) => onAudienceChange(value as Audience)}
    >
      <option value="attendees">Attendees</option>
      <option value="partners">Partners</option>
      <option value="all">All</option>
    </FilterSelect>
  );
}
