/* P2 modules (2026-12-22z35, public static version only):
   F-1: Interactive position & stop-loss calculator in stock detail
   F-3: Strategy backtest deepening (equal-weight portfolio, ^TWII benchmark, per-stock table)
   F-4: Automated decision review backfill (T+5 / T+10 / T+20 + in-zone win rate)
   F-6: Sector weighting toggle (All vs Exclude Top-1 mega-cap)
   F-7: Historical decision time machine (T day vs T+1 actual outcome)
   F-8: Multi-named value screening recipes (migrates legacy tw-value-preset)
   Note: F-2 (universal compare) lives with quick-actions in enhance.js;
   F-5 cash dividend & fractional shares live in index.html / enhance.js. */
(function () {
  "use strict";
  const q = s => document.querySelector(s);
  const E = () => window.__ENH || {};
  const esc = s => (window.esc || (v => String(v ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]))))(s);
  const F = (n, d = 0) => (n != null && isFinite(Number(n))) ? Number(n).toLocaleString("zh-TW", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";
  const SF = (n, d = 2) => { if (n == null || !isFinite(Number(n))) return "—"; n = Number(n); const v = Math.abs(n) < 0.5 * Math.pow(10, -d) ? 0 : n; return (v > 0 ? "+" : "") + F(v, d); };
  const CL = n => n > 0 ? "up" : n < 0 ? "down" : "muted";
  const YI = n => E().YI ? E().YI(n) : (n != null && isFinite(n) ? SF(n / 1e8, 1) + " 億" : "—");
  const mdOf = d => d ? String(d).replace(/-/g, "").slice(4, 6) + "/" + String(d).replace(/-/g, "").slice(6, 8) : "—";
  const notify = msg => { if (window.toast) window.toast(msg); };

  /* ================= F-1: Interactive Position & Stop-Loss Calculator ================= */
  function injectPosCalc() {
    const body = q("#detailBody");
    if (!body || !window.detail || !detail.code || !detail.bars || detail.bars.length < 20) return;
    if (body.querySelector("#p2PosCalc") && body.dataset.p2Calc === detail.code) return;
    const anchor = body.querySelector(".sizing-row");
    if (!anchor) return;
    const code = detail.code;
    body.dataset.p2Calc = code;
    const old = body.querySelector("#p2PosCalc");
    if (old) old.remove();
    const lv = typeof levels === "function" ? levels(detail.bars) : null;
    if (!lv) return;
    const s = window.M && M.stocks[code];
    const it = window.intraOf ? intraOf(code) : null;
    const defEntry = it ? it.price : (s ? s.close : detail.bars[detail.bars.length - 1].close);
    const cap0 = (window.state && state.settings && state.settings.capital) || 500000;
    const risk0 = (window.state && state.settings && state.settings.riskPct) || 1;
    const secName = typeof sectorOf === "function" ? sectorOf(code) : "未分類";

    const det = document.createElement("details");
    det.id = "p2PosCalc";
    det.className = "p2-calc";
    det.innerHTML = `<summary>互動式部位與停損計算機（微調風險／進場／停損並一鍵加入持股）</summary>
      <div class="p2-calc-grid">
        <label>總資金（元）<input type="number" id="pcCap" min="10000" step="10000" value="${cap0}"></label>
        <label>單筆風險 1R（%）<input type="number" id="pcRisk" min="0.1" max="10" step="0.1" value="${risk0}"></label>
        <label>預計進場價<input type="number" id="pcEntry" min="0.01" step="0.01" value="${isFinite(defEntry) ? Number(defEntry).toFixed(2) : ""}"></label>
        <label>停損價<input type="number" id="pcStop" min="0.01" step="0.01" value="${lv.stop.toFixed(2)}"></label>
        <label>目標價<input type="number" id="pcTarget" min="0.01" step="0.01" value="${lv.target.toFixed(2)}"></label>
      </div>
      <div class="chips" style="margin:6px 0">
        <button type="button" class="btn" id="pcUseBuyHi">進場改買入區上緣（${F(lv.buyHi, 2)}）</button>
        <button type="button" class="btn" id="pcUseNow">進場改現價（${F(defEntry, 2)}）</button>
      </div>
      <div class="p2-calc-out" id="pcOut"></div>
      <div class="chips">
        <button type="button" class="btn primary" id="pcAddHold">一鍵帶入股數與進場價加入持股</button>
      </div>
      <p class="small muted" style="margin:6px 0 0">僅依設定風險額度試算紀律部位，未含手續費／滑價，非投資建議。</p>`;
    anchor.parentNode.insertBefore(det, anchor.nextSibling);

    let lastShares = 0, lastEntry = defEntry;
    const recalc = () => {
      const cap = Math.max(0, +q("#pcCap").value || 0);
      const riskPct = Math.max(0, +q("#pcRisk").value || 0);
      const entry = +q("#pcEntry").value;
      const stop = +q("#pcStop").value;
      const target = +q("#pcTarget").value;
      const out = q("#pcOut");
      if (!out) return;
      if (!(cap > 0 && riskPct > 0 && entry > 0 && stop > 0 && entry > stop)) {
        lastShares = 0;
        out.innerHTML = `<span class="warn-line">請確認總資金＞0、風險＞0，且預計進場價高於停損價。</span>`;
        return;
      }
      const oneR = cap * riskPct / 100;
      const dist = entry - stop;
      const shares = Math.floor(oneR / dist);
      const lots = shares / 1000;
      const notional = shares * entry;
      const weight = cap > 0 ? notional / cap * 100 : 0;
      const rr = target > entry ? (target - entry) / dist : NaN;
      let existingSecVal = 0;
      (window.state && state.holdings || []).forEach(h => {
        if (typeof sectorOf === "function" && sectorOf(h.code) === secName) {
          const hs = window.M && M.stocks[h.code];
          const hi = window.intraOf ? intraOf(h.code) : null;
          const hpx = hi ? hi.price : (hs ? hs.close : 0);
          if (isFinite(hpx)) existingSecVal += hpx * (h.shares || 0);
        }
      });
      const afterSecPct = cap > 0 ? (existingSecVal + notional) / cap * 100 : 0;
      lastShares = shares;
      lastEntry = entry;
      out.innerHTML =
        `<div>1R 風險上限：<b class="mono">${F(oneR)} 元</b> · 每股停損距 <b class="mono">${F(dist, 2)} 元（${F(dist / entry * 100, 1)}%）</b></div>` +
        `<div>建議股數：<b class="mono">${shares >= 1 ? F(shares) + " 股（約 " + F(lots, 2) + " 張" + (shares < 1000 ? " · 零股" : "") + "）" : "0 股（1 股停損距超過 1R）"}</b></div>` +
        `<div>投入金額：<b class="mono">${F(notional)} 元（佔總資金 ${F(weight, 1)}%）</b> · 風險報酬比：<b class="mono">${isFinite(rr) ? "1 : " + F(rr, 2) : "目標未高於進場價"}</b></div>` +
        `<div>同族群曝險（${esc(secName)}）：現有 <b class="mono">${F(existingSecVal)} 元</b> → 加入後約 <b class="mono ${afterSecPct > 30 ? "warn-line" : ""}">${F(afterSecPct, 1)}%</b>${afterSecPct > 30 ? ' <span class="warn-line">（逾 30%，留意集中風險）</span>' : ""}</div>`;
      const ab = q("#pcAddHold");
      if (ab) ab.disabled = shares < 1;
    };
    ["#pcCap", "#pcRisk", "#pcEntry", "#pcStop", "#pcTarget"].forEach(sel => {
      const el = q(sel); if (el) el.addEventListener("input", recalc);
    });
    const ub = q("#pcUseBuyHi"); if (ub) ub.onclick = () => { q("#pcEntry").value = lv.buyHi.toFixed(2); recalc(); };
    const un = q("#pcUseNow"); if (un) un.onclick = () => { q("#pcEntry").value = Number(defEntry).toFixed(2); recalc(); };
    const add = q("#pcAddHold"); if (add) add.onclick = () => {
      if (lastShares < 1) { notify("建議股數不足 1 股，無法加入"); return; }
      state.holdings.push({ code, name: (s && s.name) || "", shares: lastShares, cost: Math.round(lastEntry * 100) / 100, dividend: 0, note: "計算機帶入" });
      save();
      if (window.renderHoldings) renderHoldings();
      if (window.renderPortfolio) renderPortfolio();
      if (window.__renderWatchParity) window.__renderWatchParity();
      notify(`已加入持股：${code} ${F(lastShares)} 股 · 成本 ${F(lastEntry, 2)}`);
      recalc();
    };
    recalc();
  }
  const sheetBox = q("#sheetBox");
  if (sheetBox) {
    new MutationObserver(() => {
      const body = q("#detailBody");
      if (!body || !window.detail || !detail.code) return;
      if (body.dataset.p2Calc === detail.code && body.querySelector("#p2PosCalc")) return;
      injectPosCalc();
    }).observe(sheetBox, { childList: true, subtree: true });
  }

  /* ================= F-3: Strategy Backtest Deepening ================= */
  function computeBenchmark(from, to) {
    const ser = (E().getIndexSeries && E().getIndexSeries()) || [];
    if (!ser.length || !from || !to) return null;
    const fY = String(from).replace(/-/g, ""), tY = String(to).replace(/-/g, "");
    const slice = ser.filter(p => {
      const d = String(p.t || "").replace(/-/g, "");
      return d.length === 8 && d >= fY && d <= tY && isFinite(p.c);
    });
    if (slice.length < 2) return null;
    const ret = (slice[slice.length - 1].c / slice[0].c - 1) * 100;
    let peak = slice[0].c, mdd = 0;
    slice.forEach(p => { peak = Math.max(peak, p.c); mdd = Math.min(mdd, p.c / peak - 1); });
    return { ret, mdd: mdd * 100, from: slice[0].t, to: slice[slice.length - 1].t, n: slice.length };
  }
  function renderBtExtra(detailObj) {
    const out = q("#btOut");
    if (!out || !detailObj || !detailObj.st) return;
    const old = out.querySelector("#p2BtExtra"); if (old) old.remove();
    const { st, codes } = detailObj;
    const trades = st.trades || [];
    const byCode = new Map();
    (codes || []).forEach(c => byCode.set(c, []));
    trades.forEach(t => { if (!byCode.has(t.code)) byCode.set(t.code, []); byCode.get(t.code).push(t); });
    const failMap = new Map((st.failures || []).map(f => [f.code, f.err]));
    let portEq = 0, usedN = 0;
    const rows = [...byCode.entries()].map(([code, ts]) => {
      const sorted = ts.slice().sort((a, b) => a.exit < b.exit ? -1 : 1);
      let eq = 1, wins = 0, sum = 0;
      sorted.forEach(t => { eq *= (1 + t.ret); sum += t.ret; if (t.ret > 0) wins++; });
      const err = failMap.get(code);
      if (!err) { portEq += eq; usedN++; }
      const last = sorted[sorted.length - 1];
      const name = (window.M && M.stocks[code] && M.stocks[code].name) || "";
      return { code, name, n: sorted.length, winRate: sorted.length ? wins / sorted.length * 100 : NaN,
        avg: sorted.length ? sum / sorted.length * 100 : NaN, cum: (eq - 1) * 100, last, err };
    });
    const eqPortRet = usedN > 0 ? (portEq / usedN - 1) * 100 : NaN;
    const bm = computeBenchmark(st.from, st.to);
    const div = document.createElement("div");
    div.id = "p2BtExtra";
    div.className = "p2-bt-extra";
    div.innerHTML =
      `<div class="rows">` +
      `<div class="row"><span class="sub">等權投資組合模擬（每檔 1/${usedN || 1} 資金獨立複利）</span><b class="mono ${CL(eqPortRet)}">${isFinite(eqPortRet) ? SF(eqPortRet, 1) + "%" : "—"}</b></div>` +
      `<div class="row"><span class="sub">同期大盤基準（^TWII 漲跌 / 最大回撤）</span><b class="mono">${bm ? `${SF(bm.ret, 1)}% / ${F(bm.mdd, 1)}%` : "區間序列缺口"}</b></div>` +
      (bm && isFinite(eqPortRet) ? `<div class="row"><span class="sub">相對大盤超額（等權組合 − ^TWII）</span><b class="mono ${CL(eqPortRet - bm.ret)}">${SF(eqPortRet - bm.ret, 1)}%</b></div>` : "") +
      `</div>` +
      `<details style="margin-top:8px"><summary class="small" style="cursor:pointer;font-weight:700;min-height:36px">展開個股回測明細（${rows.length} 檔）</summary>` +
      `<div style="overflow-x:auto"><table class="p2-bt-table"><tr><th>個股</th><th>筆數</th><th>勝率</th><th>平均</th><th>累計</th><th>最近進出 / 備註</th></tr>` +
      rows.map(r => r.err
        ? `<tr><td>${esc(r.code)} ${esc(r.name)}</td><td colspan="5" style="text-align:left;color:var(--muted)">未納入：${esc(r.err)}</td></tr>`
        : `<tr><td>${esc(r.code)} ${esc(r.name)}</td><td class="mono">${r.n}</td><td class="mono">${isFinite(r.winRate) ? F(r.winRate, 0) + "%" : "—"}</td><td class="mono ${CL(r.avg)}">${isFinite(r.avg) ? SF(r.avg, 2) + "%" : "—"}</td><td class="mono ${CL(r.cum)}">${SF(r.cum, 1)}%</td><td class="mono">${r.last ? `${mdOf(r.last.date)}→${mdOf(r.last.exit)}` : "無進場"}</td></tr>`
      ).join("") + `</table></div></details>`;
    out.appendChild(div);
  }
  document.addEventListener("backtestDone", e => renderBtExtra(e.detail));

  /* ================= F-4: Automated Decision Review Backfill ================= */
  function parseRecYmd(raw) {
    const m = String(raw || "").match(/(\d{4})[-/]?(\d{2})[-/]?(\d{2})/);
    return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
  }
  function renderReviewBadges() {
    const list = q("#recordList");
    if (!list || !window.state || !Array.isArray(state.records)) return;
    const rows = [...list.querySelectorAll(":scope > .row")];
    rows.forEach((row, i) => {
      const r = state.records[i];
      if (!r || !r.review) return;
      if (row.querySelector(".p2-review-badges")) return;
      const rv = r.review;
      const tag = (k, v) => v == null ? `<span class="tag">${k} 未滿</span>`
        : `<span class="tag ${v > 0 ? "buy" : v < 0 ? "sell" : ""}">${k} ${SF(v, 1)}%</span>`;
      const zTag = rv.inBuyZone === true ? `<span class="tag buy">買入區內</span>`
        : rv.inBuyZone === false ? `<span class="tag hold">買入區外</span>` : "";
      const left = row.querySelector("span:first-child");
      if (left) left.insertAdjacentHTML("beforeend", `<div class="p2-review-badges">${tag("T+5", rv.t5)}${tag("T+10", rv.t10)}${tag("T+20", rv.t20)}${zTag}</div>`);
    });
    renderReviewSummary();
  }
  function renderReviewSummary() {
    const sumEl = q("#p2ReviewStats");
    if (!sumEl || !window.state) return;
    const reviewed = (state.records || []).filter(r => r.action === "buy" && r.review && r.review.t5 != null);
    if (!reviewed.length) { sumEl.textContent = "尚無已回填且滿 5 個交易日的買進紀錄。"; return; }
    const inZ = reviewed.filter(r => r.review.inBuyZone === true);
    const outZ = reviewed.filter(r => r.review.inBuyZone === false);
    const stat = arr => arr.length ? `${arr.filter(x => x.review.t5 > 0).length}/${arr.length} 勝（平均 ${SF(arr.reduce((a, x) => a + x.review.t5, 0) / arr.length, 2)}%）` : "0 筆";
    sumEl.innerHTML = `買入區紀律對照（T+5）：區內 <b>${stat(inZ)}</b> · 區外 <b>${stat(outZ)}</b>`;
  }
  async function runReviewBackfill(btn) {
    const recs = (window.state && state.records) || [];
    if (!recs.length) { notify("目前沒有決策紀錄可回填"); return; }
    btn.disabled = true; btn.textContent = "回填中…";
    let ok = 0, fail = 0;
    try {
      for (const r of recs) {
        const dStr = parseRecYmd(r.date);
        if (!dStr || !r.code || typeof loadHistory !== "function") { fail++; continue; }
        try {
          const bars = await loadHistory(r.code);
          if (!bars || bars.length < 5) { fail++; continue; }
          const idx = bars.findIndex(b => b.date >= dStr);
          if (idx < 0) { fail++; continue; }
          const basePx = r.price > 0 ? r.price : bars[idx].close;
          const retAt = n => (idx + n < bars.length) ? (bars[idx + n].close - basePx) / basePx * 100 : null;
          let inBuyZone = null;
          if (idx >= 59 && typeof levels === "function") {
            const lv = levels(bars.slice(idx - 59, idx + 1));
            if (lv) inBuyZone = (basePx >= lv.buyLo && basePx <= lv.buyHi);
          }
          r.review = { entryDate: bars[idx].date, t5: retAt(5), t10: retAt(10), t20: retAt(20), inBuyZone, updatedAt: new Date().toISOString() };
          ok++;
        } catch (_) { fail++; }
      }
      save();
      if (window.renderRecords) renderRecords();
      renderReviewBadges();
      notify(`回填完成：成功 ${ok} 筆` + (fail ? `、無法回填 ${fail} 筆` : ""));
    } finally {
      btn.disabled = false; btn.textContent = "自動回填 T+5 / T+10 / T+20 表現";
    }
  }
  function injectReviewBar() {
    const list = q("#recordList"); if (!list || q("#p2ReviewBar")) return;
    const bar = document.createElement("div");
    bar.id = "p2ReviewBar"; bar.className = "p2-review-bar";
    bar.innerHTML = `<button type="button" class="btn" id="p2BackfillBtn">自動回填 T+5 / T+10 / T+20 表現</button><span class="small muted" id="p2ReviewStats"></span>`;
    list.parentNode.insertBefore(bar, list);
    q("#p2BackfillBtn").onclick = function () { runReviewBackfill(this); };
    new MutationObserver(renderReviewBadges).observe(list, { childList: true });
    renderReviewBadges();
  }

  /* ================= F-6: Sector Weighting Toggle (All vs Exclude Top-1) ================= */
  function injectSectorToggle() {
    const card = q("#bubbleCard"); if (!card || q("#p2SectorToggle")) return;
    const bar = document.createElement("div");
    bar.id = "p2SectorToggle"; bar.className = "p2-sector-toggle";
    bar.innerHTML = `<span class="small muted">權值口徑：</span>` +
      `<button type="button" class="btn on" data-excl="0">全部個股</button>` +
      `<button type="button" class="btn" data-excl="1">排除權值龍頭（Top 1）</button>` +
      `<span class="small muted" id="p2ExclNote"></span>`;
    card.parentNode.insertBefore(bar, card);
    bar.querySelectorAll("button").forEach(b => {
      b.onclick = () => {
        const ex = b.dataset.excl === "1";
        window.__sectorExcludeTop1 = ex;
        bar.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
        q("#p2ExclNote").textContent = ex ? "已排除各族群最大權值股（例：半導體排除台積電），檢視真實買氣與廣度；僅即時 T86 適用。" : "";
        if (window.renderSectors) renderSectors();
      };
    });
  }

  /* ================= F-7: Historical Decision Time Machine ================= */
  function injectTimeMachine() {
    const tab = q("#tab-decision"); if (!tab) return;
    const days = (E().sectorDays && E().sectorDays()) || [];
    const idxSer = (E().getIndexSeries && E().getIndexSeries()) || [];
    if (days.length < 2 && idxSer.length < 25) return;
    let tm = q("#p2TimeMachine");
    if (!tm) {
      tm = document.createElement("details");
      tm.id = "p2TimeMachine"; tm.className = "card p2-tm";
      tm.innerHTML = `<summary>歷史決策時光機（回看近 20 交易日 T 日情境 vs T+1 實際收盤）</summary>
        <div class="controls" style="margin-top:8px"><label><span class="vc-lab">選擇交易日（T 日）</span><select id="p2TmDate"></select></label></div>
        <div id="p2TmBody" class="p2-tm-grid"></div>
        <p class="small muted" style="margin:8px 0 0">以歷史族群彙總與 ^TWII 收盤序列還原當時情境；不含歷史融資／期貨舊資料，僅作紀律複盤。</p>`;
      const ov = q("#parityOverview");
      if (ov && ov.parentNode) ov.parentNode.insertBefore(tm, ov.nextSibling);
      else tab.appendChild(tm);
    }
    const sel = q("#p2TmDate");
    const valid = days.slice(0, -1).slice(-20).reverse();
    const sig = valid.map(d => d.date).join(",");
    if (sel && sel.dataset.sig !== sig) {
      sel.dataset.sig = sig;
      sel.innerHTML = valid.length
        ? valid.map(d => `<option value="${d.date}">${window.dateLabel ? dateLabel(d.date) : d.date}</option>`).join("")
        : `<option value="">歷史資料載入中…</option>`;
      sel.onchange = () => renderTimeMachine(sel.value);
      if (valid.length) renderTimeMachine(valid[0].date);
    }
  }
  function renderTimeMachine(dateStr) {
    const body = q("#p2TmBody"); if (!body || !dateStr) return;
    const days = (E().sectorDays && E().sectorDays()) || [];
    const di = days.findIndex(d => d.date === dateStr);
    const tDay = di >= 0 ? days[di] : null, nDay = (di >= 0 && di + 1 < days.length) ? days[di + 1] : null;
    const ser = (E().getIndexSeries && E().getIndexSeries()) || [];
    const ii = ser.findIndex(p => String(p.t).replace(/-/g, "") === dateStr);
    const idxT = ii >= 0 ? ser[ii].c : NaN;
    const idxN = (ii >= 0 && ii + 1 < ser.length) ? ser[ii + 1].c : NaN;
    const ma20T = ii >= 19 ? ser.slice(ii - 19, ii + 1).reduce((a, b) => a + b.c, 0) / 20 : NaN;
    const stance = isFinite(idxT) && isFinite(ma20T) ? (idxT >= ma20T ? "站上月線（偏穩情境）" : "跌破月線（偏保守情境）") : "序列不足";
    const top3 = tDay ? tDay.sectors.slice().sort((a, b) => b.amt - a.amt).slice(0, 3) : [];
    const nextPct = isFinite(idxT) && isFinite(idxN) ? (idxN - idxT) / idxT * 100 : NaN;
    const kept = isFinite(idxN) && isFinite(ma20T) ? (idxN >= ma20T ? "收在月線之上" : "仍在月線之下") : "";
    body.innerHTML =
      `<div class="p2-tm-box"><b>T 日情境（${mdOf(dateStr)}）</b>` +
      `<div>^TWII 收盤：<b class="mono">${F(idxT, 0)}</b>${isFinite(ma20T) ? ` · 月線 <b class="mono">${F(ma20T, 0)}</b>` : ""}</div>` +
      `<div>結構判讀：<b>${stance}</b></div>` +
      `<div style="margin-top:6px">買超前 3 族群：${top3.length ? top3.map(s => `<div>· ${esc(s.name)} <span class="mono ${CL(s.amt)}">${YI(s.amt)}</span>（${SF(s.pct, 1)}%）</div>`).join("") : "—"}</div></div>` +
      `<div class="p2-tm-box"><b>T+1 實際核對（${nDay ? mdOf(nDay.date) : (ii >= 0 && ser[ii + 1] ? mdOf(ser[ii + 1].t) : "待次日")}）</b>` +
      `<div>^TWII 實際：<b class="mono ${CL(nextPct)}">${isFinite(nextPct) ? `${F(idxN, 0)}（${SF(nextPct, 2)}%）` : "缺口"}</b>${kept ? ` · ${kept}` : ""}</div>` +
      `<div style="margin-top:6px">前 3 族群隔日表現：${nDay && top3.length ? top3.map(s => {
        const ns = nDay.sectors.find(x => x.name === s.name);
        return `<div>· ${esc(s.name)} ${ns ? `<span class="mono ${CL(ns.pct)}">${SF(ns.pct, 1)}%</span> · 法人 <span class="mono ${CL(ns.amt)}">${YI(ns.amt)}</span>` : "無資料"}</div>`;
      }).join("") : "—"}</div></div>`;
  }

  /* ================= F-8: Multi-Named Value Screening Recipes ================= */
  const PRESET_KEY = "tw-value-presets-v2";
  function loadPresets() {
    try {
      const list = JSON.parse(localStorage.getItem(PRESET_KEY) || "null");
      if (Array.isArray(list)) return list;
    } catch (_) {}
    /* Migrate legacy single preset once */
    try {
      const old = JSON.parse(localStorage.getItem("tw-value-preset") || "null");
      if (old && typeof old === "object") {
        const migrated = [{ name: "我的門檻", ...old }];
        localStorage.setItem(PRESET_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch (_) {}
    return [];
  }
  function savePresets(list) { try { localStorage.setItem(PRESET_KEY, JSON.stringify(list)); } catch (_) {} }
  function renderPresetBar() {
    const host = q("#vpPresetBar"); if (!host) return;
    if (host.dataset.built === "1" && host.querySelector("#p2PresetName") === document.activeElement) return;
    const list = loadPresets();
    const sig = JSON.stringify(list);
    if (host.dataset.sig === sig && host.querySelector(".p2-preset-form")) return;
    host.dataset.sig = sig; host.dataset.built = "1";
    host.className = "p2-preset-bar";
    host.innerHTML =
      (list.length ? `<div class="p2-preset-chips"><span class="small muted">已存配方：</span>` +
        list.map((p, i) => `<span class="p2-preset-chip"><button type="button" data-p2-apply="${i}" title="PE≤${p.peMax} · 殖利率≥${p.yieldMin}% · PB≤${p.pbMax}">${esc(p.name)}</button><button type="button" class="p2-preset-del" data-p2-del="${i}" aria-label="刪除配方 ${esc(p.name)}">×</button></span>`).join("") +
        `</div>` : "") +
      `<div class="p2-preset-form"><input type="text" id="p2PresetName" maxlength="20" placeholder="配方名稱（例：低PE高息）"><button type="button" class="btn" id="p2PresetSave">存成配方</button></div>`;
    host.querySelectorAll("[data-p2-apply]").forEach(b => b.onclick = () => {
      const p = loadPresets()[+b.dataset.p2Apply];
      if (!p || !E().setVp) return;
      const { name, ...patch } = p;
      E().setVp(patch);
      notify(`已套用配方「${name}」`);
    });
    host.querySelectorAll("[data-p2-del]").forEach(b => b.onclick = () => {
      const cur = loadPresets(), idx = +b.dataset.p2Del, gone = cur.splice(idx, 1)[0];
      savePresets(cur); renderPresetBar();
      if (gone) notify(`已刪除配方「${gone.name}」`);
    });
    const sb = host.querySelector("#p2PresetSave");
    if (sb) sb.onclick = () => {
      const inp = host.querySelector("#p2PresetName");
      const name = (inp && inp.value || "").trim();
      if (!name) { notify("請輸入配方名稱"); if (inp) inp.focus(); return; }
      const vp = E().getVp && E().getVp(); if (!vp) return;
      const cur = loadPresets().filter(p => p.name !== name);
      cur.push({ name, peMax: vp.peMax, yieldMin: vp.yieldMin, pbMax: vp.pbMax, filter: vp.filter, sectors: vp.sectors || [], sortKey: vp.sortKey, sortDir: vp.sortDir });
      savePresets(cur);
      if (inp) inp.value = "";
      renderPresetBar();
      notify(`已儲存配方「${name}」（PE≤${vp.peMax} · 殖利率≥${vp.yieldMin}% · PB≤${vp.pbMax}）`);
    };
  }

  /* Periodic lightweight injection guard (no heavy work when already mounted) */
  function tick() {
    injectReviewBar();
    injectSectorToggle();
    injectTimeMachine();
    renderPresetBar();
  }
  setInterval(tick, 1500);
  setTimeout(tick, 400);
})();
