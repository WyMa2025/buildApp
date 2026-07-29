const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);

const ALLOWED_EXTENSIONS = new Set([".pdf", ".jpg", ".jpeg", ".png"]);

const MAX_SIZE_BYTES =
  (parseInt(process.env.MAX_UPLOAD_SIZE_MB || "10", 10) || 10) * 1024 * 1024;

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateUploadFile(
  filename: string,
  mimeType: string,
  sizeBytes: number
): FileValidationResult {
  const ext = filename.toLowerCase().match(/\.[^.]+$/)?.[0] ?? "";

  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      error: "Nur PDF, JPG, JPEG und PNG sind erlaubt.",
    };
  }

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return {
      valid: false,
      error: "Ungültiger Dateityp. Nur PDF und Bilder sind erlaubt.",
    };
  }

  if (sizeBytes > MAX_SIZE_BYTES) {
    const maxMb = MAX_SIZE_BYTES / (1024 * 1024);
    return {
      valid: false,
      error: `Datei ist zu groß. Maximum: ${maxMb} MB.`,
    };
  }

  if (sizeBytes === 0) {
    return { valid: false, error: "Die Datei ist leer." };
  }

  return { valid: true };
}

export { MAX_SIZE_BYTES, ALLOWED_MIME_TYPES };
