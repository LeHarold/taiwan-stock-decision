/* Faithful-replica enhancement layer syncing latest Space features (2026-12-21) */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// light/dark
const saved=localStorage.getItem('theme'); if(saved)document.documentElement.dataset.theme=saved;
const bar=document.createElement('div');bar.id='enh-bar';
bar.innerHTML=`<button id="enh-theme">淺色/深色</button><button id="enh-map">產業地圖</button><span id="enh-fresh"></span>`;
document.body.appendChild(bar);
$('#enh-theme').onclick=()=>{const t=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=t;localStorage.setItem('theme',t);};
// auto-hide top/bottom bars
let lastY=scrollY;addEventListener('scroll',()=>{const y=scrollY,hide=y>lastY&&y>120;document.body.classList.toggle('bars-hidden',hide);lastY=y;},{passive:true});
// data freshness
fetch('/api/health').then(r=>r.json()).then(h=>{$('#enh-fresh').textContent='資料 '+(h.snapshot_date||h.date||'')+' · 後端已連線';}).catch(()=>{$('#enh-fresh').textContent='靜態模式（無後端）';});
// glossary first occurrence
const G={'本益比':'股價除以每股盈餘，越低通常越便宜，但要看產業與獲利是否在高峰。','殖利率':'股利除以股價，越高領息越多，但要確認股利來源穩定。','淨值比':'股價除以每股淨值，低於1代表股價低於帳面價值。','月線':'近20日平均價格，站上偏強、跌破偏弱。','季線':'近60日平均價格，中期趨勢分界。','法人':'外資、投信、自營商等機構投資人。','融資':'向券商借錢買股，融資維持率低會被追繳。','籌碼':'股票在誰手上、買賣力道如何。','停損':'跌到預設價位就出場控制虧損。','停利':'漲到目標價分批出場鎖定獲利。','買入區':'評估後認為價格合理、可分批買進的區間。','ROE':'股東權益報酬率，越高代表用股東的錢賺錢效率越好。','ETF':'一籃子股票組成的基金，可像股票買賣。','大戶':'持股比例高的大股東，集保資料每週公布。'};
function gloss(){const seen=new Set();const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('#enh-bar,#enh-map-modal,script,style,button,select')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
 for(const n of nodes){for(const term in G){if(seen.has(term))continue;const i=n.nodeValue.indexOf(term);if(i<0)continue;seen.add(term);
  const span=document.createElement('span');span.className='gloss';span.textContent=term;span.title=G[term];
  span.onclick=e=>{e.stopPropagation();alert(term+'\n\n'+G[term]);};
  const after=n.splitText(i);after.nodeValue=after.nodeValue.slice(term.length);n.parentNode.insertBefore(span,after);break;}}}
setTimeout(gloss,1500);new MutationObserver(()=>{clearTimeout(window._gt);window._gt=setTimeout(gloss,800);}).observe(document.body,{childList:true,subtree:true});
// industry map: built-in SVG Taiwan, dots, click identity + arrows
const COMPANIES=[['2330','台積電',56.9,'半導體',52,28,['ASML','應材'],['蘋果','輝達']],['2317','鴻海',3.4,'電子代工',48,18,['台積電'],['蘋果']],['2454','聯發科',2.2,'半導體',50,22,['台積電'],['小米']],['2308','台達電',2.9,'電源',44,24,['銅箔廠'],['輝達']],['2382','廣達',1.2,'伺服器',46,16,['輝達'],['微軟']],['2881','富邦金',1.3,'金融',47,14,[],[]],['2412','中華電',1.0,'電信',45,20,[],[]],['1301','台塑',0.35,'塑化',40,38,[],[]],['2002','中鋼',0.4,'鋼鐵',38,62,[],[]],['2603','長榮',0.45,'航運',42,55,[],[]]];
$('#enh-map').onclick=()=>{
 let m=$('#enh-map-modal');if(m){m.remove();return;}
 m=document.createElement('div');m.id='enh-map-modal';
 const dots=COMPANIES.map((c,i)=>`<g class="dot" data-i="${i}" transform="translate(${c[4]*4},${c[5]*4})"><circle r="${6+Math.sqrt(c[2])*5}"/><text y="4">${c[1]}</text></g>`).join('');
 m.innerHTML=`<div class="map-card"><button id="map-close">✕</button><h3>產業地圖（內建海岸線示意）</h3>
 <svg viewBox="0 0 400 340"><path d="M210 20 L250 60 L265 130 L240 230 L205 320 L180 250 L165 150 L180 60 Z" class="tw"/>${dots}<g id="arrows"></g></svg>
 <div id="map-info">點任一圓圈顯示公司與供應商/客戶箭頭</div></div>`;
 document.body.appendChild(m);
 $('#map-close').onclick=()=>m.remove();
 m.querySelectorAll('.dot').forEach(d=>d.onclick=()=>{const c=COMPANIES[+d.dataset.i];
  $('#map-info').innerHTML=`<b>${c[1]} ${c[0]}</b> 市值約 ${c[2]} 兆 · ${c[3]}<br>供應商：${c[6].join('、')||'資料不足'}<br>客戶：${c[7].join('、')||'資料不足'}`;
  const x=c[4]*4,y=c[5]*4;let a='';
  c[6].forEach((s,i)=>{a+=`<line x1="40" y1="${40+i*40}" x2="${x}" y2="${y}" class="arr-sup" marker-end="url(#ah)"/><text x="42" y="${36+i*40}">${s}</text>`;});
  c[7].forEach((s,i)=>{a+=`<line x1="${x}" y1="${y}" x2="360" y2="${40+i*40}" class="arr-cus" marker-end="url(#ah)"/><text x="320" y="${36+i*40}">${s}</text>`;});
  $('#arrows').innerHTML=`<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" fill="#f59e0b"/></marker></defs>`+a;});
};
})();
