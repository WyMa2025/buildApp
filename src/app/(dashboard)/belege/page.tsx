import Link from "next/link";
import { getReceiptsAction, getCategoriesAction } from "@/actions/receipts";
import { formatCurrencyDE, formatDateDE } from "@/lib/format/german";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BelegeFilter } from "./belege-filter";

const STATUS_LABELS: Record<string, string> = {
  UPLOADED: "Hochgeladen",
  ANALYZING: "Wird analysiert",
  ANALYSIS_COMPLETE: "Analyse abgeschlossen",
  MANUAL_REVIEW: "Manuelle Prüfung",
  CONFIRMED: "Bestätigt",
  ERROR: "Fehler",
};

const STATUS_COLORS: Record<string, string> = {
  UPLOADED: "bg-gray-100 text-gray-700",
  ANALYZING: "bg-blue-100 text-blue-700",
  ANALYSIS_COMPLETE: "bg-green-100 text-green-700",
  MANUAL_REVIEW: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-green-100 text-green-800",
  ERROR: "bg-red-100 text-red-700",
};

export default async function BelegePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const [receipts, categories] = await Promise.all([
    getReceiptsAction({
      search: params.search,
      status: params.status,
      categoryId: params.categoryId,
      dateFrom: params.dateFrom,
      dateTo: params.dateTo,
    }),
    getCategoriesAction(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Belege</h1>
          <p className="text-gray-600 mt-1">{receipts.length} Belege</p>
        </div>
        <Link href="/belege/upload">
          <Button>Beleg hochladen</Button>
        </Link>
      </div>

      <BelegeFilter categories={categories} />

      <Card className="overflow-hidden p-0">
        {receipts.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="mb-4">Noch keine Belege vorhanden.</p>
            <Link href="/belege/upload">
              <Button>Ersten Beleg hochladen</Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {["Datum", "Lieferant", "Rechnungsnr.", "Kategorie", "Netto", "MwSt.", "Brutto", "Status", ""].map(
                    (h) => (
                      <th key={h} className="px-4 py-3 text-left font-medium text-gray-500">
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {receipts.map((r) => (
                  <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3">{formatDateDE(r.invoiceDate)}</td>
                    <td className="px-4 py-3 font-medium">{r.supplierName ?? "–"}</td>
                    <td className="px-4 py-3">{r.invoiceNumber ?? "–"}</td>
                    <td className="px-4 py-3">{r.category?.name ?? "–"}</td>
                    <td className="px-4 py-3">{r.netAmount ? formatCurrencyDE(Number(r.netAmount)) : "–"}</td>
                    <td className="px-4 py-3">{r.vatAmount ? formatCurrencyDE(Number(r.vatAmount)) : "–"}</td>
                    <td className="px-4 py-3">{r.grossAmount ? formatCurrencyDE(Number(r.grossAmount)) : "–"}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${STATUS_COLORS[r.status] ?? ""}`}>
                        {STATUS_LABELS[r.status] ?? r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/belege/${r.id}`} className="text-primary-600 hover:underline">
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
