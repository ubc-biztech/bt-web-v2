const steps = ["Availability", "Request", "Meet"];

export default function ChatSteps() {
  return (
    <ol className="mt-5 flex items-center gap-2 text-xs font-medium text-bp-muted">
      {steps.map((step, index) => (
        <li
          key={step}
          aria-current={index === 0 ? "step" : undefined}
          className="group flex items-center gap-1.5 aria-[current=step]:font-semibold aria-[current=step]:text-bp-ink [&:not(:last-child)]:flex-1 [&:not(:last-child)]:after:flex-1 [&:not(:last-child)]:after:border-t [&:not(:last-child)]:after:border-bp-border"
        >
          <span className="flex size-[22px] items-center justify-center rounded-md bg-bp-sunken text-[12px] group-aria-[current=step]:bg-bp-accent group-aria-[current=step]:text-white">
            {index + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );
}
