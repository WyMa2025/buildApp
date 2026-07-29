import { describe, it, expect } from "vitest";
import { validateUploadFile, MAX_SIZE_BYTES } from "@/lib/validation/file";

describe("Dateivalidierung", () => {
  it("akzeptiert PDF", () => {
    const result = validateUploadFile("rechnung.pdf", "application/pdf", 1024);
    expect(result.valid).toBe(true);
  });

  it("akzeptiert JPG und PNG", () => {
    expect(validateUploadFile("foto.jpg", "image/jpeg", 1024).valid).toBe(true);
    expect(validateUploadFile("scan.png", "image/png", 1024).valid).toBe(true);
  });

  it("lehnt ungültige Dateitypen ab", () => {
    const result = validateUploadFile("virus.exe", "application/octet-stream", 1024);
    expect(result.valid).toBe(false);
  });

  it("lehnt zu große Dateien ab", () => {
    const result = validateUploadFile("big.pdf", "application/pdf", MAX_SIZE_BYTES + 1);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("zu groß");
  });

  it("lehnt leere Dateien ab", () => {
    const result = validateUploadFile("empty.pdf", "application/pdf", 0);
    expect(result.valid).toBe(false);
  });
});
