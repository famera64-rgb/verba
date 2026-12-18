"""Read-only triage of old ECDICT defaults. Not a count of semantic errors."""
import csv
import json
import os
import sqlite3
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
dictionary = Path(os.environ.get("VERBA_ECDICT_PATH") or root / "data/ecdict.db").resolve()
db = sqlite3.connect((root / "resources/senses.sqlite").as_uri() + "?mode=ro", uri=True)
db.execute("ATTACH ? AS dict", (dictionary.as_uri() + "?mode=ro",))
checked = json.loads((root / "src/lib/sense-english.json").read_text(encoding="utf8"))
output = csv.writer(sys.stdout, delimiter="\t", lineterminator="\n")
output.writerow(["单词", "词性", "释义", "词义编号", "检查原因"])
flagged = set()
pending = set()
# Only one public sense and an explicit noun/verb or adjective/noun conflict.
# All case variants matter because imported books can select different rows.
for word, pos, gloss, sid in db.execute("""
  WITH single AS (
    SELECT word FROM public_sense GROUP BY word HAVING count(*)=1
  )
  SELECT DISTINCT s.word,s.pos,s.gloss,s.id FROM single
  JOIN public_sense s USING(word) JOIN dict.stardict d ON s.word=d.sw
  WHERE (s.pos IN ('v','adj') AND d.definition LIKE 'n.%')
     OR (s.pos='n' AND d.definition LIKE 'v.%')
  ORDER BY s.word
"""):
    flagged.add(word)
    if checked.get(sid, [])[:3] == [word, pos, gloss]:
        continue
    pending.add(word)
    output.writerow([word, pos, gloss, sid, "旧词典首条英文词性与唯一公开义不同"])
print(f"旧词典候选 {len(flagged)}，已补对应英文 {len(flagged-pending)}，待复核 {len(pending)}", file=sys.stderr)
