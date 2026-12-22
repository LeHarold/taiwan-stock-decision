#!/usr/bin/env python3
"""Build compact data/supply_chain.json from Sinotrade/shioaji-data (stdlib only).

Usage:
  python scripts/build_supply_chain.py [--cache-dir DIR] [--out data/supply_chain.json]

If --cache-dir contains sj_manifest.json / sj_edges.json / sj_entities.json,
reads those local files; otherwise downloads from GitHub raw URLs.
"""
from __future__ import annotations

import argparse
import html
import json
import re
import urllib.request
from pathlib import Path

BASE_URL = "https://raw.githubusercontent.com/Sinotrade/shioaji-data/main/v1"
TW_CODE_RE = re.compile(r"^tw\.(\d{4,6}[A-Z]?)$")
HAS_CJK_RE = re.compile(r"[\u4e00-\u9fff]")


def load_json_source(cache_dir: Path | None, local_name: str, remote_rel: str):
    if cache_dir:
        p = cache_dir / local_name
        if p.exists():
            with p.open("r", encoding="utf-8") as f:
                return json.load(f)
    url = f"{BASE_URL}/{remote_rel}"
    req = urllib.request.Request(url, headers={"User-Agent": "taiwan-stock-decision/1.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def pick_display_name(ent: dict | None, raw_id: str) -> str:
    if not ent:
        return html.unescape(raw_id.split(".", 1)[-1])
    name = html.unescape((ent.get("name") or "").strip())
    if HAS_CJK_RE.search(name):
        return name
    for alias in ent.get("aliases") or []:
        if isinstance(alias, str):
            a = html.unescape(alias).strip()
            if HAS_CJK_RE.search(a):
                return a
    return name or html.unescape(raw_id.split(".", 1)[-1])


def pick_region(ent: dict | None, raw_id: str) -> str:
    if raw_id.startswith("tw."):
        return "tw"
    if ent and ent.get("region"):
        r = str(ent["region"]).strip().lower()
        return "" if r == "org" else r
    prefix = raw_id.split(".", 1)[0].lower()
    if len(prefix) == 2 and prefix.isalpha():
        return prefix
    return ""


def build_supply_chain(manifest: dict, edges: list[dict], entities_list: list[dict]) -> dict:
    entities = {e["id"]: e for e in entities_list if isinstance(e, dict) and e.get("id")}
    companies: dict[str, dict[str, list]] = {}
    seen: dict[str, dict[str, set[str]]] = {}

    def add_rel(code: str, bucket: str, other_id: str):
        ent = entities.get(other_id)
        name = pick_display_name(ent, other_id)
        if not name:
            return
        m = TW_CODE_RE.match(other_id)
        pcode = m.group(1) if m else ""
        if pcode == code:
            return
        region = pick_region(ent, other_id)
        if code not in companies:
            companies[code] = {"u": [], "d": [], "p": []}
            seen[code] = {"u": set(), "d": set(), "p": set()}
        dedupe_key = f"{pcode}|{name}"
        if dedupe_key in seen[code][bucket]:
            return
        seen[code][bucket].add(dedupe_key)
        entry = [name, region, pcode] if pcode else [name, region]
        companies[code][bucket].append(entry)

    for edge in edges:
        if not isinstance(edge, dict):
            continue
        etype = edge.get("type")
        src = str(edge.get("src") or "")
        dst = str(edge.get("dst") or "")
        ms = TW_CODE_RE.match(src)
        md = TW_CODE_RE.match(dst)
        if etype == "supplier":
            if md:
                add_rel(md.group(1), "u", src)
            if ms:
                add_rel(ms.group(1), "d", dst)
        elif etype in ("partner", "subsidiary"):
            if ms:
                add_rel(ms.group(1), "p", dst)
            if md:
                add_rel(md.group(1), "p", src)

    # Sort: TW listed stocks first, then alphabetical by name
    for code, data in companies.items():
        for bucket in ("u", "d", "p"):
            data[bucket].sort(key=lambda x: (0 if (len(x) == 3 and x[2]) else 1, x[1] != "tw", x[0]))

    files_meta = manifest.get("files") or {}
    edges_meta = files_meta.get("tw/edges") or {}
    return {
        "source": "Sinotrade/shioaji-data",
        "release_id": manifest.get("release_id", ""),
        "as_of": edges_meta.get("as_of") or manifest.get("official_fetched_at", ""),
        "disclaimer": manifest.get("disclaimer", ""),
        "companies": companies,
    }


def main():
    parser = argparse.ArgumentParser(description="Build compact data/supply_chain.json")
    parser.add_argument("--cache-dir", type=Path, default=None, help="Directory with sj_*.json cached files")
    parser.add_argument(
        "--out",
        type=Path,
        default=Path(__file__).resolve().parent.parent / "data" / "supply_chain.json",
        help="Output JSON path",
    )
    args = parser.parse_args()

    manifest = load_json_source(args.cache_dir, "sj_manifest.json", "manifest.json")
    edges = load_json_source(args.cache_dir, "sj_edges.json", "tw/relations/edges.json")
    entities = load_json_source(args.cache_dir, "sj_entities.json", "global/entities/entities.json")

    payload = build_supply_chain(manifest, edges, entities)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    args.out.write_text(text, encoding="utf-8")

    size_kb = args.out.stat().st_size / 1024
    print(f"Wrote {args.out} ({size_kb:.1f} KB, {len(payload['companies'])} companies, release={payload['release_id']})")
    for sample in ("2330", "2317", "2454"):
        c = payload["companies"].get(sample) or {"u": [], "d": [], "p": []}
        print(f"  {sample}: up={len(c['u'])}, down={len(c['d'])}, rel={len(c['p'])}")


if __name__ == "__main__":
    main()
