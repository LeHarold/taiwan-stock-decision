// Taiwan stock decision backend — Cloudflare Workers edition (free tier).
// Snapshot/sector data are produced by GitHub Actions into the repo and
// proxied/cached here; intraday prices proxy TWSE MIS; decision records
// persist in Workers KV (binding: RECORDS). No secrets in code:
// set API_TOKEN via `wrangler secret put API_TOKEN`.
const RAW = "https://raw.githubusercontent.com/LeHarold/taiwan-stock-decision/main/data/";
const CORS_ORIGINS = ["https://leharold.github.io"];

function corsHeaders(req) {
  const origin = req.headers.get("Origin") || "";
  const h = { "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
              "Access-Control-Allow-Headers": "Content-Type,Authorization" };
  if (CORS_ORIGINS.includes(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}
function json(req, obj, status = 200) {
  return new Response(JSON.stringify(obj), { status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(req) } });
}
function recordsAuth(req, env) {
  if (!env.API_TOKEN) return json(req, { error: "records auth not configured" }, 503);
  if (req.headers.get("Authorization") !== `Bearer ${env.API_TOKEN}`)
    return json(req, { error: "unauthorized" }, 401);
  return null;
}
async function fetchData(env, name) {
  if (env.RECORDS) {
    const cached = await env.RECORDS.get("cache:" + name);
    if (cached) {
      const data = JSON.parse(cached);
      /* Stale-shape guard: a snapshot cached before tpex/company existed
         must not shadow the repo file (3680 search bug). */
      if (name !== "snapshot.json" || (data.tpex?.rows?.length && data.company))
        return data;
    }
  }
  const r = await fetch(RAW + name + "?ts=" + Date.now(), { cf: { cacheTtl: 60 } });
  if (!r.ok) return null;
  const data = await r.json();
  if (env.RECORDS) await env.RECORDS.put("cache:" + name, JSON.stringify(data),
    { expirationTtl: 900 });
  return data;
}
async function intraday(entries) {
  /* entries: {ex:"tse"|"otc", code}. MIS covers 上市 (tse_) and 上櫃
     (otc_); index codes t00 (加權) / o00 (櫃買). Chunked at 40/request. */
  const num = (o, k) => { const v = parseFloat(String(o?.[k] ?? "").replace(/,/g, ""));
    return Number.isFinite(v) ? v : null; };
  const first = v => { const n = parseFloat(String(v ?? "").split("_")[0]);
    return Number.isFinite(n) ? n : null; };
  const items = [];
  for (let i = 0; i < entries.length; i += 40) {
    const chunk = entries.slice(i, i + 40);
    const ex = chunk.map(e => `${e.ex}_${e.code}.tw`).join("|");
    const url = "https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch=" +
      encodeURIComponent(ex) + "&json=1&delay=0&_=" + Date.now();
    const r = await fetch(url, { headers: {
      "User-Agent": "Mozilla/5.0 (compatible; taiwan-stock-decision/1.0)",
      "Referer": "https://mis.twse.com.tw/stock/index.jsp" } });
    const raw = await r.json();
    for (const o of raw.msgArray || []) {
      if (!o.c) continue;
      /* z is "-" between trades: fall back to bid/ask midpoint, labelled. */
      let price = num(o, "z"), src = "成交";
      if (price == null) {
        const bid = first(o.b), ask = first(o.a);
        if (bid != null && ask != null) { price = (bid + ask) / 2; src = "買賣中價"; }
        else if (bid != null) { price = bid; src = "買價"; }
        else if (ask != null) { price = ask; src = "賣價"; }
      }
      const prev = num(o, "y");
      items.push({ symbol: o.c, name: o.n, market: o.ex === "otc" ? "上櫃" : "上市",
        price, price_source: price == null ? null : src,
        change: price != null && prev ? price - prev : null,
        pct: price != null && prev ? (price - prev) / prev * 100 : null,
        open: num(o, "o"), high: num(o, "h"), low: num(o, "l"),
        prev_close: prev, volume_lots: num(o, "v"), time: o.t, date: o.d });
    }
  }
  return { source: "TWSE MIS (mis.twse.com.tw)",
    note: "公開資訊約有數十秒至1分鐘延遲，非零延遲即時行情",
    fetched_at: new Date().toISOString(), cache_seconds: 45, items };
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(req) });
    try {
      if (u.pathname === "/api/health") {
        const snap = await fetchData(env, "snapshot.json");
        return json(req, { ok: true, platform: "cloudflare-workers",
          time: new Date().toISOString(), snapshot_date: snap?.date ?? null,
          records_enabled: !!env.RECORDS,
          push: { send_enabled: false, note: "Web Push 未在 Workers 版啟用" } });
      }
      if (u.pathname === "/api/snapshot" || u.pathname === "/api/sector-history") {
        const name = u.pathname.endsWith("snapshot") ? "snapshot.json" : "sector-history.json";
        const data = await fetchData(env, name);
        return data ? json(req, data) : json(req, { error: "no data yet" }, 404);
      }
      if (u.pathname === "/api/bootstrap") {
        const [snapshot, sector_history] = await Promise.all([
          fetchData(env, "snapshot.json"), fetchData(env, "sector-history.json")]);
        return json(req, { snapshot, sector_history });
      }
      if (u.pathname === "/api/intraday") {
        /* symbols=2330,otc:3680,tse:t00 — plain code = 上市 (back-compat) */
        const entries = (u.searchParams.get("symbols") || "").split(",")
          .map(s => s.trim()).map(s => {
            const m = s.match(/^(tse|otc):([0-9A-Za-z]{3,6})$/);
            if (m) return { ex: m[1], code: m[2] };
            return /^[0-9A-Za-z]{4,6}$/.test(s) ? { ex: "tse", code: s } : null;
          }).filter(Boolean).slice(0, 120);
        if (!entries.length) return json(req, { error: "symbols required, e.g. ?symbols=2330,otc:3680,tse:t00" }, 400);
        return json(req, await intraday(entries));
      }
      if (u.pathname === "/api/records" && req.method === "GET") {
        const denied = recordsAuth(req, env); if (denied) return denied;
        if (!env.RECORDS) return json(req, { error: "KV binding RECORDS not configured" }, 501);
        const raw = await env.RECORDS.get("records");
        return json(req, { records: raw ? JSON.parse(raw) : [] });
      }
      if (u.pathname === "/api/records" && req.method === "POST") {
        const denied = recordsAuth(req, env); if (denied) return denied;
        if (!env.RECORDS) return json(req, { error: "KV binding RECORDS not configured" }, 501);
        const body = await req.json();
        const raw = await env.RECORDS.get("records");
        const records = raw ? JSON.parse(raw) : [];
        const rec = { id: Date.now(), created_at: body.created_at || new Date().toISOString(),
          symbol: body.symbol ?? null, name: body.name ?? null, action: body.action ?? null,
          price: body.price ?? null, qty: body.qty ?? null, reason: body.reason ?? null,
          temperature: body.temperature ?? null, note: body.note ?? null };
        records.unshift(rec);
        await env.RECORDS.put("records", JSON.stringify(records.slice(0, 500)));
        return json(req, { id: rec.id }, 201);
      }
      if (u.pathname === "/api/records" && req.method === "DELETE") {
        const denied = recordsAuth(req, env); if (denied) return denied;
        return json(req, { error: "record id required: DELETE /api/records/<id>" }, 400);
      }
      const delMatch = u.pathname.match(/^\/api\/records\/(\d+)$/);
      if (delMatch && req.method === "DELETE") {
        const denied = recordsAuth(req, env); if (denied) return denied;
        if (!env.RECORDS) return json(req, { error: "KV binding RECORDS not configured" }, 501);
        const raw = await env.RECORDS.get("records");
        const records = raw ? JSON.parse(raw) : [];
        const kept = records.filter(r => String(r.id) !== delMatch[1]);
        await env.RECORDS.put("records", JSON.stringify(kept));
        return json(req, { ok: true, deleted: records.length - kept.length });
      }
      if (u.pathname === "/api/push/vapid-public-key")
        return json(req, { publicKey: null, enabled: false });
      return json(req, { error: "not found" }, 404);
    } catch (e) { return json(req, { error: String(e) }, 502); }
  },
  // Cron: warm KV cache after GitHub Actions snapshot runs (UTC crons in wrangler.toml).
  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      for (const name of ["snapshot.json", "sector-history.json"]) {
        const r = await fetch(RAW + name);
        if (r.ok && env.RECORDS)
          await env.RECORDS.put("cache:" + name, await r.text(), { expirationTtl: 900 });
      }
    })());
  }
};
