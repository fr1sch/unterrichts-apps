# Stilhandbuch – freies UK-Symbolset

Version 1.1 (Entwurf) · Stand 04.12.2026 · geplante Lizenz: CC0 (gemeinfrei)

Änderungen in 1.1:
- „nicht“-Kreuz dünner (nur Rot, Strich 5).
- Maße von Figur, Bewegungslinien, Uhr und Frage-Baustein an die gezeichneten Bausteine angepasst.

Dieses Handbuch ist verbindlich. Jedes Symbol und jeder Baustein muss alle Regeln erfüllen. Wenn eine Regel nicht passt, wird zuerst das Handbuch geändert (neue Version), dann das Symbol.

**Stil:** B „flächig mit Kontur“ als Hauptstil. C „hell auf dunkel“ ist die umschaltbare Kontrastversion. Sie wird aus denselben Dateien erzeugt (siehe Abschnitt 4).

**Wirkung:** freundlich-sachlich. Klar wie ein Schild, leicht abgerundet, altersneutral für 6- bis 21-Jährige.

---

## 1. Zeichenfläche

| Wert | Festlegung |
|---|---|
| viewBox | `0 0 100 100`, keine `width`/`height` |
| Sicherheitsrand | 6 Einheiten. Alles (auch Kontur) liegt zwischen 6 und 94. |
| Hintergrund | keiner (transparent). Karte und Rahmen setzt die App. |
| Nutzfläche | Das Hauptmerkmal füllt mindestens 60 % der Breite oder Höhe. |

## 2. Linien und Formen

| Wert | Festlegung |
|---|---|
| Kontur | `stroke-width="4"`, Farbe Kontur `#2B2F36` |
| Feine Details (Mimik, Löffel, Bewegungslinien) | mindestens `3`, sonst `4` |
| Dünner als 3 | verboten |
| Linienenden | `stroke-linecap="round"` |
| Ecken | `stroke-linejoin="round"`, Rechtecke mit `rx` ≥ 2 |
| Kleinstes Detail | 6 Einheiten (entspricht ca. 3 px bei 48 px Anzeige) |
| Lücke zwischen zwei Linien | mindestens 4 Einheiten |
| Jede Fläche | hat eine Kontur. Flächen ohne Kontur sind verboten. |

**Arme und Beine** (Doppelstrich-Technik): Derselbe Pfad wird zweimal gezeichnet. Zuerst als Kontur mit Strich 13, dann darüber in Figurgrau mit Strich 5. So entsteht ein 5 breites Glied mit 4 breitem Rand.

## 3. Farbpalette (8 Farben)

| Nr. | Name | Hex (B, Standard) | Hex (C, Kontrast) | Verwendung |
|---|---|---|---|---|
| 1 | Kontur | `#2B2F36` | `#FFFFFF` | alle Umrisse, Augen, Mund, Bewegungslinien, Pfeile |
| 2 | Weiß | `#FFFFFF` | `#141A24` | helle Dinge: Teller, Papier, Waschbecken, Toilette |
| 3 | Figurgrau | `#C9D6E3` | `#33415A` | Figur: Kopf, Körper, Arme, Hände, Gesichter |
| 4 | Rot | `#D2423C` | `#FF6B5E` | nur „nicht“-Kreuz und Stopp |
| 5 | Blau | `#3C82D8` | `#5BC8F5` | Wasser, Träne, Getränke, Kälte |
| 6 | Grün | `#3F9A5B` | `#5EDB8A` | Pflanzen, draußen, Gemüse |
| 7 | Gelb | `#F2C230` | `#FFD84D` | Sonne, Licht, Banane, Bus |
| 8 | Orange | `#D9853B` | `#FFA24D` | Holz, Möbel, Brot, Essen, Gebäude |

Regeln:
- Höchstens **3 Füllfarben pro Symbol** (Figurgrau zählt mit, Kontur nicht).
- Dinge in ihrer typischen Farbe, aber nur mit Farben aus der Palette.
- **Farbe trägt nie allein Bedeutung.** Jede Bedeutung ist auch über die Form erkennbar (Prüfung in Graustufen).
- **Rot und Grün** werden nie als Gegensatzpaar eingesetzt (z. B. ja = grün, nein = rot ist verboten). Das ist wichtig bei Rot-Grün-Schwäche.
- Rot ist für „nicht“ und Stopp reserviert. Andere rote Dinge (Apfel, Tomate) sind erlaubt, wenn ihre Form eindeutig ist.

## 4. Kontrastversion C

- Gleiche Dateien, keine Extra-Zeichnungen.
- Die App tauscht beim Umschalten jeden Hex-Wert aus Spalte B gegen den Wert aus Spalte C (einfaches Suchen und Ersetzen im SVG-Text).
- Kartenhintergrund in C: `#141A24`. Kontur wird weiß, Flächen werden dunkel.
- Deshalb in den SVGs Farben **immer als 6-stelliges Hex in Großbuchstaben** schreiben (z. B. `#2B2F36`, nie `#2b2f36`, `#333` oder `black`).

## 5. Figur

**Merkmale:** runder Kopf, einfacher Körper, keine Haare, keine Kleidungsdetails, kein Geschlecht. Die Farbe ist Figurgrau und bewusst keine Hautfarbe.
**Gesicht:** Gesichter gibt es nur bei Gefühlen. Bei allen anderen Symbolen bleibt der Kopf leer.
**Blickrichtung:** von vorn. Seitenansicht nur, wenn eine Bewegung zur Seite der Kern ist (gehen, fahren), dann immer nach rechts.
**Perspektive:** flach, ohne Raumtiefe. Teller und Tische dürfen leicht von oben gezeigt werden (Ellipse 2:1).

### 5.1 Oberkörper-Figur (Standard)
| Teil | Maße |
|---|---|
| Kopf | Kreis, Mitte (50, 24), r = 12 |
| Rumpf | Pfad `M28 92V62Q28 44 50 44Q72 44 72 62V92Z` (Schultern bei y 44, Breite 44) |
| Arme | Doppelstrich, Ansatz bei (34, 60) bzw. (66, 60) |
| Hand | Kreis r = 6, Figurgrau mit Kontur |

### 5.2 Ganze Figur (für Bewegung: Sport, gehen, anziehen)
| Teil | Maße |
|---|---|
| Kopf | Kreis, Mitte (50, 17), r = 9 |
| Rumpf | Pfad `M38 62V37Q38 27 50 27Q62 27 62 37V62Z` |
| Arme | Doppelstrich ab (41, 34) bzw. (59, 34), schräg nach außen, Hände bei (26, 54) und (74, 54) |
| Beine | Doppelstrich bei x 45 und x 55, von y 60 bis y 87 |
| Hand | Kreis r = 5 |

Gegenstände dürfen größer als in echt sein, wenn sie dadurch besser erkennbar sind.

## 6. Bedeutungsregeln

### 6.1 Tätigkeiten
- Sie bestehen aus **Figur, Gegenstand und Bewegungslinien**.
- Bewegungslinien: höchstens 2 gebogene Linien, Strich 4, Länge 12–24, Abstand 6–8. Sie stehen dort, wohin die Bewegung geht.
- Der Gegenstand ist das Hauptmerkmal und darf die Figur überdecken.

### 6.2 „nicht“
- Ein **Kreuz (X) über dem ganzen Symbol**, als letztes Element gezeichnet.
- Linien von (14, 14) nach (86, 86) und von (86, 14) nach (14, 86).
- **Nur Rot, Strich 5, runde Enden, ohne Rand.** Das Symbol darunter muss gut lesbar bleiben.
- Bekanntes Risiko: In Graustufen hebt sich das dünne Rot schwächer ab, vor allem auf Orange. Das Kreuz bleibt über seine Form erkennbar. Wird es im Schülertest übersehen, ist die erste Lösung ein feiner Rand (außen Kontur 8, innen Rot 4).
- Das X bedeutet im ganzen Set und in allen Apps **nur „nicht“**. Apps nutzen ein X nie für „falsch“. Zum Schließen nehmen sie einen anderen Knopf.
- „nein“ und „Stopp“ sind eigene Symbole mit eigener Form und haben kein X.

### 6.3 Mehrzahl
- **2–3 gleiche Exemplare**, gleich groß, versetzt um jeweils (+10, −8).
- Das vorderste ist links unten. Hintere Exemplare werden teilweise verdeckt, ihre Kontur bleibt sichtbar.
- Personen in der Mehrzahl („wir“) sind 2 Oberkörper-Figuren nach derselben Regel.

### 6.4 Gefühle (Mimik)
| Teil | Maße |
|---|---|
| Gesicht | Kreis, Mitte (50, 50), r = 40, Figurgrau |
| Augen | Kreise r = 3,5 bei (37, 45) und (63, 45), Kontur gefüllt |
| Augenbrauen | Linien, ca. 13 lang, zwischen y 28 und 38 |
| Mund | Linie oder Bogen, 28 breit, zwischen y 60 und 76 |
| Zusatzzeichen | höchstens 1 (z. B. Träne in Blau) |

Grundmimik:
- **froh:** Mund-Bogen nach oben, Brauen waagerecht.
- **traurig:** Mund-Bogen nach unten, Brauen innen hoch, Träne.
- **wütend:** Brauen innen steil nach unten, Mund gerade oder eckig.
- **müde:** Augen als Bögen (geschlossen), Mund als kleines Oval (gähnen).
- Keine Buchstaben wie „Zzz“, keine roten Wangen, keine Kulleraugen.

### 6.5 Orte
- Ein Ort ist eine **Gebäudeform** (Rechteck mit Dach) oder ein **Raumausschnitt** (Boden-Linie und Wand-Ecke) mit genau einem typischen Gegenstand.
- „zu einem Ort gehen“ (z. B. nach Hause) = Ort + Pfeil-Baustein, der auf den Ort zeigt.

### 6.6 Zeit
- Zeit wird mit dem **Uhr-Baustein** (weißer Kreis r = 40, 4 Striche statt Ziffern, 2 Zeiger mit Strich 6) oder der Sonne (Tageszeit) gezeigt.
- Keine Ziffern.
- „warten“ = Figur + Uhr.

### 6.7 Fragen
- Fragen zeigt der **Frage-Baustein**: ein weißer Kreis (Mitte 78, 22, r = 14) oben rechts mit einem gezeichneten Fragezeichen als Pfad (kein Schriftzeichen), Strich 3.
- Fragewörter = Frage-Baustein + Kategorie (Figur = wer, Gebäude = wo, Ding = was).

### 6.8 Pfeile
- Schaft mit Strich 6, Spitze als gefülltes Dreieck mit runden Ecken, alles in Kontur-Farbe.
- Pfeile nur für Richtung oder Bewegung, nie als Schmuck.

## 7. Farbrahmen nach Wortart (optional)

- Die Rahmen setzt **die App**. Sie stehen nicht im SVG.
- Standard: **aus**. Die Lehrkraft schaltet sie im Zahnrad-Menü ein.
- Rahmenbreite 6 % der Kartenbreite, Kartenecken mit 8 % Radius.
- Zuordnung angelehnt an die in der UK verbreitete Farbzuordnung:

| Wortart | Rahmen | Beispiele |
|---|---|---|
| Personen, Fürwörter | Gelb `#F2C230` | ich, du |
| Tätigkeiten | Grün `#3F9A5B` | essen, spielen, warten |
| Dinge, Orte | Orange `#D9853B` | Toilette, Schule, Bus |
| Eigenschaften, Gefühle | Blau `#3C82D8` | gut, froh, müde |
| Kleinwörter, Soziales | Kontur `#2B2F36` | ja, nein, mehr, fertig, Hilfe, Stopp |

In der Kontrastversion gelten die Werte aus Spalte C.

## 8. Verboten

- Text, Buchstaben und Ziffern im Symbol (Ausnahme: gezeichnetes Fragezeichen als Baustein)
- Schatten, Verläufe, Filter, Transparenz (`opacity`), Muster
- Hintergründe, Bodenflächen, Himmel, Deko (Sterne, Herzchen, Glitzer)
- Haare, Schmuck, Make-up, geschlechtstypische Kleidung (Rock, Krawatte)
- Hautfarben, Kulleraugen, rote Wangen, Babyschema (zu großer Kopf bei Tätigkeiten)
- Kulturell oder religiös gebundene Zeichen, Gesten, die nicht überall gleich verstanden werden (z. B. Daumen hoch, OK-Zeichen), und Speisen, die nur eine Kultur kennt
- Markenlogos, Figuren aus Medien, Nachahmung bestehender Symbolsysteme
- Fotos und Darstellungen echter Personen
- Farben außerhalb der Palette

## 9. SVG-Technik

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img">
  <title>essen</title>
  <!-- Ebenen von hinten nach vorn -->
</svg>
```

- Pflicht: `xmlns`, `viewBox`, `role="img"`, `<title>` mit dem deutschen Begriff
- Keine `width`/`height`, kein `<style>`, kein `class`, keine `id`, kein `<image>`, kein `<text>`, keine externen Verweise
- Erlaubt: `path`, `circle`, `ellipse`, `rect`, `line`, `g`
- Gemeinsame Strich-Eigenschaften in ein `<g>` schreiben
- Zahlen höchstens mit 1 Nachkommastelle
- **Reihenfolge der Ebenen:** hintere Dinge → Figur → Arme → vordere Dinge → Bewegungslinien → „nicht“-Kreuz
- Ziel: unter 1,5 KB pro Datei

## 10. Dateinamen

- nur Kleinbuchstaben, Ziffern und `_`
- ä → ae, ö → oe, ü → ue, ß → ss, Leerzeichen → `_`
- Varianten: `_a`, `_b` am Ende, z. B. `haende_waschen_a.svg`
- Freigegebene Symbole verlieren den Varianten-Zusatz nicht. So bleibt nachvollziehbar, welche Variante gewählt wurde.
- Bausteine liegen in `/symbole/bausteine/` und heißen nach dem Ding, z. B. `figur_oberkoerper.svg`, `figur_ganz.svg`, `hand_offen.svg`, `gesicht.svg`, `tisch.svg`, `teller.svg`, `becher.svg`, `haus.svg`, `uhr.svg`, `pfeil.svg`, `bewegung.svg`, `frage.svg`, `nicht_kreuz.svg`

## 11. Prüfliste für jedes Symbol

1. Nur ein Begriff, Hauptmerkmal sofort sichtbar?
2. Bei 48 px noch erkennbar (kein Detail unter 6, kein Strich unter 3)?
3. In Graustufen verständlich?
4. Bei Rot-Grün-Schwäche unterscheidbar (kein Rot-Grün-Gegensatz)?
5. Altersneutral, kulturell und geschlechtlich neutral?
6. Passt zum Handbuch (Rand 6, Strich 4, ≤ 3 Füllfarben, nur Palette, Figurmaße)?
7. Keine Verwechslung mit einem anderen Symbol im Set?
8. Funktioniert auch in der Kontrastversion C?

**Letzte Instanz ist der Test mit Schülern:** Ein Symbol gilt erst als stabil, wenn es im Test (ohne Beschriftung, Auswahl aus 3–4 Bildern) überwiegend richtig erkannt wurde. Notiert wird nur das Symbol, nie der Name des Schülers.
