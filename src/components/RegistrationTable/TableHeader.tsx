import React, { Dispatch, SetStateAction, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import {
  Columns3,
  Download,
  Copy,
  Check,
  Plus,
  RefreshCw,
  ScanQrCode,
} from "lucide-react";
import { TableFilterButtons } from "./TableFilterButtons";
import { TableAction } from "./TableIconButtons";
import { AddAttendeeDialog } from "./AddAttendeeDialog";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EventDialogContent } from "@/components/EventsDashboard/EventDialogContent";
import {
  updateRegistrationStatuses,
  type RegistrationStatusUpdate,
} from "@/lib/registrationQuery";
import {
  isRegistrationStatus,
  getStatusLabel,
  isRegistered,
  RegistrationStatusOptions,
} from "@/lib/registrationStatus";
import type { DBRegistrationStatus } from "@/types";
import { fetchBackend } from "@/lib/db";
import { Input } from "@/components/ui/input";
import { ColumnMeta } from "./columns";
import {
  RegistrationFilters,
  type RegistrationFilterProps,
} from "./RegistrationFilters";
import { Label } from "@/components/ui/label";

interface TableHeaderProps extends RegistrationFilterProps {
  isQrReaderToggled: boolean;
  setQrReaderToggled: Dispatch<SetStateAction<boolean>>;
  refreshTable: () => Promise<void>;
  applyRegistrationStatuses: (updates: RegistrationStatusUpdate[]) => void;
  eventId: string;
  year: string;
  isApplicationBased: boolean;
}

export const TableHeader: React.FC<TableHeaderProps> = ({
  table,
  isQrReaderToggled,
  setQrReaderToggled,
  refreshTable,
  applyRegistrationStatuses,
  eventId,
  year,
  isApplicationBased,
  ...filters
}) => {
  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedRowsCount = selectedRows.length;
  const [showMassUpdateStatus, setShowMassUpdateStatus] = useState(false);
  const [showAddAttendee, setShowAddAttendee] = useState(false);
  const [showCreateTeam, setShowCreateTeam] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [newStatus, setNewStatus] = useState<DBRegistrationStatus | "">("");
  const [teamName, setTeamName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [massUpdateError, setMassUpdateError] = useState<string | null>(null);
  const [teamError, setTeamError] = useState<string | null>(null);
  const [copiedEmails, setCopiedEmails] = useState(false);

  const selectedRegistrations = selectedRows.map(({ id, original }) => {
    const {
      basicInformation,
      firstName,
      lastName,
      lname: legacyLastName,
      email,
    } = original as typeof original & {
      firstName?: string;
      lastName?: string;
      lname?: string;
      email?: string;
    };
    const fname = basicInformation?.fname || firstName || original.fname || "";
    const lname = basicInformation?.lname || lastName || legacyLastName || "";
    return {
      id,
      email: original.id || email || id,
      fname,
      name: `${fname} ${lname}`.trim(),
    };
  });

  const selectionList = (
    <ul className="max-h-[40dvh] divide-y divide-bt-blue-300 overflow-y-auto rounded-md bg-bt-blue-500">
      {selectedRegistrations.map(({ id, name, email }) => (
        <li key={id} className="break-words px-3 py-2 text-white">
          <p className="font-semibold">{name || email}</p>
          {name && <p className="text-xs text-bt-blue-0">{email}</p>}
        </li>
      ))}
    </ul>
  );

  const handleMassUpdate = async () => {
    if (isSubmitting || !newStatus || !selectedRegistrations.length) return;
    setIsSubmitting(true);
    setMassUpdateError(null);
    try {
      const updates = selectedRegistrations.map(({ email, fname }) => ({
        email,
        fname,
        registrationStatus: newStatus,
      }));
      const { confirmed, failed } = await updateRegistrationStatuses(
        fetchBackend,
        {
          eventID: eventId,
          eventYear: Number(year),
          updates,
        },
      );
      applyRegistrationStatuses(confirmed);
      if (failed.length) {
        table.setRowSelection(
          Object.fromEntries(failed.map((email) => [email, true])),
        );
        setMassUpdateError(
          `Could not confirm updates for: ${failed.join(", ")}`,
        );
        return;
      }
      setShowMassUpdateStatus(false);
      setNewStatus("");
      table.resetRowSelection();
    } catch (err: any) {
      console.error("Failed to mass update:", err);
      setMassUpdateError(err.message || "Failed to update registrations");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateTeam = async () => {
    if (!teamName.trim()) return;
    setIsSubmitting(true);
    setTeamError(null);
    try {
      const memberIDs = selectedRows.map((row) => row.original.id);
      await fetchBackend({
        endpoint: "/team/make",
        method: "POST",
        data: {
          team_name: teamName.trim(),
          eventID: eventId,
          year: Number(year),
          memberIDs,
        },
      });
      setShowCreateTeam(false);
      setTeamName("");
      table.resetRowSelection();
      await refreshTable();
    } catch (err: any) {
      console.error("Failed to create team:", err);
      setTeamError(
        err.message ||
          "Failed to create team. Members must be checked in and not already on a team.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getExportRows = () => {
    return (
      selectedRowsCount ? selectedRows : table.getFilteredRowModel().rows
    ).map((row) => row.original);
  };

  const handleExportCSV = () => {
    const rows = getExportRows();
    if (rows.length === 0) return;

    const headers = [
      "Email",
      "First Name",
      "Last Name",
      "Registration Status",
      ...(isApplicationBased ? ["Application Status"] : []),
      "Points",
      "Is Partner",
      "Faculty",
      "Year",
      "Diet",
      "Student ID",
      "Created At",
    ];

    const csvRows = rows.map((r: any) => [
      r.id || "",
      r.basicInformation?.fname || r.fname || "",
      r.basicInformation?.lname || r.lname || "",
      r.registrationStatus || "",
      ...(isApplicationBased ? [r.applicationStatus || ""] : []),
      r.points ?? "",
      r.isPartner ? "Yes" : "No",
      r.basicInformation?.faculty || "",
      r.basicInformation?.year || "",
      r.basicInformation?.diet || "",
      r.studentId || "",
      r.createdAt ? new Date(r.createdAt).toISOString() : "",
    ]);

    const csvContent = [
      headers.join(","),
      ...csvRows.map((row: string[]) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `registrations_${eventId}_${year}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyEmails = () => {
    const rows = getExportRows();
    const emails = rows
      .map((r: any) => r.id || r.email || "")
      .filter(Boolean)
      .join(", ");
    navigator.clipboard.writeText(emails);
    setCopiedEmails(true);
    setTimeout(() => setCopiedEmails(false), 2000);
  };

  const rows = table.getFilteredRowModel().rows;
  const total = rows.length;
  const people =
    filters.audience === "all"
      ? "registration"
      : filters.audience === "partners"
        ? "partner"
        : "attendee";
  const statusLabel =
    filters.status === "acceptedComplete"
      ? "Confirmed"
      : getStatusLabel(filters.status);
  const registered = rows.filter(({ original }) =>
    isRegistered(original.registrationStatus),
  ).length;
  const partners = rows.filter(({ original }) => original.isPartner).length;

  return (
    <div className="space-y-4">
      <RegistrationFilters table={table} {...filters} />
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div
          role="status"
          aria-atomic="true"
          className="flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums"
        >
          <p className="text-md font-semibold leading-tight text-white">
            {total}
            {statusLabel && ` ${statusLabel.toLowerCase()}`}
            {(!filters.status || filters.audience !== "all") &&
              ` ${people}${total === 1 ? "" : "s"}`}
          </p>
          {!filters.status && (
            <span className="text-xs text-bt-blue-0">
              {registered} registered
            </span>
          )}
          {filters.audience === "all" && (
            <span className="text-xs text-bt-blue-100">
              {total - partners} attendee{total - partners === 1 ? "" : "s"} and{" "}
              {partners} partner{partners === 1 ? "" : "s"}
            </span>
          )}
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-y-2 lg:w-auto lg:gap-3">
          <TooltipProvider delayDuration={250}>
            <div className="flex items-center">
              <TableAction
                icon={ScanQrCode}
                label="Toggle QR scanner"
                pressed={isQrReaderToggled}
                onClick={() => setQrReaderToggled(!isQrReaderToggled)}
              />
              <TableAction
                icon={RefreshCw}
                label="Refresh table"
                onClick={refreshTable}
              />
              <TableAction
                icon={Download}
                label={
                  selectedRowsCount
                    ? `Export ${selectedRowsCount} selected as CSV`
                    : "Export filtered as CSV"
                }
                onClick={handleExportCSV}
                disabled={!total}
              />
              <TableAction
                icon={copiedEmails ? Check : Copy}
                label={
                  copiedEmails
                    ? "Copied!"
                    : selectedRowsCount
                      ? `Copy ${selectedRowsCount} selected emails`
                      : "Copy all filtered emails"
                }
                onClick={handleCopyEmails}
                disabled={!total}
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-bt-blue-0 hover:bg-bt-blue-400 hover:text-white"
                    aria-label="Show or hide columns"
                  >
                    <Columns3 className="h-[18px] w-[18px]" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="max-h-[65vh] overflow-y-auto border-bt-blue-300 bg-bt-blue-500 text-white"
                >
                  <DropdownMenuLabel className="text-sm font-semibold">
                    Show Columns
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-bt-blue-300" />
                  <DropdownMenuCheckboxItem
                    checked={table.getIsAllColumnsVisible()}
                    onCheckedChange={(value) =>
                      table.toggleAllColumnsVisible(!!value)
                    }
                  >
                    Show All
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuSeparator className="bg-bt-blue-300" />
                  {table
                    .getAllColumns()
                    .filter((column) => column.getCanHide())
                    .map((column) => (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(value)
                        }
                      >
                        {(column.columnDef.meta as ColumnMeta | undefined)
                          ?.label || column.id}
                      </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </TooltipProvider>
          <Button
            variant="green"
            aria-label="Add attendee"
            className="gap-1.5 px-3"
            onClick={() => setShowAddAttendee(true)}
          >
            <Plus className="h-4 w-4" /> Add
            <span className="hidden xxs:inline">Attendee</span>
          </Button>
        </div>
      </div>
      {selectedRowsCount > 0 && (
        <TableFilterButtons
          selectedRowsCount={selectedRowsCount}
          setShowMassUpdateStatus={(open) => {
            setMassUpdateError(null);
            setShowMassUpdateStatus(open);
          }}
          setShowCreateTeam={setShowCreateTeam}
          setShowDeleteConfirm={setShowDeleteConfirm}
        />
      )}

      <Dialog
        open={showMassUpdateStatus}
        onOpenChange={setShowMassUpdateStatus}
      >
        <EventDialogContent>
          <DialogHeader className="pr-6 text-left">
            <DialogTitle className="text-md leading-tight text-white">
              Update Registration Status
            </DialogTitle>
          </DialogHeader>

          {selectionList}

          {massUpdateError && (
            <div
              role="alert"
              className="bg-red-500/20 border border-red-500/50 text-red-300 px-3 py-2 rounded text-sm"
            >
              {massUpdateError}
            </div>
          )}
          <Select
            onValueChange={(value) => {
              if (isRegistrationStatus(value)) setNewStatus(value);
            }}
            value={newStatus}
            disabled={isSubmitting}
          >
            <SelectTrigger
              aria-label="Registration status"
              className="border-bt-blue-300 bg-bt-blue-500 text-white"
            >
              <SelectValue placeholder="Select Status" />
            </SelectTrigger>
            <SelectContent className="border-bt-blue-300 bg-bt-blue-500">
              {RegistrationStatusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={handleMassUpdate}
            variant="green"
            disabled={isSubmitting || !newStatus || selectedRowsCount === 0}
          >
            {isSubmitting
              ? "Updating..."
              : `Update ${selectedRowsCount} Registration${selectedRowsCount === 1 ? "" : "s"}`}
          </Button>
        </EventDialogContent>
      </Dialog>

      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <EventDialogContent>
          <DialogHeader className="pr-6 text-left">
            <DialogTitle className="text-md leading-tight text-white">
              Delete Selected Registrations
            </DialogTitle>
          </DialogHeader>

          {selectionList}

          <Button
            onClick={async () => {
              const ids = selectedRows.map((row) => row.original.id);
              try {
                await fetchBackend({
                  endpoint: "/registrations",
                  method: "DELETE",
                  data: { ids, eventID: eventId, year: Number(year) },
                  authenticatedCall: true,
                });
              } catch (e) {
                console.error("Failed to delete registrations", e);
              } finally {
                setShowDeleteConfirm(false);
                await refreshTable();
                table.resetRowSelection();
              }
            }}
            variant="destructive"
          >
            Confirm Delete
          </Button>
        </EventDialogContent>
      </Dialog>

      <AddAttendeeDialog
        open={showAddAttendee}
        onOpenChange={setShowAddAttendee}
        eventId={eventId}
        year={year}
        isApplicationBased={isApplicationBased}
        refreshTable={refreshTable}
      />

      <Dialog open={showCreateTeam} onOpenChange={setShowCreateTeam}>
        <EventDialogContent>
          <DialogHeader className="pr-6 text-left">
            <DialogTitle className="text-md leading-tight text-white">
              Create Team
            </DialogTitle>
          </DialogHeader>

          {selectionList}

          {teamError && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-3 py-2 rounded text-sm">
              {teamError}
            </div>
          )}
          <div>
            <Label htmlFor="teamName" className="text-white">
              Team Name
            </Label>
            <Input
              id="teamName"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Enter team name"
              className="mt-1 border-bt-blue-300 bg-bt-blue-500 text-white"
            />
          </div>
          <Button
            onClick={handleCreateTeam}
            variant="green"
            disabled={isSubmitting || !teamName.trim()}
          >
            {isSubmitting
              ? "Creating..."
              : `Create Team (${selectedRowsCount} member${selectedRowsCount === 1 ? "" : "s"})`}
          </Button>
        </EventDialogContent>
      </Dialog>
    </div>
  );
};
