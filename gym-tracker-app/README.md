# Gym Tracker

Gym-Tracker und Lebens-Planer fürs Handy: Kalender, Aufgaben (Schule, Arbeit, Volleyball, Privat), Sätze loggen (mit Supersätzen, Notizen und Pausenzeit je Übung), Vorlagen, Wochenplan mit Erinnerung, Trainingsvergleich, Kalender, Fortschritt, Körpermaße, Erholung, Essen mit Makros, Wasser, Supplements, Lebensmittel-Datenbank, Barcode-Scan, Rechner, App-Icon und Daten-Export, eigene Übungen, Gewichtsvorschlag, Ziele, Abzeichen, Fortschrittsfotos und Farbwahl.

Neu in 1.10.0: **Synchronisierung** zwischen Handy und Tablet über dein eigenes, kostenloses Firebase-Projekt. Einträge werden einzeln abgeglichen: Was du auf dem einen Gerät änderst, erscheint nach wenigen Sekunden bis einer Minute auf dem anderen, ohne dass etwas überschrieben wird. Offline geht alles weiter, abgeglichen wird, sobald wieder Internet da ist. Einrichtung siehe [Synchronisierung einrichten](#synchronisierung-einrichten).

Neu in 1.9.0: **Planer** (erster Tab), damit du dein ganzes Leben in einer App planst:

- **Heute**: dein Tag auf einen Blick (Termine, geplantes Training, fällige Aufgaben), Kalorien, Protein, Wasser, Schlaf und Supplements, Prüfungen mit Countdown und deine Woche (Gym, Volleyball, Arbeitsstunden, offene Schulaufgaben).
- **Kalender**: Termine mit Bereich (Schule, Arbeit, Volleyball, Gym, Privat, Allgemein), Uhrzeit, Wiederholung (jede Woche, jeden Tag), Art (Prüfung, Abgabe) und Erinnerung. Trainings und der Wochenplan erscheinen automatisch.
- **Aufgaben**: schnell eintippen, nach Bereich filtern, Fälligkeitsdatum und Priorität. Erinnerung am Fälligkeitstag um 8 Uhr.

Neu in 1.8.0:

- **Rückgängig**: Nach dem Löschen (Satz, Übung, Training, Mahlzeit, Vorlage und mehr) erscheint unten ein Knopf „Rückgängig“.
- **Pausen-Timer im Sperrbildschirm**: Die laufende Pause erscheint als Benachrichtigung mit Countdown. Abschaltbar in den Einstellungen.
- **Health Connect**: Schritte, Gewicht, Schlaf und Ruhepuls kommen automatisch. Fertige Trainings landen auf Wunsch als Krafttraining in Health Connect.
- **Backups**: Zusätzlich zum Auto-Backup hebt die App die Stände der letzten 14 Tage auf (Dokumente/GymTracker/Verlauf). Ein Hinweis erinnert daran, ab und zu ein Backup in Google Drive zu sichern.
- **Englisch**: In den Einstellungen unter „Sprache“ umschaltbar. Auf Handys mit anderer Sprache als Deutsch startet die App auf Englisch.

## Aufbau

- `www/index.html`: die ganze App (HTML, CSS, JavaScript)
- `www/lang-en.js`: englische Texte, erzeugt aus `i18n/en.tsv` mit `node scripts/build-lang.js`
- `plugins/gym-native/`: eigenes Android-Plugin (Pausen-Timer, Health Connect)
- `android-res/`: App-Icon
- `scripts/prepare-android.sh`: erzeugt das Android-Projekt, übernimmt Icon und Versionsnummer

Die App wird mit [Capacitor](https://capacitorjs.com) in eine Android-App verpackt. Sie braucht mindestens Android 8.

## APK bauen

Das macht GitHub Actions bei jedem Push von selbst (Workflow `.github/workflows/android.yml`):

- Auf `main` entsteht für jede neue Versionsnummer in `package.json` ein **Release** mit der APK. Du findest es auf der Startseite des Repositorys rechts unter **Releases**.
- Auf anderen Branches gibt es die APK unter **Actions** → Lauf → **Artifacts**.

Lokal: `npm ci`, dann `npm run android`, dann im Ordner `android` `./gradlew assembleDebug`.

## Signaturschlüssel (wichtig für Updates ohne Datenverlust)

Android installiert eine neue APK nur über die alte, wenn beide mit demselben Schlüssel signiert sind. Der Schlüssel liegt deshalb **nicht im Repository**, sondern als Secret:

1. Auf GitHub im Repository **Settings → Secrets and variables → Actions → New repository secret**.
2. Name: `ANDROID_KEYSTORE_BASE64`, Wert: der Base64-Text des Schlüssels.
3. Speichern. Ab jetzt signiert jeder Bau gleich.

Ohne dieses Secret bricht der Bau auf `main` ab, damit keine APK mit fremdem Schlüssel entsteht. Gib den Schlüssel nicht weiter und bewahre eine Kopie sicher auf.

## Synchronisierung einrichten

Einmalig, etwa 10 Minuten, kostenlos (Spark-Tarif reicht):

1. [console.firebase.google.com](https://console.firebase.google.com) öffnen → **Projekt hinzufügen**, Namen wählen (Google Analytics brauchst du nicht).
2. **Authentication** → **Jetzt starten** → **Anmeldemethode** → **E-Mail/Passwort** aktivieren → Speichern.
3. **Firestore Database** → **Datenbank erstellen** → Standort `eur3 (europe-west)` → im Produktionsmodus starten.
4. In Firestore auf **Regeln** gehen, alles ersetzen durch die folgenden Regeln und **Veröffentlichen**. Damit kann nur dein eigenes Konto deine Daten lesen und schreiben.

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{uid}/{document=**} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
     }
   }
   ```

5. **Projekteinstellungen** (Zahnrad) → **Meine Apps** → Web-Symbol `</>` → App-Namen eingeben → registrieren. Den angezeigten Block `const firebaseConfig = { … }` kopieren.
6. In der App auf beiden Geräten: oben auf **Nur lokal** tippen (oder Einstellungen → Handy und Tablet) → den Block einfügen → **Übernehmen**.
7. Auf dem ersten Gerät (dem mit deinen Daten) **Konto erstellen**, auf dem zweiten mit derselben E-Mail **Anmelden** und **Cloud-Daten übernehmen** wählen.

Oben rechts steht dann „Synchronisiert“. Der `apiKey` im Block ist kein Geheimnis, die Regeln aus Schritt 4 schützen die Daten. Fotos werden nicht abgeglichen.

## Hinweise

- Alle Daten liegen lokal auf dem Handy. Über Einstellungen (Regler-Symbol oben rechts) kannst du ein Backup speichern und wieder einlesen.
- Erinnerungen, Barcode-Scan, Health Connect und der Timer im Sperrbildschirm funktionieren nur in der installierten App. Die Produktsuche braucht Internet (Open Food Facts).
- Health Connect ist ab Android 14 eingebaut. Auf älteren Handys bietet die App an, es aus dem Play Store zu installieren.
- Für den Play Store braucht es eine signierte Release-Version und einen eigenen Paketnamen in `capacitor.config.json`.
