import { useState } from "react";
import Script from "next/script";
import { CalendarPlus } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { requestGoogleToken, saveToGoogleCalendar } from "../google-calendar";
import type { ScheduleSession } from "../schedule";

export default function GoogleCalendarButton({
  sessions,
}: {
  sessions: ScheduleSession[];
}) {
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const token = await requestGoogleToken();
    if (!token) {
      toast({
        title: "Google Calendar isn’t connected",
        description: "Allow access in the Google window to add your schedule.",
      });
      return;
    }
    setSaving(true);
    try {
      await saveToGoogleCalendar(sessions, token);
      toast({
        title: "Added to Google Calendar",
        description: `${sessions.length} events are in your calendar. Add again after changes to update them.`,
      });
    } catch {
      toast({
        title: "Some events weren’t added",
        description: "Try again. Events already added won’t be duplicated.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        onReady={() => setReady(true)}
      />
      <button
        type="button"
        aria-label="Add to Google Calendar"
        disabled={!ready || saving}
        onClick={save}
        className="flex items-center gap-1.5 text-xs font-semibold leading-[1.35] tracking-[-0.01em] text-bp-accent disabled:opacity-50"
      >
        <CalendarPlus size={16} />
        {saving ? "Adding…" : "Google"}
        {!saving && <span className="-ml-0.5 hidden sm:inline">Calendar</span>}
      </button>
    </>
  );
}
