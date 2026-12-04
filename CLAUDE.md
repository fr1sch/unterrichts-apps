# Unterrichts-Apps – Regeln für Claude Code

## Worum es geht
Kleine Web-Apps für den Unterricht im Förderschwerpunkt geistige Entwicklung
(Bayern). Die Lehrkraft ist keine Programmiererin. Erkläre Änderungen am Ende
jeder Aufgabe in 3–5 einfachen Sätzen auf Deutsch.

## Technik (bitte genau so)
- Jede App liegt in einem eigenen Ordner: /apps/<app-name>/index.html
- Jede App ist EINE Datei (HTML, CSS und JavaScript zusammen).
- Kein Framework, kein Build-Schritt, keine npm-Pakete.
- Keine externen Server, keine Tracker, keine Analytics, keine Werbung,
  keine CDN-Abhängigkeiten. Die App muss offline funktionieren, sobald sie
  einmal geladen ist.
- Schriften: Systemschrift (z. B. system-ui, Arial). Keine Google Fonts.
- Sprachausgabe: Web Speech API (speechSynthesis), Sprache de-DE.
  Immer eine Möglichkeit zum Abschalten.
- Speichern: höchstens Einstellungen in localStorage, immer in try/catch.
  Niemals Namen oder andere personenbezogene Daten.
- Startseite /index.html listet alle Apps mit großem Symbol und Namen.

## Symbole (austauschbar)
- Apps arbeiten mit einer Begriffsliste (z. B. "essen", "Pause"), nicht mit
  fest eingebauten Bildern.
- Standard-Symbol pro Begriff: zuerst unser eigenes Set aus /symbole/
  (SVG, siehe /symbole/STILHANDBUCH.md), sonst ein Emoji.
- Lehrkraft-Modus (Zahnrad): pro Begriff "Eigenes Bild" vom Gerät wählen
  (PNG/JPG/SVG). Diese Bilder nur lokal in IndexedDB speichern, niemals
  hochladen. Mehrere Symbolsätze anlegen und umschalten können.
- Export/Import aller eigenen Bilder als EINE Datei ("Symbolpaket"),
  damit man sie sichern und auf ein anderes Gerät übertragen kann.
- Im Repository dürfen KEINE fremden lizenzierten Symbole liegen
  (z. B. METACOM). Lizenzierte Symbole niemals als Vorlage oder
  Stilreferenz verwenden.
- Freie Sets (z. B. ARASAAC) nur mit Quellenangabe und passender Lizenz.

## Gestaltung und Barrierefreiheit
- Tablet-first, Querformat, Touch. Auch am interaktiven Whiteboard nutzbar.
- Schaltflächen mindestens 80 × 80 px, Abstand mindestens 16 px.
- Kontrast mindestens WCAG AA. Ruhige Farben, weißer oder heller Hintergrund.
- Wenig Text, große Schrift (mind. 28 px), jedes Wort zum Vorlesen antippbar.
- Keine Blinkeffekte, keine schnellen Animationen, keine Zeitlimits ohne
  Abschaltmöglichkeit.
- Rückmeldung: immer positiv und ruhig. Bei Fehlern: sanfter Hinweis,
  nochmal versuchen. Kein Fehlerton.
- Lehrkraft-Einstellungen hinter einem kleinen Zahnrad oben rechts,
  das man 2 Sekunden gedrückt halten muss.
- Vollbild-Knopf, damit Browserleisten nicht ablenken.

## Arbeitsweise
- Vor größeren Änderungen: kurzen Plan in einfachen Worten zeigen.
- Nach jeder Änderung: App selbst im Browser testen (Playwright o. ä.),
  wenn möglich auch in Tablet-Größe 1024 × 768.
- Jede App bekommt eine kurze LIESMICH.md: Lernziel, Bedienung,
  Einstellungen, Ideen für den Unterricht.
- Commit-Nachrichten auf Deutsch.
