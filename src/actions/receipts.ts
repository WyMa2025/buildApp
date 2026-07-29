"use server";

import { prisma } from "@/lib/db/prisma";
import { requireAuth, requireOwnership } from "@/lib/auth/session";
import { getStorage } from "@/lib/storage/local";
import { validateUploadFile } from "@/lib/validation/file";
import { getExtractionProvider } from "@/lib/extraction/mock-provider";
import { extractionNeedsManualReview } from "@/lib/extraction/types";
import { receiptConfirmSchema, categorySchema } from "@/lib/validation/schemas";
import { createAuditLog } from "@/lib/audit/log";
import {
  checkDocumentLimit,
  incrementUsage,
} from "@/lib/subscription/limits";
import { checkRateLimit, getRateLimitKey } from "@/lib/rate-limit";
import type { ReceiptStatus } from "@prisma/client";

export async function uploadReceiptAction(formData: FormData) {
  const user = await requireAuth();

  const rateLimit = checkRateLimit(
    getRateLimitKey("upload", user.id),
    parseInt(process.env.RATE_LIMIT_UPLOAD || "20", 10)
  );
  if (!rateLimit.allowed) {
    return { error: "Zu viele Upload-Anfragen. Bitte warten Sie einen Moment." };
  }

  const limitCheck = await checkDocumentLimit(user.id);
  if (!limitCheck.allowed) {
    return { error: limitCheck.message };
  }

  const file = formData.get("file") as File | null;
  if (!file) return { error: "Keine Datei ausgewählt." };

  const validation = validateUploadFile(file.name, file.type, file.size);
  if (!validation.valid) return { error: validation.error };

  const buffer = Buffer.from(await file.arrayBuffer());
  const storage = getStorage();
  const stored = await storage.save(buffer, file.name, file.type);

  const receipt = await prisma.receipt.create({
    data: {
      userId: user.id,
      status: "UPLOADED",
      files: {
        create: {
          storageKey: stored.key,
          originalName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
        },
      },
    },
  });

  await incrementUsage(user.id, "DOCUMENT_UPLOAD");

  await createAuditLog({
    userId: user.id,
    action: "CREATE",
    entityType: "Receipt",
    entityId: receipt.id,
  });

  // Asynchrone Analyse starten
  processReceiptAnalysis(receipt.id, buffer, file.type, file.name).catch(() => {
    // Fehler wird in DB gespeichert
  });

  return { success: true, id: receipt.id };
}

async function processReceiptAnalysis(
  receiptId: string,
  buffer: Buffer,
  mimeType: string,
  filename: string
) {
  await prisma.receipt.update({
    where: { id: receiptId },
    data: { status: "ANALYZING" },
  });

  try {
    const provider = getExtractionProvider();
    const result = await provider.extract(buffer, mimeType, filename);

    const needsReview = extractionNeedsManualReview(result);
    const status: ReceiptStatus = needsReview
      ? "MANUAL_REVIEW"
      : "ANALYSIS_COMPLETE";

    // Kategorie finden oder vorschlagen
    const receipt = await prisma.receipt.findUnique({ where: { id: receiptId } });
    if (!receipt) return;

    let categoryId: string | undefined;
    if (result.suggestedCategory.value) {
      const cat = await prisma.receiptCategory.findFirst({
        where: {
          userId: receipt.userId,
          name: result.suggestedCategory.value,
        },
      });
      categoryId = cat?.id;
    }

    await prisma.receipt.update({
      where: { id: receiptId },
      data: {
        status,
        extractionData: result as object,
        categoryId,
      },
    });
  } catch {
    await prisma.receipt.update({
      where: { id: receiptId },
      data: { status: "ERROR" },
    });
  }
}

export async function confirmReceiptAction(id: string, formData: FormData) {
  const user = await requireAuth();
  await requireOwnership(user.id, "receipt", id);

  const raw = Object.fromEntries(formData.entries());
  const parsed = receiptConfirmSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Validierungsfehler" };
  }

  const data = parsed.data;

  await prisma.receipt.update({
    where: { id },
    data: {
      status: "CONFIRMED",
      extractionConfirmed: true,
      documentType: data.documentType,
      supplierName: data.supplierName,
      invoiceNumber: data.invoiceNumber,
      invoiceDate: data.invoiceDate ? new Date(data.invoiceDate) : null,
      serviceDate: data.serviceDate ? new Date(data.serviceDate) : null,
      netAmount: data.netAmount,
      vatRate: data.vatRate,
      vatAmount: data.vatAmount,
      grossAmount: data.grossAmount,
      currency: data.currency,
      paymentTermDays: data.paymentTermDays,
      iban: data.iban,
      description: data.description,
      categoryId: data.categoryId || null,
    },
  });

  await createAuditLog({
    userId: user.id,
    action: "UPDATE",
    entityType: "Receipt",
    entityId: id,
    details: { action: "confirmed" },
  });

  return { success: true };
}

export async function deleteReceiptAction(id: string) {
  const user = await requireAuth();
  await requireOwnership(user.id, "receipt", id);

  const receipt = await prisma.receipt.findUnique({
    where: { id },
    include: { files: true },
  });
  if (!receipt) return { error: "Beleg nicht gefunden." };

  const storage = getStorage();
  for (const file of receipt.files) {
    await storage.delete(file.storageKey);
  }

  await prisma.receipt.delete({ where: { id } });

  await createAuditLog({
    userId: user.id,
    action: "DELETE",
    entityType: "Receipt",
    entityId: id,
  });

  return { success: true };
}

export async function createCategoryAction(formData: FormData) {
  const user = await requireAuth();
  const raw = Object.fromEntries(formData.entries());
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Validierungsfehler" };
  }

  const existing = await prisma.receiptCategory.findUnique({
    where: { userId_name: { userId: user.id, name: parsed.data.name } },
  });
  if (existing) return { error: "Kategorie existiert bereits." };

  const cat = await prisma.receiptCategory.create({
    data: { userId: user.id, name: parsed.data.name },
  });

  return { success: true, id: cat.id };
}

export async function getReceiptsAction(filters?: {
  search?: string;
  status?: string;
  categoryId?: string;
  dateFrom?: string;
  dateTo?: string;
}) {
  const user = await requireAuth();

  const where: Record<string, unknown> = { userId: user.id };

  if (filters?.status) where.status = filters.status;
  if (filters?.categoryId) where.categoryId = filters.categoryId;
  if (filters?.search) {
    where.OR = [
      { supplierName: { contains: filters.search, mode: "insensitive" } },
      { invoiceNumber: { contains: filters.search, mode: "insensitive" } },
    ];
  }
  if (filters?.dateFrom || filters?.dateTo) {
    where.invoiceDate = {};
    if (filters.dateFrom) {
      (where.invoiceDate as Record<string, Date>).gte = new Date(filters.dateFrom);
    }
    if (filters.dateTo) {
      (where.invoiceDate as Record<string, Date>).lte = new Date(filters.dateTo);
    }
  }

  return prisma.receipt.findMany({
    where,
    include: { category: true, files: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getReceiptAction(id: string) {
  const user = await requireAuth();
  await requireOwnership(user.id, "receipt", id);
  return prisma.receipt.findUnique({
    where: { id },
    include: { category: true, files: true },
  });
}

export async function getCategoriesAction() {
  const user = await requireAuth();
  return prisma.receiptCategory.findMany({
    where: { userId: user.id },
    orderBy: { name: "asc" },
  });
}

export async function reanalyzeReceiptAction(id: string) {
  const user = await requireAuth();
  await requireOwnership(user.id, "receipt", id);

  const receipt = await prisma.receipt.findUnique({
    where: { id },
    include: { files: true },
  });
  if (!receipt || receipt.files.length === 0) {
    return { error: "Beleg oder Datei nicht gefunden." };
  }

  const storage = getStorage();
  const file = receipt.files[0];
  const buffer = await storage.get(file.storageKey);

  processReceiptAnalysis(receipt.id, buffer, file.mimeType, file.originalName);

  return { success: true };
}
