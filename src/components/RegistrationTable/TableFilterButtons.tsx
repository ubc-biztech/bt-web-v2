import { Button } from "@/components/ui/button";
import { FilePenLine, UsersRound, Trash2 } from "lucide-react";

interface TableFilterButtonsProps {
  selectedRowsCount: number;
  setShowMassUpdateStatus: (show: boolean) => void;
  setShowCreateTeam: (show: boolean) => void;
  setShowDeleteConfirm: (show: boolean) => void;
}

export function TableFilterButtons({
  selectedRowsCount,
  setShowMassUpdateStatus,
  setShowCreateTeam,
  setShowDeleteConfirm,
}: TableFilterButtonsProps) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-lg border border-bt-blue-300 bg-bt-blue-500 p-2">
      <span className="px-2 text-sm font-semibold tabular-nums text-white">
        {selectedRowsCount} selected
      </span>
      <Button
        variant="ghost"
        size="sm"
        className="gap-2 text-bt-blue-0"
        onClick={() => setShowMassUpdateStatus(true)}
      >
        <FilePenLine className="h-4 w-4" /> Update status
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="gap-2 text-bt-blue-0"
        onClick={() => setShowCreateTeam(true)}
      >
        <UsersRound className="h-4 w-4" /> Create team
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="ml-auto gap-2 text-bt-red-200 hover:bg-bt-red-400/20 hover:text-bt-red-100"
        onClick={() => setShowDeleteConfirm(true)}
      >
        <Trash2 className="h-4 w-4" /> Delete
      </Button>
    </div>
  );
}
