import { Upload } from "lucide-react";
import { useState } from "react";
import styles from "./RegistrationFields.module.css";

type FileUploadFieldProps = {
  id: string;
  labelledBy: string;
  accept: string;
  hint?: string;
  value?: File;
  displayName?: string;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  required?: boolean;
  form?: string;
  dropzone?: boolean;
  onChange: (file: File) => void;
};

export function FileUploadField({
  id,
  labelledBy,
  accept,
  hint,
  value,
  displayName,
  disabled,
  invalid,
  describedBy,
  required,
  form,
  dropzone,
  onChange,
}: FileUploadFieldProps) {
  const [dragging, setDragging] = useState(false);
  const selectedFileName = displayName ?? value?.name;
  const fileName = selectedFileName ?? "No file selected";

  return (
    <div className={styles.upload}>
      {hint && (
        <p id={`${id}-hint`} className={styles.uploadHint}>
          {hint}
        </p>
      )}
      <label
        className={styles.uploadButton}
        data-dropzone={dropzone || undefined}
        data-disabled={disabled || undefined}
        data-dragging={(dragging && !disabled) || undefined}
        onDragOver={
          dropzone
            ? (event) => {
                if (!event.dataTransfer.types.includes("Files")) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = disabled ? "none" : "copy";
                setDragging(!disabled);
              }
            : undefined
        }
        onDragLeave={dropzone ? () => setDragging(false) : undefined}
        onDrop={
          dropzone
            ? (event) => {
                event.preventDefault();
                setDragging(false);
                if (disabled) return;
                const file = event.dataTransfer.files[0];
                if (file) onChange(file);
              }
            : undefined
        }
      >
        <input
          className={styles.fileInput}
          id={id}
          form={form}
          required={required}
          disabled={disabled}
          aria-required={required}
          type="file"
          accept={accept}
          aria-labelledby={labelledBy}
          aria-invalid={invalid}
          aria-describedby={[hint && `${id}-hint`, describedBy]
            .filter(Boolean)
            .join(" ")}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file && !disabled) onChange(file);
            event.target.value = "";
          }}
        />
        <Upload size={18} aria-hidden="true" />
        {dropzone ? (
          <span className={styles.dropzoneContent}>
            <span>
              {disabled
                ? "File upload unavailable"
                : selectedFileName
                  ? "Drop or choose a different file"
                  : "Drag a file here or click to browse"}
            </span>
            <span className={styles.fileName} role="status">
              {fileName}
            </span>
          </span>
        ) : (
          <span>
            {selectedFileName
              ? "Choose a different file"
              : "Choose a file to upload"}
          </span>
        )}
      </label>
      {!dropzone && <span className={styles.fileName}>{fileName}</span>}
    </div>
  );
}
