# KITCHEN OS · MVP 0.1

Ein responsives, statisches Rezeptbuch im Dark-Kitchen-Design. Es läuft direkt im Browser und benötigt keine Installation auf dem Laptop.

## Enthaltene Funktionen

- Rezeptübersicht mit Suche und Kategorie-Filter
- Favoriten, lokal im jeweiligen Browser gespeichert
- Rezeptdetail mit Zubereitungszeiten und Zutaten
- Portionsrechner
- Zutaten-Checkliste
- Schritt-für-Schritt-Cooking-Mode
- Druckansicht für A4-PDFs
- PWA-Manifest und Service Worker für Offline-Aufruf nach dem ersten Online-Besuch
- Ein Demo-Rezept, ohne Zwiebeln

## Projektstruktur

```text
kitchen-os-mvp/
├── index.html
├── styles.css
├── app.js
├── manifest.webmanifest
├── service-worker.js
├── data/
│   └── recipes.json
└── assets/
    ├── kitchen-os-icon.svg
    ├── icon-192.png
    ├── icon-512.png
    └── apple-touch-icon.png
```

## Online stellen mit GitHub Pages

1. Auf GitHub ein neues Repository namens `kitchen-os` erstellen.
2. Für den einfachen Start das Repository auf **Public** stellen. Dann ist die Website öffentlich erreichbar.
3. Die Dateien und Ordner aus diesem Paket über **Add file → Upload files** in das Repository hochladen. Wichtig: `index.html` muss direkt im Hauptverzeichnis liegen.
4. In **Settings → Pages** unter **Build and deployment** `Deploy from a branch` wählen.
5. Als Branch `main` und Ordner `/ (root)` auswählen und speichern.
6. Nach dem Deployment zeigt GitHub Pages die Website-URL an. Sie hat ungefähr die Form `https://DEIN-ACCOUNT.github.io/kitchen-os/`.
7. URL am Firmenlaptop in Edge/Chrome und am iPhone in Safari öffnen.

Keine lokale Git-Installation und keine Admin-Rechte sind für diesen Upload-Weg erforderlich. Die Firmen-IT kann externe Hosting-Seiten oder GitHub allerdings trotzdem blockieren.

## Auf dem iPhone zum Home-Bildschirm hinzufügen

1. Die veröffentlichte HTTPS-URL in Safari öffnen.
2. Auf das Teilen-Symbol tippen.
3. **Zum Home-Bildschirm** wählen.
4. Namen bestätigen und hinzufügen.

Die Offline-Nutzung funktioniert erst, nachdem die Seite online geladen und der Service Worker installiert wurde. Für den Test die Seite einmal online öffnen, anschließend Flugmodus aktivieren und erneut starten.

## Ein neues Rezept hinzufügen

Neue Rezepte werden als weiteres Objekt in `data/recipes.json` ergänzt. Die vorhandene Datei zeigt das Datenformat. Jedes Rezept benötigt eine eindeutige `id`; Zutaten haben `amount`, `unit` und `name`; Schritte haben `text` und optional `minutes`.

Nach einer Änderung die JSON-Datei erneut auf GitHub hochladen bzw. bearbeiten. GitHub Pages veröffentlicht die Änderung automatisch. Bei bereits installierter/offline verwendeter PWA kann es etwas dauern, bis der Cache aktualisiert ist. Für diesen MVP ist bei einer größeren Aktualisierung ein Neuladen mit Internetverbindung sinnvoll.

## PDF erzeugen

Rezept in der Web-App öffnen → **PDF / Drucken** → im Druckdialog **Als PDF speichern** wählen. Das Drucklayout ist hell und für A4 ausgelegt.

## Wichtige Grenzen von Version 0.1

- Das Demo-Rezept ist nur ein Platzhalter und noch kein bestätigtes persönliches Rezept.
- Das Foto-Feld ist vorbereitet, echte Rezeptfotos werden pro Rezept ergänzt.
- Rezepte werden derzeit in der JSON-Datei gepflegt, es gibt noch keinen Editor in der App.
- Rezepte selbst werden über GitHub zwischen Geräten synchronisiert. Favoriten werden dagegen nur lokal im jeweiligen Browser gespeichert und nicht zwischen iPhone und Laptop synchronisiert.
- Das öffentliche Repository und die veröffentlichte Website sind für andere sichtbar. Keine privaten Daten, Zugangsdaten oder andere sensible Inhalte dort ablegen.
- Die PWA-Installation auf dem privaten iPhone und das Öffnen der Website am Firmenlaptop hängen von den jeweiligen Browser-/IT-Richtlinien ab.
