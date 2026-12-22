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
/* Per-symbol intraday cache (40s fresh, stale usable to 5min on MIS
   failure). A 44-symbol bulk MIS request timed out with 0 applied, so
   misses are fetched in parallel chunks of 8 and every symbol is cached
   individually: repeat polls / overlapping symbol sets mostly hit cache
   instead of re-asking MIS for the whole bulk set. */
const INTRA_MEM = new Map(); // "tse:2330" -> {at, item}
const INTRA_FRESH_MS = 40000, INTRA_STALE_MS = 300000;
function intraCacheKey(e) { return `https://intraday-cache.local/${e.ex}/${e.code}`; }
async function intraCacheGet(e) {
  const key = `${e.ex}:${e.code}`;
  const mem = INTRA_MEM.get(key);
  if (mem && Date.now() - mem.at < INTRA_FRESH_MS) return { item: mem.item, stale: false };
  try {
    const hit = await caches.default.match(intraCacheKey(e));
    if (hit) {
      const item = await hit.json();
      INTRA_MEM.set(key, { at: Date.now(), item });
      return { item, stale: false };
    }
  } catch (_) {}
  return mem && Date.now() - mem.at < INTRA_STALE_MS ? { item: mem.item, stale: true } : null;
}
function intraCachePut(ctx, e, item) {
  INTRA_MEM.set(`${e.ex}:${e.code}`, { at: Date.now(), item });
  try {
    const resp = new Response(JSON.stringify(item), { headers: {
      "Content-Type": "application/json", "Cache-Control": "s-maxage=40" } });
    const put = caches.default.put(intraCacheKey(e), resp);
    if (ctx?.waitUntil) ctx.waitUntil(put.catch(() => {})); else put.catch(() => {});
  } catch (_) {}
}
async function intraday(entries, ctx, opts = {}) {
  /* entries: {ex:"tse"|"otc", code}. MIS covers 上市 (tse_) and 上櫃
     (otc_); index codes t00 (加權) / o00 (櫃買). */
  const num = (o, k) => { const v = parseFloat(String(o?.[k] ?? "").replace(/,/g, ""));
    return Number.isFinite(v) ? v : null; };
  const first = v => { const n = parseFloat(String(v ?? "").split("_")[0]);
    return Number.isFinite(n) ? n : null; };
  // dedupe, preserve order
  const seen = new Set(), uniq = [];
  for (const e of entries) { const k = `${e.ex}:${e.code}`;
    if (!seen.has(k)) { seen.add(k); uniq.push(e); } }
  const byKey = new Map(), staleByKey = new Map(), misses = [];
  let cacheHits = 0;
  await Promise.all(uniq.map(async e => {
    const hit = opts.bypassCache ? null : await intraCacheGet(e);
    if (hit && !hit.stale) { byKey.set(`${e.ex}:${e.code}`, { ...hit.item, cached: true }); cacheHits++; }
    else { if (hit) staleByKey.set(`${e.ex}:${e.code}`, hit.item); misses.push(e); }
  }));
  const fetchChunk = async chunk => {
    const ex = chunk.map(e => `${e.ex}_${e.code}.tw`).join("|");
    const url = "https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch=" +
      encodeURIComponent(ex) + "&json=1&delay=0&_=" + Date.now();
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 35000);
    try {
      const r = await fetch(url, { signal: ctrl.signal, headers: {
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
        const item = { symbol: o.c, name: o.n, market: o.ex === "otc" ? "上櫃" : "上市",
          price, price_source: price == null ? null : src,
          change: price != null && prev ? price - prev : null,
          pct: price != null && prev ? (price - prev) / prev * 100 : null,
          open: num(o, "o"), high: num(o, "h"), low: num(o, "l"),
          prev_close: prev, volume_lots: num(o, "v"), time: o.t, date: o.d,
          cached_at: new Date().toISOString() };
        byKey.set(`${o.ex}:${o.c}`, item);
        if (price != null) intraCachePut(ctx, { ex: o.ex, code: o.c }, item);
      }
    } finally { clearTimeout(t); }
  };
  const chunks = [];
  for (let i = 0; i < misses.length; i += 8) chunks.push(misses.slice(i, i + 8));
  /* MIS throttles 3+ simultaneous requests: cap at 2 concurrent chunks.
     A failed chunk retries once split in half (4+4) before giving up. */
  let failedChunks = 0;
  const queue = chunks.slice();
  const runChunk = async chunk => {
    try { await fetchChunk(chunk); }
    catch (_) {
      if (chunk.length > 1) {
        const mid = Math.ceil(chunk.length / 2);
        for (const half of [chunk.slice(0, mid), chunk.slice(mid)]) {
          try { await fetchChunk(half); } catch (_) { failedChunks++; }
        }
      } else failedChunks++;
    }
  };
  const poolWorker = async () => { while (queue.length) await runChunk(queue.shift()); };
  await Promise.all([poolWorker(), poolWorker()]);
  // MIS failure/timeout: serve stale per-symbol cache rather than nothing
  let staleServed = 0;
  for (const e of misses) {
    const k = `${e.ex}:${e.code}`;
    if (!byKey.has(k) && staleByKey.has(k)) {
      byKey.set(k, { ...staleByKey.get(k), cached: true, stale: true }); staleServed++;
    }
  }
  const items = uniq.map(e => byKey.get(`${e.ex}:${e.code}`)).filter(Boolean);
  return { source: "TWSE MIS (mis.twse.com.tw)",
    note: "公開資訊約有數十秒至1分鐘延遲，非零延遲即時行情",
    fetched_at: new Date().toISOString(), cache_seconds: 40,
    requested: uniq.length, cache_hits: cacheHits, stale_served: staleServed,
    mis_chunks: chunks.length, mis_failed_chunks: failedChunks, items };
}

/* Stock history (K-line bars) — OTC detail previously relied on public
   CORS proxies for TPEx and failed in the browser (3680 查無足夠歷史資料),
   while TPEx itself answers fine server-side. Worker fetches TPEx
   tradingStock month by month (13 months), TWSE STOCK_DAY for listed,
   and falls back to Yahoo chart (.TWO for OTC / .TW for listed).
   Bars: {date:"YYYY-MM-DD",vol(lots),open,high,low,close}, ascending. */
const HIST_MEM=new Map(); // "otc:3680:20261222" -> {at,data}
function taipeiYmd(){return new Date(Date.now()+8*3600e3).toISOString().slice(0,10).replace(/-/g,"");}
function histNum(v){const n=parseFloat(String(v??"").replace(/,/g,""));return Number.isFinite(n)?n:null;}
async function fetchJsonT(url,ms,headers={}){
  const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),ms);
  try{const r=await fetch(url,{signal:ctrl.signal,headers:{"User-Agent":"Mozilla/5.0 (compatible; taiwan-stock-decision/1.0)",...headers}});
    if(!r.ok)throw new Error("HTTP "+r.status);return await r.json();}
  finally{clearTimeout(t);}
}
function monthStarts(n){const now=new Date(Date.now()+8*3600e3);const out=[];
  for(let i=n-1;i>=0;i--){const d=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-i,1));
    out.push({y:d.getUTCFullYear(),m:d.getUTCMonth()+1});}return out;}
async function pool(items,limit,fn){const out=new Array(items.length);let idx=0;
  const work=async()=>{while(idx<items.length){const i=idx++;out[i]=await fn(items[i]).catch(()=>null);}};
  await Promise.all(Array.from({length:Math.min(limit,items.length)},work));return out;}
function rocBar(r,volDiv){const p=String(r?.[0]||"").split("/");if(p.length!==3)return null;
  const b={date:(+p[0]+1911)+"-"+p[1].padStart(2,"0")+"-"+p[2].padStart(2,"0"),
    vol:(histNum(r[1])??0)/volDiv,open:histNum(r[3]),high:histNum(r[4]),low:histNum(r[5]),close:histNum(r[6])};
  return b.close!=null?b:null;}
function cleanBars(bars){const seen=new Map();
  for(const b of bars||[])if(b&&b.close!=null)seen.set(b.date,b);
  return [...seen.values()].sort((a,b)=>a.date<b.date?-1:1);}
async function tpexHistory(code){
  const months=monthStarts(13);
  const res=await pool(months,4,async({y,m})=>{
    const ds=`${y}/${String(m).padStart(2,"0")}/01`;
    const d=await fetchJsonT("https://www.tpex.org.tw/www/zh-tw/afterTrading/tradingStock?code="+
      encodeURIComponent(code)+"&date="+ds+"&id=&response=json",15000);
    return (d?.tables?.[0]?.data||[]).map(r=>rocBar(r,1));});
  return cleanBars(res.flat());
}
async function twseHistory(code){
  const months=monthStarts(13);
  const res=await pool(months,4,async({y,m})=>{
    const ds=`${y}${String(m).padStart(2,"0")}01`;
    const d=await fetchJsonT("https://www.twse.com.tw/rwd/zh/afterTrading/STOCK_DAY?date="+ds+
      "&stockNo="+encodeURIComponent(code)+"&response=json",15000);
    return d?.stat==="OK"?(d.data||[]).map(r=>rocBar(r,1000)):[];});
  return cleanBars(res.flat());
}
async function yahooHistory(code,suffix){
  const sym=code+suffix;
  const d=await fetchJsonT("https://query1.finance.yahoo.com/v8/finance/chart/"+
    encodeURIComponent(sym)+"?range=13mo&interval=1d",15000);
  const r=d?.chart?.result?.[0];if(!r?.timestamp)return[];
  const q=r.indicators?.quote?.[0]||{};const bars=[];
  r.timestamp.forEach((ts,i)=>{const close=q.close?.[i];if(close==null)return;
    bars.push({date:new Date((ts+8*3600)*1000).toISOString().slice(0,10),
      vol:(q.volume?.[i]||0)/1000,open:q.open?.[i]??close,high:q.high?.[i]??close,
      low:q.low?.[i]??close,close});});
  return cleanBars(bars);
}
async function stockHistory(code,market,ctx){
  const key=`${market}:${code}:${taipeiYmd()}`;
  const mem=HIST_MEM.get(key);
  if(mem&&Date.now()-mem.at<1800e3)return{...mem.data,cached:true};
  try{const hit=await caches.default.match(`https://history-cache.local/${key}`);
    if(hit){const data=await hit.json();HIST_MEM.set(key,{at:Date.now(),data});
      return{...data,cached:true};}}catch(_){}
  /* OTC: Yahoo .TWO first — TPEx tradingStock measured 24-26s for 13
     months (single month can time out at 30s) and lags a day, while
     Yahoo answered in <1s incl. today and matched TPEx closes
     (3680 12/21 377.50 both). TPEx official stays as fallback.
     Source is returned and labelled in the UI either way. */
  const tries=market==="otc"
    ?[["Yahoo Finance .TWO",()=>yahooHistory(code,".TWO")],["TPEx 櫃買 tradingStock",()=>tpexHistory(code)]]
    :market==="tse"
    ?[["TWSE 證交所 STOCK_DAY",()=>twseHistory(code)],["Yahoo Finance .TW",()=>yahooHistory(code,".TW")]]
    :[["Yahoo Finance .TWO",()=>yahooHistory(code,".TWO")],["TWSE 證交所 STOCK_DAY",()=>twseHistory(code)],
      ["TPEx 櫃買 tradingStock",()=>tpexHistory(code)],["Yahoo Finance .TW",()=>yahooHistory(code,".TW")]];
  let best=null;const attempts=[];
  for(const[source,fn]of tries){
    let bars=[];try{bars=await fn();}catch(e){attempts.push(source+": "+String(e).slice(0,80));continue;}
    attempts.push(source+": "+bars.length+" bars");
    if(!best||bars.length>best.bars.length)best={source,bars};
    if(bars.length>=60)break;
  }
  const data={code,market:market==="auto"?(best&&/TPEx|TWO/.test(best.source)?"otc":"tse"):market,
    source:best?.source||null,count:best?.bars.length||0,bars:best?.bars||[],
    attempts,fetched_at:new Date().toISOString()};
  if(data.count>=20){HIST_MEM.set(key,{at:Date.now(),data});
    try{const put=caches.default.put(`https://history-cache.local/${key}`,
      new Response(JSON.stringify(data),{headers:{"Content-Type":"application/json","Cache-Control":"s-maxage=1800"}}));
      if(ctx?.waitUntil)ctx.waitUntil(put.catch(()=>{}));else put.catch(()=>{});}catch(_){}}
  return data;
}


export default {
  async fetch(req, env, ctx) {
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
      if (u.pathname === "/api/intraday" || u.pathname === "/api/live") {
        /* /api/live: alternative route — direct MIS via Worker (same per-symbol cache;
           measured bypass-cache MIS 36s, cache is the fast path). Frontend retries here when the
           primary /api/intraday fetch stalls in the browser. */
        /* symbols=2330,otc:3680,tse:t00 — plain code = 上市 (back-compat) */
        const entries = (u.searchParams.get("symbols") || "").split(",")
          .map(s => s.trim()).map(s => {
            const m = s.match(/^(tse|otc):([0-9A-Za-z]{3,6})$/);
            if (m) return { ex: m[1], code: m[2] };
            return /^[0-9A-Za-z]{4,6}$/.test(s) ? { ex: "tse", code: s } : null;
          }).filter(Boolean).slice(0, 120);
        if (!entries.length) return json(req, { error: "symbols required, e.g. ?symbols=2330,otc:3680,tse:t00" }, 400);
        return json(req, await intraday(entries, ctx, {}));
      }
      if (u.pathname === "/api/history") {
        const code=(u.searchParams.get("code")||"").trim();
        const market=(u.searchParams.get("market")||"auto").trim();
        if(!/^[0-9A-Za-z]{4,6}$/.test(code)||!["otc","tse","auto"].includes(market))
          return json(req,{error:"code and market=otc|tse|auto required, e.g. ?code=3680&market=otc"},400);
        const data=await stockHistory(code,market,ctx);
        const since=(u.searchParams.get("since")||"").trim();
        if(/^\d{4}-\d{2}-\d{2}$/.test(since)&&data.bars){
          const bars=data.bars.filter(b=>b.date>=since);
          return json(req,{...data,since,bars,count:bars.length,
            total:data.count,last_date:data.bars[data.bars.length-1]?.date||null},
            data.count>=20?200:404);
        }
        return json(req,data,data.count>=20?200:404);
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
