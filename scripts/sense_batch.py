"""Curated supplements only. Never merge study IDs, user examples or notes."""
import csv
from pathlib import Path

def read(name):
    with Path(__file__).with_name(name).open(encoding='utf8') as f:
        return list(csv.DictReader(f, delimiter='\t'))

rows = read('sense-triage.tsv')
triage = {r['word']: r for r in rows}
assert len(rows)==len(triage)==749
examples = read('sense-drafts.tsv') + read('sense-examples-002.tsv')
assert len({r['en'] for r in examples})==len(examples)
# Ambiguous abbreviations, variants, bound prefixes, unusual senses and uncertain
# spellings remain searchable in the editorial table, not released automatically.
pos = {c:'n' for c in 'n plural irregular special language people proper'.split()}
pos.update({c:'adj' for c in 'adj region degree form'.split()})
pos.update(v='v', verbform='v', adv='adv', conj='conj')
extra = {
    'feet':'n. 英尺', 'does':'v. 做（do 的第三人称单数）', 'media':'n. 媒体，传播媒介',
    'am':'v. 是（be 的第一人称单数）', 'are':'v. 是（be 的第二人称或复数形式）',
    'processing':'n. 加工', 'sales':'n. 销售，销售额；adj. 销售的',
    'studies':'n. 学业，学习', 'goods':'n. 商品，货物', 'scissors':'n. 剪刀',
    'books':'n. 书，书籍；v. 预订', 'blinds':'n. 百叶窗；v. 使看不见',
    'weekends':'n. 周末；adv. 在周末', 'proceeds':'n. 所得款项；v. 继续进行',
    'charges':'n. 费用，指控；v. 收费，充电', 'checks':'n. 检查，支票；v. 核对',
    'draws':'n. 平局；v. 画，吸引', 'figures':'n. 数字，人物；v. 认为',
    'pounds':'n. 英镑，磅；v. 连续猛击', 'marks':'n. 分数，标记；v. 标记',
    'subjects':'n. 科目，主题，主语', 'states':'n. 州，状态；v. 陈述',
    'issues':'n. 问题，期号；v. 发布', 'records':'n. 记录，唱片；v. 录制，记录',
    'tables':'n. 桌子，表格', 'forms':'n. 表格，形式；v. 形成',
    'tablets':'n. 平板电脑，药片', 'notes':'n. 笔记，便条，音符；v. 注意到',
    'graduates':'n. 毕业生；v. 毕业', 'interviews':'n. 面试，采访；v. 面试，采访',
    'plants':'n. 植物，工厂；v. 种植', 'articles':'n. 文章，物品，冠词',
    'doors':'n. 门，入口', 'keys':'n. 钥匙，关键，按键', 'tickets':'n. 票，罚单',
    'libraries':'n. 图书馆，程序库', 'facilities':'n. 设施，设备', 'download':'v. 下载；n. 下载文件',
    'photos':'n. 照片', 'photographs':'n. 照片；v. 拍照', 'approaches':'n. 方法，途径；v. 接近',
    'bands':'n. 乐队，带子，波段', 'blocks':'n. 街区，块；v. 阻挡', 
    'clubs':'n. 俱乐部，球杆', 'companies':'n. 公司，团体', 'contacts':'n. 联系人，接触；v. 联系',
    'contracts':'n. 合同；v. 收缩，感染', 'customers':'n. 顾客，客户', 'drinks':'n. 饮料；v. 喝',
    'drugs':'n. 药品，毒品', 'duties':'n. 职责，关税', 'features':'n. 特征，功能；v. 以……为特色',
    'floors':'n. 楼层，地板', 'groups':'n. 群体，小组', 'hits':'n. 热门作品，点击量；v. 击中',
    'instruments':'n. 仪器，乐器', 'lessons':'n. 课程，教训', 'lights':'n. 灯，灯光；v. 点燃',
    'materials':'n. 材料，资料', 'measures':'n. 措施，计量单位；v. 测量', 'parties':'n. 聚会，政党，当事方',
    'patterns':'n. 模式，图案', 'places':'n. 地方；v. 放置', 'positions':'n. 位置，职位，立场',
    'questions':'n. 问题；v. 质疑', 'results':'n. 结果，成绩',
    'rules':'n. 规则；v. 统治', 'sites':'n. 地点，网站', 'sources':'n. 来源，消息人士',
    'stations':'n. 车站，电台', 'stores':'n. 商店，储备；v. 储存', 'teams':'n. 队伍，团队',
    'temples':'n. 寺庙，太阳穴', 'trains':'n. 火车；v. 训练', 'types':'n. 类型；v. 打字',
    'wheels':'n. 车轮，轮子', 'workshops':'n. 研讨会，车间', 'purest':'adj. 最纯的，最纯粹的',
    'stronger':'adj. 更强壮的，更强烈的', 'myopic':'adj. 近视的，目光短浅的', 'second-hand':'adj. 二手的，间接的',
    'activities':'n. 活动', 'advantages':'n. 优点，优势', 'children':'n. 儿童，孩子们',
    'accommodations':'n. 住宿设施（美式用法）', 'aquifer':'n. 含水层',
}
def primary(w):
    r = triage.get(w)
    if not r: return None
    category = r['category']
    if w=='aquifer': return 'n',r['gloss']
    if category not in pos: return None
    return ('aux' if w=='does' else pos[category]),r['gloss']

def display(w, original):
    part, meaning = primary(w)
    first = part+'. '+meaning
    if w in extra:
        if w in ('feet','does','studies','processing'): return first+'；'+extra[w]
        return extra[w]
    # Never import unrelated definitions just because they contain the chosen
    # gloss (e.g. 图书馆查询系统 for libraries). Source senses stay in headword.
    if triage[w]['category'] in ('language','region') and meaning in original and len(original)<=42:
        return original
    return first
