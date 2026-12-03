import { useId } from "react";
import { isPhoneNumber, normalizePhoneNumber } from "@/lib/profileContact";

type ProfileContactFieldsProps = {
  phoneNumber: string;
  allowSmsNotifications: boolean;
  onPhoneChange: (phoneNumber: string) => void;
  onSmsChange: (enabled: boolean) => void;
  inputClassName: string;
  phoneError?: string;
};

export function ProfileContactFields({
  phoneNumber,
  allowSmsNotifications,
  onPhoneChange,
  onSmsChange,
  inputClassName,
  phoneError,
}: ProfileContactFieldsProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        Phone number (optional)
      </label>
      <input
        id={id}
        type="tel"
        autoComplete="tel"
        placeholder="+1 604 555 0123"
        value={phoneNumber}
        onChange={(event) => {
          const nextPhone = event.currentTarget.value;
          if (
            allowSmsNotifications &&
            normalizePhoneNumber(nextPhone) !==
              normalizePhoneNumber(phoneNumber)
          ) {
            onSmsChange(false);
          }
          onPhoneChange(nextPhone);
        }}
        aria-invalid={!!phoneError}
        aria-describedby={phoneError ? errorId : undefined}
        className={inputClassName}
      />
      {phoneError && (
        <p id={errorId} className="text-sm text-[#ff8a9e]">
          {phoneError}
        </p>
      )}
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={allowSmsNotifications}
          disabled={!isPhoneNumber(phoneNumber)}
          onChange={(event) => onSmsChange(event.currentTarget.checked)}
        />
        Allow SMS notifications
      </label>
    </div>
  );
}
