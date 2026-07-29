import PDFDocument from "pdfkit";
import { formatCurrencyDE, formatDateDE } from "@/lib/format/german";
import { STATUS_LABELS } from "@/lib/csv/export";

export interface InvoicePdfData {
  company: {
    name: string;
    firstName?: string | null;
    lastName?: string | null;
    street?: string | null;
    postalCode?: string | null;
    city?: string | null;
    country?: string | null;
    phone?: string | null;
    email?: string | null;
    taxNumber?: string | null;
    vatId?: string | null;
    iban?: string | null;
    bic?: string | null;
    bankName?: string | null;
    logoPath?: string | null;
  };
  customer: {
    companyName: string;
    contactPerson?: string | null;
    street?: string | null;
    postalCode?: string | null;
    city?: string | null;
    country?: string | null;
  };
  invoice: {
    invoiceNumber: string;
    invoiceDate: Date;
    serviceDate?: Date | null;
    servicePeriodStart?: Date | null;
    servicePeriodEnd?: Date | null;
    paymentTermDays: number;
    dueDate?: Date | null;
    notes?: string | null;
    kleinunternehmerHint: boolean;
    subtotalNet: number;
    totalVat: number;
    totalGross: number;
    status: string;
  };
  items: Array<{
    description: string;
    quantity: number;
    unit: string;
    unitPriceNet: number;
    vatRate: number;
    discountPercent: number;
    lineNet: number;
    lineVat: number;
    lineGross: number;
  }>;
}

export async function generateInvoicePdf(data: InvoicePdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageWidth = doc.page.width - 100;

    // Logo-Platzhalter
    doc.fontSize(20).font("Helvetica-Bold").text(data.company.name, 50, 50);

    // Absender rechts oben
    doc.fontSize(9).font("Helvetica");
    let y = 50;
    const rightX = 350;
    doc.font("Helvetica-Bold").fontSize(10).text("Rechnung", rightX, y);
    y += 20;
    doc.font("Helvetica").fontSize(9);
    doc.text(`Rechnungsnr.: ${data.invoice.invoiceNumber}`, rightX, y);
    y += 14;
    doc.text(`Datum: ${formatDateDE(data.invoice.invoiceDate)}`, rightX, y);
    y += 14;
    if (data.invoice.serviceDate) {
      doc.text(`Leistungsdatum: ${formatDateDE(data.invoice.serviceDate)}`, rightX, y);
      y += 14;
    }
    if (data.invoice.servicePeriodStart && data.invoice.servicePeriodEnd) {
      doc.text(
        `Leistungszeitraum: ${formatDateDE(data.invoice.servicePeriodStart)} – ${formatDateDE(data.invoice.servicePeriodEnd)}`,
        rightX,
        y
      );
      y += 14;
    }
    if (data.invoice.dueDate) {
      doc.text(`Fällig am: ${formatDateDE(data.invoice.dueDate)}`, rightX, y);
    }

    // Absenderadresse
    y = 120;
    doc.fontSize(8).fillColor("#666666").text("Absender:", 50, y);
    y += 12;
    doc.fillColor("#000000").fontSize(9).font("Helvetica-Bold").text(data.company.name, 50, y);
    y += 12;
    doc.font("Helvetica");
    if (data.company.street) {
      doc.text(data.company.street, 50, y);
      y += 12;
    }
    if (data.company.postalCode || data.company.city) {
      doc.text(`${data.company.postalCode ?? ""} ${data.company.city ?? ""}`.trim(), 50, y);
      y += 12;
    }
    if (data.company.email) {
      doc.text(data.company.email, 50, y);
      y += 12;
    }
    if (data.company.vatId) {
      doc.text(`USt-IdNr.: ${data.company.vatId}`, 50, y);
    }

    // Empfänger
    y = 220;
    doc.fontSize(8).fillColor("#666666").text("Rechnungsempfänger:", 50, y);
    y += 12;
    doc.fillColor("#000000").fontSize(10).font("Helvetica-Bold").text(data.customer.companyName, 50, y);
    y += 14;
    doc.font("Helvetica").fontSize(9);
    if (data.customer.contactPerson) {
      doc.text(data.customer.contactPerson, 50, y);
      y += 12;
    }
    if (data.customer.street) {
      doc.text(data.customer.street, 50, y);
      y += 12;
    }
    if (data.customer.postalCode || data.customer.city) {
      doc.text(
        `${data.customer.postalCode ?? ""} ${data.customer.city ?? ""}`.trim(),
        50,
        y
      );
    }

    // Positionen-Tabelle
    y = 320;
    const colX = [50, 280, 330, 380, 420, 480];
    doc.font("Helvetica-Bold").fontSize(8);
    doc.text("Beschreibung", colX[0], y);
    doc.text("Menge", colX[1], y);
    doc.text("Einheit", colX[2], y);
    doc.text("EP netto", colX[3], y);
    doc.text("MwSt.", colX[4], y);
    doc.text("Gesamt", colX[5], y);
    y += 16;

    doc.moveTo(50, y).lineTo(545, y).stroke("#cccccc");
    y += 8;

    doc.font("Helvetica").fontSize(8);
    for (const item of data.items) {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }
      doc.text(item.description.substring(0, 40), colX[0], y, { width: 220 });
      doc.text(String(item.quantity), colX[1], y);
      doc.text(item.unit, colX[2], y);
      doc.text(formatCurrencyDE(item.unitPriceNet), colX[3], y);
      doc.text(`${item.vatRate}%`, colX[4], y);
      doc.text(formatCurrencyDE(item.lineGross), colX[5], y);
      y += 20;
    }

    y += 10;
    doc.moveTo(350, y).lineTo(545, y).stroke("#cccccc");
    y += 12;

    doc.font("Helvetica").fontSize(9);
    doc.text("Nettosumme:", 380, y);
    doc.text(formatCurrencyDE(data.invoice.subtotalNet), 480, y, { align: "right", width: 65 });
    y += 16;
    doc.text("Mehrwertsteuer:", 380, y);
    doc.text(formatCurrencyDE(data.invoice.totalVat), 480, y, { align: "right", width: 65 });
    y += 16;
    doc.font("Helvetica-Bold");
    doc.text("Gesamtbetrag:", 380, y);
    doc.text(formatCurrencyDE(data.invoice.totalGross), 480, y, { align: "right", width: 65 });

    if (data.invoice.kleinunternehmerHint) {
      y += 30;
      doc.font("Helvetica-Oblique").fontSize(8).fillColor("#666666");
      doc.text(
        "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.",
        50,
        y,
        { width: pageWidth }
      );
      doc.fillColor("#000000");
    }

    // Zahlungsinformationen
    y += 40;
    doc.font("Helvetica-Bold").fontSize(9).text("Zahlungsinformationen", 50, y);
    y += 14;
    doc.font("Helvetica").fontSize(8);
    doc.text(
      `Zahlungsziel: ${data.invoice.paymentTermDays} Tage`,
      50,
      y
    );
    y += 12;
    if (data.company.bankName) {
      doc.text(`Bank: ${data.company.bankName}`, 50, y);
      y += 12;
    }
    if (data.company.iban) {
      doc.text(`IBAN: ${data.company.iban}`, 50, y);
      y += 12;
    }
    if (data.company.bic) {
      doc.text(`BIC: ${data.company.bic}`, 50, y);
    }

    if (data.invoice.notes) {
      y += 24;
      doc.font("Helvetica-Bold").fontSize(9).text("Anmerkungen", 50, y);
      y += 12;
      doc.font("Helvetica").fontSize(8).text(data.invoice.notes, 50, y, { width: pageWidth });
    }

    // Fußzeile
    const footerY = doc.page.height - 50;
    doc.fontSize(7).fillColor("#999999");
    doc.text(
      `${data.company.name} | ${STATUS_LABELS[data.invoice.status] ?? data.invoice.status} | Seite ${doc.bufferedPageRange().start + 1}`,
      50,
      footerY,
      { align: "center", width: pageWidth }
    );

    doc.end();
  });
}
