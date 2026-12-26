export default function CompanyLogo({ company }: { company: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-bp-sunken text-xs font-semibold text-bp-accent"
    >
      {company
        .split(" ")
        .map((word) => word[0])
        .join("")}
    </span>
  );
}
