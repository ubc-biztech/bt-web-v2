import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BLUEPRINT_2027_PATH } from "../constants";
import BluePrintButton from "./BluePrintButton";
import HeroAction from "./HeroAction";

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

  if (!next) return null;

  return (
    <HeroAction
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
    </HeroAction>
  );
}
