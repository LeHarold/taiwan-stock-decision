#!/usr/bin/env python3
"""Backfill / append daily sector aggregates into data/sector-history.json.

Powers the 20-day replay of the sector quadrant bubble chart. For each
trading day this fetches TWSE MI_INDEX (close / change / traded amount)
plus T86 (foreign + investment-trust net shares per stock) and aggregates
stocks into sectors with exactly the same formula as the frontend
``sectorAgg()`` in index.html (same IND_RAW industry table, read from
index.html so there is a single source of truth):

    amt    = sum((foreign_shares + trust_shares) * close)   per sector
    amount = sum(traded amount)
    pct    = amount-weighted average of stock pct changes
    buy    = stocks with amt > 0 ; total = stocks in sector
    sectors with total < 3, unclassified and TDRs are dropped,
    sorted by amount descending.

Behaviour:
  * First run backfills the most recent 20 trading days; later runs only
    fetch days not already in the file (cached days are never refetched).
  * The file keeps the most recent 25 trading days.
  * T86 is retried twice (3 attempts total) with a few seconds between
    attempts. A trading day that still fails is recorded under "gaps"
    with a reason instead of being faked, and is retried on the next run
    (e.g. the 15:10 run before T86 publishes, filled by the 16:40 run).
  * Weekdays with no MI_INDEX closing table are non-trading days
    (weekends/holidays) and are skipped, not marked as gaps.
  * The file is only rewritten when its content actually changes, so
    scheduled runs do not create empty commits.

Run by GitHub Actions alongside update_snapshot.py. Exit code is 0 even
when some days are gaps (gaps are data, shown honestly in the UI); it is
non-zero only for catastrophic errors (cannot read the industry table
from index.html, cannot write the output file).

Usage:
    sector_history.py [--days 20] [--keep 25]

Environment overrides (used by tests):
    SECTOR_HISTORY_PATH   output JSON path
    INDEX_HTML_PATH       index.html to read IND_RAW / IND_NAMES from
"""

import argparse
import json
import math
import os
import re
import sys
import time
import urllib.request
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

UA = "Mozilla/5.0 (compatible; taiwan-stock-decision/1.0)"
BASE = "https://www.twse.com.tw"
HERE = os.path.dirname(os.path.abspath(__file__))


def fetch_json(url, timeout=45):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def num(v):
    """Mirror the frontend num(): strip commas/plus, NaN when unparsable."""
    if v is None:
        return math.nan
    try:
        return float(str(v).replace(",", "").replace("+", "").strip())
    except ValueError:
        return math.nan


def load_industry(index_html_path):
    """Read IND_NAMES + IND_RAW from index.html (single source of truth)."""
    with open(index_html_path, encoding="utf-8") as f:
        html = f.read()
    m = re.search(r"var IND_NAMES=(\{.*?\});", html)
    if not m:
        raise ValueError("IND_NAMES not found in index.html")
    names = json.loads(m.group(1))
    m = re.search(r'var IND_RAW="([^"]*)";', html)
    if not m:
        raise ValueError("IND_RAW not found in index.html")
    industry = {}
    for pair in m.group(1).split(","):
        code, _, ind = pair.partition(":")
        if code and ind:
            industry[code] = ind
    if len(industry) < 500:
        raise ValueError(f"IND_RAW parsed only {len(industry)} entries")
    return names, industry


def parse_mi_index(data):
    """Return list of stocks from the MI_INDEX closing table, or None.

    None means "no closing table" (non-trading day / not published yet),
    mirroring the frontend check in loadMarket().
    """
    for table in data.get("tables") or []:
        if "每日收盤行情" not in (table.get("title") or ""):
            continue
        rows = table.get("data") or []
        if len(rows) <= 100:
            return None
        stocks = []
        for r in rows:
            close = num(r[8])
            if not math.isfinite(close):
                continue
            diff = num(r[10])
            if "-" in str(r[9]):
                diff = -abs(diff)
            prev = close - diff
            stocks.append(
                {
                    "code": str(r[0]).strip(),
                    "name": str(r[1]).strip(),
                    "close": close,
                    "pct": (diff / prev * 100) if prev else 0.0,
                    "amount": num(r[4]),
                }
            )
        return stocks or None
    return None


def parse_t86(data):
    """Return {code: foreign+trust net shares} or None when unavailable."""
    rows = data.get("data") or []
    if data.get("stat") != "OK" or len(rows) <= 100:
        return None
    fields = data.get("fields") or []

    def find(pred):
        for i, f in enumerate(fields):
            if pred(str(f)):
                return i
        return -1

    i_foreign = find(lambda f: "外陸資買賣超股數" in f and "不含" in f)
    if i_foreign < 0:
        i_foreign = find(lambda f: "外資" in f and "買賣超" in f)
    i_trust = find(lambda f: "投信買賣超" in f)
    if i_foreign < 0:
        return None
    out = {}
    for r in rows:
        code = str(r[0]).strip()
        if not re.fullmatch(r"\d{4}", code):
            continue
        foreign = num(r[i_foreign])
        trust = num(r[i_trust]) if i_trust >= 0 else 0.0
        out[code] = (foreign if math.isfinite(foreign) else 0.0) + (
            trust if math.isfinite(trust) else 0.0
        )
    return out or None


def aggregate(stocks, chip_shares, names, industry):
    """Same formula as frontend sectorAgg()."""
    sectors = {}
    for s in stocks:
        if not re.fullmatch(r"\d{4}", s["code"]):
            continue
        name = names.get(industry.get(s["code"]), "未分類")
        if name in ("未分類", "存託憑證"):
            continue
        g = sectors.setdefault(
            name,
            {
                "name": name,
                "amt": 0.0,
                "amount": 0.0,
                "pctW": 0.0,
                "buy": 0,
                "total": 0,
                "top": None,
                "topAmt": 0.0,
            },
        )
        amt = chip_shares.get(s["code"], 0.0) * s["close"]
        amount = s["amount"] if math.isfinite(s["amount"]) else 0.0
        g["amt"] += amt
        g["amount"] += amount
        g["pctW"] += s["pct"] * amount
        g["total"] += 1
        if amt > 0:
            g["buy"] += 1
        if abs(amt) > abs(g["topAmt"]):
            g["top"] = {"code": s["code"], "name": s["name"]}
            g["topAmt"] = amt
    out = []
    for g in sectors.values():
        if g["total"] < 3:
            continue
        out.append(
            {
                "name": g["name"],
                "amt": round(g["amt"]),
                "amount": round(g["amount"]),
                "pct": round(g["pctW"] / g["amount"], 4) if g["amount"] else 0,
                "buy": g["buy"],
                "total": g["total"],
                "top": g["top"],
                "topAmt": round(g["topAmt"]),
            }
        )
    out.sort(key=lambda g: -g["amount"])
    return out


def fetch_day(date_str, names, industry, sleep=time.sleep, fetch=fetch_json):
    """Fetch one day. Returns (status, payload).

    status: "ok" (payload = sector list), "non-trading" (payload None),
    or "gap" (payload = reason string).
    """
    mi = None
    last_exc = None
    for attempt in range(2):  # one retry for transient MI_INDEX errors
        try:
            mi = fetch(
                f"{BASE}/rwd/zh/afterTrading/MI_INDEX"
                f"?date={date_str}&type=ALLBUT0999&response=json"
            )
            break
        except Exception as exc:  # network / HTTP / JSON
            last_exc = exc
            if attempt == 0:
                sleep(3)
    if mi is None:
        return "gap", f"MI_INDEX 抓取失敗（{last_exc}）"
    stocks = parse_mi_index(mi)
    if stocks is None:
        return "non-trading", None

    reason = "T86 尚未公布／抓取失敗"
    for attempt in range(3):  # initial try + 2 retries, per spec
        try:
            t86 = fetch(
                f"{BASE}/rwd/zh/fund/T86?date={date_str}"
                "&selectType=ALL&response=json",
                timeout=60,
            )
            chip = parse_t86(t86)
            if chip is not None:
                return "ok", aggregate(stocks, chip, names, industry)
            reason = "T86 尚未公布（回應無資料）"
        except Exception as exc:
            reason = f"T86 抓取失敗（{exc}）"
        if attempt < 2:
            sleep(3 + attempt * 3)
    return "gap", reason + "，已重試 2 次"


def load_existing(path):
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError):
        return {}, {}
    days = {}
    for d in data.get("days") or []:
        if isinstance(d, dict) and re.fullmatch(r"\d{8}", str(d.get("date", ""))) and d.get("sectors"):
            days[d["date"]] = d
    gaps = {}
    for g in data.get("gaps") or []:
        if isinstance(g, dict) and re.fullmatch(r"\d{8}", str(g.get("date", ""))):
            gaps[g["date"]] = {"date": g["date"], "reason": str(g.get("reason") or "資料缺口")}
    return days, gaps


def main(argv=None, today=None, sleep=time.sleep, fetch=fetch_json):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--days", type=int, default=20, help="trading days to backfill")
    parser.add_argument("--keep", type=int, default=25, help="trading days to retain")
    args = parser.parse_args(argv)

    out_path = os.path.normpath(
        os.environ.get(
            "SECTOR_HISTORY_PATH", os.path.join(HERE, "..", "data", "sector-history.json")
        )
    )
    index_path = os.path.normpath(
        os.environ.get("INDEX_HTML_PATH", os.path.join(HERE, "..", "index.html"))
    )
    names, industry = load_industry(index_path)
    days, gaps = load_existing(out_path)

    if today is None:
        today = datetime.now(ZoneInfo("Asia/Taipei")).date()

    # Walk newest -> oldest over weekdays. Cached days count toward the
    # target without refetching; gap days are retried; scanning continues
    # past gaps until we hold --days playable days (bounded lookback so a
    # long TWSE outage cannot loop forever).
    collected = 0
    scanned_weekdays = 0
    cursor = today
    while collected < args.days and scanned_weekdays < 60:
        if cursor.weekday() < 5:  # Mon-Fri; TWSE holidays resolved by MI_INDEX
            scanned_weekdays += 1
            date_str = cursor.strftime("%Y%m%d")
            if date_str in days:
                collected += 1
            else:
                status, payload = fetch_day(date_str, names, industry, sleep=sleep, fetch=fetch)
                if status == "ok":
                    days[date_str] = {"date": date_str, "sectors": payload}
                    gaps.pop(date_str, None)
                    collected += 1
                    print(f"{date_str}: ok ({len(payload)} sectors)")
                elif status == "gap":
                    gaps[date_str] = {"date": date_str, "reason": payload}
                    print(f"{date_str}: gap ({payload})")
                else:  # non-trading: clear any stale gap marker
                    if gaps.pop(date_str, None):
                        print(f"{date_str}: non-trading day, stale gap removed")
                sleep(1)  # be polite to TWSE between days
        cursor -= timedelta(days=1)

    # Retain the most recent --keep days; keep gaps inside the retained
    # window plus any gap newer than the latest retained day (e.g. today
    # before T86 publishes), drop older gaps.
    kept_dates = sorted(days)[-args.keep :]
    kept_days = [days[d] for d in kept_dates]
    if kept_dates:
        oldest, newest = kept_dates[0], kept_dates[-1]
        kept_gaps = [
            gaps[d] for d in sorted(gaps) if oldest <= d or d > newest
        ]
    else:
        kept_gaps = [gaps[d] for d in sorted(gaps)]

    result = {
        "source": "TWSE MI_INDEX + T86, aggregated like frontend sectorAgg()",
        "days": kept_days,
        "gaps": kept_gaps,
    }

    existing = {}
    if os.path.exists(out_path):
        try:
            with open(out_path, encoding="utf-8") as f:
                existing = json.load(f)
        except (OSError, ValueError):
            existing = {}
    comparable = {k: v for k, v in existing.items() if k != "updated_at"}
    if comparable == result:
        print(
            f"Sector history already up to date: {len(kept_days)} days, "
            f"{len(kept_gaps)} gaps; no change."
        )
        return 0

    result["updated_at"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")
    span = f"{kept_dates[0]}..{kept_dates[-1]}" if kept_dates else "no days"
    print(f"Wrote {out_path}: {len(kept_days)} days ({span}), {len(kept_gaps)} gaps.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
