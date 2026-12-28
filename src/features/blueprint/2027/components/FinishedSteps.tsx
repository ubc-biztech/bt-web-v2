import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { BLUEPRINT_2027_PATH, DESKTOP_PANEL } from "../constants";
import type { HomeStep } from "./NextStep";

export default function FinishedSteps({ steps }: { steps: HomeStep[] }) {
  return (
    <ul className={cn("divide-y divide-bp-border", DESKTOP_PANEL)}>
      {steps.map(({ doneTitle, page }) => (
        <li
          key={doneTitle}
          className="flex items-center gap-3 py-2.5 text-xs font-semibold"
        >
          <span className="flex size-6 items-center justify-center rounded-full bg-bp-success text-white">
            <Check size={14} />
          </span>
          <span className="mr-auto">{doneTitle}</span>
          <Link
            href={`${BLUEPRINT_2027_PATH}/${page}`}
            aria-label={`Edit: ${doneTitle}`}
            className="text-bp-accent"
          >
            Edit
          </Link>
        </li>
      ))}
    </ul>
  );
}
