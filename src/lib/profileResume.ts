import { fetchBackend } from "@/lib/db";

export type ResumeUpload = { id: string; fileName: string };
export type SavedProfileResume = { fileName: string };

export const RESUME_MAX_BYTES = 3 * 1024 * 1024;
export const RESUME_ACCEPT = "application/pdf,.pdf";

export function resumeFileError(file: File) {
  if (
    !/\.pdf$/i.test(file.name) ||
    (file.type && file.type !== "application/pdf")
  ) {
    return "Choose a PDF file.";
  }
  if (!file.size || file.size > RESUME_MAX_BYTES) {
    return "Choose a PDF file up to 3 MB.";
  }
}

export async function stageProfileResume(file: File): Promise<ResumeUpload> {
  const error = resumeFileError(file);
  if (error) throw new Error(error);

  const { uploadId, uploadUrl, headers } = await fetchBackend({
    endpoint: "/profiles/user/resume/upload-url",
    method: "POST",
    data: { fileName: file.name, sizeBytes: file.size },
  });

  const uploaded = await fetch(uploadUrl, {
    method: "PUT",
    headers,
    body: file,
  });
  if (!uploaded.ok)
    throw new Error("The résumé could not be uploaded. Try again.");

  return { id: uploadId, fileName: file.name };
}

export async function saveProfileResume(file: File) {
  const upload = await stageProfileResume(file);
  const response: { resume: SavedProfileResume; resumeURL?: string } =
    await fetchBackend({
      endpoint: "/profiles/user/resume",
      method: "POST",
      data: upload,
    });
  return response;
}
