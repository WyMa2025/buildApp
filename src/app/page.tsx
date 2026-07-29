import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600">
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <span className="text-2xl font-bold text-white">
          Rechnungs<span className="text-primary-300">KI</span>
        </span>
        <div className="flex gap-3">
          <Link href="/login">
            <Button variant="ghost" className="text-white hover:bg-white/10">
              Anmelden
            </Button>
          </Link>
          <Link href="/register">
            <Button className="bg-white text-primary-700 hover:bg-gray-100">
              Kostenlos starten
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
          KI-Rechnungsassistent für Selbstständige
        </h1>
        <p className="text-xl text-primary-100 max-w-2xl mx-auto mb-10">
          Belege hochladen, automatisch auslesen, Rechnungen erstellen und
          Buchhaltung im Blick behalten – alles in einer Anwendung.
        </p>
        <Link href="/register">
          <Button size="lg" className="bg-white text-primary-700 hover:bg-gray-100 text-lg px-8">
            Jetzt registrieren
          </Button>
        </Link>

        <div className="mt-20 grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {[
            {
              title: "Belege automatisch erfassen",
              desc: "PDF, JPG oder PNG hochladen – unsere KI liest die Daten aus.",
            },
            {
              title: "Rechnungen erstellen",
              desc: "Professionelle Ausgangsrechnungen mit PDF-Export.",
            },
            {
              title: "Dashboard & Export",
              desc: "Einnahmen, Ausgaben und CSV-Export für Ihre Buchhaltung.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-white/10 backdrop-blur rounded-xl p-6 text-left"
            >
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-primary-100 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>

        <p className="mt-16 text-sm text-primary-200 max-w-xl mx-auto">
          Hinweis: RechnungsKI ersetzt keine Steuerberatung. Die Anwendung dient
          als Buchhaltungshilfe und ersetzt nicht die Beratung durch einen
          Steuerberater.
        </p>
      </main>

      <footer className="container mx-auto px-4 py-8 text-center text-primary-200 text-sm">
        <Link href="/datenschutz" className="hover:text-white underline">
          Datenschutzhinweis
        </Link>
      </footer>
    </div>
  );
}
