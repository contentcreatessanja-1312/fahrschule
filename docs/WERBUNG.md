# Werbung: AdMob Rewarded Videos

Wer möchte, kann sich freiwillig ein Werbevideo ansehen und bekommt dafür Coins. Die App funktioniert ohne Werbung, ohne Einwilligung und ohne Internet ganz normal. Dann ist der Button einfach nicht da oder ausgegraut.

## Wo wird was eingestellt?

| Was | Datei |
|---|---|
| Coins pro Video (100), Höchstzahl (8) und Zeitfenster (24 Stunden) | `packages/core/src/gamification/adRewards.ts` → `AD_REWARD` |
| Ad-Unit-ID für Rewarded Videos | `apps/mobile/src/ads/config.ts` → `ADMOB.rewardedUnitId` |
| App-ID (Android und iOS) | `apps/mobile/app.json` → Plugin `react-native-google-mobile-ads` (`androidAppId`, `iosAppId`); zur Übersicht auch in `config.ts` |
| Test-Anzeigen in Entwicklungs-Builds | `config.ts` → `useTestAds` (Standard: `__DEV__`, also nur im Release echte Anzeigen) |
| Text der iOS-Tracking-Abfrage | `app.json` → `userTrackingUsageDescription` |

**Wichtig für iOS:** In AdMob braucht jede Plattform eine eigene App mit eigener App-ID und eigenen Ad-Units. Die eingetragene ID ist eine einzige App-ID und gehört vermutlich zur Android-App. Für iOS legt man in AdMob eine iOS-App an, trägt deren App-ID als `iosAppId` ein und ergänzt in `config.ts` eine eigene iOS-Ad-Unit (z. B. über `Platform.select`).

## Ablauf

1. **Nach dem Onboarding** ruft das Root-Layout `ads.init()` auf (`apps/mobile/src/ads/ads.native.ts`).
2. **Einwilligung (UMP, DSGVO/TCF):** `AdsConsent.gatherConsent()` zeigt Googles Einwilligungsdialog, sofern nötig. Die Nachricht selbst wird in der AdMob-Konsole unter *Datenschutz und Mitteilungen* angelegt (DSGVO-Mitteilung, Sprache Deutsch). Ohne diese Mitteilung erscheint kein Dialog.
3. Nur wenn UMP `canRequestAds` meldet, startet das SDK (`mobileAds().initialize()`) und lädt ein Video vor. Ob personalisierte oder nicht personalisierte Werbung kommt, entscheidet die Einwilligung automatisch.
4. **Video ansehen:** Coins gibt es ausschließlich beim Ereignis „Belohnung verdient“ (Video vollständig angesehen). Wer vorher schließt, bekommt nichts. Die Belohnung bucht `recordAdReward` im Kern; der Zeitstempel wird im Lernstand gespeichert (`adViews`).
5. **Limit:** höchstens 8 Videos in den letzten 24 Stunden (rollierend). Am Limit ist der Button ausgegraut: „Heute schon 8 Videos geschaut“, dazu die Uhrzeit, ab der das nächste Video möglich ist. Die Prüfung steckt im Kern (`adRewardStatus`), sodass auch ein doppelt ausgelöstes Ereignis nicht mehr als 8 Belohnungen bringt.
6. **Fehler:** Kein Netz oder keine Anzeige: Der Button zeigt „Gerade kein Video verfügbar“, im Hintergrund gibt es bis zu drei neue Versuche (15 s, 1 min, 5 min). Nichts davon blockiert die App.
7. **Einwilligung ändern:** In *Profil und Einstellungen → Datenschutz* erscheint „Datenschutz-Einstellungen für Werbung“, sobald UMP das verlangt (EU/EWR).

Der Button steht im Shop (oben), auf der Seite „Coins verdienen“ und am Ende jeder Quiz-Runde.

## Plattformen

- **Web und Expo Go:** keine Werbung. Für das Web wählt Metro `ads.ts` (leerer Stub), die native Bibliothek wird nicht gebündelt. In Expo Go fehlt der native Baustein; `ads.native.ts` fängt das ab.
- **iOS/Android:** Ein eigener Build ist nötig (`npx expo prebuild` und `npx expo run:android` bzw. EAS Build). Expo Go reicht nicht.

## Hinweise

- **Alter:** Die Theorieprüfung Klasse B ist frühestens mit 16 ¾ Jahren möglich, die Einwilligungsgrenze in Deutschland liegt bei 16 (Art. 8 DSGVO). Deshalb ist `tagForUnderAgeOfConsent` aus. Wird die App für jüngere Nutzer geöffnet, muss das angepasst werden.
- **Coin-Wirtschaft:** 8 × 100 = bis zu 800 Coins am Tag. Das ist mehr, als eine normale Lerneinheit bringt, und macht Shop-Artikel deutlich schneller erreichbar. Die Werte lassen sich in `AD_REWARD` senken (z. B. 50 Coins, 5 Videos).
- **Videos zählen nicht für Lernen:** Sie bringen keine XP, verändern den Bereitschafts-Check nicht und werden von Boostern nicht verdoppelt.
- **Betrug:** Das Limit liegt lokal, wer die Gerätezeit verstellt oder Daten löscht, kann es umgehen. Der Schaden beschränkt sich auf Spielwährung. Wer das härten will, nutzt AdMob *Server-Side Verification* (SSV) mit einem eigenen Server.
- **Datenschutzerklärung und Store-Angaben:** Google AdMob muss in der Datenschutzerklärung genannt werden, und im Play Store (Datensicherheit) sowie im App Store (App-Datenschutz) sind die Angaben für Werbung und Geräte-IDs nötig. Außerdem gehört eine `app-ads.txt` auf die Website des Entwicklers.
