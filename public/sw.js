// Service worker: giữ khung app để mở nhanh & mở được khi mạng chập chờn. Không cache API.
const C = "wn-v97";
const SHELL = ["/", "/theme-init.js", "/app.css?v=3", "/ios.css?v=10", "/ios-sa.js?v=2", "/app.js?v=4", "/faceid.js?v=2", "/news.js?v=2", "/parent.css?v=3", "/parent.js?v=2", "/views.js?v=2", "/insight.js", "/appblock.js?v=2", "/sessions.js?v=2", "/nm-glass.css?v=3", "/nm-skin.css?v=2", "/layout.css?v=4", "/polish.css?v=5", "/nm-fx.js?v=3", "/icon.svg", "/manifest.webmanifest"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api")) return;
  // network-first: luôn lấy bản mới, mất mạng thì dùng bản đã lưu
  e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); if (r.ok) e.waitUntil(caches.open(C).then((c) => c.put(e.request, cp))); return r; }).catch(() => caches.match(e.request).then((m) => m || (e.request.mode === "navigate" ? caches.match("/") : new Response("Offline", { status: 503 })))));
});
