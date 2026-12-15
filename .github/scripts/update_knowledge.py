import argparse, datetime as dt, json, re, urllib.request, urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PAGE = ROOT / "assets/castle-newspaper.js"
PENDING = ROOT / ".github/knowledge-pending.json"
HISTORY = ROOT / ".github/knowledge-history.json"
TZ = dt.timezone(dt.timedelta(hours=3))
def read(path, default):
    return json.loads(path.read_text()) if path.exists() else default
def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
def week(day):
    return day-dt.timedelta(days=(day.weekday()-3)%7)
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("mode", choices=["prepare","publish"])
    mode=parser.parse_args().mode
    today=dt.datetime.now(TZ).date()
    history=read(HISTORY, [])
    if mode=="prepare":
        target=week(today+dt.timedelta(days=1))
        query="""SELECT DISTINCT ?item ?ar ?en ?ad ?ed WHERE {
          VALUES ?type { wd:Q5 wd:Q16521 wd:Q6256 wd:Q634 wd:Q4022 wd:Q8502 wd:Q11344 }
          ?item wdt:P31 ?type; rdfs:label ?ar, ?en; schema:description ?ad, ?ed.
          FILTER(LANG(?ar)="ar" && LANG(?en)="en" && LANG(?ad)="ar" && LANG(?ed)="en")
        } LIMIT 300"""
        url="https://query.wikidata.org/sparql?"+urllib.parse.urlencode({"query":query,"format":"json"})
        req=urllib.request.Request(url,headers={"User-Agent":"SakakerKnowledge/1.0 (https://sakaker.co/; sakaker@outlook.com)","Accept":"application/sparql-results+json"})
        with urllib.request.urlopen(req,timeout=90) as response:
            rows=json.load(response)["results"]["bindings"]
        facts=[]; ids=[]
        for row in rows:
            item=row["item"]["value"]
            if item in history or item in ids: continue
            ar=row["ar"]["value"]+" — "+row["ad"]["value"]
            en=row["en"]["value"]+" — "+row["ed"]["value"]
            if not (8<=len(ar)<=250 and 8<=len(en)<=250): continue
            facts.append([ar,en,item]); ids.append(item)
            if len(facts)==12: break
        if len(facts)!=12: raise RuntimeError("Insufficient new bilingual reference entries")
        write(PENDING,{"week":target.isoformat(),"facts":facts,"ids":ids})
    else:
        data=read(PENDING,{})
        if data.get("week")!=week(today).isoformat() or len(data.get("facts",[]))!=12:
            raise RuntimeError("No valid prepared content for this week")
        if len(set(data["ids"]))!=12 or set(data["ids"]) & set(history):
            raise RuntimeError("Duplicate entries")
        source=PAGE.read_text(encoding="utf-8")
        payload=json.dumps({"week":data["week"],"facts":data["facts"]},ensure_ascii=False).replace("</","<\\/")
        source,count=re.subn(r"^const weeklyKnowledge=.*;$",lambda _: "const weeklyKnowledge="+payload+";",source,count=1,flags=re.M)
        if count!=1: raise RuntimeError("Missing publication marker")
        PAGE.write_text(source,encoding="utf-8")
        write(HISTORY,history+data["ids"])
        PENDING.unlink()
if __name__=="__main__":
    main()
