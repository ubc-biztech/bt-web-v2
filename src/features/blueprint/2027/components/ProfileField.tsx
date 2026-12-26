import type { ReactNode } from "react";

export const fieldClassName =
  "w-full border-b border-bp-border-strong bg-bp-sunken px-3.5 py-3 text-sm font-normal text-bp-ink placeholder:text-bp-subtle focus:outline-none focus:ring-1 focus:ring-bp-accent";

export default function ProfileField({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2 text-xs font-medium">
      <span>
        {label}
        {required && <span className="text-bp-accent"> *</span>}
      </span>
      {children}
      {error ? (
        <span role="alert" className="text-[12px] text-bp-error">
          {error}
        </span>
      ) : (
        hint && <span className="text-[12px] text-bp-subtle">{hint}</span>
      )}
    </label>
  );
}
