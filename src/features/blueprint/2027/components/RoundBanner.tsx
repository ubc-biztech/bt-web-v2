import Image from "next/image";
import { cn } from "@/lib/utils";

export default function RoundBanner({
  round,
  status,
  heading,
  steps,
  activeStep,
}: {
  round: number;
  status: string;
  heading: string;
  steps: [string, string];
  activeStep: 0 | 1;
}) {
  return (
    <section className="mt-6">
      <p className="text-[12px] text-bp-muted">
        <span className="mr-2 font-medium text-bp-accent">Round {round}</span>
        {status}
      </p>
      <h2 className="mt-1 text-md font-semibold leading-tight tracking-[-0.02em]">
        {heading}
      </h2>
      <ol className="mt-3 flex items-center gap-1.5 text-[12px]">
        {steps.map((step, index) => {
          const active = index === activeStep;
          return (
            <li
              key={step}
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex items-center gap-1.5",
                index === 0 &&
                  "flex-1 after:flex-1 after:border-t after:border-dashed after:border-bp-border-strong",
                active ? "font-medium text-bp-accent" : "text-bp-muted",
              )}
            >
              <Image
                src={`/assets/2027/blueprint/star-${active ? "active" : "upcoming"}.svg`}
                alt=""
                width={active ? 16 : 8}
                height={active ? 16 : 8}
                className={cn(active && "-m-1")}
              />
              {step}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
