# UI-Spezifikation: Control-Mapping (C1), Formular-Spezifikation (B4) & Hilfe-/Feedback-Konzept (C2)

**Studio EngineFans** · Projekt **OnlyCars** · **Milestone M3**, 14. Dezember 2026  
**Referenz-Implementierung:** HiFi-Grundgerüst (`index.html`, `pages/termin.html`, `pages/termine.html`, `pages/login.html`, `styles.css`, `app.js`)

---

## Teil 1 · Deliverable C1: Control-Mapping

### 1.1 Katalog der verwendeten Controls & Widgets (Basis-Bausteine)

Alle interaktiven Elemente erfüllen eine Mindest-Klickfläche von **44 × 44 px** (Touch-Ziel für iPad/Handy, Persona Margrit & Luca) sowie einen sichtbaren Fokusrahmen (`:focus-visible`, 3 px `#005fcc`).

| Control / Widget | Typ / HTML-Element | Eigenschaften & Zustände | Einsatzbereich in OnlyCars |
|---|---|---|---|
| **Primary / Secondary / Danger Button** | `<button>`, `<a class="button">` | Min-Height 48 px, Pill-Radius, Zustände: `default`, `hover`, `active`, `disabled` (55 % Opazität), `is-loading` (Spinner + `aria-busy="true"`). | Hauptaktionen (*Termin vereinbaren*, *Verbindlich buchen*, *Bestätigen*), Sekundäraktionen (*Zurück*), Destruktiv (*Absagen*, *Ablehnen*). |
| **Service-Auswahlkarte (Radio Card)** | `<label>` + `<input type="radio">` | 1-aus-N-Auswahl, grosse Klickfläche (min. 158 px Höhe), zeigt Icon, Titel, Preis, Dauer; markierter Zustand mit blauem Rahmen + Häkchen (`✓`). | Leistungsauswahl (`Ölwechsel`, `Reifenwechsel`, `Reparatur`) in allen 3 Buchungsvarianten (`pages/termin.html`). |
| **Symptom-Chip (Multi-Select Checkbox)** | `<fieldset>` + `<input type="checkbox">` | 0-bis-N-Auswahl, 48 px Höhe, farbliche Hervorhebung bei `:checked`; erscheint bedingt nur bei Auswahl *Reparatur*. | Laientaugliche Problembeschreibung (`US3`) ohne Fachjargon. |
| **Monatskalender (Custom Grid)** | `<div class="calendar">` + `<button>` | 7-Spalten-Raster (Mo–So), Monats-Vor/Zurück-Buttons (`‹`/`›`), `aria-label` mit vollem Datum & «geschlossen», `aria-pressed`, `disabled` für Vergangenheit & Sonntage. | Datumswahl in `pages/termin.html` (Wizard, Split, Quick). |
| **Zeitslot-Button** | `<button class="slot-button">` | Zeigt Uhrzeit + Textstatus (`09:00 · Frei` / `10:30 · Belegt`), nie nur über Farbe kodiert; belegte Slots `disabled` + durchgestrichen. | Uhrzeitwahl passend zu Öffnungszeiten & Leistungsdauer (`US1`). |
| **Text-, E-Mail-, Tel- & Zahlenfelder** | `<input>` (`text`, `email`, `tel`, `date`, `time`) | Min-Height 48 px, 10 px Radius, `autocomplete`, `inputmode="numeric"`, `placeholder`, `.field-hint`, `aria-invalid="true"` + `.field-error` (`role="alert"`). | Fahrzeug-, Kontakt-, Login-, Profil-, Rückruf- und Werkstatt-Formulare. |
| **Textarea mit Zeichenzähler** | `<textarea maxlength="501">` + `[data-note-count]` | Vertikal skalierbar (min. 100 px), Live-Anzeige `0 / 500`, Warnfarbe bei > 500 Zeichen. | Optionale Bemerkungen zur Buchung (`pages/termin.html`). |
| **Datei-Upload** | `<input type="file" accept=".jpg,.jpeg,.png,.pdf">` | Akzeptiert JPG/PNG/PDF bis 10 MB; prüft Endung und Dateigrösse sofort bei `change`. | Freiwilliges Schadenfoto oder Dokument (`US3`). |
| **Checkbox (Einwilligung / Option)** | `<input type="checkbox">` (22 × 22 px) | Grosses Touch-Ziel, verlinkter Text (*AGB*, *Datenschutz*), Inline-Fehlermeldung bei Pflicht-Checkbox. | AGB-Zustimmung (Pflicht), Ersatzfahrzeug (`AF-06`), Geschlossen-Tag (`W08`), Benachrichtigungen (`K14`). |
| **Segmented Switch / Tabs** | `<div role="group / tablist">` + `<button>` (`aria-pressed` / `aria-selected`) | Visuelle Kapsel mit aktivem weissem Indikator; Tastatur- und Screenreader-Attribute. | Buchungsvarianten 1–3 (`pages/termin.html`), Login-Modi (`pages/login.html`), Kundenportal-Tabs (`pages/termine.html`). |
| **Fortschrittsanzeige (Stepper)** | `<ol class="step-list">` + `.stepper-progress` | 4 nummerierte Schritte mit dynamischem Fortschrittsbalken (`0 %` → `100 %`), Status `is-current` / `is-complete`. | Orientierung im 4-stufigen Buchungs-Wizard (`Variante 1`). |
| **Status-Pill (Badge)** | `<span class="status-pill">` | Farbpunkt + eindeutiger Text: *Offen* (Amber), *Bestätigt* (Blau), *Abgeschlossen* (Grün), *Abgelehnt* (Rot). | Terminstatus im Kundenbereich (`K08`) und Werkstattbereich (`W01–W03`). |
| **Filterbare Datentabelle** | `<table class="staff-table">` + Filter-Form | Horizontales Scroll-Wrapper-Container für kleine Screens, Suchfeld + Status-`<select>`, Inline-Aktionsbuttons pro Zeile. | Werkstatt-Terminverwaltung (`W02`), Kunden (`W05`), Gespeicherte Fahrzeuge (`W06`). |
| **Dialog / Modal** | Natives `<dialog class="modal">` | Fokus-Management, abgedunkelter Backdrop, Schliessen-Button (`×`) + Backdrop-Klick + `Esc`. | Buchungsbestätigung (`K06`), Termin verschieben (`K03`), Sicherheitsabfragen (`W12`, `W13`, Kundenabsage), Neuer Termin (`W11`). |
| **Toast-Benachrichtigung** | `<div id="toast-region" role="status" aria-live="polite">` | Nicht-blockierendes Feedback unten rechts, 4.2 s sichtbar, Varianten `is-success` (grün) / `is-error` (rot). | Bestätigungen (*Gespeichert*, *Bestätigt*) und globale Hinweise. |
| **Accordion (`<details>`)** | Natives `<details>` / `<summary>` | 44 px Klickhöhe, ohne JS bedienbar, öffnet automatisch per Hash-Link (`#agb`, `#datenschutz`). | Rechtliche Hinweise (`index.html`). |
| **Lesehilfe-Popover (`A+`)** | `<button aria-expanded>` + `<div role="region">` | Enthält Segmented-Control (`A`, `A+`, `A++`), Kontrast-Checkbox und Vorlesen-Toggle (`speechSynthesis`), `Esc` schliesst. | Globale Barrierefreiheit im Header aller 4 HTML-Seiten (`US8`). |

---

### 1.2 Control-Mapping pro User Story (Platzierung & Begründung)

| Story / AF | Screen(s) | Gewählte Controls | Platzierung | Begründung (UX & Persona-Bezug) |
|---|---|---|---|---|
| **US1** Freie Termine im Kalender | `pages/termin.html` (`K03`) | Custom Monatskalender + Zeitslot-Buttons + Banner *«Nächster freier Termin»* | Schritt 2 (Wizard) bzw. Sektion 2 (Split/Quick); Banner ganz oben in Variante 3 | Doppelte Kodierung (Farbe + Text `Frei`/`Belegt`) verhindert Missverständnisse bei Farbsehschwäche; 1-Klick-Shortcut spart Zeit für **Luca**. |
| **US2** Online buchen ohne Konto (< 2 Min.) | `pages/termin.html` (`K02–K05`) | 3-Varianten-Switch, Stepper, Radio-Cards, Formular-Grid, Sticky Live-Summary | Hauptbereich `termin.html`, kein vorgeschaltetes Login-Gate | **Margrit** wird im Wizard Schritt für Schritt geführt (geringe kognitive Last), **Luca** kann via Schnellbuchung oder One-Page in unter 2 Minuten buchen. |
| **US3** Problem beschreiben ohne Fachwissen | `pages/termin.html` (`K02`, `K04`) | Bedingte Symptom-Chips (4 Checkboxen), optionale Textarea (500 Zeichen) & File-Upload | Direkt unter Service-Auswahl bei *Reparatur*; Freitext & Foto im Daten-Schritt | **Margrit** muss keine technischen Fachbegriffe kennen; 4 alltägliche Symptome nehmen die Angst vor falschen Angaben. |
| **US4** Klare, gut lesbare Bestätigung | `pages/termin.html` (`K05`, `K06`) | Prüfseite (`review-card`), Info-Box (24h Storno + Telefon), `<dialog>` Bestätigungs-Modal | Schritt 4 vor dem Absenden + zentriertes Modal nach dem Klick auf *Verbindlich buchen* | Reduziert Fehlbuchungen durch vorherige Kontrolle; grosse, strukturierte Zusammenfassung gibt **Margrit** Sicherheit zum Abschreiben. |
| **US5** Auftragsstatus & Verschieben | `pages/termine.html` (`K08`, `K03`) | Kundenportal-Tabs, Terminkarten mit Status-Pill, Detail-Ansicht, Verschieben-Modal (`<dialog>`), Absagen-Modal | Kundenbereich `termine.html#customer`, Aktionen direkt rechts auf der Terminkarte | Alle Auftragsinfos an einem Ort (`AF-11`); Verschieben ohne Neuanlage spart Klicks und vermeidet Anrufe (`UT1` Szenario 1B). |
| **US6** Werkstatt-Terminverwaltung | `pages/termine.html` (`W01–W08`, `W11`) | Linke Sidebar-Navigation (`W01–W15`), 3 KPI-Cards, Filterleiste (Suche + Status-Select), Datentabelle, Bearbeiten-/Neuer-Termin-Formular, Öffnungszeiten-Grid | Geschützter Werkstattbereich `termine.html#workshop` | **Daniel** sieht offene Anfragen sofort auf `W01` und kann Termine direkt bestätigen, filtern, bearbeiten oder Freitage in `W08` schliessen. |
| **US7** Kunden über Änderungen informieren | `pages/termine.html` (`W09`, `W12`, `W13`) | Bestätigungs-Modale vor Ablehnen/Abschliessen, Benachrichtigungsliste mit *Gelesen*-Button, Toast-Feedback | Modal zentral über dem Inhalt; Benachrichtigungen unter `W09` | Sicherheitsabfrage vor `W12` verhindert versehentliche Absagen; transparente Demo-Hinweise zeigen klar, wann Benachrichtigungen vorgemerkt werden. |
| **US8** Lesehilfe (Schrift, Kontrast, Vorlesen) | Alle Seiten (`index`, `termin`, `termine`, `login`) | Header-Button `A+ Lesehilfe`, Popover mit `A/A+/A++`-Buttons, Kontrast-Checkbox, Vorlesen-Toggle | Konsistent oben rechts im Sticky-Header neben dem Haupt-CTA | **Margrit** findet die Lesehilfe auf jeder Seite an exakt derselben Stelle; Einstellungen bleiben via `localStorage` über Seitenwechsel hinweg aktiv. |
| **US9** Kunden-Einstellungen (`K14`) | `pages/termine.html` (`K14`) | Portal-Tab *Profil & Einstellungen*, Formular-Grid (Kontakt, optionales neues Passwort), Benachrichtigungs-Checkbox | 3. Tab im Kundenbereich (`termine.html#profile`) | Erfüllt das in `UT1` identifizierte Mental Model eingeloggter Kunden; klare Trennung von Login (`K07`). |
| **AF-06 / AF-10** Ersatzfahrzeug & Telefon/Rückruf | `pages/termin.html`, `index.html` | Hervorgehobene Checkbox-Box (*Ersatzfahrzeug anfragen*), Klickbare `tel:`-Buttons, Inline-Rückruf-Formular | Im Buchungsformular (`K04`) sowie Hero & Kontakt-Sektion (`index.html#kontakt`) | Klärt Ersatzwagen vorab (`I3`) und hält den persönlichen Telefonkanal für ältere Kunden prominent sichtbar (`I1`, `I2`). |

---

### 1.3 Entwurf zusammengesetzter Interaktionselemente (Composite Widgets – 3-Punkte-Kriterium)

Im HiFi-Prototyp wurden **drei zusammengesetzte Interaktionselemente** entworfen und in eine logische, zustandsgesteuerte Abfolge gebracht:

#### Composite Widget 1: Geführter 4-Stufen-Buchungsassistent mit 3-Varianten-Live-Sync (`pages/termin.html`)
- **Zusammensetzung:** Segmented Variant-Switch (Variante 1–3) + 4-Stufen-Stepper + Service-Radio-Cards + bedingtes Symptom-Fieldset + Datums-/Zeitslot-Picker + Formular-Grid + Prüfseite/Live-Summary + `<dialog>` Bestätigungsmodal.
- **Logische Abfolge (Variante 1 – Standard):**
  1. **Schritt 1 (Leistung):** Wahl aus 3 Service-Karten. Bei Wahl von *Reparatur* blendet sich kontextabhängig das Symptom-Fieldset (`data-symptom-panel`) ein. Weiter-Klick ohne Auswahl zeigt Toast + fokussiert erste Karte.
  2. **Schritt 2 (Datum & Zeit):** Kalender lädt gültige Tage (keine Vergangenheit/Sonntage). Tagesklick berechnet dynamisch passende Zeitslots. Erst wenn Tag **und** freier Zeitslot gewählt sind, lässt *Weiter* den Übergang zu.
  3. **Schritt 3 (Fahrzeug & Daten):** Pflicht- und optionale Felder mit Inline-Validierung (`blur` + `input`), Live-Zeichenzähler (`0/500`) und optionaler Ersatzfahrzeug-Anfrage. *Weiter* prüft alle Felder, markiert Fehler (`aria-invalid="true"`) und fokussiert das erste fehlerhafte Feld.
  4. **Schritt 4 (Prüfung & Abschluss):** Zeigt sämtliche Angaben inkl. Symptomen, Ersatzfahrzeug und Richtpreis zur Kontrolle. *Verbindlich buchen* aktiviert Loading-State (`650 ms`, verhindert Doppelklick), persistiert in `localStorage` (mit Rollback bei Speicherfehler) und öffnet das Bestätigungs-Modal (`K06`).
- **Besonderheit:** Ein Wechsel zwischen **Variante 1 (Wizard)**, **Variante 2 (One-Page mit Sticky-Summary)** und **Variante 3 (Schnellbuchung mit Kontrollschild-Lookup & Nächster-Termin-Banner)** verliert **keine einzige Eingabe**, da `syncBookingInputs()` alle 3 Panels über ein zentrales State-Objekt (`booking`) live synchronisiert.

#### Composite Widget 2: Dynamischer Datums- & Zeitslot-Picker mit Öffnungszeiten-Kopplung (`app.js`)
- **Zusammensetzung:** Monats-Navigation (`‹`/`›`, Vergangenheit gesperrt) + 7-Tage-Kalenderraster + dynamische Zeitslot-Liste + Empty-State-Fallback (*«Nächsten freien Tag wählen»*) + 1-Klick-Banner (*«Nächster freier Termin»*).
- **Logische Abfolge:**
  1. Kalendertag wird geklickt → `availableTimes(dateKey)` liest die in `W08` gepflegten Werkstatt-Öffnungszeiten des jeweiligen Wochentags.
  2. Ist der Wochentag geschlossen (z. B. Freitag nach Test-Szenario 2B!) oder der Tag ausgebucht, erscheint ein **Empty State** mit direktem Button *«Nächsten freien Tag wählen»* (`chooseNextFreeDate()`), der automatisch zum nächsten offenen Tag (ggf. inkl. Monatswechsel) springt und den ersten freien Slot vorselektiert.
  3. Wird die Leistung nachträglich geändert (z. B. von *Reifenwechsel* 30 Min. auf *Reparatur* 60 Min.), prüft das Widget automatisch, ob der gewählte Slot noch vor Ladenschluss endet, und setzt ungültige Zeiten sauber zurück.

#### Composite Widget 3: Werkstatt-Terminfilter & Status-Workflow (`W02` / `W03` / `W12` / `W13`)
- **Zusammensetzung:** Freitext-Suchfeld (Kunde, E-Mail, Fahrzeug, Kontrollschild, Leistung) + Status-Dropdown (*Alle / Offen / Bestätigt / Abgeschlossen / Abgelehnt*) + sortierte Datentabelle + direkte Status-Aktionen + modale Sicherheitsabfragen.
- **Logische Abfolge:** Eingabe von Suchbegriff/Status filtert sofort (`filteredBookings()`) chronologisch nach Datum & Zeit → *Bestätigen* setzt `Offen → Bestätigt` inkl. Toast & Benachrichtigung; destruktive/finale Übergänge (*Ablehnen* `W12`, *Abschliessen* `W13`) erzwingen stets ein `<dialog>` Bestätigungs-Modal mit klarer Konsequenzbeschreibung.

---

## Teil 2 · Deliverable B4: Formular-Spezifikation & Eingabeformate

### 2.1 Verbindliche Regeln zur Kennzeichnung von Pflicht- und optionalen Feldern

1. **Formular-Legende am Anfang jedes Formulars:**  
   *«Mit Sternchen (`*`) markierte Felder sind Pflichtfelder. Alle weiteren Angaben sind freiwillig.»* (`.form-legend`).
2. **Pflichtfeld-Markierung:** Jedes Pflichtfeld trägt ein sichtbares Sternchen `*` direkt im `<label>` sowie das HTML-Attribut `required` (Formular nutzt `novalidate`, damit einheitliche deutsche Inline-Fehlermeldungen statt inkonsistenter Browser-Popups erscheinen).
3. **Optionale Felder:** Freiwillige Felder sind explizit mit `(optional)` im Label markiert (z. B. *Kilometerstand (optional)*, *Versicherung / Policennummer (optional)*). Gemäss **AF-12** darf die fehlende Policennummer eine Buchung niemals blockieren.
4. **Selbsterklärende Formate im HiFi-Prototyp (3-Punkte-Kriterium):**
   - **Sichtbare Labels** über jedem Feld (keine Platzhalter als Label-Ersatz).
   - **Konkrete Beispiel-Platzhalter** (`z. B. ZH 123 456`, `z. B. 079 123 45 67`, `name@beispiel.ch`).
   - **Formathinweise (`.field-hint`)** direkt unter dem Eingabefeld, die auch während des Tippens sichtbar bleiben.
   - **Inline-Validierung:** Validiert bei `blur` (sobald ein Feld verlassen wird), aktualisiert live bei `input` (sobald ein Fehler angezeigt wird, verschwindet er sofort nach Korrektur) und prüft gesammelt bei *Weiter* / *Submit*.
   - **Barrierefreie Fehlerausgabe:** Fehlerhafte Inputs erhalten `aria-invalid="true"` (roter Rahmen `--red`), Fehlermeldungen nutzen `<small class="field-error" role="alert">` in verständlicher Sprache mit Korrekturbeispiel, und der Tastaturfokus springt automatisch zum ersten fehlerhaften Feld.

---

### 2.2 Vollständige Feld- & Format-Spezifikation aller Formulare

#### A) Buchungsformular (`pages/termin.html` – Varianten 1, 2 & 3)

| Feld | HTML-Typ / Attribute | Pflicht? | Erwartetes Format / Regel | Platzhalter & Hilfetext | Inline-Fehlermeldung |
|---|---|---|---|---|---|
| **Leistung** | `radio` (`service`) | **Ja** | 1 Wert aus `data.services` | Karten mit Preis & Dauer | Toast: *«Bitte wählen Sie eine Leistung aus.»* |
| **Symptome** | `checkbox` (`symptoms`) | Nein | 0–4 vordefinierte Symptome (nur bei *Reparatur*) | *«Sie müssen nicht wissen, was kaputt ist.»* | – |
| **Datum & Uhrzeit** | Kalender + Slot-Buttons | **Ja** | `YYYY-MM-DD` (≥ heute, kein Sonntag/geschlossener Tag) + freier Slot `HH:MM` | Legende: *«Vergangene Tage und Sonntage sind geschlossen.»* | Toast: *«Bitte wählen Sie einen verfügbaren Tag und eine Uhrzeit aus.»* |
| **Marke und Modell** | `text`, `required` | **Ja** | 2 bis 60 Zeichen (getrimmt) | `z. B. Audi A6` · *2 bis 60 Zeichen, z. B. VW Golf* | *«Bitte geben Sie Marke und Modell Ihres Fahrzeugs ein (z. B. VW Golf).»* |
| **Kontrollschild** | `text`, `required` | **Ja** | CH-Format: 2 Buchstaben + 2–3 Ziffern + 3 Ziffern (Regex `^[A-Z]{2} \d{2,3} \d{3}$`, wird in Grossbuchstaben gespeichert) | `z. B. ZH 123 456` · *Format: Kantonskürzel + Nummer (z. B. ZH 123 456)* | *«Bitte geben Sie ein gültiges Kontrollschild ein (z. B. ZH 123 456).»* |
| **Kilometerstand** | `text`, `inputmode="numeric"` | Nein | Leer oder ganze Zahl 0–999 999 (mit optionalem Leerzeichen als Tausendertrenner) | `z. B. 85 000` · *Nur ganze Zahlen bis 999 999 km* | *«Bitte geben Sie den Kilometerstand nur in ganzen Zahlen an (z. B. 85 000).»* |
| **Versicherung / Policennummer** | `text` | Nein | Freitext, blockiert nie (`AF-12`) | `Kann später nachgereicht werden` · *Freiwillig – blockiert die Buchung nicht* | – |
| **Vorname** | `text`, `autocomplete="given-name"`, `required` | **Ja** | Mind. 2 Buchstaben (inkl. Umlaute, Leerzeichen & Bindestrich, Unicode `\p{L}`) | `z. B. Luca` | *«Bitte geben Sie Ihren Vornamen ein.»* |
| **Nachname** | `text`, `autocomplete="family-name"`, `required` | **Ja** | Mind. 2 Buchstaben (inkl. Umlaute, Leerzeichen & Bindestrich, Unicode `\p{L}`) | `z. B. Meier` | *«Bitte geben Sie Ihren Nachnamen ein.»* |
| **E-Mail** | `email`, `autocomplete="email"`, `required` | **Ja** | Gültige E-Mail-Adresse (`local@domain.tld`, TLD mind. 2 Zeichen) | `name@beispiel.ch` · *Für Ihre Terminbestätigung* | *«Bitte geben Sie eine gültige E-Mail-Adresse ein (z. B. name@beispiel.ch).»* |
| **Telefon** | `tel`, `autocomplete="tel"`, `required` | **Ja** | Mindestens 10 Ziffern (CH-Format flexibel mit Leerzeichen/`+41`) | `z. B. 079 123 45 67` · *Schweizer Nummer mit Vorwahl (mind. 10 Ziffern)* | *«Bitte geben Sie eine gültige Telefonnummer für Rückfragen an (z. B. 079 123 45 67).»* |
| **Ersatzfahrzeug** | `checkbox` (`replacementCar`) | Nein | Boolean (`true`/`false`) | *«Wir klären die Verfügbarkeit vor Ihrem Termin ab und geben Ihnen Bescheid.»* | – |
| **Bemerkung** | `textarea`, `maxlength="501"` | Nein | Maximal 500 Zeichen + Live-Zähler `0 / 500` | *Optional: Abholwunsch oder Besonderheiten* | *«Ihre Bemerkung darf maximal 500 Zeichen lang sein.»* |
| **Foto / Dokument** | `file`, `accept=".jpg,.jpeg,.png,.pdf"` | Nein | Dateityp `.jpg`, `.jpeg`, `.png`, `.pdf` und Dateigrösse ≤ 10 MB | *(optional, JPG, PNG oder PDF bis 10 MB)* | *«Datei nicht unterstützt oder zu gross. Bitte laden Sie JPG, PNG oder PDF bis max. 10 MB hoch.»* |
| **AGB & Datenschutz** | `checkbox` (`terms`) | **Ja** | Muss angehakt sein (`true`) | Verlinkt direkt auf `index.html#agb` & `#datenschutz` | *«Bitte akzeptieren Sie die AGB und Datenschutzerklärung, um verbindlich zu buchen.»* |

#### B) Weitere Formulare (Login, Profil `K14`, Rückruf, Verschieben & Werkstatt `W04/W07/W08/W11`)

| Formular / Screen | Feld(er) | Pflicht? | Format / Regel | Fehlermeldung / Feedback |
|---|---|---|---|---|
| **Login / Registrierung / Reset** (`pages/login.html`) | E-Mail, Passwort, Passwort wiederholen (nur Registrierung) | Ja | Gültige E-Mail; Passwort ≥ 8 Zeichen; bei Registrierung identische Passwörter & keine doppelte E-Mail | Inline pro Feld + allgemeines Feedback mit Hinweis *«Sie können auch ohne Konto buchen.»* |
| **Kundenprofil `K14`** (`pages/termine.html`) | Vorname, Nachname, E-Mail, Telefon, Neues Passwort (optional), Benachrichtigungen | E-Mail Ja; Passwort optional | Gültige E-Mail (Duplikatprüfung); neues Passwort wenn ausgefüllt ≥ 8 Zeichen | Inline-Fehler bei Passwort; Toast bei E-Mail/Duplikat oder Erfolg |
| **Rückruf-Formular** (`index.html#kontakt`) | Ihr Name, Telefonnummer | Ja | Name ≥ 2 Zeichen; Telefon ≥ 10 Ziffern | Inline-Fehler pro Feld; Erfolg speichert Meldung in `W09` + grüner Toast |
| **Termin verschieben `K03`** (`pages/termine.html` Modal) | Neues Datum (`date`), Neue Uhrzeit (`select`) | Ja | Datum ≥ heute, kein Sonntag; Uhrzeit aus verfügbaren Slots | Inline-Fehler *«Sonntags ist die Werkstatt geschlossen...»* / grüner Toast |
| **Termin bearbeiten / neu `W04/W11`** (`pages/termine.html`) | Datum (`date`), Startzeit (`time`), Endzeit (`time`), Status (`select`) | Ja | Datum ≥ heute; Zeiten `HH:MM`; **Endzeit > Startzeit** | Inline-Fehler *«Die Endzeit muss nach der Startzeit liegen.»* |
| **Öffnungszeiten `W08`** (`pages/termine.html`) | Pro Wochentag (Mo–So): Start (`time`), Ende (`time`), *Geschlossen* (`checkbox`) | Wenn offen: Ja | Wenn nicht geschlossen: gültige `HH:MM`-Zeiten & **Ende > Beginn** | Zeilen-Inline-Fehler pro Wochentag; Erfolg: grüner Toast & sofortige Wirkung im Buchungskalender |
| **Leistungen `W07`** (`pages/termine.html`) | Name, Preis, Dauer (bestehend & neu) | Alle 3 zusammen | Keine leeren Teilangaben bei bestehenden oder neuen Leistungen | Roter Toast bei unvollständigen Angaben; grüner Toast bei Speicherung |

---

## Teil 3 · Hilfe- & Feedback-Konzept (C2)

Das Hilfe- und Feedback-Konzept orientiert sich an den Interviews (`I1–I3`: Angst vor Fehlbedienung bei älteren Nutzenden, Wunsch nach klarer Bestätigung und persönlichem Kontakt) sowie an den 10 Usability-Heuristiken (Sichtbarkeit des Systemstatus, Fehlervermeidung, Hilfe bei Fehlerbehebung).

### 3.1 Präventive Hilfe (Fehler verhindern, bevor sie entstehen)

| Massnahme | Umsetzung im HiFi-Prototyp | Nutzen |
|---|---|---|
| **Klare Erwartungssteuerung** | Formular-Legende (`*` = Pflicht), `(optional)`-Labels, Format-Beispiele unter Eingabefeldern (`.field-hint`), Live-Zeichenzähler (`0 / 500`). | Nutzende wissen vor dem Tippen genau, welches Format erwartet wird. |
| **Ungültige Optionen sperren** | Vergangene Tage, Sonntage und geschlossene Wochentage (`W08`) sind im Kalender `disabled`; belegte Zeitslots sind `disabled` und durchgestrichen. | Verhindert Buchungsfehler und ungültige Termine bereits in der Auswahl. |
| **Kontextuelle Erklärungstexte** | *«Sie müssen nicht wissen, was kaputt ist»* bei Reparatur-Symptomen; *«Gut zu wissen: 24h kostenlos umbuchen/absagen»*; Erklärungsbanner in `W06` (*keine Live-Hallenbelegung*); transparenter Einzelstandort-Hinweis Zürich; Demo-Hinweise bei lokalen Funktionen. | Baut Unsicherheit ab und verhindert Fehlinterpretationen (wie `P1` aus `UT1`). |
| **Prüfseite vor Verbindlichkeit** | Schritt 4 (Wizard) bzw. Sticky Live-Zusammenfassung (Variante 2) zeigt alle Angaben vor dem Absenden. | Erlaubt Korrektur vor dem verbindlichen Klick (Fehlertoleranz). |

### 3.2 Aktive Hilfe & Barrierefreiheit

| Hilfekanal | Wo erreichbar? | Funktion |
|---|---|---|
| **Persönlicher Telefonkontakt (`AF-10`)** | Startseite Hero (`044 123 45 67`), Kontakt-Sektion, Buchungs-Info-Box, Login-Fusszeile, Footer aller Seiten, Werkstatt-Hilfe `W15` | Ein Klick (`tel:+41441234567`) verbindet direkt telefonisch – entscheidend für **Margrit** und komplexe Rückfragen. |
| **Rückruf anfragen (`AF-10`)** | Startseite `#kontakt` (`index.html`) | Niederschwellige Alternative zum eigenen Anruf; landet direkt als Benachrichtigung im Werkstattbereich (`W09`). |
| **Globale Lesehilfe (`A+`, `US8`)** | Sticky-Header auf **allen** Seiten (`index.html`, `termin.html`, `termine.html`, `login.html`) | 3 Schriftgrössen (`A`, `A+` 115 %, `A++` 130 %), Hoher Kontrast (AAA-Borders & dunkleres Blau), Vorlesefunktion via `speechSynthesis` (`de-CH`) mit visueller Hervorhebung (`.rd-now`). |
| **Tastatur- & Screenreader-Unterstützung** | Gesamte Anwendung | Skip-Link (*«Zum Inhalt springen»*), konsistentes `:focus-visible`, ARIA-Rollen (`role="tablist"`, `role="alert"`, `aria-live="polite"`, `aria-pressed`, `aria-expanded`), Respektieren von `prefers-reduced-motion`. |
| **Werkstatt-Hilfe (`W15`)** | Werkstatt-Navigation (`pages/termine.html#workshop`) | Kontakt, Erklärung des Ablehnungs-Workflows, Einzelstandort-Hinweis und **«Demo zurücksetzen»**-Button für Usability-Tests. |

### 3.3 System-Feedback-Matrix

| Situation / Ereignis | Feedback-Typ | Konkrete Umsetzung im HiFi | Verhalten & Dauer |
|---|---|---|---|
| **Auswahl / Interaktion** | Sofortiges Mikro-Feedback | Blauer Rahmen + `✓` bei Service-Card, aktiver Chip-Zustand, blauer Kalendertag, Fortschrittsbalken im Stepper (`width` Transition). | Sofort (< 100 ms), ohne Unterbrechung. |
| **Buchung wird übermittelt** | Lade-Feedback (Loading-State) | Submit-Button zeigt Spinner (`.is-loading`, `aria-busy="true"`), alle Submit- und Varianten-Buttons temporär `disabled`. | 650 ms; verhindert versehentliche Doppelbuchungen. |
| **Validierungsfehler** | Inline-Fehler + Fokus-Sprung | Roter Rahmen (`aria-invalid="true"`), erklärender Text mit Beispiel (`.field-error`, `role="alert"`), Scroll & Fokus auf erstes fehlerhaftes Feld. | Bleibt bis zur Korrektur; verschwindet live beim Tippen (`input`). |
| **Aktion erfolgreich / Systemfehler** | Toast-Benachrichtigung | `#toast-region` unten rechts (`role="status"` bzw. `role="alert"`), grün (`.is-success`) oder rot (`.is-error`). | 4.2 Sekunden automatisch ausgeblendet; blockiert nicht. |
| **Verbindlicher Abschluss** | Bestätigungs-Modal (`<dialog>`) | `#confirmation-modal` (`K06`) mit grünem Häkchen, Bestätigungstext und übersichtlicher Zusammenfassung (Leistung, Symptome, Termin, Fahrzeug, Ersatzfahrzeug). | Bleibt offen, bis Nutzer bewusst *Fertig* / `×` / `Esc` wählt. |
| **Destruktive / kritische Aktion** | Modale Sicherheitsabfrage | `#action-modal` vor *Termin ablehnen (`W12`)*, *Termin abschliessen (`W13`)* und *Termin absagen (`K08`)* mit expliziter Konsequenz-Info und *Abbrechen*-Button. | Aktion wird erst nach bewusster Zweitbestätigung ausgeführt. |
| **Leere Ansicht / Ausgebuchter Tag** | Hilfreicher Empty State | Gestrichelte Box (`.empty-state`) mit verständlicher Erklärung + direktem Handlungs-CTA (z. B. *«Nächsten freien Tag wählen»* oder *«Termin buchen»*). | Führt Nutzende sofort aus Sackgassen heraus. |
