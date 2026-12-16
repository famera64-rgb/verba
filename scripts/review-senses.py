"""Offline review of the unresolved planning batch. No live writes or model calls."""
import csv
import re
import sqlite3
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1]
def rows(name):
    with (root / "scripts" / name).open(encoding="utf8") as file:
        return list(csv.DictReader(file, delimiter="\t"))

groups = {
    "普通复数": "plural", "不规则复数": "irregular", "分词形容词": "form",
    "动词变化": "verbform", "比较级或最高级": "degree", "独立复数用法": "special",
    "专名或日历": "proper", "语言": "language", "地域文化形容词": "region",
    "人群称谓": "people", "缩写或单位": "short", "拼写或形式对照": "variant",
    "构词成分": "prefix", "专业或低频候选": "rareN rareV rareAdj",
    "普通独立词": "n adj v adv conj", "疑难项": "hold"
}
labels = {key:label for label, keys in groups.items() for key in keys.split()}
links = {"plural","irregular","form","verbform","degree"}
cambridge = "https://dictionary.cambridge.org/"
references = {
    "accommodations": "dictionary/english/accommodations",
    "reservior": "dictionary/english/reservoir",
    "uptodate": "dictionary/english/up-to-date",
    **{w:"uk/grammar/british-grammar/plural" for w in "goods trousers scissors tweezers".split()}
}
def database(name):
    return sqlite3.connect((root / name).as_uri()+"?mode=ro", uri=True)

db = database("data/ecdict.db")
plan = database("resources/senses.sqlite")
unresolved = {w for w, in plan.execute("""SELECT word FROM triage""")}
batch = rows("sense-triage.tsv")
drafts = rows("sense-drafts.tsv") + rows("sense-examples-002.tsv")
assert len(batch)==len(unresolved)==749 and {r['word'] for r in batch}==unresolved
examples = {r["word"]:r for r in drafts}
assert len(examples)==len(drafts)==len({r["en"] for r in drafts}) and examples.keys() <= unresolved
result = []
stats = Counter()
def exchange(w):
    return {tuple(field.split(":",1)) for value, in db.execute(
        "SELECT exchange FROM stardict WHERE word IN (?,?,?)",(w,w.capitalize(),w.upper()))
        for field in (value or "").split("/") if ":" in field}

for row in batch:
    word, cat, meaning, ref = (row[k] or "" for k in ("word","category","gloss","reference"))
    assert word and meaning and cat in labels
    evidence = ""
    if cat in links:
        assert ref and db.execute("SELECT 1 FROM stardict WHERE word=?",(ref,)).fetchone(), word
        matched = ("0",ref) in exchange(word) or any(k in {"s","p","d","i","3","r","t"} and v==word for k,v in exchange(ref))
        evidence = "ECDICT 有词形对应" if matched else "仅确认原形存在，需复核关系"
        stats[evidence]+=1
    action = "独立义候选"
    if cat in links: action = "核对原形与词义后复用，保留表面词形"
    if cat in ("form","special"): action = "保留独立用法"
    if cat in ("proper","region","people","short","language"): action = "核对大小写及语境"
    if cat in ("variant","prefix","hold") or cat.startswith("rare"): action = "暂缓配句"
    if word == "aquifer": action = "专业义试写，不批量配句"
    ex = examples.get(word,{})
    if ex:
        assert action!="暂缓配句" and ex["level"] in "A1 A2 B1 B2 C1 C2".split() and ex["zh"]
        assert re.search(r"(?<!\w)"+re.escape(word)+r"(?!\w)",ex["en"],re.I),word
    stats[labels[cat]]+=1
    result.append([word,labels[cat],meaning,ref,evidence,action,ex.get("level",""),ex.get("en",""),
                   ex.get("zh",""),cambridge+references[word] if word in references else ""])
header = ["词表原文","类型","候选释义或疑点","关联形式（供参考）","词形依据","建议处理","建议难度","原创英文草稿","中文草稿","补充核对链接"]
for filename, data in [("词义待选分类.csv",result),("原创例句样稿.csv",[r for r in result if r[7]])]:
    with (root/"docs"/filename).open("w",encoding="utf-8-sig",newline="") as out:
        writer=csv.writer(out)
        writer.writerow(header)
        writer.writerows(data)
print(dict(stats),len(examples))
