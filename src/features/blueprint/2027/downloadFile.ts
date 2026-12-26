export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

const escapeCell = (value: string) =>
  `"${value.replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;

export const downloadCsv = (name: string, rows: string[][]) =>
  downloadFile(
    name,
    rows.map((row) => row.map(escapeCell).join(",")).join("\r\n"),
    "text/csv",
  );
