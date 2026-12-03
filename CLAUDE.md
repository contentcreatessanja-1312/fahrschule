# Hinweise für Claude

Lies vor jeder Änderung **docs/VORGEHEN.md**: Dort stehen feste Entscheidungen, Aufbau, Einstellorte, Build-Ablauf und Arbeitsregeln.

Kurzfassung:
- Logik nur in `packages/core` (reine Funktionen + Tests), die App in `apps/mobile` zeigt nur an.
- Nach jeder Änderung `npm run check`. Expo-Befehle hinter dem Proxy mit `EXPO_OFFLINE=1`.
- Neue Felder im Lernstand immer auch in `newLearnerState()` und `deserializeState()` ergänzen.
- Shop-Artikel-IDs nie umbenennen.
- Native Ordner (`apps/mobile/android`, `apps/mobile/ios`), `node_modules`, `dist` nicht einchecken.
- Kein Pull Request ohne ausdrückliche Bitte; keine Modellnamen in Commits oder Code.
- Antworten und Doku auf Deutsch, App-Texte in Du-Form.
