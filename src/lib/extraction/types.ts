/** Extrahiertes Feld mit Vertrauenswert */
export interface ExtractedField<T = string | number | null> {
  value: T;
  confidence: number; // 0.0 – 1.0
}

export interface ExtractionResult {
  documentType: ExtractedField<string>;
  supplierName: ExtractedField<string>;
  invoiceNumber: ExtractedField<string>;
  invoiceDate: ExtractedField<string>;
  serviceDate: ExtractedField<string>;
  netAmount: ExtractedField<number>;
  vatRate: ExtractedField<number>;
  vatAmount: ExtractedField<number>;
  grossAmount: ExtractedField<number>;
  currency: ExtractedField<string>;
  paymentTermDays: ExtractedField<number>;
  iban: ExtractedField<string>;
  description: ExtractedField<string>;
  suggestedCategory: ExtractedField<string>;
}

export interface DocumentExtractionProvider {
  extract(
    buffer: Buffer,
    mimeType: string,
    filename: string
  ): Promise<ExtractionResult>;
}

/** Schwellenwert für niedrige Vertrauenswerte */
export const LOW_CONFIDENCE_THRESHOLD = 0.7;

export function hasLowConfidence(field: ExtractedField<unknown>): boolean {
  return field.confidence < LOW_CONFIDENCE_THRESHOLD;
}

export function extractionNeedsManualReview(result: ExtractionResult): boolean {
  const fields = Object.values(result) as ExtractedField<unknown>[];
  return fields.some(hasLowConfidence);
}
