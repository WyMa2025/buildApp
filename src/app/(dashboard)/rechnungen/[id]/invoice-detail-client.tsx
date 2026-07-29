"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  updateInvoiceStatusAction,
  addPaymentAction,
  deleteInvoiceAction,
} from "@/actions/invoices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { formatCurrencyDE, formatDateDE } from "@/lib/format/german";
import { STATUS_LABELS } from "@/lib/csv/export";

interface InvoiceDetailProps {
  invoice: {
    id: string;
    invoiceNumber: string;
    invoiceDate: Date;
    serviceDate: Date | null;
    status: string;
    subtotalNet: { toString(): string };
    totalVat: { toString(): string };
    totalGross: { toString(): string };
    paymentTermDays: number;
    dueDate: Date | null;
    notes: string | null;
    kleinunternehmerHint: boolean;
    customer: { companyName: string; contactPerson: string | null };
    items: Array<{
      description: string;
      quantity: { toString(): string };
      unit: string;
      unitPriceNet: { toString(): string };
      vatRate: { toString(): string };
      discountPercent: { toString(): string };
      lineGross: { toString(): string };
    }>;
    payments: Array<{
      id: string;
      amount: { toString(): string };
      paidAt: Date;
      note: string | null;
    }>;
  };
}

export function InvoiceDetailClient({ invoice }: InvoiceDetailProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const totalPaid = invoice.payments.reduce(
    (sum, p) => sum + Number(p.amount),
    0
  );
  const remaining = Number(invoice.totalGross) - totalPaid;

  async function handleStatusChange(status: string) {
    setLoading(true);
    await updateInvoiceStatusAction(
      invoice.id,
      status as "DRAFT" | "CREATED" | "SENT" | "PARTIALLY_PAID" | "PAID" | "OVERDUE" | "CANCELLED"
    );
    addToast("Status aktualisiert", "success");
    router.refresh();
    setLoading(false);
  }

  async function handlePayment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await addPaymentAction(invoice.id, formData);
    if (result.error) addToast(result.error, "error");
    else {
      addToast("Zahlung erfasst", "success");
      setShowPayment(false);
      router.refresh();
    }
    setLoading(false);
  }

  async function handleDelete() {
    setLoading(true);
    const result = await deleteInvoiceAction(invoice.id);
    if (result.error) {
      addToast(result.error, "error");
      setLoading(false);
    } else {
      addToast("Rechnung gelöscht", "success");
      router.push("/rechnungen");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link href="/rechnungen" className="text-sm text-primary-600 hover:underline">
            ← Zurück
          </Link>
          <h1 className="text-2xl font-bold mt-2">{invoice.invoiceNumber}</h1>
          <p className="text-gray-600">{invoice.customer.companyName}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/api/invoices/${invoice.id}/pdf`}>
            <Button variant="secondary">PDF herunterladen</Button>
          </a>
          {invoice.status === "DRAFT" && (
            <Button variant="danger" onClick={() => setShowDelete(true)}>
              Löschen
            </Button>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-gray-500">Status</p>
          <p className="font-semibold">{STATUS_LABELS[invoice.status] ?? invoice.status}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-500">Gesamtbetrag</p>
          <p className="font-semibold text-lg">{formatCurrencyDE(Number(invoice.totalGross))}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-500">Offen</p>
          <p className="font-semibold text-lg">{formatCurrencyDE(remaining)}</p>
        </Card>
      </div>

      <Card title="Rechnungspositionen">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2">Beschreibung</th>
              <th className="text-right py-2">Menge</th>
              <th className="text-right py-2">EP netto</th>
              <th className="text-right py-2">MwSt.</th>
              <th className="text-right py-2">Gesamt</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, idx) => (
              <tr key={idx} className="border-b border-gray-50">
                <td className="py-2">{item.description}</td>
                <td className="py-2 text-right">
                  {Number(item.quantity)} {item.unit}
                </td>
                <td className="py-2 text-right">
                  {formatCurrencyDE(Number(item.unitPriceNet))}
                </td>
                <td className="py-2 text-right">{Number(item.vatRate)} %</td>
                <td className="py-2 text-right">
                  {formatCurrencyDE(Number(item.lineGross))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-4 text-right space-y-1 text-sm">
          <p>Netto: {formatCurrencyDE(Number(invoice.subtotalNet))}</p>
          <p>MwSt.: {formatCurrencyDE(Number(invoice.totalVat))}</p>
          <p className="font-bold text-base">
            Brutto: {formatCurrencyDE(Number(invoice.totalGross))}
          </p>
        </div>
      </Card>

      <Card title="Status & Zahlungen">
        <div className="space-y-4">
          <Select
            label="Status ändern"
            options={[
              { value: "DRAFT", label: "Entwurf" },
              { value: "CREATED", label: "Erstellt" },
              { value: "SENT", label: "Versendet" },
              { value: "CANCELLED", label: "Storniert" },
            ]}
            value={invoice.status}
            onChange={(e) => handleStatusChange(e.target.value)}
          />

          <div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium">Zahlungen</h3>
              <Button size="sm" onClick={() => setShowPayment(true)}>
                Zahlung erfassen
              </Button>
            </div>
            {invoice.payments.length === 0 ? (
              <p className="text-sm text-gray-500">Noch keine Zahlungen.</p>
            ) : (
              <ul className="space-y-2">
                {invoice.payments.map((p) => (
                  <li key={p.id} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                    <span>{formatDateDE(p.paidAt)}</span>
                    <span className="font-medium">{formatCurrencyDE(Number(p.amount))}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Card>

      {showPayment && (
        <Card title="Zahlung erfassen">
          <form onSubmit={handlePayment} className="space-y-4">
            <Input
              label="Betrag"
              name="amount"
              type="number"
              step="0.01"
              required
              defaultValue={remaining > 0 ? remaining.toFixed(2) : ""}
            />
            <Input
              label="Zahlungsdatum"
              name="paidAt"
              type="date"
              required
              defaultValue={new Date().toISOString().split("T")[0]}
            />
            <Input label="Notiz" name="note" />
            <div className="flex gap-3">
              <Button type="submit" loading={loading}>
                Speichern
              </Button>
              <Button variant="secondary" onClick={() => setShowPayment(false)}>
                Abbrechen
              </Button>
            </div>
          </form>
        </Card>
      )}

      <ConfirmDialog
        open={showDelete}
        title="Rechnung löschen"
        message="Möchten Sie diesen Entwurf wirklich löschen?"
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
        loading={loading}
      />
    </div>
  );
}
