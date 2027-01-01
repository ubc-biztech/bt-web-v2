"use client";

import { useState, useEffect, useMemo } from "react";
import { DataTableProps, SortingState, ColumnFiltersState } from "./types";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { TableComponent, TableHeader } from "./TableComponent";
import { TableHeader as TableActionsHeader } from "./TableHeader";
import { RegistrationsTableBody } from "./RegistrationsTableBody";
import { TableFooter } from "./TableFooter";
import { useColumnVisibility } from "./hooks/useColumnVisibility";
import { createColumns } from "./columns";
import { Registration } from "@/types/types";
import { DBRegistrationStatus } from "@/types";
import { QrCheckIn } from "../QrScanner/QrScanner";
import { getRegistrationView } from "@/components/EventsDashboard/RegistrationView";

export function DataTable({
  data,
  audience,
  onAudienceChange,
  setData,
  refreshTable,
  applyRegistrationStatuses,
  eventData,
  dynamicColumns = [],
  eventId,
  year,
}: DataTableProps<Registration>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [pageSize, setPageSize] = useState(10);
  const [isClient, setIsClient] = useState(false);
  const [isQrReaderToggled, setQrReaderToggled] = useState(false);
  const [status, setStatus] = useState("");
  const [globalFilter, setGlobalFilter] = useState("");

  const memoizedColumns = useMemo(
    () => createColumns(refreshTable, eventData, applyRegistrationStatuses),
    [refreshTable, eventData, applyRegistrationStatuses],
  );

  const allColumns = [...memoizedColumns, ...dynamicColumns];

  const { columnVisibility, setColumnVisibility } =
    useColumnVisibility(allColumns);

  const { rows: filteredData, waitlistedAttendees } = useMemo(
    () => getRegistrationView(data, audience, status),
    [data, audience, status],
  );
  useEffect(() => {
    setIsClient(true);
  }, []);

  const table = useReactTable<Registration>({
    data: filteredData,
    autoResetPageIndex: false,
    getRowId: (row) => row.id,
    columns: allColumns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onRowSelectionChange: setRowSelection,
    globalFilterFn: (row, columnId, filterValue) => {
      return String(row.getValue(columnId))
        .toLowerCase()
        .includes(filterValue.toLowerCase());
    },
    state: {
      sorting,
      columnFilters,
      rowSelection,
      columnVisibility,
      globalFilter,
    },
    onColumnVisibilityChange: setColumnVisibility,
    initialState: {
      pagination: {
        pageSize: pageSize,
      },
    },
    meta: {
      updateData: (rowIndex: number, columnId: string, value: any) => {
        setData((old) =>
          old.map((row, index) => {
            if (index === rowIndex) {
              return {
                ...old[rowIndex],
                [columnId]: value,
              };
            }
            return row;
          }),
        );
      },
    },
  });

  useEffect(() => {
    table.resetPageIndex();
  }, [table, audience, status, globalFilter, columnFilters, sorting]);

  // A status edit can remove the last row on the current page.
  const { pageIndex } = table.getState().pagination;
  const pageCount = table.getPageCount();
  useEffect(() => {
    if (pageIndex > 0 && pageIndex >= pageCount) {
      table.setPageIndex((current) =>
        Math.min(current, Math.max(0, pageCount - 1)),
      );
    }
  }, [table, pageIndex, pageCount]);

  if (!isClient) {
    return null;
  }

  return (
    <div className="space-y-4">
      <QrCheckIn
        event={{ id: eventId, year: year }}
        rows={data}
        onCheckedIn={(email) =>
          applyRegistrationStatuses([
            { email, registrationStatus: DBRegistrationStatus.CHECKED_IN },
          ])
        }
        isQrReaderToggled={isQrReaderToggled}
        setQrReaderToggled={setQrReaderToggled}
      />
      <TableActionsHeader
        table={table}
        isQrReaderToggled={isQrReaderToggled}
        setQrReaderToggled={setQrReaderToggled}
        refreshTable={refreshTable}
        applyRegistrationStatuses={applyRegistrationStatuses}
        audience={audience}
        onAudienceChange={onAudienceChange}
        status={status}
        onStatusChange={setStatus}
        excludesWaitlist={waitlistedAttendees > 0}
        globalFilter={globalFilter}
        setGlobalFilter={setGlobalFilter}
        eventId={eventId}
        year={year}
        isApplicationBased={eventData.isApplicationBased}
      />

      <TableComponent>
        <TableHeader table={table} />
        <RegistrationsTableBody table={table} refreshTable={refreshTable} />
      </TableComponent>

      <TableFooter
        table={table}
        pageSize={pageSize}
        setPageSize={setPageSize}
      />
    </div>
  );
}
