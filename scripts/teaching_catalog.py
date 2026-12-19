"""Build the teaching tiers and the static client projection from stable sense IDs."""
from collections import defaultdict
from sense_catalog import rows


def decisions(db):
    labels, previous = {}, {}
    eligible = defaultdict(set)
    drafts = set()
    for word, pos, gloss, sid, publication in db.execute("""
        SELECT word,pos,gloss,id,publication FROM sense JOIN headword USING(word)
        WHERE official=1 AND ((publication='public' AND review IN ('local','verified'))
        OR (publication='draft' AND review='pending')) ORDER BY word,display_order"""):
        eligible[word].add(sid)
        if publication == 'draft':
            drafts.add(word)
        if publication == 'public':
            prefix = '、' if previous.get(word)==pos else ('；' if word in labels else '') + pos + '. '
            labels[word] = labels.get(word, '') + prefix + gloss
            previous[word] = pos
    remaining = {w for w, in db.execute('SELECT word FROM headword WHERE official=1')}
    for file, retained in [('teaching-retained.tsv', True), ('teaching-display.tsv', False)]:
        for row in rows(file):
            word = row['word']
            label = row['standard_zh' if retained else 'standard']
            if word not in remaining or labels.get(word)!=label or None in row:
                raise ValueError(f'Duplicate or stale teaching decision: {word}')
            remaining.remove(word)
            if retained:
                if word in drafts:
                    raise ValueError(f'Assign teaching tiers before adding senses: {word}')
                yield (word,label,label,''), [(sid,'core') for sid in sorted(eligible[word])]
                continue
            core, extra = row['core_ids'].split(), row['extra_ids']
            extra = [] if extra=='-' else extra.split()
            if (not core or not row['core'] or (extra and not row['extra'])
                    or len(core)+len(extra)!=len(eligible[word]) or set(core+extra)!=eligible[word]):
                raise ValueError(f'Missing, duplicate or foreign teaching ID: {word}')
            yield (word,label,row['core'],row['extra']), (
                [(sid,'core') for sid in core] + [(sid,'extra') for sid in extra])
    if remaining:
        raise ValueError(f'Missing teaching decisions: {sorted(remaining)[:10]}')


def build_teaching(db):
    db.execute("""CREATE TABLE teaching_entry(
        word TEXT PRIMARY KEY REFERENCES headword(word), standard TEXT NOT NULL,
        core TEXT NOT NULL, extra TEXT NOT NULL)""")
    db.execute("""CREATE TABLE teaching_sense(
        sense_id TEXT PRIMARY KEY REFERENCES sense(id),
        tier TEXT NOT NULL CHECK(tier IN ('core','extra')))""")
    for entry, ids in decisions(db):
        db.execute('INSERT INTO teaching_entry VALUES(?,?,?,?)',entry)
        db.executemany('INSERT INTO teaching_sense VALUES(?,?)',ids)
    db.execute("""CREATE VIEW teaching_coverage AS
        SELECT s.word,s.pos,s.gloss,t.sense_id,t.tier,s.publication,s.review,
        (SELECT count(*) FROM example_link l WHERE l.sense_id=s.id) AS examples
        FROM teaching_sense t JOIN sense s ON s.id=t.sense_id""")
    build_supplements(db)
    return coverage_counts(db)


def coverage_counts(db):
    counts = dict(db.execute("""SELECT tier,count(*) FROM teaching_coverage GROUP BY tier"""))
    counts.update(db.execute("""SELECT 'missing_'||tier,count(*) FROM teaching_coverage
        WHERE examples=0 GROUP BY tier"""))
    counts['multiple_words'] = db.execute("""SELECT count(*) FROM
        (SELECT word FROM teaching_coverage GROUP BY word HAVING count(*)>1)""").fetchone()[0]
    counts.update(db.execute("SELECT 'level_'||level,count(*) FROM teaching_dictionary GROUP BY level"))
    return counts


def projection(db):
    return {word:[standard,core]+([extra] if extra else [])
            for word,standard,core,extra in db.execute("""
                SELECT word,standard,core,extra FROM teaching_entry
                WHERE standard!=core OR extra!='' ORDER BY word""")}


def supplements(db):
    senses = {sid:(w,p,g,t) for sid,w,p,g,t in db.execute(
        'SELECT sense_id,word,pos,gloss,tier FROM teaching_coverage')}
    for name, field, table in [('levels','level','teaching_special'),
                               ('ipa','us','teaching_pronunciation')]:
        for r in rows(f'teaching-{name}.tsv'):
            sid = r['id']
            if (senses[sid][:3] != (r['word'],r['pos'],r['gloss']) or not r[field]
                    or field=='level' and (senses[sid][3]!='extra' or r[field]!='3')):
                raise ValueError(f'Invalid {name} snapshot: {sid}')
            yield table, (sid, int(r[field]) if field=='level' else r[field])
    for r in rows('teaching-inflections.tsv'):
        yield 'teaching_inflection', (r['word'],r['lemma'],r['form'],None if r['us']=='-' else r['us'])
    for r in rows('teaching-phrases.tsv'):
        yield 'teaching_phrase', (r['word'],r['phrase'],r['meaning'])


def build_supplements(db):
    db.execute("""CREATE TABLE teaching_special(
        sense_id TEXT PRIMARY KEY REFERENCES teaching_sense(sense_id),level INTEGER NOT NULL CHECK(level=3))""")
    db.execute("""CREATE TABLE teaching_pronunciation(
        sense_id TEXT PRIMARY KEY REFERENCES teaching_sense(sense_id),us TEXT NOT NULL)""")
    db.execute("""CREATE TABLE teaching_inflection(
        word TEXT NOT NULL REFERENCES teaching_entry(word),lemma TEXT NOT NULL REFERENCES teaching_entry(word),
        form TEXT NOT NULL,us TEXT,PRIMARY KEY(word,lemma,form))""")
    db.execute("""CREATE TABLE teaching_phrase(
        word TEXT NOT NULL REFERENCES teaching_entry(word),phrase TEXT NOT NULL,
        meaning TEXT NOT NULL,PRIMARY KEY(word,phrase))""")
    for table, values in supplements(db):
        db.execute(f"INSERT INTO {table} VALUES({','.join('?' for _ in values)})",values)
    db.execute("""CREATE VIEW teaching_dictionary AS
        SELECT c.*,CASE WHEN c.tier='core' THEN 1 ELSE coalesce(s.level,2) END AS level,p.us
        FROM teaching_coverage c LEFT JOIN teaching_special s USING(sense_id)
        LEFT JOIN teaching_pronunciation p USING(sense_id)""")
