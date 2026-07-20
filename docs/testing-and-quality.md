# Sprint 5 – Tests und Codequalität

## Befehle

- `npm run typecheck` – TypeScript-Prüfung
- `npm run lint` – ESLint-Prüfung
- `npm test` – automatisierte Vitest-Tests
- `npm run test:coverage` – Testabdeckung
- `npm run format:check` – Prettier-Prüfung
- `npm run quality` – komplette Qualitätskette inklusive Produktions-Build

## Testumfang

Die erste Testsuite deckt die zentralen, besonders kritischen Schichten ab:

1. Statistikberechnungen für Trainingsvolumen, Dashboard und Recovery.
2. Migration, Speicherung und Export des einheitlichen App-Datenmodells.
3. Browser-Speicher wird mit `jsdom` isoliert simuliert und vor jedem Test geleert.

Neue Berechnungen und Migrationen sollen künftig immer zusammen mit einem Test ergänzt werden.
