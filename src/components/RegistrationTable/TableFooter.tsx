import React from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import type { Registration } from "@/types/types";
import type { Table } from "@tanstack/react-table";
import {
  exportToCSV,
  exportToPDF,
  formatTableForExport,
} from "@/util/exportHelpers";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/router";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
} from "lucide-react";

interface TableFooterProps {
  table: Table<Registration>;
  pageSize: number;
  setPageSize: (size: number) => void;
}

export const TableFooter: React.FC<TableFooterProps> = ({
  table,
  pageSize,
  setPageSize,
}) => {
  const router = useRouter();
  const total = table.getFilteredRowModel().rows.length;
  const offset = table.getState().pagination.pageIndex * pageSize;

  const { toast } = useToast();
  const [exporting, setExporting] = React.useState(false);
  const handleExport = async (format: string) => {
    setExporting(true);
    try {
      const rows = formatTableForExport(table);
      const fileName = `${router.query.eventId}_${router.query.year}`;
      if (format === "pdf") {
        await exportToPDF(rows, fileName);
      } else {
        exportToCSV(rows, fileName);
      }
    } catch {
      toast({
        description: "Couldn’t export registrations. Try again.",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            disabled={
              exporting ||
              !total ||
              !table.getVisibleLeafColumns().some((column) => column.accessorFn)
            }
            className="gap-2 border-bt-blue-300 bg-bt-blue-500 px-3 shadow-none"
          >
            <Download className="h-4 w-4" />
            <div className="font-semibold">
              {exporting ? "Preparing export…" : "Export Files"}
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="border-bt-blue-300 bg-bt-blue-500">
          <DropdownMenuItem onClick={() => handleExport("csv")}>
            Export as CSV
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleExport("pdf")}>
            Export as PDF
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="flex items-center gap-4 sm:ml-auto">
        <Select
          value={pageSize.toString()}
          onValueChange={(value) => {
            setPageSize(Number(value));
            table.setPageSize(Number(value));
          }}
        >
          <SelectTrigger
            aria-label="Rows per page"
            className="gap-2 border-bt-blue-300 bg-bt-blue-500 text-bt-blue-0"
          >
            <SelectValue placeholder={`${pageSize} Rows`} />
          </SelectTrigger>
          <SelectContent className="border-bt-blue-300 bg-bt-blue-500">
            {[10, 25, 50, 100, 1000].map((size) => (
              <SelectItem key={size} value={size.toString()}>
                {size} Rows
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex w-full items-center justify-center gap-1 text-bt-blue-0 sm:w-auto [&_button]:h-9 [&_button]:w-9 [&_button]:text-bt-blue-0 [&_svg]:h-4 [&_svg]:w-4">
        <Button
          aria-label="First page"
          variant="ghost"
          size="icon"
          onClick={() => table.setPageIndex(0)}
          disabled={!table.getCanPreviousPage()}
        >
          <ChevronsLeft />
        </Button>
        <Button
          aria-label="Previous page"
          variant="ghost"
          size="icon"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          <ChevronLeft />
        </Button>
        <span className="px-2 text-xs tabular-nums">
          {total
            ? `${offset + 1}–${Math.min(offset + pageSize, total)} of ${total}`
            : "0 of 0"}
        </span>
        <Button
          aria-label="Next page"
          variant="ghost"
          size="icon"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          <ChevronRight />
        </Button>
        <Button
          aria-label="Last page"
          variant="ghost"
          size="icon"
          onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          disabled={!table.getCanNextPage()}
        >
          <ChevronsRight />
        </Button>
      </div>
    </div>
  );
};
