# Mein Alltag 2

Kopie von [Mein Alltag](https://github.com/ReaktorfreakHD/mein-alltag) mit eigenem Speicher. Beide Apps laufen nebeneinander auf demselben Gerät, ohne sich Einträge, Einstellungen oder den Offline-Speicher zu teilen.

Persönlicher Alltagsplaner für den Home-Bildschirm: Aufgaben, Kalender, Listen, Haushalt, Finanzen, Urlaub, Scans.

- Läuft nach dem ersten Öffnen ohne Internet.
- Alle Einträge und Bilder liegen nur auf dem Gerät (IndexedDB). Es gibt keinen Server und keine Auswertung. Die Seite darf keine Daten verschicken (Content-Security-Policy, `connect-src 'none'`).
- In diesem Projekt stehen keine persönlichen Daten.

## Aufbau

- `quelle/`: Quelltext
- `bauen.py`: setzt daraus die fertige App zusammen (`python3 bauen.py`)
- `index.html`, `sw.js`, `manifest.webmanifest`, `bild/`, `schrift/`, `pdf/`: fertige App, nicht von Hand ändern

PDF-Anzeige: [PDF.js](https://mozilla.github.io/pdf.js/) 4.10.38 von Mozilla, unverändert (`pdf.min.mjs` und `pdf.worker.min.mjs` aus `legacy/build`), Apache License 2.0, siehe `pdf/LICENSE`.

Schrift: Red Hat Display und Red Hat Text, SIL Open Font License, siehe `schrift/OFL.txt`.
