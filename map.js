/* ===== 2026-12-22z35: Industry Map v2 (MapLibre GL v5 + 3D Terrain / Globe + Animated Arcs) =====
   Inspired by racolab.net/tw50. Uses only free, keyless open-source resources:
   - MapLibre GL JS v5 (jsDelivr)
   - OpenFreeMap vector tiles + glyphs
   - AWS/Mapzen Terrarium DEM 3D terrain tiles
   Automatically falls back to legacy Leaflet/SVG map if WebGL or CDN fails. */
(function () {
  "use strict";

  const MAPLIBRE_CSS = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.23.0/dist/maplibre-gl.css";
  const MAPLIBRE_JS = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.23.0/dist/maplibre-gl.js";
  const OFM_PLANET = "https://tiles.openfreemap.org/planet";
  const OFM_GLYPHS = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
  const TERRARIUM_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

  const TAIWAN_CENTER = [120.98, 23.72];
  const TAIWAN_ZOOM = 6.95;
  const TAIWAN_PITCH = 32;
  const TAIWAN_BEARING = -8;
  const GLOBE_CENTER = [126, 28];
  const GLOBE_ZOOM = 1.6;

  const MACROS = [
    { key: "all", label: "全部", color: "#94a3b8" },
    { key: "semi", label: "半導體", color: "#35e3ff" },
    { key: "ai", label: "AI・電子", color: "#4be3a2" },
    { key: "fin", label: "金融", color: "#b494ff" },
    { key: "trad", label: "傳產・其他", color: "#ffb547" }
  ];
  const MACRO_MAP = Object.fromEntries(MACROS.map(m => [m.key, m]));
  const AI_INDUSTRIES = new Set([
    "電腦週邊", "電子零組件", "通信網路", "光電",
    "其他電子", "電子通路", "資訊服務", "數位雲端"
  ]);

  /* District-level refinements ([lat, lng]) so major tech hubs separate cleanly */
  const DISTRICT_LL = {
    "東區": [24.781, 121.006],
    "寶山": [24.765, 121.012],
    "竹北": [24.835, 121.014],
    "內湖": [25.076, 121.576],
    "南港": [25.055, 121.608],
    "信義": [25.033, 121.564],
    "大安": [25.026, 121.543],
    "中山": [25.063, 121.527],
    "松山": [25.052, 121.558],
    "北投": [25.132, 121.498],
    "土城": [24.972, 121.444],
    "汐止": [25.065, 121.648],
    "中和": [24.999, 121.493],
    "新店": [24.973, 121.542],
    "板橋": [25.011, 121.463],
    "龜山": [25.038, 121.372],
    "林口": [25.077, 121.388],
    "蘆竹": [25.055, 121.295],
    "中壢": [24.965, 121.225],
    "平鎮": [24.938, 121.209],
    "楠梓": [22.722, 120.305],
    "前鎮": [22.596, 120.312],
    "小港": [22.565, 120.348],
    "新市": [23.095, 120.285],
    "善化": [23.112, 120.292],
    "永康": [23.026, 120.256]
  };

  /* Supply-chain stage heuristics for the 3-column matrix (never fabricates named links) */
  const STAGE_MAP = {
    "2330": 1, "2303": 1, "2454": 0, "3034": 0, "2379": 0, "2408": 1, "3711": 2,
    "2317": 2, "2382": 2, "3231": 2, "6669": 2, "2376": 2, "2357": 2, "2353": 2,
    "2356": 2, "4938": 2, "3706": 2, "2308": 1, "2327": 0, "3037": 1, "8046": 1,
    "3189": 1, "3008": 1, "2409": 1, "3481": 1, "2345": 1, "6285": 1, "2412": 2,
    "1301": 0, "1303": 1, "6505": 0, "1101": 0, "2002": 0, "2603": 2, "2609": 2,
    "2615": 2, "2618": 2, "1216": 1, "2912": 2, "2207": 2, "9910": 1, "9921": 1,
    "1476": 1, "2395": 1, "2881": 1, "2882": 1, "2891": 1, "2884": 1
  };
  const GENERIC_STAGES = {
    "半導體": ["IP／IC 設計・材料", "晶圓製造・光罩", "封測・系統應用"],
    "電腦週邊": ["晶片・散熱・機構", "主機板・零組件", "AI 伺服器／品牌整機"],
    "電子零組件": ["銅箔・樹脂・粉末", "PCB・載板・被動元件", "電源・系統組裝"],
    "通信網路": ["網通晶片・光元件", "交換器・基地台設備", "電信商・雲端資料中心"],
    "光電": ["玻璃基板・偏光板", "面板・光學鏡頭模組", "終端顯示・手機品牌"],
    "金融保險": ["資金來源・保費", "銀行／壽險／證券平台", "企業放款・個人財管"],
    "航運": ["造船・燃油供應", "船隊・航班營運", "進出口貨主・旅客"],
    "塑膠": ["原油・乙烯原料", "塑化中間體製造", "加工廠・終端製品"],
    "鋼鐵": ["鐵礦砂・廢鋼", "煉鋼・軋延鋼材", "營建・汽車・機械"]
  };

  let E = null;
  let ml = null;
  let loadPromise = null;
  let map = null;
  let styleReady = false;
  let isDarkCache = null;
  let themeObserver = null;
  let resizeTimer = null;
  let rafId = null;
  let animStart = 0;

  const state = {
    failed: false,
    macro: "all",
    kw: "",
    sel: null,
    tab: "chain",
    mode: "taiwan", // "taiwan" | "globe"
    terrain: true,
    kbdOpen: false,
    dataDate: "",
    dataKey: ""
  };

  const REGION_META = {
    tw: { label: "台灣", ll: [120.98, 23.72] },
    us: { label: "美國", ll: [-98, 39] },
    jp: { label: "日本", ll: [138.25, 36.2] },
    nl: { label: "荷蘭", ll: [5.1, 52.1] },
    kr: { label: "韓國", ll: [127.9, 36.5] },
    cn: { label: "中國", ll: [112, 32] },
    hk: { label: "香港", ll: [114.17, 22.32] },
    de: { label: "德國", ll: [10.45, 51.16] },
    uk: { label: "英國", ll: [-2.5, 54.0] },
    eu: { label: "歐洲", ll: [10.0, 50.0] },
    fr: { label: "法國", ll: [2.5, 46.6] },
    ch: { label: "瑞士", ll: [8.23, 46.82] },
    fi: { label: "芬蘭", ll: [25.7, 61.9] },
    se: { label: "瑞典", ll: [18.6, 60.1] },
    sg: { label: "新加坡", ll: [103.82, 1.35] },
    au: { label: "澳洲", ll: [134, -25] },
    ca: { label: "加拿大", ll: [-106, 56] },
    il: { label: "以色列", ll: [34.85, 31.05] },
    in: { label: "印度", ll: [78.96, 20.59] },
    my: { label: "馬來西亞", ll: [101.98, 4.21] },
    th: { label: "泰國", ll: [100.99, 15.87] },
    vn: { label: "越南", ll: [108.28, 14.06] },
    be: { label: "比利時", ll: [4.47, 50.5] },
    it: { label: "義大利", ll: [12.57, 41.87] },
    no: { label: "挪威", ll: [8.47, 60.47] },
    ie: { label: "愛爾蘭", ll: [-8.24, 53.41] },
    at: { label: "奧地利", ll: [14.55, 47.52] },
    mx: { label: "墨西哥", ll: [-102.55, 23.63] },
    br: { label: "巴西", ll: [-51.93, -14.24] }
  };
  let scData = null, scPromise = null;
  let extraCoords = new Map();

  function loadSupplyChain() {
    if (scData) return Promise.resolve(scData);
    if (scPromise) return scPromise;
    scPromise = fetch("data/supply_chain.json")
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (d && d.companies) {
          scData = d;
          buildGraph();
          updateOverlayState();
          renderPanel();
          refreshMapSources();
        }
        return scData;
      })
      .catch(() => null);
    return scPromise;
  }

  function resolvePartnerCoord(code) {
    if (!code) return null;
    if (graph.coords.has(code)) return graph.coords.get(code);
    if (extraCoords.has(code)) return extraCoords.get(code);
    const h = window.hqOf ? window.hqOf(code) : null;
    if (!h || !h[0] || h[0] === "其他") return null;
    const city = h[0], district = h[1] || "";
    const distKey = district ? Object.keys(DISTRICT_LL).find(k => district.includes(k)) : "";
    const base = (distKey && DISTRICT_LL[distKey]) || (E.CITY_LL && E.CITY_LL[city]);
    if (!base) return null;
    let hash = 0;
    for (let i = 0; i < code.length; i++) hash = ((hash << 5) - hash + code.charCodeAt(i)) | 0;
    const ang = (Math.abs(hash) % 360) * Math.PI / 180;
    const r = 0.012 + (Math.abs(hash >> 3) % 100) / 100 * 0.025;
    const ll = [base[1] + Math.cos(ang) * r * 1.18, base[0] + Math.sin(ang) * r];
    extraCoords.set(code, ll);
    return ll;
  }

  function regionLabel(reg) {
    if (!reg) return "";
    const k = String(reg).toLowerCase();
    return (REGION_META[k] && REGION_META[k].label) || reg;
  }

  function regionCoord(reg) {
    if (!reg) return null;
    const k = String(reg).toLowerCase();
    if (REGION_META[k]) return REGION_META[k].ll;
    if (E && E.REGION_LL && E.REGION_LL[reg]) return [E.REGION_LL[reg][1], E.REGION_LL[reg][0]];
    return null;
  }

  let graph = {
    all: [],
    byCode: new Map(),
    byName: new Map(),
    edgesByCode: new Map(),
    coords: new Map(),
    mcapByCode: new Map(),
    totalMcap: 0,
    maxMcap: 0
  };
  let activeArcs = []; // precomputed coords for pulse animation
  let hoveredCode = null;

  const reducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDarkTheme = () => document.documentElement.dataset.theme === "dark";
  const q = sel => document.querySelector(sel);
  const esc = s => (E && E.esc2 ? E.esc2(s) : String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])));
  const macroKeyOf = c => c.industry === "半導體" ? "semi" : AI_INDUSTRIES.has(c.industry) ? "ai" : c.industry === "金融保險" ? "fin" : "trad";
  const macroColorOf = c => MACRO_MAP[macroKeyOf(c)].color;

  function fmtMcap(v) {
    if (!v || !isFinite(v)) return "—";
    if (v >= 1e12) return (v / 1e12).toFixed(v >= 1e13 ? 1 : 2) + " 兆";
    return Math.round(v / 1e8).toLocaleString("zh-TW") + " 億";
  }

  function hasWebGL() {
    try {
      const c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (_) {
      return false;
    }
  }

  function fallbackToLegacy() {
    if (state.failed) return;
    state.failed = true;
    window.__MAP_V2.failed = true;
    stopAnim();
    const v2 = q("#mapV2");
    if (v2) v2.hidden = true;
    const lg = q("#mapLegacy");
    if (lg) lg.hidden = false;
    document.body.classList.remove("map-wide");
    if (E && E.renderMapLegacy) E.renderMapLegacy();
  }

  function loadMapLibre() {
    if (window.maplibregl) return Promise.resolve(window.maplibregl);
    if (loadPromise) return loadPromise;
    loadPromise = new Promise(resolve => {
      if (!hasWebGL()) { resolve(null); return; }
      if (!document.querySelector('link[data-ml-css]')) {
        const css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = MAPLIBRE_CSS;
        css.dataset.mlCss = "1";
        document.head.appendChild(css);
      }
      const js = document.createElement("script");
      js.src = MAPLIBRE_JS;
      js.async = true;
      let done = false;
      const finish = v => { if (!done) { done = true; resolve(v); } };
      js.onload = () => finish(window.maplibregl || null);
      js.onerror = () => finish(null);
      document.head.appendChild(js);
      setTimeout(() => finish(window.maplibregl || null), 10000);
    });
    return loadPromise;
  }

  /* ---------- Graph & Coordinates ---------- */
  function unwrapLng(fromLng, toLng) {
    let d = toLng - fromLng;
    while (d > 180) toLng -= 360, d -= 360;
    while (d < -180) toLng += 360, d += 360;
    return toLng;
  }

  function computeCoords(all) {
    const coords = new Map();
    const bucketSeq = new Map();
    all.forEach(c => {
      if (!c.city || c.city === "其他") return;
      const distKey = c.district ? Object.keys(DISTRICT_LL).find(k => c.district.includes(k)) : "";
      const base = (distKey && DISTRICT_LL[distKey]) || (E.CITY_LL && E.CITY_LL[c.city]) || [23.8, 120.9];
      const bKey = distKey ? c.city + "-" + distKey : c.city;
      const n = bucketSeq.get(bKey) || 0;
      bucketSeq.set(bKey, n + 1);
      const ang = n * 2.3999632;
      const r = n === 0 ? 0 : Math.min(0.028, 0.009 + 0.0065 * Math.sqrt(n));
      const lat = base[0] + Math.sin(ang) * r;
      const lng = base[1] + Math.cos(ang) * r * 1.18;
      coords.set(c.code, [lng, lat]); // MapLibre order: [lng, lat]
    });
    return coords;
  }

  function buildGraph() {
    if (!E || !window.M || !M.date) return false;
    const all = E.mapCompanies();
    const byCode = new Map();
    const byName = new Map();
    const mcapByCode = new Map();
    let totalMcap = 0, maxMcap = 0;

    all.forEach(c => {
      byCode.set(c.code, c);
      byName.set(c.name, c);
      const px = c.s ? (window.intraOf && intraOf(c.code) ? intraOf(c.code).price : c.s.close) : NaN;
      const mc = (E.mcapOf && isFinite(px) ? E.mcapOf(c.code, px) : 0) || (c.s ? c.s.amount * 30 : 0) || 0;
      mcapByCode.set(c.code, mc);
      totalMcap += mc;
      if (mc > maxMcap) maxMcap = mc;
    });

    const sorted = all.slice().sort((a, b) => (mcapByCode.get(b.code) || 0) - (mcapByCode.get(a.code) || 0));
    sorted.forEach((c, i) => { c._rank = i + 1; });

    const coords = computeCoords(sorted);
    graph.coords = coords;
    const edgesByCode = new Map();

    const ensureEdgeSet = code => {
      if (!edgesByCode.has(code)) edgesByCode.set(code, { up: [], down: [], rel: [], upSeen: new Set(), downSeen: new Set(), relSeen: new Set() });
      return edgesByCode.get(code);
    };
    const pushEdge = (code, dir, name, region, reverse, explicitCode) => {
      const bucket = ensureEdgeSet(code);
      const seen = dir === "up" ? bucket.upSeen : dir === "down" ? bucket.downSeen : bucket.relSeen;
      if (!name || seen.has(name)) return;
      seen.add(name);
      const match = explicitCode ? byCode.get(explicitCode) : byName.get(name);
      const pcode = explicitCode || (match ? match.code : "");
      if (pcode && pcode === code) return;
      const domLL = pcode ? resolvePartnerCoord(pcode) : null;
      const edge = {
        name,
        region: region || (pcode ? "tw" : ""),
        code: pcode || null,
        domestic: !!domLL,
        reverse: !!reverse,
        generic: false
      };
      if (dir === "up") bucket.up.push(edge);
      else if (dir === "down") bucket.down.push(edge);
      else bucket.rel.push(edge);
    };

    if (scData && scData.companies) {
      sorted.forEach(c => {
        ensureEdgeSet(c.code);
        const rec = scData.companies[c.code];
        if (!rec) return;
        (rec.u || []).forEach(arr => pushEdge(c.code, "up", arr[0], arr[1], false, arr[2] || ""));
        (rec.d || []).forEach(arr => pushEdge(c.code, "down", arr[0], arr[1], false, arr[2] || ""));
        (rec.p || []).forEach(arr => pushEdge(c.code, "rel", arr[0], arr[1], false, arr[2] || ""));
      });
    } else {
      /* Fallback: forward explicit curated edges + automatic reverse domestic links */
      sorted.forEach(c => {
        ensureEdgeSet(c.code);
        (c.sup || []).forEach(([n, reg]) => {
          pushEdge(c.code, "up", n, reg, false, "");
          const m = byName.get(n);
          if (m) pushEdge(m.code, "down", c.name, "tw", true, c.code);
        });
        (c.cus || []).forEach(([n, reg]) => {
          pushEdge(c.code, "down", n, reg, false, "");
          const m = byName.get(n);
          if (m) pushEdge(m.code, "up", c.name, "tw", true, c.code);
        });
      });
    }

    graph = { all: sorted, byCode, byName, edgesByCode, coords, mcapByCode, totalMcap, maxMcap };
    state.dataDate = M.date;
    state.dataKey = M.date + "|" + (window.FIN && FIN.loaded ? (FIN.version || 1) : 0) + "|" + (scData ? scData.release_id || "sc" : "cur");
    return true;
  }

  function filteredList() {
    const kw = state.kw.trim().toLowerCase();
    return graph.all.filter(c => {
      if (state.macro !== "all" && macroKeyOf(c) !== state.macro) return false;
      if (!kw) return true;
      if (E.mapMatch(c, kw)) return true;
      const ed = graph.edgesByCode.get(c.code);
      if (ed && (ed.up.some(x => x.name.toLowerCase().includes(kw)) || ed.down.some(x => x.name.toLowerCase().includes(kw)))) return true;
      return false;
    });
  }

  function connectedSet(code) {
    const s = new Set();
    if (!code) return s;
    const ed = graph.edgesByCode.get(code);
    if (!ed) return s;
    ed.up.forEach(e => { if (e.code) s.add(e.code); });
    ed.down.forEach(e => { if (e.code) s.add(e.code); });
    (ed.rel || []).forEach(e => { if (e.code) s.add(e.code); });
    return s;
  }

  function makeArcCoords(from, to, bendSign, steps = 32) {
    const x1 = from[0], y1 = from[1];
    const x2 = unwrapLng(x1, to[0]), y2 = to[1];
    const dx = x2 - x1, dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 0.001;
    const curve = Math.min(0.28 * dist, dist > 15 ? 16 : 0.45);
    const nx = -dy / dist, ny = dx / dist;
    const cx = (x1 + x2) / 2 + nx * curve * bendSign;
    const cy = (y1 + y2) / 2 + ny * curve * bendSign;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      pts.push([
        u * u * x1 + 2 * u * t * cx + t * t * x2,
        u * u * y1 + 2 * u * t * cy + t * t * y2
      ]);
    }
    return pts;
  }

  function sampleArc(pts, t) {
    const f = t * (pts.length - 1);
    const i = Math.min(pts.length - 2, Math.max(0, Math.floor(f)));
    const frac = f - i;
    const a = pts[i], b = pts[i + 1];
    return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
  }

  function buildGeoData() {
    const list = filteredList();
    const sel = state.sel ? graph.byCode.get(state.sel) : null;
    const conn = sel ? connectedSet(sel.code) : new Set();
    const listSet = new Set(list.map(c => c.code));

    /* Nodes: show filtered list, plus selected & its domestic connected nodes even if filtered out */
    const nodeCodes = new Set(listSet);
    if (sel) {
      nodeCodes.add(sel.code);
      conn.forEach(cd => nodeCodes.add(cd));
    }

    const nodeFeatures = [];
    nodeCodes.forEach(code => {
      const c = graph.byCode.get(code);
      const ll = graph.coords.get(code);
      if (!c || !ll) return;
      const isSel = sel && sel.code === code;
      const isConn = sel && conn.has(code);
      const dim = sel && !isSel && !isConn ? 1 : 0;
      const rank = c._rank || 99;
      const radius = isSel ? 9.5 : rank <= 3 ? 8 : rank <= 12 ? 6.8 : rank <= 35 ? 5.6 : 4.7;
      nodeFeatures.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: ll },
        properties: {
          code: c.code,
          name: c.name,
          industry: c.industry,
          macro: macroKeyOf(c),
          color: isSel ? "#ffd23f" : macroColorOf(c),
          radius,
          rank,
          isSel: isSel ? 1 : 0,
          isConn: isConn ? 1 : 0,
          dim
        }
      });
    });

    const arcFeatures = [];
    const endFeatures = [];
    const offListNodes = new Set();
    activeArcs = [];

    if (sel) {
      const selLL = graph.coords.get(sel.code);
      const ed = graph.edgesByCode.get(sel.code) || { up: [], down: [], rel: [] };
      const hasNamed = ed.up.length > 0 || ed.down.length > 0 || (ed.rel && ed.rel.length > 0);
      const arcPool = [];

      if (selLL) {
        const regSeen = new Set();
        const addEdgeArc = (edge, dir, idx) => {
          let targetLL = null;
          let isOverseas = false;
          if (edge.domestic && edge.code) {
            targetLL = resolvePartnerCoord(edge.code);
            if (targetLL && !nodeCodes.has(edge.code) && !offListNodes.has(edge.code)) {
              offListNodes.add(edge.code);
              const arcCol = dir === "up" ? "#35e3ff" : dir === "down" ? "#ff7a59" : "#b494ff";
              nodeFeatures.push({
                type: "Feature",
                geometry: { type: "Point", coordinates: targetLL },
                properties: {
                  code: edge.code,
                  name: edge.name,
                  industry: "",
                  macro: "sat",
                  color: arcCol,
                  radius: 4.1,
                  rank: 999,
                  isSel: 0,
                  isConn: 1,
                  dim: 0
                }
              });
            }
          } else if (edge.region && edge.region !== "tw") {
            const rkey = dir + "|" + String(edge.region).toLowerCase();
            if (regSeen.has(rkey)) return;
            regSeen.add(rkey);
            targetLL = regionCoord(edge.region);
            isOverseas = !!targetLL;
          } else if (edge.generic) {
            targetLL = dir === "up" ? [119.3, 24.3 + (idx % 2) * 0.4] : [122.7, 23.4 + (idx % 2) * 0.4];
            isOverseas = true;
          } else {
            return;
          }
          if (!targetLL) return;
          const from = dir === "up" ? targetLL : selLL;
          const to = dir === "up" ? selLL : targetLL;
          const dist = Math.hypot(unwrapLng(from[0], to[0]) - from[0], to[1] - from[1]);
          const bend = (idx % 2 === 0 ? 1 : -1) * (dist > 10 ? 0.75 : 1);
          const pts = makeArcCoords(from, to, bend, dist > 10 ? 44 : 28);
          const color = dir === "up" ? "#35e3ff" : dir === "down" ? "#ff7a59" : "#b494ff";

          arcFeatures.push({
            type: "Feature",
            geometry: { type: "LineString", coordinates: pts },
            properties: {
              dir,
              color,
              generic: edge.generic ? 1 : 0,
              overseas: isOverseas ? 1 : 0,
              label: edge.name
            }
          });
          arcPool.push({
            coords: pts,
            color,
            dir,
            phase: (idx * 0.27) % 1,
            speed: dist > 10 ? 0.16 : 0.28
          });
          if (isOverseas) {
            const endCoord = dir === "up" ? pts[0] : pts[pts.length - 1];
            const rl = regionLabel(edge.region);
            endFeatures.push({
              type: "Feature",
              geometry: { type: "Point", coordinates: endCoord },
              properties: {
                label: rl && !edge.generic ? `${edge.name}（${rl}）` : edge.name,
                color
              }
            });
          }
        };

        if (hasNamed) {
          ed.up.slice(0, 36).forEach((e, i) => addEdgeArc(e, "up", i));
          ed.down.slice(0, 36).forEach((e, i) => addEdgeArc(e, "down", i));
          (ed.rel || []).slice(0, 18).forEach((e, i) => addEdgeArc(e, "rel", i));
          // Ensure overseas region arcs still appear even when domestic > 36
          ed.up.slice(36).filter(e => !e.domestic && e.region && e.region !== "tw").forEach((e, i) => addEdgeArc(e, "up", 36 + i));
          ed.down.slice(36).filter(e => !e.domestic && e.region && e.region !== "tw").forEach((e, i) => addEdgeArc(e, "down", 36 + i));
        } else {
          const ch = E.chainOf(sel);
          addEdgeArc({ name: ch.up + "（上游通用）", generic: true }, "up", 0);
          addEdgeArc({ name: ch.down + "（下游通用）", generic: true }, "down", 1);
        }
        // Cap traveling pulse beads to 24 evenly sampled arcs for smooth 60fps
        const MAX_PULSES = 24;
        if (arcPool.length <= MAX_PULSES) {
          activeArcs = arcPool;
        } else {
          const step = arcPool.length / MAX_PULSES;
          for (let i = 0; i < MAX_PULSES; i++) activeArcs.push(arcPool[Math.floor(i * step)]);
        }
      }
    }

    return {
      nodes: { type: "FeatureCollection", features: nodeFeatures },
      arcs: { type: "FeatureCollection", features: arcFeatures },
      endpoints: { type: "FeatureCollection", features: endFeatures },
      pulses: { type: "FeatureCollection", features: [] }
    };
  }

  /* ---------- MapLibre Style ---------- */
  function buildMapStyle(dark) {
    const bg = dark ? "#050b14" : "#cfe0ee";
    const water = dark ? "#040d1a" : "#b9d4e8";
    const land = dark ? "#0a1c30" : "#f2f6fa";
    const park = dark ? "#0b2234" : "#e5efe9";
    const border = dark ? "#225577" : "#a8bfd1";
    const road = dark ? "#12324c" : "#d5e0ea";
    const labelColor = dark ? "#7fb2d4" : "#42586e";
    const labelHalo = dark ? "rgba(5,11,20,0.88)" : "rgba(255,255,255,0.9)";

    return {
      version: 8,
      glyphs: OFM_GLYPHS,
      sources: {
        openmaptiles: {
          type: "vector",
          url: OFM_PLANET
        },
        terrainDem: {
          type: "raster-dem",
          tiles: [TERRARIUM_URL],
          tileSize: 256,
          encoding: "terrarium",
          maxzoom: 15,
          attribution: "Terrain: Mapzen/AWS"
        }
      },
      layers: [
        { id: "bg", type: "background", paint: { "background-color": bg } },
        { id: "water", type: "fill", source: "openmaptiles", "source-layer": "water", paint: { "fill-color": water } },
        { id: "landcover", type: "fill", source: "openmaptiles", "source-layer": "landcover", paint: { "fill-color": land, "fill-opacity": 0.9 } },
        { id: "park", type: "fill", source: "openmaptiles", "source-layer": "park", paint: { "fill-color": park, "fill-opacity": 0.55 } },
        {
          id: "hillshade",
          type: "hillshade",
          source: "terrainDem",
          paint: {
            "hillshade-shadow-color": dark ? "#01050b" : "#8ea4b8",
            "hillshade-highlight-color": dark ? "#1e557c" : "#ffffff",
            "hillshade-accent-color": dark ? "#0f2e48" : "#cbd8e4",
            "hillshade-exaggeration": dark ? 0.62 : 0.36
          }
        },
        {
          id: "roads",
          type: "line",
          source: "openmaptiles",
          "source-layer": "transportation",
          minzoom: 7,
          filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary"]]],
          paint: {
            "line-color": road,
            "line-width": ["interpolate", ["linear"], ["zoom"], 7, 0.4, 12, 1.8],
            "line-opacity": dark ? 0.65 : 0.75
          }
        },
        {
          id: "boundary-country",
          type: "line",
          source: "openmaptiles",
          "source-layer": "boundary",
          filter: ["==", ["get", "admin_level"], 2],
          paint: { "line-color": border, "line-width": 1.1, "line-opacity": 0.85 }
        },
        {
          id: "boundary-sub",
          type: "line",
          source: "openmaptiles",
          "source-layer": "boundary",
          minzoom: 6,
          filter: ["==", ["get", "admin_level"], 4],
          paint: { "line-color": border, "line-width": 0.65, "line-dasharray": [3, 2], "line-opacity": 0.55 }
        },
        {
          id: "place-labels",
          type: "symbol",
          source: "openmaptiles",
          "source-layer": "place",
          minzoom: 2,
          filter: ["in", ["get", "class"], ["literal", ["country", "city"]]],
          layout: {
            "text-field": ["coalesce", ["get", "name:zh"], ["get", "name"]],
            "text-font": ["Noto Sans Regular"],
            "text-size": ["interpolate", ["linear"], ["zoom"], 2, 10, 6, 11.5, 10, 13],
            "text-padding": 6
          },
          paint: {
            "text-color": labelColor,
            "text-halo-color": labelHalo,
            "text-halo-width": 1.2,
            "text-opacity": ["interpolate", ["linear"], ["zoom"], 2, 0.55, 6, 0.72]
          }
        }
      ]
    };
  }

  function applyProjectionAndTerrain() {
    if (!map || !styleReady) return;
    const globe = state.mode === "globe";
    try {
      if (typeof map.setProjection === "function") {
        map.setProjection({ type: globe ? "globe" : "mercator" });
      }
    } catch (_) {}
    try {
      if (typeof map.setTerrain === "function") {
        if (!globe && state.terrain) map.setTerrain({ source: "terrainDem", exaggeration: 1.45 });
        else map.setTerrain(null);
      }
    } catch (_) {}
    try {
      if (typeof map.setSky === "function") {
        const dark = isDarkTheme();
        map.setSky(globe ? {
          "sky-color": dark ? "#030912" : "#9dc0df",
          "horizon-color": dark ? "#123b5e" : "#dbeaf7",
          "fog-color": dark ? "#050b14" : "#cfe0ee",
          "atmosphere-blend": dark ? 0.8 : 0.45
        } : undefined);
      }
    } catch (_) {}
  }

  function ensureDataLayers() {
    if (!map) return;
    const dark = isDarkTheme();
    const data = buildGeoData();

    if (!map.getSource("m2-arcs")) map.addSource("m2-arcs", { type: "geojson", data: data.arcs });
    else map.getSource("m2-arcs").setData(data.arcs);

    if (!map.getSource("m2-pulses")) map.addSource("m2-pulses", { type: "geojson", data: data.pulses });
    else map.getSource("m2-pulses").setData(data.pulses);

    if (!map.getSource("m2-endpoints")) map.addSource("m2-endpoints", { type: "geojson", data: data.endpoints });
    else map.getSource("m2-endpoints").setData(data.endpoints);

    if (!map.getSource("m2-nodes")) map.addSource("m2-nodes", { type: "geojson", data: data.nodes });
    else map.getSource("m2-nodes").setData(data.nodes);

    if (!map.getLayer("m2-arcs-glow")) {
      map.addLayer({
        id: "m2-arcs-glow",
        type: "line",
        source: "m2-arcs",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["get", "color"],
          "line-width": 6,
          "line-opacity": 0.24,
          "line-blur": 3
        }
      });
    }
    if (!map.getLayer("m2-arcs-line")) {
      map.addLayer({
        id: "m2-arcs-line",
        type: "line",
        source: "m2-arcs",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["get", "color"],
          "line-width": ["case", ["==", ["get", "generic"], 1], 1.6, 2.2],
          "line-opacity": 0.88
        }
      });
    }
    if (!map.getLayer("m2-pulses")) {
      map.addLayer({
        id: "m2-pulses",
        type: "circle",
        source: "m2-pulses",
        paint: {
          "circle-radius": 4,
          "circle-color": "#ffffff",
          "circle-stroke-width": 3,
          "circle-stroke-color": ["get", "color"],
          "circle-stroke-opacity": 0.85,
          "circle-opacity": 0.95
        }
      });
    }
    if (!map.getLayer("m2-endpoints-dot")) {
      map.addLayer({
        id: "m2-endpoints-dot",
        type: "circle",
        source: "m2-endpoints",
        paint: {
          "circle-radius": 4.2,
          "circle-color": ["get", "color"],
          "circle-stroke-color": dark ? "#050b14" : "#ffffff",
          "circle-stroke-width": 1.5
        }
      });
    }
    if (!map.getLayer("m2-endpoints-label")) {
      map.addLayer({
        id: "m2-endpoints-label",
        type: "symbol",
        source: "m2-endpoints",
        layout: {
          "text-field": ["get", "label"],
          "text-font": ["Noto Sans Regular"],
          "text-size": 11,
          "text-offset": [0, -1.1],
          "text-anchor": "bottom",
          "text-allow-overlap": true
        },
        paint: {
          "text-color": ["get", "color"],
          "text-halo-color": dark ? "rgba(5,11,20,0.92)" : "rgba(255,255,255,0.95)",
          "text-halo-width": 1.5
        }
      });
    }
    if (!map.getLayer("m2-nodes-pulse")) {
      map.addLayer({
        id: "m2-nodes-pulse",
        type: "circle",
        source: "m2-nodes",
        filter: ["==", ["get", "isSel"], 1],
        paint: {
          "circle-radius": 18,
          "circle-color": "rgba(255,210,63,0.12)",
          "circle-stroke-color": "#ffd23f",
          "circle-stroke-width": 2,
          "circle-stroke-opacity": 0.65,
          "circle-opacity": 0.55
        }
      });
    }
    if (!map.getLayer("m2-nodes-halo")) {
      map.addLayer({
        id: "m2-nodes-halo",
        type: "circle",
        source: "m2-nodes",
        filter: ["any", ["==", ["get", "isSel"], 1], ["==", ["get", "isConn"], 1]],
        paint: {
          "circle-radius": ["case", ["==", ["get", "isSel"], 1], 16, 10.5],
          "circle-color": ["get", "color"],
          "circle-opacity": ["case", ["==", ["get", "isSel"], 1], 0.28, 0.2],
          "circle-stroke-color": ["get", "color"],
          "circle-stroke-width": ["case", ["==", ["get", "isSel"], 1], 1.8, 0.8],
          "circle-stroke-opacity": 0.8
        }
      });
    }
    if (!map.getLayer("m2-nodes-dot")) {
      map.addLayer({
        id: "m2-nodes-dot",
        type: "circle",
        source: "m2-nodes",
        paint: {
          "circle-radius": ["get", "radius"],
          "circle-color": ["get", "color"],
          "circle-opacity": ["case", ["==", ["get", "dim"], 1], 0.2, 0.94],
          "circle-stroke-color": ["case", ["==", ["get", "isSel"], 1], "#fff7d1", dark ? "#050b14" : "#ffffff"],
          "circle-stroke-width": ["case", ["==", ["get", "isSel"], 1], 2.2, 1.3],
          "circle-stroke-opacity": ["case", ["==", ["get", "dim"], 1], 0.25, 0.95]
        }
      });
    }
    if (!map.getLayer("m2-nodes-core")) {
      map.addLayer({
        id: "m2-nodes-core",
        type: "circle",
        source: "m2-nodes",
        filter: ["==", ["get", "dim"], 0],
        paint: {
          "circle-radius": ["case", ["==", ["get", "isSel"], 1], 3, 2],
          "circle-color": "#ffffff",
          "circle-opacity": 0.95
        }
      });
    }
    if (!map.getLayer("m2-nodes-label")) {
      map.addLayer({
        id: "m2-nodes-label",
        type: "symbol",
        source: "m2-nodes",
        filter: ["all", ["==", ["get", "dim"], 0], ["==", ["get", "isSel"], 0]],
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["Noto Sans Regular"],
          "text-size": ["step", ["get", "rank"], 12, 9, 11],
          "text-offset": [0, 1.1],
          "text-anchor": "top",
          "text-padding": 3,
          "symbol-sort-key": ["get", "rank"],
          "text-allow-overlap": false
        },
        paint: {
          "text-color": dark ? "#e8f3ff" : "#0f1c2e",
          "text-halo-color": dark ? "rgba(5,11,20,0.92)" : "rgba(255,255,255,0.95)",
          "text-halo-width": 1.6
        }
      });
    }
    if (!map.getLayer("m2-nodes-label-sel")) {
      map.addLayer({
        id: "m2-nodes-label-sel",
        type: "symbol",
        source: "m2-nodes",
        filter: ["==", ["get", "isSel"], 1],
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["Noto Sans Regular"],
          "text-size": 14,
          "text-offset": [0, 1.25],
          "text-anchor": "top",
          "text-allow-overlap": true
        },
        paint: {
          "text-color": "#ffd23f",
          "text-halo-color": dark ? "rgba(5,11,20,0.95)" : "rgba(255,255,255,0.96)",
          "text-halo-width": 2
        }
      });
    }

    syncAnimState();
  }

  function refreshMapSources() {
    if (!map || !styleReady) return;
    ensureDataLayers();
  }

  /* ---------- Smooth Pulse & Flowing Light Beads ---------- */
  function stopAnim() {
    if (rafId != null) { cancelAnimationFrame(rafId); rafId = null; }
  }

  function canAnimate() {
    const tab = q("#tab-map");
    return !!(map && styleReady && state.sel && tab && tab.classList.contains("on") && !document.hidden && !reducedMotion());
  }

  function syncAnimState() {
    if (canAnimate()) {
      if (rafId == null) { animStart = performance.now(); rafId = requestAnimationFrame(tickAnim); }
    } else {
      stopAnim();
      if (map && styleReady && map.getSource("m2-pulses")) {
        map.getSource("m2-pulses").setData({ type: "FeatureCollection", features: [] });
      }
    }
  }

  function tickAnim(now) {
    if (!canAnimate()) { stopAnim(); return; }
    const elapsed = (now - animStart) / 1000;
    const s = (Math.sin(elapsed * 3.1) + 1) / 2;

    try {
      if (map.getLayer("m2-nodes-pulse")) {
        map.setPaintProperty("m2-nodes-pulse", "circle-radius", 14 + s * 13);
        map.setPaintProperty("m2-nodes-pulse", "circle-stroke-opacity", 0.72 * (1 - s * 0.7));
        map.setPaintProperty("m2-nodes-pulse", "circle-opacity", 0.35 * (1 - s * 0.75));
      }
      if (activeArcs.length && map.getSource("m2-pulses")) {
        const features = activeArcs.map(arc => {
          const t = (elapsed * arc.speed + arc.phase) % 1;
          return {
            type: "Feature",
            geometry: { type: "Point", coordinates: sampleArc(arc.coords, t) },
            properties: { color: arc.color }
          };
        });
        map.getSource("m2-pulses").setData({ type: "FeatureCollection", features });
      }
    } catch (_) {}
    rafId = requestAnimationFrame(tickAnim);
  }

  /* ---------- Map Interactions & Camera ---------- */
  function bindMapEvents() {
    const tip = q("#m2Tooltip");
    const onEnter = e => {
      if (!e.features || !e.features.length) return;
      const code = e.features[0].properties.code;
      const c = graph.byCode.get(code);
      if (!c) return;
      hoveredCode = code;
      map.getCanvas().style.cursor = "pointer";
      if (tip) {
        const it = window.intraOf && intraOf(c.code);
        const px = it ? it.price : (c.s ? c.s.close : NaN);
        const pc = it ? E.iPct(it, c.s ? c.s.pct : NaN) : (c.s ? c.s.pct : NaN);
        const mc = graph.mcapByCode.get(c.code);
        tip.innerHTML = `<div class="m2-tip-title"><span class="m2-dot" style="background:${macroColorOf(c)}"></span><b>${esc(c.name)}</b> <span class="mono muted">${c.code}</span></div>
          <div class="m2-tip-meta">${esc(c.industry)} · ${c.city && c.city !== "其他" ? esc(c.city + (c.district ? " " + c.district : "")) : "總部未建檔"}</div>
          <div class="m2-tip-meta mono">${isFinite(px) ? E.F(px, 2) : "—"} <span class="${E.CL(pc)}">${isFinite(pc) ? E.SF(pc, 2) + "%" : ""}</span>${mc ? ` · 市值 ${fmtMcap(mc)}` : ""}</div>`;
        tip.hidden = false;
      }
    };
    const onMove = e => {
      if (!tip || tip.hidden || !e.point) return;
      const stage = q(".m2-stage");
      const maxX = stage ? stage.clientWidth - 200 : 400;
      const x = Math.min(Math.max(10, e.point.x + 14), maxX);
      const y = Math.max(10, e.point.y - 12);
      tip.style.transform = `translate(${x}px, ${y}px)`;
    };
    const onLeave = () => {
      hoveredCode = null;
      if (map) map.getCanvas().style.cursor = "";
      if (tip) tip.hidden = true;
    };
    const onClick = e => {
      if (!e.features || !e.features.length) return;
      const code = e.features[0].properties.code;
      if (code) selectCode(code, { fromMap: true });
    };

    ["m2-nodes-dot", "m2-nodes-label", "m2-nodes-label-sel"].forEach(lyr => {
      map.on("mouseenter", lyr, onEnter);
      map.on("mousemove", lyr, onMove);
      map.on("mouseleave", lyr, onLeave);
      map.on("click", lyr, onClick);
    });
  }

  function flyHome(forceMode) {
    if (forceMode) state.mode = forceMode;
    applyProjectionAndTerrain();
    updateCamButtons();
    if (!map) return;
    if (state.mode === "globe") {
      map.flyTo({ center: GLOBE_CENTER, zoom: GLOBE_ZOOM, pitch: 0, bearing: 0, duration: 900 });
    } else {
      map.flyTo({ center: TAIWAN_CENTER, zoom: TAIWAN_ZOOM, pitch: state.terrain ? TAIWAN_PITCH : 0, bearing: TAIWAN_BEARING, duration: 850 });
    }
  }

  function selectCode(code, opts) {
    if (!graph.byCode.has(code)) return;
    state.sel = code;
    state.tab = "chain";
    refreshMapSources();
    renderPanel();
    updateOverlayState();

    const ll = graph.coords.get(code);
    if (map && ll) {
      if (state.mode === "globe") {
        map.flyTo({ center: [ll[0], ll[1]], zoom: Math.max(map.getZoom(), 2.2), pitch: 0, bearing: 0, duration: 900 });
      } else {
        const curZ = map.getZoom();
        map.flyTo({
          center: ll,
          zoom: opts && opts.zoomIn ? Math.max(curZ, 8.2) : Math.max(Math.min(curZ, 9.2), 7.2),
          pitch: state.terrain ? 36 : 0,
          duration: 850
        });
      }
    }
    if (window.innerWidth < 960 && (!opts || !opts.fromMap)) {
      const shell = q("#mapV2");
      if (shell) shell.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function clearSelection() {
    state.sel = null;
    refreshMapSources();
    renderPanel();
    updateOverlayState();
    flyHome("taiwan");
  }

  /* ---------- DOM Shell & Floating Controls ---------- */
  function mountShell() {
    const root = q("#mapV2");
    if (!root || root.dataset.mounted === "1") return;
    root.dataset.mounted = "1";
    root.hidden = false;
    const lg = q("#mapLegacy");
    if (lg) lg.hidden = true;

    root.innerHTML = `<div class="m2-shell">
      <div class="m2-stage" role="region" aria-label="3D 台股產業地圖">
        <div id="m2MapCanvas" class="m2-canvas"></div>
        <div class="m2-cats" id="m2Cats" role="group" aria-label="大類篩選"></div>
        <div class="m2-cam-btns" id="m2CamBtns">
          <button type="button" class="m2-glass-btn" id="m2BackAll" hidden>回到全部 <kbd>Esc</kbd></button>
          <button type="button" class="m2-glass-btn" id="m2GlobeBtn">看全球連線 <kbd>G</kbd></button>
          <button type="button" class="m2-glass-btn on" id="m2HomeBtn">台灣全景 <kbd>H</kbd></button>
          <button type="button" class="m2-glass-btn on" id="m2TerrainBtn" aria-pressed="true">3D 地形</button>
        </div>
        <div class="m2-legend">
          <span><i class="m2-line-sw up"></i>上游・供應商</span>
          <span><i class="m2-line-sw down"></i>下游・客戶</span>
          <span><i class="m2-line-sw rel"></i>子公司・合作</span>
          <span class="m2-legend-tip">放大看更多公司</span>
          <button type="button" class="m2-kbd-trig" id="m2KbdBtn" aria-label="鍵盤快捷鍵">快捷鍵 <kbd>?</kbd></button>
        </div>
        <div id="m2Tooltip" class="m2-tooltip" hidden></div>
      </div>
      <aside class="m2-panel" id="m2Panel" aria-label="公司與供應鏈情報面板"></aside>
    </div>
    <div id="m2KbdModal" class="m2-kbd-ov" hidden>
      <div class="m2-kbd-box" role="dialog" aria-modal="true" aria-label="產業地圖鍵盤快捷鍵">
        <div class="m2-kbd-head"><h3>鍵盤快捷鍵</h3><button type="button" class="btn" id="m2KbdClose">關閉</button></div>
        <div class="m2-kbd-grid">
          <div><kbd>/</kbd><span>聚焦搜尋框</span></div>
          <div><kbd>Esc</kbd><span>返回全部公司</span></div>
          <div><kbd>G</kbd><span>切換 3D 地球儀</span></div>
          <div><kbd>H</kbd><span>回到台灣全景</span></div>
          <div><kbd>0</kbd>–<kbd>4</kbd><span>大類快速篩選</span></div>
          <div><kbd>?</kbd><span>開啟/關閉說明</span></div>
        </div>
      </div>
    </div>`;

    q("#m2BackAll").onclick = clearSelection;
    q("#m2GlobeBtn").onclick = () => flyHome(state.mode === "globe" ? "taiwan" : "globe");
    q("#m2HomeBtn").onclick = () => flyHome("taiwan");
    q("#m2TerrainBtn").onclick = () => {
      state.terrain = !state.terrain;
      if (state.mode === "globe") state.mode = "taiwan";
      applyProjectionAndTerrain();
      updateCamButtons();
      if (map) map.easeTo({ pitch: state.terrain ? TAIWAN_PITCH : 0, duration: 500 });
    };
    q("#m2KbdBtn").onclick = () => toggleKbd(true);
    q("#m2KbdClose").onclick = () => toggleKbd(false);
    q("#m2KbdModal").onclick = e => { if (e.target === q("#m2KbdModal")) toggleKbd(false); };
  }

  function toggleKbd(open) {
    state.kbdOpen = open != null ? open : !state.kbdOpen;
    const m = q("#m2KbdModal");
    if (m) m.hidden = !state.kbdOpen;
  }

  function updateCamButtons() {
    const g = q("#m2GlobeBtn"), h = q("#m2HomeBtn"), t = q("#m2TerrainBtn"), b = q("#m2BackAll");
    if (g) g.classList.toggle("on", state.mode === "globe");
    if (h) h.classList.toggle("on", state.mode === "taiwan");
    if (t) {
      t.classList.toggle("on", state.terrain && state.mode === "taiwan");
      t.setAttribute("aria-pressed", state.terrain ? "true" : "false");
    }
    if (b) b.hidden = !state.sel;
  }

  function updateOverlayState() {
    const cats = q("#m2Cats");
    if (cats) {
      if (state.sel) {
        cats.hidden = true;
      } else {
        cats.hidden = false;
        const counts = { all: graph.all.length, semi: 0, ai: 0, fin: 0, trad: 0 };
        graph.all.forEach(c => { counts[macroKeyOf(c)]++; });
        cats.innerHTML = MACROS.map(m =>
          `<button type="button" class="m2-cat${state.macro === m.key ? " on" : ""}" data-m2-macro="${m.key}">` +
          (m.key !== "all" ? `<i class="m2-dot" style="background:${m.color}"></i>` : "") +
          `${m.label} <span class="mono">${counts[m.key]}</span></button>`
        ).join("");
        cats.querySelectorAll("[data-m2-macro]").forEach(btn => {
          btn.onclick = () => {
            state.macro = btn.dataset.m2Macro;
            updateOverlayState();
            refreshMapSources();
            renderPanel();
          };
        });
      }
    }
    updateCamButtons();
  }

  /* ---------- Right Intelligence Panel ---------- */
  function renderOverviewPanel(panel) {
    const list = filteredList();
    const tpeN = graph.all.filter(c => c.city === "台北" || c.city === "新北").length;
    const hczN = graph.all.filter(c => c.city === "新竹" || c.city === "新竹縣").length;
    const upN = graph.all.filter(c => c.s && c.s.pct > 0).length;
    const dnN = graph.all.filter(c => c.s && c.s.pct < 0).length;
    const top1 = graph.all[0];
    const topShare = top1 && graph.totalMcap > 0 ? ((graph.mcapByCode.get(top1.code) || 0) / graph.totalMcap * 100) : 0;

    const searchFocused = document.activeElement && document.activeElement.id === "m2Search";
    const selStart = searchFocused ? document.activeElement.selectionStart : null;

    panel.innerHTML = `
      <div class="m2-panel-head">
        <div class="m2-eyebrow">台股市值前 ${graph.all.length} 家 · ${E.mdOf(M.date)} 收盤</div>
        <h2 class="m2-title">台股產業地圖</h2>
        <div class="m2-kpis">
          <span>雙北 <b>${tpeN}</b> 家</span>
          <span>新竹 <b>${hczN}</b> 家</span>
          <span>上漲 <b class="up">${upN}</b> / 下跌 <b class="down">${dnN}</b></span>
          ${top1 ? `<span>${esc(top1.name)}占 <b>${topShare.toFixed(1)}%</b></span>` : ""}
        </div>
        <p class="m2-hint small muted">點地圖光點或下方名單，看上下游曲線連線與產業鏈位置。</p>
        <div class="m2-search-wrap">
          <input id="m2Search" type="search" value="${esc(state.kw)}" placeholder="搜尋公司、代號、產業或客戶（例：NVIDIA、ASML）" autocomplete="off">
          <kbd>/</kbd>
        </div>
      </div>
      <div class="m2-list-head"><span>排名</span><span>公司</span><span>今日</span><span>市值</span></div>
      <div class="m2-list" id="m2List">
        ${list.length ? list.map(c => {
          const it = window.intraOf && intraOf(c.code);
          const pc = it ? E.iPct(it, c.s ? c.s.pct : NaN) : (c.s ? c.s.pct : NaN);
          const mc = graph.mcapByCode.get(c.code) || 0;
          const pctW = graph.maxMcap > 0 ? Math.max(2, Math.round(mc / graph.maxMcap * 100)) : 0;
          const color = macroColorOf(c);
          return `<button type="button" class="m2-row" data-m2-code="${c.code}">
            <span class="m2-rank mono">${c._rank}</span>
            <span class="m2-row-main">
              <span class="m2-row-top"><i class="m2-dot" style="background:${color}"></i><b>${esc(c.name)}</b> <span class="mono muted">${c.code}</span></span>
              <span class="m2-row-sub">${c.city && c.city !== "其他" ? esc(c.city + (c.district ? " " + c.district : "")) : "總部未建檔"} · ${esc(c.industry)}</span>
            </span>
            <span class="m2-pct mono ${E.CL(pc)}">${isFinite(pc) ? (pc > 0 ? "▲" : pc < 0 ? "▼" : "") + Math.abs(pc).toFixed(2) + "%" : "—"}</span>
            <span class="m2-mcap">
              <b class="mono">${fmtMcap(mc)}</b>
              <span class="m2-mcap-bar"><i style="width:${pctW}%;background:${color}"></i></span>
            </span>
          </button>`;
        }).join("") : `<div class="muted small" style="padding:18px 12px;text-align:center">查無符合「${esc(state.kw)}」的公司。</div>`}
      </div>`;

    const inp = q("#m2Search");
    if (inp) {
      inp.addEventListener("input", () => {
        state.kw = inp.value;
        refreshMapSources();
        renderOverviewListOnly();
      });
      if (searchFocused) {
        inp.focus({ preventScroll: true });
        if (selStart != null) try { inp.setSelectionRange(selStart, selStart); } catch (_) {}
      }
    }
    bindListClicks();
  }

  function renderOverviewListOnly() {
    const listEl = q("#m2List");
    if (!listEl) return;
    const list = filteredList();
    listEl.innerHTML = list.length ? list.map(c => {
      const it = window.intraOf && intraOf(c.code);
      const pc = it ? E.iPct(it, c.s ? c.s.pct : NaN) : (c.s ? c.s.pct : NaN);
      const mc = graph.mcapByCode.get(c.code) || 0;
      const pctW = graph.maxMcap > 0 ? Math.max(2, Math.round(mc / graph.maxMcap * 100)) : 0;
      const color = macroColorOf(c);
      return `<button type="button" class="m2-row" data-m2-code="${c.code}">
        <span class="m2-rank mono">${c._rank}</span>
        <span class="m2-row-main">
          <span class="m2-row-top"><i class="m2-dot" style="background:${color}"></i><b>${esc(c.name)}</b> <span class="mono muted">${c.code}</span></span>
          <span class="m2-row-sub">${c.city && c.city !== "其他" ? esc(c.city + (c.district ? " " + c.district : "")) : "總部未建檔"} · ${esc(c.industry)}</span>
        </span>
        <span class="m2-pct mono ${E.CL(pc)}">${isFinite(pc) ? (pc > 0 ? "▲" : pc < 0 ? "▼" : "") + Math.abs(pc).toFixed(2) + "%" : "—"}</span>
        <span class="m2-mcap">
          <b class="mono">${fmtMcap(mc)}</b>
          <span class="m2-mcap-bar"><i style="width:${pctW}%;background:${color}"></i></span>
        </span>
      </button>`;
    }).join("") : `<div class="muted small" style="padding:18px 12px;text-align:center">查無符合「${esc(state.kw)}」的公司。</div>`;
    bindListClicks();
  }

  function bindListClicks() {
    const panel = q("#m2Panel");
    if (!panel) return;
    panel.querySelectorAll("[data-m2-code]").forEach(btn => {
      btn.onclick = () => selectCode(btn.dataset.m2Code, { zoomIn: true });
    });
    panel.querySelectorAll("[data-m2-open]").forEach(btn => {
      btn.onclick = () => { if (window.openStock) openStock(btn.dataset.m2Open); };
    });
  }

  function renderDetailPanel(panel, c) {
    const it = window.intraOf && intraOf(c.code);
    const px = it ? it.price : (c.s ? c.s.close : NaN);
    const pc = it ? E.iPct(it, c.s ? c.s.pct : NaN) : (c.s ? c.s.pct : NaN);
    const mc = graph.mcapByCode.get(c.code) || 0;
    const ed = graph.edgesByCode.get(c.code) || { up: [], down: [], rel: [] };
    const ch = E.chainOf(c);
    const color = macroColorOf(c);

    const upDom = ed.up.filter(x => x.code);
    const upOv = ed.up.filter(x => !x.code);
    const dnDom = ed.down.filter(x => x.code);
    const dnOv = ed.down.filter(x => !x.code);
    const relList = ed.rel || [];
    const relDom = relList.filter(x => x.code);
    const relOv = relList.filter(x => !x.code);

    let tabHtml = "";
    if (state.tab === "chain") {
      const chipHtml = e => {
        if (e.code && graph.byCode.has(e.code)) {
          return `<button type="button" class="m2-chip link" data-m2-code="${e.code}">${esc(e.name)} <span class="muted">${e.code}</span></button>`;
        }
        if (e.code) {
          return `<button type="button" class="m2-chip link" data-m2-open="${e.code}" title="不在前120名單內，點開看個股 K 線">${esc(e.name)} <span class="muted">${e.code}</span></button>`;
        }
        const rl = regionLabel(e.region);
        return `<span class="m2-chip">${esc(e.name)}${rl ? ` <span class="muted">${esc(rl)}</span>` : ""}</span>`;
      };
      const sourceNote = scData
        ? `資料來源：永豐金證券 Sinotrade/shioaji-data（${esc(scData.release_id || scData.as_of || "")}，AI 依公開文件核對彙整，僅供參考）。名單內公司點擊飛往節點；名單外台灣上市櫃公司點擊開 K 線詳情。`
        : `具名供應鏈為手工整理（含反向推導國內關聯，無金額權重），非公司完整揭露名單。點擊含代號的台灣公司可飛往該節點。`;
      tabHtml = `
        <div class="m2-dual-kpi">
          <div class="m2-kpi-box up-box"><b class="mono">${ed.up.length}</b><span>上游・供應商${upDom.length ? `（台灣 ${upDom.length} 家）` : ""}</span></div>
          <div class="m2-kpi-box dn-box"><b class="mono">${ed.down.length}</b><span>下游・客戶${dnDom.length ? `（台灣 ${dnDom.length} 家）` : ""}</span></div>
        </div>
        ${ed.up.length || ed.down.length || relList.length ? `
          ${ed.up.length ? `<div class="m2-group"><h4>上游・供應商（${ed.up.length}）</h4><div class="m2-chips">${upDom.map(chipHtml).join("")}${upOv.map(chipHtml).join("")}</div></div>` : ""}
          ${ed.down.length ? `<div class="m2-group"><h4>下游・客戶（${ed.down.length}）</h4><div class="m2-chips">${dnDom.map(chipHtml).join("")}${dnOv.map(chipHtml).join("")}</div></div>` : ""}
          ${relList.length ? `<div class="m2-group"><h4>子公司・合作（${relList.length}）</h4><div class="m2-chips">${relDom.map(chipHtml).join("")}${relOv.map(chipHtml).join("")}</div></div>` : ""}
          <p class="small muted" style="margin:10px 0 0;line-height:1.55">${sourceNote}</p>
        ` : `<div class="m2-generic-box">
          <b>產業鏈通用位置（非公司揭露名單）</b>
          <div class="small" style="margin-top:4px;line-height:1.6">上游 ${esc(ch.up)} → <b>${esc(c.industry)}</b> → 下游 ${esc(ch.down)}</div>
        </div>`}`;
    } else if (state.tab === "matrix") {
      const stages = GENERIC_STAGES[c.industry] || [ch.up, c.industry + " 核心製造/服務", ch.down];
      const meIdx = STAGE_MAP[c.code] != null ? STAGE_MAP[c.code] : 1;
      const peers = graph.all.filter(x => x.industry === c.industry && x.code !== c.code).slice(0, 10);
      tabHtml = `
        <div class="m2-matrix">
          ${stages.map((st, idx) => `<div class="m2-stage-card${idx === meIdx ? " me" : ""}">
            <div class="m2-stage-lbl">${idx === 0 ? "上游" : idx === 1 ? "中游" : "下游"}${idx === meIdx ? " · 目前位置" : ""}</div>
            <b>${esc(st)}</b>
          </div>`).join("")}
        </div>
        <div class="m2-group"><h4>公司標籤</h4><div class="m2-chips">${E.mapTags(c).slice(0, 10).map(t => `<span class="m2-chip">${esc(t)}</span>`).join("")}</div></div>
        ${peers.length ? `<div class="m2-group"><h4>同產業指標股</h4><div class="m2-chips">${peers.map(p => `<button type="button" class="m2-chip link" data-m2-code="${p.code}">${esc(p.name)} <span class="muted">${p.code}</span></button>`).join("")}</div></div>` : ""}`;
    } else {
      const v = (M.valuation && M.valuation[c.code]) || {};
      const f = (E.finOf && E.finOf(c.code)) || {};
      const rows = [
        ["本益比 PE", v.pe > 0 ? E.F(v.pe, 1) : "—"],
        ["殖利率", v.yield != null ? E.F(v.yield, 1) + "%" : "—"],
        ["淨值比 PB", v.pb > 0 ? E.F(v.pb, 2) : "—"],
        ["EPS", f.eps != null ? E.F(f.eps, 2) : "—"],
        ["ROE（年化估）", f.roe != null ? E.F(f.roe, 1) + "%" : "—"],
        ["累計營收 YoY", f.rev != null ? E.SF(f.rev, 1) + "%" : "—"],
        ["負債比", f.debt != null ? E.F(f.debt, 0) + "%" : "—"],
        ["市值", fmtMcap(mc)],
        ["成交金額", c.s && c.s.amount ? E.F(c.s.amount / 1e8, 1) + " 億" : "—"]
      ];
      tabHtml = `<div class="m2-fin-grid">${rows.map(([k, val]) => `<div class="m2-fin-cell"><span>${k}</span><b class="mono">${val}</b></div>`).join("")}</div>
        <p class="small muted" style="margin:8px 0 0">估值來源 TWSE BWIBBU（${M.valuationDate ? E.mdOf(M.valuationDate) : "缺口"}）；財報來源 TWSE OpenAPI。</p>`;
    }

    panel.innerHTML = `
      <div class="m2-det-head">
        <div class="m2-det-top">
          <button type="button" class="m2-back-btn" id="m2BackBtn">← 全部 ${graph.all.length} 家</button>
          <span class="m2-rank-pill">市值第 ${c._rank} 名</span>
        </div>
        <div class="m2-det-title-row">
          <h2 class="m2-det-name">${esc(c.name)}</h2>
          ${E.quickActionsHtml ? E.quickActionsHtml(c.code) : ""}
        </div>
        <div class="m2-det-meta">
          <span class="mono">${c.code}</span>
          <span><i class="m2-dot" style="background:${color}"></i>${esc(c.industry)}</span>
          <span>${c.city && c.city !== "其他" ? esc(c.city + (c.district ? " " + c.district : "")) : "總部未建檔"} · ${esc(c.market || "")}</span>
        </div>
        <div class="m2-det-price-row">
          <span class="mono m2-det-px">${isFinite(px) ? E.F(px, 2) : "—"}</span>
          <span class="mono ${E.CL(pc)}">${isFinite(pc) ? (pc > 0 ? "▲" : pc < 0 ? "▼" : "") + Math.abs(pc).toFixed(2) + "%" : "—"}</span>
          <span class="muted small">${it ? esc(E.iTag(it)) : E.mdOf(M.date) + " 收盤"} · 市值 ${fmtMcap(mc)}</span>
        </div>
        <div class="m2-det-actions">
          <button type="button" class="btn primary" id="m2OpenStockBtn">看個股 K 線</button>
        </div>
      </div>
      <div class="m2-tabs" role="tablist">
        <button type="button" role="tab" class="${state.tab === "chain" ? "on" : ""}" data-m2-tab="chain">上下游</button>
        <button type="button" role="tab" class="${state.tab === "matrix" ? "on" : ""}" data-m2-tab="matrix">產業架構</button>
        <button type="button" role="tab" class="${state.tab === "fin" ? "on" : ""}" data-m2-tab="fin">基本面</button>
      </div>
      <div class="m2-tab-body">${tabHtml}</div>`;

    q("#m2BackBtn").onclick = clearSelection;
    q("#m2OpenStockBtn").onclick = () => { if (window.openStock) openStock(c.code); };
    panel.querySelectorAll("[data-m2-tab]").forEach(btn => {
      btn.onclick = () => { state.tab = btn.dataset.m2Tab; renderDetailPanel(panel, c); };
    });
    bindListClicks();
    if (E.syncWatchButtons) E.syncWatchButtons();
    if (E.syncCompareButtons) E.syncCompareButtons();
  }

  function renderPanel() {
    const panel = q("#m2Panel");
    if (!panel) return;
    if (state.sel && graph.byCode.has(state.sel)) renderDetailPanel(panel, graph.byCode.get(state.sel));
    else renderOverviewPanel(panel);
  }

  /* ---------- Map Initialization & Theme Sync ---------- */
  function attachThemeObserver() {
    if (themeObserver) return;
    themeObserver = new MutationObserver(() => {
      if (!map || state.failed) return;
      const dark = isDarkTheme();
      if (dark === isDarkCache) return;
      isDarkCache = dark;
      styleReady = false;
      map.setStyle(buildMapStyle(dark));
      map.once("style.load", () => {
        styleReady = true;
        applyProjectionAndTerrain();
        ensureDataLayers();
      });
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  async function initMap() {
    if (map) {
      map.resize();
      return;
    }
    const lib = await loadMapLibre();
    if (!lib) { fallbackToLegacy(); return; }
    ml = lib;
    const container = q("#m2MapCanvas");
    if (!container) return;

    const dark = isDarkTheme();
    isDarkCache = dark;

    try {
      map = new ml.Map({
        container,
        style: buildMapStyle(dark),
        center: TAIWAN_CENTER,
        zoom: TAIWAN_ZOOM,
        pitch: TAIWAN_PITCH,
        bearing: TAIWAN_BEARING,
        maxPitch: 68,
        attributionControl: { compact: true }
      });
      map.addControl(new ml.NavigationControl({ visualizePitch: true }), "bottom-right");
    } catch (_) {
      fallbackToLegacy();
      return;
    }

    map.on("load", () => {
      styleReady = true;
      applyProjectionAndTerrain();
      ensureDataLayers();
      bindMapEvents();
      map.resize();
    });
    map.on("error", () => { /* Ignore transient tile/glyph errors; never kill WebGL map */ });
    attachThemeObserver();
  }

  /* ---------- Global Keyboard Shortcuts (active only on #tab-map) ---------- */
  document.addEventListener("keydown", e => {
    if (state.failed) return;
    const tab = q("#tab-map");
    if (!tab || !tab.classList.contains("on")) return;
    if (q("#sheet.on") || q("#barInfoOv.on")) return;
    const tag = (e.target && e.target.tagName) || "";
    const typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable);

    if (e.key === "Escape") {
      if (state.kbdOpen) { e.preventDefault(); toggleKbd(false); return; }
      if (typing) { e.target.blur(); return; }
      if (state.sel) { e.preventDefault(); clearSelection(); }
      return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === "/") {
      e.preventDefault();
      const s = q("#m2Search");
      if (s) s.focus();
    } else if (e.key === "g" || e.key === "G") {
      e.preventDefault();
      flyHome(state.mode === "globe" ? "taiwan" : "globe");
    } else if (e.key === "h" || e.key === "H") {
      e.preventDefault();
      flyHome("taiwan");
    } else if (e.key === "?") {
      e.preventDefault();
      toggleKbd();
    } else if (/^[0-4]$/.test(e.key)) {
      const m = MACROS[+e.key];
      if (m && !state.sel) {
        e.preventDefault();
        state.macro = m.key;
        updateOverlayState();
        refreshMapSources();
        renderPanel();
      }
    }
  });

  document.addEventListener("visibilitychange", syncAnimState);
  document.addEventListener("intraday", () => {
    if (state.failed) return;
    const tab = q("#tab-map");
    if (tab && tab.classList.contains("on") && graph.all.length) {
      buildGraph();
      renderPanel();
    }
  });
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (map && !state.failed) map.resize(); }, 120);
  });

  /* ---------- Public Entrypoints ---------- */
  async function render() {
    if (state.failed) return;
    E = window.__ENH;
    if (!E || !E.mapCompanies) return;
    document.body.classList.add("map-wide");
    mountShell();
    const key = window.M && M.date ? M.date + "|" + (window.FIN && FIN.loaded ? (FIN.version || 1) : 0) + "|" + (scData ? scData.release_id || "sc" : "cur") : "";
    if (key && (!graph.all.length || state.dataKey !== key)) {
      buildGraph();
    }
    loadSupplyChain();
    updateOverlayState();
    renderPanel();
    await initMap();
    if (map) {
      requestAnimationFrame(() => map && map.resize());
      setTimeout(() => map && map.resize(), 180);
      if (styleReady) refreshMapSources();
    }
    syncAnimState();
  }

  function onDataReady() {
    if (state.failed) return;
    E = window.__ENH;
    if (!E || !window.M || !M.date) return;
    if (!q("#mapV2") || !q("#mapV2").dataset.mounted) { render(); return; }
    const key = M.date + "|" + (window.FIN && FIN.loaded ? (FIN.version || 1) : 0) + "|" + (scData ? scData.release_id || "sc" : "cur");
    if (state.dataKey !== key || !graph.all.length) {
      buildGraph();
      updateOverlayState();
      renderPanel();
      refreshMapSources();
    }
    loadSupplyChain();
    if (map) map.resize();
  }

  window.__MAP_V2 = { render, onDataReady, selectCode, failed: false };
})();
