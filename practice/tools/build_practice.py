#!/usr/bin/env python3
"""學生練習版資料產生器：段考題庫 JSON → practice/data/*.json ＋ practice/img/*.webp

用法：build_practice.py <Tier2 段考資料夾（含 *.json 與 img/）> <chem-exam 的 index.html> <輸出資料夾 practice/>
                       [--diff 難度.json] [--sizes 圖片尺寸.json] [--fix 修正檔.json]

修正檔（段考用 tools/fixes.json；模考與化奧的題文不放進公開 repo，另外保管）：{題號: {"text": [[原文, 改成], ...], "stem": [...], "options": {"A": "..."},
  "images": {原圖檔名: 換成的檔（相對修正檔的位置）}, "add_images": [{"path": ...}], "drop": "原因"}}。底線寫 [[u]]…[[/u]]，雙底線 [[uu]]…[[/uu]]。

只收「chem-exam 段考網站上已公開」的卷，另排除數資班；題目有疑義、答案不是明確選項、缺圖者不收。
校對用備註、分類理由等內部欄位一律不輸出。
"""
import argparse, collections, hashlib, json, os, re, shutil, sys
from PIL import Image

BOOKS = ['必修', '選I', '選II', '選III', '選IV', '選V']
CODE = re.compile(r'(必修|選\s*(?:III|II|IV|V|I))\s*([1-4]-[1-5])')
OPT = re.compile(r'[（(]\s*([A-Ja-jＡ-Ｊ])\s*[)）]')
INTERNAL = re.compile(r'Word|JSON|srctag|老師|紅筆|卷上|原檔|建檔|轉錄|見備註|AI\s*詳解|學生(所|作答|圈)|簡答所列|答案依簡答|詳解從略|未附詳解')
TEXT = ('stem', 'options', 'solution', 'answer', 'lead')
CONTEST = re.compile(r'(老師|紅筆|官方|公布|卷上|簡答).*(但|不符|不成立|不一致|疑)|題目疑|疑有誤|無正確選項|送分')
TYPES = ['單選', '多選', '非選']
NOTE = re.compile(r'\s*[（(](?:原卷|註：原卷|原題)[^（）()]*(?:[（(][^（）()]*[)）][^（）()]*)*[)）]')   # 建檔時寫給老師看的備註，不給學生看
FOLLOW = re.compile(r'^\s*(?:\(\*選修\)\s*)?[（(]?\s*(?:[承呈續]\s*題?\s*(?:上|第?\s*[（(]?(\d+))|(?:同|根據|由|依據?)\s*(?:上一?題|第\s*(\d+)\s*題))')
MAX_W = 1200


def lines(x):
    return [] if x is None else [str(i) for i in x] if isinstance(x, list) else [str(x)]


def codes(s):
    out = []
    for b, c in CODE.findall(str(s or '')):
        k = b.replace(' ', '') + ' ' + c
        if k not in out:
            out.append(k)
    return out


def half(c):
    return chr(ord(c) - 0xFEE0).upper() if ord(c) > 0xFF00 else c.upper()


def split_options(opts):
    """['(A) x', '(B) y'] 或擠在同一字串的選項 → [['A','x'], ...]；認不出依序的 A、B、C… 就回傳 None"""
    items = [i for i in lines(opts) if i.strip()]
    heads = [OPT.match(i.strip()) for i in items]
    if len(items) >= 4 and all(heads) and [half(m[1]) for m in heads] == [chr(65 + i) for i in range(len(items))] and f'({chr(65 + len(items))})' not in items[-1]:   # 一行一個選項：選項內文又提到 (B) 也不會切錯
        return [[chr(65 + n), re.sub(r'\s*\n\s*', ' ', i.strip()[m.end():]).strip()] for n, (i, m) in enumerate(zip(items, heads))]
    text = '\n'.join(items)
    marks = [(m[1], m.start(), m.end()) for m in re.finditer(r'[（(]\s*([A-J])\s*[)）]', text)]   # 只認大寫，選項內文的 (a)(b) 不算
    if len(marks) >= 4 and sorted(k for k, _, _ in marks) == [chr(65 + i) for i in range(len(marks))] and not text[:marks[0][1]].strip():   # 每個代號只出現一次但順序亂掉：照代號排回來
        ends = [s for _, s, _ in marks[1:]] + [len(text)]
        return sorted([k, re.sub(r'\s*\n\s*', ' ', text[e:end]).strip()] for (k, _, e), end in zip(marks, ends))
    out, pos, want = [], [], 'A'
    for m in OPT.finditer(text):
        if half(m[1]) == want:
            pos.append((m.start(), m.end()))
            want = chr(ord(want) + 1)
    if len(pos) < 2 or text[:pos[0][0]].strip():
        return None
    for i, (_, e) in enumerate(pos):
        end = pos[i + 1][0] if i + 1 < len(pos) else len(text)
        out.append([chr(65 + i), re.sub(r'\s*\n\s*', ' ', text[e:end]).strip()])
    return out


def tidy(o):
    """整理給學生看的文字：拿掉建檔備註與多餘的 Markdown 符號，組合底線字元改成 [[u]]…[[/u]]"""
    if isinstance(o, list):
        return [tidy(x) for x in o]
    if isinstance(o, dict):
        return {k: v if k == 'path' else tidy(v) for k, v in o.items()}
    if not isinstance(o, str):
        return o
    o = re.sub(r'(?:[^\u0332]\u0332)+', lambda m: '[[u]]' + m[0].replace('\u0332', '') + '[[/u]]', NOTE.sub('', re.sub(r'（原卷如此，(應為[^（）]*)）', r'（\1）', o)))
    return re.sub(r'\*{2,}', '', o.replace('\\_', '_'))


def link(P):
    """「承上題」的題目單獨出現時看不懂：把前面那一題的題幹和圖附上（存在 _ctx，由 convert 轉成題組）"""
    flat = [(s, i, q) for s in P['sections'] for i, q in enumerate(s['questions'])]
    nums = collections.Counter(str(q['num']) for _, _, q in flat)
    by = {str(q['num']): q for _, _, q in flat if nums[str(q['num'])] == 1}
    before = {id(q): s['questions'][i - 1] if i else by.get(str(int(q['num']) - 1)) if str(q['num']).isdigit() else None for s, i, q in flat}
    for _, _, q in flat:   # 題組引文只掛在第一題時，同一題組的其他題也掛上
        g = q.get('group') or {}
        m = re.search(r'(\d+)\s*[–—~～〜\-－至、]\s*(\d+)', str(g.get('label') or ''))
        if not m or not str(q['num']).isdigit() or not int(m[1]) <= int(q['num']) <= int(m[2]) or int(m[2]) - int(m[1]) > 9:
            continue
        for x in (by.get(str(k)) for k in range(int(m[1]), int(m[2]) + 1)):
            if x is None or x is q:
                continue
            if not x.get('group'):
                x['group'] = g
            elif not x['group'].get('images') and g.get('images') and not x.get('images') and re.search('[圖表]', ''.join(lines(x['group'].get('stem')) + lines(x.get('stem')))):
                x['group'] = {**x['group'], 'images': g['images']} if len(lines(x['group'].get('stem'))) >= len(lines(g.get('stem'))) else g
    for _, _, q in flat:
        head = (lines(q.get('stem')) or [''])[0]
        m = FOLLOW.match(head)
        if not m:
            continue
        ref = m[1] or m[2]
        prev = by.get(ref) if ref else before.get(id(q))
        if prev is not None and prev is not q:
            q['_ctx'] = (prev.get('_ctx') or [])[-2:] + [prev]


def converter(src, bank, sizes, img_dir, img_map, fixes=None, fix_dir=''):
    """回傳 convert(q)：題庫 JSON 的一題 → 前端格式；不能用的題目丟 KeyError(原因)。圖片轉檔到 img_dir（build_zones.py 共用）"""
    def image(im):
        """轉 webp（內容雜湊命名）；回傳精簡後的圖片欄位，缺檔回傳 None"""
        p = im['path'] if os.path.isabs(im['path']) else os.path.join(src, im['path'])
        if not os.path.isfile(p):
            return None
        if p not in img_map:
            name = hashlib.sha1(open(p, 'rb').read()).hexdigest()[:12] + '.webp'
            clean = os.path.join(fix_dir, 'fix_img', name)   # 擦掉手寫筆跡或重繪的圖：以原圖的雜湊命名，凡用到這張原圖都換掉
            pic = Image.open(p)
            if os.path.isfile(clean):
                name, pic = hashlib.sha1(open(clean, 'rb').read()).hexdigest()[:12] + '.webp', Image.open(clean)
            if pic.mode in ('RGBA', 'LA', 'P'):   # 去背圖墊白底，深色模式才看得到
                pic = pic.convert('RGBA'); bg = Image.new('RGBA', pic.size, 'white'); bg.alpha_composite(pic); pic = bg
            pic = pic.convert('RGB')
            if pic.width > MAX_W:
                pic = pic.resize((MAX_W, round(pic.height * MAX_W / pic.width)), Image.LANCZOS)
            pic.save(os.path.join(img_dir, name), 'WEBP', quality=72, method=4)
            img_map[p] = name
        o = {k: im[k] for k in ('line', 'n', 'lead', 'hide_options', 'opt', 'kind', 'at', 'site', 'pos', 'width_cm', 'height_mm') if im.get(k) not in (None, '')}
        est = (sizes.get(bank + im['path']) or {}).get('cm')
        if est and (not o.get('width_cm') or est < float(o['width_cm']) * 0.7):
            o['width_cm'] = est
        # 選項全在圖裡：前端只留 A～E 按鈕、不重印文字
        if re.search(r'選項(的|之)?圖|各選項|個選項|選項\s*[(（]?A', str(im.get('caption') or '')[:30]):
            o['allopts'] = True
        return {'path': img_map[p], **o}

    def images(lst):
        r = [image(i) for i in lst or []]
        if None in r:
            raise KeyError('缺圖')
        return r

    def solution(o):
        return [s for s in lines(o.get('solution')) if s.strip() and not INTERNAL.search(s)]

    def patch(q, fix):
        """套用修正檔；找不到原文就報錯，避免題庫改版後默默失效"""
        q = json.loads(json.dumps(q, ensure_ascii=False))
        left = [list(r) + [0] for r in fix.get('text', [])]

        def walk(o, key=''):
            if isinstance(o, dict):
                return {k: walk(v, k) if k in TEXT or k in ('parts', 'group', 'images', '_ctx') else v for k, v in o.items()}
            if isinstance(o, list):
                return [walk(x, key) for x in o]
            if isinstance(o, str) and key in TEXT:
                for r in left:
                    if r[0] in o:
                        o = o.replace(r[0], r[1]); r[2] += 1
            return o
        q = walk(q)
        if not all(r[2] for r in left):
            raise SystemExit(f"修正檔對不到原文：{q.get('num')} {[r[0] for r in left if not r[2]]}")
        for k in ('stem', 'answer', 'solution'):   # solution：題庫沒有詳解時補寫的
            if k in fix:
                q[k] = fix[k]
        if 'options' in fix:
            q['options'] = [f'({k}) {v}' for k, v in fix['options'].items()]
        for x in [q, q.get('group') or {}] + (q.get('parts') or []) + (q.get('_ctx') or []):
            for i in x.get('images') or []:
                new = fix.get('images', {}).get(os.path.basename(i['path']))
                if new:
                    i['path'] = os.path.join(fix_dir, new)
        if fix.get('add_images'):
            q['images'] = [{**i, 'path': os.path.join(fix_dir, i['path'])} for i in fix['add_images']] + (q.get('images') or [])
        return q

    def convert(q, tag=''):
        fix = (fixes or {}).get(tag) or {}
        used.add(tag)
        if fix.get('drop'):
            raise KeyError('修正檔剔除')
        return tidy(build(patch(q, fix) if fix else q))

    def build(q):
        contested = q.get('doubt') or any(CONTEST.search(s) for x in [q] + (q.get('parts') or [])
                                          for s in lines(x.get('solution')) + lines(x.get('notes')) + lines(x.get('answer')))
        if contested or any(p.get('doubt') for p in q.get('parts') or []):
            raise KeyError('有疑義')
        o = {'stem': lines(q.get('stem'))}
        if not ''.join(o['stem']).strip() and not ''.join(lines((q.get('group') or {}).get('stem'))).strip():
            raise KeyError('題幹空白')
        if q.get('images'):
            o['images'] = images(q['images'])
        if q.get('group'):
            g = q['group']
            o['group'] = {'label': g.get('label') or '題組', 'stem': lines(g.get('stem')), 'images': images(g.get('images'))}
        for c in q.get('_ctx') or []:   # 承上題：附上前一題
            g = o.setdefault('group', {'label': '前面的題目', 'stem': [], 'images': []})
            if ''.join(lines(c.get('stem'))) not in ''.join(g['stem']):
                own = (c.get('group') or {}) if not g['stem'] else {}
                k = len(lines(own.get('stem'))) + len(g['stem'])
                g['stem'] += lines(own.get('stem')) + [f"第 {c['num']} 題：" + t if n == 0 else t for n, t in enumerate(lines(c.get('stem')))]
                have = {i['path'] for i in g['images'] + o.get('images', [])}
                g['images'] += [{**i, 'line': k + i['line']} if 'line' in i else i for i in images((own.get('images') or [])) + images(c.get('images')) if i['path'] not in have and not i.get('opt')]
        o['solution'] = solution(q)
        if q.get('answer_images'):
            o['answer_images'] = images(q['answer_images'])
        if q['type'] == '非選':
            o['answer'] = str(q.get('answer') or q.get('short') or '').strip()
            o['parts'] = [{'label': p.get('label') or '', 'stem': lines(p.get('stem')), 'options': lines(p.get('options')),
                           'images': images(p.get('images')), 'answer': str(p.get('answer') or p.get('short') or '').strip(),
                           'solution': solution(p)} for p in q.get('parts') or []]
            if not o['answer'] and not any(p['answer'] or p['solution'] for p in o['parts']) and not o['solution']:
                raise KeyError('無答案')
            return o
        ans = ''.join(sorted(set(re.sub(r'[\s()（）、,，]', '', str(q.get('answer') or '')))))
        if not re.fullmatch('[A-J]+', ans) or (q['type'] == '單選' and len(ans) != 1):
            raise KeyError('答案不是明確選項')
        opts = split_options(q.get('options'))
        if opts is None:
            # 選項寫在題幹或在圖裡：只給字母按鈕
            inside = split_options('\n'.join(o['stem'])[max(0, '\n'.join(o['stem']).find('(A)')):]) or []
            if not inside and not (o.get('images') or o.get('group', {}).get('images')):
                raise KeyError('認不出選項')
            opts = [[c, ''] for c in 'ABCDEFGHIJ'[:max(len(inside), 5, ord(ans[-1]) - 64)]]
        if ord(ans[-1]) - 64 > len(opts):
            raise KeyError('認不出選項')
        if any(INTERNAL.search(t) for _, t in opts):
            raise KeyError('選項含校對註記')
        echo = all(t.strip('。. ') in (k, '') for k, t in opts)   # 選項全在圖裡時只寫代號；單一選項剛好是「C」（碳）就照印
        o['options'] = [[k, '' if echo else t] for k, t in opts]
        o['answer'] = ans
        return o

    used = set()
    convert.used = used
    return convert


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('site'); ap.add_argument('out')
    ap.add_argument('--diff'); ap.add_argument('--sizes'); ap.add_argument('--fix')
    a = ap.parse_args()
    html = open(a.site, encoding='utf-8').read()
    site, _ = json.JSONDecoder().raw_decode(html[html.index('const DATA=') + 11:])
    term = {'一': '上', '二': '下'}
    public = {f"{x['y']}{x['sc']}{x['g']}{term[x['s']]}第{x['e']}次" for x in site}
    diff = json.load(open(a.diff, encoding='utf-8')) if a.diff else {}
    diff = diff.get('levels', diff)
    sizes = json.load(open(a.sizes, encoding='utf-8')) if a.sizes else {}
    bank = '題庫/Tier2_段考_112-115/'
    data_dir, img_dir = os.path.join(a.out, 'data'), os.path.join(a.out, 'img')
    for d in (data_dir, img_dir):
        shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    img_map, drop, found = {}, collections.Counter(), set()

    fixes = json.load(open(a.fix, encoding='utf-8')) if a.fix else {}
    convert = converter(a.src, bank, sizes, img_dir, img_map, fixes, os.path.dirname(os.path.abspath(a.fix)) if a.fix else '')
    chap = collections.defaultdict(list); n_all = 0
    for f in sorted(os.listdir(a.src)):
        name = f[:-5]
        if not f.endswith('.json') or name not in public or '數資' in name:
            continue
        found.add(name)
        P = json.load(open(os.path.join(a.src, f), encoding='utf-8')); link(P)
        for si, s in enumerate(P['sections']):
            for qi, q in enumerate(s['questions']):
                n_all += 1
                ch = codes((q.get('cls') or [{}])[0].get('main'))
                if not ch or q['type'] not in TYPES:
                    drop['沒有章節'] += 1; continue
                try:
                    o = convert(q, f"{P['tag_prefix']}-{q['type']}{q['num']}")
                except KeyError as e:
                    drop[e.args[0]] += 1; continue
                d = q.get('difficulty') or diff.get(f'{bank}{f}#{si}#{qi}') or {}
                chap[ch[0]].append({'id': f"{P['tag_prefix']}-{q['type']}{q['num']}", 'type': q['type'], 'lv': d.get('level') or 0, **o})
    if set(fixes) - convert.used:
        sys.exit('修正檔裡有找不到的題號：' + '、'.join(sorted(set(fixes) - convert.used)))
    missing = {p for p in public if '數資' not in p} - found
    if missing:
        sys.exit('網站上有、題庫資料夾沒有的卷：' + '、'.join(sorted(missing)))
    order = sorted(chap, key=lambda c: (BOOKS.index(c.split()[0]), c.split()[1]))
    index = {'papers': len(found), 'ch': [], 'q': []}
    for i, c in enumerate(order):
        b, s = c.split()
        fn = f'b{BOOKS.index(b)}_{s}.json'
        with open(os.path.join(data_dir, fn), 'w', encoding='utf-8') as h:
            json.dump(chap[c], h, ensure_ascii=False, separators=(',', ':'))
        index['ch'].append([c, fn])
        index['q'] += [[q['id'], i, TYPES.index(q['type']), q['lv']] for q in chap[c]]
    ids = [r[0] for r in index['q']]
    assert len(ids) == len(set(ids)), '題目 ID 重複'
    with open(os.path.join(data_dir, 'index.json'), 'w', encoding='utf-8') as h:
        json.dump(index, h, ensure_ascii=False, separators=(',', ':'))
    print(f'{len(found)} 份卷、{n_all} 題 → 收 {len(ids)} 題、{len(order)} 節、{len(set(img_map.values()))} 張圖；未收：{dict(drop)}')


if __name__ == '__main__':
    main()
