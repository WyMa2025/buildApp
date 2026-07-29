import { getDashboardDataAction } from "@/actions/subscription";
import { formatCurrencyDE, formatDateDE, formatMonthDE } from "@/lib/format/german";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { STATUS_LABELS } from "@/lib/csv/export";

const RECEIPT_STATUS: Record<string, string> = {
  UPLOADED: "Hochgeladen",
  ANALYZING: "Wird analysiert",
  ANALYSIS_COMPLETE: "Analyse abgeschlossen",
  MANUAL_REVIEW: "Manuelle Prüfung",
  CONFIRMED: "Bestätigt",
  ERROR: "Fehler",
};

export default async function DashboardPage() {
  const data = await getDashboardDataAction();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Überblick über Ihre Finanzen</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {[
          { label: "Einnahmen (Monat)", value: formatCurrencyDE(data.incomeMonth), color: "text-green-600" },
          { label: "Ausgaben (Monat)", value: formatCurrencyDE(data.expensesMonth), color: "text-red-600" },
          { label: "Offene Rechnungen", value: formatCurrencyDE(data.openAmount), color: "text-amber-600" },
          { label: "Überfällig", value: formatCurrencyDE(data.overdueAmount), color: "text-red-700" },
          { label: "Unbearbeitete Belege", value: String(data.pendingReceipts), color: "text-primary-600" },
        ].map((kpi) => (
          <Card key={kpi.label} className="p-4">
            <p className="text-sm text-gray-500">{kpi.label}</p>
            <p className={`text-2xl font-bold mt-1 ${kpi.color}`}>{kpi.value}</p>
          </Card>
        ))}
      </div>

      <Card title="Einnahmen & Ausgaben (6 Monate)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 font-medium text-gray-500">Monat</th>
                <th className="text-right py-2 font-medium text-gray-500">Einnahmen</th>
                <th className="text-right py-2 font-medium text-gray-500">Ausgaben</th>
              </tr>
            </thead>
            <tbody>
              {data.monthlyData.map((m) => (
                <tr key={m.month} className="border-b border-gray-50">
                  <td className="py-2">{formatMonthDE(m.month)}</td>
                  <td className="py-2 text-right text-green-600">
                    {formatCurrencyDE(m.income)}
                  </td>
                  <td className="py-2 text-right text-red-600">
                    {formatCurrencyDE(m.expenses)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card title="Letzte Rechnungen">
          {data.recentInvoices.length === 0 ? (
            <p className="text-gray-500 text-sm">Noch keine Rechnungen.</p>
          ) : (
            <ul className="space-y-3">
              {data.recentInvoices.map((inv) => (
                <li key={inv.id} className="flex justify-between items-center text-sm">
                  <div>
                    <Link href={`/rechnungen/${inv.id}`} className="font-medium text-primary-600 hover:underline">
                      {inv.invoiceNumber}
                    </Link>
                    <p className="text-gray-500">{inv.customer.companyName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrencyDE(Number(inv.totalGross))}</p>
                    <p className="text-xs text-gray-400">
                      {STATUS_LABELS[inv.status] ?? inv.status}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link href="/rechnungen" className="text-sm text-primary-600 hover:underline mt-4 inline-block">
            Alle Rechnungen →
          </Link>
        </Card>

        <Card title="Letzte Belege">
          {data.recentReceipts.length === 0 ? (
            <p className="text-gray-500 text-sm">Noch keine Belege.</p>
          ) : (
            <ul className="space-y-3">
              {data.recentReceipts.map((r) => (
                <li key={r.id} className="flex justify-between items-center text-sm">
                  <div>
                    <Link href={`/belege/${r.id}`} className="font-medium text-primary-600 hover:underline">
                      {r.supplierName ?? "Unbekannt"}
                    </Link>
                    <p className="text-gray-500">{formatDateDE(r.invoiceDate)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {r.grossAmount ? formatCurrencyDE(Number(r.grossAmount)) : "–"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {RECEIPT_STATUS[r.status] ?? r.status}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link href="/belege" className="text-sm text-primary-600 hover:underline mt-4 inline-block">
            Alle Belege →
          </Link>
        </Card>
      </div>
    </div>
  );
}
