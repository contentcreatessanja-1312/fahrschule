# Play Store: Eintrag und Angaben

Alles, was die Google Play Console beim Anlegen der App abfragt, zum Abtippen bzw. Hochladen. Platzhalter stehen in **[[DOPPELTEN ECKIGEN KLAMMERN]]** und müssen vor dem Veröffentlichen ersetzt werden.

> Hinweis: Die Antworten zu Datensicherheit, Werbung und Zielgruppe beruhen auf dem Stand der App (Dezember 2026) und Googles Angaben zum AdMob-SDK. Sie sind keine Rechtsberatung. Vor der Veröffentlichung gegen Googles aktuelle Hilfe zum Mobile Ads SDK („Data disclosure“) prüfen.

---

## 1. Store-Eintrag (Hauptseite)

**App-Name** (max. 30 Zeichen):
> Theorie Klasse B: Grünes Licht

Alternativen: „Führerschein Theorie B“ · „Theorie-Trainer Klasse B“ · „Fahrschule Theorie“
(Den Namen in der App selbst stellt man in `apps/mobile/app.json` → `name` ein. Er darf kürzer sein als der Store-Name.)

**Kurzbeschreibung** (max. 80 Zeichen):
> Theorie Klasse B üben: adaptiv, offline und mit ehrlichem Bereitschafts-Check.

**Ausführliche Beschreibung** (max. 4.000 Zeichen):

> Bereit für die Theorieprüfung? Diese App sagt es dir ehrlich.
>
> „Theorie Klasse B: Grünes Licht“ bereitet dich auf die theoretische Führerscheinprüfung der Klasse B vor. Sie merkt sich, was dir schwerfällt, wiederholt genau das und gibt dir erst dann grünes Licht, wenn du wirklich so weit bist.
>
> SO LERNST DU
> • Tagesquiz: Fehler, fällige Wiederholungen und Schwachstellen zuerst
> • Themen gezielt üben: Vorfahrt, Verkehrszeichen, Gefahrenlehre, Autobahn, Technik, Umwelt, Eignung und mehr
> • Jede Antwort erklärt: mit Begründung und Rechtsquelle (StVO, StVG, FeV, StVZO)
> • Wiederholung im richtigen Abstand, damit das Wissen bis zur Prüfung sitzt
>
> PRÜFUNG SIMULIEREN
> • 30 Fragen, Fehlerpunkte und Bestehensgrenze wie in der echten Prüfung
> • Auswertung mit deinen Fehlern und Vergleich mit früheren Simulationen
>
> EHRLICHES GRÜNES LICHT
> Der Bereitschafts-Check zeigt dir, wie gut du vorbereitet bist, und nennt die nächsten Schritte. Grünes Licht gibt es erst, wenn deine Simulationen und Themen wirklich sitzen.
>
> LERNEN MIT SPASS
> • Coins, Level, Lernserie und Abzeichen
> • Tages-Challenges, Wochenziele und eine tägliche Box
> • Shop mit Power-Ups (Tipp, Überspringen, Zweite Chance, Zeitbonus), Themes und Mini-Spielen wie Reaktionstest, Schilder-Memory und Bremsweg-Schätzen
> • Coins gibt es nur fürs Lernen – oder freiwillig für ein Werbevideo. Kaufen kann man sie nicht.
>
> DEINE DATEN BLEIBEN BEI DIR
> • Kein Konto nötig
> • Funktioniert offline
> • Dein Lernstand wird nur auf deinem Gerät gespeichert
>
> WICHTIG
> Die App enthält eigene Übungsfragen nach den aktuellen Vorschriften. Sie enthält nicht den amtlichen Fragenkatalog und steht in keiner Verbindung zu TÜV, DEKRA oder Behörden. Übe zusätzlich mit den amtlichen Prüfungsfragen, zum Beispiel über deine Fahrschule.

**Grafiken** (Ordner `docs/store/grafiken/`):
| Feld | Datei |
|---|---|
| App-Symbol (512 × 512) | `icon-512.png` |
| Feature-Grafik (1024 × 500) | `feature-grafik.png` |
| Screenshots Smartphone (1080 × 1920, in dieser Reihenfolge) | `screenshot-01-start.png` … `screenshot-07-shop.png` |

Neu erzeugen nach App-Änderungen: siehe Kopf von `tools/store/screenshots.cjs`.

**Kategorie:** Bildung · **Tags:** Lernen, Prüfungsvorbereitung (Auswahl in der Console)

**Kontaktdaten** (öffentlich):
- E-Mail: [[E-MAIL]]
- Website: [[WEBSITE, z. B. https://contentcreatessanja-1312.github.io/fahrschule/]]

---

## 2. App-Inhalte (Menü „Richtlinien → App-Inhalte“)

### Datenschutzerklärung
URL: [[WEBSITE]]/datenschutz.html (Vorlage in `website/datenschutz.html`)

### App-Zugriff
„Alle Funktionen sind ohne besonderen Zugriff verfügbar“ (keine Anmeldung).

### Anzeigen
„Ja, meine App enthält Anzeigen.“

### Werbe-ID
„Ja“ – die App nutzt die Werbe-ID (das AdMob-SDK fügt die Berechtigung `AD_ID` hinzu).
Zweck: **Werbung oder Marketing**.

### Altersfreigabe (IARC-Fragebogen)
- Kategorie: **Referenz, Nachrichten oder Bildung** (falls angeboten) bzw. „Alle anderen App-Typen“
- Gewalt, Sexualität, Sprache, Drogen, Glücksspiel: **Nein**
  - Hinweis: Fragen zu Alkohol und Drogen im Straßenverkehr sind sachliche Lerninhalte, keine Darstellung von Konsum. Falls der Fragebogen nach „Verweisen auf Drogen/Alkohol“ fragt: wahrheitsgemäß „Ja, im Bildungskontext“ angeben.
- Nutzerinteraktion/Chat: **Nein** · Teilen des Standorts: **Nein** · Digitale Käufe: **Nein**
- Erwartetes Ergebnis: USK ab 0 bzw. PEGI 3

### Zielgruppe und Inhalte
- Altersgruppen: **16–17** und **18 und älter**
- Nicht für Kinder gestaltet (keine Altersgruppe unter 13 wählen; sonst gelten die strengeren Familien-Richtlinien für Werbung)
- „Könnte die App unabsichtlich Kinder ansprechen?“ → **Nein** (Thema Führerschein)

### Nachrichten-App / Gesundheit / Finanzen / Behörden-App
Jeweils **Nein**.

### Datensicherheit (Data safety)
**Erhebt oder teilt die App Nutzerdaten?** Ja (über das AdMob-SDK)
**Werden alle Daten bei der Übertragung verschlüsselt?** Ja
**Können Nutzer das Löschen ihrer Daten anfordern?** Ja – Lerndaten werden in der App unter „Profil und Einstellungen → Alle Daten löschen“ entfernt; zu Werbedaten verweist die Datenschutzerklärung auf Google.

| Datentyp | Erhoben | Geteilt | Zweck | Optional? |
|---|---|---|---|---|
| Ungefährer Standort (aus der IP-Adresse) | Ja | Ja | Werbung, Betrugsprävention | Nein* |
| Geräte- oder andere IDs (Werbe-ID) | Ja | Ja | Werbung, Analyse, Betrugsprävention | Nein* |
| App-Aktivität: App-Interaktionen | Ja | Ja | Werbung, Analyse | Nein* |
| App-Info und Leistung: Absturzprotokolle, Diagnosedaten | Ja | Ja | Analyse, Betrugsprävention | Nein* |

\* Werbung wird nur nach der Einwilligungsabfrage geladen, und die Videos sind freiwillig. Google fragt aber, ob die Datenerhebung im SDK abschaltbar ist; ehrliche Antwort: nicht einzeln.

**Nicht** erhoben: Name, E-Mail, Kontakte, genauer Standort, Fotos, Gesundheitsdaten, Finanzdaten. Der Vorname aus dem Onboarding und der Lernstand bleiben auf dem Gerät und werden nicht übertragen – sie gelten daher nicht als „erhoben“.

---

## 3. Händlerstatus (EU-Gesetz über digitale Dienste)

Wer mit der App Geld verdient (hier: Werbung), gilt in der Regel als **Händler**. Google zeigt dann im Store öffentlich an: Name, Anschrift, Telefonnummer, E-Mail.
- Name: [[NAME]]
- Anschrift: [[ANSCHRIFT]]
- Telefon: [[TELEFON]]
- E-Mail: [[E-MAIL]]

---

## 4. Ablauf bis zur Veröffentlichung

1. Entwicklerkonto anlegen (25 $), Identität bestätigen.
2. App anlegen: Name, Sprache Deutsch, „App“, „Kostenlos“.
3. Store-Eintrag und App-Inhalte (Abschnitte 1–2) ausfüllen.
4. **Geschlossener Test:** Bei neuen privaten Konten müssen mindestens **12 Tester** die App **14 Tage lang** installiert haben. Tester per E-Mail-Liste einladen; sie installieren über den Testlink.
   - Build hochladen: die `.aab` aus EAS in der Console unter „Test → Geschlossener Test → Neuer Release“ hochladen, oder in der Claude-Umgebung `npx eas-cli submit -p android` (braucht einen Google-Dienstkonto-Schlüssel, siehe Expo-Doku „Submit to Google Play“).
5. Nach den 14 Tagen in der Console „Produktionszugriff beantragen“ (kurzer Fragebogen zum Test).
6. Release in „Produktion“ erstellen → Prüfung durch Google (meist wenige Tage).

**Vorher erledigen:**
- [ ] Paketname `de.fahrschule.theorie` bestätigen (danach unveränderlich)
- [ ] Datenschutzerklärung und Impressum online (`website/`), Platzhalter ersetzt
- [ ] `app-ads.txt` auf der Entwickler-Website (siehe `website/README.md`)
- [ ] Einwilligungsmitteilung (DSGVO) in AdMob unter „Datenschutz und Mitteilungen“ angelegt
- [ ] In AdMob die App mit dem Play-Store-Eintrag verknüpfen, sobald sie veröffentlicht ist
