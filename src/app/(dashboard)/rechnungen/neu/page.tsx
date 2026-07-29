import { getCustomersAction } from "@/actions/customers";
import { prisma } from "@/lib/db/prisma";
import { requireAuth } from "@/lib/auth/session";
import { InvoiceEditor } from "./invoice-editor";

export default async function NeueRechnungPage() {
  const user = await requireAuth();
  const customers = await getCustomersAction();
  const profile = await prisma.companyProfile.findUnique({
    where: { userId: user.id },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Neue Rechnung</h1>
        <p className="text-gray-600 mt-1">Mehrstufiger Rechnungseditor</p>
      </div>
      <InvoiceEditor
        customers={customers}
        defaultPaymentTermDays={profile?.defaultPaymentTermDays ?? 14}
        defaultVatRate={Number(profile?.defaultVatRate ?? 19)}
        kleinunternehmerHint={profile?.kleinunternehmerHint ?? false}
      />
    </div>
  );
}
