"""Build offline from the published files listed in docs/VOCAB_V2.md. No user DB access."""
import gzip
import hashlib
import json
import sqlite3
import sys
from collections import defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
def read(name):
    return json.loads((root / "src/lib" / (name + ".json")).read_text("utf8"))

def digest(name):
    return hashlib.sha256((source / name).read_bytes()).hexdigest()

books = defaultdict(set)
tags = set("zk gk cet4 cet6 ky ielts toefl gre".split())
with sqlite3.connect((root / "data/ecdict.db").as_uri() + "?mode=ro", uri=True) as db:
    for word, tag in db.execute("SELECT lower(word),tag FROM stardict WHERE tag!='' AND translation!='' AND word NOT LIKE '% %'"):
        for key in tags.intersection(tag.lower().split()):
            books[word].add(key)
for tag, words in read("ngsl-1.2").items():
    for word in words:
        books[word].add(tag)
assert len(books) == 15116, "Review catalog drift before replacing a release"
pilot = read("learning-sample")
target = set(books) | set(pilot)
cue = json.loads((source / "cue.json").read_text("utf8"))
assert "CC BY 4.0" in cue["license"] and len(cue["data"]) == 429
phrases = defaultdict(list)
for row in cue["data"]:
    phrases[row["headword"].lower()].append(row["collocation"])

members, lookup, entries = defaultdict(list), {}, defaultdict(list)
definitions = {}
with gzip.open(source / "oewn.gz") as xml:
    for event, el in ET.iterparse(xml, events=("end",)):
        if el.tag == "LexicalEntry":
            lemma = el.find("Lemma")
            word = lemma.get("writtenForm")
            for sense in el.findall("Sense"):
                sid = sense.get("synset")
                lookup[sense.get("id")] = word
                members[sid].append(word)
                if word in target:
                    ants = [r.get("target") for r in sense.findall("SenseRelation") if r.get("relType") == "antonym"]
                    entries[word].append((sid, lemma.get("partOfSpeech"), ants))
            el.clear()
        elif el.tag == "Synset":
            definitions[el.get("id")] = el.findtext("Definition")
            el.clear()
        elif el.tag == "Lexicon":
            assert el.get("version") == "2025" and "by/4.0" in el.get("license")

directory = root / "resources"
directory.mkdir(exist_ok=True)
tmp = directory / "lexicon.tmp"
out = sqlite3.connect(tmp)
out.executescript("""
DROP TABLE IF EXISTS entry;
DROP TABLE IF EXISTS info;
CREATE TABLE entry(word TEXT PRIMARY KEY, books TEXT, pilot INTEGER, senses TEXT, phrases TEXT,
  has_definition INTEGER, has_synonym INTEGER, has_antonym INTEGER, has_phrase INTEGER);
CREATE TABLE info(name TEXT PRIMARY KEY, value TEXT);
""")
for key in ["oewn.gz", "cue.json"]:
    out.execute("INSERT INTO info VALUES (?,?)", (key, digest(key)))
for word in sorted(target):
    senses = []
    for sid, pos, ants in entries[word]:
        syn = sorted({w for w in members[sid] if w.lower() != word})
        senses.append(dict(id=sid, pos=pos, definition=definitions[sid], synonyms=syn,
                           antonyms=sorted({lookup[x] for x in ants if x in lookup})))
    phrases_for_word = sorted(set(phrases[word]))
    out.execute("INSERT INTO entry VALUES (?,?,?,?,?,?,?,?,?)", (
        word, ",".join(sorted(books[word])), word in pilot, json.dumps(senses, ensure_ascii=False),
        json.dumps(phrases_for_word), bool(senses), any(x["synonyms"] for x in senses),
        any(x["antonyms"] for x in senses), bool(phrases_for_word)))
assert len(entries) > 8000
for where in ["books!=''", "pilot=1"]:
    print(where, out.execute("SELECT count(*),sum(has_definition),sum(has_synonym),sum(has_antonym),sum(has_phrase) FROM entry WHERE " + where).fetchone())
out.commit()
assert out.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
out.close()
tmp.replace(directory / "lexicon.sqlite")
