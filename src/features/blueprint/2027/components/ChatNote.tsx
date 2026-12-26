export default function ChatNote({
  title,
  note,
  hint,
}: {
  title: string;
  note: string;
  hint: string;
}) {
  return (
    <div className="border-l-2 border-bp-accent-soft pl-3">
      <h3 className="text-sm font-semibold leading-[1.35] tracking-[-0.01em]">
        {title}
      </h3>
      <p className="mt-1 break-words text-xs leading-[1.45]">“{note}”</p>
      <p className="mt-1 text-[12px] leading-[1.4] text-bp-subtle">{hint}</p>
    </div>
  );
}
