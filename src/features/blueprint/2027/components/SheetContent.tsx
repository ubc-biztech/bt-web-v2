import type { ComponentPropsWithoutRef } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { BLUEPRINT_2027_THEME } from "../constants";

export default function SheetContent({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Content>) {
  return (
    <DialogPortal>
      <DialogOverlay className="bg-[#080a1a]/45" />
      <DialogPrimitive.Content
        {...props}
        className={cn(
          BLUEPRINT_2027_THEME,
          "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90dvh] max-w-md flex-col gap-3.5 overflow-y-auto rounded-t-[28px] px-5 pb-8 pt-2.5 duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom lg:inset-y-0 lg:my-auto lg:h-fit lg:rounded-[28px] lg:px-7 lg:pb-7 lg:pt-6",
          className,
        )}
      >
        <div className="mx-auto h-[5px] w-10 shrink-0 rounded-full bg-bp-border-strong lg:hidden" />
        {children}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}
