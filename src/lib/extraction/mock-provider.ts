import type {
  DocumentExtractionProvider,
  ExtractionResult,
  ExtractedField,
} from "./types";

const MOCK_SUPPLIERS = [
  "Amazon Business",
  "Telekom Deutschland",
  "Adobe Systems",
  "Deutsche Bahn AG",
  "Rewe Markt GmbH",
  "Microsoft Ireland",
  "Vodafone GmbH",
  "IKEA Deutschland",
  "Otto GmbH & Co KG",
  "DATEV eG",
];

const MOCK_CATEGORIES = [
  "Bürobedarf",
  "Software",
  "Telekommunikation",
  "Reisekosten",
  "Bewirtung",
  "Fahrzeugkosten",
  "Werbung und Marketing",
  "Fortbildung",
  "Versicherungen",
  "Miete",
  "Fremdleistungen",
  "Wareneinkauf",
  "Sonstige Betriebsausgaben",
];

function field<T>(value: T, confidence: number): ExtractedField<T> {
  return { value, confidence };
}

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomConfidence(min = 0.5, max = 0.99): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomDate(daysBack = 90): string {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
  return d.toISOString().split("T")[0];
}

function randomAmount(min = 10, max = 5000): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

/**
 * Mock-Provider für Dokumentenanalyse.
 * Simuliert KI/OCR-Ergebnisse ohne externen Dienst.
 * Später durch echten OCR/KI-Anbieter ersetzbar.
 */
export class MockDocumentExtractionProvider
  implements DocumentExtractionProvider
{
  async extract(
    _buffer: Buffer,
    _mimeType: string,
    filename: string
  ): Promise<ExtractionResult> {
    // Kurze Verzögerung simulieren
    await new Promise((r) => setTimeout(r, 500 + Math.random() * 1000));

    const supplier = randomFrom(MOCK_SUPPLIERS);
    const netAmount = randomAmount();
    const vatRate = randomFrom([0, 7, 19]);
    const vatAmount = Math.round(netAmount * (vatRate / 100) * 100) / 100;
    const grossAmount = Math.round((netAmount + vatAmount) * 100) / 100;

    const invoiceNum = `RE-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9999)).padStart(4, "0")}`;

    return {
      documentType: field("Rechnung", randomConfidence(0.85, 0.99)),
      supplierName: field(supplier, randomConfidence(0.6, 0.95)),
      invoiceNumber: field(invoiceNum, randomConfidence(0.7, 0.98)),
      invoiceDate: field(randomDate(), randomConfidence(0.75, 0.98)),
      serviceDate: field(randomDate(), randomConfidence(0.5, 0.9)),
      netAmount: field(netAmount, randomConfidence(0.65, 0.95)),
      vatRate: field(vatRate, randomConfidence(0.8, 0.99)),
      vatAmount: field(vatAmount, randomConfidence(0.7, 0.95)),
      grossAmount: field(grossAmount, randomConfidence(0.7, 0.95)),
      currency: field("EUR", randomConfidence(0.95, 0.99)),
      paymentTermDays: field(randomFrom([7, 14, 30]), randomConfidence(0.4, 0.8)),
      iban: field(
        "DE89370400440532013000",
        randomConfidence(0.3, 0.7)
      ),
      description: field(
        `Leistung von ${supplier} – ${filename}`,
        randomConfidence(0.5, 0.85)
      ),
      suggestedCategory: field(
        randomFrom(MOCK_CATEGORIES),
        randomConfidence(0.55, 0.9)
      ),
    };
  }
}

let providerInstance: DocumentExtractionProvider | null = null;

export function getExtractionProvider(): DocumentExtractionProvider {
  if (!providerInstance) {
    providerInstance = new MockDocumentExtractionProvider();
  }
  return providerInstance;
}
