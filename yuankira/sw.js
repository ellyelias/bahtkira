// Saves the whole app on the phone. Opens from the saved copy, then refreshes the page file in the background.
const CACHE = "yuankira-v2";
const FILES = ["./", "manifest.json", "favicon.png", "icon-192.png", "fonts/bricolage.woff2", "fonts/jakarta.woff2",
  "lib/tesseract.min.js", "lib/worker.min.js", "lib/tesseract-core-simd-lstm.wasm.js", "lib/eng.traineddata.gz", "lib/chi_sim.traineddata.gz",
  "mt/translator-worker.js", "mt/bergamot-translator-worker.js", "mt/bergamot-translator-worker.wasm"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("yuankira-v") && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if(e.request.method !== "GET" || u.origin !== location.origin) return;
  if(/\/mt\/.*\.gz$/.test(u.pathname)) return;  // translator parts are stored by the page itself
  const page = e.request.mode === "navigate";
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = page ? "./" : e.request;
    const hit = await c.match(key);
    if(hit && !page) return hit;
    const net = fetch(e.request).then(r => { if(r.ok) c.put(key, r.clone()); return r; });
    if(hit){ e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});
