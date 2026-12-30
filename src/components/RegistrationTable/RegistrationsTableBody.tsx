import React from "react";
import { cn } from "@/lib/utils";
import { TableBody, TableRow, TableCell } from "@/components/ui/table";
import { flexRender, Table } from "@tanstack/react-table";

interface RegistrationsTableBodyProps<T> {
  table: Table<T>;
  refreshTable: () => Promise<void>;
}

export const RegistrationsTableBody = <T,>({
  table,
  refreshTable,
}: RegistrationsTableBodyProps<T>) => (
  <TableBody className="text-bt-blue-0">
    {table.getRowModel().rows?.length ? (
      table.getRowModel().rows.map((row) => (
        <TableRow
          key={row.id}
          data-state={row.getIsSelected() && "selected"}
          className="border-bt-blue-300/60 hover:bg-bt-blue-500/60 data-[state=selected]:bg-bt-blue-400"
        >
          {row.getVisibleCells().map((cell) => (
            <TableCell
              key={cell.id}
              className={cn(
                "max-w-96 truncate px-1.5 py-2.5 text-sm sm:px-3 [&:has([role=checkbox])]:pr-1.5 sm:[&:has([role=checkbox])]:pr-3",
                cell.column.id === "basicInformation_lname" &&
                  table.getColumn("basicInformation_fname")?.getIsVisible() &&
                  "hidden sm:table-cell",
              )}
            >
              {flexRender(cell.column.columnDef.cell, {
                ...cell.getContext(),
                refreshTable,
              })}
            </TableCell>
          ))}
        </TableRow>
      ))
    ) : (
      <TableRow>
        <TableCell
          colSpan={table.getVisibleLeafColumns().length}
          className="h-24 text-center"
        >
          No matching registrations.
        </TableCell>
      </TableRow>
    )}
  </TableBody>
);
