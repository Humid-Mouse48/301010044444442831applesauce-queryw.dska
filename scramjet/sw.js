importScripts("./engine/scramjet-all.js?v=3");
const { ScramjetServiceWorker } = $scramjetLoadWorker();
let scramjet = null;
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith("/scramjet/")) return;
  if (!url.pathname.startsWith("/scramjet/service/") && url.pathname !== "/scramjet/engine/scramjet.wasm") return;
  event.respondWith((async () => {
    try {
      if (!scramjet) scramjet = new ScramjetServiceWorker();
      await scramjet.loadConfig();
      if (!scramjet.config) throw new Error("Scramjet configuration is missing.");
      return scramjet.route(event) ? await scramjet.fetch(event) : await fetch(event.request);
    } catch (error) {
      console.error("Geeked Scramjet worker:", error);
      return new Response("Scramjet worker error: " + String(error.message || error), {status:500, headers:{"Content-Type":"text/plain"}});
    }
  })());
});
