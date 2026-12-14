# Aktualisiertes Analyse-Dossier (Stand M3)

**Studio EngineFans** · Projekt **OnlyCars** (Werkstatt-App für Kunden und Werkstatt)  
**Team und Rollen:** Felix (Moderation) · Gregory (Schreiben) · Demian (Zeit)  
**Abgabe:** Milestone M3, 14. Dezember 2026 *(Fortschreibung von Analyse-Dossier M1, 7. Dezember 2026)*  
**Quellenkürzel:** `I1–I3` = Interviews (M1) · `CS` = Card Sorting Kunde/Werkstatt · `PP` = Paper-Prototypes · `UT1` = Usability-Test Runde 1 (`user test.pdf`)  
**Änderungsmarkierung:** Alle seit M1 ergänzten oder geänderten Inhalte sind mit **`[NEU M3]`** bzw. **`[GEÄNDERT M3]`** gekennzeichnet *(im PDF/HTML gelb hervorgehoben)*.

---

## Änderungsübersicht M1 → M3

| Bereich | Art der Änderung | Zusammenfassung | Quelle |
|---|---|---|---|
| **1. Auftrags-Canvas (V2 → V3)** | `[GEÄNDERT M3]` | Einzelstandort Zürich als MVP-Scope präzisiert; Kundenprofil-Einstellungen (`K14`) ergänzt; Werkstatt-Fahrzeugliste klar als Stammdaten statt Hallenbelegung definiert; drei Buchungsvarianten im HiFi-Grundgerüst ergänzt. | `UT1`, `PP` |
| **2. Vorgehensentscheid** | `[GEÄNDERT M3]` | Fortschrittsstand im Double Diamond ergänzt (Discover/Define abgeschlossen; Develop/Test mit Card Sorting, Paper-Prototypes, Mid-Fi-Test und HiFi-Iteration aktiv). | `CS`, `PP`, `UT1` |
| **3. Personas (A1)** | `[GEÄNDERT M3]` | Bestehende Personas durch 0 % Abbruchquote bestätigt. Bei **Daniel Berisha** Stammdaten-Nutzung vor dem Termin ergänzt; bei **Luca Meier** Erwartung an Kontoeinstellungen nach Login ergänzt. | `UT1` |
| **4. User Stories & Backlog (A4)** | `[NEU M3]` | Neue User Story **US9** (Kunden-Kontoeinstellungen `K14`) ins Backlog (*Should*, im HiFi umgesetzt) aufgenommen; **Multi-Standort-Verwaltung** bewusst als *Won't / V2-Roadmap* abgegrenzt. | `UT1` |
| **5. Struktur & IA (A5)** | `[NEU M3]` | Vollständige Informationsarchitektur aus Card Sorting (`CardSortingKunde.jpg`, `CardSortingWerkstatt.jpg`), Paper-Prototypes und Wireframes (`Designer.jpg`) ergänzt sowie nach `UT1` iteriert (`K14`, `W06`). | `CS`, `PP`, `UT1` |

---

## 1. Auftrags-Canvas (Version 2 M1 → Version 3 M3)

| Feld | Version 2 (Stand M1 nach Interviews) | Version 3 (Stand M3 nach Card Sorting, Prototyping & Usability-Test) |
|---|---|---|
| **User** | Kunden jeden Alters, von Handy-Nutzern bis zu älteren Personen mit Sehschwäche, die lieber telefonieren. Viele wissen nicht, was kaputt ist, und wollen am Anfang einen Menschen als Ansprechperson. Dazu Garagenleitung und Mechaniker. | Unverändert bestätigt (`UT1`, 0 % Abbruch). **`[GEÄNDERT M3]`** Präzisierung Werkstattrolle: Mitarbeitende nutzen vor Terminbeginn gespeicherte Kundenfahrzeug-Stammdaten (Kontrollschild, Kilometerstand, nächster Termin) zur Vorbereitung (`W06`). |
| **Aufgaben** | Freien Termin im Kalender wählen, Problem beschreiben, sofort Bestätigung erhalten. Danach Status, Fertigzeit, Kosten und Abholung an einem Ort verfolgen und ein Ersatzauto anfragen. Die Werkstatt plant den Tag und informiert über Änderungen. | **`[GEÄNDERT M3]`** Ergänzt um: Bestehende Termine im Kundenbereich selbstständig verschieben oder absagen (`K08`/`K03`), **`[NEU M3]`** eigene Profil- & Benachrichtigungseinstellungen verwalten (`K14`, US9) sowie in der Werkstatt Öffnungszeiten/Schliessungstage (`W08`), Leistungen (`W07`) und Kundenfahrzeuge (`W06`) pflegen. |
| **Kontext** | Gebucht wird unterwegs am Handy oder zu Hause am iPad, oft unter Zeitdruck. Grösste Ärgernisse: unklare Zeitfenster, Verzögerungen, unklare Abholzeit, Infos verteilt auf mehrere Kanäle. Fehlende Angaben wie die Policennummer dürfen nicht blockieren. | **`[GEÄNDERT M3]`** Scope-Präzisierung nach `UT1`: Der aktuelle MVP ist explizit auf **einen Standort (Werkstrasse 12, 8005 Zürich)** ausgelegt. Multi-Standort-Verwaltung wurde als Wunsch genannt, aber bewusst in die V2-Roadmap verschoben. |
| **Technologie** | Responsive Web-App ohne Installation mit Kalenderansicht. Schlicht und robust, kein horizontales Scrollen, grosse Schrift, Kontrast und Vorlesefunktion; Telefon bleibt als Kanal. | **`[GEÄNDERT M3]`** Konkretisiert als leichtgewichtiges **HiFi-Grundgerüst in Vanilla HTML5, CSS3 & JavaScript** (ohne Build-Zwang, lokale Browser-Persistenz via `localStorage`), inkl. **`[NEU M3]`** drei vergleichbaren Buchungsvarianten (Wizard, One-Page, Schnellbuchung) sowie integrierter Lesehilfe (`A/A+/A++`, Hoher Kontrast, Web Speech Vorlesen). |

### Begründung der M3-Änderungen am Canvas

| Änderung | Begründung (Quelle) |
|---|---|
| Werkstatt-Stammdaten `W06` präzisiert | Testperson im Werkstatt-Flow hielt die Fahrzeugliste für aktuell in der Halle stehende Fahrzeuge (`UT1`, Schweregrad Mittel). |
| Profil & Einstellungen `K14` ergänzt | Testperson im Kunden-Flow vermisste aus Gewohnheit allgemeine Kontoeinstellungen unter *Mein Profil* (`UT1`, Schweregrad Gering). |
| Einzelstandort Zürich als MVP-Grenze | Wunsch nach mehreren Garagen/Filialen tauchte im Werkstatt-Test auf (`UT1`), würde aber den MVP-Scope sprengen → klar kommunizierter Einzelstandort. |
| 3 Buchungsvarianten im HiFi | Aus den Paper-Prototypes (`PapierPrototypBuchungsProzess.jpg`) ergaben sich drei valide Konzepte (Schritt-für-Schritt, Einseitig mit Live-Summary, Schnellbuchung), die im HiFi direkt verglichen werden können (`PP`). |

---

## 2. Vorgehensentscheid (Status im Double Diamond)

Unser Vorgehen nach **User-Centered Design (UCD)** im **Double-Diamond-Modell** aus M1 hat sich in M2 und M3 bewährt:

| Phase | Zeitraum | Durchgeführte Aktivitäten & Ergebnisse | Status |
|---|---|---|---|
| **Discover** | M1 | Studio-Gründung, Auftrags-Canvas V1, 3 Interviews (`I1–I3`), Empathy Maps | Abgeschlossen |
| **Define** | M1 | Anforderungen (`AF-01`–`AF-12`), Canvas V2, 3 Personas, Szenarien, User Stories (`US1–US8`), MoSCoW-Backlog | Abgeschlossen |
| **Develop** | M2 / M3 | **`[NEU M3]`** Card Sorting Kunde & Werkstatt (`CS`), 3 Paper-Prototyp-Serien (`PP`), Wireframe-Flow (`Designer.jpg`), klickbarer Mid-Fi-Prototyp (`OnlyCars-Prototyp-Farbe.html`, 29 Screens) | Abgeschlossen |
| **Test & Iterate** | M3 | **`[NEU M3]`** Usability-Test Runde 1 (Kunden- & Werkstatt-Flow, `UT1`), Auswertung nach Schweregrad, Iteration ins HiFi-Grundgerüst (`index.html`, `pages/`, `app.js`, `styles.css`), Spezifikation (`C1`, `B4`, `C2`), Spike-Liste | Aktiv (HiFi Re-Test ausstehend) |
| **Deliver** | M4 | HiFi Re-Test auswerten, Feinschliff, Abschlusspräsentation & finale Abgabe | Geplant |

---

## 3. Personas (A1 – Aktualisiert nach Usability-Test)

Alle drei Personas aus M1 wurden im Usability-Test (`UT1`) durch eine **Abbruchquote von 0 %** und hohe Zufriedenheit in beiden Hauptflows bestätigt. Gezielte Ergänzungen wurden nach `UT1` markiert:

### Persona 1: Luca Meier (29, IT-Projektleiter, Pendler, VW Golf) – *der digitale Kunde*
- **Unverändert aus M1:** Gute digitale Kenntnisse; bucht unterwegs am Smartphone/Laptop in unter 2 Minuten ohne Konto; telefoniert ungern; wünscht klare Zeitfenster, transparente Kosten, Ersatzauto-Abklärung vorab und freiwillige Policennummer (`I1–I3`).
- **`[GEÄNDERT M3]` Ergänzung nach `UT1`:** Wenn Luca sich optional ein Kundenkonto anlegt, erwartet er unter *Mein Profil* gewohnte **Kontoeinstellungen (`K14`)** zum Bearbeiten von Kontaktdaten, Passwort und Benachrichtigungen (typisches Web-App-Mental-Model). Zudem profitiert er von der Schnellbuchung (Variante 3) mit Kontrollschild-Suche und *Nächster freier Termin*.

### Persona 2: Margrit Keller (71, pensioniert, Toyota Yaris) – *die vorsichtige Kundin*
- **Unverändert aus M1:** Geringe digitale Kenntnisse, Sehschwäche (Makuladegeneration), nutzt iPad mit grosser Schrift; sucht zuerst die Telefonnummer; weiss oft nicht, was am Auto kaputt ist; braucht ruhige Oberfläche, grosse Schrift, Vorlesefunktion, wenige Schritte und eine klare Bestätigung (`I1–I3`).
- **`[GEÄNDERT M3]` Bestätigung & Umsetzung in M3:** Geführter 4-Schritte-Buchungsassistent (Variante 1), Symptom-Auswahl bei *Reparatur* (US3), sichtbare Telefonnummer & **Rückruf-Formular** (`index.html#kontakt`, AF-10) sowie global verfügbare **Lesehilfe (`A+`)** im Header (Schriftgrösse `A/A+/A++`, Hoher Kontrast, Vorlesen – US8).

### Persona 3 (Ergänzend): Daniel Berisha (42, Werkstattleiter) – *Werkstattplanung*
- **Unverändert aus M1:** Spricht Deutsch, Albanisch und Englisch; will den Tag ohne Überbuchung planen, vollständige Angaben vor dem Besuch erhalten und Kunden ohne viele Rückfragen informieren.
- **`[GEÄNDERT M3]` Ergänzung nach `UT1`:** Daniel und sein Team schlagen vor anstehenden Terminen **gespeicherte Kundenfahrzeug-Stammdaten** (Kontrollschild, Kilometerstand, nächster geplanter Termin) nach (`W06`). Dabei muss die Oberfläche unmissverständlich klarstellen, dass `W06` eine Stammdaten-Übersicht zur Vorbereitung ist – **keine** Live-Belegungsansicht der physischen Werkstattplätze.

---

## 4. Szenarien, User Stories (US1–US9) & Priorisiertes Backlog (A4)

### 4.1 User Stories (Fortschreibung M1 → M3)

| ID | User Story | Akzeptanzkriterien | Stand M3 |
|---|---|---|---|
| **US1** | Als Kunde möchte ich freie Termine in einem Kalender sehen, damit ich ohne Anruf selbst wählen kann. | Frei/belegt durch Farbe & Text unterscheidbar; «Nächster freier Termin» mit einem Klick | Bestätigt (`UT1`) · Umgesetzt im HiFi (`pages/termin.html`) |
| **US2** | Als Kunde möchte ich einen Termin online buchen, ohne ein Konto anzulegen, damit es unter 2 Minuten dauert. | Höchstens 4 Schritte; Pflicht nur Fahrzeug, Kennzeichen, Name, Kontakt, AGB | Bestätigt (`UT1`) · Umgesetzt im HiFi (3 Varianten) |
| **US3** | Als Margrit möchte ich beschreiben, was mir auffällt, ohne den Fehler zu kennen, damit die Werkstatt vorab informiert ist. | Auswahl aus 4 einfachen Symptomen; Freitext & Foto freiwillig, gespeichert | Bestätigt · **`[GEÄNDERT M3]`** Im HiFi bei *Reparatur* ergänzt |
| **US4** | Als Margrit möchte ich eine klare, gut lesbare Bestätigung, damit ich sicher bin, dass es geklappt hat. | Prüfseite vor dem Buchen; Datum, Zeit, Fahrzeug & Telefon klar sichtbar | Bestätigt (`UT1`) · Umgesetzt (Schritt 4 + `<dialog>` Modal) |
| **US5** | Als Luca möchte ich den Status meines Auftrags sehen, damit ich weiss, wann mein Auto fertig ist. | Klarer Status-Badge (Offen/Bestätigt/Abgeschlossen/Abgelehnt), Detailansicht, Verschieben/Absagen | Bestätigt (`UT1`) · Umgesetzt (`K08`, `pages/termine.html`) |
| **US6** | Als Werkstattleiter möchte ich alle Termine des Tages verwalten, damit ich die Auslastung planen kann. | Übersicht, Filter/Suche, Termine erfassen, bearbeiten, bestätigen, abschliessen, Öffnungszeiten pflegen | Bestätigt (`UT1`) · Umgesetzt (`W01–W13`) |
| **US7** | Als Werkstattleiter möchte ich Kunden über Änderungen informieren, damit sie über Verzögerungen oder Fertigstellung Bescheid wissen. | Statuswechsel, Bestätigung/Ablehnung erzeugen Benachrichtigung; Ablehnung erst nach Sicherheitsabfrage | Bestätigt (`UT1`) · Umgesetzt (`W09`, `W12`, `W13`) |
| **US8** | Als Margrit möchte ich die Schrift vergrössern und mir Texte vorlesen lassen, damit ich die Seite trotz Sehschwäche nutze. | 3 Schriftgrössen (`A`, `A+`, `A++`), Hoher Kontrast, Vorlesen beim Antippen/Fokussieren | **`[GEÄNDERT M3]`** Global im Header aller HiFi-Seiten umgesetzt |
| **`[NEU M3]` US9** | **Als registrierter Kunde möchte ich meine Kontoeinstellungen (Passwort, Kontaktdaten, Benachrichtigungen) einsehen und bearbeiten können, damit meine Daten aktuell bleiben.** | **Eigene Profil- & Einstellungsseite (`K14`) im Kundenbereich; E-Mail- und Passwort-Validierung (min. 8 Zeichen); Benachrichtigungs-Checkbox speicherbar.** | **`[NEU M3]`** Abgeleitet aus `UT1` · Umgesetzt in `pages/termine.html` (`K14`) |

### 4.2 Aktualisiertes MoSCoW-Backlog (Stand M3)

| Story / Funktion | Priorität | Status M3 | Begründung |
|---|---|---|---|
| `US1` Kalender, `US2` Buchung, `US3` Problembeschrieb, `US4` Bestätigung, `US6` Terminverwaltung | **Must** | Umgesetzt im HiFi | Kern des Auftrags; in allen Interviews & in `UT1` bestätigt. |
| `US5` Auftragsstatus & Verschieben, `US7` Kunden informieren | **Should** | Umgesetzt im HiFi | Wichtig für Transparenz (`I3`) & Terminverschiebung (`UT1` Szenario 1B). |
| `US8` Lesehilfe, Telefon & Rückruf (`AF-10`) | **Should** | Umgesetzt im HiFi | Entscheidend für ältere Kundschaft (`I1`, `I2`); geringer Aufwand, hoher Nutzen. |
| Ersatzfahrzeug-Anfrage (`AF-06`) | **Should** | Umgesetzt im HiFi | Verbindliche Kundenanforderung (`I3`), jetzt direkt im Buchungsformular integriert. |
| **`[NEU M3]` `US9` Kunden-Einstellungen (`K14`)** | **Should** | **Umgesetzt im HiFi** | Erwartungshaltung aus `UT1` (Mental Model eingeloggter Kunden). |
| Erinnerung (E-Mail/SMS), Kostenschätzung, Policennummer nachreichen | **Could** | Teilweise (Policennummer optional, Demo-Notifs) | Echte Benachrichtigungen erfordern Backend/Gateway (siehe Spike-Liste `SP-07`). |
| Online-Bezahlung, Fahrzeughistorie, Versicherungsintegration, echte SMS, **`[NEU M3]` Multi-Standort-Verwaltung (Mehrere Garagen)** | **Won't (jetzt / V2)** | Bewusst abgegrenzt | **`[NEU M3]`** Multi-Garage als Future-Epic aus `UT1` festgehalten; MVP bleibt klar auf Einzelstandort Zürich fokussiert. |

---

## 5. Informationsarchitektur & Struktur (A5 – Neu dokumentiert & iteriert in M3)

### 5.1 Herleitung aus Card Sorting & Paper-Prototyping

Die Informationsarchitektur von OnlyCars wurde nicht geraten, sondern in zwei Phasen empirisch erarbeitet:

1. **Offenes Card Sorting (`CardSortingKunde.jpg` & `CardSortingWerkstatt.jpg`):**
   - **Kundenbereich (`CardSortingKunde.jpg`):** Bildete zwei klare Hauptäste ab:
     - *Startseite & Buchen:* Startseite → Benachrichtigungen → Termin buchen → Fahrzeug erfassen → Service wählen (*Ölwechsel*, *Reifenwechsel*, *Reparatur*) + Öffnungszeiten.
     - *Profil & Termine:* Profil → Kontaktinformationen / Kontaktdaten ändern → Terminübersicht → Termindetails / Fahrzeugdetails → Termin verschieben / Termin stornieren.
   - **Werkstattbereich (`CardSortingWerkstatt.jpg`):** Bildete vier klare Funktionsgruppen ab:
     - *Planung:* Dashboard → Alle Termine (Kalender).
     - *Termin-Aktionen:* Termin bestätigen, Termin ablehnen, Termin abschliessen, Termine bearbeiten.
     - *Stammdaten:* Kundenübersicht / Kundendetails, Fahrzeugübersicht / Fahrzeugdetails.
     - *Administration (weiss gruppiert):* Benachrichtigungen, Statistiken, Öffnungszeiten verwalten, Dienstleistungsverwaltung.

2. **Varianten-Exploration im Paper-Prototyping & Wireframing:**
   - **Landing Page (`PapierPrototypLandingPage.jpg`):** 4 Layout-Varianten verglichen (Sidebar-Navigation, Hero mit direktem Buchungs-CTA, Standortkarte + Kontaktblock, Service-Kacheln mit Preisen/Dauer). Gewählt wurde eine ruhige Kombination aus klarem Hero-CTA, sichtbarer Telefonnummer, 3 Service-Karten mit Richtpreis/Dauer und Kontakt-/Öffnungszeitenblock.
   - **Buchungsprozess (`PapierPrototypBuchungsProzess.jpg`):** 3 Abläufe skizziert – (1) *Schnellbuchung* mit Kontrollschild-Erkennung & «Nächster freier Termin», (2) *4-Schritte-Assistent* mit Fortschrittsbalken, (3) *Alles auf einer Seite* mit Live-Zusammenfassung. Alle drei Varianten wurden im HiFi-Prototyp (`pages/termin.html`) umschaltbar umgesetzt!
   - **Werkstatt-Dashboard (`PapierPrototypWerkstattOverview.jpg`) & Wireframe-Flow (`Designer.jpg`, Screens 01–08):** KPI-Karten (*Offene Anfragen*, *Termine heute*, *Bestätigt*), Tagesliste und Seitennavigation (*Dashboard, Termine, Kunden, Fahrzeuge, Leistungen, Öffnungszeiten, Benachrichtigungen, Statistiken*).

### 5.2 Sitemap & Screen-Struktur (inkl. markierter M3-Iterationen)

```text
OnlyCars (Einzelstandort Zürich · Werkstrasse 12)
├── Kundenbereich (öffentlich & optional mit Konto)
│   ├── K01  Startseite (index.html) – Hero, Leistungen, Kontakt + [NEU M3] Rückruf-Formular, Rechtliches
│   ├── K02–K06  Termin buchen (pages/termin.html) – [GEÄNDERT M3] 3 umschaltbare Buchungsvarianten
│   │   ├── K02  Leistung wählen + [NEU M3] bedingte Symptom-Auswahl bei Reparatur (US3)
│   │   ├── K03  Datum & Zeitslot wählen (Kalender + Nächster freier Termin)
│   │   ├── K04  Fahrzeug- & Kontaktdaten + [NEU M3] Ersatzfahrzeug-Anfrage (AF-06)
│   │   ├── K05  Prüfseite / Live-Zusammenfassung
│   │   └── K06  Buchungsbestätigung (<dialog> Modal)
│   ├── K07 / K11 / K12  Anmelden / Registrieren / Passwort zurücksetzen (pages/login.html)
│   └── Kundenportal (pages/termine.html#customer)
│       ├── K08  Meine Termine – Status, Details, [GEÄNDERT M3] Verschieben-Modal (K03), Absagen
│       ├── K09  Meine Fahrzeuge – automatisch aus Buchungen abgeleitete Fahrzeugkarten
│       └── [NEU M3] K14  Profil & Einstellungen (US9) – Kontaktdaten, Passwort, Benachrichtigungen
│
└── Werkstattbereich (geschützt via Werkstatt-Login W00 → pages/termine.html#workshop)
    ├── W00  Werkstatt-Login (pages/login.html?role=staff)
    ├── W01  Übersicht / Dashboard – KPIs, nächste Termine, [GEÄNDERT M3] Direkt-Bestätigen
    ├── W02  Termine – Suche, Statusfilter, Aktionen, Neuer Termin (W11)
    ├── W03 / W04  Termindetails & Bearbeiten (Datum, Zeit, Status, Symptome, Ersatzfahrzeug)
    ├── W12 / W13  Modale Sicherheitsabfragen (Termin ablehnen / Termin abschliessen)
    ├── W05  Kunden – Kontaktübersicht aus Buchungen
    ├── [GEÄNDERT M3] W06  Gespeicherte Kundenfahrzeuge (umbenannt von «Fahrzeuge»,
    │                      inkl. Erklärungstext & Spalte «Nächster Termin»)
    ├── W07  Leistungen verwalten (Preis, Dauer, neue Leistung)
    ├── W08  Öffnungszeiten & Schliessungstage (Mo–So, Start/Ende, Geschlossen)
    ├── W09  Benachrichtigungen (Buchungen, Rückrufe, Absagen, Gelesen-Status)
    ├── W10  Statistik (KPIs & Balkendiagramm nach Leistung)
    ├── W14  Werkstattkonto (Anzeigename, E-Mail)
    └── W15  Hilfe & Kontakt (Telefon, Einzelstandort-Hinweis, [NEU M3] Demo zurücksetzen)
```

### 5.3 Begründung der Struktur-Änderungen nach `UT1`

1. **Trennung `K07` (Login) vs. `K14` (Profil & Einstellungen):** Im Mid-Fi-Prototyp sprang der Menüpunkt *Mein Profil* auch für angemeldete Kunden immer auf das Login-Formular `K07`. Im HiFi führt der Kundenbereich direkt auf den Tab **`K14 · Profil & Einstellungen`** (Adressierung von Problem `P2`).
2. **Präzisierung `W06` (*Gespeicherte Kundenfahrzeuge*):** Im Werkstatt-Menü und als Seitentitel wurde das mehrdeutige *«Fahrzeuge»* durch **«Gespeicherte Kundenfahrzeuge»** inkl. Infobox (*«keine Live-Belegungsübersicht physischer Werkstattplätze»*) und Spalte **«Nächster Termin»** ersetzt (Adressierung von Problem `P1`).
3. **Globale Lesehilfe (`A+`) im Header:** Auf jeder Seite konsistent oben rechts platziert, damit Persona Margrit Schriftgrösse, Kontrast und Vorlesefunktion jederzeit ohne Umweg anpassen kann (`US8`).
