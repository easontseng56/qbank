#!/usr/bin/env python3
"""百題炸裂線上版：百題清單＋題庫 JSON → homework/q/（每題一個加密檔）、homework/books.json（公開目錄）、homework/bank.txt（加密的答案表，試算表執行 setup 時自動匯入）、答案.csv（不可放進 repo）

用法：build_books.py <題庫根資料夾> <百題清單.json> <主金鑰.txt> <homework/> <答案輸出.csv> [--sizes 圖片尺寸.json] [--fix 修正檔.json] [--crop crop_books.py 的輸出資料夾]

百題清單.json＝{"books": [{"code": "e1", "name": "...", "scope": ["選IV 1-", ...], "topics": [["題型名稱", 起始題號], ...], "q": {"1": [題庫資料夾, 卷名, 題型, 題號], ...}}]}
主金鑰是 64 位十六進位，正本在試算表隱藏分頁「金鑰（勿改）」；主金鑰、清單、答案.csv 都不可放進 repo。

防抄設計：題目檔（<代碼>q）不含答案、出處與詳解；答案只在試算表，由伺服器批改；詳解檔（<代碼>s）另用一把金鑰。
每題的金鑰＝HMAC-SHA256(主金鑰, "q|題號" 或 "s|題號")，伺服器只給這位學生已經闖到的關卡。檔案前 12 bytes 是 IV，後面是 AES-256-GCM 密文。
"""
import argparse, base64, collections, csv, glob, gzip, hashlib, hmac, json, os, re, shutil, sys, tempfile
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'practice', 'tools'))
from build_practice import codes, converter, link

ABILITY = ['觀念理解', '性質記憶', '計算', '圖表判讀', '實驗', '閱讀情境', '跨章整合']   # 題目考的能力；順序寫進 books.json
REFER = re.compile(r'以上|皆是|皆非|皆正確|皆錯|[（(][A-J][)）]|選項\s*[A-J]')   # 選項互相引用時不能打亂


def text_len(o):
    g = o.get('group') or {}
    return len(re.sub(r'\s', '', ''.join(g.get('stem') or []) + ''.join(o['stem']) + ''.join(t for _, t in o['options'])))


def abilities(raw, o, scope):
    c = (raw.get('cls') or [{}])[0]
    tags, main, second = str(c.get('tags') or ''), codes(c.get('main')), codes(c.get('secondary'))
    a = []
    if '計算題' in tags:
        a.append('計算')
    elif main and main[0].startswith('選IV 3-'):
        a.append('性質記憶')
    else:
        a.append('觀念理解')
    if '圖表題' in tags or o.get('images') or (o.get('group') or {}).get('images'):
        a.append('圖表判讀')
    if '實驗' in tags:
        a.append('實驗')
    if '素養題' in tags or o.get('group') or len(''.join(o['stem'])) > 180:
        a.append('閱讀情境')
    if len({s.rsplit('-', 1)[0] for s in main + second if not s.startswith(tuple(scope))}) > 1:   # 用到這一本範圍以外至少兩章（scope 在清單裡設定）
        a.append('跨章整合')
    return [ABILITY.index(x) for x in a]


def crop_abilities(o):
    """裁圖題沒有分類標籤，從題目文字、選項和詳解推估能力"""
    t, s = o['text'], o['soltext']
    ask = re.search(r'多少|若干|幾|為何[?？]|約為|比(值)?為|求', t) and re.search(r'\d', t)
    calc = bool(ask and len(re.findall(r'[=×÷]|\d\s*[+\-−]\s*\d', s)) >= 2) or len(re.findall(r'[=×÷]', s)) >= 5
    a = ['計算' if calc else '性質記憶' if re.search(r'生活|有機物|醣|蛋白|脂|核酸|清潔|醫藥|沉澱表|聚合|塑膠|液晶|半導體|奈米|能源|氣體性質|命名', o['topicname']) else '觀念理解']
    if any(k != 'strip' for k in o['pics'] if k != 'full') or re.search(r'附圖|附表|[上下右左]圖|[上下右左]表|曲線|圖形|關係圖', t):
        a.append('圖表判讀')
    if re.search(r'實驗(?!式)|滴定|裝置|試管|燒杯|層析|蒸餾', t):
        a.append('實驗')
    if len(t) > 230:
        a.append('閱讀情境')
    return [ABILITY.index(x) for x in a]


def seal_bank(path, master):
    """答案表加密後放進網站，試算表執行 setup 時自己抓回去解開（後端沒有 AES，用 HMAC-SHA256 當金鑰流，再加驗證碼）"""
    text = open(path, encoding='utf-8').read().encode(); mac = lambda k, m: hmac.new(k.encode(), m.encode() if isinstance(m, str) else m, hashlib.sha256)
    key = mac(master, 'b|bank').hexdigest(); nonce = mac(master, text).hexdigest()[:32]; data = gzip.compress(text, 9, mtime=0)
    stream = b''.join(mac(key, f'{nonce}|{i}').digest() for i in range(len(data) // 32 + 1))
    body = nonce + '.' + base64.b64encode(bytes(x ^ y for x, y in zip(data, stream))).decode()
    return body + '.' + mac(key, 'mac|' + body).hexdigest()


def refer_text(text, ops):
    """裁圖題的選項文字互相引用（以上皆是、(A)(B) 皆對），或題幹提到選項代號 → 不能打亂"""
    body = text[text.rfind('(A)'):]
    return bool(re.search(r'以上|皆是|皆非|皆正確|皆錯', body)) or any(len(re.findall(rf'\({k}\)', text)) != 1 for k, _ in ops)


def bare(o):
    imgs = o.get('images') or []
    return any(i.get('hide_options') or i.get('allopts') or i.get('site') == 'options' for i in imgs) or all(not t for _, t in o['options']) \
        or sum(bool(re.match('[見如]圖', t)) for _, t in o['options']) > 1


def main():
    ap = argparse.ArgumentParser()
    for x in ('root', 'books', 'key', 'out', 'csv'):
        ap.add_argument(x)
    ap.add_argument('--sizes'); ap.add_argument('--fix'); ap.add_argument('--crop')
    a = ap.parse_args()
    master = open(a.key).read().strip().encode()
    assert re.fullmatch(rb'[0-9a-f]{64}', master), '主金鑰要是 64 位十六進位'
    sizes = json.load(open(a.sizes, encoding='utf-8')) if a.sizes else {}
    fixes = json.load(open(a.fix, encoding='utf-8')) if a.fix else {}
    fix_dir = os.path.dirname(os.path.abspath(a.fix or ''))
    out = os.path.join(a.out, 'q'); shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    tmp = tempfile.mkdtemp(); papers, convs = {}, {}

    def seal(kind, qid, data):   # IV 由內容算出：內容沒變檔案就不變
        key = hmac.new(master, f'{kind}|{qid}'.encode(), hashlib.sha256).digest()
        body = json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode()
        iv = hmac.new(key, body, hashlib.sha256).digest()[:12]
        with open(os.path.join(out, qid + kind + '.bin'), 'wb') as h:
            h.write(iv + AESGCM(key).encrypt(iv, body, None))

    def inline(*objs):
        """把用到的圖以 base64 收進同一個檔，題目頁就不必再抓圖"""
        found = {}

        def walk(o):
            if isinstance(o, dict):
                if str(o.get('path', '')).endswith('.webp'):
                    found[o['path']] = base64.b64encode(open(os.path.join(tmp, o['path']), 'rb').read()).decode()
                for v in o.values():
                    walk(v)
            elif isinstance(o, list):
                for v in o:
                    walk(v)
        walk(list(objs))
        return found

    index, rows, drop = {'ability': ABILITY, 'books': []}, [], collections.Counter()

    def levels(nums):
        """分關：照原題號每 10 題一關；收錄不到 5 題的和下一段合併，最後一段太少就併進前一關。回傳 [[起, 迄], ...]"""
        out, a = [], 1
        for end in range(10, max(nums) + 10, 10):
            if sum(a <= n <= end for n in nums) >= 5:
                out.append([a, end]); a = end + 1
        out[-1][1] = max(nums) if a > max(nums) or any(n >= a for n in nums) else out[-1][1]
        return out

    def close(b, items, topics, last):
        nums = [int(i[0][-3:]) for i in items]; lvs = levels(nums)
        for r in rows:
            if r[1] == b['code']:
                r.append(next(a for a, z in lvs if a <= int(r[0][-3:]) <= z))
        index['books'].append({'levels': lvs, 'skip': [n for n in range(1, max(last, max(nums)) + 1) if n not in nums], 'code': b['code'], 'name': b['name'], 'topics': topics, 'q': items})
        print(b['code'], b['name'], '收', len(items), '題', dict(collections.Counter(ABILITY[x] for i in items for x in i[4])))

    stat_mix = collections.Counter()
    for b in json.load(open(a.books, encoding='utf-8'))['books']:
        starts, items, seen = [t[1] for t in b['topics']], [], set()
        for n, (folder, paper, typ, num) in sorted(b['q'].items(), key=lambda x: int(x[0])):
            if (folder, paper) not in papers:
                P = json.load(open(os.path.join(a.root, folder, paper + '.json'), encoding='utf-8')); link(P)
                papers[folder, paper] = P, {(q['type'], str(q['num'])): q for s in P['sections'] for q in s['questions']}
            P, qs = papers[folder, paper]
            raw = dict(qs[typ, num])
            if folder not in convs:
                convs[folder] = converter(os.path.join(a.root, folder), f'題庫/{folder}/', sizes, tmp, {}, fixes, fix_dir)
            if (folder, paper, typ, num) in seen:
                drop['同一本重複'] += 1; continue
            seen.add((folder, paper, typ, num))
            tag = f"{P['tag_prefix']}-{typ}{num}"
            if raw['type'] == '非選' or (raw['type'] == '多選' and '只選一項' in ''.join(raw['stem'])):   # 混合題裡有選項的單選
                raw['type'] = '單選'
            try:
                o = convs[folder](raw, ('分科 ' if '模考' in folder else '') + tag)
            except KeyError as e:
                drop[e.args[0]] += 1; print('未收', b['code'], n, tag, e.args[0]); continue
            if o.get('group'):
                o['group'] = {**o['group'], 'label': '題組'}   # 原卷的題號會洩漏出處
            qid = f"{b['code']}-{int(n):03d}"
            one = raw['type'] == '單選'
            lv = (raw.get('difficulty') or {}).get('level') or 3
            ab = abilities(raw, o, b['scope']); size = text_len(o); is_bare = bare(o)
            mix = not is_bare and not any(REFER.search(t) for _, t in o['options']) and not re.search(r'[（(][A-E][)）]', ''.join(o['stem']))
            least = max(6, min(40, round(size / 12)))                                # 連題目都讀不完的秒數
            typical = round(size / 5 + 15 + 18 * lv + (35 if 2 in ab else 0) + (0 if one else 20))   # 還沒有全班資料時的參考秒數
            body = {k: o[k] for k in ('stem', 'images', 'group', 'options') if k in o}
            seal('q', qid, {'type': raw['type'], 'mix': mix, 'bare': is_bare, **body, 'pic': inline(body)})
            sol = {k: o[k] for k in ('solution', 'answer_images') if o.get(k)}
            seal('s', qid, {'tag': tag, **sol, 'pic': inline(sol)})
            topic = max(i for i, s in enumerate(starts) if s <= int(n))
            items.append([qid, topic, 0 if one else 1, lv, ab])
            rows.append([qid, b['code'], topic, raw['type'], o['answer'], len(o['options']), lv, least, typical, ''.join(map(str, ab)), tag])
        close(b, items, [t[0] for t in b['topics']], max(map(int, b.get('all') or [0])))
    for f in sorted(glob.glob(os.path.join(a.crop, '*.json'))) if a.crop else []:
        b, items, seen = json.load(open(f, encoding='utf-8')), [], {}
        for o in b['items']:
            if 'skip' in o:
                drop['非選或多小題'] += 1; continue
            qid = f"{b['code']}-{o['num']:03d}"; one = o['type'] == '單選'; ops = list(o['opts'].items()); full = o.get('full')
            o['topicname'] = b['topics'][o['topic']]; ab = crop_abilities(o); size = len(o['text']); lv = 3   # 紙本沒有難度，一律當中等
            pic = lambda kind, names: {f'{kind}_{n}': base64.b64encode(open(os.path.join(a.crop, qid, f'{kind}_{n}.webp'), 'rb').read()).decode() for n in names}
            mix = not full and not refer_text(o['text'], ops)
            least = max(6, min(40, round(size / 12))); typical = round(size / 5 + 15 + 18 * lv + (35 if 2 in ab else 0) + (0 if one else 20))
            src = re.search(r'【(\d{2,3}[^】,]{1,18})】', o['text']); tag = src[1] if src else f"{b['name'].split(' ')[0]} {b['name'].split(' ')[1]} 第 {o['num']} 題"
            body = {'type': o['type'], 'mix': mix, 'bare': bool(full), 'crop': 1, 'head': o['head'], 'text': o['text'], 'at': o['at'], 'options': [[k, v] for k, v in ops]}
            seal('q', qid, {**body, **({'full': full} if full else {'flow': o['stem'], 'size': o['size']}), 'pic': pic('q', o['pics'])})
            seal('s', qid, {'tag': tag, 'crop': 1, **o['sol'], 'pic': pic('s', o['spics'])})
            items.append([qid, o['topic'], 0 if one else 1, lv, ab]); stat_mix[mix] += 1
            rows.append([qid, b['code'], o['topic'], o['type'], o['ans'], len(ops), lv, least, typical, ''.join(map(str, ab)), tag])
        close(b, items, b['topics'], max(o['num'] for o in b['items']))
    index['books'].sort(key=lambda b: b['code']); rows.sort(key=lambda r: r[0])
    json.dump(index, open(os.path.join(a.out, 'books.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    with open(a.csv, 'w', encoding='utf-8', newline='') as h:
        csv.writer(h).writerows(rows)
    open(os.path.join(a.out, 'bank.txt'), 'w').write(seal_bank(a.csv, master.decode()))
    shutil.rmtree(tmp); print('未收', dict(drop), '檔案', len(os.listdir(out)), '大小', sum(os.path.getsize(f) for f in glob.glob(out + '/*')) // 1024, 'KB')


if __name__ == '__main__':
    main()
