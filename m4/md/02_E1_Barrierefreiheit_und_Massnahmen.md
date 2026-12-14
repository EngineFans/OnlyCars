# Deliverable E1: Barrierefreie Umsetzung & Massnahmen-Tabelle (M4)

**Studio EngineFans** · Projekt **OnlyCars** · **Milestone M4**, 14. Dezember 2026

---

## 1. Anforderungen an eine barrierefreie Benutzerschnittstelle (WCAG-Prinzipien)

Gemäss **WCAG 2.1 (Level AA)** sowie unseren Interviews (`I1–I3`) und Personas (**Margrit Keller**, 68, gelegentlich unsicher am Bildschirm / iPad; **Luca Meier**, 29, bucht schnell auf dem Smartphone; **Daniel**, Werkstatt, arbeitet parallel unter Zeitdruck) orientiert sich die Umsetzung an den vier WCAG-Prinzipien:

| WCAG-Prinzip | Bedeutung für OnlyCars (worauf es beim Entwurf ankommt) | Konkrete Leitlinie im Projekt |
|---|---|---|
| **1. Wahrnehmbar** | Inhalte, Preise, Kalenderstatus und Fehlermeldungen müssen auch bei Sehschwäche, Sonnenlicht (Handy) oder Screenreader-Nutzung klar erkennbar sein – **nie nur über Farbe**. | Hohe Kontraste (≥ 4.5:1), Status-Pills und Kalender/Slots immer mit **Text + Symbol** (*«Frei»* / *«Belegt»*, *«✓ Gewählt»*), skalierbare Schrift (`A / A+ / A++`), Alt-Texte für Bilder. |
| **2. Bedienbar** | Alle Flows (Termin buchen, verschieben, Werkstattverwaltung) müssen per **Touch (mind. 44 × 44 px)** und vollständig per **Tastatur** ohne Zeitdruck bedienbar sein. | Skip-Link zum Hauptinhalt, deutlicher `:focus-visible`-Rahmen (3 px), Pfeiltasten-Steuerung in Kalender & Tabs, lange/pausierbare Toasts (6–10 s + Schliessen-Button). |
| **3. Verständlich** | Laientaugliche Sprache ohne Werkstatt-Fachjargon; Pflichtfelder, Formate und Fehlerursachen müssen sofort klar sein. | Klar gekennzeichnete Pflichtfelder (`*`), Format-Beispiele unter Eingabefeldern, verständliche Inline-Fehlermeldungen mit Korrekturvorschlag, Error Summary mit Sprunglinks, Sicherheitsabfragen vor kritischen Aktionen. |
| **4. Robust** | Sauberes semantisches HTML5 und standardkonforme WAI-ARIA-Attribute sorgen dafür, dass Browser, iOS/Android und Screenreader zuverlässig zusammenarbeiten. | Native `<button>`, `<label>`, `<dialog>`-Elemente, `lang="de-CH"`, eindeutige `aria-describedby`-Verknüpfungen und Live-Regionen (`aria-live="polite"` / `role="status"` / `role="alert"`). |

---

## 2. Massnahmen-Tabelle Barrierefreiheit (Element → Massnahme → geprüft mit)

### 2.1 Pflicht-Massnahmen (Basis-Barrierefreiheit)

| Element / Bereich | Umgesetzte Massnahme | WCAG-Bezug | Geprüft mit |
|---|---|---|---|
| **Formular-Labels & Pflichtfelder** (`pages/termin.html`, `login.html`, `termine.html`, `index.html`) | Jedes `<input>`, `<select>` und `<textarea>` liegt in einem expliziten `<label>`; `initFieldEnhancer()` setzt `aria-required="true"` bei `required`-Feldern und verknüpft Hinweise/Fehler per `aria-describedby`. | 1.3.1, 3.3.2 | DOM-Inspektion & JS-Check (`enhanceFields()`), Tastatur-Durchlauf |
| **Tastatur- & Tab-Navigation** (alle Seiten) | Logische DOM-Reihenfolge, alle interaktiven Elemente über `<button>`/`<a>` per `Tab` erreichbar, Fokus-Rückführung nach Kalender-/Slot-Re-Render (`restoreFocus()`), Fokus auf neue Schritt-Überschrift im Wizard. | 2.1.1, 2.4.3 | Kompletter Buchungs- und Werkstatt-Flow ausschliesslich mit `Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc` |
| **Sichtbarer Fokus** (`styles.css`) | Globales `:focus-visible { outline: 3px solid #005fcc; outline-offset: 3px; }` sowie `.service-choice:focus-within` für versteckte Radio-Inputs. | 2.4.7 | Visuelle Prüfung aller Controls (Buttons, Links, Cards, Kalender, Chips, Modale) |
| **Farbkontraste** (`styles.css`) | `--ink` `#1d1d1f` (16.83:1), `--muted` `#59595e` (6.12:1–6.96:1), `--blue` `#0062c4` (5.93:1), `--red` `#b42318` (6.57:1), `--green` `#18794e` auf `#e9f7ef` (4.90:1), Toasts (7.45:1–9.06:1). | 1.4.3 | Rechnerische Kontrastprüfung aller 15 Vordergrund/Hintergrund-Paare (Python WCAG-2.1-Skript) |
| **Alt-Texte & Semantik** (`index.html`, `pages/*.html`) | Dekorative Icons/Logos mit `alt=""` und `aria-hidden="true"`; Hero-Illustration mit beschreibendem `alt="Illustration eines blauen Autos vor einer Werkstatt"`; ein `<h1>` pro Seite, `<main id="main">`, `<nav aria-label=...>`, `lang="de-CH"`. | 1.1.1, 1.3.1, 3.1.1 | Automatisierter HTML-Check über alle 4 Seiten (0 fehlende `alt`-Attribute) |
| **Status ohne reine Farbkodierung** (Kalender, Slots, Status-Pills) | Belegte Slots mit Text `· Belegt` + Durchstreichung; ausgewählter Slot mit `✓ ... · Gewählt` + `aria-pressed`; Status-Pills mit Text (*Offen*, *Bestätigt*, *Abgeschlossen*, *Abgelehnt*). | 1.4.1 | Visuelle Prüfung & Code-Review (`app.js` / `styles.css`) |
| **Verwaltungs-Flow Werkstatt** (`pages/termine.html#workshop`, `app.js`) | Terminliste als `<table>` mit Spaltenköpfen; Aktionen *Bestätigen*, *Ablehnen* / *Absagen* (auch für bestätigte Termine) und *Löschen* (nur abgelehnte/abgeschlossene Termine) als echte `<button>`. Ablehnen, Absagen, Abschliessen und Löschen fragen per `<dialog>` nach (Fokus im Dialog, `Esc` schliesst); danach Feedback per Toast (`role="status"`, `aria-live="polite"`) und aktualisierter Status-Pill. | 2.1.1, 3.3.4, 4.1.3 | Kompletter Ablauf per Tastatur (Bestätigen → Absagen → Löschen), Screenreader-Ansage des Toasts geprüft |
| **Login-Maske** (`pages/login.html`, `app.js`) | Pflichtfelder mit `*` + Legende und `aria-required`; Fehlermeldung direkt am Feld (`aria-invalid`, `role="alert"`); Knopf *Anzeigen / Verbergen* für das Passwort mit `aria-pressed` und wechselndem `aria-label`. | 3.3.1, 3.3.2, 4.1.2 | Leeres Formular absenden, falsche E-Mail, Passwort < 8 Zeichen; Passwort-Knopf per Tastatur und Screenreader |
| **Vorlesen mit deutscher Stimme** (`app.js`, Lesehilfe) | `speechSynthesis` wählt aktiv eine deutsche Stimme (`de-CH`, sonst `de-DE` / `de-AT`) über `getVoices()`; ohne installierte deutsche Stimme erscheint ein Hinweis. Seiten mit `lang="de-CH"`, damit Screenreader (NVDA, Narrator, VoiceOver) Deutsch sprechen. | 3.1.1 | Vorlesen in Edge/Chrome unter Windows (deutsche Stimme hörbar), Hinweis ohne deutsche Stimme geprüft |

### 2.2 Erweiterte Massnahmen über das Minimum hinaus (für 3 Punkte)

| Element / Bereich | Vorgeschlagene & umgesetzte Massnahme | Nutzen (v. a. Sehschwäche / Screenreader / Motorik) | Geprüft mit |
|---|---|---|---|
| **Skip-Link** (alle 4 Seiten) | `<a class="skip-link" href="#main">Zum Inhalt springen</a>` erscheint bei Fokus oben links und überspringt die Navigation. | Tastatur- und Screenreader-Nutzende gelangen sofort zum Inhalt. | `Tab`-Test direkt nach Seitenaufruf |
| **Globale Lesehilfe (`A+`)** (Sticky-Header auf jeder Seite) | 3 Schriftgrössen (`A` 100 %, `A+` 115 %, `A++` 130 % über `rem`/Root-`font-size`), **Hoher Kontrast** (21:1 Schwarz/Weiss + 2 px Rahmen), **Mehr Abstand & unterstrichene Links** (`line-height: 1.78`, `letter-spacing`, `word-spacing`), **Vorlesen** via `window.speechSynthesis` (`de-CH`) mit visueller Hervorhebung (`.rd-now`). Einstellungen werden in `localStorage` gespeichert. | Direkte Unterstützung bei Sehschwäche, Presbyopie (Margrit) und Leseschwierigkeiten. | Test auf allen 4 Seiten inkl. Zoom 130 % ohne horizontales Scrollen |
| **OS-Präferenz-Erkennung** (`styles.css`, `app.js`) | Automatisches Übernehmen von `prefers-contrast: more` (aktiviert Hohen Kontrast beim ersten Besuch) und `prefers-reduced-motion: reduce` (deaktiviert Animationen/Smooth-Scroll). | Respektiert Systemvorgaben ohne manuelle Konfiguration. | CSS-Media-Query- & Code-Prüfung |
| **Fehlermeldungen per `aria-live` & Error Summary** (`app.js`) | Unsichtbare Live-Region `#oc-live` (`aria-live="polite"`) für Schrittwechsel/Kalender/Lesehilfe; Einzelfelder mit `aria-live="polite"` + `aria-invalid="true"`; zentrale **`.error-summary` (`role="alert"`)** oberhalb des Formulars mit klickbaren Sprunglinks zu jedem fehlerhaften Feld. | Keine überlappenden Screenreader-Alarme; sofortige Navigation zu Korrekturen. | Code- & Funktionsprüfung (Fehlermeldungen + Sprunglinks in Wizard & One-Page) |
| **Tastatur-Pfeilnavigation in Kalender & Login-Tabs** (`app.js`) | Kalender-Tage mit `ArrowLeft/Right/Up/Down` navigierbar (überspringt deaktivierte Tage); Login-Tabs mit Roving-`tabindex`, `ArrowLeft/Right`, `Home`, `End`. | Entspricht WAI-ARIA Authoring Practices für komplexe Widgets. | Tastatur-Durchlauf in `termin.html` und `login.html` |
| **Touch-Ziele & Toasts** (`styles.css`, `app.js`) | Mindestens 44 × 44 px (Buttons 48 px) für alle Klickflächen; Toasts bleiben 6 s / 10 s sichtbar, pausieren bei Hover/Fokus und sind manuell schliessbar. | Verhindert Fehltippen auf Smartphone/iPad und Zeitdruck beim Lesen. | CSS-Massprüfung & Timer-/Hover-Prüfung |
