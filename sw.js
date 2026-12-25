// Lets the app be installed, and open without internet once it has been used.
// It asks the internet first, so a new version shows up straight away.
const KEEP = "phone-robot-1";
const FILES = ["./", "./test.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(KEEP).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k !== KEEP).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const ours = new URL(e.request.url).origin === location.origin;
  const vision = /tasks-vision@|mediapipe-models/.test(e.request.url);
  if (!ours && !vision) return;
  const save = r => { if (r.ok) { const copy = r.clone(); caches.open(KEEP).then(c => c.put(e.request, copy)); } return r; };
  // The vision files are big and never change, so use the saved ones first.
  e.respondWith(vision ? caches.match(e.request).then(r => r || fetch(e.request).then(save)) : fetch(e.request).then(save).catch(() => caches.match(e.request)));
});
