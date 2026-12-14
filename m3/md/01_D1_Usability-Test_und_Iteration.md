# Deliverable D1: Usability-Test, Messwerte & Iteration

**Studio EngineFans** · Projekt **OnlyCars** (Werkstatt-App für Kunden und Werkstatt)  
**Team & Rollen:** Felix (Moderation) · Gregory (Protokoll & Schreiben) · Demian (Zeitmessung & Klick-Zählung)  
**Milestone:** M3 – Testprotokoll & Spezifikation · **Datum:** 14. Dezember 2026  
**Getestete Prototypen:**  
- **Testrunde 1 (Mid-Fi):** Klickbarer Prototyp `OnlyCars-Prototyp-Farbe.html` (Screens `K01`–`K13`, `W00`–`W15`)  
- **Testrunde 2 (HiFi-Wiederholung):** HiFi-Grundgerüst (`index.html`, `pages/termin.html`, `pages/termine.html`, `pages/login.html`)

---

## 1. Testplanung: Ziele, Messwerte & Rollen

Der Usability-Test prüft sowohl die **Benutzerfreundlichkeit** (Verständlichkeit, Orientierung, Fehlervermeidung) als auch die **Business-Effizienz** (Durchlaufzeit, Klickanzahl, Selbstbedienungsrate ohne telefonische Rückfragen).

### 1.1 Rollenverteilung im Test

| Rolle | Zuständigkeit | Besetzung |
|---|---|---|
| **Moderation** | Begrüssung, Aufgaben vorlesen, Thinking-Aloud begleiten, keine Lösungshilfen geben | Felix |
| **Protokollführung** | Beobachtungen, Zitate, Stolpersteine und Probleme pro Screen festhalten | Gregory |
| **Zeit- & Klickmessung** | Stoppuhr pro Flow, Klicks zählen, Abbrüche und Hilfe-Impulse erfassen | Demian |
| **Testperson Runde 1 (Mid-Fi)** | Externe Testperson aus Fremdteam (unvoreingenommen) | *[Name / Fremdteam eintragen]* |
| **Testperson Runde 2 (HiFi)** | Externe Testperson aus Fremdteam (Wiederholung nach Iteration) | *[Name / Fremdteam eintragen]* |

### 1.2 Festgelegte Messwerte & Quantitative Ziele

Die Zielwerte leiten sich direkt aus den Anforderungen und User Stories des Analyse-Dossiers ab (insbesondere **US2**: Buchung in unter 2 Minuten ohne Konto, **US6/US7**: effiziente Werkstattplanung).

| Messwert | Beschreibung | Ziel Kunden-Flow (1A + 1B) | Ziel Werkstatt-Flow (2A + 2B) | Business-Effizienz-Bezug |
|---|---|---|---|---|
| **Aufgabenzeit** | Dauer vom Start bis zum Erreichen des Ziels | 1A ≤ 2:00 Min. / Gesamt ≤ 3:30 Min. | 2A ≤ 0:45 Min. / Gesamt ≤ 2:30 Min. | Schnelle Online-Buchung reduziert Telefonanrufe |
| **Klicks** | Anzahl Klicks/Taps bis zur Zielerreichung | 1A ≤ 10 Klicks / Gesamt ≤ 14 Klicks | Gesamt ≤ 10 Klicks | Minimaler Aufwand verhindert Abbrüche |
| **Fehler / Stolpersteine** | Fehlklicks, falsche Screen-Wahl, Missverständnisse | 0 kritische Fehler, ≤ 1 leichter Stolperstein | 0 kritische Fehler, ≤ 1 leichter Stolperstein | Hohe Erst-Erfolgsquote ohne Rückfragen |
| **Hilfe nötig (Ja/Nein)** | Musste die Moderation eingreifen? | Nein | Nein | Echte Self-Service-Fähigkeit |
| **Abbruchquote** | Anteil abgebrochener Aufgaben | 0 % | 0 % | Kein Verlust potenzieller Buchungen |

---

## 2. Testszenarien (Aufgaben & Erfolgskriterien)

### Test 1: Kunden-Flow (Termin buchen & verschieben)

- **Szenario 1A (Buchung):**  
  *«Du hast noch Sommerreifen montiert und es ist bereits Winter. Du möchtest online einen Reifenwechsel bei OnlyCars buchen.»*
  - **Startpunkt:** Startseite (`K01` / `index.html`)
  - **Ziel:** Buchungsbestätigung erreicht (`K06` / Bestätigungs-Modal in `pages/termin.html`)
  - **Erfolgskriterium:** Leistung *Reifenwechsel* gewählt, freies Datum und Uhrzeit selektiert, Fahrzeug-/Kontaktdaten geprüft und Buchung verbindlich abgeschlossen.

- **Szenario 1B (Verschiebung):**  
  *«Du hast am 08. Dezember einen wichtigen Arzttermin und musst deinen bestehenden Werkstatttermin verschieben.»*
  - **Startpunkt:** Startseite (`K01`) bzw. Kundenbereich (`K08` / `pages/termine.html#customer`)
  - **Ziel:** Terminverschiebung angestossen und gespeichert (`K03` über *Meine Termine* / Verschieben-Modal im HiFi)
  - **Erfolgskriterium:** Betroffenen Termin unter *Meine Termine* gefunden und den Verschieben-Prozess gestartet bzw. neuen Termin gespeichert.

### Test 2: Werkstatt-Flow (Mitarbeitende)

- **Szenario 2A (Termin bestätigen):**  
  *«Du bist Mitarbeitender bei OnlyCars und musst den nächsten offenen Kundentermin bestätigen.»*
  - **Startpunkt:** Login Werkstatt (`W00` / `pages/login.html?role=staff`) → Dashboard (`W01`)
  - **Ziel:** Terminstatus auf *Bestätigt* gesetzt (`W04` / Bestätigen-Aktion in `W01`/`W02`/`W03`)
  - **Erfolgskriterium:** Nächsten offenen Termin (*Marko Lück, 09:00 Uhr*) geöffnet und erfolgreich bestätigt.

- **Szenario 2B (Öffnungszeiten / Schliessung):**  
  *«Ein Mitarbeitender heiratet am Freitag und die ganze Werkstatt bleibt geschlossen. Passe die Öffnungszeiten entsprechend an.»*
  - **Startpunkt:** Werkstattbereich (`W01` / `W04`)
  - **Ziel:** Freitag geschlossen bzw. Ausnahme eingetragen und gespeichert (`W08`)
  - **Erfolgskriterium:** Menüpunkt *Öffnungszeiten* gefunden, Freitag deaktiviert (Checkbox *Geschlossen*) und Änderung gespeichert.

---

## 3. Testprotokolle Runde 1 (Mid-Fi-Prototyp `OnlyCars-Prototyp-Farbe.html`)

### Protokoll Testrunde 1A/1B – Kunden-Flow

| Kriterium | Messwert / Ergebnis |
|---|---|
| **Testobjekt** | `OnlyCars-Prototyp-Farbe.html` (Screens `K01`–`K13`) |
| **Testperson** | Fremdteam-Testperson *(Kürzel/Name ergänzen)* |
| **Gesamtzeit (1A + 1B)** | **05:20 Min.** *(inkl. freiem Erkunden weiterer Bereiche)* |
| **Klicks** | **14 Klicks** *(inkl. explorativem Klicken über den eigentlichen Auftrag hinaus)* |
| **Fehler / Stolpersteine** | 0 Blocker; 1 Erwartungsabweichung (fehlende Einstellungen im Kundenprofil) |
| **Hilfe nötig** | **Nein** |
| **Abbruchquote** | **0 %** (beide Aufgaben erfolgreich abgeschlossen) |

**Beobachtungen & Feedback:**
- Die Benutzeroberfläche wurde als sehr intuitiv, ruhig und übersichtlich beschrieben.
- Die Testperson fand die Buchung und *Meine Termine* ohne Zögern und erkundete aus eigenem Interesse zusätzliche Bereiche (daher 14 Klicks und 05:20 Min. Gesamtdauer).
- **Vermisste Funktion:** Allgemeine *Einstellungen* im Kundenprofil fehlten. Die Testperson merkte an, dass zwar unklar sei, wofür genau sie im MVP benötigt würden, sie diese aber aus Gewohnheit von anderen Web-Apps unter *Mein Profil* erwarte.

---

### Protokoll Testrunde 2A/2B – Werkstatt-Flow

| Kriterium | Messwert / Ergebnis |
|---|---|
| **Testobjekt** | `OnlyCars-Prototyp-Farbe.html` (Screens `W00`–`W15`) |
| **Testperson** | Fremdteam-Testperson *(Kürzel/Name ergänzen)* |
| **Gesamtzeit (2A + 2B)** | **05:20 Min.** |
| **Klicks** | **9 Klicks** *(direkter, effizienter Durchlauf)* |
| **Fehler / Stolpersteine** | 0 Blocker; 1 mittleres Verständnisproblem bei `W06` (Fahrzeuge) |
| **Hilfe nötig** | **Nein** |
| **Abbruchquote** | **0 %** (beide Aufgaben erfolgreich abgeschlossen) |

**Beobachtungen & Feedback:**
- Ablauf und Oberfläche wurden ebenfalls als sehr intuitiv und klar strukturiert bewertet.
- **Verwirrung unter «Fahrzeuge» (`W06`):** Die Testperson nahm an, die dort gelisteten Fahrzeuge befänden sich *aktuell physisch in der Werkstatt / auf dem Hof*. Tatsächlich handelt es sich jedoch um die Kundenfahrzeug-Stammdatenbank (damit Mitarbeitende vorab wissen, welches Fahrzeug zum Termin erscheint).
- **Wunsch / Idee:** Unterstützung für mehrere Garagen / Standorte wurde angesprochen.

---

## 4. Auswertung & Probleme nach Schweregrad

| Nr. | Schweregrad | Problem / Erkenntnis | Betroffener Screen | Einordnung & Business-Auswirkung |
|---|---|---|---|---|
| **P1** | **Mittel (Verständnis)** | Unklare Bedeutung der Fahrzeugliste: Mitarbeitende interpretieren Fahrzeuge als *«aktuell auf dem Hof / in der Halle»* statt als gespeicherte Kundenfahrzeuge. | `W06` (Werkstatt · Fahrzeuge) | Kann im Werkstattalltag zu Fehlannahmen über belegte Hebebühnen führen; durch präzises Wording, Einleitungstext und Spalte *Nächster Termin* schnell lösbar. |
| **P2** | **Gering (Erwartung)** | Fehlende Einstellungen im Kundenbereich: Nutzende erwarten nach dem Login unter *Mein Profil* einen Bereich für Kontodaten, Passwort und Benachrichtigungen. | `K07` / Navigation Kunde | Typisches Mental Model von Web-Apps; im Mid-Fi führte *Mein Profil* immer zurück zum Login (`K07`). |
| **P3** | **Gering / Idee (Scope)** | Wunsch nach Standortwahl bzw. Verwaltung mehrerer Filialen/Garagen. | `K01` / `W01` (Gesamtsystem) | Sinnvoller Ausbauwunsch für V2, jedoch bewusst Out-of-Scope für den aktuellen MVP-Einzelstandort Zürich. |
| **P4** | **Effizienz (Beobachtung)** | Gesamtdauer im Kunden-Flow betrug 05:20 Min. (Ziel Buchung ≤ 2:00 Min.), u. a. wegen explorativem Klicken; im HiFi zusätzlich gezielt reine Aufgabenzeit pro Teilszenario (1A / 1B getrennt) messen. | `K01`–`K06` | Ermöglicht im HiFi-Re-Test einen präzisen Business-Effizienz-Vergleich gegen das 2-Minuten-Ziel (US2). |

---

## 5. Auswirkungen auf Dossier & Konkrete Iteration (B3)

Alle Erkenntnisse aus Testrunde 1 wurden direkt ins Analyse-Dossier (M3-Update) und ins HiFi-Grundgerüst überführt:

| Bereich | Konkrete Änderung / Iteration | Umsetzung im HiFi-Prototyp (`index.html`, `pages/`, `app.js`) |
|---|---|---|
| **Personas (A1)** | Bestehende Personas bestätigt (0 % Abbruch). Bei **Daniel Berisha** ergänzt: schlägt vor dem Termin Fahrzeugstammdaten & Kontrollschild nach (klare Trennung von Live-Hallenbelegung). | `W06` zeigt Kundenfahrzeug-Stammdaten inkl. Kontrollschild, Kilometerstand und *Nächster Termin*. |
| **User Stories (A4)** | Bestehende US1–US8 bestätigt. **Neue User Story US9** ergänzt (Kontoeinstellungen für registrierte Kunden). **Multi-Standort-Verwaltung** im Backlog als Future-Scope (Won't / V2) dokumentiert. | `K14 · US9` als Tab *Profil & Einstellungen* in `pages/termine.html` umgesetzt. |
| **Struktur / IA (A5)** | Im Kundenbereich getrennte Sicht für Gäste vs. Profil/Einstellungen (`K14`). Im Werkstatt-Menü `W06` umbenannt von *Fahrzeuge* zu *Gespeicherte Fahrzeuge*. | Navigation in `pages/termine.html` aktualisiert (`K14 · US9`, `W06 Gespeicherte Fahrzeuge`). |
| **Iteration 1 (`W06`)** | Titel *«Gespeicherte Kundenfahrzeuge»*, erklärender Einleitungstext (*«keine Live-Belegungsübersicht physischer Werkstattplätze»*) und neue Spalte *«Nächster Termin»*. | Vollständig umgesetzt in `app.js` (`renderStaffView("vehicles")`). |
| **Iteration 2 (`K14`)** | Eigene Profil- & Einstellungsseite für Kontaktdaten, Passwortänderung (min. 8 Zeichen) und Benachrichtigungs-Präferenzen. | Vollständig umgesetzt in `pages/termine.html` & `app.js` (`renderCustomerProfile`). |
| **Iteration 3 (Standort)** | Transparenter Einzelstandort-Hinweis (*Werkstrasse 12 · 8005 Zürich · Einzelstandort*) auf Startseite, Werkstatt-Header und Hilfe (`W15`). | Vollständig umgesetzt in `index.html`, `pages/termine.html`, `app.js`. |
| **Iteration 4 (Test- & M1-Lücken)** | Direkte *Verschieben*-Funktion in `K08`, direkte *Bestätigen*-Aktion in `W01`/`W02`/`W03`, *Lesehilfe* (US8: A/A+/A++, Kontrast, Vorlesen), *Symptom-Auswahl* bei Reparatur (US3), *Ersatzfahrzeug*-Anfrage (AF-06) und *Rückruf-Formular* (AF-10). | Vollständig umgesetzt in `index.html`, `pages/termin.html`, `pages/termine.html`, `app.js`, `styles.css`. |

---

## 6. Wiederholung am HiFi-Prototyp & Vorher-Nachher-Vergleich (Testrunde 2)

> **Hinweis für die Durchführung (3-Punkte-Kriterium D1):**  
> Der HiFi-Prototyp enthält bereits alle Iterationen aus Abschnitt 5 sowie realistische Startdaten (*Marko Lück 09:00 Uhr Offen*, *Luca Meier Bestätigt*, *Margrit Keller Reparatur Offen*). Die Demo-Daten lassen sich jederzeit im Werkstattbereich unter **Hilfe (`W15`) → «Demo zurücksetzen»** auf den Ausgangszustand zurückstellen.  
> **Bitte nach dem realen Durchlauf am HiFi-Prototyp die `[Eintragen]`-Felder mit den tatsächlich gemessenen Werten ausfüllen.**

### 6.1 Protokoll Testrunde 2 – HiFi-Prototyp (`index.html` / `pages/`)

| Metadaten | Wert |
|---|---|
| **Datum & Ort** | *[TT.MM.2026, Ort eintragen]* |
| **Gerät & Browser** | *[z. B. Laptop / iPad / Smartphone, Chrome/Safari]* |
| **Testperson (Fremdteam)** | *[Name / Kürzel Fremdteam eintragen]* |
| **Rollen** | Moderation: Felix · Protokoll: Gregory · Zeit/Klicks: Demian |
| **Getestete Buchungsvariante** | *[Variante 1 (Wizard) / Variante 2 (One-Page) / Variante 3 (Schnellbuchung)]* |

| Szenario | Zeit (HiFi) | Klicks (HiFi) | Fehler / Stolpersteine | Hilfe nötig? | Erfolg? | Konkrete Beobachtungen |
|---|---|---|---|---|---|---|
| **1A: Reifenwechsel buchen** | *[MM:SS]* | *[Anzahl]* | *[Anzahl / Beschreibung]* | *[Ja/Nein]* | *[Ja/Nein]* | *[Notizen zu Kalender, Inline-Validierung, Bestätigung]* |
| **1B: Termin verschieben** | *[MM:SS]* | *[Anzahl]* | *[Anzahl / Beschreibung]* | *[Ja/Nein]* | *[Ja/Nein]* | *[Notizen zu Meine Termine → Verschieben-Modal]* |
| **Zusatzcheck K14 (Profil)** | *[MM:SS]* | *[Anzahl]* | *[Anzahl / Beschreibung]* | *[Ja/Nein]* | *[Ja/Nein]* | *[Findet Testperson Profil & Einstellungen sofort?]* |
| **2A: Termin Marko Lück bestätigen** | *[MM:SS]* | *[Anzahl]* | *[Anzahl / Beschreibung]* | *[Ja/Nein]* | *[Ja/Nein]* | *[Notizen zu Login → W01/W02 → Bestätigen]* |
| **2B: Freitag schliessen (W08)** | *[MM:SS]* | *[Anzahl]* | *[Anzahl / Beschreibung]* | *[Ja/Nein]* | *[Ja/Nein]* | *[Notizen zu Öffnungszeiten-Formular & Feedback]* |
| **Zusatzcheck W06 (Fahrzeuge)** | – | – | *[Verstanden? Ja/Nein]* | *[Ja/Nein]* | *[Ja/Nein]* | *[Wird klar erkannt, dass es gespeicherte Stammdaten sind?]* |

### 6.2 Vorher-Nachher-Vergleich (Mid-Fi vs. HiFi)

| Kennzahl | Zielwert (Definition) | Runde 1: Mid-Fi (`OnlyCars-Prototyp-Farbe.html`) | Runde 2: HiFi (`index.html` / `pages/`) | Veränderung (Delta) & Bewertung |
|---|---|---|---|---|
| **Zeit Kunden-Flow (1A + 1B)** | ≤ 3:30 Min. (1A ≤ 2:00) | 05:20 Min. *(inkl. Exploration)* | *[MM:SS eintragen]* | *[z. B. −X:XX Min. / Ziel erreicht]* |
| **Klicks Kunden-Flow (1A + 1B)** | ≤ 14 Klicks (1A ≤ 10) | 14 Klicks *(inkl. Exploration)* | *[Anzahl eintragen]* | *[Delta eintragen]* |
| **Zeit Werkstatt-Flow (2A + 2B)** | ≤ 2:30 Min. | 05:20 Min. | *[MM:SS eintragen]* | *[Delta eintragen]* |
| **Klicks Werkstatt-Flow (2A + 2B)** | ≤ 10 Klicks | 9 Klicks | *[Anzahl eintragen]* | *[Delta eintragen]* |
| **Verständnisproblem W06** | 0 Missverständnisse | Ja (Schweregrad: Mittel) | *[Gelöst? Ja/Nein]* | Iteriert durch Titel, Erklärungstext & Spalte *Nächster Termin* |
| **Erwartung Kunden-Einstellungen** | Vorhanden (`K14`) | Fehlte (Schweregrad: Gering) | *[Gelöst? Ja/Nein]* | Iteriert durch Tab *Profil & Einstellungen (`K14 · US9`)* |
| **Hilfe nötig / Abbruchquote** | Nein / 0 % | Nein / 0 % | *[Ja/Nein / % eintragen]* | *[Fazit eintragen]* |

### 6.3 Fazit & Nächste Schritte nach Runde 2

*[Nach Durchführung von Testrunde 2 in 2–3 Sätzen ergänzen: Wurden P1 und P2 vollständig behoben? Welche Buchungsvariante (1, 2 oder 3) schnitt am effizientesten ab? Gibt es noch Feinschliff-Punkte für M4?]*
