"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createInvoiceAction } from "@/actions/invoices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

interface Customer {
  id: string;
  companyName: string;
}

interface InvoiceEditorProps {
  customers: Customer[];
  defaultPaymentTermDays: number;
  defaultVatRate: number;
  kleinunternehmerHint: boolean;
}

interface LineItem {
  description: string;
  quantity: number;
  unit: string;
  unitPriceNet: number;
  vatRate: number;
  discountPercent: number;
}

export function InvoiceEditor({
  customers,
  defaultPaymentTermDays,
  defaultVatRate,
  kleinunternehmerHint: defaultKleinunternehmer,
}: InvoiceEditorProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [invoiceDate, setInvoiceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [serviceDate, setServiceDate] = useState("");
  const [paymentTermDays, setPaymentTermDays] = useState(defaultPaymentTermDays);
  const [notes, setNotes] = useState("");
  const [kleinunternehmerHint, setKleinunternehmerHint] = useState(defaultKleinunternehmer);
  const [items, setItems] = useState<LineItem[]>([
    {
      description: "",
      quantity: 1,
      unit: "Stück",
      unitPriceNet: 0,
      vatRate: defaultVatRate,
      discountPercent: 0,
    },
  ]);

  function updateItem(index: number, field: keyof LineItem, value: string | number) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  function addItem() {
    setItems((prev) => [
      ...prev,
      {
        description: "",
        quantity: 1,
        unit: "Stück",
        unitPriceNet: 0,
        vatRate: defaultVatRate,
        discountPercent: 0,
      },
    ]);
  }

  function removeItem(index: number) {
    if (items.length > 1) {
      setItems((prev) => prev.filter((_, i) => i !== index));
    }
  }

  async function handleSubmit(status: "DRAFT" | "CREATED") {
    setLoading(true);
    const formData = new FormData();
    formData.append("customerId", customerId);
    formData.append("invoiceDate", invoiceDate);
    formData.append("serviceDate", serviceDate);
    formData.append("paymentTermDays", String(paymentTermDays));
    formData.append("notes", notes);
    formData.append("kleinunternehmerHint", String(kleinunternehmerHint));
    formData.append("status", status);
    formData.append("items", JSON.stringify(items));

    const result = await createInvoiceAction(formData);
    if (result.error) {
      addToast(result.error, "error");
      setLoading(false);
    } else {
      addToast(
        status === "DRAFT" ? "Entwurf gespeichert" : "Rechnung erstellt",
        "success"
      );
      router.push(`/rechnungen/${result.id}`);
    }
  }

  if (customers.length === 0) {
    return (
      <Card>
        <p className="text-gray-600 mb-4">
          Bitte legen Sie zuerst einen Kunden an, bevor Sie eine Rechnung erstellen.
        </p>
        <Link href="/kunden/neu">
          <Button>Kunden anlegen</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex gap-2 mb-6">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`flex-1 h-2 rounded-full ${step >= s ? "bg-primary-600" : "bg-gray-200"}`}
          />
        ))}
      </div>

      {step === 1 && (
        <Card title="Schritt 1: Grunddaten">
          <div className="space-y-4">
            <Select
              label="Kunde"
              options={customers.map((c) => ({ value: c.id, label: c.companyName }))}
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            />
            <Input
              label="Rechnungsdatum"
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
            />
            <Input
              label="Leistungsdatum"
              type="date"
              value={serviceDate}
              onChange={(e) => setServiceDate(e.target.value)}
            />
            <Input
              label="Zahlungsziel (Tage)"
              type="number"
              value={paymentTermDays}
              onChange={(e) => setPaymentTermDays(parseInt(e.target.value))}
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={kleinunternehmerHint}
                onChange={(e) => setKleinunternehmerHint(e.target.checked)}
              />
              Kleinunternehmer-Hinweis (§ 19 UStG) anzeigen
            </label>
            <Button onClick={() => setStep(2)}>Weiter</Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card title="Schritt 2: Positionen">
          <div className="space-y-4">
            {items.map((item, idx) => (
              <div key={idx} className="p-4 border rounded-lg space-y-3">
                <div className="flex justify-between">
                  <span className="font-medium text-sm">Position {idx + 1}</span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="text-red-600 text-sm"
                    >
                      Entfernen
                    </button>
                  )}
                </div>
                <Input
                  label="Beschreibung"
                  value={item.description}
                  onChange={(e) => updateItem(idx, "description", e.target.value)}
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Input
                    label="Menge"
                    type="number"
                    step="0.01"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, "quantity", parseFloat(e.target.value))}
                  />
                  <Input
                    label="Einheit"
                    value={item.unit}
                    onChange={(e) => updateItem(idx, "unit", e.target.value)}
                  />
                  <Input
                    label="EP netto"
                    type="number"
                    step="0.01"
                    value={item.unitPriceNet}
                    onChange={(e) => updateItem(idx, "unitPriceNet", parseFloat(e.target.value))}
                  />
                  <Select
                    label="MwSt."
                    options={[
                      { value: "0", label: "0 %" },
                      { value: "7", label: "7 %" },
                      { value: "19", label: "19 %" },
                    ]}
                    value={String(item.vatRate)}
                    onChange={(e) => updateItem(idx, "vatRate", parseFloat(e.target.value))}
                  />
                </div>
                <Input
                  label="Rabatt (%)"
                  type="number"
                  step="0.01"
                  value={item.discountPercent}
                  onChange={(e) => updateItem(idx, "discountPercent", parseFloat(e.target.value))}
                />
              </div>
            ))}
            <Button variant="secondary" onClick={addItem}>
              + Position hinzufügen
            </Button>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setStep(1)}>
                Zurück
              </Button>
              <Button onClick={() => setStep(3)}>Weiter</Button>
            </div>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card title="Schritt 3: Abschluss">
          <div className="space-y-4">
            <Input
              label="Notizen"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            {kleinunternehmerHint && (
              <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">
                Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => setStep(2)}>
                Zurück
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleSubmit("DRAFT")}
                loading={loading}
              >
                Als Entwurf speichern
              </Button>
              <Button onClick={() => handleSubmit("CREATED")} loading={loading}>
                Rechnung erstellen
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
