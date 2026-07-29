import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ExportePage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Exporte</h1>
        <p className="text-gray-600 mt-1">
          Buchhaltungsdaten als CSV oder JSON exportieren
        </p>
      </div>

      <Card title="CSV-Export (deutsches Format)">
        <p className="text-sm text-gray-600 mb-4">
          Semikolon-getrennt mit UTF-8 BOM – kompatibel mit Excel und LibreOffice.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="/api/export/csv?type=receipts">
            <Button variant="secondary">Belege exportieren</Button>
          </a>
          <a href="/api/export/csv?type=invoices">
            <Button variant="secondary">Rechnungen exportieren</Button>
          </a>
        </div>
      </Card>

      <Card title="Datenexport (DSGVO)">
        <p className="text-sm text-gray-600 mb-4">
          Exportieren Sie alle Ihre gespeicherten Daten als JSON-Datei.
        </p>
        <a href="/api/export/user-data">
          <Button variant="secondary">Meine Daten exportieren</Button>
        </a>
      </Card>

      <p className="text-xs text-gray-500">
        Hinweis: RechnungsKI ersetzt keine Steuerberatung. Prüfen Sie exportierte
        Daten vor der Weitergabe an Ihren Steuerberater.
      </p>
    </div>
  );
}
