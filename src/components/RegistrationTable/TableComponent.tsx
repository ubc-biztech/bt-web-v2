import React from "react";
import { Table, TableRow, TableHead } from "@/components/ui/table";
import { flexRender, Table as ReactTable } from "@tanstack/react-table";
import { cn } from "@/lib/utils";

interface TableComponentProps {
  children: React.ReactNode;
}

export const TableComponent: React.FC<TableComponentProps> = ({ children }) => (
  <div className="overflow-hidden rounded-lg border border-bt-blue-300">
    <Table>{children}</Table>
  </div>
);

interface TableHeaderProps<T> {
  table: ReactTable<T>;
}

export const TableHeader = <T,>({ table }: TableHeaderProps<T>) => (
  <thead>
    {table.getHeaderGroups().map((headerGroup) => (
      <TableRow
        key={headerGroup.id}
        className="border-bt-blue-300 bg-bt-blue-500 hover:bg-bt-blue-500"
      >
        {headerGroup.headers.map((header) => (
          <TableHead
            key={header.id}
            aria-sort={
              header.column.getIsSorted() === "asc"
                ? "ascending"
                : header.column.getIsSorted() === "desc"
                  ? "descending"
                  : undefined
            }
            className={cn(
              "h-11 truncate px-1.5 text-xs font-semibold text-bt-blue-0 sm:px-3 [&:has([role=checkbox])]:pr-1.5 sm:[&:has([role=checkbox])]:pr-3",
              header.column.id === "basicInformation_lname" &&
                table.getColumn("basicInformation_fname")?.getIsVisible() &&
                "hidden sm:table-cell",
              (table.getIsSomePageRowsSelected() ||
                table.getIsAllPageRowsSelected()) &&
                "bg-bt-blue-400",
            )}
            style={{
              maxWidth: "200px",
            }}
          >
            {header.isPlaceholder
              ? null
              : flexRender(header.column.columnDef.header, header.getContext())}
          </TableHead>
        ))}
      </TableRow>
    ))}
  </thead>
);
