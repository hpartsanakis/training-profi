# Training Profi – Architektur

## Ziel von Sprint 1

Die bisher gewachsene Anwendung wurde ohne Funktionsverlust in klar getrennte Bereiche gegliedert.

## Verzeichnisstruktur

- `src/app`: Startpunkt und globale App-Orchestrierung
- `src/features`: fachlich getrennte Funktionsbereiche
- `src/components`: gemeinsam genutzte UI-Komponenten
- `src/shared`: Daten, Services, Typen und Hilfskomponenten
- `src/theme`: globale Gestaltung
- `public`: PWA-Dateien und Icons
- `supabase`: Datenbankschema
- `docs`: technische Dokumentation
- `tests`: vorbereitet für automatisierte Tests

## Importregel

Interne Module werden über den Alias `@/` importiert. Dadurch bleiben Imports auch nach späteren Verschiebungen verständlich und stabil.

## Nächster technischer Schritt

Sprint 2 führt ein einheitliches Design-System mit zentralen Tokens, wiederverwendbaren UI-Bausteinen sowie Light- und Dark-Mode ein.
