#!/usr/bin/env python3
"""Fetch TWSE post-close chip data into data/snapshot.json.

Also fetches TAIFEX foreign TX futures net OI + put/call OI ratio and an
international-market snapshot (S&P 500 / Nasdaq / SOX / VIX / US futures /
TSM ADR via Yahoo Finance's public chart endpoint) into the same file, so
the frontend does not depend on flaky public CORS proxies for TAIFEX.
TAIFEX/intl pieces carry their own dates; a failed piece is omitted
(honest gap in the UI), never faked.

Run by GitHub Actions on weekdays at 15:10 / 16:40 / 17:05 / 21:10
Asia/Taipei. Institutional (BFI82U) and margin (MI_MARGN) data publish
at different times, so each run merges whatever is valid for today into
the existing same-date snapshot and leaves the file untouched when
nothing new is available. The frontend only uses a snapshot whose date
matches its finalized trading day, and falls back to fetching TWSE
directly for any missing piece.

Usage:
    update_snapshot.py                      # fetch live data for today (Taipei)
    update_snapshot.py BFI.json MARGIN.json [YYYYMMDD]   # offline / test mode

Set SNAPSHOT_PATH to override the output path (used by tests).
"""

import json
import os
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

UA = "Mozilla/5.0 (compatible; taiwan-stock-decision/1.0)"
BASE = "https://www.twse.com.tw"
TAIFEX = "https://openapi.taifex.com.tw/v1"
INTL_SYMBOLS = [
    ("^GSPC", "S&P 500"), ("^IXIC", "Nasdaq"), ("^SOX", "費城半導體"),
    ("^VIX", "VIX 恐慌指數"), ("ES=F", "S&P 500 期貨"),
    ("NQ=F", "Nasdaq 期貨"), ("TSM", "台積電 ADR"),
]


def fetch_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def valid_foreign(data):
    if not isinstance(data, dict):
        return False
    return any("外資" in str(row[0]) for row in data.get("data") or [] if row)


def valid_margin(data):
    if not isinstance(data, dict):
        return False
    for table in data.get("tables") or []:
        for row in table.get("data") or []:
            if row and "融資金額" in str(row[0]):
                return True
    return False


def _num(v):
    try:
        return float(str(v).replace(",", "").replace("+", "").strip())
    except (TypeError, ValueError):
        return None


def fetch_taifex():
    """Foreign TX futures net open interest + put/call OI ratio.

    Real TAIFEX OpenAPI fields (verified 2026-12-21): ContractCode is
    "臺股期貨" (not "TX"), net OI is "OpenInterest(Net)", Item is
    "外資及陸資"; P/C ratio field is "PutCallOIRatio%" and rows come
    newest-first. Each piece is independent: one failing keeps the other.
    """
    out = {}
    try:
        rows = fetch_json(
            f"{TAIFEX}/MarketDataOfMajorInstitutionalTradersDetailsOfFuturesContractsBytheDate"
        )
        for r in rows or []:
            if str(r.get("ContractCode", "")).strip() in ("臺股期貨", "TX") \
                    and "外資" in str(r.get("Item", "")):
                net = _num(r.get("OpenInterest(Net)"))
                if net is not None:
                    out["fut"] = {"date": str(r.get("Date", "")), "net": net}
                break
    except Exception as exc:
        print(f"TAIFEX futures fetch failed: {exc}")
    try:
        rows = fetch_json(f"{TAIFEX}/PutCallRatio")
        rows = sorted(rows or [], key=lambda r: str(r.get("Date", "")))
        if rows:
            r = rows[-1]
            v = _num(r.get("PutCallOIRatio%"))
            if v is not None:
                out["pc"] = {"date": str(r.get("Date", "")), "value": v}
    except Exception as exc:
        print(f"TAIFEX put/call fetch failed: {exc}")
    return out or None


def fetch_market(date):
    """Canonical market summary (index/breadth/turnover) for snapshot date.

    Frontend treats snapshot market as overview source of truth and rejects
    direct TWSE responses whose date differs, preventing stale/mismatched
    overview values. Returns None on any failure (honest gap).
    """
    try:
        data = fetch_json(f"{BASE}/rwd/zh/afterTrading/MI_INDEX?date={date}&type=ALLBUT0999&response=json")
    except Exception as exc:
        print(f"MI_INDEX fetch failed: {exc}")
        return None
    resp_date = str(data.get("date") or "").replace("-", "").replace("/", "")
    if resp_date and resp_date != date:
        print(f"MI_INDEX date mismatch: {resp_date} != {date}; omitted")
        return None
    out = {"date": date, "source": "TWSE MI_INDEX 收盤定版"}
    for table in data.get("tables") or []:
        title = table.get("title") or ""
        rows = table.get("data") or []
        if "價格指數(臺灣證券交易所)" in title:
            for r in rows:
                if r and r[0] == "發行量加權股價指數":
                    sign = -1 if "-" in str(r[2]) else 1
                    out["index"] = {"value": _num(r[1]),
                                    "chg": sign * (_num(r[3]) or 0),
                                    "pct": sign * (_num(r[4]) or 0)}
        elif "漲跌證券數合計" in title:
            breadth = {}
            for r in rows:
                v = _num(str(r[2]).split("(")[0]) if len(r) > 2 else None
                if "上漲" in str(r[0]): breadth["up"] = v
                elif "下跌" in str(r[0]): breadth["down"] = v
                elif "持平" in str(r[0]): breadth["flat"] = v
            if breadth: out["breadth"] = breadth
        elif "大盤統計資訊" in title:
            for r in rows:
                if r and "成交金額" in str(r[0]):
                    v = _num(r[1])
                    if v: out["turnover"] = v
    return out if "index" in out else None


def fetch_intl():
    """International snapshot from Yahoo Finance public chart data.

    Price/pct come from meta regularMarket fields (verified against
    last-two-closes for indices/TSM; futures need meta). Display-only
    reference in the UI; not part of the market-temperature score.
    """
    items = []
    for symbol, name in INTL_SYMBOLS:
        try:
            url = ("https://query1.finance.yahoo.com/v8/finance/chart/"
                   + urllib.parse.quote(symbol) + "?range=5d&interval=1d")
            data = fetch_json(url)
            result = data["chart"]["result"][0]
            closes = [c for c in result["indicators"]["quote"][0]["close"]
                      if c is not None]
            stamps = result.get("timestamp") or []
            if len(closes) < 2:
                continue
            # Meta price/change are authoritative intraday (futures daily
            # bars gap over the weekend and would overstate the move);
            # fall back to last-two-closes when meta is absent.
            meta = result.get("meta") or {}
            price = meta.get("regularMarketPrice") or closes[-1]
            pct = meta.get("regularMarketChangePercent")
            if pct is None:
                prev = closes[-2]
                pct = (price - prev) / prev * 100 if prev else 0
            when = ""
            if stamps:
                when = datetime.fromtimestamp(
                    stamps[-1], timezone.utc).strftime("%Y-%m-%d")
            items.append({
                "symbol": symbol, "name": name,
                "price": round(price, 2),
                "pct": round(pct, 2),
                "time": when,
            })
        except Exception as exc:
            print(f"Intl fetch failed for {symbol}: {exc}")
    if not items:
        return None
    return {"fetched_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "items": items}


def main(argv):
    out_path = os.environ.get(
        "SNAPSHOT_PATH",
        os.path.join(os.path.dirname(__file__), "..", "data", "snapshot.json"),
    )
    out_path = os.path.normpath(out_path)

    taifex = intl = market = None
    if len(argv) >= 3:
        with open(argv[1], encoding="utf-8") as f:
            bfi = json.load(f)
        with open(argv[2], encoding="utf-8") as f:
            margin = json.load(f)
        date = argv[3] if len(argv) >= 4 else datetime.now(ZoneInfo("Asia/Taipei")).strftime("%Y%m%d")
    else:
        date = datetime.now(ZoneInfo("Asia/Taipei")).strftime("%Y%m%d")
        bfi = margin = None
        taifex = fetch_taifex()
        intl = fetch_intl()
        market = fetch_market(date)
        try:
            bfi = fetch_json(f"{BASE}/rwd/zh/fund/BFI82U?date={date}&type=day&response=json")
        except Exception as exc:  # keep going: margin may still be available
            print(f"BFI82U fetch failed: {exc}")
        try:
            margin = fetch_json(
                f"{BASE}/rwd/zh/marginTrading/MI_MARGN?date={date}&selectType=ALL&response=json"
            )
        except Exception as exc:
            print(f"MI_MARGN fetch failed: {exc}")

    existing = {}
    if os.path.exists(out_path):
        try:
            with open(out_path, encoding="utf-8") as f:
                existing = json.load(f)
        except (OSError, ValueError):
            existing = {}
    if existing.get("date") != date:
        existing = {}

    snapshot = {"date": date}
    if valid_foreign(bfi):
        snapshot["bfi82u"] = bfi
    elif "bfi82u" in existing:
        snapshot["bfi82u"] = existing["bfi82u"]
    if valid_margin(margin):
        snapshot["mi_margn"] = margin
    elif "mi_margn" in existing:
        snapshot["mi_margn"] = existing["mi_margn"]

    # TAIFEX / intl carry their own dates and update on every run, even
    # before BFI82U/margin publish; keep the previous piece if this run
    # could not fetch it.
    if taifex:
        snapshot["taifex"] = taifex
    elif "taifex" in existing:
        snapshot["taifex"] = existing["taifex"]
    if intl:
        snapshot["intl"] = intl
    elif "intl" in existing:
        snapshot["intl"] = existing["intl"]
    if market:
        # preserve same-date temperature/foreign/margin annotations
        prev = existing.get("market") or {}
        for k in ("temperature", "foreign_net", "margin_chg"):
            if k in prev and k not in market:
                market[k] = prev[k]
        snapshot["market"] = market
    elif "market" in existing:
        snapshot["market"] = existing["market"]

    if not any(k in snapshot for k in ("bfi82u", "mi_margn", "taifex", "intl", "market")):
        print(f"No valid chip data for {date} yet; snapshot left unchanged.")
        return 0

    comparable = {k: v for k, v in existing.items() if k != "fetched_at"}
    if comparable == snapshot:
        print(f"Snapshot for {date} already up to date; no change.")
        return 0

    snapshot["fetched_at"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(snapshot, f, ensure_ascii=False)
        f.write("\n")
    pieces = [k for k in ("bfi82u", "mi_margn", "taifex", "intl", "market") if k in snapshot]
    print(f"Wrote {out_path} for {date}: {', '.join(pieces)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
