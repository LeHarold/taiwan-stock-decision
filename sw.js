/* 台股每日決策 service worker
   - App shell（index.html / manifest / icons）快取，離線可開。
   - 行情與資料請求一律 network-first 且不寫入快取：data/*.json 與所有
     跨域請求（證交所/期交所/代理）都不快取，絕不顯示舊行情冒充新資料。
   - 所有路徑相對 scope（GitHub Pages 子路徑 /taiwan-stock-decision/）。 */
"use strict";

var CACHE = "tw-decision-shell-v62-20261222z35";
var SHELL = [
  "./",
  "./index.html",
  "./enhance.css",
  "./enhance.js",
  "./p2.js",
  "./map.js",
  "./manifest.webmanifest",
  "./icons/icon.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) {
        /* 逐檔加入並容忍單檔失敗：cache.addAll 任一 404 就會讓整個
           service worker 安裝失敗、離線功能全滅。 */
        return Promise.all(SHELL.map(function (url) {
          return cache.add(url).catch(function () { return null; });
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);

  /* API 一律不攔截（明確排除，先於任何快取邏輯）：Worker /api/*、
     workers.dev、MIS 直連都直接走網路。舊 SW 若攔截跨域 API，fetch
     可能卡在 SW 裡永遠不回（batch1 fetching 卡住、curl 卻很快）。 */
  if (url.pathname.indexOf("/api/") > -1) return;
  if (/\.workers\.dev$/.test(url.hostname)) return;
  if (url.hostname === "mis.twse.com.tw") return;
  /* 跨域（證交所/期交所/CORS 代理/字型）：不攔截、不快取，永遠抓最新 */
  if (url.origin !== self.location.origin) return;

  /* 資料檔（snapshot / sector-history）：network-first，不快取舊行情。
     離線時直接失敗，前端會退回直抓或顯示缺口，不會拿舊資料冒充。 */
  if (url.pathname.indexOf("/data/") > -1) {
    event.respondWith(fetch(req));
    return;
  }

  /* 頁面導覽：network-first（拿到最新版），離線時退回快取的 app shell */
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req,{cache:"no-store"}).then(function (resp) {
        var copy = resp.clone();
        caches.open(CACHE).then(function (cache) { cache.put("./index.html", copy); });
        return resp;
      }).catch(function () {
        return caches.match("./index.html", { ignoreSearch: true });
      })
    );
    return;
  }

  /* 前端程式與頁面：network-first，避免舊版畫面被快取住 */
  if (/\.(js|css|html)$/.test(url.pathname)) {
    event.respondWith(fetch(req,{cache:"no-store"}).catch(function(){return caches.match(req,{ignoreSearch:true});}));
    return;
  }
  /* 其他同源靜態檔（icons / manifest）：cache-first，背景更新 */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(req,{cache:"no-store"}).then(function (resp) {
        if (resp && resp.ok) {
          var copy = resp.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return resp;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});

/* 本機通知點擊：回到已開啟的分頁，沒有就開新頁。
   注意：這是頁面觸發的本機通知，不是 Web Push——沒有推播伺服器，
   瀏覽器完全關閉時不會收到通知。 */
self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true })
      .then(function (clients) {
        for (var i = 0; i < clients.length; i++) {
          if ("focus" in clients[i]) return clients[i].focus();
        }
        return self.clients.openWindow("./");
      })
  );
});

/* Web Push（後端推播）：payload 為 JSON {title, body, url}，非 JSON 就當純文字 */
self.addEventListener("push", function (event) {
  var title = "台股每日決策";
  var opts = { body: "", icon: "icons/icon.svg", badge: "icons/icon.svg" };
  try {
    var d = event.data ? event.data.json() : {};
    if (d.title) title = d.title;
    opts.body = d.body || "";
    if (d.url) opts.data = { url: d.url };
    if (d.tag) opts.tag = d.tag;
  } catch (e) {
    opts.body = event.data ? event.data.text() : "";
  }
  event.waitUntil(self.registration.showNotification(title, opts));
});
