import type { ComponentPropsWithoutRef } from "react";
import { DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function EventDialogContent({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogContent>) {
  return (
    <DialogContent
      className={cn(
        "max-h-[90dvh] w-[calc(100%-2rem)] max-w-md grid-cols-1 overflow-y-auto rounded-lg border-bt-blue-300 bg-bt-blue-600 p-4 sm:p-5",
        className,
      )}
      {...props}
    />
  );
}
