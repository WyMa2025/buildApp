export default function DatenschutzPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm p-8">
        <h1 className="text-3xl font-bold mb-6">Datenschutzhinweis</h1>
        <p className="text-sm text-amber-700 bg-amber-50 p-4 rounded-lg mb-6">
          Dies ist eine Platzhalterseite für den Datenschutzhinweis. Vor dem
          Produktivbetrieb muss ein rechtskonformer Datenschutzhinweis durch
          einen Fachanwalt erstellt werden.
        </p>

        <section className="space-y-4 text-gray-700">
          <h2 className="text-xl font-semibold">1. Verantwortlicher</h2>
          <p>[Platzhalter – Name und Kontaktdaten des Verantwortlichen]</p>

          <h2 className="text-xl font-semibold">2. Erhobene Daten</h2>
          <p>
            Wir verarbeiten personenbezogene Daten, die Sie bei der Registrierung
            und Nutzung der Anwendung angeben, sowie hochgeladene Belege und
            Rechnungsdaten.
          </p>

          <h2 className="text-xl font-semibold">3. Zweck der Verarbeitung</h2>
          <p>
            Die Daten werden zur Bereitstellung des KI-Rechnungsassistenten
            verarbeitet, einschließlich Dokumentenanalyse, Rechnungserstellung
            und Buchhaltungsübersicht.
          </p>

          <h2 className="text-xl font-semibold">4. Ihre Rechte</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li>Auskunft über gespeicherte Daten</li>
            <li>Datenexport (unter Einstellungen → Exporte)</li>
            <li>Kontolöschung (unter Einstellungen)</li>
            <li>Berichtigung und Löschung einzelner Dokumente</li>
          </ul>

          <h2 className="text-xl font-semibold">5. Löschfristen</h2>
          <p>
            Löschfristen für inaktive Konten und archivierte Dokumente müssen
            vor dem Produktivbetrieb konfiguriert werden.
          </p>

          <h2 className="text-xl font-semibold">6. Hinweis</h2>
          <p>
            RechnungsKI ersetzt keine Steuerberatung. Die Anwendung dient als
            Buchhaltungshilfe.
          </p>
        </section>
      </div>
    </div>
  );
}
