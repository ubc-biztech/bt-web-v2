import Link from "next/link";
import { Clock } from "lucide-react";
import { BLUEPRINT_2027_PATH } from "../constants";

export default function EditAvailabilityLink() {
  return (
    <Link
      href={`${BLUEPRINT_2027_PATH}/chats/availability`}
      className="flex items-center gap-1.5 text-xs font-semibold leading-[1.35] tracking-[-0.01em] text-bp-accent"
    >
      <Clock size={16} />
      Edit availability
    </Link>
  );
}
