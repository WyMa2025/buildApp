import { prisma } from "@/lib/db/prisma";
import type { AuditAction, Prisma } from "@prisma/client";

export async function createAuditLog(params: {
  userId: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown>;
}): Promise<void> {
  await prisma.auditLog.create({
    data: {
      userId: params.userId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      details: (params.details ?? undefined) as Prisma.InputJsonValue | undefined,
    },
  });
}
