# Änderungsprotokoll (B4 Formulare & B5 Hilfe/Feedback) & KI-Notiz (M4)

**Studio EngineFans** · Projekt **OnlyCars** · **Milestone M4**, 14. Dezember 2026

---

## 1. Kurzes Änderungsprotokoll seit M3 (B4 & B5)

### 1.1 Formular-Spezifikation (B4 – Eingabeformate kennzeichnen)

| Bereich / Datei | Was seit M3 umgesetzt wurde |
|---|---|
| **Alle Formulare (`app.js`: `initFieldEnhancer`)** | Automatische Verknüpfung aller `.field-hint`-, `[data-note-count]`- und `.field-error`-Elemente per `aria-describedby` mit dem zugehörigen Eingabefeld; `aria-required="true"` auf Pflichtfeldern; sauberes `aria-label` ohne Vermischung mit Hinweistexten. |
| **Buchungsformular (`pages/termin.html`, `app.js`)** | Einheitliche **Error Summary** (`.error-summary`, `role="alert"`) oberhalb des Formulars mit klickbaren Sprunglinks zu jedem fehlerhaften Feld (aktualisiert sich live bei Korrektur); persistente **Gruppenfehler** (`setGroupError`) direkt unter Service-Auswahl und Zeitslots; automatische Grossschreibung beim Kontrollschild (`plate`); sichtbarer Erfolgszustand (`.is-valid` mit grünem Rahmen) nach Verlassen korrekt ausgefüllter Formatfelder. |
| **Login & Konto (`pages/login.html`, `app.js`)** | Passwort-**Anzeigen/Verbergen**-Button (`.password-toggle`) bei Passwortfeldern zur Vermeidung von Tippfehlern; sauberes Zurücksetzen alter Fehlerzustände beim Tab-Wechsel. |
| **Portal & Werkstatt (`pages/termine.html`, `app.js`)** | Inline-Feldfehler (`setFieldError`) auch in **Profil & Einstellungen (`K14`)**, **Werkstattkonto (`W14`)**, **Neuer Termin (`W11`)** und **Öffnungszeiten (`W08`)** ergänzt (zuvor teils nur als Toast). |

### 1.2 Hilfe- & Feedback-Konzept (B5 – Hilfe und Feedback integrieren)

| Bereich / Datei | Was seit M3 umgesetzt wurde |
|---|---|
| **Toasts (`app.js`: `showToast`, `styles.css`)** | Anzeigedauer auf **6 s** (Erfolg) bzw. **10 s** (Fehler) erhöht; Pausieren bei Maus-Hover und Tastaturfokus; manueller Schliessen-Button (`×`). |
| **Inline-Formularstatus (`app.js`: `setFormStatus`)** | Nach dem Absenden von **Rückruf (`index.html`)**, **Kundenprofil (`K14`)**, **Öffnungszeiten (`W08`)** und **Werkstattkonto (`W14`)** bleibt eine grüne Statusbox direkt am Formular sichtbar (mit Rückruf-Zeitfenster Mo–Fr 08:00–18:00 Uhr). |
| **Bestätigungs-Modal (`app.js`: `showConfirmation`)** | Ergänzt um den Block **«So geht es weiter»** (3 klare Schritte: aktueller Status *Offen* → Prüfung innert 1 Arbeitstag → Link zu *Meine Termine* & Telefonnummer) sowie automatischen Fokus auf den Modaltitel. |
| **Lesehilfe & Orientierung (`app.js`, `styles.css`)** | Neue Option **«Mehr Abstand & unterstrichene Links»** im Lesehilfe-Panel; aktiver Indikator (`.is-customized`) am `A+`-Button; Screenreader-Ansagen (`announce()`) bei Schrittwechsel, Kalenderwahl und Lesehilfe-Umschaltung; dynamischer Seitentitel (`document.title`) je Wizard-Schritt, Login-Tab und Werkstatt-Ansicht. |

---

## 2. Geprüfte Zustände im HiFi-Prototyp (B5-Checkliste)

Alle im Hilfe- und Feedback-Konzept spezifizierten Zustände sind im HiFi-Prototyp sichtbar und geprüft:

- **Default / Idle:** Formulare mit `*`-Legende, `(optional)`-Labels, Platzhaltern (`z. B. ZH 123 456`) und Format-Hinweisen.
- **Hover / Focus:** Deutliche Button-/Card-Hover-Zustände und 3 px `#005fcc` `:focus-visible`-Rahmen.
- **Active / Selected:** Ausgewählte Leistungskarte (blauer Rahmen + `✓`), gewählter Kalendertag, gewählter Zeitslot (`✓ ... · Gewählt`), aktive Tabs/Nav-Einträge (`aria-current="page"`).
- **Disabled:** Vergangene Tage, Sonntage, geschlossene Wochentage (`W08`), belegte Slots (durchgestrichen + `· Belegt`), Zurück-Button im Wizard Schritt 1.
- **Error / Invalid:** Roter 2 px Rahmen (`aria-invalid="true"`), erklärender Text mit Beispiel (`.field-error`), Gruppenfehler (`.group-error`), Error Summary (`.error-summary`) mit Sprunglinks.
- **Valid:** Grüner Rahmen (`.is-valid`) nach Verlassen korrekt ausgefüllter Formatfelder.
- **Loading:** Spinner im Submit-Button (`.is-loading`, `aria-busy="true"`) + Sperrung gegen Doppelklicks.
- **Success / Confirmation:** Bestätigungs-Modal (`K06`) mit «So geht es weiter»-Box, Inline-Statusbox (`.form-status.is-success`), Toast-Benachrichtigung.
- **Destructive / Confirm:** Modale Sicherheitsabfragen vor *Termin absagen (`K08`)*, *Termin ablehnen (`W12`)* und *Termin abschliessen (`W13`)*.
- **Empty State:** Hilfreiche Leerzustände mit Handlungs-CTA (z. B. *«Nächsten freien Tag wählen»* bei ausgebuchtem Tag).

---

## 3. KI-Notiz (M1 bis M4 vollständig nachgeführt)

Alle Inhalte, Konzepte und Code-Bausteine wurden vom Team **Studio EngineFans** (Felix, Gregory, Demian) fachlich geprüft, an den eigenen Projektkontext angepasst und verantwortet.

| Phase | Was | Womit | Was übernommen & wie vom Team geprüft |
|---|---|---|---|
| **M1** | Struktur des Dossiers, erste Personas & Empathy Maps, User Stories, sprachliche Überarbeitung | Microsoft Copilot, ChatGPT | Als Entwurf genutzt, vom Team überprüft und auf Basis der Interviews (`I1–I3`) angepasst. |
| **M1** | Zusammenführung der Versionen, Canvas V2, Vorgehensvergleich, Persona-Belege, Anforderungen `AF-09`–`AF-12`, Diagramme | Claude | Formuliert auf Basis eigener Notizen, Protokolle und Empathy Maps; vom Team geprüft. |
| **M1 / M2** | Früher Klick-Prototyp (`OnlyCars-Prototyp(1).html`) & farbiger Mid-Fi-Prototyp (`OnlyCars-Prototyp-Farbe.html`) sowie HiFi-Basiscode | Claude / KI-Coding-Assistent | Code übernommen und angepasst; Inhalte, Screen-Struktur (`K01–K13`, `W00–W15`) und Varianten-Ideen vom Team aus Card Sorting & Paper-Prototypes vorgegeben. |
| **M1 / M2 / M3** | Interviews (`I1–I3`), Card Sorting (`CardSortingKunde.jpg`, `CardSortingWerkstatt.jpg`), Paper-Prototypes, Wireframes (`Designer.jpg`), Usability-Test Runde 1 (`user test.pdf`) | **Team (ohne KI)** | Vollständig selbst durchgeführt, fotografiert, getestet und protokolliert. |
| **M3** | Aufbereitung der M3-Dokumente (D1, Analyse-Dossier, C1/B4/C2-Spezifikation, Spike-Liste) sowie HiFi-Erweiterungen (Lesehilfe `US8`, Symptome `US3`, Ersatzfahrzeug `AF-06`, Rückruf `AF-10`, Verschieben/Bestätigen) | Antigravity (Gemini) | Auf Basis der bestehenden Repository-Dateien erstellt und vom Team geprüft. |
| **M4** | Release-Iteration des HiFi-Prototyps (Kontrast-Optimierung, `aria-describedby`-Verknüpfung, Error Summary, Gruppenfehler, Fokus-Management, Tastatur-Navigation Kalender/Tabs, Abstandsmodus, Passwort-Toggle, Toast-Timing, Bestätigungs-Timeline) sowie M4-Dokumentation (Spike-Liste, Massnahmen-Tabelle Barrierefreiheit, Änderungsprotokoll, HTML/ZIP-Paket) | Antigravity (Claude Opus / Gemini) | Änderungen direkt in `app.js` und `styles.css` umgesetzt; Syntax-Check (`node --check app.js`), HTML-Strukturcheck und rechnerische WCAG-Kontrastprüfung (15 Paare) durchgeführt; Ergebnisse vom Team abgenommen. |
