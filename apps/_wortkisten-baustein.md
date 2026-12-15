# Wortkisten-Baustein v1

Gemeinsamer Baustein für alle **English Word Games**. Jede App ist eine einzige
Datei, deshalb steht der Baustein als klar markierter Block in jeder
Wortspiel-App. **Bitte in allen Apps gleich halten.** Wer ihn ändert, ändert
ihn hier und in allen Apps und erhöht die Versionsnummer (v1 → v2).

## Einbauen in eine neue App

1. Den Code unten vollständig in ein `<script>` der App kopieren (vor dem
   eigenen Code der App).
2. Im eigenen Code die Einstellungen setzen: `WK.e = meineEinstellungen;`
   (Felder: `vorlesen`, `ton`, `tempo` „langsam“/„normal“, `deHilfe`
   „aus“/„antippen“/„immer“, `deRueckmeldung`, `seitenTauschen`,
   `eigenesJaNein`).
3. Beim Start: `WK.ladeSymbole().then(WK.alleKisten).then(function (kisten) { … })`.
4. `WK.basis` stimmt für Apps in `/apps/<name>/` (`"../../"`).

## Was der Baustein kann

| Aufgabe | Funktion |
|---|---|
| Kisten (Start + eigene) | `WK.startKisten()`, `WK.alleKisten()` → Promise |
| Wörter aus mehreren Kisten, Doppelte weglassen | `WK.woerterAus(kisten)` |
| Sätze | `WK.frage(w)` „Is it an apple?“, `WK.aussage(w)` „It's a pear.“, `WK.antwort(gefragt, gezeigt)` „No, it isn't. It's a pear.“, `WK.magstDu(w)` „Do you like apples?“, `WK.bitte(w)` „a roll, please“, `WK.finde(w)` „Find the apple!“, `WK.preisSatz(w)` „It's 2 euros.“ |
| Symbol | `WK.symbolElement(w)` → Element (eigenes Bild → `/symbole/` → Emoji; Farben, Zahlen und „roll“ als Sonderfall) |
| Vorlesen | `WK.sprichWort(w)`, `WK.sprichEn(text)`, `WK.sprichDe(text)`, `WK.sprichFolge([...])`, `WK.stopp()`, `WK.antippbar(el, text, "en-GB")` |
| Stimme fehlt? | `WK.hatEnglischeStimme()`, `WK.stimmenHinweis()` (nur im Zahnrad-Menü zeigen) |
| Wortaufgabe | `WK.aufgabe(ziel, { wort, art, anzahl, pool, reserve, onWeiter })` → `{ hauptaktion() }` |
| Antwortarten | `look`, `listen`, `yesno`, `say`, `find`, `read` |
| Rückmeldung | `WK.lob()`, `WK.nochmal()`, `WK.weicherTon()`, `WK.STERN` |
| Eigene Bilder | `WK.bilderBereich(ziel, woerter, nachAenderung)` (fertiger Bereich fürs Zahnrad-Menü), `WK.paketSpeichern()`, `WK.paketLaden(datei)` |

## Daten auf dem Gerät

Alles bleibt im Browser des Geräts. Nichts wird hochgeladen.

- **IndexedDB `wortkisten`**, Speicher `kisten` (Schlüssel `id`): eigene Kisten
  der Lehrkraft. Gleiche Adresse → alle Wortspiel-Apps sehen dieselben Kisten.
  Der Baustein liest nur. Gibt es die Datenbank nicht, legt er sie nicht an.
  Eine Kiste sieht so aus:

  ```json
  { "id": "weather", "name": "Weather", "nameDe": "Wetter", "symbol": "☀️",
    "woerter": [ { "en": "sun", "de": "Sonne", "emoji": "☀️" },
                 { "en": "umbrella", "de": "Regenschirm", "emoji": "☂️" } ] }
  ```

  Ein Wort kann außerdem haben: `id`, `begriff`, `plural`, `zaehlbar` (false
  bei water, milk …), `nurMehrzahl` (true bei trousers, socks …), `artikel`
  („a“/„an“, sonst automatisch), `preis` (ganze Euro), `deSprache`
  (nur für die deutsche Sprachausgabe, z. B. „die Orange“, damit das Obst
  nicht wie die Farbe klingt; angezeigt wird weiter `de`). Kisten mit
  `"art": "farbe"` (Wörter mit `farbe: "#D62828"`) oder `"art": "zahl"`
  (Wörter mit `zahl: 3`) werden als Farbfläche bzw. Ziffer mit Punkten gezeigt.
- **IndexedDB `symbolsaetze`**, Speicher `saetze` (Schlüssel `id`) und
  `bilder` (Schlüssel `"<satz>|<begriff>"`, Feld `daten` = Bild als data-URL).
- **localStorage `symbole.aktiverSatz`**: welcher Symbolsatz gerade gilt.
- **Symbolpaket**: eine JSON-Datei mit allen Symbolsätzen und Bildern
  (`"art": "symbolpaket"`), zum Sichern und Übertragen auf andere Geräte.

## Symbole aus /symbole/

`/symbole/liste.json` sagt, für welchen Begriff es ein eigenes SVG gibt
(z. B. `"broetchen": "broetchen_a.svg"`). Neue Symbole nach dem
`STILHANDBUCH.md` zeichnen, in `/symbole/` legen und in `liste.json`
eintragen. Dann finden alle Apps sie, ohne dass man die Apps ändern muss.
Der Begriff eines Worts ist sein deutsches Wort in Kleinbuchstaben
(ä → ae, Leerzeichen → _), z. B. „Brötchen“ → `broetchen`.

## Der Code

```js
// === WORTKISTEN-BAUSTEIN v1 – in allen Wortspiel-Apps gleich halten ===
// Wortkisten (Start + eigene aus IndexedDB "wortkisten"), englische Sätze,
// Symbole (eigenes Bild -> /symbole/ -> Emoji), Vorlesen en-GB/de-DE,
// Wortaufgaben in 6 Antwortarten, ruhige Rückmeldung, eigene Bilder.
// Anleitung: /apps/_wortkisten-baustein.md
(function () {
  "use strict";
  var WK = window.WK = {};
  WK.version = 1;
  WK.basis = "../../"; // Weg von der App zum Hauptordner (dort liegt /symbole/)
  WK.e = {             // Einstellungen – die App setzt hier ihr eigenes Objekt ein
    vorlesen: true, ton: true, tempo: "normal", deHilfe: "antippen",
    deRueckmeldung: false, seitenTauschen: false, eigenesJaNein: false
  };

  // ---------- Helfer ----------
  function mk(tag, klasse, text) {
    var x = document.createElement(tag);
    if (klasse) x.className = klasse;
    if (text != null) x.textContent = text;
    return x;
  }
  function knopf(text, klasse, label) {
    var b = mk("button", "wk-knopf" + (klasse ? " " + klasse : ""), text);
    b.type = "button";
    if (label) b.setAttribute("aria-label", label);
    return b;
  }
  function mischen(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function slug(s) {
    return String(s).toLowerCase()
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  }
  WK.mk = mk; WK.knopf = knopf; WK.mischen = mischen; WK.slug = slug;

  // ---------- 1. Startkisten ----------
  function w(en, de, emoji, mehr) {
    var o = { en: en, de: de, emoji: emoji || "" };
    if (mehr) for (var k in mehr) o[k] = mehr[k];
    return o;
  }
  var NM = { nurMehrzahl: true };
  var NZ = { zaehlbar: false };
  function farbe(en, de, hex) { return w(en, de, "", { farbe: hex, begriff: "farbe_" + slug(de) }); }
  function zahl(en, de, n) { return w(en, de, "", { zahl: n, begriff: "zahl_" + n }); }
  var START = [
    { id: "fruit", name: "Fruit", nameDe: "Obst", symbol: "🍎", woerter: [
      w("apple", "Apfel", "🍎"), w("banana", "Banane", "🍌"), w("pear", "Birne", "🍐"),
      w("strawberry", "Erdbeere", "🍓"), w("grapes", "Weintrauben", "🍇", NM),
      w("lemon", "Zitrone", "🍋"), w("cherries", "Kirschen", "🍒", NM), w("orange", "Orange", "🍊", { deSprache: "die Orange" }) ] },
    { id: "food", name: "Food and drinks", nameDe: "Essen und Trinken", symbol: "🍕", woerter: [
      w("water", "Wasser", "💧", NZ), w("juice", "Saft", "🧃", NZ), w("milk", "Milch", "🥛", NZ),
      w("tea", "Tee", "🍵", NZ), w("pizza", "Pizza", "🍕", NZ), w("pasta", "Nudeln", "🍝", NZ),
      w("ice cream", "Eis", "🍦", NZ), w("cheese", "Käse", "🧀", NZ), w("chips", "Pommes", "🍟", NM),
      w("egg", "Ei", "🥚") ] },
    { id: "bakery", name: "Bakery", nameDe: "Bäckerei", symbol: "🥐", woerter: [
      w("roll", "Brötchen", "", { preis: 2, begriff: "broetchen" }),
      w("croissant", "Croissant", "🥐", { preis: 2 }), w("cookie", "Keks", "🍪", { preis: 1 }),
      w("doughnut", "Donut", "🍩", { preis: 2 }), w("cupcake", "Cupcake", "🧁", { preis: 2 }),
      w("sandwich", "belegtes Brot", "🥪", { preis: 3 }) ] },
    { id: "clothes", name: "Clothes", nameDe: "Kleidung", symbol: "👕", woerter: [
      w("jacket", "Jacke", "🧥"), w("trousers", "Hose", "👖", NM), w("T-shirt", "T-Shirt", "👕"),
      w("socks", "Socken", "🧦", NM), w("scarf", "Schal", "🧣", { plural: "scarves" }),
      w("gloves", "Handschuhe", "🧤", NM), w("shoes", "Schuhe", "👟", NM), w("dress", "Kleid", "👗") ] },
    { id: "animals", name: "Animals", nameDe: "Tiere", symbol: "🐕", woerter: [
      w("dog", "Hund", "🐕"), w("cat", "Katze", "🐈"), w("mouse", "Maus", "🐭", { plural: "mice" }),
      w("horse", "Pferd", "🐴"), w("cow", "Kuh", "🐄"), w("pig", "Schwein", "🐖"),
      w("rabbit", "Hase", "🐇"), w("fish", "Fisch", "🐟", { plural: "fish" }) ] },
    { id: "classroom", name: "Classroom", nameDe: "Klassenzimmer", symbol: "🎒", woerter: [
      w("pencil", "Bleistift", "✏️"), w("scissors", "Schere", "✂️", NM), w("book", "Buch", "📕"),
      w("schoolbag", "Schultasche", "🎒"), w("ruler", "Lineal", "📏"), w("chair", "Stuhl", "🪑"),
      w("clock", "Uhr", "🕐"), w("computer", "Computer", "💻") ] },
    { id: "colours", name: "Colours", nameDe: "Farben", symbol: "🎨", art: "farbe", woerter: [
      farbe("red", "rot", "#D62828"), farbe("blue", "blau", "#1F6FD1"), farbe("green", "grün", "#2E9E4F"),
      farbe("yellow", "gelb", "#F5CE2E"), farbe("orange", "orange", "#F08C24"),
      farbe("purple", "lila", "#7B3FB5"), farbe("black", "schwarz", "#1B1B1B"),
      farbe("white", "weiß", "#FFFFFF") ] },
    { id: "numbers", name: "Numbers", nameDe: "Zahlen", symbol: "🔢", art: "zahl", woerter: [
      zahl("one", "eins", 1), zahl("two", "zwei", 2), zahl("three", "drei", 3), zahl("four", "vier", 4),
      zahl("five", "fünf", 5), zahl("six", "sechs", 6), zahl("seven", "sieben", 7),
      zahl("eight", "acht", 8), zahl("nine", "neun", 9), zahl("ten", "zehn", 10) ] },
    { id: "feelings", name: "Feelings", nameDe: "Gefühle", symbol: "😊", art: "gefuehl", woerter: [
      w("happy", "froh", "😊"), w("sad", "traurig", "😢"), w("tired", "müde", "😴"),
      w("angry", "wütend", "😠"), w("ill", "krank", "🤒"), w("OK", "okay", "🙂") ] }
  ];

  function mehrzahl(en) {
    if (/[^aeiou]y$/i.test(en)) return en.slice(0, -1) + "ies";
    if (/(s|sh|ch|x|z)$/i.test(en)) return en + "es";
    return en + "s";
  }
  function autoArtikel(en) {
    var s = en.toLowerCase();
    if (/^(uni|use|usu|eu|one)/.test(s)) return "a";
    if (/^(hour|honest|honour)/.test(s)) return "an";
    return /^[aeiou]/.test(s) ? "an" : "a";
  }
  function wortNormal(x, kiste) {
    var o = {};
    for (var k in x) o[k] = x[k];
    o.en = String(x.en || "").trim();
    o.de = String(x.de || "").trim();
    o.deSprache = String(x.deSprache || "").trim();
    o.id = String(x.id || (kiste.id + "-" + slug(o.en)));
    o.emoji = x.emoji ? String(x.emoji) : "";
    o.begriff = String(x.begriff || slug(o.de || o.en));
    o.nurMehrzahl = !!x.nurMehrzahl;
    o.zaehlbar = x.zaehlbar !== false;
    o.plural = x.plural ? String(x.plural) : ((o.nurMehrzahl || !o.zaehlbar) ? o.en : mehrzahl(o.en));
    o.artikel = (x.artikel === "a" || x.artikel === "an") ? x.artikel : autoArtikel(o.en);
    o.preis = (typeof x.preis === "number" && isFinite(x.preis)) ? Math.round(x.preis) : null;
    o.farbe = (typeof x.farbe === "string" && /^#[0-9a-f]{3,6}$/i.test(x.farbe)) ? x.farbe : null;
    o.zahl = (typeof x.zahl === "number" && x.zahl >= 0 && x.zahl <= 20) ? Math.round(x.zahl) : null;
    o.kisteId = kiste.id;
    o.kisteArt = kiste.art || "ding";
    return o;
  }
  function kisteNormal(k) {
    var kiste = {
      id: String(k.id), name: String(k.name || k.id), nameDe: String(k.nameDe || k.name || k.id),
      symbol: String(k.symbol || "📦"), art: k.art || "ding", eigen: !!k.eigen
    };
    kiste.woerter = (k.woerter || []).filter(function (x) { return x && x.en; })
      .map(function (x) { return wortNormal(x, kiste); });
    return kiste;
  }
  WK.startKisten = function () { return START.map(kisteNormal); };

  // ---------- IndexedDB (alles in try/catch) ----------
  // schreiben = false: eine fehlende Datenbank wird NICHT angelegt.
  function dbOeffnen(name, schreiben) {
    return new Promise(function (fertig) {
      try {
        if (!window.indexedDB) return fertig(null);
        var r = indexedDB.open(name);
        r.onupgradeneeded = function () {
          if (!schreiben) { try { r.transaction.abort(); } catch (e) {} return; }
          var db = r.result;
          if (name === "symbolsaetze") {
            if (!db.objectStoreNames.contains("saetze")) db.createObjectStore("saetze", { keyPath: "id" });
            if (!db.objectStoreNames.contains("bilder")) db.createObjectStore("bilder", { keyPath: "key" });
          }
          if (name === "wortkisten") {
            if (!db.objectStoreNames.contains("kisten")) db.createObjectStore("kisten", { keyPath: "id" });
          }
        };
        r.onsuccess = function () { fertig(r.result); };
        r.onerror = function (ev) { try { ev.preventDefault(); } catch (e) {} fertig(null); };
        r.onblocked = function () { fertig(null); };
      } catch (e) { fertig(null); }
    });
  }
  function schliessen(db) { try { if (db) db.close(); } catch (e) {} }
  function alleLesen(db, store) {
    return new Promise(function (fertig) {
      try {
        if (!db || !db.objectStoreNames.contains(store)) return fertig([]);
        var r = db.transaction(store, "readonly").objectStore(store).getAll();
        r.onsuccess = function () { fertig(r.result || []); };
        r.onerror = function () { fertig([]); };
      } catch (e) { fertig([]); }
    });
  }
  function lesen(dbName, store) {
    return dbOeffnen(dbName, false).then(function (db) {
      return alleLesen(db, store).then(function (l) { schliessen(db); return l; });
    });
  }
  function dbAktion(dbName, stores, aktion) {
    return dbOeffnen(dbName, true).then(function (db) {
      return new Promise(function (fertig) {
        if (!db) return fertig(false);
        try {
          var tx = db.transaction(stores, "readwrite");
          tx.oncomplete = function () { schliessen(db); fertig(true); };
          tx.onerror = tx.onabort = function () { schliessen(db); fertig(false); };
          aktion(tx);
        } catch (e) { schliessen(db); fertig(false); }
      });
    });
  }

  // Alle Kisten: Startkisten + eigene Kisten der Lehrkraft
  WK.alleKisten = function () {
    var start = WK.startKisten();
    return lesen("wortkisten", "kisten").then(function (liste) {
      var ids = {};
      start.forEach(function (k) { ids[k.id] = 1; });
      var eigene = [];
      liste.forEach(function (k) {
        try {
          if (!k || !k.name || !Array.isArray(k.woerter)) return;
          var kk = {};
          for (var x in k) kk[x] = k[x];
          kk.id = String(k.id || slug(k.name));
          if (ids[kk.id]) kk.id = "eigen-" + kk.id;
          ids[kk.id] = 1;
          kk.eigen = true;
          var n = kisteNormal(kk);
          if (n.woerter.length) eigene.push(n);
        } catch (e) {}
      });
      return start.concat(eigene);
    }).catch(function () { return start; });
  };

  // 7. "Doppelte nicht mischen": Wörter, deren Wort oder Emoji in mehr als
  // einer gewählten Kiste vorkommt, werden weggelassen.
  WK.woerterAus = function (kisten) {
    var zaehl = {};
    function merke(key, kid) { (zaehl[key] = zaehl[key] || {})[kid] = 1; }
    function doppelt(key) { return Object.keys(zaehl[key] || {}).length > 1; }
    kisten.forEach(function (k) {
      k.woerter.forEach(function (x) {
        merke("w:" + x.en.toLowerCase(), k.id);
        if (x.emoji) merke("e:" + x.emoji, k.id);
      });
    });
    var aus = [];
    kisten.forEach(function (k) {
      k.woerter.forEach(function (x) {
        if (kisten.length > 1 && (doppelt("w:" + x.en.toLowerCase()) || (x.emoji && doppelt("e:" + x.emoji)))) return;
        aus.push(x);
      });
    });
    return aus;
  };

  // ---------- 2. Sprachhilfen ----------
  var OHNE_ARTIKEL = { farbe: 1, zahl: 1, gefuehl: 1 };
  function ohneArtikel(x) { return !!OHNE_ARTIKEL[x.kisteArt]; }
  WK.mitArtikel = function (x) {
    if (x.nurMehrzahl || !x.zaehlbar || ohneArtikel(x)) return x.en;
    return x.artikel + " " + x.en;
  };
  WK.frage = function (x) { return x.nurMehrzahl ? "Are they " + x.en + "?" : "Is it " + WK.mitArtikel(x) + "?"; };
  WK.aussage = function (x) { return x.nurMehrzahl ? "They're " + x.en + "." : "It's " + WK.mitArtikel(x) + "."; };
  WK.antwort = function (gefragt, gezeigt) {
    var ja = gefragt.en.toLowerCase() === gezeigt.en.toLowerCase();
    var kurz = gefragt.nurMehrzahl ? (ja ? "Yes, they are." : "No, they aren't.") : (ja ? "Yes, it is." : "No, it isn't.");
    return kurz + " " + WK.aussage(gezeigt);
  };
  WK.magstDu = function (x) {
    var wort = (x.zaehlbar && !x.nurMehrzahl && !ohneArtikel(x)) ? x.plural : x.en;
    return "Do you like " + wort + "?";
  };
  WK.bitte = function (x) { return WK.mitArtikel(x) + ", please"; };
  WK.finde = function (x) {
    if (x.kisteArt === "farbe") return "Find something " + x.en + "!";
    if (x.kisteArt === "zahl") return "Find number " + x.en + "!";
    if (x.kisteArt === "gefuehl") return "Show me " + x.en + "!";
    return "Find the " + x.en + "!";
  };
  WK.preisSatz = function (x) {
    if (x.preis == null) return "";
    return "It's " + x.preis + (x.preis === 1 ? " euro." : " euros.");
  };

  // ---------- 3. Symbole ----------
  var setListe = {};      // Begriff -> Datei in /symbole/ (aus symbole/liste.json)
  var eigeneBilder = {};  // Begriff -> Bild (data-URL) im aktiven Symbolsatz
  var BROETCHEN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img"><title>Brötchen</title>' +
    '<g stroke="#2B2F36" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M10 66Q10 28 50 28Q90 28 90 66Q90 74 82 74H18Q10 74 10 66Z" fill="#D9853B"/>' +
    '<path d="M32 46Q50 38 68 46" fill="none"/></g></svg>';
  var EIGENE_SVG = { broetchen: BROETCHEN };

  WK.aktiverSatz = function (neu) {
    if (neu !== undefined) { try { localStorage.setItem("symbole.aktiverSatz", neu || ""); } catch (e) {} }
    try { return localStorage.getItem("symbole.aktiverSatz") || ""; } catch (e) { return ""; }
  };
  function gueltigesBild(d) {
    return typeof d === "string" && /^data:image\/(png|jpeg|svg\+xml)[;,]/.test(d) && d.length < 4000000;
  }
  WK.bilderLaden = function () {
    var satz = WK.aktiverSatz();
    eigeneBilder = {};
    if (!satz) return Promise.resolve();
    return lesen("symbolsaetze", "bilder").then(function (l) {
      l.forEach(function (b) { if (b && b.satz === satz && gueltigesBild(b.daten)) eigeneBilder[b.begriff] = b.daten; });
    });
  };
  WK.ladeSymbole = function () {
    var a = Promise.resolve().then(function () {
      return fetch(WK.basis + "symbole/liste.json", { cache: "no-cache" });
    }).then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (j) { setListe = (j && j.symbole) || {}; })
      .catch(function () { setListe = {}; });
    return Promise.all([a, WK.bilderLaden().catch(function () {})]);
  };
  WK.hatEigenesBild = function (x) { return !!eigeneBilder[x.begriff]; };

  function punkteSvg(n) {
    var reihen = n > 5 ? 2 : 1, h = reihen * 20 + 4;
    var s = '<svg class="wk-punkte" viewBox="0 0 100 ' + h + '" aria-hidden="true">';
    for (var i = 0; i < n; i++) {
      var cx = 12 + (i % 5) * 19, cy = 12 + Math.floor(i / 5) * 20;
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="#3C82D8" stroke="#2B2F36" stroke-width="3"/>';
    }
    return s + "</svg>";
  }
  function ersatzSymbol(box, x) {
    if (x.kisteArt === "farbe" && x.farbe) {
      box.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="' +
        x.farbe + '" stroke="#2B2F36" stroke-width="4"/></svg>';
      box.setAttribute("data-quelle", "farbe");
    } else if (x.kisteArt === "zahl" && x.zahl != null) {
      var z = mk("span", "wk-zahl");
      z.appendChild(mk("span", "wk-ziffer", String(x.zahl)));
      z.insertAdjacentHTML("beforeend", punkteSvg(x.zahl));
      box.appendChild(z);
      box.setAttribute("data-quelle", "zahl");
    } else if (x.emoji) {
      box.appendChild(mk("span", "wk-emoji", x.emoji));
      box.setAttribute("data-quelle", "emoji");
    } else if (EIGENE_SVG[x.begriff]) {
      box.innerHTML = EIGENE_SVG[x.begriff];
      box.setAttribute("data-quelle", "svg");
    } else {
      box.appendChild(mk("span", "wk-emoji", "❔"));
      box.setAttribute("data-quelle", "leer");
    }
  }
  // Reihenfolge: eigenes Bild (aktiver Symbolsatz) -> /symbole/ -> Emoji/Sonderfall
  WK.symbolElement = function (x) {
    var box = mk("span", "wk-symbol");
    box.setAttribute("aria-hidden", "true");
    var eigen = eigeneBilder[x.begriff];
    var quelle = eigen || (setListe[x.begriff] ? WK.basis + "symbole/" + setListe[x.begriff] : "");
    if (quelle) {
      var img = mk("img");
      img.alt = "";
      img.draggable = false;
      img.onerror = function () { box.textContent = ""; ersatzSymbol(box, x); };
      img.src = quelle;
      box.appendChild(img);
      box.setAttribute("data-quelle", eigen ? "eigen" : "set");
    } else {
      ersatzSymbol(box, x);
    }
    return box;
  };

  // ---------- 4. Vorlesen ----------
  var beruehrt = false; // iPad-Regel: erst nach der ersten Berührung sprechen
  function beruehrung() { beruehrt = true; }
  ["pointerdown", "touchstart", "keydown"].forEach(function (t) {
    document.addEventListener(t, beruehrung, true);
  });
  var stimmen = [];
  function stimmenLaden() {
    try { stimmen = window.speechSynthesis ? (speechSynthesis.getVoices() || []) : []; } catch (e) { stimmen = []; }
  }
  stimmenLaden();
  try { speechSynthesis.addEventListener("voiceschanged", stimmenLaden); } catch (e) {}
  function stimmeFuer(lang) {
    var l = lang.toLowerCase(), genau = null, aehnlich = null;
    stimmen.forEach(function (v) {
      var vl = String(v.lang || "").replace("_", "-").toLowerCase();
      if (vl === l && !genau) genau = v;
      else if (vl.indexOf(l.slice(0, 2)) === 0 && !aehnlich) aehnlich = v;
    });
    return genau || aehnlich;
  }
  WK.hatEnglischeStimme = function () {
    stimmenLaden();
    return stimmen.some(function (v) { return /^en/i.test(String(v.lang || "")); });
  };
  WK.stimmenHinweis = function () {
    return "Auf diesem Gerät wurde keine englische Stimme gefunden. So kommt sie dazu:\n" +
      "• iPad: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Englisch → eine Stimme „Vereinigtes Königreich“ laden.\n" +
      "• Windows: Einstellungen → Zeit und Sprache → Sprache → „Englisch (Vereinigtes Königreich)“ hinzufügen (mit Sprachausgabe).\n" +
      "• Android: Einstellungen → Bedienungshilfen → Text-in-Sprache → Sprachdaten für Englisch laden.\n" +
      "Danach die App neu laden.";
  };
  WK.en = function (t) { return { text: t, lang: "en-GB" }; };
  WK.de = function (t) { return { text: t, lang: "de-DE" }; };
  var markiert = null;
  WK.sprichFolge = function (teile, element) {
    if (!WK.e.vorlesen || !beruehrt || !window.speechSynthesis) return;
    try {
      speechSynthesis.cancel();
      if (markiert) markiert.classList.remove("wk-spricht");
      var rate = WK.e.tempo === "langsam" ? 0.75 : 0.9;
      var liste = teile.filter(function (t) { return t && t.text; });
      liste.forEach(function (t, i) {
        var u = new SpeechSynthesisUtterance(t.text);
        u.lang = t.lang;
        u.rate = rate;
        var v = stimmeFuer(t.lang);
        if (v) u.voice = v;
        if (element && i === liste.length - 1) {
          u.onend = u.onerror = function () { element.classList.remove("wk-spricht"); };
        }
        speechSynthesis.speak(u);
      });
      if (element) { element.classList.add("wk-spricht"); markiert = element; }
    } catch (e) {}
  };
  WK.sprichEn = function (t, el) { WK.sprichFolge([WK.en(t)], el); };
  WK.sprichDe = function (t, el) { WK.sprichFolge([WK.de(t)], el); };
  WK.wortTeile = function (x) {
    var t = [WK.en(x.en)];
    if (WK.e.deHilfe === "immer" && x.de) t.push(WK.de(x.deSprache || x.de));
    return t;
  };
  WK.sprichWort = function (x, el) { WK.sprichFolge(WK.wortTeile(x), el); };
  WK.stopp = function () {
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    if (markiert) markiert.classList.remove("wk-spricht");
  };
  // Jedes Wort eines Textes zum Vorlesen antippbar machen
  WK.antippbar = function (el, text, lang) {
    el.textContent = "";
    var teile = String(text).split(/\s+/).filter(Boolean);
    teile.forEach(function (t, i) {
      var s = mk("span", "wk-wort", t);
      s.tabIndex = 0;
      s.setAttribute("role", "button");
      var sauber = t.replace(/[!?.,:;]+$/, "");
      function los(ev) { if (ev) ev.stopPropagation(); WK.sprichFolge([{ text: sauber, lang: lang }], s); }
      s.addEventListener("click", los);
      s.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); los(ev); }
      });
      el.appendChild(s);
      if (i < teile.length - 1) el.appendChild(document.createTextNode(" "));
    });
  };

  // ---------- Töne (weich, nur wenn "Ton" an) ----------
  var audio = null;
  function audioCtx() {
    try {
      if (!audio) {
        var A = window.AudioContext || window.webkitAudioContext;
        if (!A) return null;
        audio = new A();
      }
      if (audio.state === "suspended") audio.resume();
      return audio;
    } catch (e) { return null; }
  }
  function note(f, start, dauer, laut) {
    var c = audioCtx();
    if (!c) return;
    try {
      var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + start;
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(laut, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + dauer + 0.05);
    } catch (e) {}
  }
  WK.weicherTon = function () { if (!WK.e.ton) return; note(523.25, 0, 0.5, 0.07); note(659.25, 0.16, 0.6, 0.06); };
  WK.tick = function () { if (!WK.e.ton) return; note(660, 0, 0.06, 0.025); };

  // ---------- 6. Rückmeldung ----------
  var lobNr = 0;
  WK.lob = function () {
    lobNr++;
    var erst = lobNr % 2 === 1;
    return WK.e.deRueckmeldung ? WK.de(erst ? "Super!" : "Gut gemacht!") : WK.en(erst ? "Great!" : "Well done!");
  };
  WK.nochmal = function () { return WK.e.deRueckmeldung ? WK.de("Probier's noch mal.") : WK.en("Try again."); };
  WK.STERN = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8L62 36L92 38L69 58L76 89L50 73L24 89L31 58L8 38L38 36Z" fill="#F2C230" stroke="#2B2F36" stroke-width="4" stroke-linejoin="round"/></svg>';

  // ---------- 5. Wortaufgabe in 6 Antwortarten ----------
  WK.ARTEN = {
    look: "Look and listen", listen: "Listen and point", yesno: "Yes or no",
    say: "Say it", find: "Find it", read: "Read"
  };
  function gleich(a, b) {
    return a.en.toLowerCase() === b.en.toLowerCase() || (!!a.emoji && a.emoji === b.emoji);
  }
  // Ablenker: zuerst aus derselben Kiste, dann aus den anderen gewählten Kisten
  WK.ablenker = function (wort, pool, anzahl, reserve) {
    pool = pool || []; reserve = reserve || [];
    var gleicheKiste = function (l) { return mischen(l.filter(function (p) { return p.kisteId === wort.kisteId; })); };
    var andere = function (l) { return mischen(l.filter(function (p) { return p.kisteId !== wort.kisteId; })); };
    var reihe = gleicheKiste(pool).concat(gleicheKiste(reserve), andere(pool), andere(reserve));
    var wahl = [];
    reihe.forEach(function (p) {
      if (wahl.length >= anzahl || gleich(p, wort)) return;
      if (wahl.some(function (q) { return gleich(p, q); })) return;
      wahl.push(p);
    });
    return wahl;
  };

  // o: { wort, art, anzahl (2–4), pool, reserve, onWeiter }
  WK.aufgabe = function (ziel, o) {
    var x = o.wort, e = WK.e;
    var art = WK.ARTEN[o.art] ? o.art : "look";
    var anzahl = Math.max(2, Math.min(4, o.anzahl || 3));
    ziel.textContent = "";
    var box = mk("div", "wk-aufgabe wk-art-" + art);
    box.setAttribute("data-art", art);
    var titel = mk("p", "wk-satz");
    var mitte = mk("div", "wk-mitte");
    var rueck = mk("div", "wk-rueck");
    rueck.setAttribute("aria-live", "polite");
    var leiste = mk("div", "wk-leiste");
    box.appendChild(titel); box.appendChild(mitte); box.appendChild(rueck); box.appendChild(leiste);
    ziel.appendChild(box);

    var geloest = false, fehler = 0, wahlKnoepfe = [], richtigerKnopf = null, daumen = null;
    var sprechen = function () {};
    var start = function () {};
    var weiter = knopf("Next ➡️", "wk-weiter");
    weiter.hidden = true;
    weiter.addEventListener("click", function () { WK.stopp(); if (o.onWeiter) o.onWeiter(); });
    var hoeren = knopf("🔈", "wk-hoeren", "Listen");
    hoeren.addEventListener("click", function () { sprechen(); });
    function deKnopf(text) {
      if (e.deHilfe !== "antippen" || !text) return null;
      var b = knopf("DE", "wk-de", "Deutsch");
      b.setAttribute("lang", "de");
      b.addEventListener("click", function () { WK.sprichDe(text, b); });
      return b;
    }
    function bild(wort) {
      var k = mk("div", "wk-bild");
      k.appendChild(WK.symbolElement(wort));
      return k;
    }
    function geschafft(k, teile) {
      if (geloest) return;
      geloest = true;
      if (k) k.classList.add("wk-richtig");
      wahlKnoepfe.forEach(function (b) { if (b !== k) b.disabled = true; });
      var lob = WK.lob();
      rueck.textContent = "";
      var s = mk("span", "wk-stern"); s.innerHTML = WK.STERN;
      rueck.appendChild(s);
      rueck.appendChild(mk("span", "wk-lob", lob.text));
      WK.weicherTon();
      WK.sprichFolge([lob].concat(teile || WK.wortTeile(x)));
      if (daumen) daumen.hidden = true;
      weiter.hidden = false;
      box.setAttribute("data-geloest", "ja");
      try { weiter.focus({ preventScroll: true }); } catch (err) {}
    }
    function daneben(k) {
      if (geloest) return;
      fehler++;
      k.classList.add("wk-grau");
      k.disabled = true;
      var n = WK.nochmal();
      rueck.textContent = "";
      rueck.appendChild(mk("span", "wk-nochmal", n.text));
      WK.sprichFolge([n]);
      if (fehler >= 2 && richtigerKnopf) richtigerKnopf.classList.add("wk-hinweis");
    }
    function wahlKarten(mitBild) {
      var auswahl = mischen([x].concat(WK.ablenker(x, o.pool, anzahl - 1, o.reserve)));
      var reihe = mk("div", "wk-wahl" + (mitBild ? "" : " wk-wahl-woerter"));
      auswahl.forEach(function (y) {
        var b = mitBild ? knopf("", "wk-karte", y.en) : knopf(y.en, "wk-wortkarte");
        if (mitBild) b.appendChild(WK.symbolElement(y));
        b.setAttribute("data-wort", y.id);
        b.addEventListener("click", function () { if (y === x) geschafft(b); else daneben(b); });
        if (y === x) richtigerKnopf = b;
        wahlKnoepfe.push(b);
        reihe.appendChild(b);
      });
      return reihe;
    }

    var deText = x.deSprache || x.de;
    if (art === "look") {
      WK.antippbar(titel, x.en, "en-GB");
      mitte.appendChild(bild(x));
      sprechen = function () { WK.sprichWort(x, hoeren); };
      start = sprechen;
      geloest = true;
      weiter.hidden = false;
      box.setAttribute("data-geloest", "ja");
    } else if (art === "listen") {
      WK.antippbar(titel, "Listen and point.", "en-GB");
      mitte.appendChild(wahlKarten(true));
      sprechen = function () { WK.sprichWort(x, hoeren); };
      start = sprechen;
    } else if (art === "yesno") {
      var andere = WK.ablenker(x, o.pool, 1, o.reserve)[0];
      var gefragt = (o.gefragt) || ((Math.random() < 0.5 || !andere) ? x : andere);
      var richtigJa = gleich(gefragt, x);
      var frage = WK.frage(gefragt);
      deText = gefragt.deSprache || gefragt.de;
      box.setAttribute("data-frage", frage);
      WK.antippbar(titel, frage, "en-GB");
      var ja = knopf("", "wk-ja", "Yes");
      ja.appendChild(mk("span", "wk-jn-symbol", "👍"));
      ja.appendChild(mk("span", "", "Yes"));
      var nein = knopf("", "wk-nein", "No");
      nein.appendChild(mk("span", "wk-jn-symbol", "👎"));
      nein.appendChild(mk("span", "", "No"));
      var links = e.seitenTauschen ? nein : ja, rechts = e.seitenTauschen ? ja : nein;
      var reihe = mk("div", "wk-janein");
      if (e.eigenesJaNein) {
        // Das Kind antwortet mit eigenem Zeichen, die Lehrkraft tippt.
        box.classList.add("wk-lehrkraft");
        reihe.appendChild(bild(x));
        var lk = mk("div", "wk-lehrkraft-tasten");
        lk.appendChild(links); lk.appendChild(rechts);
        leiste.appendChild(lk);
      } else {
        reihe.appendChild(links); reihe.appendChild(bild(x)); reihe.appendChild(rechts);
      }
      mitte.appendChild(reihe);
      richtigerKnopf = richtigJa ? ja : nein;
      wahlKnoepfe = [ja, nein];
      var antwortTeile = [WK.en(WK.antwort(gefragt, x))];
      if (e.deHilfe === "immer") antwortTeile.push(WK.de(x.deSprache || x.de));
      [ja, nein].forEach(function (b) {
        b.addEventListener("click", function () {
          if (b === richtigerKnopf) geschafft(b, antwortTeile); else daneben(b);
        });
      });
      sprechen = function () { WK.sprichEn(frage, hoeren); };
      start = sprechen;
    } else if (art === "say") {
      WK.antippbar(titel, "Say it!", "en-GB");
      mitte.appendChild(bild(x));
      daumen = knopf("👍", "wk-daumen", "Done");
      daumen.addEventListener("click", function () { geschafft(null); });
      sprechen = function () { WK.sprichWort(x, hoeren); };
      start = function () { WK.sprichEn("Say it!"); };
    } else if (art === "find") {
      var satz = WK.finde(x);
      WK.antippbar(titel, satz, "en-GB");
      mitte.appendChild(bild(x));
      daumen = knopf("👍", "wk-daumen", "Done");
      daumen.addEventListener("click", function () { geschafft(null); });
      sprechen = function () {
        var t = [WK.en(satz)];
        if (e.deHilfe === "immer") t.push(WK.de(x.deSprache || x.de));
        WK.sprichFolge(t, hoeren);
      };
      start = sprechen;
    } else if (art === "read") {
      WK.antippbar(titel, "Which word?", "en-GB");
      var r = mk("div", "wk-lesen");
      r.appendChild(bild(x));
      r.appendChild(wahlKarten(false));
      mitte.appendChild(r);
      sprechen = function () { WK.sprichEn("Which word?", hoeren); };
      start = sprechen;
    }

    if (daumen) leiste.appendChild(daumen);
    leiste.appendChild(hoeren);
    var dk = deKnopf(deText);
    if (dk) leiste.appendChild(dk);
    leiste.appendChild(weiter);
    setTimeout(start, 350);

    return {
      element: box,
      art: art,
      // 8. Hauptaktion (Leertaste / Enter / Taster)
      hauptaktion: function () {
        if (!weiter.hidden) weiter.click();
        else if (daumen && !daumen.hidden) daumen.click();
        else sprechen();
      }
    };
  };

  // ---------- Eigene Bilder: Symbolsätze, nur lokal in IndexedDB ----------
  WK.saetze = function () { return lesen("symbolsaetze", "saetze"); };
  WK.alleBilder = function () { return lesen("symbolsaetze", "bilder"); };
  WK.satzAnlegen = function (name) {
    var id = "satz-" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
    return dbAktion("symbolsaetze", ["saetze"], function (tx) {
      tx.objectStore("saetze").put({ id: id, name: String(name).slice(0, 40) });
    }).then(function (ok) { return ok ? id : null; });
  };
  WK.satzLoeschen = function (id) {
    return WK.alleBilder().then(function (liste) {
      return dbAktion("symbolsaetze", ["saetze", "bilder"], function (tx) {
        tx.objectStore("saetze").delete(id);
        liste.forEach(function (b) { if (b.satz === id) tx.objectStore("bilder").delete(b.key); });
      });
    });
  };
  WK.bildSetzen = function (satz, begriff, daten) {
    if (!gueltigesBild(daten)) return Promise.resolve(false);
    return dbAktion("symbolsaetze", ["bilder"], function (tx) {
      tx.objectStore("bilder").put({ key: satz + "|" + begriff, satz: satz, begriff: begriff, daten: daten });
    });
  };
  WK.bildEntfernen = function (satz, begriff) {
    return dbAktion("symbolsaetze", ["bilder"], function (tx) {
      tx.objectStore("bilder").delete(satz + "|" + begriff);
    });
  };
  // Bild vom Gerät lesen (PNG/JPG werden auf höchstens 600 px verkleinert)
  WK.dateiLesen = function (datei) {
    return new Promise(function (fertig) {
      try {
        var typ = datei.type;
        if (!/^image\/(png|jpeg|svg\+xml)$/.test(typ)) return fertig(null);
        var fr = new FileReader();
        fr.onerror = function () { fertig(null); };
        fr.onload = function () {
          var url = fr.result;
          if (typ === "image/svg+xml") return fertig(url.length < 1500000 ? url : null);
          var img = new Image();
          img.onerror = function () { fertig(null); };
          img.onload = function () {
            try {
              var f = Math.min(1, 600 / Math.max(img.width, img.height));
              var c = document.createElement("canvas");
              c.width = Math.max(1, Math.round(img.width * f));
              c.height = Math.max(1, Math.round(img.height * f));
              c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
              fertig(typ === "image/png" ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.9));
            } catch (e) { fertig(null); }
          };
          img.src = url;
        };
        fr.readAsDataURL(datei);
      } catch (e) { fertig(null); }
    });
  };
  // Symbolpaket: alle eigenen Bilder in EINER Datei
  WK.paketErstellen = function () {
    return Promise.all([WK.saetze(), WK.alleBilder()]).then(function (r) {
      return {
        art: "symbolpaket", version: 1, erstellt: new Date().toISOString().slice(0, 10),
        saetze: r[0].map(function (s) {
          return {
            id: s.id, name: s.name,
            bilder: r[1].filter(function (b) { return b.satz === s.id; })
              .map(function (b) { return { begriff: b.begriff, daten: b.daten }; })
          };
        })
      };
    });
  };
  WK.paketSpeichern = function () {
    return WK.paketErstellen().then(function (p) {
      var blob = new Blob([JSON.stringify(p)], { type: "application/json" });
      var a = mk("a");
      a.href = URL.createObjectURL(blob);
      a.download = "symbolpaket-" + p.erstellt + ".json";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      return p;
    });
  };
  WK.paketLaden = function (datei) {
    return datei.text().then(function (t) { return JSON.parse(t); }).then(function (p) {
      if (!p || p.art !== "symbolpaket" || !Array.isArray(p.saetze)) return -1;
      var anzahl = 0;
      return dbAktion("symbolsaetze", ["saetze", "bilder"], function (tx) {
        p.saetze.forEach(function (s) {
          if (!s || !s.id) return;
          var id = String(s.id).slice(0, 60);
          tx.objectStore("saetze").put({ id: id, name: String(s.name || "Symbolsatz").slice(0, 40) });
          (s.bilder || []).forEach(function (b) {
            if (b && b.begriff && gueltigesBild(b.daten)) {
              tx.objectStore("bilder").put({ key: id + "|" + b.begriff, satz: id, begriff: String(b.begriff), daten: b.daten });
              anzahl++;
            }
          });
        });
      }).then(function (ok) { return ok ? anzahl : -1; });
    }).catch(function () { return -1; });
  };

  // Bereich "Eigene Bilder" für das Zahnrad-Menü (Deutsch)
  WK.bilderBereich = function (ziel, woerter, nachAenderung) {
    function geaendert() { if (nachAenderung) nachAenderung(); }
    function zeichnen() {
      return WK.saetze().then(function (saetze) {
        ziel.textContent = "";
        var aktiv = WK.aktiverSatz();
        if (aktiv && !saetze.some(function (s) { return s.id === aktiv; })) { aktiv = ""; WK.aktiverSatz(""); }

        ziel.appendChild(mk("p", "e-hilfe", "Symbolsatz wählen. Eigene Bilder bleiben nur auf diesem Gerät."));
        var reihe = mk("div", "e-reihe");
        [{ id: "", name: "Standard" }].concat(saetze).forEach(function (s) {
          var b = knopf(s.name, "e-satz");
          b.setAttribute("aria-pressed", s.id === aktiv ? "true" : "false");
          b.addEventListener("click", function () {
            WK.aktiverSatz(s.id);
            WK.bilderLaden().then(zeichnen).then(geaendert);
          });
          reihe.appendChild(b);
        });
        ziel.appendChild(reihe);

        var neu = mk("div", "e-reihe");
        neu.style.marginTop = "16px";
        var inp = mk("input", "e-eingabe");
        inp.type = "text"; inp.maxLength = 40;
        inp.placeholder = "Name, z. B. „Fotos Klasse“";
        inp.setAttribute("aria-label", "Name des neuen Symbolsatzes");
        var anl = knopf("➕ Neuer Symbolsatz", "e-klein");
        anl.addEventListener("click", function () {
          var n = inp.value.trim();
          if (!n) { inp.focus(); return; }
          WK.satzAnlegen(n).then(function (id) {
            if (id) WK.aktiverSatz(id);
            return WK.bilderLaden();
          }).then(zeichnen).then(geaendert);
        });
        neu.appendChild(inp); neu.appendChild(anl);
        ziel.appendChild(neu);
        ziel.appendChild(mk("p", "e-hilfe", "Bitte keine Namen von Schülerinnen und Schülern als Namen verwenden."));

        if (aktiv) {
          var loe = knopf("🗑️ Diesen Symbolsatz löschen", "e-klein");
          loe.addEventListener("click", function () {
            if (!window.confirm("Diesen Symbolsatz mit allen eigenen Bildern löschen?")) return;
            WK.satzLoeschen(aktiv).then(function () { WK.aktiverSatz(""); return WK.bilderLaden(); })
              .then(zeichnen).then(geaendert);
          });
          ziel.appendChild(loe);
          var liste = mk("div", "e-bilderliste");
          woerter.forEach(function (x) {
            var z = mk("div", "e-bildzeile");
            var vorschau = mk("span", "e-vorschau");
            vorschau.appendChild(WK.symbolElement(x));
            z.appendChild(vorschau);
            z.appendChild(mk("span", "e-bildname", x.en + " – " + x.de));
            var datei = mk("input");
            datei.type = "file";
            datei.accept = "image/png,image/jpeg,image/svg+xml,.png,.jpg,.jpeg,.svg";
            datei.hidden = true;
            var wahl = knopf("🖼️ Eigenes Bild", "e-klein");
            wahl.addEventListener("click", function () { datei.click(); });
            datei.addEventListener("change", function () {
              var f = datei.files && datei.files[0];
              if (!f) return;
              WK.dateiLesen(f).then(function (d) {
                if (!d) { window.alert("Dieses Bild geht leider nicht. Bitte PNG, JPG oder SVG wählen."); return; }
                return WK.bildSetzen(aktiv, x.begriff, d).then(WK.bilderLaden).then(zeichnen).then(geaendert);
              });
            });
            z.appendChild(wahl); z.appendChild(datei);
            if (WK.hatEigenesBild(x)) {
              var weg = knopf("↩️ Standard", "e-klein");
              weg.addEventListener("click", function () {
                WK.bildEntfernen(aktiv, x.begriff).then(WK.bilderLaden).then(zeichnen).then(geaendert);
              });
              z.appendChild(weg);
            }
            liste.appendChild(z);
          });
          ziel.appendChild(liste);
        } else {
          ziel.appendChild(mk("p", "e-hilfe", "Für eigene Bilder zuerst einen Symbolsatz anlegen oder wählen."));
        }

        var paket = mk("div", "e-reihe");
        paket.style.marginTop = "16px";
        var sp = knopf("💾 Symbolpaket speichern", "e-klein");
        sp.addEventListener("click", function () { WK.paketSpeichern(); });
        var ldDatei = mk("input");
        ldDatei.type = "file"; ldDatei.accept = "application/json,.json"; ldDatei.hidden = true;
        var ld = knopf("📂 Symbolpaket laden", "e-klein");
        var meldung = mk("p", "e-hilfe");
        meldung.setAttribute("aria-live", "polite");
        ld.addEventListener("click", function () { ldDatei.click(); });
        ldDatei.addEventListener("change", function () {
          var f = ldDatei.files && ldDatei.files[0];
          if (!f) return;
          WK.paketLaden(f).then(function (n) {
            if (n < 0) { meldung.textContent = "Diese Datei ist kein Symbolpaket."; return; }
            WK.bilderLaden().then(zeichnen).then(function () {
              geaendert();
              ziel.appendChild(mk("p", "e-hilfe", "Symbolpaket geladen: " + n + " Bilder."));
            });
          });
        });
        paket.appendChild(sp); paket.appendChild(ld); paket.appendChild(ldDatei);
        ziel.appendChild(paket);
        ziel.appendChild(meldung);
      });
    }
    return zeichnen();
  };

  // ---------- Aussehen des Bausteins ----------
  var css = [
    ".wk-knopf{min-width:80px;min-height:80px;font:inherit;font-size:32px;border:3px solid #2B2F36;border-radius:16px;background:#fff;color:#1f2a33;cursor:pointer;padding:8px 20px;display:inline-flex;align-items:center;justify-content:center;gap:12px;touch-action:manipulation}",
    ".wk-knopf:focus-visible{outline:5px solid #2a6f97;outline-offset:3px}",
    ".wk-knopf:disabled{cursor:default}",
    ".wk-aufgabe{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;height:100%;padding:8px 16px 16px;box-sizing:border-box}",
    ".wk-satz{margin:0;font-size:48px;font-weight:700;text-align:center;min-height:62px}",
    ".wk-wort{cursor:pointer;border-radius:8px;padding:0 4px}",
    ".wk-spricht{outline:4px solid #3C82D8;outline-offset:2px}",
    ".wk-mitte{flex:1 1 auto;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;gap:32px}",
    ".wk-bild{width:min(44vh,40vw);height:min(44vh,40vw);background:#fff;border:3px solid #c9d3da;border-radius:24px;padding:16px;box-sizing:border-box;display:flex;flex:0 0 auto}",
    ".wk-symbol{display:flex;align-items:center;justify-content:center;width:100%;height:100%;container-type:size;overflow:hidden}",
    ".wk-symbol img,.wk-symbol>svg{width:100%;height:100%;object-fit:contain;display:block}",
    ".wk-emoji{font-size:48px;font-size:76cqmin;line-height:1;font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif}",
    ".wk-zahl{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;height:100%;gap:4cqh}",
    ".wk-ziffer{font-size:40px;font-size:56cqh;font-weight:800;line-height:1;color:#2B2F36}",
    ".wk-punkte{width:90cqw;max-height:32cqh;height:auto}",
    ".wk-wahl{display:flex;gap:24px;justify-content:center;align-items:center}",
    ".wk-karte{width:min(36vh,21vw);height:min(36vh,21vw);padding:14px;border-radius:24px;background:#fff;border:3px solid #c9d3da;flex:0 0 auto}",
    ".wk-lesen{display:flex;gap:40px;align-items:center;justify-content:center}",
    ".wk-wahl-woerter{flex-direction:column;gap:16px}",
    ".wk-wortkarte{font-size:40px;font-weight:700;min-width:260px;min-height:88px;background:#fff}",
    ".wk-grau{background:#e4e7ea !important;opacity:.45;filter:grayscale(1)}",
    ".wk-hinweis{box-shadow:0 0 0 12px #3C82D8}",
    ".wk-richtig{box-shadow:0 0 0 10px #F2C230;border-color:#2B2F36}",
    ".wk-rueck{min-height:84px;display:flex;align-items:center;justify-content:center;gap:16px;font-size:40px;font-weight:700}",
    ".wk-stern{width:80px;height:80px;display:inline-block;animation:wk-ein .45s ease-out both}",
    ".wk-stern svg{width:100%;height:100%}",
    "@keyframes wk-ein{from{opacity:0}to{opacity:1}}",
    "@media (prefers-reduced-motion:reduce){.wk-stern{animation:none}}",
    ".wk-leiste{display:flex;gap:24px;align-items:center;justify-content:center;flex-wrap:wrap}",
    ".wk-weiter{background:#DCEBFA;font-weight:700;min-width:200px}",
    ".wk-daumen{font-size:56px;min-width:150px;min-height:110px;background:#FBF0CC}",
    ".wk-hoeren{font-size:44px}",
    ".wk-art-listen .wk-hoeren{font-size:60px;min-width:150px;min-height:110px}",
    ".wk-de{font-weight:800;font-size:28px}",
    ".wk-janein{display:flex;align-items:center;gap:40px}",
    ".wk-ja,.wk-nein{flex-direction:column;min-width:170px;min-height:170px;font-size:36px;font-weight:700;gap:4px}",
    ".wk-jn-symbol{font-size:64px;line-height:1}",
    ".wk-ja{background:#DCEBFA}.wk-nein{background:#FBF0CC}",
    ".wk-lehrkraft-tasten{display:flex;gap:24px}",
    ".wk-lehrkraft .wk-ja,.wk-lehrkraft .wk-nein{flex-direction:row;min-width:120px;min-height:80px;font-size:28px}",
    ".wk-lehrkraft .wk-jn-symbol{font-size:32px}",
    ".e-eingabe{font:inherit;font-size:24px;min-height:80px;padding:8px 16px;border:3px solid #c9d3da;border-radius:16px;min-width:320px}",
    ".e-bilderliste{display:flex;flex-direction:column;gap:12px;margin-top:16px}",
    ".e-bildzeile{display:flex;align-items:center;gap:16px;flex-wrap:wrap}",
    ".e-vorschau{width:72px;height:72px;display:inline-flex;border:2px solid #c9d3da;border-radius:12px;padding:4px;background:#fff}",
    ".e-bildname{min-width:260px}"
  ].join("\n");
  try {
    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
  } catch (e) {}
})();
// === ENDE WORTKISTEN-BAUSTEIN v1 ===
```
