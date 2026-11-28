import { Upload } from "lucide-react";
import { useState } from "react";
import styles from "./RegistrationFields.module.css";

type FileUploadFieldProps = {
  id: string;
  labelledBy: string;
  accept: string;
  hint?: string;
  value?: File;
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
  invalid,
  describedBy,
  required,
  form,
  dropzone,
  onChange,
}: FileUploadFieldProps) {
  const [dragging, setDragging] = useState(false);
  const fileName = value?.name ?? "No file selected";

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
        data-dragging={dragging || undefined}
        onDragOver={
          dropzone
            ? (event) => {
                if (!event.dataTransfer.types.includes("Files")) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "copy";
                setDragging(true);
              }
            : undefined
        }
        onDragLeave={dropzone ? () => setDragging(false) : undefined}
        onDrop={
          dropzone
            ? (event) => {
                event.preventDefault();
                setDragging(false);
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
            if (file) onChange(file);
            event.target.value = "";
          }}
        />
        <Upload size={18} aria-hidden="true" />
        {dropzone ? (
          <span className={styles.dropzoneContent}>
            <span>
              {value
                ? "Drop or choose a different file"
                : "Drag a file here or click to browse"}
            </span>
            <span className={styles.fileName} role="status">
              {fileName}
            </span>
          </span>
        ) : (
          <span>
            {value ? "Choose a different file" : "Choose a file to upload"}
          </span>
        )}
      </label>
      {!dropzone && <span className={styles.fileName}>{fileName}</span>}
    </div>
  );
}
