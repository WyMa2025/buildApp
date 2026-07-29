import { describe, it, expect } from "vitest";
import {
  calculateLineAmounts,
  calculateInvoiceTotals,
  generateInvoiceNumber,
  isInvoiceOverdue,
  resolveInvoiceStatus,
  Decimal,
} from "@/lib/finance/calculations";

describe("Finanzberechnungen", () => {
  it("berechnet Netto, MwSt. und Brutto korrekt", () => {
    const result = calculateLineAmounts({
      quantity: 2,
      unitPriceNet: 100,
      vatRate: 19,
    });
    expect(result.lineNet.toNumber()).toBe(200);
    expect(result.lineVat.toNumber()).toBe(38);
    expect(result.lineGross.toNumber()).toBe(238);
  });

  it("berücksichtigt Rabatt", () => {
    const result = calculateLineAmounts({
      quantity: 1,
      unitPriceNet: 100,
      vatRate: 19,
      discountPercent: 10,
    });
    expect(result.lineNet.toNumber()).toBe(90);
    expect(result.lineVat.toNumber()).toBe(17.1);
    expect(result.lineGross.toNumber()).toBe(107.1);
  });

  it("summiert Rechnungspositionen", () => {
    const lines = [
      calculateLineAmounts({ quantity: 1, unitPriceNet: 100, vatRate: 19 }),
      calculateLineAmounts({ quantity: 2, unitPriceNet: 50, vatRate: 7 }),
    ];
    const totals = calculateInvoiceTotals(lines);
    expect(totals.subtotalNet.toNumber()).toBe(200);
    expect(totals.totalVat.toNumber()).toBe(26);
    expect(totals.totalGross.toNumber()).toBe(226);
  });

  it("unterstützt 0%, 7% und 19% MwSt.", () => {
    for (const rate of [0, 7, 19]) {
      const result = calculateLineAmounts({
        quantity: 1,
        unitPriceNet: 100,
        vatRate: rate,
      });
      expect(result.lineVat.toNumber()).toBe(rate);
    }
  });
});

describe("Rechnungsnummern", () => {
  it("generiert fortlaufende Nummern", () => {
    const existing = ["RE-2026-0001", "RE-2026-0002"];
    const next = generateInvoiceNumber("RE", existing, 2026);
    expect(next).toBe("RE-2026-0003");
  });

  it("startet bei 0001 wenn keine existieren", () => {
    const next = generateInvoiceNumber("RE", [], 2026);
    expect(next).toBe("RE-2026-0001");
  });
});

describe("Überfällige Rechnungen", () => {
  it("erkennt überfällige Rechnungen", () => {
    const pastDue = new Date();
    pastDue.setDate(pastDue.getDate() - 10);
    expect(
      isInvoiceOverdue(pastDue, "SENT", new Decimal(0), new Decimal(100))
    ).toBe(true);
  });

  it("ignoriert bezahlte Rechnungen", () => {
    const pastDue = new Date();
    pastDue.setDate(pastDue.getDate() - 10);
    expect(
      isInvoiceOverdue(pastDue, "PAID", new Decimal(100), new Decimal(100))
    ).toBe(false);
  });

  it("setzt Status auf PAID bei vollständiger Zahlung", () => {
    const status = resolveInvoiceStatus(
      "SENT",
      new Date(),
      new Decimal(100),
      new Decimal(100)
    );
    expect(status).toBe("PAID");
  });

  it("setzt Status auf PARTIALLY_PAID bei Teilzahlung", () => {
    const status = resolveInvoiceStatus(
      "SENT",
      new Date(),
      new Decimal(50),
      new Decimal(100)
    );
    expect(status).toBe("PARTIALLY_PAID");
  });
});

describe("Teilzahlungen", () => {
  it("berechnet Restbetrag korrekt", () => {
    const total = new Decimal(1000);
    const paid = new Decimal(300);
    const remaining = total.minus(paid);
    expect(remaining.toNumber()).toBe(700);
  });
});
