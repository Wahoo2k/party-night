# The two endings of a game played as one team against the TV (23 Dec): the set gives up (c_coopwin) or gloats (c_cooplose).
# The TV stands at the left; the right two thirds stay clear for the score. 100 frames; the last ones are calm, so the video can stop on them.


def coop_set():
    """A stubborn old wooden television with a face, on a stone plinth, in a dark hall. Returns the set, its eyes and its mouth."""
    hall('#16121E', '#241C30', 0.1, False); sc.frame_start, sc.frame_end = 0, 99; sc.camera.location = (-0.3, -16.4, 0.05)
    rbox('flr', (40, 20, 0.2), (0, 4, -3.1), mat('fl', '#120F1A', 0.35), 0.01, sub=False)
    rbox('pln', (4.1, 2.4, 0.9), (-3.6, 0.8, -2.6), stone_mat('pls', '#3A3642', '#5A5464', 1.6, 0.25), 0.07, sub=False)
    g = link('tvs', None); g.location = (-3.6, 0.6, -0.72); g.rotation_mode = 'XYZ'
    wd = W_('#4A2A16', '#7E4E28', 0.6) if 'W_' in globals() else stone_mat('tvw', '#4A2A16', '#7E4E28', 1.2, 0.1); br = metal('brs', '#C9953A', 0.28)
    rbox('box', (3.5, 1.5, 2.6), (0, 0, 0), wd, 0.16, g); rbox('bez', (2.62, 0.2, 2.06), (-0.32, -0.72, 0.03), mat('bz', '#17141C', 0.35), 0.16, g)
    scr = shine('scr', '#0E2A38', 0.12, 0, 0.5); rbox('scn', (2.34, 0.16, 1.78), (-0.32, -0.8, 0.03), scr, 0.3, g)
    for k, z in enumerate((0.62, 0.02)):
        cyl('kn%d' % k, 0.2, 0.2, (1.36, -0.82, z), br, (D(90), 0, 0), 0.03, g); rbox('kt%d' % k, (0.05, 0.05, 0.3), (1.36, -0.94, z), mat('ktm', '#2A1A0C', 0.5), 0.01, g, sub=False)
    for k in range(5):
        rbox('gr%d' % k, (0.5, 0.05, 0.05), (1.36, -0.77, -0.42 - k * 0.13), br, 0.01, g, sub=False)
    for q in (-1, 1):
        rbox('ft%d' % q, (0.3, 1.1, 0.16), (q * 1.3, 0, -1.36), mat('ftm', '#1A120C', 0.6), 0.03, g, sub=False)
    ears = []
    for q in (-1, 1):
        e = link('ear%d' % q, None); e.parent = g; e.location = (q * 0.14, 0.1, 1.3); e.rotation_mode = 'XYZ'; e.rotation_euler = (0, D(q * 28), 0); ears.append(e)
        cyl('rod%d' % q, 0.03, 1.5, (0, 0, 0.75), metal('rdm', '#C8CCD4', 0.25), (0, 0, 0), 0, e, 12); ball('tip%d' % q, 0.08, (0, 0, 1.5), br, e)
    ball('hub', 0.2, (0, 0.1, 1.3), mat('hb', '#17141C', 0.4), g)
    glow = flat_mat('eye', '#8FF0FF', 1.5); face = link('fce', None); face.parent = g; face.location = (-0.32, -0.94, 0.03)
    snap_on(spot('key', (-1.5, -7, 6), (-3.6, 0.4, -0.9), 1, '#FFE2B8', 30, 0.6), 2600, 0, 4); spot('rim', (-8.5, 5, 4), (-3.6, 0.6, -0.4), 1500, '#7F9CFF', 40, 0.8); spot('fill', (6, -8, 4), (0, 2, 0), 300, '#8FA0FF', 70, 1.0); spot('wsh', (3.5, 3, -2.6), (2.5, 9, 3.5), 900, '#6A54A8', 110, 1.0)
    return g, face, glow, ears, scr


def bar(name, a, b, w, m, parent):
    """A straight glowing line on the screen, from a to b."""
    dx, dz = b[0] - a[0], b[1] - a[1]
    e = link(name, None); e.parent = parent; e.location = ((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); e.rotation_mode = 'XYZ'; e.rotation_euler = (0, -math.atan2(dz, dx), 0)
    rbox(name + 'b', (math.hypot(dx, dz) + w, 0.02, w), (0, 0, 0), m, 0.008, e, sub=False); return e


def show_from(o, f, until=None):
    key(o, 0, scale=(0.001,) * 3); key(o, f - 1, scale=(0.001,) * 3); key(o, f, scale=(1, 1, 1))
    if until:
        key(o, until - 1, scale=(1, 1, 1)); key(o, until, scale=(0.001,) * 3)
    ease_all(o, 'CONSTANT')


def angry(face, glow, until=None):
    """Its game face: slanted eyes and a flat mouth."""
    p = link('ang', None); p.parent = face
    for q in (-1, 1):
        bar('ab%d' % q, (q * 0.72, 0.5), (q * 0.26, 0.28), 0.1, glow, p); rbox('ae%d' % q, (0.24, 0.02, 0.24), (q * 0.46, 0, 0.12), glow, 0.05, p, sub=False)
    bar('am', (-0.34, -0.4), (0.34, -0.4), 0.09, glow, p)
    if until:
        key(p, 0, scale=(1, 1, 1)); key(p, until - 1, scale=(1, 1, 1)); key(p, until, scale=(0.001,) * 3); ease_all(p, 'CONSTANT')
    return p


def c_coopwin():
    """The room wins: the set shudders, its screen cracks, its ears droop, and a white flag comes up from behind it."""
    g, face, glow, ears, scr = coop_set(); H = 14; angry(face, glow, H); p = link('ko', None); p.parent = face
    for q in (-1, 1):
        for s_ in (-1, 1):
            bar('x%d%d' % (q, s_), (q * 0.48 - 0.17, 0.2 - s_ * 0.17), (q * 0.48 + 0.17, 0.2 + s_ * 0.17), 0.09, glow, p)
    pts = [(-0.4, -0.42), (-0.2, -0.32), (0, -0.42), (0.2, -0.32), (0.4, -0.42)]
    for k in range(4):
        bar('wm%d' % k, pts[k], pts[k + 1], 0.08, glow, p)
    show_from(p, H); ck = flat_mat('crk', '#E8F6FF', 0.9); rn = random.Random(6); c0 = (0.62, 0.42)
    for k in range(7):
        a_ = k * 0.9 + 0.3; x, z = c0
        for j in range(3):
            n = (max(-1.1, min(1.1, x + math.cos(a_) * rn.uniform(0.14, 0.3))), max(-0.82, min(0.82, z + math.sin(a_) * rn.uniform(0.12, 0.26)))); show_from(bar('ck%d%d' % (k, j), (x, z), n, 0.022, ck, face), H + j); x, z = n; a_ += rn.uniform(-0.6, 0.6)
    b = scr.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    for f, v in ((0, 0.5), (H - 1, 0.5), (H, 4), (H + 3, 0.1), (H + 6, 1.2), (H + 9, 0.15), (99, 0.15)):
        b.default_value = v; b.keyframe_insert('default_value', frame=f)
    for f, a_ in ((0, 0), (H - 1, 0), (H + 1, -7), (H + 4, 5), (H + 8, -3), (H + 13, 2.5), (99, 2.5)):
        key(g, f, rotation_euler=(0, D(a_), 0))
    ease_all(g)
    for q, e in zip((-1, 1), ears):
        for f, a_ in ((0, 28), (H, 28), (H + 6, 92), (H + 11, 78), (H + 17, 86), (99, 86)):
            key(e, f, rotation_euler=(0, D(q * a_), 0))
        ease_all(e)
    fl = link('flg', None); fl.rotation_mode = 'XYZ'; cyl('fp', 0.05, 3.4, (0, 0, 0), W_('#6A4424', '#A87A48', 0.6), (0, 0, 0), 0.01, fl, 16); ball('ftp', 0.1, (0, 0, 1.75), metal('ftm2', '#C9953A', 0.3), fl)
    cl = mat('clo', '#F1ECDF', 0.85); n = 14; W, Hh = 1.7, 1.05; vs = [(0.04 + W * i / n, 0, 1.6 - Hh * j) for j in (0, 1) for i in range(n + 1)]; me = bpy.data.meshes.new('cloth')
    me.from_pydata(vs, [], [(i, i + 1, i + n + 2, i + n + 1) for i in range(n)]); me.materials.append(cl); o = link('cloth', me); o.parent = fl; o.modifiers.new('t', 'SOLIDIFY').thickness = 0.03; o.shape_key_add(name='b')
    for f in range(0, 100, 5):   # the cloth ripples, and dies down
        k = o.shape_key_add(name='r%d' % f); amp = 0.16 if f < 70 else 0.16 - (f - 70) / 30 * 0.06
        for j in (0, 1):
            for i in range(n + 1):
                u = i / n; v = k.data[j * (n + 1) + i]; v.co = (vs[i][0], amp * u * math.sin(u * 7 - f * 0.32), vs[j * (n + 1) + i][2] - 0.12 * u * u)
        for ff, val in ((f - 5, 0), (f, 1), (f + 5, 0)):
            if 0 <= ff <= 99:
                k.value = val; k.keyframe_insert('value', frame=ff)
    X = -2.75
    key(fl, 0, location=(X, 1.75, -5.4), rotation_euler=(0, D(8), 0)); key(fl, H + 14, location=(X, 1.75, -5.4)); key(fl, H + 26, location=(X, 1.75, 1.15)); key(fl, H + 31, location=(X, 1.75, 0.95))
    for f, a_ in ((H + 26, 8), (H + 36, -9), (H + 48, 9), (H + 60, -5), (H + 72, 4), (99, 3)):
        key(fl, f, rotation_euler=(0, D(a_), 0))
    ease_all(fl); snap_on(spot('flgl', (-1.0, -6, 3.5), (-2.0, 1.75, 2.0), 1, '#FFF0D8', 30, 0.8), 1500, 0, H + 18); sm = [shine('sp%d' % i, c, 0.5, 0, 2.5) for i, c in enumerate(('#FFD890', '#8FF0FF'))]
    for i in range(26):   # sparks from the crack
        o = ball('sk%d' % i, rn.uniform(0.015, 0.035), (0, 0, 0), sm[i % 2]); p0 = Vector((-3.3, -0.45, -0.3)); vx, vz = rn.uniform(-2.2, 2.6), rn.uniform(0.6, 2.8); key(o, 0, scale=(0.001,) * 3); key(o, H - 1, location=p0, scale=(0.001,) * 3)
        for t in range(0, 25, 4):
            u = t / 24; key(o, H + t, location=p0 + Vector((vx * u, -0.3 * u, vz * u - 4.2 * u * u)), scale=(1 - u * 0.9,) * 3)
        key(o, H + 26, scale=(0.001,) * 3)


def c_cooplose():
    """The TV wins: a wide grin lights up and a small gold crown drops onto it."""
    g, face, glow, ears, scr = coop_set(); H = 10; angry(face, glow, H); p = link('grn', None); p.parent = face
    for q in (-1, 1):
        for k in range(3):
            x = q * 0.48; a0, a1 = PI * k / 3, PI * (k + 1) / 3; bar('ge%d%d' % (q, k), (x + 0.2 * math.cos(a0), 0.16 + 0.2 * math.sin(a0)), (x + 0.2 * math.cos(a1), 0.16 + 0.2 * math.sin(a1)), 0.09, glow, p)
    N = 8; top = [(-0.66 + 1.32 * k / N, -0.24) for k in range(N + 1)]
    for k in range(N):
        a0, a1 = PI * k / N, PI * (k + 1) / N; bar('gm%d' % k, (-0.66 * math.cos(a0), -0.24 - 0.42 * math.sin(a0)), (-0.66 * math.cos(a1), -0.24 - 0.42 * math.sin(a1)), 0.08, glow, p)
    bar('gt', top[0], top[-1], 0.08, glow, p); show_from(p, H)
    for f, z, a_ in ((0, 0, 0), (H, 0, 0), (H + 4, 0.18, -3), (H + 8, 0, 3), (H + 12, 0.14, -3), (H + 16, 0, 0), (58, 0, 0), (61, -0.03, 0), (66, 0, 0), (99, 0, 0)):
        key(g, f, location=(-3.6, 0.6, -0.72 + z), rotation_euler=(0, D(a_), 0))
    ease_all(g); c = link('crw', None); c.rotation_mode = 'XYZ'; gd = metal('crg', '#E2AE3C', 0.2); R = 0.66
    torus('cr0', R, 0.09, (0, 0, 0), gd, (0, 0, 0), c); torus('cr1', R, 0.05, (0, 0, 0.26), gd, (0, 0, 0), c); cyl('crb', R, 0.3, (0, 0, 0.12), gd, (0, 0, 0), 0, c, 48)
    for k in range(8):
        a_ = k * PI / 4; x, y = R * math.cos(a_), R * math.sin(a_); cone('cp%d' % k, 0.2, 0.55, (x, y, 0.5), gd, (0, 0, 0), c, 0.02, 12); ball('cb%d' % k, 0.085, (x, y, 0.8), shine('rub', '#C4182C', 0.12, 0.1, 0.35), c)
    for q, e in zip((-1, 1), ears):   # the ears part to make room for it
        for f, a_ in ((0, 28), (H + 16, 28), (H + 28, 62), (99, 62)):
            key(e, f, rotation_euler=(0, D(q * a_), 0))
        ease_all(e)
    c.scale = (1, 1, 1); Z = 0.72
    for f, z, a_ in ((0, 6, -20), (40, 6, -20), (58, Z, 6), (63, Z + 0.22, -5), (68, Z, 3), (74, Z, 4), (99, Z, 4)):
        key(c, f, location=(-3.6, 0.55, z), rotation_euler=(0, D(a_), D(f * 0.9)))
    ease_all(c); snap_on(spot('crl', (-3.6, -3, 7), (-3.6, 0.55, Z), 1, '#FFE8B0', 18, 0.6), 1500, 0, 56)


def c_crewend():
    """Hint Squad's ending: one wide stage comes up for the whole squad, and the five flashlights swing in until their beams make one bright pool on the wall."""
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.03; sc.frame_start, sc.frame_end = 0, 99; sc.camera.location = (0, -16.4, 0.05)
    rbox('wall', (34, 0.4, 18), (0, 2.6, 1), stone_mat('wl', '#3E3A52', '#6A6584', 1.2, 0.5), 0.01, sub=False)
    ste, edge = stone_mat('stg', '#2C3358', '#4C5788', 1.4, 0.15), metal('edg', '#C9CED6', 0.25); g = link('stage', None)
    rbox('sb', (12.4, 2.6, 2.4), (0, 0, -1.2), ste, 0.06, g, sub=False); rbox('st', (12.7, 2.8, 0.16), (0, 0, 0.0), edge, 0.05, g, sub=False)
    for k in range(9):
        cyl('sr%d' % k, 0.09, 0.08, ((k - 4) * 1.45, -1.34, -0.34), edge, (D(90), 0, 0), 0.02, g)
    Z = -2.02
    for f, z in ((0, Z - 2.9), (4, Z - 2.9), (20, Z + 0.16), (25, Z - 0.05), (29, Z), (99, Z)):
        key(g, f, location=(0, 0.4, z))
    ease_all(g)
    C = ('#FFC23D', '#FF6A5E', '#E9F0FF', '#3BD6B8', '#5E9BFF'); LC = ('#FFF0CC', '#FFD9CC', '#F4F6FF', '#D0FFF0', '#CFE0FF'); bx = (-4.1, -2.05, 0, 2.05, 4.1)
    off = ((-1.5, 0.35), (-0.7, -0.25), (0, 0.2), (0.7, -0.25), (1.5, 0.35))   # nearly one spot: together they make a wide pool
    for i in range(5):
        p0 = Vector((bx[i], -3.4, -2.85)); t1 = Vector((off[i][0], 2.4, 1.35 + off[i][1])); f = 14 + i * 7; b = mat('bd%d' % i, C[i], 0.3); q = link('g%d' % i, None); q.location = p0; q.rotation_mode = 'XYZ'; s = -1 if i < 2 else 1 if i > 2 else (0.4)
        aim = lambda t: (t - p0).to_track_quat('Z', 'Y').to_euler()
        for fr, t in ((0, Vector((bx[i] + s * 3.4, 2.4, 2.6))), (f, Vector((bx[i] + s * 3.4, 2.4, 2.6))), (f + 13, t1 + Vector((-s * 0.7, 0, 0.2))), (f + 20, t1), (99, t1)):
            key(q, fr, rotation_euler=aim(t))
        ease_all(q)
        cyl('tb%d' % i, 0.25, 1.6, (0, 0, -0.65), b, (0, 0, 0), 0.05, q); cone('th%d' % i, 0.26, 0.5, (0, 0, 0.36), b, (0, 0, 0), q, 0.44, 40); torus('tr%d' % i, 0.43, 0.06, (0, 0, 0.6), metal('rm%d' % i, '#C9CED6', 0.2), (0, 0, 0), q)
        lm = flat_mat('ln%d' % i, '#FFF6E0', 1); lit(lm, [(0, 0.02), (f, 0.02), (f + 1, 8), (f + 2, 0.2), (f + 4, 8)]); cyl('tl%d' % i, 0.37, 0.04, (0, 0, 0.58), lm, (0, 0, 0), 0.01, q)
        l = bpy.data.lights.new('sl%d' % i, 'SPOT'); l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = srgb(LC[i])[:3], D(27), 0.55, 0.05; lo = link('sl%d' % i, l); lo.parent = q; lo.location = (0, 0, 0.7); lo.rotation_euler = (D(180), 0, 0)
        for fr, v in ((0, 0), (f, 0), (f + 1, 2200), (f + 2, 60), (f + 4, 2600), (58, 2600), (62, 4600), (72, 3300), (99, 3300)):
            l.energy = v; l.keyframe_insert('energy', frame=fr)
        c = cone('bc%d' % i, 0.38, 5.4, (0, 0, 3.4), glow_mat('bm%d' % i, C[i], 0.1), (0, 0, 0), q, 1.5, 48); no_light(c); key(c, f - 1, scale=(0.001,) * 3); key(c, f, scale=(1, 1, 1)); ease_all(c, 'CONSTANT')
    snap_on(spot('fr', (0, -9, 1.5), (0, -1.5, -3.2), 1, '#FFE8C8', 78, 0.8), 2600, 200, 8); spot('rim', (0, 1.6, 6), (0, 0.2, -2.0), 500, '#8F9CFF', 90, 0.9)
