import { cn } from "@/lib/utils";

const colors = [
  "bg-pink-100 text-pink-700",
  "bg-purple-100 text-purple-700",
  "bg-orange-100 text-orange-700",
  "bg-indigo-100 text-indigo-700",
  "bg-green-100 text-green-700",
];

export default function PersonAvatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
  const color = colors[(name.charCodeAt(0) + name.length) % colors.length];

  return (
    <span
      aria-hidden
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
        color,
        className,
      )}
    >
      {initials}
    </span>
  );
}
