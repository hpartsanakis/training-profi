# Training Profi 1.0.1 – Performance & UI/UX

## Performance
- Feature-Seiten werden bei Hover, Fokus oder Pointer-Nähe vorab geladen.
- Externe Google-Font-Anfrage entfernt; die App verwendet den schnellen System-Font-Stack.
- Seiten und große Karten nutzen CSS-Containment und `content-visibility`.
- Navigationselemente sind memoisiert, um unnötige Re-Renders zu vermeiden.
- Lazy Loading und Code-Splitting aus RC1 bleiben aktiv.

## UI/UX
- Desktop-Seitenleiste kann auf eine schmale Icon-Leiste reduziert werden.
- Der Zustand der Seitenleiste wird lokal gespeichert.
- Mobile Bottom-Navigation wurde auf vier Hauptbereiche plus „Mehr“ reduziert.
- Das „Mehr“-Menü unterstützt Escape-Taste und setzt den Fokus korrekt.
- Kompaktere Widgets, Abstände und Karten erhöhen die sichtbare Inhaltsfläche.
- Mobile Safe Areas, kleine Displays und Touch-Ziele wurden optimiert.
- Seitenwechsel setzen Fokus und Scrollposition kontrolliert zurück.
