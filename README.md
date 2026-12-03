# Theorie-Trainer Klasse B

Web-App zur Vorbereitung auf die theoretische Führerscheinprüfung Klasse B (Stand Dezember 2026).
Einfach `index.html` im Browser öffnen, es braucht keinen Server und keine Installation.

## Was die App macht

- **247 Übungsfragen** in 9 Themen (Grundstoff + Zusatzstoff B), jede mit Erklärung und Rechtsgrundlage (StVO, StVG, FeV, StVZO).
- **Schwächen-Training**: wählt Fragen nach Fehlern, fälligen Wiederholungen, schwachen Themen und 5-Punkte-Fragen.
  Falsche Fragen kommen in derselben Runde und am nächsten Tag wieder.
- **Wiederholung nach Leitner-System**: Eine Frage gilt erst als *gefestigt*, wenn sie an einem späteren Tag erneut richtig beantwortet wird (Intervalle 1, 3, 7, 16 Tage).
- **Prüfungssimulation** nach den geltenden Regeln: 30 Fragen (20 Grundstoff, 10 Zusatzstoff), 2–5 Fehlerpunkte je Frage,
  bestanden bei höchstens 10 Fehlerpunkten, nicht bestanden bei zwei falschen 5-Punkte-Fragen. Eine Frage ist nur richtig, wenn genau die richtigen Antworten angekreuzt sind.
- **Prüfungsreife-Ampel**: Grün nur, wenn alle sechs Kriterien erfüllt sind:
  1. jede Frage mindestens einmal richtig,
  2. 90 % gefestigt und alle 5-Punkte-Fragen sicher,
  3. kein Thema unter 85 %,
  4. 5 Simulationen in Folge bestanden mit Ø höchstens 6 Fehlerpunkten,
  5. bestandene Simulation in den letzten 3 Tagen und keine offenen Fehlerfragen,
  6. amtlicher Fragenkatalog inkl. Bild- und Videofragen zusätzlich geübt (Selbstauskunft).
- **Lernplan** mit Countdown und Tagesziel bis zum Prüfungstermin.
- Fortschritt wird im Browser gespeichert; als Claude-Artifact zusätzlich im Claude-Konto. Sicherung per Code in den Einstellungen.

## Wichtig

Die Fragen sind eigene Formulierungen, **nicht** der amtliche Fragenkatalog der TÜV | DEKRA arge tp 21.
Die echte Prüfung stellt die amtlichen Fragen, auch mit Bildern und Videos. Deshalb ist das Üben des amtlichen Katalogs ein eigenes Kriterium der Ampel.

Die geplante Führerscheinreform (jede Frage 1 Punkt, mehr als 3 Fehler = nicht bestanden, kleinerer Fragenkatalog) soll laut Verordnungsentwurf frühestens ab 1. Juli 2027 gelten. Bis dahin gilt das Fehlerpunkte-System, nach dem die App bewertet.

## Dateien

- `index.html` – Oberfläche und Gestaltung
- `app.js` – Lernlogik, Simulation, Ampel, Speicherung
- `fragen.js` – Fragenkatalog (neue Fragen einfach anhängen; Antworten mit `+` sind richtig)
- `zeichen.js` – Verkehrszeichen als SVG
