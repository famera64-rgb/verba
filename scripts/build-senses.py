"""Rebuild offline, on a clean checkout, before packaging the release. No user data."""
from pathlib import Path
from teaching_catalog import build_teaching, projection
from sense_catalog import publish_catalog, add_examples
from sense_batch import triage, primary, display, examples
from collections import defaultdict, Counter
import json, csv, sqlite3, re, hashlib

ROOT = Path(__file__).resolve().parents[1]
R = ROOT / 'resources'
def read_db(name):
    return sqlite3.connect((R/name).as_uri()+'?mode=ro',uri=True)
def uid(*parts):
    return hashlib.sha256('\0'.join(parts).encode()).hexdigest()[:24]

words = {w:(zh,extra,flags) for w,zh,extra,flags in read_db("learning.sqlite").execute(
    'SELECT word,zh,extra,flags FROM content ORDER BY word')}
links = {w:json.loads(s) for w,s in read_db("lexicon.sqlite").execute("SELECT word,senses FROM entry")}
pilot = json.loads((ROOT/'src/lib/learning-sample.json').read_text("utf8"))
with (ROOT/'scripts/sense-edits.tsv').open(encoding='utf8') as src:
    edits = {row['word']:row for row in csv.DictReader(src,delimiter='\t')}
assert set(pilot)<=set(edits) and set(edits)<=set(links)
assert len(words)==15116 and len(pilot)==100

# Each alias group is an editorial hint only within one headword and one part of speech.
aliases = {}
for group in """减少 减轻 减弱
提高 提升
加大 增加 增大
放弃 抛弃 遗弃
维护 维持 保持
计划 打算
帮助 协助 援助
修理 维修 修补
普通的 一般的 平常的
开始 开端 起始
重要的 重大的
获得 得到 取得
可能性 可能
允许 准许 容许
允许的 许可的
改变 变化 变更
迅速的 快速的
鼓励 激励
结束 终止
不安的 窘迫的
使困窘 使窘迫
准确的 精确的
提供 供给
包含 包括
巨大 巨大的 庞大的
争论 争辩 辩论
缩短 使简短
回答 答复
想法 主意
诱拐 绑架
适当的 恰当的 合适的
明显的 显然的
美丽的 漂亮的
缺点 缺陷
破坏 毁坏
购买 买
建议 提议
方法 办法
支持 支援
促进 推动
表示 表达
减小 缩小
察觉 发觉
相同的 一样的
结果 后果
快乐的 高兴的
建立 创建
完成 做完
研究 研究工作
释放 放出
移动 移动位置
发生 出现
选择 挑选
检验 测试
足够的 充足的
使恶化 加剧
确认 证实
不同的 不一样的
疾病 病
不正确的 错误的
勇敢的 英勇的
能力 才能
消灭 消除
避免 避开
表达 传达
检查 查验
接受 接纳
无用的 没用的
给予 给
害怕 恐惧
发现 发觉
增加 增长
得到 获得
询问 问
完成 实现
保护 保护好
停止 停下
了解 知道
收集 搜集
尝试 试图
足够 充分
过时的 陈旧的
机会 时机
理解 了解
生产 制造
表示 表明
相似的 类似的
花费 耗费
紧张的 不安的
无拘束 放任
效率 效能""".splitlines():
    for a in group.split():
        aliases.setdefault(a,group.split()[0])
pos_map={'n':'n','v':'v','a':'adj','s':'adj','r':'adv'}
def parse(zh):
    pos='unknown'
    result=defaultdict(list)
    for part in zh.replace('\\r','').split('；'):
        match=re.match(r'^([a-z]+)\.\s*(.*)',part)
        if match: pos,part=match.groups()
        for token in re.split(r'[，;；](?![^()（）]*[)）])',part):
            item=token.strip().replace('...','……')
            if item and item not in result[pos]:
                result[pos].append(item)
    return result

parsed={w:parse(zh) for w,(zh,_,_) in words.items()}
def cluster(w,pos,items):
    # No transitive synonym closure. Another English lemma in the same synset
    # must independently support BOTH translations, in the same part of speech.
    groups=[]
    witnesses=[]
    for sense in links[w]:
        if pos_map.get(sense['pos'])!=pos: continue
        for other in sense['synonyms']:
            if other not in parsed or other==w: continue
            overlap=set(parsed[other].get(pos,[])).intersection(items)
            if len(overlap)>1 and sum(pos_map.get(x['pos'])==pos for x in links[other])==1:witnesses.append(overlap)
    for term in items:
        for g in groups:
            if all(aliases.get(term,term)==aliases.get(a,a) for a in g) or any(
                set(g+[term])<=ws for ws in witnesses):
                g.append(term)
                break
        else:
            groups.append([term])
    return groups

# Add independently reviewed meanings without replacing existing identifiers.
supplements={}
with (ROOT/'scripts/sense-supplements.tsv').open(encoding='utf8') as src:
    for row in csv.DictReader(src,delimiter='\t'):
        w=row['word']
        if None in row or not all(row.values()) or w not in words or w in pilot or w in supplements:
            raise ValueError(f'Unexpected supplemental headword: {w}')
        supplements[w]=row

def senses(w):
    if primary(w):
        yield (*primary(w), 'main', 'triage')
    if w in edits:
        for part in edits[w]['senses'].split('|'):
            pos,meaning=part.lstrip('~').split(' ',1)
            yield pos,meaning,('secondary' if part.startswith('~') else 'main'),'edited'
    else:
        by_pos=Counter(pos_map.get(s['pos']) for s in links[w])
        for pos,items in parsed[w].items():
            groups=cluster(w,pos,items)
            for i,g in enumerate(groups):
                # First cluster for each supported POS is a planning estimate,
                # not a frequency claim. Ambiguous additional glosses stay pending.
                priority='candidate' if i==0 and (by_pos[pos] or pos in ('pron','det','prep','conj','art','aux','num','interj')) else 'pending'
                if pos=='unknown' or g[0].startswith('[') or '的过去式' in g[0] or '的复数' in g[0]:
                    priority='pending'
                evidence='single' if by_pos[pos]==1 and len(groups)==1 else 'rule'
                yield pos,'，'.join(g),priority,evidence
    if w in supplements:
        yield supplements[w]['pos'],supplements[w]['gloss'],'main','supplement'
    if w in words and words[w][1]:
        for part in words[w][1].split('；'):
            if part:yield 'domain',part,'secondary','dictionary'

dest=R/'senses.sqlite'
temp=dest.with_suffix('.tmp')
db=sqlite3.connect(temp)
db.executescript("""
PRAGMA foreign_keys=ON;
DROP VIEW IF EXISTS teaching_dictionary;
DROP TABLE IF EXISTS teaching_special;
DROP TABLE IF EXISTS teaching_pronunciation;
DROP TABLE IF EXISTS teaching_inflection;
DROP TABLE IF EXISTS teaching_phrase;
DROP VIEW IF EXISTS teaching_coverage;
DROP TABLE IF EXISTS teaching_sense;
DROP TABLE IF EXISTS teaching_entry;
DROP TABLE IF EXISTS triage;
DROP VIEW IF EXISTS public_sense;
DROP TABLE IF EXISTS sense_relation;
DROP TABLE IF EXISTS sense_history;
DROP TABLE IF EXISTS example_link;
DROP TABLE IF EXISTS example;
DROP TABLE IF EXISTS sense;
DROP TABLE IF EXISTS headword;
CREATE TABLE headword(word TEXT PRIMARY KEY, official INTEGER, original TEXT NOT NULL, flags TEXT NOT NULL, public_zh TEXT);
CREATE TABLE sense(id TEXT PRIMARY KEY, word TEXT REFERENCES headword(word), pos TEXT NOT NULL,
    gloss TEXT NOT NULL, priority TEXT CHECK(priority IN ('main','secondary','candidate','pending')),
    evidence TEXT NOT NULL, display_order INTEGER NOT NULL,
    review TEXT NOT NULL DEFAULT 'unreviewed' CHECK(review IN ('unreviewed','pending','local','verified')),
    publication TEXT NOT NULL DEFAULT 'draft' CHECK(publication IN ('draft','public','retired')),
    CHECK(publication!='public' OR review IN ('local','verified')), UNIQUE(word,pos,gloss));
CREATE TABLE triage(word TEXT PRIMARY KEY REFERENCES headword(word), category TEXT NOT NULL,
    suggestion TEXT NOT NULL, related TEXT, public_zh TEXT);
CREATE INDEX sense_for_word ON sense(word,display_order);
CREATE TABLE example(id TEXT PRIMARY KEY,en TEXT NOT NULL,zh TEXT NOT NULL,source TEXT NOT NULL,
    difficulty TEXT NOT NULL,cefr TEXT CHECK(cefr IN ('A1','A2','B1','B2','C1','C2')));
CREATE TABLE example_link(sense_id TEXT REFERENCES sense(id),example_id TEXT REFERENCES example(id),
    PRIMARY KEY(sense_id,example_id));
""")
merged=0
for w in sorted(set(words)|set(pilot)):
    zh,_,flags=words.get(w,('','',''))
    public_zh=None
    if w in supplements:
        r=supplements[w]
        public_zh=r['pos']+'. '+r['gloss']
        if r['also']!='-':
            public_zh+='；'+r['also']
    db.execute("INSERT INTO headword VALUES(?,?,?,?,?)",(w,w in words,zh,flags,public_zh))
    if w in triage:
        r=triage[w]
        db.execute("INSERT INTO triage VALUES(?,?,?,?,?)",(w,r['category'],r['gloss'],r['reference'],
                   display(w,zh) if primary(w) else None))
    ids=[]
    seen=set()
    for pos,meaning,tier,basis in senses(w):
        if (pos,meaning) in seen:
            if basis=='supplement':
                raise ValueError(f'Existing sense for {w}: use its original identifier')
            continue
        seen.add((pos,meaning))
        sid=uid('sense',w,pos,meaning)
        db.execute("INSERT INTO sense(id,word,pos,gloss,priority,evidence,display_order) VALUES(?,?,?,?,?,?,?)",(sid,w,pos,meaning,tier,basis,len(ids)))
        ids.append(sid)
    assert ids,w
    if w not in edits and not primary(w):
        merged+=sum(map(len,parsed[w].values()))-sum(p!='domain' for p,m in seen)+int(w in supplements)
    if w in pilot:
        for slot in ('basic','advanced'):
            ex=pilot[w][slot]
            eid=uid('example',ex['en'],ex['zh'])
            n=int(edits[w][slot])
            assert 1<=n<=len(ids) and re.search(r'(?<!\w)'+re.escape(w)+r'(?!\w)',ex['en'],re.I),w
            db.execute("INSERT INTO example VALUES(?,?,?,?,?,NULL)",(eid,ex['en'],ex['zh'],'pilot-1',slot))
            db.execute("INSERT INTO example_link VALUES(?,?)",(ids[n-1],eid))
assert db.execute("SELECT count(*) FROM triage").fetchone()[0]==749
for ex in examples:
    w=ex['word']
    assert primary(w) and ex['zh'] and re.search(r'(?<!\w)'+re.escape(w)+r'(?!\w)',ex['en'],re.I),w
    sid=uid('sense',w,*primary(w))
    eid=uid('example',ex['en'],ex['zh'])
    db.execute("INSERT INTO example VALUES(?,?,?,?,?,?)",(eid,ex['en'],ex['zh'],'original-1',
               'advanced' if ex['level'] in ('B2','C1','C2') else 'basic',ex['level']))
    db.execute("INSERT INTO example_link VALUES(?,?)",(sid,eid))
publish_catalog(db)
# Publish only the reviewed snapshot. Never resolve a changed ID by word alone.
covered_words={w for w, in db.execute("SELECT DISTINCT word FROM sense JOIN example_link ON id=sense_id")}
sentences={en.casefold() for en, in db.execute("SELECT en FROM example")}
reviewed=0
planned_rows={}
with (ROOT/'docs/例句补齐计划.csv').open(encoding='utf-8-sig',newline='') as src:
    for item in csv.DictReader(src):
        key=(f"batch-{int(item['批次']):02}",item['批内序号'])
        if key in planned_rows:
            raise ValueError(f'Duplicate plan row: {key}')
        planned_rows[key]=item['单词']
released=set()
with (ROOT/'scripts/reviewed-examples.tsv').open(encoding='utf8', newline='') as src:
    for row in csv.DictReader(src, delimiter='\t'):
        w,sid,en,zh,level=(row[k] for k in ('word','sense_id','en','zh','level'))
        batch=row['batch']
        if batch.startswith('batch-'):
            key=(batch,row['row'])
            if planned_rows.get(key)!=w:
                raise ValueError(f'Unexpected target: {key}, {w}')
            released.add(key)
        elif batch not in ('300','2000','new'):
            raise ValueError(f'Unknown batch {batch}')
        target=db.execute("SELECT word,pos,gloss FROM public_sense WHERE id=? AND priority!='secondary'",(sid,)).fetchone()
        if target!=(w,row['pos'],row['gloss']) or w not in words:
            raise ValueError(f"Review changed sense for {w}: {sid}")
        if w in covered_words or en.casefold() in sentences:
            raise ValueError(f"Duplicate first example: {w}")
        if level not in ('A1','A2','B1','B2','C1','C2'):
            raise ValueError(f"Invalid example level for {w}: {level}")
        if (not re.search(r'(?<!\w)'+re.escape(w)+r'(?!\w)',en,re.I)
                or re.search('[一-鿿]',en) or not re.search('[一-鿿]',zh)):
            raise ValueError(f"Invalid bilingual example: {w}")
        db.execute("UPDATE sense SET priority='main', evidence='reviewed' WHERE id=? AND priority!='main'",(sid,))
        eid=uid('example',en,zh)
        db.execute("INSERT INTO example VALUES(?,?,?,?,?,?)",(eid,en,zh,'reviewed-1',
                   'advanced' if level in ('B2','C1','C2') else 'basic',level))
        db.execute("INSERT INTO example_link VALUES(?,?)",(sid,eid))
        covered_words.add(w)
        sentences.add(en.casefold())
        reviewed+=1
if len(set(planned_rows.values()))!=len(planned_rows):
    raise ValueError('Repeated word in the first-example plan')
if (set(words)-covered_words)!={w for key,w in planned_rows.items() if key not in released}:
    raise ValueError('Planned and actual outstanding words differ')
# Keep original planning coordinates when a delivery skips unresolved words.
held=set()
with (ROOT/'scripts/example-holds.tsv').open(encoding='utf8', newline='') as src:
    for item in csv.DictReader(src, delimiter='\t'):
        key=(f"batch-{int(item['batch']):02}",item['row'])
        if (planned_rows.get(key)!=item['word'] or not item['reason'].strip()
                or key in held or key in released):
            raise ValueError(f'Invalid example hold: {key}')
        held.add(key)
eligible=[key for key in planned_rows if key not in held]
if released!=set(eligible[:len(released)]) or (len(released)%2000 and len(released)!=len(eligible)):
    raise ValueError('Incomplete delivery or skipped first-example targets')
additional=add_examples(db,uid)
teaching_counts=build_teaching(db)
if db.execute("SELECT 1 FROM example_link WHERE sense_id NOT IN (SELECT id FROM public_sense)").fetchone():
    raise ValueError('Move or withdraw linked examples before withdrawing a sense')
db.commit()
assert not db.execute("PRAGMA foreign_key_check").fetchall()
assert db.execute("PRAGMA integrity_check").fetchone()[0]=='ok'
assert db.execute("SELECT COUNT(*) FROM example_link").fetchone()[0]==2*len(pilot)+len(examples)+reviewed+additional
assert not db.execute("SELECT 1 FROM example_link JOIN sense ON sense_id=id WHERE priority!='main'").fetchone()
agg=Counter()
missing_by_word=defaultdict(Counter)
for word,tier in db.execute('SELECT word,tier FROM teaching_coverage WHERE examples=0'):
    missing_by_word[word][tier]+=1
report=ROOT/'docs/词义规划.csv'
with report.open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.writer(f,lineterminator='\n')
    writer.writerow(['单词','优先义（编排）','优先义（规则估计）','待判别','次要或专业义','已有例句覆盖义数','规则估算（含未审候选）','复核原因','重点义无公共句','展开义无公共句'])
    for w in words:
        rows=db.execute("""SELECT pos,gloss,priority,evidence,EXISTS(SELECT 1 FROM example_link WHERE sense_id=id)
            FROM sense WHERE word=? ORDER BY display_order""",(w,)).fetchall()
        sets=defaultdict(list)
        for p,m,t,b,linked in rows:
            sets[t].append(p+'. '+m if p not in ('domain','unknown') else m)
            agg[t]+=1
            if linked:agg['covered_'+t]+=1
            if b=='single' and t=='candidate':agg['single']+=1
        flags=words[w][2].split('、') if words[w][2] and w not in edits else []
        count=len(sets['main'])+len(sets['candidate'])
        covered=sum(linked for _,_,t,_,linked in rows if t in ('main','candidate'))
        if not count:flags.append('主要义待选')
        if sets['pending']:flags.append('词义边界待核')
        if w in edits:agg['edited_words']+=1
        if not count:agg['unassigned']+=1
        if not flags:agg['no_flags']+=1
        required=max(1,count)-covered
        agg['planned']+=required
        writer.writerow([w,*[' ｜ '.join(sets[k]) for k in ('main','candidate','pending','secondary')],covered,required,'、'.join(flags),
                         missing_by_word[w]['core'],missing_by_word[w]['extra']])
agg['merged']=merged
agg['words']=len(words)
agg['triage_published']=db.execute("SELECT count(public_zh) FROM triage").fetchone()[0]
agg['original_examples']=len(examples)
agg['reviewed_examples']=reviewed
agg['additional_examples']=additional
agg['minimum']=len(set(words)-covered_words)
agg.setdefault('unassigned',0)
agg['sample_links']=db.execute("SELECT COUNT(*) FROM example_link JOIN sense ON sense.id=sense_id JOIN headword USING(word) JOIN example e ON e.id=example_id WHERE official=1 AND e.source='pilot-1'").fetchone()[0]
assert agg['planned']==agg['main']+agg['candidate']+agg['unassigned']-agg['covered_main']
agg['teaching']=teaching_counts
client=projection(db)
db.close()
temp.replace(dest)
(ROOT/'src/lib/teaching-glosses.json').write_text('{\n'+',\n'.join(
    '  '+json.dumps(w)+': '+json.dumps(v,ensure_ascii=False) for w,v in client.items())+'\n}\n',encoding='utf8')
print(dict(agg))
(R/'sense-stats.json').write_text(json.dumps(agg,indent=2)+'\n',encoding='utf8')
