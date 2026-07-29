"use server";

import { prisma } from "@/lib/db/prisma";
import { requireAuth, requireOwnership } from "@/lib/auth/session";
import { invoiceSchema, paymentSchema } from "@/lib/validation/schemas";
import {
  calculateLineAmounts,
  calculateInvoiceTotals,
  generateInvoiceNumber,
  resolveInvoiceStatus,
  Decimal,
} from "@/lib/finance/calculations";
import { createAuditLog } from "@/lib/audit/log";
import {
  checkInvoiceLimit,
  incrementUsage,
} from "@/lib/subscription/limits";
import type { InvoiceStatus } from "@prisma/client";

export async function createInvoiceAction(formData: FormData) {
  const user = await requireAuth();

  const itemsJson = formData.get("items") as string;
  let items;
  try {
    items = JSON.parse(itemsJson);
  } catch {
    return { error: "Ungültige Positionsdaten." };
  }

  const raw = {
    customerId: formData.get("customerId") as string,
    invoiceDate: formData.get("invoiceDate") as string,
    serviceDate: formData.get("serviceDate") as string,
    servicePeriodStart: formData.get("servicePeriodStart") as string,
    servicePeriodEnd: formData.get("servicePeriodEnd") as string,
    paymentTermDays: formData.get("paymentTermDays"),
    notes: formData.get("notes") as string,
    kleinunternehmerHint: formData.get("kleinunternehmerHint") === "true",
    status: formData.get("status") as string,
    items,
  };

  const parsed = invoiceSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Validierungsfehler" };
  }

  const status = parsed.data.status;
  if (status === "CREATED") {
    const limitCheck = await checkInvoiceLimit(user.id);
    if (!limitCheck.allowed) {
      return { error: limitCheck.message };
    }
  }

  await requireOwnership(user.id, "customer", parsed.data.customerId);

  const profile = await prisma.companyProfile.findUnique({
    where: { userId: user.id },
  });
  const prefix = profile?.invoicePrefix ?? "RE";

  const existingNumbers = (
    await prisma.invoice.findMany({
      where: { userId: user.id },
      select: { invoiceNumber: true },
    })
  ).map((i) => i.invoiceNumber);

  const invoiceNumber = generateInvoiceNumber(prefix, existingNumbers);

  const lineResults = parsed.data.items.map((item) =>
    calculateLineAmounts(item)
  );
  const totals = calculateInvoiceTotals(lineResults);

  const invoiceDate = new Date(parsed.data.invoiceDate);
  const dueDate = new Date(invoiceDate);
  dueDate.setDate(dueDate.getDate() + parsed.data.paymentTermDays);

  const invoice = await prisma.invoice.create({
    data: {
      userId: user.id,
      customerId: parsed.data.customerId,
      invoiceNumber,
      invoiceDate,
      serviceDate: parsed.data.serviceDate
        ? new Date(parsed.data.serviceDate)
        : null,
      servicePeriodStart: parsed.data.servicePeriodStart
        ? new Date(parsed.data.servicePeriodStart)
        : null,
      servicePeriodEnd: parsed.data.servicePeriodEnd
        ? new Date(parsed.data.servicePeriodEnd)
        : null,
      status: status as InvoiceStatus,
      subtotalNet: totals.subtotalNet.toNumber(),
      totalVat: totals.totalVat.toNumber(),
      totalGross: totals.totalGross.toNumber(),
      paymentTermDays: parsed.data.paymentTermDays,
      dueDate,
      notes: parsed.data.notes,
      kleinunternehmerHint: parsed.data.kleinunternehmerHint,
      items: {
        create: parsed.data.items.map((item, idx) => {
          const line = lineResults[idx];
          return {
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            unitPriceNet: item.unitPriceNet,
            vatRate: item.vatRate,
            discountPercent: item.discountPercent,
            lineNet: line.lineNet.toNumber(),
            lineVat: line.lineVat.toNumber(),
            lineGross: line.lineGross.toNumber(),
            sortOrder: idx,
          };
        }),
      },
    },
  });

  if (status === "CREATED") {
    await incrementUsage(user.id, "INVOICE_CREATED");
  }

  await createAuditLog({
    userId: user.id,
    action: "CREATE",
    entityType: "Invoice",
    entityId: invoice.id,
  });

  return { success: true, id: invoice.id, invoiceNumber };
}

export async function updateInvoiceStatusAction(id: string, status: InvoiceStatus) {
  const user = await requireAuth();
  await requireOwnership(user.id, "invoice", id);

  await prisma.invoice.update({
    where: { id },
    data: { status },
  });

  await createAuditLog({
    userId: user.id,
    action: "UPDATE",
    entityType: "Invoice",
    entityId: id,
    details: { status },
  });

  return { success: true };
}

export async function addPaymentAction(invoiceId: string, formData: FormData) {
  const user = await requireAuth();
  await requireOwnership(user.id, "invoice", invoiceId);

  const raw = Object.fromEntries(formData.entries());
  const parsed = paymentSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Validierungsfehler" };
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { payments: true },
  });
  if (!invoice) return { error: "Rechnung nicht gefunden." };

  await prisma.payment.create({
    data: {
      invoiceId,
      amount: parsed.data.amount,
      paidAt: new Date(parsed.data.paidAt),
      note: parsed.data.note,
    },
  });

  const allPayments = [...invoice.payments, { amount: parsed.data.amount }];
  const paidAmount = allPayments.reduce(
    (sum, p) => sum.plus(new Decimal(String(p.amount))),
    new Decimal(0)
  );

  const newStatus = resolveInvoiceStatus(
    invoice.status,
    invoice.dueDate,
    paidAmount,
    new Decimal(String(invoice.totalGross))
  ) as InvoiceStatus;

  await prisma.invoice.update({
    where: { id: invoiceId },
    data: { status: newStatus },
  });

  await createAuditLog({
    userId: user.id,
    action: "CREATE",
    entityType: "Payment",
    entityId: invoiceId,
    details: { amount: parsed.data.amount },
  });

  return { success: true };
}

export async function deleteInvoiceAction(id: string) {
  const user = await requireAuth();
  await requireOwnership(user.id, "invoice", id);

  const invoice = await prisma.invoice.findUnique({ where: { id } });
  if (!invoice) return { error: "Rechnung nicht gefunden." };
  if (invoice.status !== "DRAFT") {
    return { error: "Nur Entwürfe können gelöscht werden." };
  }

  await prisma.invoice.delete({ where: { id } });

  await createAuditLog({
    userId: user.id,
    action: "DELETE",
    entityType: "Invoice",
    entityId: id,
  });

  return { success: true };
}

export async function getInvoicesAction(filters?: {
  status?: string;
  search?: string;
}) {
  const user = await requireAuth();
  const where: Record<string, unknown> = { userId: user.id };
  if (filters?.status) where.status = filters.status;
  if (filters?.search) {
    where.OR = [
      { invoiceNumber: { contains: filters.search, mode: "insensitive" } },
      { customer: { companyName: { contains: filters.search, mode: "insensitive" } } },
    ];
  }

  const invoices = await prisma.invoice.findMany({
    where,
    include: { customer: true, payments: true },
    orderBy: { createdAt: "desc" },
  });

  // Überfälligkeitsstatus aktualisieren
  return invoices.map((inv) => {
    const paidAmount = inv.payments.reduce(
      (sum, p) => sum.plus(new Decimal(String(p.amount))),
      new Decimal(0)
    );
    const resolvedStatus = resolveInvoiceStatus(
      inv.status,
      inv.dueDate,
      paidAmount,
      new Decimal(String(inv.totalGross))
    );
    return { ...inv, resolvedStatus };
  });
}

export async function getInvoiceAction(id: string) {
  const user = await requireAuth();
  await requireOwnership(user.id, "invoice", id);
  return prisma.invoice.findUnique({
    where: { id },
    include: { customer: true, items: true, payments: true },
  });
}

export async function updateOverdueInvoicesAction() {
  const user = await requireAuth();
  const invoices = await prisma.invoice.findMany({
    where: {
      userId: user.id,
      status: { in: ["CREATED", "SENT", "PARTIALLY_PAID"] },
    },
    include: { payments: true },
  });

  for (const inv of invoices) {
    const paidAmount = inv.payments.reduce(
      (sum, p) => sum.plus(new Decimal(String(p.amount))),
      new Decimal(0)
    );
    const newStatus = resolveInvoiceStatus(
      inv.status,
      inv.dueDate,
      paidAmount,
      new Decimal(String(inv.totalGross))
    );
    if (newStatus !== inv.status) {
      await prisma.invoice.update({
        where: { id: inv.id },
        data: { status: newStatus as InvoiceStatus },
      });
    }
  }

  return { success: true };
}
