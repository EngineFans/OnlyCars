# E2 Barrierefreiheits-Prüfung – Befunde & Restliste (M5)

**Studio EngineFans** · Projekt **OnlyCars** · Erstprüfung 15.12.2026 («Vorher»), Behebung und Nachtest 16.12.2026 («Nachher»)

Geprüfte Seiten: `index.html` (Startseite), `pages/termin.html` (Buchung, Schritt 2 Datum & Zeit), `pages/termine.html#workshop` (Werkstattbereich).
Live-Version: https://enginefans.github.io/OnlyCars/

---

## 1. Prüfmittel

| Mittel | Was geprüft wird | Screenshot |
|---|---|---|
| **WAVE** (WebAIM) | Fehler, Warnungen, Struktur, ARIA, Kontrast | 01–04 |
| **axe DevTools 4.10** (WCAG 2.1 AA) | automatische Regelprüfung | 05, 06 |
| **Browser-Zoom 200 %** | Vergrösserung ohne Inhaltsverlust (1.4.4) | 07 |
| **Mobile Ansicht (~400 px)** | Umbruch ohne horizontales Scrollen (1.4.10) | 08, 09 |
| **Sehschwäche-Simulation** (Tritanopie, Achromatopsie, Kontrastverlust) | Information nicht nur über Farbe (1.4.1), Lesbarkeit | 10–12 |
| Code-Prüfung (DOM-Skript) | Ursache der WAVE-Meldungen, Kontrast-Berechnung | – |

## 2. Zwei Sehschwäche-Szenarien

**Szenario A – Altersbedingte Sehschwäche / Kontrastverlust (Persona Margrit Keller, iPad):**
Margrit vergrössert die Seite auf 200 % und sieht Farben blasser. Sie bucht einen Termin (Kalender + Uhrzeit wählen).
→ Screenshots 07, 09, 12.

**Szenario B – Farbsehschwäche (Tritanopie / Achromatopsie):**
Ein Kunde unterscheidet Blau/Grün nicht bzw. sieht nur Graustufen. Er muss freie und belegte Zeiten sowie den gewählten Tag erkennen.
→ Screenshots 10, 11.

## 3. Ergebnisse der Tools

| Seite | WAVE Fehler | WAVE Kontrastfehler | WAVE Warnungen | AIM-Score | axe Issues |
|---|---|---|---|---|---|
| Startseite | 0 | 0 | 0 | 10 / 10 | – |
| Buchung (`termin.html`) | – | – | – | – | 0 |
| Werkstatt (`termine.html#workshop`) | **1** | 0 | **2** | 9.7 / 10 | 0 |

Hinweis: axe meldet 0 Probleme, WAVE findet im Werkstattbereich trotzdem 1 Fehler. Tools prüfen unterschiedliche Regeln, deshalb braucht es mehrere Tools **und** manuelle Prüfung.

## 4. Befunde

| # | Befund | Wo | WCAG | Schwere | Ursache (im Code geprüft) | Massnahme |
|---|---|---|---|---|---|---|
| B1 | **Defekte ARIA-Referenz** (WAVE-Fehler) | Werkstatt, Bestätigungsdialog | 1.3.1, 4.1.2 | **Hoch** | `<dialog id="action-modal" aria-labelledby="action-modal-title">`: die ID `action-modal-title` gibt es erst, wenn ein Dialog geöffnet ist (`setModal()` in `app.js`). Beim Laden zeigt die Referenz ins Leere. | `aria-labelledby` erst in `setModal()` setzen (oder festes, verstecktes Titel-Element mit dieser ID im HTML). |
| B2 | **Defekter seiteninterner Link** (WAVE-Warnung) | Werkstatt, Kopfnavigation «Zur Kundenansicht» (`href="#customer"`), auch «Meine Termine» (`termine.html#customer`) | 2.4.4 | Mittel | Es gibt kein Element mit `id="customer"`; der Hash wird nur von JavaScript ausgewertet. | `id="customer"` (bzw. `id="workshop"`) an den passenden Bereich setzen oder «Zur Kundenansicht» als `<button>` umsetzen. |
| B3 | **Redundanter Link** (WAVE-Warnung) | Werkstatt, Kopfbereich | 2.4.4 | Tief | Zwei Links mit gleichem Ziel nebeneinander (vermutlich die versteckten Kundenlinks und «Zur Kundenansicht», alle auf `termine.html#customer`). **In WAVE auf das Symbol klicken und bestätigen.** | Doppelten Link entfernen oder zusammenfassen. |
| B4 | **Belegte Zeiten kaum lesbar** | Buchung, Uhrzeiten «08:00 · Belegt», «14:30 · Belegt» | 1.4.3 (Empfehlung*) | Mittel | `button:disabled { opacity: .55 }` macht grauen Text auf grauem Grund noch blasser: **Kontrast 2.35 : 1** (Ziel 4.5 : 1). Bei Kontrastverlust (Screenshot 12) fast unsichtbar. | Opacity für `.slot-button:disabled` auf 1 setzen, Farbe `--muted` (#59595e) behalten → ca. 6 : 1. Durchstreichung + Text «Belegt» bleiben. |
| B5 | **Vergangene/geschlossene Tage blass** | Buchung, Kalender (Tage 1–14, Sa/So) | 1.4.3 (Empfehlung*) | Tief | `.calendar-day:disabled` #707076 mit `opacity: .75` → **2.79 : 1**. | Opacity entfernen, Farbe #6e6e73 o. ä. → ≥ 4.5 : 1. |
| B6 | **Menüpunkt «Benachrichtigungen» bricht Buchstabe für Buchstabe** | Werkstatt-Seitennavigation bei schmalem Fenster (z. B. mit offenem WAVE-Panel, Screenshot 03b) | 1.4.10, Lesbarkeit | Tief | Seitenleiste wird zu schmal, `hyphens: auto` trennt «Be-nach-rich-ti-gun-gen». | Mindestbreite der Seitenleiste (z. B. `minmax(200px, …)`) oder früher auf einspaltiges Layout wechseln. |
| B7 | Überschrift «Schritt 2 von 4» bei 200 % teilweise unter dem fixierten Kopfbereich | Buchung, Zoom 200 % (Screenshot 07) | 2.4.11 (Hinweis) | Tief | Sticky-Header überdeckt beim Scrollen/Sprung den oberen Rand. | `scroll-padding-top` in Höhe des Headers setzen. |

\* WCAG nimmt deaktivierte Bedienelemente von 1.4.3 aus. Weil «Belegt» und vergangene Tage aber Information für die Nutzer sind, beheben wir es trotzdem (Persona Margrit).

### Bestanden (positiv)

- **Farbe nie alleinige Information:** In Tritanopie und Achromatopsie (10, 11) bleiben «Frei» / «Belegt», der gewählte Tag (gefüllt) und «Heute» (Rahmen) erkennbar, weil Text, Durchstreichung und Form zusätzlich zur Farbe verwendet werden. Status-Pills haben Text (Offen, Bestätigt).
- **Kontrast Haupttexte:** WAVE 0 Kontrastfehler, Primärblau auf Weiss 8.59 : 1 (02, 04).
- **Zoom 200 % / Mobile:** Kein horizontales Scrollen, Kalender und Uhrzeiten brechen sauber um, Touch-Ziele gross genug (07–09). Bei 320 px Breite per Skript geprüft: keine horizontale Scrollleiste.
- **Struktur:** `lang="de-CH"`, eine H1 pro Seite, Navigationen mit `aria-label`, Alt-Text für die Illustration, Tabelle mit Spaltenköpfen und Beschriftung (01, 03).

## 5. Behebung (16.12.2026)

| # | Änderung | Datei |
|---|---|---|
| B1 | Statisches `aria-labelledby="action-modal-title"` am `<dialog>` entfernt und durch `aria-label="Bestätigung"` ersetzt. `setModal()` setzt `aria-labelledby` erst, wenn der Dialog-Titel (`<h2>`) wirklich vorhanden ist. | `pages/termine.html`, `app.js` |
| B2 | «Zur Kundenansicht» ist jetzt ein `<button>` (wie «Konto» und «Hilfe»), kein Link auf das nicht vorhandene Ziel `#customer`. «Meine Termine» im Kopf von `termine.html` zeigt auf `./termine.html` statt auf `#customer`. | `pages/termine.html` |
| B3 | Ursache gefunden: «Termin buchen» und «Fahrzeug hinzufügen» im Kundenbereich führten beide auf `./termin.html`. «Fahrzeug hinzufügen» öffnet jetzt `./termin.html?fahrzeug=neu`; die Buchung übernimmt dann nicht das zuletzt gespeicherte Fahrzeug, sondern lässt die Fahrzeugfelder leer. | `pages/termine.html`, `app.js` |
| B4 | `.slot-button:disabled` mit `opacity: 1` (überschreibt `button:disabled { opacity: .55 }`). | `styles.css` |
| B5 | `.calendar-day:disabled` ohne Transparenz, Textfarbe #636369, etwas dünnere Schrift. Freie Tage bleiben durch fette Schrift und grünen Punkt unterscheidbar. | `styles.css` |
| B6 | Geprüft, keine Code-Änderung nötig: Die Seitenleiste hat eine feste Spaltenbreite (240 px, ab 1279 px 200 px, unter 900 px waagrechte Leiste). Bei 901–1280 px und Schriftgrösse A++ steht «Benachrichtigungen» auf einer Zeile. Der buchstabenweise Umbruch entsteht nur, weil WAVE seine Symbole in die Menüpunkte einfügt. | – |
| B7 | Nicht geändert: Überschriften und Wizard-Schritte haben bereits `scroll-margin-top: 96px`. Die Aufnahme 07 zeigt eine Scroll-Position, keinen verdeckten Fokus. | – |

## 6. Nachtest – Vorher / Nachher

Nachtest am 16.12.2026 mit axe-core 4.10.3 (WCAG 2.0/2.1 A + AA) und einem DOM-Prüfskript (defekte ID-Referenzen, seiteninterne Links, benachbarte Links mit gleichem Ziel) in Chrome, lokal auf dem aktuellen Code.

| Prüfpunkt | Vorher | Nachher |
|---|---|---|
| **WAVE Werkstatt** (03 → 16) | 1 Fehler, 2 Warnungen, AIM 9.7 | **0 Fehler, 0 Kontrastfehler, 0 Warnungen, AIM 10 / 10** |
| **WAVE Kontrast Buchung Schritt 2** (17) | – | **0 Kontrastfehler** |
| Defekte ARIA-Referenz (Werkstatt) | 1 (`action-modal-title`) | **0** – Dialog geschlossen: `aria-label="Bestätigung"`; geöffnet: `aria-labelledby` → «Termin wirklich ablehnen?» |
| Seiteninterne Links ohne Ziel | 2 (`#customer`) | **0** |
| Benachbarte Links mit gleichem Ziel | 1 (`termin.html`) | **0** |
| Kontrast «Belegt»-Zeiten | 2.35 : 1 | **6.12 : 1** (#59595e auf #f0f0f3) |
| Kontrast geschlossene/vergangene Tage | 2.79 : 1 | **5.34 : 1** (#636369 auf #f2f2f5) |
| axe: Startseite, Buchung Schritt 1 und 2, Kundenbereich, Werkstatt | 0 | **0** |
| Kontrastverlust-Simulation Buchung (Firefox) | «Belegt» und vergangene Tage fast unsichtbar (12) | «Belegt»/«Vorbei»-Zeiten und vergangene Tage deutlich lesbar (18) |
| Funktion «Zur Kundenansicht» | – | wechselt weiterhin in die Kundenansicht (geprüft) |

WAVE-Nachtest am 16.12.2026 durch Felix auf der Live-Version: Werkstatt 0 Fehler / 0 Warnungen / AIM 10 (16), Buchung 0 Kontrastfehler (17), Kontrastverlust-Simulation in Firefox (18).

## 7. Restliste – was noch offen ist

### Nachtest (Screenshots für das Dokument)
- [x] Änderungen gepusht, WAVE erneut auf Werkstatt und Buchung (16, 17)
- [x] Kontrastverlust-Simulation in Firefox wiederholt (18)
- [x] Kontrastverlust-Simulation mit gewähltem Tag (16. Dez.) wiederholt, direkter Vergleich 12 ↔ 18
- [ ] Optional: WAVE-Kontrast-Screenshot 17 nach Neuladen (Ctrl+Shift+R) neu aufnehmen – 17 zeigt noch die alten Farben aus dem Browser-Cache (Ergebnis 0 Kontrastfehler bleibt gleich)
- [ ] Optional: axe erneut im eigenen Browser (lokal schon 0 Issues)
- [ ] Optional: kurzer Screenreader-Test (NVDA oder Narrator): Termin ablehnen → wird der Dialog-Titel vorgelesen? (B1)

### Bleibt bewusst offen (verbleibende Restliste)
- B6 WAVE-Symbole drücken die Werkstatt-Seitennavigation zusammen: kein Fehler der Seite, nur Darstellung mit WAVE.
- B7 Sticky-Header: keine Änderung nötig, Überschriften haben bereits Abstand nach oben.
- Deaktivierte Bedienelemente sind von WCAG 1.4.3 ausgenommen; wir erfüllen 4.5 : 1 trotzdem (Persona Margrit).
- Automatische Tools finden nur einen Teil der Probleme: Ein ausführlicher Screenreader-Test mit Betroffenen ist im Rahmen des Moduls nicht möglich.

### Dokument E2
- [ ] Kapitel Prüfmittel (Checkliste, Tools, Screenreader, Simulation) erläutern → 1 Punkt
- [ ] Zwei Szenarien + Tool-Reports + Screenshots + Befunde → 2 Punkte
- [ ] Vorher/Nachher-Tabelle (Kapitel 6) + verbleibende Restliste → 3 Punkte
- [ ] Bilder einfügen: Vorher 01, 03, 03b, 05, 06, 07, 09, 10, 11, 12 · Nachher 16, 17, 18 (+ 13–15)

### Übrige M5-Abgabe (nicht Teil von E2)
- [ ] D2: SUS mit zwei spezifischen Fragen auswerten + HEART-Skizze
- [ ] Testprotokolle HiFi mit Vergleich zu Tag 3 (Zeit, Klicks, Fehler)
- [ ] Priorisierte Massnahmenliste + Release-Plan Tag 6
- [ ] KI-Notiz (Behebung und Nachtest B1–B5 mit Claude gemacht)
- [ ] Abgabe als `Studio-EngineFans_M5.zip` oder PDF mit Links

---

## Bildverzeichnis (Ordner `a11y/`)

| Datei | Inhalt |
|---|---|
| 00-aufgabe-m5-bewertung.png | Aufgabenstellung M5 / Bewertungsraster (nur Referenz) |
| 01-wave-startseite-details.png | WAVE Startseite: 0 Fehler, 0 Kontrastfehler, 0 Warnungen, AIM 10/10 |
| 01b-wave-startseite-details-klein.jpg | dito, kleinere Aufnahme |
| 02-wave-startseite-kontrast.jpg | WAVE Kontrast-Tab Startseite (8.59 : 1, AA/AAA bestanden) |
| 03-wave-werkstatt-details.png | WAVE Werkstatt: 1 Fehler (ARIA-Referenz), 2 Warnungen, AIM 9.7/10 |
| 03b-wave-werkstatt-details-schmal.jpg | dito schmal: «Benachrichtigungen» bricht buchstabenweise (B6) |
| 04-wave-werkstatt-kontrast.jpg | WAVE Kontrast-Tab Werkstatt: 0 Kontrastfehler |
| 05-axe-buchung-termin.jpg | axe auf `termin.html`: 0 Issues |
| 06-axe-werkstatt.jpg | axe auf `termine.html#workshop`: 0 Issues |
| 07-zoom-200-buchung-kalender.jpg | Buchung Schritt 2 bei 200 % Zoom |
| 08-mobil-startseite.png | Startseite mobile Ansicht |
| 09-mobil-buchung-kalender.png | Kalender + Uhrzeiten mobile Ansicht |
| 10-sim-tritanopie-buchung.jpg | Simulation Tritanopie (Blau-Gelb-Schwäche) |
| 11-sim-achromatopsie-buchung.jpg | Simulation Achromatopsie (keine Farben) |
| 12-sim-kontrastverlust-buchung.jpg | Simulation Kontrastverlust |
| 13-nachher-buchung-kalender.png | Nachher: Kalender + Uhrzeiten mit erhöhtem Kontrast |
| 14-nachher-buchung-kontrastverlust.png | Nachher: Kontrastverlust (CSS-Filter), «Belegt» und vergangene Tage lesbar |
| 15-nachher-werkstatt.png | Nachher: Werkstatt, «Zur Kundenansicht» als Button |
| 16-nachher-wave-werkstatt.png | Nachher: WAVE Werkstatt 0 Fehler, 0 Warnungen, AIM 10/10 |
| 17-nachher-wave-buchung-kontrast.png | Nachher: WAVE Kontrast Buchung Schritt 2, 0 Kontrastfehler |
| 18-nachher-sim-kontrastverlust-buchung.png | Nachher: Kontrastverlust-Simulation (Firefox) Buchung Schritt 2, 16. Dez. gewählt |
