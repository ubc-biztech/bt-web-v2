import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { BLUEPRINT_2027_PATH } from "../constants";
import BluePrintButton from "./BluePrintButton";
import HeroCard from "./HeroCard";

export interface HomeStep {
  title: string;
  description: string;
  action: string;
  page: string;
  done: boolean;
  doneTitle: string;
}

export default function NextStep({ steps }: { steps: HomeStep[] }) {
  const nextIndex = steps.findIndex(({ done }) => !done);
  const next = steps[nextIndex];
  const finished = steps.filter(({ done }) => done);

  return (
    <div className="flex flex-col gap-3">
      {next && (
        <HeroCard
          label={`Step ${nextIndex + 1} of ${steps.length}`}
          title={next.title}
          description={next.description}
        >
          <BluePrintButton asChild className="lg:self-start">
            <Link href={`${BLUEPRINT_2027_PATH}/${next.page}`}>
              {next.action}
              <ArrowUpRight size={16} />
            </Link>
          </BluePrintButton>
        </HeroCard>
      )}
      {next && finished.length > 0 && (
        <ul className="divide-y divide-bp-border">
          {finished.map(({ doneTitle, page }) => (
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
      )}
    </div>
  );
}
