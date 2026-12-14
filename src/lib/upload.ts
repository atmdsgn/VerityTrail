export const UPLOAD_LIMITS = {
  maxBytes: 10 * 1024 * 1024,
  acceptedMimeTypes: ["application/pdf", "text/plain"],
  acceptedExtensions: [".pdf", ".txt"],
} as const;

export type UploadValidation = {
  valid: boolean;
  errors: string[];
};

export function validateUpload(file: File | undefined, rightsConfirmed: boolean): UploadValidation {
  const errors: string[] = [];
  if (!file) errors.push("Choose a PDF or strict UTF-8 text file.");
  if (file && file.size > UPLOAD_LIMITS.maxBytes) errors.push("Files must be 10 MB or smaller.");
  if (file) {
    const lowerName = file.name.toLowerCase();
    const acceptedExtension = UPLOAD_LIMITS.acceptedExtensions.some((extension) => lowerName.endsWith(extension));
    const acceptedMime = UPLOAD_LIMITS.acceptedMimeTypes.includes(file.type as (typeof UPLOAD_LIMITS.acceptedMimeTypes)[number]);
    if (!acceptedExtension && !acceptedMime) errors.push("Upload a PDF or strict UTF-8 text file.");
  }
  if (!rightsConfirmed) errors.push("Confirm that this file is public or that you are authorized to upload it.");
  return { valid: errors.length === 0, errors };
}

export async function sha256File(file: File) {
  const bytes = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
