# Lob Squad's weapons and two more battlefields (2 Jan). Run: python3 tools/clips/snowarms.py <folder> [names] (pip install bpy),
# then --webp <folder> art/lob to make arms.webp (160 px each, in ARMS order), cave.webp and moon.webp.
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ARMS = ['splat', 'bounce', 'drill', 'triple', 'pop', 'roll', 'hook', 'ice', 'stand']
if sys.argv[1] == '--webp':
    from PIL import Image, ImageFilter
    import random as R
    src, dst = sys.argv[2:4]; s = Image.new('RGBA', (160 * len(ARMS), 160))
    for i, n in enumerate(ARMS): s.paste(Image.open(f'{src}/{n}.png').convert('RGBA').resize((160, 160)), (i * 160, 0))
    s.save(f'{dst}/arms.webp', quality=90, method=6)
    for n, top, low in (('cave', '#0d2f52', '#2f86b8'), ('moon', '#070a22', '#3a2f78')):
        p = f'{src}/{n}.png'
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGBA'); a, b = ([int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (top, low)); g = Image.new('RGB', (1, 100))
        for y in range(100): q = min(1, y / 75); g.putpixel((0, y), tuple(round(a[i] + (b[i] - a[i]) * q) for i in range(3)))
        bg = g.resize(im.size, Image.BICUBIC).convert('RGBA')
        if n == 'moon':
            from PIL import ImageDraw
            d = ImageDraw.Draw(bg); r = R.Random(5)
            for _ in range(220): x, y, q = r.random() * im.width, r.random() * im.height * 0.75, r.random() * 1.8 + 0.5; d.ellipse([x - q, y - q, x + q, y + q], fill=(255, 255, 255, 255))
        bg.alpha_composite(im); bg.convert('RGB').save(f'{dst}/{n}.webp', quality=84, method=6)
    sys.exit()
import bpy, snow as S, pool as P
from pool import mat, box, ball, link, cyl, srgb, own, smooth
S.bpy = bpy; P.bpy = bpy
OUT = os.path.join(sys.argv[1], ''); os.makedirs(OUT, exist_ok=True); ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
def glowy(m, col, k): q = m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = srgb(col); q.inputs['Emission Strength'].default_value = k; return m
def sn(): return mat('b1', '#ffffff', 0.7), mat('b2', '#d9ebfa', 0.7)
def snowy(r, at, e=None, seed=3):
    a, b = sn(); rnd = random.Random(seed); ball(r, at, a, parent=e)
    for i in range(16): t, z = rnd.random() * 6.283, rnd.random() * 2 - 1; q = math.sqrt(1 - z * z); ball(r * (0.2 + rnd.random() * 0.18), (at[0] + r * 0.95 * q * math.cos(t), at[1] + r * 0.95 * q * math.sin(t), at[2] + r * 0.95 * z), a if i % 3 else b, parent=e)
def drill():   # a long icicle, tip to the right
    m = glowy(mat('dr', '#7fe0ff', 0.06, 1), '#2aa8f5', 0.35); c = mat('dc', '#ff5f6d', 0.5)
    o = cyl(0.42, 1.75, (0.15, 0, 0), m, 8, None, 0.02); o.rotation_euler = (0, math.pi / 2, 0)
    for i in range(3): o = cyl(0.5 - i * 0.11, 0.12, (-0.5 + i * 0.38, 0, 0), mat('dw', '#ffffff', 0.4), 24); o.rotation_euler = (0, math.pi / 2 + 0.25, 0)
    o = cyl(0.46, 0.3, (-0.85, 0, 0), c, 24); o.rotation_euler = (0, math.pi / 2, 0)
def triple():
    for i, at in enumerate(((-0.45, 0, -0.38), (0.5, 0, -0.34), (0.02, -0.1, 0.45))): snowy(0.46, at, None, i + 2)
    o = P.torus(0.62, 0.07, 0, [mat('tr', '#ff5f6d', 0.5)], 8); 
    try: o.rotation_euler = (math.pi / 2, 0, 0)
    except AttributeError: pass
def pop():   # a party popper made of snow: a striped ball with a fuse
    ball(0.8, (0, 0, -0.1), mat('pp', '#8b5cf6', 0.35, 0.6)); w = mat('pw', '#ffe14d', 0.4)
    for i in range(12): t = i * 2.4; z = 0.75 - i * 0.125; q = math.sqrt(max(0, 1 - z * z)); ball(0.15, (0.78 * q * math.cos(t), -abs(0.78 * q * math.sin(t)), 0.78 * z - 0.1), w)
    cyl(0.22, 0.2, (0, 0, 0.72), mat('pc', '#ffffff', 0.5)); o = cyl(0.05, 0.4, (0.08, 0, 0.95), mat('pf', '#7a4826', 0.8)); o.rotation_euler = (0, 0.5, 0); ball(0.13, (0.2, -0.05, 1.08), glowy(mat('ps', '#ffb02e', 0.3), '#ff8a1e', 1.5))
def roll():   # a big packed snowball with a belt of twigs
    a, b = sn(); ball(0.98, (0, 0, 0), b)
    for rot in ((1.2, 0.3, 0), (1.57, 0, 0.9), (0.5, 0.9, 0)): bpy.ops.mesh.primitive_torus_add(major_radius=0.93, minor_radius=0.12, rotation=rot); own(smooth(), a)
    for i in range(5): t = i * 1.3; o = cyl(0.05, 0.5, (0.8 * math.cos(t), -0.55, 0.8 * math.sin(t)), mat('tw', '#7a4826', 0.9)); o.rotation_euler = (0.4, t, 0)
def hook():   # a boomerang of ice and wood
    m, w = mat('hk', '#ff8a3d', 0.4, 0.5), mat('hw', '#ffffff', 0.5)
    for s in (-1, 1):
        for i in range(9): q = i / 8; ball(0.27 - 0.07 * q, (s * (0.1 + 0.85 * q), 0, 0.6 - 1.05 * q), w if i in (5, 6) else m, (1, 0.5, 1))
def stand():   # the cart a weapon waits on
    w, d = mat('sw', '#a86a3c', 0.8), mat('sd', '#6e4122', 0.9); g = mat('sg', '#ffc93a', 0.3, 1)
    box((0, 0, -0.42), (1.7, 0.7, 0.3), w, 0.06); box((-0.72, 0, -0.1), (0.2, 0.7, 0.5), d, 0.05); box((0.72, 0, -0.1), (0.2, 0.7, 0.5), d, 0.05)
    for x in (-0.55, 0.55): o = cyl(0.33, 0.14, (x, -0.42, -0.68), d); o.rotation_euler = (math.pi / 2, 0, 0); o = cyl(0.12, 0.2, (x, -0.44, -0.68), g); o.rotation_euler = (math.pi / 2, 0, 0)
def scene(n):
    rnd = random.Random(11); S.camera(26, 6.2, 0, 6)
    if n == 'cave':
        S.light(1.3); a = mat('ca', '#4f9fd0', 0.35, 0.5); b = mat('cb', '#2b6ea3', 0.5, 0.3); c = glowy(mat('cc', '#9fe8ff', 0.1, 1), '#49c6ff', 0.5)
        for i in range(46): x = -15 + i * 0.68; h = 1.6 + rnd.random() * 3.6; o = cyl(0.5 + rnd.random() * 0.5, h, (x, 3 + rnd.random() * 4, 14.6 - h / 2), [a, b][i % 2], 6, None, 0.02); o.rotation_euler = (math.pi, 0, rnd.random())
        for i in range(40): x = -15 + i * 0.78; h = 2 + rnd.random() * 5 * (0.35 + abs(x) / 15); o = cyl(0.9 + rnd.random() * 0.7, h, (x, 9 + rnd.random() * 4, h / 2 - 1), [b, a][i % 2], 6, None, 0.15)
        for i in range(16): x = -13 + rnd.random() * 26; h = 0.8 + rnd.random() * 1.6; o = cyl(0.24, h, (x, 2, h / 2 - 0.4), c, 5, None, 0.0); o.rotation_euler = (0, (rnd.random() - 0.5) * 0.6, 0)
        box((0, 12, 16.6), (34, 6, 4), b, 0.5)
    else:
        S.light(1.7); g = mat('mg', '#b9b4e8', 0.8); d = mat('md', '#8d86cf', 0.9); ball(1.7, (-1, 20, 7.6), glowy(mat('pl', '#3f8fe0', 0.6), '#2f7fd8', 0.35)); 
        for i in range(7): ball(0.35 + rnd.random() * 0.4, (-1 + math.cos(i * 1.3) * 1.1, 18.5, 7.6 + math.sin(i * 1.3) * 1.05), mat('pc', '#7be0a0', 0.7), (1.4, 0.4, 0.7))
        for i in range(26): x = -16 + i * 1.28; ball(1.6 + rnd.random() * 2.2, (x, 10 + rnd.random() * 3, -0.6), [g, d][i % 2], (1.3, 1, 0.9 + rnd.random() * 0.5))
for n in ARMS + ['cave', 'moon']:
    if ONLY and n not in ONLY: continue
    if n in ('cave', 'moon'): P.reset(1600, 980); scene(n); P.render(OUT + n + '.png', 32); continue
    P.reset(160, 160); S.camera(2.3 if n != 'stand' else 2.1, 0 if n != 'pop' else 0.1); S.light(); S.shot(n) if n in ('splat', 'bounce', 'ice') else globals()[n](); P.render(OUT + n + '.png', 40)
