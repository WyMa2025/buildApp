"use server";

import { prisma } from "@/lib/db/prisma";
import { requireAuth, requireOwnership } from "@/lib/auth/session";
import { customerSchema } from "@/lib/validation/schemas";
import { createAuditLog } from "@/lib/audit/log";

export async function createCustomerAction(formData: FormData) {
  const user = await requireAuth();
  const raw = Object.fromEntries(formData.entries());
  const parsed = customerSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Validierungsfehler" };
  }

  const existing = await prisma.customer.findUnique({
    where: {
      userId_customerNumber: {
        userId: user.id,
        customerNumber: parsed.data.customerNumber,
      },
    },
  });
  if (existing) {
    return { error: "Kundennummer bereits vergeben." };
  }

  const customer = await prisma.customer.create({
    data: { userId: user.id, ...parsed.data },
  });

  await createAuditLog({
    userId: user.id,
    action: "CREATE",
    entityType: "Customer",
    entityId: customer.id,
  });

  return { success: true, id: customer.id };
}

export async function updateCustomerAction(id: string, formData: FormData) {
  const user = await requireAuth();
  await requireOwnership(user.id, "customer", id);

  const raw = Object.fromEntries(formData.entries());
  const parsed = customerSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Validierungsfehler" };
  }

  await prisma.customer.update({
    where: { id },
    data: parsed.data,
  });

  await createAuditLog({
    userId: user.id,
    action: "UPDATE",
    entityType: "Customer",
    entityId: id,
  });

  return { success: true };
}

export async function deleteCustomerAction(id: string) {
  const user = await requireAuth();
  await requireOwnership(user.id, "customer", id);

  const invoiceCount = await prisma.invoice.count({
    where: { customerId: id },
  });
  if (invoiceCount > 0) {
    return { error: "Kunde hat noch Rechnungen und kann nicht gelöscht werden." };
  }

  await prisma.customer.delete({ where: { id } });

  await createAuditLog({
    userId: user.id,
    action: "DELETE",
    entityType: "Customer",
    entityId: id,
  });

  return { success: true };
}

export async function getCustomersAction() {
  const user = await requireAuth();
  return prisma.customer.findMany({
    where: { userId: user.id },
    orderBy: { companyName: "asc" },
  });
}

export async function getCustomerAction(id: string) {
  const user = await requireAuth();
  await requireOwnership(user.id, "customer", id);
  return prisma.customer.findUnique({ where: { id } });
}
