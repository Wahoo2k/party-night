"""Cuts a filmed game (film.mjs) into the finished video: TV and phone side by side with camera moves, captions, the
host's recorded lines, the game's own music and sounds, and an end card.
  python3 tools/gamevideo/cut.py <film dir> <out.mp4> [--stills <dir>]    (--stills: one picture a second, no video)"""
import csv, json, os, re, subprocess, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
D, OUT = sys.argv[1], sys.argv[2]
STILLS = sys.argv[sys.argv.index('--stills') + 1] if '--stills' in sys.argv else None
ROOT = os.path.abspath(os.path.dirname(__file__) + '/../..')
FONTS = os.environ.get('FONTS', '/tmp/gv/fonts')
F = json.load(open(D + '/film.json')); FPS = F['fps']; W, H = 1920, 1080; END = 3.6; SR = 44100
marks = {m['name']: m for m in F['marks']}
# Where the TV (x, y, width) and the phone (x, y, width) sit in each camera.
CAM = {'full': ((0, 0, 1920), (2000, 90, 430)), 'tv': ((180, 34, 1560), (1990, 90, 430)), 'both': ((54, 130, 1330), (1446, 52, 420)), 'phone': ((-250, 120, 1240), (1130, -262, 620)), 'corner': ((-1060, -640, 2840), (1990, 90, 430))}   # corner: the bottom right of the TV

shots, t = [], 0.0
for x in F['edit']:
    m = marks.get(x.get('from') or f"w{F['edit'].index(x)}")
    if not m: print('NOT FILMED', x.get('at')); continue
    f0 = m['f'] + (round(x['a'] * FPS) if x.get('from') else 0)
    n = (marks[x['to']]['f'] - f0) if x.get('to') else round(x['d'] * FPS)
    n = min(n, F['n'] - f0)
    cam = x['cam'] if isinstance(x['cam'], list) else [[0, x['cam']]]
    shots.append(dict(f0=f0, n=n, at=t, cam=cam, vo=x.get('vo', []), big=x.get('big'), live=x.get('live', 1), ph=x.get('at', '').split(':')[0] if shots else 'title')); t += n / FPS
BODY = t; TOTAL = t + END; N = round(TOTAL * FPS)

def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))
VO, free = [], 0.0
for s in shots:
    for v in s['vo']:
        at = max(s['at'] + v[0], free)
        for c in v[4]:
            p = f'{ROOT}/audio/voice/{c["id"]}.mp3'
            if not os.path.exists(p): print('no recording, caption only:', c['t']); p = None
            d = v[2] if len(v) > 2 and v[2] else dur(p) if p else 0.9 + 0.055 * len(c['t'])
            VO.append(dict(t=at, d=d, p=p, text=(v[3] if len(v) > 3 and v[3] else c['t']).replace(' blank.', ' ____.').replace('🕵️ ', '') )); at += d + 0.22
        free = at
        if at > TOTAL - END + 0.6: print('voice runs into the end card at', round(at, 1))
# The host's own words during the game, wherever they fit whole into a shot that has no line of ours at that moment.
SAID = {r['id']: r['text'] for r in csv.DictReader(open(ROOT + '/audio/record-list.csv'))}
told = {v['text'] for v in VO}
for s in shots:
    if not s['live'] or not s['n']: continue
    t0 = F['frames'][s['f0']] - 1 / FPS
    for e in F['sounds']:
        m = re.search(r'audio/voice/(\w+)\.mp3', e.get('url') or '')
        if not m or m[1] not in SAID: continue
        a = s['at'] + e['t'] - t0; b = a + e['dur']
        if a < s['at'] - 0.02 or b > s['at'] + s['n'] / FPS + 0.25 or SAID[m[1]] in told or (e.get('end') and e['end'] < e['t'] + e['dur'] - 0.1): continue
        if any(a < v['t'] + v['d'] + 0.3 and b > v['t'] - 0.3 for v in VO): continue
        VO.append(dict(t=a, d=e['dur'], p=f'{ROOT}/audio/voice/{m[1]}.mp3', text=SAID[m[1]].replace(' blank.', ' ____.'))); told.add(SAID[m[1]])
VO.sort(key=lambda v: v['t'])
E1 = lambda x: 1 - (1 - x) ** 3
def camera(t):
    """The camera at t: eased between the shot's cameras; the first one of a shot eases on from the last shot's."""
    prev, start, want = CAM['full'], 0, CAM['full']
    for s in shots:
        for a, c in s['cam']:
            if s['at'] + a <= t + 1e-6: prev, start, want = want, s['at'] + a, CAM[c]
    k = min(1, (t - start) / 0.6) if start else 1; k = E1(k)
    return [tuple(p + (w - p) * k for p, w in zip(a, b)) for a, b in zip(prev, want)]

# Everything is laid out on 1920x1080 and drawn once at the size of the video (R), not drawn big and shrunk.
OW, OH = 1280, 720; R = OW / W
art = Image.open(f'{ROOT}/art/{F["id"]}.jpg').convert('RGB').resize((OW, OH)).filter(ImageFilter.GaussianBlur(27))
BG = Image.blend(art, Image.new('RGB', (OW, OH), (11, 15, 44)), 0.72)
endimg = Image.open(D + '/end.png').convert('RGB').resize((round(OW * 1.03), round(OH * 1.03)), Image.LANCZOS)
font = ImageFont.truetype(FONTS + '/o800.ttf', 40)
masks = {}
def rounded(w, h, r):
    k = (w, h, r)
    if k not in masks:
        if len(masks) > 60: masks.clear()
        m = Image.new('L', (w * 2, h * 2), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), r * 2, fill=255); masks[k] = m.resize((w, h), Image.BILINEAR)
    return masks[k]
def device(im, src, x, y, w, h, bez, r, color):
    x, y, w, h, bez, r = (round(v * R) for v in (x, y, w, h, bez, r))
    if x >= OW or x + w <= 0: return
    im.paste(color, (x - bez, y - bez), rounded(w + 2 * bez, h + 2 * bez, r + bez))
    im.paste(src.resize((w, h), Image.LANCZOS if w < src.width else Image.BICUBIC, reducing_gap=2.0), (x, y), rounded(w, h, r))
caps = {}
def caption(text, narrow):
    if text not in caps:
        words, lines = text.split(), ['']
        total = font.getlength(text); lim = 900 if narrow else 1500 if total <= 1500 else max(900, total / 2 + 90)
        for w in words:
            if lines[-1] and font.getlength(lines[-1] + ' ' + w) > lim: lines.append('')
            lines[-1] = (lines[-1] + ' ' + w).strip()
        cw = int(max(font.getlength(l) for l in lines)) + 64; ch = 50 * len(lines) + 34
        c = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); d = ImageDraw.Draw(c); d.rounded_rectangle((0, 0, cw - 1, ch - 1), 22, fill=(9, 11, 32, 236))
        for i, l in enumerate(lines): d.text((cw / 2, 17 + 25 + i * 50), l, font=font, fill=(255, 244, 224), anchor='mm')
        caps[text] = c.resize((round(c.width * R), round(c.height * R)), Image.LANCZOS)
    return caps[text]
def frame(i):
    t = i / FPS
    if t < BODY:
        s = [s for s in shots if s['at'] <= t + 1e-6][-1]; k = min(s['n'] - 1, max(0, round((t - s['at']) * FPS))); f = f'{s["f0"] + k:05d}.jpg'
        if not os.path.exists(f'{D}/tv/{f}'): f = sorted(os.listdir(D + '/tv'), key=lambda x: abs(int(x[:5]) - s['f0'] - k))[0]
        (tx, ty, tw), (px, py, pw) = camera(t); tx, ty, tw, px, py, pw = map(round, (tx, ty, tw, px, py, pw))
        tv = Image.open(f'{D}/tv/{f}')
        if tw >= 1920: im = tv.convert('RGB').resize((OW, OH), Image.LANCZOS)
        else:
            im = BG.copy(); th = round(tw * 9 / 16); device(im, tv, tx, ty, tw, th, max(6, tw // 120), 12, (4, 5, 12))
            if px < W and os.path.exists(f'{D}/ph/{f}'): device(im, Image.open(f'{D}/ph/{f}'), px, py, pw, round(pw * 844 / 390), round(pw / 36), round(pw * 0.12), (3, 3, 8)); iw = round(pw * 0.27); ih = round(pw * 0.07); iw, ih = round(iw * R), round(ih * R); im.paste((0, 0, 0), (round((px + pw / 2) * R - iw / 2), round((py + pw * 0.028) * R)), rounded(iw, ih, ih // 2))
        for v in VO:
            if v['t'] - 0.05 <= t < v['t'] + v['d'] + 0.2:
                c = caption(v['text'], any(CAM['phone'][0][0] + 60 > k[0][0] and k[1][0] < W for k in (camera(v['t'] + q * v['d']) for q in (0, 0.25, 0.5, 0.75, 1))))
                near = max(0, min(1, (54 - tx) / 304)) if px < W else 0; cx = W / 2 + (520 - W / 2) * near   # beside the phone when it is up close, never over its buttons
                im.paste(c, (round(cx * R - c.width / 2), round(OH - 34 * R) - c.height), c)
        return im
    u = t - BODY; im = endimg
    z = 1 + 0.02 * u / END; k = im.width / OW / z; im = im.transform((OW, OH), Image.AFFINE, (k, 0, (im.width - OW * k) / 2, 0, k, (im.height - OH * k) / 2), Image.BICUBIC)
    if u < 0.35: im = Image.blend(frame(int(BODY * FPS) - 1), im, u / 0.35)
    return im
def raw(i): return frame(i).tobytes()

# ---- sound ----
def load(p):
    a = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']), np.float32); return a.copy()
def env(ev, t0, n):
    tt = t0 + np.arange(n) / SR; out = np.zeros(n, np.float32); ev = sorted(ev, key=lambda e: e[0])
    for i, (a, v, k) in enumerate(ev):
        out[tt >= a] = v
        if k != 'set' and i:
            a0, v0 = ev[i - 1][:2]; m = (tt >= a0) & (tt < a)
            if a > a0: q = (tt[m] - a0) / (a - a0); out[m] = v0 * (max(v, 1e-6) / max(v0, 1e-6)) ** q if k == 'exp' else v0 + (v - v0) * q
    return out
def sound(path):
    n = int((TOTAL + 0.2) * SR); fx, vo = np.zeros(n, np.float32), np.zeros(n, np.float32); cache = {}; ft = F['frames']; used = 0
    def add(bus, a, t, g=1.0):
        i = int(t * SR); m = min(len(a), n - i)
        if m > 0: bus[i:i + m] += a[:m] * g
    for s in shots:
        t0, t1 = ft[s['f0']] - 1 / FPS, ft[s['f0'] + s['n'] - 1]
        loud = F.get('loud', {}).get(s['ph'], 1.0)   # a step whose sounds are the game (Freeze Dance's music) comes up louder
        for e in F['sounds']:
            if not t0 <= e['t'] < t1: continue
            at = s['at'] + e['t'] - t0
            if e['kind'] == 'clip':
                u = e.get('url') or ''
                if not u.startswith('audio/sfx/') or re.search(r'/(theme|bed|music)-', u) or e.get('loop'): continue
                a = cache.setdefault(u, None) if u in cache else cache.setdefault(u, load(f'{ROOT}/{u}'))
                a = a[int(e['off'] * SR):]; r = e['rate']
                if r != 1: a = np.interp(np.arange(0, len(a) - 1, r), np.arange(len(a)), a).astype(np.float32)
                a = a[:int(4.5 * SR)].copy(); k = min(len(a), SR // 3); a[-k:] *= np.linspace(1, 0, k)
                g = 1.0
                for ch in e['g']: g *= [v for tt, v, _ in ch][-1]
                add(fx, a, at, g * loud); used += 1
            elif e['kind'] == 'osc' and e.get('end'):
                m = int(min(3, e['end'] - e['t']) * SR)
                if m < 50: continue
                f = env(e['f'], e['t'], m); ph = np.cumsum(f) / SR; w = {'sine': np.sin(2 * np.pi * ph), 'square': np.sign(np.sin(2 * np.pi * ph)) * 0.7, 'triangle': 2 * np.abs(2 * (ph % 1) - 1) - 1, 'sawtooth': (2 * (ph % 1) - 1) * 0.7}[e['type']]
                for ch in e['g']: w = w * env(ch, e['t'], m)
                add(fx, w.astype(np.float32), at, loud); used += 1
    duck = np.ones(n, np.float32)
    for v in VO:
        if not v['p']: continue
        a = load(v['p'])[:int(v['d'] * SR)]; k = min(len(a), int(0.05 * SR)); a = a.copy(); a[-k:] *= np.linspace(1, 0, k); a *= 0.11 / max(1e-4, np.sqrt(np.mean(a[np.abs(a) > 0.01] ** 2)))
        add(vo, a, v['t']); duck[int(max(0, v['t'] - 0.15) * SR):int((v['t'] + v['d'] + 0.1) * SR)] = 0.42
    k = int(0.25 * SR); c = np.cumsum(np.concatenate([np.full(k, duck[0]), duck])); duck = ((c[k:] - c[:-k]) / k)[:n]
    # Each tune is 40 to 96 seconds: joined to itself with a short fade, and swapped for the livelier last one at a `big` shot.
    def tune(name, m):
        a = load(f'{ROOT}/audio/sfx/{name}.mp3'); x = int(0.9 * SR); a = a[:len(a) - int(0.4 * SR)]; o = a.copy()
        while len(o) < m: k = np.linspace(0, 1, x, dtype=np.float32); o[-x:] = o[-x:] * (1 - k) + a[:x] * k; o = np.concatenate([o, a[x:]])
        o = o[:m].copy(); o *= 0.075 / max(1e-4, np.sqrt(np.mean(o ** 2))); return o
    # A game without a tune of its own (its sounds are the game) says in `tunes` which steps get music here; the rest stay clear.
    mu = tune(F['music'], n) * 0.5 if F.get('music') else np.zeros(n, np.float32); big = next((s['at'] for s in shots if s['big']), None)
    if big is not None and F.get('music') and F.get('music2'):
        i = int(big * SR); x = int(0.5 * SR); k = np.linspace(1, 0, x, dtype=np.float32); b = tune(F['music2'], n - i + x) * 0.55; mu[i:] = 0; mu[i - x:i] *= k; b[:x] *= 1 - k; mu[i - x:] += b
    run, T = None, F.get('tunes') or {}
    for s in shots if T else []:   # neighbours with the same tune play on through the cut
        nm = T.get(s['ph'], T.get('*')); i, m = int(s['at'] * SR), int(s['n'] / FPS * SR); m = n - i if s is shots[-1] else m
        if not nm: run = None; continue
        run = run if run and run[0] == nm else [nm, tune(nm, n) * 0.5, 0]; a = run[1][run[2]:run[2] + m].copy(); x = min(m, int(0.05 * SR))
        if not run[2]: a[:x] *= np.linspace(0, 1, x)
        k = shots.index(s)
        if s is not shots[-1] and T.get(shots[k + 1]['ph'], T.get('*')) != nm: a[-x:] *= np.linspace(1, 0, x)
        mu[i:i + len(a)] = a; run[2] += m
    mu[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))
    out = np.tanh((vo * 1.15 + fx * 0.5 * (0.5 + 0.5 * duck) + mu * duck) * 1.1)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100', path], input=out.astype(np.float32).tobytes(), check=True)
    print('sounds from the game:', used)
if __name__ == '__main__':
    print(f'{TOTAL:.1f} s;', 'shots', [(round(s['at'], 1), round(s['n'] / FPS, 1)) for s in shots]); print('voice', [(round(v['t'], 1), round(v['t'] + v['d'], 1), v['text'][:28]) for v in VO])
    if STILLS:
        os.makedirs(STILLS, exist_ok=True); fr = list(range(0, N, FPS))
        with Pool(4) as p:
            for i, b in zip(fr, p.imap(raw, fr)): Image.frombytes('RGB', (OW, OH), b).save(f'{STILLS}/{i // FPS:03d}.jpg')
        sys.exit()
    wav = OUT + '.wav'; sound(wav)
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '112k', '-shortest', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
    with Pool(3) as p:
        for b in p.imap(raw, range(N), chunksize=6): ff.stdin.write(b)
    ff.stdin.close(); ff.wait(); os.remove(wav); print(OUT, os.path.getsize(OUT) // 1024, 'KB')
