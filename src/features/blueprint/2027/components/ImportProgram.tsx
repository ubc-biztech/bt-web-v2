import { type ChangeEvent, useState } from "react";
import { FileUp, Upload } from "lucide-react";
import {
  Dialog,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Session } from "../data/sessions";
import { downloadCsv } from "../downloadFile";
import { mergeProgram, parseProgram, PROGRAM_COLUMNS } from "../program-csv";
import BluePrintButton from "./BluePrintButton";
import SheetContent from "./SheetContent";
import { showUndoToast } from "./showUndoToast";

const MAX_ERRORS = 5;

const templateRows = [
  PROGRAM_COLUMNS,
  [
    "Opening keynote",
    "Everyone",
    "Thu, Jan 28",
    "5:30 PM",
    "6:15 PM",
    "Main hall",
    "",
  ],
];

export default function ImportProgram({
  sessions,
  onSave,
}: {
  sessions: Session[];
  onSave: (sessions: Session[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [program, setProgram] = useState<ReturnType<typeof parseProgram>>();

  const readFile = async ({ target }: ChangeEvent<HTMLInputElement>) => {
    const file = target.files?.[0];
    target.value = "";
    if (file) setProgram(parseProgram(await file.text()));
  };
  const merged = program && mergeProgram(sessions, program.sessions);

  const save = () => {
    if (!merged) return;
    onSave(merged.sessions);
    setOpen(false);
    showUndoToast({
      title: "Program imported",
      description: `${merged.added} added, ${merged.updated} updated.`,
      onUndo: () => onSave(sessions),
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setProgram(undefined);
      }}
    >
      <DialogTrigger asChild>
        <BluePrintButton variant="secondary">
          <Upload size={16} />
          Import CSV
        </BluePrintButton>
      </DialogTrigger>
      <SheetContent>
        <DialogTitle className="text-md font-semibold leading-tight tracking-[-0.02em]">
          Import events
        </DialogTitle>
        <DialogDescription className="text-xs leading-[1.45] text-bp-muted">
          Add many events from a spreadsheet. Events with the same title and day
          are updated, and office tours are skipped.
        </DialogDescription>
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-[1.5px] border-dashed border-bp-border-strong p-6 text-xs font-semibold text-bp-accent focus-within:border-bp-accent hover:bg-bp-accent-wash">
          <FileUp size={22} />
          {program ? "Choose another CSV" : "Choose a CSV"}
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={readFile}
            className="sr-only"
          />
        </label>
        {merged && (
          <div role="status" className="text-xs leading-[1.45]">
            <p className="font-semibold">
              {merged.added} to add, {merged.updated} to update
            </p>
            {program.errors.length > 0 && (
              <ul className="mt-1.5 text-bp-error">
                {program.errors.slice(0, MAX_ERRORS).map((error) => (
                  <li key={error}>{error}</li>
                ))}
                {program.errors.length > MAX_ERRORS && (
                  <li>And {program.errors.length - MAX_ERRORS} more</li>
                )}
              </ul>
            )}
          </div>
        )}
        <BluePrintButton onClick={save} disabled={!program?.sessions.length}>
          {program?.errors.length ? "Import the rest" : "Import"}
        </BluePrintButton>
        <button
          type="button"
          onClick={() =>
            downloadCsv("blueprint-2027-program-template.csv", templateRows)
          }
          className="text-xs font-semibold text-bp-accent"
        >
          Download a template
        </button>
      </SheetContent>
    </Dialog>
  );
}
