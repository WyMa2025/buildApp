import { format, parseISO } from "date-fns";
import { de } from "date-fns/locale";

/** Formatiert ein Datum im deutschen Format TT.MM.JJJJ */
export function formatDateDE(date: Date | string | null | undefined): string {
  if (!date) return "–";
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd.MM.yyyy", { locale: de });
}

/** Formatiert einen Geldbetrag im deutschen Format: 1.234,56 € */
export function formatCurrencyDE(
  amount: number | string | { toString(): string } | null | undefined
): string {
  if (amount === null || amount === undefined) return "–";
  const num = typeof amount === "string" ? parseFloat(amount) : Number(amount);
  if (isNaN(num)) return "–";

  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(num);
}

/** Formatiert Prozent im deutschen Format */
export function formatPercentDE(value: number | string): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("de-DE", {
    style: "percent",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num / 100);
}

/** Aktueller Monat als YYYY-MM */
export function currentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/** Letzte N Monate als YYYY-MM Array */
export function lastNMonths(n: number): string[] {
  const months: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    );
  }
  return months;
}

/** Monatsname auf Deutsch */
export function formatMonthDE(monthKey: string): string {
  const [year, month] = monthKey.split("-");
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  return format(date, "MMMM yyyy", { locale: de });
}
