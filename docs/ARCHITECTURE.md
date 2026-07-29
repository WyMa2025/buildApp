# KI-Rechnungsassistent – Architekturübersicht

## Überblick

Webbasierter MVP für Selbstständige und kleine Unternehmen in Deutschland zur Verwaltung von Eingangsbelegen und Ausgangsrechnungen mit KI-gestützter Dokumentenanalyse (Mock), Buchhaltungs-Dashboard und CSV/PDF-Export.

## Technologie-Stack

| Schicht | Technologie |
|---------|-------------|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS |
| Backend | Next.js Server Actions & Route Handlers |
| Datenbank | PostgreSQL via Docker Compose |
| ORM | Prisma |
| Auth | Auth.js (next-auth v5) mit Credentials |
| Validierung | Zod + React Hook Form |
| PDF | PDFKit (serverseitig) |
| Storage | Abstrahierte Schnittstelle, lokale Implementierung |
| Tests | Vitest (Unit), Playwright (E2E) |

## Architekturprinzipien

1. **Mandantentrennung**: Jede Datenabfrage filtert nach `userId` des authentifizierten Nutzers.
2. **Server-first**: Finanzberechnungen, Limitprüfungen und Autorisierung ausschließlich serverseitig.
3. **Keine ungeprüften KI-Daten**: Extrahierte Felder werden erst nach Nutzerbestätigung als Buchhaltungsdaten gespeichert.
4. **Austauschbare Provider**: DocumentExtractionProvider und StorageProvider als Interfaces für spätere Integration (OCR/KI, S3).
5. **Audit-Trail**: Wichtige CRUD-Operationen werden protokolliert.

## Verzeichnisstruktur

```
src/
├── app/
│   ├── (auth)/           # Login, Registrierung
│   ├── (dashboard)/      # Geschützte App-Bereiche
│   ├── api/              # Auth, Upload, Export, PDF
│   └── datenschutz/      # Platzhalter Datenschutz
├── components/
│   ├── ui/               # Wiederverwendbare UI-Bausteine
│   ├── forms/            # Formular-Komponenten
│   └── layout/           # Navigation, Sidebar
├── lib/
│   ├── auth/             # Auth.js Konfiguration
│   ├── db/               # Prisma Client
│   ├── storage/          # Storage-Abstraktion
│   ├── extraction/       # DocumentExtractionProvider
│   ├── finance/          # Betragsberechnungen (Decimal)
│   ├── pdf/              # Rechnungs-PDF
│   ├── csv/              # CSV-Export (deutsches Format)
│   ├── subscription/     # Tariflimits & Nutzung
│   ├── validation/       # Zod-Schemas
│   ├── audit/            # Audit-Logging
│   ├── rate-limit/       # Rate Limiting
│   └── format/           # DE Datums-/Währungsformat
├── actions/              # Server Actions
└── types/                # Typdefinitionen
tests/                    # Vitest Unit-Tests
e2e/                      # Playwright E2E-Tests
prisma/                   # Schema, Migrationen, Seed
```

## Datenfluss Beleg-Upload

```mermaid
sequenceDiagram
    participant U as Nutzer
    participant API as Upload API
    participant S as Storage
    participant E as MockExtractor
    participant DB as PostgreSQL

    U->>API: PDF/JPG/PNG hochladen
    API->>API: Validierung & Rate Limit
    API->>S: Datei speichern (UUID)
    API->>DB: Receipt + ReceiptFile (Status: UPLOADED)
    API->>E: Dokument analysieren
    E-->>API: Extrahierte Felder + Confidence
    API->>DB: Status ANALYSIS_COMPLETE / MANUAL_REVIEW
    U->>API: Daten prüfen & bestätigen
    API->>DB: Receipt bestätigt (Status: CONFIRMED)
```

## Sicherheit

- Passwort-Hashing mit bcrypt (12 Rounds)
- Session-basierte Auth.js JWT-Sessions
- IDOR-Schutz: Ressourcen-IDs immer mit `userId` verknüpft prüfen
- Upload: MIME-Validierung, Größenlimit (10 MB), zufällige Dateinamen
- Rate Limiting für Login und Upload
- Sichere HTTP-Header via Next.js Middleware
- Keine sensiblen Daten in Logs

## Abonnementmodell

Drei Tarife (Starter/Business/Pro) mit monatlichen Limits für Dokumente und Rechnungen. Nutzung wird in `UsageRecord` gezählt. Limitprüfung vor Upload und Rechnungserstellung. Mock-Checkout ohne echte Zahlung – Stripe-ready Struktur.

## Offene Produktionsanforderungen

Siehe README Abschnitt „Produktions-Checkliste“.
