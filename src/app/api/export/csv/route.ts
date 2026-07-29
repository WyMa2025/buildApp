import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { receiptsToCsv, invoicesToCsv } from "@/lib/csv/export";
import { formatDateDE } from "@/lib/format/german";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Nicht authentifiziert" }, { status: 401 });
  }

  const type = request.nextUrl.searchParams.get("type") ?? "receipts";
  const userId = session.user.id;

  if (type === "receipts") {
    const receipts = await prisma.receipt.findMany({
      where: { userId, status: "CONFIRMED" },
      include: { category: true },
      orderBy: { invoiceDate: "desc" },
    });

    const csv = receiptsToCsv(
      receipts.map((r) => ({
        date: formatDateDE(r.invoiceDate),
        supplier: r.supplierName ?? "",
        invoiceNumber: r.invoiceNumber ?? "",
        category: r.category?.name ?? "",
        netAmount: String(r.netAmount ?? 0),
        vatAmount: String(r.vatAmount ?? 0),
        grossAmount: String(r.grossAmount ?? 0),
        vatRate: String(r.vatRate ?? 0),
        description: r.description ?? "",
      }))
    );

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="belege-export.csv"',
      },
    });
  }

  if (type === "invoices") {
    const invoices = await prisma.invoice.findMany({
      where: { userId },
      include: { customer: true },
      orderBy: { invoiceDate: "desc" },
    });

    const csv = invoicesToCsv(
      invoices.map((i) => ({
        invoiceNumber: i.invoiceNumber,
        invoiceDate: formatDateDE(i.invoiceDate),
        customer: i.customer.companyName,
        netAmount: String(i.subtotalNet),
        vatAmount: String(i.totalVat),
        grossAmount: String(i.totalGross),
        status: i.status,
        dueDate: formatDateDE(i.dueDate),
      }))
    );

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="rechnungen-export.csv"',
      },
    });
  }

  return NextResponse.json({ error: "Ungültiger Typ" }, { status: 400 });
}
