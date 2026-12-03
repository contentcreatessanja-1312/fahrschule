# Fahrschul-App Klasse B

Lern-App für die theoretische Führerscheinprüfung Klasse B. Sie prüft selbst, erkennt Schwachstellen auf Lernziel-Ebene und gibt erst dann grünes Licht, wenn man wirklich bereit ist. Dazu fühlt sie sich wie ein Lernspiel an: mit Coins, Level, Serie, Abzeichen und Shop.

**Stand:** Inkrement 2. Fertig sind der Domänenkern, die Fragenbank und die App (Expo: iOS, Android und Web/PWA) mit allen Kernbildschirmen. Dazu gehören Onboarding, Dashboard, Lernen, Quiz-Modi, Prüfungssimulation, Statistik, Bereitschafts-Check, Abzeichen und Einstellungen. Der Shop bietet Power-Ups, Booster, Kosmetik, Mini-Spiele und Spezialartikel; dazu kommen Tages-Challenges, Wochenziele und eine Tagesbox.
Freiwillige Werbevideos für Coins (Google AdMob, mit DSGVO-Einwilligung) beschreibt [docs/WERBUNG.md](docs/WERBUNG.md). Dort steht auch, wo Ad-Unit-IDs und das Video-Limit eingestellt werden.
Architektur, Tech-Stack und Entscheidungen stehen in [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md).

## Schnellstart

```bash
npm install
npm run check      # Typprüfung (Kern und App) und alle Tests
npm run web        # App im Browser starten (Expo Dev-Server)
npm run build:web  # statische Web-Version nach apps/mobile/dist
```

iOS/Android: `cd apps/mobile && npx expo start`, dann mit der Expo-Go-App den QR-Code scannen. Werbevideos gibt es in Expo Go nicht; dafür braucht es einen eigenen Build (`npx expo run:android` oder EAS Build).
Ohne Zugriff auf api.expo.dev (z. B. hinter einem Proxy) setzt man `EXPO_OFFLINE=1` vor den Befehl.

## Inhalt

| Paket | Inhalt |
|---|---|
| `apps/mobile` | Expo-App (Expo Router): Dashboard nach Design-Entwurf, Lernen, Quiz, Simulation, Shop, Statistik, Bereitschaft, Einstellungen; local-first gespeichert |
| `packages/core` | Fragenmodell, Prüfungsbewertung, Spaced Repetition, Schwächenanalyse, Fragenauswahl, Quiz-Engine, Coins/XP/Serie/Abzeichen/Shop, Bereitschafts-Check |
| `packages/content` | 253 eigene Fragen in 9 Themen und 55 Lernzielen, mit Erklärungen und Quellen, dazu eine redaktionelle Validierung und eigene SVG-Verkehrszeichen |
| `prototype/` | Erster lauffähiger Web-Prototyp (einfach `prototype/index.html` öffnen) |
| `tools/` | Migrationsskript Prototyp → JSON |

## Kurzbeispiel

```ts
import { bank } from '@fahrschule/content';
import { newLearnerState, selectQuestions, createSession, SESSION_PRESETS, submitAnswer, recordAnswer, assessReadiness, seededRng } from '@fahrschule/core';

let state = newLearnerState();
const rng = seededRng(Date.now());
const questions = selectQuestions(bank, state.progress, { mode: 'adaptive', size: 10, day: today, rng });
let session = createSession(questions, SESSION_PRESETS.adaptive, rng, Date.now());
// … Antwort aus der UI:
const r = submitAnswer(session, questions[0], { kind: 'choice', selected: ['a'] }, Date.now(), rng);
const outcome = recordAnswer(state, bank, questions[0], r.correct, 4200, today, Date.now());
state = outcome.state;          // outcome.rewards → Coins/XP-Animation, outcome.unlocked → Abzeichen
assessReadiness(state, bank, today); // { status: 'not_ready', criteria, recommendations, … }
```

## Wichtig

Die Fragen sind eigene Formulierungen, **nicht** der amtliche Fragenkatalog. In der echten Prüfung kommen die amtlichen Fragen, auch mit Bildern und Videos. Deshalb gehört das zusätzliche Üben des amtlichen Katalogs zum Bereitschafts-Check.

Bewertet wird nach dem Fehlerpunkte-System, das bis zur geplanten Reform gilt (frühestens 1.7.2027):
- 30 Fragen
- höchstens 10 Fehlerpunkte
- zwei falsche 5-Punkte-Fragen bedeuten „nicht bestanden“
