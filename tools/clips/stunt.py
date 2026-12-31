# Stunt Show art (31 Dec): Blender stills the game draws and moves itself. No video, so the onn draws them for free.
# 1 world unit here is 1 unit of the game's stage (js/games/stunt-sim.js: 100 wide, 56 high), seen straight from the front.
#   stage    the theatre: boards, back curtain, side curtains, footlights (the backdrop, 100 x 56 units)
#   tramp pies fan drum hoop magnet back    the seven props, each in a CELL-unit square   -> props.webp, in that order
#   barrel, base    a cannon's barrel (pointing right, turns round the middle) and its carriage   -> cannon.webp
#   pad, gold       the cushion and the finale's golden one, 26 x 5.2 units (the game stretches them)
#   body     the stunt suit, every pose (POSES), no head: the player's own character is drawn on top; tint: what takes their colour
#   puff     smoke, and a face full of cream
#   box      the picture for the game's box
# Run: python3 tools/clips/stunt.py --what all --out /tmp/stunt  (pip install bpy), then --webp /tmp/stunt art/stunt
import argparse, json, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pool as P
from pool import srgb, link, mat, glow, own, cyl, ball, box, torus, smooth

CELL, PX = 16, 288
PROPS = ['tramp', 'pies', 'fan', 'drum', 'hoop', 'magnet', 'back']
POSES = ['fly', 'tumble', 'cheer', 'flop']
BODY, BPX = 10, 240
SIZE = {'stage': (1600, 896), 'pad': (832, 168), 'gold': (832, 168), 'puff': (320, 320), 'box': (1200, 1200)}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/stunt'); ap.add_argument('--samples', type=int, default=40); ap.add_argument('--webp', nargs=2)
    a = ap.parse_args()
    if a.webp: return webp(*a.webp)
    global bpy; import bpy
    P.bpy = bpy; os.makedirs(a.out, exist_ok=True)
    for n in (['stage', *PROPS, 'barrel', 'base', 'pad', 'gold', 'body', 'puff', 'box'] if a.what == 'all' else a.what.split(',')):
        if n == 'body': bodies(a.out, a.samples); continue
        P.reset(*SIZE.get(n, (PX, PX)), clear=n not in ('stage', 'box')); globals().get('do_' + n, lambda: None)()
        P.render(os.path.join(a.out, n + '.png'), a.samples)

def webp(src, dst):
    from PIL import Image
    os.makedirs(dst, exist_ok=True); at = lambda n: os.path.join(src, n + '.png')
    if os.path.exists(at('stage')): Image.open(at('stage')).convert('RGB').save(os.path.join(dst, 'stage.webp'), 'WEBP', quality=82, method=6)
    if os.path.exists(at('box')): Image.open(at('box')).convert('RGB').save(os.path.join(dst, '../box/stunt.jpg'), quality=88)
    def strip(names, out):
        if not all(os.path.exists(at(n)) for n in names): return
        ims = [Image.open(at(n)).convert('RGBA') for n in names]; s = Image.new('RGBA', (sum(i.width for i in ims), ims[0].height)); x = 0
        for i in ims: s.paste(i, (x, 0)); x += i.width
        s.save(os.path.join(dst, out + '.webp'), 'WEBP', quality=88, method=6)
    strip(PROPS, 'props'); strip(['barrel', 'base'], 'cannon'); strip(['pad'], 'pad'); strip(['gold'], 'gold'); strip(['puff'], 'puff'); strip(POSES, 'body'); strip([p + '-m' for p in POSES], 'tint')
    if os.path.exists(os.path.join(src, 'heads.json')): json.dump({'poses': POSES, 'size': BODY, 'head': [json.load(open(os.path.join(src, 'heads.json')))[p] for p in POSES]}, open(os.path.join(dst, 'body.json'), 'w'), separators=(',', ':'))

# ---- camera and light: straight on, a warm spotlight from high left, a violet rim from behind ----
def camera(width, x=0.0, z=0.0):
    c = link('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = width; c.data.clip_end = 400; c.location = (x, -120, z); c.rotation_euler = (math.radians(90), 0, 0); bpy.context.scene.camera = c
def light(k=1.0):
    for rot, power, col, soft in (((50, -26, 0), 3.0, '#ffe6c4', 8), ((-70, 30, 0), 1.6, '#b48bff', 8), ((82, 40, 0), 0.7, '#8fd0ff', 30)):
        s = link('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = power * k; s.data.angle = math.radians(soft); s.data.color = srgb(col)[:3]; s.rotation_euler = [math.radians(q) for q in rot]
def cell(): camera(CELL); light()
def tube(r, depth, at, m, axis='y', verts=48, r2=None, parent=None):
    o = cyl(r, depth, at, m, verts, parent, r2) if r2 is not None else cyl(r, depth, at, m, verts, parent); o.rotation_euler = {'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0), 'z': (0, 0, 0)}[axis]; return o
def ring(R, r, at, m, axis='y', parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=at, rotation={'y': (math.pi / 2, 0, 0), 'x': (0, math.pi / 2, 0), 'z': (0, 0, 0)}[axis], major_segments=72, minor_segments=18); return own(smooth(), m, parent)
def star(R, at, m, depth=0.3, parent=None):
    vs = [((R if i % 2 == 0 else R * 0.45) * math.sin(i * math.pi / 5), (R if i % 2 == 0 else R * 0.45) * math.cos(i * math.pi / 5)) for i in range(10)]
    me = bpy.data.meshes.new('s'); me.from_pydata([(x, -depth / 2, z) for x, z in vs] + [(x, depth / 2, z) for x, z in vs], [], [list(range(10))[::-1], list(range(10, 20))] + [[i, (i + 1) % 10, 10 + (i + 1) % 10, 10 + i] for i in range(10)])
    o = link('star', me); o.location = at; me.materials.append(m); o.parent = parent; return o

RED, GOLD, NAVY, CREAM = '#d81f3c', '#ffc23d', '#1d2b6b', '#fff3dc'

# ---- the props ----
def tip(e, deg):   # leaned toward the audience, so the top shows
    q = link('tip'); q.parent = e; q.rotation_euler = (math.radians(deg), 0, 0); return q
def do_tramp(e=None):
    if not e: cell()
    e = tip(e, 24)
    b, g, s = mat('bed', '#2747d8', 0.35, 0.5), mat('rim', GOLD, 0.25, 0.6), mat('leg', '#c9d2e4', 0.25, 0.4)
    o = tube(5.0, 0.5, (0, 0, 0.0), b, 'z', parent=e); o.scale = (1, 0.42, 1); r = ring(5.2, 0.55, (0, 0, 0), g, 'z', e); r.scale = (1, 0.42, 1)
    for x in (-4.6, -1.6, 1.6, 4.6): tube(0.24, 2.4, (x, -0.9, -1.2), s, 'z', parent=e); ball(0.36, (x, -0.9, -2.3), g, parent=e)
    for i in range(9): x = -4.4 + i * 1.1; tube(0.1, 1.0, (x, -2.35 * math.sqrt(max(0, 1 - (x / 5.4) ** 2)), 0.1), mat('sp%d' % i, '#ffffff', 0.3), 'z', parent=e)
def do_pies(e=None):
    if not e: cell()
    w, c, p, cr = mat('frame', '#8a4a25', 0.5, 0.3), mat('cream', '#fffaf0', 0.55), mat('crust', '#e0a050', 0.6), mat('cherry', RED, 0.15, 1)
    box((0, 0.7, 0), (3.6, 0.8, 12.2), w, 0.25, 0, e)
    for r in range(5):
        for s in (-1, 1):
            z = -4.7 + r * 2.35 + (0.35 if s > 0 else -0.1); x = s * 0.95
            tube(1.12, 0.6, (x, -0.1, z), p, 'y', parent=e, r2=0.95); ball(0.92, (x, -0.45, z), c, (1, 0.55, 1), e)
            for i in range(7): t = i * 0.8976; ball(0.27, (x + 0.72 * math.cos(t), -0.7, z + 0.72 * math.sin(t)), c, parent=e)
            ball(0.27, (x, -1.05, z), cr, parent=e)
def do_fan(e=None):
    if not e: cell()
    e = tip(e, 30)
    s, b, g = mat('steel', '#e6ebf5', 0.2, 0.6), mat('blade', '#22c1e8', 0.3, 0.6), mat('case', NAVY, 0.35, 0.5)
    box((0, 0, -1.7), (7.6, 3.2, 1.6), g, 0.4, 0, e); star(0.6, (0, -1.75, -1.7), mat('st', GOLD, 0.25, 0.6), parent=e)
    r = ring(3.7, 0.32, (0, 0, 0.9), s, 'z', e); r.scale = (1, 0.42, 1); r = ring(3.7, 0.32, (0, 0, -0.6), s, 'z', e); r.scale = (1, 0.42, 1)
    for i in range(12): t = i * math.pi / 6; tube(0.12, 1.5, (3.7 * math.cos(t), 1.55 * math.sin(t), 0.15), s, 'z', 12, parent=e)
    for i in range(5): t = 0.3 + i * 1.2566; o = ball(1.0, (1.75 * math.cos(t), 0.72 * math.sin(t), 0.55), b, (1.75, 0.5, 0.16), e); o.rotation_euler = (0.35, 0, t)
    ball(0.6, (0, -0.1, 0.8), mat('hub', GOLD, 0.25, 0.6), parent=e)
def do_drum(e=None):
    if not e: cell()
    r, w, g = mat('shell', RED, 0.3, 0.7), mat('skin', CREAM, 0.6), mat('hoop', GOLD, 0.22, 0.7)
    tube(3.35, 2.6, (0, 0, 0), r, parent=e); tube(3.05, 2.75, (0, 0, 0), w, parent=e); ring(3.3, 0.32, (0, -1.3, 0), g, parent=e); star(1.9, (0, -1.45, 0), mat('ds', '#2747d8', 0.35, 0.6), 0.25, e)
    for i in range(10): t = i * 0.6283; ball(0.24, (3.3 * math.cos(t), -1.62, 3.3 * math.sin(t)), mat('lug%d' % i, '#ffffff', 0.2, 0.5), parent=e)
def do_hoop(e=None):
    if not e: cell()
    g = mat('hp', GOLD, 0.22, 0.7); o = link('hh'); o.parent = e; o.rotation_euler = (0, 0, math.radians(62)); r = ring(4.6, 0.3, (0, 0, 0), g, parent=o); rnd = random.Random(4)
    for i in range(46):
        t = i * 0.1366; q = 4.75; h = 0.9 + rnd.random() * 0.9; f = cyl(0.42, h, (q * math.cos(t), (rnd.random() - 0.5) * 0.5, q * math.sin(t) + h * 0.32), glow('f%d' % i, ['#ff5a14', '#ff8a1f', '#ffc53d'][i % 3], 1.5), 10, o, 0.0)
        f.rotation_euler = (0, (rnd.random() - 0.5) * 0.5 + 0.35 * math.cos(t), 0)
def do_magnet(e=None):
    if not e: cell()
    r, s = mat('mr', RED, 0.25, 0.8), mat('ms', '#eef2fa', 0.18, 0.7); import bmesh
    o = link('mg'); o.parent = e; o.rotation_euler = (0, math.radians(20), 0); N = 22
    for i in range(N + 1): t = math.pi * i / N; b = box((2.2 * math.cos(t), 0, 2.2 * math.sin(t) + 0.4), (0.62, 1.7, 1.7), r, 0.12, 0, o); b.rotation_euler = (0, -t + math.pi / 2, 0)
    for x in (-2.2, 2.2): box((x, 0, -0.5), (1.7, 1.7, 1.9), r, 0.12, 0, o); box((x, 0, -2.2), (1.74, 1.74, 1.6), s, 0.12, 0, o)
def do_back(e=None):
    if not e: cell()
    b, g, k = mat('bb', '#5a2fc9', 0.28, 0.8), mat('bg', GOLD, 0.22, 0.7), mat('bk', '#0d0a1c', 0.8)
    ball(3.1, (0, 0.6, 0), b, parent=e); tube(2.75, 2.2, (0, -1.6, 0), b, parent=e, r2=2.55); ring(2.65, 0.42, (0, -2.7, 0), g, parent=e); tube(2.35, 0.3, (0, -2.72, 0), k, parent=e)
    m = glow('ar', '#ffe14d', 1.2)
    for i in range(20): t = 0.6 + i * 0.24; box((1.35 * math.cos(t), -3.0, 1.35 * math.sin(t)), (0.42, 0.2, 0.42), m, 0.05, 0, e).rotation_euler = (0, -t, 0)
    t = 0.45; a = cyl(0.95, 1.2, (1.42 * math.cos(t), -3.0, 1.42 * math.sin(t) - 0.1), m, 3, e, 0.0); a.rotation_euler = (0, math.pi - 0.35, 0); a.scale = (1, 0.2, 1)

# ---- cannon, cushion, smoke ----
def do_barrel(e=None):
    if not e: cell()
    b, g, k = mat('cb', '#23307c', 0.25, 0.9), mat('cg', GOLD, 0.2, 0.8), mat('ck', '#0b0d1e', 0.8)
    tube(2.5, 8.6, (1.0, 0, 0), b, 'x', r2=2.75, parent=e); ball(2.5, (-3.2, 0, 0), b, (0.75, 1, 1), e)
    for x in (-2.8, 1.0, 5.0): ring(2.62 + (x + 2.8) * 0.03, 0.3, (x, 0, 0), g, 'x', e)
    ball(0.55, (-5.2, 0, 0), g, parent=e); star(1.35, (-0.9, -2.72, 0), g, 0.2, e)
def do_base(e=None):
    if not e: cell()
    w, g, d = mat('wh', RED, 0.3, 0.7), mat('wg', GOLD, 0.2, 0.8), mat('wd', '#7a3d1c', 0.5, 0.3)
    box((-0.8, 0.4, -2.6), (7.4, 1.6, 1.3), d, 0.25, 0, e); ring(2.6, 0.42, (0, -2.6, -2.8), w, parent=e)
    for i in range(8): t = i * math.pi / 4; o = tube(0.2, 2.5, (1.25 * math.cos(t), -2.6, -2.8 + 1.25 * math.sin(t)), w, 'z', 12, parent=e); o.rotation_euler = (0, math.pi / 2 - t, 0)
    tube(0.7, 0.9, (0, -2.7, -2.8), g, parent=e)
def pad(cols, e=None):
    if not e: camera(26); light()
    m = [mat('p%d' % i, c, 0.45, 0.5) for i, c in enumerate(cols)]; N = 26
    for i in range(N):   # puffy ribs, coloured by how far from the middle they are: .25 and .62 of the half width
        x = -12.5 + i; q = abs(x) / 13; c = 0 if q < 0.25 else 1 if q < 0.62 else 2; ball(1.0, (x, 0, 0.0), m[c], (0.66, 1.3, 1.62), e)
    box((0, 0.4, -1.35), (25.4, 2.4, 0.9), mat('pb', '#1b1740', 0.5, 0.3), 0.3, 0, e)
    for x in (-12.3, 12.3): ball(0.5, (x, -1.0, -1.35), mat('pg%d' % x, GOLD, 0.2, 0.8), parent=e)
def do_pad(e=None): pad(['#ff2f4e', '#ffffff', '#2f7bff'], e)
def do_gold(e=None): pad(['#ff2f4e', '#fff0b8', '#ffb01f'], e)
def do_puff():
    camera(4.4); light(); rnd = random.Random(3); a, b = mat('u1', '#ffffff', 0.7), mat('u2', '#efe4f5', 0.7)
    for i in range(64): t, q = rnd.random() * 6.283, rnd.random() ** 0.7 * 1.6; ball((0.6 - q * 0.24) * (0.6 + rnd.random() * 0.7), (q * math.cos(t), rnd.random() * 0.6, q * math.sin(t)), a if i % 3 else b, parent=None)
    for i in range(22): t, q = i * 0.2856, 1.72 + rnd.random() * 0.3; ball(0.05 + rnd.random() * 0.07, (q * math.cos(t), 0, q * math.sin(t)), a)

# ---- the stunt suit ----
def person(pose, mask=False, color='#f4f4f4', at=(0, 0, 0), k=1.0, turn=0.0):
    """A stunt suit with a cape, seen from the front. Returns where the head's middle goes. mask: only the coloured parts, white."""
    def M(name, col, tint=False, coat=0.4):
        if not mask: return mat(name + color, color if tint else col, 0.35, coat)
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial')
        e = nt.nodes.new('ShaderNodeEmission' if tint else 'ShaderNodeHoldout'); nt.links.new(e.outputs[0], out.inputs[0]); return m
    suit, white, gold, boot = M('suit', '', True), M('wh', '#ffffff'), M('go', GOLD), M('bo', '#2a2f4a')
    root = link('root'); root.location = at; root.scale = (k,) * 3; root.rotation_euler = (0, turn, 0)
    tor = link('tor'); tor.parent = root
    # Upright: head at the top. fly lies along x with the head to the right.
    lean, off = {'fly': (math.pi / 2, (0.7, 0, 0)), 'tumble': (0, (0, 0, -0.5)), 'cheer': (0, (0, 0, -0.35)), 'flop': (math.pi / 2, (0.3, 0, -1.5))}[pose]
    tor.rotation_euler = (0, lean, 0); tor.location = off
    for r, z in ((0.92, -0.9), (0.98, -0.3), (0.88, 0.3)): ball(r, (0, 0, z), suit, (1, 0.85, 0.8), tor)
    ring(0.86, 0.17, (0, 0, -0.95), gold, 'z', tor); star(0.52, (0, -0.95, -0.15), white, 0.2, tor)
    arms = {'fly': (168, 60), 'tumble': (112, 112), 'cheer': (150, 150), 'flop': (140, 60)}[pose]; legs = {'fly': (6, -14), 'tumble': (48, 48), 'cheer': (14, 14), 'flop': (22, 10)}[pose]
    for s, up in ((-1, arms[0]), (1, arms[1])):
        p = link('p'); p.parent = tor; p.location = (0.72 * s, -0.05, 0.35); p.rotation_euler = (0, -math.radians(up) * s, 0)
        for j in range(4): ball(0.33, (0, 0, -0.2 - j * 0.32), suit, parent=p)
        ring(0.32, 0.12, (0, 0, -1.3), white, 'z', p); ball(0.38, (0, 0, -1.6), white, parent=p)
    for s, up in ((-1, legs[0]), (1, legs[1])):
        p = link('l'); p.parent = tor; p.location = (0.42 * s, 0, -1.3); p.rotation_euler = (0, -math.radians(up) * s, 0)
        for j in range(3): ball(0.38, (0, 0, -0.1 - j * 0.3), suit, parent=p)
        ball(0.44, (0.06 * s, -0.1, -1.05), boot, (1, 1.2, 1), p)
    # the cape: a wavy sheet behind, streaming out below
    n = 9; R = {'fly': 3.4, 'tumble': 2.5, 'cheer': 2.6, 'flop': 2.4}[pose]; vs = []
    for i in range(n + 1):
        for j in range(7): q = i / n; w = 0.8 + q * 1.0; vs.append(((j / 6 - 0.5) * 2 * w + 0.28 * math.sin(q * 5) * (1 if pose == 'fly' else 0.4), 0.75 + 0.22 * math.sin(j * 1.7 + q * 4), 0.75 - q * R))
    me = bpy.data.meshes.new('cape'); me.from_pydata(vs, [], [[i * 7 + j, i * 7 + j + 1, i * 7 + j + 8, i * 7 + j + 7] for i in range(n) for j in range(6)]); c = link('cape', me); c.parent = tor; me.materials.append(M('cape', '#fff', True, 0.1)); [setattr(f, 'use_smooth', True) for f in me.polygons]
    ring(0.62, 0.2, (0, 0, 0.95), gold, 'z', tor)
    hd = link('hd'); hd.parent = tor; hd.location = (0, -0.4, 2.15); bpy.context.view_layer.update(); return hd
def bodies(out, samples):
    heads = {}
    for n in POSES:
        for mk in (False, True):
            P.reset(BPX, BPX); camera(BODY); light(); p = person(n, mk).matrix_world.translation; heads[n] = [round(p.x, 2), round(p.z, 2)]
            P.render(os.path.join(out, f'{n}{"-m" if mk else ""}.png'), 4 if mk else samples)
    json.dump(heads, open(os.path.join(out, 'heads.json'), 'w'))

# ---- the theatre ----
def folds(x0, x1, z0, z1, y, m, wave=1.5, deep=0.9, sweep=0.0):
    """A hanging curtain. sweep: how far its foot is drawn back toward x0."""
    nx, nz = max(24, int(abs(x1 - x0) * 5)), 24; vs = []
    for i in range(nz + 1):
        for j in range(nx + 1): u, v = j / nx, i / nz; q = math.sin(min(1, (1 - v) * 1.25) * math.pi / 2); x = x0 + (x1 - x0) * u * (1 - sweep * q); vs.append((x, y - deep * math.sin(u * abs(x1 - x0) / wave * 2 * math.pi) * (0.6 + 0.4 * (1 - v)), z0 + (z1 - z0) * v))
    me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], [[i * (nx + 1) + j, i * (nx + 1) + j + 1, (i + 1) * (nx + 1) + j + 1, (i + 1) * (nx + 1) + j] for i in range(nz) for j in range(nx)]); o = link('c', me); me.materials.append(m); [setattr(f, 'use_smooth', True) for f in me.polygons]; return o
def theatre(w=100, h=56, lamps=True):
    back, side, boards = mat('back', '#1d1650', 0.8), mat('side', '#a8122f', 0.6, 0.15), [mat('b%d' % i, c, 0.45, 0.5) for i, c in enumerate(('#b8602a', '#a45222', '#c86c32'))]
    folds(0, w, 4, h + 4, 14, back, 3.4, 0.8); rnd = random.Random(8)
    for i in range(70): x, z = rnd.random() * w, 9 + rnd.random() * (h - 11); star(0.16 + rnd.random() ** 3 * 0.55, (x, 12.4, z), glow('s%d' % i, '#ffe9b0' if i % 3 else '#a9c4ff', 0.75), 0.1)
    folds(-3, 17, 4, h + 4, 7, side, 2.3, 0.8, 0.42); folds(w + 3, w - 17, 4, h + 4, 7, side, 2.3, 0.8, 0.42)
    for i in range(9): x0 = i * w / 9; o = folds(x0, x0 + w / 9, h - 5.2 + 0.0, h + 4, 5, side, 1.6, 0.6)
    g = mat('trim', GOLD, 0.25, 0.7); [ball(0.42, (i * 0.95 + 0.4, 4.3, h - 5.5 - 0.55 * abs(math.sin(i * 0.95 / (w / 9) * math.pi))), g) for i in range(int(w / 0.95))]
    for i in range(18): box((w / 18 * (i + 0.5), 4, 2.35), (w / 18 - 0.12, 26, 5.2), boards[(i * 5) % 3], 0.12)
    box((w / 2, -9.6, 0.9), (w + 2, 1.2, 2.4), mat('edge', '#2a1238', 0.4, 0.5), 0.2)
    if lamps:
        for i in range(17): x = 3 + i * (w - 6) / 16; ball(0.62, (x, -10.6, 1.6), glow('l%d' % i, '#ffe6a0', 2.6)); tube(0.85, 0.5, (x, -10.3, 1.0), g, 'z')
def do_stage():
    camera(100, 50, 28); light(0.62); theatre()
    for x, col in ((22, '#ffcf8a'), (50, '#fff1d0'), (78, '#b9a2ff')):   # pools of light on the back curtain
        s = link('sp', bpy.data.lights.new('sp', 'SPOT')); s.data.energy = 60000; s.data.spot_size = math.radians(34); s.data.spot_blend = 0.6; s.data.color = srgb(col)[:3]; s.location = (x, -34, 62); d = (50 - (50 - x) * 0.9 - x, 47, -36); s.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(-d[0], d[1]))

def do_box():
    camera(36, 51.5, 17.2); light(0.95); theatre(100, 46)
    def group(f, x, z, k, y=0, turn=0.0): e = link('g'); e.location = (x, y, z); e.scale = (k,) * 3; e.rotation_euler = (0, turn, 0); f(e)
    group(do_base, 35.5, 8.6, 0.95, -4); group(do_barrel, 35.5, 8.6, 0.95, -4, math.radians(-42)); group(do_pad, 57, 5.6, 0.62, -3); group(do_hoop, 56.5, 17.5, 0.8, -2)
    def hero(pose, x, z, k, col, face, turn): h = person(pose, False, col, (x, -8, z), k, turn).matrix_world.translation; head(h.x, h.z, 1.62 * k, face)
    hero('fly', 48, 17.2, 1.55, '#ff4d5e', '#ff9b3d', math.radians(-24)); hero('tumble', 62.5, 12.6, 1.3, '#2f8cff', '#7be36b', math.radians(28))
    m = mat('smk', '#ffffff', 0.8); rnd = random.Random(2)
    for i in range(16): ball(0.5 + rnd.random() * 0.9, (39.6 + rnd.random() * 2.6, -5, 12.2 + rnd.random() * 2.6), m)
def head(x, z, r, col):
    y = -14; ball(r, (x, y, z), mat('hd' + col, col, 0.35, 0.6)); w, k = mat('ew', '#ffffff', 0.2, 0.8), mat('ek', '#14183a', 0.15, 1)
    for s in (-1, 1): ball(r * 0.33, (x + s * r * 0.4, y - r * 0.82, z + r * 0.2), w); ball(r * 0.17, (x + s * r * 0.36, y - r * 1.12, z + r * 0.2), k)
    ball(r * 0.27, (x, y - r * 0.95, z - r * 0.32), k, (1, 0.6, 0.95))

if __name__ == '__main__': main()
