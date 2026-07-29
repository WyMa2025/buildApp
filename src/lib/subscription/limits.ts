import { currentMonthKey } from "@/lib/format/german";
import { prisma } from "@/lib/db/prisma";
import type { UsageType } from "@prisma/client";

export interface PlanLimits {
  maxDocumentsPerMonth: number | null;
  maxInvoicesPerMonth: number | null;
  advancedExports: boolean;
}

export interface LimitCheckResult {
  allowed: boolean;
  current: number;
  limit: number | null;
  message?: string;
}

export async function getUserPlanLimits(userId: string): Promise<PlanLimits> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
    include: { plan: true },
  });

  if (!subscription) {
    // Fallback: Starter-Plan
    const starter = await prisma.plan.findUnique({ where: { slug: "starter" } });
    return {
      maxDocumentsPerMonth: starter?.maxDocumentsPerMonth ?? 30,
      maxInvoicesPerMonth: starter?.maxInvoicesPerMonth ?? 10,
      advancedExports: false,
    };
  }

  return {
    maxDocumentsPerMonth: subscription.plan.maxDocumentsPerMonth,
    maxInvoicesPerMonth: subscription.plan.maxInvoicesPerMonth,
    advancedExports: subscription.plan.advancedExports,
  };
}

export async function getUsageCount(
  userId: string,
  type: UsageType,
  month?: string
): Promise<number> {
  const monthKey = month ?? currentMonthKey();
  const record = await prisma.usageRecord.findUnique({
    where: {
      userId_type_month: { userId, type, month: monthKey },
    },
  });
  return record?.count ?? 0;
}

export async function incrementUsage(
  userId: string,
  type: UsageType
): Promise<void> {
  const monthKey = currentMonthKey();
  await prisma.usageRecord.upsert({
    where: {
      userId_type_month: { userId, type, month: monthKey },
    },
    create: { userId, type, month: monthKey, count: 1 },
    update: { count: { increment: 1 } },
  });
}

export async function checkDocumentLimit(userId: string): Promise<LimitCheckResult> {
  const limits = await getUserPlanLimits(userId);
  const current = await getUsageCount(userId, "DOCUMENT_UPLOAD");

  if (limits.maxDocumentsPerMonth === null) {
    return { allowed: true, current, limit: null };
  }

  if (current >= limits.maxDocumentsPerMonth) {
    return {
      allowed: false,
      current,
      limit: limits.maxDocumentsPerMonth,
      message: `Monatslimit für Dokumente erreicht (${limits.maxDocumentsPerMonth}). Bitte upgraden Sie Ihren Tarif.`,
    };
  }

  return { allowed: true, current, limit: limits.maxDocumentsPerMonth };
}

export async function checkInvoiceLimit(userId: string): Promise<LimitCheckResult> {
  const limits = await getUserPlanLimits(userId);
  const current = await getUsageCount(userId, "INVOICE_CREATED");

  if (limits.maxInvoicesPerMonth === null) {
    return { allowed: true, current, limit: null };
  }

  if (current >= limits.maxInvoicesPerMonth) {
    return {
      allowed: false,
      current,
      limit: limits.maxInvoicesPerMonth,
      message: `Monatslimit für Rechnungen erreicht (${limits.maxInvoicesPerMonth}). Bitte upgraden Sie Ihren Tarif.`,
    };
  }

  return { allowed: true, current, limit: limits.maxInvoicesPerMonth };
}
