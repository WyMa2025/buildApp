# KI-Rechnungsassistent

Webbasierter MVP für Selbstständige und kleine Unternehmen in Deutschland zur Verwaltung von Eingangsbelegen und Ausgangsrechnungen mit KI-gestützter Dokumentenanalyse (Mock), Buchhaltungs-Dashboard und CSV/PDF-Export.

> **Hinweis:** Diese Anwendung ersetzt keine Steuerberatung. Sie dient als Buchhaltungshilfe.

## Funktionen

- Beleg-Upload (PDF, JPG, PNG) mit Mock-Dokumentenanalyse
- Manuelle Prüfung und Bestätigung extrahierter Daten
- Ausgaben-Kategorisierung (13 Standardkategorien + eigene)
- Ausgangsrechnungen mit mehrstufigem Editor
- PDF-Rechnungserstellung (A4)
- CSV-Export (deutsches Format)
- Dashboard mit Einnahmen, Ausgaben und offenen Rechnungen
- Kundenverwaltung
- Abonnementmodell (Starter/Business/Pro) mit Nutzungslimits
- DSGVO-Funktionen: Datenexport, Kontolöschung

## Tech-Stack

- Next.js 16, React 19, TypeScript, Tailwind CSS
- PostgreSQL, Prisma ORM
- Auth.js (Credentials)
- Zod, React Hook Form
- PDFKit, Vitest, Playwright

## Schnellstart

### Voraussetzungen

- Node.js ≥ 20
- Docker & Docker Compose
- npm

### Installation

```bash
# 1. Abhängigkeiten installieren
npm install

# 2. Umgebungsvariablen
cp .env.example .env

# 3. Datenbank starten
docker compose up -d

# 4. Migration ausführen
npx prisma migrate dev --name init

# 5. Seed-Daten erzeugen
npm run db:seed

# 6. Entwicklungsserver starten
npm run dev
```

Die Anwendung ist unter [http://localhost:3000](http://localhost:3000) erreichbar.

### Demo-Zugangsdaten

| Feld | Wert |
|------|------|
| E-Mail | `demo@rechnungski.de` |
| Passwort | `Demo1234!` |

## Befehle

| Befehl | Beschreibung |
|--------|-------------|
| `npm run dev` | Entwicklungsserver starten |
| `npm run build` | Produktions-Build |
| `npm run start` | Produktionsserver |
| `npm run db:migrate` | Prisma-Migration |
| `npm run db:seed` | Demo-Daten laden |
| `npm run db:studio` | Prisma Studio |
| `npm test` | Unit-Tests (Vitest) |
| `npm run test:e2e` | E2E-Tests (Playwright) |

## Projektstruktur

```
docs/ARCHITECTURE.md     – Architekturübersicht
prisma/schema.prisma     – Datenmodell
src/
  app/                   – Next.js App Router
  actions/               – Server Actions
  components/            – UI-Komponenten
  lib/                   – Business-Logik
tests/                   – Vitest Unit-Tests
e2e/                     – Playwright E2E-Tests
```

## Architektur

Siehe [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) für Details zu:

- Mandantentrennung
- DocumentExtractionProvider (Mock → OCR/KI)
- StorageProvider (lokal → S3)
- Abonnement-Limits
- Sicherheitskonzept

## Produktions-Checkliste

Folgende Punkte sind für den Produktivbetrieb noch offen:

- [ ] Echten OCR/KI-Anbieter an DocumentExtractionProvider anbinden
- [ ] S3-kompatiblen Storage implementieren
- [ ] Stripe-Zahlungsintegration
- [ ] Rechtskonformer Datenschutzhinweis (Anwalt)
- [ ] Impressum und AGB
- [ ] Konfigurierbare Löschfristen
- [ ] E-Mail-Versand für Rechnungen
- [ ] Redis-basiertes Rate Limiting
- [ ] Monitoring & Error Tracking (Sentry)
- [ ] CI/CD Pipeline
- [ ] Backup-Strategie für PostgreSQL
- [ ] HTTPS & Produktions-Domain
- [ ] Penetrationstest
- [ ] Barrierefreiheits-Audit (WCAG)
- [ ] GoBD-Konformitätsprüfung durch Steuerberater

## Lizenz

Privates MVP-Projekt.
