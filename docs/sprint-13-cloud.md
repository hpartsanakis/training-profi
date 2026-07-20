# Sprint 13 – Cloud

Enthält Supabase Auth, Registrierung, Magic Link, Passwort-Reset, automatische Token-Erneuerung, RLS-geschützte Tabellen, vollständigen AppData-Snapshot, manuellen Upload/Download, Smart-Sync und Offline-Weiterarbeit über LocalStorage.

## Einrichtung
1. Supabase-Projekt anlegen.
2. `supabase/schema.sql` im SQL Editor ausführen.
3. `.env.example` nach `.env` kopieren und Werte einsetzen.
4. `npm install && npm run quality && npm run dev`.

Der Anon Key darf im Frontend stehen; die RLS-Regeln sind der eigentliche Datenschutz. Den Service-Role-Key niemals in die App eintragen.
