# Parity Checklist — 私人空間（參考） vs 公開版（2026-12-22）

參考版：私人空間 `tai-gu-mei-ri-jue-ce`。公開版強制差距：觀察名單/偏好存 localStorage（非伺服器同步）、無後端預算秒開（Worker 預設串接補盤中價）、價值品質分/ROE 代理公式、供應鏈手工 48 家子集、指數 120 日位置無序列時代理標示。

## 總覽 30 項（由上而下）

| # | 項目 | 狀態 |
|---|---|---|
| 1 | 頂欄：已收盤 pill＋深色＋通知＋棕色立即更新 | 已對齊（程式碼） |
| 2 | 狀態列：判斷依據/資料時間/來源 | 已對齊 |
| 3 | 搜尋框（代號/名稱/產業） | 已對齊 |
| 4 | 第一幕標題＋承接句 | 已對齊 |
| 5 | 收盤後 30 秒結論卡（暫定/偏多/溫度/家數/族群/提醒） | 已對齊，數值以快照為準 |
| 6 | 紀律句＋外資/期貨/融資 | 已對齊 |
| 7 | 指數位置 4 區 bar＋距高低/月季線 | 部分：4 區標籤已對齊，距高點/月線/季線無序列代理標示 |
| 8 | 4 KPI mini cards | 已對齊 |
| 9 | 明天雙情境 | 已對齊 |
| 10 | 三幕導覽 | 已補（2026-12-22） |
| 11 | 資料新鮮度列 | 已對齊 |
| 12 | 本週錢去哪了 diverging bars | 已對齊，Yahoo 代理缺口標示 |
| 13 | 市場溫度 gauge 卡 | 已補獨立卡（2026-12-22） |
| 14 | 加權指數卡（家數/成交/資料日） | 已補獨立卡（2026-12-22） |
| 15 | 籌碼日報結論＋4 卡 | 已補結論句＋4 卡（2026-12-22） |
| 16 | 4 洞察清單（連買/跟平常比/換邊/融資） | 已補（2026-12-22） |
| 17 | 國際盤 7 列 | 已補進總覽（2026-12-22） |
| 18 | 第二幕承接＋族群資金買3/賣3 | 已改買3賣3（2026-12-22） |
| 19 | 主題熱度 A–D 8 列 | 已改 8 列（2026-12-22） |
| 20 | 兩週前族群回顧 | 已對齊 |
| 21 | 融資四象限（這代表/這不代表） | 已對齊 |
| 22 | 大戶 Top5＋批次加入 | 已對齊，首週基準 |
| 23 | 法人連買/連賣 | 已對齊 |
| 24 | 第三幕追蹤提醒 3 段式 | 已補 3 段說明（2026-12-22） |
| 25 | 訊號卡 3 段式 | 已對齊 |
| 26 | 今日行動清單＋回測＋來源標籤 | 已補回測/來源標籤（2026-12-22），回測為代理 |
| 27 | 價值候選前三名入口 | 已補前三名列（2026-12-22） |
| 28 | Footer 免責/來源/版本標記 | 已補（2026-12-22） |
| 29 | 底欄 6 分頁同序同名 | 已對齊 |
| 30 | 價格 bar 4 區、重點螢光、名詞虛線首次 | 已對齊（程式碼） |

## 未 live 驗證
- 手機寬度逐項截圖比對、價值/地圖分頁點選、地圖 OSM 圖磚實載：需瀏覽器實開確認，不宣稱一模一樣。

## 價值候選 27 項（2026-12-22）

| 項目 | 狀態 |
|---|---|
| 標題「價值候選（做多）」＋副標（判斷依據/候選池/顯示/排序方向） | 已對齊 |
| 控制卡：篩選門檻標題＋成交金額固定 ≥3,000 萬＋偏好儲存狀態 | 已對齊（存本機，非伺服器） |
| 門檻 3 下拉 exact 選項（PE 5–30、殖利率 0–10、PB 0.5–3，含自訂值） | 已對齊 |
| 手機 2+1 版面（≥520px 三欄） | 已對齊（CSS） |
| 重設門檻按鈕（非預設才顯示）＋重算 spinner | 已對齊 |
| 篩選 4 選項（全部/僅買入區內/金融/非金融） | 已對齊 |
| 產業多選面板（全選/清除（=全部）/完成、checkbox＋檔數、空選=全部、已選摘要、視窗夾擠） | 已對齊 |
| 12 排序＋預設方向＋方向下拉（大→小/小→大）＋null 排最後 | 已對齊 |
| 列：排名 #、產業/買入區內/觀察中標籤 | 已對齊 |
| 12 欄位順序/格式（手機 3 欄、≥640px 6 欄） | 已對齊；ROE/營收/市值/EPS/負債比公開版無財報顯示 — |
| 價位列（買入區/追價/停損/停利1/2）＋5 態建議；40 名外未計算文案 | 已對齊 |
| 便宜原因/品質警示 | 已對齊文案；品質為代理並揭露 |
| compact 價格 bar（4 區 exact 顏色/公式/marker/現價標/狀態＋距買入區/距目標） | 已對齊 |
| 右側現價/漲跌%/盤中價標籤 | 已對齊 |
| 名詞虛線首次出現 | 已對齊（既有 glossary） |
| 載入/錯誤/空狀態文案 | 已對齊 |
| 頁尾方法全文（公式/隱藏/上限80/前40價位/連買定義/偏好/非建議） | 已對齊，品質代理與本機儲存差異明示 |
| 偏好 localStorage 同欄位/預設（sortKey/sortDir/filter/sector/sectors/peMax/yieldMin/pbMax），舊格式遷移不重置 | 已對齊 |

未 live 驗證：手機寬度實機截圖、產業面板點選、盤中價標籤（需交易時段＋後端）。

## 2026-12-22c bar 消失＋字體密度修正
- 價格 bar 消失根因：priceBar 用 span.pbar/.pbar-track＋class "block"，但 .block 從未定義，inline span 忽略高度，hydrate 後 bar 塌陷不可見（載入佔位是 div 所以先看得到）。已定義 .block/.pbar/.pbar-track/.pbar-slot display:block。
- 上下 bar 自動收起改空間行為：下滑累積 >24px 且 y>160 才收；上滑累積 <-12、近頂/底 80px、切分頁、focus/點 bar、個股詳情開啟、上下邊緣 14px 感應帶皆滑回。舊邏輯任一下滑 tick 過 140 就收、停住不回。
- 字體/排列改空間密度：max-w 880→1080、body 16→15px/1.5、結論 1.42→1.15rem、act 標題 1.55→1.3rem、卡片 r16 pad18、列 padding 10、KPI 值 1.15rem、底欄 56px/.74rem。
- 資產版本 20261222c。未 live 手機截圖驗證。

## 2026-12-22d 版面位移/溢出/密度/欄位缺數修正（全分頁檢查）
- 上下 bar 改不透明（var(--panel)，移除 backdrop-filter），捲動文字不再透出重疊。
- Layout shift：總覽骨架補齊 KPI 副行/雙情境/新鮮度 pill 與結論卡同高；#parityOverview、結論卡、各列表、泡泡卡、地圖、個股詳情、價格 bar slot 皆預留 min-height；價格 bar 載入佔位含狀態行。
- 價格 bar 狀態文字改 flex wrap 內流排版＋列 overflow hidden，不再溢出壓下一列標題。
- 字體密度再縮：body 14.5px（手機 14px）、卡片 padding 14/12、結論 1.05/1.0rem、act 標題 1.18/1.12rem、列 padding 8、候選欄位 .78rem、控制下拉 40px、底欄 52px。
- 欄位缺數補齊（TWSE OpenAPI 無 CORS，走排程）：scripts/update_snapshot.py 新增 fetch_financials()，t187ap14_L（EPS/稅後淨利）＋t187ap07_L_ci（負債/資產/權益→負債比、ROE 年化）＋t187ap05_L（累計營收 YoY）＋t187ap03_L（已發行股數→市值），嵌入 snapshot.financials 並寫 data/financials.json；前端 SNAP.financials→data/financials.json→localStorage 快取。覆蓋（2026-12-22 實抓 115Q3/11511）：EPS 1091、ROE/負債比 1056、營收 YoY 1090、股數 1101 / 1102 列。金融業負債比/ROE 表格不同仍顯示 —（誠實缺口）。
- 價值候選 12 欄位全填真值；品質分改真財報公式（50 起跳，EPS/ROE/營收/負債貢獻，頁尾明示）；EPS≤0 或負債比>85%（非金融）排除並計入隱藏數；品質警示改真值（負債>70、ROE<5、營收衰退、EPS<1）。
- 總覽指數位置改 Yahoo ^TWII 6 個月序列真值（120 日高低、月/季線、距高低%），抓不到才代理標示；TAIFEX 狀態納入總覽重繪 key，避免期貨/P/C 卡在「缺口」。
- 其他頁：觀察股列補 PE/殖利率/ROE/市值；策略列補收盤價；族群列補成交金額；地圖名單依市值補齊、公司資訊補市值；個股詳情補基本面列（EPS/ROE/營收 YoY/負債比/市值）與估值缺口文案。
- 族群潮汐：泡泡標籤加 sig 防 MutationObserver 無限重寫（位置跳動）；縮放改寬度＋捲動容器，不再 transform 重疊裁切。
- 資產版本 20261222d、SW cache v8。未 live 手機截圖驗證（需瀏覽器實開）。
- 注意：data/financials.json 已隨本次 push 上線；之後由排程 snapshot 內嵌 financials 自動更新（既有 workflow 即可），standalone 檔需 workflow commit 清單加入 data/financials.json 才會同步更新（workflow 檔需手動改）。

## 2026-12-22e live 實開 bug 修正
- 價格 bar 狀態列被裁切/重疊下一卡：row 內 span 為 inline＋.cand-row overflow:hidden 裁掉狀態膠囊。改 .row>span display:block、cand-row overflow visible、.pbar 預留 56px（含現價標籤 padding-top 16＋狀態行 min-height）、slot/wrap min-height 64px。
- 策略頁 price bar 重複 append ≥7 次：addDayBars 檢查 .price-bar 但 markup 是 .pbar-slot，每 1.2 秒重複插入。改檢查 .pbar-slot 並清除既有重複、插入後 hydrate。
- 總覽骨架位移：移除 #parityOverview/結論卡任意 min-height（520/430/500），骨架與最終卡同結構，結論/紀律/情境預留行高。Async bar 加速：levels 3 個月先抓（不足才第 4 個月）、同股 pending 去重、localStorage 以資料日快取 levels、hydrate 並發 3→6。
- 頁首截斷：statusbar 改換行不 ellipsis；搜尋 placeholder 縮短；控制 label nowrap；tag nowrap、名稱 keep-all 防孤字斷行。
- 潮汐泡泡標籤重疊：依半徑分級（r<21 只族群名、21–29 名＋金額、≥30 三行），標籤加描邊光暈；族群頁 padding-bottom 96px＋圖例 margin，圖例不被底欄遮。地圖北部標籤貪婪碰撞略過（0.11°/0.16° 內只留一個，選中必顯示），標籤加底色 pill＋偏移錨點。
- 螢光過量：結論卡 7 處→3 處（立場/溫度/提醒，空間規格），訊號卡 2→1、籌碼卡 2→1；螢光透明度降至 .20/.26。
- 資產版本 20261222e、SW cache v9。未 live 手機截圖驗證（需瀏覽器實開複查）。

## 2026-12-22f live 實開殘留修正
- 價格 bar 狀態膠囊：長狀態（如「低於買入區（接近停損，謹慎）」）換行第二行溢出膠囊外、壓列分隔線。改狀態列為 bar 下方獨立 block、高度 auto（移除固定 min-height 裁切）、膠囊 inline-block auto-grow 圓角 pill、距離文字獨立 span（價值/觀察/策略共用 priceBar 一併修）。
- 策略 2059 現價標籤突出左緣：標籤 left 改 px 夾擠 min(max(%,30px),calc(100%-30px))，不再用 7% 百分比夾擠。
- 族群潮汐手機標籤重疊難讀：手機預設縮放 160%＋圖卡橫向捲動；標籤分級提高門檻（r≥34 三行、26–33 名＋金額、20–25 只名並上移加引線、<20 不標），依泡泡大小貪婪碰撞略過；圖下方排序清單為主要閱讀。
- 產業地圖北部標籤重疊、「日月光投」截斷、搜尋 placeholder 截斷：碰撞門檻加大（0.20°/0.30°）並依選中＞手工＞成交金額優先保留；標籤改全名（移除 slice(0,4) 與 CSS max-width ellipsis）；placeholder 縮短（搜尋代號 / 名稱；例：台積電、2330）。
- 頁首無標題字為空間版一致，保留不加。
- 資產版本 20261222f、SW cache v10。未 live 手機截圖複查（需瀏覽器實開）。

## 2026-12-22g 總覽 bar 照空間規格
- 指數位置 bar：標題列「指數位置（近 120 日，收盤價基準）」＋右「距高點/距低點/區間標籤（螢光）」；h12 四分區依 120 日低→高價位座標（空頭 rgba(58,169,126,.50)、修正 rgba(232,179,60,.45)、回檔 rgba(224,90,107,.35)、高點附近 rgba(224,90,107,.65)，邊界高點×0.8/0.9/0.97，空區寬度 0）；marker h20＋上方「今日 價格」（px 夾擠）；下方標籤空頭（距高點>20%）/低點、修正 -20~-10%、回檔 -10~-3%、高點附近；小字月線/季線（距%）·52 週高/低（Yahoo ^TWII，序列改抓 1 年）。抓不到顯示空間缺口文案，不再漲跌幅代理 bar。
- 跨資產：標題「本週錢去哪了」＋副標；依週漲跌排序，左名稱＋代理說明、置中發散 bar h10＋中線刻度（正右紅/負左綠、最大絕對值正規化半寬）、右週漲跌%/近月%；代理改空間版（SPY/UUP/TLT/GLD/^TWII，舊 IEF 換 TLT）；方法文＋最強/最弱。
- 溫度 gauge：h10 空間漸層 #2c7a5c→#6f9a52 30%→#c79a2e 55%→#c14b5a，白刻度線。
- compact 價格 bar 維持 22f 規格（四分區 exact 色/公式/膠囊 auto-grow）。
- 資產版本 20261222g、SW cache v11。未 live 手機截圖複查。

## 2026-12-22h 指數/跨資產快照預算＋潮汐手機重設計
- 根因：指數位置 bar 與跨資產 bar 靠瀏覽器直抓 Yahoo（無 CORS/被擋），live 實開兩條 bar 都不渲染、只剩缺口文案。
- scripts/update_snapshot.py 新增 fetch_index_series()（^TWII 1 年日線收盤，Yahoo 日線落後一根時以 meta regularMarketPrice 補最後一根）與 fetch_cross_asset()（^TWII/SPY/UUP/TLT/GLD 近 5/20 交易日%，同前端舊公式），嵌入 snapshot.index_series / snapshot.cross_asset；抓取失敗保留上一份預算（跨日期存活，同 financials），不造假。workflow 既有 commit 清單含 data/snapshot.json，排程自動更新。
- 前端快照優先：SNAP 新增 index_series/cross_asset（兩條 snapshot 載入路徑都接），enhance loadExtras 先讀快照、缺件才直抓 snapshot.json、再缺才 Yahoo 直抓/代理備援。
- 已實抓併入現有 snapshot（2026-12-21 定版）：index_series 241 根、最後 20261221=39,520.69；120 日高 49,823/低 36,033、月線 39,105、季線 43,145（與空間盤點值一致）；cross_asset 台股 +6.73%、SPY +4.88%、UUP -2.01%、TLT -2.87%、GLD -1.21%（各帶 last_date）。
- 潮汐手機重設計：預設 100% 全圖（移除手機 160% 裁切）；畫布 720×460→560×520（手機有效標籤字級約 6.8→9.4px，標籤 15px/副標 12.5px）；軸改平方根刻度攤開中心（象限/排序不變，caption 明示）；enhance 碰撞分散（90 次迭代、彈簧回數據位置、邊界夾擠，dataset 記上次寫入位置防回放漂移）；圖上只標 top 族群（依泡泡大小、最多 10、貪婪碰撞略過、tier1 引線），下方排序清單為主要閱讀（caption 與縮放列文案明示）。本地以 sector-history 20261221 真資料模擬：泡泡重疊 11→0 對，標出 7 個主要族群。
- 資產版本 20261222h、SW cache v12。未 live 手機截圖複查（需瀏覽器實開確認 bar 渲染與潮汐可讀性）。

## 2026-12-22i live 詳細檢查 48 項修正
- 資料一致性：外資改由同日 BFI82U 推導（+506 億，淘汰舊 +472 硬編碼，排程腳本同步）；族群金額總覽改用與潮汐同口徑 live 彙總並標來源；買超/賣超排序修正、負買超用詞修正；價值 Top3 改用價值頁同一候選池（隱藏/篩選後）且標 /100；候選池數學改標「通過門檻/隱藏排除/篩選後顯示」；買入區內徽章改嚴格 buyLo–buyHi；金融警語依產業判斷；法人欄改連買/連賣；換邊改真昨日→今日雙向；連買連賣兩邊都列＋回看上限/今日金額註明；四象限排除 ETF/反1＋母體註明；異常倍數分母下限＋封頂 >99；目標/距買入區公式註明封頂 -2.0% 與 +90% 壓力位；EPS/ROE 異常警示；rr 小數位統一、-0.0 消除；主題分級標準公開＋依等級排序；兩週回顧改買超前三＋累計約值；蓄勢標籤改法人連買、三維評分；定版/暫定用詞分開；KPI 分母、情境門檻數值、溫度缺項權重、期貨/P/C/融資日期格式、國際盤抓取時點。
- 版面：可見標題、導覽圖示固定容器、index bar 標籤絕對對齊區間、price bar 圖例＋tick＋價位標籤＋容器收高、價值門檻三欄對稱＋scroll-margin、觀察表單去空欄＋bar 等寬、策略 bar 等寬＋回測缺口卡、潮汐四象限底色＋軸刻度＋碰撞不跨象限＋20 族群同清單、地圖 jitter 上限（中信金回台北）、海外邊緣標籤不 fitBounds 全球、產業圖例、點擊熱區放大、polyline 不擋點選。
- 資產版本 20261222i。未 live 手機截圖複查（需瀏覽器實開）。

## 2026-12-22j 主題金額同口徑＋行動清單 Top3 載入修正
- 主題熱度 A–D 改用與族群資金流向/潮汐圖同一 sectorSrc（同日 live 法人彙總，缺則歷史最後一日），不再用 sector-history 歷史彙總舊金額（+317 vs 潮汐 +322 不一致消除）。
- 今日行動清單價值 Top3：抽 renderValueTop3()，ensureValuePool 完成/失敗後主動重繪，不再卡「候選載入中」；空池/錯誤文案分開。
- null guard：index fmt/signFmt/yi 與 enhance F/SF/YI 對 null/undefined 回「—」（isFinite(null)===true 原會讓 null.toLocaleString 拋錯出 JS error banner）。
- 資產版本 20261222j、SW cache v13。未 live 手機截圖複查。

## 2026-12-22k 首頁 bar 下方字被擋＋其他頁 bar 灰圈移除
- 首頁指數位置 bar 下方標籤原絕對定位於區間中心，手機寬度互相重疊並擋到下方文字；改 in-flow 四欄 grid（首欄靠左、末欄靠右、可換行、保留間距），bar 與下方小字不再重疊。價格 bar 的價位標籤/圖例/狀態列維持 in-flow 並加間距；body 底部預留加大，固定底欄不擋頁尾文字。
- 其他頁價格 bar 背景灰圈移除：.pbar-track 改透明無邊框無陰影（只剩彩色分區），載入佔位改細虛線（移除灰色斜紋圓角軌道），marker 移除灰色光暈圈。
- 資產版本 20261222k、SW cache v14。未 live 手機截圖複查。

## 2026-12-22l P1/P2 + 新功能（公開版先行，空間未同步）
- P1：底部導覽固定常駐＋safe-area；價值產業下拉不溢出、家數依目前篩選；潮汐標籤光暈/重置視圖/縮放置中/回放速度（慢中快）＋逐日步進＋日期同步（1400ms 預設）；地圖深色可讀、標籤 pointer-events none 不擋點選、海外標籤夾擠、搜尋聚焦縮放。
- P2：資料完整度指示＋新鮮度燈號（綠/黃/紅）；盤前/盤中結論文案；個股週K標籤（週）、MA 日K口徑、法人文案；距目標改「已高於目標 x%」＋-2.0% 封頂註明；計數口徑說明（通過＝隱藏＋候選池、成分顯示前30）；搜尋 Enter 開第一筆＋清除鈕＋涵蓋說明；設定返回鈕、token password 型別。
- 新功能（公開版獨有，空間版尚無＝parity 差距）：到價/進買入區提醒（本機通知，頁面開啟時檢查）、價值比較表（2–3 檔）、個股詳情提醒捷徑（加入觀察鈕原有、狀態標示）、結論分享圖卡下載、新鮮度燈號、URL hash 深連結（#/tab、#/stock/代號、#/settings）、觀察股搜尋加入自動完成＋刪除復原 toast＋一鍵清除範例、回到頂部。
- 仍差：提醒無推播伺服器（關瀏覽器不推）；潮汐小泡泡仍只標主要族群；地圖北部密集標籤仍部分略過；空間版未同步本輪功能。

## 2026-12-22m 橫向溢出根因修正
- 根因：.topin flex-wrap:nowrap＋標題/新鮮度 pill/主題/通知/立即更新全 nowrap，手機寬度超寬左右裁切；grid 1fr min-content 下限推擠；產業 panel left+right+width 過度約束；.bar-edge.bottom（z45）蓋住常駐底欄標籤與點擊。
- 全域：box-sizing 全域、html/body overflow-x:clip、容器 width:100%/min-width:0、topin 改 wrap＋標題/新鮮度可縮 ellipsis、statusbar/search 全寬、grid 改 minmax(0,1fr)、toast/compare/backTop 視口夾擠。
- 底欄：移除 bottom edge zone；nav 全寬＋safe-area 左右/下 padding、6 欄 minmax(0,1fr)、按鈕 flex column min-height 58、標籤完整在欄內不裁切不擋點擊。
- 價值產業下拉：panel 單錨 left、寬 min(256px,100dvw-24px)、JS 清 right 並以 clientWidth 夾擠；全選/清除/完成三欄 minmax(0,1fr)、家數 flex:none 靠右，counts/clear/done 不再右溢出。
- 潮汐控制列 wrap、重置視圖 min-width 84px nowrap 橫排，不再窄直字。
- compare 點擊不再改 hash 到個股（hash 監聽先排除 [data-compare]/#compareBar；原 compare 的 stopPropagation 因註冊順序較晚擋不住先註冊的 hash 監聽）。
- 資產版本 20261222m、SW cache v15。未 live 手機截圖複查（需瀏覽器實開）。

## 2026-12-22n 價值/策略/觀察列全寬版面（使用者截圖圈選右側空白）
- 根因：價值列為 flex [主欄 flex:1][價格][比較鈕]，價格+比較形成整列高的右欄，12 欄 grid/文字/價格 bar 被擠在左約 65%，右側下方大片空白。改標題列（標題｜價格+比較）在上，grid（手機 3 欄全寬、≥640px 6 欄）/價位文字/價格 bar 全寬在下；列改 div[role=button]+tabindex（比較 button 不再巢狀 button），Enter/Space 開個股。
- EPS/負債比等欄位值改 nowrap 不再斷成「4.70 / 5 9%」；欄位標籤 nowrap。
- 策略頁同問題：addDayBars 原把價格 bar 塞進左欄 span，金額欄整列高留白。改 bar slot 移到列層級 flex-basis:100% 全寬（總覽 candidateRows/watchRows 同步）；觀察股列改標題列＋全寬 bar。
- 頁首盤前 pill 被裁：#marketState flex:none 不縮小裁切；topin 左右 safe-area padding。搜尋 placeholder 縮短為「搜尋代號 / 名稱 / 產業」不再截斷。
- 資產版本 20261222n、SW cache v16。未 live 手機截圖複查（需瀏覽器實開）。
