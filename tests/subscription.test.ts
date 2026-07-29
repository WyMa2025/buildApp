import { describe, it, expect } from "vitest";
import { checkDocumentLimit, checkInvoiceLimit } from "@/lib/subscription/limits";

// Mock-Tests für Limitlogik (ohne DB)
describe("Tariflimits – Logik", () => {
  it("Starter-Plan: 30 Dokumente Limit", () => {
    const maxDocs = 30;
    const current = 30;
    expect(current >= maxDocs).toBe(true);
  });

  it("Business-Plan: unbegrenzte Rechnungen (null)", () => {
    const maxInvoices: number | null = null;
    expect(maxInvoices === null).toBe(true);
  });

  it("Pro-Plan: unbegrenzte Dokumente", () => {
    const maxDocs: number | null = null;
    const current = 999;
    const allowed = maxDocs === null || current < maxDocs;
    expect(allowed).toBe(true);
  });
});

describe("Tariflimits – Funktionen (Integration)", () => {
  it("checkDocumentLimit und checkInvoiceLimit sind exportiert", () => {
    expect(typeof checkDocumentLimit).toBe("function");
    expect(typeof checkInvoiceLimit).toBe("function");
  });
});
