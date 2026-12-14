# HiFi-Grundgerüst, Spike-Liste & KI-Notiz (M3)

**Studio EngineFans** · Projekt **OnlyCars** · **Milestone M3**, 14. Dezember 2026  
**Repository-Link:** `https://github.com/EngineFans/OnlyCars`  
**Enthalten in ZIP:** Ordner `hifi-prototyp/` (direkt lokal im Browser ausführbar, ohne Build-Step oder Server)

---

## 1. Stand des HiFi-Grundgerüsts

### 1.1 Tech-Stack & Architekturentscheidungen

| Aspekt | Entscheidung | Begründung |
|---|---|---|
| **Frontend-Technologien** | Reines **HTML5, CSS3 & Vanilla JavaScript (ES6+)** | Maximale Robustheit, null Fremd-Abhängigkeiten, sofort lokal per Doppelklick oder Static-Host ausführbar, kurze Ladezeiten auf Handy & iPad (`AF-08`). |
| **Design-System** | Apple-inspiriertes, helles System-UI (`styles.css`, CSS Custom Properties, 44–48 px Touch-Ziele) | Ruhige, schlichte Oberfläche gemäss Interviews (`I1–I3`); klare Kontraste und konsistente Komponenten über Kunden- und Werkstattbereich. |
| **Responsive Breakpoints** | Desktop (> 900 px), Tablet (≤ 900 px), Mobile (≤ 680 px & ≤ 420 px) | Kein horizontales Scrollen (`I3`), getestete Nutzbarkeit auf Smartphone (Luca), iPad (Margrit) und Laptop/Tablet (Daniel). |
| **Persistenz (Prototyp)** | Client-seitiges `localStorage` (`onlycars-demo-v1` & `onlycars-a11y-v1`) inkl. Demo-Seed | Ermöglicht durchgängige End-to-End-Tests (Kunde bucht → Werkstatt bestätigt/bearbeitet → Kunde sieht Status) ohne Backend-Infrastruktur. |
| **Barrierefreiheit** | Semantisches HTML, ARIA-Attribute, `:focus-visible`, Skip-Link, `prefers-reduced-motion`, globale **Lesehilfe (`A+`)** | Erfüllt **US8** (3 Schriftgrössen, Hoher Kontrast, Web Speech Vorlesen) auf jeder Seite konsistent. |

### 1.2 Dateistruktur des HiFi-Grundgerüsts

| Datei / Ordner | Rolle & Inhalt | Abgedeckte Screens / Stories |
|---|---|---|
| `index.html` | Startseite mit Hero, 3 Leistungen (Preis/Dauer), Ablauf-Callout, Kontakt + **Rückruf-Formular**, rechtliche `<details>`-Sektionen, Einzelstandort-Hinweis Zürich | `K01`, `K10`, `K13`, `AF-10`, `US8` |
| `pages/termin.html` | Terminbuchung ohne Konto mit **3 umschaltbaren Buchungsvarianten** (Wizard 4 Schritte, One-Page + Live-Summary, Schnellbuchung), bedingter **Symptom-Auswahl**, **Ersatzfahrzeug-Option**, Inline-Validierung & Bestätigungs-Modal | `K02–K06`, `US1–US4`, `AF-06`, `AF-12`, `C1`, `B4` |
| `pages/login.html` | Kunden-Login, Konto erstellen, Passwort zurücksetzen (Demo) & Werkstatt-Login (`?role=staff`) | `K07`, `K11`, `K12`, `W00`, `B4` |
| `pages/termine.html` | Kundenportal (*Meine Termine* inkl. Verschieben/Absagen, *Meine Fahrzeuge*, **Profil & Einstellungen `K14`**) & geschützter Werkstattbereich (`W01–W15`) | `K08`, `K09`, `K14`, `W01–W15`, `US5–US7`, `US9` |
| `styles.css` | Zentrales Design-System, Responsive-Regeln, High-Contrast- & Font-Size-Tokens, Komponenten-Styling | Alle Screens |
| `app.js` | Zustandsverwaltung, `localStorage`-Persistenz + Demo-Seed (*Marko Lück*, *Luca Meier*, *Margrit Keller*), Kalender-/Slot-Logik, Formular-Validierung, Modale, Toasts, Lesehilfe (`speechSynthesis`) | Alle Interaktionen |
| `img/` | `onlycars-mark.svg`, `car-illustration.svg` (skalierbare Vektorgrafiken, keine Pixelartefakte bei Zoom) | Header, Hero, Footer |

### 1.3 Kurzanleitung zum Testen des HiFi-Grundgerüsts

1. `hifi-prototyp/index.html` im Browser öffnen (funktioniert direkt über `file://` oder lokalen Webserver).
2. **Kunden-Flow:** *Termin vereinbaren* klicken → Buchungsvariante 1, 2 oder 3 testen (bei *Reparatur* erscheinen die 4 Symptom-Chips; bei Fehleingaben greift die Inline-Validierung). Unter *Meine Termine* sind bereits Beispieltermine vorhanden (inkl. *Verschieben* & *Absagen*) sowie der Tab *Profil & Einstellungen (`K14`)*.
3. **Werkstatt-Flow:** Im Footer *Werkstatt-Login* klicken → beliebige gültige E-Mail & Passwort (≥ 8 Zeichen) eingeben → *Werkstatt öffnen* → *Marko Lück (09:00 Uhr, Offen)* direkt bestätigen (`W01`/`W02`/`W03`), *Gespeicherte Kundenfahrzeuge (`W06`)* prüfen und unter *Öffnungszeiten (`W08`)* den Freitag schliessen.
4. **Reset für erneute Usability-Tests:** Im Werkstattbereich unter **Hilfe (`W15`) → «Demo zurücksetzen»** klicken.

---

## 2. Spike-Liste (Technische Risiko- & Machbarkeitsprüfungen)

Die Spike-Liste hält technische Unsicherheiten, Architektur-Risiken und deren Prüfstatus fest – getrennt nach Spikes, die wir **im HiFi-Grundgerüst bereits technisch gelöst/verifiziert** haben, und Spikes, die für eine spätere **Produktions-/Backend-Stufe** relevant sind.

| Spike-ID | Thema / Fragestellung | Risiko | Ergebnis / Lösung / Nächster Schritt | Prio | Status |
|---|---|---|---|---|---|
| **SP-01** | **Client-Persistenz & Speicher-Fehlerbehandlung (`localStorage`)** – Wie verhalten sich Buchungen bei vollem Browser-Speicher oder deaktiviertem Storage? | Mittel | In `app.js` über `saveData()` mit `try/catch` und Rollback-Logik (bei Fehler wird Buchung sauber aus dem State entfernt + roter Fehler-Toast) umgesetzt. Für Produktion: Ablösung durch REST-API + DB. | Hoch | **Verifiziert (HiFi)** |
| **SP-02** | **Dynamische Zeitslot-Berechnung aus Öffnungszeiten & Leistungsdauer** – Können geänderte Öffnungszeiten (`W08`, z. B. Freitag geschlossen) und Leistungsdauern (30/45/60 Min.) den Buchungskalender live steuern? | Hoch | In `availableTimes()` & `serviceMinutes()` gelöst: Slots passen sich dynamisch an `data.hours` und Leistungsdauer an; ungültige Slots werden bei Service-Wechsel verworfen. **Offen für Backend:** Echte Kapazitätsprüfung pro Hebebühne/Mechaniker gegen Doppelbuchungen. | Hoch | **Teilweise gelöst (Frontend OK / Backend offen)** |
| **SP-03** | **Browser-Vorlesefunktion (`Web Speech API`)** – Funktioniert `window.speechSynthesis` mit `de-CH` auf Desktop & iPad stabil und was passiert bei fehlender Unterstützung? | Mittel | In `initAccessibility()` umgesetzt mit `de-CH`-Stimme, Rate `0.95`, `try/catch`-Kapselung und Fallback-Toast (*«Vorlesen wird von diesem Browser nicht unterstützt»*). Stimmenqualität variiert je nach OS/Browser → auf Zielgerät (iPad Safari) im Re-Test prüfen. | Mittel | **Verifiziert (Gerätecheck iPad offen)** |
| **SP-04** | **Zustands-Synchronisation über 3 Buchungsvarianten** – Gehen Benutzereingaben verloren, wenn zwischen Wizard, One-Page und Schnellbuchung gewechselt wird? | Mittel | Über zentrales State-Objekt `booking` + `syncBookingInputs()` in `app.js` gelöst: Service, Symptome, Datum, Slot, Ersatzfahrzeug und alle Felder bleiben beim Umschalten erhalten. | Mittel | **Verifiziert (HiFi)** |
| **SP-05** | **Datei-Upload (Foto/Dokument bis 10 MB)** – Wie werden Dateityp und Grösse geprüft und gespeichert? | Mittel | Client-seitige Prüfung (`.jpg`, `.jpeg`, `.png`, `.pdf`, ≤ 10 MB) inkl. Inline-Fehlermeldung in `fieldErrorMessage("file")` umgesetzt. Aktuell wird nur der Dateiname gespeichert (`localStorage`-Limit ~5 MB). **Offen:** Backend-Object-Storage + serverseitiger Viren-/MIME-Check. | Mittel | **Frontend verifiziert / Backend offen** |
| **SP-06** | **Authentifizierung & Rollen-Sicherheit (Kunde vs. Werkstatt)** – Wie wird der Werkstattbereich produktiv geschützt? | Hoch | Im HiFi bewusst als lokaler Demo-Login gekennzeichnet (Passwort nicht gespeichert). **Offen für Produktion:** Echte Auth (Session-Cookies/JWT, Passwort-Hashing mit Argon2/bcrypt, RBAC-Middleware für `/workshop/*`). | Hoch | **Offen (Backend-Spike)** |
| **SP-07** | **Echte E-Mail-/SMS-Benachrichtigungen** – Wie erhalten Kunden Terminbestätigungen, Erinnerungen und Ablehnungen ausserhalb des Browsers? | Mittel | Im HiFi als lokale Benachrichtigungsliste (`W09`) + transparente Demo-Hinweise simuliert. **Offen:** Evaluation Transactional-Mail/SMS-Provider (z. B. Postmark/Twilio) inkl. DSG-Datenschutzprüfung. | Mittel | **Offen (Backend-Spike)** |
| **SP-08** | **Kontrollschild-Auto-Erkennung (Schnellbuchung Variante 3)** – Kann aus einem CH-Kontrollschild automatisch das Fahrzeugmodell ermittelt werden? | Gering | Im HiFi als lokale Suche in bisherigen Buchungen (+ Demo-Fallback) mit transparentem Hinweis umgesetzt. **Offen:** Datenschutz-/API-Abklärung (CH-Strassenverkehrsämter bieten keine offene Gratis-API → produktiv besser über eigene Stammkunden-DB lösen). | Gering | **Geklärt (Eigene Kunden-DB empfohlen)** |

---

## 3. KI-Notiz (M1 bis M3 vollständig nachgeführt)

Alle Inhalte, Konzepte und Code-Bausteine wurden vom Team **Studio EngineFans** (Felix, Gregory, Demian) fachlich geprüft, an die eigenen Projektergebnisse angepasst und verantwortet.

| Phase | Was | Womit | Was übernommen & wie vom Team geprüft |
|---|---|---|---|
| **M1** | Struktur des Dossiers, erste Personas & Empathy Maps, User Stories, sprachliche Überarbeitung | Microsoft Copilot, ChatGPT | Als Entwurf genutzt, vom Team überprüft und auf Basis der Interviews angepasst. |
| **M1** | Zusammenführung der Versionen, Canvas V2, Vorgehensvergleich, Persona-Belege, Anforderungen `AF-09`–`AF-12`, Diagramme | Claude | Formuliert auf Basis eigener Notizen, Protokolle und Empathy Maps; vom Team geprüft. |
| **M1 / M2** | Früher Klick-Prototyp (`OnlyCars-Prototyp(1).html`) & farbiger Mid-Fi-Prototyp (`OnlyCars-Prototyp-Farbe.html`) sowie HiFi-Basiscode | Claude / KI-Coding-Assistent | Code übernommen und angepasst; Inhalte, Screen-Struktur (`K01–K13`, `W00–W15`) und Varianten-Ideen vom Team aus Card Sorting & Paper-Prototypes vorgegeben. |
| **M1 / M2 / M3** | Interviews (`I1–I3`), Card Sorting (`CardSortingKunde.jpg`, `CardSortingWerkstatt.jpg`), Paper-Prototypes, Wireframes (`Designer.jpg`), Usability-Test Runde 1 (`user test.pdf`) | **Team (ohne KI)** | Vollständig selbst durchgeführt, fotografiert, getestet und protokolliert. |
| **M3** | Aufbereitung der M3-Dokumente (D1-Struktur & HiFi-Vergleichsvorlage, M3-Analyse-Dossier mit Änderungsmarkierungen, C1 Control-Mapping, B4 Formular-Spezifikation, C2 Hilfe-/Feedback-Konzept, Spike-Liste, PDF/HTML-Aufbereitung) sowie gezielte HiFi-Erweiterungen (Lesehilfe `US8`, Symptome `US3`, Ersatzfahrzeug `AF-06`, B4-Formathinweise, Rückruf `AF-10`, Verschieben/Bestätigen) | Antigravity (Gemini) | Auf Basis aller bestehenden Repository-Dateien (`Studio-EngineFans_M1.pdf`, `user test.pdf`, Fotos, HiFi-Code) erstellt; **keine** Testmesswerte erfunden (HiFi-Re-Test-Tabelle bewusst mit `[Eintragen]`-Platzhaltern für den realen Team-Durchlauf). Vom Team vor Abgabe zu prüfen und um die realen Re-Test-Messwerte zu ergänzen. |
