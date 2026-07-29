import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/session";
import { getCategoriesAction } from "@/actions/receipts";
import { SettingsClient } from "./settings-client";

export default async function EinstellungenPage() {
  const user = await requireAuth();
  const [profile, categories] = await Promise.all([
    prisma.companyProfile.findUnique({ where: { userId: user.id } }),
    getCategoriesAction(),
  ]);

  return <SettingsClient profile={profile} categories={categories} />;
}
