# Vorgehen und Arbeitsregeln

Diese Datei hält fest, **wie** die App entstanden ist, **welche Entscheidungen** gelten und **wie** man sie umbaut, ohne Bestehendes kaputt zu machen. Sie ist für dich und für Claude gedacht: Wer später weiterarbeitet, liest zuerst diese Datei.

Stand: Dezember 2026. Architektur im Detail: [ARCHITEKTUR.md](ARCHITEKTUR.md). Werbung: [WERBUNG.md](WERBUNG.md).

---

## 1. Was die App ist

Eine Lern-App für die **Theorieprüfung Führerschein Klasse B** in Deutschland.

- **Eigene Fragen** (253 Stück, 9 Themen, 55 Lernziele), nicht der amtliche Fragenkatalog.
- **Adaptives Lernen:** Wiederholung nach Spaced Repetition, Schwächen je Lernziel, Prüfungssimulation (30 Fragen, Fehlerpunkte).
- **Bereitschafts-Check:** „Grünes Licht“ erst, wenn man wirklich bereit ist.
- **Gamification:** Coins, XP, Level, Serie, Abzeichen, Shop (Power-Ups, Booster, Kosmetik, Mini-Spiele, Spezial), Tages-Challenges, Wochenziele, Tagesbox.
- **Werbung:** freiwillige Rewarded-Videos (AdMob), 100 Coins, höchstens 8 in 24 Stunden.
- **Offline und local-first:** Kein Konto, alle Daten auf dem Gerät. DSGVO: Datenexport, Löschen, Einwilligungen.
- **Plattformen:** iOS, Android und Web aus einem Code (Expo / React Native).
- **Design:** dunkles Navy nach dem eigenen Design-Mockup, Akzente Blau/Türkis, Gold für Coins.

## 2. Feste Entscheidungen (nicht ohne Rückfrage ändern)

| Entscheidung | Warum |
|---|---|
| Coins kann man **nicht für Geld kaufen** | Jugendschutz (Zielgruppe ab 16 ¾), Glaubwürdigkeit als Lern-App |
| Simulationen **mit Hilfen** (Zeitbonus, Erklärungs-Modus) sind „Übungssimulationen“: zählen nicht für die Bereitschaft, kein Bestehensbonus | Die Ampel muss ehrlich bleiben |
| Die **Zweite Chance** rettet Runde und Leben, die falsche Antwort bleibt aber im Lernstand | Sonst würden Schwächen versteckt |
| Werbevideos bringen **keine XP** und werden **nicht** von Boostern verdoppelt | Lernen soll mehr wert sein als Zuschauen |
| Werbung nur **mit Einwilligung** (Google UMP), App läuft ohne Werbung und ohne Internet | DSGVO, Offline-Versprechen |
| Die **ganze Logik** liegt in `packages/core` (reine Funktionen), die App zeigt nur an und speichert | Testbar, gleiche Regeln auf allen Plattformen |
| Mentor-Tag arbeitet **ohne KI-Dienst**, nur mit lokalen Daten | Offline, Datenschutz |
| Bewertung nach dem **heutigen Fehlerpunkte-System** (30 Fragen, max. 10 Punkte, zwei falsche 5-Punkte-Fragen = durchgefallen) | Gilt bis zur Reform, frühestens 1.7.2027 |
| Texte in der App: **Deutsch, Du-Form**, kurz und freundlich | Zielgruppe |

## 3. Aufbau des Projekts

```
packages/core/        Reine Logik in TypeScript, mit Tests (Vitest)
  src/engine.ts         Lernstand: Antworten, Runden, Simulationen → Coins, XP, Serie, Abzeichen
  src/gamification/     rewards (Coin-Werte), shop (Artikel), wallet, challenges, achievements,
                        progression (Level), adRewards (Werbe-Limit)
  src/quiz.ts           Quiz-Sitzung (Leben, Zeit, Power-Ups)
  src/readiness.ts      Bereitschafts-Check
  test/                 Tests – bei jeder Regeländerung anpassen/ergänzen
packages/content/     Fragenbank (data/questions/<thema>.json), Verkehrszeichen als SVG (src/signs.ts)
apps/mobile/          Expo-App (SDK 58, Expo Router)
  app.json              App-Name, Bundle-IDs, Versionen, Plugins (AdMob-App-ID)
  eas.json              Profile für Store-Builds mit EAS
  src/app/              Bildschirme (Dateiname = Route), (tabs)/ = untere Leiste
  src/state/store.tsx   Verbindung App ↔ Kern, Speichern (AsyncStorage), Feier-Einblendungen
  src/features/         Bausteine: Fragenansicht, Modi, Shop-Texte, Werbe-Button …
  src/ui/               Theme (Farben, Paletten), Icons, Grund-Komponenten
  src/ads/              AdMob: config.ts (IDs), ads.native.ts (iOS/Android), ads.ts (Web: leer)
.github/workflows/apps.yml  Automatischer Build für Android und iOS
.github/workflows/pages.yml Veröffentlicht website/ über GitHub Pages
website/              Datenschutzerklärung, Impressum, app-ads.txt (mit Platzhaltern [[…]])
docs/store/           Play-Store-Texte, Console-Antworten (PLAY-STORE.md) und Grafiken
tools/icons/          SVG-Quellen und Renderskript für App-Icons
tools/store/          Lernstand für Screenshots (seed.ts) und Store-Grafiken (screenshots.cjs)
docs/                 Diese Doku, Architektur, Werbung
prototype/            Erster Web-Prototyp (nur Referenz)
```

## 4. Wo stelle ich was ein? (häufige Umbauten)

| Ich will … | Datei | Achtung |
|---|---|---|
| Coin-Belohnungen ändern | `packages/core/src/gamification/rewards.ts` (`REWARDS`) | Tests in `packages/core/test/` laufen lassen, Texte in `apps/mobile/src/app/coins.tsx` prüfen |
| Shop-Artikel/Preise ändern | `packages/core/src/gamification/shop.ts` | Aussehen/Icon in `apps/mobile/src/features/shopMeta.ts` (`ITEM_LOOK`); IDs nie umbenennen, sonst verlieren Nutzer ihre Käufe |
| Werbe-Coins/Limit ändern | `packages/core/src/gamification/adRewards.ts` (`AD_REWARD`) | – |
| Ad-Unit-ID ändern | `apps/mobile/src/ads/config.ts` | App-ID zusätzlich in `app.json` |
| Farben/Themes | `apps/mobile/src/ui/theme.ts` | Kontrast prüfen (Text auf Navy) |
| Fragen hinzufügen | `packages/content/data/questions/<thema>.json` | `npm run check` prüft Fragen automatisch (Validierung) |
| Neuer Bildschirm | `apps/mobile/src/app/<name>.tsx` | In `src/app/_layout.tsx` als `Stack.Screen` eintragen |
| App-Name, Version | `apps/mobile/app.json` (`name`, `version`) | Die Build-Nummern (`versionCode`/`buildNumber`) zählt EAS selbst hoch (`appVersionSource: remote`), nicht in `app.json` eintragen |
| Bundle-ID / Paketname | `app.json` (`ios.bundleIdentifier`, `android.package`, derzeit `de.fahrschule.theorie`) | **Vor dem ersten Store-Upload festlegen** – danach nicht mehr änderbar |
| App-Icon/Splash | Quellen: `tools/icons/*.svg`, dann `node tools/icons/render.cjs` → schreibt alle PNGs nach `apps/mobile/assets/` | Motiv „grünes Licht über der Straße“. iOS-Icon ohne Transparenz (wird so erzeugt). Android: Vordergrund nur in der sicheren Mitte (ca. 66 %) |

**Grundregel:** Alles, was rechnet oder Regeln hat, gehört in `packages/core` und bekommt einen Test. Die App ruft nur Funktionen aus dem Kern auf.

**Gespeicherter Lernstand:** Er liegt als JSON unter dem Schlüssel `fahrschule.lernstand.v1`. Neue Felder im `LearnerState` immer mit Standardwert in `newLearnerState()` **und** in `deserializeState()` ergänzen, sonst gehen alte Spielstände kaputt.

## 5. Prüfen und Testen

```bash
npm install
npm run check        # Typprüfung + alle Tests (muss immer grün sein)
npm run web          # App im Browser
npm run build:web    # Web-Version nach apps/mobile/dist
```

- Hinter einem Proxy (wie in der Claude-Umgebung) Expo-Befehle mit `EXPO_OFFLINE=1` starten.
- Oberfläche wird zusätzlich mit Playwright im Browser durchgeklickt (Screenshots in 390 px Breite, wie ein Handy).
- Werbung lässt sich nur auf echtem Gerät/Emulator mit eigenem Build testen, nicht im Web und nicht in Expo Go.

## 6. Apps bauen (iOS und Android)

### 6.1 Automatisch mit GitHub Actions (eingerichtet)

Bei jedem Push auf `main` oder einen `claude/…`-Branch läuft der Workflow **„Apps bauen“** (`.github/workflows/apps.yml`):

1. **Prüfen:** Typprüfung und Tests.
2. **Android:** `expo prebuild` → `gradlew assembleRelease` → **APK**.
3. **iOS:** `expo prebuild` → `pod install` → `xcodebuild` für den **iOS-Simulator**.

Herunterladen: GitHub → Reiter **Actions** → Lauf „Apps bauen“ → unten **Artifacts**:
- `fahrschule-android-apk` → ZIP mit der APK. Auf dem Android-Handy öffnen und „Installation aus unbekannten Quellen“ erlauben.
- `fahrschule-ios-simulator` → ZIP mit `.app`. Auf einem Mac mit Xcode: Simulator starten und die `.app` hineinziehen.

Von Hand starten: Actions → „Apps bauen“ → **Run workflow**. Mit dem Haken `echte_werbung` werden echte AdMob-Anzeigen eingebaut, sonst Test-Anzeigen.

**Grenzen dieser Builds:**
- Die APK ist mit einem **Testschlüssel** signiert. Zum Ausprobieren gut, für den Play Store nicht geeignet.
- Der iOS-Build läuft **nur im Simulator**. Für echte iPhones braucht es eine Signatur mit einem Apple-Entwicklerkonto (siehe 6.2).
- **iOS-Build und Mac-Rechner:** Im Dezember 2026 hat GitHub dem iOS-Job dreimal keinen Mac-Rechner zugeteilt („not acquired by Runner … capacity constraints“), der Job wurde abgebrochen. Android lief jedes Mal durch. Der Mac-Typ lässt sich ohne Codeänderung umstellen: GitHub → Settings → Secrets and variables → Actions → Variables → `IOS_RUNNER` (z. B. `macos-14`, `macos-26`). Funktioniert es weiter nicht, iOS über EAS Build bauen (6.2).
- Das Repo ist **öffentlich**: Code und Build-Ergebnisse kann jeder sehen. Dafür sind die Build-Rechner (auch Mac) kostenlos.
- Die Ordner `apps/mobile/android` und `apps/mobile/ios` werden **nicht eingecheckt**; sie entstehen bei jedem Build neu aus `app.json` (Expo „Continuous Native Generation“). Native Änderungen deshalb immer über `app.json`/Config-Plugins machen, nie direkt in diesen Ordnern.

### 6.2 Store-Builds (für App Store und Play Store)

Empfohlen: **EAS Build** von Expo (`apps/mobile/eas.json` ist vorbereitet).

**Stand (Dezember 2026):** Expo-Konto `sanja1312`, Projekt `@sanja1312/fahrschule-theorie` (Projekt-ID in `app.json` unter `extra.eas.projectId`). Der Android-Signaturschlüssel wurde von EAS erzeugt und liegt auf den Expo-Servern (expo.dev → Projekt → Credentials). Dort kann man ihn auch als Sicherung herunterladen.

**Claude-Umgebung:** Die Cloud-Umgebung „fahrschule“ erlaubt `api.expo.dev`, `expo.dev`, `storage.googleapis.com` und `exp.host`. Der Expo-Zugangsschlüssel liegt dort als Network Secret für `api.expo.dev`; Befehle laufen mit `EXPO_TOKEN=proxy-injected` (Platzhalter, der Proxy setzt den echten Schlüssel ein). Läuft der Schlüssel ab: auf expo.dev → Account settings → Access tokens einen neuen erstellen und in den Umgebungseinstellungen ersetzen.

Profile in `eas.json`:
- `preview`: APK zum Testen, Test-Anzeigen.
- `simulator`: iOS-Simulator-Build.
- `production`: Store-Version (Android: AAB), echte Anzeigen, Build-Nummer automatisch +1.

Voraussetzungen, die nur du anlegen kannst:
- Kostenloses **Expo-Konto** (expo.dev) – vorhanden.
- **Apple Developer Program** (99 € pro Jahr) für iPhone-Installation und App Store.
- **Google Play Console** (einmalig 25 $) für den Play Store.
- In **AdMob** eine eigene **iOS-App** (eigene App-ID und Ad-Unit), siehe WERBUNG.md.

Befehle (auf deinem Rechner oder in einer Claude-Sitzung, in der expo.dev erreichbar ist):
```bash
cd apps/mobile
npx eas-cli login        # in der Claude-Umgebung stattdessen EXPO_TOKEN=proxy-injected voranstellen
npx eas-cli build -p android --profile preview      # APK zum Testen
npx eas-cli build -p ios --profile preview          # iPhone-Testbuild (fragt nach Apple-Login)
npx eas-cli build -p all --profile production       # Store-Versionen (AAB + IPA)
npx eas-cli submit -p all --profile production      # Hochladen in die Stores
```
EAS verwaltet die Signaturschlüssel selbst. Den Android-Upload-Schlüssel nie verlieren.

## 7. Arbeitsregeln für Claude in diesem Repo

- Auf dem vorgegebenen Branch arbeiten, **keinen Pull Request** ohne ausdrückliche Bitte.
- `node_modules`, `dist`, `apps/mobile/android`, `apps/mobile/ios` nie einchecken.
- Keine Modellnamen in Commits oder Code.
- Nach jeder Änderung `npm run check`; bei UI-Änderungen Web-Export und kurzer Browser-Test.
- Neue Pakete mit `EXPO_OFFLINE=1 npx expo install <paket>` (passende Version zum SDK).
- Rückmeldungen und Doku auf **Deutsch**.
- Bei Unklarheiten über Regeln aus Abschnitt 2: nachfragen statt raten.
- Vorgaben aus Mockups/Bildern nur umsetzen, wenn die Bilder wirklich angekommen sind; sonst sagen.

### Bekannte Stolpersteine

| Problem | Lösung |
|---|---|
| Expo-Befehle hängen oder scheitern hinter dem Proxy | `EXPO_OFFLINE=1` davorsetzen |
| Web-Artifact (claude.ai) lädt Routen nicht | Für das Artifact mit `expo-router` `asyncRoutes: false` bauen und das JS inline einbetten; danach `app.json` zurücksetzen |
| Downloads (Datenexport) gehen im claude.ai-Artifact nicht | Einschränkung der Artifact-Ansicht, in der echten App geht es |
| Reaktionstest reagiert im Web nicht | Im Web `onPress`, nativ `onPressIn` (ist so umgesetzt) |
| Native Werbe-Bibliothek darf nicht ins Web-Bundle | Plattform-Dateien `ads.ts` / `ads.native.ts` beibehalten |
| Android-SDK lässt sich in der Claude-Umgebung nicht laden (dl.google.com gesperrt) | Builds über GitHub Actions oder EAS |

## 8. Verlauf (was wann gebaut wurde)

| Schritt | Inhalt |
|---|---|
| Prototyp | Web-Prototyp mit Fragenkatalog, Schwächen-Training, Simulation, Ampel (`prototype/`) |
| Inkrement 1 | Domänenkern `packages/core`, Fragenbank `packages/content`, Tests |
| Inkrement 2 | Expo-App mit allen Kernbildschirmen im Navy-Design; Web-Version als claude.ai-Artifact |
| Shop-Ausbau | Power-Ups, Booster, Kosmetik, Mini-Spiele, Spezial; Challenges, Wochenziele, Tagesbox; Coins nach Schwierigkeit |
| Werbung | AdMob Rewarded Videos mit UMP-Einwilligung, Limit 8/24 h |
| Builds | GitHub-Actions-Workflow für Android-APK und iOS-Simulator, `eas.json` für Store-Builds |
| EAS | Expo-Konto verknüpft, Android-Store-Build (AAB) über EAS, Signaturschlüssel bei Expo |
| Icon | Eigenes Icon „grünes Licht über der Straße“, Splash in Navy |
| Store-Vorbereitung | Play-Store-Texte und -Antworten, Screenshots, Feature-Grafik, Webseite mit Datenschutz/Impressum (Platzhalter) |

Die Web-Version liegt als Artifact unter https://claude.ai/artifact/XFNvUt2HQzKRoAVYVhDinu (Slug `f4f41521-7857-44dc-9399-a6275a9543ca`, freigegeben per Link).

## 9. Offene Punkte

- Platzhalter `[[…]]` in `website/` und `docs/store/PLAY-STORE.md` ersetzen (Name, Anschrift, E-Mail, Telefon, Aufsichtsbehörde, Datum); Texte rechtlich prüfen lassen.
- GitHub Pages einschalten und `app-ads.txt` auf die Domain-Wurzel legen (siehe `website/README.md`).

- Bundle-ID `de.fahrschule.theorie` vor dem ersten Store-Upload bestätigen.
- iOS-App in AdMob anlegen und `iosAppId` + iOS-Ad-Unit eintragen.
- Einwilligungsmitteilung (DSGVO) in der AdMob-Konsole anlegen, `app-ads.txt`, Datenschutzerklärung.
- Fachliche Prüfung aller Fragen durch eine Fahrlehrerin oder einen Fahrlehrer; Ziel 800–1.000 Fragen.
- Bestenlisten brauchen ein Backend; Vorfahrt-Puzzle und Sound-Pack sind „bald verfügbar“.
- Prüfungsreform (frühestens 1.7.2027) als zweites Regelwerk ergänzen.
