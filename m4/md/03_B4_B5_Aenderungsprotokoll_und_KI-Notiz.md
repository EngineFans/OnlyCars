# Änderungsprotokoll (B4 Formulare & B5 Hilfe/Feedback) & KI-Notiz (M4)

**Studio EngineFans** · Projekt **OnlyCars** · **Milestone M4**, 14. Dezember 2026

---

## 1. Kurzes Änderungsprotokoll seit M3 (B4 & B5)

### 1.1 Formular-Spezifikation (B4 – Eingabeformate kennzeichnen)

| Bereich / Datei | Was seit M3 umgesetzt wurde |
|---|---|
| **Alle Formulare (`app.js`: `initFieldEnhancer`)** | Automatische Verknüpfung aller `.field-hint`-, `[data-note-count]`- und `.field-error`-Elemente per `aria-describedby` mit dem zugehörigen Eingabefeld; `aria-required="true"` auf Pflichtfeldern; sauberes `aria-label` ohne Vermischung mit Hinweistexten. |
| **Buchungsformular (`pages/termin.html`, `app.js`)** | Zentrale **Error Summary** (`.error-summary`, `role="alert"`) oberhalb des Formulars mit klickbaren Sprunglinks zu jedem fehlerhaften Feld (aktualisiert sich live bei Korrektur); persistente **Gruppenfehler** (`setGroupError`) direkt unter Service-Auswahl und Zeitslots; automatische Grossschreibung beim Kontrollschild (`plate`); sichtbarer Erfolgszustand (`.is-valid` mit grünem Rahmen) nach Verlassen korrekt ausgefüllter Formatfelder. |
| **Login-Maske (`pages/login.html`, `app.js`)** | `*`-Pflichtfeld-Legende, Format-Hinweise (`name@beispiel.ch`, *Mindestens 8 Zeichen*), **Passwort-Anzeigen/Verbergen**-Toggle (`.password-toggle`), sauberes Zurücksetzen alter Fehlerzustände beim Tab-Wechsel, simulierter Ladezustand beim Submit. |
| **Portal & Werkstatt (`pages/termine.html`, `app.js`)** | Einheitliche Inline-Feldfehler (`setFieldError`) auch in **Profil & Einstellungen (`K14`)**, **Werkstattkonto (`W14`)**, **Leistungen (`W07` inkl. neuer Leistung)**, **Neuer Termin (`W11`)** und **Öffnungszeiten (`W08`)** ergänzt; `<small class="field-error">` nutzt durchgängig `aria-live="polite"`, während die Error Summary als primäres `role="alert"` dient. |

### 1.2 Hilfe- & Feedback-Konzept (B5 – Hilfe und Feedback integrieren)

| Bereich / Datei | Was seit M3 umgesetzt wurde |
|---|---|
| **Verwaltungs-Flow (`pages/termine.html#workshop`, `app.js`)** | Tabelle & Detailansicht mit **Bestätigen**, **Absagen/Ablehnen** (Rückfrage-Modal), **Abschliessen** (Rückfrage-Modal) und **Löschen** (Rückfrage-Modal); simulierter Ladezustand (`withSimulatedLoad`, 350 ms Spinner); sichtbares **Feedback-Banner** (`.staff-feedback`, `role="status"`) + Toast + `announce()` auch bei Benachrichtigungen (*Gelesen* / *Alle gelesen*) und *Demo zurücksetzen*; `saveData()` mit `try/catch` und Fehler-Toast abgesichert; Empty-State-CTAs; alle internen `W`/`K`-Codes aus der UI entfernt; responsive Detail- & Tabellen-Darstellung (≤ 900 px / ≤ 680 px). |
| **Toasts (`app.js`: `showToast`, `styles.css`)** | Anzeigedauer auf **6 s** (Erfolg) bzw. **10 s** (Fehler) erhöht; Pausieren bei Maus-Hover und Tastaturfokus; manueller Schliessen-Button (`×`). |
| **Inline-Formularstatus (`app.js`: `setFormStatus`)** | Nach dem Absenden von **Rückruf (`index.html`)**, **Kundenprofil (`K14`)**, **Öffnungszeiten (`W08`)** und **Werkstattkonto (`W14`)** bleibt eine grüne Statusbox direkt am Formular sichtbar. |
| **Bestätigungs-Modal (`app.js`: `showConfirmation`)** | Ergänzt um den Block **«So geht es weiter»** (3 klare Schritte: aktueller Status *Offen* → Prüfung innert 1 Arbeitstag → Link zu *Meine Termine* & Telefonnummer) sowie automatischen Fokus auf den Modaltitel. |
| **Hilfe aus Test Tag 3 (`W06`, `K14`) & Lesehilfe** | Klares Erklärungsbanner in `W06` (*Gespeicherte Kundenfahrzeuge*, keine Live-Hallenbelegung) und Tab `K14` (*Profil & Einstellungen*); neue Lesehilfe-Option **«Mehr Abstand & unterstrichene Links»**; Screenreader-Ansagen (`announce()`) und dynamischer `document.title`. |

---

## 2. Geprüfte Zustände in beiden Flows (B5-Checkliste)

Alle geforderten Zustände sind im Kunden- und Verwaltungs-Flow sichtbar und geprüft:
- **Leer (`empty-state`):** Vor Datumswahl / bei ausgebuchtem Tag (*«Nächsten freien Tag wählen»*), leere Kundenlisten (`K08`/`K09`), leere/gefilterte Werkstatttabelle (*«Filter zurücksetzen»* / *«Demo-Daten laden»*).
- **Laden (simuliert):** `.is-loading`-Spinner (`aria-busy="true"`) bei Buchung, Login, Kundenabsage sowie Werkstatt-Aktionen (Bestätigen, Absagen, Abschliessen, Löschen).
- **Fehler:** Error Summary mit Sprunglinks, rote Inline-Feldfehler (`.field-error`), Gruppenfehler (`.group-error`), Login-Feedback.
- **Erfolg / Feedback:** Bestätigungs-Modal (`K06`) mit «So geht es weiter», `.is-valid`-Rahmen, `.form-status.is-success`, `.staff-feedback`-Banner, aktualisierte Status-Pills und Toast mit Pause & `×`.
- **Rückfrage vor kritischen Aktionen:** Modale Sicherheitsabfragen vor *Termin absagen (`K08`)*, *Termin ablehnen/absagen (`W12`)*, *Termin abschliessen (`W13`)* und *Termin löschen*.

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
| **M4** | Release-Iteration des HiFi-Prototyps (Kontrast-Optimierung, `aria-describedby`-Verknüpfung, Error Summary, Gruppenfehler, Fokus-Management, Tastatur-Navigation Kalender/Tabs, Abstandsmodus, Passwort-Toggle, Toast-Timing, Bestätigungs-Timeline, Verwaltungs-Flow mit Löschen/Rückfrage/simuliertem Laden/Feedback-Banner/Empty-State-CTAs) sowie M4-Dokumentation (Spike-Liste mit Bauen/Vereinfachen/Weglassen, Massnahmen-Tabelle Barrierefreiheit inkl. Überschriften-Hierarchie, Änderungsprotokoll, HTML/ZIP-Paket) | Antigravity (Claude Opus / Gemini) | Änderungen direkt in `app.js` und `styles.css` umgesetzt; Syntax-Check (`node --check app.js`), Überschriften-Hierarchie-/Alt-Text-Check und WCAG-Kontrastprüfung (15 Paare) durchgeführt; Ergebnisse vom Team abgenommen. |
