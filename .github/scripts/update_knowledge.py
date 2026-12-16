"""Prepare and publish the Thursday's 12 bilingual knowledge facts."""
import argparse
import datetime as dt
import hashlib
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PAGE = ROOT / "assets/castle-newspaper.js"
PENDING = ROOT / ".github/knowledge-pending.json"
HISTORY = ROOT / ".github/knowledge-history.json"
TZ = dt.timezone(dt.timedelta(hours=3))
ANCHOR = dt.date(2026, 12, 10)
COUNT = 12

def read(path, default):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default

def write(path, data):
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    temp.replace(path)

def week(day):
    return day-dt.timedelta(days=(day.weekday()-3)%7)

def valid_fact(fact):
    return (isinstance(fact, list) and len(fact) == 3
            and all(isinstance(x, str) for x in fact)
            and all(8 <= len(x) <= 250 for x in fact[:2])
            and urllib.parse.urlsplit(fact[2]).scheme == "https"
            and bool(urllib.parse.urlsplit(fact[2]).hostname))

def valid_pending(data, target, history):
    if not isinstance(data, dict) or data.get("week") != target.isoformat():
        return False
    ids, facts = data.get("ids"), data.get("facts")
    return (isinstance(ids, list) and isinstance(facts, list)
            and len(ids) == len(facts) == COUNT
            and all(isinstance(x, str) and x for x in ids)
            and len(set(ids)) == COUNT and not set(ids) & set(history)
            and all(valid_fact(fact) for fact in facts)
            and len({tuple(fact[:2]) for fact in facts}) == COUNT)

def online_candidates():
    query = """SELECT DISTINCT ?item ?ar ?en ?ad ?ed WHERE {
      VALUES ?type { wd:Q5 wd:Q16521 wd:Q6256 wd:Q634 wd:Q4022 wd:Q8502 wd:Q11344 }
      ?item wdt:P31 ?type; rdfs:label ?ar, ?en; schema:description ?ad, ?ed.
      FILTER(LANG(?ar)="ar" && LANG(?en)="en" && LANG(?ad)="ar" && LANG(?ed)="en")
    } LIMIT 300"""
    url = "https://query.wikidata.org/sparql?" + urllib.parse.urlencode({"query": query, "format": "json"})
    req = urllib.request.Request(url, headers={"User-Agent": "SakakerKnowledge/1.0 (https://sakaker.co/; sakaker@outlook.com)", "Accept": "application/sparql-results+json"})
    for attempt in range(2):
        try:
            with urllib.request.urlopen(req, timeout=25) as response:
                rows = json.load(response)["results"]["bindings"]
            break
        except (OSError, ValueError, KeyError, TypeError) as exc:
            print(f"::warning::Wikidata attempt {attempt+1} failed: {exc}", flush=True)
            if attempt == 1:
                return
            time.sleep(2)
    for row in rows:
        try:
            item = row["item"]["value"]
            fact = [row["ar"]["value"]+" — "+row["ad"]["value"],
                    row["en"]["value"]+" — "+row["ed"]["value"], item]
        except (KeyError, TypeError):
            continue
        if valid_fact(fact):
            yield item, fact

def local_candidates(target):
    # Use the site's existing bilingual reference bank, preserving source links.
    source = PAGE.read_text(encoding="utf-8")
    match = re.search(r"^const knowledgeFacts=(\[.*\]);$", source, re.M)
    if not match:
        raise RuntimeError("Missing local reference bank")
    bank = json.loads(match.group(1))
    if not bank:
        raise RuntimeError("Empty local reference bank")
    start = max(0, (target - ANCHOR).days // 7) * COUNT % len(bank)
    for fact in bank[start:] + bank[:start]:
        if valid_fact(fact):
            key = "local:" + hashlib.sha256(json.dumps(fact[:2], ensure_ascii=False).encode()).hexdigest()
            yield key, fact

def prepare(target, history, offline=False):
    existing = read(PENDING, {})
    if valid_pending(existing, target, history):
        print("Preserving existing validated weekly preparation.")
        return existing
    facts, ids = [], []
    used = set(history)
    def collect(candidates):
        for key, fact in candidates:
            if key in used or key in ids or any(x[:2] == fact[:2] for x in facts):
                continue
            facts.append(fact)
            ids.append(key)
            if len(facts) == COUNT:
                break
    if not offline:
        collect(online_candidates())
    online_count = len(facts)
    if len(facts) < COUNT:
        collect(local_candidates(target))
    data = {"week": target.isoformat(), "facts": facts, "ids": ids}
    if not valid_pending(data, target, history):
        raise RuntimeError("Not enough unused bilingual references; preserving previous content")
    write(PENDING, data)
    print(f"Prepared {COUNT} references for {target}: {online_count} online, {COUNT-online_count} from existing reference bank.")
    return data

def publish(today, history):
    target = week(today)
    source = PAGE.read_text(encoding="utf-8")
    marker = re.search(r"^const weeklyKnowledge=(.*);$", source, re.M)
    if marker and not PENDING.exists():
        published = json.loads(marker.group(1))
        if isinstance(published, dict) and published.get("week") == target.isoformat():
            print(f"Weekly content for {target} is already published.")
            return
    data = read(PENDING, {})
    if not valid_pending(data, target, history):
        print("::warning::No valid Wednesday preparation; attempting safe recovery before publishing.")
        data = prepare(target, history)
    source = PAGE.read_text(encoding="utf-8")
    payload = json.dumps({"week":data["week"],"facts":data["facts"]}, ensure_ascii=False).replace("</","<\\/")
    source, count = re.subn(r"^const weeklyKnowledge=.*;$", lambda _: "const weeklyKnowledge="+payload+";", source, count=1, flags=re.M)
    if count != 1:
        raise RuntimeError("Missing publication marker")
    PAGE.write_text(source, encoding="utf-8")
    write(HISTORY, history + data["ids"])
    PENDING.unlink()
    print(f"Published {COUNT} references for {target}.")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["prepare","publish"])
    parser.add_argument("--offline", action="store_true", help="Prepare from the existing reference bank without an external request")
    args = parser.parse_args()
    today = dt.datetime.now(TZ).date()
    history = read(HISTORY, [])
    if args.mode == "prepare":
        prepare(week(today+dt.timedelta(days=1)), history, args.offline)
    else:
        if args.offline:
            parser.error("--offline is for preparation only")
        publish(today, history)

if __name__ == "__main__":
    main()
