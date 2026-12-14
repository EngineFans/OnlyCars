# Deliverable C2: HiFi-Prototyp, Release-Iteration & Spike-Liste (M4)

**Studio EngineFans** (Felix, Gregory, Demian) · Projekt **OnlyCars** · **Milestone M4**, 14. Dezember 2026  
**Repository-Link:** `https://github.com/EngineFans/OnlyCars`  
**Abgabe-ZIP:** `Studio-EngineFans_M4.zip` (enthält den lauffähigen HiFi-Prototyp unter `hifi-prototyp/` ohne `node_modules`, direkt lokal im Browser ausführbar)

---

## 1. Übersicht aller Pflichtbausteine im HiFi-Prototyp

Der HiFi-Prototyp bildet alle Pflichtbausteine aus den Skizzen und dem Analyse-Dossier (`K01–K14`, `W00–W15`) klickbar in **HTML5, CSS3 und Vanilla JavaScript** ab – ohne Build-Step, ohne `node_modules` und ohne Serverabhängigkeit:

- **Landingpage (`index.html`):** Hero mit direktem Einstieg (*Termin vereinbaren*) und Telefon-CTA (`044 123 45 67`), 3 Leistungen mit Richtpreisen/Dauer, Ablauf-Callout, Kontaktbereich mit **Rückruf-Formular (`AF-10`)**, rechtliche `<details>`-Sektionen und Einzelstandort-Hinweis Zürich.
- **Navigation & globale Lesehilfe:** Sticky-Header mit Skip-Link (*«Zum Inhalt springen»*), Hauptnavigation, globaler **Lesehilfe (`A+`)** und Footer mit Werkstatt-Login.
- **Kunden-Flow (`pages/termin.html`, `pages/termine.html#customer`):** Terminbuchung ohne Konto mit **3 umschaltbaren Varianten** (1: Geführter 4-Schritt-Wizard, 2: One-Page mit Sticky-Live-Summary, 3: Schnellbuchung mit Kontrollschild-Suche & nächstem freien Termin), bedingter Symptom-Auswahl bei *Reparatur* (`US3`), Ersatzfahrzeug-Option (`AF-06`), Kalender/Zeitslots, Inline-Validierung und Bestätigungs-Modal (`K06`); im Kundenportal *Meine Termine* (inkl. Verschieben `K03`, Absagen & Löschen), *Meine Fahrzeuge* und *Profil & Einstellungen (`K14`)*.
- **Login-Maske (`pages/login.html`):** Kunden-Login, Konto erstellen, Passwort-Reset (Demo) und Werkstatt-Login (`?role=staff`) mit Pflichtfeldern (`*`), Inline-Fehlermeldungen, **Passwort-Anzeigen/Verbergen-Toggle** und simuliertem Ladezustand.
- **Verwaltungs-Flow (`pages/termine.html#workshop`):** Übersicht & Terminverwaltung (`W01–W04`, `W11–W13`) als filterbare Tabelle mit **Bestätigen**, **Absagen/Ablehnen** (mit Rückfrage-Modal), **Abschliessen** (mit Rückfrage-Modal) und **Löschen** (mit Rückfrage-Modal für abgeschlossene/abgelehnte Termine), simuliertem Ladezustand und Feedback-Banner + Toast; dazu Kunden (`W05`), Gespeicherte Kundenfahrzeuge (`W06`), Leistungen (`W07`), Öffnungszeiten (`W08`), Benachrichtigungen (`W09`), Statistik (`W10`), Konto (`W14`) und Hilfe (`W15`).

---

## 2. Zustände in beiden Flows & Hilfe aus Test Tag 3

Alle vier geforderten Systemzustände sind sowohl im **Kunden-Flow** als auch im **Verwaltungs-Flow** sichtbar umgesetzt:

| Zustand | Kunden-Flow (`termin.html`, `login.html`, `termine.html#customer`) | Verwaltungs-Flow (`termine.html#workshop`) |
|---|---|---|
| **Leer (`empty-state`)** | Hinweis im Slot-Bereich vor Datumswahl / bei ausgebuchtem Tag (*«Nächsten freien Tag wählen»*); Leerzustand unter *Meine Termine* & *Meine Fahrzeuge* mit direktem CTA. | Leerzustand in der Termintabelle mit **«Filter zurücksetzen»** (bei aktivem Filter) bzw. **«+ Neuer Termin»** & **«Demo-Daten laden»**; Leerzustände in Kunden, Fahrzeugen & Benachrichtigungen. |
| **Laden (simuliert)** | Spinner (`.is-loading`, `aria-busy="true"`) + Deaktivierung beim Buchungs-Submit (650 ms), beim Login (400 ms) sowie beim Absagen/Löschen (350 ms). | `withSimulatedLoad()` (350 ms Spinner + `aria-busy="true"`) bei **Bestätigen**, **Absagen/Ablehnen**, **Abschliessen** und **Löschen** im Werkstattbereich. |
| **Fehler** | Zentrale **Error Summary** (`role="alert"`) mit Sprunglinks, rote Inline-Feldfehler (`.field-error`), Gruppenfehler unter Service-Auswahl/Slots, Login-Fehlermeldungen. | Inline-Feldfehler in Termin bearbeiten (`W04`), Neuer Termin (`W11`), Öffnungszeiten (`W08`) und Werkstattkonto (`W14`) inkl. Fokus-Sprung auf das erste fehlerhafte Feld. |
| **Erfolg / Feedback** | Bestätigungs-Modal (`K06`) mit **«So geht es weiter»**-Timeline, grüner Rahmen (`.is-valid`), `.form-status.is-success` (Rückruf, Profil), Toast mit Pause & `×`. | Sichtbares **Feedback-Banner** (`.staff-feedback`, `role="status"`) oberhalb der Ansicht + aktualisierte Status-Pill in der Tabelle + Toast-Meldung. |

**Gezielte Hilfe dort, wo der Usability-Test von Tag 3 Fragen ausgelöst hat:**
- **Problem `P1` (`W06` Gespeicherte Kundenfahrzeuge):** Testperson hielt `W06` irrtümlich für eine Live-Hallenbelegung. → **Umgesetzte Hilfe:** Klarer Titel *«Gespeicherte Kundenfahrzeuge»*, permanenter Erklärungstext (*«keine Live-Belegungsübersicht physischer Werkstattplätze»*) und Spalte *Nächster Termin*.
- **Problem `P2` (`K14` Profil & Einstellungen):** Testperson erwartete im Kundenbereich eine Einstellungsseite. → **Umgesetzte Hilfe:** Eigener Tab **«Profil & Einstellungen» (`K14 · US9`)** direkt im Kundenportal inkl. Benachrichtigungs-Checkbox und Inline-Validierung.

---

## 3. Release-Iteration (M3 → M4): Analysierte Probleme & Verbesserungen

| # | Analysiertes Problem (Ist-Zustand M3) | Auswirkung für Nutzende | Umgesetzte Verbesserung in M4 (`app.js` / `styles.css`) |
|---|---|---|---|
| **I-01** | **Kontrastwerte einzelner UI-Tokens knapp:** `--blue` (`#0071e3`, 4.49:1) und `--muted` (`#6e6e73` auf `--soft`, 4.42:1) lagen minimal unter 4.5:1. | Erschwerte Lesbarkeit bei Sehschwäche oder hellem Display. | `--blue` auf `#0062c4` (5.93:1) und `--muted` auf `#59595e` (6.12:1–6.96:1) angepasst; alle 15 geprüften Farbkombinationen erreichen mindestens **WCAG AA**. |
| **I-02** | **Fokusverlust nach Kalender-/Slot-Klick & Schrittwechsel:** Beim Neu-Rendern ging der Tastaturfokus verloren. | Tastatur- und Screenreader-Nutzende mussten sich neu durch die Seite tabben. | `restoreFocus()` nach Kalender-/Monats-/Slot-Klick, Pfeiltasten-Navigation im Kalender (`ArrowLeft/Right/Up/Down`), Fokus auf neue Schritt-Überschrift und dynamischer `document.title`. |
| **I-03** | **Fehlende `aria-describedby`-Verknüpfung & Mehrfach-Alarme:** Hinweise/Fehler waren nicht mit Feldern verknüpft. | Screenreader lasen Hinweise/Fehler beim Fokussieren nicht zuverlässig vor. | `initFieldEnhancer()` verknüpft Hinweise, Zeichenzähler und Fehler per `aria-describedby`, setzt `aria-required="true"` und nutzt `aria-live="polite"` pro Feld plus zentrale **Error Summary**. |
| **I-04** | **Leistungs-/Terminwahl-Fehler nur als Toast:** Fehlte Leistung oder Datum/Zeit, war der Fehler nach 4 s weg. | Fehlerursache war nicht mehr am Element sichtbar. | `setGroupError()` zeigt persistente Inline-Fehler unter Leistungsgrid bzw. Zeitslots; Wizard springt automatisch zum fehlenden Schritt. |
| **I-05** | **Verwaltungs-Flow ohne simulierten Ladezustand & ohne Empty-CTAs:** Aktionen wirkten zu abrupt; leere Tabelle bot keine Rückkehr. | Kein sichtbarer Ladezustand im Verwaltungs-Flow; Sackgasse nach Löschen/Filtern. | `withSimulatedLoad()` (350 ms) + sichtbares `.staff-feedback`-Banner bei Bestätigen/Absagen/Abschliessen/Löschen; Empty-State-Buttons *«Filter zurücksetzen»* und *«Demo-Daten laden»*. |
| **I-06** | **Toasts verschwanden nach 4.2 s ohne Pause:** Für ältere Nutzende oft zu schnell. | Bestätigungen oder Fehlermeldungen konnten verpasst werden. | Toasts bleiben **6 s** (Erfolg) bzw. **10 s** (Fehler), pausieren bei Hover/Fokus und haben einen Schliessen-Button (`×`) (WCAG 2.2.1). |
| **I-07** | **Fehlende «Wie geht es weiter?»-Info & Passwort-Sichtbarkeit:** Unklarheit nach Buchung; Passwort-Tippfehler im Login. | Unsicherheit nach dem Klick; unnötige Fehler beim Login. | Bestätigungs-Modal um *«So geht es weiter»*-Timeline ergänzt; Passwort-Anzeigen/Verbergen-Toggle im Login ergänzt. |

---

## 4. Spike-Liste mit Entscheiden und Ergebnissen (M4)

Jeder Spike wurde abgearbeitet und mit **Entscheid (Bauen / Vereinfachen / Weglassen)** sowie **Ergebnis** dokumentiert:

| Spike-ID | Thema / Technische Frage | Risiko | Entscheid | Ergebnis & Nachweis im Prototyp | Status |
|---|---|---|---|---|---|
| **SP-01** | **Lokale Lauffähigkeit ohne Server & Build (`file://` vs. Static Host)** | Hoch | **Bauen** (Vanilla HTML5/CSS3/JS ohne Bundler oder `node_modules`). | Alle 4 HTML-Seiten laufen direkt über `file://` und jeden Static-Host; `node --check app.js` fehlerfrei. | **Gelöst** |
| **SP-02** | **Zustands-Sync über 3 Buchungsvarianten** | Mittel | **Bauen** (zentrales `booking`-Objekt + `syncBookingInputs()`). | Leistung, Symptome, Datum, Slot, Ersatzfahrzeug und Felder bleiben beim Variantenwechsel erhalten. | **Gelöst** |
| **SP-03** | **Dynamische Slot-Berechnung gegen Öffnungszeiten (`W08`)** | Mittel | **Vereinfachen** (clientseitige Berechnung gegen `data.hours` & Leistungsdauer statt Backend-Kalender-Engine). | Geschlossene Tage (z. B. Freitag in `W08` geschlossen) sperren sofort alle Slots im Buchungskalender. | **Gelöst** |
| **SP-04** | **Barrierefreiheits-Overlay (`US8`) & OS-Präferenzen** | Mittel | **Bauen** (CSS-Tokens + `localStorage` + Web Speech API `de-CH` mit Fallback). | 3 Schriftgrössen (`A/A+/A++`), Hoher Kontrast (inkl. `prefers-contrast: more`), Abstandsmodus, `prefers-reduced-motion` und Vorlesen umgesetzt; 15 Kontrastpaare ≥ 4.90:1. | **Gelöst** |
| **SP-05** | **Tastaturbedienung & Screenreader-Semantik** | Hoch | **Bauen** (WAI-ARIA-Pattern + `initFieldEnhancer()` + `restoreFocus()`). | Pfeiltasten in Kalender & Login-Tabs, `aria-describedby` auf allen Feldern, Error Summary mit Sprunglinks, natives `<dialog>`. | **Gelöst** |
| **SP-06** | **Datei-Upload (Foto/Dokument ≤ 10 MB)** | Mittel | **Vereinfachen** (Client-Validierung bauen; binäre Speicherung im Prototyp weglassen). | `.jpg/.png/.pdf` ≤ 10 MB werden bei `change` geprüft; im Browser wird nur der Dateiname gespeichert (`localStorage`-Limit). Produktiv: Object-Storage. | **Gelöst (Demo-Scope)** |
| **SP-07** | **Echte Authentifizierung & RBAC-Schutz** | Hoch | **Vereinfachen** (Demo-Session & Rollen-Weiterleitung bauen; echte Krypto-Auth für Backend vorsehen). | Ungeschützter Aufruf von `#workshop` leitet zu `login.html?role=staff`; Passwörter werden im Prototyp nicht gespeichert (transparent markiert). | **Gelöst (Demo-Scope)** |
| **SP-08** | **Externe E-Mail-/SMS-Benachrichtigungen & CH-Kontrollschild-API** | Gering | **Weglassen** (externe APIs weglassen; durch lokale Benachrichtigungsliste `W09` & lokalen Fahrzeug-Lookup ersetzen). | Rückrufe, Bestätigungen und Absagen erscheinen in `W09`; Kontrollschild-Lookup nutzt lokale Buchungen (CH-Ämter bieten keine offene Gratis-API). | **Entschieden** |
