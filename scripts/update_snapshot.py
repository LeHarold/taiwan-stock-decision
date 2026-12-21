#!/usr/bin/env python3
"""Fetch TWSE post-close chip data into data/snapshot.json.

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
import urllib.request
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

UA = "Mozilla/5.0 (compatible; taiwan-stock-decision/1.0)"
BASE = "https://www.twse.com.tw"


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


def main(argv):
    out_path = os.environ.get(
        "SNAPSHOT_PATH",
        os.path.join(os.path.dirname(__file__), "..", "data", "snapshot.json"),
    )
    out_path = os.path.normpath(out_path)

    if len(argv) >= 3:
        with open(argv[1], encoding="utf-8") as f:
            bfi = json.load(f)
        with open(argv[2], encoding="utf-8") as f:
            margin = json.load(f)
        date = argv[3] if len(argv) >= 4 else datetime.now(ZoneInfo("Asia/Taipei")).strftime("%Y%m%d")
    else:
        date = datetime.now(ZoneInfo("Asia/Taipei")).strftime("%Y%m%d")
        bfi = margin = None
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

    if "bfi82u" not in snapshot and "mi_margn" not in snapshot:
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
    pieces = [k for k in ("bfi82u", "mi_margn") if k in snapshot]
    print(f"Wrote {out_path} for {date}: {', '.join(pieces)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
