"use server";

import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/session";
import { companyProfileSchema } from "@/lib/validation/schemas";
import { createAuditLog } from "@/lib/audit/log";
import { getStorage } from "@/lib/storage/local";
import { validateUploadFile } from "@/lib/validation/file";

export async function updateCompanyProfileAction(formData: FormData) {
  const user = await requireAuth();

  const raw = Object.fromEntries(formData.entries());
  const parsed = companyProfileSchema.safeParse({
    ...raw,
    kleinunternehmerHint: raw.kleinunternehmerHint === "on" || raw.kleinunternehmerHint === "true",
    defaultPaymentTermDays: raw.defaultPaymentTermDays,
    defaultVatRate: raw.defaultVatRate,
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Validierungsfehler" };
  }

  const data = parsed.data;

  await prisma.companyProfile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...data },
    update: data,
  });

  await createAuditLog({
    userId: user.id,
    action: "UPDATE",
    entityType: "CompanyProfile",
    entityId: user.id,
  });

  return { success: true };
}

export async function uploadLogoAction(formData: FormData) {
  const user = await requireAuth();
  const file = formData.get("logo") as File | null;
  if (!file) return { error: "Keine Datei ausgewählt." };

  const validation = validateUploadFile(file.name, file.type, file.size);
  if (!validation.valid) return { error: validation.error };

  if (!file.type.startsWith("image/")) {
    return { error: "Logo muss ein Bild sein (PNG, JPG)." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const storage = getStorage();
  const stored = await storage.save(buffer, file.name, file.type);

  await prisma.companyProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      companyName: user.name ?? "Mein Unternehmen",
      logoPath: stored.key,
    },
    update: { logoPath: stored.key },
  });

  return { success: true };
}

export async function exportUserDataAction() {
  const user = await requireAuth();

  const [profile, customers, receipts, invoices, categories] = await Promise.all([
    prisma.companyProfile.findUnique({ where: { userId: user.id } }),
    prisma.customer.findMany({ where: { userId: user.id } }),
    prisma.receipt.findMany({ where: { userId: user.id }, include: { files: true } }),
    prisma.invoice.findMany({
      where: { userId: user.id },
      include: { items: true, payments: true },
    }),
    prisma.receiptCategory.findMany({ where: { userId: user.id } }),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    user: { email: user.email, name: user.name },
    profile,
    customers,
    receipts,
    invoices,
    categories,
  };
}

export async function deleteAccountAction(formData: FormData) {
  const user = await requireAuth();
  const confirm = formData.get("confirm") as string;

  if (confirm !== "LOESCHEN") {
    return { error: 'Bitte geben Sie "LOESCHEN" ein, um zu bestätigen.' };
  }

  // Dateien löschen
  const receipts = await prisma.receipt.findMany({
    where: { userId: user.id },
    include: { files: true },
  });
  const storage = getStorage();
  for (const receipt of receipts) {
    for (const file of receipt.files) {
      await storage.delete(file.storageKey);
    }
  }

  await createAuditLog({
    userId: user.id,
    action: "DELETE",
    entityType: "User",
    entityId: user.id,
    details: { reason: "account_deletion" },
  });

  await prisma.user.delete({ where: { id: user.id } });

  return { success: true };
}
