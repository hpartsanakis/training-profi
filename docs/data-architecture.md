# Sprint 4 – Datenarchitektur

Training Profi verwendet ab Sprint 4 ein versioniertes Root-Datenmodell (`AppData`, Schema 4).

## Grundsätze

- Ein zentraler App-Store ist die gemeinsame Quelle für Dashboard und schrittweise alle Fachmodule.
- Bestehende LocalStorage-Schlüssel werden beim ersten Start automatisch migriert.
- Während der Umstellung werden zentrale Daten zusätzlich in die bisherigen Schlüssel gespiegelt. Dadurch bleiben ältere Feature-Seiten funktionsfähig.
- Berechnungen für Dashboard, Trainingsvolumen und Recovery liegen zentral in `src/services/statistics.ts`.
- `syncAdapter.ts` definiert eine stabile Nutzlast für die spätere Supabase-Synchronisierung.

## Wichtige Dateien

- `src/models/domain.ts`: fachliches Datenmodell
- `src/store/AppStore.tsx`: zentraler React Store
- `src/services/appRepository.ts`: Laden, Speichern und Migration
- `src/services/statistics.ts`: zentrale Berechnungen
- `src/services/syncAdapter.ts`: Cloud-Vertrag

## Migration

Beim ersten Start wird `training-profi-app-data-v4` aus den vorhandenen Sprint-3-Daten erzeugt. Es gehen keine vorhandenen Einträge verloren.
