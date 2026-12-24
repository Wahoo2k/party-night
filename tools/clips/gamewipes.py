# Pictures for the wipes made for one game each (24 Dec; Tom: "perhaps they could have been more customized to each game").
# Loaded after wipes.py. Every picture is a still with a see-through background; css/wipes.css moves it (WIPES in js/tv.js).
#   tools/gamewipes.sh <work dir>         renders all of them and writes art/clips/wipes/<game>-<part>.webp
# Dark and solid, from each game's own set. What covers the screen has a solid plate behind it, so no holes.


def wsize(w, h, world=0.25):
    """A picture w x h px at the usual scale (at() still counts from the middle 1920 x 1080)."""
    sc['size'], sc['clear'] = (w, h), True; sc.camera.data.sensor_width = 36 * w / 1920
    bg = sc.world.node_tree.nodes['Background']; bg.inputs['Color'].default_value = srgb('#2A2A48'); bg.inputs['Strength'].default_value = world


def px(x, y, w, h, d=0.0):
    """Pixel (x, y) of a w x h picture, as a place at depth d."""
    return at(x - (w - 1920) / 2, y - (h - 1080) / 2, d)


def leather(name, a_, b_):
    m = stone_mat(name, a_, b_, 1.1, 0.35); glaze(m, 0.42); return m


# ---- Nice Try: the case file shuts and gets stamped ----

def s_bluff_file():
    W, H = 2120, 1240; wsize(W, H); lt = leather('lt', '#0B2A20', '#1C5341'); br = metal('br', '#D9A03C', 0.46); d = 0.6; k = px_size(1, d)
    c = px(W / 2, H / 2, W, H, d); rbox('cov', (W * k - 0.06, 0.4, H * k - 0.06), c, lt, 0.14, sub=False)
    th = mat('th', '#C9A55A', 0.6); f = d - 0.24
    for y in (120, H - 120):
        for i in range(64):
            cyl('sx%d_%d' % (y, i), 0.022, px_size(17, f), px(140 + i * 29.2, y, W, H, f), th, (0, PI / 2, 0), 0.01, verts=10)
    for x in (120, W - 120):
        for i in range(34):
            cyl('sz%d_%d' % (x, i), 0.022, px_size(17, f), px(x, 142 + i * 29, W, H, f), th, (0, 0, 0), 0.01, verts=10)
    for qx, qy in ((0, 0), (1, 0), (0, 1), (1, 1)):   # brass corners
        s = lambda x, y: (lambda p: (p.x, p.z))(px(W - x if qx else x, H - y if qy else y, W, H, f))
        slab('cn%d%d' % (qx, qy), [s(6, 6), s(210, 6), s(6, 210)], 0.12, br, None, (0, f - 0.04, 0), 0.03)
        ball('cr%d%d' % (qx, qy), 0.07, px(W - 60 if qx else 60, H - 60 if qy else 60, W, H, f - 0.12), br)
    pw, ph = px_size(1180, f), px_size(560, f); lc = px(W / 2, H / 2, W, H, f)   # the label, in a brass frame
    rbox('fr', (pw + 0.34, 0.16, ph + 0.34), lc + Vector((0, 0, 0)), br, 0.05, sub=False); rbox('lb', (pw, 0.1, ph), lc + Vector((0, -0.08, 0)), stone_mat('pp', '#CBBE9E', '#E6DCC2', 1.2, 0.05), 0.01, sub=False)
    ink = mat('ink', '#2A2420', 0.9)
    for t, y, s in (('CASE FILE', 425, 0.46), ('sworn to be true, mostly', 818, 0.3)):
        o = word(t, t, s, px(W / 2, y, W, H, f - 0.14), ink, 0.002, 'special-elite-latin-400-normal'); o.data.bevel_depth = 0
    spot('k', (-3.5, -9, 5.5), (0, 0.4, 0), 2600, '#FFD39A', 74, 0.9); lamp('fl', (7, -5, -4), (100, 0, 55), 3, '#8FB0FF', 160); lamp('top', (0, -5, 7), (35, 0, 0), 6, '#FFE6C4', 140)


def s_bluff_mark():
    """The red ink the stamp leaves, flat."""
    W, H = 1100, 460; wsize(W, H, 1.0); red = stone_mat('rd', '#8E0F18', '#CF2228', 5, 0.0); g = link('g', None); o = word('nt', 'NICE TRY', 1, (0, 0, 0), red, 0.004); o.data.bevel_depth, o.data.space_character = 0, 1.04; fit(o, px_size(860)); o.parent = g
    for q in (-1, 1):
        rbox('v%d' % q, (px_size(20), 0.01, px_size(262)), (q * px_size(485), 0, 0), red, 0.002, g, sub=False); rbox('h%d' % q, (px_size(990), 0.01, px_size(20)), (0, 0, q * px_size(140)), red, 0.002, g, sub=False)
    g.rotation_euler = (0, D(-6), 0); lamp('l', (0, -9, 3), (75, 0, 0), 8, '#FFFFFF', 900)


def s_bluff_stamp():
    """The rubber stamp from above, handle toward you."""
    W, H = 1240, 620; wsize(W, H, 0.3); wd = wood_mat('wd', '#3A0F0C', '#7A2419', 1.4, 0.28); br = metal('br', '#D9A03C', 0.25); g = link('g', None); g.rotation_mode = 'XYZ'
    rbox('b', (px_size(1010), 0.7, px_size(330)), (0, 0, 0), wd, 0.16, g, sub=False); rbox('r', (px_size(1000), 0.16, px_size(320)), (0, 0.4, 0), mat('rub', '#4A0C12', 0.8), 0.03, g, sub=False)
    cyl('n', 0.4, 1.3, (0, -0.9, 0), wd, (PI / 2, 0, 0), 0.08, g); torus('t', 0.46, 0.09, (0, -0.42, 0), br, (PI / 2, 0, 0), g); ball('k', 0.72, (0, -1.9, 0), wd, g); g.rotation_euler = (D(-14), D(-6), 0)
    spot('k', (-3.5, -8, 6), (0, 0, 0), 1500, '#FFD9A8', 60, 0.9); lamp('f', (6, -5, -2), (100, 0, 55), 2, '#8FB0FF', 90)


# ---- Real or Rubbish: a jeweler's wall and a dented bin slide past each other and lock on a slant ----

FW, FX0, FX1 = 1260, 1220, 780   # the slanted edge of the left half: x at the top and at the bottom


def s_fib_real():
    W, H = FW, 1080; wsize(W, H); d = 0.8; q = lambda x, y, e=d: (lambda p: (p.x, p.z))(px(x, y, W, H, e))
    slab('wall', [q(-60, -60), q(FX0 + 22, -60), q(FX1 - 22, 1140), q(-60, 1140)], 0.4, leather('vel', '#0E1838', '#22356E'), None, (0, d, 0), 0)
    vb = mat('btn', '#33498C', 0.6, 0.6)   # buttoned velvet
    for r in range(8):
        for c in range(9):
            x, y = 70 + c * 150 + (r % 2) * 75, 60 + r * 145
            if x < FX0 - (FX0 - FX1) * y / 1080 - 90:
                o = ball('b%d_%d' % (r, c), 0.09, px(x, y, W, H, 0.56), vb); o.scale = (1, 0.5, 1)
    gd = metal('gd', '#E5AC3E', 0.22); a_, b_ = px(FX0 + 8, -70, W, H, 0.45), px(FX1 - 8 - 24, 1150, W, H, 0.45); v = b_ - a_
    o = cyl('rail', 0.17, v.length, (a_ + b_) / 2, gd, (0, 0, 0), 0.02); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
    for i in range(9):
        p = a_.lerp(b_, 0.09 + i * 0.103); ball('st%d' % i, 0.1, p + Vector((-0.02, -0.16, 0)), gd)
    g = link('g', None); g.location = px(410, 560, W, H, -0.6); g.rotation_mode = 'XYZ'; g.rotation_euler = (D(16), D(-6), D(20)); m = gem('gm', 1.45, shine('dia', '#BFE9FF', 0.05, 0.75, 0.05), None, 12); m.parent = g
    c = rbox('cu', (2.9, 1.5, 0.56), px(410, 850, W, H, -0.2), mat('cum', '#7A1030', 0.85, 0.8), 0.28)
    for s in (-1, 1):
        ball('ts%d' % s, 0.17, px(410, 850, W, H, -0.8) + Vector((s * 1.38, 0, 0)), gd)
    spot('k', (-4.5, -8, 7), (-1.2, 0, 0), 2100, '#FFE3B4', 48, 0.9); lamp('r', (3, -5, 3), (70, 0, 35), 1.5, '#FFFFFF', 90); lamp('b', (-6, -4, -3), (105, 0, -55), 2, '#5E86FF', 200); lamp('t', (-2, -4, 6), (28, 0, 0), 2.5, '#FFFFFF', 220)


def s_fib_rubbish():
    W, H = FW, 1080; wsize(W, H); d = 0.8; q = lambda x, y, e=d: (lambda p: (p.x, p.z))(px(x, y, W, H, e)); rn = random.Random(8); off = 1920 - FW
    X0, X1 = FX0 - off, FX1 - off; zn = stone_mat('zn', '#3E474A', '#7C888A', 1.6, 0.18); p_ = zn.node_tree.nodes['Principled BSDF']; p_.inputs['Metallic'].default_value, p_.inputs['Roughness'].default_value = 0.7, 0.4
    slab('sheet', [q(X0 - 26, -60), q(W + 60, -60), q(W + 60, 1140), q(X1 - 26, 1140)], 0.3, zn, None, (0, d, 0), 0)
    for i in range(18):   # the bin's ribs, leaning with the edge
        x0 = X0 + 60 + i * 74; x1 = x0 - (X0 - X1); a_, b_ = px(x0 + 24, -60, W, H, 0.6), px(x1 - 24, 1140, W, H, 0.6); v = b_ - a_; o = cyl('rb%d' % i, 0.12, v.length, (a_ + b_) / 2, zn, (0, 0, 0), 0); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
    grn = mat('gr', '#5E8A3A', 0.35); bn = mat('bone', '#E9DFC8', 0.55); f = link('fish', None); f.location = px(812, 520, W, H, -0.5); f.rotation_mode = 'XYZ'; f.rotation_euler = (0, D(-58), 0); f.scale = (1.75,) * 3
    lid = link('lid', None); lid.location = px(800, 520, W, H, 0.3); o = ball('ld', 2.1, (0, 0, 0), zn, lid); o.scale = (1, 0.17, 1); torus('lr', 2.1, 0.12, (0, 0, 0), zn, (PI / 2, 0, 0), lid); torus('l2', 1.42, 0.06, (0, -0.33, 0), zn, (PI / 2, 0, 0), lid)
    cyl('sp', 0.045, 1.5, (0, 0, 0), bn, (0, 0, 0), 0.01, f)
    for i in range(6):
        cyl('ri%d' % i, 0.035, 0.74 - i * 0.09, (0, 0, 0.42 - i * 0.18), bn, (0, D(90), 0), 0.01, f)
    slab('fh', [(-0.28, 0), (0.28, 0), (0.2, 0.36), (0, 0.54), (-0.2, 0.36)], 0.16, bn, f, (0, 0, 0.62)); ball('fe', 0.06, (0.07, -0.09, 0.86), mat('dk', '#202428', 0.6), f); slab('ft', [(0, 0.1), (0.34, -0.3), (0, -0.16), (-0.34, -0.3)], 0.1, bn, f, (0, 0, -0.74))
    for i in range(5):   # slime over the top
        x = 720 + i * 120 + rn.randint(-20, 20); L_ = rn.uniform(0.5, 1.9); o = cyl('dr%d' % i, 0.14, L_, px(x, -10, W, H, 0.3) - Vector((0, 0, L_ / 2)), grn, (0, 0, 0), 0.05); ball('db%d' % i, 0.2, px(x, -10, W, H, 0.3) - Vector((0, 0, L_)), grn)
    spot('k', (4.5, -8, 7), (1.2, 0, 0), 3200, '#E2FFD0', 60, 0.9); lamp('r', (-3, -5, 3), (70, 0, -35), 1.5, '#E8F0FF', 80); lamp('b', (6, -4, -3), (105, 0, 55), 2, '#4FAF5A', 130)


# ---- Deep Cut: the layers of the cliff slide in from both sides ----

def deep_layer(i):
    W, H = 2060, 1080; wsize(W, H, 0.14); rn = random.Random(40 + i); C = (('#7A4E32', '#A87650'), ('#33263A', '#55405C'), ('#8C6642', '#BD955F'), ('#4B3038', '#704950'), ('#5F3B2C', '#8A5A42')); ys = (-40, 215, 430, 655, 870, 1140); d = 0.4 - 0.12 * (i % 2)
    wv = lambda x, j: 20 * math.sin(x * 0.0052 + j * 1.9) + 9 * math.sin(x * 0.0148 + j * 3.1)
    n = 90; X = [-20 + k * (W + 40) / n for k in range(n + 1)]; edge = lambda x, j, e: (lambda p: (p.x, p.z))(px(x, ys[j] + wv(x, j) + e, W, H, d))
    pts = [edge(x, i, -16 if i else 0) for x in X] + [edge(x, i + 1, 16) for x in reversed(X)]; rk = stone_mat('rk', *C[i], 2.4, 0.8); slab('ly', pts, 0.9, rk, None, (0, d + 0.45, 0), 0.05)
    G = [glaze(shine('gm%d' % k, c, 0.1, 0.1, 0.35), 0.1) for k, c in enumerate(('#A24CF0', '#2CC4EC', '#F5A522'))]
    for _ in range(5):   # pockets of crystal
        x, y = rn.uniform(120, W - 120), rn.uniform(ys[i] + 90, ys[i + 1] - 80); m = G[rn.randrange(3)]
        for k in range(9):
            L_ = rn.uniform(0.25, 0.6); cone('cr', rn.uniform(0.07, 0.13), L_, px(x + rn.uniform(-62, 62), y + rn.uniform(-30, 30), W, H, d - 0.1), m, (D(90) + rn.uniform(-0.7, 0.7), 0, rn.uniform(-0.8, 0.8)), None, 0, 6, False)
    for k in range(16):
        rock('rk%d' % k, rn.uniform(0.06, 0.2), rk, None, k).location = px(rn.uniform(0, W), rn.uniform(ys[i] + 40, ys[i + 1] - 40), W, H, d)
    spot('k', (-6, -8, 7), (0, 0, 0), 3600, '#FFE0B4', 74, 0.9); spot('k2', (7, -6, -3), (0, 0, 0), 1100, '#7F8CFF', 70, 0.9)


for i_ in range(5):
    globals()['s_deepcut_%d' % i_] = (lambda i: lambda: deep_layer(i))(i_)


# ---- Nugget Hunt: the mine caves in ----

def s_gold_fall():
    W, H = 1960, 1560; wsize(W, H, 0.12); rn = random.Random(12); R_ = [stone_mat('r%d' % k, *c, 1.3, 0.8) for k, c in enumerate((('#241D1A', '#4A3D35'), ('#2E2622', '#5C4C42'), ('#1D1816', '#3B312B')))]; gd = stone_mat('gd', '#D08A14', '#FFC93A', 6, 0.25); glaze(gd, 0.28, 0.85)
    plate_ = [px(x, y, W, H, 2.6) for x, y in ((-60, 210), (W + 60, 210), (W + 60, H - 210), (-60, H - 210))]; me = bpy.data.meshes.new('pl'); me.from_pydata([tuple(p) for p in plate_], [], [(0, 1, 2, 3)]); link('pl', me).data.materials.append(mat('plm', '#120E0C', 1))
    n = 0
    for r in range(13):
        for c in range(13):
            y = 95 + r * 114 + rn.randint(-30, 30); x = -10 + c * 165 + (r % 2) * 82 + rn.randint(-30, 30); e = min(y, H - y)
            if e < 150 and rn.random() < 0.45: continue
            s = rn.uniform(0.75, 1.15) * (0.62 if e < 150 else 1); o = rock('k%d' % n, s, R_[n % 3], None, n, 0.24); o.location = px(x, max(y, 215 * s) if y < H / 2 else min(y, H - 215 * s), W, H, rn.uniform(0.9, 1.9)); o.rotation_euler = [rn.uniform(0, 6) for _ in range(3)]; o.scale = (1, 0.8, rn.uniform(0.7, 0.95)); n += 1
    for k in range(64):
        s = rn.uniform(0.1, 0.36); y = rn.uniform(150, H - 150); o = rock('g%d' % k, s, gd, None, k + 300, 0.26); o.location = px(rn.uniform(40, W - 40), y, W, H, rn.uniform(-0.1, 0.5)); o.rotation_euler = [rn.uniform(0, 6) for _ in range(3)]
    spot('k', (-5, -9, 7), (0, 0.5, 0.3), 5600, '#FFC47A', 78, 0.9); lamp('f', (7, -5, -5), (105, 0, 55), 3, '#6E86C8', 130); lamp('g', (3, -7, 5), (55, 0, 25), 3, '#FFF0CC', 200)


# ---- Sketch Sprint: four pencils race down their lanes and scribble the screen full ----

LANE = ('#D9971A', '#17917F', '#C2313F', '#2C62B8')


def dash_lane(i):
    W, H = 2700, 330; wsize(W, H, 0.3); rn = random.Random(70 + i); col = LANE[i]; h_ = col.lstrip('#'); dark = '#' + ''.join('%02X' % int(int(h_[k:k + 2], 16) * 0.62) for k in (0, 2, 4)); E = 2110; d = 0.5
    p = lambda x, y, e=d: px(x, y, W, H, e); n = 26   # the solid stroke: ragged where it starts, following the pencil at the front
    pts = [(lambda v: (v.x, v.z))(p(*q)) for q in [(E + 60, 20), (E, 26 + 5 * rn.random())] + [(E - k * 74 - 30, 22 + rn.uniform(-6, 6)) for k in range(26)]] + [(lambda v: (v.x, v.z))(p(70 + rn.uniform(-60, 60), 34 + k * 24)) for k in range(12)] + [(lambda v: (v.x, v.z))(p(q, 308 + rn.uniform(-6, 6))) for q in range(120, E, 74)] + [(lambda v: (v.x, v.z))(p(E + 60, 310))]
    slab('base', pts, 0.1, stone_mat('bs', dark, dark, 8, 0.4), None, (0, d, 0), 0)
    A, B = stone_mat('wa', col, col, 14, 0.9), stone_mat('wb', dark, col, 9, 0.9)
    for layer, (m, step, r_) in enumerate(((B, 30, 0.075), (A, 41, 0.06), (A, 58, 0.045))):   # zigzags of colored lead
        cu = bpy.data.curves.new('z%d' % layer, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r_; sp = cu.splines.new('POLY'); q = []; x = 20 + layer * 18
        while x < E + 30:
            q.append(p(x + 26 + rn.uniform(-9, 9), 24 + rn.uniform(-8, 12), d - 0.08 - layer * 0.05)); q.append(p(x - 26 + rn.uniform(-9, 9), 306 + rn.uniform(-12, 8), d - 0.08 - layer * 0.05)); x += step
        sp.points.add(len(q) - 1); [setattr(sp.points[j], 'co', (*v, 1)) for j, v in enumerate(q)]; cu.materials.append(m); link('z%d' % layer, cu)
    # the pencil lies along the lane, its point down on the stroke at the front
    g = link('pen', None); g.location = p(2393, 160, -0.5); g.rotation_mode = 'XYZ'; g.rotation_euler = (D(12), 0, 0); L_ = px_size(260, -0.5); r_ = px_size(74, -0.5); body = glaze(mat('bd', col, 0.3), 0.3)
    cyl('b', r_, L_, (0.25, 0, 0), body, (0, PI / 2, 0), 0.02, g, 6); cone('w', r_, px_size(130, -0.5), (0.25 - L_ / 2 - px_size(65, -0.5), 0, 0), mat('wdm', '#D9B682', 0.6), (0, -PI / 2, 0), g, r_ * 0.3, 24); cone('t', r_ * 0.3, px_size(50, -0.5), (0.25 - L_ / 2 - px_size(155, -0.5), 0, 0), A, (0, -PI / 2, 0), g, 0.02, 24)
    cyl('f', r_ * 1.02, px_size(34, -0.5), (0.25 + L_ / 2, 0, 0), metal('fe', '#B9C0CC', 0.25), (0, PI / 2, 0), 0.02, g); cyl('e', r_ * 0.96, px_size(46, -0.5), (0.25 + L_ / 2 + px_size(38, -0.5), 0, 0), mat('er', '#C96A78', 0.7), (0, PI / 2, 0), 0.08, g)
    [lamp('k%d' % q, (q * 4.5, -6, 5), (50, 0, 0), 4, '#FFF0D8', 620) for q in (-1, 0, 1)]; lamp('f2', (5, -6, -2), (95, 0, 40), 4, '#A8C0FF', 160)


for i_ in range(4):
    globals()['s_dash_%d' % i_] = (lambda i: lambda: dash_lane(i))(i_)
