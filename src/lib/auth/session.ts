import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db/prisma";

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return session.user;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user?.id) {
    throw new Error("Nicht authentifiziert");
  }
  return user;
}

/** Prüft ob eine Ressource dem Nutzer gehört – Schutz vor IDOR */
export async function assertOwnership(
  userId: string,
  entityType: "receipt" | "invoice" | "customer" | "category",
  entityId: string
): Promise<boolean> {
  switch (entityType) {
    case "receipt": {
      const r = await prisma.receipt.findFirst({
        where: { id: entityId, userId },
      });
      return !!r;
    }
    case "invoice": {
      const i = await prisma.invoice.findFirst({
        where: { id: entityId, userId },
      });
      return !!i;
    }
    case "customer": {
      const c = await prisma.customer.findFirst({
        where: { id: entityId, userId },
      });
      return !!c;
    }
    case "category": {
      const cat = await prisma.receiptCategory.findFirst({
        where: { id: entityId, userId },
      });
      return !!cat;
    }
    default:
      return false;
  }
}

export async function requireOwnership(
  userId: string,
  entityType: "receipt" | "invoice" | "customer" | "category",
  entityId: string
): Promise<void> {
  const owns = await assertOwnership(userId, entityType, entityId);
  if (!owns) {
    throw new Error("Zugriff verweigert");
  }
}
