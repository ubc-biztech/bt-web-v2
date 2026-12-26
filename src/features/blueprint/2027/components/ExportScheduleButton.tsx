import { CalendarPlus } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { createCalendarFile } from "../calendar";
import type { ScheduleSession } from "../schedule";

export default function ExportScheduleButton({
  sessions,
}: {
  sessions: ScheduleSession[];
}) {
  const download = () => {
    const url = URL.createObjectURL(
      new Blob([createCalendarFile(sessions, new Date())], {
        type: "text/calendar",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "blueprint-2027.ics";
    link.click();
    URL.revokeObjectURL(url);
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
