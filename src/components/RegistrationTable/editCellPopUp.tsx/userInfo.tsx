import type React from "react";
import { Row, Table } from "@tanstack/react-table";
import { YEAR_STANDING_LABELS } from "@/constants/registrations";
import SelectCell from "./userPopupEdit";
import { ColumnMeta } from "../columns";
import { Registration } from "@/types/types";

interface EditCellProps {
  row: Row<Registration>;
  table: Table<Registration>;
  refreshTable: () => Promise<void>;
}

function detailValue(key: string, value: unknown) {
  if (value == null || value === "") return "—";
  if (
    (key === "createdAt" || key === "updatedAt") &&
    typeof value === "number"
  ) {
    return new Date(value).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }
  if (key === "year")
    return YEAR_STANDING_LABELS[String(value)] || String(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ") || "—";
  return String(value);
}

const UserInfo: React.FC<EditCellProps> = ({ row, table, refreshTable }) => {
  const entry = row.original;
  const fields = new Map(
    table
      .getAllColumns()
      .map(({ id, columnDef }) => [
        id,
        columnDef.meta as ColumnMeta | undefined,
      ]),
  );
  const editable = [
    "registrationStatus",
    "applicationStatus",
    "points",
  ] as const;
  const details = [
    ...Object.entries(entry.basicInformation ?? {}).filter(
      ([key]) => !["fname", "lname"].includes(key),
    ),
    ...Object.entries(entry).filter(
      ([key]) =>
        ![
          ...editable,
          "shouldNotDisplay",
          "id",
          "fname",
          "lname",
          "dynamicResponses",
          "basicInformation",
          "eventID;year",
          "isPartner",
        ].includes(key),
    ),
  ];
  return (
    <div className="grid grid-cols-1 gap-4 break-words text-white sm:grid-cols-2">
      {editable.map((key) => {
        const meta = fields.get(key);
        if (!meta || !(key in entry)) return null;
        return (
          <div key={key}>
            <p className="text-xs font-medium text-bt-blue-100">{meta.label}</p>
            <SelectCell
              row={entry}
              column={key}
              originalValue={entry[key]}
              dropDownList={meta.options?.map((option) => option.value)}
              refreshTable={refreshTable}
            />
          </div>
        );
      })}
      <dl className="col-span-full grid grid-cols-2 gap-4">
        <div>
          <dt className="text-xs font-medium text-bt-blue-100">Audience</dt>
          <dd>{entry.isPartner ? "Partner" : "Attendee"}</dd>
        </div>
        {details.map(([key, value], index) => (
          <div key={`${key}-${index}`}>
            <dt className="text-xs font-medium text-bt-blue-100">
              {fields.get(key)?.label ||
                fields.get(`basicInformation_${key}`)?.label ||
                key
                  .replace(/([a-z])([A-Z])/g, "$1 $2")
                  .replace(/^./, (letter) => letter.toUpperCase())}
            </dt>
            <dd>{detailValue(key, value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default UserInfo;
