# Upcurve

Gym-App fürs Handy (früher „Gym Tracker“): Sätze loggen (mit Supersätzen, Notizen und Pausenzeit je Übung), Vorlagen, Wochenplan mit Erinnerung, Verlauf und Trainingsvergleich, Fortschritt, Körpermaße, Erholung und Schlaf, Essen mit Makros, Wasser, Supplements, Lebensmittel-Datenbank, Barcode-Scan, Rechner, Daten-Export, eigene Übungen, Gewichtsvorschlag, Ziele, Tages-Streak, Level mit Prestige, Quests, Abzeichen, Fortschrittsfotos und Farbwahl.

**Download:** https://toniammersee.github.io/Gym/download/ (Android-APK und iPhone-Anleitung)

Neu in 2.22.1:
- Fehler behoben: Bei mehreren Rang-Karten hintereinander fehlte ab der zweiten der Weiter-Knopf

Neu in 2.22.0:
- Ränge für 44 Übungen (vorher 12), auch Kurzhantel-, Maschinen- und Kabelübungen; Liste „Noch ohne Rang“ auf der Ränge-Seite
- Vorlage bearbeiten: Übungen am ⠿ direkt ziehen

Neu in 2.21.0:
- Sticker-Kalender im Verlauf (Muskelgruppe des Tages), PR-Party mit dem Hamster nach neuen Rekorden, Karte „Heute vor einem Jahr“
- Rezepte per Link/QR teilen (`#rec=`), Werte pro 100 g
- Trainingspläne von Freunden ansehen und übernehmen (Feld `tp` in `pub`, Schalter „Meine Pläne zeigen“)

Neu in 2.20.0: **Rezepte mit KI**
- Vorlagen und Rezepte zusammengelegt (ein Reiter „Rezepte“, Portionen 1–40, Zubereitung `t.steps`)
- Rezept mit KI erstellen (Worker-Aufgabe `recipe`: Zutaten, Mengen, Nährwerte, Gewicht gekocht, Schritte)
- Zutaten im Rezept mit KI suchen (Worker-Aufgabe `describe`)

Neu in 2.19.0: **Rezepte**
- Essen → Rezepte: Rezept mit Portionen und optional Gewicht fertig gekocht (`t.cw`) anlegen, Portionen (auch 0,5er-Schritte) oder Gramm eintragen, auch direkt aus „Essen hinzufügen“

Neu in 2.18.0: **Tempo, Sicherheit, Feedback und iPhone-Benachrichtigungen**
- Schneller: Punkte/Streak/Erfolge werden zwischengespeichert (`memo`/`dataSig()`), Abhaken statt 200–350 ms nur noch 20–55 ms (6× gedrosselte CPU), Start ca. doppelt so schnell; Schriften liegen in der App (`www/fonts/`), Lebensmittel-Datenbank wird erst bei Bedarf aufgebaut
- Daten zusätzlich in IndexedDB (`upcurve-data`), gespeichert wird gebündelt (`persistSoon`/`persistNow`); ist localStorage voll, läuft alles über IndexedDB weiter
- Mahlzeit-Fotos höchstens 640 px, alte große Fotos werden einmal verkleinert
- Fehlermeldungen: technische Fehler gehen automatisch an den Worker (`/report`), Feedback mit Screenshot unter Einstellungen → Hilfe, Übersicht unter Einstellungen → Meldungen (nur Admin-Konto); neue Fehler optional als GitHub-Issue (Secret `GH_ISSUES_TOKEN`)
- Web-Push fürs iPhone (PWA auf dem Home-Bildschirm, mit Konto): die App plant wie auf Android, der Worker sendet zur richtigen Zeit
- Automatische Tests in der CI: `.github/workflows/test.yml` (Rundgang mit Playwright) und Worker-Test vor jedem Veröffentlichen

Neu in 2.17.0: **Neues Design überall**
- Heute, Essen, Training, Erholung, Profil, Einstellungen und Spind neu gestaltet (lila Verlaufskarten)
- Training: aktuelle Übung groß, erledigte zugeklappt, −/+ Satz, Pausen-Benachrichtigung mit nächstem Satz, Verlauf als Monatskalender mit Rekorden
- Essen: Mahlzeit beschreiben (KI-Aufgabe `describe`), schnelleres Hinzufügen mit Zuletzt/Favoriten/Meine/Alle
- Erholung: Check-in in einer Karte (Schlaf, Gewicht, Energie, Laune), danach Bereitschaft und Körperkarte
- Profil: großer Kopf, Vitrine (auch für Freunde), Erfolge mit Abzeichen und Rängen pro Übung, Freunde-Rangliste mit Duell
- Einstellungen in 4 Gruppen mit Suche; Hamster-Zimmer entfernt (Fell und Outfits im Spind), Code aufgeräumt

Neu in 2.16.1: Trainingszeit nachträglich ändern (Zusammenfassung: auf „Minuten“ tippen, Verlauf: „Zeit“). Vergessen zu beenden? Die App erkennt es am letzten Satz und schlägt das richtige Ende vor.

Neu in 2.16.0: **Jahresrückblick, Zielkörper, lebendiger Hamster**
- Jahresrückblick als Story zum Durchtippen (mit Trainingstyp), als Karte auf Heute vom 15.12. bis 15.1.
- Gewichts-Projektion aus den letzten 8 Wochen mit ehrlicher Einschätzung; Zielkörper (Wunschgewicht + KFA) mit Aufbau- und Diätphasen
- Hamster: satt und rund bei Proteinziel, leeres Schälchen abends, Laufrad nach Schritten, Mini-Hantel im Takt der Wiederholungen, Daumen hoch bei Rekorden, Facepalm beim Auslassen/Abbrechen, schläft nachts, neue Stufen Titan (Level 65) und Legende (Level 80)
- KI: Fazit in einem Satz nach jedem Training (abschaltbar, zählt als eine Anfrage), KI-Check für Ziele und Zielkörper, ehrlicher Vergleich mit dir vor 3 Monaten
- Gemeinsames Training mit Live-Sätzen des Partners und Volumen-Duell; Freunde per QR-Code hinzufügen

Neu in 2.15.1: Hamster-Sprechblasen bleiben normal groß und lassen Klicks durch, verschwinden beim Scrollen, großer Auftritt höchstens alle 3 Minuten; nie zwei Hamster gleichzeitig.

Neu in 2.15.0: **Rang-Karten, schnelle KI, Updates ohne APK**
- Rang-Aufstieg in einer Übung wird nach dem Training als Karte aufgedeckt; im Profil von Freunden werden die Ränge pro Übung verglichen.
- KI deutlich schneller: schnelles Gemini-Modell mit Ersatzmodellen und Zeitlimit (gemessen 1–3 s statt 20–90 s).
- Android lädt neue Web-Versionen von der PWA-Adresse und nutzt sie ab dem nächsten Start (`js/boot.js`, `ota.json`), mit Rückfall auf die eingebaute Version.
- Übungen verschieben erst nach kurzem Gedrückthalten; Kraft-Meilensteine entfernt; Tagesziele oben auf Heute.
- Über 30 neue Spind-Teile und 3 Sets, 5 neue Hamster-Outfits; der Hamster erscheint auch beim Essen, in der Erholung und manchmal groß.

Neu in 2.14.0: **Schneller eintragen**

- Im Satz stehen die Vorschläge (letztes Mal bzw. vorheriger Satz) grau im Feld. Drüber tippen ersetzt sie, ✓ übernimmt sie. Ein neues Gewicht im ersten Satz wandert als Vorschlag in die folgenden Sätze. Feld leeren holt den Vorschlag zurück.
- OK/Enter auf der Tastatur: von kg zu Wdh, dann Satz abhaken.
- Übungen im Training per Ziehen am ⠿ verschieben (Karten klappen dabei zusammen).
- Übungsmenü (⋯) neu: letztes Mal und Bestwert, Kacheln für Verlauf, Austauschen, Superset, Entfernen; Sätze mit +/−; Einseitig und Zeitübung als Schalter; Maschine aufklappbar; Legende der Satztypen.
- 58 neue Übungen, darunter Calisthenics (Muscle-ups, L-Sit, Front Lever, Handstand, Pistol Squats …). Suche findet deutsche und englische Namen und gängige Kürzel (OHP, RDL) unabhängig von der Spracheinstellung, auch ohne Umlaute.
- Rund 95 neue Lebensmittel, viel Fast Food (Burger, Wings, Döner Box, Sushi, Ramen …). Wird nichts gefunden: „🤖 mit KI schätzen“ (neue Worker-Aufgabe `estimate`).
- Ränge pro Übung (früher Kraft-Standards): Bronze/Silber/Gold/Platin/Diamant = Anfänger/Geübt/Fortgeschritten/Stark/Elite, eigene Grenzen für Männer und Frauen, 12 Übungen; sichtbar im ⋯-Menü, in der Übungsinfo und unter Fortschritt.
- Level-Ränge und Titel neu abgestimmt: Bronze ab 1, Silber ab 5, Gold ab 10, Platin ab 15, Diamant ab 20, Meister ab 30, Legende ab 40; Titel passend dazu. Leiter im Profil unter Level.
- Spind: Bereiche als Raster ohne Seitwärts-Scrollen, mit Zähler; „Deine Teile“, „Als Nächstes“ und eingeklappt der Rest; Titel gruppiert.

Neu in 2.13.0: **KI, die wirklich läuft**

- **Frag deinen Hamster** („💬 Frag mich“ auf Heute): Chat mit einem ehrlichen Coach, der deine Trainings, dein Essen, Schlaf, Gewicht und Ziele der letzten 8 Wochen kennt. Mit Vorschlägen wie „Wie war meine Woche?“ oder „Warum stagniert mein Bankdrücken?“. Der Verlauf bleibt nur auf dem Gerät.
- **Nährwerttabelle abfotografieren**: Beim Selbst-Eintragen liest die KI die Werte je 100 g (und die Portionsgröße) von der Packung ab.
- **Foto-Erkennung von Mahlzeiten** geht wieder.
- Technik: Die KI läuft über einen eigenen Cloudflare Worker (`worker/`). Er prüft die Firebase-Anmeldung, erlaubt 40 Anfragen pro Nutzer und Tag und fragt dann Gemini. Der Gemini-Schlüssel liegt nur im Worker. Veröffentlicht wird automatisch per GitHub Actions (`worker.yml`).

Neu in 2.12.0: **Aufgeräumt**

- **Heute** zeigt nur noch vier Dinge: den Hamster, eine wichtige Karte (Comeback, Wochenbesprechung oder Ziel-Coach), dein nächstes Training mit der Streak daneben und alle Tagesziele in einer Karte (mit Kalorien).
- **Hamster-Welt**: Zimmer, Sammelkarten und Aussehen an einem Ort, erreichbar über „🏠 Welt“ unter dem Hamster. Möbel kaufst du direkt mit Punkten (keine Körner mehr), dein Level bleibt dabei.
- **Weniger Meldungen**: Punkte und Tagesbonus leuchten kurz an der Level-Leiste auf.
- **Training ruhiger**: ein Hinweis pro Übung, der Hamster spricht nur beim Start, vor Sätzen und bei Rekorden.
- **Einrichtung in 3 Schritten** (Ziel, Körperdaten, Plan). Seinen Namen fragt der Hamster danach selbst.
- **Einstellungen**: Seltenes (Sprache, Import, Export, Plan einlesen, Musik) unter „Erweitert“.
- Technik: Der Code ist in mehrere Dateien aufgeteilt. In der App ändert sich dadurch nichts.

Neu in 2.11.0: **Der Hamster wird aktiv**

- **Er meldet sich von selbst** (Android-Benachrichtigungen, nur Text, abschaltbar unter Einstellungen → Benachrichtigungen → „Hamster meldet sich“): 17 Uhr am Trainingstag, 20 Uhr mit dem, was noch fehlt (Protein, Wasser, Schritte, Supplements), 21:30 wenn die Streak reißt, und nach 4 Tagen ohne Training.
- **Sprechblasen mit Vorrang auf Heute**: Morgengruß je nach Schlaf (wenig Schlaf → „lieber RPE 7“), Trainingstag mit Ziel-Vorgabe, abends die offenen Tagesziele mit Tipp, Stillstand-Hinweis, Erinnerung an vor einem Jahr bzw. halben Jahr.
- **Comeback-Karte** nach 4 Tagen Pause: Mini-Training mit 3 Übungen aus verschiedenen Muskeln, je 2 Sätze mit ca. 90 % des letzten Gewichts.
- **Im Training**: Ansage zum Start und 10 Sekunden vor Pausenende („Letztes Mal 80 × 6. Heute 7 Wdh. = Rekord!“, beim letzten Satz „Alles rein!“).
- **Ehrliches Urteil** in der Zusammenfassung: Rekorde, Volumen im Vergleich zum letzten gleichen Training, ab Donnerstag zu kurz gekommene Muskelgruppen.
- **Wochenbesprechung** am Sonntag/Montag auf Heute: Trainings und Protein-Tage, Wochenziel mit einem Tipp erhöhen, halten oder senken.
- **Stillstand-Erkennung**: kein besseres 1RM in 3 Wochen → Vorschlag einer leichten Woche (3 × 8 mit 70 %), im Training mit einem Tipp übernehmbar.
- **Laune mit Folgen**: nach 4 Tagen ohne Training schläft er, sein Zimmer verstaubt (Spinnweben). Nach dem Training ist er sofort wieder fit.
- Der Hamster macht keine Töne mehr (nur Sprechblasen).

Neu in 2.10.0: **Ziel-Coach, Sounds und Import**

- **Ziel-Coach mit dem Hamster**: Saisonziel setzen (z. B. 100 kg Bankdrücken, auch direkt auf Heute). Beim Anlegen sagt der Hamster ehrlich, ob das Datum realistisch ist (Tempo aus deinem Trend der letzten 10 Wochen, sonst eine vorsichtige Schätzung je nach Trainingsalter), und schlägt ein realistisches Datum vor. Auf Heute zeigt eine Coach-Karte Fortschritt, Meilensteine und die Vorgabe fürs nächste Training (wechselnd Kraft 5×5, Volumen 4×8, Schwer 3×3). Im Training lässt sich die Vorgabe an der Übung mit einem Tipp übernehmen.
- **Dezente Sounds**: kurze, leise Töne beim Abhaken eines Satzes, bei Rekorden, am Trainingsende, beim Level-Aufstieg, beim Antippen des Hamsters, beim Kauf im Zuhause und beim Wasser. Einstellungen → App → Soundeffekte: Leise (Standard), Normal oder Aus.
- **Import aus anderen Apps**: Einstellungen → App → „Aus Strong, Hevy oder Liftoff importieren“. Liest CSV-Dateien (Strong, Hevy, Liftoff über das inoffizielle liftoff-export-cli, eigene Tabellen mit Datum, Übung, Gewicht, Wdh) und fitdown-Text. Erkennt Pfund und rechnet in kg um, ordnet Übungen über deutsche und englische Namen zu (änderbar), überspringt schon vorhandene Trainings und liest auch Körpergewichts-Listen.

Neu in 2.9.0: **Zuhause, Sammelkarten und ein neues Widget**

- **Hamster-Zuhause**: ein eigenes Zimmer (über „🏠 Zuhause“ beim Hamster auf Heute). Möbel kaufst du mit Körnern (1 Korn je 10 Punkte): Napf, Pflanze, Teppich, Lichterkette, Lampe, Poster, Laufrad, Hantelbank, Pokalregal, Discokugel. Freunde sehen das Zimmer in deinem Profil.
- **Übungs-Sammelkarten**: jede Übung wird eine Karte (Bronze, Silber, Gold, Holo nach bewegten Tonnen bzw. Sätzen). Bis zu 3 hängen an der Wand im Zimmer.
- **Widget in drei Größen** (Android, neue APK nötig): Klein (Hamster + Streak), Mittel (Sprechblase, Level-Balken, Tagesziele), Groß (dazu Kalorien, Protein, nächstes Training, Woche). Passt sich beim Größerziehen an.
- **Spind als eigene Seite**: Vollbild mit einer Vorschau oben und fester Kategorie-Leiste, nur die Auswahl scrollt. Zurück-Taste schließt ihn.
- **Mahlzeiten einstellbar**: Einstellungen → Ziele → Mahlzeiten. 2 bis 6 pro Tag mit Name, Symbol, Uhrzeit (für die Vorauswahl) und Protein-Ziel. Umbenennen ändert auch alte Einträge.
- **Du gegen dich**: im Fortschritt Kraft (1RM), Trainings und Volumen pro Woche, Protein und Gewicht im Vergleich zu vor 3, 6 oder 12 Monaten.
- **Krank-Modus**: Pause „Krank“ (auch auf der Erholungsseite) hält die Streak an, der Hamster liegt im Bett. Danach starten die ersten 2 Trainings mit ca. 70 % der Gewichte.
- **Pläne per QR-Code**: Vorlage → Teilen zeigt einen QR-Code (Link zur PWA). Einlesen unter Training → Vorlagen → „📷 Plan einlesen“ oder einfach mit der Handy-Kamera scannen.

Neu in 2.8.0: **Der Hamster wird lebendig**

- **Einrichtung mit dem Hamster**: Er stellt die Fragen in Sprechblasen (Name, Geschlecht, Geburtstag, Größe, Gewicht, Ziel, Erfahrung, Trainingstage), rechnet Kalorien (Mifflin-St Jeor) und Protein aus und schlägt einen Plan vor. Danach gibst du ihm einen Namen und eine Fellfarbe.
- **Über dich**: neue Einstellungsseite für Name, Geburtstag (Alter rechnet sich selbst), Größe, Gewicht, Ziel und Erfahrung, mit empfohlenen Zielen zum Übernehmen.
- **Hamster im Training**: sitzt über der Leiste, hebt bei jedem Satz mit, wird am Ende der Pause zappelig, ruft „Letzter Satz! Alles raus!“, jubelt bei Rekorden. In der Zusammenfassung zieht er Bilanz und ist danach eine Weile müde.
- **Aussehen nach Laune**: glänzt bei guter Streak, wird nach langer Pause pummelig.
- **Outfits im Spind** (Schleife, Cap, Sonnenbrille, Partyhut, Cape, Krone, Saison-Mützen) und Fellfarben. Mützen an Weihnachten, Silvester, Halloween und zum Geburtstag.
- **Geheimnisse**: schnelles Antippen, langes Drücken, Schütteln … und an seltenen Tagen ein Goldhamster mit eigenem Erfolg.

Neu in 2.7.0: **Essen eintragen neu, Foto-Erkennung, Koffein, Körperfett, Hamster**

- **Essen hinzufügen komplett neu**: 260 Lebensmittel auf Deutsch mit Symbol, nach Kategorien (Obst, Fleisch, Milch …), Beliebt/Zuletzt/Favoriten. Die Suche versteht Umgangssprache und Tippfehler, online wird in der deutschen Open Food Facts gesucht.
- **Portionen statt Rechnen**: Portions-Knöpfe und Grammfeld mit Live-Kalorien und Makros. Eigenes Essen selbsterklärend: „ganze Portion“ oder „pro 100 g“.
- **Foto-Erkennung**: Essen fotografieren, die App schätzt Bestandteile und Mengen (Gemini über den eigenen KI-Worker, braucht ein Konto).
- **Koffein neu**: eigene Produkte (z. B. Pre-Workout mit eigenem mg-Wert), halbe bis doppelte Portionen, Kurve über den Tag, 400-mg-Grenze und Warnung, wenn es für den Schlaf zu spät wird.
- **Extras als Kacheln** mit Live-Status, einzeln ausblendbar.
- **Körperfett** nach der Navy-Methode (Hals, Taille, Hüfte) mit Kategorie und Verlauf; rechnet bei jeder neuen Messung mit.
- **Hamster-Begleiter**: oben auf Heute mit Sprechblase, guckt sonst unten am Rand raus. Wird mit dem Level muskulöser (5 Stufen), Laune hängt an der Streak. Name änderbar, abschaltbar.

Neu in 2.6.0: **Profil und Spind neu, Bild zuschneiden, Einstellungen aufgeräumt**

- **Profilbild zuschneiden**: verschieben, zoomen, drehen. Profil direkt am Kopf bearbeiten (Bild, Name, Titel).
- **Profil aufgeräumt**: Level im Kopf, Reiter Übersicht / Erfolge / Spind; die Abzeichen-Sammlung ist raus (Punkte bleiben).
- **Spind neu**: Vorschau gesperrter Teile, Seltenheit (Gewöhnlich bis Legendär), neue animierte Rahmen und Banner, Aura, Namensfarbe (auch für Freunde sichtbar), eigene Effekte für Abhaken, Rekord und Level-Aufstieg, Saison-Teile, Sets.
- **Kreatin & Supplements** direkt auf Heute abhaken.
- **Einstellungen** in 5 Gruppen, Versionsnummer und „Was ist neu“.

Neu in 2.5.0: **Erholung neu, Vorher/Nachher, Profilbild repariert**

- **Erholung komplett neu**: Erholungswert von 0 bis 100 mit klarer Ansage (hart, normal, locker) und dem passenden Training für heute.
- **Check-in in 10 Sekunden**: Schlaf mit + und −, Energie und Stimmung per Smiley. Speichert sofort.
- **Neuer Körper**: durchgehende Figur vorne und hinten, Farbe fließend von „erholt sich“ bis „bereit“. Muskel antippen zeigt Details. Muskelkater-Eingabe entfernt.
- **Schlaf**: 14 Nächte, Schnitt, Schlafziel und Schlafschuld der Woche.
- **Schritte automatisch** aus Google Fit, Samsung Health, Fitbit, Garmin & Co. über Health Connect: „Verbinden“ direkt an der Schritte-Zeile, danach kommen sie beim Öffnen der App von selbst. Schrittziel als Tagesziel (+10 Punkte), von Hand eintragen geht weiterhin.
- **Mit Google anmelden**: Ein Tipp statt E-Mail und Passwort (Android über die Kontoauswahl vom Handy, iPhone/Web über das Google-Fenster). Gleiche Gmail-Adresse = gleiches Konto.
- **Streak am Ruhetag**: Proteinziel **und** Schrittziel sichern den Tag (gilt ab dem 27.12.2026, frühere Tage bleiben wie sie sind).
- **Vorher/Nachher**: Fortschrittsfotos mit Schieberegler vergleichen.
- **Sicherung sichtbar**: Im Profil steht, wann zuletzt automatisch gesichert wurde (oder dass noch kein Konto eingerichtet ist).
- **Behoben**: Profilbild, Fortschritts- und Mahlzeit-Fotos kamen auf Android manchmal nicht an.

Neu in 2.4.0: **Erfolge, Kopf an Kopf, Zeitübungen**

- **Erfolge** mit Bronze, Silber, Gold und Platin (Trainings, Tonnen, Tage-Streak, Rekorde, Wochenziel, Proteintage, Kraft-Meilensteine). Jede Stufe bringt Punkte.
- **Leistungs-Rahmen** (100 kg Bankdrücken, 1000 Tonnen, 365 Tage Streak, Platin-Erfolg) und **animierte Banner** (Plasma, Legende).
- **Tagesbonus** beim ersten Öffnen am Tag (5 bis 50 Punkte, manchmal ein Glückstag).
- **Training**: Mini-Kurve des 1RM an jeder Übung, **Zeitübungen** mit Stoppuhr (Plank, Dead Hang …), **Cardio** direkt im Training eintragen.
- **Trainingsjahr** als Heatmap im Verlauf.
- **Kopf an Kopf**: Monatsbestwerte der großen Übungen im Freundesprofil als Kurve gegeneinander.
- **Rezepte**: Vorlagen mit Portionen, eingetragen wird eine Portion.
- **Supplement-Erinnerung** (z. B. Kreatin) zur gewählten Uhrzeit, nur wenn noch etwas offen ist (Android).

Neu in 2.3.0: **Profilbild, Banner und eigener Plan**

- **Profilkopf** mit Profilbild, freigeschaltetem Rahmen, Banner und Titel. Freunde sehen dein Bild, Rahmen, Banner und Titel.
- **Banner** als neue Kategorie im Spind (Abendrot bis Champion), freischaltbar über Level, Streak, Trainings, Rekorde und Prestige.
- **Schloss** an allen gesperrten Farben und Spind-Teilen.
- **Einrichtung**: „Eigenen Plan erstellen“ öffnet direkt den Vorlagen-Editor. Behoben: „Eigene Vorlagen“ ließ die Einrichtung abstürzen.

Neu in 2.2.0: **Punkte fürs Erreichen, schlankeres Training, Rangliste**

- **Keine Quests mehr**: Punkte gibt es fürs Erreichen. Tagesziele (Training, Protein, Wasser, Supplements) und Wochenziel. Frühere Quest-Punkte bleiben erhalten.
- **Heute**: „Zu erledigen“ steht ganz oben. **Level** mit Fortschritt oben auf jeder Seite.
- **Übungskarten schlanker**: Verschieben, Austauschen, Superset, Einseitig und Notiz stecken im ⋯-Menü. Einseitige Übungen haben nur eine Wdh-Zahl (pro Seite).
- **Maschinen**: Plattengröße und Übersetzung (z. B. Kabelzug 2:1) pro Übung. Du trägst ein, was am Stapel steht, die App rechnet das echte Gewicht.
- **Pausenleiste** mit −15 s, +30 s und Überspringen. Steigerungs-Vorschlag nur noch als dezente Zeile.
- **Design**: dunkel als Standard, einheitliche Karten. Keine Beispieldaten mehr.
- **Freunde**: Rangliste nach Woche, Level oder Streak und eine kleine Zeile, wer zuletzt trainiert hat (abschaltbar).
- **Meine Woche teilen** als Story-Bild, **Foto zu Mahlzeiten** (bleibt auf dem Gerät), **Widget** für den Startbildschirm (Android, optional).
- **Health Connect und Uhr** nur, wenn in den Einstellungen eingeschaltet.

Neu in 2.1.0: **Freunde, gemeinsam trainieren, aufgeräumte Einstellungen**

- **Leiste neu**: Heute in der Mitte, Training links daneben, Profil ganz rechts. Die App startet immer auf Heute (außer ein Training läuft).
- **Einstellungen** als übersichtliche Liste mit Unterseiten: Profil und Ziele, Training, Ernährung, Erinnerungen, Konto und Freunde, Aussehen und Sprache, Daten und Backup.
- **Freunde über das Konto**: eigener Freundescode, Freunde sehen sich automatisch gegenseitig. Liste mit Level, Streak und Trainings der Woche, Vergleich Seite an Seite (Punkte, Streak, Volumen, Bestwerte).
- **Zusammen trainieren**: Freund antippen, Vorlage wählen, Einladung geht raus. Der andere sieht sie auf Heute und tippt „Mitmachen“: sein Training startet mit derselben Vorlage und ist live verbunden. Übungen des Partners lassen sich auch später übernehmen.
- **Vergleich nach dem Training**: Sätze, Volumen, Rekorde und bester Satz je gemeinsamer Übung, wird nachgeladen, solange der andere noch trainiert.
- **Einrichtung beim ersten Start**: Name, Ziel, Gewicht und Trainingstage ergeben Kalorien, Protein, Wasser, Wochenziel und einen passenden Plan.
- **Fertige Pläne**: Ganzkörper, Oberkörper/Unterkörper, Push/Pull/Beine.
- **Wochenrückblick** am Sonntag um 19 Uhr als Benachrichtigung (App).
- Alter Planer- und Fokus-Code entfernt.

Neu in 2.0.0: **Upcurve, die reine Gym-App**

- **Neuer Name und neue Tabs**: Heute, Training (mit Verlauf und Fortschritt), Essen, Erholung, Profil.
- **Raus**: Planer mit Kalender, Aufgaben, Schule, Arbeit und Volleyball sowie die Fokus-Sperre. Die App braucht dadurch keine Bedienungshilfen- und Nutzungsdaten-Berechtigung mehr. Alte Einträge bleiben gespeichert und zählen weiter für deine Punkte.
- **Tages-Streak** 🔥: Ein Tag zählt, wenn du trainierst oder an einem Ruhetag dein Proteinziel schaffst. Jede Woche mit erfülltem Wochenziel bringt einen Streak-Schutz ❄ (max. 2), der einen verpassten Tag rettet. Meilensteine bei 3, 7, 14, 30, 60, 100, 200 und 365 Tagen.
- **Tages-Quests**: drei kleine Aufgaben pro Tag (Training, Proteinziel, Wasser, Mahlzeiten, Supplements, Schlaf, Gewicht) mit Tagesbonus.
- **Kraft-Meilensteine** für Bankdrücken, Kniebeugen, Kreuzheben, Schulterdrücken, Langhantelrudern, Klimmzüge und Dips.
- **Level bis 100** mit neuen Titeln, **Prestige** ab Level 50, neue Spind-Belohnungen (Flammenring, Prestige-Stern, Glut, Eis). Der Level-Aufstieg zeigt auch neue Streak- und Kraft-Meilensteine.

Neu in 1.14.1: **Fester Signaturschlüssel.** Ab dieser Version lassen sich Updates einfach über die installierte App installieren. Einmalig muss die alte Version deinstalliert werden (vorher synchronisieren oder exportieren).

Neu in 1.14.0: **Essen neu gestaltet und flüssigere App**

- **Tagebuch** mit festen Karten für Frühstück, Mittagessen, Abendessen und Snack. Mit „+“ direkt in die richtige Mahlzeit eintragen, Einträge antippen zum Bearbeiten (Menge, Mahlzeit, Werte).
- **Vorlagen** als eigener Bereich: Gerichte separat anlegen, Zutaten aus der Datenbank, per Barcode, online oder von Hand, Mengen in Gramm anpassen, einer Mahlzeit zuordnen (oder „Jede Mahlzeit“).
- Vorlage eintragen: Mahlzeit und Portionen (0,5 bis 3×) wählen. In jeder Mahlzeit-Karte gibt es „Vorlage“ und „Als Vorlage merken“.
- **Weichere Animationen**: Fenster gleiten rein und raus, Balken und Ringe laufen sanft auf neue Werte, neue Einträge blenden ein, gelöschte klappen zu, Hinweise gleiten statt aufzuploppen.

Neu in 1.13.0: **Web-App fürs iPhone und neues Icon**

- **Gym Tracker auf dem iPhone/iPad**: In Safari https://toniammersee.github.io/Gym/ öffnen → Teilen → „Zum Home-Bildschirm“. Läuft dann im Vollbild und auch offline. Mit der Synchronisierung (gleiches Konto) hast du dieselben Daten wie auf Android.
- Barcode-Scanner funktioniert jetzt auch im Browser auf dem iPhone (mitgelieferter Scanner, ohne Internet).
- Neues App-Icon: Aufwärtskurve.
- Auf dem iPhone nicht möglich: Apps sperren und Bildschirmzeit messen (lässt Apple nur App-Store-Apps zu), Apple Health, Pausen-Timer im Sperrbildschirm und geplante Erinnerungen. Der Fokus-Tab zeigt dort die Werte vom Android-Handy.

Neu in 1.12.0: **Fokus gegen Doomscrolling und Durchziehen-Übersicht**

- **Durchziehen** (Planer → Heute, ganz oben): Wochen-Score von 0 bis 100 über Gym, Ernährung, Schlaf, Wasser, Supplements, Aufgaben und Handyzeit. Pro Tag ein Feld (grün, gelb, rot), Vergleich zur Vorwoche, Stärke, Schwachstelle und ein konkreter Coach-Tipp.
- **Fokus** (Planer → Fokus): Bildschirmzeit heute und der letzten 7 Tage, meistgenutzte Apps, Social-Media-Zeit und wie oft du widerstanden hast.
- **Apps sperren**: ganz, mit Tageslimit (15 bis 90 Minuten) oder nur in Fokuszeiten. „Social-Media-Apps vorschlagen“ sperrt TikTok ganz und begrenzt den Rest auf 30 Minuten.
- **Reels und Shorts sperren**: nur der Kurzvideo-Bereich von Instagram und YouTube wird blockiert, Feed, Nachrichten und normale Videos bleiben offen.
- **Fokuszeiten** wie Schlafenszeit oder Schule, auch über Mitternacht.
- **Freigabe mit Hürde**: 20 oder 60 Sekunden warten, dann 5 Minuten frei, höchstens 1 oder 3 Mal am Tag. Im strengen Modus gibt es gar keine Freigabe.
- Die Bildschirmzeit wird mit dem Tablet synchronisiert, wenn die Synchronisierung an ist.

Einrichtung auf dem Handy (einmalig, die App führt durch): „Nutzungsdatenzugriff“ für Gym Tracker erlauben und unter Bedienungshilfen den Dienst „Gym Tracker Fokus“ einschalten. Weil die APK nicht aus dem Play Store kommt, zeigt Android 13 und neuer den Schalter erst grau („Eingeschränkte Einstellung“). Dann unter App-Info → ⋮ → „Eingeschränkte Einstellungen zulassen“ freigeben. Der Dienst speichert und sendet keine Inhalte, nur einen Zähler, wie oft gesperrt wurde.

Neu in 1.11.0: **Motivation und gemeinsames Training**

- **Level-System neu**: Ränge alle 10 Level (Bronze, Silber, Gold, Platin, Diamant, Meister, Legende) mit Wappen, neue Titel bis Level 50 und mehr Punktequellen (Quests, Ziel-Meilensteine, Volleyball-Termine, erledigte Aufgaben). Unter „Woher kommen meine Punkte?“ siehst du die Aufteilung.
- **Wochen-Quests**: jeden Montag drei neue Aufgaben aus deinen Daten (z. B. Trainings, Sätze, Volumen, Rekord, Protein, Schlaf) plus Wochenbonus.
- **Spind**: freischaltbare Farben, Hintergründe (OLED, Carbon, Aurora, Sonnenuntergang, Neon-Raster, Galaxie), animierte Level-Rahmen (Bronze bis Regenbogen), Effekte (Konfetti, Sterne, Herzen, Flammen, Goldregen, Feuerwerk) und wählbare Titel. Freigeschaltet wird über Level, Quests, Serien, Rekorde und Trainings.
- **Animationen**: Partikel und Vibration beim Abhaken, Rekord-Banner mit Effekt direkt im Training, Punkte zählen in der Auswertung hoch, Level-Aufstieg und neue Freischaltungen als Vollbild, Serien-Flamme.
- **Saisonziele**: Ziel mit Datum (z. B. Bankdrücken 120 kg bis zum Sommer), vier Meilensteine mit Punkten, Zeitstrahl, „im Plan“ oder „hinter Plan“ und nötiges Tempo pro Woche.
- **Teilen als Bild**: Jahresrückblick als Story-Bild (1080 × 1920) und jedes Training als Bild (1080 × 1350).
- **Übungs-Animationen**: schematischer Bewegungsablauf in der Übungsinfo, offline.
- **Trainingspartner**: zwei Handys, ein Training. Code teilen, dann seht ihr live Übung, letzten Satz, Sätze, Volumen und Rekorde des anderen und könnt euch anfeuern. Braucht ein Konto (Synchronisierung).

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

- `www/index.html`: Gerüst der App, Stil in `www/css/app.css`, Code in `www/js/*.js` (ohne Build-Schritt)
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

Den Schlüssel erzeugst du einmalig so (Passwort und Alias müssen genau so bleiben):

```
keytool -genkeypair -keystore gym-tracker.keystore -storetype PKCS12 -storepass android -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Gym Tracker"
base64 -w0 gym-tracker.keystore   # dieser Text kommt ins Secret
```

`scripts/prepare-android.sh` setzt den Schlüssel ausdrücklich als Signatur, und die CI prüft nach jedem Bau, ob die APK damit signiert ist. Ist das Secret kaputt, schlägt der Bau fehl, statt still einen neuen Schlüssel zu nehmen.

## Synchronisierung einrichten

Backend ist das Firebase-Projekt **gymapp-55e4e** (Authentication mit E-Mail/Passwort und Firestore). Die Konfiguration liegt im Repository:

- `firebase.json`, `.firebaserc`: Projekt, E-Mail/Passwort-Anmeldung, Firestore
- `firestore.rules`: Jedes Konto darf nur `users/{uid}/gt/*` lesen und schreiben, nur mit den erlaubten Feldern. Alles andere ist verboten.
  Für den Trainingspartner gibt es zusätzlich `partner/{code}/m/{uid}`: Angemeldete mit dem 8-stelligen Code dürfen lesen, schreiben darf jeder nur sein eigenes Dokument mit festen Feldern (Name, Übung, letzter Satz, Sätze, Volumen, Rekorde, Ereignisse, Anfeuern, Zeit, fertig).
- `google-services.json`: die registrierte Android-App (`de.gymtracker.app`). `scripts/prepare-android.sh` kopiert sie nach `android/app/` und erzeugt daraus `www/firebase-config.js`, sodass die App ohne Einfügen direkt die Anmeldung zeigt.

Im Projekt eingerichtet sind: die Android-App `de.gymtracker.app`, die Anmeldung mit E-Mail/Passwort, die Firestore-Datenbank `(default)` in `eur3` (kostenloser Tarif) und die Regeln aus `firestore.rules`. Regeln oder Anmeldung nach einer Änderung neu veröffentlichen:

```bash
npx -y firebase-tools@latest login
npx -y firebase-tools@latest deploy --only firestore,auth --project gymapp-55e4e
```

In der App: oben auf **Nur lokal** tippen. Auf dem ersten Gerät (dem mit deinen Daten) **Konto erstellen**, auf dem zweiten mit derselben E-Mail **Anmelden** und **Cloud-Daten übernehmen** wählen. Oben rechts steht dann „Synchronisiert“. Fotos werden nicht abgeglichen.

Testen ohne echtes Projekt: `npx -y firebase-tools@latest emulators:start --project demo-gym` startet Auth und Firestore lokal mit denselben Regeln.

## Web-App (PWA)

Der Ordner `www` wird bei jedem Push auf main mit `.github/workflows/pages.yml` auf GitHub Pages veröffentlicht (https://toniammersee.github.io/Gym/). Einmalig im Repository unter Settings → Pages bei „Source“ **GitHub Actions** wählen. `www/sw.js` hält die App offline bereit; die Seite selbst wird immer zuerst frisch geladen, Updates kommen also sofort an.

## Hinweise

- Alle Daten liegen lokal auf dem Handy. Über Einstellungen (Regler-Symbol oben rechts) kannst du ein Backup speichern und wieder einlesen.
- Erinnerungen, Barcode-Scan, Health Connect und der Timer im Sperrbildschirm funktionieren nur in der installierten App. Die Produktsuche braucht Internet (Open Food Facts).
- Health Connect ist ab Android 14 eingebaut. Auf älteren Handys bietet die App an, es aus dem Play Store zu installieren.
- Für den Play Store braucht es eine signierte Release-Version und einen eigenen Paketnamen in `capacitor.config.json`.
