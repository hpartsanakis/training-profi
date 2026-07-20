# Training Profi – Production Deployment

## Ziel

Die App wird als HTTPS-PWA auf Vercel veröffentlicht. Der Mac muss danach nicht eingeschaltet sein. Auf dem iPhone wird die veröffentlichte URL in Safari geöffnet und über **Teilen → Zum Home-Bildschirm** installiert.

## Voraussetzungen

- Node.js 20
- GitHub-Konto
- Vercel-Konto
- optional: Supabase-Projekt für Login und Cloud-Synchronisation

## Lokale Prüfung

```bash
npm install
npm run quality
npm run preview:host
```

## Vercel-Einstellungen

- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Node.js: 20.x

Die Datei `vercel.json` enthält bereits SPA-Rewrites, PWA-Header und Cache-Regeln.

## Optionale Supabase-Variablen

In Vercel unter **Project Settings → Environment Variables** eintragen:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Nur der öffentliche Anon-Key darf im Frontend verwendet werden. Niemals einen Service-Role-Key eintragen.

## Supabase-URL-Konfiguration

Unter **Authentication → URL Configuration**:

- Site URL: die Vercel-Produktionsadresse
- Redirect URLs: die Produktionsadresse und gegebenenfalls die Vercel-Vorschauadresse

## iPhone-Installation

1. Produktionsadresse in Safari öffnen.
2. Teilen wählen.
3. **Zum Home-Bildschirm** wählen.
4. **Als Web-App öffnen** aktivieren.
5. Hinzufügen.

## Aktualisierungen

Nach einem neuen Deployment erkennt der Service Worker eine neue Version. Die App zeigt einen Update-Hinweis an; nach Bestätigung wird die aktuelle Version geladen.
