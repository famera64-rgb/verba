"""Read-only audit of display text against the example catalog. No automatic sense matching."""
import argparse
import csv
import hashlib
import json
import re
import sqlite3
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT/'resources/senses.sqlite'
MARKER = re.compile(r'^(?:[a-z]+\./)*[a-z]+\. ')
# Review lexical classes separately. Function words and phrase notes need human review.
CLASSES = {'n', 'v', 'adj', 'adv'}


def classes(text):
    result = set()
    for segment in text.split('；'):
        marker = MARKER.match(segment)
        if marker:
            result.update(marker[0].strip().replace('.', '').split('/'))
    return result & CLASSES


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, help='Optional directory for review sheets')
    out = parser.parse_args().out
    teaching = json.loads((ROOT/'src/lib/teaching-glosses.json').read_text(encoding='utf8'))
    with (ROOT/'scripts/teaching-retained.tsv').open(encoding='utf8') as f:
        for row in csv.DictReader(f, delimiter='\t'):
            word, zh = row['word'], row['standard_zh']
            if word in teaching:
                raise ValueError(f'Duplicate decision: {word}')
            teaching[word] = [zh, zh]
    db = sqlite3.connect(DB.as_uri()+'?mode=ro', uri=True)
    version = hashlib.sha256(DB.read_bytes()).hexdigest()
    official = {w for w, in db.execute('SELECT word FROM headword WHERE official=1')}
    if official != set(teaching):
        raise ValueError('Vocabulary and decisions differ')
    live, pending = defaultdict(set), defaultdict(set)
    examples, targets, review = [], [], []
    for word, pos, gloss, sid, en, zh in db.execute("""
        SELECT s.word,s.pos,s.gloss,s.id,e.en,e.zh FROM public_sense s
        JOIN headword h USING(word) LEFT JOIN example_link l ON l.sense_id=s.id
        LEFT JOIN example e ON e.id=l.example_id WHERE h.official=1
        ORDER BY s.word,s.display_order,e.id"""):
        if not en or not zh:
            raise ValueError(f'Missing published example: {word} {sid}')
        live[word].add(pos)
        if teaching[word][0] != teaching[word][1] or len(teaching[word])==3:
            examples.append([word,teaching[word][1],pos,gloss,sid,en,zh])
    coverage = []
    for word,pos,gloss,sid,tier,publication,count in db.execute('''
        SELECT word,pos,gloss,sense_id,tier,publication,examples FROM teaching_coverage
        ORDER BY tier,word,pos,sense_id'''):
        if publication=='draft':
            if count:
                raise ValueError(f'Draft already linked: {sid}')
            if tier=='core':
                pending[word].add(pos)
            targets.append([word,pos,gloss,sid,teaching[word][1],'待复核，未发布',version])
        coverage.append([word,pos,gloss,'重点' if tier=='core' else '展开',
                         '公开' if publication=='public' else '待审',count,sid,version])
    for tier in ('重点','展开'):
        group = [r for r in coverage if r[3]==tier]
        print(f'{tier} {len(group)} 项，未关联公共句 {sum(not r[5] for r in group)} 项')
    forms = {}
    with (ROOT/'scripts/teaching-forms.tsv').open(encoding='utf8') as f:
        for row in csv.DictReader(f, delimiter='\t'):
            key = row['word'], row['pos']
            if key in forms or row['lemma'] not in official or not row['form']:
                raise ValueError(f'Invalid form decision: {row}')
            forms[key] = row['lemma'], row['form']
    secondary = {(w,p): g for w,p,g in db.execute("""
        SELECT word,pos,gloss FROM sense WHERE priority='secondary'
        AND evidence='edited' AND publication='draft'
        GROUP BY word,pos HAVING count(*)=1""")}
    for word in sorted(official):
        core = teaching[word][1]
        for pos in sorted(classes(core)-live[word]-pending.get(word, set())):
            key = word, pos
            if key in forms:
                lemma, form = forms.pop(key)
                reason = f'{lemma} 的{form}，先核对原形，不自动复用例句'
            elif key in secondary:
                reason = '原目录列为次要义，暂不提升：' + secondary[key]
            else:
                reason = '待人工辨别'
            review.append([word,pos,core,teaching[word][0],reason])
    if forms:
        raise ValueError(f'Recheck stale form decisions: {sorted(forms)}')
    print(f'正式词 {len(official)}，草稿 {len(targets)} 项 / {len({r[0] for r in targets})} 词')
    print(f'重点释义中缺少同词性公开句且未登记草稿 {len(review)} 组 / {len(set(r[0] for r in review))} 词')
    print('句数按词义编号统计。另列词性缺口和词形，不自动认定义项或复用旧句。')
    if out:
        out.mkdir(parents=True,exist_ok=True)
        for name,fields,rows in [
            ('分层词义与例句','单词 词性 词义 教学层级 状态 公共句数 稳定编号 词库SHA256',coverage),
            ('待复核义项','单词 词性 义项 稳定编号 默认展示 状态 词库SHA256',targets),
            ('待辨别词性','单词 待核词性 默认展示 原目录 处理说明',review),
            ('调整词条原句','单词 默认展示 原句词性 原句词义 稳定编号 英文 中文',examples)]:
            with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
                writer = csv.writer(f)
                writer.writerow(fields.split())
                writer.writerows(rows)


if __name__ == '__main__':
    main()
