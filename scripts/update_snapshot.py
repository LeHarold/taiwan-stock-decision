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
OPENAPI = "https://openapi.twse.com.tw/v1/opendata"
INTL_SYMBOLS = [
    ("^GSPC", "S&P 500"), ("^IXIC", "Nasdaq"), ("^SOX", "費城半導體"),
    ("^VIX", "VIX 恐慌指數"), ("ES=F", "S&P 500 期貨"),
    ("NQ=F", "Nasdaq 期貨"), ("TSM", "台積電 ADR"),
]
# Cross-asset weekly flow ("本週錢去哪了"): same proxies/formula the
# frontend used when it fetched Yahoo in the browser. Precomputed here
# because Yahoo blocks/rate-limits browser fetches (no CORS), which left
# the index-position and cross-asset bars blank on the public site.
CROSS_SYMBOLS = [
    ("^TWII", "台股加權指數", "^TWII"), ("SPY", "美股 SPY", "S&P 500 ETF"),
    ("UUP", "美元 UUP", "美元指數 ETF"),
    ("TLT", "美債 TLT", "20年期以上美債 ETF"), ("GLD", "黃金 GLD", "黃金 ETF"),
]


def fetch_json(url, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _resp_date(data):
    return str((data or {}).get("date") or "").replace("-", "").replace("/", "")


def valid_foreign(data, date=None):
    if not isinstance(data, dict):
        return False
    # BFI82U returns the previous trading day before publish time;
    # accepting it under today's snapshot date mislabelled 12/21
    # foreign flow as 12/22 and counted it in the temperature.
    if date and _resp_date(data) and _resp_date(data) != date:
        return False
    return any("外資" in str(row[0]) for row in data.get("data") or [] if row)


def valid_margin(data, date=None):
    if not isinstance(data, dict):
        return False
    if date and _resp_date(data) and _resp_date(data) != date:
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
                    # r[4] pct is already signed ("-2.16"); sign*r[4]
                    # flipped down days to +2.16 in the temperature.
                    out["index"] = {"value": _num(r[1]),
                                    "chg": sign * abs(_num(r[3]) or 0),
                                    "pct": _num(r[4])}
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


TPEX_OPENAPI = "https://www.tpex.org.tw/openapi/v1"

# County/city parsing for HQ addresses (TWSE basic info gives Chinese
# addresses, TPEx basic info gives English ones). City-level only: the map
# plots HQ dots jittered around the city, never a fake exact location.
_CITIES_ZH = ["台北市", "新北市", "桃園市", "台中市", "台南市", "高雄市",
              "基隆市", "新竹市", "嘉義市", "新竹縣", "苗栗縣", "彰化縣",
              "南投縣", "雲林縣", "嘉義縣", "屏東縣", "宜蘭縣", "花蓮縣",
              "台東縣", "澎湖縣", "金門縣", "連江縣"]
_CITIES_EN = [("New Taipei", "新北"), ("Taipei", "台北"), ("Taoyuan", "桃園"),
              ("Taichung", "台中"), ("Tainan", "台南"), ("Kaohsiung", "高雄"),
              ("Keelung", "基隆"), ("Hsinchu County", "新竹縣"),
              ("Hsinchu", "新竹"), ("Chiayi County", "嘉義縣"),
              ("Chiayi", "嘉義"), ("Miaoli", "苗栗"), ("Changhua", "彰化"),
              ("Nantou", "南投"), ("Yunlin", "雲林"), ("Pingtung", "屏東"),
              ("Yilan", "宜蘭"), ("Hualien", "花蓮"), ("Taitung", "台東"),
              ("Penghu", "澎湖"), ("Kinmen", "金門"), ("Lienchiang", "連江")]
# Science/industrial parks whose address omits the city.
_PARK_CITY = [("新竹科學園區", "新竹"), ("竹科", "新竹"),
              ("中部科學園區", "台中"), ("中科", "台中"),
              ("南部科學園區", "台南"), ("南科", "台南"),
              ("內湖科技園區", "台北"), ("南港軟體園區", "台北"),
              ("Hsinchu Science", "新竹"), ("Central Taiwan Science", "台中"),
              ("Southern Taiwan Science", "台南")]


def _hq_city(address):
    """(city, district) from a registered HQ address; city '' if unknown."""
    import re
    a = str(address or "")
    for park, city in _PARK_CITY:
        if park in a:
            return city, ""
    for c in _CITIES_ZH:
        if c in a:
            rest = a.split(c, 1)[1]
            m = re.match(r"([\u4e00-\u9fff]{1,3}[區鄉鎮市])", rest)
            return c.rstrip("市縣"), (m.group(1) if m else "")
    for en, zh in _CITIES_EN:
        if en.lower() in a.lower():
            m = re.search(r"([A-Za-z' ]+?)\s+Dist", a)
            return zh, (m.group(1).strip() if m else "")
    return "", ""


def fetch_tpex():
    """TPEx （上櫃） daily close quotes, compact rows for search/watchlist.

    Source: TPEx OpenAPI tpex_mainboard_daily_close_quotes (public).
    Rows: [code, name, close, change, pct, volShares, amount, open, high, low]
    for 4-digit codes only (bonds/ETFs with letter codes excluded).
    Returns None on failure (honest gap; frontend labels it)."""
    import re
    try:
        rows = fetch_json(f"{TPEX_OPENAPI}/tpex_mainboard_daily_close_quotes", timeout=90)
    except Exception as exc:
        print(f"TPEx quotes fetch failed: {exc}")
        return None
    out, date = [], ""
    for r in rows or []:
        code = str(r.get("SecuritiesCompanyCode", "")).strip()
        if not re.fullmatch(r"\d{4}", code):
            continue
        close, chg = _num(r.get("Close")), _num(r.get("Change"))
        if close is None:
            continue
        prev = close - (chg or 0)
        pct = round((chg or 0) / prev * 100, 2) if prev else 0
        out.append([code, str(r.get("CompanyName", "")).strip(), close,
                    chg or 0, pct, _num(r.get("TradingShares")) or 0,
                    _num(r.get("TransactionAmount")) or 0,
                    _num(r.get("Open")), _num(r.get("High")),
                    _num(r.get("Low"))])
        roc = str(r.get("Date", "")).strip()
        if len(roc) == 7 and roc.isdigit():
            date = str(int(roc[:3]) + 1911) + roc[3:]
    if len(out) < 100:
        return None
    return {"date": date, "source": "TPEx OpenAPI 上櫃每日收盤行情",
            "fields": ["code", "name", "close", "change", "pct", "vol",
                       "amount", "open", "high", "low"],
            "rows": out}


def fetch_company():
    """HQ city/district + industry code for listed + TPEx companies.

    Sources (public company basic info, same family racolab-style maps
    build from): TWSE OpenAPI t187ap03_L （住址/產業別） and TPEx OpenAPI
    mopsfin_t187ap03_O (Address/SecuritiesIndustryCode). City-level only.
    hq: {code: [city, district, industryCode, market]}; market 上市/上櫃."""
    hq = {}
    try:
        for r in fetch_json(f"{OPENAPI}/t187ap03_L") or []:
            code = str(r.get("公司代號", "")).strip()
            if not code:
                continue
            city, dist = _hq_city(r.get("住址"))
            hq[code] = [city, dist, str(r.get("產業別", "")).strip(), "上市"]
    except Exception as exc:
        print(f"TWSE company basic fetch failed: {exc}")
    try:
        for r in fetch_json(f"{TPEX_OPENAPI}/mopsfin_t187ap03_O", timeout=90) or []:
            code = str(r.get("SecuritiesCompanyCode", "")).strip()
            if not code or code in hq:
                continue
            city, dist = _hq_city(r.get("Address"))
            hq[code] = [city, dist,
                        str(r.get("SecuritiesIndustryCode", "")).strip(), "上櫃"]
    except Exception as exc:
        print(f"TPEx company basic fetch failed: {exc}")
    if len(hq) < 500:
        return None
    known = sum(1 for v in hq.values() if v[0])
    return {"source": "TWSE OpenAPI t187ap03_L + TPEx OpenAPI "
                      "mopsfin_t187ap03_O 公司基本資料（住址解析至縣市/區）",
            "fields": ["city", "district", "industry_code", "market"],
            "known_city": known, "hq": hq}


def fetch_financials():
    """Compact per-stock fundamentals from TWSE OpenAPI (no CORS header,
    so the browser cannot fetch these directly; they ride in the snapshot
    and in data/financials.json).

    Sources: t187ap14_L （綜合損益表： EPS/稅後淨利， cumulative to quarter),
    t187ap07_L_ci （資產負債表-一般業： 負債/資產/權益）, t187ap05_L
    （每月營收： 累計營收 YoY), t187ap03_L （公司基本資料： 已發行普通股數）.
    Amounts in ap14/ap07 are NT$ thousands; ratios cancel the unit.
    ROE is annualized: net income / equity * 4 / quarter.
    Rows are [eps, roe%, revYoY%, debtRatio%, shares]; missing = None.
    Financial-industry balance sheets live in other tables, so banks may
    have EPS/revenue but no debt/ROE here -- honest null, never faked.
    """
    try:
        income = fetch_json(f"{OPENAPI}/t187ap14_L")
        balance = fetch_json(f"{OPENAPI}/t187ap07_L_ci")
        revenue = fetch_json(f"{OPENAPI}/t187ap05_L")
        basic = fetch_json(f"{OPENAPI}/t187ap03_L")
    except Exception as exc:
        print(f"Financials fetch failed: {exc}")
        return None
    rows = {}

    def row(code):
        return rows.setdefault(code, [None, None, None, None, None])

    period = rev_period = asof = ""
    for r in income or []:
        code = str(r.get("公司代號", "")).strip()
        if not code:
            continue
        row(code)[0] = _num(r.get("基本每股盈餘(元)"))
        period = f"{r.get('年度', '')}Q{r.get('季別', '')}"
        asof = str(r.get("出表日期", ""))
        net = _num(r.get("稅後淨利"))
        quarter = _num(r.get("季別")) or 4
        row(code).append(net)  # temp slot 5, removed below
        row(code).append(quarter)  # temp slot 6
    for r in balance or []:
        code = str(r.get("公司代號", "")).strip()
        if not code or code not in rows:
            continue
        assets = _num(r.get("資產總計"))
        liab = _num(r.get("負債總計"))
        equity = _num(r.get("權益總計"))
        if assets and liab is not None:
            rows[code][3] = round(liab / assets * 100, 1)
        net = rows[code][5] if len(rows[code]) > 5 else None
        quarter = rows[code][6] if len(rows[code]) > 6 else 4
        if equity and net is not None:
            rows[code][1] = round(net / equity * 100 * 4 / quarter, 1)
    for r in revenue or []:
        code = str(r.get("公司代號", "")).strip()
        if not code:
            continue
        row(code)[2] = _num(r.get("累計營業收入-前期比較增減(%)"))
        if row(code)[2] is not None:
            row(code)[2] = round(row(code)[2], 1)
        rev_period = str(r.get("資料年月", ""))
    for r in basic or []:
        code = str(r.get("公司代號", "")).strip()
        if not code:
            continue
        shares = _num(r.get("已發行普通股數或TDR原股發行股數"))
        if shares:
            row(code)[4] = int(shares)
    clean = {}
    for code, v in rows.items():
        vals = (v + [None] * 5)[:5]
        if any(x is not None for x in vals):
            clean[code] = vals
    if not clean:
        return None
    return {
        "asof": asof,
        "period": period,
        "rev_period": rev_period,
        "source": "TWSE OpenAPI t187ap14_L/t187ap07_L_ci/t187ap05_L/t187ap03_L",
        "fields": ["eps", "roe", "rev_yoy", "debt_ratio", "shares"],
        "rows": clean,
    }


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


def fetch_yahoo_closes(symbol, range_, append_meta=False):
    """Daily closes [(yyyymmdd, close), ...] from Yahoo chart endpoint.

    Yahoo daily bars lag one session for ^TWII (last bar was the prior
    trading day while meta.regularMarketPrice already held the latest
    close), so append the meta price as the final close when its
    Taipei date is newer than the last bar. Returns [] on failure.
    """
    url = ("https://query1.finance.yahoo.com/v8/finance/chart/"
           + urllib.parse.quote(symbol) + f"?range={range_}&interval=1d")
    data = fetch_json(url)
    result = data["chart"]["result"][0]
    closes = result["indicators"]["quote"][0]["close"]
    pairs = []
    for t, c in zip(result.get("timestamp") or [], closes):
        if c is None:
            continue
        day = datetime.fromtimestamp(t, ZoneInfo("Asia/Taipei")).strftime("%Y%m%d")
        pairs.append((day, round(float(c), 2)))
    meta = result.get("meta") or {}
    price, when = meta.get("regularMarketPrice"), meta.get("regularMarketTime")
    if append_meta and price and when:
        day = datetime.fromtimestamp(when, ZoneInfo("Asia/Taipei")).strftime("%Y%m%d")
        if not pairs or day > pairs[-1][0]:
            pairs.append((day, round(float(price), 2)))
        elif day == pairs[-1][0]:
            pairs[-1] = (day, round(float(price), 2))
    return pairs


def fetch_index_series():
    """^TWII 1y daily closes for the index-position bar (120d hi/lo,
    MA20/MA60, 52w hi/lo are derived in the frontend)."""
    try:
        pairs = fetch_yahoo_closes("^TWII", "1y", append_meta=True)
    except Exception as exc:
        print(f"Index series fetch failed: {exc}")
        return None
    if len(pairs) < 60:
        print(f"Index series too short ({len(pairs)}); omitted")
        return None
    return {
        "fetched_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": "Yahoo Finance ^TWII 日線（收盤價基準，排程預抓）",
        "closes": [[d, c] for d, c in pairs[-260:]],
    }


def fetch_cross_asset(index_series=None, judgment_date=None):
    """Weekly (5-session) + monthly (20-session) % per cross-asset proxy,
    same formula the frontend used: last vs close 5 / 20 sessions ago.

    Window alignment with the Space: overseas (US) assets end at the
    last close STRICTLY BEFORE the Taiwan judgment date, because that
    calendar day's US session has not closed at Taiwan post-close time
    (e.g. judgment 20261221 -> SPY/UUP/TLT/GLD end 20261218, matching
    Space SPY +3.13/UUP +1.06/TLT -1.76/GLD -2.00; including the
    20261221 US close gives +4.88/-2.01/-2.87/-1.21). ^TWII ends on
    the judgment date itself."""
    items = []
    for symbol, name, proxy in CROSS_SYMBOLS:
        try:
            if symbol == "^TWII" and index_series:
                pairs = [(d, c) for d, c in index_series["closes"]]
            else:
                pairs = fetch_yahoo_closes(symbol, "3mo")  # need 21 closes after judgment cap
            if judgment_date:
                pairs = [(d, c) for d, c in pairs
                         if d <= judgment_date if symbol == "^TWII"] if symbol == "^TWII" else \
                        [(d, c) for d, c in pairs if d < judgment_date]
            closes = [c for _, c in pairs]
            if len(closes) < 6:
                continue
            last = closes[-1]
            prev = closes[max(0, len(closes) - 6)]
            prev_m = closes[max(0, len(closes) - 21)]
            items.append({
                "symbol": symbol, "name": name, "proxy": proxy,
                "pct": round((last - prev) / prev * 100, 2),
                "pctM": round((last - prev_m) / prev_m * 100, 2) if prev_m else None,
                "last_date": pairs[-1][0],
            })
        except Exception as exc:
            print(f"Cross-asset fetch failed for {symbol}: {exc}")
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

    taifex = intl = market = financials = index_series = cross_asset = None
    tpex = company = None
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
        financials = fetch_financials()
        index_series = fetch_index_series()
        cross_asset = fetch_cross_asset(index_series, (market or {}).get("date") or date)
        tpex = fetch_tpex()
        company = fetch_company()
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
    prev_financials = existing.get("financials")
    prev_index_series = existing.get("index_series")
    prev_cross_asset = existing.get("cross_asset")
    prev_tpex = existing.get("tpex")
    prev_company = existing.get("company")
    if existing.get("date") != date:
        existing = {}

    snapshot = {"date": date}
    if valid_foreign(bfi, date):
        snapshot["bfi82u"] = bfi
    elif "bfi82u" in existing:
        snapshot["bfi82u"] = existing["bfi82u"]
    if valid_margin(margin, date):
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
        # foreign_net must derive from same-day BFI82U (never stale annotation)
        prev = existing.get("market") or {}
        for k in ("temperature", "margin_chg"):
            if k in prev and k not in market:
                market[k] = prev[k]
        bfi_src = snapshot.get("bfi82u") or {}
        if _resp_date(bfi_src) and _resp_date(bfi_src) != market.get("date"):
            bfi_src = {}
        for r in bfi_src.get("data") or []:
            if r and "外資及陸資" in str(r[0]) and "不含" in str(r[0]):
                v = _num(r[3])
                if v is not None:
                    market["foreign_net"] = int(v)
                    t = market.get("temperature") or {}
                    if t.get("why"):
                        import re as _re
                        t["why"] = _re.sub(r"外資現貨 [+-]?[\d,]+ 億",
                                           f"外資現貨 {v/1e8:+.0f} 億", t["why"])
                break
        snapshot["market"] = market
    elif "market" in existing:
        snapshot["market"] = existing["market"]

    if financials:
        snapshot["financials"] = financials
    elif prev_financials:
        snapshot["financials"] = prev_financials

    # Index series / cross-asset carry their own dates and survive a
    # date rollover (like financials): a failed fetch keeps the last
    # good precompute instead of blanking the overview bars.
    if index_series:
        snapshot["index_series"] = index_series
    elif prev_index_series:
        snapshot["index_series"] = prev_index_series
    if cross_asset:
        snapshot["cross_asset"] = cross_asset
    elif prev_cross_asset:
        snapshot["cross_asset"] = prev_cross_asset

    # TPEx quotes / company HQ carry their own dates and survive a
    # date rollover: search + map keep working if one fetch fails.
    if tpex:
        snapshot["tpex"] = tpex
    elif prev_tpex:
        snapshot["tpex"] = prev_tpex
    if company:
        snapshot["company"] = company
    elif prev_company:
        snapshot["company"] = prev_company

    if not any(k in snapshot for k in ("bfi82u", "mi_margn", "taifex", "intl", "market", "financials", "index_series", "cross_asset", "tpex", "company")):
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
    if snapshot.get("financials"):
        fin_path = os.path.join(os.path.dirname(out_path), "financials.json")
        with open(fin_path, "w", encoding="utf-8") as f:
            json.dump(snapshot["financials"], f, ensure_ascii=False)
            f.write("\n")
    pieces = [k for k in ("bfi82u", "mi_margn", "taifex", "intl", "market", "financials", "index_series", "cross_asset", "tpex", "company") if k in snapshot]
    print(f"Wrote {out_path} for {date}: {', '.join(pieces)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
