import Link from "next/link";
import { getInvoicesAction } from "@/actions/invoices";
import { formatCurrencyDE, formatDateDE } from "@/lib/format/german";
import { STATUS_LABELS } from "@/lib/csv/export";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  CREATED: "bg-blue-100 text-blue-700",
  SENT: "bg-indigo-100 text-indigo-700",
  PARTIALLY_PAID: "bg-amber-100 text-amber-700",
  PAID: "bg-green-100 text-green-800",
  OVERDUE: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-500",
};

export default async function RechnungenPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const invoices = await getInvoicesAction({
    status: params.status,
    search: params.search,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Rechnungen</h1>
          <p className="text-gray-600 mt-1">{invoices.length} Rechnungen</p>
        </div>
        <Link href="/rechnungen/neu">
          <Button>Neue Rechnung</Button>
        </Link>
      </div>

      <Card className="overflow-hidden p-0">
        {invoices.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="mb-4">Noch keine Rechnungen vorhanden.</p>
            <Link href="/rechnungen/neu">
              <Button>Erste Rechnung erstellen</Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {["Rechnungsnr.", "Datum", "Kunde", "Netto", "Brutto", "Status", "Fällig", ""].map(
                    (h) => (
                      <th key={h} className="px-4 py-3 text-left font-medium text-gray-500">
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => {
                  const status = inv.resolvedStatus ?? inv.status;
                  return (
                    <tr key={inv.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{inv.invoiceNumber}</td>
                      <td className="px-4 py-3">{formatDateDE(inv.invoiceDate)}</td>
                      <td className="px-4 py-3">{inv.customer.companyName}</td>
                      <td className="px-4 py-3">{formatCurrencyDE(Number(inv.subtotalNet))}</td>
                      <td className="px-4 py-3">{formatCurrencyDE(Number(inv.totalGross))}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${STATUS_COLORS[status] ?? ""}`}>
                          {STATUS_LABELS[status] ?? status}
                        </span>
                      </td>
                      <td className="px-4 py-3">{formatDateDE(inv.dueDate)}</td>
                      <td className="px-4 py-3">
                        <Link href={`/rechnungen/${inv.id}`} className="text-primary-600 hover:underline">
                          Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
