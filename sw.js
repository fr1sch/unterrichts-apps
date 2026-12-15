// Kleine Hilfsdatei, damit die Apps auch ohne Internet starten.
// Sie speichert die Dateien der Apps nur im Browser dieses Geräts.
// Keine Daten werden irgendwohin geschickt.
// Bei neuen Apps: Datei unten in DATEIEN ergänzen und VERSION erhöhen.
var VERSION = "unterrichts-apps-v4";
var DATEIEN = [
  "./",
  "index.html",
  "apps/wort-gluecksrad/index.html",
  "apps/wortkisten/index.html",
  "apps/wort-bingo/index.html",
  "apps/wort-brettspiel/index.html",
  "symbole/liste.json",
  "symbole/broetchen_a.svg",
  "symbole/bausteine/uhr.svg"
];

self.addEventListener("install", function (ev) {
  ev.waitUntil(
    caches.open(VERSION).then(function (c) {
      return Promise.all(DATEIEN.map(function (d) {
        return c.add(d).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (ev) {
  ev.waitUntil(
    caches.keys().then(function (namen) {
      return Promise.all(namen.filter(function (n) { return n !== VERSION; })
        .map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Zuerst aus dem Netz (dann ist alles aktuell). Ohne Netz, oder wenn es
// länger als 3 Sekunden dauert: die gespeicherte Fassung.
self.addEventListener("fetch", function (ev) {
  var anfrage = ev.request;
  if (anfrage.method !== "GET" || new URL(anfrage.url).origin !== self.location.origin) return;
  ev.respondWith(new Promise(function (fertig) {
    var erledigt = false;
    function ausSpeicher() {
      return caches.match(anfrage, { ignoreSearch: true });
    }
    var uhr = setTimeout(function () {
      ausSpeicher().then(function (r) { if (r && !erledigt) { erledigt = true; fertig(r); } });
    }, 3000);
    fetch(anfrage).then(function (antwort) {
      clearTimeout(uhr);
      if (antwort && antwort.ok) {
        var kopie = antwort.clone();
        caches.open(VERSION).then(function (c) { c.put(anfrage, kopie); });
      }
      if (!erledigt) { erledigt = true; fertig(antwort); }
    }).catch(function () {
      clearTimeout(uhr);
      ausSpeicher().then(function (r) {
        if (erledigt) return;
        erledigt = true;
        fertig(r || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }));
      });
    });
  }));
});
