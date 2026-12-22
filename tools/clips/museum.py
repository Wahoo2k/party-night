# Slow Getaway art (22 Dec): Blender stills the game draws and moves itself. No video, so the onn draws them for free.
# The board (where every space is, and which ones do something) is read from js/games/getaway-rules.js, so the art and
# the game always agree.
#   hall     the whole museum at night, with the board laid through it (one picture, the backdrop)
#   body     a thief in a striped jersey, every pose (POSES), no head: the player's own character is drawn on top.
#            tint: only the jersey, white on clear (the game colours it)
#   hats     a wool cap, a flat cap and a head torch;  spill: a kicked-over mop bucket;  van: the way out, with its lights on
#   box      the picture for the game's box
# Run: python3 tools/clips/museum.py --what all --out /tmp/museum  (pip install bpy), then --webp /tmp/museum art/getaway
import argparse, json, math, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import pool as P
import town as T
from pool import srgb, mat
from town import link, shape, cone, cyl, ball, ico, box, torus, grain, glow, ribbon, world, WIDE, PX, PY, FR, FW, MID, TILT, GROUND, CE, SE

POSES = ['idle', 'sneaka', 'sneakb', 'cheer', 'stuck', 'fall']
HATS = ['wool', 'flat', 'torch']
src = open(os.path.join(HERE, '../../js/games/getaway-rules.js')).read()
grab = lambda n: json.loads(re.search(n + r' = (\[.*?\]);', src, re.S)[1])
SPOTS, VENTS, SWAPS, WAX = grab('SPOTS'), grab('VENTS'), grab('SWAPS'), grab('WAX')
VAN_W = 8.4            # world units across the van's picture

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/museum'); ap.add_argument('--samples', type=int, default=96); ap.add_argument('--scale', type=float, default=1); ap.add_argument('--webp', nargs=2)
    a = ap.parse_args()
    if a.webp: return webp(*a.webp)
    global bpy; import bpy
    P.bpy = T.bpy = bpy; os.makedirs(a.out, exist_ok=True); at = lambda n: os.path.join(a.out, n + '.png')
    for n in (['hall', 'body', 'hats', 'spill', 'van', 'box'] if a.what == 'all' else a.what.split(',')):
        if n == 'body': bodies(a.out, a.samples)
        elif n == 'hats':
            for h in HATS: P.reset(200, 200); T.flat(2.4, 0.2); T.lamp(); hat(h); P.render(at(h), a.samples)
        elif n == 'spill': P.reset(320, 300); T.camera(3.7, (0, 0, 0.35)); T.lamp(); spill(); P.render(at(n), a.samples)
        elif n == 'van': P.reset(560, 420); T.camera(VAN_W, (0, 0, 1.1)); T.lamp(); van(); P.render(at(n), a.samples)
        else:
            P.reset(int((1200 if n == 'box' else PX) * a.scale), int((1200 if n == 'box' else PY) * a.scale), clear=False)
            (box_scene if n == 'box' else hall)(); T.look(); P.render(at(n), a.samples)

def webp(src, dst):
    from PIL import Image, ImageFilter, ImageChops
    os.makedirs(dst, exist_ok=True); at = lambda n: os.path.join(src, n + '.png'); has = lambda *n: all(os.path.exists(at(q)) for q in n)
    def bloom(im):
        lo = im.resize((im.width // 4, im.height // 4)).point(lambda q: max(0, q - 165) * 2).filter(ImageFilter.GaussianBlur(5)).resize(im.size, Image.BICUBIC)
        return ImageChops.screen(im, lo.point(lambda q: int(q * 0.45)))
    if has('hall'): bloom(Image.open(at('hall')).convert('RGB')).save(os.path.join(dst, 'hall.webp'), 'WEBP', quality=84, method=6)
    if has('box'): bloom(Image.open(at('box')).convert('RGB')).save(os.path.join(dst, '../box/getaway.jpg'), quality=88)
    for n in ('spill', 'van'):
        if has(n): Image.open(at(n)).save(os.path.join(dst, n + '.webp'), 'WEBP', quality=88, method=6)
    def strip(names, out):
        if not has(*names): return
        ims = [Image.open(at(n)).convert('RGBA') for n in names]; s = Image.new('RGBA', (sum(i.width for i in ims), ims[0].height)); x = 0
        for i in ims: s.paste(i, (x, 0)); x += i.width
        s.save(os.path.join(dst, out + '.webp'), 'WEBP', quality=88, method=6)
    strip(POSES, 'body'); strip([p + '-m' for p in POSES], 'tint'); strip(HATS, 'hats')
    h = os.path.join(src, 'heads.json')
    if os.path.exists(h): json.dump({'frame': FR, 'unit': FR / FW, 'ground': round(FR * GROUND, 1), 'poses': POSES, 'head': [json.load(open(h))[p] for p in POSES]}, open(os.path.join(dst, 'body.json'), 'w'), separators=(',', ':'))

# ---- materials ----
def metal(name, col, rough=0.25): m = mat(name, col, rough) if name not in bpy.data.materials else bpy.data.materials[name]; m.name = name; m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 1; return m
def once(name, col, rough=0.5, coat=0.0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = mat(name, col, rough, coat); m.name = name; return m
def glass():
    if 'glassy' in bpy.data.materials: return bpy.data.materials['glassy']
    m = once('glassy', '#dff2ff', 0.03, 1); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Alpha'].default_value = 0.13; return m
def marble(name, a, b, vein, rough=0.16, tile=2.4):
    """Polished chequered stone with veins."""
    m = once(name, a, rough); n, l = m.node_tree.nodes, m.node_tree.links; B = n['Principled BSDF']; g = n.new('ShaderNodeNewGeometry'); ch = n.new('ShaderNodeTexChecker'); ch.inputs['Scale'].default_value = 1 / tile; ch.inputs['Color1'].default_value, ch.inputs['Color2'].default_value = srgb(a), srgb(b)
    l.new(g.outputs['Position'], ch.inputs['Vector']); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 0.3; no.inputs['Detail'].default_value = 9; no.inputs['Distortion'].default_value = 2.2; l.new(g.outputs['Position'], no.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = 0.485, (0, 0, 0, 1); e[1].position, e[1].color = 0.5, (1, 1, 1, 1); q = e.new(0.515); q.color = (0, 0, 0, 1); l.new(no.outputs['Fac'], r.inputs[0])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = srgb(vein); mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 0.28; l.new(r.outputs[0], mu.inputs[0]); l.new(mu.outputs[0], mx.inputs['Factor']); l.new(ch.outputs['Color'], mx.inputs[6]); l.new(mx.outputs[2], B.inputs['Base Color']); return m
def spot(x, y, col, power, z=6.5, deg=34, aim=0.0):
    o = link('s', bpy.data.lights.new('s', 'SPOT')); d = o.data; d.energy, d.color, d.spot_size, d.spot_blend, d.shadow_soft_size = power, srgb(col)[:3], math.radians(deg), 0.7, 0.25; o.location = (x, y - 1.5, z); o.rotation_euler = (math.radians(13 + aim), 0, 0)
def spin(o, rx=0, ry=0, rz=0): o.rotation_euler = tuple(math.radians(q) for q in (rx, ry, rz)); return o
def group(x, y, k=1.0, rz=0): e = link('g'); e.location = (x, y, 0); e.scale = (k,) * 3; e.rotation_euler = (0, 0, math.radians(rz)); return e

# ---- the way through ----
def curve(step=14):
    """A smooth line through every space, and off to the van."""
    p = [world(*q) for q in SPOTS]; p = [(p[0][0] - 2, p[0][1])] + p + [(p[-1][0] + 4, p[-1][1])]; out = []
    for i in range(1, len(p) - 2):
        for j in range(step):
            t = j / step; out.append(tuple(0.5 * (2 * p[i][k] + (p[i + 1][k] - p[i - 1][k]) * t + (2 * p[i - 1][k] - 5 * p[i][k] + 4 * p[i + 1][k] - p[i + 2][k]) * t * t + (3 * p[i][k] - p[i - 1][k] - 3 * p[i + 1][k] + p[i + 2][k]) * t ** 3) for k in (0, 1)))
    return out + [p[-2]]
def flat_poly(pts, z, m):
    def make(k, bm): bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts])
    return shape(make, m, (0, 0, z), soft=False)
def arrow(x, y, z, m, k=1.0, rz=0, parent=None):
    o = flat_poly([(-0.09, -0.42), (0.09, -0.42), (0.09, 0.06), (0.3, 0.06), (0, 0.44), (-0.3, 0.06), (-0.09, 0.06)], z, m); o.location = (x, y, z); o.scale = (k,) * 3; o.rotation_euler = (0, 0, math.radians(rz)); return o
def number(n, x, y, z, m, size=0.62): e = link('n'); e.location = (x, y, z); T.words(str(n), (0, 0, 0), size, m, e, 0, 0.004)

def board():
    c = curve(); brass, red = metal('brass', '#c9973f', 0.24), grain('carpet', '#6d1420', '#581019', 9, 0.95, 0.35)
    ribbon(c, 2.5, 0.02, brass); ribbon(c, 2.3, 0.03, red); ribbon(c, 1.86, 0.036, metal('brass', '#c9973f', 0.24)); ribbon(c, 1.8, 0.042, red)
    X, Y = world(*SPOTS[0]); o = cyl(1, 0.05, (X, Y, 0.05), brass, 64); o.scale = (4.3, 2.95, 1); o = cyl(1, 0.05, (X, Y, 0.065), grain('rug', '#23304f', '#1b2742', 7, 0.95, 0.3), 64); o.scale = (4.15, 2.8, 1); o = cyl(1, 0.05, (X, Y, 0.07), brass, 64); o.scale = (3.7, 2.4, 1); o = cyl(1, 0.05, (X, Y, 0.076), grain('rug', '#23304f', '#1b2742', 7, 0.95, 0.3), 64); o.scale = (3.6, 2.31, 1)
    ivory, ink = marble('ivory', '#d8cdb6', '#d8cdb6', '#a08a63', 0.2), once('ink', '#2a1d14', 0.5)
    for i, s in enumerate(SPOTS[1:-1], 1):
        x, y = world(*s); vent, out, sw, wx = any(i == v[0] for v in VENTS), any(i == v[1] for v in VENTS), i in SWAPS, i in WAX
        cyl(1.24, 0.08, (x, y, 0.08), brass, 56)
        if vent or out:
            cyl(1.08, 0.08, (x, y, 0.1), once('hole', '#05080c', 0.4), 48); st = metal('steel', '#9fb2c2', 0.3); torus(1.06, 0.07, 0.14, [glow('teal', '#1fcdb8', 1.5)], 8, None, 56, loc=(x, y))
            for j in range(-3, 4): w = 2 * math.sqrt(max(0.05, 1.0 - (j * 0.29) ** 2)); spin(box((x, y + j * 0.29, 0.15), (w, 0.17, 0.04), st), 28)
            box((x, y - 0.68, 0.19), (0.98, 0.56, 0.05), once('hole', '#05080c', 0.4), 0.02); number(i, x, y - 0.68, 0.24, glow('tealn', '#a8fff2', 1.0), 0.6)
        elif sw:
            cyl(1.08, 0.08, (x, y, 0.1), once('violet', '#3a1d6b', 0.25, 0.6), 48); torus(1.06, 0.07, 0.14, [glow('vio', '#9a4dff', 1.9)], 8, None, 56, loc=(x, y)); w = glow('viow', '#ecdcff', 1.0); arrow(x - 0.3, y + 0.2, 0.15, w, 1.1); arrow(x + 0.3, y + 0.2, 0.15, w, 1.1, 180); number(i, x, y - 0.66, 0.15, w, 0.62)
        else:
            cyl(1.08, 0.08, (x, y, 0.1), ivory if not wx else once('honey', '#c98a1e', 0.12, 1), 48)
            if wx: torus(1.06, 0.07, 0.14, [glow('amber', '#ffa012', 1.3)], 8, None, 56, loc=(x, y))
            number(i, x, y - 0.5, 0.145, ink, 0.72)
    for a, b in VENTS:   # the duct between the two grilles, with its arrows
        (x1, y1), (x2, y2) = world(*SPOTS[a]), world(*SPOTS[b]); y1 -= 1.3; y2 += 1.3; st = metal('duct', '#6f7f8d', 0.32); n = 5; ang = math.degrees(math.atan2(x2 - x1, y1 - y2)); L = math.hypot(x2 - x1, y1 - y2)
        spin(box(((x1 + x2) / 2, (y1 + y2) / 2, 0.16), (1.25, L, 0.3), st, 0.05), 0, 0, ang)
        for j in range(n): t = (j + 0.5) / n; q = (x1 + (x2 - x1) * t, y1 + (y2 - y1) * t); spin(box((*q, 0.2), (1.36, 0.08, 0.34), metal('steel', '#9fb2c2', 0.3), 0.02), 0, 0, ang); 
        for t in (0.22, 0.5, 0.78): arrow(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 0.33, glow('teal', '#1fcdb8', 1.5), 0.95, 180 + ang)

# ---- the exhibits ----
def plinth(e, w, d, h, m=None): box((0, 0, h / 2), (w, d, h), m or grain('plinth', '#4a4238', '#3b342c', 6, 0.55), 0.05, parent=e); box((0, 0, h + 0.03), (w + 0.12, d + 0.12, 0.08), metal('brass', '#c9973f', 0.24), 0.02, parent=e); return h + 0.07
def ropes(x1, x2, y):
    b, r = metal('brass', '#c9973f', 0.24), grain('rope', '#8d1c2b', '#741523', 14, 0.9); n = max(1, round((x2 - x1) / 1.9)); xs = [x1 + (x2 - x1) * i / n for i in range(n + 1)]
    for x in xs: cyl(0.045, 0.9, (x, y, 0.45), b, 12); cyl(0.2, 0.06, (x, y, 0.03), b, 20); ball(0.085, (x, y, 0.94), b)
    for a, c in zip(xs, xs[1:]):
        for j in range(17): t = j / 16; ball(0.05, (a + (c - a) * t, y, 0.82 - 1.3 * t * (1 - t)), r)
def bone(e, a, b, r, m):
    from mathutils import Vector as V
    a, b = V(a), V(b); d = b - a; o = cyl(r, d.length, tuple((a + b) / 2), m, 10, e); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = V((0, 0, 1)).rotation_difference(d); [ball(r * 1.45, tuple(q), m, parent=e) for q in (a, b)]
def dino(x, y):
    """A long-necked skeleton on a low stand."""
    e = group(x, y); z0 = plinth(e, 10.4, 1.7, 0.3); m = grain('bone', '#e0d2ae', '#c6b48a', 9, 0.7, 0.2); st = metal('stand', '#2b2f36', 0.5)
    def spine(t): return (-4.9 + 9.6 * t, 0, z0 + 0.35 + 1.75 * math.sin(min(1, max(0, (t - 0.02) / 0.62)) * math.pi * 0.5) ** 1.3 - (0.55 * max(0, t - 0.55) / 0.12 if t < 0.67 else 0.55) + (1.5 * ((t - 0.67) / 0.33) ** 1.1 if t > 0.67 else 0))
    N = 46
    for i in range(N + 1): t = i / N; p = spine(t); r = 0.07 + 0.13 * math.exp(-((t - 0.5) / 0.2) ** 2); ball(r, p, m, (0.8, 1, 1.15), e); box((p[0], p[1], p[2] + r * 1.6), (0.05, 0.05, r * 2.2), m, parent=e)
    for i in range(9):
        t = 0.36 + i * 0.029; p = spine(t); R = 0.62 - abs(i - 4) * 0.055
        for s in (-1, 1):
            pts = [(p[0] - 0.05 * k, s * R * 0.75 * math.sin(k / 5 * 2.7), p[2] - R * 1.05 * (1 - math.cos(k / 5 * 2.7))) for k in range(6)]
            for a, b in zip(pts, pts[1:]): bone(e, a, b, 0.036, m)
    for t, h in ((0.34, 0), (0.62, 0)):
        p = spine(t)
        for s in (-1, 1): kx = p[0] + (0.22 if s > 0 else -0.16); kz = (p[2] + z0) / 2 + 0.05; bone(e, (p[0], s * 0.28, p[2] - 0.1), (kx, s * 0.36, kz), 0.085, m); bone(e, (kx, s * 0.36, kz), (kx - 0.12, s * 0.36, z0 + 0.12), 0.07, m); box((kx - 0.02, s * 0.36, z0 + 0.06), (0.36, 0.22, 0.1), m, 0.04, parent=e)
    q = spine(1); ball(0.21, (q[0] + 0.2, 0, q[2] + 0.05), m, (1.5, 0.8, 0.8), e); box((q[0] + 0.42, 0, q[2] - 0.12), (0.44, 0.18, 0.07), m, 0.03, parent=e); [ball(0.05, (q[0] + 0.14, s * 0.15, q[2] + 0.12), once('ink', '#2a1d14', 0.5), parent=e) for s in (-1, 1)]
    for t in (0.2, 0.48, 0.78): p = spine(t); cyl(0.03, p[2] - z0, (p[0], 0, (p[2] + z0) / 2), st, 8, e)
def case(x, y, what, col, w=1.7):
    """A lit glass case."""
    e = group(x, y); z = plinth(e, w, 1.15, 0.75); box((0, 0, z + 0.03), (w - 0.12, 1.0, 0.05), grain('velvet', '#1c1f3a', '#161930', 9, 1), parent=e); box((0, 0, z + 0.62), (w - 0.08, 1.02, 1.15), glass(), parent=e)
    for sx in (-1, 1):
        for sy in (-1, 1): box((sx * (w / 2 - 0.05), sy * 0.52, z + 0.62), (0.05, 0.05, 1.2), metal('brass', '#c9973f', 0.24), parent=e)
    box((0, 0, z + 1.22), (w, 1.12, 0.07), metal('brass', '#c9973f', 0.24), 0.02, parent=e); what(e, z + 0.08, col); o = link('c', bpy.data.lights.new('c', 'POINT')); o.data.energy, o.data.color, o.data.shadow_soft_size = 26, (1, 0.88, 0.66), 0.1; o.parent = e; o.location = (0, -0.4, z + 1.08); spot(x, y - 0.6, '#ffe6bd', 420, 5.5, 40)
def gem(e, z, col): m = glow('gem' + col, col, 1.3); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.05; cone(0.02, 0.36, 0.36, (0, 0, z + 0.4), m, 8, e); cone(0.36, 0.22, 0.14, (0, 0, z + 0.65), m, 8, e); cone(0.3, 0.12, 0.2, (0, 0, z + 0.1), metal('brass', '#c9973f', 0.24), 24, e)
def crown(e, z, col):
    g = metal('gold', '#f2b632', 0.18); torus(0.4, 0.07, z + 0.3, [g], 8, e, 48); torus(0.4, 0.05, z + 0.48, [g], 8, e, 48)
    for i in range(8): a = i * math.pi / 4; cone(0.12, 0.01, 0.4, (0.4 * math.cos(a), 0.4 * math.sin(a), z + 0.68), g, 8, e); ball(0.06, (0.4 * math.cos(a), 0.4 * math.sin(a), z + 0.9), glow('gem' + col, col, 1.3), parent=e)
    ball(0.42, (0, 0, z + 0.14), grain('cush', '#7c2036', '#661a2c', 9, 1), (1.2, 1, 0.4), e)
def masky(e, z, col): g = metal('gold', '#f2b632', 0.18); ball(0.34, (0, 0, z + 0.55), g, (0.85, 0.5, 1.15), e); box((0, 0.05, z + 0.5), (0.95, 0.2, 0.75), once('lapis', '#1d3f9c', 0.3, 1), 0.12, parent=e); [box((0, -0.06, z + 0.25 + i * 0.16), (0.98, 0.2, 0.05), g, parent=e) for i in range(4)]; ball(0.34, (0, -0.1, z + 0.55), g, (0.8, 0.5, 1.1), e); [ball(0.05, (s * 0.11, -0.26, z + 0.62), once('ink', '#2a1d14', 0.5), (1.3, 0.5, 0.7), e) for s in (-1, 1)]; cyl(0.05, 0.2, (0, -0.2, z + 0.12), once('lapis', '#1d3f9c', 0.3, 1), 10, e)
def turned(e, z, prof, m, seg=40):
    """A vase or anything else turned on a lathe: prof is a list of (radius, height)."""
    def make(k, bm):
        g = [[bm.verts.new((r * math.cos(i * 2 * math.pi / seg), r * math.sin(i * 2 * math.pi / seg), h)) for i in range(seg)] for r, h in prof]
        for a, b in zip(g, g[1:]):
            for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    return shape(make, m, (0, 0, z), parent=e)
def vase(x, y, col, band, k=1.0):
    e = group(x, y, k); z = plinth(e, 1.05, 1.0, 0.7); m = once('pot' + col, col, 0.18, 1); turned(e, z, [(0.22, 0), (0.3, 0.05), (0.52, 0.45), (0.55, 0.7), (0.42, 1.0), (0.2, 1.2), (0.2, 1.32), (0.32, 1.42), (0.26, 1.42)], m); b = once('pot' + band, band, 0.18, 1)
    for h, r in ((0.45, 0.525), (0.72, 0.552), (0.95, 0.455)): torus(r, 0.025, z + h, [b], 8, e, 48)
    for s in (-1, 1): o = torus(0.2, 0.045, 0, [m], 8, e, 24); o.location = (s * 0.42, 0, z + 1.08); spin(o, 90)
    spot(x, y, '#ffe2b0', 480, 5.5, 34)
def bust(x, y):
    e = group(x, y); z = plinth(e, 0.95, 0.9, 1.0); m = marble('stat', '#d9d6cc', '#d9d6cc', '#a7a59c', 0.45); ball(0.44, (0, 0, z + 0.18), m, (1.15, 0.7, 0.62), e); cyl(0.15, 0.35, (0, 0, z + 0.5), m, 20, e); ball(0.29, (0, 0, z + 0.86), m, (0.85, 0.95, 1.15), e); cone(0.06, 0.02, 0.16, (0, -0.29, z + 0.85), m, 8, e); rnd = random.Random(4)
    for i in range(34): a, b = rnd.random() * 6.28, rnd.random() * 1.2; ball(0.085, (0.27 * math.cos(a) * math.cos(b), 0.06 + 0.27 * math.sin(a) * math.cos(b) * 0.9, z + 0.95 + 0.27 * math.sin(b)), m, parent=e)
    spot(x, y, '#fff4e0', 420, 5.8, 32)
def knight(x, y, rz=0):
    e = group(x, y, 1.0, rz); s, d = metal('armor', '#aab4c0', 0.22), once('ink', '#2a1d14', 0.5); z = plinth(e, 1.1, 0.95, 0.25)
    for q in (-1, 1): cyl(0.13, 0.8, (q * 0.18, 0, z + 0.42), s, 16, e); box((q * 0.18, -0.12, z + 0.06), (0.2, 0.42, 0.12), s, 0.04, parent=e); ball(0.15, (q * 0.18, -0.03, z + 0.48), s, parent=e); ball(0.22, (q * 0.42, 0, z + 1.5), s, (1, 1, 0.85), e); cyl(0.1, 0.62, (q * 0.5, -0.05, z + 1.12), s, 14, e); ball(0.12, (q * 0.5, -0.12, z + 0.8), s, parent=e)
    cone(0.26, 0.38, 0.72, (0, 0, z + 1.2), s, 28, e, soft=True); cone(0.4, 0.25, 0.26, (0, 0, z + 0.82), s, 28, e, soft=True); ball(0.24, (0, 0, z + 1.86), s, (0.95, 1.05, 1.2), e); box((0, -0.23, z + 1.9), (0.34, 0.08, 0.05), d, parent=e); cone(0.05, 0.01, 0.2, (0, 0, z + 2.2), s, 10, e)
    for i in range(6): ball(0.09, (0, 0.05 + i * 0.05, z + 2.25 - i * 0.05), grain('plume', '#a5202f', '#8b1827', 9, 1), parent=e)
    cyl(0.03, 2.7, (0.62, -0.18, z + 1.35), once('shaft', '#4b3120', 0.6), 8, e); cone(0.12, 0.0, 0.42, (0.62, -0.18, z + 2.85), s, 4, e); spot(x, y, '#dfeaff', 620, 6.2, 34)
def pillar(x, y, h=4.6):
    m = marble('stat', '#d9d6cc', '#d9d6cc', '#a7a59c', 0.45); box((x, y, 0.15), (1.35, 1.35, 0.3), m, 0.04); torus(0.5, 0.1, 0.36, [m], 8, None, 40, loc=(x, y)); cyl(0.46, h, (x, y, 0.3 + h / 2), m, 40, r2=0.38)
    for i in range(14): a = i / 14 * 6.283; cyl(0.035, h - 0.4, (x + 0.45 * math.cos(a), y + 0.45 * math.sin(a), 0.4 + h / 2), m, 6)
def coffin(x, y):
    e = group(x, y); z = plinth(e, 1.5, 1.0, 0.25); g, b, r = metal('gold', '#f2b632', 0.18), once('lapis', '#1d3f9c', 0.3, 1), once('carn', '#b03a24', 0.35, 1)
    turned(e, z, [(0.02, 0), (0.42, 0.02), (0.46, 0.3), (0.55, 1.0), (0.62, 1.45), (0.5, 1.72), (0.4, 1.8), (0.44, 2.05), (0.34, 2.32), (0.02, 2.42)], g).scale = (1, 0.62, 1)
    for i, h in enumerate((0.35, 0.6, 0.85, 1.1)): o = torus(0.5 + i * 0.03, 0.045, z + h, [b if i % 2 else r], 8, e, 40); o.scale = (1, 0.63, 1)
    ball(0.27, (0, -0.14, z + 2.05), g, (0.9, 0.7, 1.05), e); [box((s * 0.33, -0.05, z + 1.93), (0.18, 0.3, 0.55), b, 0.05, parent=e) for s in (-1, 1)]; [ball(0.045, (s * 0.1, -0.32, z + 2.1), once('ink', '#2a1d14', 0.5), (1.4, 0.5, 0.7), e) for s in (-1, 1)]; [spin(box((s * 0.12, -0.36, z + 1.4), (0.07, 0.06, 0.7), r, parent=e), 0, s * 32) for s in (-1, 1)]; spot(x, y, '#ffd98a', 560, 6, 34)
def painting(x, y, z, w, h, kind, seed):
    """A gold frame on the back wall. Our own pictures: plain shapes, no copies of anything famous."""
    g = metal('gold', '#f2b632', 0.18); box((x, y, z), (w + 0.34, 0.12, h + 0.34), g, 0.05); box((x, y - 0.05, z), (w + 0.12, 0.1, h + 0.12), once('ink', '#2a1d14', 0.5)); rnd = random.Random(seed); f = y - 0.12
    pal = {'sea': ('#f0a860', '#1f4f72', '#ffd88a'), 'hills': ('#7fb0c8', '#3f6a3a', '#f0e2a0'), 'bars': ('#e8dcc0', '#c23b2a', '#1f3d7a'), 'moon': ('#1b2550', '#3a2f63', '#f2ead0'), 'fruit': ('#5a3a2a', '#8a2f2a', '#e0a02c')}[kind]; c = lambda i, q=0.6: once('pt' + pal[i], pal[i], q); box((x, f, z), (w, 0.03, h), c(0))
    if kind in ('sea', 'moon', 'hills'): box((x, f - 0.02, z - h * 0.25), (w, 0.02, h * 0.5), c(1)); cyl(h * 0.15, 0.02, (x + w * 0.18, f - 0.02, z + h * 0.2), c(2), 28).rotation_euler = (math.pi / 2, 0, 0); [box((x + (rnd.random() - 0.5) * w * 0.7, f - 0.035, z - h * (0.08 + 0.09 * i)), (w * 0.28, 0.01, 0.05), c(2)) for i in range(4)]
    elif kind == 'bars': [box((x + (rnd.random() - 0.5) * w * 0.7, f - 0.02 - i * 0.004, z + (rnd.random() - 0.5) * h * 0.6), (w * (0.1 + rnd.random() * 0.4), 0.02, h * (0.08 + rnd.random() * 0.3)), c(1 + i % 2)) for i in range(7)]
    else: box((x, f - 0.02, z - h * 0.32), (w, 0.02, h * 0.36), c(1)); [setattr(ball(h * 0.13, (x + (i - 1.5) * h * 0.22, f - 0.02, z - h * 0.08 - (i % 2) * 0.05), c(2 if i % 2 else 1, 0.3)), 'scale', (1, 0.2, 1)) for i in range(4)]
    box((x, y - 0.5, z + h / 2 + 0.36), (w * 0.5, 0.12, 0.1), metal('brass', '#c9973f', 0.24), 0.03); box((x, y - 0.28, z + h / 2 + 0.36), (0.05, 0.45, 0.05), metal('brass', '#c9973f', 0.24)); o = link('p', bpy.data.lights.new('p', 'AREA')); o.data.energy, o.data.color, o.data.size, o.data.shape, o.data.size_y = 34, (1, 0.8, 0.52), w * 0.8, 'RECTANGLE', 0.15; o.location = (x, y - 0.55, z + h / 2 + 0.28); o.rotation_euler = (math.radians(28), 0, 0)
def beam(a, b, r=0.022):
    from mathutils import Vector as V
    a, b = V(a), V(b); d = b - a; o = cyl(r, d.length, tuple((a + b) / 2), glow('laser', '#ff1a30', 5), 6); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = V((0, 0, 1)).rotation_difference(d)

def van(parent=None, at=(0, 0, 0), k=1.0):
    """The getaway van, nose to the right, back doors open toward the thieves."""
    e = link('van'); e.location = at; e.scale = (k,) * 3; b, d, ch = once('vanb', '#d9cda9', 0.25, 1), once('vand', '#0b0e14', 0.4), metal('chrome', '#cfd6de', 0.15); w = 1.15
    g = once('glassd', '#0c141f', 0.04, 1); box((-0.75, 0, 1.45), (4.1, 2 * w, 2.1), b, 0.16, parent=e); box((1.85, 0, 1.0), (1.75, 2 * w, 1.2), b, 0.2, parent=e); box((1.3, 0, 1.95), (0.9, 2 * w - 0.06, 1.05), b, 0.14, parent=e)
    spin(box((1.86, 0, 1.98), (0.07, 1.9, 0.95), g, 0.02, parent=e), 0, -26); box((1.38, -w + 0.015, 2.0), (0.62, 0.03, 0.6), g, 0.02, parent=e)
    for x in (-2.0, -1.0, 0.0): box((x, 0, 2.52), (0.6, 1.5, 0.06), once('vroof', '#b7ab8e', 0.4), 0.03, parent=e)
    cyl(0.26, 0.2, (0.7, 0.45, 2.58), ch, 24, e)
    box((-0.75, -w - 0.01, 1.35), (3.9, 0.02, 0.34), once('vstripe', '#8d1c2b', 0.3, 0.8), parent=e); T.words('ANTIQUE CARE', (-0.85, -w - 0.02, 1.85), 0.36, once('vtext', '#5c1420', 0.5), e, 90, 0.01)
    for x in (-1.85, 1.75):
        for s in (-1, 1): spin(cyl(0.48, 0.3, (x, s * (w - 0.08), 0.48), once('tyre', '#0e0f12', 0.8), 32, e), 90); spin(cyl(0.24, 0.32, (x, s * (w - 0.07), 0.48), ch, 20, e), 90)
    box((2.72, 0, 0.62), (0.14, 2.2, 0.26), ch, 0.05, parent=e); [ball(0.2, (2.68, s * 0.78, 1.05), glow('head', '#fff2cf', 9), (0.5, 1, 1), e) for s in (-1, 1)]; [box((-2.82, s * 1.0, 1.0), (0.05, 0.14, 0.4), glow('tail', '#ff3a2a', 7), parent=e) for s in (-1, 1)]
    box((-2.78, 0, 1.4), (0.08, 1.9, 1.75), glow('inside', '#ffcf86', 2.2), parent=e); spin(box((-3.1, -1.3, 1.42), (0.95, 0.07, 1.85), b, 0.03, parent=e), 0, 0, 25); return e

def hall():
    T.ON = 1.0; T.camera(); w = bpy.context.scene.world.node_tree.nodes['Background']; w.inputs['Color'].default_value = srgb('#2f3f78'); w.inputs['Strength'].default_value = 0.55; X = lambda p: world(p, 0)[0]; Y = lambda p: world(0, p)[1]
    s = link('moon', bpy.data.lights.new('moon', 'SUN')); s.data.energy, s.data.angle, s.data.color = 2.6, 0.02, (0.5, 0.66, 1); s.rotation_euler = (math.radians(34), 0, math.radians(-38))
    for i in range(-14, 15):    # the skylight's bars, seen only as shadows on the floor
        for o in (box((i * 3.1, 0, 22), (0.34, 120, 0.1), once('bar', '#000000')), box((0, i * 4.3, 22), (120, 0.34, 0.1), once('bar', '#000000'))): o.visible_camera = o.visible_glossy = o.visible_diffuse = False
    for i in range(-4, 5): o = box((i * 9.3 + 2, 0, 22), (3.3, 120, 0.1), once('bar', '#000000')); o.visible_camera = o.visible_glossy = o.visible_diffuse = False
    box((0, 0, -0.5), (90, 90, 1), marble('floor', '#1d2836', '#2b3a4a', '#7f93a8'))
    board()
    wy = Y(15.5); wall = grain('wall', '#24463f', '#1e3b36', 3, 0.85, 0.06); dado = grain('dado', '#3a261b', '#2d1d15', 5, 0.45); br = metal('brass', '#c9973f', 0.24)
    box((0, wy + 0.3, 3.2), (60, 0.6, 6.4), wall); box((0, wy - 0.03, 0.6), (60, 0.16, 1.2), dado); box((0, wy - 0.1, 1.24), (60, 0.2, 0.1), br); box((0, wy - 0.1, 0.1), (60, 0.24, 0.2), dado)
    for i, (px, pw, k) in enumerate(((30, 2.7, 'sea'), (41, 1.7, 'fruit'), (51, 3.1, 'moon'), (62, 1.8, 'bars'), (72.5, 2.7, 'hills'), (92, 2.2, 'bars'))): painting(X(px), wy, 2.75, pw, 1.75, k, i)
    for px in (23.5, 83): pillar(X(px), wy - 0.75, 4.9)
    # in through the skylight: a rope, and the glass on the floor
    rx, ry = X(4.6), Y(26); cyl(0.05, 16, (rx, ry, 8), grain('hemp', '#b89a63', '#97793f', 16, 1), 8); rnd = random.Random(3)
    for i in range(7): torus(0.34 - i * 0.012, 0.045, 0.06 + i * 0.05, [grain('hemp', '#b89a63', '#97793f', 16, 1)], 8, None, 28, loc=(rx, ry))
    for i in range(26): a, r = rnd.random() * 6.28, 0.6 + rnd.random() * 1.7; o = cone(0.12 + rnd.random() * 0.12, 0.05, 0.03, (rx + r * math.cos(a), ry + r * math.sin(a) * 0.7, 0.1), once('shard', '#bfe6ff', 0.05, 1), 3); o.rotation_euler = (rnd.random() * 0.5, 0, rnd.random() * 6)
    # between the first and second legs
    g1 = Y(46.2); coffin(X(12.5), g1); case(X(20.5), g1, masky, '#ffd34d'); knight(X(27.5), g1); dino(X(44.5), g1 + 0.1); ropes(X(31.5), X(57.5), g1 - 1.35); case(X(62.5), g1, crown, '#ff3b5c'); vase(X(69), g1, '#23508f', '#e9e2cf'); knight(X(74.8), g1)
    for q in (37, 45, 53): spot(X(q), g1, '#ffeccb', 620, 6.8, 44)
    # between the second and third legs
    g2 = Y(71.6); bust(X(25.2), g2); vase(X(31), g2, '#a8452c', '#1f1a17'); case(X(37.5), g2, crown, '#4dc3ff'); case(X(50), g2, gem, '#8fe9ff', 1.9); bust(X(43.8), g2); bust(X(56.2), g2); case(X(62.8), g2, masky, '#ffd34d'); vase(X(69.4), g2, '#2f7d62', '#f0d48a'); knight(X(75.4), g2); vase(X(13.2), g2 + 0.4, '#d9b25a', '#6a2a1c')
    for z, dy in ((0.35, -0.95), (0.8, -1.0), (1.3, -0.95)): beam((X(45.8), g2 + dy, z), (X(54.2), g2 + dy, z + 0.12))
    # outside: the loading bay, where the van waits
    a = grain('asphalt', '#23262c', '#33373f', 3, 0.35, 0.06); x0 = X(82.4); flat_poly([(x0, Y(71.5)), (40, Y(71.5)), (40, Y(110)), (x0, Y(110))], 0.05, a); box(((x0 + 40) / 2, Y(70.6), 1.1), (40 - x0, 0.4, 2.2), T.brick('bay', '#6b4a3c', '#5a3d32', '#33292a'), parent=None)
    for i in range(12): box((x0 + 0.15, Y(73) - i * 0.86, 0.08), (0.3, 0.43, 0.06), glow('haz', '#ffc531', 0.6))
    T.sign('EXIT', (x0 + 3.0, Y(70.6) - 0.3, 1.5), 0.55, '#5dffa0', link('ex')); T.pool_of_light(X(90), Y(82), '#ffd9a0', 1500, 5)
    for x, y, c, p in ((SPOTS[0][0], SPOTS[0][1], '#bcd4ff', 700), (50, 57, '#ffd9a0', 240), (88, 45, '#c8a4ff', 420), (9, 70, '#c8a4ff', 420), (50, 84, '#ffd9a0', 300), (28, 85, '#ffd9a0', 260), (66, 34, '#ffd9a0', 260), (38, 34, '#ffd9a0', 260), (72, 85, '#ffd9a0', 260), (72, 59, '#ffd9a0', 220), (28, 59, '#ffd9a0', 220)): T.pool_of_light(X(x), Y(y), c, p * 1.7, 4.4)

def spill():
    m = once('soapy', '#7fd0f5', 0.03, 1); m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.8; f = once('foam', '#f4fbff', 0.25, 1); y = once('cone', '#ffd21f', 0.35, 0.6); k = once('ink', '#2a1d14', 0.5); rnd = random.Random(8)
    for x, v, r in ((0, 0, 1.05), (-0.85, 0.2, 0.55), (0.85, -0.22, 0.62), (0.3, 0.55, 0.6), (-0.4, -0.55, 0.55), (1.45, 0.2, 0.2), (-1.5, -0.25, 0.22)): ball(r, (x, v - 0.5, 0), m, (1, 1, 0.07))
    for i in range(46): a = rnd.random() * 6.283; q = 0.95 + rnd.random() * 0.45; ball(0.05 + rnd.random() * 0.1, (q * math.cos(a), q * 0.72 * math.sin(a) - 0.5, 0.05), f)
    e = group(0.75, 0.35, 1.0, -14)     # the sign that arrives too late
    for q in (-1, 1): spin(box((0, q * 0.17, 0.62), (0.7, 0.05, 1.25), y, 0.03, parent=e), q * 14)
    T.words('!', (0, -0.24, 0.68), 0.8, k, e, 76, 0.01)

# ---- the thieves ----
def person(pose, mask=False, color='#efefef', at=(0, 0, 0), k=1.0, flip=1, sack=True):
    """A thief in a striped jersey and soft shoes, seen from the front right. Returns where the head's middle goes."""
    def M(name, col, tint=False, rough=0.85, noise=None):
        if not mask: return grain(name + col, col, noise or col, 9, rough, 0.25)
        m = bpy.data.materials.new(name); nt = m.node_tree if m.use_nodes else (setattr(m, 'use_nodes', True) or m.node_tree); nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission' if tint else 'ShaderNodeHoldout'); nt.links.new(e.outputs[0], o.inputs[0]); return m
    jer, blk, trs, shoe, glv, bag = M('jer', color, True), M('blk', '#15171f'), M('trs', '#23273a', noise='#1c2030'), M('shoe', '#0f1016', rough=0.4), M('glv', '#15171f', rough=0.6), M('bag', '#a78a5c', noise='#8d7248')
    root = link('root'); root.location = at; root.scale = (k * flip, k, k); step = {'sneaka': 1, 'sneakb': -1}.get(pose, 0); fall = pose == 'fall'
    if fall: root.rotation_euler = (0, math.radians(-52) * flip, 0); root.location = (at[0] + 0.55 * k * flip, at[1], at[2] + 0.22 * k)
    tor = link('tor'); tor.parent = root; tor.location = (0, 0, 0.06 if step else 0); tor.rotation_euler = (0, math.radians(13 if step else -4 if pose == 'stuck' else 0), math.radians(28))
    for s in (-1, 1):
        lift = 0.22 if step == s else 0; f = 0.24 if step == s else -0.16 if step else 0.34 * s if fall else 0; out = 0.17 if pose != 'stuck' else 0.24
        o = cone(0.115, 0.15, 0.56, (f * 0.6, -s * out, 0.36 + lift * 0.7), trs, 16, root, soft=True); o.rotation_euler = (0, -f * 0.9, 0); ball(0.16, (f + 0.07, -s * out, 0.1 + lift), shoe, (1.5, 0.85, 0.62), root)
    # the jersey, in stripes: colour, black, colour...
    prof = [(0.3, 0.5), (0.35, 0.64), (0.37, 0.78), (0.365, 0.92), (0.34, 1.06), (0.3, 1.2), (0.2, 1.32), (0.13, 1.4)]
    for i, (p, q) in enumerate(zip(prof, prof[1:])): cone(p[0], q[0], q[1] - p[1] + 0.004, (0, 0, (p[1] + q[1]) / 2), blk if i % 2 else jer, 36, tor, soft=True)
    torus(0.3, 0.05, 0.52, [blk], 8, tor, 36)
    for s in (-1, 1):
        f, o2 = {'cheer': (160, 20), 'stuck': (78, 62), 'fall': (120, 48)}.get(pose, ((64 + s * step * 26, 12) if step else (8 if s > 0 else 14, 15)))
        a = link('arm'); a.parent = tor; a.location = (0, -s * 0.27, 1.2); a.rotation_euler = (math.radians(-s * o2), -math.radians(f), 0); ball(0.125, (0, 0, 0), jer, parent=a)
        for i in range(4): cone(0.115 - i * 0.008, 0.123 - i * 0.008, 0.13, (0, 0, -0.07 - i * 0.125), blk if i % 2 else jer, 20, a, soft=True)
        ball(0.115, (0, 0, -0.62), glv, (1, 0.85, 1.1), a); [cyl(0.032, 0.12, ((j - 1) * 0.06, 0, -0.74), glv, 8, a) for j in range(3)]
    if sack and not fall:    # the loot, slung over the shoulder
        b = link('bag'); b.parent = tor; b.location = (-0.42, 0.12, 0.98); ball(0.34, (0, 0, -0.08), bag, (0.95, 1.05, 1.1), b); cone(0.16, 0.05, 0.26, (0.1, -0.05, 0.36), bag, 14, b, (0, 0.4, 0), True); torus(0.1, 0.03, 0, [blk], 8, b, 20).location = (0.06, -0.03, 0.27)
    cyl(0.1, 0.18, (0, 0, 1.42), blk, 14, tor); hd = link('hd'); hd.parent = tor; hd.location = (0.05, 0, 1.72); bpy.context.view_layer.update(); return hd
def bodies(out, samples):
    heads = {}; t = math.radians(TILT)
    for n in POSES:
        for mk in (False, True):
            P.reset(FR, FR); T.flat(FW, MID); T.lamp(); p = person(n, mk).matrix_world.translation; heads[n] = [round(FR * (0.5 + p.x / FW), 1), round(FR * (0.5 - (p.y * math.sin(t) + (p.z - MID) * math.cos(t)) / FW), 1)]
            P.render(os.path.join(out, f'{n}{"-m" if mk else ""}.png'), 4 if mk else samples)
    json.dump(heads, open(os.path.join(out, 'heads.json'), 'w'))
def hat(n, at=(0, 0, 0), k=1.0):
    e = link('hat'); e.location = at; e.scale = (k,) * 3
    if n == 'wool':
        m = grain('wool', '#20242f', '#161922', 16, 1, 0.8); ball(0.64, (0, 0, 0), m, (1, 0.92, 0.86), e); [torus(0.63, 0.085, -0.02 + i * 0.09, [m], 8, e, 48) for i in range(3)]
    elif n == 'flat':
        m = grain('tweed', '#5b5548', '#474236', 26, 1, 0.6); ball(0.66, (0, 0.02, 0.1), m, (1.08, 1, 0.42), e); ball(0.5, (0.12, -0.42, -0.04), m, (0.95, 0.72, 0.16), e); ball(0.06, (0, 0, 0.38), m, parent=e)
    else:
        b = grain('strap', '#20242f', '#161922', 16, 0.9, 0.4); torus(0.62, 0.075, 0.0, [b], 8, e, 48); torus(0.62, 0.075, 0.1, [b], 8, e, 48); o = cyl(0.2, 0.2, (0, -0.68, 0.06), metal('armor', '#aab4c0', 0.22), 24, e); spin(o, 90); o = cyl(0.165, 0.04, (0, -0.79, 0.06), glow('beam', '#fff3c4', 7), 24, e); spin(o, 90)

def box_scene():
    """Two thieves on tiptoe, one enormous painting, and a van with its lights on."""
    T.ON = 1; c = link('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = 11.6; t = math.radians(15); c.location = (0, -30 * math.cos(t), 3.9 + 30 * math.sin(t)); c.rotation_euler = (math.radians(90) - t, 0, 0); bpy.context.scene.camera = c
    w = bpy.context.scene.world.node_tree.nodes['Background']; w.inputs['Color'].default_value = srgb('#2f3f78'); w.inputs['Strength'].default_value = 0.35; box((0, 0, -0.5), (80, 80, 1), marble('floor', '#1d2836', '#2b3a4a', '#7f93a8', 0.12))
    box((0, 6, 6), (40, 0.6, 14), grain('wall', '#24463f', '#1e3b36', 3, 0.85, 0.06)); box((0, 5.6, 0.9), (40, 0.2, 1.8), grain('dado', '#3a261b', '#2d1d15', 5, 0.45)); box((0, 5.5, 1.85), (40, 0.2, 0.12), metal('brass', '#c9973f', 0.24))
    for x in (-4.9, 4.9): pillar(x, 4.6, 9)
    for a, b in (((-9, 2.4, 0.5), (9, 2.4, 1.6)), ((-9, 2.6, 3.4), (9, 2.6, 2.2)), ((-9, 2.5, 1.2), (9, 2.5, 3.1))): beam(a, b, 0.03)
    from mathutils import Vector as V
    def head(hd, col, k, look=1):
        p = hd.matrix_world.translation + V((0, -0.05 * k, 0.05 * k)); ball(0.42 * k, p, grain('h' + col, col, col, 6, 0.45)); eye, pup = once('eye', '#fdfbef', 0.15), once('pup', '#15131f', 0.2)
        for s in (-1, 1): ball(0.135 * k, p + V((s * 0.17 * k + .04 * k, -0.33 * k, 0.05 * k)), eye); ball(0.058 * k, p + V((s * 0.17 * k + (.04 + .05 * look) * k, -0.45 * k, 0.05 * k)), pup)
        ball(0.09 * k, p + V((0.05 * k, -0.39 * k, -0.19 * k)), pup, (1.5, 0.4, 0.45)); return p
    k = 2.05; p = head(person('sneaka', color='#e8543f', at=(-2.9, -1.5, 0), k=k, sack=False), '#f2b36b', k, 1); hat('wool', tuple(p + V((0, 0, 0.2 * k))), 0.62 * k); q = head(person('sneakb', color='#3fa0d8', at=(2.9, -1.3, 0), k=k), '#9ad0a0', k, -1); hat('flat', tuple(q + V((0, 0, 0.27 * k))), 0.62 * k)
    e = link('art'); e.location = (0.05, -2.3, 2.05); e.rotation_euler = (0, math.radians(-7), 0); n0 = set(bpy.data.objects); painting(0, 0, 0, 2.7, 1.75, 'moon', 3); [setattr(o, 'parent', e) for o in set(bpy.data.objects) - n0 if not o.parent]
    for x, y, col, pw in ((0, -4.5, '#ffd9b0', 900), (-5.5, 0, '#8fb4ff', 420), (5.5, -1, '#ff6a7a', 260)): o = link('a', bpy.data.lights.new('a', 'AREA')); o.data.energy, o.data.size, o.data.color = pw, 3, srgb(col)[:3]; o.location = (x, y - 2, 6); o.rotation_euler = (math.radians(35), 0, 0)
    P.title('SLOW', 2.4, (0, 3.95), '#ffd36a', '#141c2c'); P.title('GETAWAY', 1.9, (0, 2.0), '#fff1d4', '#141c2c')
    for m in bpy.data.materials:   # the title carries its own light: it is night
        if m.name in ('SLOW#ffd36a', 'GETAWAY#fff1d4'): b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = b.inputs['Base Color'].default_value; b.inputs['Emission Strength'].default_value = 0.4

if __name__ == '__main__': main()
