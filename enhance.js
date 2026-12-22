/* Parity layer: public static version aligned with private Space (2026-12-21).
   Uses globals from index.html: M, CHIP, SECTOR_HIST, state, sectorOf, openStock,
   loadHistory, levels, chipAmt, streak, tempCalc, fmt, esc, yi, cls, signFmt, dateLabel.
   Watchlist/preferences stay in localStorage. Data gaps are labelled, never fabricated. */
(function(){
"use strict";
window.__enhanceLoaded="20261222z35";
const streakLabel=st=>st>=2?`法人連買 ${st} 日`:st===1?"法人買超 1 日":st===-1?"法人賣超 1 日":st<=-2?`法人連賣 ${-st} 日`:"法人持平 0 日";
if(window.__intraDbg){window.__intraDbg.enhance=true;if(window.__intraDebug)window.__intraDebug("enhance-loaded","");}
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const esc2=window.esc||(s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])));
const F=(n,d=0)=>(n!=null&&isFinite(Number(n)))?Number(n).toLocaleString("zh-TW",{minimumFractionDigits:d,maximumFractionDigits:d}):"—";
const SF=(n,d=2)=>{if(n==null||!isFinite(Number(n)))return"—";n=Number(n);const v=Math.abs(n)<0.5*Math.pow(10,-d)?0:n;return(v>0?"+":"")+F(v,d);};
const YI=n=>{if(n==null||!isFinite(Number(n)))return"—";let v=Number(n)/1e8;const d=Math.abs(v)>=99.95?0:1;if(Math.round(Math.abs(v)*10**d)===0)v=0;return(v>0?"+":"")+F(v,d)+" 億";};
const CL=n=>n>0?"up":n<0?"down":"muted";
const hl=(t,k)=>`<mark class="hl-${k}">${t}</mark>`;
/* Session wording decided once, at render time, from Taipei hour.
   Static HTML ships a neutral kicker so no wrong-session text flashes. */
function taipeiMinutes(){try{const p=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Taipei",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date());
  const g=t=>+(p.find(x=>x.type===t)||{}).value;return (g("hour")%24)*60+g("minute");}
  catch(e){const d=new Date();return d.getHours()*60+d.getMinutes();}}
function sessionKicker(){const m=taipeiMinutes();
  return m<540?"盤前速覽 · 上一交易日結構結論"
    :m<810?"盤中速覽 · 上一交易日定版結論"
    :"收盤後 30 秒 · 今日結構結論";}
function taipeiToday(){try{return new Intl.DateTimeFormat("en-CA",
  {timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit"})
  .format(new Date()).replace(/-/g,"");}catch(e){return "";}}
const mdOf=ymdStr=>ymdStr?String(ymdStr).slice(4,6)+"/"+String(ymdStr).slice(6,8):"";
const iTag=it=>window.intraTag?intraTag(it):"即時";
const iPct=(it,fb)=>window.intraPct?intraPct(it,fb):(it&&typeof it.pct==="number"?it.pct:fb);
/* ===== z26 humanized UX: watch toggle everywhere =====
   One state, clear label: ☆ 加入觀察 <-> ★ 觀察中（再點取消）.
   Used by value rows, stock detail, map, watch rows, batch. */
const isWatching=code=>(window.state?.watch||[]).some(w=>w.code===code);
function watchBtnLabel(on){return on?"★":"☆";} /* z28 icon-only, title/aria carry wording */
function _setText(el,v){if(el&&el.textContent!==v)el.textContent=v;}
function _setAttr(el,k,v){if(el&&el.getAttribute(k)!==v)el.setAttribute(k,v);}
function _syncOneWatchBtn(b,on,addTitle){
  _setText(b,watchBtnLabel(on));
  if(b.classList.contains("on")!==on)b.classList.toggle("on",on);
  if(!b.classList.contains("icon-btn"))b.classList.add("icon-btn");
  _setAttr(b,"aria-label",on?"觀察中，再點一次取消觀察":"加入觀察");
  _setAttr(b,"aria-pressed",on?"true":"false");
  const t=on?"再點一次取消觀察":addTitle;if(b.title!==t)b.title=t;
}
function syncWatchButtons(){
  qa("[data-add-watch]").forEach(b=>_syncOneWatchBtn(b,isWatching(b.dataset.addWatch),"加入觀察名單"));
  const dw=q("#addWatchBtn");
  if(dw&&window.detail&&detail.code)_syncOneWatchBtn(dw,isWatching(detail.code),"加入觀察");
  const mw=q("#mapAddWatch");
  if(mw&&mw.dataset.code)_syncOneWatchBtn(mw,isWatching(mw.dataset.code),"加入觀察");
}
function toggleWatch(code,note){
  if(!code)return false;
  const name=(window.M&&M.stocks[code]||{}).name||"";
  const before=JSON.stringify(state.watch);
  let on;
  if(isWatching(code)){state.watch=state.watch.filter(w=>w.code!==code);on=false;}
  else{state.watch.push({code,name,note:note||""});on=true;}
  save();
  if(window.renderWatch)renderWatch();
  if(window.renderPortfolio)renderPortfolio();
  if(typeof renderWatchParity==="function")renderWatchParity();
  if(typeof renderValueRows==="function"&&q("#tab-value")?.classList.contains("on"))renderValueRows();
  syncWatchButtons();
  if(window.toast)toast(on?`★ 已加入觀察：${code} ${name}（再點一次可取消）`
    :`已取消觀察：${code} ${name}`,()=>{
      state.watch=JSON.parse(before);save();
      if(window.renderWatch)renderWatch();
      if(window.renderPortfolio)renderPortfolio();
      if(typeof renderWatchParity==="function")renderWatchParity();
      if(typeof renderValueRows==="function"&&q("#tab-value")?.classList.contains("on"))renderValueRows();
      syncWatchButtons();});
  return on;
}
window.__toggleWatch=toggleWatch;window.__syncWatchButtons=syncWatchButtons;


/* theme + auto-hide bars */
const themePref=()=>localStorage.getItem("themePref")||localStorage.getItem("theme")||"light";
const applyTheme=()=>{const pref=themePref();
  document.documentElement.dataset.theme=pref==="system"
    ?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):pref;};
applyTheme();
try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(themePref()==="system")applyTheme();});}catch(e){}
const bar=q("#enh-bar")||document.createElement("span");bar.id="enh-bar";
bar.innerHTML=`<button class="btn iconbtn" id="enh-theme" type="button"></button><span id="enh-fresh" hidden></span>`;
const themeBtn=()=>{const pref=themePref();
  q("#enh-theme").textContent=pref==="light"?"☾ 深色":pref==="dark"?"◐ 跟隨系統":"☀ 淺色";
  q("#enh-theme").title="主題："+(pref==="system"?"跟隨系統":pref==="dark"?"深色":"淺色")+"（點按切換）";};themeBtn();
if(!bar.parentNode)q(".topin").appendChild(bar);
window.openSettings=()=>{qa("nav.bottom button").forEach(x=>x.classList.remove("on"));
  qa(".tab").forEach(t=>t.classList.toggle("on",t.id==="tab-about"));window.scrollTo({top:0});scheduleGloss();};
const nh=q("#notifyHeaderBtn");if(nh)nh.onclick=()=>{const b=q("#notifyBtn");if(b)b.click();};
q("#enh-theme").onclick=()=>{const cur=themePref();
  const next=cur==="light"?"dark":cur==="dark"?"system":"light";
  localStorage.setItem("themePref",next);localStorage.setItem("theme",next==="system"?"light":next);
  applyTheme();themeBtn();
  if(window.toast)toast("主題："+(next==="system"?"跟隨系統":next==="dark"?"深色":"淺色"));};
/* Auto-hide bars like Space: hide only after sustained scroll-down
   (accum >24px and y>160); show on scroll-up (accum <-12), near top/bottom
   (80px), tab switch, focus/interaction with bars, detail open, edge zones.
   Old logic (any downward tick past 140) left bars hidden indefinitely
   when scrolling stopped or switching to a shorter page. */
const showBars=()=>{document.body.classList.remove("bars-hidden");acc=0;};
window.__showBars=showBars;
let lastY=scrollY,acc=0;
addEventListener("scroll",()=>{const y=scrollY,d=y-lastY;lastY=y;
  const maxY=document.documentElement.scrollHeight-innerHeight;
  if(y<80||y>maxY-80||maxY<=0){showBars();return;}
  if(document.querySelector(".sheet.on")){showBars();return;}
  acc=(d>0)===(acc>0)?acc+d:d;
  if(acc>24&&y>160)document.body.classList.add("bars-hidden");
  else if(acc<-12)showBars();
},{passive:true});
["top","bottom"].forEach(side=>{const z=document.createElement("div");
  z.className="bar-edge "+side;z.setAttribute("aria-hidden","true");
  z.addEventListener("pointerenter",showBars);z.addEventListener("pointerdown",showBars);
  document.body.appendChild(z);});
document.addEventListener("focusin",e=>{
  if(e.target.closest("header.top,nav.bottom,.sheet"))showBars();});
document.addEventListener("pointerdown",e=>{
  if(e.target.closest("header.top,nav.bottom"))showBars();},{passive:true});

/* extra tabs: value / watch / map (Space parity), rename existing */
const main=q("main.wrap");
function addTab(id,html){let d=q("#tab-"+id);if(d)return d;d=document.createElement("div");d.className="tab";d.id="tab-"+id;d.innerHTML=html;main.appendChild(d);return d;}
addTab("value",`<section style="margin-top:6px"><div class="sec-head"><h2>價值候選（做多）</h2>
  <span class="muted small" id="valueHeadSub">載入中…</span></div>
  <div id="valueControls"></div><div class="card"><div class="rows" id="valueRows"><div class="muted"><span class="spin"></span> 候選池計算中（首次依門檻計算價位，稍候）…</div></div>
  <p class="small muted" id="valueMethod" style="line-height:1.7"></p></div></section>`);
addTab("watch",`<section style="margin-top:6px"><div class="sec-head"><h2>觀察股</h2>
  <span class="muted small">★ 再點可取消觀察；🔔 設定提醒（設定時顯示掛單參考）。資料只存本機</span></div>
  <div class="controls"><label><span class="vc-lab">排序</span><select id="watchSort">
    <option value="dist">距買入區（近→遠）</option><option value="pct">漲跌幅</option>
    <option value="streak">法人連買天數</option><option value="code">代號</option></select></label></div>
  <div class="card"><div class="rows" id="watchParityRows"><div class="muted">載入中…</div></div></div></section>`);
addTab("map",`<section style="margin-top:6px"><div class="sec-head"><h2>產業地圖</h2>
  <span class="muted small">總部縣市來自 TWSE/TPEx 公司基本資料；點圓圈顯示公司與供應商/客戶箭頭；搜尋客戶名（如 NVIDIA）反向找供應鏈</span></div>
  <div class="controls">
    <label>搜尋公司/海外客戶<input id="mapSearch" placeholder="例：台積電、2330"></label>
    <label>產業篩選<select id="mapIndustry"><option value="">全部產業</option></select></label>
  </div>
  <div id="mapBox"></div><div class="card" id="mapInfo" style="margin-top:12px">點任一圓圈顯示公司身分與箭頭。</div>
  <section><div class="sec-head"><h2>公司名單</h2><span class="muted small" id="mapListNote"></span></div>
  <div class="card"><div class="rows" id="mapRows"></div></div></section></section>`);

const nav=q("nav.bottom .in");
/* Space parity: exactly 6 tabs, same order/names; 持股/說明 folded out of nav */
const SPACE_TABS=[["decision","◎","總覽"],["value","◆","價值候選"],["watch","◍","觀察股"],
 ["sector","◐","族群潮汐"],["chip","⬡","策略"],["map","⌖","產業地圖"]];
const origBtns={};qa("nav.bottom button").forEach(b=>origBtns[b.dataset.tab]=b);
nav.innerHTML="";
SPACE_TABS.forEach(([id,icon,label])=>{
  let b=origBtns[id];
  if(!b){b=document.createElement("button");b.type="button";b.dataset.tab=id;}
  b.innerHTML=`<span>${icon}</span>${label}`;b.classList.toggle("on",id==="decision");
  nav.appendChild(b);
  b.onclick=()=>{showBars();qa("nav.bottom button").forEach(x=>x.classList.toggle("on",x===b));
    qa(".tab").forEach(t=>t.classList.toggle("on",t.id==="tab-"+id));
    document.body.classList.toggle("map-wide",id==="map");
    window.scrollTo({top:0});
    if(id==="value")renderValue();if(id==="watch")renderWatchParity();
    if(id==="map"){if(window.__MAP_V2&&!window.__MAP_V2.failed)window.__MAP_V2.render();else renderMap();}
    scheduleGloss();enhanceTide();};
});

/* global search: exact/prefix first, English aliases, recent + hot */
const SEARCH_ALIAS={tsmc:"2330",taiwansemiconductor:"2330",mediatek:"2454",foxconn:"2317",
  delta:"2308",umc:"2303",ase:"3711",quanta:"2382",wistron:"3231",wiwynn:"6669",
  gigabyte:"2376",asus:"2357",acer:"2353",chunghwa:"2412",fubon:"2881",cathay:"2882",
  evergreen:"2603",yangming:"2609",largan:"3008",realtek:"2379",novatek:"3034"};
const recentSearches=()=>{try{return JSON.parse(localStorage.getItem("tw-recent-search")||"[]");}catch(e){return[];}};
const pushRecent=code=>{try{const r=[code,...recentSearches().filter(c=>c!==code)].slice(0,6);
  localStorage.setItem("tw-recent-search",JSON.stringify(r));}catch(e){}};
window.__pushRecentSearch=pushRecent;
function searchRank(x,t){
  const code=x.code,name=x.name.toLowerCase(),sec=sectorOf(x.code).toLowerCase();
  if(code===t)return 0;
  if(SEARCH_ALIAS[t]===code)return 0;
  if(code.startsWith(t))return 1;
  if(name===t)return 2;
  if(name.startsWith(t))return 3;
  if(sec===t)return 3.5;
  if(code.includes(t))return 4;
  if(name.includes(t))return 5;
  if(sec.includes(t))return 6;
  return 99;
}
(function(){const inp=q("#globalSearch"),box=q("#searchResults");if(!inp||!box)return;
 const isEtf=c=>window.isEtfCode?window.isEtfCode(c):/^00\d{2,4}[A-Z]?$/i.test(String(c||""));
 const rowHtml=x=>{const it=window.intraOf?intraOf(x.code):null;
    const px=it?it.price:x.close;
    const pc=it?iPct(it,x.pct):x.pct;
    const staleOtc=x.market==="上櫃"&&x.tpexDate&&window.M&&M.date&&x.tpexDate<M.date;
    return `<div class="row search-row" tabindex="0" data-stock="${x.code}"><span><b>${x.code} ${esc2(x.name)}</b>${quickActionsHtml(x.code)}<div class="sub">${esc2(sectorOf(x.code))} · ${x.market||"上市"}${it?" · "+esc2(iTag(it)):(x.market==="上櫃"&&x.tpexDate?" · 上櫃收盤檔 "+x.tpexDate.slice(4,6)+"/"+x.tpexDate.slice(6,8)+(staleOtc?"（落後一日，今日價待最後成交更新）":""):"")}</div></span><b class="mono ${CL(pc)}">${pc>0?"▲":pc<0?"▼":""}${F(px,2)}（${SF(pc)}%）</b></div>`;};
 const sortKey=(a,b)=>a.r-b.r||((mcapOf(b.x.code,b.x.close)||b.x.amount||0)-(mcapOf(a.x.code,a.x.close)||a.x.amount||0));
 const render=()=>{
  const t=inp.value.trim().toLowerCase().replace(/\s+/g,"");
  if(!window.M||!M.list.length){box.hidden=false;box.innerHTML='<div class="muted small" style="padding:10px">行情載入中…</div>';return;}
  if(!t){
    const recent=recentSearches().map(c=>M.stocks[c]).filter(Boolean);
    const hot=["2330","2317","2454","2308","2382"].map(c=>M.stocks[c]).filter(Boolean)
      .filter(x=>!recent.some(r=>r.code===x.code));
    box.hidden=false;
    box.innerHTML=(recent.length?'<div class="search-sec">最近搜尋</div>'+recent.map(rowHtml).join(""):"")
      +'<div class="search-sec">熱門</div>'+hot.map(rowHtml).join("");
    return;}
  const allHits=M.list.map(x=>({x,r:searchRank(x,t)})).filter(o=>o.r<99);
  const stockHits=allHits.filter(o=>!isEtf(o.x.code)).sort(sortKey);
  const etfHits=allHits.filter(o=>isEtf(o.x.code)).sort(sortKey);
  let ordered=[];
  let html="";
  if(stockHits.length&&etfHits.length){
    if(etfHits[0].r===0){
      const eTop=etfHits.slice(0,6).map(o=>o.x),sTop=stockHits.slice(0,8).map(o=>o.x);
      ordered=eTop.concat(sTop);
      html='<div class="search-sec">ETF</div>'+eTop.map(rowHtml).join("")
        +'<div class="search-sec">個股</div>'+sTop.map(rowHtml).join("");
    }else{
      const sTop=stockHits.slice(0,8).map(o=>o.x),eTop=etfHits.slice(0,4).map(o=>o.x);
      ordered=sTop.concat(eTop);
      html='<div class="search-sec">個股</div>'+sTop.map(rowHtml).join("")
        +'<div class="search-sec">ETF</div>'+eTop.map(rowHtml).join("");
    }
  }else{
    ordered=(stockHits.length?stockHits:etfHits).slice(0,12).map(o=>o.x);
    html=ordered.map(rowHtml).join("");
  }
  const missing=ordered.filter(x=>!(window.BACKEND&&BACKEND.intraday[x.code])).map(x=>x.code);
  if(missing.length&&window.__requestIntraday)window.__requestIntraday(missing);
  box.hidden=false;
  box.innerHTML=ordered.length?html
   :`<div class="muted small" style="padding:10px">查無「${esc2(inp.value.trim())}」（上市＋上櫃主檔）。試試代號前綴（如 233）、名稱（如 台積）、英文別名（如 TSMC）或產業（如 半導體）。</div>`
     +["2330","2317","2454"].map(c=>M.stocks[c]).filter(Boolean).map(rowHtml).join("");};
 inp.addEventListener("input",render);
 inp.addEventListener("focus",()=>{if(!inp.value.trim())render();});
 box.addEventListener("click",e=>{const b=e.target.closest("[data-stock]");
   if(b){pushRecent(b.dataset.stock);const hd=q("header.top");if(hd)hd.classList.remove("search-open");const tb=q("#searchToggle");if(tb)tb.setAttribute("aria-expanded","false");}});
 document.addEventListener("click",e=>{if(!e.target.closest(".searchwrap")&&!e.target.closest("#searchToggle")){box.hidden=true;const hd=q("header.top");if(hd&&hd.classList.contains("search-open")){hd.classList.remove("search-open");const tb=q("#searchToggle");if(tb)tb.setAttribute("aria-expanded","false");}}});
})();
/* mobile compact header: search toggle + collapse statusbar on scroll */
(function(){const hd=q("header.top"),tb=q("#searchToggle"),inp=q("#globalSearch"),sb=q("#statusBar");
  if(tb&&hd&&inp){tb.addEventListener("click",()=>{
    const open=hd.classList.toggle("search-open");
    tb.setAttribute("aria-expanded",open?"true":"false");
    if(open){inp.focus();inp.dispatchEvent(new Event("focus"));}
    else{const box=q("#searchResults");if(box)box.hidden=true;}
  });}
  if(hd&&sb){addEventListener("scroll",()=>{
    const col=scrollY>40&&!sb.classList.contains("expanded")&&!hd.classList.contains("search-open");
    hd.classList.toggle("status-collapsed",col);
  },{passive:true});}
})();
/* fold portfolio management into watch tab (Space has no 持股 tab) */
(function(){const pf=q("#tab-portfolio"),wt=q("#tab-watch");if(!pf||!wt)return;
  const det=document.createElement("details");det.id="watchManage";det.style.marginTop="18px";
  det.innerHTML=`<summary class="btn" style="display:inline-block">管理觀察名單 / 備份 / 紀錄</summary>`;
  while(pf.firstChild)det.appendChild(pf.firstChild);
  wt.appendChild(det);pf.remove();})();
/* existing nav buttons must also deactivate parity tabs (their handler toggles all .tab) — ok */

/* strategy controls as dropdowns like Space */
(function(){const conv=(id,label)=>{const box=q(id);if(!box||box.tagName==="SELECT")return;
  const btns=[...box.querySelectorAll("button")];if(!btns.length)return;
  const sel=document.createElement("select");sel.id=box.id;sel.className="strat-select";
  sel.setAttribute("aria-label",label);
  btns.forEach(b=>{const o=document.createElement("option");
    o.value=b.dataset.period||b.dataset.screen;o.textContent=b.textContent;
    o.selected=b.classList.contains("on");sel.appendChild(o);});
  sel.onchange=()=>{const b=btns.find(x=>(x.dataset.period||x.dataset.screen)===sel.value);
    if(b)b.click();};
  box.replaceWith(sel);};
  const wrap=document.createElement("div");wrap.className="controls";
  const chip=q("#tab-chip");if(!chip)return;
  const sec=[...chip.querySelectorAll(":scope > section")].find(x=>x.querySelector("#screenRows"));
  if(sec){const c1=q("#screenPeriod"),c2=q("#screenTabs");
    const l1=document.createElement("label");l1.textContent="期間";
    const l2=document.createElement("label");l2.textContent="策略榜";
    if(c1){c1.replaceWith(wrap);wrap.appendChild(l1);l1.appendChild(c1);}
    if(c2){wrap.appendChild(l2);l2.appendChild(c2);}
    conv("#screenPeriod","策略榜期間");conv("#screenTabs","策略榜種類");}})();
/* settings entry without crowding header: discreet button at overview end */
(function(){const d=q("#tab-decision");if(!d)return;
  const b=document.createElement("button");b.type="button";b.className="btn settings-link";
  b.textContent="設定 · 安裝 App";b.onclick=()=>window.openSettings();
  d.appendChild(b);})();
/* strategy tab order: boards first like Space */
(function(){const chip=q("#tab-chip");if(!chip)return;const secs=[...chip.querySelectorAll(":scope > section")];
  if(secs.length>=3){chip.appendChild(secs[0]);chip.appendChild(secs[1]);}})();
/* glossary: dotted underline, first occurrence per tab view */
const G={"本益比":"股價÷每股盈餘。越低通常越便宜，但獲利在高峰時會失真。","殖利率":"股利÷股價。越高領息越多，要確認股利來源穩定。","淨值比":"股價÷每股淨值。低於 1 代表股價低於帳面價值。","月線":"近 20 日平均價。站上偏強、跌破偏弱。","季線":"近 60 日平均價，中期趨勢分界。","法人":"外資、投信、自營商等機構。連買代表機構持續進場。","融資":"向券商借錢買股。融資暴增代表散戶槓桿高，跌時易多殺多。","融資維持率":"擔保品價值÷融資借款。太低會被追繳補錢。","追繳":"融資維持率不足，券商要求補繳保證金。","籌碼":"股票在誰手上、買賣力道如何。","停損":"跌到預設價就出場，先控制虧損。","停利":"漲到目標分批出場，鎖定獲利。","買入區":"評估後價格合理、可分批買的區間。","追價上限":"超過就不追，避免買在情緒高點。","風險報酬比":"潛在獲利÷潛在虧損。越高代表賠小賺大。","ROE":"股東權益報酬率。用股東的錢賺錢的效率。","ETF":"一籃子股票的基金，可像股票買賣。","大戶":"持股比例高的大股東，集保每週公布。","連買":"法人連續多日買超。","P/C":"選擇權賣權/買權未平倉比。偏高代表避險需求高。","VIX":"美股恐慌指數。越高市場越害怕。","處置股":"交易異常被證交所處置，撮合變慢、可能要預收款。","除息":"發股利當天股價扣除股利金額。","正2":"兩倍槓桿 ETF，每日重置，長期持有會耗損。","蓄勢待發":"量價與籌碼轉強但尚未突破的狀態整理，非買賣建議。","市值":"股價×股數，公司總價值。","EPS":"每股盈餘：公司一年賺的錢平均分給每一股多少。","綜合評分":"價值分與品質分加權後的排序分數，不是買進建議。","品質分":"看獲利、ROE、營收與負債等體質的評分。","週轉率":"成交量÷流通股數，代表交易熱度。"};
let glossTimer=null;
function gloss(){
  const active=q(".tab.on");if(!active)return;
  active.querySelectorAll(".gloss").forEach(s=>s.replaceWith(document.createTextNode(s.textContent)));
  const seen=new Set();
  const walk=document.createTreeWalker(active,NodeFilter.SHOW_TEXT,{acceptNode:n=>
    n.parentElement.closest('script,style,button,select,input,textarea,.gloss,[role="button"],.bar-tap,.score-tap,.pbar,.pbar-slot,.idxbar,.gauge')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
  for(const n of nodes){for(const term in G){if(seen.has(term))continue;
    const i=n.nodeValue.indexOf(term);if(i<0)continue;seen.add(term);
    const span=document.createElement("span");span.className="gloss";span.textContent=term;
    span.setAttribute("role","button");span.setAttribute("tabindex","0");
    span.setAttribute("aria-label",term+" 名詞解釋");span.title="點看名詞解釋";
    span.onclick=e=>{e.stopPropagation();e.preventDefault();showGloss(term);};
    span.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();showGloss(term);}};
    const after=n.splitText(i);after.nodeValue=after.nodeValue.slice(term.length);
    n.parentNode.insertBefore(span,after);break;}}
}
function showGloss(term){
  let sh=q("#glossSheet");
  if(!sh){sh=document.createElement("div");sh.id="glossSheet";sh.className="sheet";
    sh.innerHTML=`<div class="box"><div class="kicker">名詞解釋 · 新手版</div>
    <h2 id="glossTitle" style="margin:6px 0"></h2><p id="glossBody" style="line-height:1.8"></p>
    <p class="small muted">怎麼看：先看數值高低代表什麼，再看它跟價格/法人動向是否一致；單一指標不要單獨下決定。</p>
    <button type="button" class="btn primary" id="glossClose" style="width:100%">知道了</button></div>`;
    document.body.appendChild(sh);
    sh.onclick=e=>{if(e.target===sh)sh.classList.remove("on");};
    sh.querySelector("#glossClose").onclick=()=>sh.classList.remove("on");}
  q("#glossTitle").textContent=term;q("#glossBody").textContent=G[term];
  sh.classList.add("on");
}
function scheduleGloss(){clearTimeout(glossTimer);glossTimer=setTimeout(gloss,600);}

/* ---------- Fundamentals (TWSE OpenAPI via snapshot / data file) ----------
   openapi.twse.com.tw sends no CORS header, so the browser cannot fetch it
   directly; scripts/update_snapshot.py embeds compact rows in the snapshot
   and writes data/financials.json. Rows: [eps, roe%, revYoY%, debt%, shares]. */
window.FIN={loaded:false,byCode:{},asof:"",period:"",revPeriod:"",version:0};
function ingestFin(fin){
  if(!fin||!fin.rows||window.FIN.loaded)return false;
  window.FIN={loaded:true,byCode:fin.rows,asof:fin.asof||"",period:fin.period||"",
    revPeriod:fin.rev_period||"",version:window.FIN.version+1};
  try{localStorage.setItem("tw-fin-v1",JSON.stringify(fin));}catch(e){}
  return true;
}
let finFetchStarted=false;
function loadFinancials(){
  if(window.FIN.loaded)return;
  if(window.SNAP&&SNAP.financials&&ingestFin(SNAP.financials))return;
  if(finFetchStarted)return;finFetchStarted=true;
  fetchJSON2("data/financials.json?ts="+Date.now(),8000).then(ingestFin).catch(()=>{
    try{const c=JSON.parse(localStorage.getItem("tw-fin-v1")||"null");
      if(c)ingestFin(c);}catch(e){}
  });
}
const finOf=code=>{const r=window.FIN.byCode[code];
  return r?{eps:r[0],roe:r[1],rev:r[2],debt:r[3],shares:r[4]}:null;};
const mcapOf=(code,px)=>{const f=finOf(code);
  return f&&f.shares&&isFinite(px)?px*f.shares:null;};


/* ---------- Click any bar: interval values + plain meaning ---------- */
const barInfoAttr=o=>` data-barinfo="${encodeURIComponent(JSON.stringify(o))}" tabindex="0" role="button" aria-haspopup="dialog" title="點看區間數值與意義"`;
function showBarInfo(info){
  let ov=q("#barInfoOv");
  if(!ov){ov=document.createElement("div");ov.id="barInfoOv";ov.className="barinfo-ov";
    ov.innerHTML=`<div class="barinfo-box" role="dialog" aria-modal="true"></div>`;
    document.body.appendChild(ov);
    ov.addEventListener("click",e=>{if(e.target===ov||e.target.closest("[data-barinfo-close]"))closeBarInfo();});}
  const seg=info.segments||[];
  ov.querySelector(".barinfo-box").innerHTML=`
    <div class="barinfo-head"><h3>${esc2(info.title||"區間說明")}</h3>
      <button type="button" class="btn" data-barinfo-close>關閉</button></div>
    ${info.current?`<p class="barinfo-current">${info.current}</p>`:""}
    ${info.intro?`<p class="barinfo-intro">${esc2(info.intro)}</p>`:""}
    ${info.components&&info.components.length?`<h4 class="barinfo-h">怎麼算的（逐項代入）</h4>
    <div class="barinfo-comps">${info.components.map(c=>`<div class="barinfo-comp">
      <span class="barinfo-comp-main"><b>${esc2(c.name)}</b>
      ${c.detail?`<span class="barinfo-mean">${esc2(c.detail)}</span>`:""}</span>
      <b class="mono barinfo-pts">${esc2(c.points||"")}</b></div>`).join("")}</div>`:""}
    ${info.formula?`<p class="barinfo-formula mono">${esc2(info.formula)}</p>`:""}
    ${seg.length?`<h4 class="barinfo-h">分數區間代表什麼</h4>`:""}
    <div class="barinfo-segs">${seg.map(s=>`<div class="barinfo-seg${s.active?" active":""}">
      <span class="barinfo-dot" style="background:${s.color||"var(--muted)"}"></span>
      <span class="barinfo-main"><b>${esc2(s.name)}</b> <span class="mono">${esc2(s.range||"")}</span>
      ${s.active?'<mark class="hl-warn">目前在這裡</mark>':""}
      <span class="barinfo-mean">${esc2(s.meaning||"")}</span></span></div>`).join("")}</div>
    ${info.note?`<p class="small muted" style="line-height:1.7">${esc2(info.note)}</p>`:""}`;
  ov.classList.add("on");document.body.classList.add("barinfo-open");
  const b=ov.querySelector("[data-barinfo-close]");if(b)b.focus({preventScroll:true});
}
function closeBarInfo(){const ov=q("#barInfoOv");if(ov)ov.classList.remove("on");
  document.body.classList.remove("barinfo-open");}
document.addEventListener("keydown",e=>{
  if(e.key!=="Escape")return;
  const bi=q("#barInfoOv");if(bi&&bi.classList.contains("on")){closeBarInfo();return;}
  const gl=q("#glossSheet");if(gl&&gl.classList.contains("on")){gl.classList.remove("on");return;}
  const sh=q("#sheet");if(sh&&sh.classList.contains("on")){
    closeSheet();
    if(location.hash.startsWith("#/stock/")){
      const act=q(".tab.on");const id=act?act.id.replace("tab-",""):"decision";
      history.replaceState(null,"","#/"+id);
    }return;}
  const sr=q("#searchResults"),hdTop=q("header.top");
  if((sr&&!sr.hidden)||(hdTop&&hdTop.classList.contains("search-open"))){
    e.preventDefault();
    if(sr)sr.hidden=true;
    if(hdTop)hdTop.classList.remove("search-open");
    const tb=q("#searchToggle");if(tb)tb.setAttribute("aria-expanded","false");
    const inp=q("#globalSearch");if(inp)inp.blur();return;}
  const ms=qa(".multi.open");if(ms.length){ms.forEach(m=>{m.classList.remove("open");
    const mb=m.querySelector(":scope > button");if(mb)mb.setAttribute("aria-expanded","false");});return;}
});
/* Capture phase: bar tap wins over the row's open-stock click. */
document.addEventListener("click",e=>{
  const el=e.target.closest&&e.target.closest("[data-barinfo]");
  if(!el)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  try{showBarInfo(JSON.parse(decodeURIComponent(el.dataset.barinfo)));}catch(_){}
},true);
document.addEventListener("keydown",e=>{
  if(e.key!=="Enter"&&e.key!==" ")return;
  const el=e.target.closest&&e.target.closest("[data-barinfo]");
  if(!el)return;e.preventDefault();e.stopPropagation();
  try{showBarInfo(JSON.parse(decodeURIComponent(el.dataset.barinfo)));}catch(_){}
},true);
const distPct=(price,v)=>(v-price)/price*100;
function priceBarInfo(price,lv,state){
  const d=v=>`${F(v,2)}（距現價 ${SF(distPct(price,v),1)}%）`;
  return {title:"價格位置 bar",
    current:`現價 <b class="mono">${F(price,2)}</b> · ${esc2(state)}。點 bar 只看說明，不會開啟個股頁。`,
    segments:[
      {name:"停損下（深綠）",range:`< ${F(lv.stop,2)}`,color:"rgba(23,122,85,.85)",
       active:price<=lv.stop,
       meaning:`已跌破停損 ${d(lv.stop)}：原進場理由失效，依紀律出場/減碼，不要攤平硬凹。`},
      {name:"停損–買入區（淺綠）",range:`${F(lv.stop,2)} – ${F(lv.buyLo,2)}`,color:"rgba(58,169,126,.40)",
       active:price>lv.stop&&price<lv.buyLo,
       meaning:`低於買入區下緣、還在停損之上。便宜但接近停損，謹慎分批、先確認不是基本面轉壞。`},
      {name:"買入區（紅）",range:`${F(lv.buyLo,2)} – ${F(lv.buyHi,2)}`,color:"rgba(224,90,107,.70)",
       active:price>=lv.buyLo&&price<=lv.buyHi,
       meaning:`計畫分批進場的價格帶。下緣距現價 ${SF(distPct(price,lv.buyLo),1)}%、上緣距現價 ${SF(distPct(price,lv.buyHi),1)}%。在區內才依計畫分批，區外不追。`},
      {name:"追價區（黃）",range:`${F(lv.buyHi,2)} – ${F(lv.chase,2)}`,color:"rgba(232,179,60,.65)",
       active:price>lv.buyHi&&price<=lv.chase,
       meaning:`已高於買入區、未過追價上限 ${d(lv.chase)}。新買成本變差、停損距離拉大；已有部位續抱觀察，新部位等回買入區較划算。`},
      {name:"追價後（灰藍）",range:`> ${F(lv.chase,2)}`,color:"rgba(100,116,139,.45)",
       active:price>lv.chase,
       meaning:`高於追價上限，不追價（灰藍段不是買入區）。停利1 ${d(lv.tp1)}、目標 ${d(lv.tp2)}：接近/到達時考慮分批停利或上移停損保護獲利。`}],
    note:`關鍵價位：停損 ${F(lv.stop,2)} · 買入區 ${F(lv.buyLo,2)}–${F(lv.buyHi,2)} · 追價上限 ${F(lv.chase,2)} · 停利1 ${F(lv.tp1,2)} · 目標 ${F(lv.tp2,2)}。公式：買入區下緣＝近20日低點第25百分位，上緣＝min(max(下緣×1.03, MA20×0.99), 錨點收盤×1.02)；停損＝下緣×0.97；追價上限＝上緣×1.03；目標＝${esc2(lv.targetBasis||"近60日高點第15百分位（壓力位）")}；停利1＝上緣＋(上緣−停損)×1.5。錨點：${esc2(lv.anchorDate||"最新收盤")} 收盤 ${lv.anchorClose?F(lv.anchorClose,2):"—"}。距買入區上緣＝(現價−上緣)/上緣（正=高於上緣），全站同一口徑。bar 為線性價格刻度。目標是壓力位公式、非預測、無保證期限（距現價 +8% 者為統一公式現價×1.08）。`};
}


/* ---------- Click any score: calculation + intro + interval meaning ---------- */
const scoreAttr=o=>barInfoAttr(o).replace('title="點看區間數值與意義"','title="點看分數怎麼算"');
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const pts=v=>(v>0?"+":"")+F(v,1)+" 分";
function scoreBands(score,defs){return defs.map(d=>({name:d[0],range:d[1],color:d[2],
  active:score>=d[3]&&score<d[4],meaning:d[5]}));}
const VALUE_BANDS=s=>scoreBands(s,[
 ["偏低","0 – 40","#2ebd85",0,40,"便宜程度/體質綜合不突出，排序靠後；不代表不能買，要看買入區與便宜原因。"],
 ["中段","40 – 60","#f0b90b",40,60,"中規中矩：有便宜或體質優勢，但另一邊普通，進場前逐項看警示。"],
 ["不錯","60 – 75","#f08a4b",60,75,"便宜與體質兼具，值得優先研究；仍要等價格進買入區、不追高。"],
 ["突出","75 – 100","#f6465d",75,101,"排序最前面：特別便宜或體質特別好。先查便宜原因（獲利高峰/一次性收益最常見），確認不是陷阱再談進場。"]]);
function qualityParts(x){
  const fin=x.fin;
  if(fin&&(fin.eps!=null||fin.roe!=null)){
    const c=[{name:"起跳分",detail:"品質分基準",points:"50 分"}];
    if(fin.eps!=null)c.push({name:"EPS 貢獻",detail:`EPS ${F(fin.eps,2)} ×2，夾在 −15~+15（賺錢能力）`,points:pts(clampN(fin.eps*2,-15,15))});
    else c.push({name:"EPS 貢獻",detail:"EPS 缺口，未計入（不補分）",points:"0 分"});
    if(fin.roe!=null)c.push({name:"ROE 貢獻",detail:`(ROE ${F(fin.roe,1)}% −8) ×0.8，夾在 −15~+20（用股東的錢賺錢效率）`,points:pts(clampN((fin.roe-8)*0.8,-15,20))});
    else c.push({name:"ROE 貢獻",detail:"ROE 缺口（金融業財報表不同或待補），未計入",points:"0 分"});
    if(fin.rev!=null)c.push({name:"營收成長貢獻",detail:`累計營收 YoY ${SF(fin.rev,1)}% ×0.2，夾在 −10~+10`,points:pts(clampN(fin.rev*0.2,-10,10))});
    else c.push({name:"營收成長貢獻",detail:"營收 YoY 缺口，未計入",points:"0 分"});
    if(fin.debt!=null)c.push({name:"負債扣分",detail:`負債比 ${F(fin.debt,0)}%，超過 50% 的部分 ×0.5，上限扣 20（借錢太多扣分）`,points:pts(-clampN((fin.debt-50)*0.5,0,20))});
    else c.push({name:"負債扣分",detail:"負債比缺口，未扣分（不造假）",points:"0 分"});
    return c;
  }
  const roeProxy=x.v&&x.v.pe>0?x.v.pb/x.v.pe*100:NaN;
  return [{name:"起跳分（代理）",detail:"財報未載入/不足時的代理算法",points:"40 分"},
   {name:"推估 ROE 貢獻",detail:`PB÷PE 推估 ROE ${isFinite(roeProxy)?F(roeProxy,1)+"%":"—"}，上限 +30`,points:pts(Math.min(30,roeProxy||0))},
   {name:"成交金額貢獻",detail:`成交金額 ${F(x.s.amount/1e8,1)} 億，流動性代理，上限 +20`,points:pts(Math.min(20,Math.log10(Math.max(1,x.s.amount))-7)*8)}];
}
function valueScoreInfo(x){
  const v=x.v,pct=x.s.pct;
  const dip=pct>=-3&&pct<=1?3:0,chase=pct>3?Math.min(12,(pct-3)*2.5):0;
  const raw=40+(12-v.pe)*2.2+(v.yield-4)*4+(1.5-v.pb)*14+dip-chase;
  return {title:`綜合評分怎麼算 · ${x.s.code} ${x.s.name}`,
   current:`綜合評分 <b class="mono">${F(x.composite,1)} /100</b>（價值分 ${x.score}、品質分 ${x.quality}）。點分數只看說明，不會開啟個股頁。`,
   intro:"綜合評分是價值候選的排序分數：價值分看「便不便宜」，品質分看「體質好不好」，加權後排序。分數高只代表優先研究，不是買進建議——便宜常有便宜的原因。",
   components:[
    {name:"價值分 · 起跳分",detail:"價值分基準",points:"40 分"},
    {name:"價值分 · 本益比 PE",detail:`(12 − PE ${F(v.pe,1)}) ×2.2，PE 越低越便宜、加分越多`,points:pts((12-v.pe)*2.2)},
    {name:"價值分 · 殖利率",detail:`(殖利率 ${F(v.yield,1)}% −4) ×4，領息越多加分越多`,points:pts((v.yield-4)*4)},
    {name:"價值分 · 淨值比 PB",detail:`(1.5 − PB ${F(v.pb,2)}) ×14，股價相對帳面價值越低加分越多`,points:pts((1.5-v.pb)*14)},
    {name:"價值分 · 當日漲跌調整",detail:dip?`今日 ${SF(pct,2)}% 在 −3%~+1% 回檔區，加 3 分（跌下來比較便宜）`:chase?`今日漲 ${SF(pct,2)}% 超過 3%，扣追高分 (漲幅−3)×2.5、上限 12`:`今日 ${SF(pct,2)}%，不在加分/扣分區`,points:pts(dip-chase)},
    {name:"價值分小計",detail:`原始 ${F(raw,1)} 分，四捨五入並夾在 0–99`,points:x.score+" 分"},
    ...qualityParts(x).map(c=>({...c,name:"品質分 · "+c.name})),
    {name:"品質分小計",detail:"逐項加總後夾在 0–100",points:x.quality+" 分"}],
   formula:`綜合評分 =（價值分 ${x.score} + 品質分 ${x.quality}×0.3）÷1.3 = ${F(x.composite,1)}（價值分權重約 77%、品質分約 23%）`,
   segments:VALUE_BANDS(x.composite),
   note:"門檻（PE/殖利率/PB）放寬時公式錨點不變，分數可跨門檻比較。EPS≤0 或負債比>85%（非金融）直接排除、不進候選池。評分是篩選排序，不是買進建議。"};
}
function signalScoreParts(x){
  const amtYi=Math.abs(x.amt||0)/1e8;
  return {stPts:Math.min(20,x.st*4),pctPts:clampN(x.s.pct*2,-10,15),
    amtPts:amtYi>=10?8:amtYi>=3?5:amtYi>=1?3:amtYi>=0.3?1:0,
    pePts:(x.v&&x.v.pe>0)?(x.v.pe<=10?8:x.v.pe<=15?5:x.v.pe<=20?2:0):0};}
function signalScoreInfo(x){
  const {stPts,pctPts,amtPts,pePts}=signalScoreParts(x);
  return {title:`訊號分怎麼算 · ${x.s.code} ${x.s.name}`,
   current:`訊號分 <b class="mono">${x.score} /100</b> · ${streakLabel(x.st)} · 法人最新日估算 ${YI(x.amt)}（股數×收盤價）。`,
   intro:"訊號分是總覽第三幕的排序分數，看三件事：法人有沒有連續買（籌碼）、今天漲跌（趨勢）、估值便不便宜。只在法人連買≥2 日且金額達門檻的股票裡排序，不是買進建議。",
   components:[
    {name:"起跳分",detail:"基準",points:"50 分"},
    {name:"法人連買/連賣",detail:`${streakLabel(x.st)}，連買每天 +4（上限 +20）；賣超不加分`,points:pts(stPts)},
    {name:"今日漲跌",detail:`今日 ${SF(x.s.pct,2)}% ×2，夾在 −10~+15（趨勢方向）`,points:pts(pctPts)},
    {name:"法人金額力道",detail:`法人最新日估算 ${YI(x.amt)}，≥10億 +8、≥3億 +5、≥1億 +3、≥0.3億 +1（避免分數全擠在 80 上下）`,points:pts(amtPts)},
    {name:"估值",detail:x.v?`PE ${F(x.v.pe,1)}，≤10 +8、≤15 +5、≤20 +2、>20 不加分`:"估值資料缺口，不加分",points:pts(pePts)}],
   formula:`訊號分 = 50 ${pts(stPts)} ${pts(pctPts)} ${pts(amtPts)} ${pts(pePts)}，夾在 0–99 = ${x.score}（分數分布已校準：連買天數相同時，金額與估值拉開差距）`,
   segments:scoreBands(x.score,[
    ["偏弱","0 – 60","#2ebd85",0,60,"連買天數或趨勢不強，訊號普通，先觀察。"],
    ["中段","60 – 75","#f0b90b",60,75,"籌碼或趨勢有一邊突出，點開看價格 bar 是否在買入區。"],
    ["偏強","75 – 100","#f6465d",75,101,"連買、趨勢、估值多邊同向，優先研究；高於追價上限仍不追價。"]]),
   note:"法人金額以股數×收盤價估算。狀態整理，非買賣建議。"};
}
function tempScoreInfo(t){
  const comps=[{name:"起跳分（中性）",detail:"50 分 = 多空拉鋸",points:"50 分"}];
  const md=d=>d?String(d).replace(/-/g,"").slice(4,6)+"/"+String(d).replace(/-/g,"").slice(6,8):"";
  try{
    if(window.M&&M.breadth&&(M.breadth.up+M.breadth.down)>0){const r=M.breadth.up/(M.breadth.up+M.breadth.down);
      comps.push({name:"漲跌家數比",detail:`上漲 ${M.breadth.up} / 下跌 ${M.breadth.down} 家（${md(M.date)}，上漲比 ${F(r*100,0)}%），(比−50%)×40，權重 ±20`,points:pts((r-0.5)*40)});}
    if(window.M&&M.index)comps.push({name:"指數漲跌",detail:`指數 ${SF(M.index.pct,2)}%（${md(M.date)} 收盤定版），每 1% 約 ±8、上限 ±16`,points:pts(clampN(M.index.pct*8,-16,16))});
    if(window.M&&isFinite(M.foreignNet)&&M.foreignDate===M.date)comps.push({name:"外資現貨買賣超",detail:`外資 ${YI(M.foreignNet)}（BFI82U ${md(M.foreignDate)}），每 100 億 ±4、上限 ±10`,points:pts(clampN(M.foreignNet/1e8/100*4,-10,10))});
    else if(window.M)comps.push({name:"外資現貨買賣超",detail:`判斷日尚未公布${M.foreignStale?"（最新 "+md(M.foreignStale.date)+" "+YI(M.foreignStale.net)+"）":""}，未計入、不補分`,points:"未計入"});
    if(window.M&&isFinite(M.marginChg)&&M.marginDate===M.date)comps.push({name:"融資變化",detail:`融資${M.marginChg>0?"增加":M.marginChg<0?"減少":"無變化"} ${YI(M.marginChg)}（${md(M.marginDate)}），方向分 ±4（散戶槓桿）`,points:pts(M.marginChg>0?4:M.marginChg<0?-4:0)});
    else if(window.M)comps.push({name:"融資變化",detail:`判斷日尚未公布（晚間公布）${M.marginStale?"，最新 "+md(M.marginStale.date):""}，未計入`,points:"未計入"});
    const futYmd=window.TAIFEX?String(TAIFEX.futDate||"").replace(/-/g,""):"";
    if(window.TAIFEX&&isFinite(TAIFEX.futNet)&&futYmd&&window.M&&futYmd===M.date)
      comps.push({name:"外資台指期淨部位",detail:`淨部位 ${F(TAIFEX.futNet)} 口（期交所 ${md(futYmd)}），每 1 萬口 ±1、上限 ±5（期貨方向）`,points:pts(clampN(TAIFEX.futNet/10000,-5,5))});
    else if(window.TAIFEX)comps.push({name:"外資台指期淨部位",detail:isFinite(TAIFEX.futNet)
      ?`最新 ${md(futYmd)} ${F(TAIFEX.futNet)} 口，非判斷日（舊資料），未計入溫度`
      :"資料缺口，未計入",points:"未計入"});
  }catch(_){}
  const missW=t.missWeight!=null?t.missWeight:0;
  return {title:"市場溫度怎麼算",
   current:`目前 <b class="mono">${t.score} /100</b> · ${esc2(t.label)} · 計入 ${t.counted||"—"}/5 分項${t.missing&&t.missing.length?"（缺 "+t.missing.join("、")+"，暫定、不補分；缺項補齊後最多再變動 ±"+missW+" 分）":""}。`,
   intro:"市場溫度把大盤氣氛濃縮成 0–100 分：50 是中性，越高越熱、越低越冷。它決定今天出手力道（保守/順勢/不追高），不是預測漲跌。分項只計入與判斷日同日的資料，舊資料只標示、不計分。",
   components:comps,
   formula:`溫度 = 50 ＋ 已計入分項加總，夾在 0–100 = ${t.score}（權重：漲跌家數 ±20、指數 ±16、外資 ±10、融資 ±4、期貨 ±5）`,
   segments:scoreBands(t.score,[
    ["冰點區","0 – <25","#2ebd85",0,25,"市場很冷、賣壓重。分批觀察買入區，不一次押滿，也不因恐慌亂砍好股。"],
    ["偏空","25 – <42","#7ac74f",25,42,"氣氛偏弱，新部位保守、停損收緊，等回升或進買入區。"],
    ["中性","42 – <58","#f0b90b",42,58,"多空拉鋸，照個股買入區與紀律操作，不靠大盤加碼。"],
    ["偏多","58 – <75","#f08a4b",58,75,"氣氛偏熱、順勢有利，仍只在買入區分批、不追價。"],
    ["過熱區","75 – 100","#f6465d",75,101,"過熱留意追高：新買成本差、回檔風險大，已有部位考慮上移停損/分批停利。"]]),
   note:"組成原文："+(t.why||"")+"。缺項未計入、不補分，結論為暫定。溫度是紀律參考，不是預測。"};
}
function themeGradeInfo(t){
  const breadth=t.total?t.buy/t.total*100:NaN;
  return {title:`主題熱度 ${t.grade} 級怎麼分 · ${t.name}`,
   current:`${esc2(t.name)} 目前 <b>${t.grade} 級</b> · 法人 ${YI(t.amt)} · 板塊漲跌 ${SF(t.pct,1)}% · 買超家數 ${t.buy}/${t.total} 檔（${F(breadth,0)}%）。`,
   intro:"主題熱度 A–D 是族群分級，不是分數：看法人有沒有買、股價有沒有跟上、是不是多數股票一起被買。三個都強才是 A。",
   components:[
    {name:"法人金額",detail:`${YI(t.amt)}，${t.amt>0?"買超（資金進來）":"賣超（資金離開）"}`,points:t.amt>0?"買超":"賣超"},
    {name:"板塊漲跌",detail:`${SF(t.pct,1)}%，A 級要漲 ≥2%`,points:SF(t.pct,1)+"%"},
    {name:"買超家數比",detail:`${t.buy}/${t.total} 檔被法人買（${F(breadth,0)}%），A 級要 ≥60%（多數同步）`,points:F(breadth,0)+"%"}],
   formula:"A＝買超＋漲≥2%＋家數≥60%；B＝買超且上漲（未達 A）；C＝買超但下跌；D＝賣超",
   segments:["A","B","C","D"].map(g=>({name:g+" 級",range:g==="A"?"三強":g==="B"?"買超跟漲":g==="C"?"買超未動":"賣超",
     color:{A:"#f6465d",B:"#f08a4b",C:"#f0b90b",D:"#2ebd85"}[g],active:t.grade===g,
     meaning:{A:"資金、股價、廣度三強，族群共識最強，優先在族群內挑買入區個股。",
       B:"法人買、股價跟上但未達 A 門檻，方向對，等廣度/漲幅確認。",
       C:"法人買但股價未動，可能是潛伏佈局，也可能買不動，先觀察不急。",
       D:"法人賣超/退潮，避開或減碼，等資金回流再看。"}[g]})),
   note:"依等級再依金額排序，B 級金額可能大於 A 級。法人金額以股數×收盤價估算。"};
}
function strategyScoreInfo(s,kind,P,amt,mult){
  const st=window.CHIP&&CHIP.loaded?streak(s.code):0;
  const names={buyDip:"買多漲少",contra:"逆勢買超",sellDip:"賣多跌少",contraSell:"逆勢賣超",anomaly:"個股異常"};
  const cond={buyDip:"法人買超且今日漲幅 <1%（買了還沒漲）",contra:"法人買超且今日下跌（逆勢承接）",
    sellDip:"法人賣超且今日跌幅 >−1%（賣了還沒跌）",contraSell:"法人賣超且今日上漲（逆勢出貨）",
    anomaly:"今日法人金額是平常的數倍（異常放大）"}[kind]||"";
  if(kind==="anomaly")return {title:`異常倍數怎麼算 · ${s.code} ${s.name}`,
   current:`異常 <b class="mono">${mult>=99?">99":F(mult,1)} 倍</b> · ${P} 日法人估算 ${YI(amt)} · ${streakLabel(st)}。`,
   intro:"異常倍數看「今天法人動作是不是突然放大」：跟這檔股票自己平常比，不是跟別人比。倍數越大，越值得查原因（利多、換股、一次性調節都有可能）。",
   components:[
    {name:"分子：本期法人金額",detail:`近 ${P} 日外資+投信股數×收盤價估算`,points:YI(amt)},
    {name:"分母：平常金額",detail:"前幾日平均法人金額×期間天數（平常水準）",points:"見公式"},
    {name:"門檻",detail:"平常金額 ≥1,000 萬且本期 >3,000 萬才入榜，避免小金額假異常；倍數封頂 99",points:"—"}],
   formula:`異常倍數 = |本期法人金額| ÷ 平常金額 = ${mult>=99?">99（封頂）":F(mult,1)+" 倍"}`,
   segments:scoreBands(Math.min(mult,99),[
    ["略放大","1 – 3 倍","#f0b90b",0,3,"比平常活躍一點，常見波動，先看方向與連續天數。"],
    ["明顯異常","3 – 10 倍","#f08a4b",3,10,"法人動作明顯放大，查消息與是否連續，不要只看一天。"],
    ["極端異常","10 倍以上","#f6465d",10,100,"極端放大，常是一次性調節或重大事件，先查原因再談進場。"]]),
   note:"法人金額以股數×收盤價估算（外資+投信）。異常不代表方向，買超異常與賣超異常意義相反。"};
  return {title:`策略榜金額怎麼算 · ${s.code} ${s.name}`,
   current:`${names[kind]||"策略榜"} · ${P} 日法人估算 <b class="mono">${YI(amt)}</b> · 今日 ${SF(s.pct,2)}% · ${streakLabel(st)}。`,
   intro:`策略榜「${names[kind]||""}」的排序依據是法人金額：${cond}的股票裡，法人買賣金額越大排越前面。金額是估算值，用來排序與看力道，不是精確成交金額。`,
   components:[
    {name:"法人股數",detail:`近 ${P} 日外資+投信買賣超股數累計`,points:P+" 日累計"},
    {name:"換算金額",detail:"股數 × 最新收盤價（估算口徑，全榜一致）",points:YI(amt)},
    {name:"入榜條件",detail:cond,points:"符合"},
    {name:"連續天數",detail:`${streakLabel(st)}，連續比單日可靠`,points:st===0?"0 日":(st>0?"+":"")+st+" 日"}],
   formula:`法人估算金額 =（外資+投信買賣超股數）× 收盤價，近 ${P} 日累計 = ${YI(amt)}`,
   segments:scoreBands(Math.abs(amt)/1e8,[
    ["小額","< 0.3 億","#2ebd85",0,0.3,"金額小，訊號弱，容易是雜訊。"],
    ["中額","0.3 – 1 億","#f0b90b",0.3,1,"有一定力道，配合連續天數與買入區看。"],
    ["大額","1 億以上","#f6465d",1,1e9,"法人大動作，優先研究原因與價格位置；大額賣超同理要避開。"]]),
   note:"金額為估算（股數×收盤價），與證交所公布金額口徑不同。榜單是篩選排序，不是買進建議。"};
}


/* Static temperature gauge (index.html) gets the same tap info. */
(function(){const g=q(".gauge #tempNeedle")?.closest(".gauge");if(!g||g.dataset.barinfo)return;
  const paint=()=>{try{const t=tempCalc();if(!t||!isFinite(t.score))return;
    g.classList.add("bar-tap");
    g.dataset.barinfo=encodeURIComponent(JSON.stringify({title:"市場溫度 bar",
      current:`目前 <b class="mono">${t.score}/100</b> · ${esc2(t.label)}。`,
      segments:[
        {name:"冰點區",range:"0 – <25",color:"#2ebd85",active:t.score<25,meaning:"市場很冷，分批觀察買入區，不一次押滿。"},
        {name:"偏空",range:"25 – <42",color:"#7ac74f",active:t.score>=25&&t.score<42,meaning:"氣氛偏弱，新部位保守、停損收緊。"},
        {name:"中性",range:"42 – <58",color:"#f0b90b",active:t.score>=42&&t.score<58,meaning:"多空拉鋸，照個股買入區與紀律操作。"},
        {name:"偏多",range:"58 – <75",color:"#f08a4b",active:t.score>=58&&t.score<75,meaning:"順勢有利，仍只在買入區分批、不追價。"},
        {name:"過熱區",range:"75 – 100",color:"#f6465d",active:t.score>=75,meaning:"過熱留意追高，已有部位考慮上移停損/分批停利。"}],
      note:"bar 為 0–100 線性刻度，底色分段與區間邊界對齊（25/42/58/75）。組成："+(t.why||"")+"。溫度是紀律參考，不是預測。"}));
    g.setAttribute("tabindex","0");g.setAttribute("role","button");
  }catch(_){}};
  paint();setInterval(paint,60000);})();

/* price position bar: Space style 停損—買入區—現價—停利1—停利2 zones */
function enrichLevels(lv){
  if(!lv)return null;
  const tp2=lv.tp2??lv.target;
  let tp1=lv.tp1??(lv.buyHi+(lv.buyHi-lv.stop)*1.5);
  if(tp1>=tp2)tp1=lv.buyHi+(tp2-lv.buyHi)*0.5;
  if(tp1<=lv.buyHi)tp1=lv.buyHi*1.02;
  const rrRaw=lv.buyHi>lv.stop?(tp2-lv.buyHi)/(lv.buyHi-lv.stop):null;
  return {...lv,tp1,tp2,target:tp2,chase:Math.max(lv.chase??lv.buyHi*1.03,lv.buyHi),
    rr:rrRaw==null?null:Math.round(Math.min(rrRaw,5)*100)/100,
    rrRaw:rrRaw==null?null:Math.round(rrRaw*100)/100,rrCapped:rrRaw!=null&&rrRaw>5};
}
function priceBar(price,lv,compact=true){
  if(!isFinite(price))return"";
  if(!lv)return `<div class="pbar-wrap"><div class="pbar-track pbar-loading"></div>
    <span class="pbar-state"><span class="muted">價格位置計算中…（現價 ${F(price,2)}）</span></span></div>`;
  lv=enrichLevels(lv);
  const lo=Math.min(lv.stop,lv.buyLo,price)*0.995,hi=Math.max(lv.tp2,price)*1.005;
  const pos=v=>Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100));
  const seg=(a,b,bg)=>`<span class="pbar-seg" style="left:${pos(a)}%;width:${Math.max(0,pos(b)-pos(a))}%;background:${bg}"></span>`;
  const distBuy=(price-lv.buyHi)/lv.buyHi*100,distTarget=(lv.tp2-price)/price*100;
  const state=price<=lv.stop?"已跌破停損":price<lv.buyLo?"低於買入區（接近停損，謹慎）":price<=lv.buyHi?"在買入區":price>lv.chase?"高於追價上限（不追價）":"買入區上方、未過追價上限";
  const tone=price<=lv.stop?"bear":price<lv.buyLo?"warn":price<=lv.buyHi?"bull":price>lv.chase?"warn":"warn";
  return `<span class="pbar block bar-tap"${barInfoAttr(priceBarInfo(price,lv,state))} aria-label="價格位置：現價 ${F(price,2)}，${state}；停損 ${F(lv.stop,2)}，買入區 ${F(lv.buyLo,2)} 到 ${F(lv.buyHi,2)}，停利1 ${F(lv.tp1,2)}，目標 ${F(lv.tp2,2)}；距買入區上緣 ${SF(distBuy,1)}%（正=高於上緣），距目標 ${SF(distTarget,1)}%">
    <span class="pbar-price mono" style="left:min(max(${pos(price).toFixed(1)}%,30px),calc(100% - 30px))">${F(price,2)}</span>
    <span class="pbar-track block">${seg(lo,lv.stop,"rgba(23,122,85,.85)")}${seg(lv.stop,lv.buyLo,"rgba(58,169,126,.40)")}${seg(lv.buyLo,lv.buyHi,"rgba(224,90,107,.70)")}${seg(lv.buyHi,lv.chase,"rgba(232,179,60,.65)")}${seg(lv.chase,hi,"rgba(100,116,139,.45)")}
    <span class="pbar-marker" style="left:${pos(price)}%"></span></span>
    <span class="pbar-legend bar-legend"><span class="bar-legend-item"><i style="background:rgba(23,122,85,.85)"></i><span class="nb">停損下（&lt;${F(lv.stop,2)}）</span></span><span class="bar-legend-item"><i style="background:rgba(58,169,126,.40)"></i><span class="nb">停損–買入（${F(lv.stop,2)}–${F(lv.buyLo,2)}）</span></span><span class="bar-legend-item"><i style="background:rgba(224,90,107,.70)"></i><span class="nb">買入區（${F(lv.buyLo,2)}–${F(lv.buyHi,2)}）</span></span><span class="bar-legend-item"><i style="background:rgba(232,179,60,.65)"></i><span class="nb">追價區（${F(lv.buyHi,2)}–${F(lv.chase,2)}）</span></span><span class="bar-legend-item"><i style="background:rgba(100,116,139,.45)"></i><span class="nb">追價後（&gt;${F(lv.chase,2)}；</span><span class="nb">停利1 ${F(lv.tp1,2)}</span>、<span class="nb">目標 ${F(lv.tp2,2)}</span>）</span></span>
    <span class="pbar-state"><mark class="hl-${tone}">${state}</mark><span class="pbar-dist">距上緣 ${SF(distBuy,1)}% · ${distTarget<0?`已高於目標 ${F(-distTarget,1)}%`:`距目標 ${SF(distTarget,1)}%`}</span></span></span>`;
}
function adviceFor(price,lv){
  if(!lv||!isFinite(price))return"資料不足";
  if(price<=lv.stop)return"跌破停損 · 依紀律出場/減碼";
  if(price>=lv.tp2)return"達目標區 · 考慮停利";
  if(price<lv.buyLo)return"低於買入區 · 接近停損，謹慎分批";
  if(price<=lv.buyHi)return"在買入區 · 可依計畫分批";
  if(price>lv.chase)return"高於追價上限 · 不追價，續抱觀察";
  return"區間中段 · 續抱觀察";
}
function dayBar(s){ /* kept name: now Space price bar placeholder, hydrated with real levels */
  if(!s)return"";
  const it=window.intraOf?intraOf(s.code):null,px=it?it.price:s.close;
  return `<span class="pbar-slot" data-pbar="${s.code}" data-price="${px}">${priceBar(px,null)}</span>`;
}
const lvCache={},lvPending={},lvQueue=[],barsCache={};let lvActive=0;
/* z28 floating zones: zones are NOT frozen prices. Every check/render
   recomputes them from the latest ~60 daily bars with today's live
   price folded in as the newest bar, so 買入區/追價區/停損/停利 drift
   with actual conditions (MA20, 20d lows, 60d highs) instead of
   staying at whatever they were when the alert was created. Without
   cached bars (daily localStorage levels) we fall back to the stored
   anchor and label it, never fabricate a shift. */
function floatLevels(lv,px,code){
  if(!lv||!isFinite(px))return lv;
  const bars=code?barsCache[code]:null;
  if(bars&&bars.length>=60&&typeof levels==="function"){
    try{
      const t=taipeiToday(),today=t.slice(0,4)+"-"+t.slice(4,6)+"-"+t.slice(6,8);
      const base=bars.filter(b=>b.date!==today);
      const prev=base[base.length-1];
      const upd=base.concat([{date:today,vol:prev?prev.vol:0,
        open:prev?prev.close:px,high:Math.max(px,prev?prev.close:px),
        low:Math.min(px,prev?prev.close:px),close:px}]);
      const nl=levels(upd);
      if(nl)return {...nl,floating:true,floatPx:px};
    }catch(_){}
  }
  return {...lv,floating:false};
}
window.__floatLevels=floatLevels;
function alertCountFor(code){try{return (JSON.parse(localStorage.getItem("tw-alerts-v1")||"[]"))
  .filter(a=>a.code===code&&a.enabled!==false).length;}catch(_){return 0;}}
function lvStore(){try{const d=JSON.parse(localStorage.getItem("tw-levels-v1")||"null");
  return d&&window.M&&d.date===M.date?d.rows:{};}catch(e){return{};}}
async function levelsFor(code){
  if(lvCache[code])return lvCache[code];
  if(lvPending[code])return lvPending[code];
  const stored=lvStore()[code];
  if(stored){lvCache[code]=stored;return stored;}
  lvPending[code]=(async()=>{
  /* fast levels: 3 months first (levels() needs 60 bars), 4th only if short */
  const now=taipeiNow();
  const monthAt=i=>ymd(new Date(now.getFullYear(),now.getMonth()-i,1));
  const fetchMonth=async m=>{
    const d=await twse(`/rwd/zh/afterTrading/STOCK_DAY?date=${m}&stockNo=${code}&response=json`).catch(()=>null);
    if(!d||d.stat!=="OK")return[];
    return (d.data||[]).map(r=>{const pt=String(r[0]).split("/");
      return {date:(+pt[0]+1911)+"-"+pt[1]+"-"+pt[2],vol:num(r[1])/1000,
        open:num(r[3]),high:num(r[4]),low:num(r[5]),close:num(r[6])};});
  };
  try{
    let bars=(await Promise.all([2,1,0].map(i=>fetchMonth(monthAt(i))))).flat();
    bars=bars.filter(b=>isFinite(b.close)).sort((a,b)=>a.date<b.date?-1:1);
    if(bars.length<60){
      bars=(await fetchMonth(monthAt(3))).concat(bars)
        .filter(b=>isFinite(b.close)).sort((a,b)=>a.date<b.date?-1:1);
    }
    if(bars.length<60&&window.loadTpexHistory){
      const tb=await loadTpexHistory(code,[3,2,1,0].map(monthAt));
      if(tb&&tb.length>bars.length)bars=tb;
    }
    if(bars.length>=60)barsCache[code]=bars;
    const lv=bars.length>=60?levels(bars):null;
    if(lv){lvCache[code]=lv;
      try{const rows=lvStore();rows[code]=lv;
        localStorage.setItem("tw-levels-v1",JSON.stringify({date:M.date,rows}));}catch(e){}}
    return lv;
  }catch(e){return null;}finally{delete lvPending[code];}
  })();
  return lvPending[code];
}
function hydratePriceBars(root){
  (root||document).querySelectorAll("[data-pbar]:not([data-done])").forEach(el=>{
    el.dataset.done="1";
    const job=async()=>{const lv0=await levelsFor(el.dataset.pbar);
      const lv=lv0?floatLevels(lv0,+el.dataset.price,el.dataset.pbar):null;
      if(el.isConnected)el.innerHTML=priceBar(+el.dataset.price,lv||
        null).replace("價格位置計算中…","價格位置資料不足");};
    lvQueue.push(job);
  });
  const pump=()=>{while(lvActive<6&&lvQueue.length){lvActive++;
    lvQueue.shift()().finally(()=>{lvActive--;pump();});}};
  pump();
}

/* ---------- Overview parity: three acts ---------- */
const decision=q("#tab-decision");
const parity=q("#parityOverview")||document.createElement("div");parity.id="parityOverview";
if(!parity.parentNode)decision.insertBefore(parity,decision.firstChild);
let sectorHist=null,marginRows=null,tdcc=null,crossAsset=null,indexSeries=null,parityKey="";

async function fetchJSON2(url,timeout=15000){
  const c=new AbortController();const t=setTimeout(()=>c.abort(),timeout);
  try{const r=await fetch(new URL(url,location.href).href,{signal:c.signal});if(!r.ok)throw new Error(r.status);return await r.json();}
  finally{clearTimeout(t);}
}
async function loadExtras(){
  if(!sectorHist){try{sectorHist=await fetchJSON2("data/sector-history.json?ts="+Date.now(),8000);}catch(e){sectorHist={days:[]};}}
  if(!marginRows&&window.M&&M.date){
    try{const d=await fetchJSON2(`https://www.twse.com.tw/rwd/zh/marginTrading/MI_MARGN?date=${M.date}&selectType=ALL&response=json`);
      const t=(d.tables||[]).find(x=>(x.title||"").includes("融資融券彙總"));
      marginRows=t?t.data.map(r=>({code:String(r[0]).trim(),name:r[1],prev:+String(r[5]).replace(/,/g,""),now:+String(r[6]).replace(/,/g,"")})):[];
    }catch(e){marginRows=[];}
  }
  if(!tdcc){
    if(window.SNAP&&SNAP.tdcc&&Array.isArray(SNAP.tdcc)){tdcc=SNAP.tdcc;}
    else{try{const d=await fetchViaProxy("https://openapi.tdcc.com.tw/v1/opendata/1-5",15000);
      const by={};
      (d||[]).forEach(r=>{const code=r["證券代號"],lv=+r["持股分級"];
        if(!/^\d{4}$/.test(code)||lv<12||lv>15)return;
        by[code]=by[code]||{code,pct:0,date:r["資料日期"]};by[code].pct+=+r["占集保庫存數比例%"]||0;});
      tdcc=Object.values(by);
    }catch(e){tdcc=[];}}
  }
  /* Snapshot-first: index series + cross-asset are precomputed by the
     schedule (scripts/update_snapshot.py) because Yahoo blocks browser
     fetches, which blanked both bars. Yahoo direct/proxy is fallback
     only when the snapshot lacks the piece. */
  if(!indexSeries||!crossAsset){
    let snap=(window.SNAP&&(SNAP.index_series||SNAP.cross_asset))?SNAP:null;
    if(!snap){try{snap=await fetchJSON2("data/snapshot.json?ts="+Date.now(),8000);
      if(window.SNAP){SNAP.index_series=snap.index_series||null;
        SNAP.cross_asset=snap.cross_asset||null;}}catch(e){snap=null;}}
    if(!indexSeries&&snap&&snap.index_series&&snap.index_series.closes
        &&snap.index_series.closes.length>=60){
      indexSeries=snap.index_series.closes.map(([d,c])=>({t:d,c}));
    }
    if(!crossAsset&&snap&&snap.cross_asset&&snap.cross_asset.items
        &&snap.cross_asset.items.length){
      crossAsset=snap.cross_asset.items.map(x=>({name:x.name,proxy:x.proxy,
        sym:x.symbol,pct:x.pct,pctM:x.pctM==null?NaN:x.pctM,last_date:x.last_date}));
    }
  }
  if(!indexSeries){
    try{const u=`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent("^TWII")}?range=1y&interval=1d`;
      const d=await fetchViaProxy(u,12000);
      const r=d.chart.result[0],closes=r.indicators.quote[0].close;
      const pairs=(r.timestamp||[]).map((t,i)=>({t,c:closes[i]})).filter(x=>x.c!=null);
      if(pairs.length>=60)indexSeries=pairs;
    }catch(e){indexSeries=[];}
  }
  if(!crossAsset){
    const syms=[["^TWII","台股加權指數","^TWII"],["SPY","美股 SPY","S&P 500 ETF"],
      ["UUP","美元 UUP","美元指數 ETF"],["TLT","美債 TLT","20年期以上美債 ETF"],["GLD","黃金 GLD","黃金 ETF"]];
    crossAsset=[];
    for(const [sym,name,proxy] of syms){
      try{const u=`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=3mo&interval=1d`;
        const d=await fetchViaProxy(u,12000);
        const rr=d.chart.result[0],raw=rr.indicators.quote[0].close;
        let pairs=(rr.timestamp||[]).map((t,i)=>({d:new Date(t*1000).toLocaleDateString("sv-SE",{timeZone:"Asia/Taipei"}).replace(/-/g,""),c:raw[i]})).filter(x=>x.c!=null);
        /* Space window: overseas assets end at last close BEFORE the
           Taiwan judgment date (US session that calendar day has not
           closed at Taiwan post-close time); TWII ends on judgment day. */
        if(window.M&&M.date)pairs=pairs.filter(x=>sym==="^TWII"?x.d<=M.date:x.d<M.date);
        const closes=pairs.map(x=>x.c);
        const last=closes[closes.length-1],prev=closes[Math.max(0,closes.length-6)];
        const prevM=closes[Math.max(0,closes.length-21)];
        crossAsset.push({name,proxy,sym,pct:(last-prev)/prev*100,
          pctM:prevM?(last-prevM)/prevM*100:NaN,last_date:pairs.length?pairs[pairs.length-1].d:null});
      }catch(e){/* labelled gap below */}
    }
  }
}
function sectorDays(){return (sectorHist&&sectorHist.days)||[];}
function themeGrades(src){
  const days=sectorDays();if(!src||!src.length)return[];
  const prev=days[Math.max(0,days.length-6)];
  const pm={};(prev?prev.sectors:[]).forEach(s=>pm[s.name]=s);
  return src.map(s=>{const p=pm[s.name];const flow5=s.amt-(p?p.amt:0);
    let g="D";if(s.amt>0&&s.pct>=2&&s.buy/s.total>=0.6)g="A";
    else if(s.amt>0&&s.pct>=0)g="B";else if(s.amt>0&&s.pct<0)g="C";
    return{...s,grade:g,flowDelta:flow5};}).sort((a,b)=>"ABCD".indexOf(a.grade)-"ABCD".indexOf(b.grade)||b.amt-a.amt);
}
function signalCards(){
  if(!window.CHIP||!CHIP.loaded)return `<div class="card muted">法人明細載入後顯示三段式訊號卡（切到「策略」或等自動載入）。</div>`;
  const items=M.list.filter(s=>/^\d{4}$/.test(s.code)).map(s=>{
    const st=streak(s.code),amt=chipAmt(s.code,0),v=M.valuation[s.code];
    const _sp=signalScoreParts({s,st,amt,v});
    let score=50+_sp.stPts+_sp.pctPts+_sp.amtPts+_sp.pePts;
    return{s,st,amt,v,score:Math.round(Math.max(0,Math.min(99,score)))};
  }).filter(x=>x.st>=2&&x.amt>3e7).sort((a,b)=>b.score-a.score).slice(0,5);
  if(!items.length)return `<div class="card muted">今日無符合「法人連買＋金額門檻」的訊號，不硬湊。</div>`;
  return items.map(x=>{const it=window.intraOf?intraOf(x.s.code):null;
    const px=it?it.price:x.s.close,pc=it?iPct(it,x.s.pct):x.s.pct;
    return `<div class="sig" data-stock="${x.s.code}" tabindex="0" aria-label="${x.s.code} ${esc2(x.s.name)} 訊號卡">
    <h3>${x.s.code} ${esc2(x.s.name)} <span class="tag buy">法人連買</span>${it?` <span class="tag hold">${esc2(iTag(it))}</span>`:""} <span class="score score-tap sig-badge" data-no-stock="1"${scoreAttr(signalScoreInfo(x))} aria-label="訊號分 ${x.score}，點看怎麼算">${x.score}/100</span></h3>
    <div class="mono ${CL(pc)}">${F(px,2)}（${SF(pc)}%）</div>${dayBar(x.s)}
    <b>為什麼是這個狀態</b><ul>
      <li>法人${hl("連買 "+x.st+" 日","bull")}，法人最新日（${CHIP.days[0]?mdOf(CHIP.days[0].date):""}）估算 <b>${YI(x.amt)}</b>（股數×收盤價）</li>
      <li>${it?esc2(iTag(it))+"漲跌":"今日漲跌"} ${SF(pc)}%，成交金額 ${F(x.s.amount/1e8,1)} 億（${mdOf(M.date)}）</li>
      ${x.v?`<li>本益比 ${F(x.v.pe,1)}、殖利率 ${F(x.v.yield,1)}%</li>`:""}</ul>
    <b>什麼情況會改變</b><div class="small">跌破日低 ${F(x.s.low,2)} 或法人轉賣超 → 狀態轉弱；突破日高 ${F(x.s.high,2)} 且量增 → 轉強。狀態整理，非買賣建議。</div>
    <b>想看數據</b><div class="small muted">三維代理評分（趨勢漲跌幅／籌碼連買／估值 PE・殖利率）；高於追價上限或目標時不追價。點卡開 K 線。</div>
  </div>`;}).join("");
}
function dataHealthRows(){
  const md=d=>d?mdOf(String(d).replace(/-/g,"")):"—";
  const chipDate=window.CHIP&&CHIP.loaded&&CHIP.days[0]?CHIP.days[0].date:"";
  const futDate=window.TAIFEX?String(TAIFEX.futDate||"").replace(/-/g,""):"";
  const pcDate=window.TAIFEX?String(TAIFEX.pcDate||"").replace(/-/g,""):"";
  const tpexDate=window.SNAP&&SNAP.tpex?SNAP.tpex.date:"";
  const rows=[
   ["收盤行情/指數/家數","TWSE MI_INDEX",M.date,"交易日 13:30 後",true],
   ["外資現貨","TWSE BFI82U",M.foreignDate||(M.foreignStale?M.foreignStale.date:""),"約 16:30 後",!!(M.foreignDate&&M.foreignDate===M.date)],
   ["法人明細/族群","TWSE T86",chipDate,"約 16:30 後",!!(chipDate&&chipDate===M.date)],
   ["融資變化","TWSE MI_MARGN",M.marginDate||(M.marginStale?M.marginStale.date:""),"晚間",!!(M.marginDate&&M.marginDate===M.date)],
   ["外資台指期","TAIFEX",futDate,"次一交易日上午前",!!(futDate&&futDate===M.date)],
   ["P/C 比","TAIFEX",pcDate,"次一交易日上午前",!!(pcDate&&pcDate===M.date)],
   ["估值 PE/殖利率/PB","TWSE BWIBBU",M.valuationDate,"盤後（晚於收盤檔）",!!(M.valuationDate&&M.valuationDate===M.date)],
   ["上櫃收盤檔","TPEx OpenAPI",tpexDate,"盤後",!!(tpexDate&&tpexDate===M.date)],
   ["財報","TWSE OpenAPI",window.FIN&&FIN.asof?String(FIN.asof).replace(/^(\d{3})(\d{4})$/,(m,y,rest)=>(+y+1911)+rest):"","季報/月營收",!!(window.FIN&&FIN.loaded)],
   ["族群歷史","排程 sector-history",sectorDays().length?sectorDays()[sectorDays().length-1].date:"","盤後排程",!!(sectorDays().length&&sectorDays()[sectorDays().length-1].date===M.date)],
  ];
  return rows.map(([name,src,date,expected,included])=>{
    const stale=date&&M.date&&date!==M.date&&name!=="財報";
    const status=!date?"缺口":included?"✓ 計入結論":stale?"⚠ 舊資料，未計入":"未計入";
    const cls=!date?"health-bad":included?"health-ok":"health-warn";
    return `<div class="row health-row"><span><span class="name">${name}</span><div class="sub">${src} · 預計公布 ${expected}</div></span>
      <span style="text-align:right"><b class="mono">${md(date)}</b><div class="small ${cls}">${status}</div></span></div>`;
  }).join("");
}
function renderParity(){
  if(!window.M||!M.date||!M.index)return;
  const key=(window.BACKEND?BACKEND.intradayAt||"":"")+"|"+M.date+"|"+M.foreignNet+"|"+M.marginChg+"|"+(CHIP.loaded?CHIP.days.length:0)+"|"+(CHIP.sectors?CHIP.sectors.length:0)+"|"+(marginRows?marginRows.length:-1)+"|"+(tdcc?tdcc.length:-1)+"|"+(crossAsset?crossAsset.length:-1)+"|"+(indexSeries?indexSeries.length:-1)+"|fin"+window.FIN.version+"|"+(window.TAIFEX?TAIFEX.futStatus+TAIFEX.pcStatus:"");
  if(key===parityKey)return;parityKey=key;
  const temp=tempCalc();
  const idxIntra=window.intraOf?intraOf("t00"):null;
  const idx=idxIntra
    ?{value:idxIntra.price,
      chg:typeof idxIntra.change==="number"?idxIntra.change
        :(idxIntra.prev_close?idxIntra.price-idxIntra.prev_close:NaN),
      pct:iPct(idxIntra,M.index?M.index.pct:NaN),intraTag:iTag(idxIntra)}
    :M.index;
  const snapMd=mdOf(M.date),idxIsToday=!!idxIntra;
  const breadthNote=idxIsToday?`（${snapMd} 家數）`:"";
  const breadthPct=M.breadth?M.breadth.up/Math.max(1,M.breadth.up+M.breadth.down)*100:NaN;
  const verdict=temp.score>=58?"偏多":temp.score<42?"偏空":"中性";
  const vk=temp.score>=58?"bull":temp.score<42?"bear":"warn";
  const iSer=(indexSeries&&indexSeries.length>=60)?indexSeries:null;
  const iCloses=iSer?iSer.map(x=>x.c):[];
  const iHi=iSer?Math.max(...iCloses.slice(-120)):NaN;
  const iLo=iSer?Math.min(...iCloses.slice(-120)):NaN;
  const iMa20=iSer?iCloses.slice(-20).reduce((a,b)=>a+b,0)/20:NaN;
  const iMa60=iSer?iCloses.slice(-60).reduce((a,b)=>a+b,0)/60:NaN;
  const i52Hi=iSer?Math.max(...iCloses):NaN,i52Lo=iSer?Math.min(...iCloses):NaN;
  const iPos=v=>Math.max(0,Math.min(100,(v-iLo)/(iHi-iLo)*100));
  const distHi=iSer?(idx.value-iHi)/iHi*100:NaN,distLo=iSer?(idx.value-iLo)/iLo*100:NaN;
  const zone=!iSer?"":distHi>=-3?"高點附近":distHi>=-10?"回檔區":distHi>=-20?"修正區":"空頭區（距高點逾 20%）";
  const zoneTone=distHi>=-3?"bull":distHi>=-20?"warn":"bear";
  const iz=(a,b,bg)=>`<span class="iz" style="left:${iPos(a)}%;width:${Math.max(0,iPos(b)-iPos(a))}%;background:${bg}"></span>`;
  const idxInfo=iSer?{title:"指數位置 bar（近 120 日）",
    current:`今日指數 <b class="mono">${F(idx.value,0)}</b> · ${esc2(zone)} · 距 120 日高點 ${SF(distHi,1)}%、距低點 ${SF(distLo,1)}%。`,
    segments:[
      {name:"空頭/低點區（綠）",range:`${F(iLo,0)} – ${F(Math.min(iHi,Math.max(iLo,iHi*0.8)),0)}`,color:"rgba(58,169,126,.55)",active:idx.value<iHi*0.8,
       meaning:"低於 120 日高點 80%（跌逾 20%）。趨勢偏空，買入訊號降級、部位保守，等止跌確認再分批。"},
      {name:"修正區（黃）",range:`${F(Math.min(iHi,Math.max(iLo,iHi*0.8)),0)} – ${F(Math.min(iHi,Math.max(iLo,iHi*0.9)),0)}`,color:"rgba(232,179,60,.50)",active:idx.value>=iHi*0.8&&idx.value<iHi*0.9,
       meaning:"距高點 -20%~-10%。中期修正，挑買入區的好股分批，不一次押滿。"},
      {name:"回檔區（淡紅）",range:`${F(Math.min(iHi,Math.max(iLo,iHi*0.9)),0)} – ${F(Math.min(iHi,Math.max(iLo,iHi*0.97)),0)}`,color:"rgba(224,90,107,.40)",active:idx.value>=iHi*0.9&&idx.value<iHi*0.97,
       meaning:"距高點 -10%~-3%。正常回檔，守月線/季線時順勢操作、回買入區分批。"},
      {name:"高點附近（紅）",range:`${F(Math.min(iHi,Math.max(iLo,iHi*0.97)),0)} – ${F(iHi,0)}`,color:"rgba(224,90,107,.70)",active:idx.value>=iHi*0.97,
       meaning:"距高點 3% 內。趨勢最強但追高風險也最高，只在買入區進場、停損先寫好。"}],
    note:`bar 為線性點數刻度（左端 120 日低、右端 120 日高），段寬正比於點數區間、不是等寬；數值範圍寫在下方顏色圖例中文右邊括弧內，bar 上不標刻度線。120 日高 ${F(iHi,0)} / 低 ${F(iLo,0)} · 月線 ${F(iMa20,0)}（距 ${SF((idx.value-iMa20)/iMa20*100,1)}%）· 季線 ${F(iMa60,0)}（距 ${SF((idx.value-iMa60)/iMa60*100,1)}%）· 52 週高 ${F(i52Hi,0)} / 低 ${F(i52Lo,0)}。區間以收盤價計。`}:null;
  const idxBar=iSer?`
    <div class="idxbar-head"><span>指數位置（近 120 日，收盤價基準）</span>
      <span>距高點 ${SF(distHi,1)}% · 距低點 ${SF(distLo,1)}% · ${hl(zone,zoneTone)}</span></div>
    <div class="idxbar bar-tap"${barInfoAttr(idxInfo)} aria-label="指數位置：今日 ${F(idx.value,0)}，${zone}，距高點 ${SF(distHi,1)}%，距低點 ${SF(distLo,1)}%">
      ${iz(iLo,iHi*0.8,"rgba(58,169,126,.55)")}${iz(iHi*0.8,iHi*0.9,"rgba(232,179,60,.50)")}
      ${iz(iHi*0.9,iHi*0.97,"rgba(224,90,107,.40)")}${iz(iHi*0.97,iHi,"rgba(224,90,107,.70)")}
      <span class="idxmark" style="left:${iPos(idx.value).toFixed(1)}%"><b style="transform:translateX(-50%)">今日 ${F(idx.value,0)}</b></span></div>
    <div class="bar-legend"><span class="bar-legend-item"><i style="background:rgba(58,169,126,.55)"></i>空頭/低點（${F(iLo,0)}–${F(Math.min(iHi,Math.max(iLo,iHi*0.8)),0)}）</span><span class="bar-legend-item"><i style="background:rgba(232,179,60,.50)"></i>修正（${F(Math.min(iHi,Math.max(iLo,iHi*0.8)),0)}–${F(Math.min(iHi,Math.max(iLo,iHi*0.9)),0)}）</span><span class="bar-legend-item"><i style="background:rgba(224,90,107,.40)"></i>回檔（${F(Math.min(iHi,Math.max(iLo,iHi*0.9)),0)}–${F(Math.min(iHi,Math.max(iLo,iHi*0.97)),0)}）</span><span class="bar-legend-item"><i style="background:rgba(224,90,107,.70)"></i>高點附近（${F(Math.min(iHi,Math.max(iLo,iHi*0.97)),0)}–${F(iHi,0)}）</span></div>
    <p class="small muted">區間以 120 日高點 ${F(iHi,0)} 為基準（空頭 &lt;80%、修正 80–90%、回檔 90–97%、高點附近 &gt;97%）；距低點以 120 日低點 ${F(iLo,0)} 計，52 週低 ${F(i52Lo,0)} 為另一口徑。</p>
    <p class="small muted">月線 ${F(iMa20,0)}（距 ${SF((idx.value-iMa20)/iMa20*100,1)}%）· 季線 ${F(iMa60,0)}（距 ${SF((idx.value-iMa60)/iMa60*100,1)}%）· 52 週高 ${F(i52Hi,0)} / 低 ${F(i52Lo,0)}（Yahoo ^TWII 日線（收盤價基準））</p>`
    :`<div class="idxbar-head"><span>指數位置（近 120 日，收盤價基準）</span></div>
      <p class="small muted">指數位置區間資料缺口（Yahoo ^TWII 抓取失敗），下次排程補齊。</p>`;
  const days=sectorDays(),lastDay=days[days.length-1];
  const liveSectors=(CHIP.loaded&&CHIP.sectors&&CHIP.days[0]&&CHIP.days[0].date===M.date)?CHIP.sectors:null;
  const sectorSrc=liveSectors||(lastDay?lastDay.sectors:[]);
  const topSectors=sectorSrc.slice().sort((a,b)=>b.amt-a.amt).slice(0,5);
  const themes=themeGrades(sectorSrc),hasA=themes.some(t=>t.grade==="A");
  const reviewDay=days[Math.max(0,days.length-11)],reviewTop=reviewDay?reviewDay.sectors.slice().sort((a,b)=>b.amt-a.amt).slice(0,3):[];
  const streakBuy=CHIP.loaded?M.list.map(s=>({s,st:streak(s.code),amt:chipAmt(s.code,0)}))
    .filter(x=>x.st>=2).sort((a,b)=>b.st-a.st||b.amt-a.amt).slice(0,5):[];
  const streakSell=CHIP.loaded?M.list.map(s=>({s,st:streak(s.code),amt:chipAmt(s.code,0)}))
    .filter(x=>x.st<=-2).sort((a,b)=>a.st-b.st||a.amt-b.amt).slice(0,5):[];
  const flipList=CHIP.loaded?M.list.map(s=>{const c=CHIP.byCode[s.code];if(!c||CHIP.days.length<2)return null;
    const a=(c.foreign[0]||0)+(c.trust[0]||0),b=(c.foreign[1]||0)+(c.trust[1]||0);
    return (a>0&&b<0)||(a<0&&b>0)?{s,amt:chipAmt(s.code,0),toBuy:a>0}:null;}).filter(Boolean)
    .sort((a,b)=>Math.abs(b.amt)-Math.abs(a.amt)).slice(0,3):[];
  const bigTop=(tdcc||[]).filter(x=>M.stocks[x.code]).sort((a,b)=>b.pct-a.pct).slice(0,5);
  const bigBase=JSON.parse(localStorage.getItem("tw-tdcc-baseline")||"null");
  if(bigTop.length&&(!bigBase||bigBase.date!==bigTop[0].date))
    localStorage.setItem("tw-tdcc-baseline",JSON.stringify({date:bigTop[0].date,rows:Object.fromEntries((tdcc||[]).map(x=>[x.code,x.pct]))}));
  const quad={uu:[],ud:[],du:[],dd:[]};
  (marginRows||[]).forEach(r=>{const s=M.stocks[r.code];if(!s||!(r.prev>0)||/^0/.test(r.code)||r.code.length!==4)return;
    const chg=(r.now-r.prev)/r.prev*100;if(Math.abs(chg)<0.5)return;
    const k=(s.pct>=0?"u":"d")+(chg>=0?"u":"d");quad[k].push({s,chg});});
  Object.values(quad).forEach(a=>a.sort((x,y)=>Math.abs(y.chg)-Math.abs(x.chg)));
  const qCard=(title,arr,mean,notMean)=>`<div class="q"><b>${title}（${arr.length} 檔）</b>
    <div class="small" style="line-height:1.65">這代表：${mean}<br>這不代表：${notMean}</div>
    <div class="rows">${arr.slice(0,4).map(x=>`<button type="button" class="row" data-stock="${x.s.code}"><span>${x.s.code} ${esc2(x.s.name)}</span><span class="mono small">股價 ${SF(x.s.pct,1)}% · 融資 ${SF(x.chg,1)}%</span></button>`).join("")||'<div class="muted small">無</div>'}</div></div>`;
  const maxFlow=Math.max(1,...(crossAsset||[]).map(x=>Math.abs(x.pct)));
  const topNames=topSectors.slice(0,3).map(x=>x.name).join("、")||"族群資料載入中";
  const watchAlerts=state.watch.filter(w=>CHIP.loaded&&Math.abs(streak(w.code))>=2).length;
  parity.innerHTML=`
  <section style="margin-top:6px"><div class="card conclusion-card">
    <div class="kicker">${taipeiMinutes()>=810&&M.date!==taipeiToday()?"收盤後速覽 · 上一交易日定版結論"+(idxIsToday?"＋今日最後成交":""):sessionKicker()} · ${dateLabel(M.date)} 收盤資料${temp.missing&&temp.missing.length?" · 溫度暫定（缺 "+temp.missing.length+" 項）":""}</div>
    <p class="small muted">約 5 分鐘看完</p>
    <h2 class="conclusion">${temp.missing&&temp.missing.length?"暫定":""}${hl(verdict,vk)}（溫度 ${hl(temp.score+"/100",vk)}，${esc2(temp.label)}）：指數 <b class="${CL(idx.pct)}">${F(idx.value,0)}（${idx.pct>0?"▲":idx.pct<0?"▼":""}${SF(idx.pct)}%）</b>${idx.intraTag?"（"+esc2(idx.intraTag)+"）":""}，上漲 ${M.breadth?M.breadth.up+" 家":"—"}、下跌 ${M.breadth?M.breadth.down+" 家":"—"}${breadthNote}；法人資金集中在<b>${esc2(topNames)}</b>；觀察名單有 ${hl(CHIP.loaded?watchAlerts+" 則提醒":"提醒計算中","warn")}（法人連買/連賣達 2 日）。</h2>
    <p class="discipline">紀律：<b>${temp.score>=75?"過熱不追高":temp.score<25?"冰點分批觀察":"順勢但不追高"}</b>——只在買入區分批，超過追價上限就等；停損先寫好再進場。外資現貨買賣超 <b class="${CL(M.foreignNet)}">${isFinite(M.foreignNet)?YI(M.foreignNet)+"（"+mdOf(M.foreignDate||M.date)+"）":"尚未公布"+(M.foreignStale?"（最新 "+mdOf(M.foreignStale.date)+" "+YI(M.foreignStale.net)+"，未計入）":"")}</b>；外資台指期淨部位 ${window.TAIFEX&&isFinite(TAIFEX.futNet)?F(TAIFEX.futNet)+" 口":"缺口"}${window.TAIFEX&&TAIFEX.futDate?"（"+dateLabel(String(TAIFEX.futDate).replace(/-/g,""))+(String(TAIFEX.futDate).replace(/-/g,"")!==M.date?"，舊資料未計入溫度":"")+"）":""}；融資變化 ${isFinite(M.marginChg)?YI(M.marginChg)+"（"+mdOf(M.marginDate||M.date)+"）":"尚未公布"}。</p>
    <p class="basis-chips" aria-label="結論依據日期與來源">
      <span class="tag">依據 收盤 ${mdOf(M.date)} · TWSE</span>
      <span class="tag">法人 ${CHIP.loaded&&CHIP.days[0]?mdOf(CHIP.days[0].date)+" · T86":"未公布"}</span>
      <span class="tag">外資現貨 ${M.foreignDate?mdOf(M.foreignDate)+" · BFI82U":"未公布"}</span>
      <span class="tag">期貨 ${window.TAIFEX&&TAIFEX.futDate?mdOf(String(TAIFEX.futDate).replace(/-/g,""))+" · TAIFEX":"缺口"}</span>
      <span class="tag">融資 ${M.marginDate?mdOf(M.marginDate):"未公布"}</span>
      <span class="tag">溫度計入 ${temp.counted||"—"}/5${temp.missing&&temp.missing.length?"（缺 "+esc2(temp.missing.join("、"))+"）":""}</span>
    </p>
    ${(idx.pct<=-1.5&&temp.score>=58)||(idx.pct>=1.5&&temp.score<42)?`<p class="provisional">⚠ 溫度與指數漲跌方向背離：溫度含法人/融資/期貨等籌碼分項（缺項未計入），請對照下方資料健康面板的各來源日期，不要只看溫度下結論。</p>`:""}
    <details class="health-panel"><summary>資料健康面板（各來源日期 / 預計公布 / 是否計入結論）</summary>
      <div class="rows">${dataHealthRows()}</div>
      <p class="small muted">舊資料（非判斷日）只標示、不計入溫度與結論；缺項補齊後排程/重新整理會自動重算。</p>
    </details>
    ${idxBar}
    <div class="kpi4">
      <div class="kpi"><div class="small muted">市場溫度</div><div class="v mono score-tap"${scoreAttr(tempScoreInfo(temp))} aria-label="市場溫度 ${temp.score}，點看怎麼算">${temp.score} <span class="small">${esc2(temp.label)}</span></div><div class="small muted">計入 ${temp.counted||"—"}/5 分項</div></div>
      <div class="kpi"><div class="small muted">加權指數${idx.intraTag?" · "+esc2(idx.intraTag):" · "+snapMd+" 收盤"}</div><div class="v mono ${CL(idx.pct)}">${F(idx.value,0)}</div><div class="small mono ${CL(idx.pct)}">${SF(idx.pct)}%</div></div>
      <div class="kpi"><div class="small muted">成交金額（${snapMd}）</div><div class="v mono">${F(M.turnover/1e8,0)} 億</div><div class="small">上漲 ${F(breadthPct,0)}%（${M.breadth?M.breadth.up+"/"+(M.breadth.up+M.breadth.down):"—"}，${snapMd}）</div></div>
      <div class="kpi"><div class="small muted">外資現貨</div><div class="v mono ${CL(M.foreignNet)}">${YI(M.foreignNet)}</div><div class="small">融資 ${isFinite(M.marginChg)?YI(M.marginChg):"未公布"}</div></div>
    </div>
    <div class="scenarios">
      ${isFinite(iMa20)&&idx.value<iMa20?`
      <div class="scenario weak"><b>明天續弱情境</b><p>指數已在月線 ${hl(F(iMa20,0),"bear")} 之下（現距 ${SF((idx.value-iMa20)/iMa20*100,1)}%），續破未收復或外資轉賣超 → 降新部位、停損收緊，買入區訊號降級觀察。</p></div>
      <div class="scenario stable"><b>明天轉穩情境</b><p>收復月線 ${hl(F(iMa20,0),"bull")} 且法人買超族群（${esc2(topNames)}）延續 → 觀察股進買入區可依計畫分批，不追高。</p></div>`
      :`
      <div class="scenario weak"><b>明天轉弱情境</b><p>指數收破月線 ${isFinite(iMa20)?hl(F(iMa20,0),"bear"):"—"}（現距 ${isFinite(iMa20)?SF((idx.value-iMa20)/iMa20*100,1)+"%":"—"}）或外資轉賣超 → 降新部位、停損收緊，買入區訊號降級觀察。</p></div>
      <div class="scenario stable"><b>明天轉穩情境</b><p>守住月線 ${isFinite(iMa20)?hl(F(iMa20,0),"bull"):"—"} 且法人買超族群（${esc2(topNames)}）延續 → 觀察股進買入區可依計畫分批，不追高。</p></div>`}
    </div>
    <nav class="actnav" aria-label="三幕導覽"><a href="#act1">第一幕 市場</a><span aria-hidden="true">→</span><a href="#act2">第二幕 族群</a><span aria-hidden="true">→</span><a href="#act3">第三幕 個股</a></nav>
    <p class="capital-line">總資金 ${F(state.settings.capital)} 元 · 單筆風險 1R（${state.settings.riskPct}%）= ${F(state.settings.capital*state.settings.riskPct/100)} 元，個股頁自動試算股數</p>
    <div class="fresh-text">
      <p><b>資料新鮮度</b><span>收盤 ${dateLabel(M.date)}</span><span>法人明細 ${CHIP.loaded&&CHIP.days[0]?dateLabel(CHIP.days[0].date)+(CHIP.days[0].date!==M.date?"（舊，未計入今日結論）":""):"尚未公布/載入中"}</span><span>外資現貨 ${M.foreignDate?dateLabel(M.foreignDate):"尚未公布"+(M.foreignStale?"（最新 "+dateLabel(M.foreignStale.date)+"）":"")}</span><span>融資 ${M.marginDate?dateLabel(M.marginDate):"尚未公布"}</span><span>期貨 ${window.TAIFEX&&TAIFEX.futDate?dateLabel(String(TAIFEX.futDate).replace(/-/g,"")):"缺口"}</span><span>估值 ${M.valuationDate?dateLabel(M.valuationDate)+(M.valuationDate!==M.date?"（前一交易日）":""):"缺口"}</span><span>上櫃收盤檔 ${window.SNAP&&SNAP.tpex&&SNAP.tpex.date?dateLabel(SNAP.tpex.date)+(SNAP.tpex.date!==M.date?"（落後）":""):"缺口"}</span><span>集保大戶 ${bigTop.length?dateLabel(bigTop[0].date):"缺口"}</span></p>
      <p>${window.BACKEND&&BACKEND.intradayNote?esc2(BACKEND.intradayNote)+" · ":""}下次排程更新 平日 08:30/15:10/16:40/17:05/21:10</p>
      <p>資料：證交所 MI_INDEX/BFI82U/MI_MARGN/T86、期交所 OpenAPI、TWSE MIS 盤中（延遲數十秒至約 1 分鐘）${temp.missing&&temp.missing.length?"；溫度計入 "+(temp.counted||"—")+"/5 分項（缺"+esc2(temp.missing.join("、"))+"未計入）":""}。教育與研究用途，非投資建議。</p>
      ${temp.missing&&temp.missing.length?`<p class="provisional">資料未齊（${temp.counted||"—"}/5），結論為暫定；缺項公布後排程自動補齊重算。預計公布：收盤 13:30 · 法人 16:30 · 融資 21:00 後 · 期貨次日上午前。</p>`:""}
      ${window.__forcedMarketDate?`<p style="margin-top:8px"><span class="tag hold">目前檢視歷史交易日 ${dateLabel(M.date)}</span> <button type="button" class="btn primary" id="viewLatestDayBtn">回到最新交易日${window.__latestMarketDate?"（"+dateLabel(window.__latestMarketDate)+"）":""}</button></p>`
        :(temp.missing&&temp.missing.length?`<p style="margin-top:8px"><button type="button" class="btn" id="viewPrevDayBtn">切換檢視上一交易日定版</button></p>`:"")}
    </div>
  </div></section>
  <div class="act" id="act1">
    <div class="card"><div class="sec-head"><h3 style="margin:0">本週錢去哪了</h3>
      <span class="muted small">跨資產近 5 個交易日累計漲跌（非今日單日漲跌）· ETF 代理法 · 海外資產取判斷日前最後收盤</span></div>
    ${(crossAsset&&crossAsset.length)?crossAsset.slice().sort((a,b)=>b.pct-a.pct).map(x=>`
      <div class="flowrow"><div class="flowhead"><span class="flowname">${esc2(x.name)} <span class="muted">${esc2(x.proxy==="^TWII"?"加權指數 ^TWII":x.proxy||"")}</span>${x.last_date?` <span class="muted small">· ${dateLabel(x.last_date)}${x.last_date>M.date?" ⚠ 晚於判斷日":""}</span>`:""}${x.proxy==="^TWII"&&x.last_date&&x.last_date<M.date?` <span class="tag hold">截至 ${mdOf(x.last_date)} 近5日累計（未含今日 ${mdOf(M.date)} ${SF(idx.pct)}%）</span>`:""}</span>
      <span class="flowval mono"><b class="${CL(x.pct)}">${SF(x.pct)}%</b><span class="small muted">近月 ${isFinite(x.pctM)?SF(x.pctM)+"%":"—"}</span></span></div>
      <span class="track bar-tap"${barInfoAttr({title:"本週錢去哪了 · "+x.name,
        current:`${esc2(x.name)}（${esc2(x.proxy||"")}）近 5 個交易日 <b class="mono">${SF(x.pct)}%</b> · 近月 ${isFinite(x.pctM)?SF(x.pctM)+"%":"—"}${x.last_date?" · 資料日 "+dateLabel(x.last_date):""}。`,
        segments:[
          {name:"左半（綠，負）",range:`${SF(-maxFlow,1)}% – 0%`,color:"#177a55",active:x.pct<0,
           meaning:"近 5 日下跌，資金相對流出/避開這個資產。bar 越往左跌越多，長度與本組最強者同尺度比較。"},
          {name:"中央線",range:"0%",color:"var(--muted)",active:Math.abs(x.pct)<0.05,
           meaning:"近 5 日不漲不跌，資金方向中性。"},
          {name:"右半（紅，正）",range:`0% – ${SF(maxFlow,1)}%`,color:"#c22f45",active:x.pct>0,
           meaning:"近 5 日上漲，資金相對流入。bar 越往右漲越多；跟其他列比長短就是本週資金強弱排序。"}],
        note:"bar 只畫近 5 個交易日漲跌，長度線性正比於漲跌幅，尺度為本組最強者 ±"+SF(maxFlow,1)+"%（中央 0%、最長一列到邊）；近月% 只是文字、沒有畫進 bar。ETF 代理法：美股 SPY、美債 TLT、美元 UUP、黃金 GLD、台股加權指數；各市場交易日不同，只看資金方向，不宜直接比絕對報酬。"})}><span class="center"></span><span class="fill" style="left:${x.pct>=0?50:50-Math.abs(x.pct)/maxFlow*50}%;width:${Math.abs(x.pct)/maxFlow*50}%;background:${x.pct>0?"#c22f45":x.pct<0?"#177a55":"var(--muted)"}"></span></span><span class="flow-ticks mono"><span>${SF(-maxFlow,1)}%</span><span>0%</span><span>${SF(maxFlow,1)}%</span></span></div>`).join("")
      +`<p class="small muted">方法：美股 SPY、美債 TLT、美元 UUP、黃金 GLD、台股加權指數，Yahoo Finance 日線近 5 個交易日漲跌（各市場交易日不同，僅看資金方向）。bar 尺度 ±${SF(maxFlow,1)}%（近 5 日，近月不入 bar）。本週最強 ${esc2(crossAsset.slice().sort((a,b)=>b.pct-a.pct)[0].name)} ${SF(Math.max(...crossAsset.map(x=>x.pct)))}%、最弱 ${esc2(crossAsset.slice().sort((a,b)=>a.pct-b.pct)[0].name)} ${SF(Math.min(...crossAsset.map(x=>x.pct)))}%。</p>`
      :'<div class="muted">跨資產資料缺口（Yahoo 抓取失敗），下次排程補齊，不造假。</div>'}</div>
  </div>
    <div class="grid g2" style="margin-top:12px">
      <div class="card"><div class="kicker">市場溫度</div>
        <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap"><span class="big mono score-tap"${scoreAttr(tempScoreInfo(temp))} aria-label="市場溫度 ${temp.score}，點看怎麼算">${temp.score}</span>
        <span style="font-weight:700;font-size:1.15rem">${esc2(temp.label)}</span><span class="muted small">${dateLabel(M.date)}</span></div>
        <div class="gauge bar-tap"${barInfoAttr({title:"市場溫度 bar",
        current:`目前 <b class="mono">${temp.score}/100</b> · ${esc2(temp.label)} · 計入 ${temp.counted||"—"}/5 分項${temp.missing&&temp.missing.length?"（缺 "+temp.missing.join("、")+"，暫定）":""}。`,
        segments:[
          {name:"冰點區",range:"0 – <25",color:"#2ebd85",active:temp.score<25,
           meaning:"市場很冷、賣壓重。紀律是分批觀察買入區，不一次押滿，也不因恐慌亂砍好股。"},
          {name:"偏空",range:"25 – <42",color:"#7ac74f",active:temp.score>=25&&temp.score<42,
           meaning:"氣氛偏弱，新部位保守、停損收緊，等溫度回升或價格進買入區。"},
          {name:"中性",range:"42 – <58",color:"#f0b90b",active:temp.score>=42&&temp.score<58,
           meaning:"多空拉鋸，照個股買入區與紀律操作，不靠大盤方向加碼。"},
          {name:"偏多",range:"58 – <75",color:"#f08a4b",active:temp.score>=58&&temp.score<75,
           meaning:"氣氛偏熱、順勢有利，但仍只在買入區分批，不追價。"},
          {name:"過熱區",range:"75 – 100",color:"#f6465d",active:temp.score>=75,
           meaning:"過熱留意追高：新買成本差、回檔風險大，已有部位考慮上移停損/分批停利。"}],
        note:"bar 為 0–100 線性刻度，底色分段與區間邊界對齊（25/42/58/75）。組成："+(temp.why||"")+"。權重：漲跌家數 ±20、指數 ±16、外資 ±10、融資 ±4、期貨 ±5，基準 50。溫度是紀律參考，不是預測。"})}><i style="left:${temp.score}%"></i></div>
        <div class="bar-legend"><span class="bar-legend-item"><i style="background:#2ebd85"></i>冰點（0–<25）</span><span class="bar-legend-item"><i style="background:#7ac74f"></i>偏空（25–<42）</span><span class="bar-legend-item"><i style="background:#f0b90b"></i>中性（42–<58）</span><span class="bar-legend-item"><i style="background:#f08a4b"></i>偏多（58–<75）</span><span class="bar-legend-item"><i style="background:#f6465d"></i>過熱（75–100）</span></div>
        <p class="small muted" style="line-height:1.65">組成：${esc2(temp.why||"")}。計入 ${temp.counted||"—"}/5${temp.missing&&temp.missing.length?"，缺："+esc2(temp.missing.join("、"))+"（權重：漲跌家數 ±20、指數 ±16、外資 ±10、融資 ±4、期貨 ±5）":""}。溫度是紀律參考，不是預測。</p></div>
      <div class="card"><div class="kicker">加權指數 · ${idx.intraTag?esc2(idx.intraTag)+"（MIS）":snapMd+" 收盤定版"}</div>
        <div class="big mono">${F(idx.value,2)}</div>
        <div class="mono ${CL(idx.pct)}" style="font-weight:700">${SF(idx.chg||idx.value*idx.pct/(100+idx.pct),2)}（${SF(idx.pct)}%）</div>
        <div class="rows" style="margin-top:8px">
          <div class="row"><span class="sub">上漲 / 下跌家數（股票，${snapMd}）</span><b class="mono">${M.breadth?M.breadth.up+" / "+M.breadth.down:"—"}</b></div>
          <div class="row"><span class="sub">成交金額（${snapMd}）</span><b class="mono">${F(M.turnover/1e8,0)} 億</b></div>
          <div class="row"><span class="sub">收盤定版資料日</span><b>${dateLabel(M.date)}</b></div>
          ${idx.intraTag?`<div class="row"><span class="sub">指數報價</span><b>${esc2(idx.intraTag)}（MIS，延遲數十秒至約 1 分鐘）</b></div>`:""}
        </div></div>
    </div>
    <div class="card" style="margin-top:12px"><h3>盤後籌碼日報 · 結論</h3>
      <p style="line-height:1.75">外資現貨 ${isFinite(M.foreignNet)?hl(YI(M.foreignNet),M.foreignNet>=0?"bull":"bear")+"（"+mdOf(M.foreignDate||M.date)+"）":"尚未公布"+(M.foreignStale?"（最新 "+mdOf(M.foreignStale.date)+" "+YI(M.foreignStale.net)+"，未計入）":"")}、台指期淨部位 ${window.TAIFEX&&isFinite(TAIFEX.futNet)?"<b>"+F(TAIFEX.futNet)+" 口</b>（"+mdOf(String(TAIFEX.futDate||"").replace(/-/g,""))+(String(TAIFEX.futDate||"").replace(/-/g,"")!==M.date?"，舊資料":"")+"）":"缺口"}、P/C ${window.TAIFEX&&isFinite(TAIFEX.pc)?F(TAIFEX.pc,1)+"%（"+mdOf(String(TAIFEX.pcDate||"").replace(/-/g,""))+"）":"缺口"}、融資 ${isFinite(M.marginChg)?YI(M.marginChg)+"（"+mdOf(M.marginDate||M.date)+"）":"尚未公布"}。現貨與期貨同日同向才算確認，日期不同或背離時降力道。</p>
      <div class="kpi4">
      <div class="kpi"><div class="small muted">外資現貨買賣超</div><div class="v mono ${CL(M.foreignNet)}">${YI(M.foreignNet)}</div><div class="small muted">證交所 BFI82U · ${M.foreignDate?dateLabel(M.foreignDate):"尚未公布"+(M.foreignStale?"，最新 "+dateLabel(M.foreignStale.date):"")}</div></div>
      <div class="kpi"><div class="small muted">外資台指期淨部位</div><div class="v mono">${window.TAIFEX&&isFinite(TAIFEX.futNet)?F(TAIFEX.futNet)+" 口":"缺口"}</div><div class="small muted">期交所 · ${window.TAIFEX&&TAIFEX.futDate?dateLabel(String(TAIFEX.futDate).replace(/-/g,"")):""}</div></div>
      <div class="kpi"><div class="small muted">選擇權 P/C 未平倉比</div><div class="v mono">${window.TAIFEX&&isFinite(TAIFEX.pc)?F(TAIFEX.pc,1)+"%":"缺口"}</div><div class="small muted">期交所 · ${window.TAIFEX&&TAIFEX.pcDate?dateLabel(String(TAIFEX.pcDate).replace(/-/g,"")):"資料日缺口"}</div></div>
      <div class="kpi"><div class="small muted">融資餘額變化</div><div class="v mono ${CL(M.marginChg)}">${isFinite(M.marginChg)?YI(M.marginChg):"尚未公布"}</div><div class="small muted">證交所信用交易 · ${M.marginDate?dateLabel(M.marginDate):"尚未公布（晚間）"}</div></div>
      </div>
      <h3 style="margin-top:14px">三個洞察</h3>
      <div class="grid g2">
        <div class="notice"><b>連買連賣（法人最新日 ${CHIP.loaded&&CHIP.days[0]?mdOf(CHIP.days[0].date):""} 估算金額）</b><div class="rows">${streakBuy.slice(0,3).map(x=>`<button type="button" class="row" data-stock="${x.s.code}"><span>${x.s.code} ${esc2(x.s.name)}</span><b>連買 ${x.st} 日 · ${YI(x.amt)}</b></button>`).join("")}${streakSell.slice(0,3).map(x=>`<button type="button" class="row" data-stock="${x.s.code}"><span>${x.s.code} ${esc2(x.s.name)}</span><b>連賣 ${-x.st} 日 · ${YI(x.amt)}</b></button>`).join("")}<p class="small muted">連續天數以近 ${CHIP.loaded?CHIP.days.length:6} 個交易日回看為上限（顯示上限＝至少該天數）。</p></div></div>
        <div class="notice"><b>跟平常比</b><p class="small" style="line-height:1.7">外資 ${isFinite(M.foreignNet)?YI(M.foreignNet)+"（"+mdOf(M.foreignDate||M.date)+"）":"尚未公布"}、成交 ${F(M.turnover/1e8,0)} 億（${mdOf(M.date)}）、上漲家數比 ${F(breadthPct,0)}%；與溫度 ${temp.score}/100 對照，量價籌碼同日同向才加力道。</p></div>
        <div class="notice"><b>買賣換邊（前一法人日→最新法人日）</b><div class="rows">${flipList.map(x=>`<button type="button" class="row" data-stock="${x.s.code}"><span>${x.s.code} ${esc2(x.s.name)}</span><b>${x.toBuy?"賣轉買":"買轉賣"} · ${YI(x.amt)}</b></button>`).join("")||'<span class="muted small">最新法人日無明顯換邊或明細載入中</span>'}</div></div>
        <div class="notice"><b>融資動向</b><p class="small" style="line-height:1.7">融資變化 ${isFinite(M.marginChg)?YI(M.marginChg):"尚未公布"}；四象限見第二幕，漲＋融資增要防槓桿回檔。</p></div>
      </div>
    </div>
    <details class="fold-card"><summary>國際盤（隔夜參考，點開）</summary><div class="card" style="margin-top:12px"><h3>國際盤</h3>
      <p class="small muted">隔夜訊號參考，不進市場溫度（避免未驗證權重污染分數）</p>
      <div class="rows">${(window.SNAP&&SNAP.intl&&SNAP.intl.items||[]).slice(0,7).map(x=>`<div class="row"><span>${esc2(x.name)}<div class="sub">${esc2(x.symbol)} · ${esc2(x.time||"")}</div></span><span style="text-align:right"><b class="mono">${F(x.price,2)}</b><div class="mono small ${CL(x.pct)}">${SF(x.pct)}%</div></span></div>`).join("")||'<div class="muted">國際盤快照缺口，不造假。</div>'}</div>
      <p class="small muted">來源：排程快照（Yahoo Finance 公開圖表資料彙整${window.SNAP&&SNAP.intl&&SNAP.intl.fetched_at?"，抓取 "+esc2(SNAP.intl.fetched_at):""}）；各列日期為該市場最後交易日，期貨為抓取時點報價、非即時串流；漲跌以該市場前一交易日收盤為基準。抓取時間舊於判斷日收盤時僅作背景參考。</p>
    </div></details>
  <div class="act" id="act2"><div class="act-hero"><div class="kicker">第二幕 · 族群</div><h2>錢進了哪個族群</h2><p>市場定調之後，看法人資金集中在哪裡——族群熱度決定第三幕挑股的池子。</p></div>
    <div class="card"><h3>族群資金流向（${liveSectors?dateLabel(M.date)+" · 與潮汐圖同口徑":lastDay?dateLabel(lastDay.date)+" · 歷史彙總":"—"}）· 買超前三 / 賣超前三</h3><div class="rows">
      ${[...topSectors.slice(0,3),...sectorSrc.slice().sort((a,b)=>a.amt-b.amt).slice(0,3)].map(s=>{const divN=(s.total>0&&s.buy/s.total>=0.5&&s.amt<0)?`<div class="sub warn-line">⚠ 多數個股買超但總額賣超${s.top&&s.topAmt<0?"（受權值 "+esc2(s.top.name)+" "+YI(s.topAmt)+" 主導）":"（受權值龍頭賣超主導總額）"}</div>`:(s.total>0&&s.buy/s.total<0.4&&s.amt>0)?`<div class="sub warn-line">⚠ 少數個股拉動總額${s.top&&s.topAmt>0?"（主要集中 "+esc2(s.top.name)+" "+YI(s.topAmt)+"）":"（買氣集中少數權值股）"}</div>`:"";return `<button type="button" class="row" data-sector="${esc2(s.name)}"><span><span class="name">${esc2(s.name)}</span>
        <div class="sub">買超家數 ${s.buy}/${s.total} 檔</div>${divN}</span>
        <span style="text-align:right"><b class="mono ${CL(s.amt)}">${YI(s.amt)}</b><div class="mono small ${CL(s.pct)}">${SF(s.pct)}%</div></span></button>`;}).join("")||'<div class="muted">族群歷史載入中…</div>'}
    </div></div>
    <div class="card" style="margin-top:12px"><h3>融資四象限（股價 × 融資餘額變化）</h3><p class="small muted">母體：有融資餘額且融資變化 ≥0.5% 的上市個股（排除 ETF/反1），共 ${quad.uu.length+quad.ud.length+quad.du.length+quad.dd.length} 檔；與漲跌家數母體不同。</p>
      ${marginRows&&marginRows.length?`<div class="quad">
        ${qCard("漲＋融資增",quad.uu,"追價意願強、槓桿進場","不代表會繼續漲，槓桿高回檔也快")}
        ${qCard("漲＋融資減",quad.ud,"上漲由現股主導，籌碼較乾淨","不代表沒有賣壓")}
        ${qCard("跌＋融資增",quad.du,"有人逢低融資承接","不代表已經止跌，可能越攤越平")}
        ${qCard("跌＋融資減",quad.dd,"融資退場、去槓桿","不代表跌完，要看是否出現承接")}
      </div>`:'<div class="muted">融資逐檔抓取失敗或尚未公布（晚間公布），不造假。</div>'}
    </div>
    <div class="grid g2" style="margin-top:12px">
      <div class="card"><h3>大戶占比 Top 5（集保 ≥400 張級距）</h3><div class="rows">
        ${bigTop.map(x=>{const s=M.stocks[x.code];const base=bigBase&&bigBase.rows[x.code];
          return `<button type="button" class="row" data-stock="${x.code}"><span>${x.code} ${esc2(s.name)}</span>
          <b class="mono">${F(x.pct,1)}%${isFinite(base)&&bigBase.date!==x.date?"（"+SF(x.pct-base,1)+"）":""}</b></button>`;}).join("")||'<div class="muted">集保資料缺口。</div>'}
      </div><p class="small muted">${bigBase&&bigTop.length&&bigBase.date!==bigTop[0].date?"括號為與本機基準週差":"首週先建本機基準，下週起顯示增減"}。</p>
      ${bigTop.length?`<button type="button" class="btn" id="batchWatch">${bigTop.every(x=>isWatching(x.code))?"★ Top 5":"☆ Top 5"}</button>`:""}</div>
      <div class="card"><h3>法人連買 / 連賣</h3><div class="rows">
        ${streakBuy.map(x=>`<button type="button" class="row" data-stock="${x.s.code}"><span>${x.s.code} ${esc2(x.s.name)} <span class="tag buy">連買 ${x.st} 日</span></span><b class="mono">${YI(x.amt)}</b></button>`).join("")}
        ${streakSell.map(x=>`<button type="button" class="row" data-stock="${x.s.code}"><span>${x.s.code} ${esc2(x.s.name)} <span class="tag sell">連賣 ${-x.st} 日</span></span><b class="mono">${YI(x.amt)}</b></button>`).join("")}
        ${!CHIP.loaded?'<div class="muted">法人明細載入後顯示。</div>':""}
      </div></div>
    </div>
    <div class="grid g2" style="margin-top:12px">
      <div class="card"><h3>兩週前法人買超前三族群回顧（${reviewDay?dateLabel(reviewDay.date):"—"}）</h3><div class="rows">
        ${reviewTop.map(s=>{const now=lastDay&&lastDay.sectors.find(x=>x.name===s.name);
          return `<div class="row"><span>${esc2(s.name)}<div class="sub">當時法人 ${YI(s.amt)}${s.amt<0?"（當時為賣超，非熱門）":""} · 兩週累計約 ${SF(days.slice(Math.max(0,days.length-11)).reduce((acc,d)=>{const x=d.sectors.find(y=>y.name===s.name);return acc+(x?x.pct:0);},0),1)}%</div></span>
          <b class="mono">${now?"今日 "+SF(now.pct)+"%":"—"}</b></div>`;}).join("")||'<div class="muted">歷史不足。</div>'}
      </div><p class="small muted">自我回顧：熱門族群兩週後是否延續，避免只看當下。</p></div>
      <div class="card"><h3>主題熱度 A–D</h3><p class="small muted">分級：A＝買超＋漲≥2%＋買超家數≥60%；B＝買超且上漲；C＝買超但下跌；D＝賣超。依等級再依金額排序，B 金額可能大於 A。</p>
        ${hasA?"":`<p>${hl("今日無 A 級主題","warn")}，不硬湊。</p>`}
        <div class="rows">${themes.slice(0,8).map(t=>`<div class="row" data-sector="${esc2(t.name)}" tabindex="0" aria-label="${esc2(t.name)} 主題熱度 ${t.grade} 級">
          <span class="theme-main"><span class="grade ${t.grade} score-tap"${scoreAttr(themeGradeInfo(t))} aria-label="主題熱度 ${t.grade} 級，點看怎麼分"><span class="grade-letter">${t.grade}</span></span><span class="theme-name">${esc2(t.name)}</span>
          <div class="sub">${t.grade==="A"?"買超＋漲≥2%＋家數≥60%":t.grade==="B"?"買超、股價跟上（未達 A）":t.grade==="C"?"買超、股價未動（潛伏）":"賣超/退潮，避開"} · ${t.buy}/${t.total} 檔買超 · ${SF(t.pct,1)}%</div></span>
          <b class="mono ${CL(t.amt)}">${YI(t.amt)}</b></div>`).join("")}</div>
      </div>
    </div>
  </div>
  <div class="act" id="act3"><div class="act-hero"><div class="kicker">第三幕 · 個股</div><h2>落到你的名單與行動</h2><p>族群定池子之後，只看三件事：你的觀察股有沒有觸發、今天能不能行動、散戶與大戶在做什麼。</p></div>
    <div class="card" style="margin-bottom:12px"><h3>追蹤提醒摘要</h3><p class="small muted">為什麼提醒（法人連買/連賣）→ 什麼情況改變（轉賣超/跌破買入區）→ 想看數據（點開個股頁價格 bar 與籌碼）。</p><div class="rows">
      ${state.watch.map(w=>{const s=M.stocks[w.code];const st=CHIP.loaded?streak(w.code):0;
        const it=window.intraOf?intraOf(w.code):null;
        const px=it?it.price:(s?s.close:NaN),pc=it?iPct(it,s?s.pct:NaN):(s?s.pct:NaN);
        return `<button type="button" class="row" data-stock="${w.code}"><span>${w.code} ${esc2(s?s.name:(w.name||""))}
        ${st>=2?`<span class="tag buy">法人連買 ${st} 日</span>`:st<=-2?`<span class="tag sell">法人連賣 ${-st} 日</span>`:""}${it?` <span class="tag hold">${esc2(iTag(it))}</span>`:""}</span>
        <b class="mono ${CL(pc)}">${isFinite(px)?F(px,2)+"（"+SF(pc)+"%）":"查無收盤"}</b></button>`;}).join("")
        ||'<div class="muted">尚無觀察股，在「觀察股」頁管理區新增。</div>'}
    </div></div>
    ${signalCards()}
    <div class="card" style="margin-top:12px"><h3>今日行動清單</h3>
      <ul style="margin:6px 0;padding-left:18px;line-height:1.8">
        <li>先看結論：今日結構 ${hl(verdict,vk)}，溫度 ${temp.score}/100${temp.score>=80?"，過熱不追價":temp.score<=35?"，冰點分批觀察":""}</li>
        <li>觀察股點 🔔 設定提醒：設定時看新手掛單參考，開啟後依浮動區間自動提醒掛買/掛賣；★ 再點可取消觀察</li>
        <li>價值候選先看前三名（綜合評分 /100，與價值頁同一候選池）與便宜原因，不因便宜直接買</li>
      </ul>
      <p class="small muted" style="line-height:1.7">策略回測：公開版以法人連買＋買入區規則做代理回測，勝率與樣本見策略頁；無完整歷史逐筆回測時標示缺口，不假裝。來源標籤：TWSE／TPEx／TAIFEX／TDCC／Worker 快照，各段資料日見新鮮度列。</p>
      <button type="button" class="btn primary" id="goValue">看價值候選前三名 →</button>
      <div class="rows" id="valueTop3" style="margin-top:10px"><div class="muted small">價值候選前三名載入中…</div></div>
    </div>
  </div>
  <footer class="card" style="margin-top:18px"><p class="small muted" style="line-height:1.75">教育／研究用途，非投資建議。資料來源：TWSE、TPEx、TAIFEX、TDCC 公開資料與排程快照；缺口明示暫定／資料不足。公開版觀察名單與偏好只存本機瀏覽器；空間版存伺服器。版本標記：公開版 parity 2026-12-22z35。</p></footer>`;
  ensureValuePool();renderValueTop3();
  const vpd=q("#viewPrevDayBtn");if(vpd)vpd.onclick=()=>{
    const prev=days.map(d=>d.date).filter(d=>d<M.date).pop()||(()=>{const dt=new Date(+M.date.slice(0,4),+M.date.slice(4,6)-1,+M.date.slice(6,8));dt.setDate(dt.getDate()-1);while(dt.getDay()===0||dt.getDay()===6)dt.setDate(dt.getDate()-1);return ymd(dt);})();
    if(window.__switchMarketDate){toast("切換檢視上一交易日 "+dateLabel(prev)+"…");window.__switchMarketDate(prev);}
  };
  const vld=q("#viewLatestDayBtn");if(vld)vld.onclick=()=>{
    if(window.__switchMarketDate){toast("回到最新交易日…");window.__switchMarketDate(null);}
  };
  const gv=q("#goValue");if(gv)gv.onclick=()=>{const b=q('nav.bottom button[data-tab="value"]');if(b)b.click();};
  hydratePriceBars(parity);
  const bw=q("#batchWatch");
  if(bw)bw.onclick=e=>{e.preventDefault();e.stopPropagation();const allOn=bigTop.every(x=>isWatching(x.code));
    if(allOn){const codes=new Set(bigTop.map(x=>x.code));
      state.watch=state.watch.filter(w=>!codes.has(w.code));}
    else bigTop.forEach(x=>{if(!isWatching(x.code))
      state.watch.push({code:x.code,name:M.stocks[x.code].name,note:"大戶Top5"});});
    save();renderWatch();renderPortfolio();renderWatchParity();syncWatchButtons();
    bw.textContent=allOn?"☆ Top 5":"★ Top 5";
    if(window.toast)toast(allOn?"已取消 Top 5 觀察":"★ 已加入 Top 5 觀察（再點可全部取消）");};
  scheduleGloss();
}

/* ---------- Value candidates parity (27-item checklist) ---------- */
const VP_KEY="tw-value-prefs-v1";
const CAND_DEFAULTS={sortKey:"composite",sortDir:"desc",filter:"all",sector:"",sectors:[],peMax:12,yieldMin:4,pbMax:1.5};
let vp=(()=>{try{const raw=JSON.parse(localStorage.getItem(VP_KEY)||"{}");
  const sortMap={score:"composite",amount:"mcap",vol:"rev"};
  const merged={...CAND_DEFAULTS,...raw};
  if(raw.sort&&!raw.sortKey)merged.sortKey=sortMap[raw.sort]||raw.sort;
  if(raw.dir&&!raw.sortDir)merged.sortDir=raw.dir;
  if(raw.filter==="buy")merged.filter="zone";
  if(Array.isArray(raw.industries)&&!raw.sectors)merged.sectors=raw.industries;
  if(raw.pe!=null&&raw.peMax==null)merged.peMax=raw.pe;
  if(raw.yield!=null&&raw.yieldMin==null)merged.yieldMin=raw.yield;
  if(raw.pb!=null&&raw.pbMax==null)merged.pbMax=raw.pb;
  if(!Array.isArray(merged.sectors))merged.sectors=merged.sector?[merged.sector]:[];
  return merged;}catch(e){return {...CAND_DEFAULTS};}})();
let vpSavedNote="";
function saveVp(){try{localStorage.setItem(VP_KEY,JSON.stringify(vp));vpSavedNote=" · 偏好已存本機";}
  catch(e){vpSavedNote=" · 偏好儲存失敗";}}
const SORT_KEYS=[["composite","綜合評分","desc"],["pe","本益比","asc"],["yield","殖利率","desc"],
 ["pb","股價淨值比","asc"],["roe","ROE","desc"],["quality","品質分","desc"],
 ["streak","法人連買天數","desc"],["dist","距買入區距離","asc"],["rr","風險報酬比","desc"],
 ["pct","漲跌幅","desc"],["mcap","市值","desc"],["rev","營收成長","desc"]];
function cheapTags(x){
  const t=[];
  if(x.pe>0&&x.pe<5)t.push("PE極低：可能獲利高峰/一次性收益");
  if(x.pb>0&&x.pb<0.5)t.push("PB<0.5：資產折價或市場不信任帳面價值");
  if(x.yield>8)t.push("殖利率>8%：留意資本公積配息/獲利下滑");
  if(x.industry==="建材營造")t.push("營建股：獲利認列不連續");
  if(x.industry==="金融保險")t.push("金融股：估值受利率與投資損益影響");
  if(x.industry==="航運")t.push("航運股：運價循環高峰疑慮");
  if(!t.length)t.push("便宜原因未明，需查財報");
  return t;
}
function qualityTags(x){
  const t=[];
  if(!x.fin)t.push("財報資料不足（品質分為代理）");
  else{
    if(x.debt!=null&&x.debt>70)t.push("負債比 "+F(x.debt,0)+"% 偏高");
    if(x.roe!=null&&x.roe<5)t.push("ROE "+F(x.roe,1)+"% 偏低");
    if(x.rev!=null&&x.rev<-10)t.push("累計營收 YoY "+SF(x.rev,1)+"% 衰退");
    if(x.eps!=null&&x.eps<1)t.push("EPS "+F(x.eps,2)+" 偏低");
    if(x.eps!=null&&x.eps>20)t.push("EPS "+F(x.eps,2)+" 異常高：留意一次性收益/獲利高峰");
    if(x.roe!=null&&x.roe>40)t.push("ROE "+F(x.roe,1)+"% 異常高：留意一次性收益");
    if(x.debt==null)t.push(x.industry==="金融保險"?"負債比缺口（金融業財報表不同）":"負債比/ROE 財報缺口（非金融業，待補）");
  }
  if(x.streak<=-2)t.push("法人連賣 "+(-x.streak)+" 日");
  if(x.s.pct>5)t.push("今日漲幅大，留意追高");
  if(x.s.pct<-3)t.push("今日跌幅大，便宜可能有原因");
  if(!t.length)t.push("無明顯品質警示");
  return t;
}
function valuePoolRaw(){
  let excluded=0;
  const funnel={universe:0,amountOk:0,valuationOk:0,thresholdOk:0,excluded:0};
  M.list.forEach(x=>{if(/^\d{4}$/.test(x.code)&&!x.code.startsWith("0")){
    funnel.universe++;
    if(x.amount>=3e7){funnel.amountOk++;
      const vv=M.valuation[x.code];
      if(vv){funnel.valuationOk++;
        if(vv.pe>0&&vv.pe<=vp.peMax&&vv.yield>=vp.yieldMin&&vv.pb>0&&vv.pb<=vp.pbMax)funnel.thresholdOk++;}}}});
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const list=M.list.filter(s=>/^\d{4}$/.test(s.code)&&!s.code.startsWith("0")&&s.amount>=3e7).map(s=>{
    const v=M.valuation[s.code];if(!v)return null;
    if(!(v.pe>0&&v.pe<=vp.peMax&&v.yield>=vp.yieldMin&&v.pb>0&&v.pb<=vp.pbMax))return null;
    const fin=finOf(s.code),industry=sectorOf(s.code);
    /* Space exclusions: EPS<=0, or debt ratio>85% for non-financials */
    if(fin&&fin.eps!=null&&fin.eps<=0){excluded++;return null;}
    if(fin&&fin.debt!=null&&fin.debt>85&&industry!=="金融保險"){excluded++;return null;}
    let quality;
    if(fin&&(fin.eps!=null||fin.roe!=null)){
      quality=Math.round(clamp(50
        +(fin.eps!=null?clamp(fin.eps*2,-15,15):0)
        +(fin.roe!=null?clamp((fin.roe-8)*0.8,-15,20):0)
        +(fin.rev!=null?clamp(fin.rev*0.2,-10,10):0)
        -(fin.debt!=null?clamp((fin.debt-50)*0.5,0,20):0),0,100));
    }else{
      const roeProxy=v.pe>0?v.pb/v.pe*100:NaN;
      quality=Math.max(0,Math.min(100,Math.round(40+Math.min(30,roeProxy||0)+Math.min(20,Math.log10(Math.max(1,s.amount))-7)*8)));
    }
    const chasePenalty=s.pct>3?Math.min(12,(s.pct-3)*2.5):0;
    const dipBonus=s.pct>=-3&&s.pct<=1?3:0;
    const score=Math.round(Math.min(99,Math.max(0,40+(12-v.pe)*2.2+(v.yield-4)*4+(1.5-v.pb)*14+dipBonus-chasePenalty)));
    const composite=Math.round(((score+quality*0.3)/1.3)*10)/10;
    const intra0=(window.BACKEND&&BACKEND.intraday)?BACKEND.intraday[s.code]:null;
    const intra=intra0&&typeof intra0.price==="number"?intra0:null;
    const px=intra?intra.price:s.close;
    const pctNow=intra?iPct(intra,s.pct):s.pct;
    return{s,v,fin,score,quality,composite,intraTime:intra?iTag(intra):null,pe:v.pe,yield:v.yield,pb:v.pb,
      roe:fin?fin.roe:null,rev:fin?fin.rev:null,
      mcap:mcapOf(s.code,px),eps:fin?fin.eps:null,debt:fin?fin.debt:null,
      streak:CHIP.loaded?streak(s.code):0,industry,
      px,pctNow,intra:!!intra,levels:null,dist:null,rr:null,inZone:false};
  }).filter(Boolean).sort((a,b)=>b.composite-a.composite);
  funnel.excluded=excluded;
  list.excluded=excluded;list.funnel=funnel;
  return list;
}
let valueState={key:"",pool:null,poolCount:0,hidden:0,capped:false,loading:false,error:false,funnel:null};
function renderValueTop3(){const vt=q("#valueTop3");if(!vt)return;
  if(valueState.error){vt.innerHTML='<div class="muted small">候選資料缺口。</div>';return;}
  if(!valueState.pool){vt.innerHTML='<div class="muted small"><span class="spin"></span> 價值候選前三名載入中…</div>';return;}
  const top=valueState.pool.slice().sort((a,b)=>(b.composite??-1)-(a.composite??-1)).slice(0,3);
  vt.innerHTML=top.map(x=>`<div class="row" tabindex="0" data-stock="${x.s.code}"><span>${x.s.code} ${esc2(x.s.name)}<div class="sub">PE ${F(x.v?.pe,1)} · 殖利率 ${F(x.v?.yield,1)}% · PB ${F(x.v?.pb,2)}${x.roe!=null?` · ROE ${F(x.roe,1)}%`:""}${x.mcap!=null?` · 市值 ${F(x.mcap/1e8,0)} 億`:""}</div></span><b class="mono score-tap"${scoreAttr(valueScoreInfo(x))} aria-label="綜合評分 ${F(x.composite,1)}，點看怎麼算">${F(x.composite,1)} /100</b></div>`).join("")||'<div class="muted small">目前門檻下無候選股。</div>';}
async function ensureValuePool(){
  const key=[M.date,M.valuationDate,vp.peMax,vp.yieldMin,vp.pbMax,CHIP.loaded?CHIP.days[0]?.date:"","fin"+window.FIN.version].join("|");
  if(valueState.key===key&&(valueState.pool||valueState.loading))return;
  valueState={key,pool:null,poolCount:0,hidden:0,capped:false,loading:true,error:false,funnel:null};
  renderValue();
  try{
    const raw=valuePoolRaw();
    window.__valuePoolCodes=raw.slice(0,40).map(x=>x.s.code);
    if(window.__requestIntraday)window.__requestIntraday(window.__valuePoolCodes);
    const capped=raw.slice(0,80);
    for(let i=0;i<capped.length;i+=8){
      await Promise.all(capped.slice(i,i+8).map(async(x,j)=>{
        if(i+j>=40)return;
        const lv=enrichLevels(await levelsFor(x.s.code));
        if(lv){x.levels=lv;x.dist=(x.px-lv.buyHi)/lv.buyHi*100;x.rr=lv.rr;
          x.inZone=x.px>=lv.buyLo&&x.px<=lv.buyHi;}
      }));
    }
    let hidden=raw.excluded||0;
    const list=capped.filter(x=>{
      if(x.levels&&(x.levels.rrRaw>6||!(x.levels.tp1<x.levels.tp2))){hidden++;return false;}
      return true;});
    if(valueState.key!==key)return;
    valueState={key,pool:list,poolCount:raw.length,hidden,capped:raw.length>80,loading:false,error:false,funnel:raw.funnel||null};
  }catch(e){if(valueState.key===key)valueState={...valueState,loading:false,error:true};}
  renderValue();renderValueTop3();
}
function numOpts(vals,cur,fmtFn){
  return [...new Set([...vals,cur])].sort((a,b)=>a-b)
    .map(n=>`<option value="${n}" ${cur===n?"selected":""}>${fmtFn(n)}</option>`).join("");
}
function renderValue(){
  const box=q("#valueControls");if(!box)return;
  if(!window.M||!M.date){const sub=q("#valueHeadSub");if(sub)sub.textContent="載入中…";return;}
  const pool=valueState.pool||[];
  const counts=new Map();
  pool.filter(x=>vp.filter==="all"?true:vp.filter==="zone"?x.inZone
    :vp.filter==="fin"?x.industry==="金融保險":x.industry!=="金融保險")
    .forEach(x=>counts.set(x.industry,(counts.get(x.industry)||0)+1));
  let industries=[...counts.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"zh-TW"));
  if(!industries.length&&window.M&&M.list.length){
    const uc=new Map();
    M.list.forEach(x=>{if(/^\d{4}$/.test(x.code)&&M.valuation[x.code]){
      const ind=sectorOf(x.code);uc.set(ind,(uc.get(ind)||0)+1);}});
    industries=[...uc.entries()].sort((a,b)=>b[1]-a[1]).map(([n])=>[n,0]);
  }
  const isDefault=vp.peMax===12&&vp.yieldMin===4&&vp.pbMax===1.5;
  const summary=vp.sectors.length===0?"全部產業":vp.sectors.length===1?vp.sectors[0]:`已選 ${vp.sectors.length} 個`;
  box.innerHTML=`<div class="card value-controls">
    <div>
      <div class="vc-head"><b>篩選門檻</b><span class="muted small">成交金額固定 ≥3,000 萬${vpSavedNote}</span></div>
      <div class="vc-thresholds">
        <label><span class="vc-lab">本益比上限</span><select id="vpPe" aria-label="本益比上限">${numOpts([5,6,7,8,9,10,11,12,13,14,15,16,18,20,25,30],vp.peMax,n=>`PE≤${F(n,1)}`)}</select></label>
        <label><span class="vc-lab">殖利率下限</span><select id="vpYield" aria-label="殖利率下限">${numOpts([0,1,2,3,3.5,4,4.5,5,6,7,8,10],vp.yieldMin,n=>`≥${F(n,1)}%`)}</select></label>
        <label class="vc-pb"><span class="vc-lab">淨值比上限</span><select id="vpPb" aria-label="股價淨值比上限">${numOpts([0.5,0.8,1,1.2,1.5,1.8,2,2.5,3],vp.pbMax,n=>`PB≤${F(n,1)}`)}</select></label>
      </div>
      <button type="button" class="btn" id="vpReset" style="margin-top:10px">重設全部（門檻 PE≤12 · 殖利率≥4% · PB≤1.5 · 篩選全部 · 產業全部 · 綜合評分大→小）</button>
      <div id="vpPresetBar"></div>
      <span class="muted small">門檻/篩選/排序自動存本機，下次開啟沿用（不重置你的偏好）</span>
      ${valueState.loading?`<span class="muted small" style="margin-left:8px"><span class="spin"></span> 依新門檻重算中…</span>`:""}
    </div>
    <div class="vc-filters">
      <label><span class="vc-lab">篩選</span><select id="vpFilter" aria-label="篩選">
        ${[["all","全部"],["zone","僅買入區內"],["fin","金融"],["nonfin","非金融"]]
          .map(([k,n])=>`<option value="${k}" ${vp.filter===k?"selected":""}>${n}</option>`).join("")}</select></label>
      <div class="multi" id="vpMulti">
        <span class="vc-label">產業別（多選）${vp.sectors.length?`（已選 ${vp.sectors.length}）`:""}</span>
        <button type="button" aria-label="產業別多選" aria-haspopup="listbox" aria-expanded="false"
          ${vp.sectors.length?`title="${esc2(vp.sectors.join("、"))}"`:""}><span class="vc-summary">${esc2(summary)}</span><span aria-hidden="true">▾</span></button>
        <div class="panel" role="listbox" aria-multiselectable="true" aria-label="產業別多選">
          <div class="vc-panel-btns">
            <button type="button" id="vpAll" aria-label="全選產業">全選</button>
            <button type="button" id="vpClear" aria-label="清除產業選擇">清除（=全部）</button>
            <button type="button" id="vpDone" class="primary" aria-label="完成產業選擇">完成</button>
          </div>
          ${industries.length?industries.map(([n,c])=>`<label><input type="checkbox" value="${esc2(n)}" aria-label="${esc2(n)}" ${vp.sectors.includes(n)?"checked":""}><span class="vc-ind">${esc2(n)}</span><span class="mono muted small">${c}</span></label>`).join("")
            :'<div class="muted small" style="padding:8px">估值資料缺口，產業清單暫無（非無候選）</div>'}
        </div>
      </div>
      <label><span class="vc-lab">排序</span><select id="vpSort" aria-label="排序">${SORT_KEYS.map(([k,n])=>`<option value="${k}" ${vp.sortKey===k?"selected":""}>${n}</option>`).join("")}</select></label>
      <label><span class="vc-lab">排序方向</span><select id="vpDir" aria-label="排序方向">
        <option value="desc" ${vp.sortDir==="desc"?"selected":""}>大→小</option>
        <option value="asc" ${vp.sortDir==="asc"?"selected":""}>小→大</option></select></label>
    </div>
  </div>`;
  const upd=patch=>{Object.assign(vp,patch);saveVp();renderValue();ensureValuePool();};
  q("#vpPe").onchange=e=>upd({peMax:+e.target.value});
  q("#vpYield").onchange=e=>upd({yieldMin:+e.target.value});
  q("#vpPb").onchange=e=>upd({pbMax:Math.round(+e.target.value*10)/10});
  q("#vpFilter").onchange=e=>upd({filter:e.target.value});
  q("#vpSort").onchange=e=>{const k=SORT_KEYS.find(x=>x[0]===e.target.value);
    upd({sortKey:e.target.value,sortDir:k?k[2]:"desc"});};
  q("#vpDir").onchange=e=>upd({sortDir:e.target.value});
  const reset=q("#vpReset");if(reset)reset.onclick=()=>upd({...CAND_DEFAULTS,sectors:[],sector:""});
  const sp=q("#vpSavePreset");if(sp)sp.onclick=()=>{
    try{localStorage.setItem("tw-value-preset",JSON.stringify(
      {peMax:vp.peMax,yieldMin:vp.yieldMin,pbMax:vp.pbMax,filter:vp.filter,sectors:vp.sectors,sortKey:vp.sortKey,sortDir:vp.sortDir}));
      toast("我的門檻已儲存（PE≤"+vp.peMax+" · 殖利率≥"+vp.yieldMin+"% · PB≤"+vp.pbMax+"）");renderValue();}
    catch(e){toast("儲存失敗");}};
  const ap=q("#vpApplyPreset");if(ap)ap.onclick=()=>{
    try{const preset=JSON.parse(localStorage.getItem("tw-value-preset")||"null");
      if(preset)upd(preset);}catch(e){}};
  const multi=q("#vpMulti"),mBtn=multi.querySelector(":scope > button"),panel=multi.querySelector(".panel");
  mBtn.onclick=()=>{
    const open=multi.classList.toggle("open");mBtn.setAttribute("aria-expanded",open);
    if(open){const r=multi.getBoundingClientRect();
      const vw=document.documentElement.clientWidth;
      const w=Math.min(256,Math.max(180,vw-24));
      panel.style.width=w+"px";panel.style.right="auto";
      panel.style.left=Math.max(12-r.left,Math.min(0,vw-12-w-r.left))+"px";}
  };
  if(!document.documentElement.dataset.vpOutside){document.documentElement.dataset.vpOutside="1";
    document.addEventListener("pointerdown",e=>{
      const m=q("#vpMulti");if(m&&!m.contains(e.target))m.classList.remove("open");});}
  multi.querySelectorAll("input[type=checkbox]").forEach(c=>c.onchange=()=>{
    vp.sectors=[...multi.querySelectorAll("input:checked")].map(x=>x.value);
    vp.sector=vp.sectors[0]||"";saveVp();renderValueRows();updateValueHead();
    const lbl=multi.querySelector(".vc-label");
    if(lbl)lbl.textContent=`產業別（多選）${vp.sectors.length?`（已選 ${vp.sectors.length}）`:""}`;
    mBtn.querySelector(".vc-summary").textContent=
      vp.sectors.length===0?"全部產業":vp.sectors.length===1?vp.sectors[0]:`已選 ${vp.sectors.length} 個`;
  });
  q("#vpAll").onclick=()=>upd({sectors:industries.map(([n])=>n),sector:industries[0]?.[0]||""});
  q("#vpClear").onclick=()=>upd({sectors:[],sector:""});
  q("#vpDone").onclick=()=>{multi.classList.remove("open");mBtn.setAttribute("aria-expanded","false");renderValue();};
  renderValueRows();ensureValuePool();
}
function filteredValueRows(){
  let pool=[...(valueState.pool||[])];
  pool=pool.filter(x=>(vp.filter==="all"?true:vp.filter==="zone"?x.inZone
    :vp.filter==="fin"?x.industry==="金融保險":x.industry!=="金融保險")
    &&(!vp.sectors.length||vp.sectors.includes(x.industry)));
  const val=x=>({composite:x.composite,pe:x.pe,yield:x.yield,pb:x.pb,roe:x.roe,
    quality:x.quality,streak:x.streak,dist:x.dist,rr:x.rr,pct:x.pctNow,
    mcap:x.mcap,rev:x.rev}[vp.sortKey]??x.composite);
  pool.sort((a,b)=>{const va=val(a),vb=val(b);
    if(va==null&&vb==null)return b.composite-a.composite;
    if(va==null)return 1;if(vb==null)return -1;
    return vp.sortDir==="asc"?va-vb:vb-va;});
  return pool;
}
function updateValueHead(){
  const sub=q("#valueHeadSub");if(!sub)return;
  if(!valueState.pool){sub.textContent="載入中…";return;}
  const sortLabel=(SORT_KEYS.find(k=>k[0]===vp.sortKey)||SORT_KEYS[0])[1];
  const fn=valueState.funnel;
  sub.textContent=`判斷依據 ${dateLabel(M.date)} · 估值 ${M.valuationDate?dateLabel(M.valuationDate)+(M.valuationDate!==M.date?"（前一交易日，判斷日 BWIBBU 尚未公布）":""):"缺口"}`
    +(fn?` · 漏斗：母體 ${fn.universe} → 成交≥3,000萬 ${fn.amountOk} → 有估值 ${fn.valuationOk} → 通過門檻 ${fn.thresholdOk} → 排除 EPS≤0/負債>85% ${fn.excluded} → 候選池 ${valueState.poolCount}`:` · 通過門檻 ${valueState.poolCount} 檔`)
    +` · 隱藏/排除 ${valueState.hidden} 檔 · 篩選後顯示 ${filteredValueRows().length} 檔 · 依${sortLabel}${vp.sortDir==="asc"?"由小到大":"由大到小"}`;
}
function candField(label,value,clsName="",info=null){
  return `<span class="cand-field"><span class="cand-label">${label}</span><b class="mono ${clsName}${info?" score-tap":""}"${info?scoreAttr(info):""}>${value}</b></span>`;
}
function renderValueRows(){
  const rows=q("#valueRows");if(!rows)return;
  updateValueHead();
  const method=q("#valueMethod");
  if(valueState.error){rows.innerHTML='<div class="up">候選資料載入失敗，請稍後重試或按右上「立即更新」。</div>';if(method)method.textContent="";return;}
  if(!valueState.pool){rows.innerHTML='<div class="muted"><span class="spin"></span> 候選池計算中（首次依門檻計算價位，稍候）…</div>';return;}
  const pool=filteredValueRows();
  const watchSet=new Set((window.state?.watch||[]).map(w=>w.code));
  rows.innerHTML=pool.length?pool.map((x,i)=>`<div class="row cand-row" data-stock="${x.s.code}" tabindex="0" aria-label="${x.s.code} ${esc2(x.s.name)}">
    <span class="cand-main">
      <span class="cand-head"><span class="cand-title"><span class="mono muted small">#${i+1}</span>
      <span class="name">${x.s.code} ${esc2(x.s.name)}</span>${quickActionsHtml(x.s.code)}
      <span class="tag">${esc2(x.industry)}</span>
      ${x.inZone?'<span class="tag buy">買入區內</span>':""}
      ${watchSet.has(x.s.code)?'<span class="tag sample">觀察中</span>':""}</span>
      <span class="cand-price"><b class="mono">${F(x.px,2)}</b>
      <span class="mono small ${CL(x.pctNow)}">${SF(x.pctNow,2)}%</span>
      ${x.intra?`<span class="muted cand-intra">${esc2(x.intraTime||"即時")}</span>`:`<span class="muted cand-intra">${mdOf(M.date)} 收盤</span>`}</span></span>
      <span class="cand-grid">
        ${candField("綜合評分",F(x.composite,1),"",valueScoreInfo(x))}
        ${candField("價值分 / 品質分",`${x.score} / ${x.quality}`,"",valueScoreInfo(x))}
        ${candField("本益比 PE",F(x.pe,1))}
        ${candField("殖利率",F(x.yield,1)+"%")}
        ${candField("淨值比 PB",F(x.pb,2))}
        ${candField("ROE（年化估）",x.roe!=null?F(x.roe,1)+"%":"—")}
        ${candField("累計營收 YoY",x.rev!=null?SF(x.rev,1)+"%":"—",x.rev!=null?CL(x.rev):"")}
        ${candField("市值",x.mcap!=null?F(x.mcap/1e8,0)+" 億":"—")}
        ${candField("法人連買/連賣",x.streak>=2?`連買 ${x.streak} 日`:x.streak<=-2?`連賣 ${-x.streak} 日`:x.streak===1?"買超 1 日":x.streak===-1?"賣超 1 日":"—",CL(x.streak))}
        ${candField("距買入區上緣",x.dist!=null?SF(x.dist,1)+"%":"—")}
        ${candField("風險報酬比",x.levels?.rr!=null?`${F(x.levels.rr,2)}${x.levels.rrCapped?"（截斷）":""}`:"—")}
        ${candField("EPS / 負債比",`${x.eps!=null?F(x.eps,2):"—"} / ${x.debt!=null?F(x.debt,0)+"%":"—"}`)}
      </span>
      <span class="cand-levels">${x.levels
        ?`買入區 ${F(x.levels.buyLo,2)}–${F(x.levels.buyHi,2)} · 追價上限 ${F(x.levels.chase,2)} · 停損 ${F(x.levels.stop,2)} · 停利1 ${F(x.levels.tp1,2)} / 停利2 ${F(x.levels.tp2,2)} · ${adviceFor(x.px,x.levels)}`
        :"價位未計算（綜合評分 40 名外；點開個股頁看完整價位）"}
        <br>便宜原因：${cheapTags(x).join("；")} · 品質警示：${qualityTags(x).join("；")}</span>
      ${x.levels?priceBar(x.px,x.levels,true):""}
    </span></div>`).join("")
    :(!Object.keys(M.valuation||{}).length
      ?'<div class="muted">估值資料缺口：BWIBBU 尚未公布/抓取失敗，候選池無法計算（這是資料缺失，不是沒有便宜股）。稍後按「立即更新」重試。</div>'
      :valueState.funnel&&valueState.funnel.thresholdOk===0
        ?`<div class="muted">有估值資料（${valueState.funnel.valuationOk} 檔，${M.valuationDate?dateLabel(M.valuationDate):""}），但目前門檻（PE≤${vp.peMax} · 殖利率≥${vp.yieldMin}% · PB≤${vp.pbMax}）下無股票通過。放寬門檻再看。</div>`
        :vp.filter==="zone"
          ?`<div class="muted">候選池有 ${valueState.poolCount} 檔，但「僅買入區內」目前 0 檔（價位僅計算綜合評分前 40 檔，其餘未判定買入區）。切換篩選為「全部」可看完整候選池。</div>`
          :'<div class="muted">通過門檻的股票經目前篩選/產業過濾後為 0 檔。清除篩選或產業選擇再看。</div>');
  if(method)method.textContent=
    "綜合評分 =（價值分 + 品質分×0.3）÷1.3（正規化至約 0–99）。價值分 = 40 + (12−PE)×2.2 + (殖利率−4)×4 + (1.5−PB)×14"
    +" +（當日漲跌 −3%~+1% 加 3 分；漲幅>3% 扣追高分 (漲幅−3)×2.5、上限 12），上限 99；門檻放寬時公式錨點不變，分數可比。"
    +(window.FIN.loaded
      ?`品質分：50 起跳，EPS 貢獻（EPS×2，夾 −15~15）＋ROE 貢獻（(ROE−8)×0.8，夾 −15~20）＋累計營收 YoY 貢獻（×0.2，夾 −10~10）−負債比扣分（超過 50% 部分 ×0.5，上限 20）。財報來源 TWSE OpenAPI（綜合損益/資產負債 ${window.FIN.period}、累計營收 ${window.FIN.revPeriod}、股數為已發行普通股）；EPS 為當年度累計至該季，ROE 年化估算，金融業負債比/ROE 表格不同顯示 —。`
      :"品質分：財報載入前以估值推估 ROE（PB÷PE）與成交金額代理；ROE／營收／市值／EPS／負債比欄位顯示 —，不造假。")
    +"EPS≤0 或負債比>85%（非金融）直接排除，風險報酬比原始>6 或停利倒掛的異常候選隱藏"
    +(valueState.hidden?`（本日隱藏/排除 ${valueState.hidden} 檔）`:"")+"。"
    +(valueState.capped?"候選池超過 80 檔，僅列綜合評分前 80 檔；收緊門檻可看其餘。":"")
    +"價位（買入區/風險報酬比）僅計算綜合評分前 40 檔，其餘排序時排最後。"
    +`法人連買 = 外資+投信同向連續天數（籌碼資料日 ${CHIP.loaded&&CHIP.days[0]?dateLabel(CHIP.days[0].date):"缺口"}）；距買入區為負代表已低於買入區上緣。`
    +"買入區上緣封頂現價×1.02（距上緣最低約 -2.0%，公式截斷已註明）；目標＝近60日高點群，不高於現價時現價×1.08，距現價可達 +90% 以上屬壓力位公式、非預測。距買入區上緣＝(現價-上緣)/上緣。市值 = 收盤價 × 已發行普通股數。排序與篩選偏好存在本機，下次開啟自動套用。評分是篩選排序，不是買進建議；點股票看詳情，點 ☆ 加入觀察、★ 再點一次取消，點 🔔 可設定掛買/掛賣提醒。";
  scheduleGloss();
}

/* ---------- Watch parity ---------- */
let watchGen=0;
function renderWatchParity(){
  const box=q("#watchParityRows");if(!box||!window.M||!M.date)return;
  if(!state.watch.length){box.innerHTML='<div class="muted">還沒有觀察股。到「價值候選」點 ☆ 加入觀察，或在下方管理區輸入代號新增；加入後點 🔔 設定提醒，設定時會顯示新手掛單參考，之後自動依浮動區間提醒你。</div>';return;}
  const gen=++watchGen;
  const items=state.watch.map(w=>{
    const s=M.stocks[w.code];
    const intra=window.intraOf?intraOf(w.code):null;
    const px=intra?intra.price:(s?s.close:NaN);
    const lv=lvCache[w.code]?floatLevels(lvCache[w.code],px,w.code):null;
    return{w,s,lv,intra,px,pctNow:intra?iPct(intra,s?s.pct:NaN):(s?s.pct:NaN),
      dist:s&&lv?(px-lv.buyHi)/lv.buyHi*100:NaN,
      streak:CHIP.loaded?streak(w.code):0};
  });
  const mode=q("#watchSort").value;
  items.sort((a,b)=>mode==="pct"?(isFinite(b.pctNow)?b.pctNow:-999)-(isFinite(a.pctNow)?a.pctNow:-999)
    :mode==="streak"?b.streak-a.streak:mode==="code"?a.w.code.localeCompare(b.w.code)
    :(isFinite(a.dist)?a.dist:999)-(isFinite(b.dist)?b.dist:999));
  const _hold=state.holdings||[];
  let _mvAll=0,_mvCosted=0,_cost=0,_divTotal=0,_hn=0,_costedN=0,_missingCostN=0;
  _hold.forEach(h=>{const st=M.stocks[h.code],it=window.intraOf?intraOf(h.code):null;
    const px=it?it.price:(st?st.close:NaN),hasPx=isFinite(px);
    if(hasPx){_mvAll+=px*h.shares;_hn++;}
    if(h.cost>0){if(hasPx){_mvCosted+=px*h.shares;_cost+=h.cost*h.shares;_divTotal+=(+h.dividend>0?+h.dividend:0);_costedN++;}}
    else{_missingCostN++;}});
  const _pnl=_mvCosted-_cost,_adjCost=Math.max(0,_cost-_divTotal),_adjPnl=_mvCosted-_adjCost;
  const _summary=_hold.length?`<div class="row watch-summary"><span><span class="name">持股損益總覽</span>
    <div class="sub">${_hn}/${_hold.length} 檔有現價${_cost>0?" · 已填成本 "+F(_cost)+" 元（"+_costedN+" 檔）":" · 未填成本"}${_missingCostN>0?` · <span class="warn-line">另有 ${_missingCostN} 檔未填成本未計入損益</span> <button type="button" class="btn-link" data-open-holdings>點此補填</button>`:""}</div></span>
    <span style="text-align:right"><b class="mono">市值 ${F(_mvAll)} 元</b>
    ${_cost>0?`<div class="mono small ${CL(_pnl)}">未實現 ${SF(_pnl,0)} 元（${SF(_pnl/_cost*100,1)}%）</div>${_divTotal>0?`<div class="mono small ${CL(_adjPnl)}">含息還原 ${SF(_adjPnl,0)} 元（${_adjCost>0?SF(_adjPnl/_adjCost*100,1)+"%":"成本歸零"}）</div>`:""}`:""}</span></div>`:"";
  box.innerHTML=_summary+items.map(x=>x.s?`<div class="row watch-row" data-stock="${x.w.code}" tabindex="0" aria-label="${x.w.code} ${esc2(x.s.name)}">
    <span class="cand-main"><span class="cand-head"><span class="cand-title"><span class="name">${x.w.code} ${esc2(x.s.name)}</span>${quickActionsHtml(x.w.code)}
    ${x.w.sample?'<span class="tag sample">範例</span>':""}
    ${x.intra?`<span class="tag hold">${esc2(iTag(x.intra))}</span>`:""}
    ${x.streak>=2?`<span class="tag buy">連買 ${x.streak} 日</span>`:x.streak<=-2?`<span class="tag sell">連賣 ${-x.streak} 日</span>`:""}</span>
    <span class="cand-price"><b class="mono">${F(x.px,2)}</b>
    <span class="mono small ${CL(x.pctNow)}">${SF(x.pctNow)}%</span>${x.intra?`<span class="muted cand-intra">${esc2(iTag(x.intra))}</span>`:`<span class="muted cand-intra">${mdOf(M.date)} 收盤</span>`}</span></span>
    <div class="sub">${isFinite(x.dist)?(x.dist<=0?hl(x.lv&&x.px<x.lv.buyLo?"低於買入區":"在買入區內","bull"):"距買入區上緣 "+SF(x.dist,1)+"%（正=高於上緣）"):"買入區計算中"}${(()=>{const v=M.valuation[x.w.code],f=finOf(x.w.code),mc=mcapOf(x.w.code,x.px);
      const bits=[];if(v&&v.pe>0)bits.push("PE "+F(v.pe,1));if(v)bits.push("殖利率 "+F(v.yield,1)+"%");
      if(f&&f.roe!=null)bits.push("ROE "+F(f.roe,1)+"%");if(mc)bits.push("市值 "+F(mc/1e8,0)+" 億");
      return bits.length?" · "+bits.join(" · "):"";})()}</div>
    <span class="pbar-slot" data-pbar="${x.w.code}" data-price="${x.px}">${priceBar(x.px,x.lv)}</span><span class="watch-alert-sum small muted">${alertCountFor(x.w.code)?"🔔 已設 "+alertCountFor(x.w.code)+" 個提醒（區間浮動，自動依狀況提醒）":"尚未設定提醒，點 🔔 設定（設定時才顯示掛單參考）"}</span></span></div>`
    :`<div class="row"><span>${x.w.code} ${esc2(x.w.name||"")}<div class="sub">上市＋上櫃收盤檔查無（可能已下市或代號有誤）</div></span>
     <button type="button" class="btn" data-stock="${x.w.code}">查看</button></div>`).join("");
  hydratePriceBars(box);
  const oh=box.querySelector("[data-open-holdings]");
  if(oh)oh.onclick=ev=>{ev.preventDefault();ev.stopPropagation();
    const det=q("#watchManage");if(det)det.open=true;
    const fi=(state.holdings||[]).findIndex(h=>!(h.cost>0));
    setTimeout(()=>{const target=fi>=0?q("#holdCostEdit-"+fi):q("#holdingList");
      if(target){if(fi>=0)target.hidden=false;target.scrollIntoView({behavior:"smooth",block:"center"});
        const inp=q("#holdCostInp-"+fi);if(inp)inp.focus();}},80);};
  scheduleGloss();
  /* levels not cached yet: fetch, then one re-render (gen-guarded) so
     dist/bar appear without ever blocking the live price above */
  if(items.some(x=>x.s&&!x.lv)){
    Promise.all(items.filter(x=>x.s&&!x.lv).map(x=>levelsFor(x.w.code).catch(()=>null)))
      .then(()=>{if(gen===watchGen&&q("#tab-watch")?.classList.contains("on"))
        renderWatchParity();});
  }
}
q("#watchSort").onchange=renderWatchParity;

/* ---------- Industry map parity ---------- */
/* Curated supply-chain subset (hand-maintained, labelled); list filled to 100 by turnover. */
const CURATED=[
["2330","台積電","半導體","新竹",[["ASML","荷蘭"],["應材","美國"]],[["NVIDIA","美國"],["Apple","美國"],["AMD","美國"]]],
["2317","鴻海","其他電子","新北",[["台積電","台灣"]],[["Apple","美國"],["NVIDIA","美國"]]],
["2454","聯發科","半導體","新竹",[["台積電","台灣"]],[["小米","中國"],["三星","韓國"]]],
["2308","台達電","電子零組件","桃園",[["銅箔廠","台灣"]],[["NVIDIA","美國"],["微軟","美國"]]],
["2382","廣達","電腦週邊","桃園",[["NVIDIA","美國"],["台積電","台灣"]],[["微軟","美國"],["Google","美國"]]],
["3231","緯創","電腦週邊","新北",[["NVIDIA","美國"]],[["微軟","美國"]]],
["6669","緯穎","電腦週邊","新北",[["NVIDIA","美國"]],[["微軟","美國"],["Meta","美國"]]],
["2376","技嘉","電腦週邊","新北",[["NVIDIA","美國"]],[["微軟","美國"]]],
["2357","華碩","電腦週邊","台北",[["台積電","台灣"]],[["微軟","美國"]]],
["2303","聯電","半導體","新竹",[["ASML","荷蘭"]],[["高通","美國"]]],
["3711","日月光投控","半導體","高雄",[["台積電","台灣"]],[["Apple","美國"],["NVIDIA","美國"]]],
["3008","大立光","光電","台中",[["玻璃廠","日本"]],[["Apple","美國"]]],
["3034","聯詠","半導體","新竹",[["台積電","台灣"]],[["三星","韓國"]]],
["2379","瑞昱","半導體","新竹",[["台積電","台灣"]],[["三星","韓國"]]],
["2408","南亞科","半導體","新北",[["ASML","荷蘭"]],[["三星","韓國"]]],
["2327","國巨","電子零組件","新北",[["陶瓷粉","日本"]],[["Apple","美國"]]],
["3037","欣興","電子零組件","桃園",[["台積電","台灣"]],[["NVIDIA","美國"],["Apple","美國"]]],
["8046","南電","電子零組件","桃園",[["台積電","台灣"]],[["Apple","美國"]]],
["3189","景碩","電子零組件","桃園",[["台積電","台灣"]],[["Apple","美國"]]],
["2345","智邦","通信網路","新竹",[["博通","美國"]],[["微軟","美國"],["Meta","美國"]]],
["6285","啟碁","通信網路","新竹",[["高通","美國"]],[["SpaceX","美國"]]],
["2881","富邦金","金融保險","台北",[],[]],["2882","國泰金","金融保險","台北",[],[]],
["2891","中信金","金融保險","台北",[],[]],["2884","玉山金","金融保險","台北",[],[]],
["2412","中華電","通信網路","台北",[["諾基亞","芬蘭"]],[]],
["1301","台塑","塑膠","台北",[["原油","中東"]],[]],["1303","南亞","塑膠","台北",[["台塑","台灣"]],[]],
["2002","中鋼","鋼鐵","高雄",[["鐵礦砂","澳洲"]],[]],
["2603","長榮","航運","台北",[["造船廠","韓國"]],[]],["2609","陽明","航運","基隆",[["造船廠","韓國"]],[]],
["2615","萬海","航運","台北",[["造船廠","日本"]],[]],
["2618","長榮航","航運","桃園",[["波音","美國"],["空中巴士","法國"]],[]],
["1216","統一","食品","台南",[["原料商","台灣"]],[]],
["2912","統一超","貿易百貨","台北",[["統一","台灣"]],[]],
["2207","和泰車","汽車","台北",[["豐田","日本"]],[]],
["9910","豐泰","運動休閒","雲林",[["Nike","美國"]],[["Nike","美國"]]],
["9921","巨大","運動休閒","台中",[["零件廠","台灣"]],[]],
["1476","儒鴻","紡織","新北",[["Nike","美國"]],[["Nike","美國"],["lululemon","美國"]]],
["6505","台塑化","油電燃氣","雲林",[["原油","中東"]],[]],
["1101","台泥","水泥","台北",[["石灰石","台灣"]],[]],
["2409","友達","光電","新竹",[["玻璃廠","日本"]],[["三星","韓國"]]],
["3481","群創","光電","苗栗",[["玻璃廠","日本"]],[["三星","韓國"]]],
["3706","神達","電腦週邊","桃園",[["NVIDIA","美國"]],[["微軟","美國"]]],
["2356","英業達","電腦週邊","台北",[["NVIDIA","美國"]],[["微軟","美國"]]],
["4938","和碩","其他電子","台北",[["台積電","台灣"]],[["Apple","美國"]]],
["2353","宏碁","電腦週邊","新北",[["微軟","美國"]],[]],
["2395","研華","電腦週邊","台北",[["台積電","台灣"]],[]]];
const CITY={台北:[468,92],新北:[452,108],基隆:[492,78],桃園:[430,128],新竹:[408,168],新竹縣:[420,185],苗栗:[392,205],
 台中:[372,258],彰化:[358,300],南投:[395,315],雲林:[348,345],嘉義:[345,385],嘉義縣:[360,375],台南:[338,428],
 高雄:[352,478],屏東:[370,515],宜蘭:[495,140],花蓮:[500,270],台東:[465,430],澎湖:[255,360],金門:[150,300],
 連江:[300,120],其他:[400,300]};
/* Generic industry-chain position (public industry knowledge, NOT a
   company's disclosed suppliers/customers). Curated companies show their
   hand-maintained named links; everyone else shows this generic chain,
   labelled as such, instead of a blank 資料不足. */
const INDUSTRY_CHAIN={
 "半導體":{up:"矽晶圓/設備/材料",down:"系統廠/終端品牌",tags:["晶圓代工","IC設計","封測","半導體設備"]},
 "電腦週邊":{up:"CPU/GPU/零組件",down:"雲端業者/品牌廠",tags:["AI伺服器","PC/NB","主機板","散熱"]},
 "電子零組件":{up:"銅箔/樹脂/陶瓷粉",down:"系統組裝廠",tags:["PCB","被動元件","連接器","電源"]},
 "通信網路":{up:"晶片/光元件",down:"電信商/雲端業者",tags:["網通設備","光通訊","基地台"]},
 "光電":{up:"玻璃/偏光板/LED晶粒",down:"面板模組/品牌廠",tags:["面板","LED","光學鏡頭"]},
 "其他電子":{up:"晶片/零組件",down:"品牌客戶",tags:["EMS組裝","消費電子"]},
 "電子通路":{up:"原廠IC",down:"系統廠",tags:["IC通路"]},
 "資訊服務":{up:"雲端/軟體授權",down:"企業客戶",tags:["SI系統整合","雲端服務"]},
 "數位雲端":{up:"雲端基礎設施",down:"企業/消費者",tags:["電商","雲端平台"]},
 "金融保險":{up:"資金/保費",down:"企業/個人客戶",tags:["銀行","壽險","證券"]},
 "航運":{up:"造船/燃油",down:"貨主/旅客",tags:["貨櫃航運","散裝","航空"]},
 "塑膠":{up:"原油/乙烯",down:"加工廠/終端製品",tags:["塑化原料"]},
 "化學":{up:"基礎原料",down:"電子/民生工業",tags:["特用化學","材料"]},
 "鋼鐵":{up:"鐵礦砂/廢鋼",down:"營建/汽車/機械",tags:["鋼材"]},
 "水泥":{up:"石灰石",down:"營建工程",tags:["水泥/預拌混凝土"]},
 "建材營造":{up:"土地/建材",down:"購屋者/業主",tags:["建設","營造"]},
 "食品":{up:"農產原料",down:"通路/消費者",tags:["食品製造"]},
 "貿易百貨":{up:"供應商/品牌",down:"消費者",tags:["零售通路","百貨"]},
 "汽車":{up:"零組件/鋼材",down:"經銷商/車主",tags:["整車","汽車零組件"]},
 "紡織":{up:"纖維/染料",down:"品牌服飾",tags:["機能布料","成衣"]},
 "運動休閒":{up:"零件/材料",down:"品牌/通路",tags:["自行車","鞋類代工","健身器材"]},
 "生技醫療":{up:"原料藥/試劑",down:"醫院/藥局",tags:["新藥","醫材","保健"]},
 "油電燃氣":{up:"原油/天然氣",down:"工業/民生用戶",tags:["煉油","燃氣"]},
 "電機機械":{up:"鋼材/馬達",down:"工廠/工程業者",tags:["工具機","重電","自動化"]},
 "電器電纜":{up:"銅材",down:"電力工程/營建",tags:["電線電纜","家電"]},
 "玻璃陶瓷":{up:"矽砂",down:"營建/電子廠",tags:["玻璃"]},
 "造紙":{up:"紙漿",down:"包裝/印刷",tags:["紙業"]},
 "橡膠":{up:"天然/合成橡膠",down:"車廠/通路",tags:["輪胎"]},
 "觀光餐旅":{up:"食材/人力",down:"旅客/消費者",tags:["飯店","餐飲","旅行社"]},
 "綠能環保":{up:"模組/電池材料",down:"電網/企業",tags:["太陽能","儲能","環保"]},
 "居家生活":{up:"木材/五金",down:"通路/消費者",tags:["家具","家用品"]},
 "其他":{up:"原料/零組件",down:"客戶/通路",tags:["其他產業"]}};
const chainOf=c=>INDUSTRY_CHAIN[c.industry]||INDUSTRY_CHAIN["其他"];
/* Per-company tags for curated majors: generic industry tags mislabel
   e.g. 台達電 (power/thermal/automation) as PCB/被動元件. */
const COMPANY_TAGS={"2308":["電源供應器","散熱","工業自動化","電動車充電"],
 "2330":["晶圓代工","先進製程","CoWoS"],"2454":["手機晶片","IC設計"],
 "2317":["EMS組裝","AI伺服器","電動車"],"2382":["AI伺服器","筆電代工"],
 "3231":["AI伺服器","筆電代工"],"6669":["AI伺服器","雲端伺服器"],
 "2376":["主機板","顯示卡","AI伺服器"],"2327":["被動元件","MLCC"],
 "3037":["PCB","ABF載板"],"8046":["ABF載板","PCB"],"3189":["ABF載板","PCB"],
 "3008":["光學鏡頭"],"2345":["網通設備","交換器"],"6285":["網通設備","衛星通訊"],
 "3706":["伺服器","雲端"],"2356":["筆電代工","伺服器"],"4938":["EMS組裝","消費電子"],
 "3711":["封裝測試"],"2303":["晶圓代工"],"3034":["驅動IC"],"2379":["網通晶片"],
 "2408":["DRAM"],"2412":["電信服務"],"2881":["金控","壽險"],"2882":["金控","壽險"]};
const mapTags=c=>[...new Set([c.industry,
  ...(COMPANY_TAGS[c.code]||chainOf(c).tags),
  ...c.sup.map(x=>x[0]),...c.cus.map(x=>x[0])])];
const mapMatch=(c,kw)=>!kw||c.code.includes(kw)||c.name.toLowerCase().includes(kw)
  ||c.industry.toLowerCase().includes(kw)||(c.city||"").includes(kw)
  ||mapTags(c).some(t=>t.toLowerCase().includes(kw));
const mapNote=(list,kw)=>`顯示 ${list.length} 家（圖上 ${list.filter(c=>c.city&&c.city!=="其他").length} 家總部縣市已知、來源 TWSE/TPEx 公司基本資料住址；供應鏈手工整理 ${CURATED.length} 家有具名供應商/客戶，其餘顯示產業鏈通用標籤；名單依市值補齊至 120 家${kw?"；反向搜尋「"+kw+"」命中供應商/客戶/標籤":""}）`;
const mapRowSub=c=>c.city&&c.city!=="其他"
  ?`總部 ${c.city}${c.district?" "+c.district:""} · ${c.market||""} · ${mapTags(c).slice(1,3).join(" / ")}`
  :`總部縣市未建檔 · ${mapTags(c).slice(1,3).join(" / ")}`;
const IND_COLOR={"半導體":"#f6465d","電腦週邊":"#4c8dff","電子零組件":"#f0b90b","金融保險":"#2ebd85",
 "通信網路":"#b388ff","光電":"#ff8a5c","航運":"#38bdf8","塑膠":"#a3e635","其他電子":"#f472b6",
 "運動休閒":"#34d399","鋼鐵":"#94a3b8","食品":"#fbbf24","貿易百貨":"#a78bfa","汽車":"#60a5fa",
 "紡織":"#e879f9","油電燃氣":"#fb923c","水泥":"#a8a29e"};
let mapSel=null,mapZoom=1;
function mapCompanies(){
  const hq=code=>(window.hqOf?hqOf(code):null)||[];
  const cur=CURATED.map(c=>{const h=hq(c[0]);
    return{code:c[0],name:c[1],industry:c[2],city:h[0]||c[3],district:h[1]||"",
      market:h[3]||(M.stocks[c[0]]&&M.stocks[c[0]].market)||"上市",
      sup:c[4],cus:c[5],curated:true,s:M.stocks[c[0]]};});
  const seen=new Set(cur.map(c=>c.code));
  /* Fill to 120 by market cap (TPEx included via merged M.list); HQ
     city/district from TWSE/TPEx company basic info in the snapshot. */
  const fill=M.list.filter(s=>/^\d{4}$/.test(s.code)&&!seen.has(s.code))
    .sort((a,b)=>((mcapOf(b.code,b.close)||b.amount)-(mcapOf(a.code,a.close)||a.amount)))
    .slice(0,Math.max(0,120-cur.length))
    .map(s=>{const h=hq(s.code);
      return{code:s.code,name:s.name,industry:sectorOf(s.code),
        city:h[0]||"其他",district:h[1]||"",market:h[3]||s.market||"",
        sup:[],cus:[],curated:false,s};});
  return cur.concat(fill);
}
function renderMapSvg(){
  const box=q("#mapBox");if(!box||!window.M||!M.date)return;
  const all=mapCompanies();
  ensureMapMulti(all);
  const kw=q("#mapSearch").value.trim().toLowerCase();
  let list=all.filter(c=>(!mapIndustries.size||mapIndustries.has(c.industry))&&mapMatch(c,kw));
  const jitter={};
  const dots=list.filter(c=>c.city&&c.city!=="其他").map((c,i)=>{
    const base=CITY[c.city]||CITY["其他"];const n=jitter[c.city]=(jitter[c.city]||0)+1;
    const x=base[0]+((n*37)%70)-35,y=base[1]+((n*53)%60)-30;
    const r=c.curated?13:9;
    return `<g class="map-dot" data-map="${c.code}" transform="translate(${x},${y})">
      <circle r="${r}" fill="${IND_COLOR[c.industry]||"#94a3b8"}" fill-opacity="${mapSel===c.code?1:.75}"/>
      <text y="3">${esc2(c.name)}</text><title>${c.code} ${esc2(c.name)}</title></g>`;
  }).join("");
  let arrows="";
  const sel=all.find(c=>c.code===mapSel);
  if(sel){
    const base=CITY[sel.city]||CITY["其他"];
    const supList=sel.sup.length?sel.sup:[[chainOf(sel).up,"產業鏈上游（通用）"]];
    const cusList=sel.cus.length?sel.cus:[[chainOf(sel).down,"產業鏈下游（通用）"]];
    supList.forEach((x,i)=>{const y=70+i*56;
      arrows+=`<path class="arr-sup" d="M120 ${y} Q ${base[0]-120} ${y} ${base[0]} ${base[1]}" marker-end="url(#ahB)"/>
      <text class="map-node" x="16" y="${y+4}">${esc2(x[0])}（${esc2(x[1])}）</text>`;});
    cusList.forEach((x,i)=>{const y=70+i*56;
      arrows+=`<path class="arr-cus" d="M${base[0]} ${base[1]} Q ${base[0]+120} ${y} 700 ${y}" marker-end="url(#ahO)"/>
      <text class="map-node" x="706" y="${y+4}">${esc2(x[0])}（${esc2(x[1])}）</text>`;});
  }
  box.innerHTML=`<div class="zoomctl"><button type="button" class="btn" id="mapZoomOut">－</button>
    <b>${Math.round(mapZoom*100)}%</b><button type="button" class="btn" id="mapZoomIn">＋</button>
    <span class="small muted">藍箭頭＝供應商→公司，橘箭頭＝公司→客戶；總部縣市來自 TWSE/TPEx 公司基本資料；藍箭頭＝供應商→公司，橘箭頭＝公司→客戶（手工 ${CURATED.length} 家具名，其餘產業鏈通用）</span></div>
  <div class="mapwrap"><svg viewBox="0 0 820 560" style="transform:scale(${mapZoom});transform-origin:top left">
    <defs><marker id="ahB" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" fill="#38bdf8"/></marker>
    <marker id="ahO" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" fill="#fb923c"/></marker></defs>
    <path class="map-tw" d="M470 40 L520 90 L545 190 L520 330 L470 520 L430 430 L405 300 L415 160 L440 70 Z"/>
    ${arrows}${dots}</svg></div>`;
  q("#mapZoomIn").onclick=()=>{mapZoom=Math.min(2.5,mapZoom+0.25);renderMap();};
  q("#mapZoomOut").onclick=()=>{mapZoom=Math.max(0.6,mapZoom-0.25);renderMap();};
  box.querySelectorAll("[data-map]").forEach(d=>d.onclick=()=>selectMap(d.dataset.map,all));
  q("#mapListNote").textContent=mapNote(list,kw);
  q("#mapRows").innerHTML=list.map(c=>`<button type="button" class="row" data-maprow="${c.code}">
    <span><span class="name">${c.code} ${esc2(c.name)}</span> <span class="tag">${esc2(c.industry)}</span>
    <div class="sub">${esc2(mapRowSub(c))}</div></span>
    <span style="text-align:right">${c.s?(()=>{const it=window.intraOf?intraOf(c.code):null;
      const px=it?it.price:c.s.close,pc=it?iPct(it,c.s.pct):c.s.pct;
      return `<b class="mono">${F(px,2)}</b><div class="mono small ${CL(pc)}">${SF(pc)}%</div><div class="muted small">${it?esc2(iTag(it)):mdOf(M.date)+" 收盤"}</div>`;})():"—"}</span></button>`).join("");
  q("#mapRows").querySelectorAll("[data-maprow]").forEach(b=>b.onclick=()=>selectMap(b.dataset.maprow,all));
  if(sel)showMapInfo(sel);
  scheduleGloss();
}
function showMapInfo(c){
  q("#mapInfo").innerHTML=`<h3 class="map-info-head">${c.code} ${esc2(c.name)}${quickActionsHtml(c.code)}
    <span class="tag">${esc2(c.industry)}</span></h3>
    <div class="small" style="line-height:1.7">總部 ${c.city&&c.city!=="其他"?esc2(c.city+(c.district?" "+c.district:"")):"縣市未建檔"} · ${esc2(c.market||"")}${c.s?(()=>{const it=window.intraOf?intraOf(c.code):null;
      const px=it?it.price:c.s.close,pc=it?iPct(it,c.s.pct):c.s.pct;
      return ` · ${it?esc2(iTag(it)):mdOf(M.date)+" 收盤"} ${F(px,2)}（${SF(pc)}%）· 成交金額 ${F(c.s.amount/1e8,1)} 億（${mdOf(M.date)}）${mcapOf(c.code,px)?` · 市值 ${F(mcapOf(c.code,px)/1e8,0)} 億`:""}`;})():""}<br>
    標籤：${mapTags(c).map(t=>`<span class="tag">${esc2(t)}</span>`).join(" ")}<br>
    ${c.sup.length||c.cus.length
      ?`供應商：${c.sup.map(x=>esc2(x[0])+"（"+esc2(x[1])+"）").join("、")||"—"}<br>客戶：${c.cus.map(x=>esc2(x[0])+"（"+esc2(x[1])+"）").join("、")||"—"}<br><span class="muted">具名供應鏈為手工整理（公開報導常見關係），非公司揭露完整名單。</span>`
      :`產業鏈位置（通用，非該公司揭露）：上游 ${esc2(chainOf(c).up)} → ${esc2(c.industry)} → 下游 ${esc2(chainOf(c).down)}`}</div>
    <div class="chips" style="margin-top:10px">
      <button type="button" data-stock="${c.code}">看個股 K 線</button></div>`;
  syncWatchButtons();syncCompareButtons();
}
function selectMap(code,all){mapSel=code;renderMap();
  const c=(all||mapCompanies()).find(x=>x.code===code);if(c)showMapInfo(c);}
const _ms=q("#mapSearch");if(_ms)_ms.addEventListener("input",()=>renderMap());


/* ---------- Industry map: open-source Leaflet + OSM (public site) ---------- */
const CITY_LL={"台北":[25.033,121.565],"新北":[25.012,121.465],"基隆":[25.128,121.742],
 "桃園":[24.993,121.301],"新竹":[24.813,120.968],"新竹縣":[24.838,121.125],
 "苗栗":[24.560,120.821],"台中":[24.137,120.687],"彰化":[24.051,120.516],
 "南投":[23.961,120.972],"雲林":[23.709,120.431],"嘉義":[23.480,120.449],
 "嘉義縣":[23.452,120.255],"台南":[22.999,120.227],"高雄":[22.627,120.301],
 "屏東":[22.677,120.488],"宜蘭":[24.702,121.738],"花蓮":[23.987,121.602],
 "台東":[22.758,121.144],"澎湖":[23.571,119.579],"金門":[24.449,118.377],
 "連江":[26.160,119.949],"其他":[23.8,120.9]};
const REGION_LL={"美國":[39,-98],"荷蘭":[52.1,5.1],"日本":[36.2,138.25],"韓國":[36.5,127.9],
 "中國":[35,105],"台灣":[23.8,120.9],"芬蘭":[61.9,25.7],"中東":[27,45],"澳洲":[-25,134],
 "法國":[46.6,2.5]};
let mapIndustries=new Set(),leafletMap=null,leafletLayer=null,leafletFailed=false,leafletLoading=null,leafletFitted=false;
function ensureMapMulti(all){
  let host=q("#mapIndustryMulti");
  const inds=[...new Set(all.map(c=>c.industry))].sort();
  if(!host){
    const sel=q("#mapIndustry");if(!sel)return;
    host=document.createElement("div");host.className="multi";host.id="mapIndustryMulti";
    sel.replaceWith(host);
  }
  if(host.dataset.built===inds.join("|"))return;
  host.dataset.built=inds.join("|");
  host.innerHTML=`<button type="button">產業別（已選 ${mapIndustries.size} 個）▾</button>
    <div class="panel"><div class="chips" style="margin-bottom:6px">
    <button type="button" data-mall>全選</button><button type="button" data-mclear>清除</button></div>
    ${inds.map(n=>`<label><input type="checkbox" value="${esc2(n)}" ${mapIndustries.has(n)?"checked":""}>${esc2(n)}</label>`).join("")}</div>`;
  const btn=host.querySelector("button");
  btn.onclick=()=>host.classList.toggle("open");
  const sync=()=>{btn.textContent=`產業別（已選 ${mapIndustries.size} 個）▾`;renderMap();};
  host.querySelectorAll("input[type=checkbox]").forEach(c=>c.onchange=()=>{
    c.checked?mapIndustries.add(c.value):mapIndustries.delete(c.value);sync();});
  host.querySelector("[data-mall]").onclick=()=>{mapIndustries=new Set(inds);
    host.querySelectorAll("input").forEach(c=>c.checked=true);sync();};
  host.querySelector("[data-mclear]").onclick=()=>{mapIndustries.clear();
    host.querySelectorAll("input").forEach(c=>c.checked=false);sync();};
}
function loadLeaflet(){
  if(window.L)return Promise.resolve(true);
  if(leafletFailed)return Promise.resolve(false);
  if(leafletLoading)return leafletLoading;
  leafletLoading=new Promise(res=>{
    const css=document.createElement("link");css.rel="stylesheet";
    css.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(css);
    const js=document.createElement("script");
    js.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    js.onload=()=>res(!!window.L);
    js.onerror=()=>{leafletFailed=true;res(false);};
    document.head.appendChild(js);
    setTimeout(()=>{if(!window.L){leafletFailed=true;res(false);}},8000);
  });
  return leafletLoading;
}
const citySeq={};
function jitterLL(c,i){const b=CITY_LL[c.city]||CITY_LL["其他"];
  if(citySeq[c.code]==null)citySeq[c.code]={city:c.city,n:Object.values(citySeq).filter(v=>v.city===c.city).length};
  const n=citySeq[c.code].n,a=n*2.399963,r=Math.min(0.03,0.008+0.006*Math.sqrt(n));
  return [b[0]+Math.sin(a)*r,b[1]+Math.cos(a)*r*1.25];}
async function renderMap(opts){
  const box=q("#mapBox");if(!box||!window.M||!M.date)return;
  const all=mapCompanies();ensureMapMulti(all);
  const kw=q("#mapSearch").value.trim().toLowerCase();
  const list=all.filter(c=>(!mapIndustries.size||mapIndustries.has(c.industry))&&mapMatch(c,kw));
  const ok=await loadLeaflet();
  if(!ok){renderMapSvg();return;}
  if(!q("#leafletMap")){
    box.innerHTML=`<div class="zoomctl"><span class="small muted">開源地圖 Leaflet＋OpenStreetMap，預設框住台灣本島 · <span style="color:#0284c7">━ 藍箭頭＝供應商→公司</span>，<span style="color:#ea580c">━ 橘箭頭＝公司→客戶</span>（箭頭方向即貨物流向；具名關係實線、產業鏈通用虛線，強弱僅分具名/通用、無金額權重）；總部縣市來自 TWSE/TPEx 公司基本資料住址（放大顯示更多標籤）；供應鏈手工 ${CURATED.length} 家具名、其餘產業鏈通用標籤；點公司圓圈或名稱標籤看身分，再點「看個股 K 線」進詳情；搜尋客戶名（如 NVIDIA）可反向找供應鏈公司</span><div class="map-legend">${Object.entries(IND_COLOR).map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join("")}<span><i style="background:#94a3b8"></i>其他</span></div></div>
      <div id="leafletMap" class="leaflet-map" role="application" aria-label="產業地圖"></div>`;
    leafletMap=null;
  }
  const dark=document.documentElement.dataset.theme==="dark";
  if(!leafletMap){
    /* Fractional zoom: integer zoomSnap rounded fitBounds down to z7 on
       phones, leaving Taiwan ~half the frame width amid sea/China. */
    leafletMap=L.map("leafletMap",{scrollWheelZoom:true,minZoom:6.5,zoomSnap:0.25,zoomDelta:0.5,maxBounds:[[20.9,119.0],[26.0,122.6]],maxBoundsViscosity:0.8});
    leafletFitted=false;
    let zoomT=null;
    leafletMap.on("zoomend moveend",()=>{clearTimeout(zoomT);
      zoomT=setTimeout(()=>renderMap({keepView:true}),200);});
    const tiles=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19,noWrap:true});
    document.getElementById("leafletMap").classList.toggle("tiles-dark",dark);
    let tileErrors=0;
    tiles.on("tileerror",()=>{if(++tileErrors>=6&&!leafletFailed){
      leafletFailed=true;leafletMap.remove();leafletMap=null;renderMapSvg();}});
    tiles.addTo(leafletMap);
    leafletLayer=L.layerGroup().addTo(leafletMap);
  }
  leafletLayer.clearLayers();
  const sel=all.find(c=>c.code===mapSel);
  const selLL=sel?jitterLL(sel,all.indexOf(sel)):null;
  const arrow=(from,to,color,label,strong)=>{
    L.polyline([from,to],{color,weight:strong?3.5:2,dashArray:strong?null:"6 4",interactive:false}).addTo(leafletLayer);
    const ang=Math.atan2(to[0]-from[0],to[1]-from[1])*180/Math.PI;
    L.marker(to,{interactive:false,icon:L.divIcon({className:"map-arrow",
      html:`<span style="color:${color};transform:rotate(${-ang}deg)">➤</span>`,
      iconSize:[18,18],iconAnchor:[9,9]})}).addTo(leafletLayer);
    L.marker(from,{interactive:false,icon:L.divIcon({className:"map-region",
      html:esc2(label),iconSize:null})}).addTo(leafletLayer);
  };
  if(sel&&selLL&&sel.city&&sel.city!=="其他"){
    const edge=ll=>[Math.max(21.8,Math.min(25.4,ll[0])),Math.max(119.8,Math.min(122.2,ll[1]))];
    const supList=sel.sup.length?sel.sup:[[chainOf(sel).up,"上游（通用）"]];
    const cusList=sel.cus.length?sel.cus:[[chainOf(sel).down,"下游（通用）"]];
    supList.forEach(x=>arrow(edge(REGION_LL[x[1]]||[23.8,119.9]),selLL,"#0284c7",x[0]+"（"+x[1]+"）",sel.sup.length>0));
    cusList.forEach(x=>arrow(selLL,edge(REGION_LL[x[1]]||[23.8,122.1]),"#ea580c",x[0]+"（"+x[1]+"）",sel.cus.length>0));
  }
  /* Plot every company whose HQ city is known from TWSE/TPEx company
     basic info (snapshot.company); unknown-city companies stay list-only,
     never jittered around a fake point. */
  const plotted=list.filter(c=>c.city&&c.city!=="其他");
  const labelOrder=plotted.slice().sort((a,b)=>
    ((mapSel===b.code)-(mapSel===a.code))||
    (((b.s&&b.s.amount)||0)-((a.s&&a.s.amount)||0)));
  /* Pixel-space label collision: try right, left, above, below the dot;
     more labels appear as you zoom in. Selected always labelled. */
  const placedBoxes=[];const labelAt=new Map();
  labelOrder.forEach(c=>{
    const ll=jitterLL(c,all.indexOf(c));
    let pt;try{pt=leafletMap.latLngToContainerPoint(ll);}catch(e){pt={x:0,y:0};}
    const w=c.name.length*11+14,h=18;
    const cands=[{x:pt.x+11,y:pt.y-h/2,ax:-11,ay:9},
      {x:pt.x-11-w,y:pt.y-h/2,ax:w+11,ay:9},
      {x:pt.x-w/2,y:pt.y-11-h,ax:w/2,ay:h+11},
      {x:pt.x-w/2,y:pt.y+11,ax:w/2,ay:-11}];
    const size=leafletMap.getSize();
    const pick=cands.find(cd=>cd.x>=0&&cd.y>=0&&cd.x+w<=size.x&&cd.y+h<=size.y
      &&!placedBoxes.some(p=>cd.x<p.x+p.w&&cd.x+w>p.x&&cd.y<p.y+p.h&&cd.y+h>p.y));
    if(pick||mapSel===c.code){
      const cd=pick||cands[0];
      placedBoxes.push({x:cd.x,y:cd.y,w,h});
      labelAt.set(c.code,cd);
    }
  });
  plotted.forEach(c=>{
    const ll=jitterLL(c,all.indexOf(c));
    const m=L.circleMarker(ll,{radius:c.curated?9:7,color:"#fff",weight:1.5,
      fillColor:IND_COLOR[c.industry]||"#94a3b8",
      fillOpacity:mapSel===c.code?1:.82}).addTo(leafletLayer);
    m.bindTooltip(`${c.code} ${c.name} · ${c.industry} · 總部${c.city}${c.district?" "+c.district:""} · ${mapTags(c).slice(1,3).join("/")}`,{direction:"top"});
    m.on("click",()=>{selectMap(c.code,all);});
    L.circleMarker(ll,{radius:16,opacity:0,fillOpacity:0}).addTo(leafletLayer)
      .on("click",()=>selectMap(c.code,all));
    const cd=labelAt.get(c.code);
    if(cd&&mapSel!==c.code){
      const lm=L.marker(ll,{interactive:true,zIndexOffset:1000,
        icon:L.divIcon({className:"map-label",
        html:esc2(c.name),iconSize:null,iconAnchor:[cd.ax,cd.ay]})}).addTo(leafletLayer);
      lm.on("click",ev=>{if(window.L&&L.DomEvent)L.DomEvent.stopPropagation(ev);selectMap(c.code,all);});
    }
  });
  /* Initial frame = whole Taiwan island. Fit only once the container
     has a real size (tab may have been hidden at first render), after
     invalidateSize; never refit over the user's pan/zoom or a selection. */
  const fitTaiwan=()=>{if(!leafletMap||leafletFitted)return;
    leafletMap.invalidateSize();
    const sz=leafletMap.getSize();
    if(sz.x<50||sz.y<50){setTimeout(fitTaiwan,120);return;}
    leafletMap.fitBounds([[21.85,119.95],[25.35,122.05]],{padding:[4,4],animate:false});
    leafletFitted=true;};
  requestAnimationFrame(fitTaiwan);setTimeout(fitTaiwan,180);
  q("#mapListNote").textContent=mapNote(list,kw);
  q("#mapRows").innerHTML=list.map(c=>`<button type="button" class="row" data-maprow="${c.code}">
    <span><span class="name">${c.code} ${esc2(c.name)}</span> <span class="tag">${esc2(c.industry)}</span>
    <div class="sub">${esc2(mapRowSub(c))}</div></span>
    <span style="text-align:right">${c.s?(()=>{const it=window.intraOf?intraOf(c.code):null;
      const px=it?it.price:c.s.close,pc=it?iPct(it,c.s.pct):c.s.pct;
      return `<b class="mono">${F(px,2)}</b><div class="mono small ${CL(pc)}">${SF(pc)}%</div><div class="muted small">${it?esc2(iTag(it)):mdOf(M.date)+" 收盤"}</div>`;})():"—"}</span></button>`).join("");
  q("#mapRows").querySelectorAll("[data-maprow]").forEach(b=>b.onclick=()=>selectMap(b.dataset.maprow,all));
  if(sel){showMapInfo(sel);
    if(sel.city&&sel.city!=="其他"&&!(opts&&opts.keepView))
      leafletMap.flyTo(selLL,Math.max(leafletMap.getZoom(),8)); /* overseas = edge labels, never fitBounds world */
    L.marker(selLL,{interactive:false,icon:L.divIcon({className:"map-selected",
      html:esc2(sel.code+" "+sel.name),iconSize:null})}).addTo(leafletLayer);
  }
  scheduleGloss();
}

/* ---------- Tide chart: in-bubble labels + zoom ---------- */
let tideZoom=1,tideBusy=false; /* default fit whole chart, never cropped */
function enhanceTide(){
  const card=q("#bubbleCard");if(!card||tideBusy)return;
  const svg=card.querySelector("svg");
  if(!svg){const stale=q("#bubbleCaption");
    if(stale&&stale.parentNode!==card)stale.remove();return;}
  /* Footnote outside the zoom/scroll container: fixed section width, wraps
     normally, never stretches/pans with the zoomed chart. renderSectors
     recreates it inside the card on full re-render; move it back out. */
  const cap=q("#bubbleCaption");
  if(cap&&cap.parentNode===card){cap.classList.add("tide-footnote");
    card.parentNode.insertBefore(cap,card.nextSibling);}
  if(!q("#tideZoomCtl")){
    const ctl=document.createElement("div");ctl.id="tideZoomCtl";ctl.className="zoomctl";
    ctl.innerHTML=`<div class="tide-ctl-row"><span class="tide-ctl-label">縮放</span>
      <button type="button" class="btn" id="tideOut" aria-label="縮小">－</button><b id="tidePct">100%</b>
      <button type="button" class="btn" id="tideIn" aria-label="放大">＋</button>
      <span id="tideResetSlot"></span>
      <span class="small muted" id="tidePanHint">拖曳平移 · 雙指縮放 · 雙擊放大</span></div>
      <div class="tide-ctl-row" id="tideReplayRow"><span class="tide-ctl-label">回放</span>
      </div>`;
    card.parentNode.insertBefore(ctl,card);
    q("#tideIn").onclick=()=>tideZoomAt(tideZoom+0.5);
    q("#tideOut").onclick=()=>tideZoomAt(tideZoom-0.5);
  }
  applyTideZoom();
  const secs=(window.CHIP&&CHIP.sectors)||[];
  if(!secs.length)return;
  tideBusy=true;
  const vb=(svg.getAttribute("viewBox")||"0 0 560 520").split(/\s+/).map(Number);
  const VW=vb[2]||560,VH=vb[3]||520;
  const CX=+(svg.dataset.cx||VW/2),CY=+(svg.dataset.cy||VH/2);
  const plot=(svg.dataset.plot||"0,0,"+VW+","+VH).split(",").map(Number);
  const [PL,PT,PR,PB]=plot;
  const bubbles=[...svg.querySelectorAll("circle.bub")].map(c=>{
    let cx=+c.getAttribute("cx"),cy=+c.getAttribute("cy");
    if(c.dataset.wx===undefined||Math.abs(cx-+c.dataset.wx)>0.6
        ||Math.abs(cy-+c.dataset.wy)>0.6){c.dataset.ox=cx;c.dataset.oy=cy;}
    const name=c.getAttribute("data-sector");
    const g=secs.find(x=>x.name===name);
    return{c,name,g,r:+c.getAttribute("r"),
      x:+c.dataset.ox,y:+c.dataset.oy,ox:+c.dataset.ox,oy:+c.dataset.oy};
  }).filter(b=>b.g);
  /* Skip re-packing identical data (our own label appendChild mutations
     retrigger the observer; without this it repacks forever). */
  const tideSig=bubbles.map(b=>[b.name,b.g.amt,b.g.pct,b.r.toFixed(1),
    b.ox.toFixed(1),b.oy.toFixed(1)].join(":")).join("|");
  const packed=bubbles.every(b=>b.c.dataset.wx!==undefined
    &&Math.abs(+b.c.getAttribute("cx")-+b.c.dataset.wx)<=0.6
    &&Math.abs(+b.c.getAttribute("cy")-+b.c.dataset.wy)<=0.6);
  if(svg.dataset.tideSig===tideSig&&packed){tideBusy=false;return;}
  svg.dataset.tideSig=tideSig;
  /* Space packing: big solid bubbles, but centres separated to 92% of
     touching distance (22u used 62% + strong spring = unreadable centre
     pile-up). Small bubbles yield more than big ones, spring back to the
     data position is weak so the cluster spreads and fills the chart.
     Centres may cross an axis by <=10 units while packing (colour still
     encodes the quadrant); final clamp keeps every bubble fully inside
     the viewBox (semiconductor right edge / digital-cloud top never
     clipped) while still bleeding past the plot frame like Space. */
  for(let it=0;it<400;it++){
    for(let i=0;i<bubbles.length;i++)for(let j=i+1;j<bubbles.length;j++){
      const a=bubbles[i],b=bubbles[j];
      let dx=b.x-a.x,dy=b.y-a.y;const min=(a.r+b.r)*1.0;
      let d=Math.hypot(dx,dy);
      if(d<min){if(d<0.01){dx=(i-j)||1;dy=1;d=Math.hypot(dx,dy);}
        const push=(min-d)/d;
        const wa=b.r/(a.r+b.r),wb=a.r/(a.r+b.r);
        a.x-=dx*push*wa;a.y-=dy*push*wa;
        b.x+=dx*push*wb;b.y+=dy*push*wb;}
    }
    bubbles.forEach(b=>{b.x+=(b.ox-b.x)*0.01;b.y+=(b.oy-b.y)*0.01;
      if(b.ox>=CX)b.x=Math.max(CX-18,b.x);else b.x=Math.min(CX+18,b.x);
      if(b.oy>=CY)b.y=Math.max(CY-18,b.y);else b.y=Math.min(CY+18,b.y);
      /* Fully inside the plot rect: no edge overflow past the frame. */
      b.x=Math.max(PL+b.r,Math.min(PR-b.r,b.x));
      b.y=Math.max(PT+b.r,Math.min(PB-b.r,b.y));});
  }
  /* Largest bubbles first so smaller ones (and every label) sit on top. */
  bubbles.slice().sort((a,b)=>b.r-a.r).forEach(b=>svg.appendChild(b.c));
  bubbles.forEach(b=>{b.c.setAttribute("cx",b.x.toFixed(1));
    b.c.setAttribute("cy",b.y.toFixed(1));
    b.c.dataset.wx=b.x.toFixed(1);b.c.dataset.wy=b.y.toFixed(1);});
  /* Labels INSIDE the bubble, white bold, Space style. Font size is
     fitted to the chord width at each line (never a fixed floor that
     overflows the circle): r>=37 name/amt/pct, 29<=r<37 name/amt,
     r<29 name only at a smaller size (amount is in the list below).
     No external pills, no leader lines. */
  const byName=Object.fromEntries(bubbles.map(b=>[b.name,b]));
  const textUnits=str=>[...str].reduce((a,ch)=>
    a+(ch.charCodeAt(0)>0x2e7f?1:0.58),0);
  const rankByAmt={};bubbles.slice().sort((a,b2)=>b2.g.amount-a.g.amount)
    .forEach((b,i)=>rankByAmt[b.name]=i);
  svg.querySelectorAll("text.b-label").forEach(t=>{
    const name=t.getAttribute("data-sector-label");
    const b=byName[name];if(!b)return;
    const g=b.g;
    const lines=b.r>=32?3:(b.r>=25?2:1);
    const cap=lines===3?16.5:(lines===2?14.5:11);
    const fitW=lines===3?1.42:(lines===2?1.50:1.54);
    const nameUnits=Math.max(2,textUnits(name));
    let nameFs=Math.min(cap,b.r*0.42,fitW*b.r/nameUnits);
    nameFs=Math.max(6.8,nameFs);
    const amt=YI(g.amt).replace(" 億","億");
    const pct=SF(g.pct,1)+"%";
    let subFs=nameFs*0.78;
    subFs=Math.min(subFs,1.62*b.r/Math.max(3,textUnits(amt)),
      1.62*b.r/Math.max(3,textUnits(pct)));
    subFs=Math.max(6.0,subFs);
    const dy1=lines===3?-(subFs*1.15)-nameFs*0.32
      :(lines===2?-(subFs*0.55)-nameFs*0.32:0);
    let html=`<tspan x="${b.x.toFixed(1)}" dy="${dy1.toFixed(1)}" style="font-size:${nameFs.toFixed(1)}px">${esc2(name)}</tspan>`;
    if(lines>=2)html+=`<tspan class="b-sub" x="${b.x.toFixed(1)}" dy="${(nameFs*0.98).toFixed(1)}" style="font-size:${subFs.toFixed(1)}px">${amt}</tspan>`;
    if(lines===3)html+=`<tspan class="b-sub" x="${b.x.toFixed(1)}" dy="${(subFs*1.15).toFixed(1)}" style="font-size:${subFs.toFixed(1)}px">${pct}</tspan>`;
    const sig=[name,g.amt,g.pct,b.x.toFixed(0),b.y.toFixed(0),
      nameFs.toFixed(1),lines].join("|");
    if(t.dataset.sig!==sig||Math.abs(+t.getAttribute("x")-b.x)>0.6){
      t.dataset.sig=sig;
      t.style.display="";t.style.fill="#fff";
      t.setAttribute("x",b.x.toFixed(1));
      t.setAttribute("y",(b.y+nameFs*0.36).toFixed(1));
      t.innerHTML=html;
    }
    svg.appendChild(t);
  });
  /* Remove leftovers from the old external-pill design. */
  svg.querySelectorAll("g.b-label-bgs,g.b-leaders,.q-pill").forEach(n=>n.remove());
  /* Quadrant labels (plain text), axis ticks and titles on top of the
     bubbles with a halo (CSS), never covered or buried. */
  svg.querySelectorAll("text.q-label,text.axis-tick,text.axis-title")
    .forEach(t=>svg.appendChild(t));
  tideBusy=false;
}
function applyTideZoom(){
  const svg=q("#bubbleCard svg");if(!svg)return;
  const sc=svg.closest(".tide-scroll");
  /* Fixed-height viewport when zoomed: pan inside it (drag/pinch),
     page layout does not grow. overflow hidden + programmatic scroll
     so wheel/touch never trap the page; we drive scroll ourselves. */
  if(sc){
    const vb=(svg.getAttribute("viewBox")||"0 0 560 520").split(/\s+/).map(Number);
    const baseH=sc.clientWidth*(vb[3]/vb[2]);
    sc.style.height=tideZoom>1?Math.round(baseH)+"px":"";
    sc.style.overflow="hidden";
  }
  svg.style.transform="";svg.style.width=(100*tideZoom)+"%";
  svg.style.maxWidth="none";svg.style.height="auto";
  const p=q("#tidePct");if(p)p.textContent=Math.round(tideZoom*100)+"%";
}
/* Anchored zoom: keep the content point under (ax,ay) — viewport px
   relative to the scroll box, centre by default — under the anchor. */
function tideZoomAt(newZoom,ax,ay){
  const sc=q("#bubbleCard .tide-scroll");
  if(!sc){tideZoom=Math.max(1,Math.min(4,newZoom));applyTideZoom();return;}
  if(ax===undefined){ax=sc.clientWidth/2;ay=sc.clientHeight/2;}
  /* Exact anchor math: svg rendered width = clientWidth*zoom, height =
     clientWidth*(VH/VW)*zoom, offset 0 in the scroll content. The old
     rect-fraction version omitted the svg offset after zoom and could
     be clamped to the pre-zoom scroll range, landing off the tap. */
  const svg=sc.querySelector("svg");
  const vb=svg?(svg.getAttribute("viewBox")||"0 0 560 520").split(/\s+/).map(Number):[0,0,560,520];
  const baseW=sc.clientWidth,baseH=baseW*(vb[3]/vb[2]);
  const fracX=(sc.scrollLeft+ax)/(baseW*tideZoom);
  const fracY=(sc.scrollTop+ay)/(baseH*tideZoom);
  tideZoom=Math.max(1,Math.min(4,newZoom));
  applyTideZoom();
  const place=()=>{void sc.scrollWidth;void sc.scrollHeight;
    sc.scrollLeft=Math.max(0,Math.min(sc.scrollWidth-sc.clientWidth,
      fracX*baseW*tideZoom-ax));
    sc.scrollTop=Math.max(0,Math.min(sc.scrollHeight-sc.clientHeight,
      fracY*baseH*tideZoom-ay));
    if(tideZoom===1){sc.scrollLeft=0;sc.scrollTop=0;}};
  place();requestAnimationFrame(place);
}
/* Touch/mouse pan + pinch + inertia + double-tap, Space style.
   Delegated on the card so full re-renders (new .tide-scroll) keep it. */
let tidePanBound=false;
function bindTidePan(){
  const card=q("#bubbleCard");if(!card||tidePanBound)return;
  tidePanBound=true;
  const pointers=new Map();
  let mode=null,lastX=0,lastY=0,velX=0,velY=0,lastT=0,moved=0;
  let pinch=null,inertiaId=0,suppressClickUntil=0,lastTap={t:0,x:0,y:0};
  const stopInertia=()=>{if(inertiaId)cancelAnimationFrame(inertiaId);inertiaId=0;};
  const scOf=e=>e.target.closest?e.target.closest(".tide-scroll"):null;
  card.addEventListener("pointerdown",e=>{
    const sc=scOf(e);if(!sc)return;
    stopInertia();
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    try{sc.setPointerCapture(e.pointerId);}catch(_){}
    moved=0;velX=velY=0;lastT=performance.now();
    if(pointers.size===2){
      const pts=[...pointers.values()];
      const rect=sc.getBoundingClientRect();
      pinch={dist:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)||1,
        zoom:tideZoom,sl:sc.scrollLeft,st:sc.scrollTop,
        mx:(pts[0].x+pts[1].x)/2-rect.left,my:(pts[0].y+pts[1].y)/2-rect.top};
      mode="pinch";
    }else{mode="drag";lastX=e.clientX;lastY=e.clientY;}
    sc.classList.add("panning");
  });
  card.addEventListener("pointermove",e=>{
    if(!pointers.has(e.pointerId))return;
    const sc=q("#bubbleCard .tide-scroll");if(!sc)return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const now=performance.now(),dt=Math.max(1,now-lastT);lastT=now;
    if(mode==="pinch"&&pinch&&pointers.size>=2){
      const pts=[...pointers.values()];
      const dist=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)||1;
      const rect=sc.getBoundingClientRect();
      const mx=(pts[0].x+pts[1].x)/2-rect.left,my=(pts[0].y+pts[1].y)/2-rect.top;
      const cx=(pinch.sl+pinch.mx)/pinch.zoom,cy=(pinch.st+pinch.my)/pinch.zoom;
      tideZoom=Math.max(1,Math.min(4,pinch.zoom*dist/pinch.dist));
      applyTideZoom();
      void sc.scrollWidth;void sc.scrollHeight;
      sc.scrollLeft=Math.max(0,Math.min(sc.scrollWidth-sc.clientWidth,cx*tideZoom-mx));
      sc.scrollTop=Math.max(0,Math.min(sc.scrollHeight-sc.clientHeight,cy*tideZoom-my));
      if(tideZoom===1){sc.scrollLeft=0;sc.scrollTop=0;}
      moved=Math.max(moved,10);
      e.preventDefault();
    }else if(mode==="drag"){
      const dx=e.clientX-lastX,dy=e.clientY-lastY;
      lastX=e.clientX;lastY=e.clientY;
      moved+=Math.abs(dx)+Math.abs(dy);
      if(tideZoom>1){
        sc.scrollLeft-=dx;sc.scrollTop-=dy;
        velX=velX*0.7+(-dx/dt)*0.3;velY=velY*0.7+(-dy/dt)*0.3;
        e.preventDefault();
      }
    }
  },{passive:false});
  const endPointer=e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.delete(e.pointerId);
    const sc=q("#bubbleCard .tide-scroll");
    if(pointers.size===1){ /* pinch -> drag handoff, no jump */
      const pt=[...pointers.values()][0];
      mode="drag";lastX=pt.x;lastY=pt.y;velX=velY=0;pinch=null;return;
    }
    if(pointers.size>0)return;
    const wasMode=mode;mode=null;pinch=null;
    if(sc)sc.classList.remove("panning");
    if(moved>7)suppressClickUntil=performance.now()+350;
    /* double-tap / double-click: toggle 100% <-> 200% at the tap */
    if(wasMode==="drag"&&moved<=7&&sc){
      /* setPointerCapture retargets the click to .tide-scroll, so the
         document [data-sector] handler never sees the bubble. Resolve
         the bubble under the tap ourselves and drill directly. */
      const hit=document.elementFromPoint(e.clientX,e.clientY);
      const bub=hit&&hit.closest?hit.closest("circle.bub[data-sector]"):null;
      const now=performance.now();
      if(bub&&window.openSector&&!(now-lastTap.t<320)){
        suppressClickUntil=now+400;lastTap={t:now,x:e.clientX,y:e.clientY};
        openSector(bub.getAttribute("data-sector"));return;
      }
      if(now-lastTap.t<320&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<44){
        const rect=sc.getBoundingClientRect();
        tideZoomAt(tideZoom>1?1:2,
          (e.clientX+lastTap.x)/2-rect.left,
          (e.clientY+lastTap.y)/2-rect.top);
        suppressClickUntil=now+400;lastTap={t:0,x:0,y:0};
        return;
      }
      lastTap={t:now,x:e.clientX,y:e.clientY};
    }
    /* inertia: glide with friction until slow or at an edge */
    if(wasMode==="drag"&&tideZoom>1&&sc
        &&Math.hypot(velX,velY)>0.08){
      let vx=velX*16,vy=velY*16,prev=performance.now();
      const step=now=>{
        const dt=Math.min(32,now-prev);prev=now;
        const f=Math.pow(0.94,dt/16);
        vx*=f;vy*=f;
        const sl0=sc.scrollLeft,st0=sc.scrollTop;
        sc.scrollLeft+=vx*dt/16;sc.scrollTop+=vy*dt/16;
        if(Math.abs(sc.scrollLeft-sl0)<0.1)vx=0;
        if(Math.abs(sc.scrollTop-st0)<0.1)vy=0;
        inertiaId=(Math.abs(vx)>0.4||Math.abs(vy)>0.4)
          ?requestAnimationFrame(step):0;
      };
      inertiaId=requestAnimationFrame(step);
    }
  };
  card.addEventListener("pointerup",endPointer);
  card.addEventListener("pointercancel",endPointer);
  /* a drag/pinch/double-tap must not also open the sector under it */
  card.addEventListener("click",e=>{
    if(performance.now()<suppressClickUntil){
      e.preventDefault();e.stopPropagation();suppressClickUntil=0;}
  },true);
  /* ctrl/cmd + wheel zoom at cursor; plain wheel scrolls the page */
  card.addEventListener("wheel",e=>{
    if(!(e.ctrlKey||e.metaKey))return;
    const sc=scOf(e);if(!sc)return;
    e.preventDefault();stopInertia();
    const rect=sc.getBoundingClientRect();
    tideZoomAt(tideZoom*(e.deltaY<0?1.12:0.89),
      e.clientX-rect.left,e.clientY-rect.top);
  },{passive:false});
}
bindTidePan();
new MutationObserver(()=>{clearTimeout(window._tideT);window._tideT=setTimeout(enhanceTide,60);})
  .observe(q("#bubbleCard"),{childList:true,subtree:true,attributes:true,attributeFilter:["x","y","cx","cy","r"]});
addEventListener("resize",()=>{clearTimeout(window._tideR);
  window._tideR=setTimeout(enhanceTide,250);});

/* ---------- Detail: price bar + forecast/backtest ---------- */
let detailBusy=false;
new MutationObserver(async()=>{
  const body=q("#detailBody");if(!body||detailBusy)return;
  if(body.querySelector("#parityForecast")||!body.querySelector(".k-wrap"))return;
  if(!window.detail||!detail.bars||detail.bars.length<80)return;
  detailBusy=true;
  try{
  const bars=detail.bars,lv=levels(bars),s=M.stocks[detail.code];
  const _dit=window.intraOf?intraOf(detail.code):null;
  const price=_dit?_dit.price:(s?s.close:bars[bars.length-1].close);
  const rets=bars.slice(-61).map((b,i,a)=>i?Math.log(b.close/a[i-1].close):0).slice(1);
  const drift=rets.reduce((a,b)=>a+b,0)/rets.length;
  const vol=Math.sqrt(rets.reduce((a,b)=>a+(b-drift)**2,0)/rets.length);
  const fc=n=>{const mid=price*Math.exp(drift*n),sd=vol*Math.sqrt(n);
    return`${F(mid*Math.exp(-sd),1)}–${F(mid*Math.exp(sd),1)}（中位 ${F(mid,1)}）`;};
  let hit=0,tot=0,naive=0;
  for(let i=60;i<bars.length-5;i++){
    const r=bars.slice(i-59,i+1).map((b,j,a)=>j?Math.log(b.close/a[j-1].close):0).slice(1);
    const d=r.reduce((a,b)=>a+b,0)/r.length,actual=bars[i+5].close-bars[i].close;
    if(actual===0)continue;tot++;if((d>0)===(actual>0))hit++;if(actual>0)naive++;
  }
  const div=document.createElement("div");div.id="parityForecast";
  const fin=finOf(detail.code),mc=mcapOf(detail.code,price);
  const _v=M.valuation[detail.code];
  let _scoreHtml="";
  if(s&&_v&&_v.pe>0){
    const _fin=finOf(detail.code);
    const _dip=s.pct>=-3&&s.pct<=1?3:0,_chase=s.pct>3?Math.min(12,(s.pct-3)*2.5):0;
    const _score=Math.round(clampN(40+(12-_v.pe)*2.2+(_v.yield-4)*4+(1.5-_v.pb)*14+_dip-_chase,0,99));
    const _x={s,v:_v,fin:_fin,score:_score,quality:0,composite:0};
    const _qp=qualityParts(_x);
    _x.quality=Math.round(clampN(_qp.reduce((a,c)=>a+(parseFloat(c.points)||0),0),0,100));
    _x.composite=Math.round(((_score+_x.quality*0.3)/1.3)*10)/10;
    const _st=window.CHIP&&CHIP.loaded?streak(detail.code):0;
    const _sig={s,st:_st,amt:window.CHIP&&CHIP.loaded?chipAmt(detail.code,0):0,v:_v,
      score:0};
    const _sp2=signalScoreParts(_sig);
    _sig.score=Math.round(clampN(50+_sp2.stPts+_sp2.pctPts+_sp2.amtPts+_sp2.pePts,0,99));
    _scoreHtml=`<h3 style="margin-top:14px">分數（點分數看怎麼算）</h3><div class="rows">
      <div class="row"><span class="sub">綜合評分（價值 ${_score} / 品質 ${_x.quality}）</span>
      <b class="mono score-tap"${scoreAttr(valueScoreInfo(_x))}>${F(_x.composite,1)} /100</b></div>
      <div class="row"><span class="sub">訊號分（${streakLabel(_st)}）</span>
      <b class="mono score-tap"${scoreAttr(signalScoreInfo(_sig))}>${_sig.score} /100</b></div>
      </div><p class="small muted">不在價值候選池的股票也用同一公式計算，方便對照；分數是排序/狀態整理，不是買進建議。</p>`;
  }
  div.innerHTML=_scoreHtml+`<h3 style="margin-top:14px">基本面（TWSE OpenAPI ${window.FIN.period||""}）</h3>
    <div class="rows">
      <div class="row"><span class="sub">EPS（累計）/ ROE（年化估）</span><b class="mono">${fin&&fin.eps!=null?F(fin.eps,2):"—"} / ${fin&&fin.roe!=null?F(fin.roe,1)+"%":"—"}</b></div>
      <div class="row"><span class="sub">累計營收 YoY / 負債比</span><b class="mono">${fin&&fin.rev!=null?SF(fin.rev,1)+"%":"—"} / ${fin&&fin.debt!=null?F(fin.debt,1)+"%":"—"}</b></div>
      <div class="row"><span class="sub">市值（收盤 × 已發行股數）</span><b class="mono">${mc?F(mc/1e8,0)+" 億":"—"}</b></div>
    </div>
    <h3 style="margin-top:14px">價格位置</h3>${priceBar(price,lv,false)}
    <h3 style="margin-top:14px">統計預測（啟發式，非 AI、非建議）</h3>
    <div class="rows">
      <div class="row"><span class="sub">未來 5 日區間</span><b class="mono">${fc(5)}</b></div>
      <div class="row"><span class="sub">未來 10 日區間</span><b class="mono">${fc(10)}</b></div>
      <div class="row"><span class="sub">未來 20 日區間</span><b class="mono">${fc(20)}</b></div>
    </div>
    <p class="small muted" style="line-height:1.7">方法：近 60 日對數報酬漂移＋波動推估區間。對答案回測（過去 ${tot} 次 5 日方向）：模型命中 ${tot?F(hit/tot*100,0):"—"}%，
    天真基準（永遠猜漲）${tot?F(naive/tot*100,0):"—"}%。命中率接近基準時，預測沒有額外價值，請勿據此交易。</p>`;
  body.appendChild(div);scheduleGloss();}catch(e){console.warn("detail forecast",e);}finally{detailBusy=false;}
}).observe(q("#sheetBox"),{childList:true,subtree:true});

/* price bars on existing rows */
function decorateScores(){
  /* strategy board: amount / anomaly multiple clickable (index-rendered rows) */
  qa("#screenRows [data-stock]").forEach(row=>{
    const amtEl=row.querySelector("b.mono");if(!amtEl||amtEl.dataset.scoreDone)return;
    const s=M.stocks[row.dataset.stock];if(!s||!window.CHIP||!CHIP.loaded)return;
    const kind=window.currentScreen||"buyDip",P=Math.min(window.screenPeriod||1,CHIP.days.length||1);
    let amt=0;for(let i=0;i<P;i++)amt+=chipAmt(s.code,i);
    let mult=NaN;
    if(kind==="anomaly"){const prev=[];for(let i=P;i<CHIP.days.length;i++)prev.push(Math.abs(chipAmt(s.code,i)));
      const avg=prev.length?prev.reduce((a,b)=>a+b,0)/prev.length*P:0;
      mult=avg>0?Math.min(Math.abs(amt)/avg,99):NaN;}
    amtEl.dataset.scoreDone="1";amtEl.classList.add("score-tap");
    amtEl.setAttribute("tabindex","0");amtEl.setAttribute("role","button");
    amtEl.dataset.barinfo=encodeURIComponent(JSON.stringify(strategyScoreInfo(s,kind,P,amt,mult)));
    amtEl.title="點看分數怎麼算";});
  /* legacy candidate rows score badge */
  qa("#candidateRows [data-stock] .score").forEach(el=>{
    if(el.dataset.scoreDone)return;const row=el.closest("[data-stock]");
    const s=M.stocks[row.dataset.stock],v=M.valuation[row.dataset.stock];
    if(!s||!v)return;
    const dip=s.pct>=-3&&s.pct<=1?3:0,chase=0;
    const raw=40+(12-v.pe)*2.2+(v.yield-4)*4+(1.5-v.pb)*14+clampN(s.pct*1.6,-6,8);
    const x={s,v,fin:finOf(s.code),score:Math.round(Math.min(99,raw)),quality:0,composite:0};
    x.quality=Math.round(clampN(qualityParts(x).reduce((a,c)=>a+(parseFloat(c.points)||0),0),0,100));
    x.composite=Math.round(((x.score+x.quality*0.3)/1.3)*10)/10;
    el.dataset.scoreDone="1";el.classList.add("score-tap");
    el.setAttribute("tabindex","0");el.setAttribute("role","button");
    el.dataset.barinfo=encodeURIComponent(JSON.stringify(valueScoreInfo(x)));
    el.title="點看分數怎麼算";});
  /* static temperature number */
  const ts=q("#tempScore");
  if(ts&&!ts.dataset.scoreDone){try{const t=tempCalc();
    if(t&&isFinite(t.score)){ts.dataset.scoreDone="1";ts.classList.add("score-tap");
      ts.setAttribute("tabindex","0");ts.setAttribute("role","button");
      ts.dataset.barinfo=encodeURIComponent(JSON.stringify(tempScoreInfo(t)));
      ts.title="點看分數怎麼算";}}catch(_){}}
}
function addDayBars(){
  qa("#candidateRows [data-stock],#watchRows [data-stock],#screenRows [data-stock]").forEach(row=>{
    const s=M.stocks[row.dataset.stock];if(!s)return;
    if(row.closest("#screenRows")&&!row.querySelector(".stock-quick-actions")){
      const nameEl=row.querySelector(".name");
      if(nameEl)nameEl.insertAdjacentHTML("afterend",quickActionsHtml(s.code));
    }
    const it=window.intraOf?intraOf(s.code):null,px=it?it.price:s.close;
    const slots=row.querySelectorAll(".pbar-slot,.price-bar");
    slots.forEach((el,i)=>{if(i>0)el.remove();}); /* dedupe legacy repeats */
    if(slots.length){ /* move bar out of the left column to full row width */
      if(slots[0].parentNode!==row)row.appendChild(slots[0]);
      /* intraday arrived after hydrate: move marker to live price */
      if(slots[0].dataset.pbar&&+slots[0].dataset.price!==px){
        slots[0].dataset.price=px;
        const lv=lvCache[s.code];
        if(lv)slots[0].innerHTML=priceBar(px,lv);
        else{delete slots[0].dataset.done;
          slots[0].innerHTML=priceBar(px,null);}
      }
      return;}
    row.insertAdjacentHTML("beforeend",dayBar(s));
  });
  hydratePriceBars(document);
}

/* boot / refresh loop */
let extrasStarted=false;
let lastFinVersion=0;
setInterval(async()=>{
  loadFinancials();
  if(window.FIN.version!==lastFinVersion){lastFinVersion=window.FIN.version;
    parityKey="";if(q("#tab-value").classList.contains("on"))renderValue();}
  if(!window.M||!M.date)return;
  if(!extrasStarted){extrasStarted=true;
    if(window.loadChip)loadChip();if(window.loadSectorHistory)loadSectorHistory();
    await loadExtras();parityKey="";}
  renderParity();addDayBars();decorateScores();
  q("#enh-fresh").textContent="資料 "+dateLabel(M.date);
  if(q("#tab-value").classList.contains("on")&&!valueState.pool&&!valueState.loading)renderValue();
  if(q("#tab-map").classList.contains("on")){if(window.__MAP_V2&&!window.__MAP_V2.failed)window.__MAP_V2.onDataReady();else if(!q("#leafletMap")&&!q("#mapBox svg"))renderMap();}
},1200);
document.addEventListener("click",e=>{
  if(e.target.closest("nav.bottom button"))setTimeout(()=>{scheduleGloss();enhanceTide();},300);
});

/* ===== 2026-12-22l: P1/P2 fixes + new features (public only) ===== */
/* --- toast + back-to-top --- */
const toastEl=document.createElement("div");toastEl.id="toast";toastEl.setAttribute("role","status");
document.body.appendChild(toastEl);
let toastTimer=null,toastUndo=null;
function toast(msg,undoFn){window.toast=toast;toastEl.innerHTML=`<span>${esc2(msg)}</span>`+(undoFn?'<button type="button" id="toastUndo">復原</button>':"");
  toastEl.classList.add("on");toastUndo=undoFn||null;
  const u=q("#toastUndo");if(u)u.onclick=()=>{if(toastUndo)toastUndo();toastEl.classList.remove("on");};
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove("on"),undoFn?6000:3500);}
window.toast=toast;
const topBtn=document.createElement("button");topBtn.type="button";topBtn.id="backTop";
topBtn.textContent="↑";topBtn.setAttribute("aria-label","回到頂部");topBtn.title="回到頂部";
topBtn.onclick=()=>window.scrollTo({top:0,behavior:"smooth"});
document.body.appendChild(topBtn);
let topLastY=scrollY,topAcc=0;
addEventListener("scroll",()=>{const y=scrollY,d=y-topLastY;topLastY=y;
  topAcc=(d<0)===(topAcc<0)?topAcc+d:d;
  const nearBottom=y+innerHeight>=document.documentElement.scrollHeight-80;
  /* show only after long scroll while scrolling up (or at page end);
     hide while scrolling down so it never covers text being read */
  if(y<1200)topBtn.classList.remove("on");
  else if(topAcc<-24||nearBottom)topBtn.classList.add("on");
  else if(topAcc>24)topBtn.classList.remove("on");},{passive:true});

/* --- URL hash deep links: #/tab and #/stock/2330 --- */
const HASH_TABS=["decision","value","watch","sector","chip","map"];
const HASH_ALIAS={strategy:"chip",overview:"decision",home:"decision",tide:"sector",industry:"map"};
let hashGuard=false;
function setHash(h){if(location.hash===h)return;hashGuard=true;
  history.pushState(null,"",h);setTimeout(()=>hashGuard=false,50);}
function goTab(id){if(id==="about"){window.openSettings();setHash("#/settings");return;}
  const b=q(`nav.bottom button[data-tab="${id}"]`);if(b)b.click();}
qa("nav.bottom button").forEach(b=>b.addEventListener("click",()=>setHash("#/"+b.dataset.tab)));
document.addEventListener("click",e=>{
  /* Star/remind/compare/bar controls inside a [data-stock] card must never
     navigate: this capture handler runs before the star handler below, so
     excluding them here is what stops the hash changing to #/stock/<code>. */
  if(e.target.closest("[data-barinfo],[data-compare],[data-add-watch],[data-remind],[data-no-stock],.sig-badge,.score-tap,.bar-tap,#compareBar,#batchWatch,#mapAddWatch,#addWatchBtn"))return;
  const st=e.target.closest("[data-stock]");
  if(st&&!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))setHash("#/stock/"+st.dataset.stock);},true);
function applyHash(){const h=location.hash.replace(/^#\/?/,"");
  if(!h)return;const[part,arg]=h.split("/");
  if(part==="stock"&&arg){const tryOpen=()=>{if(window.M&&M.date&&window.openStock)openStock(arg);
      else setTimeout(tryOpen,600);};tryOpen();return;}
  if(part==="settings"){window.openSettings();return;}
  if(HASH_ALIAS[part])goTab(HASH_ALIAS[part]);else if(HASH_TABS.includes(part))goTab(part);}
addEventListener("hashchange",()=>{if(!hashGuard)applyHash();});
addEventListener("popstate",()=>{if(!hashGuard)applyHash();});
setTimeout(applyHash,800);

/* --- settings: back button --- */
(function(){const about=q("#tab-about");if(!about)return;
  const back=document.createElement("button");back.type="button";back.className="btn";
  back.textContent="← 返回總覽";back.style.marginBottom="10px";
  back.onclick=()=>goTab("decision");about.prepend(back);})();

/* --- global search: Enter opens first, clear button, coverage note --- */
(function(){const inp=q("#globalSearch"),box=q("#searchResults");if(!inp||!box)return;
  inp.placeholder="搜尋代號 / 名稱 / 產業";
  const wrap=inp.closest(".searchwrap")||inp.parentNode;
  const clr=document.createElement("button");clr.type="button";clr.id="searchClear";
  clr.textContent="✕";clr.setAttribute("aria-label","清除搜尋");clr.hidden=true;
  wrap.appendChild(clr);
  inp.addEventListener("input",()=>{clr.hidden=!inp.value;});
  clr.onclick=()=>{inp.value="";clr.hidden=true;box.hidden=true;box.innerHTML="";inp.focus();};
  let selIdx=-1;
  inp.addEventListener("keydown",e=>{
    const rows=[...box.querySelectorAll("[data-stock]")];
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();
      selIdx=e.key==="ArrowDown"?Math.min(rows.length-1,selIdx+1):Math.max(0,selIdx-1);
      rows.forEach((r,i)=>r.classList.toggle("search-sel",i===selIdx));
      if(rows[selIdx])rows[selIdx].scrollIntoView({block:"nearest"});return;}
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();box.hidden=true;
      const hd=q("header.top");if(hd)hd.classList.remove("search-open");
      const tb=q("#searchToggle");if(tb)tb.setAttribute("aria-expanded","false");
      inp.blur();return;}
    if(e.key!=="Enter")return;e.preventDefault();
    const pick=rows[selIdx]||rows[0];
    if(pick){box.hidden=true;if(window.__pushRecentSearch)__pushRecentSearch(pick.dataset.stock);
      openStock(pick.dataset.stock);setHash("#/stock/"+pick.dataset.stock);}
    else if(/^\d{4,6}$/.test(inp.value.trim())){
      toast("查無代號 "+inp.value.trim()+"（上市＋上櫃主檔皆無）");}});
  inp.addEventListener("input",()=>{selIdx=-1;});
})();

/* notification button feedback (never silent) */
(function(){const b=q("#notifyBtn"),h=q("#notifyHeaderBtn");
  const fb=()=>setTimeout(()=>{
    const st=(q("#notifyStatus")||{}).textContent||"";
    toast(st?("通知狀態："+st.slice(0,60)):"通知按鈕已按下，狀態見設定頁");},600);
  if(b)b.addEventListener("click",fb);
  if(h)h.addEventListener("click",fb);})();
/* --- data freshness traffic light + completeness (header) --- */
const freshEl=document.createElement("button");freshEl.type="button";freshEl.id="freshLight";freshEl.className="pill";
freshEl.title="資料完整度（點擊開啟詳細資料健康面板）";
freshEl.setAttribute("aria-haspopup","dialog");
freshEl.setAttribute("aria-label","檢視詳細資料健康面板");
const topin=q(".topin");if(topin)topin.appendChild(freshEl);
function freshParts(){
  const chipDate=window.CHIP&&CHIP.loaded&&CHIP.days[0]?CHIP.days[0].date:"";
  const futDate=window.TAIFEX?String(TAIFEX.futDate||"").replace(/-/g,""):"";
  return [["行情",true,M.date],
    ["法人明細",chipDate===M.date,chipDate],
    ["外資現貨",M.foreignDate===M.date,M.foreignDate],
    ["融資",M.marginDate===M.date,M.marginDate],
    ["期貨",futDate===M.date,futDate],
    ["估值",M.valuationDate===M.date,M.valuationDate],
    ["財報",!!(window.FIN&&FIN.loaded),""]];
}
function openDataHealthSheet(){
  if(!window.openSheet)return;
  if(!window.M||!M.date){
    openSheet('<div class="sheet-sticky-head"><div class="sheet-head-title"><h2 style="margin:0">資料健康面板</h2></div><button type="button" class="btn" data-close>關閉</button></div>'
      +'<p class="muted">資料載入中，請稍候再點開查看。</p>');
    return;
  }
  const parts=freshParts(),ok=parts.filter(p=>p[1]).length;
  const temp=(()=>{try{return tempCalc();}catch(e){return null;}})();
  openSheet('<div class="sheet-sticky-head"><div class="sheet-head-title"><h2 style="margin:0">資料健康面板</h2></div><button type="button" class="btn" data-close>關閉</button></div>'
    +`<div class="health-sheet-sum small">判斷日 <b>${dateLabel(M.date)}</b> · 完整度 <b>${ok}/${parts.length}</b>（${ok===parts.length?"齊全":"暫定"}）`
    +(temp?`<br>溫度計入 <b>${temp.counted||"—"}/5</b> 分項${temp.missing&&temp.missing.length?"（缺 "+esc2(temp.missing.join("、"))+"）":""}`:"")
    +(window.BACKEND&&BACKEND.intradayNote?`<br>${esc2(BACKEND.intradayNote)}`:"")
    +'<br>下次排程更新：平日 08:30 / 15:10 / 16:40 / 17:05 / 21:10</div>'
    +`<div class="rows">${dataHealthRows()}</div>`
    +'<p class="small muted" style="margin:10px 0">舊資料（非判斷日）只標示、不計入溫度與結論；缺項補齊後排程或重新整理會自動重算。</p>'
    +'<div class="chips"><button type="button" class="btn primary" id="healthRefreshBtn">↻ 立即更新</button></div>');
  const rb=q("#healthRefreshBtn");
  if(rb)rb.onclick=()=>{if(window.closeSheet)closeSheet();q("#refreshBtn")?.click();};
}
freshEl.addEventListener("click",openDataHealthSheet);
function updateFresh(){if(!window.M||!M.date){freshEl.textContent="● 載入中";freshEl.dataset.lv="warn";return;}
  const parts=freshParts();
  const ok=parts.filter(p=>p[1]).length;
  freshEl.dataset.lv=ok===parts.length?"ok":ok>=3?"warn":"bad";
  freshEl.textContent=`● 資料 ${ok}/${parts.length}${ok<parts.length?" 暫定":""}`;
  freshEl.title="資料完整度（同判斷日才算齊）："
    +parts.map(p=>p[0]+(p[1]?"✓":p[2]?"舊("+mdOf(p[2])+")":"未公布/缺口")).join("、")
    +"。舊資料未計入溫度與結論，點擊開啟詳細資料健康面板。";
  /* keep kicker prefix in sync if the session rolls over while open;
     render already writes the right wording, this only fixes the prefix */
  const k=q("#parityOverview .kicker"),want=sessionKicker();
  if(k&&!k.textContent.startsWith(want))
    k.textContent=k.textContent.replace(/^[^·]+· [^·]+(?= · |$)/,want);
}
setInterval(updateFresh,1500);updateFresh();

/* --- share card: structured 2x2 canvas image download (overview conclusion) --- */
function _scRound(x,px,py,w,h,r){x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);
  x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath();}
function _scWrap(x,text,maxW){const out=[];let line="";
  for(const ch of String(text||"")){if(x.measureText(line+ch).width>maxW&&line){out.push(line);line=ch;}else line+=ch;}
  if(line)out.push(line);return out;}
function _scFit(x,text,maxW,startPx,minPx,weight){
  let px=startPx;while(px>minPx){x.font=`${weight} ${px}px -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft JhengHei",sans-serif`;
    if(x.measureText(text).width<=maxW)return px;px-=2;}
  x.font=`${weight} ${minPx}px -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft JhengHei",sans-serif`;return minPx;}
function buildShareCardCanvas(){
  const W=1080,M0=60,CW=W-M0*2,dark=document.documentElement.dataset.theme==="dark";
  const fg=dark?"#e8ecf4":"#17202b",mut=dark?"#9aa7bd":"#5b6b82";
  const bg=dark?"#0e121a":"#f4f6fa",panel=dark?"#161b26":"#ffffff",line=dark?"#263042":"#d9dfea";
  const upC=dark?"#ff6b7d":"#c22f45",dnC=dark?"#38c993":"#177a55",amC=dark?"#f0b90b":"#b7791f";
  const ff='-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft JhengHei",sans-serif';
  const temp=(()=>{try{return tempCalc();}catch(e){return {score:0,label:"—",counted:0,missing:[]};}})();
  const isProv=!!(temp.missing&&temp.missing.length);
  const idxIntra=window.intraOf?intraOf("t00"):null;
  const idx=idxIntra?{value:idxIntra.price,pct:iPct(idxIntra,window.M&&M.index?M.index.pct:NaN),tag:iTag(idxIntra)}
    :{value:window.M&&M.index?M.index.value:NaN,pct:window.M&&M.index?M.index.pct:NaN,tag:window.M&&M.date?mdOf(M.date)+" 收盤":"—"};
  const bPct=(window.M&&M.breadth)?M.breadth.up/Math.max(1,M.breadth.up+M.breadth.down)*100:NaN;
  const conclRaw=((q("#parityOverview .conclusion")||{}).textContent||"").replace(/\s+/g," ").trim();
  const nowStr=new Date().toLocaleString("zh-TW",{timeZone:"Asia/Taipei",hour12:false});
  const m=document.createElement("canvas").getContext("2d");
  m.font=`700 32px ${ff}`;const conclLines=_scWrap(m,conclRaw||"今日結論載入中",CW-56).slice(0,5);
  m.font=`400 24px ${ff}`;const provText=isProv?`資料未齊（缺 ${temp.missing.join("、")}），結論為暫定`:"";
  const provLines=isProv?_scWrap(m,provText,CW-44):[];
  const headH=170,provH=isProv?(provLines.length*34+28):0,gap=24;
  const conclH=conclLines.length*48+52,cardW=(CW-gap)/2,cardH=196;
  const totalH=56+headH+(isProv?provH+18:0)+conclH+24+cardH*2+gap+36+64+40;
  const c=document.createElement("canvas");c.width=W;c.height=totalH;
  const x=c.getContext("2d");
  x.fillStyle=bg;x.fillRect(0,0,W,totalH);
  let y=56;
  x.fillStyle=fg;x.font=`700 48px ${ff}`;x.fillText("台股每日決策",M0,y+42);
  if(isProv){
    const badge=`暫定 · 溫度 ${temp.counted||0}/5`;
    x.font=`700 24px ${ff}`;const bw=Math.min(320,x.measureText(badge).width+40);
    _scRound(x,W-M0-bw,y+8,bw,48,24);x.fillStyle=dark?"rgba(240,185,11,.18)":"#fff3cf";x.fill();
    x.strokeStyle=amC;x.lineWidth=2;x.stroke();
    x.fillStyle=amC;x.textAlign="center";x.fillText(badge,W-M0-bw/2,y+40);x.textAlign="left";
  }
  x.fillStyle=mut;x.font=`400 28px ${ff}`;
  x.fillText(`判斷依據 ${window.M&&M.date?dateLabel(M.date):"—"} 收盤資料`,M0,y+96);
  x.font=`400 24px ${ff}`;x.fillText(`產製 ${nowStr}（台北時間）`,M0,y+136);
  y+=headH;
  if(isProv){
    _scRound(x,M0,y,CW,provH,14);x.fillStyle=dark?"rgba(240,185,11,.12)":"#fff7dd";x.fill();
    x.strokeStyle=amC;x.lineWidth=1.5;x.stroke();
    x.fillStyle=amC;x.font=`600 24px ${ff}`;
    provLines.forEach((ln,i)=>x.fillText(ln,M0+22,y+38+i*34));
    y+=provH+18;
  }
  _scRound(x,M0,y,CW,conclH,20);x.fillStyle=panel;x.fill();x.strokeStyle=line;x.lineWidth=1.5;x.stroke();
  x.fillStyle=fg;x.font=`700 32px ${ff}`;
  conclLines.forEach((ln,i)=>x.fillText(ln,M0+28,y+48+i*48));
  y+=conclH+24;
  const drawCard=(cx,cy,title,drawBody)=>{
    _scRound(x,cx,cy,cardW,cardH,20);x.fillStyle=panel;x.fill();x.strokeStyle=line;x.lineWidth=1.5;x.stroke();
    x.fillStyle=mut;x.font=`600 23px ${ff}`;x.fillText(title,cx+26,cy+44);
    drawBody(cx+26,cy+58,cardW-52);
  };
  drawCard(M0,y,"市場溫度",(bx,by,bw)=>{
    x.fillStyle=fg;_scFit(x,`${temp.score}/100`,bw,52,32,700);x.fillText(`${temp.score}/100`,bx,by+58);
    x.fillStyle=temp.score>=58?upC:temp.score<42?dnC:amC;
    _scFit(x,String(temp.label||"—"),bw,26,20,700);x.fillText(String(temp.label||"—"),bx,by+96);
    x.fillStyle=mut;x.font=`400 22px ${ff}`;x.fillText(`計入 ${temp.counted||"—"}/5 分項`,bx,by+126);
  });
  drawCard(M0+cardW+gap,y,`加權指數 · ${idx.tag}`,(bx,by,bw)=>{
    x.fillStyle=idx.pct>0?upC:idx.pct<0?dnC:fg;
    const vTxt=F(idx.value,0);_scFit(x,vTxt,bw,52,32,700);x.fillText(vTxt,bx,by+58);
    const pTxt=SF(idx.pct)+"%";_scFit(x,pTxt,bw,28,20,700);x.fillText(pTxt,bx,by+96);
    x.fillStyle=mut;x.font=`400 22px ${ff}`;
    x.fillText(`上漲 ${window.M&&M.breadth?M.breadth.up:"—"} / 下跌 ${window.M&&M.breadth?M.breadth.down:"—"} 家`,bx,by+126);
  });
  const y2=y+cardH+gap;
  drawCard(M0,y2,`成交金額（${window.M&&M.date?mdOf(M.date):"—"}）`,(bx,by,bw)=>{
    x.fillStyle=fg;const tTxt=window.M?`${F(M.turnover/1e8,0)} 億`:"—";
    _scFit(x,tTxt,bw,52,32,700);x.fillText(tTxt,bx,by+58);
    x.fillStyle=fg;x.font=`600 26px ${ff}`;x.fillText(`上漲家數比 ${F(bPct,0)}%`,bx,by+96);
    x.fillStyle=mut;x.font=`400 22px ${ff}`;x.fillText("上市收盤成交統計",bx,by+126);
  });
  drawCard(M0+cardW+gap,y2,"盤後籌碼",(bx,by,bw)=>{
    const rows=[
      ["外資現貨",window.M&&isFinite(M.foreignNet)?YI(M.foreignNet):"尚未公布",window.M&&isFinite(M.foreignNet)?(M.foreignNet>=0?upC:dnC):mut],
      ["融資變化",window.M&&isFinite(M.marginChg)?YI(M.marginChg):"尚未公布",window.M&&isFinite(M.marginChg)?(M.marginChg>=0?upC:dnC):mut],
      ["外資期貨",window.TAIFEX&&isFinite(TAIFEX.futNet)?`${F(TAIFEX.futNet)} 口`:"缺口",window.TAIFEX&&isFinite(TAIFEX.futNet)?(TAIFEX.futNet>=0?upC:dnC):mut]
    ];
    rows.forEach(([k,v,col],i)=>{const ry=by+34+i*42;
      x.fillStyle=mut;x.font=`400 24px ${ff}`;x.fillText(k,bx,ry);
      x.fillStyle=col;x.font=`700 25px ${ff}`;x.textAlign="right";x.fillText(v,bx+bw,ry);x.textAlign="left";});
  });
  const fy=y2+cardH+44;
  x.fillStyle=mut;x.font=`400 24px ${ff}`;
  x.fillText("教育／研究用途，非投資建議 · leharold.github.io/taiwan-stock-decision",M0,fy);
  return c;
}
window.__buildShareCardCanvas=buildShareCardCanvas;
function shareCard(){const c=buildShareCardCanvas();
  const a=document.createElement("a");a.download="taiwan-stock-decision.png";
  a.href=c.toDataURL("image/png");a.click();toast("分享圖卡已下載");}
(function(){const d=q("#tab-decision");if(!d)return;
  const b=document.createElement("button");b.type="button";b.className="btn settings-link";
  b.textContent="下載今日結論分享圖卡";b.onclick=shareCard;d.appendChild(b);})();

/* --- z26 beginner reminders: suggested hang prices + status watch --- */
function tickSize(px){return px<10?0.01:px<50?0.05:px<100?0.1:px<500?0.5:px<1000?1:5;}
function tickRound(px,dir){if(!isFinite(px))return px;const t=tickSize(px);
  const v=dir==="down"?Math.floor(px/t)*t:dir==="up"?Math.ceil(px/t)*t:Math.round(px/t)*t;
  return Math.round(v*100)/100;}
function pxOf(code){const s=window.M&&M.stocks[code];if(!s)return NaN;
  const it=window.intraOf?intraOf(code):null;return it?it.price:s.close;}
function statusNotes(code,px,lv){
  const s=window.M&&M.stocks[code],notes=[];
  if(!s)return notes;
  const it=window.intraOf?intraOf(code):null,pc=it?iPct(it,s.pct):s.pct;
  if(isFinite(pc)&&pc>=3)notes.push({k:"warn",t:`今日大漲 ${SF(pc,1)}%，小心追高，等回買入區再分批`});
  if(isFinite(pc)&&pc<=-3)notes.push({k:"warn",t:`今日大跌 ${SF(pc,1)}%，先確認不是基本面壞消息，再看是否進買入區`});
  const st=(window.CHIP&&CHIP.loaded&&typeof streak==="function")?streak(code):0;
  if(st>=2)notes.push({k:"bull",t:`法人連買 ${st} 日，機構持續進場`});
  if(st<=-2)notes.push({k:"bear",t:`法人連賣 ${-st} 日，機構在撤，先別急著接`});
  if(lv&&isFinite(px)){
    if(px<=lv.stop)notes.push({k:"bear",t:`已跌破停損 ${F(lv.stop,2)}，依紀律考慮出場/減碼`});
    else if(px<lv.buyLo)notes.push({k:"warn",t:`低於買入區、接近停損，謹慎分批、不要一次買滿`});
    else if(px<=lv.buyHi)notes.push({k:"bull",t:`正在買入區內，可依計畫分批掛買`});
    else if(px>lv.chase)notes.push({k:"warn",t:`高於追價上限 ${F(lv.chase,2)}，不要追價，等拉回`});
    if(px>=lv.tp1)notes.push({k:"bull",t:`已到停利1 ${F(lv.tp1,2)}，有持股可考慮分批停利`});
  }
  const v=window.M&&M.valuation&&M.valuation[code];
  if(v&&v.pe>30)notes.push({k:"warn",t:`本益比 ${F(v.pe,1)} 偏高，買貴的風險較大`});
  if(!notes.length)notes.push({k:"",t:"目前沒有特別警訊，照紀律價位等就好"});
  return notes;
}
function planHtml(code,px,lv){
  const s=window.M&&M.stocks[code];
  if(!isFinite(px))px=pxOf(code);
  if(!lv)return `<span class="plan-loading">建議掛單價計算中…（現價 ${isFinite(px)?F(px,2):"—"}）</span>`;
  lv=enrichLevels(floatLevels(lv,px,code));
  const buyHang=tickRound(Math.min(px,lv.buyHi),"down");
  const sellHang=tickRound(lv.tp1,"up"),stopHang=tickRound(lv.stop,"down");
  const inZone=px>=lv.buyLo&&px<=lv.buyHi;
  const buyTxt=px>lv.chase
    ?`不要追。等跌回 <b>${F(lv.buyHi,2)}</b> 以下，再掛買 <b>${F(tickRound(lv.buyHi,"down"),2)}</b> 附近分批`
    :inZone?`現在在買入區，可掛買 <b>${F(buyHang,2)}</b> 附近分批（區間 ${F(lv.buyLo,2)}–${F(lv.buyHi,2)}）`
    :px<lv.buyLo?`低於買入區，先小量掛買 <b>${F(buyHang,2)}</b> 附近，跌破停損就停`
    :`等回買入區，掛買 <b>${F(tickRound(lv.buyHi,"down"),2)}</b> 附近（區間 ${F(lv.buyLo,2)}–${F(lv.buyHi,2)}）`;
  const notes=statusNotes(code,px,lv).map(n=>`<li>${esc2(n.t)}</li>`).join("");
  return `<span class="plan-title">新手掛單參考（依紀律價位，非投資建議）</span>
    <span class="plan-float small muted">${lv.floating?"區間是浮動的：已用現價＋近 60 日資料重新計算，之後每次檢查都會依實際狀況更新，不是固定價。":"區間依 "+(lv.anchorDate||"最近交易日")+" 資料計算，之後每次檢查會依最新價重新計算（浮動）。"}</span>
    <span class="plan-grid">
      <span class="plan-cell buy"><small>掛買</small><b class="mono">${F(px>lv.chase?tickRound(lv.buyHi,"down"):buyHang,2)}</b><small>${buyTxt}</small></span>
      <span class="plan-cell sell"><small>掛賣（停利1）</small><b class="mono">${F(sellHang,2)}</b><small>到這裡可分批停利；目標 ${F(lv.tp2,2)}</small></span>
      <span class="plan-cell stop"><small>停損（跌破賣）</small><b class="mono">${F(stopHang,2)}</b><small>跌破就依紀律出場/減碼，不要凹單</small></span>
    </span>
    <span class="plan-notes"><small>要注意：</small><ul>${notes}</ul></span>`;
}
window.__planHtml=planHtml;
function openReminderFor(code){
  if(typeof goTab==="function")goTab("watch");
  else{const b=q('nav.bottom button[data-tab="watch"]');if(b)b.click();}
  if(code)window.__alertOpenGroup=code;
  renderAlertUI();
  if(window.__alertRedraw)window.__alertRedraw();
  setTimeout(()=>{const card=q("#alertCard");if(!card)return;
    const inp=card.querySelector('[name="code"]');
    if(inp&&code){inp.value=code;inp.dispatchEvent(new Event("input",{bubbles:true}));}
    card.scrollIntoView({behavior:"smooth",block:"start"});
    if(inp)inp.focus({preventScroll:true});
  },250);
}
window.__openReminderFor=openReminderFor;

/* --- z28 per-stock alert groups: multiple editable triggers, floating
   zones, beginner auto-alerts. Storage stays tw-alerts-v1 (array);
   grouping is by code, each trigger: {id,code,type,dir,price,enabled,
   repeat,done,lastState,armed}. Zone-based triggers store NO frozen
   threshold: every check recomputes floating zones from latest price
   + ~60d bars. Only custom price triggers are fixed (user's own price). --- */
const ALERT_KEY="tw-alerts-v1";
const ALERT_TYPES={
  auto:"🤖 新手自動（依狀況提醒我）",
  zone:"進買入區 → 提醒我掛買",
  chase:"進追價區 → 提醒我不要追",
  belowZone:"跌出買入區下緣 → 提醒我謹慎",
  stop:"跌破停損（浮動）→ 提醒我賣/減碼",
  target:"漲到停利1（浮動）→ 提醒我分批賣",
  target2:"漲到目標（浮動）→ 提醒我停利",
  status:"狀態變化（連買/連賣/進出區間）",
  below:"自訂固定價：跌至",
  above:"自訂固定價：漲至"};
function normAlert(a,i){
  if(!a||!a.code)return null;
  a.id=a.id||("a"+Date.now().toString(36)+i+Math.random().toString(36).slice(2,6));
  if(a.enabled==null)a.enabled=true;
  if(a.repeat==null)a.repeat=a.type!=="price";
  return a;}
const loadAlerts=()=>{try{return (JSON.parse(localStorage.getItem(ALERT_KEY)||"[]"))
  .map(normAlert).filter(Boolean);}catch(e){return[];}};
const saveAlerts=a=>{try{localStorage.setItem(ALERT_KEY,JSON.stringify(a));}catch(e){}};
function dynLevels(code,lv,px){
  return lv?enrichLevels(floatLevels(lv,px,code)):null;}
function triggerLabel(a,L){
  const px=pxOf(a.code);
  const cur=L?{zone:"買入區 "+F(L.buyLo,2)+"–"+F(L.buyHi,2),
    chase:"追價上限 "+F(L.chase,2),belowZone:"買入區下緣 "+F(L.buyLo,2),
    stop:"停損 "+F(L.stop,2),target:"停利1 "+F(L.tp1,2),
    target2:"目標 "+F(L.tp2,2)}[a.type]:"";
  if(a.type==="price")return `${a.dir==="below"?"跌至":"漲至"}固定價 ${F(a.price,2)}`+
    (isFinite(px)?`（現價 ${F(px,2)}，距 ${SF((a.price-px)/px*100,1)}%）`:"");
  return (ALERT_TYPES[a.type]||a.type)+(cur?`（目前浮動：${cur}）`:"");
}
function alertLabel(a){const s=window.M&&M.stocks[a.code];
  return `${a.code} ${s?s.name:""}：${triggerLabel(a,null)}`;}
async function alertPlanMsg(code,lv){
  const s=M.stocks[code],px=pxOf(code);
  if(!lv)lv=await levelsFor(code).catch(()=>null);
  if(!lv)return `現價 ${F(px,2)}。`;
  const L=dynLevels(code,lv,px);
  return `現價 ${F(px,2)}。目前浮動區間：買入區 ${F(L.buyLo,2)}–${F(L.buyHi,2)}、追價上限 ${F(L.chase,2)}、停利1 ${F(L.tp1,2)}、目標 ${F(L.tp2,2)}、停損 ${F(L.stop,2)}。掛買參考 ${F(tickRound(Math.min(px,L.buyHi),"down"),2)}，掛賣停利 ${F(tickRound(L.tp1,"up"),2)}。注意：${statusNotes(code,px,L).map(n=>n.t).join("；")}。（區間會隨最新價浮動，非投資建議）`;
}
function zoneState(px,L){
  if(!L||!isFinite(px))return "未知";
  if(px<=L.stop)return "破停損";
  if(px<L.buyLo)return "低於買入區";
  if(px<=L.buyHi)return "買入區";
  if(px>L.chase)return px>=L.tp1?"到停利":"追價區";
  return "中段";}
async function checkAlerts(){const alerts=loadAlerts();
  if(!alerts.length||!window.M||!M.date)return;
  if(window.__requestIntraday)window.__requestIntraday(
    [...new Set(alerts.filter(a=>a.enabled&&!a.done).map(a=>a.code))]);
  let changed=false;
  const lvByCode={};
  for(const a of alerts){
    if(!a.enabled||a.done)continue;
    const s=M.stocks[a.code];if(!s)continue;
    const px=pxOf(a.code);if(!isFinite(px))continue;
    if(!(a.code in lvByCode))
      lvByCode[a.code]=await levelsFor(a.code).catch(()=>null);
    const L=dynLevels(a.code,lvByCode[a.code],px);
    let hit=false,msg="",title="台股提醒";
    const cond={
      zone:!!L&&px<=L.buyHi&&px>L.stop,
      chase:!!L&&px>L.chase&&px<L.tp1,
      belowZone:!!L&&px<L.buyLo&&px>L.stop,
      stop:!!L&&px<=L.stop,
      target:!!L&&px>=L.tp1,
      target2:!!L&&px>=L.tp2,
      price:isFinite(a.price)&&(a.dir==="below"?px<=a.price:px>=a.price)}[a.type];
    if(a.type==="auto"||a.type==="status"){
      const st=(window.CHIP&&CHIP.loaded&&typeof streak==="function")?streak(a.code):0;
      const zs=zoneState(px,L);
      const cur=`${st>=2?"連買":st<=-2?"連賣":"法人中性"}|${zs}`;
      const actionable=["買入區","追價區","破停損","到停利","低於買入區"].includes(zs);
      if(!a.lastState){
        /* beginner auto: if already actionable when switched on, tell
           them once right away; otherwise silent baseline. */
        if(a.type==="auto"&&actionable){hit=true;
          title=`${a.code} ${s.name} 現在要注意：${zs}`;
          msg=autoMsg(zs,px,L)+await alertPlanMsg(a.code,lvByCode[a.code]);}
        a.lastState=cur;changed=true;
      }else if(a.lastState!==cur){
        const prevZone=a.lastState.split("|")[1];
        if(a.type==="status"||zs!==prevZone||cur.split("|")[0]!==a.lastState.split("|")[0]){
          hit=true;title=`${a.code} ${s.name} ${a.type==="auto"?"狀況變了":"狀態變化"}：${zs}`;
          msg=autoMsg(zs,px,L)+`（法人：${cur.split("|")[0]}）`+
            await alertPlanMsg(a.code,lvByCode[a.code]);}
        a.lastState=cur;changed=true;
      }
    }else if(cond!=null){
      /* repeat triggers re-arm after leaving the condition, so entering
         the (floating) zone again reminds again; once triggers finish. */
      if(cond&&a.armed!==false){hit=true;
        const T={zone:[`進買入區`,`可以考慮掛買 ${L?F(tickRound(Math.min(px,L.buyHi),"down"),2):""} 附近分批。`],
          chase:[`進追價區`,`已高於追價上限 ${L?F(L.chase,2):""}，不要追價，等拉回買入區再看。`],
          belowZone:[`跌出買入區下緣`,`低於買入區、接近停損，先小量或等止穩，不要一次買滿。`],
          stop:[`跌破停損`,`跌破浮動停損 ${L?F(L.stop,2):""}，依紀律考慮賣出/減碼，不要凹單。`],
          target:[`到停利1`,`漲到浮動停利1 ${L?F(L.tp1,2):""}，有持股可考慮掛賣 ${F(tickRound(px,"down"),2)} 附近分批停利。`],
          target2:[`到目標`,`漲到浮動目標 ${L?F(L.tp2,2):""}，可考慮停利落袋。`],
          price:[`到價了`,`已${a.dir==="below"?"跌至":"漲至"}你設定的固定價 ${F(a.price,2)}。`]}[a.type]||["提醒",""];
        title=`${a.code} ${s.name} ${T[0]}`;
        msg=T[1]+await alertPlanMsg(a.code,lvByCode[a.code]);
        if(a.repeat){a.armed=false;changed=true;}else{a.done=true;changed=true;}
      }else if(!cond&&a.armed===false){a.armed=true;changed=true;}
    }
    if(hit){
      toast("🔔 "+title+"："+msg);
      try{const hist=JSON.parse(localStorage.getItem("tw-alert-history")||"[]");
        hist.unshift({at:new Date().toISOString(),msg:title+"："+msg});
        localStorage.setItem("tw-alert-history",JSON.stringify(hist.slice(0,30)));}catch(e){}
      if(window.showLocalNotification)try{showLocalNotification(title,msg,"alert-"+a.id+"-"+Date.now());}catch(e){}
      else if("Notification" in window&&Notification.permission==="granted")
        try{new Notification(title,{body:msg});}catch(e){}
      const ac=q("#alertCard");if(ac&&ac._draw)ac._draw();
    }
  }
  if(changed)saveAlerts(alerts);}
function autoMsg(zs,px,L){
  return {買入區:`現在在買入區，可以考慮掛買 ${L?F(tickRound(Math.min(px,L.buyHi),"down"),2):""} 附近分批。`,
    追價區:`現在高於追價上限，不要追，等跌回 ${L?F(L.buyHi,2):""} 以下再看。`,
    破停損:`已跌破停損，依紀律考慮賣出/減碼。`,
    到停利:`已到停利區，有持股可考慮分批掛賣。`,
    低於買入區:`低於買入區、接近停損，謹慎，不要一次買滿。`,
    中段:`回到中段，先續抱觀察，等進買入區或到停利再行動。`}[zs]||"狀況有變化，看下方區間再決定。";}
setInterval(checkAlerts,60000);setTimeout(checkAlerts,5000);
function renderAlertUI(){const wt=q("#tab-watch");if(!wt||q("#alertCard"))return;
  const card=document.createElement("div");card.className="card";card.id="alertCard";
  card.style.marginTop="14px";
  card.innerHTML=`<h3>🔔 提醒設定（每股一組）</h3>
    <p class="small muted" style="line-height:1.7">每檔股票是一個群組，群組裡可以加很多個觸發時機（進買入區、進追價區、破停損、到停利…），每個都能編輯、開關、刪除。買入區/追價區/停損/停利是<b>浮動的</b>：每次檢查都用最新價＋近 60 日重新計算，開啟新手自動提醒後，會依實際狀況自動通知你掛買/掛賣多少。網站開啟或背景分頁還在時檢查；瀏覽器完全關閉不會推播。非投資建議。</p>
    <form class="inline" id="alertForm">
      <label>股票代號<input name="code" inputmode="numeric" placeholder="例：2330" required autocomplete="off"></label>
      <button class="btn primary" type="submit" style="align-self:end">看掛單參考並設定</button>
    </form>
    <div id="alertPreview" class="alert-preview"><p class="small muted">輸入代號後，這裡才會顯示新手掛單參考，並可一鍵加入觸發時機到該股群組。</p></div>
    <div class="rows" id="alertHistory" style="margin:8px 0"></div>
    <h4 style="margin:10px 0 4px">我的提醒群組</h4>
    <div id="alertGroups"></div>`;
  wt.appendChild(card);
  const form=q("#alertForm"),codeInp=form.querySelector('[name="code"]'),
        preview=q("#alertPreview");
  let previewGen=0,editingId=null,addingTo=null;
  const openGroups=new Set(window.__alertOpenGroup?[window.__alertOpenGroup]:[]);
  function typeOptions(sel){return Object.entries(ALERT_TYPES).map(([v,t])=>
    `<option value="${v}"${v===sel?" selected":""}>${t}</option>`).join("");}
  function addTrigger(code,type,price){
    const a=loadAlerts();
    const t={id:"a"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
      code,type:type==="below"||type==="above"?"price":type,
      dir:type==="below"||type==="above"?type:undefined,
      price:type==="below"||type==="above"?price:undefined,
      enabled:true,repeat:type!=="below"&&type!=="above",done:false,armed:true};
    if(a.some(x=>x.code===t.code&&x.type===t.type&&x.dir===t.dir&&
        x.price===t.price&&x.enabled&&!x.done)){
      toast("這個觸發時機已經在群組裡了，不用重複新增");return false;}
    a.push(t);saveAlerts(a);openGroups.add(code);draw();
    toast("🔔 已加入 "+code+" 群組："+(ALERT_TYPES[type]||type));
    if("Notification" in window&&Notification.permission==="default")
      Notification.requestPermission().catch(()=>{});
    checkAlerts();return true;}
  async function drawPreview(){
    const code=codeInp.value.trim(),gen=++previewGen;
    if(!/^\d{4,6}$/.test(code)){preview.innerHTML='<p class="small muted">輸入代號後，這裡才會顯示新手掛單參考。</p>';return;}
    if(window.M&&M.list.length&&!M.stocks[code]){
      preview.innerHTML=`<p class="small">查無代號 ${esc2(code)}（上市＋上櫃都沒有），請確認代號。</p>`;return;}
    const s=M.stocks[code],px=pxOf(code);
    preview.innerHTML=`<p class="small"><b>${code} ${esc2(s?s.name:"")}</b> 現價 <b class="mono">${F(px,2)}</b>，浮動區間計算中…</p>`;
    const lv=await levelsFor(code).catch(()=>null);
    if(gen!==previewGen||!preview.isConnected)return;
    if(!lv){preview.innerHTML=`<p class="small"><b>${code} ${esc2(s?s.name:"")}</b> 現價 ${F(px,2)}，歷史資料不足，算不出浮動區間；仍可加自訂固定價觸發。</p>`
      +presetHtml(code,null);bindPresets(code);return;}
    const L=dynLevels(code,lv,px);
    preview.innerHTML=`<p class="small" style="margin:0 0 6px"><b>${code} ${esc2(s?s.name:"")}</b> 現價 <b class="mono">${F(px,2)}</b> · 目前狀態：<b>${zoneState(px,L)}</b></p>`
      +planHtml(code,px,lv)+presetHtml(code,L);
    bindPresets(code);
  }
  function presetHtml(code,L){
    const n=loadAlerts().filter(a=>a.code===code).length;
    return `<div class="alert-presets">
      <button type="button" class="btn primary" data-preset="auto">🤖 開啟新手自動提醒（推薦）</button>
      ${L?`<button type="button" class="btn" data-preset="zone">進買入區（≤${F(L.buyHi,2)}）提醒掛買</button>
      <button type="button" class="btn" data-preset="chase">進追價區（&gt;${F(L.chase,2)}）提醒不要追</button>
      <button type="button" class="btn" data-preset="stop">跌破停損 ${F(L.stop,2)} 提醒賣</button>
      <button type="button" class="btn" data-preset="target">漲到停利 ${F(L.tp1,2)} 提醒賣</button>`:""}
      <button type="button" class="btn" data-preset="status">狀態變化提醒</button>
    </div><p class="small muted">${n?`這檔已有 ${n} 個觸發時機在下方群組，可再加或編輯。`:"還沒有觸發時機，點上方任一按鈕加入群組。"}</p>`;}
  function bindPresets(code){
    preview.querySelectorAll("[data-preset]").forEach(b=>b.onclick=()=>{
      if(addTrigger(code,b.dataset.preset))drawPreview();});}
  codeInp.addEventListener("input",()=>{clearTimeout(codeInp._t);
    codeInp._t=setTimeout(drawPreview,350);});
  form.addEventListener("submit",e=>{e.preventDefault();drawPreview();
    const code=codeInp.value.trim();
    if(/^\d{4,6}$/.test(code)&&window.M&&M.stocks[code])openGroups.add(code),draw();});
  function triggerFormHtml(a,code){
    const isEdit=!!a;
    return `<form class="alert-edit" data-edit-form="${isEdit?a.id:"new-"+code}">
      <label>觸發時機<select name="type">${typeOptions(isEdit?(a.type==="price"?a.dir:a.type):"auto")}</select></label>
      <label>自訂固定價（選自訂才填）<input name="price" type="number" step="0.01" min="0" value="${isEdit&&a.price!=null?a.price:""}" placeholder="例：2100"></label>
      <label>提醒方式<select name="repeat">
        <option value="1"${!isEdit||a.repeat?" selected":""}>每次進出都提醒（浮動區間適用）</option>
        <option value="0"${isEdit&&!a.repeat?" selected":""}>只提醒一次</option></select></label>
      <label class="alert-check"><input type="checkbox" name="enabled"${!isEdit||a.enabled?" checked":""}> 啟用</label>
      <span class="alert-actions"><button type="submit" class="btn primary">${isEdit?"儲存":"加入群組"}</button>
      <button type="button" class="btn" data-edit-cancel>取消</button></span></form>`;}
  async function draw(){
    const alerts=loadAlerts();
    const histEl=q("#alertHistory");
    if(histEl){let hist=[];try{hist=JSON.parse(localStorage.getItem("tw-alert-history")||"[]");}catch(e){}
      histEl.innerHTML=hist.length?'<div class="small muted" style="margin-bottom:4px">最近提醒（最新在上）</div>'
        +hist.slice(0,5).map(h=>`<div class="row"><span class="small">${esc2(h.msg)}</span><span class="small muted">${esc2(String(h.at).slice(5,16).replace("T"," "))}</span></div>`).join(""):"";}
    const box=q("#alertGroups");if(!box)return;
    if(window.__alertOpenGroup){openGroups.add(window.__alertOpenGroup);
      codeInp.value=window.__alertOpenGroup;window.__alertOpenGroup=null;
      setTimeout(drawPreview,50);}
    const codes=[...new Set(alerts.map(a=>a.code))];
    if(!codes.length){box.innerHTML='<div class="muted small">還沒有提醒群組。輸入代號，開啟新手自動提醒即可。</div>';return;}
    /* dynamic thresholds per group (floating zones at current price) */
    const Lby={};
    await Promise.all(codes.map(async c=>{
      const lv=await levelsFor(c).catch(()=>null);
      Lby[c]=dynLevels(c,lv,pxOf(c));}));
    if(!box.isConnected)return;
    box.innerHTML=codes.map(code=>{
      const s=window.M&&M.stocks[code],px=pxOf(code),L=Lby[code];
      const list=alerts.filter(a=>a.code===code);
      const on=list.filter(a=>a.enabled&&!a.done).length;
      const open=openGroups.has(code);
      return `<div class="alert-group" data-group="${code}">
        <div class="alert-group-head">
          <button type="button" class="alert-group-title" data-group-toggle="${code}" aria-expanded="${open}">
            ${open?"▾":"▸"} <b>${code} ${esc2(s?s.name:"")}</b>
            <span class="small muted">現價 ${isFinite(px)?F(px,2):"—"}${L?" · "+zoneState(px,L):""} · ${on}/${list.length} 個啟用中</span></button>
          <span class="alert-actions">
            <button type="button" class="btn" data-group-auto="${code}">🤖 新手自動</button>
            <button type="button" class="btn" data-group-add="${code}">＋觸發時機</button>
            <button type="button" class="btn" data-group-del="${code}">刪除群組</button></span>
        </div>
        ${open?`<div class="alert-group-body">
          ${L?`<div class="small muted">目前浮動區間：買入區 ${F(L.buyLo,2)}–${F(L.buyHi,2)} · 追價上限 ${F(L.chase,2)} · 停利1 ${F(L.tp1,2)} · 目標 ${F(L.tp2,2)} · 停損 ${F(L.stop,2)}（會隨最新價更新）</div>`:""}
          ${list.map(a=>`<div class="alert-trigger">
            <span class="small">${esc2(triggerLabel(a,L))}
              ${a.done?'<span class="tag sample">已提醒過</span>':a.enabled?'<span class="tag buy">等待中</span>':'<span class="tag sample">已停用</span>'}
              <span class="muted">${a.repeat?"· 每次進出都提醒":"· 只提醒一次"}</span></span>
            <span class="alert-actions">
              <button type="button" class="btn" data-alert-toggle="${a.id}" aria-pressed="${a.enabled}">${a.enabled?"停用":"啟用"}</button>
              ${a.done?`<button type="button" class="btn" data-alert-rearm="${a.id}">再提醒一次</button>`:""}
              <button type="button" class="btn" data-alert-edit="${a.id}">編輯</button>
              <button type="button" class="btn" data-alert-del="${a.id}">刪除</button></span>
            ${editingId===a.id?triggerFormHtml(a,code):""}
          </div>`).join("")}
          ${addingTo===code?triggerFormHtml(null,code):""}
        </div>`:""}
      </div>`;}).join("");
    const upd=(id,fn)=>{const arr=loadAlerts();const a=arr.find(x=>x.id===id);
      if(a){fn(a);saveAlerts(arr);}draw();};
    box.querySelectorAll("[data-group-toggle]").forEach(b=>b.onclick=()=>{
      const c=b.dataset.groupToggle;
      openGroups.has(c)?openGroups.delete(c):openGroups.add(c);draw();});
    box.querySelectorAll("[data-group-auto]").forEach(b=>b.onclick=()=>
      addTrigger(b.dataset.groupAuto,"auto"));
    box.querySelectorAll("[data-group-add]").forEach(b=>b.onclick=()=>{
      addingTo=b.dataset.groupAdd;editingId=null;
      openGroups.add(addingTo);draw();});
    box.querySelectorAll("[data-group-del]").forEach(b=>b.onclick=()=>{
      const c=b.dataset.groupDel;
      saveAlerts(loadAlerts().filter(a=>a.code!==c));
      openGroups.delete(c);draw();
      if(codeInp.value.trim()===c)drawPreview();
      toast(c+" 提醒群組已刪除");});
    box.querySelectorAll("[data-alert-toggle]").forEach(b=>b.onclick=()=>
      upd(b.dataset.alertToggle,a=>{a.enabled=!a.enabled;
        if(a.enabled){a.done=false;a.armed=true;delete a.lastState;}
        toast(a.enabled?"好，條件到了會提醒你":"已停用這個觸發時機");}));
    box.querySelectorAll("[data-alert-rearm]").forEach(b=>b.onclick=()=>
      upd(b.dataset.alertRearm,a=>{a.done=false;a.enabled=true;a.armed=true;
        delete a.lastState;toast("好，條件到了會再提醒你");checkAlerts();}));
    box.querySelectorAll("[data-alert-del]").forEach(b=>b.onclick=()=>{
      const gone=loadAlerts().find(a=>a.id===b.dataset.alertDel);
      saveAlerts(loadAlerts().filter(a=>a.id!==b.dataset.alertDel));
      draw();
      if(gone&&codeInp.value.trim()===gone.code)drawPreview();
      toast("觸發時機已刪除");});
    box.querySelectorAll("[data-alert-edit]").forEach(b=>b.onclick=()=>{
      editingId=editingId===b.dataset.alertEdit?null:b.dataset.alertEdit;
      addingTo=null;draw();});
    box.querySelectorAll("[data-edit-cancel]").forEach(b=>b.onclick=()=>{
      editingId=null;addingTo=null;draw();});
    box.querySelectorAll("[data-edit-form]").forEach(f=>f.onsubmit=e=>{
      e.preventDefault();
      const el=n=>f.elements.namedItem(n);
      const key=f.dataset.editForm,type=el("type").value,
        price=parseFloat(el("price").value),repeat=el("repeat").value==="1",
        enabled=el("enabled").checked;
      if((type==="below"||type==="above")&&(!isFinite(price)||price<=0)){
        toast("自訂固定價請填價格，例如 2100");el("price").focus();return;}
      if(key.startsWith("new-")){
        const code=key.slice(4);
        if(addTrigger(code,type,price)){
          const arr=loadAlerts();const a=arr[arr.length-1];
          if(a){a.repeat=repeat;a.enabled=enabled;saveAlerts(arr);}
          addingTo=null;draw();}
      }else{
        upd(key,a=>{a.type=(type==="below"||type==="above")?"price":type;
          a.dir=(type==="below"||type==="above")?type:undefined;
          a.price=(type==="below"||type==="above")?price:undefined;
          a.repeat=repeat;a.enabled=enabled;a.done=false;a.armed=true;
          delete a.lastState;});
        editingId=null;toast("觸發時機已更新，之後依新設定與浮動區間提醒");}
      checkAlerts();});
  }
  draw();card._draw=draw;window.__alertRedraw=draw;
}
setInterval(renderAlertUI,2000);

/* --- watchlist: search-add autocomplete, delete undo, clear examples --- */
(function(){const form=q("#watchForm");if(!form)return;
  const input=form.querySelector('[name="code"]');
  const dl=document.createElement("datalist");dl.id="watchCodes";document.body.appendChild(dl);
  input.setAttribute("list","watchCodes");input.placeholder="代號或名稱，例：2330 / 台積電";
  input.removeAttribute("inputmode");
  input.addEventListener("input",()=>{const t=input.value.trim().toLowerCase();
    if(!t||!window.M||!M.list.length)return;
    dl.innerHTML=M.list.filter(s=>s.code.includes(t)||s.name.toLowerCase().includes(t))
      .slice(0,12).map(s=>`<option value="${s.code}">${esc2(s.name)}</option>`).join("");});
  form.addEventListener("submit",e=>{const v=input.value.trim();
    if(/^\d{4,6}$/.test(v))return; /* original handler */
    const hit=window.M&&M.list.find(s=>s.name===v||s.name.includes(v));
    if(hit){input.value=hit.code;return;}
    e.preventDefault();e.stopImmediatePropagation();toast("查無此代號/名稱，請從建議清單選");},true);
  /* delete undo: intercept delete buttons in management lists */
  document.addEventListener("click",e=>{
    const dw=e.target.closest("[data-del-watch]"),dh=e.target.closest("[data-del-holding]");
    if(!dw&&!dh)return;
    const before=JSON.stringify(state);
    setTimeout(()=>{toast("已刪除",()=>{Object.assign(state,JSON.parse(before));save();
      if(window.renderWatch)renderWatch();if(window.renderHoldings)renderHoldings();
      if(window.renderPortfolio)renderPortfolio();renderWatchParity();});},50);
  },true);
})();

/* --- F-2 universal compare table (2-3 stocks across any tab) --- */
const compareSet=new Set();
function syncCompareButtons(){
  qa("[data-compare]").forEach(b=>{
    const on=compareSet.has(b.dataset.compare);
    _setText(b,on?"✓":"＋");
    if(b.classList.contains("on")!==on)b.classList.toggle("on",on);
    _setAttr(b,"aria-pressed",on?"true":"false");
    const t=on?"比較中，再點取消":"加入比較";
    _setAttr(b,"aria-label",t);
    if(b.title!==t)b.title=t;
  });
}
function quickActionsHtml(code){
  const on=isWatching(code),cmp=compareSet.has(code);
  return `<span class="stock-quick-actions"><button type="button" class="btn icon-btn watch-toggle${on?" on":""}" data-add-watch="${code}" aria-pressed="${on}" aria-label="${on?"觀察中，再點一次取消觀察":"加入觀察"}" title="${on?"再點一次取消觀察":"加入觀察名單"}">${on?"★":"☆"}</button><button type="button" class="btn icon-btn" data-remind="${code}" aria-label="設定提醒" title="設定提醒（看掛單參考）">🔔</button><button type="button" class="btn icon-btn compare-btn${cmp?" on":""}" data-compare="${code}" aria-pressed="${cmp}" aria-label="${cmp?"比較中，再點取消":"加入比較"}" title="${cmp?"比較中，再點取消":"加入比較"}">${cmp?"✓":"＋"}</button></span>`;
}
window.__quickActionsHtml=quickActionsHtml;window.__syncCompareButtons=syncCompareButtons;
async function buildCompareRow(code){
  const fromPool=(valueState.pool||[]).find(x=>x.s.code===code);
  if(fromPool){
    const it=window.intraOf?intraOf(code):null;
    const px=it?it.price:fromPool.px;
    const lv=fromPool.levels?floatLevels(fromPool.levels,px,code):fromPool.levels;
    return {...fromPool,px,levels:lv?enrichLevels(lv):null,
      dist:lv?(px-lv.buyHi)/lv.buyHi*100:fromPool.dist};
  }
  const s=window.M&&M.stocks[code];if(!s)return null;
  const it=window.intraOf?intraOf(code):null;
  const px=it?it.price:s.close;
  const v=M.valuation[code]||null,fin=finOf(code),industry=sectorOf(code);
  let score=null,quality=null,composite=null;
  if(v&&v.pe>0){
    const dip=s.pct>=-3&&s.pct<=1?3:0,chase=s.pct>3?Math.min(12,(s.pct-3)*2.5):0;
    score=Math.round(clampN(40+(12-v.pe)*2.2+(v.yield-4)*4+(1.5-v.pb)*14+dip-chase,0,99));
    const tmp={s,v,fin,score,quality:0,composite:0};
    quality=Math.round(clampN(qualityParts(tmp).reduce((a,c)=>a+(parseFloat(c.points)||0),0),0,100));
    composite=Math.round(((score+quality*0.3)/1.3)*10)/10;
  }
  const lv0=await levelsFor(code).catch(()=>null);
  const lv=lv0?enrichLevels(floatLevels(lv0,px,code)):null;
  return {s,v,fin,score,quality,composite,pe:v?v.pe:null,yield:v?v.yield:null,pb:v?v.pb:null,
    roe:fin?fin.roe:null,rev:fin?fin.rev:null,mcap:mcapOf(code,px),eps:fin?fin.eps:null,debt:fin?fin.debt:null,
    streak:CHIP.loaded?streak(code):0,industry,px,levels:lv,
    dist:lv?(px-lv.buyHi)/lv.buyHi*100:null};
}
function renderCompare(){let bar=q("#compareBar");
  if(!bar){bar=document.createElement("div");bar.id="compareBar";document.body.appendChild(bar);}
  if(!compareSet.size){bar.classList.remove("on");bar.innerHTML="";return;}
  bar.classList.add("on");
  bar.innerHTML=`<span>比較 ${[...compareSet].join("、")}（${compareSet.size}/3）</span>
    <button type="button" class="btn primary" id="compareGo" ${compareSet.size<2?"disabled":""}>並排比較</button>
    <button type="button" class="btn" id="compareClear">清除</button>`;
  q("#compareClear").onclick=()=>{compareSet.clear();renderCompare();syncCompareButtons();};
  const go=q("#compareGo");if(go)go.onclick=async()=>{
    openSheet(`<div class="sheet-sticky-head"><div class="sheet-head-title"><h2 style="margin:0">個股並排比較</h2></div><button type="button" class="btn" data-close>關閉</button></div><p class="muted small"><span class="spin"></span> 整理比較欄位與價位區間中…</p>`);
    const rows=(await Promise.all([...compareSet].map(buildCompareRow))).filter(Boolean);
    const fields=[
      ["產業 / 市場",x=>`${x.industry||"—"} · ${x.s.market||"上市"}`,0],
      ["綜合評分",x=>x.composite!=null?F(x.composite,1):"—",1],
      ["價值/品質",x=>x.score!=null?`${x.score} / ${x.quality}`:"—",1],
      ["現價",x=>F(x.px,2),1],["本益比",x=>x.pe!=null?F(x.pe,1):"—",1],
      ["殖利率",x=>x.yield!=null?F(x.yield,1)+"%":"—",1],
      ["淨值比",x=>x.pb!=null?F(x.pb,2):"—",1],
      ["ROE",x=>x.roe!=null?F(x.roe,1)+"%":"—",1],
      ["營收 YoY",x=>x.rev!=null?SF(x.rev,1)+"%":"—",1],
      ["市值",x=>x.mcap!=null?F(x.mcap/1e8,0)+" 億":"—",1],
      ["法人連買/連賣",x=>x.streak>=2?`連買 ${x.streak} 日`:x.streak<=-2?`連賣 ${-x.streak} 日`:x.streak===1?"買超 1 日":x.streak===-1?"賣超 1 日":"—",0],
      ["距買入區上緣",x=>x.dist!=null?SF(x.dist,1)+"%":"—",1],
      ["風險報酬比",x=>x.levels?.rr!=null?F(x.levels.rr,2):"—",1],
      ["EPS / 負債比",x=>`${x.eps!=null?F(x.eps,2):"—"} / ${x.debt!=null?F(x.debt,0)+"%":"—"}`,1],
      ["便宜原因",x=>x.v?cheapTags(x).join("；"):"無 BWIBBU 估值（如 ETF／上櫃）",0],
      ["品質警示",x=>qualityTags(x).join("；"),0]];
    openSheet(`<div class="sheet-sticky-head"><div class="sheet-head-title"><h2 style="margin:0">個股並排比較</h2></div><button type="button" class="btn" data-close>關閉</button></div>
      <div class="compare-scroll"><table class="compare-table"><tr><th>欄位</th>
      ${rows.map(x=>`<th>${x.s.code}<br>${esc2(x.s.name)}</th>`).join("")}</tr>
      ${fields.map(([n,fn,isNum])=>`<tr><td>${n}</td>${rows.map(x=>`<td${isNum?' class="mono"':""}>${esc2(String(fn(x)))}</td>`).join("")}</tr>`).join("")}
      </table></div><p class="small muted">跨分頁通用比較；缺欄位顯示 —，不造假。評分僅供篩選排序，非買進建議。</p>`);
  };
}
document.addEventListener("click",e=>{const aw=e.target.closest("[data-add-watch]");
  if(aw){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    toggleWatch(aw.dataset.addWatch,"快速加入");return;}
  const rm=e.target.closest("[data-remind]");
  if(rm){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    if(q("#sheet")?.classList.contains("on")&&window.closeSheet)closeSheet();
    openReminderFor(rm.dataset.remind);return;}
  const cb=e.target.closest("[data-compare]");
  if(!cb)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  const code=cb.dataset.compare;
  if(compareSet.has(code))compareSet.delete(code);
  else if(compareSet.size>=3){toast("比較最多 3 檔");return;}
  else compareSet.add(code);
  renderCompare();syncCompareButtons();
},true);

/* --- tide: reset view + replay speed/step/latest, 2 aligned rows --- */
(function(){const card=q("#bubbleCard");if(!card)return;
  const addCtl=()=>{const ctl=q("#tideZoomCtl");if(!ctl||q("#tideReset"))return;
    const r=document.createElement("button");r.type="button";r.className="btn";r.id="tideReset";
    r.textContent="重置視圖";
    r.onclick=()=>{tideZoom=1;applyTideZoom();const sc=q(".tide-scroll");if(sc)sc.scrollTo({left:0,top:0});};
    (q("#tideResetSlot")||ctl).appendChild(r);
    const row=q("#tideReplayRow")||ctl;
    const sp=document.createElement("label");sp.className="small muted tide-speed";
    sp.innerHTML='<span>速度</span><select id="replaySpeed" aria-label="回放速度">'
      +'<option value="2200">慢</option><option value="1400" selected>中</option>'
      +'<option value="800">快</option></select>';
    row.appendChild(sp);
    q("#replaySpeed").onchange=e=>{window.__replayMs=+e.target.value;
      if(window.SECTOR_HIST&&SECTOR_HIST.playing&&window.stopReplay){stopReplay();toggleReplay();}};
    const step=document.createElement("button");step.type="button";step.className="btn";
    step.id="tideStep";step.textContent="逐日 ▶";step.setAttribute("aria-label","回放逐日前進");
    step.onclick=()=>{if(!window.SECTOR_HIST||!SECTOR_HIST.loaded)return;
      if(window.stopReplay)stopReplay();
      SECTOR_HIST.idx=Math.min(sectorReplayCount()-1,SECTOR_HIST.idx+1);
      renderSectors();syncReplayCtl();};
    row.appendChild(step);
    const latest=document.createElement("button");latest.type="button";latest.className="btn";
    latest.id="tideLatest";latest.textContent="回到最新";
    latest.onclick=()=>{if(!window.SECTOR_HIST||!SECTOR_HIST.loaded)return;
      if(window.stopReplay)stopReplay();
      SECTOR_HIST.idx=sectorReplayCount()-1;renderSectors();syncReplayCtl();};
    row.appendChild(latest);
    const dc=document.createElement("span");dc.className="small muted mono";dc.id="tideDateCount";
    row.appendChild(dc);
    syncReplayCtl();};
  /* date + n/N lives outside the card so re-renders never wipe it;
     step/latest disable at the end instead of silently doing nothing */
  const syncReplayCtl=()=>{const dc=q("#tideDateCount"),step=q("#tideStep"),
      latest=q("#tideLatest");if(!dc)return;
    const has=window.SECTOR_HIST&&SECTOR_HIST.loaded&&sectorReplayCount()>0;
    if(!has){dc.textContent="";if(step)step.disabled=true;
      if(latest)latest.disabled=true;return;}
    const count=sectorReplayCount(),idx=Math.max(0,Math.min(count-1,SECTOR_HIST.idx));
    const date=idx<SECTOR_HIST.days.length?SECTOR_HIST.days[idx].date:M.date;
    dc.textContent="（"+(idx+1)+"/"+count+"）";
    if(step)step.disabled=idx>=count-1;
    if(latest)latest.disabled=idx>=count-1;};
  setInterval(()=>{addCtl();syncReplayCtl();},600);
  /* back-to-top must not cover the chart while it is on screen */
  const topBtn=q("#backTop");
  if(topBtn&&"IntersectionObserver" in window){
    new IntersectionObserver(es=>{es.forEach(e=>{
      topBtn.classList.toggle("over-chart",e.isIntersecting);});},
      {threshold:0.15}).observe(card);}
})();

/* --- map: search focus zoom + overseas label clamp --- */
(function(){const inp=q("#mapSearch");if(!inp)return;
  let t=null;
  inp.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>{
    const kw=inp.value.trim().toLowerCase();if(!kw||!leafletMap)return;
    /* renderMap already filtered; focus first match */
    const all=mapCompanies();
    const hit=all.find(c=>c.code.includes(kw)||c.name.toLowerCase().includes(kw)
      ||c.sup.concat(c.cus).some(x=>x[0].toLowerCase().includes(kw)));
    if(hit&&hit.curated&&window.L){const ll=jitterLL(hit,all.indexOf(hit));
      leafletMap.flyTo(ll,Math.max(leafletMap.getZoom(),8));}
  },700);});
})();

/* Intraday refresh (inside IIFE: valueState/renderers are in scope here;
   previously outside, ReferenceError was swallowed and value rows never
   updated). Also re-render open search results with live prices. */
document.addEventListener("intraday",()=>{
  try{
    if(valueState.pool){valueState.pool.forEach(x=>{
      const it=window.intraOf?intraOf(x.s.code):null;
      if(it){x.px=it.price;x.pctNow=iPct(it,x.s.pct);x.intra=true;x.intraTime=iTag(it);
        if(x.levels){x.dist=(x.px-x.levels.buyHi)/x.levels.buyHi*100;
          x.inZone=x.px>=x.levels.buyLo&&x.px<=x.levels.buyHi;}}});
      renderValueRows();renderValueTop3();}
    parityKey="";renderParity();
    renderWatchParity();
    addDayBars();
    const inp=q("#globalSearch"),box=q("#searchResults");
    if(inp&&box&&inp.value.trim()&&!box.hidden)
      inp.dispatchEvent(new Event("input",{bubbles:true}));
  }catch(e){console.warn("intraday render",e);}
});
/* sector 20d rotation heatmap (from sector-history aggregates) */
function renderHeatmap(){
  const tab=q("#tab-sector");if(!tab)return;
  let card=q("#sectorHeatmap");
  const days=sectorDays().slice(-20);
  if(!days.length)return;
  if(!card){card=document.createElement("section");card.id="sectorHeatmap";
    tab.appendChild(card);}
  const key=days[days.length-1].date+"|"+days.length;
  if(card.dataset.key===key)return;card.dataset.key=key;
  const names=days[days.length-1].sectors.slice(0,14).map(x=>x.name);
  const cell=(name,day)=>{const g=day.sectors.find(x=>x.name===name);
    if(!g)return '<td class="heat-na" title="無資料">·</td>';
    const yi=g.amt/1e8,mag=Math.min(1,Math.abs(yi)/60);
    const bg=g.amt>=0?`rgba(246,70,93,${0.12+mag*0.75})`:`rgba(46,189,133,${0.12+mag*0.75})`;
    return `<td style="background:${bg}" title="${esc2(name)} ${mdOf(day.date)} 法人 ${YI(g.amt)} · 板塊 ${SF(g.pct,1)}%">${yi>=0?"+":""}${F(yi,0)}</td>`;};
  card.innerHTML=`<div class="sec-head"><h2>族群輪動熱力圖（近 ${days.length} 日）</h2>
    <span class="muted small">格內數字＝法人估算金額（億，股數×收盤價）；紅買超、綠賣超，顏色越深金額越大（60 億封頂）；滑過/長按看板塊漲跌。資料日 ${mdOf(days[0].date)}–${mdOf(days[days.length-1].date)}（歷史彙總）</span></div>
    <div class="card"><div class="heat-scroll-hint small muted">← 左右滑動查看近 ${days.length} 日輪動 →</div><div class="heat-wrap"><table class="heat-table">
    <tr><th>族群</th>${days.map(d=>`<th>${mdOf(d.date)}</th>`).join("")}</tr>
    ${names.map(n=>`<tr><th class="heat-name"><button type="button" data-sector="${esc2(n)}">${esc2(n)}</button></th>${days.map(d=>cell(n,d)).join("")}</tr>`).join("")}
    </table></div>
    <p class="small muted">看整列由綠轉紅＝資金輪入、由紅轉綠＝退潮；單日深色可能是一次性調節，連續多日同色才算趨勢。</p></div>`;
}
setInterval(renderHeatmap,2500);
/* keyboard: Enter/Space on div rows (nested-button fix) */
document.addEventListener("keydown",e=>{
  if(e.key!=="Enter"&&e.key!==" ")return;
  const el=e.target.closest&&e.target.closest('[data-stock][tabindex="0"],[data-sector][tabindex="0"]');
  if(!el||e.target.closest("[data-barinfo],[data-compare],[data-add-watch],[data-remind],button,input,select,a,.gloss"))return;
  e.preventDefault();el.click();});
window.__ENH={finOf,mcapOf,sectorDays,getIndexSeries:()=>indexSeries,getVp:()=>vp,
  setVp:patch=>{Object.assign(vp,patch);saveVp();renderValue();ensureValuePool();},
  F,SF,YI,CL,esc2,mdOf,streakLabel,quickActionsHtml,syncWatchButtons,syncCompareButtons,toast,
  mapCompanies,CURATED,chainOf,mapTags,mapMatch,CITY_LL,REGION_LL,IND_COLOR,iPct,iTag,
  renderMapLegacy:renderMap};
window.__renderWatchParity=renderWatchParity;
scheduleGloss();
})();


/* --- z21: backtest progress/parallel/timeout/partial (fixes >4min hang:
   z20 fetched 10 stocks sequentially at 45s timeout each = up to 450s,
   and used out-of-scope F/SF/esc2 helpers) + reminder re-arm --- */
(function(){
  const esc2=window.esc||(s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])));
  const F=(n,d=0)=>(n!=null&&isFinite(Number(n)))?Number(n).toLocaleString("zh-TW",{minimumFractionDigits:d,maximumFractionDigits:d}):"—";
  const SF=(n,d=2)=>{if(n==null||!isFinite(Number(n)))return"—";n=Number(n);
    const v=Math.abs(n)<0.5*Math.pow(10,-d)?0:n;return(v>0?"+":"")+F(v,d);};
  const CONC=3, PER_STOCK_MS=20000;
  function btCard(){return [...document.querySelectorAll("#tab-chip .card")].find(x=>/策略回測/.test(x.textContent));}
  function statsHtml(st,partial){
    const trades=[...st.trades].sort((a,b)=>a.exit<b.exit?-1:1);
    let h="";
    if(partial)h+=`<p class="small" style="margin:8px 0 4px"><b>部分結果</b>（已完成 ${st.done}/${st.total} 檔，其餘計算中，先看已完成部分）</p>`;
    if(st.cancelled)h+=`<p class="small" style="margin:8px 0 4px"><b>已取消</b>，以下為取消前已完成 ${st.done}/${st.total} 檔的部分結果。</p>`;
    if(trades.length){
      const wins=trades.filter(t=>t.ret>0).length;
      const avg=trades.reduce((a,t)=>a+t.ret,0)/trades.length;
      let eq=1,peak=1,mdd=0;for(const t of trades){eq*=1+t.ret;peak=Math.max(peak,eq);mdd=Math.min(mdd,eq/peak-1);}
      h+=`<div class="rows">
        <div class="row"><span class="sub">樣本</span><b class="mono">${st.used} 檔 · ${trades.length} 筆 · ${st.from}～${st.to}</b></div>
        <div class="row"><span class="sub">勝率 / 平均每筆（扣成本）</span><b class="mono">${F(wins/trades.length*100,1)}% / ${SF(avg*100,2)}%</b></div>
        <div class="row"><span class="sub">累積（等權逐筆複利）/ 最大回撤</span><b class="mono">${SF((eq-1)*100,1)}% / ${F(mdd*100,1)}%</b></div></div>`;
    }else if(!partial){
      h+=`<p class="small muted">回測無交易樣本（已完成 ${st.done}/${st.total} 檔，成功 ${st.used} 檔），不造假。</p>`;
    }else{
      h+=`<p class="small muted">已完成部分尚無交易樣本，等待其餘股票…</p>`;
    }
    if(st.failures.length){
      h+=`<p class="small" style="line-height:1.7;margin-top:8px"><b>未納入 ${st.failures.length} 檔</b>：`+
        st.failures.map(f=>`${esc2(f.code)}（${esc2(f.err)}）`).join("、")+
        `。其餘股票結果照常顯示；可再按一次執行重試（歷史有 30 分鐘快取，通常會變快）。</p>`;
    }
    if(!partial)h+=`<p class="small muted" style="line-height:1.7">規則：收盤進買入區（以當日前 60 日資料計算，無未來函數）當日收盤進場，跌破停損、達停利1或持有 20 日出場；成本含買賣手續費各 0.1425%＋證交稅 0.3%，未含滑價/漲跌停無法成交。限制：樣本是「今日」策略榜前 10 檔（存活者偏差）、法人歷史不足故未含法人條件、重疊持倉以逐筆複利近似。過去績效不代表未來，請勿據此下單。</p>`;
    return h;
  }
  const KIND_LABEL={buyDip:"買多漲少",contra:"逆勢買超",sellDip:"賣多跌少",contraSell:"逆勢賣超",anomaly:"個股異常"};
  const curBtKey=()=>`${window.currentScreen||"buyDip"}|${window.screenPeriod||1}`;
  const curBtLabel=()=>`${KIND_LABEL[window.currentScreen||"buyDip"]||"策略榜"} · ${window.screenPeriod||1} 日`;
  let activeSt=null,runSeq=0;
  function onStrategyChange(){
    const btn=q("#btRun"),out=q("#btOut");
    const ck=curBtKey(),cl=curBtLabel();
    if(btn&&!btn.disabled)btn.textContent=`執行回測（${cl} 前 10 檔）`;
    if(activeSt&&activeSt.key!==ck){activeSt.cancelled=true;activeSt=null;}
    if(out&&out.dataset.btKey&&out.dataset.btKey!==ck){
      const prev=out.dataset.btLabel||out.dataset.btKey;
      out.innerHTML=`<div class="notice" style="margin-top:6px">策略條件已切換為「<b>${esc2(cl)}</b>」，已清除先前「${esc2(prev)}」的過期回測結果，請按上方按鈕重新執行。</div>`;
      delete out.dataset.btKey;delete out.dataset.btLabel;
    }
  }
  const q=s=>document.querySelector(s);
  document.addEventListener("strategyChange",onStrategyChange);
  async function runBacktest(btn,out){
    btn.disabled=true;
    const seq=++runSeq,runKey=curBtKey(),runLabel=curBtLabel();
    out.dataset.btKey=runKey;out.dataset.btLabel=runLabel;
    let codes=[...new Set([...document.querySelectorAll("#screenRows [data-stock]")].map(x=>x.dataset.stock))].slice(0,10);
    if(!codes.length)codes=["2330","2317","2454","2308","2412","2882","2891","2303","3711","2881"];
    const st={key:runKey,total:codes.length,done:0,used:0,trades:[],failures:[],from:"",to:"",cancelled:false};
    activeSt=st;
    const running=new Set(), t0=Date.now();
    out.innerHTML=
      `<div style="margin:4px 0 8px"><div style="height:10px;border-radius:6px;background:rgba(128,128,128,.25);overflow:hidden">`+
      `<div id="btBar" style="height:100%;width:0%;background:#c98a1b;transition:width .3s"></div></div>`+
      `<p class="small muted" id="btProg" style="margin:6px 0 0;line-height:1.6"></p>`+
      `<button type="button" class="btn" id="btCancel" style="margin-top:6px">取消回測</button></div>`+
      `<div id="btPartial"></div>`;
    const bar=out.querySelector("#btBar"),prog=out.querySelector("#btProg"),
          partialEl=out.querySelector("#btPartial"),cancelBtn=out.querySelector("#btCancel");
    cancelBtn.onclick=()=>{st.cancelled=true;cancelBtn.disabled=true;cancelBtn.textContent="取消中（等進行中股票逾時/完成）…";draw();};
    function draw(){
      const sec=Math.round((Date.now()-t0)/1000);
      if(bar)bar.style.width=Math.round(st.done/st.total*100)+"%";
      if(prog)prog.textContent=
        `回測進度 ${st.done}/${st.total} 檔（成功 ${st.used}、未納入 ${st.failures.length}）· 已等 ${sec} 秒`+
        (running.size?` · 抓取中：${[...running].join("、")}（每檔逾時 ${PER_STOCK_MS/1000} 秒、${CONC} 檔平行）`:"")+
        (st.cancelled?" · 已取消，不再抓新股票":"");
      if(partialEl&&(st.done>0))partialEl.innerHTML=statsHtml(st,st.done<st.total&&!st.cancelled);
    }
    draw();
    const timer=setInterval(draw,500);
    async function one(code){
      running.add(code);draw();
      try{
        const s=window.M&&M.stocks&&M.stocks[code];
        const market=s&&s.market==="上櫃"?"otc":"auto";
        const d=await apiFetch("/api/history?code="+encodeURIComponent(code)+"&market="+market,null,PER_STOCK_MS);
        const bars=d&&d.bars?d.bars.filter(b=>isFinite(b.close)):[];
        if(bars.length<90)throw new Error("歷史不足（"+bars.length+" 根）");
        st.used++;
        st.from=!st.from||bars[0].date<st.from?bars[0].date:st.from;
        st.to=bars[bars.length-1].date>st.to?bars[bars.length-1].date:st.to;
        let pos=null;
        for(let i=60;i<bars.length;i++){
          const b=bars[i];
          if(pos){
            const held=i-pos.i;
            if(b.close<=pos.stop||b.close>=pos.tp||held>=20){
              const ret=(b.close*(1-0.001425-0.003))/(pos.entry*(1+0.001425))-1;
              st.trades.push({code,date:pos.date,exit:b.date,ret,held});pos=null;
            }
          }else{
            const lv=levels(bars.slice(i-59,i+1));
            if(lv&&b.close>=lv.buyLo&&b.close<=lv.buyHi)
              pos={i,entry:b.close,date:b.date,stop:lv.stop,tp:lv.buyHi+(lv.buyHi-lv.stop)*1.5};
          }
        }
      }catch(err){
        st.failures.push({code,err:String(err&&err.message||err)});
      }finally{
        running.delete(code);st.done++;draw();
      }
    }
    try{
      let idx=0;
      async function worker(){
        while(idx<codes.length&&!st.cancelled){
          const code=codes[idx++];await one(code);
        }
      }
      await Promise.all(Array.from({length:Math.min(CONC,codes.length)},worker));
      clearInterval(timer);
      if(activeSt===st)activeSt=null;
      if(seq!==runSeq||out.dataset.btKey!==runKey)return;
      const sec=Math.round((Date.now()-t0)/1000);
      out.innerHTML=
        `<p class="small muted" style="margin:4px 0 8px">回測${st.cancelled?"已取消":"完成"}（${esc2(runLabel)}）：${st.done}/${st.total} 檔（成功 ${st.used}、未納入 ${st.failures.length}），耗時 ${sec} 秒。</p>`+
        statsHtml(st,false);
      window.__lastBacktest={st,codes,key:runKey,label:runLabel};
      try{document.dispatchEvent(new CustomEvent("backtestDone",{detail:window.__lastBacktest}));}catch(_){}
    }catch(err){
      clearInterval(timer);
      if(activeSt===st)activeSt=null;
      if(seq!==runSeq||out.dataset.btKey!==runKey)return;
      out.innerHTML='<p class="small muted">回測失敗：'+esc2(String(err&&err.message||err))+'，請稍後重試。</p>'+
        (st.done?statsHtml(st,false):"");
    }finally{btn.disabled=false;btn.textContent=`執行回測（${curBtLabel()} 前 10 檔）`;}
  }
  function inject(){
    const card=btCard();if(!card||card.querySelector("#btRun"))return;
    const p=card.querySelector("p");if(p)p.innerHTML="以真實日K回測價格規則（買入區進場／停損／停利1／20 日出場，含手續費與證交稅）。法人條件因歷史明細不足未納入，樣本為今日策略榜（存活者偏差），結果僅供方法驗證、非績效保證。執行時 3 檔平行抓取、每檔 20 秒逾時，有進度與部分結果，失敗股票會逐檔列明。";
    const btn=document.createElement("button");btn.type="button";btn.className="btn primary";btn.id="btRun";btn.textContent=`執行回測（${curBtLabel()} 前 10 檔）`;
    const out=document.createElement("div");out.id="btOut";out.style.marginTop="10px";
    btn.onclick=()=>runBacktest(btn,out);
    card.appendChild(btn);card.appendChild(out);
  }
  setInterval(inject,2000);inject();
  /* reminders: re-arm triggered + check on visibility/intraday update.
     checkAlerts lives in the main IIFE scope; guard so this block never
     throws ReferenceError if it is not exposed globally. */
  const recheck=()=>{if(typeof checkAlerts==="function")checkAlerts();};
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)recheck();});
  document.addEventListener("intraday",recheck);
})();
