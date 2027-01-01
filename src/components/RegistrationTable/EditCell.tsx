import React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { EventDialogContent } from "@/components/EventsDashboard/EventDialogContent";
import { Row, Table } from "@tanstack/react-table";
import UserInfo from "./editCellPopUp.tsx/userInfo";
import UserResponses from "./editCellPopUp.tsx/userResponses";
import { RegistrationQuestion } from "@/types";
import { Registration } from "@/types/types";
import { BiztechEvent } from "@/types/types";
import { SquareArrowOutUpRight } from "lucide-react";

interface EditCellProps {
  row: Row<Registration>;
  table: Table<Registration>;
  refreshTable: () => Promise<void>;
  eventData: BiztechEvent;
}

export const EditCell: React.FC<EditCellProps> = ({
  row,
  table,
  refreshTable,
  eventData,
}) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          aria-label={`View registration for ${row.original.id}`}
          className="flex h-7 w-7 items-center justify-center rounded-md text-bt-blue-100 hover:bg-bt-blue-400 hover:text-white"
        >
          <SquareArrowOutUpRight className="h-4 w-4" />
        </button>
      </DialogTrigger>

      <EventDialogContent className="max-w-[750px]">
        <DialogHeader className="pr-6 text-left">
          <DialogTitle className="text-md leading-tight text-white">
            {row.original.basicInformation?.fname || row.original.fname}{" "}
            {row.original.basicInformation?.lname ||
              (!row.original.basicInformation?.fname &&
                !row.original.fname &&
                "Registration details")}
          </DialogTitle>
          <span className="break-all text-xs text-bt-blue-100">
            {row.original.id}
          </span>
        </DialogHeader>
        <div className="min-w-0 border-y border-bt-blue-300 py-3">
          <UserInfo row={row} table={table} refreshTable={refreshTable} />
          <div className="mt-4 border-t border-bt-blue-300 pt-4 empty:hidden">
            <UserResponses
              questions={
                (row.original.isPartner
                  ? (eventData.partnerRegistrationQuestions ?? [])
                  : (eventData.registrationQuestions ??
                    [])) as RegistrationQuestion[]
              }
              responses={row.original?.dynamicResponses}
            />
          </div>
        </div>
        <DialogClose asChild>
          <Button className="justify-self-end" variant="green">
            Close
          </Button>
        </DialogClose>
      </EventDialogContent>
    </Dialog>
  );
};
