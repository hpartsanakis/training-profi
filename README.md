# Training Profi – Sprint 1

Sprint 1 reorganisiert die vollständige Anwendung aus Phase 14.5 in eine wartbare Feature-Architektur. Alle bisherigen Funktionen bleiben enthalten.

## Start

```bash
npm install
npm run dev
```

## Produktionsprüfung

```bash
npm run build
npm run preview
```

## Struktur

```text
src/
├── app/
├── components/
├── features/
├── shared/
└── theme/
```

Weitere technische Details stehen in `docs/ARCHITECTURE.md`.

## Supabase

1. `.env.example` nach `.env` kopieren.
2. Supabase URL und Anon Key eintragen.
3. Bei einem neuen Projekt `supabase/schema.sql` einmal im SQL Editor ausführen.

Ohne `.env` läuft die App weiterhin lokal.

## Sprint 4 – Design System

Sprint 4 introduces a central design system with dark, light and system themes, reusable Button/Card/FormField primitives, responsive desktop and mobile layouts, unified interaction states, accessible focus indicators and reduced-motion support.


## Sprint 4 – Dashboard 2.0

- personalisierbare Widgets
- Drag-and-drop und Pfeil-Sortierung
- kleine, mittlere und breite Widget-Größen
- gespeichertes Dashboard-Layout
- Schnellaktionen und datengestützte Übersichten


## Sprint 4

Zentrales, versioniertes Datenmodell, App-Store, automatische Migration, gemeinsame Statistik-Services und Supabase-Sync-Vertrag. Details: `docs/data-architecture.md`.

## Sprint 5 – Qualitätssicherung

```bash
npm install
npm run quality
```

Details: `docs/testing-and-quality.md`


## Sprint 8
Vollständiger Workout Player mit Live-Zeit, Satzverwaltung, Pausentimer, Rekorden und Trainingsabschluss.


## Sprint 13 Cloud

1. `cp .env.example .env`
2. Supabase URL und Anon Key eintragen.
3. `supabase/schema.sql` im Supabase SQL Editor ausführen.
4. `npm install && npm run quality && npm run dev`

Ohne `.env` läuft die App weiterhin vollständig lokal.
