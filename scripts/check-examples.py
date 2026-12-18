"""Read-only publication audit. Repeated frames are editorial flags, not semantic verdicts."""
import csv
import json
import re
import sqlite3
from collections import Counter, defaultdict
from pathlib import Path
from sense_catalog import target_pattern, rows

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

definitions = json.loads((root/'src/lib/sense-english.json').read_text(encoding='utf8'))
for sid, (word, pos, gloss, en) in definitions.items():
    target = db.execute('SELECT word,pos,gloss FROM public_sense WHERE id=?',(sid,)).fetchone()
    check(target == (word,pos,gloss) and en.strip() and not re.search('[一-鿿]',en),
          f'English definition has a stale or invalid sense: {word} {sid}')

earlier = json.loads((root/'src/lib/prior-standard-zh.json').read_text(encoding='utf8'))
for word, labels in earlier.items():
    check(isinstance(labels, list) and labels and all(isinstance(label,str) and label.strip() for label in labels)
          and db.execute('SELECT 1 FROM public_sense WHERE word=?',(word,)).fetchone(),
          f'Invalid previous dictionary label for {word}')

official = set.union(*books.values())
check(official == {w for w, in db.execute('SELECT word FROM headword WHERE official=1')}, 'Catalog differs')
check(db.execute('PRAGMA integrity_check').fetchone()==('ok',), 'SQLite integrity failure')
check(not db.execute('PRAGMA foreign_key_check').fetchall(), 'Broken links')
relations = [tuple(row[key] or None for key in ('source','kind','target','phrase','phrase_zh','note','credit'))
             for row in rows('sense-relations.tsv')]
check(relations == db.execute("""SELECT source,kind,target,phrase,phrase_zh,note,credit
    FROM sense_relation ORDER BY rowid""").fetchall(), 'Published relations differ from editorial data')
check(not db.execute("""SELECT 1 FROM sense_relation WHERE kind='collocation'
    AND (phrase_zh IS NULL OR phrase_zh NOT GLOB '*[一-鿿]*')""").fetchone(), 'Missing translation')
check(not db.execute('SELECT 1 FROM example_link WHERE sense_id NOT IN (SELECT id FROM public_sense)').fetchone(),
      'Example linked to hidden sense')
with (root/'scripts/sense-catalog.tsv').open(encoding='utf8',newline='') as src:
    catalog=[tuple(row[k] for k in ('id','word','pos','gloss','review','publication'))
             for row in csv.DictReader(src,delimiter='\t')]
check(sorted(catalog)==db.execute("SELECT id,word,pos,gloss,review,publication FROM sense WHERE review!='unreviewed' ORDER BY id").fetchall(),
      'Editorial catalog and database differ')
expected = defaultdict(list)
for sid,word,_,_,_,publication in catalog:
    if publication=='public':
        expected[word].append(sid)
actual = defaultdict(list)
for word,sid,priority in db.execute("SELECT word,id,priority FROM public_sense ORDER BY word,display_order"):
    check(priority=='main', f'Published sense without primary review: {word} {sid}')
    actual[word].append(sid)
check(expected==actual, 'Published sense order differs from catalog')
covered, sentences, reviewed = set(), {}, {}
frames = defaultdict(list)
additional = {}
for w, pos, gloss, sid, priority, en, zh, level, source in db.execute("""
    SELECT word,pos,gloss,s.id,priority,en,zh,cefr,source FROM sense s
    JOIN example_link l ON s.id=l.sense_id JOIN example e ON e.id=l.example_id
"""):
    check(priority=='main' and source in ('reviewed-1','original-1','pilot-1','additional-1'), f'Hidden example: {w}')
    pattern = target_pattern(w,sid)
    check(re.search(pattern,en,re.I) and re.search('[一-鿿]',zh), f'Invalid translation or word: {w}')
    key = normalize(en)
    check(key not in sentences, f'Duplicate: {sentences.get(key)} and {w}')
    sentences[key] = w
    frames[normalize(re.sub(pattern,'_',en,flags=re.I))].append(w)
    covered.add(w)
    if source=='additional-1':
        check(sid not in additional, f'Duplicate additional sense: {sid}')
        additional[sid]=(w,pos,gloss,level,en,zh)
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
check(len(additional)==stats['additional_examples'],'Additional total differs')
for row in rows('additional-examples.tsv'):
    check(additional.pop(row['sense_id'],None)==tuple(row[k] for k in ('word','pos','gloss','level','en','zh')),
          f"Additional snapshot mismatch: {row['sense_id']}")
check(not additional,'Untracked additional examples')
missing = db.execute("""SELECT count(*) FROM public_sense s JOIN headword USING(word)
    WHERE official AND priority='main' AND NOT EXISTS(SELECT 1 FROM example_link WHERE sense_id=s.id)""").fetchone()[0]
check(missing==stats['main']-stats['covered_main'], 'Stale sense coverage')
print('Remaining main senses:',missing)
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
