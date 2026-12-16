"""Offline only. Usage: python -B scripts/build-learning.py .next/cache"""
from pathlib import Path
from collections import defaultdict, Counter
import csv, hashlib, json, re, sqlite3, sys, zipfile, shutil

root = Path(__file__).resolve().parents[1]
src = Path(sys.argv[1])
out = root / 'resources'
licenses = root / 'public/licenses'
def ro(path):
    return sqlite3.connect(path.as_uri() + '?mode=ro', uri=True)
def read(name):
    return json.loads((root/'src/lib'/f'{name}.json').read_text('utf8'))

lex = ro(out/'lexicon.sqlite')
original = ro(root/'data/ecdict.db')
books = dict(lex.execute("SELECT word,books FROM entry WHERE books!='' ORDER BY word"))
pilot, gloss, levels = map(read, ['learning-sample','pilot-zh','word-levels'])
assert len(books)==15116 and set(gloss)==set(pilot)
gloss.update(read("core-zh-edits"))
files = ['cmn-eng.zip','en_US.txt','en_UK.txt','LICENSE','ipa-us','ipa-uk','cmudict']
hashes = {p:hashlib.sha256((src/p).read_bytes()).hexdigest() for p in files}
data = {}
forms = defaultdict(set)
issues = defaultdict(list)
def clean(w, raw):
    lines = list(filter(None, map(str.strip, raw.replace('\\n','\n').splitlines())))
    groups = defaultdict(list)
    special = []
    for line in lines:
        if line.startswith('['):
            special.append(line)
            continue
        match = re.match(r'^([a-z]+)\.\s*(.*)$',line)
        pos, value = match.groups() if match else ('',line)
        pos = {'vt':'v','vi':'v','a':'adj','ad':'adv'}.get(pos,pos)
        for v in re.split(r'[,，]\s*(?![^()（）]*[)）])',value):
            v=v.strip()
            if v and v not in groups[pos]: groups[pos].append(v)
    general = '；'.join((pos+'. ' if pos else '')+'，'.join(v) for pos,v in groups.items() if v)
    zh = gloss.get(w) or general or '；'.join(special)
    if not general and w not in gloss: issues[w].append('仅专业释义')
    if not re.search('[一-龥]',zh): issues[w].append('无汉字')
    if len(zh)>60: issues[w].append('过长')
    if re.search(r'[\ue000-\uf8ff�]|\.{3,}|\\[a-z]',zh): issues[w].append('疑似占位或异常字符')
    if len(lines)>3: issues[w].append('原先截断')
    return zh, '；'.join(special) if general else '', '；'.join(lines[:3])

for w in books:
    row = original.execute("""SELECT translation,exchange,definition FROM stardict
        WHERE lower(word)=? AND sw=? AND translation!='' ORDER BY word=? DESC LIMIT 1""",(w,w,w)).fetchone()
    if not row:
        row=original.execute("SELECT translation,exchange,definition FROM stardict WHERE lower(word)=? AND translation!='' LIMIT 1",(w,)).fetchone()
    if not row: raise ValueError(w)
    raw, exchange, en = row
    data[w]=clean(w,raw)
    if not en: issues[w].append('缺词典英文释义')
    for part in (exchange or '').split('/'):
        kind,_,form=part.partition(':')
        if kind in ('3','s','i','p','d') and form in (w+'s',w+'es',w+'ing',w+'ed') and form not in books:
            forms[form].add(w)
for form in list(forms):
    if len(forms[form])!=1: del forms[form]

# Keep IPA releases separate, in their original plain-text format.
ipa={}
for code in ('US','UK'):
    found={}
    for line in (src/f'en_{code}.txt').read_text('utf-8-sig').splitlines():
        word,sep,value = line.partition('\t')
        if sep and word in books and re.fullmatch(r'/[^/\s]+/(?:, /[^/\s]+/)*',value):
            found[word]=value
    assert len(found)>6000
    ipa[code]=found
    (licenses/f'ipa-{code}-data.txt').write_text(''.join(w+'\t'+found[w]+'\n' for w in sorted(found)),encoding='utf8')
for name in files[3:]:
    shutil.copyfile(src/name,licenses/('ipa-dict.txt' if name=='LICENSE' else name+'.txt'))

with zipfile.ZipFile(src/'cmn-eng.zip') as archive:
    pairs=archive.read('cmn.txt').decode('utf-8-sig').splitlines()
    (licenses/'manythings.txt').write_bytes(archive.read('_about.txt'))
pool=defaultdict(list)
seen=set()
for line in pairs:
    en,zh,credit=line.split('\t')
    if 'CC-BY 2.0 (France)' not in credit or len(re.findall(r'#\d+',credit))!=2:continue
    terms=re.findall(r"[a-z]+(?:'[a-z]+)?",en.lower())
    n=len(terms)
    if not 6<=n<=22 or not 4<=len(zh)<=80 or not re.search('[一-龥]',zh): continue
    if not re.fullmatch(r"[A-Z][A-Za-z ',\-]+[.?!]",en) or en.lower() in seen: continue
    if re.search(r'[\uFFFD<>]|https?://',zh) or re.search(r'\b(kill|suicide|rape|sex|shit|fuck|murder|gun|die|drugs|hate|stupid)\w*\b',en,re.I):continue
    seen.add(en.lower())
    targets={w if w in books else next(iter(forms[w])) for w in terms if w in books or w in forms}
    for w in targets:
        others=[t for t in terms if t!=w]
        hard=sum(not any(x[:2] in ('A1','A2','B1') for x in levels.get(t,[])) for t in others)
        if n<=12 and hard>2:continue
        slot='basic' if n<=12 else 'advanced'
        cost=(0 if w in terms else 4)+hard+abs(n-(9 if slot=='basic' else 15))
        pool[w,slot].append((cost,en,zh,credit))

# Pick scarce candidates first. A single translation pair cannot fill dozens of cards.
chosen={}
used=set()
for key in sorted(pool,key=lambda k:(len(pool[k]),k)):
    if key[0] in pilot:continue
    for cost,en,zh,credit in sorted(pool[key]):
        if en.lower() in used:continue
        used.add(en.lower())
        chosen[key]=(en,zh,credit)
        break
tmp=out/'learning.tmp'
db=sqlite3.connect(tmp)
db.executescript("""
DROP TABLE IF EXISTS content;
DROP TABLE IF EXISTS candidate;
DROP TABLE IF EXISTS provenance;
CREATE TABLE content(word TEXT PRIMARY KEY,zh TEXT,extra TEXT,flags TEXT,legacy TEXT);
CREATE TABLE candidate(word TEXT,slot TEXT,en TEXT,zh TEXT,credit TEXT,PRIMARY KEY(word,slot));
CREATE TABLE provenance(file TEXT PRIMARY KEY,sha256 TEXT);
""")
db.executemany('INSERT INTO provenance VALUES(?,?)',hashes.items())
db.executemany('INSERT INTO candidate VALUES(?,?,?,?,?)',[(w,s,*v) for (w,s),v in sorted(chosen.items())])
stats=Counter()
report=root/'docs/词库缺口.csv'
with report.open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.writer(f)
    writer.writerow(['单词','词书','中文检查','分级','美音','英音','基础句','进阶句','单词录音','例句录音'])
    for w in books:
        zh,extra,old=data[w]
        db.execute('INSERT INTO content VALUES(?,?,?,?,?)',(w,zh,extra,'、'.join(issues[w]),old))
        stats['zh_changed']+=zh!=old
        stats['extra']+=bool(extra)
        stats['flags']+=bool(issues[w])
        stats.update(issues[w])
        stats['level']+=w in levels
        statuses=[]
        for code in ('US','UK'):
            val=ipa[code].get(w,'')
            state='样板' if w in pilot else '缺失' if not val else '多读音' if ', ' in val else '单读音'
            statuses.append(state)
            stats[code+'_'+state]+=1
        stats['both']+='缺失' not in statuses
        stats['both_single']+=not ({'缺失','多读音'} & set(statuses))
        slots=[]
        for slot in ('basic','advanced'):
            state='样板' if w in pilot else '待审核' if (w,slot) in chosen else '缺失'
            stats[slot+'_'+state]+=1
            slots.append(state)
        writer.writerow([w,books[w],'、'.join(issues[w]) or '无规则告警','/'.join(sorted(set(x[:2] for x in levels.get(w,[])))) or '未分级',*statuses,*slots,'待生成','待生成'])
db.commit()
assert db.execute("PRAGMA integrity_check").fetchone()[0]=='ok'
db.close()
tmp.replace(out/'learning.sqlite')
stats.update(dict(words=len(books),pairs=len(pairs),filtered_pairs=len(seen),unique_candidates=len(chosen),word_chars=2*sum(map(len,books)),candidate_chars=2*sum(len(x[0]) for x in chosen.values())))
(out/'coverage.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2)+'\n','utf8')
print(json.dumps(stats,ensure_ascii=False))
