"""Read-only publication audit. Repeated frames are editorial flags, not semantic verdicts."""
import csv
import json
import re
import sqlite3
from collections import Counter, defaultdict
from pathlib import Path

root = Path(__file__).resolve().parents[1]
db = sqlite3.connect((root/'resources/senses.sqlite').as_uri()+'?mode=ro', uri=True)
lex = sqlite3.connect((root/'resources/lexicon.sqlite').as_uri()+'?mode=ro', uri=True)
books = defaultdict(set)
for word, tags in lex.execute("SELECT word,books FROM entry WHERE books!=''"):
    for tag in tags.split(','):
        books[tag].add(word)

def check(ok, message):
    if not ok:
        raise ValueError(message)

def normalize(text):
    return ' '.join(text.casefold().replace('’', "'").split()).rstrip('.!?')

official = set.union(*books.values())
check(official == {w for w, in db.execute('SELECT word FROM headword WHERE official=1')}, 'Catalog differs')
check(db.execute('PRAGMA integrity_check').fetchone()==('ok',), 'SQLite integrity failure')
check(not db.execute('PRAGMA foreign_key_check').fetchall(), 'Broken links')
covered, sentences, reviewed = set(), {}, {}
frames = defaultdict(list)
for w, pos, gloss, sid, priority, en, zh, level, source in db.execute("""
    SELECT word,pos,gloss,s.id,priority,en,zh,cefr,source FROM sense s
    JOIN example_link l ON s.id=l.sense_id JOIN example e ON e.id=l.example_id
"""):
    check(priority=='main' and source in ('reviewed-1','original-1','pilot-1'), f'Hidden example: {w}')
    pattern = r'(?<!\w)' + re.escape(w) + r'(?!\w)'
    check(re.search(pattern,en,re.I) and re.search('[一-鿿]',zh), f'Invalid translation or word: {w}')
    key = normalize(en)
    check(key not in sentences, f'Duplicate: {sentences.get(key)} and {w}')
    sentences[key] = w
    frames[normalize(re.sub(pattern,'_',en,flags=re.I))].append(w)
    covered.add(w)
    if source=='reviewed-1':
        check(w not in reviewed, f'Multiple first sentences: {w}')
        reviewed[w]=(pos,gloss,sid,level,en,zh)
check(len(sentences)==db.execute('SELECT COUNT(*) FROM example').fetchone()[0], 'Orphan sentence')
batches = defaultdict(set)
with (root/'scripts/reviewed-examples.tsv').open(encoding='utf8',newline='') as f:
    for row in csv.DictReader(f,delimiter='\t'):
        w = row['word']
        check(reviewed.pop(w,None)==tuple(row[k] for k in ('pos','gloss','sense_id','level','en','zh')), f'Snapshot mismatch: {w}')
        if row['batch'].startswith('batch-'):
            batches[row['batch']].add(w)
check(not reviewed,'Untracked sentences')
stats=json.loads((root/'resources/sense-stats.json').read_text(encoding='utf8'))
check(len(official-covered)==stats['minimum'], 'Stale coverage report')
with (root/'scripts/example-holds.tsv').open(encoding='utf8',newline='') as f:
    held={row['word'] for row in csv.DictReader(f,delimiter='\t')}
check(held <= official-covered, 'Hold list contains published or unknown words')
print('Planned words published:',sum(map(len,batches.values())), 'held:',len(held))
for name, batch in sorted(batches.items()):
    warnings=[v for v in frames.values() if len(v)>1 and batch.intersection(v)]
    print(name,len(batch),'matched frames:',len(warnings))
    for v in warnings:
        print('  Review:',', '.join(v))
for tag, words in sorted(books.items()):
    print(f'{tag}: {len(words & covered)}/{len(words)}')
print(f'Official: {len(official & covered)}/{len(official)}, remaining: {len(official-covered)}')
