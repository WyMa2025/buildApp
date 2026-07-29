import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";
import { getStorage } from "@/lib/storage/local";
import { validateUploadFile } from "@/lib/validation/file";
import { getExtractionProvider } from "@/lib/extraction/mock-provider";
import { extractionNeedsManualReview } from "@/lib/extraction/types";
import { createAuditLog } from "@/lib/audit/log";
import {
  checkDocumentLimit,
  incrementUsage,
} from "@/lib/subscription/limits";
import { checkRateLimit, getRateLimitKey } from "@/lib/rate-limit";
import type { ReceiptStatus } from "@prisma/client";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Nicht authentifiziert" }, { status: 401 });
  }

  const userId = session.user.id;

  const rateLimit = checkRateLimit(
    getRateLimitKey("upload", userId),
    parseInt(process.env.RATE_LIMIT_UPLOAD || "20", 10)
  );
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Zu viele Upload-Anfragen." },
      { status: 429 }
    );
  }

  const limitCheck = await checkDocumentLimit(userId);
  if (!limitCheck.allowed) {
    return NextResponse.json({ error: limitCheck.message }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "Keine Datei" }, { status: 400 });
  }

  const validation = validateUploadFile(file.name, file.type, file.size);
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const storage = getStorage();
  const stored = await storage.save(buffer, file.name, file.type);

  const receipt = await prisma.receipt.create({
    data: {
      userId,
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

  await incrementUsage(userId, "DOCUMENT_UPLOAD");
  await createAuditLog({
    userId,
    action: "CREATE",
    entityType: "Receipt",
    entityId: receipt.id,
  });

  // Analyse synchron für API-Response
  await prisma.receipt.update({
    where: { id: receipt.id },
    data: { status: "ANALYZING" },
  });

  try {
    const provider = getExtractionProvider();
    const result = await provider.extract(buffer, file.type, file.name);
    const needsReview = extractionNeedsManualReview(result);
    const status: ReceiptStatus = needsReview ? "MANUAL_REVIEW" : "ANALYSIS_COMPLETE";

    let categoryId: string | undefined;
    if (result.suggestedCategory.value) {
      const cat = await prisma.receiptCategory.findFirst({
        where: { userId, name: result.suggestedCategory.value },
      });
      categoryId = cat?.id;
    }

    await prisma.receipt.update({
      where: { id: receipt.id },
      data: { status, extractionData: result as object, categoryId },
    });
  } catch {
    await prisma.receipt.update({
      where: { id: receipt.id },
      data: { status: "ERROR" },
    });
  }

  return NextResponse.json({ id: receipt.id });
}
