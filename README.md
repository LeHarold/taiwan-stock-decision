# 台股每日決策（公開版）

市場溫度、持股調節、觀察股、價值候選評分、個股技術線圖（買入區/停損/目標價，手指滑動十字線查價）、盤後籌碼日報與板塊資金四象限泡泡圖（近 20 日回放）。

- 線上版：https://leharold.github.io/taiwan-stock-decision/
- 資料來源：臺灣證券交易所、櫃買中心、期交所公開資料。三大法人與融資由 GitHub Actions 平日 15:10 / 16:40 / 17:05 / 21:10（Asia/Taipei）排程抓取寫入 `data/snapshot.json`，前端優先讀同日期快照、缺漏時瀏覽器直抓補齊；板塊回放讀排程回補/追加的 `data/sector-history.json`（`scripts/sector_history.py` 抓 MI_INDEX＋T86 以與前端相同公式彙總，保留 25 個交易日，缺口日如實標示）；其餘資料瀏覽器直抓。
- 可安裝為 PWA（`manifest.webmanifest`＋`sw.js`＋`icons/`，相對路徑配合 Pages 子路徑）：離線可開 app shell，行情與資料請求 network-first 不快取舊資料。通知為本機通知（使用者主動開啟後，盤後快照更新或持股觸及買入區/停損/目標時觸發）；純靜態站無推播伺服器，瀏覽器關閉後不會推播。
- 持股/觀察股/設定只存各裝置瀏覽器 localStorage，不上傳；可匯出/匯入 JSON 備份。
- 本站為教育與研究用途，非投資建議。
