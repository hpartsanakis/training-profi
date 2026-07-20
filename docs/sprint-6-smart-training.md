# Sprint 6 – Intelligenter Trainingsplan

Enthalten sind ein konfigurierbarer Plan-Generator, Recovery-basierte Belastungssteuerung, progressive Überlastung, Deload-Hinweise und persistente Planvorschläge.

## Logik
- Recovery unter 60: Dauer und Belastung werden reduziert.
- Recovery 60–85: moderates Standardtraining.
- Recovery über 85: normales bis forderndes Training und Progression möglich.
- Jede fünfte Woche wird als mögliche Deload-Woche markiert.

Die erzeugten Vorschläge werden lokal unter `training-profi-smart-plan-v1` gespeichert und ergänzen die bestehende manuelle Planverwaltung.
