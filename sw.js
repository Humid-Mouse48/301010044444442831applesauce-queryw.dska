// Service worker for the Scramjet v2 engine. Only handles its own /~/sj/ requests.
importScripts("/sj2/controller/controller.sw.js");
addEventListener("install", () => self.skipWaiting());
addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
addEventListener("fetch", (e) => {
  if ($scramjetController.shouldRoute(e)) e.respondWith($scramjetController.route(e));
});
