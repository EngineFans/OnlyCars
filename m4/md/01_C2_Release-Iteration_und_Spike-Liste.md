# Deliverable C2: HiFi-Prototyp, Release-Iteration & Spike-Liste (M4)

**Studio EngineFans** (Felix, Gregory, Demian) · Projekt **OnlyCars** · **Milestone M4**, 14. Dezember 2026  
**Repository-Link:** `https://github.com/EngineFans/OnlyCars`  
**Abgabe-ZIP:** `Studio-EngineFans_M4.zip` (enthält den lauffähigen HiFi-Prototyp unter `hifi-prototyp/` ohne `node_modules`, direkt lokal im Browser ausführbar)

---

## 1. Übersicht & Umfang des HiFi-Prototyps

Der HiFi-Prototyp bildet alle Pflichtbausteine aus den Skizzen und dem Analyse-Dossier (`K01–K14`, `W00–W15`) klickbar in **HTML5, CSS3 und Vanilla JavaScript** ab – ohne Build-Step, ohne `node_modules` und ohne Serverabhängigkeit:

- **Landingpage (`index.html`):** Hero mit direktem Einstieg (*Termin vereinbaren*) und Telefon-CTA (`044 123 45 67`), 3 Leistungen mit Richtpreisen/Dauer, Ablauf-Callout, Kontaktbereich mit **Rückruf-Formular (`AF-10`)**, rechtliche `<details>`-Sektionen und Einzelstandort-Hinweis Zürich.
- **Navigation & globale Lesehilfe:** Sticky-Header mit Skip-Link (*«Zum Inhalt springen»*), Hauptnavigation, globaler **Lesehilfe (`A+`)** und Footer mit Werkstatt-Login.
- **Kunden-Flow (`pages/termin.html`):** Terminbuchung ohne Konto mit **3 umschaltbaren Varianten** (1: Geführter 4-Schritt-Wizard, 2: One-Page mit Sticky-Live-Summary, 3: Schnellbuchung mit Kontrollschild-Suche & nächstem freien Termin), bedingter Symptom-Auswahl bei *Reparatur* (`US3`), Ersatzfahrzeug-Option (`AF-06`), interaktivem Kalender, Zeitslots, Inline-Validierung und Bestätigungs-Modal (`K06`).
- **Konto & Portal (`pages/login.html`, `pages/termine.html`):** Kunden-Login/Registrierung/Passwort-Reset (Demo), Kundenportal (*Meine Termine* inkl. Verschieben `K03` & Absagen, *Meine Fahrzeuge*, *Profil & Einstellungen `K14`*) sowie der geschützte **Werkstattbereich (`W01–W15`)**.

---

## 2. Release-Iteration (M3 → M4): Analysierte Probleme & Verbesserungen

Nach der M3-Abgabe wurde der HiFi-Prototyp gezielt auf **Usability-Restrisiken, Barrierefreiheit (E1), Formularführung (B4)** und **Feedback-Zustände (B5)** geprüft. Folgende Probleme wurden analysiert und im Code überarbeitet:

| # | Analysiertes Problem (Ist-Zustand M3) | Auswirkung für Nutzende | Umgesetzte Verbesserung in M4 (`app.js` / `styles.css`) |
|---|---|---|---|
| **I-01** | **Kontrastwerte einzelner UI-Tokens knapp:** `--blue` (`#0071e3`) auf Weiss (4.49:1) und `--muted` (`#6e6e73`) auf `--soft` (`#f0f0f3`, 4.42:1) lagen minimal unter 4.5:1. | Erschwerte Lesbarkeit bei Sehschwäche oder hellem Display. | `--blue` auf `#0062c4` (5.93:1) und `--muted` auf `#59595e` (6.12:1–6.96:1) angepasst; alle 15 geprüften Farbkombinationen erreichen mindestens **WCAG AA** (viele **AAA**). |
| **I-02** | **Fokusverlust nach Kalender-/Slot-Klick & Schrittwechsel:** Beim Neu-Rendern von Kalender/Slots oder beim Wechsel des Wizard-Schritts blieb der Fokus undefiniert. | Tastatur- und Screenreader-Nutzende mussten sich neu durch die Seite tabben. | `restoreFocus()` nach Kalender-/Monats-/Slot-Klick, Pfeiltasten-Navigation im Kalender (`ArrowLeft/Right/Up/Down`), Fokus auf die nächste Schritt-Überschrift (`setWizardStep(..., true)`) und dynamischer `document.title`. |
| **I-03** | **Fehlende Verknüpfung & Mehrfach-Alarme bei Formularfehlern:** Hinweise (`.field-hint`) und Fehler (`.field-error`) waren nicht per `aria-describedby` verknüpft; `role="alert"` pro Feld führte bei mehreren Fehlern zu überlappenden Screenreader-Ansagen. | Screenreader lasen Hinweise/Fehler beim Fokussieren nicht zuverlässig vor. | `initFieldEnhancer()` verknüpft Hinweise, Zeichenzähler und Fehler per `aria-describedby`, setzt `aria-required="true"`, trennt `aria-label` vom Hinweistext und nutzt `aria-live="polite"` pro Feld plus eine zentrale **Error Summary** (`role="alert"`) mit Sprunglinks. |
| **I-04** | **Leistungs-/Terminwahl-Fehler nur als Toast:** Fehlte Leistung oder Datum/Zeit, erschien nur ein kurzlebiger Toast ohne sichtbare Markierung am Element. | Fehlerursache war nach Ausblenden des Toasts nicht mehr sichtbar. | `setGroupError()` zeigt persistente Inline-Fehlermeldungen direkt unter Leistungsgrid bzw. Zeitslots; im Wizard springt `bookingSubmit()` automatisch auf den fehlenden Schritt. |
| **I-05** | **Workshop-Modal & Profil-Formular nur mit Toast-Validierung:** `W11` (Neuer Termin), `K14` (Profil) und `W14` (Werkstattkonto) nutzten teils nur Toasts statt Inline-Feldfehler. | Inkonsistente Formular-Rückmeldung im Vergleich zur Buchungsseite. | Einheitliche `setFieldError()`- und `setFormStatus()`-Helfer für `K14`, `W08`, `W11`, `W14` und Rückruf-Formular (`index.html`). |
| **I-06** | **Toasts verschwanden nach 4.2 s ohne Pause:** Für ältere Nutzende (Margrit) oder Screenreader oft zu schnell. | Wichtige Bestätigungen oder Fehlermeldungen konnten verpasst werden. | Toasts bleiben **6 s** (Erfolg) bzw. **10 s** (Fehler), pausieren bei Hover/Fokus und haben einen Schliessen-Button (`×`) (WCAG 2.2.1). |
| **I-07** | **Unklarheit nach Buchungsabschluss & Passwort-Tippfehler:** Nach dem Bestätigungs-Modal fehlte eine klare «Wie geht es weiter?»-Timeline; Passwortfelder hatten keine Anzeigen-Funktion. | Unsicherheit nach dem Klick (*«Wann höre ich etwas?»*) und Tippfehler auf Mobilgeräten. | Bestätigungs-Modal um *«So geht es weiter»* (3 Schritte + Direktlink zu *Meine Termine*) ergänzt; Passwort-Anzeigen/Verbergen-Toggle im Login (`pages/login.html`) ergänzt. |

---

## 3. Spike-Liste mit Entscheiden und Ergebnissen (M4)

Die Spike-Liste dokumentiert alle technischen Machbarkeits- und Risikoabklärungen inklusive **Entscheid** und **Ergebnis** für den aktuellen Release:

| Spike-ID | Thema / Technische Frage | Risiko | Machbarkeitsentscheid | Ergebnis & Nachweis im Prototyp | Status |
|---|---|---|---|---|---|
| **SP-01** | **Lokale Lauffähigkeit ohne Server & Build (`file://` vs. Static Host)** – Laufen alle 4 Seiten, `localStorage` und relative Pfade stabil? | Hoch | **Umgesetzt mit Vanilla HTML/CSS/JS** ohne ES-Module-Imports oder Bundler. | Alle Seiten (`index.html`, `pages/*.html`) funktionieren direkt über `file://` und jeden Static-Webserver; `node --check app.js` fehlerfrei. | **Gelöst & verifiziert** |
| **SP-02** | **Drei Buchungsvarianten ohne Datenverlust** – Bleiben Eingaben beim Umschalten zwischen Wizard, One-Page und Schnellbuchung synchron? | Mittel | **Zentrales State-Objekt `booking`** + `syncBookingInputs()` in `app.js`. | Leistung, Symptome, Datum, Slot, Ersatzfahrzeug und alle Felder bleiben beim Variantenwechsel erhalten; `validateBookingFields()` prüft nur sichtbare Felder. | **Gelöst & verifiziert** |
| **SP-03** | **Dynamische Slot-Berechnung gegen Öffnungszeiten (`W08`)** – Reagiert der Buchungskalender sofort auf geänderte/geschlossene Tage? | Mittel | **Client-seitige Berechnung in `availableTimes()`** gegen `data.hours` und Leistungsdauer (`30/45/60 Min.`). | Wird z. B. der Freitag in `W08` geschlossen, zeigt der Kalender für alle Freitage sofort keine freien Slots mehr an. | **Gelöst & verifiziert** |
| **SP-04** | **Barrierefreiheits-Overlay (`US8`) & OS-Präferenzen** – Lassen sich Schriftgrösse, Kontrast, Abstand und Vorlesen ohne externe Libraries umsetzen? | Mittel | **CSS Custom Properties + `html[data-*]` + Web Speech API (`de-CH`)** in `initAccessibility()`. | 3 Schriftgrössen (`A/A+/A++`), Hoher Kontrast (inkl. `prefers-contrast: more`), Abstandsmodus, `prefers-reduced-motion` und Vorlesen mit Fallback-Toast implementiert; alle 15 Farbkontraste geprüft (≥ 4.9:1). | **Gelöst & verifiziert** |
| **SP-05** | **Tastaturbedienung & Screenreader-Semantik** – Funktionieren Custom-Kalender, Tabs, Modale und Fehlermeldungen ohne Maus? | Hoch | **WAI-ARIA-Pattern + `initFieldEnhancer()` + `restoreFocus()`** statt neuer UI-Bibliothek. | Pfeiltasten im Kalender und Login-Tabs, `aria-describedby` auf allen Feldern, Error Summary mit Sprunglinks, natives `<dialog>`-Fokusmanagement. | **Gelöst & verifiziert** |
| **SP-06** | **Datei-Upload (Foto/Dokument ≤ 10 MB)** – Wie werden Typ/Grösse geprüft und gespeichert? | Mittel | **Client-Validierung im Prototyp; Backend-Storage für Produktion** (Speicherlimit in `localStorage` ~5 MB). | `.jpg`, `.jpeg`, `.png`, `.pdf` bis 10 MB werden sofort bei `change` geprüft (`fieldErrorMessage("file")`); in der Demo wird nur der Dateiname persistiert. | **Frontend gelöst / Backend vorgemerkt** |
| **SP-07** | **Authentifizierung & Rollen-Schutz (`Kunde` vs. `Werkstatt`)** – Wie wird der Werkstattbereich produktiv abgesichert? | Hoch | **Demo-Session im Prototyp (transparent markiert); echte Auth erst mit Backend.** | Workshop-Aufruf ohne Session leitet auf `login.html?role=staff` um; produktiv sind Session-Cookies/JWT, Argon2/bcrypt und serverseitige RBAC-Prüfung erforderlich. | **Abgrenzung geklärt (Backend-Phase)** |
| **SP-08** | **Echte E-Mail-/SMS-Benachrichtigungen & Kontrollschild-Lookup** – Wie erfolgen externe Benachrichtigungen und Fahrzeugsuche produktiv? | Gering | **Lokale Benachrichtigungsliste (`W09`) + eigene Stammkunden-DB statt externer Behörden-API.** | Statuswechsel, Rückrufe und Absagen landen in `W09` mit Demo-Hinweis; Kontrollschild-Lookup durchsucht lokale Buchungen (CH-Strassenverkehrsämter bieten keine offene Gratis-API). | **Entschieden & dokumentiert** |
