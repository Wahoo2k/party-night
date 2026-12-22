# The kids' games in the same dark look as the rest (20 Dec, Tom on Color Fetch's sunburst: "Far too childish").
# Loaded after titles.py and stone.py, so each t_<id> here takes the place of the bright one. No cartoon faces.


def nm_(rows, m=None, E=None):
    """The game's name in warm metal, one word() per row: (text, width, x, z, y)."""
    m = m or metal('nmm', '#F0C46A', 0.3, 0.06)
    for k, (t, w, x, z, y) in enumerate(rows):
        o = word('nm%d' % k, t, 1, (x, y, z), m, 0.12); o.data.space_character = 1.04; fit(o, w)


def plinth(nm, x, y, top, w, m, d=None, trim=None):
    h = top + 3.0; rbox(nm, (w, d or w, h), (x, y, top - h / 2), m, 0.05, sub=False); rbox(nm + 'c', (w * 1.14, (d or w) * 1.14, 0.16), (x, y, top - 0.08), m, 0.04, sub=False)
    if trim:
        rbox(nm + 't', (w * 1.05, (d or w) * 1.05, 0.06), (x, y, top - 0.24), trim, 0.01, sub=False)


def lathe(nm, prof, m, loc, parent=None, seg=48):
    """A turned shape: prof is [(radius, height), ...]."""
    v, f = [], []; n = len(prof)
    for s in range(seg):
        t = 2 * PI * s / seg; v += [(r * math.cos(t), r * math.sin(t), z) for r, z in prof]
    for s in range(seg):
        for k in range(n - 1):
            a, b = s * n + k, ((s + 1) % seg) * n + k; f.append((a, b, b + 1, a + 1))
    me = bpy.data.meshes.new(nm); me.from_pydata(v, [], f); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o = link(nm, me); me.materials.append(m); o.location = loc; o.parent = parent; return o


def t_hunt():
    """Six plain things, one of each color, each under its own light in a dark hall."""
    hall('#23264A', '#343866', 0.14); st, gd = stone_mat('st', '#4E5266', '#8A8EA2', 1.6, 0.2), metal('gd', '#D9A441', 0.3); cols = ('#C4161C', '#E8741A', '#E9B418', '#1E8A46', '#1C5FC2', '#7A35B8'); M = [glaze(mat('hc%d' % i, c, 0.3), 0.18) for i, c in enumerate(cols)]
    for i in range(6):
        x = (i - 2.5) * 1.88; y = 0.4; z = -0.55 + 0.35 * (abs(i - 2.5) < 2) + 0.25 * (abs(i - 2.5) < 1); plinth('pl%d' % i, x, y, z, 1.15, st, trim=gd); m = M[i]
        if i == 0:   # an apple
            lathe('ob0', [(0.0, 0.1), (0.2, 0.02), (0.42, 0.14), (0.52, 0.42), (0.5, 0.68), (0.34, 0.86), (0.12, 0.84), (0.0, 0.74)], m, (x, y, z)); cyl('ob0s', 0.03, 0.34, (x + 0.02, y, z + 0.92), mat('stem', '#3A2412', 0.7), (0, 0.25, 0), 0.01)
        elif i == 1:   # a lantern
            for k, (w, h, dz) in enumerate(((0.8, 0.14, 0.07), (0.66, 0.7, 0.5), (0.8, 0.14, 0.92))):
                rbox('ob1%d' % k, (w, w, h), (x, y, z + dz), m if k != 1 else shine('lgl', '#FFB45A', 0.3, 0, 0.8), 0.04, sub=False)
            torus('ob1h', 0.22, 0.035, (x, y, z + 1.16), m, (D(90), 0, 0))
        elif i == 2:   # a kettle
            lathe('ob2', [(0.0, 0.0), (0.42, 0.0), (0.54, 0.14), (0.5, 0.42), (0.28, 0.62), (0.2, 0.64), (0.0, 0.7)], m, (x, y, z)); ball('ob2k', 0.08, (x, y, z + 0.76), gd); torus('ob2h', 0.36, 0.045, (x, y, z + 0.78), gd, (D(90), 0, 0)); cone('ob2s', 0.1, 0.5, (x + 0.6, y, z + 0.42), m, (0, D(48), 0), None, 0.04)
        elif i == 3:   # a bottle
            lathe('ob3', [(0.0, 0.0), (0.3, 0.0), (0.34, 0.06), (0.34, 0.75), (0.26, 0.95), (0.11, 1.1), (0.1, 1.42), (0.13, 1.44), (0.13, 1.52), (0.0, 1.52)], m, (x, y, z))
        elif i == 4:   # two books
            for k, (w, h, r) in enumerate(((1.0, 0.24, 8), (0.86, 0.2, -10))):
                g = link('ob4g%d' % k, None); g.location = (x, y, z + 0.13 + k * 0.24); g.rotation_euler = (0, 0, D(r)); rbox('ob4%d' % k, (w, 0.75, h), (0, 0, 0), m, 0.03, g, sub=False); rbox('ob4p%d' % k, (w * 0.94, 0.76, h * 0.66), (0.04, -0.01, 0), mat('pgs', '#D9CDB0', 0.8), 0.01, g, sub=False)
        else:   # a vase
            lathe('ob5', [(0.0, 0.0), (0.24, 0.0), (0.26, 0.06), (0.5, 0.45), (0.46, 0.72), (0.18, 1.02), (0.16, 1.14), (0.28, 1.26), (0.24, 1.26), (0.12, 1.12)], m, (x, y, z))
        snap_on(spot('ks%d' % i, (x * 0.8, -4.5, 6.5), (x, y, z + 0.3), 1, '#FFEBCB', 17, 0.5), 1500, 0, 10 + i * 5)
    spot('wall', (0, 2, 9.5), (0, 9, 1.2), 900, '#6A7CFF', 80, 1.0); nm_([('COLOR FETCH', 8.4, 0, 2.4, -0.2)]); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.6), 1, '#FFE4B8', 50, 0.8), 1500, 0, 44); fly_in()


def t_copycat():
    """A temple in the jungle at night: five stone pads, each with its own lit sign, and a carved bird over them."""
    hall('#12352A', '#1E5240', 0.14); st, gd = stone_mat('st', '#3E5248', '#7C9484', 1.8, 0.8), metal('gd', '#C98A3A', 0.35); cols = ('#FF5A4A', '#FFC23D', '#35E0C0', '#A47BFF', '#FF6FB8')
    sh = (star_pts(0.4, 5, 0.6), heart_pts(0.42), dia_pts(0.46), star_pts(0.4, 8, 0.8), [(-0.36, -0.32), (0.36, -0.32), (0, 0.4)]); seq = (0, 3, 1, 4, 2)
    for i in range(5):
        x = (i - 2) * 2.05; g = link('pd%d' % i, None); g.location = (x, -0.2, -0.55 + 0.18 * (2 - abs(i - 2))); g.rotation_euler = (D(-8), 0, 0); rbox('pb%d' % i, (1.75, 0.5, 1.75), (0, 0, 0), st, 0.1, g, sub=False); m = shine('pg%d' % i, cols[i], 0.4, 0, 0.5); slab('ps%d' % i, [(u * 1.3, v * 1.3) for u, v in sh[i]], 0.1, m, g, (0, -0.27, 0), 0.03); f = 14 + seq.index(i) * 8; lit(m, [(0, 0.25), (f, 0.25), (f + 2, 3.0), (f + 9, 0.7), (89, 0.7)])
    lf = [mat('lm%d' % k, c, 0.5) for k, c in enumerate(('#0C3A24', '#14502F', '#0A2C1E'))]
    for i in range(24):   # big leaves round the edge, close to the camera
        t = i * 2 * PI / 24; o = slab('lf%d' % i, [(0, 0), (0.6, 0.8), (0.62, 1.7), (0.3, 2.6), (0, 3.2), (-0.3, 2.6), (-0.62, 1.7), (-0.6, 0.8)], 0.05, lf[i % 3], None, (math.cos(t) * 10.4, 1.6 + (i % 2) * 0.5, math.sin(t) * 6.6), 0.02); o.rotation_mode = 'XYZ'; o.rotation_euler = (0.1, -PI / 2 - t + 0.25 * math.sin(i * 3), 0)
    # the bird: carved wood, a stone eye, long tail
    g = link('bd', None); g.location = (3.6, -0.4, 1.55); g.scale = (0.8,) * 3; wd, w2 = wood_mat('wdb', '#6B2A16', '#B4552C', 1.5, 0.35), wood_mat('wd2', '#1E5A4A', '#3C8A70', 1.5, 0.35); b = ball('bdb', 0.6, (0, 0, 0), wd, g); b.scale = (0.8, 0.8, 1.35); ball('bdh', 0.46, (-0.12, 0, 0.95), wd, g)
    k = cone('bdk', 0.2, 0.55, (-0.6, 0, 0.86), gd, (0, D(-118), 0), g, 0.02); ball('bde', 0.1, (-0.28, -0.4, 1.05), gd, g); w = ball('bdw', 0.5, (0.18, -0.36, -0.05), w2, g); w.scale = (0.55, 0.35, 1.5); w.rotation_euler = (0, D(-12), 0)
    for q in range(3):
        o = rbox('bdt%d' % q, (0.2, 0.1, 1.7), (0, 0, -0.85), (wd, w2, gd)[q], 0.05, g, sub=False); o.location = (0.15 + q * 0.16, 0.05 * q, -0.5); o.rotation_euler = (0, D(-10 - q * 7), 0)
    cyl('bdp', 0.09, 5, (5.5, -0.2, 0.82), wood_mat('wbr', '#2A1A0E', '#5A3C22', 1, 0.6), (0, D(90), 0), 0.02)
    snap_on(spot('key', (-5, -9, 7), (0, 0, 0), 1, '#FFE4B8', 52, 0.7), 2600, 150, 12); spot('rim', (6, 3, 6), (2, 0, 0.4), 1800, '#7FFFD0', 70, 0.8); spot('brd', (2, -8, 5), (3.6, -0.4, 1.4), 1900, '#FFE4B8', 16, 0.5); nm_([('PATTERN', 5.0, -2.2, 2.45, -0.2), ('PARROT', 4.5, -2.2, 1.4, -0.2)]); fly_in()


def t_ducks():
    """Cast metal goats tumble out of the dark onto an old wooden table, and one lands on its feet."""
    hall('#2A2036', '#3E3050', 0.14, False); rbox('tbl', (30, 9, 0.5), (0, 0.6, -2.3), wood_mat('tb', '#2C160B', '#6A3A1E', 1.3, 0.35), 0.06, sub=False); ms = [metal('ga', '#D9A441', 0.25), metal('gb', '#B87333', 0.28), metal('gc', '#C9CED6', 0.22), metal('gdk', '#8A6A3A', 0.35)]
    for i, (x, z, y, a, b, s) in enumerate(((-4.3, -1.25, 0.2, 0, 14, 1.3), (-1.5, 0.55, 0, 205, -10, 1.2), (1.5, -0.75, -0.6, 180, 10, 1.15), (4.3, 0.35, 0.2, -38, 8, 1.3))):
        g = goat('go%d' % i); g.rotation_mode = 'XYZ'; g.scale = (s,) * 3
        for o in g.children:
            o.data = o.data.copy(); o.data.materials.clear(); o.data.materials.append(ms[i])
        P = Vector((x, y, z)); key(g, 0, location=P + Vector((0, 0, 8)), rotation_euler=(D(b * 5), D(a - 500), 0)); f = 22 + i * 7; key(g, f, location=P, rotation_euler=(D(b), D(a), D(b))); key(g, 89, location=P + Vector((0, 0, 0.1 * (i % 2))), rotation_euler=(D(b), D(a + 6 * (i % 2)), D(b))); ease_all(g)
    snap_on(spot('key', (-4, -8, 8), (0, 0, -0.4), 1, '#FFE4B8', 58, 0.6), 4600, 150, 12); spot('rim', (5, 4, 6.5), (0, 0, 0), 2600, '#8FA8FF', 70, 0.8); spot('wall', (0, 2, 9.5), (0, 9, 1.2), 900, '#B07CFF', 80, 1.0); nm_([('GOAT TOSS', 7.8, 0, 2.4, -0.2)]); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.6), 1, '#FFE4B8', 50, 0.8), 1400, 0, 44); fly_in()


def t_freeze():
    """Dancers caught mid-step and turned to ice under a mirror ball."""
    hall('#16264E', '#22396E', 0.16); ice = mat('ice', '#BFE6FF', 0.12); b = ice.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value = 0.55; b.inputs['IOR'].default_value = 1.2; i2 = mat('ice2', '#8CC8F5', 0.15)
    for i, (x, y, A) in enumerate(((-3.7, 0.6, (-12, 14, 42, -96, 152, 4, 12, 0, 24, -30)), (0, 1.0, (0, 12, 150, 22, 150, 22, 40, -78, 4, 0)), (3.7, 0.6, (12, -8, 92, -4, 46, -100, 8, 0, 18, -6)))):
        p, J = mannequin('mq%d' % i, ice, i2); p.location = (x, y, -0.75); p.scale = (0.84,) * 3
        for k, v in zip(('ch', 'hd', 'aL', 'eL', 'aR', 'eR', 'lL', 'kL', 'lR', 'kR'), A):
            J[k].rotation_euler = (0, D(v if k in ('ch', 'hd') else (v if k[1] == 'L' else -v)), 0)
        cyl('pk%d' % i, 1.05, 0.3, (x, y, -2.85), i2, (0, 0, 0), 0.06)
        snap_on(spot('ds%d' % i, (x * 0.7, -5, 7), (x, y, -0.4), 1, ('#FF7AC8', '#9AD8FF', '#B48CFF')[i], 24, 0.5), 2400, 0, 14 + i * 8)
    g = link('db', None); g.location = (0, 0.6, 2.75); g.scale = (0.8,) * 3; g.rotation_mode = 'XYZ'; bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=0.85, location=(0, 0, 0)); o = bpy.context.object; o.name = 'dbb'; o.data.materials.append(metal('mir', '#E8EEF8', 0.08)); o.parent = g; cyl('dbc', 0.03, 3, (0, 0.6, 5.0), metal('chn', '#8A8E98', 0.3), (0, 0, 0), 0); key(g, 0, rotation_euler=(0, 0, 0)); key(g, 89, rotation_euler=(0, 0, 1.2)); ease_all(g, 'LINEAR')
    rn = random.Random(5); fm = [flat_mat('fk%d' % k, c, 1.6) for k, c in enumerate(('#9FD4FF', '#FFC0E4', '#CFC0FF'))]
    for i in range(46):   # the ball's light on the wall
        o = rbox('dt%d' % i, (0.16, 0.02, 0.16), (rn.uniform(-9, 9), 8.4, rn.uniform(-1.5, 6)), fm[i % 3], 0.02, sub=False)
    spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1300, '#5A8CFF', 80, 1.0); spot('bl', (-3, -7, 5), (0, 0.6, 3), 900, '#FFFFFF', 18, 0.4); nm_([('FREEZE', 4.0, -3.0, 2.3, -1.0), ('DANCE', 3.7, 3.0, 2.3, -1.0)], metal('nmi', '#CFEAFF', 0.2, 0.08)); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.6), 1, '#E4F2FF', 54, 0.8), 1400, 0, 44); fly_in()


def t_memory():
    """Heavy stone tiles turn over in the dark until two gold signs match."""
    hall('#3A2416', '#553722', 0.14, False); st, s2, gd = stone_mat('st', '#57483E', '#94806E', 1.6, 0.2), stone_mat('s2', '#2E2622', '#4A3E36', 1.6, 0.2), metal('gd', '#E0A93F', 0.25); rbox('lg', (13.4, 1.6, 0.35), (0, 0.4, -2.45), wood_mat('wd', '#2C160B', '#6A3A1E', 1.3, 0.35), 0.06, sub=False)
    moon = [(0.42 * math.cos(t), 0.42 * math.sin(t)) for t in [D(a) for a in range(50, 311, 13)]] + [(0.16 + 0.34 * math.cos(t), 0.34 * math.sin(t)) for t in [D(a) for a in range(290, 69, -13)]]; T = [(i, r) for r in range(2) for i in range(6)]
    for n, (i, r) in enumerate(T):
        x, z = (i - 2.5) * 1.86, 0.4 - r * 1.8; g = link('tl%d' % n, None); g.rotation_mode = 'XYZ'; g.location = (x, 0.2, z); g.scale = (0.94,) * 3; rbox('ta%d' % n, (1.75, 0.32, 1.72), (0, 0, 0), st, 0.09, g, sub=False); rbox('tb%d' % n, (1.4, 0.06, 1.38), (0, -0.17, 0), s2, 0.04, g, sub=False); slab('tk%d' % n, dia_pts(0.3), 0.05, st, g, (0, -0.2, 0), 0.02)
        hit = {1: 18, 10: 34}.get(n)
        if hit or n in (4, 6):
            f = hit or (10 if n == 4 else 26); rbox('tc%d' % n, (1.4, 0.06, 1.38), (0, 0.17, 0), s2, 0.04, g, sub=False); o = slab('to%d' % n, moon if hit else star_pts(0.45, 4 if n == 4 else 6, 0.45), 0.08, gd, g, (0, 0.21, 0), 0.02); o.rotation_euler = (0, 0, PI)
            key(g, f, rotation_euler=(0, 0, 0)); key(g, f + 10, rotation_euler=(0, 0, PI * 1.04)); key(g, f + 14, rotation_euler=(0, 0, PI)); ease_all(g)
            if not hit:
                key(g, f + 24, rotation_euler=(0, 0, PI)); key(g, f + 34, rotation_euler=(0, 0, 0)); ease_all(g)
            else:
                snap_on(spot('gl%d' % n, (x, -5, z + 2), (x, 0, z), 1, '#FFC860', 14, 0.4), 900, 0, 50)
    snap_on(spot('key', (-4, -9, 7), (0, 0, -0.2), 1, '#FFE0B0', 58, 0.6), 3300, 150, 10); spot('rim', (5, 3, 6.5), (0, 0, 0.5), 1500, '#8FA8FF', 70, 0.8); spot('wall', (0, 2, 9.5), (0, 9, 1.2), 800, '#FF9A4A', 80, 1.0); nm_([('MATCH MATES', 8.8, 0, 2.35, -0.2)]); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.6), 1, '#FFE4B8', 50, 0.8), 1400, 0, 44); fly_in()


def t_rps():
    """A real rock, a sheet of old paper and a pair of steel shears, each on its own pillar."""
    hall('#20283A', '#323E56', 0.14); st, gd = stone_mat('st', '#50566A', '#8C92A6', 1.6, 0.2), metal('gd', '#D9A441', 0.3); X = (-4.0, 0, 4.0)
    for i, x in enumerate(X):
        plinth('pl%d' % i, x, 0.3, -0.85 + 0.35 * (i == 1), 2.1, st, trim=gd); snap_on(spot('ks%d' % i, (x * 0.7, -5, 7), (x, 0.3, 0.2), 1, '#FFEBCB', 24, 0.5), 2600, 0, 10 + i * 10)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=(-4.0, 0.3, 0.0)); o = bpy.context.object; o.name = 'rock'; rn = random.Random(4)
    for v in o.data.vertices:
        v.co *= 1 + rn.uniform(-0.09, 0.09); v.co.z *= 0.86
    o.data.materials.append(stone_mat('rk', '#4A4A50', '#8E8E96', 3, 0.1))
    n = 22; V, F = [], []
    for a in range(n):
        for b_ in range(n):
            u, w = a / (n - 1) - 0.5, b_ / (n - 1) - 0.5; V.append((u * 1.7, 0.28 * math.sin(w * 5) + 0.1 * math.sin(u * 7 + 1), w * 2.3 + 0.06 * math.sin(u * 6)))
    F = [(a * n + b_, (a + 1) * n + b_, (a + 1) * n + b_ + 1, a * n + b_ + 1) for a in range(n - 1) for b_ in range(n - 1)]; me = bpy.data.meshes.new('pap'); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', [True] * len(F)); p = link('pap', me); me.materials.append(stone_mat('ppm', '#C9B88E', '#EBDDB8', 2, 0.2)); p.location = (0, 0.3, 0.72); p.rotation_euler = (0, D(5), D(-10))
    sl, g = metal('stl', '#C9D0DA', 0.18), link('sc', None); g.location = (4.0, 0.2, 0.35)
    for q in (-1, 1):
        h = link('sch%d' % q, None); h.parent = g; h.rotation_mode = 'XYZ'; slab('scb%d' % q, [(-0.14, 0), (0.12, 0), (0.1, 1.2), (-0.02, 1.75), (-0.12, 1.2)], 0.07, sl, h, (0, q * 0.05, 0), 0.015); cyl('scr%d' % q, 0.07, 0.8, (q * -0.02, q * 0.05, -0.35), sl, (0, 0, 0), 0.02, h); torus('sct%d' % q, 0.28, 0.07, (q * 0.1, q * 0.05, -0.92), metal('blk%d' % q, '#B3201E', 0.35), (D(90), 0, 0), h)
        for f, v in ((0, 26), (44, 26), (48, 6), (54, 26), (58, 6), (64, 22), (89, 22)):
            key(h, f, rotation_euler=(0, D(q * v), 0))
        ease_all(h)
    ball('scp', 0.1, (4.0, 0.08, 0.35), gd); spot('wall', (0, 2, 9.5), (0, 9, 1.2), 900, '#6A9CFF', 80, 1.0); nm_([('ROCK PAPER SHOWDOWN', 10.2, 0, 2.5, -0.2)]); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.8), 1, '#FFE4B8', 54, 0.8), 1400, 0, 44); fly_in()


def t_sound():
    """Two tall black speakers with copper cones and an old brass horn shake the dust off a brick wall."""
    hall('#2E1A1E', '#452A2E', 0.14, False); bk, cp, gd, ru = mat('cab', '#17130F', 0.45), metal('cp', '#B8652E', 0.3), metal('gd', '#D9A441', 0.22), mat('rub', '#0C0B0B', 0.6); rn = random.Random(2); br = [stone_mat('br%d' % k, a, b, 3, 0.3) for k, (a, b) in enumerate((('#4A2018', '#74382A'), ('#3C1A14', '#642E22'), ('#54281C', '#804434')))]
    for r in range(11):
        for c in range(14):
            rbox('bw%d_%d' % (r, c), (1.5, 0.3, 0.62), ((c - 6.5) * 1.58 + (r % 2) * 0.79, 3.2, -2.8 + r * 0.7), br[rn.randrange(3)], 0.05, sub=False)
    for q in (-1, 1):
        x = q * 4.6; rbox('cb%d' % q, (2.7, 1.8, 5.2), (x, 0.9, -0.4), bk, 0.12, sub=False)
        for k, (z, r) in enumerate(((1.25, 0.62), (-1.15, 1.08))):
            g = link('co%d%d' % (q, k), None); g.location = (x, 0, z); torus('cr%d%d' % (q, k), r, 0.12, (0, 0, 0), gd, (D(90), 0, 0), g); cone('cc%d%d' % (q, k), r * 0.95, 0.4, (0, 0.18, 0), cp, (D(90), 0, 0), g, r * 0.3); ball('cd%d%d' % (q, k), r * 0.3, (0, 0.02, 0), gd, g); cyl('cu%d%d' % (q, k), r, 0.1, (0, 0.1, 0), ru, (D(90), 0, 0), 0.01, g)
            for f in range(14, 84, 10):
                key(g, f, scale=(1, 1, 1)); key(g, f + 2, scale=(1.07, 1.5, 1.07)); key(g, f + 7, scale=(1, 1, 1))
            ease_all(g)
    h = lathe('hrn', [(0.1, 0.0), (0.14, 0.7), (0.3, 1.3), (0.7, 1.8), (1.3, 2.05), (1.32, 2.0), (0.7, 1.72), (0.26, 1.2)], gd, (0, 1.4, -0.75)); h.rotation_euler = (D(68), 0, D(6)); rbox('hb', (1.9, 1.5, 1.0), (0, 1.4, -2.3), wood_mat('wd', '#3A1C0E', '#7A4426', 1.3, 0.3), 0.08, sub=False); cyl('hn', 0.12, 1.1, (0, 1.5, -1.3), gd, (0, 0, 0), 0.02)
    snap_on(spot('key', (-4, -9, 7), (0, 0, -0.4), 1, '#FFE0B8', 60, 0.6), 4200, 150, 12); spot('rim', (6, 1, 6), (0, 1, 0), 1500, '#FF6A8C', 80, 0.8); nm_([('NOISE', 3.5, 0, 2.5, -0.2), ('COMPLAINT', 5.2, 0, 1.6, -0.4)]); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.3), 1, '#FFE4B8', 40, 0.8), 1500, 0, 44); fly_in()


def t_story():
    """An old book opens in the dark and a paper castle and a paper dragon stand up out of the light."""
    hall('#2A1C40', '#3E2C5C', 0.14, False); rbox('tbl', (30, 9, 0.5), (0, 0.6, -2.75), wood_mat('tb', '#2C160B', '#6A3A1E', 1.3, 0.35), 0.06, sub=False); pp, p2, lt, gd = mat('pp', '#E8DAB8', 0.8), mat('p2', '#C9B58A', 0.8), mat('lt', '#5A1A1E', 0.5), metal('gd', '#D9A441', 0.3)
    for q in (-1, 1):
        g = link('bk%d' % q, None); g.location = (0, 0, -2.3); g.rotation_euler = (D(14), D(q * -7), 0); rbox('bc%d' % q, (4.7, 3.4, 0.14), (q * 2.35, 0, -0.06), lt, 0.04, g, sub=False); rbox('bp%d' % q, (4.45, 3.15, 0.3), (q * 2.25, 0, 0.14), pp, 0.06, g, sub=False)
        for k in range(8):
            rbox('bl%d%d' % (q, k), (3.4, 0.05, 0.01), (q * 2.3, -1.2 + k * 0.3, 0.3), mat('ink', '#4A3A2A', 0.9), 0.002, g, sub=False)
    c = link('cas', None); c.scale = (0.84,) * 3; c.location = (2.1, 0.5, -1.95); c.rotation_mode = 'XYZ'
    for k, (x, w, h, y) in enumerate(((0, 1.5, 1.9, 0), (-1.0, 0.7, 2.6, 0.15), (1.0, 0.7, 2.6, 0.15), (0, 0.8, 3.3, 0.4))):
        slab('cw%d' % k, [(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], 0.06, (pp, p2)[k % 2], c, (x, y, 0), 0.01)
        if k:
            slab('cr%d' % k, [(-w * 0.65, h), (w * 0.65, h), (0, h + 0.95)], 0.07, lt, c, (x, y - 0.02, 0), 0.01); slab('cn%d' % k, [(-0.1, h - 0.7), (0.1, h - 0.7), (0.1, h - 0.4), (0, h - 0.28), (-0.1, h - 0.4)], 0.02, shine('wn', '#FFC860', 0.4, 0, 2.2), c, (x, y - 0.06, 0), 0.002)
    slab('cdr', [(-0.3, 0), (0.3, 0), (0.3, 0.6), (0, 0.95), (-0.3, 0.6)], 0.02, shine('wn2', '#FFB040', 0.4, 0, 1.6), c, (0, -0.06, 0), 0.002)
    d = link('drg', None); d.location = (-2.4, 0.3, -1.9); d.rotation_mode = 'XYZ'; gr = mat('dg', '#3E7A5E', 0.7); gr2 = mat('dg2', '#8A3A22', 0.7)
    slab('db', [(-1.9, 0.1), (-0.9, 0.0), (0.5, 0.0), (0.95, 0.7), (0.85, 1.5), (1.15, 1.95), (1.75, 1.85), (1.8, 2.15), (1.2, 2.5), (0.75, 2.45), (0.4, 1.9), (0.35, 1.2), (-0.2, 0.95), (-0.9, 0.75), (-1.5, 0.7), (-2.2, 1.2)], 0.07, gr, d, (0, 0, 0), 0.01); slab('dw', [(-0.2, 0.8), (-1.5, 2.6), (-0.8, 2.3), (-0.5, 2.75), (-0.1, 2.2), (0.3, 2.5), (0.25, 1.1)], 0.05, gr2, d, (0, 0.14, 0), 0.01); ball('dey', 0.06, (1.15, -0.06, 2.24), shine('wn3', '#FFC860', 0.4, 0, 2.0), d)
    for o, f in ((c, 20), (d, 28)):
        key(o, f, rotation_euler=(D(88), 0, 0)); key(o, f + 10, rotation_euler=(D(-6), 0, 0)); key(o, f + 14, rotation_euler=(0, 0, 0)); ease_all(o)
    snap_on(spot('glow', (0, -2.6, -1.2), (0, 2, 1.4), 1, '#FFC070', 100, 0.8), 260, 0, 16); snap_on(spot('key', (-3, -9, 7), (0, 0, -0.8), 1, '#FFE4B8', 54, 0.6), 2800, 100, 14); spot('wall', (0, 2, 9.5), (0, 9, 1.2), 900, '#A070FF', 80, 1.0); nm_([('SILLY STORY', 7.6, 0, 2.4, -0.6)]); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.7), 1, '#FFE4B8', 50, 0.8), 1500, 0, 44); fly_in()


def t_hide():
    """A dark garden: pairs of eyes open among the leaves, look about, and shut again."""
    hall('#0E2A22', '#1A4034', 0.1, False); lf = [mat('lm%d' % k, c, 0.45) for k, c in enumerate(('#123C28', '#1C5236', '#0B2A1E', '#2A6040'))]; rn = random.Random(7); ey = [shine('ey%d' % k, c, 0.4, 0, 2.2) for k, c in enumerate(('#FFD24A', '#9CF06A', '#FF9A3C', '#7FE0FF'))]; bl = mat('pu', '#050505', 0.3)
    for i in range(120):
        r = i % 6; x = rn.uniform(-9, 9); y = 4.5 - r * 0.9; z = -3.4 + rn.uniform(0, 1.2) + (5 - r) * 0.75; h = rn.uniform(1.3, 2.4); o = slab('lv%d' % i, [(0, 0), (h * 0.2, h * 0.3), (h * 0.19, h * 0.6), (0, h), (-h * 0.19, h * 0.6), (-h * 0.2, h * 0.3)], 0.04, lf[rn.randrange(4)], None, (x, y, z), 0.015); o.rotation_mode = 'XYZ'; a = rn.uniform(-0.7, 0.7); key(o, 0, rotation_euler=(rn.uniform(-0.3, 0.3), a, 0)); key(o, 89, rotation_euler=(0, a + 0.06, 0)); ease_all(o)
    for n, (x, z, y, s, f) in enumerate(((-4.8, 0.7, 1.2, 0.24, 14), (-3.2, -0.5, 0.2, 0.2, 26), (-0.9, 1.0, 1.4, 0.17, 20), (1.2, -0.35, 0.2, 0.24, 34), (3.0, 0.95, 1.2, 0.2, 10), (4.6, 0.0, 0.2, 0.26, 40), (-4.6, -1.2, -0.6, 0.18, 46), (3.6, -1.3, -0.6, 0.17, 30))):
        g = link('eg%d' % n, None); g.location = (x, y - 0.6, z); g.rotation_euler = (0, D((-1) ** n * 7), 0); g.rotation_mode = 'XYZ'
        for q in (-1, 1):
            o = ball('eb%d%d' % (n, q), s, (q * s * 1.35, 0, 0), ey[n % 4], g); p = ball('ep%d%d' % (n, q), s * 0.5, (q * s * 1.35, -s * 0.7, 0), bl, g); p.scale = (0.45, 0.8, 1.2) if n % 2 else (0.9, 0.8, 0.9)
            for t, v in ((0, 1), (40, 1), (46, 1.0)):
                pass
            key(p, f + 6, location=(q * s * 1.35 - s * 0.3, -s * 0.7, 0)); key(p, f + 18, location=(q * s * 1.35 + s * 0.3, -s * 0.7, 0)); key(p, f + 30, location=(q * s * 1.35, -s * 0.7, 0)); ease_all(p)
        key(g, f - 1, scale=(1, 1, 0.02)); key(g, f + 3, scale=(1, 1, 1)); ease_all(g)
        if n % 3 == 1:
            key(g, f + 24, scale=(1, 1, 1)); key(g, f + 26, scale=(1, 1, 0.04)); key(g, f + 29, scale=(1, 1, 1)); ease_all(g)
    spot('moon', (-5, 2, 8), (0, 1, 0), 2600, '#9CC8FF', 75, 1.0); spot('key', (4, -9, 5), (0, 0, -0.2), 900, '#CFFFE0', 60, 1.0); nm_([('TUCKED AWAY', 8.2, 0, 2.3, -1.2)]); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.7), 1, '#FFE4B8', 50, 0.8), 1400, 0, 44); fly_in()


def t_thinice():
    """Broken ice on black water under the northern lights. One floe already has too many on it."""
    hall('#0C1C3A', '#14294E', 0.2, False); w = sc.world.node_tree.nodes['Background']; w.inputs['Color'].default_value = srgb('#1C3A6A'); wt = mat('wtr', '#04101F', 0.08); rbox('sea', (60, 30, 0.2), (0, 2, -2.2), wt, 0.01, sub=False); ic, i2 = mat('icm', '#DDEFFC', 0.35), mat('ic2', '#6FB0DC', 0.25); rn = random.Random(11)
    for i, (x, y, r) in enumerate(((-4.6, 0.2, 1.7), (0.1, -0.4, 2.3), (4.8, 0.3, 1.6), (-2.2, 4.2, 1.5), (3.0, 4.6, 1.8), (-7.6, 3.6, 1.8), (7.6, 3.8, 1.6), (-1.6, -3.6, 0.9), (2.9, -3.2, 0.8))):
        a = [(r * rn.uniform(0.82, 1.1) * math.cos(2 * PI * k / 9), r * rn.uniform(0.82, 1.1) * math.sin(2 * PI * k / 9)) for k in range(9)]; g = link('fl%d' % i, None); g.location = (x, y, -2.0); g.rotation_mode = 'XYZ'
        for nm, s, dz, h, m in (('t', 1, 0.14, 0.16, ic), ('u', 0.97, -0.06, 0.26, i2)):
            o = slab('f%s%d' % (nm, i), [(u * s, v * s) for u, v in a], h, m, g, (0, 0, dz), 0.04); o.rotation_euler = (D(-90), 0, 0)
        key(g, 0, rotation_euler=(D(2), D(1.5), 0)); key(g, 45, rotation_euler=(D(-1), D(-2), 0)); key(g, 89, rotation_euler=(D(2), D(1.5), 0)); ease_all(g)
    dk, wh, be = mat('pd', '#0D1017', 0.35), mat('pw', '#E6E8EA', 0.6), mat('pb', '#C9822E', 0.45)
    for i, (x, y, s, t) in enumerate(((-0.85, -0.2, 0.62, 14), (-0.2, 0.3, 0.7, -10), (0.45, -0.3, 0.6, 24), (1.05, 0.2, 0.66, -24), (-4.6, 0.2, 0.64, 18))):   # real penguins: slim, dark, no scarves
        g = link('pn%d' % i, None); g.location = (x, y, -1.78); g.scale = (s,) * 3; g.rotation_mode = 'XYZ'; lathe('pa%d' % i, [(0, 0), (0.34, 0.02), (0.46, 0.35), (0.48, 0.8), (0.38, 1.3), (0.22, 1.6), (0.2, 1.75), (0.24, 1.92), (0.17, 2.12), (0, 2.2)], dk, (0, 0, 0), g); b = lathe('pc%d' % i, [(0, 0.04), (0.3, 0.06), (0.4, 0.35), (0.42, 0.8), (0.32, 1.25), (0.1, 1.5), (0, 1.52)], wh, (0, -0.1, 0), g); cone('pk%d' % i, 0.06, 0.34, (0, -0.34, 1.94), be, (D(96), 0, 0), g)
        for q in (-1, 1):
            f = ball('pf%d%d' % (i, q), 0.4, (q * 0.5, 0, 0.85), dk, g); f.scale = (0.2, 0.5, 1.25); f.rotation_euler = (0, D(q * -14), 0); ball('pt%d%d' % (i, q), 0.13, (q * 0.17, -0.22, 0.03), be, g).scale = (1, 1.6, 0.4)
        key(g, 0, rotation_euler=(0, D(-3), D(t))); key(g, 30, rotation_euler=(0, D(4), D(t))); key(g, 60, rotation_euler=(0, D(-3), D(t))); key(g, 89, rotation_euler=(0, D(3), D(t))); ease_all(g)
    aurora('au', 8.7)
    for i in range(40):
        ball('st%d' % i, rn.uniform(0.015, 0.035), (rn.uniform(-10, 10), 8.8, rn.uniform(0.5, 6.5)), flat_mat('stm', '#FFFFFF', 2))
    spot('key', (-5, -8, 7), (0, 0, -1.4), 2600, '#DCEBFF', 60, 0.7); spot('rim', (4, 8, 5), (0, 0, -1.6), 2600, '#4CF0B0', 80, 1.0); nm_([('CROWDED FLOE', 8.8, 0, 2.2, -0.6)], metal('nmi', '#E4F4FF', 0.22, 0.1)); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.3), 1, '#FFFFFF', 50, 0.8), 1500, 0, 44); fly_in()


def aurora(nm, y):
    """Northern lights on one see-through card: soft curtains, green low down, blue and violet above."""
    m = bpy.data.materials.new(nm); m.use_nodes = True; t = m.node_tree; N, L = t.nodes, t.links; N.clear()

    def op(k, a, b, c=None):
        n = N.new('ShaderNodeMath'); n.operation = k
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]

    def noise(x, y_, sc, seed):
        c = N.new('ShaderNodeCombineXYZ'); L.new(op('MULTIPLY', x, sc), c.inputs[0]); L.new(op('MULTIPLY', y_, 0.5), c.inputs[1]); c.inputs[2].default_value = seed; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = 2; L.new(c.outputs[0], n.inputs['Vector']); return n.outputs['Fac']
    g = N.new('ShaderNodeSeparateXYZ'); L.new(N.new('ShaderNodeTexCoord').outputs['UV'], g.inputs[0]); x, v = g.outputs[0], g.outputs[1]
    foot = op('ADD', 0.5, op('MULTIPLY', noise(x, 0.0, 4, 3), 0.28)); up = op('SUBTRACT', v, foot)   # where each curtain's lower edge hangs
    body = op('MULTIPLY', op('SMOOTH_MIN', op('MAXIMUM', op('MULTIPLY', up, 9), 0), 1, 0.3), op('MAXIMUM', op('SUBTRACT', 1, op('MULTIPLY', up, 1.9)), 0))
    ray = op('MAXIMUM', op('SUBTRACT', op('MULTIPLY', noise(x, 0.0, 26, 8), 2.0), 0.45), 0.1); big = op('MAXIMUM', op('SUBTRACT', op('MULTIPLY', noise(x, 0.0, 5, 5), 2.6), 0.75), 0.05)
    r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color, e[1].color = srgb('#2FE59A'), srgb('#7A5CF0'); e[0].position, e[1].position = 0.08, 0.42; q = e.new(0.24); q.color = srgb('#2FA8D8'); L.new(up, r.inputs[0])
    em = N.new('ShaderNodeEmission'); L.new(r.outputs[0], em.inputs[0]); L.new(op('MULTIPLY', op('MULTIPLY', body, ray), op('MULTIPLY', big, 1.1)), em.inputs[1]); ad = N.new('ShaderNodeAddShader'); L.new(N.new('ShaderNodeBsdfTransparent').outputs[0], ad.inputs[0]); L.new(em.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], N.new('ShaderNodeOutputMaterial').inputs['Surface'])
    return plane_at(nm, y, m)


def t_alibi():
    """A line-up at the station: a wooden figure under the height marks holds up a very bad drawing."""
    hall('#2C3338', '#424C52', 0.14, False); rbox('wall', (30, 0.4, 14), (0, 3, 3), stone_mat('wl', '#6E6A5A', '#8E8A76', 1.4, 0.1), 0.02, sub=False); dk, gd = mat('ln', '#23211C', 0.8), metal('gd', '#C9953A', 0.3)
    for k in range(9):
        z = -2.6 + k * 0.75; rbox('hl%d' % k, (30, 0.03, 0.035 if k % 2 else 0.07), (0, 2.78, z), dk, 0.002, sub=False)
    g = link('mqg', None); p, J = mannequin('mq', wood_mat('wm', '#B97A3C', '#E3B071', 1.6, 0.4, True), mat('wj', '#7A4520', 0.45)); p.location, p.scale = (3.2, 1.2, -0.25), (1.02,) * 3
    for k, v in zip(('ch', 'hd', 'aL', 'eL', 'aR', 'eR', 'lL', 'kL', 'lR', 'kR'), (0, 0, 24, 62, 24, 62, 4, 0, 4, 0)):
        J[k].rotation_euler = (0, D(v if k in ('ch', 'hd') else (v if k[1] == 'L' else -v)), 0)
    for f, v in ((0, 0), (30, 0), (36, 14), (48, 14), (54, -14), (70, -14), (76, 0)):
        key(J['hd'], f, rotation_euler=(0, D(v * 0.5), D(v * 2)))
    ease_all(J['hd']); b = link('bd', None); b.location = (3.2, 0.55, -0.3); b.rotation_euler = (0, D(-4), 0); rbox('bdp', (2.0, 0.08, 1.55), (0, 0, 0), mat('pp', '#EFE6CE', 0.8), 0.02, b, sub=False); ik, rd = mat('crk', '#2B2F3A', 0.9), mat('crr', '#B3261E', 0.8)
    slab('bs', [(-0.62, 0.4), (0.62, 0.4), (0, -0.58)], 0.02, mat('cry', '#E2A52C', 0.8), b, (0, -0.06, 0), 0.004); rbox('bsc', (1.4, 0.03, 0.14), (0, -0.07, 0.42), mat('crb', '#8A4A1E', 0.8), 0.02, b, sub=False)
    for k, (x, z) in enumerate(((-0.25, 0.16), (0.25, 0.14), (0.0, -0.18))):
        cyl('bc%d' % k, 0.12, 0.03, (x, -0.085, z), rd, (D(90), 0, 0), 0.004, b, 20)
    cyl('lc', 0.03, 3, (3.2, 0.4, 5.1), mat('cd', '#101216', 0.5), (0, 0, 0), 0); cone('ls', 0.8, 0.5, (3.2, 0.4, 3.45), glaze(mat('lsm', '#1F4A3C', 0.35), 0.2), (0, 0, 0), None, 0.14); ball('lb', 0.18, (3.2, 0.4, 3.22), flat_mat('lbm', '#FFDFA0', 5))
    s = spot('lmp', (3.2, -0.6, 5.2), (3.2, 1.6, -0.6), 1, '#FFE2B0', 56, 0.5); snap_on(s, 2600, 0, 16); snap_on(spot('fr', (1.5, -7, 4), (3.2, 1, -0.3), 1, '#FFE2B0', 24, 0.6), 2400, 0, 16); spot('fill', (-5, -8, 4), (0, 2, 0), 700, '#8FB0FF', 70, 1.0); nm_([('SKETCHY', 5.0, -2.7, 1.5, 0.6), ('ALIBI', 3.7, -2.7, 0.1, 0.6)], metal('nmm', '#F0C46A', 0.3, 0.06)); snap_on(spot('nam', (-3, -9, 2), (-2.9, 0.6, 0.7), 1, '#FFE4B8', 40, 0.8), 1900, 0, 44); fly_in()


def t_medals():
    """A dark arena: three medals drop on their ribbons over a stone podium as the camera flashes go off in the stands."""
    hall('#141C34', '#1E2A4A', 0.12, False); st = stone_mat('pdm', '#4A4E5E', '#6E7284', 1.6, 0.2); rn = random.Random(5)
    for k, (x, h) in enumerate(((0, 1.9), (-2.7, 1.3), (2.7, 0.9))):
        rbox('pd%d' % k, (2.5, 2.2, h), (x, 0.6, -3 + h / 2), st, 0.06, sub=False)
    rbox('flr', (40, 20, 0.2), (0, 4, -3.1), mat('fl', '#0E1222', 0.5), 0.01, sub=False)
    for i in range(70):   # camera flashes across the dark stands
        b = ball('fx%d' % i, rn.uniform(0.04, 0.08), (rn.uniform(-11, 11), 7.5, rn.uniform(-1.5, 5.5)), flat_mat('fxm%d' % (i % 5), '#FFFFFF', 0.4)); f = rn.randrange(4, 80)
        key(b, f - 1, scale=(1, 1, 1)); key(b, f, scale=(3, 3, 3)); key(b, f + 3, scale=(1, 1, 1))
    rb = [mat('rb%d' % k, c, 0.6) for k, c in enumerate(('#B3261E', '#1F4FA8', '#E8E2D0'))]
    for k, (x, top, col, f) in enumerate(((0, -1.1, '#E8B23A', 26), (-2.7, -1.7, '#C9CED8', 14), (2.7, -2.1, '#B8733A', 20))):
        g = link('md%d' % k, None); g.rotation_mode = 'XYZ'; z = top + 1.05
        m = metal('mm%d' % k, col, 0.3, 0.18); cyl('mdd%d' % k, 0.62, 0.13, (0, 0, 0), m, (D(90), 0, 0), 0.03, g); cyl('mdi%d' % k, 0.42, 0.16, (0, -0.01, 0), metal('mi%d' % k, col, 0.4), (D(90), 0, 0), 0.02, g)
        for q in (-1, 1):
            r = rbox('rbn%d%d' % (k, q), (0.3, 0.03, 1.5), (q * 0.27, 0.02, 1.0), rb[(k + (q > 0)) % 3], 0.005, g, sub=False); r.rotation_euler = (0, D(q * 12), 0)
        key(g, f - 12, location=(x, 0.2, 10)); key(g, f, location=(x, 0.2, z - 0.15)); key(g, f + 4, location=(x, 0.2, z + 0.08)); key(g, f + 8, location=(x, 0.2, z))
        key(g, f, rotation_euler=(0, D(16), 0)); key(g, f + 10, rotation_euler=(0, D(-9), 0)); key(g, f + 22, rotation_euler=(0, D(5), 0)); key(g, f + 36, rotation_euler=(0, D(-2), 0)); key(g, 89, rotation_euler=(0, 0, D(6))); ease_all(g)
    for k, x in enumerate((-2.7, 0, 2.7)):
        snap_on(spot('pl%d' % k, (x, -1.5, 8), (x, 0.4, -1.4), 1, '#FFE8C0', 22, 0.5), 2600, 0, 8 + k * 6)
    spot('fill', (-6, -8, 4), (0, 2, 0), 600, '#7FA0FF', 70, 1.0); nm_([('MEDAL RUSH', 8.0, 0, 2.5, -0.6)]); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.7), 1, '#FFE4B8', 50, 0.8), 1500, 0, 44); fly_in()


def t_bumpoff():
    """A rooftop pool at night: three rubber rings drift, two crash together and the third spins away."""
    hall('#0C1830', '#142442', 0.12, False); wt = mat('pw', '#06303A', 0.05); wt.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = srgb('#0E7C8C'); wt.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.35
    rbox('wat', (18, 9, 0.2), (0, 1.8, -2.55), wt, 0.01, sub=False); tl = stone_mat('tile', '#BFC4C8', '#E2E4E2', 3, 0.1)
    for (x, y, sx, sy) in ((0, -2.85, 19, 0.9), (0, 6.4, 19, 0.9), (-9.4, 1.8, 0.9, 9.6), (9.4, 1.8, 0.9, 9.6)):
        rbox('rim%d%d' % (x, y), (sx, sy, 0.5), (x, y, -2.25), tl, 0.06, sub=False)
    rn = random.Random(3)
    bd = mat('bld', '#0A0F1E', 0.6); wl = [flat_mat('wn%d' % k, c, 1.4) for k, c in enumerate(('#FFC860', '#FFE2A0', '#9CC8FF'))]
    for i, (x, w, h) in enumerate(((-10, 3.2, 4.5), (-6.6, 2.6, 6.8), (-3.4, 3.4, 3.6), (0.2, 2.8, 7.6), (3.6, 3.0, 5.0), (7.0, 2.6, 6.2), (10.2, 3.4, 4.2))):   # the city behind
        rbox('bd%d' % i, (w, 1.0, h + 3), (x, 9.2, -2 + h / 2), bd, 0.02, sub=False)
        for r_ in range(int(h / 0.9)):
            for c_ in range(int(w / 0.7)):
                if rn.random() < 0.45: rbox('w%d_%d_%d' % (i, r_, c_), (0.26, 0.04, 0.36), (x - w / 2 + 0.45 + c_ * 0.7, 8.68, -1.4 + r_ * 0.9), wl[rn.randrange(3)], 0.005, sub=False)
    for k, (c, a, b_, f) in enumerate((('#FF5F57', (-6.5, 1.0), (-0.75, 1.0), 34), ('#2F8CFF', (6.5, 1.3), (0.75, 1.0), 34), ('#FFC83D', (1.6, 3.4), (3.6, 4.8), 44))):
        g = link('rg%d' % k, None); g.rotation_mode = 'XYZ'; torus('rt%d' % k, 1.05, 0.42, (0, 0, 0), shine('rm%d' % k, c, 0.3, 0, 0.05), (0, 0, 0), g)
        if k < 2:
            key(g, 0, location=(a[0], a[1], -2.25)); key(g, f, location=(b_[0], b_[1], -2.25)); key(g, f + 10, location=(b_[0] * 2.6, b_[1] + 0.4, -2.25)); key(g, 89, location=(b_[0] * 3.2, b_[1] + 0.6, -2.25))
            key(g, f, rotation_euler=(0, 0, 0)); key(g, f + 3, rotation_euler=(D(-12 if k else 12), D(10 if k else -10), 0)); key(g, f + 14, rotation_euler=(0, 0, D(40 if k else -40)))
        else:
            key(g, 0, location=(a[0], a[1], -2.25)); key(g, 89, location=(b_[0], b_[1], -2.25)); key(g, 0, rotation_euler=(0, 0, 0)); key(g, 89, rotation_euler=(0, 0, D(220)))
        ease_all(g)
    for k, x in enumerate((-5, 0, 5)):
        spot('uw%d' % k, (x, 1.8, -3.4), (x, 1.8, 3), 700, '#3FE0E8', 70, 1.0)
    snap_on(spot('key', (-4, -9, 7), (0, 1.2, -2.2), 1, '#FFE2C0', 50, 0.6), 2600, 120, 30); nm_([('BUMP OFF', 6.6, 0, 2.5, -0.6)]); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.7), 1, '#FFE4B8', 50, 0.8), 1500, 0, 44); fly_in()


def t_lob():
    """A snowy yard at night: two snow forts, a lantern, and snowballs arcing across between them."""
    hall('#0E1830', '#16244A', 0.16, False); sn = mat('snw', '#DCE6F4', 0.7); sb = mat('snb', '#B8C6DC', 0.75); rn = random.Random(9)
    rbox('gnd', (40, 20, 0.4), (0, 4, -3.0), sn, 0.02, sub=False)
    for i in range(9):
        b = ball('drift%d' % i, rn.uniform(1.2, 2.4), (rn.uniform(-12, 12), rn.uniform(5, 9), -3.2), sn); b.scale = (1.6, 1, 0.45)
    for q in (-1, 1):
        for r in range(3):
            for c in range(4 - r):
                rbox('fb%d%d%d' % (q, r, c), (1.0, 0.8, 0.55), (q * 5.2 + (c - (3 - r) / 2) * 1.04, 0.6, -2.5 + r * 0.56), sb, 0.18, sub=False)
    for i, (q, f) in enumerate(((-1, 6), (1, 18), (-1, 30), (1, 40), (-1, 54))):
        o = ball('sb%d' % i, 0.26, (0, 0, 0), sn); x0, x1 = q * 4.6, -q * 4.8
        for t in range(0, 31, 3):
            u = t / 30; key(o, f + t, location=(x0 + (x1 - x0) * u, 0.4, -1.4 + 5.2 * u * (1 - u) * 2))
        key(o, f + 31, scale=(1, 1, 1)); key(o, f + 33, scale=(2.2, 2.2, 0.3)); key(o, f - 1, scale=(0.01, 0.01, 0.01)); key(o, f, scale=(1, 1, 1))
    for i in range(10):
        x = -11 + i * 2.4 + rn.uniform(-0.5, 0.5); h = rn.uniform(2.6, 4.4); cone('pn%d' % i, h * 0.34, h, (x, 6.5, -2.8 + h / 2), mat('pine', '#163828', 0.7), (0, 0, 0), None, 0); cone('ps%d' % i, h * 0.2, h * 0.3, (x, 6.4, -2.8 + h * 0.8), sn, (0, 0, 0), None, 0)
    for i in range(80):
        ball('fl%d' % i, rn.uniform(0.02, 0.05), (rn.uniform(-10, 10), rn.uniform(-1, 7), rn.uniform(-2, 6)), flat_mat('flm', '#FFFFFF', 1.2))
    cyl('lp', 0.06, 3.4, (0, 3.2, -1.4), metal('lpm', '#2A2A30', 0.4), (0, 0, 0), 0.01); rbox('lh', (0.5, 0.5, 0.6), (0, 3.2, 0.5), glaze(mat('lgm', '#FFC860', 0.3), 0.2), 0.05, sub=False); ball('lb', 0.18, (0, 3.2, 0.5), flat_mat('lbm', '#FFD890', 6))
    spot('lamp', (0, 3.2, 0.4), (0, 1, -3), 900, '#FFC070', 120, 1.0); spot('moon', (-5, 6, 9), (0, 0, -2), 2400, '#9CC0FF', 70, 1.0); snap_on(spot('key', (-4, -9, 6), (0, 0.6, -1.8), 1, '#FFE4C8', 56, 0.6), 2000, 200, 20)
    nm_([('LOB SQUAD', 7.2, 0, 2.5, -0.6)], metal('nmi', '#E4F4FF', 0.22, 0.1)); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.7), 1, '#FFFFFF', 50, 0.8), 1500, 0, 44); fly_in()


def t_groan():
    """A little town at night: the diner's neon buzzes, a street lamp flickers and green hands pop up from the lawn."""
    hall('#0E1A14', '#16261C', 0.12, False); rn = random.Random(11)
    rbox('gnd', (40, 20, 0.4), (0, 4, -3.0), mat('grs', '#17261A', 0.9), 0.02, sub=False); rbox('road', (40, 2.0, 0.42), (0, -1.6, -2.99), mat('rd', '#202228', 0.7), 0.02, sub=False)
    wl = flat_mat('dw', '#FFD890', 1.6); dk = mat('hs', '#141A1E', 0.7)
    rbox('din', (6.4, 2.6, 2.8), (0, 5.0, -1.6), mat('dnm', '#B9B4A6', 0.5), 0.08, sub=False); rbox('dst', (6.5, 2.7, 0.35), (0, 5.0, -2.2), mat('dsr', '#9E2A24', 0.5), 0.04, sub=False)
    for k in range(4):
        rbox('dwn%d' % k, (1.0, 0.05, 0.9), (-2.4 + k * 1.6 + (0.5 if k > 1 else 0) - (0 if k < 2 else 0.5), 3.66, -1.2), wl, 0.02, sub=False)
    rbox('dor', (0.9, 0.06, 1.5), (0, 3.66, -1.85), mat('drm', '#C8352C', 0.5), 0.03, sub=False)
    ne = flat_mat('neon', '#7CFF9A', 0.2); sg = rbox('sgn', (3.6, 0.12, 0.7), (0, 3.7, 0.45), ne, 0.05, sub=False)
    m = sg.active_material.node_tree.nodes; em = [n for n in m if n.type == 'EMISSION'][0] if any(n.type == 'EMISSION' for n in m) else None
    if em:
        for f, v in ((0, 0.2), (14, 0.2), (15, 3.2), (17, 0.4), (19, 3.2), (24, 0.6), (25, 3.4), (89, 3.4)):
            em.inputs['Strength'].default_value = v; em.inputs['Strength'].keyframe_insert('default_value', frame=f)
    for i, (x, w, h) in enumerate(((-8.4, 3.0, 3.4), (-5.0, 2.6, 2.6), (5.0, 2.8, 3.0), (8.4, 3.2, 3.8))):   # houses either side
        rbox('hb%d' % i, (w, 2.4, h), (x, 6.0, -3 + h / 2), dk, 0.03, sub=False); r = cone('hr%d' % i, w * 0.8, 1.4, (x, 6.0, -3 + h + 0.7), mat('rf', '#2A1E1E', 0.7), (0, 0, D(45)), None, 0, 4)
        for c in range(2):
            if rn.random() < 0.8: rbox('hw%d%d' % (i, c), (0.5, 0.05, 0.6), (x - w / 4 + c * w / 2, 4.78, -3 + h * 0.55), wl, 0.01, sub=False)
    cyl('lp', 0.07, 3.6, (-3.6, 1.0, -1.2), metal('lpm', '#2A2A30', 0.4), (0, 0, 0), 0.01); ball('lpb', 0.22, (-3.6, 1.0, 0.65), flat_mat('lpl', '#FFE0A0', 5))
    l = spot('lamp', (-3.6, 1.0, 0.5), (-3.6, 0.6, -3), 1, '#FFD080', 110, 1.0)
    for f, v in ((0, 0), (8, 0), (9, 900), (12, 120), (14, 900), (40, 900), (41, 200), (43, 900), (66, 900), (67, 300), (69, 900), (89, 900)):
        l.data.energy = v; l.data.keyframe_insert('energy', frame=f)
    ease_all(l.data, 'CONSTANT')
    gr, dt = mat('zg', '#7FB86A', 0.6), mat('dirt', '#3A2C20', 0.9)
    for k, (x, y, f) in enumerate(((-6.0, -0.2, 22), (1.8, 0.4, 32), (5.8, -0.4, 42))):
        b = ball('md%d' % k, 0.9, (x, y, -2.85), dt); b.scale = (1.3, 0.9, 0.35)
        g = link('arm%d' % k, None); g.rotation_mode = 'XYZ'; cyl('ar%d' % k, 0.16, 1.4, (0, 0, 0.7), gr, (0, 0, 0), 0.03, g); ball('hd%d' % k, 0.28, (0, 0, 1.5), gr, g)
        for q in range(4):
            cyl('fg%d%d' % (k, q), 0.06, 0.4, ((q - 1.5) * 0.13, 0, 1.78), gr, (0, D((q - 1.5) * 12), 0), 0.02, g)
        key(g, f - 1, location=(x, y, -4.6)); key(g, f + 6, location=(x, y, -2.75)); key(g, f + 9, location=(x, y, -2.95))
        for t in range(f + 9, 90, 10):
            key(g, t, rotation_euler=(0, D(14 if (t // 10) % 2 else -14), 0))
        ease_all(g)
    spot('moon', (5, 8, 9), (0, 2, -2), 1600, '#9CC8B0', 70, 1.0); snap_on(spot('key', (-4, -9, 6), (0, 2, -1.8), 1, '#E8F0D8', 56, 0.6), 1800, 150, 18)
    nm_([('GROAN TOWN', 8.0, 0, 2.5, -0.6)], metal('nmz', '#B8D88A', 0.3, 0.08)); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.7), 1, '#F0FFE0', 50, 0.8), 1500, 0, 44); fly_in()


def t_bridge():
    """A canyon at night: a truck's headlights pull up to the edge just as the plank bridge drops into the river."""
    hall('#0C1426', '#142038', 0.14, False); st = stone_mat('clf', '#4A4E52', '#6C7074', 1.4, 0.3); rn = random.Random(13)
    asp, yl = mat('asp', '#1E2026', 0.6), flat_mat('yl', '#E8C040', 1.0)
    for q in (-1, 1):
        rbox('cl%d' % q, (9, 6, 5), (q * 8.0, 2, -3.2), st, 0.1, sub=False); rbox('rd%d' % q, (9, 1.8, 0.12), (q * 8.0, 0.6, -0.65), asp, 0.01, sub=False)
        for d in range(5):
            rbox('ln%d%d' % (q, d), (0.7, 0.12, 0.02), (q * (4.4 + d * 1.6), 0.6, -0.58), yl, 0.005, sub=False)
    wt = mat('rv', '#062030', 0.05); wt.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = srgb('#0E4C70'); wt.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.4
    rbox('riv', (8, 8, 0.2), (0, 2, -2.7), wt, 0.01, sub=False)
    for q in (-1, 1):
        for y in (1.6,):
            cyl('bp%d%d' % (q, y * 10), 0.1, 1.2, (q * 3.4, y, -0.1), mat('bpm', '#5A3A20', 0.7), (0, 0, 0), 0.02)
        s_ = rbox('stb%d' % q, (0.9, 1.8, 0.16), (q * 3.25, 0.6, -1.05), wood_mat('pk2', '#8A5A2E', '#B98048', 1.6, 0.5, True), 0.03, sub=False); s_.rotation_euler = (0, D(q * 70), 0)
    wd = wood_mat('pk', '#8A5A2E', '#B98048', 1.6, 0.5, True)
    for k in range(7):
        x = -3.0 + k * 1.0; p = rbox('pl%d' % k, (0.9, 1.8, 0.16), (x, 0.6, -0.7), wd, 0.03, sub=False); p.rotation_mode = 'XYZ'; f = 44 + rn.choice((0, 2, 4, 6)) + abs(k - 3)
        key(p, f, location=(x, 0.6, -0.7), rotation_euler=(0, 0, 0)); key(p, f + 14, location=(x + rn.uniform(-0.6, 0.6), 0.6 + rn.uniform(-0.6, 0.6), -2.5), rotation_euler=(D(rn.uniform(-60, 60)), D(rn.uniform(-90, 90)), 0)); key(p, 89, location=(x, 0.9 + rn.uniform(-0.8, 1.2), -2.4), rotation_euler=(D(rn.choice((-1, 1)) * rn.uniform(18, 30)), D(rn.uniform(-35, 35)), D(rn.uniform(-40, 40))))
        sp = ball('sp%d' % k, 0.25, (x, 0.6, -2.5), flat_mat('spm', '#DDEEFF', 1.2)); key(sp, f + 13, scale=(0.01, 0.01, 0.01)); key(sp, f + 15, scale=(1.5, 1.5, 0.7)); key(sp, f + 20, scale=(0.01, 0.01, 0.01))
    g = link('trk', None); bd, wh = mat('tb', '#D8DCE2', 0.4), mat('tw', '#16181C', 0.6)
    rbox('tbd', (2.4, 1.5, 1.3), (-0.3, 0, 0.95), bd, 0.1, g, sub=False); rbox('tcb', (1.1, 1.5, 0.9), (1.4, 0, 0.75), mat('tc', '#C8423A', 0.4), 0.1, g, sub=False)
    for x in (-0.9, 1.3):
        for y in (-0.8, 0.8):
            cyl('wh%d%d' % (x * 10, y * 10), 0.36, 0.3, (x, y, 0.36), wh, (D(90), 0, 0), 0.05, g, 24)
    for y in (-0.5, 0.5):
        ball('hl%d' % (y * 10), 0.14, (1.96, y, 0.6), flat_mat('hlm', '#FFF4D0', 8), g)
    for y in (-0.5, 0.5):
        h = spot('hb%d' % (y * 10), (2.0, y, 0.6), (8, y, 0.3), 1200, '#FFF0C8', 40, 0.7); h.parent = g
    key(g, 0, location=(-14, 0.6, -0.6)); key(g, 34, location=(-5.9, 0.6, -0.6)); key(g, 0, rotation_euler=(0, 0, 0)); key(g, 34, rotation_euler=(0, D(-5), 0)); key(g, 40, rotation_euler=(0, D(2), 0)); key(g, 46, rotation_euler=(0, 0, 0)); ease_all(g)
    for i in range(12):
        x = rn.choice((-1, 1)) * rn.uniform(4, 12); h = rn.uniform(2.2, 3.8); cone('pn%d' % i, h * 0.32, h, (x, rn.uniform(3.4, 4.6), -0.7 + h / 2), mat('pine', '#14301F', 0.7), (0, 0, 0), None, 0)
    for i in range(7):
        cone('mt%d' % i, rn.uniform(3, 5), rn.uniform(3, 5.5), (-12 + i * 4 + rn.uniform(-1, 1), 11, -0.7), mat('mtm', '#1C2A4A', 0.9), (0, 0, 0), None, 0, 5)
    for i in range(60):
        ball('str%d' % i, rn.uniform(0.02, 0.04), (rn.uniform(-12, 12), 9, rn.uniform(0, 7)), flat_mat('stm', '#FFFFFF', 1.4))
    spot('moon', (-5, 6, 9), (0, 0, -2), 2600, '#9CB8FF', 70, 1.0); snap_on(spot('key', (-4, -9, 6), (0, 0.6, -1.5), 1, '#FFE4C8', 56, 0.6), 2200, 150, 20)
    nm_([('BRIDGE OUT', 7.6, 0, 2.5, -0.6)]); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.7), 1, '#FFE4B8', 50, 0.8), 1500, 0, 44); fly_in()


def t_getaway():
    """A museum after hours: red laser beams sweep the marble hall while a gold frame waits on its plinth."""
    hall('#120E16', '#1E1824', 0.1, False); rn = random.Random(17)
    rbox('flr', (40, 20, 0.2), (0, 4, -3.1), mat('mbl', '#16141C', 0.12), 0.01, sub=False); rbox('bw', (40, 0.4, 14), (0, 6.5, 3), mat('bwm', '#18241E', 0.8), 0.02, sub=False)
    rbox('bwt', (40, 0.5, 0.18), (0, 6.2, -1.4), metal('trm', '#8E2A22', 0.5), 0.01, sub=False); col = stone_mat('cl', '#C8C2BA', '#E6E0D8', 2.4, 0.1)
    for x in (-7.5, -4.2, 4.2, 7.5):
        cyl('cl%d' % x, 0.5, 9, (x, 4.6, 1.4), col, (0, 0, 0), 0.02, None, 24); rbox('cb%d' % x, (1.4, 1.4, 0.5), (x, 4.6, -2.75), col, 0.05, sub=False)
    st = stone_mat('pl', '#3A3640', '#55505C', 1.6, 0.2); rbox('pln', (1.8, 1.8, 1.7), (0, 2.2, -2.15), st, 0.06, sub=False)
    g = link('frm', None); g.location = (0, 2.2, -0.35); gd = metal('fgd', '#D4A040', 0.25, 0.05)
    rbox('fo', (2.6, 0.2, 1.9), (0, 0, 0), gd, 0.04, g, sub=False); rbox('fp', (2.2, 0.06, 1.5), (0, -0.09, 0), mat('pnt', '#2C2E5A', 0.8), 0.01, g, sub=False)
    cyl('mn', 0.24, 0.02, (0.45, -0.13, 0.3), flat_mat('mnm', '#F4EFD8', 1.6), (D(90), 0, 0), 0.005, g, 24)
    for k in range(3):
        rbox('wv%d' % k, (0.9 - k * 0.15, 0.02, 0.05), (-0.2 + k * 0.1, -0.13, -0.3 - k * 0.15), flat_mat('wvm', '#C8C4E0', 0.8), 0.004, g, sub=False)
    rp = mat('vel', '#7A1420', 0.6); br = metal('brs', '#C9953A', 0.3)
    for x in (-3.2, -1.1, 1.1, 3.2):
        cyl('pst%d' % x, 0.08, 1.2, (x, 0.2, -2.4), br, (0, 0, 0), 0.01); ball('pk%d' % x, 0.13, (x, 0.2, -1.78), br)
    for a, b in ((-3.2, -1.1), (1.1, 3.2)):
        r = cyl('rp%d' % a, 0.06, b - a, ((a + b) / 2, 0.2, -2.05), rp, (0, D(90), 0), 0.01)
    lz = flat_mat('lzr', '#FF3030', 5)
    for k, (z, y, ph) in enumerate(((-2.4, 0.9, 0), (-1.7, 1.4, 18), (-1.0, 3.2, 9), (-2.0, 4.0, 27))):
        b = cyl('lz%d' % k, 0.025, 26, (0, y, z), lz, (0, D(90), 0), 0, None, 8); b.rotation_mode = 'XYZ'
        for t in range(-ph, 100, 36):
            key(b, max(t, 0) if t < 0 else t, rotation_euler=(0, D(90 + (7 if (t // 36) % 2 else -7)), 0))
        ease_all(b)
        spot('lzg%d' % k, (0, y - 0.4, z + 0.3), (0, y, -3.1), 120, '#FF2020', 120, 1.0)
    snap_on(spot('frs', (0, -1, 6), (0, 2.2, -0.4), 1, '#FFE8C0', 20, 0.4), 3000, 0, 14); spot('fill', (-6, -8, 4), (0, 2, 0), 500, '#8FA0FF', 70, 1.0)
    nm_([('SLOW GETAWAY', 8.6, 0, 2.5, -0.6)]); snap_on(spot('nam', (0, -9, 1), (0, 0, 2.7), 1, '#FFE4B8', 50, 0.8), 1500, 0, 44); fly_in()
