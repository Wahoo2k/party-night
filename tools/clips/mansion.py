# Flashlight Tag art (31 Dec): Blender stills the game draws itself. No video, so the onn draws them for free.
# The three floors (walls, furniture, mirrors) are read from js/games/flashlight-map.js, so the art and the lights always agree.
#   <floor>-dark   a floor by moonlight;  <floor>-lit  the same floor with the lights on: the game shows it inside every beam
#   body           a dinner guest, every pose (POSES), no head: the player's own character is drawn on top.
#                  tint: only the jacket, white on clear (the game colours it)
#   ruby           the ruby everybody is after;  box  the picture for the game's box;  world  the room behind the menus
# Run: python3 tools/clips/mansion.py --what all --out /tmp/mansion  (pip install bpy), then --webp /tmp/mansion art/flashlight
import argparse, json, math, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import pool as P
import town as T
from pool import srgb, mat
from town import grain, box, cyl, ball, cone, torus, link

ELEV, PX, PY = 62, 1600, 990
WIDE = 34.0                                   # squares across the picture (the floor is 32, plus a margin)
SE, CE = math.sin(math.radians(ELEV)), math.cos(math.radians(ELEV))
TALL, FOOT = WIDE * PY / PX, 0.35             # squares up the picture; the gap under the floor's front edge
FR, FW, MID = 224, 3.0, 1.1
T.FR, T.FW, T.MID = FR, FW, MID
GROUND = 0.5 + MID * math.cos(math.radians(T.TILT)) / FW
POSES = ['idle', 'aim', 'caught', 'cheer']
src = open(os.path.join(HERE, '../../js/games/flashlight-map.js')).read()
FLOORS = json.loads(re.search(r'FLOORS = (\[.*?\n\]);', src, re.S)[1]); W, H = 32, 20
WALL = 2.1

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/mansion'); ap.add_argument('--samples', type=int, default=72); ap.add_argument('--scale', type=float, default=1); ap.add_argument('--webp', nargs=2)
    a = ap.parse_args()
    if a.webp: return webp(*a.webp)
    import bpy as B
    global bpy; bpy = P.bpy = T.bpy = B; os.makedirs(a.out, exist_ok=True); ids = [f['id'] for f in FLOORS]
    for n in ([i + k for i in ids for k in ('-dark', '-lit')] + ['body', 'ruby', 'box', 'world'] if a.what == 'all' else a.what.split(',')):
        if n == 'body': bodies(a.out, a.samples); continue
        if n == 'ruby': P.reset(256, 256); T.flat(2.3, 0.1); T.lamp(); ruby(); P.render(os.path.join(a.out, 'ruby.png'), a.samples); continue
        w, h = (1200, 1200) if n == 'box' else (1600, 900) if n == 'world' else (PX, PY); P.reset(int(w * a.scale), int(h * a.scale), clear=False)
        if n == 'box': box_scene()
        elif n == 'world': world_scene()
        else: f, k = n.split('-'); camera(); floor(next(q for q in FLOORS if q['id'] == f)); light(k == 'lit')
        T.look(); P.render(os.path.join(a.out, n + '.png'), a.samples)

def webp(src, dst):
    from PIL import Image
    os.makedirs(dst, exist_ok=True); at = lambda n: os.path.join(src, n + '.png'); has = lambda *n: all(os.path.exists(at(q)) for q in n)
    for f in FLOORS:
        for k in ('dark', 'lit'):
            n = f['id'] + '-' + k
            if has(n): im = Image.open(at(n)).convert('RGB'); im.save(os.path.join(dst, n + '.webp'), 'WEBP', quality=84, method=6); im.resize((960, 594), Image.LANCZOS).save(os.path.join(dst, n + '-s.webp'), 'WEBP', quality=78, method=6)   # -s: the phones'
    if has('box'): Image.open(at('box')).convert('RGB').save(os.path.join(dst, '../box/flashlight.jpg'), quality=88)
    if has('world'):   # then tools/worldlit.py flashlight
        im = Image.open(at('world')).convert('RGB').resize((1920, 1080), Image.LANCZOS); im.save(os.path.join(dst, '../world/flashlight.jpg'), quality=84, progressive=True)
        im.crop((0, 270, 1920, 804)).resize((860, 239), Image.LANCZOS).save(os.path.join(dst, '../world/flashlight-s.jpg'), quality=80, progressive=True)
    def strip(names, out):
        if not has(*names): return
        ims = [Image.open(at(n)).convert('RGBA') for n in names]; s = Image.new('RGBA', (sum(i.width for i in ims), ims[0].height)); x = 0
        for i in ims: s.paste(i, (x, 0)); x += i.width
        s.save(os.path.join(dst, out + '.webp'), 'WEBP', quality=88, method=6)
    strip(POSES, 'body'); strip([p + '-m' for p in POSES], 'tint'); strip(['ruby'], 'ruby')
    h = os.path.join(src, 'heads.json')
    if os.path.exists(h): json.dump({'frame': FR, 'unit': FR / FW, 'ground': round(FR * GROUND, 1), 'poses': POSES, 'head': [json.load(open(h))[p] for p in POSES]}, open(os.path.join(dst, 'body.json'), 'w'), separators=(',', ':'))

def camera():
    c = link('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = WIDE; c.data.clip_end = 300; y = (-H / 2 * SE - FOOT + TALL / 2) / SE
    c.location = (0, y - 60 * CE, 60 * SE); c.rotation_euler = (math.radians(90 - ELEV), 0, 0); bpy.context.scene.camera = c
def sun(rot, power, col, soft): s = link('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy, s.data.color, s.data.angle = power, srgb(col)[:3], math.radians(soft); s.rotation_euler = [math.radians(q) for q in rot]
def light(on):
    w = bpy.context.scene.world.node_tree.nodes['Background']
    if on: w.inputs['Color'].default_value = srgb('#ffe2b4'); w.inputs['Strength'].default_value = 0.75; sun((28, -20, 0), 3.0, '#ffe0ae', 14)
    else: w.inputs['Color'].default_value = srgb('#4a62c0'); w.inputs['Strength'].default_value = 0.62; sun((38, 26, 0), 1.7, '#8fb0ff', 3)

# ---- materials ----
def planks(name, a, b, gap, along=True, wide=0.55):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = T.brick(name, a, b, gap, 1.0, 5.0, wide, 0.37); mp = next(n for n in m.node_tree.nodes if n.type == 'MAPPING'); mp.inputs['Rotation'].default_value = (0, 0, 0 if along else math.pi / 2); return m
def wood(c='#6b3f22', d='#55301a'): return grain('wood' + c, c, d, 5, 0.45, 0.12, 0.25)
def brass(): return mat('brass', '#d9a441', 0.25)
def cloth(c, d): return grain('cloth' + c, c, d, 14, 0.95, 0.35)
def glass(): return T.glow('glass', '#8fd4f7', 0.4)

# ---- a floor ----
STYLE = {'hall': ('#8a5a34', '#7a4c2a', '#6f2430', '#c9a86a'), 'library': ('#6d4326', '#5d371e', '#23503f', '#a98a4e'), 'attic': ('#93785a', '#80664a', '#6d6256', '#8d7a5e')}
def rug(x, y, w, h, a, b, trim):
    X, Y = x + w / 2 - W / 2, H / 2 - y - h / 2; box((X, Y, 0.02), (w, h, 0.05), cloth(a, b), 0.02); box((X, Y, 0.03), (w - 0.5, h - 0.5, 0.05), cloth(trim, trim), 0.02); box((X, Y, 0.04), (w - 0.75, h - 0.75, 0.05), cloth(a, b), 0.02)
    for i in (-1, 1): o = box((X + i * (w - 0.75) * 0.27, Y, 0.05), (0.75, 0.75, 0.05), cloth(trim, trim)); o.rotation_euler[2] = 0.785
def floor(f):
    a, b, paper, trim = STYLE[f['id']]; rnd = random.Random(4); box((0, 0, -0.25), (W, H, 0.5), planks('floor', a, b, '#3a2414'))
    box((0, 0, -3), (90, 90, 0.2), mat('ground', '#0b0d16', 1)); box((0, 0, -0.6), (W + 0.5, H + 0.5, 0.6), wood('#3b2416', '#2d1a10'))
    if f['id'] == 'hall': rug(1.5, 6.5, 8, 6, '#7c2b36', '#6c222d', '#d8b46a'); rug(12, 6, 8, 9.5, '#2c4a6e', '#243e5e', '#d8b46a'); rug(22.7, 2.7, 8.6, 5.8, '#3b5a3a', '#304b30', '#d8b46a')
    if f['id'] == 'library': rug(12.5, 5, 7, 11, '#8a3a2e', '#762f25', '#d8b46a'); rug(2, 5.6, 7, 2.8, '#2f5a50', '#264a42', '#c9a86a'); rug(23.5, 10.7, 7, 2.6, '#2f5a50', '#264a42', '#c9a86a')
    if f['id'] == 'attic': rug(11.5, 11.4, 9, 4.6, '#5a4a6e', '#4b3d5d', '#b59a6a')
    wall = grain('paper', paper, paper, 3, 0.9); top = wood('#4a2c1a', '#3b2214')
    box((0, H / 2 + 0.2, WALL / 2), (W + 0.8, 0.4, WALL), wall); box((0, H / 2 + 0.2, WALL + 0.06), (W + 0.9, 0.5, 0.14), top); box((0, H / 2 - 0.03, 0.16), (W, 0.08, 0.32), top)
    for s in (-1, 1): box((s * (W / 2 + 0.2), 0, 0.35), (0.4, H + 0.8, 0.7), wood('#4a2c1a', '#3b2214'), 0.03)
    box((0, -H / 2 - 0.12, 0.05), (W + 0.8, 0.24, 0.25), top)
    taken = [(t['x'], t['x'] + t['w']) for t in f['things'] if t['y'] < 2]
    for x in range(2, W - 1, 3):   # pictures and windows along the back wall, wherever nothing stands in front
        if any(x - 1.2 < q and x + 1.2 > p for p, q in taken): continue
        X = x - W / 2
        if x % 2: box((X, H / 2 - 0.03, 1.2), (1.5, 0.06, 1.2), mat('fr', '#c39a4a', 0.35), 0.03); box((X, H / 2 - 0.07, 1.2), (1.2, 0.05, 0.9), grain('pic%d' % x, ('#3d5a50', '#6b4a3a', '#46506e')[x % 3], '#22302e', 2, 0.6))
        else: box((X, H / 2 - 0.03, 1.2), (1.5, 0.06, 1.5), top, 0.03); T.ON = 1.0; box((X, H / 2 - 0.07, 1.2), (1.25, 0.05, 1.25), T.glow('moonwin', '#9fc0ff', 1.6)); box((X, H / 2 - 0.1, 1.2), (0.07, 0.05, 1.25), top); box((X, H / 2 - 0.1, 1.2), (1.25, 0.05, 0.07), top)
    for t in f['things']: globals()[t['k'] + '_'](t['x'] + t['w'] / 2 - W / 2, H / 2 - t['y'] - t['h'] / 2, t['w'], t['h'], rnd, f)
    x, y = f['gem']; X, Y = x + 0.5 - W / 2, H / 2 - y - 0.5; cyl(0.62, 0.12, (X, Y, 0.08), brass(), 40); cyl(0.5, 0.14, (X, Y, 0.14), cloth('#5b1f6e', '#4b195b'), 40)

def wall_(x, y, w, h, r, f): box((x, y, WALL / 2), (w * 0.7, h, WALL), grain('paper', '#777777', '#777777')); box((x, y, WALL + 0.06), (w * 0.86, h + 0.06, 0.14), wood('#4a2c1a', '#3b2214')); box((x, y, 0.16), (w * 0.82, h + 0.04, 0.32), wood('#4a2c1a', '#3b2214'))
def stairs_(x, y, w, h, r, f):
    n = 9
    for i in range(n): d = h / n; z = 0.22 + i * 0.24; Y = y - h / 2 + d * (i + 0.5); box((x, Y, z / 2), (w - 0.5, d, z), wood('#7a4a28', '#66391d')); box((x, Y - 0.02, z / 2 + 0.02), (w * 0.55, d, z + 0.03), cloth('#8d2430', '#7a1c28'))
    for s in (-1, 1):
        for i in range(n): cyl(0.05, 0.8, (x + s * (w / 2 - 0.2), y - h / 2 + h / n * (i + 0.5), 0.6 + i * 0.24), wood('#efe3cc', '#dccdb0'), 10)
        o = box((x + s * (w / 2 - 0.2), y, 1.9), (0.16, math.hypot(h, 2.0), 0.12), wood('#4a2c1a', '#3b2214'), 0.03); o.rotation_euler[0] = math.atan2(1.95, h); cyl(0.15, 1.2, (x + s * (w / 2 - 0.2), y - h / 2 + 0.1, 0.6), wood('#4a2c1a', '#3b2214'), 16); ball(0.2, (x + s * (w / 2 - 0.2), y - h / 2 + 0.1, 1.3), brass())
def legs(x, y, w, h, z, m):
    for a in (-1, 1):
        for b in (-1, 1): cyl(0.1, z, (x + a * (w / 2 - 0.25), y + b * (h / 2 - 0.25), z / 2), m, 12, r2=0.13)
def table_(x, y, w, h, r, f):
    m = wood('#5a3019', '#472412'); box((x, y, 0.45), (w - 0.5, h - 0.5, 0.85), m, 0.04); box((x, y, 0.95), (w, h, 0.14), m, 0.05); box((x, y, 1.03), (w * 0.8, h * 0.5, 0.03), cloth('#e9dcc0', '#d8c8a6'))
    cyl(0.28, 0.6, (x, y, 1.32), mat('vase', '#2f6f9e', 0.15, 0.8), 24, r2=0.18)
    for i in range(14): a = i * 2.4; q = 0.12 + 0.03 * i; ball(0.13, (x + q * math.cos(a), y + q * math.sin(a) * 0.8, 1.95 - 0.02 * i), mat('fl%d' % (i % 3), ('#ff8fa8', '#ffd86b', '#f6f0ff')[i % 3], 0.7))
def dining_(x, y, w, h, r, f):
    m = wood('#6a3a1c', '#552c14'); legs(x, y, w, h, 0.8, m); box((x, y, 0.42), (w - 0.8, h - 0.9, 0.8), cloth('#f1e8d6', '#e3d7be')); box((x, y, 0.88), (w, h, 0.14), m, 0.05); box((x, y, 0.96), (w * 0.94, h * 0.42, 0.03), cloth('#a3303c', '#8c2631'))
    for i in range(3):
        X = x + (i - 1) * 1.8
        for s in (-1, 1): cyl(0.36, 0.05, (X, y + s * 0.95, 0.99), mat('plate', '#f6f3ea', 0.2, 0.6), 32); cyl(0.22, 0.06, (X, y + s * 0.95, 1.0), mat('plate2', '#e3dccb', 0.3), 32)
        cyl(0.05, 0.5, (X + 0.5, y, 1.2), mat('wax', '#fbf3dc', 0.6), 10); cyl(0.14, 0.06, (X + 0.5, y, 0.99), brass(), 20)
def armor_(x, y, w, h, r, f):
    s = mat('steel', '#aeb8c6', 0.28); s.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.9; box((x, y, 0.12), (0.9, 0.9, 0.24), wood('#3b2214', '#2d180d'), 0.03)
    for a in (-1, 1): cyl(0.11, 0.7, (x + a * 0.15, y, 0.58), s, 14); ball(0.16, (x + a * 0.36, y, 1.5), s); cyl(0.09, 0.6, (x + a * 0.4, y, 1.18), s, 12)
    cone(0.22, 0.34, 0.65, (x, y, 1.25), s, 24, soft=True); ball(0.22, (x, y, 1.82), s, (1, 1, 1.15)); box((x, y - 0.2, 1.84), (0.3, 0.08, 0.05), mat('slit', '#10131a', 0.5)); cone(0.05, 0.12, 0.4, (x, y + 0.05, 2.2), cloth('#a3303c', '#8c2631'), 12)
def clock_(x, y, w, h, r, f):
    m = wood('#4f2b16', '#3e200f'); box((x, y, 0.2), (0.95, 0.8, 0.4), m, 0.04); box((x, y, 1.0), (0.7, 0.6, 1.4), m, 0.03); box((x, y, 1.95), (0.92, 0.75, 0.7), m, 0.05); o = cyl(0.28, 0.05, (x, y - 0.39, 1.97), mat('face', '#f7edd2', 0.4), 32); o.rotation_euler[0] = math.pi / 2; o = cyl(0.13, 0.04, (x, y - 0.33, 0.95), brass(), 24); o.rotation_euler[0] = math.pi / 2; box((x, y - 0.42, 2.04), (0.03, 0.02, 0.2), mat('ink', '#1a1410')); box((x, y, 2.33), (0.98, 0.8, 0.08), brass(), 0.02)
def plant_(x, y, w, h, r, f):
    cone(0.26, 0.4, 0.55, (x, y, 0.28), mat('pot', '#b5603a', 0.6), 28, soft=True); m = [grain('lf%d' % i, c, d, 6, 0.6) for i, (c, d) in enumerate((('#3f8a4a', '#2f6d3a'), ('#56a35a', '#3f8a4a')))]
    for i in range(30): a, e, L = i * 2.4, 0.35 + (i % 5) * 0.24, 0.62 + (i % 3) * 0.1; ball(0.15, (x + L * math.cos(a) * math.cos(e), y + L * math.sin(a) * math.cos(e), 0.6 + 0.95 * math.sin(e)), m[i % 2], (1.1, 1.1, 0.7))
def sofa_(x, y, w, h, r, f):
    m = cloth('#2f7a72', '#266660'); box((x, y, 0.35), (w, h, 0.5), m, 0.12); box((x, y + h / 2 - 0.28, 0.85), (w, 0.55, 1.0), m, 0.2)
    for s in (-1, 1): box((x + s * (w / 2 - 0.28), y, 0.62), (0.55, h, 0.75), m, 0.2)
    for i in (-1, 0, 1): box((x + i * (w - 1.2) / 3, y - 0.2, 0.68), ((w - 1.3) / 3, h - 0.75, 0.3), cloth('#3a8f86', '#2f7a72'), 0.1)
    o = box((x - w * 0.27, y + 0.2, 1.0), (0.7, 0.28, 0.6), cloth('#e0a83c', '#c8922e'), 0.12); o.rotation_euler = (0.3, 0, 0.2)
def chair_(x, y, w, h, r, f):
    m = cloth('#9c3b46', '#85303a'); box((x, y, 0.4), (w - 0.1, h - 0.1, 0.5), m, 0.14); box((x, y + h / 2 - 0.3, 0.95), (w - 0.2, 0.5, 1.2), m, 0.22); box((x, y - 0.15, 0.72), (w - 0.9, h - 0.8, 0.3), cloth('#b34b56', '#9c3b46'), 0.12)
    for s in (-1, 1): box((x + s * (w / 2 - 0.27), y - 0.05, 0.7), (0.45, h - 0.2, 0.6), m, 0.18)
def piano_(x, y, w, h, r, f):
    m = mat('ebony', '#15151b', 0.12, 1.0); legs(x, y, w, h, 0.7, m); box((x, y + 0.3, 0.85), (w, h - 0.8, 0.5), m, 0.12); box((x, y - h / 2 + 0.42, 0.78), (w, 0.8, 0.3), m, 0.04); box((x, y - h / 2 + 0.3, 0.95), (w - 0.5, 0.45, 0.06), mat('ivory', '#f8f3e6', 0.3))
    for i in range(18):
        if i % 7 not in (2, 6): box((x - w / 2 + 0.45 + i * 0.18, y - h / 2 + 0.38, 1.0), (0.08, 0.28, 0.06), m)
    box((x, y + 0.45, 1.12), (w * 0.94, h - 1.2, 0.06), mat('ebony2', '#24242e', 0.08, 1.0), 0.03); box((x, y - 0.35, 1.32), (1.3, 0.06, 0.4), mat('sheet', '#f6efdc', 0.8))
def cabinet_(x, y, w, h, r, f):
    m = wood('#5a3019', '#472412'); box((x, y, 0.95), (w, h, 1.9), m, 0.05); box((x, y, 1.95), (w + 0.08, h + 0.06, 0.12), m, 0.03)
    for i in range(4): box((x + (i - 1.5) * w / 4, y - h / 2 - 0.01, 1.2), (w / 4 - 0.12, 0.04, 1.1), mat('cg', '#9cc4cf', 0.08, 0.6), 0.02); ball(0.05, (x + (i - 1.5) * w / 4 + 0.3, y - h / 2 - 0.05, 0.5), brass())
    for i in range(4): cyl(0.16, 0.3, (x + (i - 1.5) * 0.9, y, 2.15), mat('cp%d' % (i % 2), ('#e9e4d6', '#3f78a6')[i % 2], 0.2, 0.7), 20, r2=0.1)
def books_(x, y, w, h, r, f):
    m = wood('#5a3019', '#472412'); box((x, y, 1.05), (w, h * 0.92, 2.1), m, 0.03); box((x, y, 2.13), (w + 0.1, h, 0.1), m, 0.03)
    for z in (0.32, 0.95, 1.58):
        box((x, y - h / 2 + 0.03, z + 0.2), (w - 0.16, 0.06, 0.55), mat('hole', '#1d110a', 0.9)); X = x - w / 2 + 0.14
        while X < x + w / 2 - 0.2: b = 0.1 + r.random() * 0.1; t = 0.36 + r.random() * 0.16; c = r.choice(('#9c2f36', '#2f5f8c', '#3d7a4e', '#c9973a', '#6a3f7e', '#d9cba8', '#28405a')); box((X + b / 2, y - h / 2 - 0.0, z - 0.06 + t / 2), (b * 0.92, 0.1, t), mat('bk' + c, c, 0.6)); X += b
    for i in range(3): q = r.random() * (w - 1.2) - (w - 1.2) / 2; c = r.choice(('#9c2f36', '#2f5f8c', '#c9973a')); o = box((x + q, y, 2.25), (0.7, 0.5, 0.14), mat('bk' + c, c, 0.6), 0.02); o.rotation_euler[2] = r.random()
def mirror_(x, y, w, h, r, f):
    """A long standing mirror: glass on both long sides, a gold frame round it."""
    g, m = brass(), glass(); v = h > w; L, d = (h, 0.34) if v else (w, 0.34); S = lambda a, b, c: (b, a, c) if v else (a, b, c)
    box((x, y, 1.05), S(L - 0.1, d, 1.7), g, 0.05); 
    for s in (-1, 1): p = s * (d / 2 + 0.01); box((x + (p if v else 0), y + (0 if v else p), 1.05), S(L - 0.4, 0.03, 1.4), m)
    box((x, y, 1.95), S(L, d + 0.14, 0.12), g, 0.04); box((x, y, 1.99), S(L - 0.3, d - 0.06, 0.08), T.glow('shine', '#cfeaff', 0.5))
    for s in (-1, 1): q = s * (L / 2 - 0.08); X, Y = (x, y + q) if v else (x + q, y); box((X, Y, 0.12), S(0.3, 0.95, 0.24), g, 0.05); cyl(0.12, 2.0, (X, Y, 1.0), g, 16); ball(0.19, (X, Y, 2.1), g)
def desk_(x, y, w, h, r, f):
    m = wood('#5a3019', '#472412'); box((x, y, 0.45), (w - 0.2, h - 0.2, 0.9), m, 0.04); box((x, y, 0.96), (w, h, 0.14), m, 0.05); box((x, y - 0.1, 1.04), (w * 0.62, h * 0.6, 0.03), cloth('#2a6a4a', '#225a3e')); box((x - 0.3, y - 0.1, 1.07), (0.6, 0.75, 0.04), mat('sheet', '#f6efdc', 0.8)); o = box((x + 0.5, y, 1.1), (0.7, 0.5, 0.12), mat('bk#9c2f36', '#9c2f36', 0.6), 0.02); o.rotation_euler[2] = 0.3
    cyl(0.2, 0.06, (x + 1.5, y + 0.3, 1.06), brass(), 24); cyl(0.04, 0.6, (x + 1.5, y + 0.3, 1.35), brass(), 10); o = cone(0.2, 0.3, 0.26, (x + 1.5, y + 0.3, 1.7), mat('shade', '#2f8f5f', 0.2, 0.7), 24, soft=True); o.rotation_euler[0] = math.pi
def globe_(x, y, w, h, r, f):
    m = wood('#5a3019', '#472412'); cyl(0.4, 0.1, (x, y, 0.06), m, 24); cyl(0.08, 0.7, (x, y, 0.4), m, 12); torus(0.52, 0.05, 1.12, [brass()], 8, None, 48, loc=(x, y)); ball(0.46, (x, y, 1.12), grain('globe', '#3b78a8', '#c9b36a', 2.4, 0.4))
def chimney_(x, y, w, h, r, f):
    b = T.brick('chim', '#a5553c', '#8c4431', '#c9b9a0', 1.0, 0.62, 0.24); box((x, y, 1.15), (w, h, 2.3), b); box((x, y, 2.36), (w + 0.25, h + 0.25, 0.18), grain('capst', '#8d8a84', '#75726c', 5, 0.9), 0.03); box((x, y, 2.5), (w * 0.6, h * 0.55, 0.12), mat('soot', '#1c1815', 1)); box((x, y - h / 2 - 0.02, 0.6), (1.5, 0.05, 1.1), mat('soot', '#1c1815', 1)); box((x, y - h / 2 - 0.1, 1.25), (2.3, 0.3, 0.14), wood('#4a2c1a', '#3b2214'), 0.03)
def trunk_(x, y, w, h, r, f):
    m = grain('trk', '#4a6b7c', '#3d5a69', 7, 0.7, 0.2); box((x, y, 0.5), (w, h, 1.0), m, 0.06); o = cyl(h / 2 - 0.02, w - 0.04, (x, y, 0.98), m, 40); o.rotation_euler = (0, math.pi / 2, 0); o.scale = (0.45, 1, 1)
    for s in (-0.3, 0.3): box((x + s * w, y, 0.55), (0.22, h + 0.06, 1.12), brass(), 0.03); o = cyl(h / 2 + 0.02, 0.22, (x + s * w, y, 0.98), brass(), 40); o.rotation_euler = (0, math.pi / 2, 0); o.scale = (0.47, 1, 1)
    box((x, y - h / 2 - 0.03, 0.9), (0.36, 0.08, 0.36), brass(), 0.03)
def crate_(x, y, w, h, r, f):
    a, b = grain('cr', '#b58a55', '#9a7343', 6, 0.85, 0.3), grain('cr2', '#7f5c34', '#6b4c2a', 6, 0.9); z = 1.5 if w > 1 or h > 1 else 0.95; w, h = w - 0.08, h - 0.08; box((x, y, z / 2), (w, h, z), a)
    for q in (0.1, z - 0.1):
        for s in (-1, 1): box((x, y + s * h / 2, q), (w + 0.08, 0.08, 0.2), b, 0.01); box((x + s * w / 2, y, q), (0.08, h + 0.08, 0.2), b, 0.01)
    for s in (-1, 1): box((x + s * (w / 2 - 0.1), y - h / 2, z / 2), (0.2, 0.08, z), b, 0.01); box((x + s * (w / 2 - 0.1), y, z + 0.02), (0.2, h, 0.06), b, 0.01); box((x, y + s * (h / 2 - 0.1), z + 0.02), (w, 0.2, 0.06), b, 0.01)
def sheet_(x, y, w, h, r, f):
    """Something big under a dust sheet."""
    import bmesh
    me = bpy.data.meshes.new('s'); bm = bmesh.new(); n = 46; g = []
    for i in range(n + 1):
        g.append([])
        for j in range(n + 1):
            u, v = i / n * 2 - 1, j / n * 2 - 1; e = max(abs(u), abs(v)); z = 1.45 * (1 - max(0, (e - 0.74) / 0.26) ** 1.6) * (0.86 + 0.14 * math.cos(u * 3 + 1) * math.cos(v * 2)); fold = 0.09 * math.sin((math.atan2(v, u)) * 17) * max(0, e - 0.7) * 3; g[i].append(bm.verts.new((x + u * w / 2 * (1 + fold), y + v * h / 2 * (1 + fold), max(0.01, z))))
    for i in range(n):
        for j in range(n): bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1])).smooth = True
    bm.to_mesh(me); me.materials.append(cloth('#e4ddcf', '#d3cab8')); link('sheet', me)
def horse_(x, y, w, h, r, f):
    a = grain('hs', '#d9b98c', '#c4a274', 5, 0.6); red = mat('sdl', '#a3303c', 0.5)
    for s in (-1, 1):
        for i in range(9): q = (i / 8 - 0.5) * 1.9; ball(0.09, (x + q, y + s * 0.3, 0.1 + 0.28 * q * q), wood('#8c2631', '#7a1c28'), (1.7, 1, 1))
        for q in (-0.45, 0.45): cyl(0.08, 0.6, (x + q, y + s * 0.24, 0.45), a, 12)
    ball(0.38, (x, y, 0.95), a, (1.75, 0.85, 0.85)); o = cyl(0.19, 0.75, (x + 0.62, y, 1.3), a, 18); o.rotation_euler[1] = 0.45; ball(0.22, (x + 0.88, y, 1.62), a, (1.5, 0.8, 0.9)); box((x, y, 1.24), (0.55, 0.66, 0.12), red, 0.05)
    for i in range(6): ball(0.1, (x + 0.38 + i * 0.07, y, 1.2 + i * 0.12), mat('mane', '#4a2c1a', 0.8))
    for i in range(5): ball(0.09, (x - 0.66 - i * 0.05, y, 1.05 - i * 0.12), mat('mane', '#4a2c1a', 0.8))

# ---- the guests ----
def torch(parent, at, rot, on=True):
    e = link('t'); e.parent = parent; e.location, e.rotation_euler = at, rot; cyl(0.075, 0.42, (0, 0, -0.1), mat('grip', '#23262d', 0.35), 20, e); cone(0.15, 0.08, 0.16, (0, 0, -0.37), mat('cup', '#e8b23c', 0.3), 24, e, soft=True); cyl(0.135, 0.03, (0, 0, -0.46), T.glow('lens', '#fff3c4', 9 if on else 1.5), 24, e); return e
def guest(pose, mask=False, color='#efefef', at=(0, 0, 0), k=1.0, flip=1):
    """Somebody in a dinner jacket with a flashlight, seen from the front right. Returns where the head's middle goes."""
    def M(name, col, tint=False, rough=0.7):
        if not mask: return grain(name + col, col, col, 9, rough, 0.15)
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission' if tint else 'ShaderNodeHoldout'); nt.links.new(e.outputs[0], o.inputs[0]); return m
    T.ON = 1.0; coat, skin, shirt, leg, shoe, tie = M('coat', color, True, 0.8), M('skin', '#e7b48f'), M('shirt', '#fbf7ee'), M('leg', '#262a38'), M('shoe', '#14151b', rough=0.2), M('tie', '#1b1d27')
    root = link('root'); root.location = at; root.scale = (k * flip, k, k); wide = 0.26 if pose in ('aim', 'caught') else 0.13
    tor = link('tor'); tor.parent = root; tor.location = (0, 0, 0.06 if pose == 'cheer' else 0); tor.rotation_euler = (0, math.radians({'aim': 7, 'caught': -9}.get(pose, 0)), math.radians(28))
    for s in (-1, 1): f = s * wide * 0.8; o = cyl(0.12, 0.62, (f * 0.8, -s * 0.15, 0.36), leg, 18, root); o.rotation_euler[1] = -s * wide * 0.5; ball(0.15, (f + 0.07, -s * 0.15, 0.09), shoe, (1.6, 0.9, 0.62), root)
    o = cone(0.37, 0.33, 0.62, (0, 0, 0.86), coat, 40, tor, soft=True); o.modifiers.new('b', 'BEVEL').width = 0.05; ball(0.34, (0, 0, 1.18), coat, (1.02, 0.95, 0.62), tor)
    box((0.27, 0, 1.1), (0.2, 0.2, 0.46), shirt, 0.06, parent=tor)
    for s in (-1, 1): o = box((0.32, s * 0.13, 1.12), (0.1, 0.09, 0.44), coat, 0.03, parent=tor); o.rotation_euler = (s * 0.3, -0.1, 0); o = cone(0.09, 0.02, 0.15, (0.36, s * 0.075, 1.33), tie, 16, tor, (s * math.pi / 2, 0, 0))
    for z in (0.72, 0.86): ball(0.035, (0.37, 0, z), tie, parent=tor)
    # arms as (up from straight down toward the front, out to the side), in degrees; the first holds the flashlight
    for s, (f, out) in zip((1, -1), {'idle': ((28, 12), (6, 12)), 'aim': ((86, 4), (-30, 24)), 'caught': ((150, 38), (150, 42)), 'cheer': ((168, 16), (40, 40))}[pose]):
        a = link('arm'); a.parent = tor; a.location = (0, -s * 0.32, 1.22); a.rotation_euler = (math.radians(-s * out), -math.radians(f), 0)
        cone(0.105, 0.14, 0.48, (0, 0, -0.26), coat, 20, a, soft=True); ball(0.145, (0, 0, 0), coat, parent=a); cyl(0.1, 0.07, (0, 0, -0.52), shirt, 18, a); ball(0.105, (0, 0, -0.62), skin, (1, 0.9, 1.1), a)
        if s == 1:
            t = torch(a, (0.02, 0, -0.72), (0, 0, 0))
            if mask:
                for c in t.children: c.data.materials.clear(); c.data.materials.append(shoe)
        else: [cyl(0.03, 0.13, ((j - 1) * 0.055, 0, -0.74), skin, 8, a) for j in range(3)]
    cyl(0.1, 0.2, (0, 0, 1.4), skin, 14, tor); hd = link('hd'); hd.parent = tor; hd.location = (0.04, 0, 1.72); bpy.context.view_layer.update(); return hd
def bodies(out, samples):
    heads = {}; t = math.radians(T.TILT)
    for n in POSES:
        for mk in (False, True):
            P.reset(FR, FR); T.flat(FW, MID); T.lamp(); p = guest(n, mk).matrix_world.translation; heads[n] = [round(FR * (0.5 + p.x / FW), 1), round(FR * (0.5 - (p.y * math.sin(t) + (p.z - MID) * math.cos(t)) / FW), 1)]
            P.render(os.path.join(out, f'{n}{"-m" if mk else ""}.png'), 4 if mk else samples)
    json.dump(heads, open(os.path.join(out, 'heads.json'), 'w'))
def ruby(at=(0, 0, 0), k=1.0):
    import bmesh
    me = bpy.data.meshes.new('r'); bm = bmesh.new(); rings = []
    for z, r, o in ((0.42, 0.46, 0), (0.3, 0.72, 0.5), (0.08, 0.88, 0), (-0.75, 0.0, 0)):
        rings.append([bm.verts.new((r * math.cos((i + o) * math.pi / 4), r * math.sin((i + o) * math.pi / 4) * 1.0, z)) for i in range(8)] if r else [bm.verts.new((0, 0, z))])
    bm.faces.new(rings[0])
    for a, b, o in ((rings[0], rings[1], 0), (rings[1], rings[2], 1)):
        for i in range(8): j = (i + 1) % 8; bm.faces.new((a[i], b[i], a[j])); bm.faces.new((a[j], b[i], b[j]) if not o else (a[j], b[i], b[j]))
    for i in range(8): bm.faces.new((rings[2][i], rings[3][0], rings[2][(i + 1) % 8]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); m = T.glow('rub', '#d3102c', 0.16); q = m.node_tree.nodes['Principled BSDF']; q.inputs['Roughness'].default_value = 0.08; q.inputs['Coat Weight'].default_value = 1; me.materials.append(m)
    o = link('ruby', me); o.location = at; o.scale = (k,) * 3; o.rotation_euler = (math.radians(32), 0, 0.2); return o

def beam(a, b, r1, r2, col='#ffe9a8', dens=0.06):
    """A flashlight's light hanging in the air."""
    from mathutils import Vector as V
    a, b = V(a), V(b); d = b - a; m = bpy.data.materials.new('beam'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); s = nt.nodes.new('ShaderNodeMixShader'); e.inputs['Color'].default_value = srgb(col); e.inputs['Strength'].default_value = 1.2; s.inputs[0].default_value = dens; nt.links.new(t.outputs[0], s.inputs[1]); nt.links.new(e.outputs[0], s.inputs[2]); nt.links.new(s.outputs[0], o.inputs[0])
    for k in (1, 0.8, 0.6, 0.4): c = cone(r1 * k, r2 * k, d.length, (a + b) / 2, m, 48, soft=True); c.rotation_mode = 'QUATERNION'; c.rotation_quaternion = V((0, 0, 1)).rotation_difference(d); c.visible_shadow = False; import bmesh; bm = bmesh.new(); bm.from_mesh(c.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if len(f.verts) > 4], context='FACES_ONLY'); bm.to_mesh(c.data); bm.free()
    l = link('spot', bpy.data.lights.new('spot', 'SPOT')); l.data.energy = 2600; l.data.color = srgb(col)[:3]; l.data.spot_size = 2 * math.atan2(r2 * 1.1, d.length); l.data.spot_blend = 0.3; l.data.shadow_soft_size = 0.1; l.location = a; l.rotation_mode = 'QUATERNION'; l.rotation_quaternion = V((0, 0, -1)).rotation_difference(d)
def room(cam_y=2.4, tilt=9, wide=12.0):
    """A corner of the mansion straight on: panelling, tall windows, a bookcase and the armor."""
    c = link('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = wide; t = math.radians(tilt); c.location = (0, -30 * math.cos(t), cam_y + 30 * math.sin(t)); c.rotation_euler = (math.radians(90) - t, 0, 0); bpy.context.scene.camera = c
    T.ON = 1.0; box((0, 0, -0.25), (40, 14, 0.5), planks('floor', '#6d4326', '#5d371e', '#2d1a10')); box((0, 4.2, 5), (40, 0.4, 11), grain('wp', '#3c2147', '#331b3d', 3, 0.9)); box((0, 3.95, 0.9), (40, 0.2, 1.8), wood('#4a2c1a', '#3b2214')); box((0, 3.85, 1.85), (40, 0.3, 0.14), wood('#5a3019', '#472412'))
    for x in range(-19, 20, 2): box((x, 3.83, 0.9), (1.5, 0.08, 1.2), wood('#5a3019', '#472412'), 0.04)
    w = bpy.context.scene.world.node_tree.nodes['Background']; w.inputs['Color'].default_value = srgb('#3f56b0'); w.inputs['Strength'].default_value = 0.3; sun((50, 30, 0), 0.8, '#8fb0ff', 3)
def window(x, z=4.4, w=2.0, h=3.6):
    m = wood('#4a2c1a', '#3b2214'); box((x, 3.9, z), (w + 0.3, 0.2, h + 0.3), m, 0.04); box((x, 3.78, z), (w, 0.05, h), T.glow('moonwin2', '#5f7fd0', 0.45)); [box((x + q * w / 3, 3.72, z), (0.07, 0.05, h), m) for q in (-0.5, 0.5)]; [box((x, 3.72, z + q * h / 4), (w, 0.05, 0.07), m) for q in (-1, 0, 1)]
def head(p, col, k, look=1, shock=False):
    from mathutils import Vector as V
    p = V(p) + V((0, -0.05 * k, 0.05 * k)); ball(0.42 * k, p, grain('h' + col, col, col, 6, 0.45)); eye, pup = mat('eye', '#fdfbef', 0.15), mat('pup', '#15131f', 0.2)
    for s in (-1, 1): ball((0.15 if shock else 0.12) * k, p + V((s * 0.16 * k + 0.08 * k * look, -0.33 * k, 0.1 * k)), eye); ball(0.055 * k, p + V((s * 0.16 * k + 0.12 * k * look, -0.46 * k, 0.1 * k)), pup)
    ball(0.13 * k, p + V((0.06 * k * look, -0.39 * k, -0.17 * k)), pup, (0.8, 0.4, 1.1) if shock else (1.3, 0.4, 0.5)); return p
def box_scene():
    """One guest has just found another, ruby and all."""
    room(3.9, 12, 11.6); [window(x) for x in (-4.6, 4.6)]; k = 2.0
    books_(0, 3.1, 5.0, 1, random.Random(3), None); armor_(5.0, 1.6, 1, 1, None, None)
    h = guest('aim', color='#e8a22c', at=(-3.7, -1.2, 0), k=k).matrix_world.translation; head(h, '#f2b36b', k, 1)
    h = guest('caught', color='#3f8fd0', at=(3.0, -1.0, 0), k=k, flip=-1).matrix_world.translation; head(h, '#8fd06a', k, -1, True)
    beam((-1.6, -1.2, 2.35), (4.9, 0.2, 2.6), 0.3, 1.9, dens=0.035); ruby((1.55, -2.4, 3.1), 0.62)
    for x, y, col, pw in ((-5, -6, '#ffdca8', 420), (5, -6, '#ffe9c0', 520)): o = link('a', bpy.data.lights.new('a', 'AREA')); o.data.energy, o.data.size, o.data.color = pw, 3, srgb(col)[:3]; o.location = (x, y, 6); o.rotation_euler = (math.radians(50), 0, 0)
    P.title('FLASHLIGHT', 1.62, (0, 4.05), '#ffe27a', '#1d1230'); P.title('TAG', 2.7, (0, 2.1), '#ffffff', '#1d1230')
    for m in bpy.data.materials:
        if m.name in ('FLASHLIGHT#ffe27a', 'TAG#ffffff'): q = m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = q.inputs['Base Color'].default_value; q.inputs['Emission Strength'].default_value = 0.4
def world_scene():
    room(3.6, 8, 17.5); [window(x) for x in (-5.6, 0, 5.6)]; r = random.Random(8); books_(-8.0, 3.2, 3.6, 1, r, None); books_(8.0, 3.2, 3.6, 1, r, None); armor_(-2.8, 3.0, 1, 1, r, None); armor_(2.8, 3.0, 1, 1, r, None); clock_(5.0, 2.8, 1, 1, r, None); sofa_(-5.2, 1.4, 4, 1.7, r, None); plant_(7.4, 1.2, 1, 1, r, None); beam((9.5, -1.0, 1.0), (-4.0, 3.4, 4.6), 0.25, 2.2, dens=0.02)

if __name__ == '__main__': main()
