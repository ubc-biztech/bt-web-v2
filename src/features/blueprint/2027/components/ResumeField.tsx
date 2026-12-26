import { useState } from "react";
import { FileText, Upload } from "lucide-react";
import { RESUME_ACCEPT, resumeFileError } from "@/lib/profileResume";

export default function ResumeField({
  value,
  onChange,
}: {
  value: string;
  onChange: (fileName: string) => void;
}) {
  const [error, setError] = useState<string>();

  return (
    <div className="flex flex-col gap-2 text-xs font-medium">
      Resume
      {value ? (
        <div className="flex items-center gap-3 rounded-2xl border border-bp-border px-3.5 py-3">
          <FileText size={18} className="shrink-0 text-bp-accent" />
          <span className="mr-auto truncate">{value}</span>
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-xs font-semibold text-bp-error"
          >
            Remove
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-bp-border-strong px-3.5 py-3 font-semibold text-bp-accent focus-within:border-bp-accent">
          <Upload size={16} />
          Upload a PDF
          <input
            type="file"
            accept={RESUME_ACCEPT}
            className="sr-only"
            onChange={({ target }) => {
              const file = target.files?.[0];
              if (!file) return;
              const fileError = resumeFileError(file);
              setError(fileError ?? undefined);
              if (!fileError) onChange(file.name);
            }}
          />
        </label>
      )}
      {error && (
        <p role="alert" className="text-[12px] text-bp-error">
          {error}
        </p>
      )}
    </div>
  );
}
