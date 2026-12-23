# The shared moments in the dark look of the games (23 Dec), in place of the bright ones in scenes.py: same lengths and the same
# places for the words the page draws live, so nothing in js/tv.js had to move. m_countdown, m_timesup, m_showcard, m_versus, m_bkchamp.
# Plain camera (stone.py): x about -5.8 to 5.8, z -3.2 to 3.3 at y 0.


def m_hall(n, wall='#1A1A33', wall2='#2A2A4A', world=0.12):
    st2 = hall(wall, wall2, world); sc.frame_start, sc.frame_end = 0, n - 1; sc.camera.location = (0, -16.4, 0.05); return st2


def pulse(l, keys):
    for f, v in keys:
        l.data.energy = v; l.data.keyframe_insert('energy', frame=f)
    ease_all(l.data, 'LINEAR')


def quake(hits, amp=0.14):
    """The camera jolts at every landing."""
    c = sc.camera; z = c.location.z; key(c, 0, location=(0, c.location.y, z))
    for f in hits:
        for k, q in enumerate((0, 1, -0.7, 0.4, -0.2, 0)):
            key(c, f - 1 + k, location=(0, c.location.y, z + q * amp))
    ease_all(c, 'LINEAR')


def chips_fly(nm, m, f, x, z, n=14, seed=1, up=5.0, y=-0.6, sz=1.0):
    """Small bits of stone thrown up by a landing, which fall out of the picture."""
    rn = random.Random(seed)
    for k in range(n):
        s = rn.uniform(0.05, 0.13) * sz; o = rbox('%s%d' % (nm, k), (s * 1.5, s, s), (0, 0, 0), m, 0.012, None, sub=False); o.rotation_mode = 'XYZ'
        x0, vx, vz = x + rn.uniform(-1.4, 1.4), rn.uniform(-3.6, 3.6), rn.uniform(0.45, 1) * up; r = [rn.uniform(-9, 9) for _ in range(3)]
        key(o, 0, scale=(0.001,) * 3); key(o, f - 1, scale=(0.001,) * 3); key(o, f, scale=(1, 1, 1))
        for j in range(0, 34, 3):
            t = j / 30; key(o, f + j, location=(x0 + vx * t, y - 0.8 * t, z + vz * t - 6.5 * t * t), rotation_euler=[q * t for q in r])
        key(o, f + 34, scale=(1, 1, 1)); key(o, f + 35, scale=(0.001,) * 3); ease_all(o, 'LINEAR')


def m_countdown():
    """Three great stone numbers drop onto a block one after another, each knocking the last one through it; then GO! blazes."""
    st2 = m_hall(105); blk = stone_mat('blk', '#4A4760', '#77738C', 1.6, 0.3); rbox('base', (6.4, 2.6, 1.3), (0, 0, -3.0), blk, 0.08, sub=False); rbox('lip', (6.9, 2.9, 0.2), (0, 0, -2.36), stone_mat('lip', '#5E5A78', '#8E8AA2', 2, 0.2), 0.05, sub=False)
    Z = -0.42; C = (('3', '#FF5A4A', 4), ('2', '#FFB52E', 34), ('1', '#2ED3B7', 64)); st = stone_mat('num', '#8D8A9C', '#CFCAD4', 1.4, 0.35); bits = stone_mat('bit', '#6F6B84', '#A19DB4', 2, 0.3)
    for i, (t, c, f) in enumerate(C):
        g = link('g%d' % i, None); g.rotation_mode = 'XYZ'; o = word('n' + t, t, 5.6, (0, 0, 0), st, 0.55); o.data.bevel_depth = 0.07; o.parent = g
        gl = flat_mat('gl%d' % i, c, 0); e = word('i' + t, t, 5.6, (0, -0.64, 0), gl, 0.01); e.data.bevel_depth = 0; e.data.offset = -0.16; e.parent = g; lit(gl, [(0, 0), (f, 0), (f + 1, 3), (f + 3, 0.5), (f + 6, 1.15), (f + 29, 0.95)])
        T = -5.5 if i == 0 else 9
        key(g, 0, location=(0, 0, 9), rotation_euler=(0, D(7), 0)); key(g, max(f - 6, 0), location=(0, 0, 9 if i else 5), rotation_euler=(0, D(7), 0)); key(g, f, location=(0, 0, Z), rotation_euler=(0, 0, 0)); key(g, f + 2, location=(0, 0, Z + 0.14)); key(g, f + 4, location=(0, 0, Z)); key(g, f + 26, location=(0, 0, Z)); key(g, f + 31, location=(0, 0.3, Z - 7.5)); ease_all(g, 'LINEAR')
        chips_fly('c%d_' % i, bits, f, 0, -2.2, 14, i + 1)
        l = spot('hit%d' % i, (0, -6, 1.5), (0, 0, 0), 1, c, 70, 0.9); pulse(l, [(0, 0), (max(f - 1, 1), 0), (f, 2600), (f + 4, 700), (f + 27, 500), (f + 30, 0)])
    f = 94; g = link('go', None); o = word('go1', 'GO!', 3.6, (0, 0, 0), st, 0.5); o.data.bevel_depth = 0.07; o.parent = g; gl = flat_mat('glg', '#FFE08A', 0); e = word('go2', 'GO!', 3.6, (0, -0.6, 0), gl, 0.01); e.data.bevel_depth = 0; e.data.offset = -0.09; e.parent = g; lit(gl, [(0, 0), (f, 0), (f + 1, 5), (f + 4, 1.6)])
    key(g, 0, location=(0, 0, 9)); key(g, f - 4, location=(0, 0, 9)); key(g, f, location=(0, 0, -0.98)); key(g, f + 2, location=(0, 0, -0.85)); key(g, f + 4, location=(0, 0, -0.98)); ease_all(g, 'LINEAR'); chips_fly('cg_', bits, f, 0, -2.2, 18, 9, 6)
    pulse(spot('hitg', (0, -7, 1.5), (0, 0, 0), 1, '#FFD98A', 80, 0.9), [(0, 0), (f - 1, 0), (f, 5200), (f + 5, 2600)]); pulse(spot('wal', (0, 1.5, 7), (0, 9, 0.5), 1, '#FFB52E', 90, 1), [(0, 0), (f - 1, 0), (f, 5200), (f + 8, 2600)])
    quake([4, 34, 64, 94]); spot('key', (-3.4, -8, 8), (0, 0, -0.4), 2900, '#FFE9C8', 46, 0.7); spot('rim', (4.6, 4, 6), (0, 0, 0), 2300, '#7FA0FF', 60, 0.8); spot('back', (0, 2, 9), (0, 9, 1), 900, '#6B5BFF', 80, 1)


def m_timesup():
    """A heavy brass clock swings down on its chain and rings itself silly; the words land under it."""
    m_hall(84); br = metal('brs', '#C9953A', 0.26); dk = metal('ink', '#17131C', 0.5); fc = stone_mat('fc', '#D8CDB4', '#F6EEDC', 1.4, 0.08); red = metal('red', '#A8202A', 0.3)
    g = link('ck', None); g.rotation_mode = 'XYZ'; cyl('ckb', 1.5, 0.6, (0, 0, 0), red, (D(90), 0, 0), 0.1, g, 64); torus('ckr', 1.5, 0.17, (0, -0.28, 0), br, (D(90), 0, 0), g); cyl('ckf', 1.34, 0.08, (0, -0.32, 0), fc, (D(90), 0, 0), 0.01, g, 64)
    for k in range(12):
        t = k * PI / 6; w = 0.1 if k % 3 == 0 else 0.055; o = rbox('tk%d' % k, (w, 0.05, 0.28 if k % 3 == 0 else 0.17), (math.sin(t) * 1.1, -0.38, math.cos(t) * 1.1), dk, 0.01, g, sub=False); o.rotation_euler = (0, t, 0)
    for nm, L, w, a0, a1 in (('hh', 0.62, 0.13, -40, 0), ('mh', 0.98, 0.09, -420, 0)):
        h = link(nm, None); h.parent = g; h.location = (0, -0.42 if nm == 'hh' else -0.47, 0); h.rotation_mode = 'XYZ'; rbox(nm + 'b', (w, 0.04, L), (0, 0, L / 2 - 0.08), dk, 0.02, h, sub=False); key(h, 0, rotation_euler=(0, D(a0), 0)); key(h, 13, rotation_euler=(0, D(a1), 0)); ease_all(h, 'LINEAR')
    ball('hub', 0.12, (0, -0.5, 0), br, g)
    for q in (-1, 1):
        b = ball('bl%d' % q, 0.62, (q * 0.95, 0, 1.52), br, g); b.scale = (1, 0.8, 0.72); b.rotation_euler = (0, D(q * 32), 0); cyl('bs%d' % q, 0.06, 0.4, (q * 0.82, 0, 1.3), dk, (0, D(q * 32), 0), 0, g); cyl('ft%d' % q, 0.12, 0.6, (q * 0.95, 0, -1.55), br, (0, D(-q * 32), 0), 0.03, g)
    hm = link('hm', None); hm.parent = g; hm.location = (0, 0, 1.35); hm.rotation_mode = 'XYZ'; cyl('hs', 0.05, 0.62, (0, 0, 0.3), dk, (0, 0, 0), 0, hm); ball('hd', 0.17, (0, 0, 0.66), br, hm)
    P = (0, 0.4, 0.82); key(g, 0, location=(0, 0.4, 6.2), rotation_euler=(0, 0, 0)); key(g, 6, location=P); key(g, 8, location=(0, 0.4, 1.02)); key(g, 10, location=P, rotation_euler=(0, 0, 0))
    for k, f in enumerate(range(13, 62, 2)):   # ringing
        q = 1 if k % 2 else -1; w = 1 if f < 46 else (62 - f) / 16; key(g, f, rotation_euler=(0, D(q * 6 * w), 0), location=(q * 0.05 * w, 0.4, 0.82)); key(hm, f, rotation_euler=(0, D(q * 34), 0))
    key(g, 62, rotation_euler=(0, 0, 0), location=P); ease_all(g); ease_all(hm, 'LINEAR')
    st = stone_mat('ltr', '#C9BFA8', '#F4ECD8', 2, 0.2); gd = metal('gdl', '#C9953A', 0.25)
    for i, (t, x, w) in enumerate((("TIME'S", -1.45, 4.6), ('UP!', 2.65, 2.6))):
        e = link('w%d' % i, None); o = word('wo%d' % i, t, 1.6, (0, 0, 0), st, 0.26); o.data.bevel_depth = 0.05; o.parent = e; b = word('wb%d' % i, t, 1.6, (0, 0.2, 0), gd, 0.22); b.data.offset = 0.06; b.parent = e; f = 14 + i * 5
        key(e, 0, location=(x, -0.6, -8)); key(e, f - 5, location=(x, -5.5, -2.1), scale=(2.2,) * 3); key(e, f - 6, location=(x, -5.5, -9), scale=(2.2,) * 3); key(e, f, location=(x, -0.6, -2.1), scale=(1, 1, 1)); key(e, f + 2, scale=(0.94,) * 3); key(e, f + 5, scale=(1, 1, 1)); ease_all(e, 'LINEAR')
    quake([14, 19], 0.1); snap_on(spot('key', (-3, -8, 7), (0, 0, 0.2), 1, '#FFE4BE', 52, 0.7), 4300, 900, 3); spot('rim', (5, 3.5, 5), (0, 0, 0.6), 1800, '#7F9CFF', 60, 0.9); wl = spot('wl', (0, 2, 8), (0, 9, 1), 1, '#FF3B2E', 85, 1)
    pulse(wl, [(0, 200)] + [(f, 3000 if k % 2 == 0 else 700) for k, f in enumerate(range(12, 64, 6))] + [(83, 500)])


def m_frame(nm, w, h, face, rim, parent, t=0.24):
    """A panel with a raised rim and a stud in each corner; its middle is flat for live words."""
    rbox(nm + 'p', (w, 0.22, h), (0, 0, 0), face, 0.06, parent, sub=False)
    for q in (-1, 1):
        rbox(nm + 'h%d' % q, (w + t, 0.4, t), (0, -0.08, q * h / 2), rim, 0.07, parent, sub=False); rbox(nm + 'v%d' % q, (t, 0.4, h + t), (q * w / 2, -0.08, 0), rim, 0.07, parent, sub=False)
        for r in (-1, 1):
            ball(nm + 's%d%d' % (q, r), t * 0.42, (q * w / 2, -0.3, r * h / 2), rim, parent)


def m_showcard():
    """The final round's sign: a black board in a brass frame with warm bulbs drops on its chains, swings and lights up."""
    m_hall(105, '#1C1430', '#2E2148'); br = metal('brs', '#C9953A', 0.26); bd = mat('brd', '#0E0B16', 0.3); g = link('sg', None); g.rotation_mode = 'XYZ'; W, H = 8.2, 3.9; Z = 0.05; TOP = 6.0
    fr = link('fr', None); fr.parent = g; fr.location = (0, 0, -TOP); m_frame('f', W, H, bd, br, fr, 0.62)
    B = []; nx, nz = 15, 6
    for q in (-1, 1):
        B += [((k / (nx - 1) - 0.5) * (W), q * H / 2) for k in range(nx)][::q] + [(q * W / 2, (0.5 - (k + 1) / (nz + 1)) * H * q) for k in range(nz)]
    ms = [shine('bm%d' % k, '#FFD07A', 0.3, 0, 1) for k in range(3)]
    for k, (x, z) in enumerate(B):
        ball('bu%d' % k, 0.12, (x, -0.32, z), ms[k % 3], fr)
    for k, m in enumerate(ms):   # the bulbs chase each other
        lit(m, [(0, 0.05), (20, 0.05)] + [(f, 7 if (f // 5 + k) % 3 == 0 else 1.1) for f in range(22, 105, 5)])
    for q in (-1, 1):
        for k in range(16):
            torus('ch%d%d' % (q, k), 0.13, 0.04, (q * 3.1, 0, -TOP + H / 2 + 0.45 + k * 0.24), br, (D(90), 0, D(90 * (k % 2))), g)
    key(g, 0, location=(0, 0, TOP + 7)); key(g, 10, location=(0, 0, TOP + Z - 0.35)); key(g, 14, location=(0, 0, TOP + Z + 0.12)); key(g, 18, location=(0, 0, TOP + Z)); key(g, 96, location=(0, 0, TOP + Z)); key(g, 104, location=(0, 0, TOP + 7))
    for f, r in ((0, 5), (10, 4), (18, -2.6), (26, 1.6), (34, -0.8), (42, 0.3), (50, 0)):
        key(g, f, rotation_euler=(0, D(r), 0))
    ease_all(g); chips_fly('sp', shine('spk', '#FFD07A', 0.3, 0, 5), 11, 0, 1.9, 30, 4, 3.5, sz=0.42)
    snap_on(spot('key', (-3, -9, 6), (0, 0, 0), 1, '#FFE4BE', 54, 0.8), 2900, 900, 18); spot('rim', (5, 4, 6), (0, 0, 0.6), 1800, '#7F9CFF', 70, 0.9); snap_on(spot('wl', (0, 2.5, 8), (0, 9, 0.8), 1, '#FF7A3C', 90, 1), 2600, 200, 18)


def m_versus():
    """Two iron-bound boards, one red and one blue, slam in from the sides, and VS drops between them with sparks."""
    m_hall(54, '#241420', '#38202E'); br = metal('brs', '#C9953A', 0.26); k_ = 11.62 / 100
    for q, c in ((-1, '#8E1420'), (1, '#1B3A9C')):
        g = link('pn%d' % q, None); m_frame('p%d' % q, 35.55 * k_, 2.8, mat('en%d' % q, c, 0.32), br, g); X = q * (50 - 4.7 - 35.55 / 2) * k_
        key(g, 0, location=(q * 11, 0, 0.05)); key(g, 5, location=(X - q * 0.22, 0, 0.05)); key(g, 7, location=(X + q * 0.1, 0, 0.05)); key(g, 9, location=(X, 0, 0.05)); key(g, 45, location=(X, 0, 0.05)); key(g, 53, location=(q * 12, 0, 0.05)); ease_all(g, 'LINEAR')
    st = shine('vsm', '#FFC83D', 0.28, 0.6, 0.35); e = link('vs', None); o = word('vs1', 'VS', 2.0, (0, 0, 0), st, 0.3); o.data.bevel_depth = 0.06; fit(o, 2.15); o.parent = e; b = word('vs2', 'VS', 2.0, (0, 0.3, 0), mat('vsd', '#1A0E08', 0.5), 0.3); b.data.offset = 0.09; b.scale = o.scale; b.parent = e
    key(e, 0, location=(0, -12, 0.05), scale=(0.001,) * 3); key(e, 4, location=(0, -9, 0.05), scale=(1.4,) * 3); key(e, 10, location=(0, -0.6, 0.05), scale=(1, 1, 1)); key(e, 12, scale=(0.9,) * 3); key(e, 15, scale=(1, 1, 1)); key(e, 45, scale=(1, 1, 1), location=(0, -0.6, 0.05)); key(e, 53, scale=(0.001,) * 3); ease_all(e, 'LINEAR')
    chips_fly('sp', shine('spk', '#FFB52E', 0.3, 0, 7), 10, 0, 0.2, 34, 3, 4.5, -1.0, 0.45); quake([5, 10], 0.1)
    spot('key', (-3, -9, 6), (0, 0, 0), 3000, '#FFE8CC', 60, 0.8); spot('rl', (-7, 3, 3), (-3, 0, 0), 1500, '#FF4A3C', 70, 0.9); spot('rr', (7, 3, 3), (3, 0, 0), 1500, '#4A7BFF', 70, 0.9); spot('wl', (0, 2.5, 8), (0, 9, 0.8), 1500, '#FF6A3C', 90, 1)


def m_bkchamp():
    """A gold cup comes up out of a stone block into crossing lights."""
    st2 = m_hall(105, '#1C1428', '#2E203C'); gd = metal('gd', '#E2AE3C', 0.2); st = stone_mat('stn', '#2A2636', '#474256', 1.6, 0.3); rbox('bk', (3.0, 2.4, 2.4), (0, 0.4, -2.05), st, 0.08, sub=False); rbox('bk2', (3.5, 2.8, 0.2), (0, 0.4, -0.85), st2, 0.05, sub=False)
    g = link('cup', None); g.rotation_mode = 'XYZ'
    prof = [(0.0, 0.0), (0.72, 0.0), (0.72, 0.14), (0.5, 0.2), (0.2, 0.42), (0.13, 0.75), (0.2, 0.95), (0.34, 1.02), (0.7, 1.25), (0.98, 1.7), (1.1, 2.3), (1.16, 2.62), (1.22, 2.66), (1.1, 2.68), (1.02, 2.3), (0.88, 1.75), (0.0, 1.3)]
    lathe('cupb', prof, gd, (0, 0, 0), g, 72)
    for q in (-1, 1):
        t = torus('hd%d' % q, 0.5, 0.09, (q * 1.22, 0, 1.95), gd, (D(90), 0, 0), g); t.scale = (0.8, 1.15, 1)
    slab('star', [((0.36 if k % 2 == 0 else 0.16) * math.sin(k * PI / 5), (0.36 if k % 2 == 0 else 0.16) * math.cos(k * PI / 5)) for k in range(10)], 0.08, shine('stm', '#FFF4DA', 0.3, 0, 0.4), g, (0, -1.02, 1.95), 0.01)
    for f, z, s in ((0, -4.2, 1), (6, -4.2, 1), (22, -0.6, 1), (26, -0.78, 1), (30, -0.75, 1), (104, -0.75, 1)):
        key(g, f, location=(0, 0.4, z))
    key(g, 0, rotation_euler=(0, 0, D(-60))); key(g, 30, rotation_euler=(0, 0, D(-8))); key(g, 104, rotation_euler=(0, 0, D(10))); ease_all(g)
    chips_fly('sp', shine('spk', '#FFC83D', 0.3, 0.4, 2.5), 24, 0, 0.4, 44, 5, 6, 0.0, 0.45)
    for q, c in ((-1, '#FFE2B0'), (1, '#BFD0FF')):
        l = spot('bm%d' % q, (q * 5.5, -5, 7), (0, 0.4, 0.6), 1, c, 24, 0.5); pulse(l, [(0, 0), (12, 0), (24, 4200), (30, 3000), (104, 3000)])
    spot('key', (0, -10, 3), (0, 0, 0.3), 1300, '#FFE4BE', 44, 0.9); spot('rim', (0, 5, 6), (0, 0.4, 0.8), 2200, '#FFB52E', 60, 0.9); pulse(spot('wl', (0, 2.5, 8), (0, 9, 0.8), 1, '#8A5BFF', 90, 1), [(0, 300), (20, 300), (26, 2600), (104, 1600)])
