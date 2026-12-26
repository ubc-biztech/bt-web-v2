import { forwardRef, type InputHTMLAttributes } from "react";

const ProfileSwitch = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }
>(({ label, hint, ...props }, ref) => (
  <label className="flex items-center justify-between gap-4 text-xs font-medium leading-[1.45]">
    <span>
      {label}
      {hint && (
        <span className="block text-[12px] font-normal text-bp-subtle">
          {hint}
        </span>
      )}
    </span>
    <input
      ref={ref}
      type="checkbox"
      role="switch"
      className="relative h-[26px] w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-bp-border-strong transition-colors before:absolute before:left-[3px] before:top-[3px] before:size-5 before:rounded-full before:bg-white before:transition-transform checked:bg-bp-accent checked:before:translate-x-[18px]"
      {...props}
    />
  </label>
));
ProfileSwitch.displayName = "ProfileSwitch";

export default ProfileSwitch;
