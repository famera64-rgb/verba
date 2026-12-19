"""Offline comparison only. Neither lexical overlap nor lack of it proves semantic coverage."""
import argparse
import csv
import hashlib
import json
import re
import sqlite3
from collections import defaultdict, Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POS = dict(a='adj',s='adj',r='adv',vt='v',vi='v',ad='adv')
TAG = re.compile(r'^(adj|adv|n|v|vt|vi|a|ad|prep|pron|conj|interj|num|art|aux|int)\.',re.I)


def tokens(text):
    return {t.strip() for t in re.split('[,，、；;]',re.sub(r'（[^）]*）|\([^)]*\)','',text)) if t.strip()}


def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda:f.read(1048576),b''):
            h.update(block)
    return h.hexdigest()


def run(out):
    out.mkdir(parents=True,exist_ok=True)
    paths = [ROOT/'resources/senses.sqlite',ROOT/'resources/lexicon.sqlite',ROOT/'data/ecdict.db']
    db = sqlite3.connect(paths[0].as_uri()+'?mode=ro',uri=True)
    for name,path in zip(('lex','ec'),paths[1:]):
        db.execute('ATTACH ? AS '+name,(path.as_uri()+'?mode=ro',))
    db.execute('PRAGMA query_only=ON')
    refs = defaultdict(list)
    for word,zh in db.execute("""SELECT word,translation FROM ec.stardict
            WHERE lower(word) IN (SELECT word FROM teaching_entry)"""):
        refs[word.lower()].append(zh)
    senses = defaultdict(list)
    by_label = defaultdict(set)
    entries = list(db.execute("""SELECT word,core,extra,books,senses FROM teaching_entry
        JOIN lex.entry USING(word) ORDER BY word"""))
    for w,p,g,i,l,n in db.execute("""SELECT word,pos,gloss,sense_id,level,examples
            FROM teaching_dictionary ORDER BY word,level,sense_id"""):
        senses[w].append((p,g,i,l,n))
        for term in tokens(g):
            by_label[w,p,term].add(i)
    if len(entries)!=len(senses) or any(len(refs[w])!=1 for w in senses):
        raise ValueError('Missing or ambiguous dictionary headword')
    counts = Counter()
    with (out/'逐词对照.csv').open('w',encoding='utf-8-sig',newline='') as f, \
         (out/'英文义项线索.csv').open('w',encoding='utf-8-sig',newline='') as s, \
         (out/'旧句核对.csv').open('w',encoding='utf-8-sig',newline='') as e:
        words, clues, examples = map(csv.writer,(f,s,e))
        words.writerow(['单词','词书','重点','展开','义项数','ECDICT同词性同译词义数','英文候选数','英文其他词性','有直接中文线索的编号'])
        clues.writerow(['单词','OEWN编号','词性','同词性教学义项数','同义词中文译法相同的候选编号（仅线索）'])
        examples.writerow(['单词','旧句编号','父义编号','词性','释义','核对提示','其他候选编号'])
        for w,main,extra,books,raw in entries:
            counts['words']+=1
            matched = set()
            for line in refs[w][0].replace('\\n','\n').splitlines():
                m = TAG.match(line)
                if not m:
                    continue
                p = m[1].lower()
                for t in tokens(line[m.end():]):
                    matched.update(by_label.get((w,POS.get(p,p),t),()))
            counts['zh_hint_words']+=bool(matched)
            ow = json.loads(raw)
            counts['only_ecdict']+=not ow
            other = set()
            for syn in ow:
                counts['oewn']+=1
                p = POS.get(syn['pos'],syn['pos'])
                same = [(g,i) for k,g,i,_,_ in senses[w] if k==p]
                if not same:
                    other.add(p)
                links = {i for g,i in same for t in tokens(g) for alt in syn['synonyms']
                         if alt.lower()!=w and (alt.lower(),p,t) in by_label}
                counts['synonym_hint']+=bool(links)
                clues.writerow([w,syn['id'],p,len(same),' '.join(sorted(links))])
            counts['other_pos_words']+=bool(other)
            words.writerow([w,books,main,extra,len(senses[w]),len(matched),len(ow),
                            ' '.join(sorted(other)),' '.join(sorted(matched))])
        for w,eid,sid,p,g,zh in db.execute("""SELECT word,example_id,sense_id,pos,gloss,zh
                FROM public_sense s JOIN example_link ON s.id=sense_id
                JOIN example e ON e.id=example_id ORDER BY word,example_id"""):
            counts['sentences']+=1
            hit = any(t in zh for t in tokens(re.sub('[的使…于]','',g)))
            others = [i for _,gl,i,_,_ in senses.get(w,[]) if i!=sid
                      and any(len(t)>1 and t in zh for t in tokens(gl))]
            hint = '译文含本义用词' if hit else '译文含其他义项用词' if others else '无直接字面线索'
            counts[hint]+=1
            examples.writerow([w,eid,sid,p,g,hint,' '.join(others)])
    counts['sha256'] = {p.name:digest(p) for p in paths}
    (out/'统计.json').write_text(json.dumps(counts,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(counts)


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--out',type=Path,required=True)
    run(cli.parse_args().out)
