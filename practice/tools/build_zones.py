#!/usr/bin/env python3
"""化奧／學測模考／分科模考三個加密題庫：題庫 JSON → practice/zone/（題目與圖片都用 AES-256-GCM 加密）

用法：build_zones.py <題庫根資料夾（含三個 Tier 資料夾）> <practice/> <金鑰.json> [--sizes 圖片尺寸.json] [--tmp 圖片暫存] [--fix 修正檔.json]

金鑰.json＝{"化奧": "64 位十六進位", ...}，正本在試算表隱藏分頁「金鑰（勿改）」，不可放進 repo。
化奧照章節分檔；學測模考、分科模考一份卷一個檔、照原卷題序（Eason 2026-12-25「直接按年份一份一份」）。
修正檔含題文，不可放進 repo（格式見 build_practice.py）。網站只公開題號、章節、難度（zone/index.json）；內容要用啟動碼解鎖後由伺服器給金鑰才解得開。
檔案格式：前 12 bytes 是 IV，後面是密文。
"""
import argparse, collections, glob, hashlib, hmac, json, os, re, shutil, sys
from concurrent.futures import ProcessPoolExecutor
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from build_practice import BOOKS, TYPES, codes, converter, link

ZONES = [('化奧', 'o', 'Tier0_化學奧林匹亞初選_2012-2026', ''), ('學測模', 'x', 'Tier1_學測模考_99-115', '學測 '), ('分科模', 'f', 'Tier1_指考分科模考_99-114', '分科 ')]   # 學測與分科有同名的卷，題號前加字區分


PAPERS = ('學測模', '分科模')


def convert_zone(zone, root, tmp, sizes, fix):
    name, code, folder, pre = zone
    src, img_dir = os.path.join(root, folder), os.path.join(tmp, code)
    os.makedirs(img_dir, exist_ok=True)
    chap, drop, n = collections.defaultdict(list), collections.Counter(), 0
    convert = converter(src, f'題庫/{folder}/', sizes, img_dir, {}, json.load(open(fix, encoding='utf-8')) if fix else {}, os.path.dirname(os.path.abspath(fix or '')))
    files = sorted(glob.glob(os.path.join(glob.escape(src), '*.json')))
    for f in files:
        P = json.load(open(f, encoding='utf-8')); link(P)
        for q in (q for s in P['sections'] for q in s['questions']):
            n += 1
            ch = codes((q.get('cls') or [{}])[0].get('main'))
            if not ch or q['type'] not in TYPES:
                drop['沒有章節'] += 1; continue
            tag = f"{pre}{P['tag_prefix']}-{q['type']}{q['num']}"
            try:
                o = convert(q, tag)
            except KeyError as e:
                drop[e.args[0]] += 1; continue
            chap[P['tag_prefix'] if name in PAPERS else ch[0]].append({'id': tag, 'type': q['type'], 'lv': (q.get('difficulty') or {}).get('level') or 0, **o})
    return zone, len(files), n, dict(chap), dict(drop), convert.used


def order(name):
    """章節照課綱；模考由新到舊，同一年照卷名"""
    if name not in PAPERS:
        return lambda c: (BOOKS.index(c.split()[0]), c.split()[1])
    return lambda c: (-int(c.split('-', 1)[0]), [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', c.split('-', 1)[1])])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('root'); ap.add_argument('out'); ap.add_argument('keys')
    ap.add_argument('--sizes'); ap.add_argument('--fix'); ap.add_argument('--tmp', default='/tmp/zone_img')
    a = ap.parse_args()
    keys = {k: bytes.fromhex(v) for k, v in json.load(open(a.keys, encoding='utf-8')).items()}
    sizes = json.load(open(a.sizes, encoding='utf-8')) if a.sizes else {}
    out = os.path.join(a.out, 'zone'); shutil.rmtree(out, ignore_errors=True)
    index = {'ch': [], 'q': []}
    with ProcessPoolExecutor() as ex:
        done = [f.result() for f in [ex.submit(convert_zone, z, a.root, a.tmp, sizes, a.fix) for z in ZONES]]
    if a.fix:
        lost = set(json.load(open(a.fix, encoding='utf-8'))) - set().union(*(d[5] for d in done))
        if lost:
            sys.exit('修正檔裡有找不到的題號：' + '、'.join(sorted(lost)))
    for (name, code, _, _), papers, n, chap, drop, _ in done:
        key, folder = keys[name], os.path.join(out, code); os.makedirs(folder)
        gcm, names = AESGCM(key), {}

        def seal(data, fn):   # 檔名與 IV 都由金鑰和內容算出：內容沒變檔案就不變，也看不出原檔名
            h = hmac.new(key, fn.encode() + b'\0' + data, hashlib.sha256).digest()
            fn = fn or h[12:20].hex() + '.bin'
            with open(os.path.join(folder, fn), 'wb') as w:
                w.write(h[:12] + gcm.encrypt(h[:12], data, None))
            return fn

        def images(o):   # 走訪整題，把圖片檔名換成加密檔
            if isinstance(o, dict):
                if str(o.get('path', '')).endswith('.webp'):
                    p = o['path']
                    if p not in names:
                        names[p] = seal(open(os.path.join(a.tmp, code, p), 'rb').read(), '')
                    o['path'] = f'../zone/{code}/{names[p]}'
                for v in o.values():
                    images(v)
            elif isinstance(o, list):
                for v in o:
                    images(v)

        kept = 0
        for c in sorted(chap, key=order(name)):
            images(chap[c]); i = len(index['ch'])
            fn = '' if name in PAPERS else 'b%d_%s.bin' % (BOOKS.index(c.split()[0]), c.split()[1])   # 模考的檔名由內容決定
            fn = seal(json.dumps(chap[c], ensure_ascii=False, separators=(',', ':')).encode(), fn)
            index['ch'].append([f"{name} {c.replace(' ', '')}", f'../zone/{code}/{fn}'])
            index['q'] += [[q['id'], i, TYPES.index(q['type']), q['lv']] for q in chap[c]]; kept += len(chap[c])
        print(f'{name}：{papers} 份、{n} 題 → 收 {kept} 題、{len(chap)} {"份卷" if name in PAPERS else "節"}、{len(names)} 張圖；未收：{drop}')
    ids = [r[0] for r in index['q']]
    assert len(ids) == len(set(ids)), '題目 ID 重複'
    with open(os.path.join(out, 'index.json'), 'w', encoding='utf-8') as h:
        json.dump(index, h, ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
