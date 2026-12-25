#!/usr/bin/env python3
"""百題 PDF（題目卷＋詳解卷，Word 轉出、有文字層）→ 每題的裁圖與排版資料，交給 build_books.py 加密

用法：crop_books.py <冊別設定.json> <PDF 資料夾> <輸出資料夾>
設定還可以寫（題號都是線上題號）：fix {題號: 答案} 人工核對過的答案；shift {題號: 差幾號} 從這題起詳解卷的題號不同；with {題號: 前一題} 承上題，把前一題放在前面；
  extra {題號: [[頁, y0, y1]]} 題組共用題幹的位置；letters {題號: "ABCD"} 選項印在圖裡、抓不到幾個選項時。
設定＝{"books": [{"code": "a1", "name": "...", "ability": 0, "parts": [{"q": "a1q.pdf", "s": "a1s.pdf"}, ...]}]}；q、s 同一個檔時（題目後面接詳解）自動配對。

不轉錄文字：題目保留原卷的字、式子和圖，避免抄錯。做法是把原卷每一行切成小塊（中文每 1～3 字、英文和式子整串），網頁再依螢幕寬度排，手機上字才不會太小。
每題輸出一個 json：
  type 單選／多選、ans、head（清單用的開頭文字）、topic、at（紙本位置）、stem、opts {A: 內容}、sol、pic {檔名: webp}
  內容是一串小塊 [x, y, 寬, 高, 基線以下的高度]（單位 pt，對應到 strip 圖）、null＝換行、["f", 圖名, 寬pt]＝整張圖。
  排不開的題（選項是圖、多張圖並排、表格）改給 full＝整題原樣裁圖，選項只給代號。
"""
import collections, concurrent.futures, io, json, os, re, sys, unicodedata
import pymupdf
from PIL import Image

ZOOM = 2.4
HEAD = re.compile(r'^(\d{1,3})\s*[.．]\s*(?!\d)')
SECTION = re.compile(r'^(主題|題型|單元|單選題|多選題|單選$|多選$|非選|解答|題組|[（(]?以下(兩題|為?多選)|\d-\d\s)')
CJK = re.compile(r'[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f]')
LETTERS = re.compile(r'[A-J]{1,8}')
OPT = re.compile(r'\([A-J]\)$')
NO_START, NO_END = set('，。、；：？！）」』】,.;:?!)%'), set('（「『【(')
nfkc = lambda s: unicodedata.normalize('NFKC', s)


class Doc:
    """一份 PDF：每頁的行、字、圖，頁尾去掉"""

    def __init__(self, path, table=False):   # table＝整份排在表格裡（詳解卷）
        self.d = pymupdf.open(path); self.pages = []
        for p in self.d:
            lines, chars, joke = [], [], []
            for b in p.get_text('rawdict')['blocks']:
                for l in b.get('lines', []):
                    cs = [(c['c'], c['bbox'], c['origin'][1], s['size']) for s in l['spans'] for c in s['chars']]
                    t = ''.join(c[0] for c in cs).strip()
                    if not t:
                        continue
                    y0, y1 = min(c[1][1] for c in cs if c[0].strip()), max(c[1][3] for c in cs if c[0].strip())
                    x0 = min(c[1][0] for c in cs if c[0].strip())
                    if y0 > p.rect.height - 62:   # 頁尾
                        continue
                    if t.isdigit() and y0 > p.rect.height - 110 and abs(x0 - p.rect.width / 2) < 14:
                        continue
                    if x0 < 60 and not HEAD.match(t) and not SECTION.match(nfkc(t)) and len(CJK.findall(t)) > 3 and (table and x0 < 46 or all(s['flags'] & 2 for s in l['spans'] if CJK.search(''.join(c['c'] for c in s['chars'])))):   # 表格外的斜體小語，不是題目
                        joke.append((y0, y1)); continue
                    lines.append((y0, x0, y1, t, max(c[3] for c in cs)))
                    chars += [c for c in cs if c[0].strip() and c[1][2] - c[1][0] > .1]
            lines.sort()
            art = [tuple(i['bbox']) for i in p.get_image_info()] + [tuple(g['rect']) for g in p.get_drawings() if g.get('fill') != (1.0, 1.0, 1.0) or g.get('color')]
            art = [a for a in art if a[2] - a[0] < p.rect.width * .97 and a[1] < p.rect.height - 50 and a[2] > 0 and a[0] < p.rect.width]
            art = [a for a in art if not any(j[0] - 3 < a[1] < j[1] + 4 and a[3] - a[1] < 3 for j in joke)]
            rules = [(a[1], a[0], a[2]) for a in art if a[3] - a[1] < 2 and a[2] - a[0] > 12]
            grid = [y for y, x0, x1 in rules if x0 < 58 and x1 > 58 or x1 - x0 > 440] if table else []   # 詳解表格每一列的格線
            art = [a for a in art if not (a[3] - a[1] < 2 and any(abs(a[1] - y) < 1.2 for y in grid))]
            walls = [(a[0], a[1], a[3]) for a in art if a[2] - a[0] < 2 and a[3] - a[1] > 8]
            W = p.rect.width   # 題目表格的外框不算圖
            art = [a for a in art if not (a[0] < 50 and a[3] - a[1] < 2 and (a[2] - a[0] > 300 or a[2] < 50)) and not (a[2] - a[0] < 2 and (a[0] < 50 or a[0] > W - 60))]
            gray = {tuple(round(v) for v in g['rect']) for g in p.get_drawings() if g.get('fill') and .6 < sum(g['fill']) / len(g['fill']) < .97}
            title = [(b[1], b[3]) for b in gray if 50 < b[0] < 60 and 30 < b[2] - b[0] < 210 and 14 < b[3] - b[1] < 28]   # 灰底的小標題
            self.pages.append({'title': title, 'lines': lines, 'chars': chars, 'art': art, 'rules': rules if table else [], 'grid': grid, 'walls': walls, 'joke': joke, 'w': p.rect.width, 'h': p.rect.height})

    def runs(self):
        """題號連續的一段一段：[[(頁, y0, 題號, x1), ...], ...]；題號的 x 要靠左邊界"""
        heads = [(pn, l[0], int(HEAD.match(l[3])[1]), l[1], l[3]) for pn, p in enumerate(self.pages) for l in p['lines'] if HEAD.match(l[3]) and l[1] < 66]
        out = []
        for h in heads:
            if out and h[2] == out[-1][-1][2] + 1:
                out[-1].append(h)
            elif out and 1 < h[2] - out[-1][-1][2] <= 3:   # 中間有題號和別題併成一行
                out[-1].append(h)
            elif h[2] == 1:
                out.append([h])
        return out

    def sections(self):
        return [(pn, l[0], l[2], nfkc(l[3])) for pn, p in enumerate(self.pages) for l in p['lines']
                if (SECTION.match(nfkc(l[3])) and l[1] < p['w'] * .6 and not HEAD.match(l[3])) or (l[4] > 13.4 and len(l[3]) < 22 and (l[1] > 150 or l[1] < 66 and not HEAD.match(l[3]) and CJK.search(l[3])))] \
            + [(pn, a, z, '') for pn, p in enumerate(self.pages) for a, z in p['title']]


def regions(doc, run, secs, end):
    """每題的範圍：從題號那一行到下一題或下一個標題；跨頁就有好幾塊 [(頁, y0, y1), ...]"""
    def top(i):   # 題號印在格子中間時，從上面那條格線開始
        h = run[i]; first = not i or run[i - 1][0] != h[0]; low = 0 if first else run[i - 1][1]
        ys = [y for y, x0, x1 in doc.pages[h[0]]['rules'] if low + 3 < y < h[1] + 2 and x0 <= h[3] + 4 and x1 >= h[3] + 6]
        if ys:
            y = max(ys) + 3
        elif first and doc.pages[h[0]]['rules']:   # 這一列從頁首開始，上面沒有格線
            y = 0
        else:
            return (h[0], h[1])
        return (h[0], min(h[1], max([y] + [s[2] + 2 for s in secs if s[0] == h[0] and s[1] < h[1]])))
    tops = [top(i) for i in range(len(run))]
    cuts = sorted(tops + [(s[0], s[1]) for s in secs] + [end])
    out = {}
    for h, a in zip(run, tops):
        b = next(c for c in cuts if c > (a[0], a[1] + 3)); part = []
        for pn in range(a[0], b[0] + 1):
            p = doc.pages[pn]; y0 = a[1] - 2 if pn == a[0] else 0; y1 = b[1] - 1 if pn == b[0] else p['h'] - 45
            y1 = min([y1] + [j[0] - 1 for j in p['joke'] if j[0] > y0 + 5])
            if y1 - y0 > 6 and any(y0 <= l[0] < y1 for l in p['lines']) or any(y0 <= g[1] and g[3] < y1 for g in p['art'] if g[3] - g[1] > 26):
                part.append((pn, y0, y1))
        out[h[2]] = part or [(h[0], h[1] - 2, h[1] + 14)]
    return out


def clusters(art):
    """靠在一起的線條和圖片合成一張圖"""
    boxes = [list(a) for a in art]; moved = True
    while moved:
        moved = False; out = []
        for b in boxes:
            for o in out:
                if b[0] < o[2] + 4 and o[0] < b[2] + 4 and b[1] < o[3] + 4 and o[1] < b[3] + 4:
                    o[:] = [min(o[0], b[0]), min(o[1], b[1]), max(o[2], b[2]), max(o[3], b[3])]; moved = True; break
            else:
                out.append(b)
        boxes = out
    return boxes


class Item:
    """一題（或一題的詳解）的排版：strip 圖＋小塊"""

    def __init__(self, doc, parts, x0=0, skip=None):
        self.doc, self.parts, self.x0 = doc, parts, x0; self.flow, self.figs, self.pics, self.messy, self.text = [], [], {}, False, ''
        self.tiles, self.off, self.left, self.wide = [], 0, 999, 0   # wide＝有幾行用空白對齊
        for n, (pn, y0, y1) in enumerate(parts):
            self.part(pn, y0, y1, skip if n == 0 else None)

    def image(self, pn, box):
        p = self.doc.d[pn]; pm = p.get_pixmap(matrix=pymupdf.Matrix(ZOOM, ZOOM), clip=pymupdf.Rect(*box), colorspace=pymupdf.csGRAY)
        return Image.frombytes('L', (pm.width, pm.height), pm.samples)

    def part(self, pn, y0, y1, skip):
        p, X = self.doc.pages[pn], self.x0
        chars = [c for c in p['chars'] if y0 + 3 <= c[2] < y1 + 4 and c[1][0] >= X - 1]
        art = [a for a in p['art'] if a[1] >= y0 - 3 and a[1] < y1 and a[3] < y1 + 6 and a[2] > X + 1]
        if X:   # 詳解表格的框線不算圖
            art = [a for a in art if a[0] > X - 4 and not (a[3] - a[1] < 2 and a[2] - a[0] > 200) and not (a[2] - a[0] < 2 and (a[0] < X + 3 or a[0] > p['w'] - 90))]
        figs, small = [], []
        for b in clusters(art):
            (figs if b[3] - b[1] > 27 and b[2] - b[0] > 12 else small).append(b)
        inside = lambda c: any(f[0] - 2 <= (c[1][0] + c[1][2]) / 2 <= f[2] + 2 and f[1] - 2 <= (c[1][1] + c[1][3]) / 2 <= f[3] + 2 for f in figs)
        chars = [c for c in chars if not inside(c)]
        if skip is not None:   # 拿掉題號
            row = sorted([c for c in chars if skip - 5 < c[1][1] < skip + 8 and c[1][0] < 85], key=lambda c: c[1][0]); s = ''
            for c in row:
                s += c[0]; chars.remove(c)
                if s.endswith(('.', '．')):
                    break
        self.left = min([self.left] + [c[1][0] for c in chars] + [f[0] for f in figs])
        # 依基線分行；分數的分子分母、上下標併進同一行
        atoms = [(c[1][0], c[1][1], c[1][2], c[1][3], c[0], c[2], c[3]) for c in chars] + [(b[0], b[1], b[2], b[3], '', None, 0) for b in small if b[2] - b[0] > .5 and not (X and b[2] - b[0] < 1.2)]
        # 分數：橫線上下的字，跟著橫線所在的那一行（分數裡還有分數時跟最外層）
        bars = sorted([a for a in atoms if not a[4] and a[3] - a[1] < 2 and 4 < a[2] - a[0] < 260], key=lambda a: a[0] - a[2]); axis = {}; inner = {}
        for f in bars:
            within = [a for a in atoms if a[4] and f[0] - 2 < (a[0] + a[2]) / 2 < f[2] + 2]
            up, down = [a for a in within if 2.6 < f[1] - a[5] < 17], [a for a in within if 5 < a[5] - f[1] < 18]
            if up and down:
                host = next((h for h in inner if h[0] - 2 <= f[0] and f[2] <= h[2] + 2 and abs(h[1] - f[1]) < 24), None)
                inner[f] = inner[host] if host else f[1] + 3.6; axis[f] = inner[f]
                for a in up + down:
                    axis.setdefault(a, inner[f])
        main = sorted({round(a[5], 0) for a in atoms if a[4] and a[6] > 9.5 and a not in axis}); base = []
        for y in main:
            if not base or y - base[-1][-1] > 5.5:
                base.append([y])
            else:
                base[-1].append(y)
        cnt = collections.Counter(round(a[5], 0) for a in atoms if a[4] and a[6] > 9.5 and a not in axis)
        lines = [[max(g, key=lambda y: cnt[y]), []] for g in base]
        # 分數：上下兩條很短的基線夾著一條長的 → 併到長的那行
        weight = [sum(cnt[y] for y in g) for g in base]; keep = []
        for i, l in enumerate(lines):
            near = [j for j in (i - 1, i + 1) if 0 <= j < len(lines) and abs(lines[j][0] - l[0]) < 12.5 and weight[j] > weight[i]]
            keep.append(not near)
        lines = [l for l, k in zip(lines, keep) if k] or [[y, []] for y in sorted({round(v) for v in axis.values()})] or [[(y0 + y1) / 2 + 4, []]]
        for a in atoms:
            cy = axis[a] if a in axis else a[5] if a[4] and a[6] > 9.5 else (a[1] + a[3]) / 2 + (3 if a[4] else 4)
            min(lines, key=lambda l: abs(l[0] - cy))[1].append(a)
        lines = [l for l in lines if l[1]]
        rows = [[b, min(a[1] for a in A), max(a[3] for a in A), sorted(A, key=lambda a: (a[0], a[1]))] for b, A in lines]
        for r in rows:   # 字下面的底線不影響斷行（圖是整條裁的，底線還在）
            words = [a for a in r[3] if a[4]]
            r[3] = [a for a in r[3] if a[4] or a in axis or a[3] - a[1] >= 2 or sum(min(a[2], w[2]) - max(a[0], w[0]) for w in words if min(a[2], w[2]) > max(a[0], w[0]) and -1 < a[1] - w[5] < 5) < (a[2] - a[0]) * .6]
        right = max([r[3][-1][2] for r in rows] + [0]); used = set(); last = None
        put = lambda f: (used.add(id(f)), self.figure(pn, f, y0, y1))
        for i, (b, r0, r1, A) in enumerate(rows):
            for f in figs:   # 沒有文字並排、或在這行之前的圖
                if id(f) not in used and f[3] < r0 + 6:
                    put(f)
            touch = [f for f in figs if id(f) not in used and f[1] < b - 4 < f[3]]
            if touch and any(sum(1 for r in rows if f[1] < r[0] - 4 < f[3]) < 2 for f in touch):
                self.messy = True   # 圖和一行字並排（多半是選項的圖）
            if any(a[2] > f[0] - 1 for f in touch for a in A):   # 圖旁邊還有散開的標示字
                self.messy = True
            top, bot = max(r0 - .6, rows[i - 1][0] + 3.2) if i else r0 - .6, min(r1 + .6, rows[i + 1][0] - 10) if i + 1 < len(rows) else r1 + .6
            for g in p['grid']:   # 格線不要跟著切進來
                if top - 1.5 < g < b - 6: top = g + 1.5
                if b + 1 < g < bot: bot = g - 1
            if bot - top < 6: top, bot = r0 - .6, r1 + .6
            self.wide += any(b2[0] - a2[2] > 20 for a2, b2 in zip(A, A[1:])); y = self.strip(pn, (min(a[0] for a in A) - 1, top, max(a[2] for a in A) + 1.5, bot)); ox = min(a[0] for a in A) - 1
            if last is not None and not (last > right - 40 and A[0][0] < 100 + X):
                self.flow.append(None)
            run, end = [A[0]], A[0][2]
            def emit(nx):
                txt = ''.join(a[4] for a in run); x = run[0][0]; w = min(end + 7, nx) - x if nx else end - x + 1
                self.flow.append(([round(x - ox, 1), y, round(max(w, .5), 1), round(bot - top, 1), round(bot - b, 1)], txt)); self.text += txt
            for ai, a in enumerate(A[1:], 1):
                p1 = next((q for q in reversed(run) if q[4]), None); pc, nc = p1[4] if p1 else '', a[4]
                gap = a[0] - end
                ok = gap > -.7 and nc not in NO_START and pc not in NO_END and (gap > 2.2 or (bool(pc and CJK.match(pc)) or bool(nc and CJK.match(nc))) and (len(run) >= 2 or not (pc and nc and CJK.match(pc) and CJK.match(nc))))
                opt = nc and nc in '(（' and (gap > -.7 or bool(OPT.match(nfkc(''.join(q[4] for q in A[ai:ai + 3])))))
                if ok or opt or (gap > -1.5 and nc not in NO_START and OPT.search(nfkc(''.join(q[4] for q in run)))):
                    emit(a[0]); run, end = [a], a[2]
                else:
                    run.append(a); end = max(end, a[2])
            emit(0); last = A[-1][2]
        for f in figs:
            if id(f) not in used:
                put(f)

    def strip(self, pn, box):
        im = self.image(pn, box); y = self.off; self.tiles.append(im); self.off += im.height + 2
        return round(y / ZOOM, 2)

    def figure(self, pn, f, y0, y1):
        box = (f[0] - 3, max(f[1] - 3, y0 - 2), f[2] + 3, min(f[3] + 3, y1 + 1)); name = f'f{len(self.figs)}'
        self.figs.append(name); self.pics[name] = pack(self.image(pn, box)); self.flow.append((['f', name, round(f[2] - f[0] + 6)], ''))

    def finish(self):
        if self.tiles:
            W = Image.new('L', (max(t.width for t in self.tiles), self.off), 255); y = 0
            for t in self.tiles:
                W.paste(t, (0, y)); y += t.height + 2
            self.pics['strip'] = pack(W); self.size = [round(W.width / ZOOM, 2), round(W.height / ZOOM, 2)]
        else:
            self.size = [0, 0]

    def whole(self, x0=None, lead=()):
        """整塊原樣裁圖"""
        ims = []
        x0 = x0 or max(30, (self.left if self.left < 999 else 60) - 2)
        for pn, y0, y1 in list(lead) + self.parts:
            p = self.doc.pages[pn]; ys = [c[1][3] for c in p['chars'] if y0 + 3 <= c[2] < y1 + 4] + [a[3] for a in p['art'] if a[1] >= y0 - 3 and a[3] < y1 + 6]
            xs = [c[1][2] for c in p['chars'] if y0 + 3 <= c[2] < y1 + 4] + [a[2] for a in p['art'] if a[1] >= y0 - 3 and a[3] < y1 + 6]
            tops = [c[1][1] for c in p['chars'] if y0 + 3 <= c[2] < y1 + 4] + [a[1] for a in p['art'] if a[1] >= y0 - 3 and a[3] < y1 + 6]
            if ys:
                a, z = max(y0 - 4, min(tops) - 1), min(max(ys) + 2, p['h'] - 45)
                a, z = max([a] + [g + 1.5 for g in p['grid'] if a - 1 <= g < a + 9]), min([z] + [g - 1 for g in p['grid'] if z - 9 < g <= z])
                ims.append(self.image(pn, (x0, a, min(max(xs) + 4, p['w']), z)))
        W = Image.new('L', (max(i.width for i in ims), sum(i.height for i in ims)), 255); y = 0
        for i in ims:
            W.paste(i, (0, y)); y += i.height
        return pack(W), round(W.width / ZOOM)


def pack(im):
    im = im.point([round(v / 36.43) * 255 // 7 for v in range(256)]); h = io.BytesIO(); im.save(h, 'WEBP', lossless=True, quality=60, method=4)
    return h.getvalue()


def options(flow):
    """在排版裡找 (A)(B)(C)…：回傳 [(代號, 起, 迄)]；要從 A 連續到至少 C"""
    marks = []; s = ''; where = []
    for i, x in enumerate(flow):
        if x:
            for c in nfkc(x[1]):
                s += c; where.append(i)
    for m in re.finditer(r'\(([A-J])\)', s):
        marks.append((m[1], where[m.start()], where[m.end() - 1], m.start()))
    best = []
    for k, m in enumerate(marks):
        if m[0] != 'A':
            continue
        chain = [m]
        for n in marks[k + 1:]:
            if n[0] == chr(ord(chain[-1][0]) + 1) and not re.search(r'[承由]$', s[:n[3]]):
                chain.append(n)
        if len(chain) >= len(best):
            best = chain
    return best if len(best) >= 3 else []


def clean(flow):
    out = [x and x[0] for x in flow]
    while out and out[0] is None:
        out.pop(0)
    while out and out[-1] is None:
        out.pop()
    return out


def cut(flow, chain):
    """切成題幹與各選項；拿掉選項前面印的 (A)"""
    spans = {}
    for n, (k, a, b, _) in enumerate(chain):
        end = chain[n + 1][1] if n + 1 < len(chain) else len(flow)
        if not nfkc(flow[a][1]).startswith('('):
            return None   # 代號前面黏著上一個選項的字
        head = nfkc(flow[b][1]); rest = head.split(f'({k})', 1)[-1] if f'({k})' in head else head.split(')', 1)[-1]
        if rest.strip():
            return None   # 代號和內容黏在同一塊，切不開
        spans[k] = flow[b + 1:end]
    stem, isfig = flow[:chain[0][1]], lambda x: bool(x) and x[0][0] == 'f'
    own = [k for k in spans if any(map(isfig, spans[k]))]
    if len(own) == 1 and any(x and not isfig(x) for x in spans[own[0]]):   # 只有一個選項有圖，而且它也有文字：是整題的附圖剛好印在旁邊
        stem = stem + [x for x in spans[own[0]] if isfig(x)]; spans[own[0]] = [x for x in spans[own[0]] if not isfig(x)]
    spans = {k: [x for x in v if x] for k, v in spans.items()}   # 選項裡不用照紙本換行
    return stem, spans


def answer(doc, part, ex):
    """詳解卷的簡答欄：題號和詳解之間的英文字母"""
    pn, y0, y1 = part[0]
    cs = sorted([c for c in doc.pages[pn]['chars'] if y0 + 3 <= c[2] < y1 + 4 and c[1][0] < ex - 1], key=lambda c: (round(c[2] / 6), c[1][0]))
    t = nfkc(''.join(c[0] for c in cs)); return re.sub(r'\d+\s*\.', '', t, count=1).strip()


def left(doc, part, ex, numx):
    """這一題詳解欄的左緣：表格每頁寬度可能不同，以這題自己的文字為準"""
    pn, y0, y1 = part[0]   # 簡答欄和詳解欄中間的直線最準
    wall = []
    for x in sorted(x for x, a, z in doc.pages[pn]['walls'] if a < y1 - 4 and z > y0 + 6 and numx + 8 < x < 190):
        if not wall or x - wall[-1] > 6: wall.append(x)
    if len(wall) > 1 and wall[1] - wall[0] < 112:   # 題號｜簡答｜詳解：第二條線右邊是詳解
        return wall[1] + 1.5
    xs = [l[1] for pn, y0, y1 in part for l in doc.pages[pn]['lines'] if y0 - 6 <= l[0] < y1 - 6 and l[1] > 66 and re.search(r'[\u4e00-\u9fff]|^[(（]', l[3]) and len(l[3]) > 1 and not re.match(r'[A-JＡ-Ｊ]{1,8}\s*[(（ ]', l[3])]
    return min(xs + [ex + 2]) - 2


def column(doc, run, parts):
    """詳解文字欄的左緣"""
    c = collections.Counter()
    for h in run:
        for pn, y0, y1 in parts[h[2]]:
            for l in doc.pages[pn]['lines']:
                if y0 - 6 <= l[0] < y1 - 6 and l[1] > 66 and not re.fullmatch(r'[A-JＡ-Ｊ,、\s或]+', l[3]):
                    c[round(l[1])] += 1
    top = c.most_common(1)[0][1]; return min(x for x, n in c.items() if n >= max(min(3, top), top * .2)) - 2


def convert(book, src, out):
    items, topics, stat, off = [], [], collections.Counter(), 0
    fixed, same, shift = book.get('fix', {}), book.get('with', {}), {int(k): v for k, v in book.get('shift', {}).items()}
    for part in book['parts']:
        Q = Doc(os.path.join(src, part['q']), part['q'] == part['s']); pairs = []
        if part['s'] != part['q']:
            S = Doc(os.path.join(src, part['s']), True); pairs = [(Q.runs()[0], S.runs()[0])]
            assert len(Q.runs()) == 1 == len(S.runs()), (part, [len(r) for r in Q.runs()], [len(r) for r in S.runs()])
        else:   # 同一檔裡：一段題目接一段詳解，題數相同
            S = Q; R = [r for r in Q.runs() if len(r) >= 5]; i = 0
            while i + 1 < len(R):
                if len(R[i]) == len(R[i + 1]):
                    pairs.append((R[i], R[i + 1])); i += 2
                else:
                    print('  跳過一段', R[i][0][:3], len(R[i])); i += 1
        qs, ss = Q.sections(), S.sections()
        for qr, sr in pairs:
            stop = lambda doc, run: next(((h[0], h[1]) for r in doc.runs() for h in r[:1] if (h[0], h[1]) > (run[-1][0], run[-1][1])), (len(doc.pages) - 1, doc.pages[-1]['h'] - 45))
            qp, sp = regions(Q, qr, qs, stop(Q, qr)), regions(S, sr, ss, stop(S, sr)); base_ex = column(S, sr, sp); base = off
            big = small = ''; si = 0; order = [s for s in qs if s[:2] <= (qr[-1][0], qr[-1][1])]
            for h in qr:
                n = h[2]; num = base + n; off = max(off, num)
                while si < len(order) and order[si][:2] < (h[0], h[1]):
                    t = order[si][3]; si += 1
                    if re.match(r'主題|單元|\d-\d', t): big, small = t, ''
                    elif re.match(r'題型', t): small = t
                topic = part.get('topic') or re.sub(r'^(主題|題型|單元)\s*[一二三四五六七八九十\d⼀⼆三四五六]*\s*[、:：]?\s*|^\d-\d\s*', '', (small if part.get('small') or not big else big)).strip() or book['name']
                if topic not in topics: topics.append(topic)
                m = n + next((v for k, v in sorted(shift.items(), reverse=True) if num >= k), 0)
                if m not in sp or not qp[n]:
                    stat['缺詳解']; continue
                ex = left(S, sp[m], base_ex, next(x[3] for x in sr if x[2] == m)); ans = fixed.get(str(num)) or answer(S, sp[m], ex); a = re.sub(r'[,、\s]', '', ans)
                if not LETTERS.fullmatch(a):   # 簡答和詳解印在同一行，或這題的欄寬不同
                    wide_ans = answer(S, sp[m], base_ex); hit = LETTERS.match(wide_ans)
                    if hit and (hit.end() == len(wide_ans) or re.match(r'[(\s\u4e00-\u9fff]', wide_ans[hit.end():])):
                        ans = a = hit[0]
                lead = [(pg - 1, y0, y1) for pg, y0, y1 in book.get('extra', {}).get(str(num), [])]   # 題組共用的題幹：放在這一題前面，整塊裁圖
                if str(num) in same: lead += qp[same[str(num)] - base]
                q = Item(Q, qp[n], 0, h[1]); text = nfkc(q.text)
                if not re.fullmatch(r'[A-J]{1,8}', a) or (',' in ans and len(set(a)) < len(a)) or a != ''.join(sorted(set(a))):
                    stat['非選或多小題'] += 1; items.append({'num': num, 'skip': ans[:20] or '（空白）', 'head': text[:40]}); continue
                q.finish(); chain = options(q.flow); letters = [c[0] for c in chain]; got = cut(q.flow, chain) if chain and num not in book.get('full', []) and not q.messy and a[-1] <= letters[-1] and not lead else None
                if got and any(not [x for x in v if x] for v in got[1].values()): got = None
                it = {'num': num, 'ans': a, 'type': '多選' if len(a) > 1 or re.search(r'多選|應選[兩二三2-5]', text[:400]) else '單選', 'topic': topics.index(topic), 'text': text, 'size': q.size,
                      'head': re.sub(r'^[（(]多選[)）]', '', text)[:44], 'at': f"{small or big} 第 {n} 題" if len(pairs) > 1 or len(book['parts']) > 1 else ''}
                pics = dict(q.pics)
                if got:
                    it['stem'], it['opts'] = clean(got[0]), {k: clean(v) for k, v in got[1].items()}; stat['可打亂'] += 1
                else:
                    w, wide = q.whole(lead=lead); pics = {'full': w}; it['full'] = wide; it['opts'] = {k: [] for k in (letters if len(letters) >= 3 and a[-1] <= letters[-1] else book.get('letters', {}).get(str(num)) or 'ABCDEFGHIJ'[:max(5, ord(a[-1]) - 64)])}; stat['整題裁圖'] += 1
                s = Item(S, sp[m], ex); s.finish()
                if not any(s.flow): it['sol'], sp_ = {}, {}; stat['沒有詳解'] += 1
                elif s.messy or s.wide > 1 or sum(f is not None and f[0][0] == 'f' for f in s.flow) > 1 or any(x and x[0][0] != 'f' and x[0][3] > 34 for x in s.flow):
                    w, wide = s.whole(); it['sol'] = {'full': wide}; sp_ = {'full': w}; stat['詳解整塊'] += 1
                else:
                    it['sol'] = {'flow': clean(s.flow), 'size': s.size}; sp_ = s.pics
                it['soltext'] = nfkc(s.text)[:200]
                d = os.path.join(out, f"{book['code']}-{num:03d}"); os.makedirs(d, exist_ok=True)
                for k, v in pics.items(): open(os.path.join(d, 'q_' + k + '.webp'), 'wb').write(v)
                for k, v in sp_.items(): open(os.path.join(d, 's_' + k + '.webp'), 'wb').write(v)
                it['pics'], it['spics'] = sorted(pics), sorted(sp_); items.append(it); stat[it['type']] += 1
    json.dump({'code': book['code'], 'name': book['name'], 'topics': topics, 'items': items}, open(os.path.join(out, book['code'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(book['code'], book['name'], '共', len(items), '收', sum('ans' in i for i in items), dict(stat), topics)


def main():
    cfg, src, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
    books = [b for b in json.load(open(cfg, encoding='utf-8'))['books'] if len(sys.argv) < 5 or b['code'] in sys.argv[4].split(',')]
    with concurrent.futures.ProcessPoolExecutor() as ex:
        for f in [ex.submit(convert, b, src, out) for b in books]:
            f.result()


if __name__ == '__main__':
    main()
