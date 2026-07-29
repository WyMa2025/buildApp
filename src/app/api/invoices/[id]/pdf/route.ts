import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { generateInvoicePdf } from "@/lib/pdf/invoice-pdf";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Nicht authentifiziert" }, { status: 401 });
  }

  const { id } = await params;

  const invoice = await prisma.invoice.findFirst({
    where: { id, userId: session.user.id },
    include: { customer: true, items: true },
  });
  if (!invoice) {
    return NextResponse.json({ error: "Rechnung nicht gefunden" }, { status: 404 });
  }

  const profile = await prisma.companyProfile.findUnique({
    where: { userId: session.user.id },
  });

  const pdfBuffer = await generateInvoicePdf({
    company: {
      name: profile?.companyName ?? "Mein Unternehmen",
      firstName: profile?.firstName,
      lastName: profile?.lastName,
      street: profile?.street,
      postalCode: profile?.postalCode,
      city: profile?.city,
      country: profile?.country,
      phone: profile?.phone,
      email: profile?.email,
      taxNumber: profile?.taxNumber,
      vatId: profile?.vatId,
      iban: profile?.iban,
      bic: profile?.bic,
      bankName: profile?.bankName,
      logoPath: profile?.logoPath,
    },
    customer: invoice.customer,
    invoice: {
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate,
      serviceDate: invoice.serviceDate,
      servicePeriodStart: invoice.servicePeriodStart,
      servicePeriodEnd: invoice.servicePeriodEnd,
      paymentTermDays: invoice.paymentTermDays,
      dueDate: invoice.dueDate,
      notes: invoice.notes,
      kleinunternehmerHint: invoice.kleinunternehmerHint,
      subtotalNet: Number(invoice.subtotalNet),
      totalVat: Number(invoice.totalVat),
      totalGross: Number(invoice.totalGross),
      status: invoice.status,
    },
    items: invoice.items.map((item) => ({
      description: item.description,
      quantity: Number(item.quantity),
      unit: item.unit,
      unitPriceNet: Number(item.unitPriceNet),
      vatRate: Number(item.vatRate),
      discountPercent: Number(item.discountPercent),
      lineNet: Number(item.lineNet),
      lineVat: Number(item.lineVat),
      lineGross: Number(item.lineGross),
    })),
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Rechnung-${invoice.invoiceNumber}.pdf"`,
    },
  });
}
