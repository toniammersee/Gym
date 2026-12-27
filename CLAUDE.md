# Gym Tracker – Hinweise für Claude

Antworte auf Deutsch: direkt, praktisch, kurz. Bei Training und Ernährung als ehrlicher Coach.

## Was das ist

Eine Life-Manager-App fürs Handy: Planer/Kalender, Aufgaben, Training, Volleyball, Essen, Schlaf, Supplements, Schule, Arbeit, Fokus (Doomscroll-Sperre).

- Android-App mit **Capacitor 6** (App-ID `de.gymtracker.app`), dazu eine **PWA** für iPhone unter https://toniammersee.github.io/Gym/
- Alles liegt in `gym-tracker-app/`

## Aufbau

- `www/index.html`: die ganze App in **einer Datei** (HTML + CSS + JS, ca. 4500 Zeilen, ein IIFE, kein Framework, kein Build-Schritt)
  - Zustand `state` in localStorage `satzbuch.v1`; `save()` speichert und synchronisiert
  - `render()` zeichnet die aktuelle Ansicht, `renderSheets()` die Bottom-Sheets (`ui.sheet={type,draft}`)
  - Ein delegierter Klick-Handler auf `[data-act]`; Präfixe: `sync-`, `pt-` (Trainingspartner), `fc-` (Fokus), `fd-` (Essen), dann der große `switch`
  - Eingaben in Sheets über `data-d`; Rückgängig über `undoSnap`/`offerUndo`/`UNDO_ACTS`
  - Helfer: `toast()`, `hdr()`, `esc`, `fmt`, `num`, `r1`, `RM()` (reduzierte Bewegung)
  - Tabs: `TABS` (Planer, Training, Verlauf, Fortschritt, Erholung, Essen)
- `www/sw.js`: Service Worker (nur Web). Cache-Name `gt-v<Version>` bei jeder Version anheben
- `www/firebase-config.js`: erzeugt von `node scripts/firebase-config.js` aus `google-services.json`
- `i18n/en.tsv`: Englisch, Spalten `Deutsch<TAB>Englisch`; Zahlen im Text als `#`. Nach Änderungen `node scripts/build-lang.js` (erzeugt `www/lang-en.js`). Keine doppelten Schlüssel, Schlüssel nie mit `#` beginnen
- `plugins/gym-native/`: eigenes Capacitor-Plugin (Kotlin): Pausentimer, Health Connect, Fokus-Sperre (`BlockService` = AccessibilityService)
- `scripts/prepare-android.sh`: erzeugt den `android/`-Ordner (nicht eingecheckt) und setzt den festen Signaturschlüssel
- `firestore.rules`: Sync unter `users/{uid}/gt/{head|c_*}`, Trainingspartner unter `partner/{code}/m/{uid}`. Firebase-Projekt `gymapp-55e4e`, Login per E-Mail/Passwort

## Lokal entwickeln (schnellster Weg)

```
cd gym-tracker-app/www && python3 -m http.server 8765
```
Dann http://localhost:8765 im Browser, F12 → Strg+Shift+M für Handy-Ansicht. Änderungen in `index.html` → neu laden. Kein Build nötig.

Testen mit Playwright (headless Chromium, Viewport 390×844, `locale: 'de-DE'`): Abläufe durchklicken und auf Konsolenfehler (`pageerror`) prüfen. Nach jeder Änderung die betroffenen Abläufe prüfen und Screenshots ansehen.

## Release

- Version in `package.json` und `package-lock.json` (zwei Stellen) und `www/sw.js` (Cache-Name) anheben, im README „Neu in x.y.z“ ergänzen
- CI `.github/workflows/android.yml` baut die APK bei jedem Push; auf `main` mit neuer Version entsteht ein GitHub-Release `v<Version>` mit `gym-tracker-v<Version>.apk`
- `.github/workflows/pages.yml` veröffentlicht `www/` als PWA bei jedem Push auf `main`
- Signatur: Secret `ANDROID_KEYSTORE_BASE64` (fester Schlüssel, Alias `androiddebugkey`, Passwort `android`). Die CI prüft den Fingerabdruck. Nie einen neuen Schlüssel einführen, sonst lassen sich Updates nicht mehr drüberinstallieren

## Git

- Auf einem eigenen Branch arbeiten, Pull Request nach `main` nur auf Wunsch, mergen nur auf ausdrücklichen Wunsch
- Kein Force-Push; keine Geheimnisse committen

## Offene Pläne

1. **Handy-Updates ohne neue APK**: Android-App lädt die Oberfläche von der PWA-Adresse (Capacitor `server.url`), damit Web-Änderungen ohne Neuinstallation ankommen. Achtung: andere Adresse = anderer localStorage, vorher Sync/Export sicherstellen
2. **Claude-Connector** (remote MCP-Server als Firebase-Funktion, Blaze-Tarif nötig): Login mit dem Gym-Tracker-Konto (OAuth), Lesen aller Daten, Schreiben von Essen, Wasser, Aufgaben/Terminen, Schlaf/Gewicht, Trainingsvorlagen. Liest/schreibt das Sync-Format in `users/{uid}/gt/*`
3. **Übersichtlichere App**: Vorschlag 4 Tabs (Heute, Training mit Verlauf/Fortschritt, Essen, Mehr). Vorher fragen, was den Nutzer am meisten stört
