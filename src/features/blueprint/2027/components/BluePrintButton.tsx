import { forwardRef } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BluePrintButton = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "default", className, ...props }, ref) => (
    <Button
      ref={ref}
      variant="ghost"
      className={cn(
        "h-auto gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold leading-[1.35] tracking-[-0.01em]",
        variant === "outline" &&
          "border border-bp-accent bg-white text-bp-accent hover:bg-bp-accent-wash hover:text-bp-accent",
        variant === "secondary" &&
          "border border-bp-border-strong bg-white text-bp-ink hover:bg-bp-sunken hover:text-bp-ink",
        variant === "default" &&
          "bg-bp-accent text-white hover:bg-bp-accent/90 hover:text-white",
        className,
      )}
      {...props}
    />
  ),
);
BluePrintButton.displayName = "BluePrintButton";

export default BluePrintButton;
