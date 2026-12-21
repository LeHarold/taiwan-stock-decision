#!/usr/bin/env python3
"""Taiwan stock decision backend. Python stdlib only.

Run: python3 app/server.py   (or via Docker)
Env: PORT (8080), DATA_DIR (./data), CORS_ORIGINS (comma list, default
https://leharold.github.io), API_TOKEN (optional, protects write APIs),
SCHEDULE_ENABLED (1), INTRADAY_CACHE_SECONDS (45)
"""
import json, os, re, sqlite3, subprocess, sys, threading, time
import urllib.parse, urllib.request
from datetime import datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND = os.environ.get("FRONTEND_DIR", os.path.join(os.path.dirname(ROOT), "frontend"))
DATA = os.environ.get("DATA_DIR", os.path.join(ROOT, "data"))
PORT = int(os.environ.get("PORT", "8080"))
CORS = [o.strip() for o in os.environ.get(
    "CORS_ORIGINS", "https://leharold.github.io").split(",") if o.strip()]
TOKEN = os.environ.get("API_TOKEN", "")
CACHE_SEC = int(os.environ.get("INTRADAY_CACHE_SECONDS", "45"))
TZ = ZoneInfo("Asia/Taipei")
SCHEDULE = [(8, 30), (15, 10), (16, 40), (17, 5), (21, 10)]  # weekdays, Asia/Taipei
os.makedirs(DATA, exist_ok=True)

# ---------- storage ----------
def db():
    conn = sqlite3.connect(os.path.join(DATA, "app.db"))
    conn.row_factory = sqlite3.Row
    conn.execute("""CREATE TABLE IF NOT EXISTS records(
        id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT, symbol TEXT,
        name TEXT, action TEXT, price REAL, qty REAL, reason TEXT,
        temperature REAL, note TEXT)""")
    conn.execute("""CREATE TABLE IF NOT EXISTS push_subscriptions(
        endpoint TEXT PRIMARY KEY, subscription TEXT, created_at TEXT)""")
    return conn

def read_json_file(name):
    p = os.path.join(DATA, name)
    if not os.path.exists(p):
        return None
    with open(p, encoding="utf-8") as f:
        return json.load(f)

# ---------- scheduled updates ----------
def run_updates():
    env = dict(os.environ,
               SNAPSHOT_PATH=os.path.join(DATA, "snapshot.json"),
               SECTOR_HISTORY_PATH=os.path.join(DATA, "sector-history.json"),
               INDEX_HTML_PATH=os.path.join(FRONTEND, "index.html"))
    for script in ("update_snapshot.py", "sector_history.py"):
        try:
            r = subprocess.run([sys.executable,
                                os.path.join(ROOT, "app", "scripts", script)],
                               env=env, capture_output=True, text=True, timeout=1800)
            print(f"[schedule] {script}: {r.stdout.strip()[-300:]}", flush=True)
            if r.returncode:
                print(f"[schedule] {script} rc={r.returncode} {r.stderr[-300:]}", flush=True)
        except Exception as exc:
            print(f"[schedule] {script} failed: {exc}", flush=True)

def next_run(now):
    """Next weekday schedule time strictly after now (aware, Asia/Taipei)."""
    for add in range(8):
        day = now + timedelta(days=add)
        if day.weekday() >= 5:
            continue
        for h, m in SCHEDULE:
            cand = day.replace(hour=h, minute=m, second=0, microsecond=0)
            if cand > now:
                return cand
    return None

def scheduler():
    while True:
        now = datetime.now(TZ)
        nxt = next_run(now)
        wait = max(1, (nxt - now).total_seconds())
        print(f"[schedule] next run {nxt.isoformat()}", flush=True)
        time.sleep(wait)
        run_updates()

# ---------- intraday MIS proxy ----------
_cache = {}
def intraday(symbols):
    key = ",".join(sorted(symbols))
    hit = _cache.get(key)
    if hit and time.time() - hit[0] < CACHE_SEC:
        return hit[1], True
    ex = "|".join(f"tse_{s}.tw" for s in symbols)
    url = ("https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch="
           + urllib.parse.quote(ex) + f"&json=1&delay=0&_={int(time.time()*1000)}")
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (compatible; taiwan-stock-decision/1.0)",
        "Referer": "https://mis.twse.com.tw/stock/index.jsp"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        raw = json.loads(resp.read().decode("utf-8"))
    items = []
    for r in raw.get("msgArray") or []:
        def num(k):
            try: return float(str(r.get(k, "")).replace(",", ""))
            except ValueError: return None
        items.append({"symbol": r.get("c"), "name": r.get("n"),
                      "price": num("z"), "open": num("o"), "high": num("h"),
                      "low": num("l"), "prev_close": num("y"),
                      "volume_lots": num("v"), "time": r.get("t"),
                      "date": r.get("d")})
    out = {"source": "TWSE MIS (mis.twse.com.tw)",
           "note": "公開資訊約有數十秒至1分鐘延遲，非零延遲即時行情",
           "fetched_at": datetime.now(TZ).isoformat(timespec="seconds"),
           "cache_seconds": CACHE_SEC, "items": items}
    _cache[key] = (time.time(), out)
    return out, False

# ---------- HTTP ----------
class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        print(f"{self.address_string()} {fmt % args}", flush=True)

    def _cors(self):
        origin = self.headers.get("Origin", "")
        if origin in CORS or "*" in CORS:
            self.send_header("Access-Control-Allow-Origin", origin or "*")
            self.send_header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type,Authorization")

    def send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self._cors(); self.end_headers(); self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204); self._cors(); self.end_headers()

    def _auth_ok(self):
        return not TOKEN or self.headers.get("Authorization") == f"Bearer {TOKEN}"

    def _body(self):
        n = int(self.headers.get("Content-Length") or 0)
        return json.loads(self.rfile.read(n) or b"{}") if n else {}

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        q = urllib.parse.parse_qs(u.query)
        try:
            if u.path == "/api/health":
                snap = read_json_file("snapshot.json") or {}
                self.send_json({"ok": True, "time": datetime.now(TZ).isoformat(timespec="seconds"),
                                "snapshot_date": snap.get("date"),
                                "next_scheduled_run": next_run(datetime.now(TZ)).isoformat(),
                                "push": push_status()})
            elif u.path == "/api/snapshot":
                data = read_json_file("snapshot.json")
                self.send_json(data or {"error": "no snapshot yet"}, 200 if data else 404)
            elif u.path == "/api/sector-history":
                data = read_json_file("sector-history.json")
                self.send_json(data or {"error": "no sector history yet"}, 200 if data else 404)
            elif u.path == "/api/intraday":
                symbols = [s.strip() for s in (q.get("symbols", [""])[0]).split(",")
                           if re.fullmatch(r"[0-9A-Za-z]{4,6}", s.strip())][:50]
                if not symbols:
                    return self.send_json({"error": "symbols required, e.g. ?symbols=2330,2308"}, 400)
                data, cached = intraday(symbols)
                self.send_json({**data, "cached": cached})
            elif u.path == "/api/records":
                with db() as c:
                    rows = [dict(r) for r in c.execute(
                        "SELECT * FROM records ORDER BY id DESC LIMIT 500")]
                self.send_json({"records": rows})
            elif u.path == "/api/push/vapid-public-key":
                self.send_json({"publicKey": vapid_public_key(),
                                "enabled": push_status()["send_enabled"]})
            elif u.path == "/api/bootstrap":
                self.send_json({"snapshot": read_json_file("snapshot.json"),
                                "sector_history": read_json_file("sector-history.json")})
            elif u.path == "/" or re.fullmatch(r"/[\w./-]+", u.path):
                rel = "index.html" if u.path == "/" else u.path.lstrip("/")
                p = os.path.normpath(os.path.join(FRONTEND, rel))
                if not p.startswith(os.path.abspath(FRONTEND)) or not os.path.isfile(p):
                    return self.send_json({"error": "not found"}, 404)
                ctype = {"html":"text/html; charset=utf-8","js":"text/javascript","css":"text/css","json":"application/json","svg":"image/svg+xml","png":"image/png","webmanifest":"application/manifest+json"}.get(p.rsplit(".",1)[-1],"application/octet-stream")
                body = open(p, "rb").read()
                self.send_response(200); self.send_header("Content-Type", ctype)
                self.send_header("Cache-Control", "public, max-age=300")
                self._cors(); self.end_headers(); self.wfile.write(body)
            else:
                self.send_json({"error": "not found"}, 404)
        except Exception as exc:
            self.send_json({"error": str(exc)}, 502)

    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        if not self._auth_ok():
            return self.send_json({"error": "unauthorized"}, 401)
        try:
            body = self._body()
            if u.path == "/api/records":
                with db() as c:
                    cur = c.execute(
                        "INSERT INTO records(created_at,symbol,name,action,price,qty,reason,temperature,note)"
                        " VALUES(?,?,?,?,?,?,?,?,?)",
                        (body.get("created_at") or datetime.now(TZ).isoformat(timespec="seconds"),
                         body.get("symbol"), body.get("name"), body.get("action"),
                         body.get("price"), body.get("qty"), body.get("reason"),
                         body.get("temperature"), body.get("note")))
                    rid = cur.lastrowid
                self.send_json({"id": rid}, 201)
            elif u.path == "/api/push/subscribe":
                ep = body.get("endpoint")
                if not ep:
                    return self.send_json({"error": "endpoint required"}, 400)
                with db() as c:
                    c.execute("INSERT OR REPLACE INTO push_subscriptions VALUES(?,?,?)",
                              (ep, json.dumps(body), datetime.now(TZ).isoformat(timespec="seconds")))
                self.send_json({"ok": True, "send_enabled": push_status()["send_enabled"]}, 201)
            elif u.path == "/api/push/test":
                self.send_json(send_push(body.get("title", "台股每日決策"),
                                         body.get("body", "測試通知")))
            elif u.path == "/api/update-now":
                threading.Thread(target=run_updates, daemon=True).start()
                self.send_json({"ok": True, "note": "更新已在背景啟動"}, 202)
            else:
                self.send_json({"error": "not found"}, 404)
        except Exception as exc:
            self.send_json({"error": str(exc)}, 400)

    def do_DELETE(self):
        u = urllib.parse.urlparse(self.path)
        if not self._auth_ok():
            return self.send_json({"error": "unauthorized"}, 401)
        m = re.fullmatch(r"/api/records/(\d+)", u.path)
        if m:
            with db() as c:
                c.execute("DELETE FROM records WHERE id=?", (m.group(1),))
            return self.send_json({"ok": True})
        if u.path == "/api/push/subscribe":
            ep = urllib.parse.parse_qs(u.query).get("endpoint", [""])[0]
            with db() as c:
                c.execute("DELETE FROM push_subscriptions WHERE endpoint=?", (ep,))
            return self.send_json({"ok": True})
        self.send_json({"error": "not found"}, 404)

# ---------- Web Push (honest skeleton) ----------
def vapid_public_key():
    return os.environ.get("VAPID_PUBLIC_KEY", "")

def push_status():
    try:
        import pywebpush  # noqa
        lib = True
    except ImportError:
        lib = False
    with db() as c:
        n = c.execute("SELECT COUNT(*) FROM push_subscriptions").fetchone()[0]
    return {"subscriptions": n, "pywebpush_installed": lib,
            "vapid_configured": bool(vapid_public_key() and os.environ.get("VAPID_PRIVATE_KEY")),
            "send_enabled": bool(lib and vapid_public_key()
                                 and os.environ.get("VAPID_PRIVATE_KEY"))}

def send_push(title, body):
    """Real Web Push needs RFC8291 payload encryption + VAPID signing,
    which the stdlib cannot do. Install pywebpush (in requirements.txt,
    installed by the Dockerfile) and set VAPID keys to enable sending.
    Without them this reports honestly instead of pretending."""
    st = push_status()
    if not st["send_enabled"]:
        return {"sent": 0, "enabled": False, **st,
                "note": "未啟用：需安裝 pywebpush 並設定 VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY（見 README）"}
    from pywebpush import webpush, WebPushException
    sent = failed = 0
    with db() as c:
        subs = [json.loads(r[0]) for r in c.execute(
            "SELECT subscription FROM push_subscriptions")]
    for sub in subs:
        try:
            webpush(sub, json.dumps({"title": title, "body": body}, ensure_ascii=False),
                    vapid_private_key=os.environ["VAPID_PRIVATE_KEY"],
                    vapid_claims={"sub": os.environ.get("VAPID_SUBJECT", "mailto:admin@example.com")})
            sent += 1
        except WebPushException:
            failed += 1
    return {"sent": sent, "failed": failed, "enabled": True}

if __name__ == "__main__":
    db().close()
    if os.environ.get("SCHEDULE_ENABLED", "1") == "1":
        threading.Thread(target=scheduler, daemon=True).start()
    print(f"Serving on :{PORT}, data dir {DATA}", flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
