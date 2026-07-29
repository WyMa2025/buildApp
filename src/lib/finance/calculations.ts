import Decimal from "decimal.js";

Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

export { Decimal };

export interface InvoiceLineInput {
  quantity: string | number;
  unitPriceNet: string | number;
  vatRate: string | number;
  discountPercent?: string | number;
}

export interface InvoiceLineResult {
  lineNet: Decimal;
  lineVat: Decimal;
  lineGross: Decimal;
}

/** Berechnet Netto, MwSt. und Brutto für eine Rechnungsposition */
export function calculateLineAmounts(input: InvoiceLineInput): InvoiceLineResult {
  const quantity = new Decimal(input.quantity);
  const unitPriceNet = new Decimal(input.unitPriceNet);
  const vatRate = new Decimal(input.vatRate);
  const discountPercent = new Decimal(input.discountPercent ?? 0);

  const grossBeforeDiscount = quantity.mul(unitPriceNet);
  const discountFactor = new Decimal(1).minus(discountPercent.div(100));
  const lineNet = grossBeforeDiscount.mul(discountFactor).toDecimalPlaces(2);
  const lineVat = lineNet.mul(vatRate.div(100)).toDecimalPlaces(2);
  const lineGross = lineNet.plus(lineVat).toDecimalPlaces(2);

  return { lineNet, lineVat, lineGross };
}

export interface InvoiceTotals {
  subtotalNet: Decimal;
  totalVat: Decimal;
  totalGross: Decimal;
}

/** Summiert alle Positionen zu Rechnungssummen */
export function calculateInvoiceTotals(lines: InvoiceLineResult[]): InvoiceTotals {
  let subtotalNet = new Decimal(0);
  let totalVat = new Decimal(0);
  let totalGross = new Decimal(0);

  for (const line of lines) {
    subtotalNet = subtotalNet.plus(line.lineNet);
    totalVat = totalVat.plus(line.lineVat);
    totalGross = totalGross.plus(line.lineGross);
  }

  return {
    subtotalNet: subtotalNet.toDecimalPlaces(2),
    totalVat: totalVat.toDecimalPlaces(2),
    totalGross: totalGross.toDecimalPlaces(2),
  };
}

/** Nächste Rechnungsnummer basierend auf Präfix und laufender Nummer */
export function generateInvoiceNumber(
  prefix: string,
  existingNumbers: string[],
  year?: number
): string {
  const currentYear = year ?? new Date().getFullYear();
  const pattern = new RegExp(`^${escapeRegex(prefix)}-${currentYear}-(\\d+)$`);

  let maxNum = 0;
  for (const num of existingNumbers) {
    const match = num.match(pattern);
    if (match) {
      maxNum = Math.max(maxNum, parseInt(match[1], 10));
    }
  }

  const nextNum = (maxNum + 1).toString().padStart(4, "0");
  return `${prefix}-${currentYear}-${nextNum}`;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Prüft ob eine Rechnung überfällig ist */
export function isInvoiceOverdue(
  dueDate: Date | null | undefined,
  status: string,
  paidAmount: Decimal,
  totalGross: Decimal
): boolean {
  if (!dueDate) return false;
  if (status === "PAID" || status === "CANCELLED" || status === "DRAFT") return false;
  if (paidAmount.gte(totalGross)) return false;
  return new Date() > dueDate;
}

/** Ermittelt den effektiven Status unter Berücksichtigung von Zahlungen und Fälligkeit */
export function resolveInvoiceStatus(
  currentStatus: string,
  dueDate: Date | null | undefined,
  paidAmount: Decimal,
  totalGross: Decimal
): string {
  if (currentStatus === "CANCELLED" || currentStatus === "DRAFT") {
    return currentStatus;
  }

  if (paidAmount.gte(totalGross) && totalGross.gt(0)) {
    return "PAID";
  }

  if (paidAmount.gt(0) && paidAmount.lt(totalGross)) {
    return "PARTIALLY_PAID";
  }

  if (isInvoiceOverdue(dueDate, currentStatus, paidAmount, totalGross)) {
    return "OVERDUE";
  }

  return currentStatus;
}

export function decimalToNumber(value: Decimal): number {
  return value.toNumber();
}

export function toDecimal(value: string | number | Decimal): Decimal {
  if (value instanceof Decimal) return value;
  return new Decimal(value);
}
