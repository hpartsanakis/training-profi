# Sprint 15 – Release Candidate 1

Version: `1.0.0-rc.1`

## Enthalten

- Lazy Loading und Code-Splitting für alle großen Funktionsbereiche
- globale Error Boundary mit sicherem Neustart
- zugänglicher Skip-Link und fokussierbarer Hauptinhalt
- PWA-Registrierung mit sichtbarem Update-Hinweis
- versionierter Offline-Cache und kontrollierte Aktivierung neuer Versionen
- optimiertes Vite-Build mit getrennten React- und Icon-Chunks
- reduzierte Bewegungen bei entsprechender Systemeinstellung
- bereinigte ESLint-Warnung im Workout Player

## Release-Prüfung

```bash
npm install
npm run quality
npm run preview
```

Danach im Browser prüfen:

1. Dashboard und alle Navigationsziele öffnen.
2. Training starten, Satz abschließen und Pausentimer testen.
3. Browser offline schalten und die installierte PWA neu öffnen.
4. Tastaturbedienung mit Tab, Enter und Escape prüfen.
5. Light Mode, Dark Mode und mobile Darstellung kontrollieren.
6. Supabase-Synchronisation mit Testkonto prüfen, sofern konfiguriert.
