import Link from "next/link";
import { getCustomersAction } from "@/actions/customers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function KundenPage() {
  const customers = await getCustomersAction();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Kunden</h1>
          <p className="text-gray-600 mt-1">{customers.length} Kunden</p>
        </div>
        <Link href="/kunden/neu">
          <Button>Neuer Kunde</Button>
        </Link>
      </div>

      <Card className="overflow-hidden p-0">
        {customers.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="mb-4">Noch keine Kunden vorhanden.</p>
            <Link href="/kunden/neu">
              <Button>Ersten Kunden anlegen</Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {["Kundennr.", "Firma", "Ansprechpartner", "Ort", "E-Mail", ""].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-medium text-gray-500">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3">{c.customerNumber}</td>
                    <td className="px-4 py-3 font-medium">{c.companyName}</td>
                    <td className="px-4 py-3">{c.contactPerson ?? "–"}</td>
                    <td className="px-4 py-3">{c.city ?? "–"}</td>
                    <td className="px-4 py-3">{c.email ?? "–"}</td>
                    <td className="px-4 py-3">
                      <Link href={`/kunden/${c.id}`} className="text-primary-600 hover:underline">
                        Bearbeiten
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
