"use server";

import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/session";
import {
  getUserPlanLimits,
  getUsageCount,
} from "@/lib/subscription/limits";
import { createAuditLog } from "@/lib/audit/log";

export async function getSubscriptionInfoAction() {
  const user = await requireAuth();

  const subscription = await prisma.subscription.findUnique({
    where: { userId: user.id },
    include: { plan: true },
  });

  const plans = await prisma.plan.findMany({ orderBy: { sortOrder: "asc" } });

  const limits = await getUserPlanLimits(user.id);
  const documentUsage = await getUsageCount(user.id, "DOCUMENT_UPLOAD");
  const invoiceUsage = await getUsageCount(user.id, "INVOICE_CREATED");

  return {
    subscription,
    plans,
    usage: {
      documents: documentUsage,
      invoices: invoiceUsage,
      maxDocuments: limits.maxDocumentsPerMonth,
      maxInvoices: limits.maxInvoicesPerMonth,
    },
  };
}

export async function mockCheckoutAction(planSlug: string) {
  const user = await requireAuth();

  const plan = await prisma.plan.findUnique({ where: { slug: planSlug } });
  if (!plan) return { error: "Tarif nicht gefunden." };

  const periodEnd = new Date();
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  await prisma.subscription.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      planId: plan.id,
      status: "ACTIVE",
      currentPeriodStart: new Date(),
      currentPeriodEnd: periodEnd,
    },
    update: {
      planId: plan.id,
      status: "ACTIVE",
      currentPeriodStart: new Date(),
      currentPeriodEnd: periodEnd,
    },
  });

  await createAuditLog({
    userId: user.id,
    action: "UPDATE",
    entityType: "Subscription",
    entityId: user.id,
    details: { plan: planSlug, mockCheckout: true },
  });

  return { success: true, message: `Tarif „${plan.name}" erfolgreich aktiviert (Mock-Checkout).` };
}

export async function getDashboardDataAction() {
  const user = await requireAuth();

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const [
    confirmedReceipts,
    invoices,
    pendingReceipts,
    recentReceipts,
    recentInvoices,
  ] = await Promise.all([
    prisma.receipt.findMany({
      where: {
        userId: user.id,
        status: "CONFIRMED",
        invoiceDate: { gte: monthStart, lte: monthEnd },
      },
    }),
    prisma.invoice.findMany({
      where: { userId: user.id },
      include: { customer: true, payments: true },
    }),
    prisma.receipt.count({
      where: {
        userId: user.id,
        status: { in: ["UPLOADED", "ANALYZING", "MANUAL_REVIEW", "ANALYSIS_COMPLETE"] },
      },
    }),
    prisma.receipt.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { category: true },
    }),
    prisma.invoice.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { customer: true },
    }),
  ]);

  const expensesMonth = confirmedReceipts.reduce(
    (sum, r) => sum + Number(r.grossAmount ?? 0),
    0
  );

  const paidInvoicesMonth = invoices.filter(
    (i) =>
      i.invoiceDate >= monthStart &&
      i.invoiceDate <= monthEnd &&
      ["PAID", "PARTIALLY_PAID"].includes(i.status)
  );
  const incomeMonth = paidInvoicesMonth.reduce(
    (sum, i) => sum + Number(i.totalGross),
    0
  );

  let openAmount = 0;
  let overdueAmount = 0;
  for (const inv of invoices) {
    if (["CREATED", "SENT", "PARTIALLY_PAID", "OVERDUE"].includes(inv.status)) {
      const paid = inv.payments.reduce((s, p) => s + Number(p.amount), 0);
      const remaining = Number(inv.totalGross) - paid;
      if (remaining > 0) {
        openAmount += remaining;
        if (inv.dueDate && new Date() > inv.dueDate) {
          overdueAmount += remaining;
        }
      }
    }
  }

  // Letzte 6 Monate
  const monthlyData = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = new Date(d.getFullYear(), d.getMonth(), 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

    const monthReceipts = await prisma.receipt.findMany({
      where: {
        userId: user.id,
        status: "CONFIRMED",
        invoiceDate: { gte: start, lte: end },
      },
    });
    const monthInvoices = invoices.filter(
      (inv) =>
        inv.invoiceDate >= start &&
        inv.invoiceDate <= end &&
        ["PAID", "PARTIALLY_PAID"].includes(inv.status)
    );

    monthlyData.push({
      month: key,
      income: monthInvoices.reduce((s, i) => s + Number(i.totalGross), 0),
      expenses: monthReceipts.reduce((s, r) => s + Number(r.grossAmount ?? 0), 0),
    });
  }

  return {
    incomeMonth,
    expensesMonth,
    openAmount,
    overdueAmount,
    pendingReceipts,
    monthlyData,
    recentReceipts,
    recentInvoices,
  };
}
