"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  confirmReceiptAction,
  deleteReceiptAction,
  reanalyzeReceiptAction,
} from "@/actions/receipts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { formatCurrencyDE, formatDateDE } from "@/lib/format/german";
import { LOW_CONFIDENCE_THRESHOLD } from "@/lib/extraction/types";
import type { ExtractionResult } from "@/lib/extraction/types";

interface ReceiptDetailProps {
  receipt: {
    id: string;
    status: string;
    supplierName: string | null;
    invoiceNumber: string | null;
    invoiceDate: Date | null;
    serviceDate: Date | null;
    netAmount: { toString(): string } | null;
    vatRate: { toString(): string } | null;
    vatAmount: { toString(): string } | null;
    grossAmount: { toString(): string } | null;
    currency: string;
    paymentTermDays: number | null;
    iban: string | null;
    description: string | null;
    documentType: string | null;
    categoryId: string | null;
    extractionData: unknown;
    extractionConfirmed: boolean;
    files: Array<{ id: string; originalName: string }>;
  };
  categories: Array<{ id: string; name: string }>;
}

function ConfidenceBadge({ confidence }: { confidence: number }) {
  const low = confidence < LOW_CONFIDENCE_THRESHOLD;
  return (
    <span
      className={`text-xs px-1.5 py-0.5 rounded ${
        low ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"
      }`}
      title={`Vertrauen: ${Math.round(confidence * 100)}%`}
    >
      {low ? "⚠ Niedrig" : "✓"} {Math.round(confidence * 100)}%
    </span>
  );
}

export function ReceiptDetailClient({ receipt, categories }: ReceiptDetailProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const extraction = receipt.extractionData as ExtractionResult | null;
  const canConfirm = ["ANALYSIS_COMPLETE", "MANUAL_REVIEW"].includes(receipt.status);
  const isConfirmed = receipt.status === "CONFIRMED";

  async function handleConfirm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await confirmReceiptAction(receipt.id, formData);
    if (result.error) {
      addToast(result.error, "error");
    } else {
      addToast("Beleg bestätigt", "success");
      router.refresh();
    }
    setLoading(false);
  }

  async function handleDelete() {
    setLoading(true);
    const result = await deleteReceiptAction(receipt.id);
    if (result.error) {
      addToast(result.error, "error");
      setLoading(false);
    } else {
      addToast("Beleg gelöscht", "success");
      router.push("/belege");
    }
  }

  async function handleReanalyze() {
    setLoading(true);
    await reanalyzeReceiptAction(receipt.id);
    addToast("Analyse gestartet", "info");
    router.refresh();
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link href="/belege" className="text-sm text-primary-600 hover:underline">
            ← Zurück
          </Link>
          <h1 className="text-2xl font-bold mt-2">
            {receipt.supplierName ?? "Beleg"}
          </h1>
        </div>
        <div className="flex gap-2">
          <a href={`/api/receipts/${receipt.id}/download`}>
            <Button variant="secondary">Original herunterladen</Button>
          </a>
          {!isConfirmed && (
            <Button variant="secondary" onClick={handleReanalyze} loading={loading}>
              Erneut analysieren
            </Button>
          )}
          <Button variant="danger" onClick={() => setShowDelete(true)}>
            Löschen
          </Button>
        </div>
      </div>

      {extraction && !isConfirmed && (
        <Card title="KI-Erkennungsergebnisse">
          <p className="text-sm text-amber-700 mb-4">
            Felder mit niedrigem Vertrauenswert (&lt; {LOW_CONFIDENCE_THRESHOLD * 100}%) sind
            markiert. Bitte prüfen und korrigieren Sie die Daten vor der Bestätigung.
          </p>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            {Object.entries(extraction).map(([key, field]) => (
              <div key={key} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span className="text-gray-600">{key}</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{String(field.value ?? "–")}</span>
                  <ConfidenceBadge confidence={field.confidence} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card title={isConfirmed ? "Belegdaten" : "Daten prüfen & bestätigen"}>
        <form onSubmit={handleConfirm} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Lieferant"
              name="supplierName"
              defaultValue={receipt.supplierName ?? extraction?.supplierName?.value ?? ""}
              required
              disabled={isConfirmed}
            />
            <Input
              label="Rechnungsnummer"
              name="invoiceNumber"
              defaultValue={receipt.invoiceNumber ?? String(extraction?.invoiceNumber?.value ?? "")}
              disabled={isConfirmed}
            />
            <Input
              label="Rechnungsdatum"
              name="invoiceDate"
              type="date"
              defaultValue={
                receipt.invoiceDate
                  ? new Date(receipt.invoiceDate).toISOString().split("T")[0]
                  : String(extraction?.invoiceDate?.value ?? "")
              }
              disabled={isConfirmed}
            />
            <Input
              label="Leistungsdatum"
              name="serviceDate"
              type="date"
              defaultValue={
                receipt.serviceDate
                  ? new Date(receipt.serviceDate).toISOString().split("T")[0]
                  : String(extraction?.serviceDate?.value ?? "")
              }
              disabled={isConfirmed}
            />
            <Input
              label="Nettobetrag"
              name="netAmount"
              type="number"
              step="0.01"
              defaultValue={receipt.netAmount?.toString() ?? String(extraction?.netAmount?.value ?? "")}
              required
              disabled={isConfirmed}
            />
            <Input
              label="Mehrwertsteuersatz (%)"
              name="vatRate"
              type="number"
              step="0.01"
              defaultValue={receipt.vatRate?.toString() ?? String(extraction?.vatRate?.value ?? "19")}
              required
              disabled={isConfirmed}
            />
            <Input
              label="Mehrwertsteuerbetrag"
              name="vatAmount"
              type="number"
              step="0.01"
              defaultValue={receipt.vatAmount?.toString() ?? String(extraction?.vatAmount?.value ?? "")}
              required
              disabled={isConfirmed}
            />
            <Input
              label="Bruttobetrag"
              name="grossAmount"
              type="number"
              step="0.01"
              defaultValue={receipt.grossAmount?.toString() ?? String(extraction?.grossAmount?.value ?? "")}
              required
              disabled={isConfirmed}
            />
            <Select
              label="Kategorie"
              name="categoryId"
              options={[
                { value: "", label: "Keine" },
                ...categories.map((c) => ({ value: c.id, label: c.name })),
              ]}
              defaultValue={receipt.categoryId ?? ""}
              disabled={isConfirmed}
            />
            <Input
              label="IBAN"
              name="iban"
              defaultValue={receipt.iban ?? String(extraction?.iban?.value ?? "")}
              disabled={isConfirmed}
            />
          </div>
          <Input
            label="Beschreibung"
            name="description"
            defaultValue={receipt.description ?? String(extraction?.description?.value ?? "")}
            disabled={isConfirmed}
          />
          <input type="hidden" name="currency" value="EUR" />

          {canConfirm && (
            <Button type="submit" loading={loading}>
              Daten bestätigen
            </Button>
          )}
          {isConfirmed && (
            <p className="text-sm text-green-600">
              ✓ Beleg bestätigt am {formatDateDE(receipt.invoiceDate)}
            </p>
          )}
        </form>
      </Card>

      <ConfirmDialog
        open={showDelete}
        title="Beleg löschen"
        message="Möchten Sie diesen Beleg und die zugehörige Datei endgültig löschen?"
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
        loading={loading}
      />
    </div>
  );
}
