# Architektur

Stand: Dezember 2026 · Inkrement 1 (Domänenkern, Fragenbank, Tests)

## 1. Tech-Stack-Vorschlag

| Ebene | Wahl | Warum |
|---|---|---|
| Sprache | **TypeScript** (strict) | Ein Typmodell für App, Inhalte, Tests und später den Server |
| App | **Expo / React Native** (geplant: `apps/mobile`) | Ein Code für iOS, Android **und** Web. Der Web-Export ergibt die PWA. Expo Router, EAS Build und Over-the-Air-Updates verkürzen den Weg in die Stores |
| Domänenlogik | `packages/core`, reines TypeScript | Keine UI-, Speicher- oder Netzwerkabhängigkeit. Dadurch vollständig testbar und auf jedem Ziel lauffähig |
| Inhalte | `packages/content`, JSON je Thema | Lesbar im Review und validierbar. Später ohne App-Update auslieferbar |
| Speicher (geplant) | SQLite (`expo-sqlite`) nativ, IndexedDB im Web | Local-first: Die App funktioniert vollständig offline |
| Tests | Vitest | Schnell, native TypeScript-Unterstützung |
| Backend (optional, später) | schlanker Dienst nur für Bestenliste und Geräte-Sync | Nur mit Einwilligung (Opt-in), mit Pseudonym und ohne Klarnamen |

**Verworfene Alternativen.** Flutter bietet ebenfalls gute Performance, bräuchte aber eine zweite Sprache (Dart) und würde die gemeinsame Logik mit Web und Server verlieren. Eine reine PWA wäre der schnellste Start, auf iOS sind Push-Benachrichtigungen und die Store-Präsenz aber eingeschränkt. Mit Expo bleibt die PWA trotzdem als Ziel erhalten.

## 2. Projektstruktur

```
packages/
  core/                 Domänenlogik (keine Abhängigkeiten)
    src/model.ts        Fragenmodell: Thema, Lernziel, Frage (Auswahl/Zahl), Medien, Quellen
    src/scoring.ts      Prüfungsregeln Klasse B, Bewertung, deutsche Zahleneingabe
    src/srs.ts          Spaced Repetition (Leitner, Tagesintervalle)
    src/analytics.ts    Fehlerquote, Zeit, Wiederholungen, Schwäche je Lernziel/Thema
    src/selection.ts    Fragenauswahl je Modus, Simulationen 20 + 10
    src/quiz.ts         Quiz-Sitzung als Zustandsmaschine (Feedback, Zeitlimit, Leben, Joker)
    src/engine.ts       Lernstand: Antworten, Runden, Simulationen → Coins, XP, Serie, Abzeichen
    src/readiness.ts    Bereitschafts-Check und Vergleich mit früheren Simulationen
    src/profile.ts      Onboarding, Lernstil → Einstellungen
    src/gamification/   Belohnungen, Wallet/Ledger, Shop, Level/Serie, Abzeichen
    test/               Unit- und Integrationstests
  content/
    data/               meta.json, topics.json, objectives.json, questions/<thema>.json
    src/validate.ts     Redaktionelle Qualitätsprüfung der Fragenbank
tools/migrate-prototype.mjs   Einmalige Migration der Prototyp-Fragen
prototype/              Erster lauffähiger Web-Prototyp (bleibt als Referenz)
apps/mobile/            Expo-App (SDK 58, Expo Router, react-native-svg)
  src/app/              Routen: (tabs)/ Home, Lernen, Quiz, Statistiken, Mehr;
                        quiz, exam, readiness, shop, achievements, onboarding, settings
  src/state/store.tsx   Lernstand im React-Context, gespeichert in AsyncStorage/localStorage
  src/features/         Fragenansicht, Modi, Feier-Einblendungen, Navigation
  src/ui/               Theme (Navy/Blau, Orange, Grün), Icons, Bausteine (Ring, Karten, Coins)
```

Die App kennt nur `@fahrschule/core` und `@fahrschule/content`. Jede Zustandsänderung ist eine reine Funktion `(Zustand, Ereignis) → (neuer Zustand, Belohnungen)`. Die UI zeigt Ergebnisse an und speichert sie, rechnet aber nichts selbst.

## 3. Fragenmodell

- **Thema** ist einem Sachgebiet des amtlichen Katalogs zugeordnet (`officialArea`) und einem Prüfungsteil (Grundstoff oder Zusatzstoff B).
- **Lernziel** ist eine feinere Einheit innerhalb eines Themas. Jede Frage hat **ein oder mehrere** Lernziele. Schwächen werden auf Lernziel-Ebene erkannt.
- **Frage**:
  - Format: Auswahl (2–4 Antworten, auch mehrere richtig, richtig nur bei exakter Auswahl) oder Zahl
  - 2–5 Fehlerpunkte, Schwierigkeit
  - Erklärung und Quellen (`StVO § 20 Abs. 4`, `Zeichen 205` oder `Fachwissen`)
  - optional Medien: Verkehrszeichen (`sign`, eigener SVG-Zeichensatz) oder Situation (`scene`). Die Situationsbeschreibung ist Grundlage der eigenen Illustration und zugleich Alternativtext.
- `rev` zählt Änderungen an einer Frage hoch. Damit lässt sich später entscheiden, ob alter Lernfortschritt noch gilt.

**Inhalte (Stand Inkrement 1):**
- 253 eigene Fragen in 9 Themen mit 55 Lernzielen, darunter 29 Zeichenfragen, 6 Situationsfragen und 24 Zahlenfragen
- Alle Fragen sind eigenständig formuliert, es gibt keine Kopien amtlicher Fragen.
- `validateBank` prüft:
  - eindeutige IDs und keine doppelten Fragen
  - ob die Lernziele existieren
  - Antwortzahl und Quellen
  - den Anteil der Fragen, bei denen alle Antworten richtig sind (höchstens 10 %)
  - ob genug Fragen für abwechslungsreiche Simulationen da sind

## 4. Lernlogik

**Spaced Repetition (Leitner):**

| Fach | Bedeutung | Nächste Wiederholung |
|---|---|---|
| 0 | neu | – |
| 1 | zuletzt falsch | sofort |
| 2 | einmal richtig | nach 1 Tag |
| 3 | gefestigt | nach 3 Tagen |
| 4 | sicher | nach 7 Tagen |
| 5 | dauerhaft | nach 16 Tagen |

Aufgestiegen wird nur, wenn die Frage fällig war. Zehnmal am selben Tag richtig antworten festigt eine Frage also nicht. Ein Fehler setzt die Frage auf Fach 1 zurück.

**Schwäche je Lernziel** (0 = sicher, 1 = sehr schwach):

```
0,5 · Fehlerquote (letzte 8 Antworten je Frage)
+ 0,3 · Anteil nicht gefestigt
+ 0,1 · Langsamkeit (Abstand zum Median)
+ 0,1 · Abdeckungslücke
```

Lernziele, die noch nie geübt wurden, gelten mit 0,6 als mittel-schwach.

**Auswahl (adaptiv)** in dieser Reihenfolge:
1. zuletzt falsch beantwortet
2. fällig
3. neu
4. Rest

Innerhalb jeder Stufe entscheiden die Schwäche des Lernziels und die Punktzahl der Frage. Damit eine Schwäche aus verschiedenen Blickwinkeln geübt wird, kommt pro Lernziel höchstens ein Viertel der Runde vor, und ein zweites Mal möglichst in einem anderen Format (Text, Zeichen, Situation, Zahl).

**Modi:**

| Modus | Inhalt |
|---|---|
| Adaptiv | wie oben beschrieben |
| Thema | nur ein Thema |
| Lernziel | aus der Empfehlung des Bereitschafts-Checks |
| Schnellquiz | kurz, viel Zufall |
| Fehler | nur Fragen mit Fehlern |
| Neue Fragen | nur ungesehene Fragen |
| Frei | zufällig |
| Überleben | 3 Leben |
| Prüfungssimulation | 20 + 10 Fragen, anteilig nach Themen, ohne Auflösung bis zur Abgabe, 45-Minuten-Limit, keine Joker, Fragen der letzten 3 Simulationen nachrangig |

**Bereitschafts-Check (grünes Licht):** Alle Bedingungen müssen erfüllt sein. Die Schwellen sind konfigurierbar.
1. Die letzten 5 Simulationen sind bestanden, jeweils mit mindestens 90 % richtigen Antworten.
2. Jedes Lernziel hat mindestens 3 aktuelle Antworten und höchstens 15 % Fehler.
3. Mindestens 95 % der Fragen sind bearbeitet.
4. Mindestens 70 % der Fragen sind gefestigt.
5. Die letzte bestandene Simulation ist höchstens 3 Tage alt.
6. Der amtliche Katalog wurde zusätzlich geübt (Selbstbestätigung).

Das Ergebnis lautet `ready`, `almost` oder `not_ready`, dazu kommen konkrete Empfehlungen mit dem Namen des Lernziels und einem passenden Startmodus sowie das nötige Tagespensum bis zum Prüfungstermin.

## 5. Gamification

Die Leitlinie: Belohnt wird **Lernen, nicht Klicken**. Es gibt keine Strafen, und niemand soll sich zum Lernen verpflichtet fühlen.

| Ereignis | Coins | XP |
|---|---|---|
| Richtige Antwort (je Frage höchstens einmal pro Tag), nach Schwierigkeit 1 / 2 / 3 | 2 / 3 / 5 | 10 |
| Am selben Tag erneut richtig | 0 | 2 |
| Falsche Antwort | 0 | 2 |
| Frage gefestigt | 5 | 15 |
| Runde abgeschlossen (ab 5 Antworten) | 10 | 20 |
| Fehlerfreie Runde (Bonus) | +10 | +20 |
| Tagesziel erreicht | 15 | 25 |
| Simulation abgeschlossen (höchstens 3 pro Tag belohnt) | 10 | 30 |
| Simulation bestanden (Bonus) | +40 | +60 |
| Simulation fehlerfrei (Bonus) | +30 | +40 |
| Level-Aufstieg | 25 | – |
| Serie 3 / 7 / 14 / 30 / 60 / 100 Tage | 10 / 30 / 50 / 100 / 150 / 250 | – |
| Abzeichen (14 Stück) | 10–120 | – |
| Schwachstelle besiegt (schwaches Lernziel ist sicher) | 35 | 30 |
| Thema gemeistert (alle Fragen gefestigt) | 60 | 60 |
| Tages-Challenge (3 pro Tag, für alle gleich) | 15–40 | 10 |
| Alle drei Challenges (Bonus) | +25 | +20 |
| Wochenziel (3 pro Woche) | 60–75 | 30 |
| Mini-Spiel (je Spiel einmal pro Tag) | 10 | 10 |
| Tagesbox (nach dem Tagesziel) | 15–100 oder ein Power-Up | – |

Booster „Doppelte Coins“ und die Fokus-Session verdoppeln Coins (höchstens ×2), der XP-Boost verdoppelt XP.

- **Level:** Für Level L braucht man insgesamt 50 · L · (L − 1) XP. Jedes Level hat einen Titel (von „Startklar“ bis „Theorie-Ass“).
- **Serie:** Ein Tag zählt schon ab 5 Antworten. Ein Streak-Schutz überbrückt verpasste Tage automatisch.
- **Shop:** fünf Kategorien.
  - *Power-Ups* (Hauptanreiz): Tipp, Frage überspringen, Zweite Chance, Zeitbonus +30/+60 s, 50:50-Joker, Fokus-Session, Erklärungs-Modus, Mentor-Tag (24 h), Streak-Schutz.
  - *Booster:* doppelte Coins oder XP für eine Stunde, Detail-Analyse.
  - *Kosmetik:* Themes, Avatare, Rahmen, Hintergründe, Coin-Effekte.
  - *Mini-Spiele:* Reaktionstest, Schilder-Memory, Bremsweg-Schätzen, Schilder-Blitz, Zeitrennen, Überlebensmodus, Extra-Leben.
  - *Spezial:* Angebot der Woche (−30 %), saisonale Avatare, Rahmen „Grünes Licht“ (nur bei Bereitschaft).
- **Ehrlichkeit der Bereitschaft:** Eine Simulation mit Zeitbonus oder Erklärungs-Modus ist eine *Übungssimulation*. Sie bringt Coins, aber keinen Bestehensbonus, und zählt nicht für den Bereitschafts-Check. Die Zweite Chance rettet Leben und Runde, die falsche Antwort bleibt aber im Lernstand. Der Mentor-Tag arbeitet ohne KI-Dienst mit den lokalen Lerndaten (Tagesplan, Hinweise nach Fehlern).
- **„Du hast genug Coins für …“:** Nach jeder Runde und Simulation zeigt die App den wertvollsten Artikel, der erstmals erreichbar ist (Power-Ups zuerst).
- **Wallet:** Jede Buchung landet in einem Protokoll (Ledger). Das macht Kontostände nachvollziehbar und später serverseitig prüfbar.

## 6. Monetarisierung (Vorschlag)

**Coins sind nicht für echtes Geld kaufbar.** Gründe:
- Die Zielgruppe ist zu großen Teilen minderjährig (begleitetes Fahren ab 17).
- Kaufbare Spielwährung steht unter Beobachtung des Jugendschutzes und von Verbraucherschutzverfahren.
- Sie würde die Glaubwürdigkeit der Lern-App untergraben.

**Werbung:** Freiwillige Rewarded Videos über Google AdMob bringen 100 Coins, höchstens 8 in 24 Stunden. Sie sind die einzige Verbindung zwischen Coins und Geld, aber keine Kaufmöglichkeit: Niemand zahlt, und die App bleibt ohne Videos vollständig nutzbar. Details, Einwilligung (UMP) und Einstellorte: [WERBUNG.md](WERBUNG.md).

Denkbare Modelle sind ein Einmalkauf, ein Abo für Premium-Inhalte oder Lizenzen für Fahrschulen. Diese Entscheidung ist noch offen.

## 7. Offline, Datenschutz, Performance

- **Local-first:** Fragenbank und Lernstand liegen auf dem Gerät, ein Konto ist nicht nötig. Der Lernstand ist JSON-serialisierbar, versioniert (`schema`) und wird beim Laden ergänzt bzw. migriert.
- **DSGVO:**
  - Es werden keine Gesundheits- oder Standortdaten und keine Klarnamen erhoben.
  - Ein Datenexport ist eingebaut (`exportPersonalData`, Art. 15/20).
  - Die Bestenliste ist standardmäßig aus und nutzt nur ein Pseudonym nach ausdrücklicher Einwilligung.
  - Ohne Einwilligung gibt es kein Tracking. Werbung (AdMob) fragt die Einwilligung über Googles UMP ab, lässt sie in den Einstellungen ändern und bekommt keine Lerndaten.
- **Performance:**
  - Die Analyse über alle Fragen ist O(n) und läuft bei ein paar tausend Fragen im Millisekundenbereich.
  - Alle Funktionen sind rein, die UI kann Ergebnisse also memoisieren.

## 8. Offene Punkte

- **Noch nicht gebaut:** Vorfahrt-Puzzle und Sound-Pack stehen im Shop als „Bald verfügbar“. Bestenlisten brauchen ein Backend; bisher gibt es nur die Einwilligung in den Einstellungen. Situationsfragen zeigen eine Textbeschreibung statt einer Illustration.
- **Expo hinter Proxy:** Befehle mit `EXPO_OFFLINE=1` ausführen (`expo install`, `expo export`).

- Das Zeitlimit der Simulation (45 Minuten) mit der aktuellen Prüfungspraxis von TÜV und DEKRA abgleichen.
- **Prüfungsreform:** Sie ist laut Entwurf frühestens ab dem 1.7.2027 geplant (1 Punkt je Frage, mehr als 3 Fehler bedeuten „nicht bestanden“, kleinerer Katalog). Die Regeln liegen gebündelt in `EXAM_RULES` und `gradeExam` und lassen sich als zweites Regelwerk ergänzen.
- **Fachliche Prüfung:** Alle Inhalte sollten vor der Veröffentlichung von einem Fahrlehrer oder einer Fahrlehrerin geprüft werden. Danach wird `legalStatus` gepflegt.
- **Umfang:** 253 Fragen reichen zum Üben. Für ein marktfähiges Produkt sind etwa 800 bis 1.000 eigene Fragen sinnvoll.
- Die Rechtsstände ändern sich zum 1.4. und zum 1.10. eines Jahres; deshalb gibt es einen Content-Update-Prozess.
