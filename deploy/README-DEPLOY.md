# 後端免費部署

## 推薦：Cloudflare Workers（免費、不睡覺）

架構：GitHub Actions 盤後產出 `data/snapshot.json` / `data/sector-history.json`；
Worker 提供 `/api/health`、`/api/snapshot`、`/api/sector-history`、`/api/bootstrap`、
`/api/intraday`（TWSE MIS 代理）、`/api/records`（Workers KV 持久化）；
Cron Trigger 在排程後預熱 KV 快取。免費額度（2026-12 查證）：10 萬請求/日、
5 個 Cron Trigger、KV 讀 10 萬/日寫 1,000/日，本專案用量遠低於上限。
限制：Web Push 未在 Workers 版啟用（前端自動退回本機通知）。

### 已部署（2026-12-21）
- Worker：https://taiwan-stock-decision-api.trihpii11.workers.dev
- KV namespace `taiwan-stock-decision-records` 已建立，id 已填入 wrangler.toml
- `API_TOKEN` secret 已設定（值不公開、不可讀回；要換成自己知道的：
  Cloudflare Dashboard → Workers → taiwan-stock-decision-api → Settings →
  Variables and Secrets → 編輯 API_TOKEN，或 `npx wrangler secret put API_TOKEN`）
- Cron 預熱未啟用：帳號免費上限 5 個已被其他 Worker 用滿；快取改請求時
  抓取＋KV TTL 900 秒，不影響功能。釋出名額後可照 wrangler.toml 補上。

### 重新部署（約 5 分鐘，不用信用卡）
1. 註冊/登入 Cloudflare（免費方案即可）。
2. 本機或請 Muse 代跑（需你授權登入）：
   ```bash
   cd deploy/cloudflare
   npx wrangler login
   npx wrangler kv namespace create RECORDS   # 把回傳 id 貼進 wrangler.toml
   npx wrangler secret put API_TOKEN          # 自訂一組密碼，保護寫入 API
   npx wrangler deploy
   ```
3. 部署完成會得到 `https://taiwan-stock-decision-api.<你的子網域>.workers.dev`，
   到公開版「後端串聯」填入此網址＋API_TOKEN，按「儲存並測試連線」。

## 備選：Render 免費 Web Service（原 Python 後端）
repo 根目錄 `render.yaml` 已備好 Blueprint，Render 連接此 repo 即可部署
`deploy/render/` 的 Docker 版。缺點：閒置 15 分鐘睡覺、喚醒約 1 分鐘；
免費方案檔案系統不持久，SQLite 紀錄會在重啟後遺失（快照資料由 GitHub
Actions 供應、不受影響）。因此只建議當備援，主力用 Workers。

## 其他評估過的免費選項
- Railway：免費額度有限/試用性質，不適合作為長期免費後端。
- Deno Deploy / Supabase Edge：可行但需另寫一份，且排程/儲存整合不如 Workers。
- GitHub Actions：已在用，負責盤後資料產出，與 Workers 互補。
