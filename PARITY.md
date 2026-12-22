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

## 2026-12-22o 總覽照空間截圖重排＋跨資產窗口對齊＋策略 bar/路由
- 使用者截圖對照：公開版黃色情境盒、freshness pills、「1 市場/2 族群/3 個股」按鈕、「①今天的盤面環境」等公開版自加標題與空間不同。已改：情境改空間版白底綠/紅邊框卡（標題綠/紅字）置於結論卡內；三幕導覽改「第一幕 市場 → 第二幕 族群 → 第三幕 個股」灰 pill 並移入結論卡；其下總資金/1R 行、資料新鮮度文字行（非 pills）、資料來源行、琥珀暫定行，順序同空間。移除「今天的盤面環境/錢正在往哪裡跑/那我該看哪幾檔」與 bridge 句，第二/三幕改空間 kicker＋標題＋承接句（錢進了哪個族群/落到你的名單與行動）。總覽 notice 黃底改白底邊框卡。
- 跨資產列改空間版：名稱＋代理同一行、數值右側、bar 在下方全寬置中發散；方法文不再被回到頂部鈕遮（按鈕上移至底欄上方）。
- 跨資產數值差異根因（已驗證）：公式相同（近 5/20 交易日），窗口不同。空間判斷日 2026-12-21 晚間抓取，海外資產最後收盤為 2026-12-18；公開版快照 2026-12-22 晨重抓，納入 2026-12-21 美股收盤，故 SPY +4.88（空間 +3.13）、UUP -2.01（+1.06）、TLT -2.87（-1.76）、GLD -1.21（-2.00）。已對齊：海外資產取判斷日（market.date）之前最後收盤、^TWII 取判斷日當日；每列標示資料日期；抓取範圍改 3mo 確保近月 20 日窗口完整。重算後與空間完全一致：台股 +6.73/近月+7.36（12-21）、SPY +3.13/+1.61、UUP +1.06/+2.90、TLT -1.76/-0.01、GLD -2.00/-0.36（海外皆 12-18）。
- 策略 price bar 僅約 30% 寬：#screenRows .row>span:last-child（金額欄 flex:none;width:104px）特異性高於 .pbar-slot 規則，bar 被當金額欄。已加高特異性 !important 全寬規則（價值/觀察同步），2059 不再被推右欄截斷。
- Hash 路由別名：#/strategy→策略（chip）、#/overview|home→總覽、#/tide→族群潮汐、#/industry→產業地圖。
- 資產版本 20261222o、SW cache v17。未 live 手機截圖複查（需瀏覽器實開）。

## 2026-12-22p 潮汐標籤/廣度全寬/地圖台灣視角/觀察正負號/kicker 閃爍
- 族群潮汐泡泡標籤：主要族群（寬螢幕前 10 大、手機前 8 大，依成交金額）一律三行全資訊（名＋法人金額帶正負億＋漲跌%），不再依半徑分級只給名稱；標籤盒力導向避讓（彈簧回泡泡中心、偏移封頂），其餘族群名稱標籤只在不重疊處顯示；字級依 svg 實際渲染寬度縮放（手機約 10px）。縱軸刻度移到左緣、橫軸刻度移到底部、加淡格線，刻度置頂＋光暈不被泡泡蓋。本地模擬（20261221 真資料）桌面/手機主要標籤重疊 0。
- 族群廣度清單：列改全寬 grid（族群/廣度 bar＋%/成交＋最大貢獻/法人金額＋漲跌），中段空白消除；手機兩欄＋bar/meta 整列，不溢出。
- 產業地圖：初始 fitBounds 台灣（21.85–25.35N、119.95–122.1E）＋地圖加高，台灣為畫面主體；查清無標籤灰圈來源＝補齊 52 家總部未建檔、原 jitter 在「其他」假座標且產業色未定義。改：圖上只畫總部城市已知的 48 家手工供應鏈（產業色補齊 17 類），補齊 52 家只列下方清單不畫假位置，說明與名單註記改誠實口徑；標籤改像素級碰撞（右/左/上/下四向嘗試，依成交金額優先，縮放後重排、放大顯示更多），初始約 15 個標籤（原 8 個）；點圓點→公司資訊＋藍供應商/橘客戶箭頭保留並已實測（台積電 5 箭頭）。
- 觀察股：卡片標題距買入區上緣改 SF 帶正負號，與 bar 下方一致（+2.8%）。
- 總覽 kicker：靜態 HTML 改中性「結構結論 · 載入中」，render 當下依台北時間（<09:00 盤前／<13:30 盤中／其後收盤後）由單一 sessionKicker() 決定；updateFresh 只同步前綴（跨時段不打架），任何時段開啟不閃錯誤文案。
- 資產版本 20261222p、SW cache v18。資料口徑未改。未 live 手機截圖複查（需瀏覽器實開）。

## 2026-12-22q 字體排版對齊空間
- 根因：公開版載入 Google Fonts Noto Sans TC＋IBM Plex Mono（數字等寬字型），且全站大量 font-weight 800/900；空間版在 App webview 用系統 sans、字重 400/600/700，所以字感覺差很多。另公開版 22d 把 body 縮到 14.5/14px，比空間小。
- 修正：移除 Google Fonts；字型堆疊改系統 sans（-apple-system/BlinkMacSystemFont/Segoe UI/Roboto/Helvetica Neue/Arial/PingFang TC/Microsoft JhengHei/Noto Sans TC fallback）；.mono/.score 改同字型 tabular-nums 不再用 IBM Plex Mono。
- 字重：標題/結論/大數字 700、強調/按鈕/列名/螢光 600、內文 400；inline font-weight:900 全改 700。
- 字級：html 16px、body 15px/1.6（手機同 15px，原 14px）、結論 1.125rem/1.65（手機 1.0625）、幕標題 1.125、卡標題 1.0、列名 .9375、small/sub .8125、kicker .75 ls .06em、底欄 .75、表格 .875、頁尾 .8125/1.65、數字 tabular-nums 全站。
- 資產版本 20261222q、SW cache v19。未 live 手機截圖複查（需瀏覽器實開與空間並排比）。

## 2026-12-22r 潮汐圖缺陷修正（瀏覽器實開檢查）
- 中心標籤重疊/歸屬：主要標籤改兩行（名／法人金額＋漲跌%）＋底色 pill，確定性退火排版（固定種子、重疊面積重罰、象限 pill 為障礙物），偏移時畫虛線 leader＋錨點；小標籤碰撞即隱藏（依泡泡大小優先）。標籤盒不跨軸進錯象限。標籤規則全站統一：成交金額前 8 大（caption/控制列/圖例同口徑，移除寬螢幕 10/手機 8 不一致）。
- 軸刻度：圖面加邊距，x 刻度在圖下方、y 刻度在圖左方，候選刻度含 0 與範圍端點（頂端/右端不缺），間距不足者貪婪淘汰不重疊；格線對齊刻度。象限標籤改高對比 pill 置於圖內四角，不與刻度搶位。圖例移到圖上方（四象限色義＋圓面積∝成交金額）。
- 軸範圍收緊：原用全回放極值（±599億/±10%）使最新日約 45% 空白；改回放池 5–95 百分位與今日極值聯集、非對稱平方根刻度（原點依範圍比例），最新日 X[-80,400]億 Y[-8,10]%（依資料自動）；超出範圍的回放泡泡貼邊並明示（420 點中 13 點）。泡泡半徑改面積編碼、參考值取池 97 百分位。
- 控制列兩列對齊：第一列縮放（－/％/＋/重置視圖/平移提示），第二列回放（速度/逐日/回到最新/日期 n/N）。放大時刻度標籤隨圖縮放並顯示平移提示；逐日與回到最新在最新日時 disabled；日期計數在卡外不被重繪洗掉。回到頂部鈕在潮汐圖可見時隱藏不遮圖。
- 數值格式統一：signFmt/yi/SF/YI 四處一致，-0.0 顯示 0.0（無正負號）、≥99.95 億進位整數；泡泡漲跌 1 位小數、清單 2 位。
- 注意：index.html 有兩份 renderSectors（後者生效），本輪兩份同步修改避免死碼漂移。
- 資產版本 20261222r、SW cache v20。本地模擬（20261221 真資料）：刻度不重疊、主要標籤退火後近零重疊。未 live 手機截圖複查（需瀏覽器實開）。

## 2026-12-22s 潮汐殘留修正
- 縮放只縮圖體：svg 包入 .tide-scroll（overflow-x auto），圖例（上）與 caption 腳註（下）在捲動區外固定不隨縮放/平移；#bubbleCard 改 overflow hidden。重置視圖與放大置中改捲 .tide-scroll。
- 控制列緊湊對齊：兩列 nowrap 同高（36px）左對齊、間距 6px；移除回放列長說明文（caption 已有，避免孤行換行）、平移提示縮短為「可左右滑動圖面」、日期計數只留（n/N）（日期在回放列已有）、replay 列 padding/間距收緊。
- 移除圖下方重複圖例：靜態 .legend（漲潮/輪動/觀望/退潮）與圖上方 tide-legend 重複，刪除靜態那份。
- +400億刻度裁切：右邊距 MR 18→34，x 刻度標籤 x 夾擠在 [30,W-30]，最右刻度文字完整入鏡（兩份 renderSectors 同步）。
- 資產版本 20261222s、SW cache v21。JS 語法檢查全過；未 live 手機截圖複查（需瀏覽器實開）。

## 2026-12-22t 潮汐殘留2：腳註移出縮放容器＋回放列單行
- 腳註（#bubbleCaption）原在 #bubbleCard 內（22s 已移出 .tide-scroll，但仍在縮放卡容器內）；改由 enhanceTide 移到卡外、固定區段寬度（width/max-width 100%、box-sizing、overflow-wrap anywhere）正常換行，放大/平移圖面時腳註不拉伸不跟著捲。renderSectors 全重繪會在卡內重建腳註，enhanceTide 每次移回卡外；圖缺口（無 svg）時移除殘留腳註不留舊文。
- 回放控制列單行緊湊：根因全域 label{display:grid} 使「速度」疊在下拉上方、列高不一。改 label.tide-speed inline-flex 橫排（速度文字＋select 同列）、select 與按鈕同高 36px、#tideReplayRow nowrap 不換行；手機 ≤480px 再收緊間距/字級確保單行入鏡。
- 資產版本 20261222t、SW cache v22。未 live 手機截圖複查（需瀏覽器實開）。

## 2026-12-22u 潮汐圖照空間重做（大泡泡＋泡內標籤）＋觸控平移
- 使用者截圖對照：空間版泡泡大、實心、標籤在泡泡內（白粗字 名/金額/漲跌%）、泡泡填滿圖面；公開版小泡泡＋巨大白 pill 外標籤蓋圖、稀疏。根因：半徑 6+√比例×24（最大 30）＋22r 外置 pill 退火標籤。
- 重做：半徑 26+√(成交/ref97%)×44（真資料模擬 30–67、覆蓋率約 49%），fill-opacity 0.88、白邊；碰撞只輕推（中心距下限 62% 相切距離、彈簧 0.07 回資料位置、中心守象限、邊緣可溢出圖框），大泡泡先畫小泡泡在上。
- 標籤全在泡內：白粗字三行 名/法人金額（無空格億）/漲跌%，字級依半徑與名稱長度（模擬 13–20 單位），太小才降兩行；移除 pill 底框、leader 線、錨點與退火排版。圖例「圓面積∝」改「圓大小＝成交金額」（半徑有下限、非嚴格面積編碼），caption 同步。
- 平移（使用者：放大後很難滑）：pointer 拖曳平移、雙指 pinch 縮放（錨定雙指中心）、慣性滑動（摩擦衰減）、雙擊/雙點 100%↔200%（錨定點擊處）、Ctrl/⌘+滾輪縮放；.tide-scroll touch-action:none、放大時固定高度視窗內平移不撐版面、overflow hidden 程式捲動不困住頁面捲動；拖曳/雙擊後抑制 click 不誤開族群；縮放按鈕改錨定中心（移除舊 apply 後置中 wrapper，否則與平移打架）。
- 資產版本 20261222u、SW cache v23。JS 語法檢查全過（enhance.js＋index 內嵌 5 段）；未 live 瀏覽器截圖複查（子代理無瀏覽器，需父層實開手機寬度與空間並排比＋實測拖曳/雙指/慣性/雙擊）。

## 2026-12-22v 潮汐 22u 殘留修正（中心重疊/象限標籤/邊緣裁切/雙擊錨點）
- 中心重疊不可讀：碰撞分離中心距下限 62%→92% 相切距離、迭代 70→240、小泡泡讓位多於大泡泡（依半徑加權）、回資料位置彈簧 0.07→0.018，泡泡攤開填圖（真資料模擬最差中心距比 0.87、無 <0.85 對）。中心可跨軸 ≤10 單位（顏色仍表象限）。半徑 26+√×44→20+√×46（最大仍 64、小泡泡縮小讓出中心）。
- 分布填滿：軸壓縮指數 sqrt→x^0.38/y^0.42，低端百分位 5→10（loX -80→-50、loY -8→-5），中心小金額/小漲跌攤開；caption 改「壓縮刻度（中心攤開）」。
- 標籤字體 fit：依每行弦寬估字寬（CJK=1、ASCII≈0.58）定字級、取消 10.5 下限溢出；r≥37 三行名/金額/漲跌、29≤r<37 兩行名/金額、r<29 只標名且字級較小（上限 12.5）。標籤光暈 2.5→1.6px。
- 象限標籤：白 pill 底框移除改純色文字（漲潮/觀望/輪動/退潮），enhanceTide 移到泡泡與標籤之上＋面板色光暈，不被蓋住；軸標題同步光暈。
- 邊緣裁切：最終夾擠保證泡泡完整在 viewBox 內（半導體右緣、數位雲端上緣不裁），上緣另留 PT+r×0.55 不壓軸標題；仍可溢出圖框如空間。
- 雙擊錨點精準：錨點改以 svg 實際 rendered rect 的比例計算（計入 margin/border）、縮放後強制 reflow 再設 scroll（避免被舊 scroll 範圍 clamp 偏移）、雙擊錨點取兩次點擊中點；pinch 同步 reflow。
- 附帶：enhanceTide 加資料簽名 guard，避免自身 appendChild mutation 無限重排；observer debounce 350→60ms 減少未排版閃爍。
- 資產版本 20261222v、SW cache v24。未 live 瀏覽器截圖複查（子代理無瀏覽器，需父層實開手機寬度與空間並排比＋實測雙擊錨點）。

## 2026-12-22w 潮汐決定性修正（中心重疊根因/象限/邊緣/提示/雙擊錨點）
- 根因：index.html 兩份 renderSectors（hoisting 後者生效、編輯漂移）＋ enhanceTide 資料簽名 guard：canUpdate 原地更新把泡泡 cx/cy 重置回資料位置後，簽名相同便跳過重排，中心回到未排版重疊狀態。已刪除第一份死碼 renderSectors（只留一份）；guard 改為簽名相同且泡泡仍在排版位置才跳過；observer 監聽 cx/cy/r。
- 半徑 20+√×46 → 16+√×40，碰撞分離 92%→100% 相切距離、迭代 240→400、彈簧 0.018→0.01、跨軸容許 10→18；標籤只標成交金額前 16 大（其餘看清單），門檻 r≥32 三行、≥25 兩行。真資料模擬（20 日回放池）：最差中心距比 0.95（舊 0.81）、覆蓋率約 26%。
- 邊緣：泡泡完整夾擠在圖框（plot rect）內，不再溢出邊緣。
- 象限標籤：純色文字置於泡泡與標籤最上層＋光暈；enhance 主動移除任何 .q-pill 殘留，CSS 強制隱藏。
- 工具列提示：hint 改整列換行顯示，不再 nowrap ellipsis 截斷。
- 雙擊/pinch 錨點：改精確數學（svg 寬=clientWidth×zoom）計算內容比例、clamp scroll 範圍、rAF 二次校正，避免舊 rect 比例漏 offset 與 pre-zoom scroll clamp 偏移。
- 資產版本 20261222w、SW cache v25。JS 語法全過（enhance＋index 內嵌 5 段）；未 live 瀏覽器截圖複查（需父層實開）。

## 2026-12-22x 點 bar 看區間數值與意義（新功能，公開版先行）
- 使用者要求：點擊 bar 顯示區間數值及意義。實作統一 bar-info bottom sheet（overlay 點外/關閉鈕/Esc 關閉，z120 蓋在個股 sheet 之上）：每段色點＋區間數值＋白話意義，目前所在段高亮「目前在這裡」，頂部顯示目前值/狀態，底部註明公式/口徑。
- 涵蓋：價格位置 bar（停損前/買入區/追價區/追價後，含停損/買入上下緣/追價上限/停利1/目標與距現價%）、指數位置 bar（空頭/修正/回檔/高點附近數值、月季線、52週高低）、跨資產發散 bar（±尺度、近5日/近月、資料日）、市場溫度 gauge（0-25冰點/25-42偏空/42-58中性/58-75偏多/75-100過熱＋組成權重，含 index 靜態 gauge）、族群廣度 bar（低/中/高廣度、買超家數、法人金額）。
- 不破壞列點擊：bar 點擊 capture phase stopPropagation，點 bar 只開說明、不開個股/族群；鍵盤 Enter/Space 亦可開。
- 潮汐 caption 截斷句補完：「圓越大代表成交金額越大。點泡泡看成分股，點下方廣度 bar 看區間意義。」
- 資產版本 20261222x、SW cache v26。JS 語法全過（enhance＋index 內嵌 5 段）；live 瀏覽器驗證待父層實開（子代理無瀏覽器）。

## 2026-12-22y 點分數看計算明細（新功能，公開版先行）
- 使用者要求：點擊各分數看詳細怎麼算、分數介紹、區間意義。共用 bar-info bottom sheet 擴充 intro（介紹）/components（逐項代入實際值與權重）/formula（公式與總分）/segments（區間意義、目前區間高亮）；點外/關閉/Esc 關閉，capture phase stopPropagation 不誤開個股/族群，鍵盤 Enter/Space 可開，分數加虛線底線提示可點。
- 涵蓋：價值綜合評分＋價值分/品質分（價值頁欄位、總覽前三名、舊候選 badge、個股詳情新增分數卡；逐項 PE/殖利率/PB/漲跌調整與品質 EPS/ROE/營收/負債或代理算法）、訊號分（連買/漲跌/估值）、市場溫度（KPI/大數字/靜態數字，gauge 原已可點；五分項實際值與權重）、主題熱度 A–D（金額/漲跌/家數比三條件）、策略榜金額與異常倍數（股數×收盤價估算、期間、入榜條件、異常分子分母與門檻）、個股詳情綜合/訊號分（不在候選池同公式對照）。
- 區間：價值 0-40/40-60/60-75/75-100、訊號 0-60/60-75/75-100、溫度五區、主題 A-D、策略金額小/中/大額、異常 1-3/3-10/10+ 倍，白話新手說明並註明非買進建議。
- 資產版本 20261222y、SW cache v27。JS 語法全過（enhance＋index 內嵌 5 段）；live 瀏覽器實點驗證待父層（子代理無瀏覽器）。

## 2026-12-22z bar 顏色與數值稽核（使用者：顏色好像對不起來）
- 價格 bar：原「停損前」一整段綠分不出跌破停損 vs 低於買入區；「追價後」淡紅與買入區紅同色系易誤認還在買入區。改五段：停損下深綠／停損–買入淺綠／買入紅／追價黃／追價後灰藍，圖例與點開說明色點與 bar 完全同色。刻度本為線性（段寬∝價格區間，目標遠時灰藍段占約 71%、買入區約 12%，4967 例模擬），說明註明線性非壓縮。另修距離正負號不一致：bar 原「距買入區上緣 -2.0%」與說明「上緣距現價 +2.0%」同義反號，統一為上緣距現價（同一公式）。
- 指數 bar：段寬/標記本為線性點數刻度正確，但下方四個區間標籤被改成等寬四欄 grid，標籤中心（12.5/37.5/62.5/87.5%）與實際段中心（快照例 13.9/45.8/76.5/94.6%）錯位，標籤落在別的顏色段下。改標籤置於各段真實中心（夾擠防裁切）；說明區間數值夾擠在 120 日低–高內、色點與 bar 同色，註明段寬非等寬。
- 跨資產發散 bar：長度/方向/顏色本正確（線性、尺度=本組最強者，快照 ±6.73%），但近月% 文字在旁易誤以為 bar 畫近月。方法列與說明註明 bar 只畫近 5 日、近月不入 bar、尺度數值；0% 改中性色（原紅）。
- 溫度 gauge：原漸層停點（30/55%）與區間邊界（25/42/58/75）不對齊，64 分落在黃紅混色而非偏多橘。改分段漸層與五區間邊界對齊、顏色與說明色點一致；總覽結論偏多/偏空門檻 60/40 與紀律 80/35 同步對齊區間 58/42 與 75/25。
- 族群廣度 bar：長度=廣度% 正確，但顏色編碼法人金額正負，說明區間色點卻用綠/黃/紅表廣度帶，兩套顏色打架（長綠 bar 對上高廣度紅點）。說明色點改中性灰並明示顏色=金額正負、長度=廣度，bar 加 40%/60% 白色邊界刻度。
- 載入佔位 posbar 移除誤導漸層與 50% 假標記，改中性虛線軌。
- 資產版本 20261222z、SW cache v28。JS 語法全過（enhance＋index 內嵌 5 段）；數值模擬驗證段寬合計 100%、標記落點與區間一致。live 瀏覽器驗證待父層實開（子代理無瀏覽器）。
- 22z2 分數點按失效修正：live footer 仍 22x 證明瀏覽器拿到舊 enhance.js（分數點按是 22y 功能，舊版沒有），根因 Pages max-age=600＋SW/HTTP 快取。修：SW 對 navigate/js/css/html 改 cache:no-store 抓取、註冊後 reg.update()、新 SW 接管時一次性 reload（sessionStorage 防迴圈）。點按雙重防護：index 的 bubble click handler 與 hash capture handler 都先排除 [data-barinfo]，即使 enhance capture 失效也不會誤開個股；score-tap 加大命中區（padding 負 margin）、z-index/touch-action。資產 20261222z2、SW v29。

## 2026-12-22z3 訊號徽章 hash＋指數 bar 右標籤重疊（殘留修正）
- 訊號分徽章（第三幕訊號卡 .score）點按改 hash 到個股：徽章加 .sig-badge＋data-no-stock，hash capture handler 與 index 全域 click handler 都明確排除 [data-no-stock]/.sig-badge/.score-tap/.bar-tap（原只排除 [data-barinfo]），點徽章只開分數說明、不改 hash、不開個股。
- 指數 bar 右側標籤重疊：回檔段中心約 76.5%、高點附近夾擠 88.5%，中心距僅約 12%，標籤寬 23% 必然重疊。改標籤排版強制中心距 ≥23.5%（由右往左推、再由左往右夾擠，範圍 11.5–88.5%），CSS 標籤寬上限 23%；模擬多組高低點中心距皆 ≥23.5%、不裁切。
- 資產版本 20261222z3、SW cache v30。JS 語法全過（enhance＋index 內嵌 5 段）；live 瀏覽器驗證待父層實開（子代理無瀏覽器）。

## 2026-12-22z4 bar 標籤規則（圖例括弧數值／無圖例保留刻度）
- 使用者規則：bar 下方若有顏色說明，把數值範圍寫在中文右邊括弧內，不再標線顯示於 bar 上；沒有顏色說明的，仍標線並顯示數值於 bar 上。
- 有圖例（數值入括弧、移除 bar 刻度線/刻度標籤）：價格 bar 圖例改「停損下（<停損）／停損–買入（停損–買入下緣）／買入區（下緣–上緣）／追價區（上緣–追價上限）／追價後（>追價上限；停利1、目標）」，移除 pbar-ticks 與 pbar-labels（現價標記保留）；指數 bar 下方改顏色圖例「空頭/低點（低–80%高）／修正（80–90%）／回檔（90–97%）／高點附近（97%高–高）」實際點數，移除絕對定位標籤列（今日標記保留），靜態佔位同規則（百分比）；溫度 gauge 下方改顏色圖例「冰點（0–25）／偏空（25–42）／中性（42–58）／偏多（58–75）／過熱（75–100）」，移除 0/50/100 刻度列（enhance 與 index 靜態 gauge 皆同）。
- 無圖例（保留標線＋數值）：跨資產發散 bar 保留中央 0 線，bar 下加刻度值 -尺度%/0%/+尺度%；族群廣度 bar 保留 40%/60% 白色刻度線，線下加 40%/60% 數值標籤。
- 資產版本 20261222z4、SW cache v31。JS 語法全過（enhance＋index 內嵌 5 段＋sw）；live 瀏覽器驗證待父層實開（子代理無瀏覽器）。

## 2026-12-22z5 全版面稽核（徽章重疊／圖例／浮動鈕）
- 使用者截圖：主題熱度 A 徽章蓋住族群名首字（航運/塑膠/數位雲端）、訊號卡 93/100 大框、價格 bar 圖例換行凌亂、↑頂部鈕蓋圖例。根因：.score-tap 命中區 padding:6px 8px＋margin:-6px -8px，套在固定尺寸 .grade/.score 徽章上，負 margin 把後續文字拉到徽章底下。
- 修：全站移除 .score-tap 負 margin（padding 2px 4px）；.grade 徽章 inline、主題列改 flex（徽章＋名稱＋說明整列）；訊號卡標題 flex 對齊、sig-badge 改正常膠囊尺寸（.85rem、padding 3px 9px）；bar 圖例改 grid 兩欄整齊排列（長項自動換行不擠）；↑頂部鈕縮小（36px、.8rem、半透明）並避開底欄。
- 全站稽核守則：row/kpi/tag/h2/h3 長文字 overflow-wrap、table 橫捲、img/svg/canvas max-width 100%，防裁切/溢出（六分頁＋個股詳情共用）。
- 資產版本 20261222z5、SW cache v32。JS 語法全過；live 瀏覽器驗證待父層實開（子代理無瀏覽器）。

## 2026-12-22z6 殘留版面（頂部鈕／狀態列／換行）
- ↑頂部鈕：改左下 38px 半透明圓鈕（只顯示 ↑），且只在捲動 >1200px 後上滑（或到頁尾）時出現、下滑即隱藏，不再蓋右側圖例/文字。
- 策略/價值/觀察狀態列：row 與 pbar-state 可換行、min-width:0，狀態膠囊與金額 nowrap，不溢出。
- 圖例：word-break:keep-all 不拆中文詞（停利1/目標加 nowrap span）；grade 徽章固定 30px flex:none；金額 .mono/.amt nowrap（億不換行）；篩選 label 上下排、keep-all；score/sig-badge nowrap flex:none。
- 資產版本 20261222z6、SW cache v33。JS 語法全過（enhance＋index 內嵌 5 段＋sw）；live 瀏覽器驗證待父層實開（子代理無瀏覽器）。

## 2026-12-22z7 價格圖例整項不拆＋篩選標籤單行（殘留修正）
- 價格 bar 圖例：z5 改 grid 兩欄後，圖例項在欄內被拆行（區間數字斷開、追價後長項多行參差、閱讀順序不清）。改回 flex-wrap：每項（色點＋中文＋括弧區間）為一個 nowrap 整體，整項換到下一行、DOM 順序左→右上→下不變；價格區間另包 .nb nowrap span（停損下/停損–買入/買入區/追價區/追價後；停利1/目標原已 nowrap）。指數/溫度圖例同步 flex 整項（短項自然流排）。
- 篩選標籤單行：價值頁門檻（本益比上限/殖利率下限/淨值比上限）與篩選（篩選/產業別（多選）/排序/排序方向）標籤文字包 .vc-lab span，nowrap＋ellipsis 恰一行不拆字、不裁 select；產業多選面板列同 nowrap。
- 資產版本 20261222z7、SW cache v34。JS 語法全過（enhance＋index 內嵌 5 段＋sw）；live 瀏覽器驗證待父層實開（子代理無瀏覽器）。

## 2026-12-22z8 上櫃搜尋＋產業地圖總部/標籤擴充
- 使用者截圖：搜尋 3680（家登，上櫃）顯示「查無符合股票（上市收盤檔）」；策略卡仍舊刻度標籤＋圖例無區間（舊快取版面，z4 規則已統一，本輪移除載入佔位舊標籤並升版號破快取）。
- 上櫃涵蓋：快照新增 tpex（TPEx OpenAPI tpex_mainboard_daily_close_quotes，4 碼 875 檔，含 3680 家登 377.50）與 company（TWSE t187ap03_L＋TPEx mopsfin_t187ap03_O 公司基本資料住址解析縣市/區＋產業別，2,004 家、1,824 家已知縣市；公開來源、非抄 racolab 資料集）。前端 mergeTpex 合併進 M.list/M.stocks：全域搜尋/觀察股自動完成/個股頁涵蓋上櫃，搜尋列標示上櫃＋收盤日；法人/估值仍上市口徑並標示，族群潮汐彙總排除上櫃以維持回放口徑。價位 levels 上櫃改抓櫃買歷史 K 線。
- 產業地圖（參考 racolab tw50 功能面）：名單 100→120 家，補齊公司以總部縣市/區畫點（不再「總部未建檔/供應鏈資料不足」）；供應鏈標籤＝產業＋產業鏈通用標籤（上游→本業→下游，標示通用非公司揭露），手工 48 家具名供應商/客戶保留；反向搜尋客戶/供應商/標籤/縣市（如 NVIDIA）；點公司畫藍/橘箭頭（具名或通用上/下游）；縣市座標補齊全台 22 縣市。
- 資產版本 20261222z8、SW cache v35。JS 語法全過（enhance＋index 內嵌 5 段＋sw）；快照實抓驗證 3680 行情與總部（新北 Tucheng、半導體、上櫃）。live 瀏覽器驗證待父層實開（子代理無瀏覽器）。

## 2026-12-22z9 盤中即時（MIS）擴充＋3680 搜尋根因修正
- 使用者：連結即時資料不要只有收盤；live 驗證搜尋 3680 仍查無。
- 3680 根因：Worker KV 快取 snapshot 為舊形狀（9KB、無 tpex/company），前端 backendSnapshot 成功就不 fallback GitHub 檔，mergeTpex 無資料。修：Worker fetchData 快取形狀驗證（缺 tpex/company 就重抓 raw 並更新 KV）；前端 backendSnapshot 缺 tpex/company 時合併 repo data/snapshot.json。實測 Worker snapshot 回 142KB、tpex 875 檔含 3680。
- 盤中擴充：Worker /api/intraday 支援 otc:3680、tse:t00、otc:o00（plain 代號相容上市），上限 120 檔分批 40；成交價 z="-" 時以買賣中價/買價/賣價 fallback 並標 price_source，回 change/pct/market。已部署 Cloudflare（保留 KV RECORDS 綁定與 secret）。
- 前端輪詢：平日 08:30–13:45 每 45 秒抓觀察/持股＋價值候選前 40＋舊候選＋成交金額前 20＋個股詳情＋加權/櫃買指數（依上市/上櫃前綴），失敗退回收盤定版並標示；顯示盤中價/漲跌/時間於總覽指數 KPI 與結論、新鮮度列、價值列、觀察列、個股詳情，null price 全面 guard（isFinite(null) 陷阱）。
- 實測（2026-12-22 12:06 台北盤中）：2330 2152.5（買賣中價，-1.94%）、3680 家登 377.75（上櫃，+0.07%）、加權 38849.28（-1.70%）、櫃買 305.09。MIS 延遲數十秒至約 1 分鐘，非零延遲。
- 資產版本 20261222z9、SW cache v36。JS 語法全過。live 瀏覽器驗證待父層實開（子代理無瀏覽器）。

## 2026-12-22z10 盤中即時不顯示根因修正
- 根因三層：(1) MIS 未快取回應 22–42 秒（實測 3 檔 42s、單檔 22s，快取命中 1s），前端 timeout 只有 20 秒，每次輪詢都被 abort 並把後端標 offline，永遠拿不到盤中價；(2) enhance.js 的 intraday 事件監聽寫在 IIFE 外，valueState/renderValueRows 不在作用域，ReferenceError 被 try/catch 吞掉，價值列永不更新；(3) 搜尋結果只顯示收盤價、搜尋代號不在輪詢名單。
- 修：輪詢拆優先集（加權/櫃買指數＋觀察/持股＋搜尋代號＋個股詳情）與價值候選 bulk 集，依序抓、各自 render；timeout 60 秒；MIS 慢/失敗不再標後端 offline；poll 防重疊（busy/queued）；監聽移回 IIFE 內並強制 parityKey 重算總覽；搜尋結果顯示盤中價/漲跌/時間，缺價代號自動加入輪詢（只補缺，避免迴圈）；價值池就緒即觸發輪詢；總覽 KPI 標盤中時間。
- CORS 實測正常（Allow-Origin leharold.github.io），時段 08:30–13:45 每 45 秒。資產 20261222z10、SW v37。JS 語法全過；live 瀏覽器驗證待父層實開。

## 2026-12-22z11 盤中即時仍不顯示（決定性修正）
- 網路實測（模擬瀏覽器 Origin leharold.github.io）：Worker /api/health 200、CORS 正常、preflight 204；/api/intraday 回即時價（12:16 加權 38,697.69 vs 收盤 39,520.69、2330 2,145、3706 71.35），Node 模擬前端 fetch+apply 解析 got=4、總覽指數應顯示盤中價。Worker 端無問題，MIS 未快取回應 12–20 秒。
- 前端根因：(1) 盤中輪詢被 health probe 成功綁住，health 逾時/失敗就永遠只重試 health、不打 intraday；(2) apply() 先跑四個 render 才 dispatch intraday 事件，任一 render 拋錯就擋住總覽/價值即時更新；(3) backendPill hidden，使用者看不到連線狀態；(4) 舊的 localStorage apiBase 若指向錯誤主機，預設 Worker 永遠不用；(5) intradayCodes 拋錯會讓 __pollBusy 卡死。
- 修：開頁盤中立即輪詢（與 health 並行）、health 失敗仍直接輪詢 intraday、舊 apiBase 失敗自動退回預設 Worker；apply 先 dispatch、每個 render 獨立 try/catch；頁首 pill 明示「盤中 MIS HH:MM:SS 更新／連線中／重試中」，statusBar 與新鮮度列同步顯示盤中 MIS 檔數與時間；poll busy 保證重置。
- 資產 20261222z11、SW v38。JS 語法全過；live 瀏覽器驗證待父層實開（子代理無瀏覽器）。

## 2026-12-22z12 盤中即時仍失效：診斷 pill＋不依賴本機設定
- 實測：線上四檔與本地 z11 md5 一致（enhance 有載入、footer parity z11；「page-z11」非程式內標記）；Worker health/intraday/CORS/preflight 皆正常，盤中回加權/2330/3680 即時價；jsdom DOM 模擬（注入 fetch）開頁 5 秒 pill 顯示「盤中 MIS 更新」、5 檔優先集入帳、無 script error。乾淨環境可運作，真瀏覽器失效指向本機狀態：backendOptOut=1 或舊 apiBase 會讓 BACKEND.base 為空/錯誤、盤中永不輪詢；舊 apiToken 讓公開端點帶 Authorization 觸發 preflight；首次輪詢時 M 未載入只有優先 5 檔，價值池要等下一輪 45 秒。
- 修：(1) 靜態 HTML 常駐「即時診斷」pill（不靠 enhance 載入）：顯示版本、enhance ✓/✗、後端 host、盤中檔數、更新時間、最後狀態與錯誤，window error 也寫入——卡住時看得到卡在哪；(2) 公開端點（intraday/health/snapshot/sector-history/bootstrap）不帶 Authorization，且 base 為空/opt-out 時改用預設 Worker（opt-out 只停紀錄同步，不停公開盤中價）；(3) intraday 失敗且 base 非預設時自動改打預設 Worker 一次，失敗 15 秒重試；(4) loadMarket 完成後立即重輪詢，價值/觀察代號馬上進盤中；(5) enhance 載入即回報診斷 pill。
- 資產 20261222z12、SW v39。JS 語法全過；推送後以線上檔案＋DOM 模擬（含 opt-out 情境）驗證。

## 2026-12-22z13 盤中 bulk 44 檔卡 60 秒（0 套用）修正
- 診斷：fetching 44 檔卡滿 60 秒、0 applied——價值 bulk 集一次 44 檔打 MIS，整批等最慢/逾時，前端什麼都套用不了。
- 前端拆批：優先集先抓（上限 5 檔：加權/櫃買指數＋個股詳情/搜尋＋觀察/持股），其餘每 8 檔一批平行抓（最多 2 批同時，MIS 對 3+ 同時請求限流，實測 2 並發 44/44 套用），每批到就 apply＋render＋診斷 pill 顯示 applied 檔數與批次進度；單批失敗不擋其他批（下輪 45 秒補），全部失敗且無舊價才 15 秒重試；預設後端 fallback 補上 45 秒 timeout（原無 timeout 可永久卡住）；單批 timeout 60→45 秒。
- Worker 逐檔快取：每檔 Cache API（s-maxage=40）＋isolate 記憶體快取（40 秒新鮮、MIS 失敗時 5 分鐘內 stale 備援並標 stale）；miss 才打 MIS、每 8 檔平行 chunk、35 秒 abort；回應含 requested/cache_hits/stale_served/mis_chunks/mis_failed_chunks。重複輪詢與重疊名單多數命中快取，不再整批重打 MIS。
- 資產版本 20261222z13、SW cache v40。JS 語法全過（enhance＋index 內嵌＋sw＋worker）；live 驗證待父層實開（子代理無瀏覽器），Worker 以 API 實測 cache_hits。

## 2026-12-22z14 batch1 fetching 卡住（瀏覽器專屬）修正
- 症狀：batch1 5 檔在真瀏覽器 stuck fetching，curl 同端點快（約 8s）。指向瀏覽器端 fetch 卡在 SW/半開連線/快取，而非 Worker/MIS 本身。
- SW 明確排除 API：fetch handler 最前面 return /api/*、*.workers.dev、mis.twse.com.tw，先於任何快取邏輯（舊版僅以跨域 return，舊 SW 控制頁面時仍可能攔截）；cache v41 強制換版。
- apiFetch 硬逾時：Promise.race 逾時保證 reject（AbortController 被忽略也不卡死），錯誤訊息含 timeout 秒數＋host＋path；公開 GET 改 cache:no-store＋credentials:omit＋referrerPolicy:no-referrer（simple CORS request，不被 HTTP cache/cookie 狀態拖住）。
- 診斷 pill：fetching 顯示已等秒數（每秒更新）；失敗 pill 直接顯示錯誤文字（主路線＋備援兩段錯誤），不再只寫 fetching。
- 備援路線：主路線失敗/逾時（batch1 35s、其餘 40s；實測 bypass-cache MIS 可達 36s，逾時不可太短）改打 Worker /api/live（direct MIS、同 per-symbol cache、plain fetch＋cache-bust、35s 硬逾時）；Worker 新增 /api/live alias 並部署（保留 KV 綁定與 secret）。
- 資產版本 20261222z14、SW cache v41。JS 語法全過；live 瀏覽器驗證待父層實開（子代理無瀏覽器）。

## 2026-12-22z15 applied 0 despite fetch done：回應形狀診斷＋寬鬆解析
- 症狀：fetch 完成但 applied 0。實抓真實 Worker 回應 fixture（tse:t00,otc:o00,tse:2330,otc:3680,tse:2412）：形狀為 {items:[{symbol:"t00",price:38707.17(number)},…]}，舊解析本應套用 5/5——瀏覽器端拿到的形狀可能不同（快取舊 Worker/備援路線/價格字串或 null）。
- 修：apply 寬鬆解析 items/quotes/data/results/陣列、symbol/code/c、剝 tse:/otc:/tse_/.tw 前後綴、price/z/close/last、字串價去逗號轉數、null 過濾；診斷 pill 顯示 raw shape（resp keys、items 數、first 欄位/sym/price 值與型別、requested、mis_failed_chunks），下次 applied 0 直接看得到原因。
- 測試：真實 Worker fixture 解析 got=5（t00/o00/2330/3680/2412）；變體 tse:t00+字串價 got=2；null 價正確過濾。資產 20261222z15、SW v42。JS 語法全過；live 瀏覽器驗證待父層實開。

## 2026-12-22z16 即時套用全表面＋診斷 pill 移除＋收盤後最後成交
- live 事實（13:46–13:48）：applied 5、總覽指數套用 MIS 38,667.49（13:33），但觀察範例 2330/3706 仍 12/21 收盤（2,195/69.70）、診斷 pill 滿版 3 行、13:33 指數標「盤中」、家數 868/157 與成交 7,463 億（12/21）與今日指數混排無日期。
- 逐處 render 路徑稽核後補齊 intraday（原已套用：價值列/搜尋/詳情/持股；原未套用：總覽第三幕觀察列、訊號卡、策略列、舊候選列、管理區持股/觀察清單、地圖列/資訊、族群成分、提醒檢查、詳情預測價、price bar marker）：統一 intraOf/intraPct（pct 缺值以 prev_close 推）/intraTag（盤中「即時 HH:MM」、13:30 後「最後成交 HH:MM」）。觀察列改同步 render（原 async await levels 競態可留舊收盤價），levels 以 slot hydrate＋gen-guarded 重繪補齊；策略/成分/搜尋/詳情/提醒顯示代號以 subset 請求補抓（30 秒去重），apply 後重繪策略與靜態指數卡。
- 診斷 pill 移除：只留一行小 pill，盤中「即時 MIS HH:MM 更新」、收盤後「今日最後成交 HH:MM（MIS）」、連線中/失敗簡短狀態；host/applied 檔數/raw shape 全移除，版本只留頁尾。health 不再覆寫 pill。
- 收盤後標籤：指數 KPI/卡/結論改「最後成交 HH:MM」；家數與成交金額在結論、KPI、指數卡（enhance＋靜態）皆標資料日（12/21）；kicker 收盤後且快照為上一交易日改「收盤後速覽 · 上一交易日定版結論＋今日最後成交」。
- 開頁一次抓取：boot 不限時段 startIntradayPolling，loadMarket 後 bulk 代號補抓一次（__intraBulkDone），時段外完成後停輪詢（__intraOutsideDone），盤中維持 45 秒。apply 日期驗證：quote date 非今日不套用（週末/舊報價顯示收盤定版並標示），無 date 欄位舊形狀才接受。
- 實測 Worker（13:58）：2330 今日最後成交 2,145（13:30，昨收 2,195）、3706 72.30（昨收 69.70）、加權 38,667.49（13:33），date=20261222。MIS 延遲數十秒至約 1 分鐘，文案未宣稱零延遲。
- 資產版本 20261222z16、SW cache v43。JS 語法全過（enhance＋index 內嵌 5 段＋sw）；helper 單元模擬（盤中/收盤後/週末 pill 與標籤、日期過濾）通過。未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開手機寬度：觀察 2330/3706 應 2,145/72.30＋最後成交 13:30、pill 一行、家數/成交標 12/21、價值/策略/搜尋/詳情即時價）。
- 仍差：溫度/籌碼/族群彙總仍為收盤定版口徑（已標資料日，非即時重算）；提醒僅頁面開啟時檢查；空間版未同步 z12–z16 即時功能。

## 2026-12-22z17 上櫃個股歷史（3680 家登查無足夠歷史資料）修正
- 症狀（使用者截圖 14:24）：搜尋 3680 家登找得到、最後成交 378.50（+0.26%），但個股詳情顯示「查無足夠歷史資料（櫃買代理抓取失敗）」——上櫃歷史走 allorigins/codetabs 公開 CORS 代理打 TPEx tradingStock，瀏覽器端失敗。
- 實測：TPEx tradingStock 伺服器端可抓（3680 12/21 收 377.50），但 13 個月需 24–26 秒、單月曾 30 秒逾時、且落後一日；Yahoo 3680.TWO <1 秒回 263 根含今日（12/22 收 378.50），12/21 收盤與 TPEx 一致（377.50）。3680.TW 為 404（上櫃須 .TWO）。
- Worker 新增公開端點 `/api/history?code=&market=otc|tse|auto`（已部署，保留 KV RECORDS 綁定與 API_TOKEN secret；health 200、records 無 token 401 驗證）：上櫃 Yahoo .TWO 優先、TPEx tradingStock 備援；上市 TWSE STOCK_DAY 優先、Yahoo .TW 備援；auto 依序 .TWO→TWSE→TPEx→.TW；回 {source,count,bars[{date,vol(張),open,high,low,close}],attempts}，<20 根回 404；逐檔 Cache API＋記憶體快取 30 分鐘。線上實測 3680 otc：200、CORS 正確、Yahoo .TWO 263 根、末根 2026-12-22 收 378.50。
- 前端：已知上櫃（M.stocks market=上櫃）詳情直接打 Worker history（一請求），失敗才退公開代理；上市維持 TWSE 直抓、不足再 Worker auto→代理；enhance levelsFor 的 loadTpexHistory 同步改 Worker 優先，上櫃 price bar/紀律 levels 一併修好；失敗不再永久快取（可重試）；詳情顯示「歷史來源：來源 · N 根 · 至 日期」；錯誤文案改 TPEx／Yahoo。apiFetch 公開端點清單加入 history/live（不帶 Authorization）。
- 資產版本 20261222z17、SW cache v44。JS 語法全過（enhance＋index 內嵌 5 段＋sw＋worker）；Worker 本地 harness 實測 3680 otc/auto 263 根 0.8s、2330 tse 257 根。未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開手機寬度搜尋 3680 看 K 線/紀律/歷史來源標籤）。
- 仍差：上櫃歷史主來源為 Yahoo .TWO（非 TPEx 官方，UI 已標來源；Yahoo 歷史 OHLC 可能經股利/分割調整）；空間版同步待處理（其後端歷史路徑需同修）。
- 空間版同步（2026-12-22，原始碼已改、尚未 ship/probe）：server fetchHistory 已知上櫃（industry searchStocks/companies market=上櫃）改 Worker /api/history?market=otc 優先、TPEx 伺服器直抓備援；上市 TWSE 優先、不足 Worker tse；未知代號 TWSE→Worker auto→TPEx。getStock 回 histSource「來源 · N 根 · 至 日期」、名稱/產業/收盤補上櫃索引、<20 根不寫快取且舊無標籤快取強制重抓；levelsCached 帶 known 參數（候選池標 tse），觀察股 price bar 經 getStock levels＋detail close fallback。client 詳情顯示歷史來源、stock query 失敗不長快取（stockStaleTime）、頁尾來源補 Worker 說明；六分頁/偏好/觀察/主題/資金/風險未動。驗證：tsc client+server 全過；mock-ctx harness 直呼 getStock 3680＝家登/上櫃/263 根/末根 2026-12-22 收 378.50/histSource「Yahoo Finance .TWO · 263 根 · 至 2026-12-22」/levels 買入區 348–366.3 停損 337.56 目標 558；9999 失敗 0 根且未寫快取。未 builder probe 實開（子代理無 artifact.edit/probe 工具），需父層 ship 後實開 3680 確認 K 線/紀律/標籤，不宣稱公開版 parity。

## 2026-12-22z18 全面正確性修復（公開版 only，空間版未同步）
- 使用者指示「只要公開版」：本輪不做 Space 同步，僅公開版＋selfhost frontend 同步。
- P0 溫度符號：MI_INDEX 指數 pct 本已帶負號（-2.16），前端與排程腳本又乘 sign 把 -2.16 變 +2.16（+16 分）→ 總分 75 偏多/過熱。修 parse（pct 直接用、chg 取絕對值×sign）；12/22 情境重算 33 分偏空（計入 2/5，暫定）。溫度區間改不重疊標示（0–<25、25–<42、42–<58、58–<75、75–100），組成逐項標日期、缺項明示、敏感度（缺項補齊最多 ±N 分），結論加依據 chips 與背離警示。
- P0 法人日期混排：快照頂層 date＝執行日，內含 BFI82U 仍是前一交易日（12/21 +506 億）卻被標 12/22 並計入溫度。前端與排程腳本都改為 BFI82U/MI_MARGN 回應 date 必須＝判斷日才採用/計分，舊資料只標示「最新公布日、未計入」；法人明細（T86）標最新法人日，洞察/策略「今日估算/昨日→今日」改「法人最新日估算（股數×收盤價）/前一法人日→最新法人日」。
- P0 價值池 0：BWIBBU 判斷日 14:21 尚未公布（空檔）→ 改 fallback 前一交易日 BWIBBU 並全站標估值日期；2330 詳情不再「查無此代號」。價值漏斗（母體→成交門檻→有估值→通過門檻→排除→候選池）、空狀態分資料缺口/門檻無通過/篩選後 0（含僅買入區內說明）、產業清單空池時以估值母體產業呈現、重設全部（門檻+篩選+產業+排序）、儲存/套用我的門檻、候選列一鍵加入觀察。使用者偏好（買入區篩選、淺色、資金 50 萬/風險 1%、觀察 2330/3706）未重置。
- P0 族群鑽取死路：回放彙總日（12/21）≠判斷日（12/22）時舊版只給錯誤 sheet 且「回到最新一日」循環。改永遠顯示最新 T86 日成分股並標回放日/法人日/判斷日三日期，可依法人金額/漲跌幅/成交金額排序；新增近 20 日族群輪動熱力圖。
- P0 情境措辭：指數已在月線下改「續破未收復/收復月線」，在月線上才「收破/守住」。
- P0 代號驗證：持股/觀察/紀錄/提醒以 TWSE+TPEx 主檔驗證，9999 擋下並 inline 錯誤；搜尋 Enter 無效代號不再開詳情。
- P0 期貨舊資料：快照 TAIFEX 12/18 時舊版不直抓（12/21 已公布）。改非判斷日就直抓更新，失敗保留舊值並標「舊資料、未計入溫度」；新鮮度燈改同判斷日才算齊（資料 x/7 暫定），總覽新增資料健康面板（來源/日期/預計公布/是否計入）。
- P0 3680 標題：上櫃收盤檔 377.50（12/21）曾標資料日 12/22 且與 K 末根 378.50 不一致。標題改以最後成交/K 末根為準並標上櫃收盤檔落後一日；搜尋上櫃列同標。
- P1：頁首壓縮＋判斷依據一行可展開；國際盤摺疊；價格 bar 錨點日期/公式/目標依據（+8% 統一公式明示）揭露、距買入區上緣全站統一 (現價−上緣)/上緣；訊號分校準（金額/估值分級拉開分布）；觀察/持股損益總覽；搜尋 exact/prefix 優先、TSMC 等英文別名、最近/熱門、鍵盤上下/Enter/Esc、單一清除 ×、無結果建議；地圖預設框台灣、箭頭方向/具名實線 vs 通用虛線圖例、台達電等公司標籤修正（不再 PCB/被動）、點公司進詳情路徑明示；詳情週K 26/52/全部週 distinct、MA 口徑（週）、未完成週K註記、圖表文字摘要、部位 0 張改股數/零股/風險不足；設定 token 顯示切換＋說明、通知按鈕 toast 回饋、刪除 toast 縮短不擋操作；術語改 ? 圖示才可點（減少誤觸）。
- P2：資料健康面板、結論可追溯 chips、溫度敏感度、價值漏斗＋自訂門檻儲存、提醒觸發歷史、族群成分排序＋20 日熱力圖、回測透明揭露（樣本/勝率/回撤/成本皆缺口明示）、搜尋別名/最近/熱門/鍵盤、地圖台灣框/產業篩選/箭頭強弱、分享卡產製日期＋暫定浮水印、深色跟隨系統選項、巢狀按鈕改 div role=button＋鍵盤啟用、觸控 ≥44px、▲▼ 符號。
- 驗證：JS 語法全過（enhance＋index 內嵌 5 段＋sw）、排程腳本 py_compile；jsdom DOM harness 以 12/22 14:21 情境 fixture（指數 -2.16%、家數 453/522、BWIBBU/BFI/T86/融資未公布、期貨快照 12/18、3680 最後成交 378.50）29/29 通過：溫度 33 偏空暫定、情境續破/收復、價值漏斗與估值 fallback 12/21、搜尋 2330/TSMC 第一、9999 三處擋下、族群鑽取＋排序、3680 標題 378.50、週K 按鈕 distinct、偏好保留。未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開手機寬度確認頁首高度、摺疊、熱力圖、地圖框與結論）。
- 仍差/缺口：回測仍無完整逐筆歷史（已明示）；提醒僅頁面開啟時檢查；空間版依指示未同步 z18；跨資產/國際盤仍為排程快照（已標各列日期與晚於/落後判斷日警示）。
- 資產版本 20261222z18、SW cache v45。

## 2026-12-22z19 z18 殘留三項修正（公開版 only）
- 地圖初始框：Leaflet 預設 zoomSnap=1 把 fitBounds 向下取整到 z7，手機上台灣只佔約半寬、周圍大片海/大陸。改 zoomSnap 0.25/zoomDelta 0.5/minZoom 6.5，初始 fitBounds 全島 [[21.85,119.95],[25.35,122.05]] padding 4，且等容器有實際尺寸（分頁隱藏時 size=0 會重試）＋invalidateSize 後才 fit，只 fit 一次、不覆蓋使用者平移/縮放/選取。估算手機 390×500：z7.5、島高約 492px 滿框、寬約 270px。
- 潮汐泡泡點按鑽取：pan handler 對 .tide-scroll 做 setPointerCapture，click 被 retarget 到容器、document 的 [data-sector] handler 永遠收不到泡泡。改 pointerup 判定為 tap（moved≤7）時以 elementFromPoint 解析 circle.bub[data-sector] 直接 openSector，並 suppress 後續 click 防重複；拖曳/捏合/雙擊縮放不變。
- 搜尋結果右緣裁切：列左欄無 min-width:0，長 sub 把右側價格推出 .search-results（overflow auto）右緣。改 overflow-x hidden、列 box-sizing/width 100%、左欄 flex:1 min-width:0 且 sub 可斷行、右側價格 flex:none 靠右保留 padding。
- 3680 價格核對（14:50 實抓）：MIS 最後成交 378.50（13:30、昨收 377.50、+0.26%）、Yahoo .TWO 歷史末根 12/22 收 378.50、上櫃收盤檔快照 12/21 收 377.50 並標落後一日——三來源一致，先前標題 377.50 標 12/22 的不一致已由 z18 修正（標題以最後成交/K 末根為準）。
- 資產版本 20261222z19、SW cache v46。JS 語法全過（enhance＋index 內嵌 5 段＋sw）；未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開手機寬度：地圖全島滿框、點潮汐泡泡開成分股、搜尋 3680 右側價格完整）。

## 2026-12-22z20 術語去問號＋真實回測＋提醒補強（公開版 only）
- 使用者：「除了空間版都幫我完成，都有底線了不用還有問號」。術語移除 sup「?」圖示，改虛線底線本身可點/鍵盤啟用（role=button、aria-label、title），每頁首次出現規則不變。
- 策略回測真實化：策略頁「執行回測」抓今日策略榜前 10 檔 Worker /api/history 約 13 個月日K，規則＝收盤進買入區（前 60 日計算、無未來函數）進場，跌破停損/達停利1/持有 20 日出場，扣手續費各 0.1425%＋證交稅 0.3%；顯示樣本期間/筆數/勝率/平均/累積/最大回撤。限制明示：今日榜存活者偏差、法人歷史不足未含法人條件、未含滑價、逐筆複利近似。Node 實測 5 檔（2330/2317/2454/2308/2412，2025-12-01～2026-12-22）52 筆、勝率 40.4%、平均 -0.42%（負值照實呈現，不美化）。
- 提醒補強：已觸發提醒可「重新啟用」；分頁回到前景與 intraday 更新事件即檢查（原每分鐘＋開頁）；瀏覽器完全關閉仍無法推播（無 Web Push 訂閱後端，文案明示）。
- 資產 20261222z20、SW v47。JS 語法全過；未 live 瀏覽器驗證（需父層實開：術語無問號可點、策略頁執行回測、提醒重新啟用）。
- 仍差：Web Push（關閉瀏覽器推播）需 VAPID＋訂閱儲存＋排程檢查，免費 Worker cron 已滿，未做；法人條件回測需歷史 T86 逐日存檔，現僅近 6 日。

## 2026-12-22z21 回測卡死修復（公開版 only）
- 症狀：策略頁回測在瀏覽器 >4 分鐘無結果。根因：z20 循序抓 10 檔、每檔逾時 45 秒，最壞 450 秒且無進度；且 z20 區塊用了主 IIFE 作用域外的 F/SF/esc2/checkAlerts，算完渲染也會 ReferenceError。
- 修復：3 檔平行（CONC=3）、每檔 20 秒硬逾時（apiFetch Promise.race）、進度條＋「x/10 檔（成功/未納入）· 已等 N 秒 · 抓取中代號」每 0.5 秒更新、每完成一檔即顯示部分結果（勝率/平均/累積/回撤，標「部分結果」）、失敗逐檔列明代號與錯誤（逾時/HTTP/歷史不足）、取消按鈕（不再抓新檔，保留已完成部分）、完成顯示總耗時。最壞約 80 秒（20 秒×4 批）且全程可見進度。
- 實測：Worker /api/history 10 檔（2330 等預設榜）3 平行共 5.6 秒全 200（單檔 0.3–2.6 秒，30 分鐘快取）。
- 資產 20261222z21、SW v48；JS 語法全過（enhance＋index 內嵌＋sw）。未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開策略頁執行回測看進度/部分結果）。

## 2026-12-22z22 策略卡右緣裁切修正（公開版 only）
- 策略篩選榜列（button.row：左名稱/標籤/sub＋右金額 span＋全寬 pbar-slot）右欄無 flex 約束，caption「N 日法人估算金額」與金額在手機窄寬可推出卡片右 padding 被裁。修：#tab-chip 卡片 overflow-x hidden；列 box-sizing/width 100%/padding-right 6px；左欄 flex:1 min-width:0、name/sub overflow-wrap anywhere；右欄 flex:0 1 auto max-width 42%（≤480px 38%）、金額 block nowrap ellipsis、caption 可斷行；pbar-slot min/max-width 約束；洞察 sig/回測卡長文 overflow-wrap anywhere。
- 資產 20261222z22、SW v49。JS 語法全過；未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開手機寬度策略頁看右側金額/caption 完整）。

## 2026-12-22z23 策略卡 sub 行換行不裁切（公開版 only）
- 策略篩選榜列 sub 行（族群·價格·漲跌·異常）手機窄寬仍被裁：CSS 明示 white-space:normal/overflow:visible/text-overflow:clip/overflow-wrap:anywhere/word-break:break-word，name 同步可換行，左欄 min-width:0。
- 文案縮短：sub 移除與 tag 重複的即時標籤與「漲跌/封頂」字樣（例：半導體 · 2,145.00 -2.28% · 異常>99倍；無即時價保留「收盤」）；右欄 caption「N 日法人估算金額」縮為「N日法人估算」。兩處 renderScreenRows 同步。
- 資產 20261222z23、SW v50。JS 語法檢查與 live 驗證見本輪報告。


## 2026-12-22z24 卡片底部距離行裁切修正（公開版 only）
- 精確元素：priceBar() 底部 `span.pbar-state > span.pbar-dist`（策略/價值/觀察/總覽/詳情卡共用），與 z23 修的策略 `.sub` 行是不同元素。原文「距買入區上緣 +0.6%（正=高於上緣、負=低於上緣）· 距目標 +17.0% · 錨點 日期」為長 inline-block，跟在 nowrap 狀態 mark 後的 flex 列中，窄手機 flex item 無法縮到內容以下，右端被卡片 overflow-x:hidden 裁掉。
- 文案縮短為「距上緣 +0.6% · 距目標 +17.0%」（已高於目標時「距上緣 X% · 已高於目標 Y%」）；正負號意義與錨點日期保留在 bar 資訊 sheet 與 aria-label。
- CSS：.pbar-state flex-wrap、mark 可換行（flex 0 1 auto、white-space normal）、.pbar-dist flex 1 1 auto min-width 0 max-width 100% white-space normal overflow visible overflow-wrap anywhere；.pbar/.pbar-slot/.cand-main max-width 100% box-sizing。
- 資產 20261222z24、SW v51。JS 語法檢查與 live 驗證見本輪報告。

## 2026-12-22z25 主題熱度 A–D 徽章尺寸/對齊（公開版 only）
- 使用者截圖：紅色 A 徽章過大、字母靠左上、字母下虛線。使用者其後表示「有底線沒問題」，故虛線保留，只修尺寸/對齊。
- 根因：.score-tap{display:inline-block} 覆蓋 .grade 的 inline-grid place-items:center，字母不再置中。
- 修：徽章固定 28×28 小方框、inline-flex 置中、字級 .95rem；字母包 .grade-letter 保留 dotted underline；主題列改 grid（28px 徽章欄＋名稱/說明欄），說明對齊名稱欄、金額右欄不變。
- 資產 20261222z25、SW v52。JS 語法檢查與 live 驗證見本輪報告。

## 2026-12-22z26 人性化 UX：觀察切換＋新手提醒（公開版 only）
- 使用者：「再次點擊觀察按鈕取消觀察；整體有點不夠人性化，全部檢查調整；提醒設定希望新手看到通知就知道要掛多少買/賣，或有什麼新聞或狀態要特別注意」。
- 觀察按鈕全站切換：價值候選、個股詳情、產業地圖、觀察股列、總覽大戶 Top5 批次，統一 ☆ 加入觀察 ↔ ★ 觀察中 · 再點取消（aria-pressed、title、toast 附復原）；取消後各處狀態同步。觀察股列新增取消/提醒按鈕與「新手掛單參考」。
- 新手掛單參考（觀察列＋個股詳情＋提醒預覽共用 planHtml）：掛買價（買入區、tick 取整、追價時明示不要追等拉回）、掛賣停利1/目標、停損跌破賣，並列要注意的狀態（大漲大跌、法人連買/連賣、進出買入區、破停損、到停利、本益比偏高），標明依紀律價位非投資建議。無新聞資料源，不造假新聞；狀態提醒以法人/價位狀態變化為準並明示。
- 提醒設定改新手流程：輸入代號即預覽現價＋建議掛買/掛賣/停損＋注意事項，一鍵預設（進買入區提醒掛買／跌破停損提醒賣／漲到停利提醒賣／狀態變化），自訂到價保留；重複提醒擋下；清單白話顯示條件、現價距離、等待中/已提醒過、再提醒一次。
- 通知內容人性化：標題點明事件（進買入區/跌破停損/到停利/狀態變化），內文直接給掛買/掛賣/停損價與注意事項。狀態提醒持續監看（連買↔連賣、進出買入區、破停損、到停利變化才通知，首次只建基準不誤報）。
- 全分頁檢查調整：搜尋 placeholder 白話範例、價值頁說明改切換/提醒用法、總覽行動清單改先看建議掛單價、觀察頁空狀態教學、按鈕 ≥44px 與 focus-visible、手機掛單三欄改單欄不裁切。
- 資產 20261222z26、SW v53。JS 語法全過（enhance＋index 內嵌 5 段＋sw）；未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開手機寬度：價值/詳情/地圖/觀察 ★ 再點取消、提醒預覽與一鍵預設、通知文案）。
- 仍差：無新聞資料源（狀態提醒不含新聞，已明示）；提醒僅頁面開啟/背景分頁檢查，瀏覽器完全關閉不推播；空間版依指示未同步。

## 2026-12-22z27 星號點擊誤觸卡片跳轉修正（公開版 only）
- 根因：hash 深連結 capture handler（enhance.js）排除清單漏了 `[data-add-watch]`/`[data-remind]`，且它比星號 handler 先註冊，點 ☆/★/🔔 時先把 hash 改成 `#/stock/<代號>`（卡片導航），星號的 stopPropagation 來不及擋。
- 修：hash handler 排除 data-add-watch/data-remind/batchWatch/mapAddWatch/addWatchBtn；星號/提醒 handler 加 stopImmediatePropagation；index.html 開股 handler 同步排除星號/提醒/比較；批次/地圖星號 onclick 加 preventDefault+stopPropagation。
- 資產 20261222z27、SW v54。

## 2026-12-22z28 每股提醒群組＋浮動區間＋新手自動提醒（公開版 only）
- 使用者：「各股為一個群組，可於群組內設定、編輯多個通知觸發時機；當要設定通知時再顯示新手掛單參考；各股的買入區追價區各區應該是浮動的，希望新手通知開啟後自動依實際狀況給予提醒」。
- 群組 UI：提醒改每股一組（代號+名稱+現價+目前狀態+啟用數），可展開/收合；群組內多個觸發時機（新手自動/進買入區/進追價區/跌出買入區下緣/跌破停損/到停利1/到目標/狀態變化/自訂固定價漲至跌至），每個可編輯（類型/自訂價/每次進出或只一次/啟用）、啟用停用、再提醒一次、刪除；群組可一鍵新手自動、＋觸發時機、刪除群組。舊 tw-alerts-v1 自動遷移（補 id/enabled/repeat），不遺失既有提醒。
- 掛單參考只在設定時顯示：移除觀察列與個股詳情常駐 planHtml，改顯示提醒數摘要；輸入代號/點 🔔 設定時才在預覽顯示新手掛單參考與一鍵加入觸發。
- 浮動區間：買入區/追價區/停損/停利不再凍結建立時價格。levelsFor 快取近月日K bars，floatLevels 每次以最新價作今日 bar 重算 levels()（MA20/20日低/60日高錨定，漲時區間上移、跌時不追價下移）；價格 bar、觀察列、提醒檢查、通知文案、群組目前區間都用浮動值並標明。無 bars 時用儲存錨點並標日期，不造假位移。停損/停利觸發改浮動門檻（舊提醒的凍結 price 不再作門檻）；只有使用者自訂固定價是固定。
- 新手自動提醒：開啟後依實際狀況自動通知——已在可行動狀態（買入區/追價區/破停損/到停利/低於買入區）立即通知一次，之後狀態/法人連買連賣變化才通知，文案直接給掛買/掛賣/停損與目前浮動區間。repeat 觸發離開條件後自動 re-arm，再進區間再提醒。
- 資產 20261222z28、SW v55。JS 語法全過（enhance＋index 內嵌 5 段＋sw）；Node 抽函數實測 floatLevels 隨現價浮動、zoneState/autoMsg、舊提醒遷移。未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開手機寬度：群組展開/編輯/新增觸發、設定時才出現掛單參考、觀察列無常駐掛單、頁尾 z28）。
- 仍差：提醒僅頁面開啟/背景分頁檢查，瀏覽器完全關閉不推播（無 Web Push 後端）；無新聞資料源，自動提醒以價位區間+法人狀態為準；空間版依指示未同步。
- 按鈕縮小：觀察（☆/★）、提醒（🔔）、比較（＋/✓）全站改 38×38 最小圖示按鈕（價值/觀察/詳情/地圖），文字改放 title/aria-label，省版面；批次觀察縮為 ☆/★ Top 5。


## 2026-12-22z29 移除後端串聯設定、內建預設 Worker（公開版 only）
- 使用者：「可以直接把後端、前端整合在一起嗎，好讓大家開啟就可以使用不用再額外設定後端」「那其實也不用有後端串聯那一個功能頁面」。
- 移除設定頁「後端串聯」整區（API base URL／API Token 表單、儲存測試、清除設定、後端狀態）與「免費後端／排程方案比較」區；總覽入口改「設定 · 安裝 App」。設定頁只剩安裝與通知、資料與公式。
- 前端內建預設 Worker（taiwan-stock-decision-api.trihpii11.workers.dev）自動供即時行情／快照／板塊歷史／歷史 K 線，開啟即用；不再讀 localStorage apiBase/apiToken/backendOptOut、不再接受 ?api= 參數、公開端點不帶 Authorization。舊裝置殘留的 apiBase/apiToken 設定不再被讀取（不主動刪除使用者 localStorage 其他資料）。
- 決策紀錄改只存本機 localStorage（移除後端紀錄同步與 Token 依賴）；持股／觀察／偏好同樣只存本機，匯出 JSON 備份不變。隱私文案明示查詢只送股票代號。
- 通知維持本機通知（移除 Web Push 訂閱流程與相關文案）；瀏覽器完全關閉仍不推播，已明示。
- 一併上線 z28 附帶修正：刪提醒群組/單一觸發後設定面板預覽同步重繪，不殘留舊觸發數文案。
- 資產 20261222z29、SW v56。JS 語法全過（enhance＋index 內嵌 5 段＋sw）；未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開手機寬度：設定頁無後端串聯區、入口文案、即時價仍套用、頁尾 z29）。
- 仍差：紀錄不再跨裝置同步（只存本機，靠匯出/匯入搬移）；關閉瀏覽器推播未做；空間版依指示未同步。

## 2026-12-22z30 個股詳情 IndexedDB 快取＋增量補抓（公開版 only）
- 使用者：「目前無法看個股詳細資訊，請將查詢過的個股資訊記錄到資料庫內，下一次就不用再重新抓取只要補充新的資訊上去就好不用從頭開始抓」。
- 根因方向：上市詳情舊路徑由瀏覽器平行打 13 個 TWSE STOCK_DAY 月份請求，易被限流/卡住；改 Worker /api/history 一請求優先（上市 TWSE STOCK_DAY／上櫃 Yahoo .TWO，Worker 端快取 30 分鐘），瀏覽器直抓僅作備援。
- 本機資料庫：IndexedDB `tw-stock-cache` / store `history`（key=代號，存 bars≤320 根、source、lastDate、updatedAt）。首次查詢全量抓取後寫入；下次開啟先以快取立即渲染（標「本機快取（IndexedDB）· N 根 · 至日期 · 背景補新資料中」），背景只抓 lastDate 之後的新 bars（Worker 新增 `since=YYYY-MM-DD` 參數，只回增量），合併去重後寫回 IndexedDB；詳情開著時自動重繪為「本機快取＋增量補抓」。增量失敗不影響快取顯示。
- Worker 已部署 since 支援（保留 KV RECORDS 綁定與 API_TOKEN secret）：實測 `history?code=2330&market=tse&since=2026-12-20` 回 2 根（12/21、12/22）、total 257、last_date 2026-12-22；health 200、records 無 token 401。
- 資產 20261222z30、SW v57。JS 語法全過（enhance＋index 內嵌 5 段＋sw＋worker）。未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開手機寬度：首次開 2330/3680 詳情、重開看快取標籤與增量、頁尾 z30）。
- 仍差：快取在各裝置本機 IndexedDB，不跨裝置；清除網站資料會清掉快取（下次重新全量抓）；空間版依指示未同步。

## 2026-12-22z31 快取容量上限（免費額度保護，公開版 only）
- 使用者關心資料庫大小/免費額度。歷史快取只存查詢過的個股，改精簡陣列格式 [yyyymmdd,open,high,low,close,vol]（約 38B/根，原物件約 85B），每股上限 260 根（約 9KB/股），最多保留 60 檔（LRU 淘汰最久未用），90 天未用自動刪除。最壞情況約 0.6MB，存在使用者瀏覽器 IndexedDB（配額通常數百 MB、免費）；Worker KV 完全不用於歷史快取，無雲端額度消耗。舊格式快取可讀（自動相容）。
- 資產 20261222z31、SW v58。JS 語法全過；Node 實測 compact/expand roundtrip 與容量。未 live 瀏覽器驗證（需父層實開）。

## 2026-12-22z32 頁尾版號＋詳情卡住逾時保護（公開版 only）
- 查證：GitHub main head 已是 z31（50fe268）、Pages 線上 index/enhance/sw md5 與本地一致且含 z31，部署未缺檔；「live 仍 z29」是 enhance.js 頁尾版號寫死 z29 未隨版更新，誤導判斷。本輪頁尾改 z32。
- 詳情卡住保護：IndexedDB open/get 加 1.5 秒逾時與 onblocked（快取被其他分頁/瀏覽器狀態卡住時不再擋詳情，改直接抓 Worker）；fetchJSON 改硬逾時 race（abort 被忽略也必定 settle，備援路徑不再無限轉圈）；Worker history 逾時 45 秒降 15 秒。
- 資產 20261222z32、SW v59。JS 語法全過（enhance＋index 內嵌＋sw）；Worker history 2330/3680 實測快速回應。未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開手機寬度確認頁尾 z32 與詳情開啟）。

## 2026-12-22z33 個股詳情無限迴圈修正（公開版 only）
- 根因（jsdom 重現確認）：enhance.js 詳情 MutationObserver（#sheetBox childList/subtree）每次觸發都先呼叫 syncWatchButtons()，其無條件 `textContent=` 即使同值也替換文字節點、產生 childList mutation，觀察者被自己再次觸發，形成微任務無限迴圈；詳情一渲染（#addWatchBtn 出現）主執行緒即凍結、頁面無回應/分頁消失。與歷史抓取無關，故 z30–z32 逾時保護未解決。
- 修：syncWatchButtons 改冪等（值未變不寫 DOM）；詳情觀察者在寫 DOM 前先以 dataset.enh 守衛跳出；forecast 觀察者 try/finally 釋放 detailBusy。
- 驗證：jsdom 修前觀察者 >50 次不停、修後 2 次終止且 ☆/🔔 正常；JS 語法全過（enhance＋index 內嵌＋sw）。資產 20261222z33、SW v60。未 live 瀏覽器驗證（子代理無瀏覽器，需父層實開手機寬度確認詳情開啟不卡、頁尾 z33）。

## 2026-12-22z34 全站 QA 報告 P0+P1 修復（公開版 only）
- **P0-1 持股損益與加入持股成本**：`renderPortfolio()`（index.html）與 `renderWatchParity()`（enhance.js）改僅以「已填成本>0 且有現價」計算未實現損益與報酬率，未填成本標的獨立標註「另有 X 檔未填成本未計入損益」並提供一鍵跳轉補填；持股列新增「補填成本／改成本」行內輸入。個股詳情「加入持股」改先展開股數＋買進成本（預設帶入目前參考價）確認表單。
- **P0-2 今日結論分享圖卡重構**：改由結構化即時欄位繪製（標題＋產製時間獨立換行、右上角「暫定」膠囊徽章不壓字、結論卡、2×2 KPI 格含盤後籌碼對齊、動態畫布高度移除底部大片留白）。
- **P0-3 策略回測過期保護**：`renderScreen` 派發 `strategyChange` 事件；切換策略榜或期間即取消進行中回測、清空舊結果並顯示醒目切換提醒，按鈕同步顯示目前策略與期間。
- **P0-4 CORS 與 `icon-192.png` 404**：`manifest.webmanifest`、`index.html` apple-touch-icon 與通知圖示全面改用既有 `icons/icon.svg`（遵守不推 PNG 規則）。`taifexFetch` 與 `loadExtras`（TDCC／Yahoo fallback）不再直打無 CORS 標頭來源，統一走 CORS 代理／快照；localhost 跳過 Worker snapshot/sector-history 直接讀本機 `data/*.json` 以免開發時 CORS 報錯。
- **P1-1 手機頁首瘦身＋sticky 關閉列＋部位試算＋觸控熱區**：≤640px 預設收合搜尋框改放大鏡切換、捲動自動收合狀態列、隱藏冗餘時段 pill；`openStock`/`openSector`/`openCompare` 改 `sticky top:0` 標題列（詳情含即時價與固定關閉鈕）；`部位試算` 自然換行不截斷；`.icon-btn` 與分數膠囊熱區補齊 ≥40px。
- **P1-2 負數連買／Escape／溢位／巢狀按鈕**：新增 `streakLabel()` 修正「法人連買 -1 日」為「法人賣超 1 日」；統一 `Escape` 依層級關閉 barInfo/名詞/詳情/比較/成分股/搜尋下拉/多選面板；`市場溫度怎麼算` 公式換行防水平捲軸；清除價值候選、策略榜、族群廣度、訊號卡、主題列殘留巢狀 `<button>`／`role="button"`，保留鍵盤 Enter/Space 操作。
- **P1-3 搜尋分區排序與 ETF 標記**：新增 `isEtfCode()`，ETF（如 `0050`）`sectorOf` 回傳「ETF」不再「未分類」（並排除於 `sectorAgg` 族群潮汐彙總）；全域搜尋分「個股」與「ETF」分區並依市值／成交額排序，搜「半導體」`2330 台積電` 排前段。
- **P1-4 地圖點字選取／潮汐小泡泡／比較表固定左欄**：地圖 `.map-label` 開放點擊與滑鼠指標並綁定選取事件；潮汐泡泡取消前 16 大隱藏限制並收緊文字 fitW/字級下限；熱力圖新增左右滑動提示與固定左欄；並排比較表固定左欄、非數值列取消 `mono`、桌面 ≥900px 彈窗放寬容納 3 檔並排。
- **P1-5 資料新鮮度與語境判讀**：`loadMarket(targetDate)` 支援切換檢視上一交易日定版與回到最新交易日（附公布時程提示）；「本週錢去哪了」明示近 5 日累計並區隔 `^TWII` 截止日與今日單日漲跌；族群家數與淨額背離時自動加註權值龍頭影響短評。
- 資產版本 20261222z34、SW cache v61。驗證狀態：本機靜態檢查＋本機 HTTP（`127.0.0.1:8765`）桌面 `1015×954` 與手機 `390×844` 瀏覽器實測通過（未推 GitHub，待使用者確認）。
  - 實測收尾再修 4 點：`gloss()` 排除 `[role="button"]`/`.bar-tap`/`.score-tap`/`.pbar` 等避免術語底線嵌套、`stockRow` 改 `div[tabindex="0"]`（四分頁巢狀互動元素計數皆歸 `0`）；`#globalSearch` `Escape` 加 `e.preventDefault()` 防 `type="search"` 原生清空重開熱門選單（桌面/手機 `Escape` 皆可關閉）；`#compareBar` 降為 `z-index: 55` 不再蓋住並排比較彈窗。
  - 待線上 `github.io` 推播後複測：Worker API（`/api/health`、`/api/intraday`、`/api/history`、`/api/live`）因 CORS 僅允許 `https://leharold.github.io`，本機 `127.0.0.1` 實測如預期被擋，需 push 後於正式網址實測策略回測 10/10 檔與盤中即時零 CORS 報錯。

## 2026-12-22z35 快捷按鈕同行緊湊化＋P2 功能（公開版 only）
- **UI 移位與縮放**：觀察 `☆/★`、提醒 `🔔`、比較 `＋/✓` 統一改為緊鄰股票代號／名稱後方的同行內嵌圖示按鈕（`.stock-quick-actions`，高 24px、平時透明無框、與字級相近，不另佔第二行），涵蓋價值候選、觀察股、策略榜、個股詳情（置於 sticky 標題列 `.sheet-head-name` 內）、產業地圖資訊卡（`.map-info-head`）與全域搜尋下拉（搜尋列改 `div[tabindex="0"]` 防巢狀按鈕）；移除舊底部的 `.cand-actions`、`.watch-actions`、獨立 `.detail-quick-bar` 與 `#valueRows`/`#addWatchBtn` 舊 MutationObserver。
- **獨立模組 `p2.js`（避免 `enhance.js` 持續膨脹）**：
  - **F-1 互動式部位與停損計算機**：個股詳情可調總資金／1R%／預計進場價／停損價／目標價，即時試算股數（含零股）、R:R 與同族群曝險（>30% 警示），並支援一鍵帶入股數與成本加入持股。
  - **F-2 全站通用並排比較（2–3 檔）**：不再限於價值候選池，跨分頁（價值／觀察／策略／詳情／地圖／搜尋）皆可加入比較（含 ETF／上櫃，缺估值顯示 —）。
  - **F-3 策略回測深化**：並列「等權投資組合模擬（1/N 獨立複利）」、同期 `^TWII` 基準報酬／最大回撤與超額報酬，並附可展開個股明細表。
  - **F-4 決策紀錄自動復盤回填**：新增 `自動回填 T+5 / T+10 / T+20 表現`，自動計算各期報酬與是否於買入區內進場（對照區內 vs 區外勝率）。
  - **F-5 零股與已領現金股利還原成本**：持股表單與編輯列新增「已領股利（元）」，持股總覽與觀察股總覽同步顯示原始損益與含息還原損益。（事件風險徽章依確認暫不改排程腳本。）
  - **F-6 族群籌碼排除權值龍頭（Top 1）切換**：族群潮汐新增一鍵切換「全部個股 / 排除權值龍頭」，即時排除各族群最大權值股（僅即時 T86 適用）。
  - **F-7 歷史決策時光機**：總覽新增可展開時光機，選取近 20 交易日任一日回看 T 日指數/月線位置與買超前 3 族群，並與 T+1 實際走勢核對。
  - **F-8 多組命名選股配方**：升級單一門檻記憶為多組命名配方（新增／套用／刪除，自動遷移舊 `tw-value-preset`）。主動推播（LINE/Telegram/Webhook）因無推播伺服器與密鑰邊界維持開頁本機通知。
- 資產版本 `20261222z35`、SW cache `v62`（`SHELL` 補 `./p2.js`）。驗證狀態：本機靜態檢查＋本機 HTTP（`127.0.0.1:8766`）桌面 `1015×954` 與手機 `390×844` 瀏覽器實測全數通過（未推 GitHub，待使用者確認）。
  - 6 分頁（總覽/價值/觀察/策略/潮汐/地圖）巢狀互動元素計數皆為 `0`、0 個 404、0 個非 Worker JS 報錯；F-1～F-8 與代號下方快捷列實測皆正常。
  - 實測收尾再修 2 點：手機版 `.watch-summary` 改直向堆疊＋`.mono` 可換行（消除右緣裁切，`350px ≤ 352px`），`#holdingForm` 送出後立即重繪 `renderWatchParity()`。
  - 仍差／邊界：事件風險徽章（注意股／處置股／除權息預告）本輪暫未改排程腳本；關頁主動推播（LINE/Telegram/Webhook）無推播伺服器；Worker CORS 僅允許 `github.io`，push 後需在正式網址複測策略回測 10/10 檔實際結果與零 CORS 報錯。
  - 補充調整：右上 `#freshLight`（資料）改為可點擊 `<button>` 開啟「資料健康面板」彈窗（含完整度、溫度計入分項、10 項來源日期/預計公布/狀態與立即更新按鈕）；移除觀察股分頁「一鍵清除範例名單」按鈕；價值候選與觀察股右側價位資訊（`.cand-price`）改單行橫排並將觀察股 `.sub` 移出 `.cand-title` 與價值候選一致。
  - **產業地圖 v2（`map.js`，參考 `racolab.net/tw50`）**：導入免費開源 MapLibre GL JS v5＋OpenFreeMap 向量圖磚＋AWS/Mapzen Terrarium 3D 地形圖磚（無金鑰，離線/無 WebGL 自動退回原 Leaflet/SVG）；實作深/淺色戰情室雙欄佈局、4 大類毛玻璃篩選膠囊、選中節點金色脈衝光環與 Spotlight 聚光暗化、雙向推導供應鏈曲線弧線（上游青藍／下游橘紅）與光點流動動畫（尊重 `prefers-reduced-motion`）、`台灣全景 (H)` ↔ `看全球連線 (G)` 3D 地球儀投影切換、內嵌市值佔比橫條、三欄式「上游→中游→下游」產業鏈矩陣與鍵盤快捷鍵（`/`、`Esc`、`G`、`H`、`0–4`、`?`）。
  - **串接 `Sinotrade/shioaji-data` 供應鏈（`scripts/build_supply_chain.py` → `data/supply_chain.json`）**：精簡產出 2,038 家台股上市櫃上下游與子公司／合作關係（687.3 KB，`release=2026.12.22.0549`；以 `html.unescape` 清理 HTML 實體）；台積電 `2330` 升級為上游 109 / 下游 40 / 合作與子公司 22。`map.js` 自動載入並繪製青藍／橘紅／紫三色曲線與名單外台灣衛星節點，失敗時優雅退回手工 `CURATED` 清單。
