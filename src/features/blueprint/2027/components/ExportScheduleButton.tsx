import { CalendarPlus } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { createCalendarFile } from "../calendar";
import { downloadFile } from "../downloadFile";
import type { ScheduleSession } from "../schedule";

export default function ExportScheduleButton({
  sessions,
}: {
  sessions: ScheduleSession[];
}) {
  const download = () => {
    downloadFile(
      "blueprint-2027.ics",
      createCalendarFile(sessions, new Date()),
      "text/calendar",
    );
    toast({
      title: "Schedule downloaded",
      description:
        "Open the file to add it to your calendar. For Google Calendar, use Settings, then Import.",
    });
  };

  return (
    <button
      type="button"
      onClick={download}
      className="flex items-center gap-1.5 text-xs font-semibold leading-[1.35] tracking-[-0.01em] text-bp-accent"
    >
      <CalendarPlus size={16} />
      Export
    </button>
  );
}
