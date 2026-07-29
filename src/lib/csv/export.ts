/** CSV im deutschen Format (Semikolon, UTF-8 BOM) */

function escapeCsvField(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(";") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDecimalDE(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return "";
  const num = typeof value === "string" ? parseFloat(value) : value;
  return num.toFixed(2).replace(".", ",");
}

export interface ReceiptCsvRow {
  date: string;
  supplier: string;
  invoiceNumber: string;
  category: string;
  netAmount: string;
  vatAmount: string;
  grossAmount: string;
  vatRate: string;
  description: string;
}

export function receiptsToCsv(rows: ReceiptCsvRow[]): string {
  const headers = [
    "Datum",
    "Lieferant",
    "Rechnungsnummer",
    "Kategorie",
    "Nettobetrag",
    "Mehrwertsteuerbetrag",
    "Bruttobetrag",
    "Mehrwertsteuersatz",
    "Beschreibung",
  ];

  const lines = [
    headers.join(";"),
    ...rows.map((r) =>
      [
        escapeCsvField(r.date),
        escapeCsvField(r.supplier),
        escapeCsvField(r.invoiceNumber),
        escapeCsvField(r.category),
        escapeCsvField(formatDecimalDE(r.netAmount)),
        escapeCsvField(formatDecimalDE(r.vatAmount)),
        escapeCsvField(formatDecimalDE(r.grossAmount)),
        escapeCsvField(formatDecimalDE(r.vatRate)),
        escapeCsvField(r.description),
      ].join(";")
    ),
  ];

  // UTF-8 BOM für Excel-Kompatibilität
  return "\uFEFF" + lines.join("\r\n");
}

export interface InvoiceCsvRow {
  invoiceNumber: string;
  invoiceDate: string;
  customer: string;
  netAmount: string;
  vatAmount: string;
  grossAmount: string;
  status: string;
  dueDate: string;
}

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Entwurf",
  CREATED: "Erstellt",
  SENT: "Versendet",
  PARTIALLY_PAID: "Teilweise bezahlt",
  PAID: "Bezahlt",
  OVERDUE: "Überfällig",
  CANCELLED: "Storniert",
};

export function invoicesToCsv(rows: InvoiceCsvRow[]): string {
  const headers = [
    "Rechnungsnummer",
    "Rechnungsdatum",
    "Kunde",
    "Nettobetrag",
    "Mehrwertsteuerbetrag",
    "Bruttobetrag",
    "Status",
    "Fälligkeitsdatum",
  ];

  const lines = [
    headers.join(";"),
    ...rows.map((r) =>
      [
        escapeCsvField(r.invoiceNumber),
        escapeCsvField(r.invoiceDate),
        escapeCsvField(r.customer),
        escapeCsvField(formatDecimalDE(r.netAmount)),
        escapeCsvField(formatDecimalDE(r.vatAmount)),
        escapeCsvField(formatDecimalDE(r.grossAmount)),
        escapeCsvField(STATUS_LABELS[r.status] ?? r.status),
        escapeCsvField(r.dueDate),
      ].join(";")
    ),
  ];

  return "\uFEFF" + lines.join("\r\n");
}

export { STATUS_LABELS };
