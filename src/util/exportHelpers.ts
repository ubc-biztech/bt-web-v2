import { Registration } from "@/types/types";
import { Table } from "@tanstack/react-table";
import { PageOrientation } from "pdfmake/interfaces";

// Format timestamp to readable date string
function formatTimestamp(value: number): string {
  if (!value) return "";
  const date = new Date(value);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function exportToCSV(
  data: Record<string, unknown>[],
  fileName = "data",
) {
  if (!data.length) {
    console.error("No data to export");
    return;
  }
  const columns = Object.keys(data[0]);
  const header = columns.join(",");
  const csvRows = data.map((row) =>
    columns
      .map((col) => {
        const value = row[col];
        // Format timestamp columns
        if (
          (col === "updatedAt" || col === "createdAt") &&
          typeof value === "number"
        ) {
          return `"${formatTimestamp(value)}"`;
        }
        return `"${String(value ?? "").replace(/"/g, '""')}"`;
      })
      .join(","),
  );
  const csvContent = [header, ...csvRows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", fileName + ".csv");
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportToPDF(
  data: Record<string, unknown>[],
  fileName = "data",
) {
  const [{ default: pdfMake }, { default: pdfFonts }] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
  ]);
  // pdfmake 0.2.14 nests the fonts; newer 0.2 releases export the map directly.
  const fontBundle = pdfFonts as unknown as {
    pdfMake?: { vfs: typeof pdfMake.vfs };
  };
  pdfMake.vfs =
    fontBundle.pdfMake?.vfs ?? (pdfFonts as unknown as typeof pdfMake.vfs);

  const columns = Object.keys(data[0]);
  const rows = data.map((row) =>
    columns.map((col) => {
      const value = row[col];
      // Format timestamp columns
      if (
        (col === "updatedAt" || col === "createdAt") &&
        typeof value === "number"
      ) {
        return formatTimestamp(value);
      }
      return value == null ? "" : String(value);
    }),
  );
  const docDefinition = {
    pageOrientation: "landscape" as PageOrientation,
    content: [
      {
        table: {
          body: [columns, ...rows],
        },
      },
    ],
  };
  pdfMake.createPdf(docDefinition).download(fileName + ".pdf");
}

export function formatTableForExport(table: Table<Registration>) {
  const columns = table
    .getVisibleLeafColumns()
    .filter((column) => column.accessorFn);
  return table
    .getPrePaginationRowModel()
    .rows.map((row) =>
      Object.fromEntries(columns.map(({ id }) => [id, row.getValue(id)])),
    );
}
