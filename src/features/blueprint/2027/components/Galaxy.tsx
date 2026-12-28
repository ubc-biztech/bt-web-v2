import { cn } from "@/lib/utils";

export default function Galaxy({ className }: { className?: string }) {
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
      <div
        className={cn(
          "absolute -inset-6 bg-[url(/assets/2027/blueprint/galaxy.webp)] bg-cover bg-[50%_24%] motion-safe:animate-galaxy-drift",
          className,
        )}
      />
    </div>
  );
}
