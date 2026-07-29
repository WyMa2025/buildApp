"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { registerSchema, DEFAULT_CATEGORIES } from "@/lib/validation/schemas";
import { signIn } from "@/lib/auth/config";
import { createAuditLog } from "@/lib/audit/log";
import { AuthError } from "next-auth";

export async function registerAction(formData: FormData) {
  const raw = {
    name: formData.get("name") as string,
    companyName: formData.get("companyName") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Validierungsfehler" };
  }

  const { name, companyName, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Diese E-Mail ist bereits registriert." };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const starterPlan = await prisma.plan.findUnique({ where: { slug: "starter" } });
  if (!starterPlan) {
    return { error: "Systemfehler: Tarif nicht gefunden. Bitte Seed ausführen." };
  }

  const user = await prisma.user.create({
    data: {
      name,
      companyName,
      email,
      passwordHash,
      companyProfile: {
        create: {
          companyName,
          firstName: name.split(" ")[0],
          lastName: name.split(" ").slice(1).join(" ") || undefined,
          email,
        },
      },
      subscription: {
        create: {
          planId: starterPlan.id,
          status: "TRIAL",
          currentPeriodEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        },
      },
      receiptCategories: {
        create: DEFAULT_CATEGORIES.map((name) => ({
          name,
          isDefault: true,
        })),
      },
    },
  });

  await createAuditLog({
    userId: user.id,
    action: "CREATE",
    entityType: "User",
    entityId: user.id,
  });

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (e) {
    if (e instanceof AuthError) {
      return { error: "Registrierung erfolgreich, aber Anmeldung fehlgeschlagen." };
    }
    throw e;
  }

  return { success: true };
}

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    await signIn("credentials", { email, password, redirect: false });
    return { success: true };
  } catch (e) {
    if (e instanceof AuthError) {
      return { error: "Ungültige E-Mail oder Passwort." };
    }
    throw e;
  }
}
