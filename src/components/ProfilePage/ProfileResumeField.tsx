import { useId, useState } from "react";
import {
  RESUME_ACCEPT,
  resumeFileError,
  type SavedProfileResume,
} from "@/lib/profileResume";

type ProfileResumeFieldProps = {
  file: File | null;
  onFileChange: (file: File | null) => void;
  savedResume?: SavedProfileResume;
  resumeURL?: string;
  disabled?: boolean;
};

export function ProfileResumeField({
  file,
  onFileChange,
  savedResume,
  resumeURL,
  disabled,
}: ProfileResumeFieldProps) {
  const id = useId();
  const [error, setError] = useState<string>();
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const savedLabel = savedResume?.fileName ?? "Current résumé link";
  const safeResumeURL = /^https?:\/\//i.test(resumeURL ?? "")
    ? resumeURL
    : undefined;

  return (
    <div className="min-w-0 space-y-2">
      <p className="text-sm font-medium">Résumé (optional)</p>
      <p id={helpId} className="text-sm text-white/75">
        PDF, up to 3 MB
      </p>
      {(savedResume || safeResumeURL) && (
        <p className="break-all text-sm">
          {safeResumeURL ? (
            <a
              href={safeResumeURL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
            >
              {savedLabel}
            </a>
          ) : (
            savedLabel
          )}
        </p>
      )}
      <div>
        <input
          id={id}
          type="file"
          accept={RESUME_ACCEPT}
          aria-describedby={error ? `${helpId} ${errorId}` : helpId}
          aria-invalid={!!error}
          disabled={disabled}
          className="peer sr-only"
          onChange={(event) => {
            const nextFile = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (!nextFile) return;
            const validationError = resumeFileError(nextFile);
            setError(validationError);
            if (!validationError) onFileChange(nextFile);
          }}
        />
        <label
          htmlFor={id}
          className="inline-flex cursor-pointer rounded-md border border-white/25 bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20 peer-focus-visible:ring-2 peer-focus-visible:ring-white/70 peer-disabled:pointer-events-none peer-disabled:opacity-60"
        >
          {file || savedResume || safeResumeURL
            ? "Choose replacement PDF"
            : "Choose résumé PDF"}
        </label>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-[#ff8a9e]">
          {error}
        </p>
      )}
      {file && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="min-w-0 break-all">{file.name}</span>
          <button
            type="button"
            className="underline underline-offset-2"
            disabled={disabled}
            onClick={() => {
              setError(undefined);
              onFileChange(null);
            }}
          >
            Remove selected PDF
          </button>
        </div>
      )}
    </div>
  );
}
