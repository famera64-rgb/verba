"""Apply stable editorial identities after seeding the original dictionary snapshot."""
import csv
import re
from collections import defaultdict
from pathlib import Path


def rows(name):
    with (Path(__file__).parent / name).open(encoding="utf8", newline="") as src:
        yield from csv.DictReader(src, delimiter="\t")


def publish_catalog(db):
    db.executescript("""
      CREATE TABLE sense_history(old_id TEXT REFERENCES sense(id),new_id TEXT REFERENCES sense(id),
        operation TEXT NOT NULL CHECK(operation IN ('split','merge','retire')),
        reason TEXT NOT NULL, UNIQUE(old_id,new_id));
      CREATE TABLE sense_relation(source TEXT NOT NULL REFERENCES sense(id),
        kind TEXT NOT NULL CHECK(kind IN ('synonym','antonym','collocation')),
        target TEXT REFERENCES sense(id),phrase TEXT,credit TEXT NOT NULL,phrase_zh TEXT,note TEXT,
        CHECK((kind='collocation' AND target IS NULL AND phrase IS NOT NULL AND phrase_zh IS NOT NULL AND note IS NULL) OR
              (kind!='collocation' AND target IS NOT NULL AND target!=source AND phrase IS NULL AND phrase_zh IS NULL)));
      CREATE UNIQUE INDEX relation_identity ON sense_relation(source,ifnull(target,lower(phrase)));
      CREATE VIEW public_sense AS SELECT * FROM sense
        WHERE publication='public' AND review IN ('local','verified');
    """)
    catalog = {}
    for item in rows('sense-catalog.tsv'):
        sid, word, pos, gloss = (item[k] for k in ('id','word','pos','gloss'))
        if (sid in catalog or not re.fullmatch('[a-f0-9]{24}',sid) or
                not pos.strip() or not gloss.strip() or None in item):
            raise ValueError(f'Invalid catalog row: {item}')
        catalog[sid] = item
        old = db.execute("SELECT word FROM sense WHERE id=?", (sid,)).fetchone()
        if old is None:
            # A new editorial identity must be supplied explicitly. Never renumber old entries.
            db.execute("""INSERT INTO sense(id,word,pos,gloss,priority,evidence,display_order)
                SELECT ?,?,?,?,?,'catalog',coalesce(max(display_order),-1)+1
                FROM sense WHERE word=? HAVING count(*)>0""",
                (sid,word,pos,gloss,"main" if item["publication"]=="public" else "pending",word))
            if not db.execute("SELECT 1 FROM sense WHERE id=?", (sid,)).fetchone():
                raise ValueError(f"Unknown catalog word: {word}")
        elif old[0] != word:
            raise ValueError(f'Cannot transfer a sense identity: {sid}')
        db.execute("""UPDATE sense SET pos=?,gloss=?,review=?,publication=? WHERE id=?""",
                   (pos,gloss,item['review'],item['publication'],sid))
    if db.execute("SELECT 1 FROM sense WHERE priority='main' AND review='unreviewed'").fetchone():
        raise ValueError('A primary sense has no editorial decision')
    retired = {k for k,v in catalog.items() if v['publication']=='retired'}
    mapped = set()
    for item in rows('sense-history.tsv'):
        old,new,op,why = (item[k] for k in ('old_id','new_id','operation','reason'))
        if (old not in retired or not why.strip() or (op=='retire') != (not new)
                or (new and (new not in catalog or catalog[new]['word']!=catalog[old]['word'] or new==old))):
            raise ValueError(f'Invalid migration: {item}')
        mapped.add(old)
        db.execute('INSERT INTO sense_history VALUES(?,?,?,?)',(old,new or None,op,why))
    if retired != mapped:
        raise ValueError('Retired senses need an explicit migration record')
    # Order published senses by the editorial catalog, leaving every draft slot intact.
    slots = defaultdict(list)
    for word,order in db.execute('SELECT word,display_order FROM public_sense ORDER BY word,display_order DESC'):
        slots[word].append(order)
    public = {}
    for sid,item in catalog.items():
        if item['publication'] == 'public':
            word = item['word']
            public[sid] = (word,item['pos'])
            order = slots[word].pop()
            db.execute('UPDATE sense SET display_order=? WHERE id=? AND display_order!=?',(order,sid,order))
    pairs = set()
    for item in rows('sense-relations.tsv'):
        source,kind,target,phrase,credit = (item[k].strip() for k in ('source','kind','target','phrase','credit'))
        zh,note = item['phrase_zh'].strip(),item['note'].strip()
        if None in item or not credit or source not in public or (target and target not in public):
            raise ValueError(f'Unpublished relation or missing credit: {item}')
        if kind == 'collocation':
            word,pos = public[source]
            pattern = (r'(?<!\w)' + re.escape(word) + r's?(?!\w)' if pos == 'n'
                       else target_pattern(word,source))
            if (not re.search(pattern,phrase,re.I) or re.search('[一-鿿~]',phrase)
                    or not re.search('[一-鿿]',zh) or '  ' in phrase):
                raise ValueError(f'Invalid bilingual phrase: {item}')
        else:
            if not target or public[target][0] == public[source][0]:
                raise ValueError(f'Same word on both sides: {item}')
            pairs.add((source,kind,target))
        db.execute('INSERT INTO sense_relation VALUES(?,?,?,?,?,?,?)',
                   (source,kind,target or None,phrase or None,credit,zh or None,note or None))
    for source,kind,target in pairs:
        if (target,kind,source) not in pairs:
            raise ValueError(f'Missing reverse {kind}: {source} {target}')


def target_pattern(word, sense_id):
    # The grammatical construction is "be going to", not the infinitive "go".
    if sense_id == 'e7066317c66e9b7faa76a3a5':
        return r"\bgoing\s+to\b"
    return r'(?<!\w)' + re.escape(word) + r'(?!\w)'


def add_examples(db, uid):
    count = 0
    existing = {en.lower().strip().rstrip('.!?') for en, in db.execute('SELECT en FROM example')}
    for row in rows('additional-examples.tsv'):
        sid, word, pos, gloss, level, en, zh = (row[k] for k in
            ('sense_id','word','pos','gloss','level','en','zh'))
        target = db.execute("""SELECT word,pos,gloss FROM public_sense
            WHERE id=? AND priority!='secondary' AND NOT EXISTS
            (SELECT 1 FROM example_link WHERE sense_id=?)""", (sid,sid)).fetchone()
        if target != (word,pos,gloss):
            raise ValueError(f'Changed, hidden or already covered target: {sid} {word}')
        key = en.lower().strip().rstrip('.!?')
        if (not re.search(target_pattern(word,sid),en,re.I) or re.search('[一-鿿]',en)
                or not re.search('[一-鿿]',zh) or key in existing):
            raise ValueError(f'Invalid additional example: {sid} {word}')
        existing.add(key)
        # Like first examples, only a matching published snapshot can promote a candidate.
        db.execute("UPDATE sense SET priority='main', evidence='reviewed' WHERE id=? AND priority!='main'", (sid,))
        eid = uid('example',en,zh)
        db.execute("INSERT INTO example VALUES(?,?,?,?,?,?)",
                   (eid,en,zh,'additional-1','advanced' if level in ('B2','C1','C2') else 'basic',level))
        db.execute("INSERT INTO example_link VALUES(?,?)",(sid,eid))
        count += 1
    return count
