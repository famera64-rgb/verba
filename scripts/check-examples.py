"""Read-only publication audit. Repeated frames are editorial flags, not semantic verdicts."""
import csv
import json
import re
import sqlite3
from collections import Counter, defaultdict
from pathlib import Path
from teaching_catalog import decisions, projection, coverage_counts, supplements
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
check(not db.execute("""SELECT 1 FROM sense WHERE publication='draft'
    AND (priority='main' OR EXISTS (SELECT 1 FROM example_link WHERE sense_id=sense.id))""").fetchone(),
    'Draft entered the main list or acquired a public sentence')
expected = defaultdict(list)
for sid,word,_,_,_,publication in catalog:
    if publication=='public':
        expected[word].append(sid)
actual = defaultdict(list)
for word,sid,priority in db.execute("SELECT word,id,priority FROM public_sense ORDER BY word,display_order"):
    check(priority=='main', f'Published sense without primary review: {word} {sid}')
    actual[word].append(sid)
check(expected==actual, 'Published sense order differs from catalog')
# Display summaries are not example targets. Reject silent drift from standard-zh.ts.
def unique_items(pairs):
    result = dict(pairs)
    check(len(result)==len(pairs), 'Duplicate teaching gloss decision')
    return result

teaching = json.loads((root/'src/lib/teaching-glosses.json').read_text(encoding='utf8'),
                      object_pairs_hook=unique_items)
# Keep no-change decisions out of the client bundle, but pin their catalog text too.
retained = unique_items([(r['word'],r['standard_zh']) for r in rows('teaching-retained.tsv')])
check(not (retained.keys() & teaching.keys()), 'Conflicting teaching decisions')
reviewed_words = retained.keys() | teaching.keys()
check(reviewed_words == official, f'Review missing or obsolete words: {sorted(official ^ reviewed_words)[:20]}')
labels = {}
previous_pos = {}
for word,pos,gloss in db.execute("SELECT word,pos,gloss FROM public_sense ORDER BY word,display_order"):
    if word not in reviewed_words:
        continue
    prefix = '、' if previous_pos.get(word)==pos else ('；' if word in labels else '') + pos + '. '
    labels[word] = labels.get(word,'') + prefix + gloss
    previous_pos[word] = pos
for word,label in retained.items():
    check(label and label==labels.get(word), f'Review unchanged catalog entry: {word}')
for word,row in teaching.items():
    check(isinstance(row,list) and len(row) in (2,3)
          and all(isinstance(v,str) and v and v==v.strip() for v in row)
          and row[0]==labels.get(word)
          and all(part.strip() for text in row[1:] for part in text.split('；'))
          and all(text.count('（')==text.count('）') for text in row[1:])
          and row!=[row[0],row[0]]
          and (len(row)==2 or row[1]!=row[2]), f'Review teaching gloss: {word}')

# These everyday noun uses should remain visible alongside the verbs.
for word, noun in {'run':'跑步', 'walk':'散步', 'drink':'饮料', 'work':'工作',
                   'park':'公园', 'object':'物体', 'bill':'账单', 'bark':'树皮',
                   'play':'戏剧', 'study':'学习', 'swim':'游泳', 'sleep':'睡眠'}.items():
    core = teaching[word][1]
    check(re.search(r'(?:^|；)v\. ',core) and re.search(r'(?:^|；)n\. [^；]*'+noun,core),
          f'Missing default noun or verb: {word}')

for word,verb in [('fell','砍倒'),('operate','动手术')]:
    check(any(group.startswith('v. ') and verb in group for group in
              re.split(r'；(?=[a-z]+\. )', teaching[word][1])),
          f'Action assigned to wrong part of speech: {word}')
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
entries, tiers = {}, {}
for (word, standard, core, extra), links in decisions(db):
    entries[word]=(standard,core,extra)
    tiers.update(links)
check(entries=={w:(s,c,x) for w,s,c,x in db.execute('SELECT word,standard,core,extra FROM teaching_entry')},
      'Teaching text differs from decisions')
check(tiers==dict(db.execute('SELECT sense_id,tier FROM teaching_sense')), 'Unexpected teaching tiers')
check(projection(db)==teaching, 'Rebuild the teaching client snapshot')
check(stats['teaching']==coverage_counts(db), 'Stale teaching coverage')
# A draft can be in the correct tier yet absent from the text shown to learners.
# Allow punctuation, reordered equivalents and the optional object marker.
def teaching_terms(label):
    return [term.replace('…','') for term in re.split(r'[、，](?![^（]*）)',label)]

for word, sid, gloss, tier, label in db.execute("""
    SELECT word,sense_id,gloss,tier,CASE tier WHEN 'core' THEN core ELSE extra END
    FROM teaching_coverage JOIN teaching_entry USING(word) WHERE publication='draft'"""):
    check(all(term in label.replace('…','') for term in teaching_terms(gloss)),
          f'Draft missing from {tier} text: {word} {sid} {gloss}')

for word,pos,gloss,tier in [('run','n','跑步','core'),('power','n','功率','extra'),
                           ('bat','n','球棒','core'),('handle','v','握住','core'),
                           ('bill','n','法案','core'),('contract','v','感染（疾病）','core')]:
    check(db.execute('SELECT 1 FROM teaching_coverage WHERE word=? AND pos=? AND gloss=? AND tier=?',
                     (word,pos,gloss,tier)).fetchone(), f'Review tier: {word} {pos} {gloss}')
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

expected_tables = {k:[] for k in ('teaching_special','teaching_inflection','teaching_phrase','teaching_pronunciation')}
for name, items in supplements(db):
    expected_tables[name].append(items)
for name, items in expected_tables.items():
    check(sorted(items)==sorted(tuple(r) for r in db.execute(f'SELECT * FROM {name}')), f'Stale {name}')
check(dict(db.execute('SELECT sense_id,level FROM teaching_dictionary'))==
      {sid:1 if tier=='core' else dict(expected_tables['teaching_special']).get(sid,2)
       for sid,tier in tiers.items()},'Dictionary level mismatch')
check(set(db.execute("SELECT lemma,form FROM teaching_inflection WHERE word='rose'"))==
      {('rise','过去式')},'rose must not be a past participle')
check(db.execute("SELECT count(*) FROM teaching_inflection WHERE word='read' AND us='rɛd'").fetchone()[0]==2,
      'Check past forms of read')
for w,g,l in [('power','功率',3),('power','能力，本领',1),('run','跑步',1)]:
    check(db.execute('SELECT 1 FROM teaching_dictionary WHERE word=? AND gloss=? AND level=?',
                     (w,g,l)).fetchone(),f'Check {w} {g}')
