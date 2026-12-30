# Upcurve – Hinweise für Claude

Antworte auf Deutsch: direkt, praktisch, kurz. Bei Training und Ernährung als ehrlicher Coach.

## Was das ist

Upcurve (früher Gym Tracker): reine Gym-App fürs Handy mit Training, Essen, Schlaf/Erholung, Supplements, Tages-Streak, Quests und Level. Planer, Aufgaben, Volleyball und Fokus-Sperre wurden in 2.0.0 entfernt, ihr Code in 2.1.0 (die alten Daten bleiben gespeichert und zählen für die Punkte). Freunde und gemeinsames Training laufen über das Firebase-Konto.

- Android-App mit **Capacitor 6** (App-ID `de.gymtracker.app`), dazu eine **PWA** für iPhone unter https://toniammersee.github.io/Gym/
- Alles liegt in `gym-tracker-app/`

## Aufbau

- Seit 2.12 aufgeteilt, weiter ohne Framework und ohne Build-Schritt: `www/index.html` (nur Gerüst), `www/css/app.css`, `www/js/*.js` als klassische Skripte in fester Reihenfolge: `core` (Helfer, Stammdaten, Zustand, Charts), `home` (Streak, Heute, Hamster, Hamster-Welt, `APP_VER`/`NEWS`), `training` (Level, Auswertung, Pausen, Training-Ansichten), `food` (Essen, Koffein, Datenbank), `sheets` (Bottom-Sheets, Sync), `social` (Spind, aktiver Hamster, Coach, Import, Freunde, Einrichtung), `app` (Rendern, Training-Logik, Ereignisse, Start, muss zuletzt kommen)
  - Alle Dateien teilen sich den globalen Bereich (früher ein IIFE): keine gleichnamigen Top-Level-Namen anlegen, Code, der beim Laden sofort läuft, darf nur auf Dinge aus derselben oder früheren Dateien zugreifen. Neue Datei → in `index.html` und in `CORE` von `sw.js` eintragen
  - Zustand `state` in localStorage `satzbuch.v1`; `save()` speichert und synchronisiert
  - `render()` zeichnet die aktuelle Ansicht, `renderSheets()` die Bottom-Sheets (`ui.sheet={type,draft}`)
  - Ein delegierter Klick-Handler auf `[data-act]`; Präfixe: `sync-`, `pt-` (Trainingspartner), `fc-` (Fokus), `fd-` (Essen), dann der große `switch`
  - Eingaben in Sheets über `data-d`; Rückgängig über `undoSnap`/`offerUndo`/`UNDO_ACTS`
  - Helfer: `toast()`, `hdr()`, `esc`, `fmt`, `num`, `r1`, `RM()` (reduzierte Bewegung)
  - Tabs: `TABS` in der Reihenfolge food, train, home (Mitte), recovery, profile; train hat Unter-Tabs Training/Verlauf/Fortschritt über `ui.trainTab`. Start immer auf `#home` (außer ein Training läuft). Alte Hashes `#life/#log/#progress` leiten über `TAB_ALIAS` um
  - Einstellungen: Sheet `settings` mit Übersicht und Unterseiten über `ui.setPage` (Aktion `set-page`)
  - Freunde (`fr-`): Block „Freunde über das Konto“; Freundesliste in `state.fl`, Zwischenspeicher `FR`. Gemeinsames Training (`pt-`) über `PT`, Einladungen mit Vorlage als Text (`tplStr`/`tplParse`), Vergleich nach dem Training in `w.ptCmp`
  - Einrichtung beim ersten Start und fertige Pläne (`onb-`, `PLANS`, `installPlan`); Wochenrückblick in `scheduleLife()`
  - Streak/Tagesziele/Kraft-Meilensteine/Prestige: Block „Upcurve:“ vor `vTrainMain()`; Punkte in `xpInfo()`. Alles wird aus den Daten berechnet, nichts extra gespeichert (außer `state.prestige`). Keine Quests mehr: `dayQuests()` liefert feste Tagesziele, `dayQuestXp()` zählt sie plus Wochenziel ab `GYM_SINCE`; alte Wochen-Quests sind vor `GYM_SINCE` eingefroren
  - Level oben auf jeder Seite: `#lvtop`, gezeichnet in `lvTopPaint()` aus `render()`
  - Übungskarte im Training: Details im ⋯-Sheet `exmenu` (`exMenuSheet`). Maschinen: `ex.ratio` (Übersetzung, gespeichert wird immer das echte Gewicht, Eingabe/Anzeige am Stapel) und `ex.mstep` (Plattengröße für den Vorschlag). Einseitig: eine Wdh-Zahl, `repsR` wird gleich gesetzt
  - Beispieldaten nur noch mit `?demo=1` (für Tests); beim Laden ohne den Parameter werden `demo`-Einträge entfernt. Dunkel ist Standard (`settings.darkMig`)
  - Mahlzeit-Fotos in IndexedDB (`gymtracker-photos`, id `m:<mealId>`, `kind:'meal'`), nicht synchronisiert; `meal.ph=1` markiert
  - Profilkopf `profileHead()` mit `settings.avatar` (144 px JPEG als Data-URL, wird synchronisiert und an Freunde veröffentlicht). Kosmetik in `COS` (Kategorien in `COSCAT`, darunter `banner`), Auswahl in `settings.cos`. In `pub` stehen `av` (Bild) und `cs` ("Rahmen|Banner|Titel"); beim Anzeigen werden Rahmen/Banner gegen `COS` geprüft
  - 2.4: Erfolge `ACH`/`TIERS`/`achInfo()` (Punkte in `xpInfo` als `ach`), Tagesbonus `dailyOpen()`/`dayBonus()` aus `state.opened`, Zeitübungen `isTimed()` (`ex.timed`, Sekunden in `reps`, zählen nicht zum Volumen, Stoppuhr `ui.sw`), Mini-Kurve `exSpark()`, Heatmap `heatmap()` im Verlauf, Kopf an Kopf `liftHist()` → `pub.lh`, Rezepte `t.portions` (`tplSum` liefert pro Portion), Supplement-Erinnerung `scheduleSupp()` (`settings.suppTime`, id 2950)
  - 2.5: Erholung `vRecovery()` mit `recScore()` (gespeichert als `r.sc`), Check-in `recSet()` (speichert sofort, Felder sleep/energy/mood/hr/kg), `recSuggest()`, `musDetail()`, `sleepSection()` (`settings.sleepGoal`). Körper `BODY` mit Silhouette `SIL`, Farbe `recCol()`; Muskelkater-Eingabe entfernt (`state.sore` bleibt gespeichert). Datei-Auswahl immer über `filePick(kind)` (ein festes `#gpick` außerhalb der Ansicht, sonst verliert Android das Bild). Fotovergleich `photo-cmp`/`pv-mode`, Sicherungszeile `backupLine()`. Schritte: `stepGoal()`/`stepsOn()`, Tagesziel `steps` in `dayQuests()`; Ruhetag zählt für die Streak ab `STEP_SINCE` nur mit Protein- und Schrittziel (`dayOk`); auf Android führt die Schritte-Zeile zu `stepslink` (Erklärung + `hcConnect()`), danach Abgleich alle 5 Min. beim Öffnen
  - Google-Anmeldung: `googleSignIn()` → Android `GymNative.googleSignIn` (Credential Manager, braucht SHA-1 in Firebase), Web Google Identity Services (`gisLoad`, Origin muss im OAuth-Client freigegeben sein); dann `fbIdp()` (signInWithIdp), Client-ID `G_CID`
  - 2.6: Profilkopf `headHtml(o)` (o überschreibt Teile für die Vorschau), Reiter `ui.profTab` (over/ach/spind), Bearbeiten-Sheet `profedit`, Zuschneiden `avcrop` (`cropOpen`/`cropBind`/`cropSave`, Quelle in localStorage `upc.avsrc`). Spind: neue Kategorien `aura`/`name`, Effekt-Slots `fx`/`fxpr`/`fxlv`, Seltenheit `rarOf()`/`RAR`, Saison `{month:n}` (4 Trainings im Monat), Sets `COSSETS`; `pub.cs` = "Rahmen|Banner|Titel|Name|Aura". Einstellungen: Seiten ziele/training/hinweise/konto/app. `APP_VER` + `NEWS` (Was ist neu, öffnet sich einmal nach Update)
  - 2.7: Essen-Sheet `fdSheet` (Ansichten `v`: browse/item/own/ai), Datenbank `FDB` aus `FDB_RAW` (`emoji|Name|Kat|kcal|P|K|F|PortionG|Portion|Aliase|Englisch`), Kategorien `FCAT`, Suche `fScore`/`fnorm`, Favoriten `settings.ffav`, Live-Werte `fdVals`/`fdLive`. Foto-Erkennung `aiAsk` (seit 2.13 über den KI-Worker, siehe unten). Koffein `caffProds` (eigene in `settings.caffP`), `caffCurve`; Extras-Kacheln `XT`/`foodExtras` (ausgeblendet in `settings.xHide`). Körperfett `bfAuto`/`bfLog` (`settings.bfLog`), Maß `neck`. Hamster `hamSvg`/`hamCard`/`hamPeekPaint` (`settings.ham`, `settings.hamName`)
  - 2.8: Hamster-Modul vor `vHome()`: Fell `HAM_FUR` (`settings.hamFur`), Outfits `HAM_OUT` als Spind-Kategorie `ham`, Feiertage `hamHoliday()`, Goldhamster `hamGoldDay()` (`state.hamGold`, Erfolg `gold`), Laune-Override `hamFeel()`, Training `hamTrPaint()`/`hamTrSay()`/`hamTrSet()` (`#hamtr` über der Leiste), Bilanz `hamSum()` in der Zusammenfassung. Einrichtung als Schritte `ONB` in `onbSheet()`, Kalorien `goalCalc()` (Mifflin-St Jeor), Alter aus `settings.bday` über `myAge()`. Einstellungsseite `ich` („Über dich“, Eingaben `data-me`, Aktionen `me-set`/`me-apply`)
  - 2.9: Mahlzeiten `mealCfg()`/`mealTypes()`/`mtIco()`/`guessType()` (`settings.meals` [{n,ic,t,p}], Sheet `mealcfg`, Aktionen `mc-`). Spind als Vollbild `#spindfs` (`spindOpen`/`spindPaint`/`spindClose`, `ui.spind`, Zurück per `history`). „Du gegen dich“ `meVsMe()` (`ui.meM`). Krank: Laune `sick` in `hamSvg`, Wiedereinstieg `sickBack()`/`kgBack()` (`state.active.comeback`). Zuhause `homeSheet()`/`homeAct()` (`home-`), Möbel `HOME_IT`, Körner `seeds()`, Karten `exCards()`/`CARD_T`, gespeichert in `settings.home` {own,cards}; für Freunde als `hm:`-Stück vorn in `pub.lh` (`homePub`/`homeParse`, keine neue Regel nötig). QR-Erzeuger `QR.make/svg`, Plan-Link `planUrl()` (`#plan=` wird in `route()` übernommen), Scan `qrScan()`
  - 2.10: Soundeffekte `sfx(kind)` (`settings.sfx` aus/leise/normal, baut auf `tone()`/`actx`). Ziel-Coach `coachInfo(t)`/`coachCard()` (Heute)/`coachStrip()` (Training, `coach-apply`)/`goalCoachPreview()` (im Ziel-Sheet `#gcoach`), Aktionen `coach-`. Import aus anderen Apps: Sheet `extimp` (`impSheet`/`impAct`/`impParse`/`impMatch`), Datei `#extfile`, Aktionen `imp-`; Liftoff-Gewichte sind immer Pfund; importierte Trainings tragen `w.imp` (Quelle)
  - 2.11: Aktiver Hamster vor `scheduleLife()`: `hamPri()` (Sprechblasen mit Vorrang, `hamLines()` setzt sie vor `hamLines0()`), `gapDays()`, `comebackCard()`/`miniTpl()`, `wkTalkCard()`/`wkTalkInfo()` (`settings.wkTalk`), `stuckList()`/`deloadKg()`, `hamMemory()`, `hamNext()`/`hamNextRest()` (Ansage im Training), `hamVerdict()` (in `hamSum`), Aktionen `ah-`. Benachrichtigungen `scheduleHam()` (ids 2960–2963, Schalter `settings.hamNotify`). Hamster macht keinen Ton
  - 2.12 Aufräumen: Heute = `hamCard()` + eine Vorrang-Karte (`comebackCard()||wkTalkCard()||hamNameCard()||coachCard()`) + Einladungen + `nextRow()` (Training + kleine Streak) + `dqCard()` (mit Kalorien-Zeile). Hamster-Welt = Sheet `home` mit Reitern shop/cards/me (Aussehen nutzt `hamSheet`), Möbel kosten Punkte (`hPrice`, `seeds()` = freie Punkte, Level bleibt). Hamstername wird nach der Einrichtung auf Heute gefragt (`ham-name`, `settings.hamNamed`). Punkte-Anzeige `lvFlash()` an `#lvtop` statt Toast. Im Training nur ein Streifen pro Übung (`coachStrip()||sugHtml()`). Einrichtung `ONB` = goal/body/plan/done. Einstellungsseite `mehr` („Erweitert“: Sprache, Daten, Import, Plan einlesen, Musik). Spind nicht mehr als Profil-Reiter, sondern über die Hamster-Welt und das Profil-Bearbeiten
  - 2.13 KI über den Worker: `aiCall(task,payload)` (in `food.js`, `AI_URL`, schickt das Firebase-ID-Token aus `fbToken()`), Aufgaben `food` (Foto-Erkennung), `label` (`aiLabel`, Nährwerttabelle im Sheet „Selbst eintragen“, Aktion `fd-label`, Datei-Art `ailabel`), `chat` (Sheet `aichat`, `chatSheet`/`chatSend`/`chatAct`, Aktionen `ai-chat`/`aic-`, Kontext `aiCtx()`, Verlauf nur lokal in `upc.chat`). Verbleibende Anfragen in `ui.aiLeft`
  - Widget (Android): `plugins/gym-native/.../UpcurveWidget.kt` (drei Provider: `UpcurveWidget` Mittel, `UpcurveWidgetSmall`, `UpcurveWidgetLarge`; ab Android 12 responsive), Daten per `GymNative.widgetUpdate()` aus `widgetPush()`, Hamster als PNG `filesDir/gn_ham.png`; Schalter `settings.widget`. Health Connect nur mit `hcOn()`
- `www/sw.js`: Service Worker (nur Web). Cache-Name `gt-v<Version>` bei jeder Version anheben
- `www/firebase-config.js`: erzeugt von `node scripts/firebase-config.js` aus `google-services.json`
- `i18n/en.tsv`: Englisch, Spalten `Deutsch<TAB>Englisch`; Zahlen im Text als `#`. Nach Änderungen `node scripts/build-lang.js` (erzeugt `www/lang-en.js`). Keine doppelten Schlüssel. Kommentare sind Zeilen mit `#` am Anfang ohne Tab. Platzhalter: `#` für Zahlen, `{}` für Namen (Reihenfolge im Englischen gleich lassen)
- `worker/`: Cloudflare Worker `upcurve-ai` (https://upcurve-ai.toni-ammersee.workers.dev). Prüft Firebase-ID-Tokens mit Googles öffentlichen Schlüsseln (Projekt `gymapp-55e4e`), Tageslimit pro Nutzer im Durable Object `Limiter` (`DAILY_LIMIT`), ruft Gemini (Developer API, Modell `MODEL` in `wrangler.toml`, Schlüssel als Secret `GEMINI_API_KEY`). Alle Prompts liegen im Worker (`TASKS`). Veröffentlicht von `.github/workflows/worker.yml` bei Änderungen unter `worker/` (prüft vorher Schlüssel und Modell, danach `/health` und 401 ohne Token). GitHub-Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `GEMINI_API_KEY`. Modellnamen nie raten: Die Liste verfügbarer Modelle steht im Log des Workflows
- `plugins/gym-native/`: eigenes Capacitor-Plugin (Kotlin): Pausentimer, Health Connect
- `scripts/prepare-android.sh`: erzeugt den `android/`-Ordner (nicht eingecheckt) und setzt den festen Signaturschlüssel
- `firestore.rules`: Sync unter `users/{uid}/gt/{head|c_*}`, Trainingspartner unter `partner/{code}/m/{uid}`, Freunde unter `codes/{code}` (Code → uid), `pub/{uid}` (öffentliches Profil ohne E-Mail) und `inv/{an}/f/{von}` (Anfragen und Einladungen). Regeln lokal testen: Firestore-Emulator-JAR aus `~/.cache/firebase/emulators` mit `--rules firestore.rules` starten und per REST mit unsignierten Tokens prüfen. Firebase-Projekt `gymapp-55e4e`, Login per E-Mail/Passwort

## Lokal entwickeln (schnellster Weg)

```
cd gym-tracker-app/www && python3 -m http.server 8765
```
Dann http://localhost:8765 im Browser, F12 → Strg+Shift+M für Handy-Ansicht. Änderungen in `index.html`, `css/` oder `js/` → neu laden. Kein Build nötig.

Testen mit Playwright (headless Chromium, Viewport 390×844, `locale: 'de-DE'`): Abläufe durchklicken und auf Konsolenfehler (`pageerror`) prüfen. Nach jeder Änderung die betroffenen Abläufe prüfen und Screenshots ansehen.

## Release

- Version in `package.json` und `package-lock.json` (zwei Stellen), `www/sw.js` (Cache-Name) und `APP_VER`/`NEWS` in `js/home.js` anheben, im README „Neu in x.y.z“ ergänzen
- CI `.github/workflows/android.yml` baut die APK bei jedem Push; auf `main` mit neuer Version entsteht ein GitHub-Release `v<Version>` mit `gym-tracker-v<Version>.apk`
- `.github/workflows/pages.yml` veröffentlicht `www/` als PWA bei jedem Push auf `main`
- Signatur: Secret `ANDROID_KEYSTORE_BASE64` (fester Schlüssel, Alias `androiddebugkey`, Passwort `android`). Die CI prüft den Fingerabdruck. Nie einen neuen Schlüssel einführen, sonst lassen sich Updates nicht mehr drüberinstallieren

## Git

- Auf einem eigenen Branch arbeiten, Pull Request nach `main` nur auf Wunsch, mergen nur auf ausdrücklichen Wunsch
- Kein Force-Push; keine Geheimnisse committen

## Offene Pläne

1. **Handy-Updates ohne neue APK**: Android-App lädt die Oberfläche von der PWA-Adresse (Capacitor `server.url`), damit Web-Änderungen ohne Neuinstallation ankommen. Achtung: andere Adresse = anderer localStorage, vorher Sync/Export sicherstellen
2. **Claude-Connector** (remote MCP-Server als Firebase-Funktion, Blaze-Tarif nötig): Login mit dem Gym-Tracker-Konto (OAuth), Lesen aller Daten, Schreiben von Essen, Wasser, Aufgaben/Terminen, Schlaf/Gewicht, Trainingsvorlagen. Liest/schreibt das Sync-Format in `users/{uid}/gt/*`
