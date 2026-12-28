import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BLUEPRINT_2027_PATH } from "../constants";
import type { ScheduleSession } from "../schedule";
import { formatTime } from "../time";
import BluePrintButton from "./BluePrintButton";
import HeroAction from "./HeroAction";

const actions = {
  chat: { label: "View chat", page: "chats" },
  tour: { label: "View tour", page: "tours" },
  core: { label: "View schedule", page: "schedule" },
  optional: { label: "View schedule", page: "schedule" },
};

export default function UpNext({
  session,
  now,
}: {
  session: ScheduleSession;
  now: number;
}) {
  const minutes = Math.ceil((Date.parse(session.startDate) - now) / 60_000);
  const { label, page } = actions[session.type];

  return (
    <HeroAction
      label={
        minutes < 60
          ? `Up next in ${minutes} min`
          : `Up next at ${formatTime(session.startDate)}`
      }
      title={session.title}
      description={`${formatTime(session.startDate)}, ${session.location}`}
    >
      <BluePrintButton asChild className="lg:self-start">
        <Link href={`${BLUEPRINT_2027_PATH}/${page}`}>
          {label}
          <ArrowUpRight size={16} />
        </Link>
      </BluePrintButton>
    </HeroAction>
  );
}
