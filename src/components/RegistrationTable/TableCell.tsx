import React, { useState, useEffect, ChangeEvent, memo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { CellContext } from "@tanstack/react-table";
import type { DataTableProps } from "./types";
import { ColumnMeta } from "./columns";
import { Registration } from "@/types/types";
import { updateRegistrationData, prepareUpdatePayload } from "@/lib/dbUtils";
import { NfcPopup } from "../NFCWrite/NFCPopup";
import { useUserNeedsCard } from "@/hooks/useUserNeedsCard";
import { APPLICATION_STATUS_OPTIONS } from "@/constants/registrations";
import {
  getStatusLabel,
  getStatusColor,
  isRegistrationStatus,
} from "@/lib/registrationStatus";

interface TableCellProps extends CellContext<Registration, unknown> {
  applyRegistrationStatuses?: DataTableProps<Registration>["applyRegistrationStatuses"];
  refreshTable: () => Promise<void>;
}

export const TableCell = memo(
  ({
    getValue,
    column,
    row,
    refreshTable,
    applyRegistrationStatuses,
  }: TableCellProps) => {
    const initialValue = getValue();
    const columnMeta = column.columnDef.meta as ColumnMeta;
    const [value, setValue] = useState(initialValue);

    // NFC popup state - controls when to show membership card writing interface
    const [showNfcPopup, setShowNfcPopup] = useState(false);

    useEffect(() => {
      setValue(initialValue);
    }, [initialValue, column.id, row.original.id]);

    const onBlur = async () => {
      let eventId = row.original["eventID;year"].slice(
        0,
        row.original["eventID;year"].indexOf(";"),
      );
      let year = row.original["eventID;year"].slice(
        row.original["eventID;year"].indexOf(";") + 1,
      );

      const body = prepareUpdatePayload(column.id, value, eventId, year);

      try {
        await updateRegistrationData(row.original.id, row.original.fname, body);
        await refreshTable();
      } catch (error) {
        console.error("Failed to update registration:", error);
      }
    };

    const onSelectChange = async (newValue: string) => {
      if (
        newValue === value ||
        !isRegistrationStatus(newValue) ||
        !applyRegistrationStatuses
      )
        return;

      let eventId = row.original["eventID;year"].slice(
        0,
        row.original["eventID;year"].indexOf(";"),
      );
      let year = row.original["eventID;year"].slice(
        row.original["eventID;year"].indexOf(";") + 1,
      );

      const body = prepareUpdatePayload(column.id, newValue, eventId, year);

      try {
        await updateRegistrationData(row.original.id, row.original.fname, body);
        applyRegistrationStatuses([
          { email: row.original.id, registrationStatus: newValue },
        ]);
      } catch (error) {
        console.error("Failed to update registration:", error);
      }
    };

    if (column.id === "registrationStatus" || column.id === "points") {
      if (columnMeta?.type === "select") {
        const status = typeof value === "string" ? value : "";

        return (
          <>
            <Select onValueChange={onSelectChange} value={status}>
              <SelectTrigger
                aria-label={`Registration status for ${row.original.id}`}
                className="h-8 gap-1 rounded-full border-none px-2 py-1 text-xs font-semibold text-bt-blue-600 sm:gap-2 sm:px-3"
                style={{
                  backgroundColor: getStatusColor(status),
                }}
              >
                <SelectValue>{getStatusLabel(status)}</SelectValue>
              </SelectTrigger>
              <SelectContent className="border-bt-blue-300 bg-bt-blue-500 text-white">
                {columnMeta.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        );
      } else if (columnMeta?.type === "number") {
        return (
          <Input
            type="number"
            value={value as number}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setValue(Number(e.target.value))
            }
            onBlur={onBlur}
            className="h-8 w-20 border-bt-blue-300 bg-bt-blue-500 text-bt-blue-0"
          />
        );
      }
    }

    const label =
      column.id === "applicationStatus"
        ? (APPLICATION_STATUS_OPTIONS.find(
            (option) => option.value === String(value).toLowerCase(),
          )?.label ?? value)
        : getStatusLabel(value as string);
    return <span>{label as string}</span>;
  },
  (prevProps, nextProps) => {
    return (
      prevProps.getValue() === nextProps.getValue() &&
      prevProps.column.id === nextProps.column.id &&
      prevProps.row.original.id === nextProps.row.original.id &&
      prevProps.row.original["eventID;year"] ===
        nextProps.row.original["eventID;year"]
    );
  },
);

TableCell.displayName = "TableCell";
