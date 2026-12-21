# Bridge Out art (21 Dec): Blender stills the game draws behind and under its own moving pieces.
#   bg-valley, bg-canyon, bg-gorge       the view behind the gap
#   bank-*, pier-*                       the left bank (mirrored for the right one) and a rock standing in the gap
#   post                                 a steel tower that cables hang from
#   truck-icecream|delivery|fire|mixer   the four trucks from the side, without wheels; wheel: one wheel
#   road, wood, steel                    one bar each, stretched along a piece
#   boxart                               the scene on the game's box
# Stills only, no video, so the onn draws them for free. Run: python3 tools/clips/bridge.py --what all --out /tmp/brart
# (pip install bpy), then python3 tools/clips/bridge.py --webp /tmp/brart art/bridge
import argparse, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

SCENES = ('valley', 'canyon', 'gorge')
SIZES = {'bg': (1280, 720), 'bank': (420, 900), 'pier': (320, 900), 'post': (160, 900), 'truck': (640, 440), 'wheel': (160, 160), 'bar': (768, 64), 'boxart': (1200, 1200)}
ALL = ['bg-' + s for s in SCENES] + ['bank-' + s for s in SCENES] + ['pier-' + s for s in SCENES] + ['post', 'wheel', 'road', 'wood', 'steel'] + ['truck-' + t for t in ('icecream', 'delivery', 'fire', 'mixer')]
ROCK = {'valley': ('#8a8f78', '#5f6a4e'), 'canyon': ('#c8683f', '#8e3f28'), 'gorge': ('#6f7c98', '#414c66')}
TOP = {'valley': '#5fa344', 'canyon': '#d99a5a', 'gorge': '#eef4fb'}

def webp(src, dst):
    from PIL import Image
    os.makedirs(dst, exist_ok=True)
    for n in ALL:
        p = os.path.join(src, n + '.png')
        if os.path.exists(p): Image.open(p).save(os.path.join(dst, n + '.webp'), 'WEBP', quality=84, method=6)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/brart'); ap.add_argument('--samples', type=int, default=48); ap.add_argument('--webp', nargs=2)
    a = ap.parse_args()
    if a.webp: return webp(*a.webp)
    import medals as M, bpy
    M.bpy = bpy; globals().update(M=M, bpy=bpy); os.makedirs(a.out, exist_ok=True)
    for n in (ALL if a.what == 'all' else a.what.split(',')):
        k, _, v = n.partition('-'); fn = globals()[{'road': 'bar', 'wood': 'bar', 'steel': 'bar'}.get(k, k)]
        M.reset(SIZES['bar' if fn is bar else k]); random.seed(7); fn(v or n)
        sc = bpy.context.scene; sc.render.film_transparent = k not in ('bg', 'boxart'); sc.cycles.samples = a.samples; sc.cycles.use_denoising = True
        sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = os.path.join(a.out, n + '.png'); bpy.ops.render.render(write_still=True); print('done', n, flush=True)

def sun(e=3.0, rot=(48, 0, 28), col=(1, 0.95, 0.86)):
    l = M.link('sun', bpy.data.lights.new('sun', 'SUN')); l.data.energy = e; l.data.angle = 0.05; l.data.color = col; l.rotation_euler = [math.radians(r) for r in rot]
def side(w, h, z=0.0, x=0.0):   # a flat side view, w by h units
    M.cam((x, -30, z), (90, 0, 0), ortho=max(w, h))
def bev(o, w=0.05, seg=3):
    m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'
    for p in o.data.polygons: p.use_smooth = True
    return o
def box(loc, size, m, w=0.05, rot=None):
    o = M.box('b', loc, size, m); bpy.context.view_layer.objects.active = o; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if rot: o.rotation_euler = [math.radians(r) for r in rot]
    return bev(o, w) if w else o
def cyl(loc, r, d, m, axis='y', v=48, w=0.03, r2=None):
    rot = {'y': (math.pi / 2, 0, 0), 'x': (0, math.pi / 2, 0), 'z': (0, 0, 0)}[axis]
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d, location=loc, rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=d, location=loc, rotation=rot)
    o = bpy.context.object; o.data.materials.append(m); return bev(o, w) if w else o
def ball(loc, s, m, sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=loc); o = bpy.context.object; o.scale = s; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
    return o
def rockmat(sc, bands=True):
    a, b = ROCK[sc]; m = M.mat('rock', a, 0.95); nt = m.node_tree; n = nt.nodes; bs = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.5, 0.5, 2.6 if bands else 0.8)
    ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.6; ns.inputs['Detail'].default_value = 8
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = 0.36; r.color_ramp.elements[0].color = M.srgb(b); r.color_ramp.elements[1].position = 0.62; r.color_ramp.elements[1].color = M.srgb(a)
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.7; bp.inputs['Distance'].default_value = 0.15
    nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], ns.inputs[0]); nt.links.new(ns.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], bs.inputs['Base Color']); nt.links.new(ns.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], bs.inputs['Normal'])
    return m
def craggy(o, amt, scale=0.7, cuts=5, keep=None):
    bpy.context.view_layer.objects.active = o; s = o.modifiers.new('s', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = s.render_levels = cuts
    t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = scale; t.noise_depth = 3
    d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = amt; d.mid_level = 0.5; d.texture_coords = 'GLOBAL'
    return o

def bank(sc):   # 2.33 x 5 squares: the road's edge is the right side of the picture, the road 10% down from the top
    M.sky('#bcd3ea', '#8fa0b0', 0.7); sun(3.2, (52, 0, -40)); side(2.6, 5.571, 0)
    top = 5.571 / 2 - 0.5571; rk = rockmat(sc)
    craggy(box((-0.35, 0.6, top - 3.4), (3.15, 2.4, 6.6), rk, 0), 0.28)
    g = M.mat('top', TOP[sc], 0.95); box((-0.33, 0.55, top + 0.0), (3.2, 2.7, 0.2), g, 0.08)
    rnd = random.Random(3)
    if sc == 'valley':
        for _ in range(120): ball((rnd.uniform(-1.4, 1.2), rnd.uniform(-0.75, -0.6), top + rnd.uniform(-0.18, -0.02)), (0.05, 0.05, rnd.uniform(0.05, 0.16)), g, 1)
    if sc == 'gorge':
        for _ in range(26): cyl((rnd.uniform(-1.3, 1.15), -0.82, top - 0.16), 0.045, rnd.uniform(0.15, 0.5), M.mat('ice', '#d8ecff', 0.2), 'z', 8, 0, 0.0).rotation_euler = (math.pi, 0, 0)
    if sc == 'canyon':
        for _ in range(9): ball((rnd.uniform(-1.3, 1.1), -0.75, top + 0.03), (rnd.uniform(0.05, 0.13),) * 3, rk, 1)

def pier(sc):   # 1.96 x 5.5: the top of the rock is the top of the picture
    M.sky('#bcd3ea', '#8fa0b0', 0.7); sun(3.2, (52, 0, -40)); side(1.96, 5.5, 0); rk = rockmat(sc)
    for i, (r, z, h) in enumerate([(0.36, 2.2, 0.9), (0.45, 1.3, 1.3), (0.55, 0.2, 1.4), (0.66, -1.2, 1.7), (0.8, -2.5, 1.6)]):
        craggy(cyl((0.03 * (-1) ** i, 0, z), r + 0.03, h, rk, 'z', 14, 0), 0.16, 0.45, 3)
    cyl((0, 0, 2.62), 0.34, 0.14, M.mat('cap', TOP[sc], 0.95), 'z', 20, 0.04)

def post(_):   # a lattice tower, 1 x 5.6
    M.sky('#dfe8f2', '#8a95a5', 0.8); sun(3); side(1, 5.625); st = M.mat('st', '#e0a92e', 0.4); dk = M.mat('dk', '#7d8796', 0.35)
    for x in (-0.25, 0.25): box((x, 0, -0.1), (0.13, 0.13, 5.5), st, 0.02)
    for i in range(9):
        z = -2.55 + i * 0.6; box((0, 0.02, z), (0.5, 0.08, 0.08), dk, 0.01)
        for s in (-1, 1): box((0, 0.05, z + 0.3), (0.76, 0.05, 0.055), dk, 0, (0, s * 50, 0))
    box((0, 0, 2.66), (0.8, 0.3, 0.2), st, 0.04)

def bar(k):   # 12 x 1
    M.sky('#e8eef5', '#9aa4b0', 0.9); sun(3, (35, 0, 20)); side(12, 1)
    if k == 'wood':
        m = M.mat('w', '#c98a4b', 0.7); nt = m.node_tree; n = nt.nodes; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.35, 3, 9); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Detail'].default_value = 6; r = n.new('ShaderNodeValToRGB')
        r.color_ramp.elements[0].position = 0.35; r.color_ramp.elements[0].color = M.srgb('#8f5626'); r.color_ramp.elements[1].position = 0.65; r.color_ramp.elements[1].color = M.srgb('#d99c5c')
        nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], ns.inputs[0]); nt.links.new(ns.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], n['Principled BSDF'].inputs['Base Color'])
        box((0, 0, 0), (12.4, 0.6, 0.9), m, 0.08)
    if k == 'steel':
        m = M.mat('s', '#3f78b8', 0.35); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.4; lt = M.mat('l', '#6ba3df', 0.35)
        box((0, 0.2, 0), (12.4, 0.2, 0.8), m, 0)
        for z in (-0.38, 0.38): box((0, 0, z), (12.4, 0.7, 0.18), lt, 0.02)
        for i in range(12): cyl((-5.5 + i, -0.0, 0), 0.09, 0.2, lt, 'y', 16)
    if k == 'road':
        box((0, 0, 0.22), (12.4, 0.8, 0.46), M.mat('t', '#3a3e49', 0.9), 0.03); box((0, 0.05, -0.2), (12.4, 0.7, 0.45), M.mat('c', '#a7adb8', 0.8), 0.03)
        for i in range(12): box((-5.5 + i, -0.35, 0.22), (0.5, 0.2, 0.12), M.mat('y', '#ffd23c', 0.6), 0)

def wheel(_):
    M.sky('#e8eef5', '#9aa4b0', 0.9); sun(3); side(2.04, 2.04)
    cyl((0, 0, 0), 1.0, 0.6, M.mat('ty', '#17181d', 0.85), 'y', 64, 0.08); cyl((0, -0.12, 0), 0.6, 0.6, M.mat('rim', '#cfd6e0', 0.3), 'y', 48, 0.05); cyl((0, -0.2, 0), 0.2, 0.6, M.mat('hub', '#7d8796', 0.3), 'y', 24)
    for i in range(6): a = i * math.pi / 3; cyl((0.4 * math.cos(a), -0.2, 0.4 * math.sin(a)), 0.07, 0.6, M.mat('nut', '#3c424d', 0.4), 'y', 12, 0)

def truck(k):   # 8 x 5.5, facing right; the axles are at x -2.05 and 2.05, just under the picture
    M.sky('#e6eef8', '#8d99a8', 0.8); sun(3.2, (45, 0, 25)); side(8, 5.5); G = -2.75
    dark = M.mat('dark', '#23262e', 0.6); glass = M.mat('glass', '#8fd0f0', 0.12, 0.25, '#bfe6ff'); chrome = M.mat('ch', '#d5dbe4', 0.25); lamp = M.mat('lamp', '#fff3c4', 0.3, 3, '#ffe9a0'); red = M.mat('red', '#e0342a', 0.35); white = M.mat('white', '#f7f7f2', 0.4)
    box((0, 0.2, G + 0.55), (7.3, 2, 0.4), dark, 0.06)
    def arch(x): cyl((x, -1.02, G + 0.25), 1.0, 0.3, dark, 'y', 48, 0.04)
    def cab(m, x=2.55, w=2.1, h=2.5):
        o = box((x, 0, G + 0.6 + h / 2), (w, 2.2, h), m, 0.25); box((x + 0.18, -1.08, G + 0.6 + h * 0.68), (w * 0.62, 0.12, h * 0.4), glass, 0.08); box((x + w / 2 - 0.02, 0, G + 0.6 + h * 0.68), (0.1, 1.7, h * 0.4), glass, 0.04)
        box((x + w / 2 + 0.03, -0.75, G + 1.05), (0.16, 0.4, 0.32), lamp, 0.05); box((x + w / 2, 0, G + 0.62), (0.4, 2.3, 0.3), chrome, 0.08); box((x - 0.45, -1.13, G + 1.75), (0.35, 0.08, 0.09), chrome, 0.02); return o
    if k == 'icecream':
        pink, mint = M.mat('pink', '#ff9fbd', 0.4), M.mat('mint', '#9fe8d0', 0.4)
        box((-0.95, 0, G + 2.35), (5.2, 2.2, 3.3), white, 0.3); box((-0.95, -0.03, G + 1.25), (5.22, 2.22, 0.9), pink, 0.12); cab(white, 2.55, 2.1, 2.4); box((2.55, -0.02, G + 1.05), (2.12, 2.22, 0.5), pink, 0.1)
        box((-0.9, -1.1, G + 2.75), (2.5, 0.12, 1.1), glass, 0.05); box((-0.9, -1.35, G + 2.1), (2.8, 0.6, 0.12), chrome, 0.03)
        for i in range(8): box((-2.15 + i * 0.36, -1.35, G + 3.42), (0.36, 0.75, 0.1), pink if i % 2 else white, 0.02, (28, 0, 0))
        cyl((-0.9, 0, G + 4.35), 0.1, 0.9, M.mat('cone', '#d9984f', 0.7), 'z', 32, 0, 0.42); ball((-0.9, 0, G + 4.95), (0.5, 0.5, 0.42), pink); ball((-0.9, 0, G + 5.25), (0.32, 0.32, 0.26), white)
    if k == 'delivery':
        br, lt = M.mat('br', '#2f8f83', 0.45), M.mat('lt', '#f2b84b', 0.5); box((-1.05, 0, G + 2.6), (5.0, 2.3, 3.7), M.mat('w', '#efe6d2', 0.5), 0.14); box((-1.05, -0.02, G + 1.45), (5.02, 2.32, 0.3), lt, 0.02); cab(br, 2.6, 2.0, 2.7)
        card = M.mat('card', '#c08a52', 0.8); box((-1.3, -1.14, G + 2.75), (1.3, 0.1, 1.2), card, 0.03); box((-1.3, -1.2, G + 2.75), (0.2, 0.05, 1.2), lt, 0); box((0.1, -1.14, G + 2.5), (0.8, 0.1, 0.7), card, 0.03); box((0.1, -1.2, G + 2.5), (0.8, 0.05, 0.13), lt, 0)
    if k == 'fire':
        ye = M.mat('ye', '#ffd23c', 0.4); box((-1.05, 0, G + 2.0), (5.0, 2.2, 2.4), red, 0.15); cab(red, 2.55, 2.1, 2.6); box((-0.0, -0.03, G + 1.15), (7.2, 2.22, 0.22), white, 0.02)
        for x in (-2.7, -1.4, -0.1): box((x, -1.12, G + 2.15), (1.05, 0.08, 1.1), chrome, 0.05); [box((x, -1.17, G + 1.85 + j * 0.2), (0.95, 0.04, 0.05), dark, 0) for j in range(4)]
        for z in (3.6, 4.0): box((-0.9, -0.5, G + z), (5.6, 0.12, 0.1), chrome, 0.02)
        for i in range(12): box((-3.5 + i * 0.47, -0.5, G + 3.8), (0.09, 0.1, 0.4), chrome, 0)
        box((2.6, 0, G + 3.35), (0.9, 1.4, 0.3), M.mat('blue', '#2f7dff', 0.2, 2.5, '#4a90ff'), 0.1); box((-0.9, 0, G + 3.35), (4.4, 1.8, 0.2), dark, 0.05)
    if k == 'mixer':
        ye, gr = M.mat('ye', '#ffb02e', 0.4), M.mat('gr', '#e8ebef', 0.4); cab(ye, 2.6, 2.0, 2.7); T = math.radians(-14)
        for x, r1, r2, d, m in [(-2.55, 0.75, 1.45, 1.3, ye), (-1.15, 1.45, 1.5, 1.5, gr), (0.35, 1.5, 0.95, 1.5, ye)]:
            o = cyl((x, 0, G + 2.6 - (x + 1.1) * 0.25), r1, d, m, 'x', 56, 0.06, r2); o.rotation_euler = (0, math.pi / 2 + math.radians(14), 0)
        for i in range(5): o = cyl((-2.7 + i * 0.75, 0, G + 2.6 - (-1.6 + i * 0.75) * 0.25), [1.0, 1.42, 1.54, 1.5, 1.2][i], 0.12, dark, 'x', 48, 0.02); o.rotation_euler = (0, math.pi / 2 + math.radians(24), 0)
        box((-3.2, 0, G + 1.55), (0.3, 1.2, 1.8), dark, 0.05); box((0.9, 0, G + 1.35), (0.3, 1.2, 1.4), dark, 0.05); box((-3.6, -0.2, G + 2.6), (0.8, 0.6, 0.12), chrome, 0.03, (0, 35, 0))
    for x in (-2.05, 2.05): arch(x)

def tree(x, y, z, s, m, tr, kind):
    cyl((x, y, z + 0.4 * s), 0.12 * s, 0.9 * s, tr, 'z', 8, 0)
    if kind == 'pine':
        for i in range(3): cyl((x, y, z + (1.0 + i * 0.65) * s), (0.85 - i * 0.2) * s, 1.0 * s, m, 'z', 10, 0, 0.02)
    else:
        for dx, dz, r in [(0, 1.5, 0.8), (-0.5, 1.2, 0.55), (0.5, 1.25, 0.6)]: ball((x + dx * s, y, z + dz * s), (r * s,) * 3, m, 2)
def ridge(y, base, amp, m, seed, width=120, n=90):
    rnd = random.Random(seed); ph = [(rnd.uniform(0, 6.3), rnd.uniform(0.04, 0.35), rnd.uniform(0.3, 1)) for _ in range(6)]
    vs, fs = [], []
    for i in range(n + 1):
        x = -width / 2 + width * i / n; h = base + amp * sum(a * math.sin(f * x + p) for p, f, a in ph) / 3; vs += [(x, y, -12), (x, y + 1.5, h)]
        if i: k = i * 2; fs.append((k - 2, k, k + 1, k - 1))
    me = bpy.data.meshes.new('r'); me.from_pydata(vs, [], fs); o = M.link('ridge', me); me.materials.append(m); return o
def bg(sc):
    rnd = random.Random(5); M.cam((0, -14, 2.4), (88, 0, 0), 28)
    if sc == 'valley':
        M.sky('#4f9fe0', '#dff1f7', 1.0); sun(3.5, (50, 0, 30))
        for y, b, a, c, sd in [(60, 7, 5, '#8fb9c9', 1), (42, 4, 3.5, '#7db184', 2), (26, 1.2, 2.2, '#5e9c4c', 3), (14, -1.2, 1.2, '#4c8a3b', 4)]: ridge(y, b, a, M.mat('h', c, 1), sd)
        g, t = [M.mat('g%d' % i, c, 0.95) for i, c in enumerate(['#3f7f35', '#5a9a3c', '#7fae3e'])], M.mat('tr', '#6b4a30', 0.9)
        for _ in range(70): tree(rnd.uniform(-22, 22), rnd.uniform(12, 20), rnd.uniform(-2.2, -0.6), rnd.uniform(0.7, 1.3), rnd.choice(g), t, 'round')
        for _ in range(9): x, z = rnd.uniform(-32, 32), rnd.uniform(15, 24); [ball((x + k * 1.6, 58, z + rnd.uniform(-0.3, 0.5)), (2.0, 1, rnd.uniform(0.8, 1.4)), M.mat('cl', '#ffffff', 1, 0.5)) for k in range(4)]
    if sc == 'canyon':
        M.sky('#e8743c', '#ffe0a3', 1.0); sun(3.8, (62, 0, 40), (1, 0.8, 0.6)); rk = rockmat('canyon')
        for y, b, a, c, sd in [(64, 5, 2.5, '#d99072', 6), (46, 2, 2, '#c4704e', 7)]: ridge(y, b, a, M.mat('h', c, 1), sd)
        for x, w, h, y in [(-22, 9, 15, 34), (-9, 5, 11, 40), (6, 7, 13, 44), (20, 10, 17, 36), (33, 9, 12, 42), (-35, 10, 12, 40)]:
            craggy(box((x, y, h / 2 - 5), (w, 6, h), rk, 0), 1.6, 2.0, 5); craggy(box((x, y, h * 0.2 - 5), (w * 1.5, 9, h * 0.45), rk, 0), 1.8, 2.0, 5)
        ridge(18, -2.5, 1.0, M.mat('sand', '#b85f3a', 1), 9)
        o = ball((13, 90, 17), (4.2,) * 3, M.mat('sun', '#fff2c4', 1, 6, '#ffe7a0'))
    if sc == 'gorge':
        M.sky('#16264a', '#9db6d8', 0.9); sun(2.2, (55, 0, -35), (0.8, 0.88, 1)); snow = M.mat('snow', '#eef4fb', 0.9)
        for x, y, r, h in [(-28, 62, 15, 26), (-8, 70, 16, 32), (14, 64, 15, 25), (33, 66, 16, 30)]:
            craggy(cyl((x, y, h / 2 - 8), r, h, rockmat('gorge'), 'z', 9, 0, 0.3), 3.0, 4.0, 4); craggy(cyl((x, y - 0.4, h - 8 - h * 0.17), r * 0.38, h * 0.36, snow, 'z', 9, 0, 0.2), 1.6, 2.5, 4)
        ridge(34, 0.6, 2.4, M.mat('h', '#4c6285', 1), 12); ridge(20, -1.8, 1.4, M.mat('h2', '#dbe7f4', 1), 13)
        g, t = [M.mat('g%d' % i, c, 0.95) for i, c in enumerate(['#24483f', '#2f5a4c', '#c9dbe6'])], M.mat('tr', '#4a3a30', 0.9)
        for _ in range(80): tree(rnd.uniform(-24, 24), rnd.uniform(15, 24), rnd.uniform(-2.6, -1.2), rnd.uniform(0.8, 1.6), rnd.choice(g), t, 'pine')

def boxart(_):   # the game's box: an ice cream van tipping off a snapped bridge
    truck('icecream')   # brings its own light and sky: ours replace them
    objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    for o in [o for o in bpy.context.scene.objects if o.type != 'MESH']: bpy.data.objects.remove(o)
    M.sky('#58aef0', '#58aef0', 1.0); sun(3.4, (48, 0, 35)); rk = rockmat('valley'); g = M.mat('top', TOP['valley'], 0.95); road = M.mat('t', '#3a3e49', 0.9); ye = M.mat('y', '#ffd23c', 0.6); wd = M.mat('w', '#c98a4b', 0.7)
    for x in (-2.05, 2.05): objs += [cyl((x, -1.1, -2.7), 0.8, 0.5, M.mat('ty', '#17181d', 0.85), 'y', 48, 0.08), cyl((x, -1.25, -2.7), 0.45, 0.5, M.mat('rim', '#cfd6e0', 0.3), 'y', 32, 0.04)]
    e = M.link('truck', None); 
    for o in objs: o.parent = e
    e.rotation_euler = (0, math.radians(27), 0); e.location = (0.4, 0, 0.1); e.scale = (0.85,) * 3
    for sd in (-1, 1):
        craggy(box((sd * 9.6, 1.5, -8.2), (9, 7, 12), rk, 0), 0.8, 1.2); box((sd * 9.6, 1.5, -2.1), (9.2, 7.4, 0.5), g, 0.15); box((sd * 9.4, 0.2, -1.78), (9.6, 3.4, 0.3), road, 0.05)
        for i in range(4): box((sd * (6 + i * 1.6), 0.2, -1.6), (0.8, 0.22, 0.06), ye, 0)
    box((-3.5, 0.2, -2.35), (3.3, 3.2, 0.28), road, 0.05, (0, 22, 0)); box((3.8, 0.2, -3.1), (2.8, 3.2, 0.28), road, 0.05, (0, -62, 0)); box((0.9, 0.4, -5.6), (2.2, 3.0, 0.28), road, 0.05, (12, 40, 0))
    for x, z, l, a, y in [(-3.3, -4.7, 5.0, -48, -1.2), (-3.3, -4.7, 5.0, -48, 1.6), (3.9, -5.6, 3.2, 62, -1.3), (-0.4, -6.4, 2.6, 15, -1.6), (1.9, -7.3, 2.2, -35, -1.0)]: box((x, y, z), (l, 0.4, 0.45), wd, 0.05, (0, a, 0))
    for i in range(6): cyl((-1.6 + i * 0.9, -2.0, -4.2 - (i % 3) * 0.9), 0.17, 0.2, M.mat('nut', '#d5dbe4', 0.25), 'y', 6, 0.02)
    box((0, 6, -11.5), (60, 60, 0.4), M.mat('wa', '#2f86b0', 0.12), 0)
    for y, b, a, c, sd in [(60, 8, 5, '#8fb9c9', 1), (42, 3, 3.5, '#7db184', 2), (26, -1.5, 2.2, '#5e9c4c', 3)]: ridge(y, b, a, M.mat('h', c, 1), sd)
    import kit
    for t, z, sz, m, r in [('BRIDGE', 7.9, 4.3, M.mat('cream', '#fff4e0', 0.35), 0), ('OUT', 4.5, 4.3, M.mat('red', '#ff4a3d', 0.35), -5)]:
        o = kit.word(t, t, sz, (0, -3.2, z), m, 0.35); o.rotation_euler = (math.radians(90), math.radians(r), 0)
        q = kit.word(t + 'b', t, sz, (0.1, -2.6, z - 0.14), M.mat('navy' + t, '#14204a', 0.6), 0.5); q.data.offset = 0.06; q.rotation_euler = o.rotation_euler; o.visible_shadow = q.visible_shadow = False
    M.cam((0, -30, 1.6), (90, 0, 0), 46)

if __name__ == '__main__': main()
