import { useState } from "react";
import type { Table } from "@tanstack/react-table";
import type { Registration } from "@/types/types";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AudienceSelect,
  FilterSelect,
  type AudienceProps,
} from "@/components/EventsDashboard/RegistrationView";
import { RegistrationStatusConfig } from "@/lib/registrationStatus";

const fields = [
  { id: "basicInformation_year", label: "Year standing" },
  { id: "basicInformation_faculty", label: "Faculty" },
  { id: "basicInformation_major", label: "Major" },
];

export interface RegistrationFilterProps extends AudienceProps {
  table: Table<Registration>;
  status: string;
  onStatusChange: (value: string) => void;
  excludesWaitlist: boolean;
  globalFilter: string;
  setGlobalFilter: (value: string) => void;
}

export function RegistrationFilters({
  table,
  audience,
  onAudienceChange,
  status,
  onStatusChange,
  excludesWaitlist,
  globalFilter,
  setGlobalFilter,
}: RegistrationFilterProps) {
  const [showFilters, setShowFilters] = useState(false);
  const rows = table.getPreFilteredRowModel().rows;
  const filterCount = table.getState().columnFilters.length;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 items-end gap-3 lg:grid-cols-[10rem_12rem_minmax(0,1fr)_7rem]">
        <AudienceSelect
          audience={audience}
          onAudienceChange={onAudienceChange}
        />
        <FilterSelect label="Status" value={status} onChange={onStatusChange}>
          <option value="">
            {excludesWaitlist ? "Except waitlisted" : "All statuses"}
          </option>
          {Object.entries(RegistrationStatusConfig).map(
            ([value, { label }]) => (
              <option value={value} key={value}>
                {value === "acceptedComplete" ? "Confirmed" : label}
              </option>
            ),
          )}
        </FilterSelect>
        <div className="col-span-2 flex min-w-0 items-end gap-3">
          <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-xs font-medium text-bt-blue-0">
            Search
            <span className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-bt-blue-100"
              />
              <Input
                type="search"
                aria-label="Search registrations"
                placeholder="Keyword"
                value={globalFilter}
                onChange={(event) => setGlobalFilter(event.target.value)}
                className="border-bt-blue-300 bg-bt-blue-500 pl-9 text-white placeholder:text-bt-blue-100 hover:border-bt-blue-200"
              />
            </span>
          </label>
          <Button
            variant="outline"
            className="w-28 gap-2 border-bt-blue-300 bg-bt-blue-500 px-2 shadow-none"
            aria-expanded={showFilters}
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters{filterCount > 0 && ` (${filterCount})`}
          </Button>
        </div>
      </div>
      {showFilters && (
        <div className="grid grid-cols-2 items-end gap-3 lg:grid-cols-[10rem_12rem_minmax(0,1fr)_7rem]">
          {fields.map(({ id, label }) => {
            const column = table.getColumn(id);
            const value = (column?.getFilterValue() as string) || "";
            const options = Array.from(
              new Set([
                value,
                ...rows.map((row) => String(row.getValue(id) ?? "")),
              ]),
            )
              .filter(Boolean)
              .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
            return (
              <FilterSelect
                key={id}
                label={label}
                value={value}
                onChange={(next) => column?.setFilterValue(next || undefined)}
              >
                <option value="">All</option>
                {options.map((option) => (
                  <option value={option} key={option}>
                    {option}
                  </option>
                ))}
              </FilterSelect>
            );
          })}
          <Button
            variant="ghost"
            className="text-bt-green-300"
            disabled={!filterCount}
            onClick={() => table.resetColumnFilters()}
          >
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
