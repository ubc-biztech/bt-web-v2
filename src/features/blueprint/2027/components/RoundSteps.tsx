import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RoundSteps({
  steps,
  activeStep,
}: {
  steps: { title: string; detail: string }[];
  activeStep: number;
}) {
  return (
    <ol className="grid gap-4 rounded-2xl border border-bp-border bg-white px-6 py-[18px] sm:grid-cols-2 xl:grid-cols-5">
      {steps.map(({ title, detail }, index) => (
        <li
          key={title}
          aria-current={index === activeStep ? "step" : undefined}
          className="flex items-center gap-2.5"
        >
          <span
            className={cn(
              "flex size-6 shrink-0 items-center justify-center rounded-full bg-bp-sunken text-[12px] font-semibold text-bp-muted",
              index < activeStep && "bg-bp-success text-white",
              index === activeStep && "bg-bp-accent text-white",
            )}
          >
            {index < activeStep ? <Check size={14} /> : index + 1}
          </span>
          <span
            className={cn(
              "text-xs font-semibold leading-tight",
              index > activeStep && "text-bp-muted",
            )}
          >
            {title}
            <span className="mt-0.5 block text-[12px] font-normal text-bp-subtle">
              {detail}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
