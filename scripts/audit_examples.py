"""Read-only incremental review queue. No inference or automatic publication."""
import csv
import hashlib
import json
import random
import re
import sqlite3
from collections import Counter, defaultdict
from pathlib import Path

from sense_catalog import target_pattern

ROOT = Path(__file__).resolve().parents[1]


def inventory(db):
    return db.execute("""SELECT word,pos,gloss,s.id,en,zh,cefr,source FROM public_sense s
        JOIN example_link ON sense_id=s.id JOIN example e ON example_id=e.id
        ORDER BY word,s.id,e.id""").fetchall()


def version(row):
    # Bind decisions to the complete sentence, translation, level and sense snapshot.
    return hashlib.sha256(json.dumps(row, ensure_ascii=False).encode()).hexdigest()


def flags(items):
    result = defaultdict(list)
    frames = defaultdict(list)
    for row in items:
        word, pos, gloss, sid, en, zh, level, source = row
        key = version(row)
        target = re.escape(word)
        if ((pos == 'adj' and re.search(r'\b(?:a|an|the) '+target+r'[.!?]$',en,re.I))
                or (pos == 'v' and re.search(r'\b(?:a|an|the|my|his|your|our|her|their) '+target+r'[.!?,]$',en,re.I))
                or (pos == 'n' and re.search(r'\b(?:will|can|could|must|should|might|would) '+target+r'\b',en,re.I))):
            result[key].append('词性')
        if gloss.startswith('使') and en.lower().endswith(' '+word+'.'):
            result[key].append('搭配与及物性')
        if re.search('[一-鿿]',en) or (re.findall(r'\d+',en) and re.findall(r'\d+',zh)
                                      and re.findall(r'\d+',en)!=re.findall(r'\d+',zh)):
            result[key].append('中英文或数字')
        frame = re.sub(target_pattern(word,sid),'_',en.casefold().replace('’',"'"))
        frames[' '.join(frame.split()).rstrip('.!?')].append(key)
    for group in frames.values():
        if len(group)>1:
            for key in group:
                result[key].append('句型重复')
    return result


def sample(items):
    rng = random.Random(1812)
    return [row for level in ('A1','A2','B1','B2','C1',None)
            for row in rng.sample([r for r in items if r[6]==level],5)]


if __name__ == '__main__':
    db = sqlite3.connect((ROOT/'resources/senses.sqlite').as_uri()+'?mode=ro',uri=True)
    items = inventory(db)
    warnings = flags(items)
    with (ROOT/'scripts/example-reviews.tsv').open(encoding='utf8') as f:
        log = list(csv.DictReader(f,delimiter='\t'))
    done = {r['version'] for r in log if r['status'] in ('checked','revised','added')}
    active = {version(row) for row in items}
    # A reviewed sentence can have an untouched sibling at another level.
    changed = {r['sense_id'] for r in log if r['version'] not in active and r['status']!='archived'}
    for sid in sorted(changed):
        print('Review changed or missing snapshot:',sid)
    print('Examples:',len(items),'Current decisions:',len(done & active))
    print('Flags:',Counter(reason for group in warnings.values() for reason in group))
    for row in items:
        key = version(row)
        if key in done:
            continue
        reasons = warnings.get(key,[])
        if row[3] in changed:
            reasons = reasons + ['已审义项内容变动']
        if reasons:
            print(row[0],row[3],','.join(reasons))
