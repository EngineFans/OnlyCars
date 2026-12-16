# Deliverable E1: Barrierefreie Umsetzung & Massnahmen-Tabelle (M4)

**Studio EngineFans** · Projekt **OnlyCars** · **Milestone M4**, 14. Dezember 2026

---

## 1. Anforderungen an eine barrierefreie Benutzerschnittstelle (WCAG-Prinzipien)

Gemäss **WCAG 2.1 (Level AA)** sowie unseren Interviews (`I1–I3`) und Personas (**Margrit Keller**, 68, gelegentlich unsicher am Bildschirm / iPad; **Luca Meier**, 29, bucht schnell auf dem Smartphone; **Daniel**, Werkstatt, arbeitet parallel unter Zeitdruck) orientiert sich die Umsetzung an den vier WCAG-Prinzipien:

| WCAG-Prinzip | Bedeutung für OnlyCars (worauf es beim Entwurf ankommt) | Konkrete Leitlinie im Projekt |
|---|---|---|
| **1. Wahrnehmbar** | Inhalte, Preise, Kalenderstatus und Fehlermeldungen müssen auch bei Sehschwäche, Sonnenlicht (Handy) oder Screenreader-Nutzung klar erkennbar sein – **nie nur über Farbe**. | Hohe Kontraste (≥ 4.5:1), Status-Pills und Kalender/Slots immer mit **Text + Symbol** (*«Frei»* / *«Belegt»*, *«✓ Gewählt»*), skalierbare Schrift (`A / A+ / A++`), Alt-Texte für Bilder. |
| **2. Bedienbar** | Alle Flows (Termin buchen, verschieben, Login, Werkstattverwaltung) müssen per **Touch (mind. 44 × 44 px)** und vollständig per **Tastatur** ohne Zeitdruck bedienbar sein. | Skip-Link zum Hauptinhalt, deutlicher `:focus-visible`-Rahmen (3 px), Pfeiltasten-Steuerung in Kalender & Tabs, lange/pausierbare Toasts (6–10 s + Schliessen-Button). |
| **3. Verständlich** | Laientaugliche Sprache ohne Werkstatt-Fachjargon; Pflichtfelder, Formate und Fehlerursachen müssen sofort klar sein. | Klar gekennzeichnete Pflichtfelder (`*`), Format-Beispiele unter Eingabefeldern, verständliche Inline-Fehlermeldungen mit Korrekturvorschlag, Error Summary mit Sprunglinks, Sicherheitsabfragen vor kritischen Aktionen. |
| **4. Robust** | Sauberes semantisches HTML5 und standardkonforme WAI-ARIA-Attribute sorgen dafür, dass Browser, iOS/Android und Screenreader zuverlässig zusammenarbeiten. | Saubere Überschriften-Hierarchie (`h1` → `h2` → `h3`), native `<button>`, `<label>`, `<dialog>`-Elemente, `lang="de-CH"`, eindeutige `aria-describedby`-Verknüpfungen und Live-Regionen (`aria-live="polite"` / `role="status"` / `role="alert"`). |

---

## 2. Massnahmen-Tabelle Barrierefreiheit (Element → Massnahme → wie geprüft)

### 2.1 Basis-Massnahmen (Pflicht-Anforderungen)

| Element | Massnahme (umgesetzt) | WCAG | Wie geprüft |
|---|---|---|---|
| **Überschriften-Hierarchie** (`index.html`, `pages/*.html`, `app.js`) | Genau ein `<h1>` pro Seite; logische Struktur `h1` → `h2` → `h3` ohne übersprungene Ebenen (auch in dynamischen Werkstatt-Views). | 1.3.1, 2.4.6 | Automatisiertes Python-Prüfskript über alle 4 HTML-Seiten (`h1=1`, `skipped_level=False` auf allen Seiten). |
| **Formular-Labels & Pflichtfelder** (alle Formulare) | Jedes `<input>`, `<select>` und `<textarea>` liegt in einem expliziten `<label>`; `*`-Legende am Formularanfang; `initFieldEnhancer()` setzt `aria-required="true"`, `aria-label` (ohne Hinweistext-Vermischung) und verknüpft `.field-hint` / `.field-error` per `aria-describedby`. | 1.3.1, 3.3.2 | DOM-Prüfung (`enhanceFields()`), Inspektion von `termin.html`, `login.html`, `termine.html` und `index.html`. |
| **Tab-Reihenfolge & Tastaturbedienung** (alle Seiten) | Logische DOM-Reihenfolge ohne positives `tabindex`; alle Controls sind native `<button>`/`<a>`/`<input>`; Fokus-Wiederherstellung (`restoreFocus()`) nach Kalender-/Slot-Neurender; Fokus auf neue Schritt-Überschrift im Wizard. | 2.1.1, 2.4.3 | Kompletter Kunden-Flow (Buchung + Login) und Verwaltungs-Flow (Bestätigen, Absagen, Löschen) nur mit `Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc` durchlaufen. |
| **Sichtbarer Fokus** (`styles.css`) | Globales `:focus-visible { outline: 3px solid #005fcc; outline-offset: 3px; }` sowie `.service-choice:focus-within` für die versteckten Radio-Inputs der Leistungskarten. | 2.4.7 | Tastatur-Durchlauf über alle interaktiven Elemente (Buttons, Links, Cards, Kalender, Chips, Modale). |
| **Kontrast** (`styles.css`) | `--ink` `#1d1d1f` (16.83:1), `--muted` `#59595e` (6.12:1–6.96:1), `--blue` `#0062c4` (5.93:1), `--red` `#b42318` (6.57:1), `--green` `#18794e` auf `#e9f7ef` (4.90:1), Toasts (7.45:1–9.06:1). | 1.4.3 | Rechnerische WCAG-2.1-Kontrastprüfung über alle 15 Vordergrund/Hintergrund-Paare (Python-Skript: alle ≥ 4.90:1 AA/AAA). |
| **Alternativtexte** (`index.html`, `pages/*.html`) | Dekorative Logos/Icons mit `alt=""` und `aria-hidden="true"`; Hero-Illustration mit beschreibendem `alt="Illustration eines blauen Autos vor einer Werkstatt"`. | 1.1.1 | Automatisiertes Prüfskript über alle 4 HTML-Seiten (`missing_alt=0`). |
| **Meldungen per `aria-live`** (`app.js`, HTML) | `#toast-region` (`role="status"`, `aria-live="polite"`), unsichtbare Live-Region `#oc-live` (`aria-live="polite"`) für Schrittwechsel/Kalender/Laden, Einzelfehler mit `aria-live="polite"`, zentrale Error Summary & Fehler-Toasts mit `role="alert"`. | 4.1.3 | Code-Review und Funktionsprüfung der dynamischen Status- & Fehlermeldungen in beiden Flows. |

### 2.2 Erweiterte Massnahmen über das Minimum hinaus (für 3 Punkte)

| Element | Vorgeschlagene & umgesetzte Massnahme | Nutzen | Wie geprüft |
|---|---|---|---|
| **Skip-Link** (alle 4 Seiten) | `<a class="skip-link" href="#main">Zum Inhalt springen</a>` erscheint bei Fokus oben links und überspringt Header/Navigation. | Direkter Einstieg in den Hauptinhalt für Tastatur- & Screenreader-Nutzende. | `Tab`-Test direkt nach Seitenaufruf auf allen 4 Seiten. |
| **Globale Lesehilfe (`A+`)** (Sticky-Header auf jeder Seite) | 3 Schriftgrössen (`A` 100 %, `A+` 115 %, `A++` 130 % via Root-`font-size`), **Hoher Kontrast** (21:1 Schwarz/Weiss + 2 px Rahmen), **Mehr Abstand & unterstrichene Links** (`data-spacing="wide"`), **Vorlesen** via `window.speechSynthesis` (`de-CH`) mit `.rd-now`-Hervorhebung. | Gezielte Optimierung für Sehschwäche, Presbyopie (Margrit) und Leseschwierigkeiten. | Test auf allen 4 Seiten inkl. 130 %-Schriftgrösse ohne horizontales Scrollen. |
| **OS-Präferenz-Erkennung** (`styles.css`, `app.js`) | `prefers-contrast: more` aktiviert beim ersten Besuch automatisch den Hohen Kontrast; `prefers-reduced-motion: reduce` deaktiviert Animationen und Smooth-Scrolling. | Respektiert Betriebssystem-Einstellungen ohne manuelle Konfiguration. | CSS-Media-Query- & Logik-Prüfung in `initAccessibility()`. |
| **Error Summary mit Sprunglinks** (`app.js`) | Bei Validierungsfehlern im Buchungsformular erscheint oberhalb des Formulars eine `.error-summary` (`role="alert"`) mit klickbaren Links direkt zu jedem fehlerhaften Feld. | Schnelle Orientierung und Korrektur bei mehreren Fehlern gleichzeitig. | Test mit leerem/fehlerhaftem Absenden in Wizard und One-Page-Variante. |
| **Pfeiltasten-Navigation** (Kalender & Login-Tabs) | Kalender-Tage mit `ArrowLeft/Right/Up/Down` navigierbar (überspringt gesperrte Tage); Login-Tabs mit Roving-`tabindex` und `ArrowLeft/Right/Home/End`. | Entspricht WAI-ARIA Authoring Practices für komplexe Widgets. | Tastatur-Durchlauf in `pages/termin.html` und `pages/login.html`. |
| **Passwort-Sichtbarkeit & Toast-Timing** | Passwort-Anzeigen/Verbergen-Button (`.password-toggle`) im Login; Toasts bleiben 6 s / 10 s sichtbar, pausieren bei Hover/Fokus und sind per `×` schliessbar. | Weniger Tippfehler auf Mobilgeräten; kein Zeitdruck beim Lesen von Meldungen (WCAG 2.2.1). | Funktionsprüfung in `login.html` und Timing-/Hover-Prüfung von `showToast()`. |
