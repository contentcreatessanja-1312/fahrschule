# Webseite (Datenschutz, Impressum, app-ads.txt)

Einfache statische Seite für den Store-Eintrag. Sie wird über GitHub Pages veröffentlicht (`.github/workflows/pages.yml`).

## Vor dem Veröffentlichen

1. Alle Platzhalter **`[[…]]`** in `index.html`, `impressum.html` und `datenschutz.html` ersetzen (gelb hinterlegt).
2. Datenschutzerklärung und Impressum von einer fachkundigen Stelle prüfen lassen. Die Texte sind eine sorgfältige Vorlage, aber keine Rechtsberatung.
3. Ändert sich die App (z. B. neue Dienste, Bestenliste mit Server), die Datenschutzerklärung anpassen.

## GitHub Pages einschalten (einmalig)

1. GitHub → Repository → **Settings → Pages** → „Build and deployment“ → Source: **GitHub Actions**.
2. Den Branch mit dieser Seite nach `main` übernehmen. Danach veröffentlicht der Workflow „Webseite veröffentlichen“ die Seite automatisch bei jeder Änderung im Ordner `website/`.
3. Adresse: `https://contentcreatessanja-1312.github.io/fahrschule/` – Datenschutz: `…/datenschutz.html`.

## app-ads.txt (für AdMob)

AdMob sucht die Datei **im Hauptverzeichnis der Domain**, die im Play-Store-Eintrag als Website steht. Eine Projektseite wie `…github.io/fahrschule/` reicht dafür nicht. Möglichkeiten:
- **Eigene Domain** (z. B. `theorie-klasse-b.de`): Domain in den Pages-Einstellungen eintragen, dann liegt die Datei unter `https://theorie-klasse-b.de/app-ads.txt`.
- **Ohne eigene Domain:** ein zweites, öffentliches Repository mit dem Namen `contentcreatessanja-1312.github.io` anlegen, dort Pages einschalten und nur die Datei `app-ads.txt` hineinlegen. Als Website im Store dann `https://contentcreatessanja-1312.github.io` angeben.

Inhalt der Datei (Publisher-ID aus der AdMob-App-ID):
```
google.com, pub-1863551229183210, DIRECT, f08c47fec0942fa0
```
