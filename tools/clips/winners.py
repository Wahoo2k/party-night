# Winner scenes for 29 more games (19 Dec, Tom: "All 29"). Same job as the w_<id> scenes in scenes.py, which loads this
# file: 5 s (150 frames) behind the podium, over the game's own darkened picture, with the middle left clear for the
# names and characters. Run: blender -b -P tools/clips/scenes.py -- --clip w_<id> --out <dir> --bg <picture>
# Positions are screen pixels (1920x1080) through at(); the camera looks along +y and z is up.
PI = math.pi
D = math.radians


def grp(name, x, y, d=1.5, parent=None):
    p = link(name, None); p.location = at(x, y, d) if parent is None else (x, d, y)
    if parent:
        p.parent = parent
    return p


def shine(name, col, rough=0.25, metal=0.7, emit=0.0):
    m = mat(name, col, rough); p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Metallic'].default_value = metal
    if emit:
        p.inputs['Emission Color'].default_value = srgb(col); p.inputs['Emission Strength'].default_value = emit
    return m


def cone(name, r, h, loc, m, rot=(0, 0, 0), parent=None, r2=0, verts=24, smooth=True):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name
    if smooth:
        bpy.ops.object.shade_smooth_by_angle(angle=D(40))
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def torus(name, R, r, loc, m, rot=(PI / 2, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=40, minor_segments=12)
    o = bpy.context.object; o.name = name; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def slab(name, pts, thick, m, parent=None, loc=(0, 0, 0), bevel=0.02):
    """A flat cut-out: a polygon in the screen plane (x right, z up), thick along the view."""
    n = len(pts)
    v = [(x, -thick / 2, z) for x, z in pts] + [(x, thick / 2, z) for x, z in pts]
    fs = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], fs)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = link(name, me); o.location = loc; o.data.materials.append(m)
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL'); b.width, b.segments = bevel, 3
    if parent:
        o.parent = parent
    return o


def heart_pts(s):
    return [(s * 0.06 * 16 * math.sin(t) ** 3, s * 0.06 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)))
            for t in (i * 2 * PI / 32 for i in range(32))]


def star_pts(s, k=5, inner=0.45):
    return [((s if i % 2 == 0 else s * inner) * math.sin(i * PI / k), (s if i % 2 == 0 else s * inner) * math.cos(i * PI / k)) for i in range(2 * k)]


def dia_pts(s):
    return [(0, s), (s * 0.7, 0), (0, -s), (-s * 0.7, 0)]


def txt(name, t, size, loc, m, parent, extrude=0.03):
    o = word(name, t, size, loc, m, extrude); o.parent = parent
    if size < 0.5:   # small print stays crisp: no rounded edge, no thick sides
        o.data.bevel_depth, o.data.extrude = 0, 0.004; no_light(o)
    return o


def show(o, f, s=1.0, dur=9):
    pop_in(o, f, s, 1.25, dur); ease_all(o)


def drop(o, f, x, y, d, dur=13, bounce=45):
    """Falls in from above the screen and bounces once."""
    key(o, f, location=at(x, -420, d)); key(o, f + dur, location=at(x, y, d))
    key(o, f + dur + 5, location=at(x, y - bounce, d)); key(o, f + dur + 10, location=at(x, y, d))


def rise(o, f, x, y, d, dur=12, under=1500):
    key(o, f, location=at(x, under, d)); key(o, f + dur, location=at(x, y - 45, d)); key(o, f + dur + 6, location=at(x, y, d))


def sway(o, f0, deg=6, every=12, f1=150, base=0.0):
    o.rotation_mode = 'XYZ'
    for i, f in enumerate(range(f0, f1 + every, every)):
        key(o, f, rotation_euler=(0, base + D(deg if i % 2 else -deg), 0))


def bob(o, f0, x, y, d, px=22, every=10, f1=150):
    for i, f in enumerate(range(f0, f1 + every, every)):
        key(o, f, location=at(x, y - (px if i % 2 else 0), d))


def shock(x, y, d, f, px=420, col='#FFE6A8'):
    r = ring('shock%d_%d' % (x, f), at(x, y, d), 1, col, 1.0, 0.02)
    key(r, f - 1, scale=(0.001,) * 3); key(r, f + 16, scale=(px_size(px, d),) * 3); key(r, f + 17, scale=(0.001,) * 3); ease_all(r)


def glow(x, y, d, col, px, f, strength=0.6, f1=150, beat=0.08):
    """A light that comes on at f and stays, breathing a little."""
    g = flash('glow%d_%d_%d' % (x, y, f), at(x, y, d), col, 1, 2, 200, strength); g.animation_data_clear()
    r = px_size(px, d); g.scale = (0.001,) * 3; g.keyframe_insert('scale', frame=max(0, f - 1))
    for k in range(f + 5, f1 + 8, 8):
        key(g, k, scale=(r * (1 + beat * math.sin(k * 0.6 + x)),) * 3)
    ease_all(g)
    return g


def boom(n, x, y, d, f, count=26, speed=(3, 6), life=(40, 60)):
    flash('boom%d_%d_%d' % (x, y, f), at(x, y, d), '#FFE6A8', px_size(260, d), f, 10, 1.2)
    return burst(n, count, at(x, y, d), f, chips(), speed, life)


def card(name, parent=None, w=0.86, h=1.2, back='#5B4BD6', face='#FFF8EA'):
    """A playing-card-like card; the face looks at the camera, the back away."""
    g = link(name, None)
    rbox(name + 'f', (w, 0.02, h), (0, -0.012, 0), mat(name + 'fm', face, 0.5), 0.05, g, sub=False)
    rbox(name + 'b', (w, 0.02, h), (0, 0.012, 0), mat(name + 'bm', back, 0.5), 0.05, g, sub=False)
    slab(name + 'bd', dia_pts(h * 0.28), 0.01, mat(name + 'bk', '#FFC83D', 0.4), g, (0, 0.03, 0), 0)
    if parent:
        g.parent = parent
    return g


def rock(name, r, m, parent=None, seed=1, rough=0.16):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r); o = bpy.context.object; o.name = name
    rn = random.Random(seed); ax = [Vector((rn.uniform(-1, 1), rn.uniform(-1, 1), rn.uniform(-1, 1))).normalized() for _ in range(9)]
    for v in o.data.vertices:
        n = v.co.normalized(); v.co *= 1 - rough * sum(max(0, n.dot(x_) - 0.75) * 4 for x_ in ax)
    bpy.ops.object.shade_smooth_by_angle(angle=D(25)); o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


CRIT = {'cat': '#F2A65A', 'bear': '#9C6A3A', 'bunny': '#F4EFE6', 'frog': '#5CC46B', 'pig': '#FF9FB8', 'mouse': '#A9B4C9', 'panda': '#F7F4EC', 'fox': '#F07A3C'}


def critter(name, kind, s=0.5, parent=None):
    """A little animal's head, looking at the camera."""
    g = link(name, None); c = mat(name + 'c', CRIT[kind], 0.7, 0.2); dk = mat(name + 'd', '#241C2B', 0.3); li = mat(name + 'l', '#FFF4E0', 0.7)
    h = ball(name + 'h', s, (0, 0, 0), c, g); h.scale = (1.1, 0.8, 0.95)
    ear = dk if kind == 'panda' else c
    for q in (-1, 1):
        if kind in ('cat', 'fox'):
            cone(name + 'e%d' % q, s * 0.36, s * 0.75, (q * s * 0.62, 0, s * 0.92), ear, (0, q * D(18), 0), g)
        elif kind == 'bunny':
            e = ball(name + 'e%d' % q, s * 0.24, (q * s * 0.38, 0, s * 1.45), ear, g); e.scale = (0.9, 0.6, 2.9); e.rotation_euler = (0, q * D(10), 0)
        elif kind == 'frog':
            ball(name + 'e%d' % q, s * 0.34, (q * s * 0.55, -s * 0.1, s * 0.78), ear, g)
        else:
            ball(name + 'e%d' % q, s * (0.5 if kind == 'mouse' else 0.34), (q * s * 0.8, 0, s * 0.78), ear, g)
        ez = s * 0.82 if kind == 'frog' else s * 0.18
        if kind == 'panda':
            p = ball(name + 'p%d' % q, s * 0.25, (q * s * 0.4, -s * 0.62, s * 0.14), dk, g); p.scale = (1, 0.5, 1.2)
            ball(name + 'w%d' % q, s * 0.1, (q * s * 0.38, -s * 0.78, s * 0.18), li, g)
        else:
            ball(name + 'y%d' % q, s * 0.13, (q * s * (0.55 if kind == 'frog' else 0.4), -s * (0.42 if kind == 'frog' else 0.74), ez), dk, g)
    if kind != 'frog':
        m = ball(name + 'm', s * 0.36, (0, -s * 0.66, -s * 0.22), mat(name + 'sn', '#F2708F', 0.6) if kind == 'pig' else li, g); m.scale = (1.15, 0.6, 0.8)
        n = ball(name + 'n', s * 0.11, (0, -s * 0.92, -s * 0.06), dk, g); n.scale = (1.3, 0.8, 0.8)
    w = s * 0.24; arc = [(w * math.cos(t), w * 0.75 * math.sin(t)) for t in (PI + i * PI / 10 for i in range(11))]
    slab(name + 'sm', arc, 0.02, mat(name + 'mo', '#7A2438', 0.5), g, (0, -s * (0.9 if kind != 'frog' else 0.84), -s * 0.24), 0)
    if parent:
        g.parent = parent
    return g


# ---- On sale and free ---------------------------------------------------------------------------------------------

def w_straight():
    backdrop(a.bg); studio()
    n = 0
    for q, x in ((-1, 225), (1, 1695)):
        f = 30 if q < 0 else 44
        g = grp('st%d' % q, x, 560, 2); st, dk = mat('stone%d' % q, '#9A9AA6', 0.95), mat('dk%d' % q, '#33323F', 0.9)
        rbox('head%d' % q, (1.75, 1.3, 2.3), (0, 0, 0), st, 0.5, g)
        rbox('neck%d' % q, (1.1, 0.9, 0.8), (0, 0.1, -1.3), st, 0.15, g); rbox('base%d' % q, (2.1, 1.4, 0.5), (0, 0, -1.8), st, 0.08, g)
        rbox('brow%d' % q, (1.35, 0.35, 0.24), (0, -0.62, 0.5), st, 0.1, g)
        rbox('nose%d' % q, (0.34, 0.5, 0.75), (0, -0.7, 0.08), st, 0.14, g)
        for e in (-1, 1):
            rbox('ear%d%d' % (q, e), (0.22, 0.5, 0.6), (e * 0.93, 0, 0.05), st, 0.09, g)
            b = ball('eye%d%d' % (q, e), 0.17, (e * 0.4, -0.6, 0.22), mat('ew%d%d' % (q, e), '#FFF4E0', 0.4), g); b.scale = (1.1, 0.5, 0.35)
            key(b, f + 14, scale=(1.1, 0.5, 0.35)); key(b, f + 19, scale=(1.2, 0.6, 1.25))
            p = ball('pu%d%d' % (q, e), 0.08, (e * 0.4, -0.71, 0.22), dk, g); p.scale = (1, 0.5, 0.5)
            key(p, f + 14, scale=(1, 0.5, 0.5)); key(p, f + 19, scale=(1, 0.5, 1.1))
        flat = link('fm%d' % q, None); flat.parent = g; flat.location = (0, -0.68, -0.52); rbox('fl%d' % q, (0.8, 0.08, 0.09), (0, 0, 0), dk, 0.03, flat, sub=False)
        key(flat, f + 14, scale=(1, 1, 1)); key(flat, f + 15, scale=(0.001,) * 3)
        gr = link('gr%d' % q, None); gr.parent = g; gr.location = (0, -0.7, -0.42)
        arc = [(0.68 * math.cos(t), 0.62 * math.sin(t)) for t in (PI + i * PI / 16 for i in range(17))]
        slab('grin%d' % q, arc, 0.1, dk, gr); slab('teeth%d' % q, [(-0.6, -0.03), (0.6, -0.03), (0.52, -0.22), (-0.52, -0.22)], 0.14, mat('tt%d' % q, '#FFF8EA', 0.4), gr)
        pop_in(gr, f + 14, 1.0, 1.3, 9)
        # cracks run over the stone, then it shakes and the number tiles burst out
        for c in range(5):
            x0, y0 = x + random.uniform(-120, 120), 360 + c * 40; pts = [(x0, y0)]
            for _ in range(5):
                pts.append((pts[-1][0] + random.uniform(-45, 45), pts[-1][1] + random.uniform(20, 50)))
            stroke('cr%d%d' % (q, c), [(min(x + 150, max(x - 150, u)), v) for u, v in pts], 1.28, 0.014, dk, f - 14 + c * 2, f + 4 + c * 2)
        for i in range(8):
            key(g, f + i * 2, location=at(x + (9 if i % 2 else -9), 560, 2))
        key(g, f + 18, location=at(x, 560, 2)); ease_all(g, 'LINEAR')
        for i in range(12):
            t = grp('tile%d%d' % (q, i), 0, 0); rbox('tb%d%d' % (q, i), (0.5, 0.12, 0.5), (0, 0, 0), (chips())[i % 4], 0.08, t, sub=False)
            txt('tn%d%d' % (q, i), str(i % 9 + 1), 0.4, (0, -0.07, 0), mat('tm%d%d' % (q, i), '#14123A' if i % 4 else '#FFF4E0', 0.5), t)
            v = Vector((random.uniform(-2.5, 2.5) - q * 0.6, -random.uniform(0.5, 2), random.uniform(5, 9)))
            fly(t, f + 15 + i // 3, at(x, 420, 1.2), v, random.randint(75, 100), 2.0, 0.2, 1.2, i * 0.2)
        n = boom(n, x, 420, 1, f + 15)
        for i in range(10):
            r = rock('rub%d%d' % (q, i), random.uniform(0.08, 0.17), st, seed=i)
            fly(r, f + 14, at(x, 560, 1), Vector((random.uniform(-4, 4), -2, random.uniform(1, 5))), 60, 4, 0, 1.5, i)
    twinkles(12, ((40, 1880), (30, 1050)), 3, 30)


def w_blackjack():
    backdrop(a.bg); studio(); n = 0
    red, blk = mat('pr', '#E2463C', 0.4), mat('pb', '#1B1930', 0.4)
    cols = [mat('ch%d' % i, c, 0.4) for i, c in enumerate(('#E2463C', '#2E7BD6', '#2EA87A', '#FFC83D'))]; wh = mat('chw', '#FFF4E0', 0.5)
    for q, x in ((-1, 300), (1, 1620)):
        for i, t in enumerate(('A', 'K', 'Q', 'J', '10', '9', '8')):
            p = grp('piv%d%d' % (q, i), x, 560, 2 - i * 0.05); c = card('cd%d%d' % (q, i), p); c.location = (0, 0, 1.15)
            m = red if i % 2 else blk
            txt('ct%d%d' % (q, i), t, 0.3, (-0.25, -0.04, 0.42), m, c)
            slab('cs%d%d' % (q, i), heart_pts(0.2) if i % 2 else dia_pts(0.24), 0.02, m if i % 2 else red, c, (0, -0.04, -0.06), 0)
            f = 8 + (q > 0) * 8; ang = D(-66 + i * 22)
            p.rotation_mode = 'XYZ'; key(p, f, location=at(x - q * -500, 620, 2 - i * 0.05), rotation_euler=(0, 0, 0))
            key(p, f + 14, location=at(x, 560, 2 - i * 0.05), rotation_euler=(0, 0, 0)); key(p, f + 30 + i, rotation_euler=(0, ang * 1.12, 0)); key(p, f + 37 + i, rotation_euler=(0, ang, 0))
            ease_all(p)
        for s_ in range(4):
            sx = x - 165 + s_ * 110
            for k in range(5 + (s_ * 2 + (q > 0)) % 4):
                c = grp('chip%d%d%d' % (q, s_, k), sx, 1000 - k * 21, 1); cyl('cc%d%d%d' % (q, s_, k), 0.27, 0.1, (0, 0, 0), cols[(s_ + (q > 0)) % 4], (0, 0, 0), 0.02, c)
                for e in range(6):
                    rbox('cn%d%d%d%d' % (q, s_, k, e), (0.07, 0.07, 0.075), (0.25 * math.cos(e * PI / 3 + k), 0.25 * math.sin(e * PI / 3 + k), 0), wh, 0.01, c, sub=False)
                drop(c, 34 + s_ * 5 + k * 5, sx, 1000 - k * 21, 1, 9, 12); ease_all(c)
        n = boom(n, x, 360, 1, 60 + (q > 0) * 10)
    twinkles(16, ((40, 1880), (30, 1050)), 3, 30)


def scissors(name, m, h):
    g = link(name, None); out = []
    for q in (-1, 1):
        p = link(name + 'p%d' % q, None); p.parent = g
        slab(name + 'b%d' % q, [(-0.07 * q, 0), (0.1 * q, 0), (0.07 * q, 1.15), (0, 1.35)], 0.07, m, p, (0, q * 0.04, 0))
        slab(name + 's%d' % q, [(-0.06, 0.05), (0.06, 0.05), (-q * 0.16 + 0.07, -0.5), (-q * 0.16 - 0.07, -0.5)], 0.1, h, p, (0, q * 0.04, 0))
        torus(name + 'r%d' % q, 0.25, 0.075, (-q * 0.24, q * 0.04, -0.72), h, (PI / 2, 0, 0), p); out.append(p)
    ball(name + 'sc', 0.07, (0, -0.1, 0), m, g)
    return g, out


def w_rps():
    backdrop(a.bg); studio(); n = 0
    ro = grp('ro', 220, 780, 1); rock('rk', 0.85, mat('rkm', '#8C93A3', 0.9), ro, 4)
    sc, bl = scissors('sc', shine('steel', '#C9D3E0', 0.2), mat('hd', '#FF5A4E', 0.35)); sc.scale = (1.25,) * 3
    pa = link('pa', None); pm, ln = mat('pp', '#FFF8EA', 0.6), mat('pl', '#8FB4E8', 0.6)
    rbox('sheet', (1.25, 0.03, 1.6), (0, 0, 0), pm, 0.03, pa, sub=False)
    for i in range(6):
        rbox('ln%d' % i, (1.0, 0.01, 0.025), (0, -0.025, 0.5 - i * 0.2), ln, 0.004, pa, sub=False)
    for o, s0, s1, spin in ((ro, (-250, 500), (215, 800), -400), (sc, (2170, 500), (1700, 800), 380), (pa, (960, -500), (1700, 290), 350)):
        o.rotation_mode = 'XYZ'; k = -1 if o is ro else 1
        key(o, 4, location=at(*s0, 1), rotation_euler=(0, D(spin), 0)); key(o, 26, location=at(960 + k * (110 if o is not pa else 0), 110, 1), rotation_euler=(0, D(spin / 3), 0))
        key(o, 30, location=at(960 + k * (110 if o is not pa else 0), 110, 1)); key(o, 52, location=at(s1[0], s1[1], 1), rotation_euler=(0, D(-12 * k), 0))
        sway(o, 60, 8, 11, base=D(-4 * k)); bob(o, 60, *s1, 1, 26, 11); ease_all(o)
    for q, p in zip((-1, 1), bl):
        p.rotation_mode = 'XYZ'
        for i, f in enumerate(range(0, 151, 7)):
            key(p, f, rotation_euler=(0, D(q * (24 if i % 2 else 6)), 0))
        ease_all(p)
    n = boom(n, 960, 110, 0.5, 27, 60, (4, 10), (60, 90)); shock(960, 110, 0.4, 27, 700)
    gold = shine('dust', '#FFC83D', 0.3)
    for i in range(60):
        b = ball('d%d' % i, random.uniform(0.025, 0.06), (0, 0, 0), gold); an = random.uniform(0, 2 * PI); sp = random.uniform(4, 12)
        fly(b, 27, at(960, 110, 0.5), Vector((math.cos(an) * sp, -1, math.sin(an) * sp * 0.4)), random.randint(70, 110), 1.0, 0.2, 1.6, i)
    for x, f in ((215, 66), (1700, 80), (215, 100)):
        n = boom(n, x, 620, 2, f, 20)
    # a second rock, paper and scissors trio bounces on the left top
    s2, _ = scissors('s2', shine('steel2', '#C9D3E0', 0.2), mat('hd2', '#2ED3B7', 0.35)); s2.location = at(220, 300, 1.5); s2.rotation_euler = (0, D(20), 0); show(s2, 52, 0.9)
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


def gear(name, r, teeth, m, parent=None, thick=0.18):
    pts = []
    for i in range(teeth):
        for k, rr in ((0, 0.82), (0.25, 0.82), (0.35, 1), (0.65, 1), (0.75, 0.82)):
            t = (i + k) * 2 * PI / teeth; pts.append((r * rr * math.cos(t), r * rr * math.sin(t)))
    g = link(name, None); slab(name + 'g', pts, thick, m, g); cyl(name + 'h', r * 0.3, thick * 1.3, (0, 0, 0), mat(name + 'hm', '#2B2757', 0.4), parent=g)
    torus(name + 't', r * 0.55, r * 0.06, (0, -thick / 2, 0), mat(name + 'tm', '#FFF4E0', 0.5), parent=g)
    return g


def w_clock():
    backdrop(a.bg); studio(); n = 0; R = 0.95
    for q, x in ((-1, 225), (1, 1695)):
        g = grp('ck%d' % q, x, 520, 1.6); stop = 62 + (q > 0) * 10
        cyl('rim%d' % q, R * 1.14, 0.4, (0, 0.1, 0), shine('rm%d' % q, '#FF5A4E' if q < 0 else '#2ED3B7', 0.3, 0.3), bevel=0.1, parent=g)
        cyl('face%d' % q, R, 0.1, (0, -0.14, 0), mat('fc%d' % q, '#FFF8EA', 0.5), bevel=0.02, parent=g)
        dk = mat('cd%d' % q, '#14123A', 0.4)
        for i in range(12):
            t = i * PI / 6; b = link('tk%d%d' % (q, i), None); b.parent = g; b.rotation_euler = (0, t, 0)
            rbox('tkb%d%d' % (q, i), (0.05 if i % 3 else 0.09, 0.04, 0.12 if i % 3 else 0.2), (0, -0.21, R * 0.83), dk, 0.01, b, sub=False)
        for nm, L, w, turns, c in (('m', 0.72, 0.07, 9, dk), ('h', 0.46, 0.11, 2, mat('hh%d' % q, '#FF5A4E', 0.4))):
            h = link(nm + str(q), None); h.parent = g; h.rotation_mode = 'XYZ'
            rbox(nm + 'b%d' % q, (w, 0.05, L), (0, -0.26, L / 2 - 0.08), c, 0.02, h, sub=False)
            key(h, 0, rotation_euler=(0, D(-360 * turns + 130), 0)); key(h, stop - 8, rotation_euler=(0, D(-50), 0)); key(h, stop, rotation_euler=(0, D(10), 0)); key(h, stop + 4, rotation_euler=(0, 0, 0)); ease_all(h)
        ball('hub%d' % q, 0.09, (0, -0.3, 0), dk, g)
        for e in (-1, 1):
            ball('bell%d%d' % (q, e), 0.34, (e * 0.62, 0.05, 1.08), shine('bl%d%d' % (q, e), '#FFC83D', 0.2), g).scale = (1, 1, 0.75)
        show(g, 4 + (q > 0) * 4)
        for i in range(10):
            key(g, stop + 3 + i * 3, rotation_euler=(0, D(5 if i % 2 else -5), 0))
        key(g, stop + 34, rotation_euler=(0, 0, 0))
        shock(x, 520, 0.9, stop + 2, 430); n = boom(n, x, 520, 1, stop + 2, 34, (4, 8))
        # the gears pop out round it and keep turning
        for i, (dx, dy, r, tn) in enumerate(((-130, -330, 0.5, 10), (100, -400, 0.36, 8), (-110, 340, 0.44, 9), (110, 400, 0.6, 12), (-20, 480, 0.3, 8))):
            w = gear('gr%d%d' % (q, i), r, tn, shine('gm%d%d' % (q, i), ('#FFC83D', '#2ED3B7', '#FF8377')[i % 3], 0.3, 0.4)); w.location = at(x + dx * -q, 520 + dy, 2); w.rotation_mode = 'XYZ'
            key(w, 0, rotation_euler=(0, 0, 0)); key(w, 150, rotation_euler=(0, D((1 if i % 2 else -1) * 420 * 0.45 / r), 0)); ease_all(w, 'LINEAR'); pop_in(w, stop + 2 + i * 4, 1, 1.35, 9)
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


def w_freeze():
    backdrop(a.bg); studio(); cols = ('#FF5A4E', '#FFC83D', '#2ED3B7', '#8A6BFF', '#FF6FB5')
    for q, x in ((-1, 240), (1, 1680)):
        g = grp('mb%d' % q, x, 230, 2); bpy.ops.mesh.primitive_uv_sphere_add(segments=26, ring_count=15, radius=0.85); b = bpy.context.object
        b.data.materials.append(shine('mir%d' % q, '#DDE6FF', 0.08, 1.0)); b.data.materials.append(shine('mig%d' % q, '#FFFFFF', 0.2, 0.2, 0.9)); b.parent = g
        rn = random.Random(3 + q)
        for p in b.data.polygons:
            p.material_index = 1 if rn.random() < 0.16 else 0
        cyl('wire%d' % q, 0.02, 4, (0, 0, 2.8), mat('wr%d' % q, '#888899'), (0, 0, 0), 0, g); cyl('cap%d' % q, 0.16, 0.16, (0, 0, 0.88), mat('cp%d' % q, '#55556A'), (0, 0, 0), 0.02, g)
        drop(g, 2 + (q > 0) * 6, x, 230, 2, 16, 40); key(g, 0, rotation_euler=(0, 0, 0)); key(g, 96, rotation_euler=(0, 0, D(300))); key(g, 100, rotation_euler=(0, 0, D(303))); ease_all(g)
    # coloured light spots sweep until the freeze
    for i in range(26):
        d = 4; x0 = random.choice((random.uniform(30, 420), random.uniform(1500, 1890))); y0 = random.uniform(80, 900); ph = random.uniform(0, 6)
        s = flash('sp%d' % i, at(x0, y0, d), cols[i % 5], 1, 2, 100, 0.8); s.animation_data_clear(); r = px_size(random.uniform(22, 50), d)
        for f in range(0, 97, 6):
            key(s, f, location=at(x0 + 130 * math.sin(f * 0.07 + ph), y0 + 70 * math.cos(f * 0.09 + ph), d), scale=(r * min(1, f / 18 + 0.01),) * 3)
        ease_all(s)
    # the dance floor
    for i in range(14):
        x = 70 + i * 137; t = grp('fl%d' % i, x, 1035, 1.5); m = [shine('fm%d%d' % (i, k), cols[(i + k * 2) % 5], 0.3, 0.0, e) for k, e in ((0, 1.4), (1, 0.15))]
        for k in (0, 1):
            o = link('fk%d%d' % (i, k), None); o.parent = t; rbox('fb%d%d' % (i, k), (0.68, 0.5, 0.34), (0, 0, 0), m[k], 0.05, o, sub=False)
            for j, f in enumerate(range(0, 100, 8)):
                key(o, f, scale=(1, 1, 1) if (j + i + k) % 2 else (0.001,) * 3)
            ease_all(o, 'CONSTANT')
        key(t, 10 + i, scale=(0.001,) * 3); key(t, 18 + i, scale=(1, 1, 1)); ease_all(t)
    # freeze: icicles shoot down, crystals grow up, a cold flash
    ice = shine('ice', '#BFE9FF', 0.08, 0.1, 0.25)
    for i in range(34):
        x = 20 + i * 57.5; L = random.uniform(0.35, 0.8) if 430 < x < 1490 else random.uniform(0.8, 1.9)
        c = link('ic%d' % i, None); c.location = at(x, -12, 0.8); cone('ib%d' % i, random.uniform(0.1, 0.17), L, (0, 0, -L / 2), ice, (PI, 0, 0), c, verts=7, smooth=False)
        f = 98 + abs(i - 17) // 2; key(c, f - 1, scale=(0.001,) * 3); key(c, f + 7, scale=(1, 1, 1.15)); key(c, f + 11, scale=(1, 1, 1)); ease_all(c)
    for i in range(30):
        x = random.choice((random.uniform(0, 400), random.uniform(1520, 1920))); L = random.uniform(0.6, 1.7)
        c = link('cx%d' % i, None); c.location = at(x, 1090, 0.7); c.rotation_euler = (0, D(random.uniform(-28, 28)), 0); cone('cb%d' % i, 0.17, L, (0, 0, L / 2), ice, (0, 0, 0), c, verts=6, smooth=False)
        f = 98 + random.randint(0, 8); key(c, f - 1, scale=(0.001,) * 3); key(c, f + 8, scale=(1, 1, 1.1)); key(c, f + 12, scale=(1, 1, 1)); ease_all(c)
    for x in (240, 1680):
        flash('cold%d' % x, at(x, 500, 0.5), '#BFE9FF', px_size(800, 0.5), 98, 22, 0.8); shock(x, 230, 0.5, 98, 520, '#BFE9FF')
    for i in range(40):
        s = slab('sn%d' % i, star_pts(0.1, 6, 0.3), 0.02, ice, None, (0, 0, 0), 0)
        fly(s, 100 + i % 12, at(random.uniform(20, 1900), -40, 1), Vector((random.uniform(-0.4, 0.4), -0.5, -2.2)), 60, 0.4, 0.3, 0.3, i)


def w_hunt():
    backdrop(a.bg); studio(); cols = ['#FF4B45', '#FF8A3C', '#FFC83D', '#4CC46B', '#2E9BE8', '#8A6BFF', '#FF6FB5']; n = 0
    for row in range(2):
        N = 35 - row * 4
        for i in range(N):
            u = i / (N - 1); c = cols[min(6, int(u * 7))]; m = mat('t%d%d' % (row, i), c, 0.35); r = 0.25
            o = link('toy%d%d' % (row, i), None); k = (i + row) % 4
            if k == 0:
                ball('b%d%d' % (row, i), r, (0, 0, 0), m, o); torus('bs%d%d' % (row, i), r * 0.98, 0.03, (0, 0, 0), mat('bw%d%d' % (row, i), '#FFF4E0'), (0.4, 0.3, 0), o)
            elif k == 1:
                rbox('q%d%d' % (row, i), (0.42, 0.42, 0.42), (0, 0, 0), m, 0.06, o, sub=False); txt('ql%d%d' % (row, i), 'ABCDEFG'[i % 7], 0.3, (0, -0.22, 0), mat('qm%d%d' % (row, i), '#FFF4E0'), o)
            elif k == 2:
                slab('s%d%d' % (row, i), star_pts(0.31, 5, 0.55), 0.18, m, o, bevel=0.04)
            else:
                torus('r%d%d' % (row, i), 0.18, 0.085, (0, 0, 0), m, (PI / 2, 0, 0), o)
            T = PI * (1 - u); rx, ry = 890 - row * 95, 960 - row * 95; side = u < 0.5; f0 = 6 + int(34 * (1 - abs(u - 0.5) * 2)) // 1 * 0 + int(abs(u - 0.5) * 2 * 34) + row * 8
            start = PI + 0.3 if side else -0.3; o.rotation_mode = 'XYZ'
            for s_ in range(0, 9):
                w = s_ / 8; t = start + (T - start) * (1 - (1 - w) ** 2); key(o, f0 + s_ * 5, location=at(960 + rx * math.cos(t), 1050 - ry * math.sin(t), 1.5), rotation_euler=(0, (1 if side else -1) * (1 - w) ** 2 * 9, 0))
            key(o, 96 + int(u * 22), scale=(1, 1, 1)); key(o, 101 + int(u * 22), scale=(1.45,) * 3); key(o, 107 + int(u * 22), scale=(1, 1, 1)); ease_all(o)
    for i, x in enumerate((230, 1690, 420, 1500)):
        n = boom(n, x, 900 if i < 2 else 1000, 2, 84 + i * 8, 30)
    twinkles(18, ((40, 1880), (30, 1050)), 3, 60)


def parrot(name):
    g = link(name, None); red, gr, bl, go, dk, wh = (mat(name + k, c, 0.6) for k, c in (('r', '#FF5A4E'), ('g', '#2EB872'), ('b', '#2E7BD6'), ('o', '#FFC83D'), ('d', '#1B1930'), ('w', '#FFF8EA')))
    b = ball(name + 'bd', 0.42, (0, 0, 0), gr, g); b.scale = (1.5, 0.85, 0.9); b.rotation_euler = (0, D(-18), 0)
    ball(name + 'hd', 0.34, (0.62, 0, 0.34), red, g); c = ball(name + 'ck', 0.2, (0.72, -0.2, 0.32), wh, g); c.scale = (1, 0.6, 1)
    ball(name + 'ey', 0.065, (0.74, -0.33, 0.4), dk, g); k = cone(name + 'bk', 0.17, 0.42, (0.98, 0, 0.24), go, (0, D(125), 0), g); k.scale = (1, 0.8, 1)
    for i, m in enumerate((bl, red, go)):
        slab(name + 't%d' % i, [(0, 0.08), (-1.15, -0.28 - i * 0.14), (-1.25, -0.42 - i * 0.14), (0, -0.1)], 0.05, m, g, (-0.45, i * 0.05, -0.1))
    ws = []
    for q in (-1, 1):
        w = link(name + 'w%d' % q, None); w.parent = g; w.location = (0.05, q * 0.3, 0.15); ws.append((q, w))
        for i, m in enumerate((gr, bl, go)):
            slab(name + 'f%d%d' % (q, i), [(0.3 - i * 0.2, 0), (0.05 - i * 0.24, 1.15 - i * 0.2), (-0.25 - i * 0.24, 1.0 - i * 0.2), (-0.15 - i * 0.2, 0)], 0.05, m, w, (0, i * 0.04, 0))
    return g, ws


def w_copycat():
    backdrop(a.bg); studio(); cols = ('#FF5A4E', '#FFC83D', '#2ED3B7', '#8A6BFF', '#FF6FB5', '#2E9BE8'); n = 0
    shapes = (star_pts(0.4, 5, 0.6), heart_pts(0.42), dia_pts(0.46), star_pts(0.4, 8, 0.8), [(-0.34, -0.3), (0.34, -0.3), (0, 0.38)], [(-0.3, -0.3), (0.3, -0.3), (0.3, 0.3), (-0.3, 0.3)])
    for q, x in ((-1, 215), (1, 1705)):
        seq = [0, 2, 1, 3, 4, 0, 2, 1, 3, 4]
        for i in range(5):
            y = 960 - i * 165; px = x + (70 if i % 2 else -70); p = grp('pad%d%d' % (q, i), px, y, 1.8); c = cols[i % 6]
            cyl('pb%d%d' % (q, i), 0.52, 0.25, (0, 0.1, 0), mat('pm%d%d' % (q, i), '#2B2757', 0.5), bevel=0.06, parent=p)
            s = slab('ps%d%d' % (q, i), shapes[i], 0.22, shine('pc%d%d' % (q, i), c, 0.3, 0, 0.35), p, (0, -0.12, 0), 0.04)
            show(p, 2 + i * 3 + (q > 0) * 2)
            for k, sq in enumerate(seq):
                if sq == i:
                    f = 26 + k * 7 + (36 if False else 0) + (q > 0) * 3
                    flash('pf%d%d%d' % (q, i, k), at(px, y, 1.2), c, px_size(230, 1.2), f, 10, 1.7); key(p, f, scale=(1, 1, 1)); key(p, f + 3, scale=(1.28,) * 3); key(p, f + 8, scale=(1, 1, 1))
            f = 112 + i * 2; flash('pe%d%d' % (q, i), at(px, y, 1.2), c, px_size(250, 1.2), f, 30, 1.4); key(p, f, scale=(1, 1, 1)); key(p, f + 4, scale=(1.35,) * 3); key(p, f + 10, scale=(1, 1, 1)); ease_all(p)
    g, ws = parrot('pr'); fm = [mat('fe%d' % i, c, 0.6) for i, c in enumerate(cols)]
    for f in range(40, 121, 4):
        u = (f - 40) / 80; key(g, f, location=at(-250 + 2420 * u, 235 + 50 * math.sin(u * PI * 3), 0.2), rotation_euler=(0, D(-8 + 16 * math.cos(u * PI * 3)), 0))
    ease_all(g, 'LINEAR')
    for q, w in ws:
        w.rotation_mode = 'XYZ'
        for i, f in enumerate(range(36, 125, 4)):
            key(w, f, rotation_euler=(D(q * (-15 if i % 2 else -105)), 0, 0))
        ease_all(w)
    for i in range(34):
        u = i / 33; o = slab('fea%d' % i, [(0, -0.34), (0.1, -0.1), (0.09, 0.18), (0, 0.34), (-0.09, 0.18), (-0.1, -0.1)], 0.02, fm[i % 6], None, (0, 0, 0), 0)
        fly(o, int(42 + u * 76), at(-200 + 2380 * u, 220, 0.6), Vector((1.0, -0.5, 0.6)), 70, 0.7, 0.6, 1.5, i)
    n = boom(n, 215, 560, 1, 114, 40, (4, 8)); boom(n, 1705, 560, 1, 114, 40, (4, 8))


def w_memory():
    backdrop(a.bg); studio(); n = 0
    kinds = ('cat', 'panda', 'frog', 'fox', 'bunny', 'pig')
    cells = [(q, i) for i in range(3) for q in (0, 1)]
    for j, (q, i) in enumerate(cells):
        x, y = (130, 330)[0] if False else (225 if q == 0 else 1695), 250 + i * 300; k = kinds[j]; f = 18 + j * 13
        for e in (-1, 1):
            cx = x + e * 100; g = grp('mc%d%d' % (j, e), cx, y, 2.2); c = card('c%d%d' % (j, e), g, 0.95, 1.25, ('#FF8377', '#2ED3B7', '#8A6BFF')[i], '#FFF8EA'); g.rotation_mode = 'XYZ'
            key(g, f, rotation_euler=(0, 0, PI)); key(g, f + 10, rotation_euler=(0, 0, D(-12))); key(g, f + 14, rotation_euler=(0, 0, 0))
            rise(g, 0 + j * 2, cx, y, 2.2, 10); ease_all(g)
            h = critter('an%d%d' % (j, e), k, 0.34); t = f + 14
            h.scale = (0.001,) * 3; h.keyframe_insert('scale', frame=t - 1); key(h, t + 6, scale=(1.35,) * 3); key(h, t + 11, scale=(1.1,) * 3)
            key(h, t - 1, location=at(cx, y, 2)); key(h, t + 8, location=at(cx, y - 60, 0.8)); key(h, t + 15, location=at(cx, y, 1.2)); bob(h, t + 22, cx, y, 1.2, 26, 9); sway(h, t + 15, 10, 9); ease_all(h)
        n = boom(n, x, y, 1.6, f + 14, 22, (2.5, 5)); slabm = shine('hm%d' % j, '#FF5A8A', 0.3, 0, 0.3)
        hh = slab('hh%d' % j, heart_pts(0.22), 0.08, slabm, None, at(x, y - 120, 1)); show(hh, f + 18)
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


# ---- Mystery Night ------------------------------------------------------------------------------------------------

def mask(name, m, parent=None):
    """A party half-mask: cat-eye plate, dark eyes, gold trim and a feather."""
    g = link(name, None); dk = mat(name + 'd', '#14102A', 0.8)
    out = [(-0.72, 0.3), (-0.4, 0.3), (0, 0.16), (0.4, 0.3), (0.72, 0.3), (0.6, -0.12), (0.3, -0.3), (0.08, -0.12), (0, -0.04), (-0.08, -0.12), (-0.3, -0.3), (-0.6, -0.12)]
    slab(name + 'p', out, 0.12, m, g, bevel=0.04); slab(name + 'b', [(x * 1.07, z * 1.12) for x, z in out], 0.06, mat(name + 'g', '#FFC83D', 0.35, 0.2), g, (0, 0.06, 0), 0.02)
    for q in (-1, 1):
        e = ball(name + 'e%d' % q, 0.16, (q * 0.31, -0.06, 0.04), dk, g); e.scale = (1.15, 0.35, 0.62)
    if parent:
        g.parent = parent
    return g


def w_imposter():
    backdrop(a.bg); studio(); n = 0
    spots = [(q, i) for q in (0, 1) for i in range(5)]
    for j, (q, i) in enumerate(spots):
        x, y = (200 if q == 0 else 1720) + (60 if i % 2 else -60) * (1 if q == 0 else -1), 190 + i * 185; odd = (q, i) == (1, 1); g = grp('mk%d' % j, x, y, 1.8); g.rotation_mode = 'XYZ'
        mask('m%d' % j, shine('mm%d' % j, '#FF5A4E' if odd else '#6B5BD6', 0.35, 0.2), g)
        f = 8 + i * 4 + q * 20
        key(g, 0, scale=(1, 1, 1), rotation_euler=(0, 0, PI)); key(g, f + 8, rotation_euler=(0, 0, PI)); key(g, f + 20, rotation_euler=(0, 0, D(-16))); key(g, f + 26, rotation_euler=(0, 0, 0))
        rise(g, 0 + i * 2, x, y, 1.8)
        if odd:
            for k in range(9):
                key(g, 66 + k * 2, rotation_euler=(0, D(9 if k % 2 else -9), 0), location=at(x, y, 1.8))
            key(g, 94, location=at(x - 40, y + 90, -0.5), rotation_euler=(0, D(380), 0), scale=(2.0,) * 3); bob(g, 100, x - 40, y + 90, -0.5, 24, 10); sway(g, 106, 7, 10, base=D(360))
        else:
            for k in range(6):   # the others lean towards the odd one
                key(g, 92 + k * 10, rotation_euler=(0, D((10 if k % 2 else 3) * (1 if q == 0 else -1)), 0))
        ease_all(g)
    # question marks turn into an exclamation burst
    for i, (x, y) in enumerate(((420, 130), (70, 1010), (1480, 990), (1850, 1010), (420, 960))):
        g = grp('qm%d' % i, x, y, 1.2); txt('qt%d' % i, '?', 1.0, (0, 0, 0), mat('qc%d' % i, '#FFC83D', 0.4), g, 0.1); pop_in(g, 24 + i * 5, 1, 1.3, 9); pop_out(g, 84); ease_all(g)
        e = grp('xm%d' % i, x, y, 1.2); txt('xt%d' % i, '!', 1.15, (0, 0, 0), mat('xc%d' % i, '#FF5A4E', 0.4), e, 0.1); show(e, 91 + i * 2)
    n = boom(n, 1660, 400, 0, 86, 60, (4, 10), (55, 64)); shock(1660, 400, 0, 86, 560); glow(1660, 420, 2.4, '#FF8377', 420, 86, 0.55)
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


def w_bluffcards():
    backdrop(a.bg); studio(); n = 0; red, bk = mat('r', '#E2463C', 0.4), mat('k', '#1B1930', 0.4)
    # the face-down cards down both sides and along the bottom turn over in a wave
    spots = [(130, 230), (310, 290), (130, 520), (310, 580), (130, 810), (310, 870)] + [(520 + i * 176, 1000) for i in range(6)]
    for i, (x, y) in enumerate(spots):
        low = i > 5; g = grp('cg%d' % i, x, y, 1.8); g.rotation_mode = 'XYZ'; g.scale = (0.72 if low else 1,) * 3; c = card('cc%d' % i, g, back='#7A3FB0')
        slab('cs%d' % i, heart_pts(0.24) if i % 2 else dia_pts(0.3), 0.02, red if i % 2 else mat('gd%d' % i, '#FF8377'), c, (0, -0.04, -0.05), 0); txt('ct%d' % i, ('A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3')[i], 0.3, (-0.26, -0.04, 0.4), red if i % 2 else bk, c)
        f = 22 + i * 5; t = D(6 if i % 2 else -6)
        key(g, 0, rotation_euler=(0, t, PI)); key(g, f, rotation_euler=(0, t, PI)); key(g, f + 10, rotation_euler=(0, t, D(-14))); key(g, f + 14, rotation_euler=(0, t, 0))
        key(g, f, location=at(x, y, 1.8)); key(g, f + 6, location=at(x, y - 50, 1.2)); key(g, f + 13, location=at(x, y, 1.8)); ease_all(g)
    # the joker springs out of its box
    X = 1680; box = grp('jb', X, 960, 1.5); bm, gm = mat('bx', '#E2463C', 0.45), mat('gx', '#FFC83D', 0.35, 0.2)
    rbox('bxb', (1.35, 1.2, 1.1), (0, 0, 0), bm, 0.06, box, sub=False); slab('bxs', star_pts(0.36), 0.06, gm, box, (0, -0.62, 0)); lid = link('lid', None); lid.parent = box; lid.location = (0.7, 0, 0.56); lid.rotation_mode = 'XYZ'
    rbox('lidb', (1.45, 1.3, 0.14), (-0.7, 0, 0.06), gm, 0.04, lid, sub=False); key(lid, 84, rotation_euler=(0, 0, 0)); key(lid, 89, rotation_euler=(0, D(125), 0)); key(lid, 94, rotation_euler=(0, D(112), 0)); ease_all(lid)
    for k in range(10):
        key(box, 64 + k * 2, rotation_euler=(0, D(4 if k % 2 else -4), 0))
    key(box, 86, rotation_euler=(0, 0, 0)); ease_all(box)
    sp = link('spr', None); sp.location = at(X, 900, 1.5); cu = bpy.data.curves.new('coil', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.05; s = cu.splines.new('POLY'); s.points.add(120)
    for i in range(121):
        s.points[i].co = (0.26 * math.cos(i * 0.37), 0.26 * math.sin(i * 0.37), i / 120 * 2.0, 1)
    co = link('coilo', cu); co.parent = sp; co.data.materials.append(shine('cst', '#C9D3E0', 0.2))
    j = link('jok', None); j.location = at(X, 900, 1.5); sk = mat('sk', '#FFE3C4', 0.6)
    ball('jh', 0.46, (0, 0, 0.35), sk, j)
    for q in (-1, 0, 1):
        pts = [(-0.4, 0.62), (0.4, 0.62), (0.12, 1.5)] if q == 0 else [(q * 0.02, 0.6), (q * 0.46, 0.5), (q * 1.15, 0.85), (q * 0.62, 1.12)]
        slab('jq%d' % q, pts, 0.4, mat('jm%d' % q, ('#8A6BFF', '#E2463C', '#2ED3B7')[q + 1], 0.5), j, bevel=0.08); ball('jb%d' % q, 0.12, (0.12 if q == 0 else q * 1.17, 0, 1.52 if q == 0 else 0.84), gm, j)
    for i in range(7):
        t = i * 2 * PI / 7; cone('jc%d' % i, 0.17, 0.4, (0.42 * math.cos(t), 0.42 * math.sin(t) - 0.02, -0.12), mat('jr%d' % i, ('#E2463C', '#FFC83D')[i % 2], 0.5), (PI - 0.5 * math.sin(t), 0.6 * math.cos(t), 0), j)
    for q in (-1, 1):
        ball('je%d' % q, 0.07, (q * 0.17, -0.42, 0.45), bk, j); c = ball('jk%d' % q, 0.09, (q * 0.29, -0.38, 0.27), mat('jp%d' % q, '#FF8FA0', 0.7), j); c.scale = (1, 0.4, 1)
    slab('jsm', [(0.2 * math.cos(t), 0.17 * math.sin(t)) for t in (PI + i * PI / 10 for i in range(11))], 0.03, bk, j, (0, -0.47, 0.27), 0)
    hs = [(85, 0.02), (92, 1.35), (98, 0.8), (104, 1.12), (110, 0.92), (116, 1.02), (124, 0.96), (132, 1.02), (141, 0.97), (150, 1.0)]
    for f, h in hs:
        key(sp, f, scale=(1, 1, max(0.02, h))); key(j, f, location=at(X, 900, 1.5) + Vector((0, 0, 2.0 * h)), rotation_euler=(0, D(9 * (1 if f % 4 else -1)) if f > 90 else 0, 0))
    key(j, 83, scale=(0.001,) * 3); key(j, 88, scale=(1, 1, 1)); ease_all(sp); ease_all(j)
    n = boom(n, X, 620, 1, 88, 70, (4, 10), (54, 62)); shock(X, 620, 0.8, 88, 560)
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


def gem(name, r, m, parent=None, verts=8):
    g = link(name, None)
    cone(name + 'c', r, r * 0.42, (0, 0, r * 0.21), m, (0, 0, 0), g, r * 0.58, verts, False); cone(name + 'p', r, r * 1.05, (0, 0, -r * 0.525), m, (PI, 0, 0), g, 0, verts, False)
    if parent:
        g.parent = parent
    return g


def ray_fan(x, y, d, n, L, m, f, turn=60):
    """Beams of light out of a point, slowly turning."""
    g = grp('fan%d%d' % (x, f), x, y, d)
    for i in range(n):
        t = i * 2 * PI / n; w = 0.05 + 0.04 * (i % 3)
        o = slab('fr%d%d%d' % (x, f, i), [(0, 0), (L * math.sin(t - w), L * math.cos(t - w)), (L * math.sin(t + w), L * math.cos(t + w))], 0.001, m, g, bevel=0); no_light(o)
    key(g, f - 1, scale=(0.001,) * 3); key(g, f + 12, scale=(1, 1, 1)); key(g, f, rotation_euler=(0, 0, 0)); key(g, 150, rotation_euler=(0, D(turn), 0)); ease_all(g)
    return g


def beam_mat(name, col, strength, L):
    m = glow_mat(name, col, strength, 'ray'); nt = m.node_tree
    gr = next(x for x in nt.nodes if x.type == 'TEX_GRADIENT'); tc = next(x for x in nt.nodes if x.type == 'TEX_COORD'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / L,) * 3
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], gr.inputs['Vector'])
    return m


def w_mystery():
    backdrop(a.bg); studio(); n = 0
    dm = shine('dm', '#BFE6FF', 0.04, 0.35, 0.35)
    for q, x in ((-1, 240), (1, 1680)):
        f = 12 + (q > 0) * 8; b = grp('cs%d' % q, x, 930, 1.6); vel, gd = mat('v%d' % q, '#6B1F3E', 0.9, 0.6), shine('g%d' % q, '#FFC83D', 0.25)
        rbox('cb%d' % q, (1.9, 1.2, 0.62), (0, 0, 0), vel, 0.1, b); rbox('ct%d' % q, (1.98, 1.26, 0.1), (0, 0, 0.3), gd, 0.03, b, sub=False); ball('cl%d' % q, 0.12, (0, -0.64, 0.16), gd, b)
        lid = link('ld%d' % q, None); lid.parent = b; lid.location = (0, 0.6, 0.36); lid.rotation_mode = 'XYZ'; rbox('lb%d' % q, (1.9, 1.2, 0.34), (0, -0.6, 0.17), vel, 0.12, lid)
        key(lid, f + 8, rotation_euler=(0, 0, 0)); key(lid, f + 20, rotation_euler=(D(-105), 0, 0)); key(lid, f + 25, rotation_euler=(D(-95), 0, 0)); ease_all(lid); rise(b, 0, x, 930, 1.6); ease_all(b)
        g = gem('gm%d' % q, 0.8, dm); g.rotation_mode = 'XYZ'; key(g, f + 10, scale=(0.15,) * 3, location=at(x, 900, 1.5)); key(g, f + 12, scale=(0.3,) * 3); key(g, f + 46, location=at(x, 440, 0.9), scale=(1.1,) * 3); key(g, f + 52, scale=(1, 1, 1)); bob(g, f + 60, x, 440, 0.9, 20, 14)
        key(g, f, rotation_euler=(D(12), 0, 0)); key(g, 150, rotation_euler=(D(12), 0, D(420))); ease_all(g)
        key(g, f + 9, scale=(0.001,) * 3)
        glow(x, 440, 2.2, '#9FD8FF', 430, f + 42, 0.7); ray_fan(x, 440, 2.6, 14, 4.4, beam_mat('bm%d' % q, '#BFE6FF', 0.26, 4.4), f + 44, 50 * q)
        flash('pk%d' % q, at(x, 440, 0.3), '#FFFFFF', px_size(420, 0.3), f + 44, 16, 1.3); n = boom(n, x, 440, 1, f + 44, 30)
        for i in range(6):   # glints hop round the stone
            sx, sy = x + random.uniform(-130, 130), 440 + random.uniform(-120, 120)
            s = slab('gl%d%d' % (q, i), star_pts(0.32, 4, 0.14), 0.01, flat_mat('gs%d%d' % (q, i), '#FFFFFF', 1.5), None, at(sx, sy, -0.2), 0); s.scale = (0.001,) * 3; k = f + 52 + i * 11
            key(s, k - 1, scale=(0.001,) * 3); key(s, k + 4, scale=(1, 1, 1)); key(s, k + 9, scale=(0.001,) * 3); ease_all(s)
    # moonlight spots drift over the whole room
    for i in range(46):
        x0, y0, ph = random.uniform(20, 1900), random.uniform(30, 1060), random.uniform(0, 6); dim = 420 < x0 < 1500 and 200 < y0 < 900
        s = flash('ms%d' % i, at(x0, y0, 4), '#BFE6FF', 1, 2, 100, 0.25 if dim else 0.7); s.animation_data_clear(); r = px_size(random.uniform(12, 34), 4)
        for k in range(50, 157, 8):
            key(s, k, location=at(x0 + (k - 50) * 1.6, y0 + 30 * math.sin(k * 0.05 + ph), 4), scale=(r * min(1, (k - 50) / 24 + 0.01),) * 3)
        ease_all(s)
    twinkles(20, ((40, 1880), (30, 1050)), 3, 30, col='#DDF1FF')


def flake(name, r, m):
    g = link(name, None)
    for i in range(6):
        t = i * PI / 3; b = link(name + 'a%d' % i, None); b.parent = g; b.rotation_euler = (0, t, 0); rbox(name + 'b%d' % i, (r * 0.09, 0.05, r), (0, 0, r / 2), m, 0.01, b, sub=False)
        for q in (-1, 1):
            for z in (0.5, 0.75):
                s = link(name + 's%d%d%d' % (i, q, z * 100), None); s.parent = b; s.location = (0, 0, r * z); s.rotation_euler = (0, q * D(55), 0); rbox(name + 'c%d%d%d' % (i, q, z * 100), (r * 0.07, 0.05, r * 0.3), (0, 0, r * 0.15), m, 0.01, s, sub=False)
    return g


def w_wordhunt():
    backdrop(a.bg); studio(); n = 0; ice = shine('ice', '#CDEEFF', 0.1, 0.1, 0.3)
    # frost creeps in from the edges, holds, then melts
    for i in range(44):
        e = i % 4; u = random.uniform(0, 1); r = random.uniform(0.35, 0.8)
        x, y = ((u * 1920, 10 + random.uniform(0, 90)), (u * 1920, 1070 - random.uniform(0, 90)), (10 + random.uniform(0, 330), u * 1080), (1910 - random.uniform(0, 330), u * 1080))[e]
        g = flake('fl%d' % i, r * (0.7 if e < 2 else 1), ice); g.location = at(x, y, 2.6); g.rotation_euler = (0, random.uniform(0, 1), 0); f = 4 + int(random.uniform(0, 34)); m = 66 + int(random.uniform(0, 22))
        key(g, f, scale=(0.001,) * 3); key(g, f + 16, scale=(1, 1, 1)); key(g, m, scale=(1, 1, 1), location=at(x, y, 2.6)); key(g, m + 14, scale=(0.001,) * 3, location=at(x, y + 60, 2.6)); ease_all(g)
        if i % 2:
            d = ball('dr%d' % i, 0.07, (0, 0, 0), shine('drm%d' % i, '#8FD0FF', 0.05, 0.1, 0.2)); d.scale = (0.001,) * 3; key(d, m + 5, scale=(0.001,) * 3, location=at(x, y, 2)); key(d, m + 9, scale=(0.8, 0.8, 1.5), location=at(x, y + 30, 2)); key(d, m + 27, scale=(0.8, 0.8, 1.6), location=at(x, y + 900, 2)); ease_all(d)
    for q, x in ((-1, 215), (1, 1705)):
        g = grp('th%d' % q, x, 540, 1.2); gl, rd = mat('gl%d' % q, '#F4F8FF', 0.25), shine('rd%d' % q, '#FF4B45', 0.25, 0, 0.4)
        rbox('tube%d' % q, (0.56, 0.3, 3.1), (0, 0.1, 0.2), gl, 0.27, g); ball('bu%d' % q, 0.52, (0, 0.05, -1.55), gl, g).scale = (1, 0.7, 1); ball('br%d' % q, 0.38, (0, -0.16, -1.55), rd, g)
        rbox('bk%d' % q, (0.26, 0.1, 2.8), (0, -0.06, 0.2), mat('bkm%d' % q, '#C6CFE6', 0.5), 0.1, g, sub=False); r = link('rs%d' % q, None); r.parent = g; r.location = (0, -0.12, -1.4); rbox('rb%d' % q, (0.22, 0.14, 2.9), (0, 0, 1.45), rd, 0.07, r, sub=False)
        for f, v in ((0, 0.3), (40, 0.1), (62, 0.1), (84, 0.85), (90, 0.78), (104, 1.03), (112, 0.97), (122, 1.02), (135, 0.98), (150, 1.02)):
            key(r, f, scale=(1, 1, v))
        for i in range(7):
            rbox('tk%d%d' % (q, i), (0.16, 0.06, 0.035), (0.36, -0.05, -0.9 + i * 0.36), mat('tm%d%d' % (q, i), '#14123A'), 0.01, g, sub=False)
        ease_all(r); show(g, 0); key(g, 100, scale=(1, 1, 1)); key(g, 106, scale=(1.14,) * 3); key(g, 112, scale=(1, 1, 1)); ease_all(g)
        glow(x, 620, 3, '#FF9A3C', 640, 70, 0.75); glow(x, 1000, 3.2, '#FF5A2E', 520, 78, 0.6); n = boom(n, x, 200, 1, 104, 36, (3, 7), (44, 46))
    glow(960, 1120, 3.4, '#FF8A3C', 900, 82, 0.45); em = flat_mat('ember', '#FFC46B', 1.6)
    for i in range(60):
        x = random.choice((random.uniform(20, 420), random.uniform(1500, 1900), random.uniform(20, 1900))); o = ball('em%d' % i, random.uniform(0.02, 0.05), (0, 0, 0), em); no_light(o)
        fly(o, 80 + i % 44, at(x, 1090, 1.5), Vector((random.uniform(-0.5, 0.5), 0, random.uniform(2.5, 5))), random.randint(40, 66), -0.6, 0.5, 0.8, i)


def envelope(name, m, flap, seal):
    """An envelope whose flap turns on 'flap' (returned), with a card waiting inside."""
    g = link(name, None); rbox(name + 'b', (1.5, 0.06, 1.0), (0, 0.09, 0), m, 0.04, g, sub=False)
    slab(name + 'f', [(-0.75, -0.5), (0.75, -0.5), (0.75, 0.36), (0, -0.12), (-0.75, 0.36)], 0.04, flap, g, (0, -0.1, 0), 0.01)
    c = link(name + 'cd', None); c.parent = g; rbox(name + 'cb', (1.3, 0.03, 0.86), (0, 0, 0), mat(name + 'cm', '#FFF8EA', 0.6), 0.03, c, sub=False)
    slab(name + 'ck', [(-0.28, 0.02), (-0.18, 0.12), (-0.06, 0.0), (0.22, 0.28), (0.32, 0.18), (-0.06, -0.2)], 0.04, mat(name + 'km', '#2EA87A', 0.5), c, (0, -0.035, 0.0), 0.01)
    p = link(name + 'p', None); p.parent = g; p.location = (0, -0.12, 0.5); p.rotation_mode = 'XYZ'; slab(name + 't', [(-0.75, 0), (0.75, 0), (0, -0.66)], 0.03, m, p, bevel=0.01); cyl(name + 's', 0.14, 0.07, (0, -0.04, -0.56), seal, parent=p, bevel=0.02)
    return g, p, c


def w_dares():
    backdrop(a.bg); studio(); n = 0; cols = ('#F2C879', '#FF8377', '#2ED3B7', '#B59BFF'); sl = mat('seal', '#C0303A', 0.35)
    for j in range(8):
        q, i = j % 2, j // 2; x, y = (225 if q == 0 else 1695) + (55 if i % 2 else -55), 230 + i * 245; g, p, c = envelope('en%d' % j, mat('e%d' % j, cols[(i + q) % 4], 0.6), mat('ef%d' % j, '#FFF0D2' if i % 2 else cols[(i + q) % 4], 0.6), sl)
        g.location = at(x, y, 1.8); t = D((-7, 6, -4, 8)[i] * (1 if q else -1)); f = 26 + j * 5; g.rotation_mode = 'XYZ'
        key(g, j * 2, location=at(x + (-700 if q == 0 else 700), y, 1.8), rotation_euler=(0, t * 6, 0)); key(g, j * 2 + 12, location=at(x, y, 1.8), rotation_euler=(0, t, 0))
        key(p, f, rotation_euler=(0, 0, 0)); key(p, f + 5, rotation_euler=(D(-190), 0, 0)); key(p, f + 9, rotation_euler=(D(-175), 0, 0)); key(c, f + 4, location=(0, 0, 0)); key(c, f + 14, location=(0, 0, 0.75)); key(c, f + 19, location=(0, 0, 0.62))
        for o in (g, p, c):
            ease_all(o)
        n = boom(n, x, y - 60, 1, f + 5, 12, (2, 5), (35, 50))
    # DONE stamps rain down
    ink = [mat('i%d' % i, c, 0.5) for i, c in enumerate(('#E2463C', '#2EA87A', '#2E7BD6'))]; cr = mat('crm', '#FFF8EA', 0.6)
    for i in range(22):
        s = link('sp%d' % i, None); torus('so%d' % i, 0.42, 0.045, (0, 0, 0), ink[i % 3], (PI / 2, 0, 0), s); cyl('sd%d' % i, 0.42, 0.05, (0, 0.03, 0), cr, parent=s, bevel=0.01); w = txt('sw%d' % i, 'DONE', 0.25, (0, -0.02, 0), ink[i % 3], s, 0.008); w.rotation_euler = (PI / 2, D(-14), 0)
        x = (random.uniform(40, 420) if i % 2 else random.uniform(1500, 1880)) if i % 5 else random.uniform(450, 1470); f = 62 + i * 3; t = random.uniform(-0.5, 0.5); s.rotation_mode = 'XYZ'; end = random.uniform(985, 1055) if i % 5 else 1035
        key(s, f, location=at(x, -120, 0.4), rotation_euler=(1.2, t - 2, 0)); key(s, f + 17, location=at(x, end, 0.4), rotation_euler=(0.1, t, 0)); key(s, f + 21, location=at(x, end - 60, 0.4), rotation_euler=(0.3, t + 0.2, 0)); key(s, f + 26, location=at(x, end, 0.4), rotation_euler=(0, t + 0.1, 0)); ease_all(s)
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


# ---- Showtime -----------------------------------------------------------------------------------------------------

def frame(name, w, h, m, pic):
    g = link(name, None); rbox(name + 'p', (w, 0.05, h), (0, 0.04, 0), pic, 0.01, g, sub=False)
    for q in (-1, 1):
        rbox(name + 'v%d' % q, (0.16, 0.16, h + 0.3), (q * (w / 2 + 0.06), 0, 0), m, 0.05, g, sub=False); rbox(name + 'h%d' % q, (w + 0.3, 0.16, 0.16), (0, 0, q * (h / 2 + 0.06)), m, 0.05, g, sub=False)
    return g


def w_caption():
    backdrop(a.bg); studio(); n = 0; say = ('HA!', 'HEE', 'LOL', 'HO HO', 'HA HA', 'PFFT'); kinds = ('pig', 'cat', 'bunny', 'bear', 'panda', 'frog')
    for j in range(6):
        q, i = j % 2, j // 2; x, y = (220 if q == 0 else 1700), 215 + i * 310; w, h = ((1.35, 1.1), (1.1, 1.25), (1.4, 1.05))[i]
        g = frame('fr%d' % j, w, h, shine('gd%d' % j, '#E8B23A', 0.3, 0.5), mat('pc%d' % j, ('#2E9BE8', '#FF8377', '#2ED3B7', '#FFC83D', '#8A6BFF', '#FF9FB8')[j], 0.7)); c = critter('cr%d' % j, kinds[j], 0.36, g); c.location = (0, -0.12, -0.12)
        tilt = D((-11, 9, -7)[i] * (1 if q else -1)); f = 2 + j * 5; g.rotation_mode = 'XYZ'; drop(g, f, x, y, 2); key(g, f + 10, rotation_euler=(0, 0, 0))
        for k, v in enumerate((2.2, 0.3, 1.5, 0.7, 1.15, 1.0)):
            key(g, f + 16 + k * 5, rotation_euler=(0, tilt * v, 0))
        for k in range(8):   # the picture inside laughs
            key(c, 60 + j * 3 + k * 6, location=(0, -0.12, -0.12 + (0.07 if k % 2 else 0)))
        ease_all(g); ease_all(c)
        bx, by = x + (150 if q == 0 else -150), y - 120; b = bubble_say('bb%d' % j, mat('bm%d' % j, '#FFF8EA' if j % 3 else '#FFC83D', 0.5), 1.25, 0.66); b.scale = (1, 1, 1); b.location = at(bx, by, 0.6)
        t = txt('bt%d' % j, say[j], 0.36 if len(say[j]) < 5 else 0.3, (0, -0.1, 0), mat('btm%d' % j, '#14123A', 0.5), b); ff = 46 + j * 6; pop_in(b, ff, 1, 1.35, 9)
        for k in range(int((150 - ff - 12) / 8) + 1):
            key(b, ff + 12 + k * 8, rotation_euler=(0, D(5 if k % 2 else -5), 0), scale=((1.07 if k % 2 else 1),) * 3)
        ease_all(b); n = boom(n, bx, by, 0.8, ff, 12, (2, 5), (35, 50))
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


def trophy_pts(x, y, s):
    """A trophy drawn in one line, in pixels, starting at the base's left."""
    P = [(-0.5, 1), (0.5, 1), (0.5, 0.82), (0.14, 0.74), (0.12, 0.4), (0.4, 0.2), (0.55, -0.1), (0.85, -0.2), (0.98, -0.5), (0.85, -0.72), (0.62, -0.7), (0.62, -0.95), (-0.62, -0.95), (-0.62, -0.7), (-0.85, -0.72), (-0.98, -0.5), (-0.85, -0.2), (-0.55, -0.1), (-0.4, 0.2), (-0.12, 0.4), (-0.14, 0.74), (-0.5, 0.82), (-0.5, 1)]
    out = []
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        k = max(2, int(math.hypot(x1 - x0, y1 - y0) * 14)); out += [(x + s * (x0 + (x1 - x0) * i / k), y + s * (y0 + (y1 - y0) * i / k)) for i in range(k)]
    return out


def w_describe():
    backdrop(a.bg); studio(); n = 0; b = bubble_say('bs', mat('bsm', '#FFF8EA', 0.5), 1.9, 1.05); b.location = at(230, 260, 1.2); cd = mat('dots', '#14123A', 0.5)
    for i in range(3):
        o = ball('dt%d' % i, 0.13, (-0.5 + i * 0.5, -0.14, 0), cd, b)
        for k in range(8):
            key(o, 8 + i * 3 + k * 5, location=(-0.5 + i * 0.5, -0.14, 0.12 if k % 2 else 0))
        ease_all(o)
    show(b, 2)
    cols = ('#FFC83D', '#2ED3B7', '#FF8377')
    # the words run out of the bubble as one pencil line, along the bottom, and turn into a trophy on the right
    lead = [(230 - 30 * math.sin(t * 2.6) * 2, 350 + t * 590) for t in (i / 30 for i in range(31))] + [(230 + t * 1290, 960 + 38 * math.sin(t * 34) * (1 - t)) for t in (i / 110 for i in range(1, 111))]
    tr = trophy_pts(1690, 640, 190); ln = flat_mat('ln', '#FFC83D', 1.25); pts = lead + [(1520 + (tr[0][0] - 1520) * i / 8, 960 + (tr[0][1] - 960) * i / 8) for i in range(1, 8)] + tr
    L = [0]
    for p, q in zip(pts, pts[1:]):
        L.append(L[-1] + math.hypot(q[0] - p[0], q[1] - p[1]))
    so = stroke('line', pts, 0.9, 0.045, ln, 26, 100); ease_all(so.data, 'LINEAR'); pen = pencil('pen', 1.5); pen.rotation_mode = 'XYZ'
    for f in range(26, 101, 2):
        w = (f - 26) / 74 * L[-1]; i = next((k for k, v in enumerate(L) if v >= w), len(L) - 1); p = at(*pts[i], 0.7); key(pen, f, location=p + Vector((-0.95, -0.1, 0.95)), rotation_euler=(0, D(45 + 6 * (f % 4 - 1)), 0))
    key(pen, 112, location=at(1400, 300, 0.7), rotation_euler=(0, D(405), 0)); key(pen, 122, location=at(1450, 1000, 0.5), rotation_euler=(0, D(360 + 12), 0)); pen.scale = (0.001,) * 3; pen.keyframe_insert('scale', frame=24); key(pen, 27, scale=(1, 1, 1)); ease_all(pen, 'LINEAR')
    # it comes to life as a real gold cup
    g = trophy('cup', at(1690, 640, 1.2), 1.9, shine('cupm', '#FFC83D', 0.22, 0.6)); show(g, 104); slab('cs', star_pts(0.4), 0.08, mat('csm', '#FF5A4E', 0.4), g, (0, -1.0, 0.75)); sway(g, 116, 5, 10)
    flash('fl', at(1690, 640, 0.4), '#FFF4E0', px_size(420, 0.4), 103, 16, 1.4); shock(1690, 640, 0.4, 104, 520); glow(1690, 620, 2.6, '#FFC83D', 400, 104, 0.6); n = boom(n, 1690, 520, 0.8, 104, 60, (4, 9), (44, 46))
    # doodles pop up round the bubble
    for i, (x, y, p) in enumerate(((110, 560, star_pts(0.34)), (370, 600, heart_pts(0.36)), (100, 820, star_pts(0.34, 8, 0.7)), (380, 830, dia_pts(0.36)), (400, 110, star_pts(0.28)), (1500, 160, heart_pts(0.3)), (1820, 190, star_pts(0.36)), (1660, 130, dia_pts(0.28)))):
        pl = [(x + u * 178, y - v * 178) for u, v in p + p[:1]]; stroke('dd%d' % i, pl, 1.5, 0.03, flat_mat('dm%d' % i, cols[i % 3], 1.1), 40 + i * 6, 58 + i * 6)
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


def w_monster():
    backdrop(a.bg); studio(); n = 0; wh, dk = mat('wh', '#FFF8EA', 0.4), mat('dk', '#1B1930', 0.4)
    for q, x in ((-1, 230), (1, 1690)):
        g = grp('mo%d' % q, x, 600, 1.6); parts = []; C = ('#8A6BFF', '#FFC83D', '#FF6FB5') if q < 0 else ('#4CC46B', '#FF8A3C', '#2E9BE8')
        h = link('hd%d' % q, None); m = mat('hm%d' % q, C[0], 0.6, 0.3)
        if q < 0:
            rbox('hb', (1.35, 0.9, 1.0), (0, 0, 0), m, 0.3, h)
            for e in (-0.36, 0, 0.36):
                ball('e%d' % (e * 100), 0.2, (e, -0.44, 0.2), wh, h); ball('p%d' % (e * 100), 0.09, (e, -0.62, 0.2), dk, h)
            for e in (-1, 1):
                cone('hn%d' % e, 0.16, 0.5, (e * 0.5, 0, 0.68), wh, (0, e * D(24), 0), h)
        else:
            ball('hb2', 0.72, (0, 0, 0.05), m, h).scale = (1.05, 0.75, 0.9); ball('ey', 0.36, (0, -0.42, 0.22), wh, h); ball('pu', 0.16, (0, -0.74, 0.22), dk, h)
            for e in (-1, 1):
                cyl('an%d' % e, 0.04, 0.5, (e * 0.36, 0, 0.82), m, (0, e * D(22), 0), 0.01, h); ball('at%d' % e, 0.13, (e * 0.46, 0, 1.08), mat('am%d' % e, '#FFC83D', 0.4), h)
        slab('mt%d' % q, [(-0.42, 0), (0.42, 0), (0.32, -0.22), (-0.32, -0.22)], 0.06, dk, h, (0, -0.47 if q < 0 else -0.5, -0.14)); [cone('tt%d%d' % (q, t), 0.07, 0.15, (t * 0.2, -0.52, -0.21), wh, (PI, 0, 0), h) for t in (-1, 0, 1)]
        b = link('by%d' % q, None); bm = mat('bym%d' % q, C[1], 0.6, 0.3); ball('bb%d' % q, 0.72, (0, 0, 0), bm, b).scale = (1.0, 0.75, 0.85); ball('bl%d' % q, 0.46, (0, -0.3, -0.02), wh, b).scale = (0.95, 0.6, 0.95)
        arms = []
        for e in (-1, 1):
            r = link('ar%d%d' % (q, e), None); r.parent = b; r.location = (e * 0.6, 0, 0.2); r.rotation_mode = 'XYZ'; rbox('ab%d%d' % (q, e), (0.75, 0.26, 0.26), (e * 0.36, 0, 0), bm, 0.12, r); ball('ah%d%d' % (q, e), 0.2, (e * 0.78, 0, 0), mat('ahm%d%d' % (q, e), C[0], 0.6), r); arms.append((e, r))
        l = link('lg%d' % q, None); lm = mat('lgm%d' % q, C[2], 0.6, 0.3); rbox('hp%d' % q, (1.0, 0.7, 0.35), (0, 0, 0.12), lm, 0.16, l)
        for e in (-1, 1) if q < 0 else (-1, 0, 1):
            cyl('ll%d%d' % (q, e), 0.15, 0.7, (e * 0.33, 0, -0.3), lm, (0, 0, 0), 0.04, l); rbox('lf%d%d' % (q, e), (0.36, 0.55, 0.22), (e * 0.35, -0.12, -0.7), dk if q < 0 else wh, 0.1, l)
        # heads, bodies and legs spin past like reels, then snap together
        for k, (o, z) in enumerate(((h, 1.12), (b, 0.0), (l, -0.86))):
            o.parent = g; s = 1 if k % 2 else -1; f = 26 + k * 10 + (q > 0) * 5
            for t in range(4):
                key(o, t * (f / 4), location=(s * 4, 0, z)); key(o, (t + 0.9) * (f / 4), location=(-s * 4, 0, z))
            key(o, f, location=(s * 3, 0, z)); key(o, f + 5, location=(-s * 0.25, 0, z)); key(o, f + 9, location=(0, 0, z)); ease_all(o, 'LINEAR')
            flash('sn%d%d' % (q, k), at(x, 600 - z * 185, 0.6), '#FFF4E0', px_size(230, 0.6), f + 5, 9, 1.1); n = boom(n, x, 600 - z * 185, 1, f + 5, 14, (3, 6), (35, 50))
        f0 = 68 + (q > 0) * 5; shock(x, 600, 0.6, f0, 470); n = boom(n, x, 420, 0.8, f0, 36, (4, 8), (55, 65))
        for i, f in enumerate(range(f0, 158, 8)):   # and it dances
            u = 1 if i % 2 else -1; key(g, f, rotation_euler=(0, D(11 * u), 0), location=at(x + 26 * u, 600, 1.6)); key(g, f + 4, location=at(x, 540, 1.6)); key(h, f, rotation_euler=(0, D(-16 * u), 0))
            for e, r in arms:
                key(r, f, rotation_euler=(0, D(-e * (60 if u * e > 0 else -15)), 0))
        ease_all(g); ease_all(h); [ease_all(r) for _, r in arms]
    twinkles(16, ((40, 1880), (30, 1050)), 3, 30)


def book(name, x, y, d, f, cover):
    g = grp(name, x, y, d); pg, cv = mat(name + 'pg', '#FFF4DC', 0.8), mat(name + 'cv', cover, 0.5); out = []
    for q in (-1, 1):
        h = link(name + 'h%d' % q, None); h.parent = g; h.rotation_mode = 'XYZ'; rbox(name + 'c%d' % q, (1.2, 1.5, 0.08), (q * 0.6, 0, -0.06), cv, 0.03, h, sub=False); rbox(name + 'p%d' % q, (1.1, 1.38, 0.14), (q * 0.56, 0, 0.04), pg, 0.04, h, sub=False)
        for i in range(5):
            rbox(name + 'l%d%d' % (q, i), (0.8, 0.03, 0.01), (q * 0.58, -0.45 + i * 0.2, 0.115), mat(name + 'k%d%d' % (q, i), '#C9B48E'), 0.003, h, sub=False)
        key(h, f, rotation_euler=(0, D(-q * 88), 0)); key(h, f + 12, rotation_euler=(0, D(q * 6), 0)); key(h, f + 17, rotation_euler=(0, 0, 0)); ease_all(h)
    g.rotation_euler = (D(24), 0, 0)
    return g


def w_story():
    backdrop(a.bg); studio(); n = 0; pal = ('#FF8377', '#FFF4E0', '#B59BFF', '#2ED3B7', '#FFC83D')
    M = [mat('pa%d' % i, c, 0.8) for i, c in enumerate(pal)]; dk = mat('dk', '#3B2A66', 0.8)

    def paper(nm, parent, x, z, y, f, build):
        o = link(nm, None); o.parent = parent; o.location = (x, y, z); build(o); o.rotation_mode = 'XYZ'; key(o, f, rotation_euler=(D(100), 0, 0), scale=(0.001,) * 3); key(o, f + 1, scale=(1, 1, 1)); key(o, f + 10, rotation_euler=(D(-16), 0, 0)); key(o, f + 15, rotation_euler=(D(6), 0, 0)); key(o, f + 19, rotation_euler=(0, 0, 0)); ease_all(o)
        return o

    def tower_(nm, w, h, m, rf):
        def b(o):
            slab(nm + 'w', [(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], 0.08, m, o, bevel=0.01); slab(nm + 'r', [(-w * 0.68, h), (w * 0.68, h), (0, h + w * 1.35)], 0.1, rf, o, bevel=0.01); rbox(nm + 'i', (w * 0.24, 0.04, w * 0.4), (0, -0.05, h * 0.68), dk, 0.02, o, sub=False)
            slab(nm + 'fl', [(0, h + w * 1.3), (0, h + w * 1.3 + 0.4), (0.34, h + w * 1.3 + 0.28), (0.03, h + w * 1.3 + 0.15)], 0.03, M[4], o, bevel=0)
        return b

    def wall(o):
        pts = [(-0.75, 0), (0.75, 0), (0.75, 0.95)]; [pts.extend([(0.75 - i * 0.3, 0.95 if i % 2 == 0 else 0.8), (0.45 - i * 0.3, 0.95 if i % 2 == 0 else 0.8)]) for i in range(5)]
        slab('wl', pts, 0.08, M[1], o, bevel=0); slab('gt', [(-0.24, 0), (0.24, 0), (0.24, 0.36), (0.12, 0.56), (-0.12, 0.56), (-0.24, 0.36)], 0.1, dk, o, (0, -0.02, 0), 0)

    def tree(m, s):
        return lambda o: (slab('tk', [(-0.07 * s, 0), (0.07 * s, 0), (0.07 * s, 0.4 * s), (-0.07 * s, 0.4 * s)], 0.08, dk, o, bevel=0), [slab('tl', [(-0.5 * s * (1 - k * 0.22), (0.3 + k * 0.4) * s), (0.5 * s * (1 - k * 0.22), (0.3 + k * 0.4) * s), (0, (1.0 + k * 0.42) * s)], 0.08, m, o, (0, -0.02 * k, 0), 0) for k in range(3)])
    A = book('ba', 265, 940, 1.4, 10, '#C0303A'); B = book('bb', 1655, 940, 1.4, 18, '#2E6BC6')
    for g, f, x in ((A, 0, 265), (B, 6, 1655)):
        rise(g, f, x, 940, 1.4); ease_all(g)
    paper('t1', A, -0.72, 0.1, 0.35, 30, tower_('a', 0.6, 1.9, M[2], M[0])); paper('t2', A, 0.72, 0.1, 0.35, 36, tower_('b', 0.6, 1.6, M[2], M[3])); paper('t3', A, 0, 0.1, 0.45, 42, tower_('c', 0.75, 2.3, M[0], M[2])); paper('wal', A, 0, 0.1, 0.0, 48, wall)
    for i, (x, y, s, m) in enumerate(((-0.8, 0.4, 1.2, 3), (0.75, 0.45, 1.45, 3), (-0.2, 0.5, 1.7, 3), (0.35, 0.1, 1.0, 4), (-0.65, -0.1, 0.85, 4))):
        paper('tr%d' % i, B, x, 0.1, y, 38 + i * 6, tree(M[m], s))
    mo = link('moon', None); pts = [(0.62 * math.cos(t), 0.62 * math.sin(t)) for t in (D(60) + i * D(240) / 20 for i in range(21))] + [(0.24 + 0.5 * math.cos(t), 0.5 * math.sin(t)) for t in (D(262) - i * D(164) / 14 for i in range(15))]
    slab('mn', pts, 0.1, shine('mnm', '#FFE08A', 0.5, 0, 0.4), mo, bevel=0.02); mo.location = at(1690, 250, 1.6); show(mo, 66); sway(mo, 78, 8, 12); glow(1690, 250, 2.6, '#FFE08A', 260, 68, 0.5)
    for i, (w, x, y) in enumerate((('ONCE', 150, 130), ('UPON', 360, 215), ('A', 480, 110), ('TIME', 1460, 120), ('OOPS!', 1500, 1010), ('THE END', 470, 1010))):
        g = grp('wd%d' % i, x, y, 0.8 if i < 4 else -1.6); L = 0.34 * len(w) + 0.3; rbox('wp%d' % i, (L, 0.06, 0.56), (0, 0, 0), M[(1, 4, 0, 3, 4, 1)[i]], 0.06, g, sub=False); txt('wt%d' % i, w, 0.38, (0, -0.05, 0), mat('wi%d' % i, '#2A1D52'), g, 0.015); show(g, 60 + i * 7); sway(g, 72 + i * 7, 5, 11, base=D(-4 if i % 2 else 4)); n = boom(n, x, y, 1, 61 + i * 7, 9, (2, 4), (30, 45))
    for x, f in ((265, 52), (1655, 64)):
        n = boom(n, x, 620, 0.8, f, 30, (3, 7))
    twinkles(18, ((40, 1880), (30, 1050)), 3, 30, col='#FFE6A8')


def w_debate():
    backdrop(a.bg); studio(); n = 0; R = link('rope', None); r1, r2 = mat('r1', '#D9B27A', 0.85), mat('r2', '#B88A50', 0.85); Z = 985
    for i in range(86):   # twisted strands
        b = ball('rs%d' % i, 0.17, ((i - 43) * 0.17, 0, 0), r1 if i % 2 else r2, R); b.scale = (0.95, 1, 0.62); b.rotation_euler = (0, D(38), 0)
    kn = mat('kn', '#FF5A4E', 0.5); torus('rk', 0.2, 0.1, (0, 0, 0), kn, (0, PI / 2, 0), R); slab('fg', [(-0.02, 0), (0.0, 0.95), (0.22, 0.72), (0.44, 0.95), (0.42, 0)], 0.04, kn, R, (-0.2, -0.2, 0.0))
    # it tightens, trembles one way and the other, then snaps to the right
    for f, x in ((0, 960), (10, 900), (18, 1010), (26, 880), (33, 1030), (40, 900), (46, 1010), (51, 930), (55, 950), (61, 1500), (66, 1420), (72, 1450), (90, 1440), (110, 1455), (130, 1440), (150, 1452)):
        key(R, f, location=at(x, Z + (4 if f % 2 else -4), 1.2))
    ease_all(R)
    for q, x, c in ((-1, 215, '#2E9BE8'), (1, 1705, '#FF5A4E')):   # two hands haul on it
        h = link('hn%d' % q, None); m = mat('hm%d' % q, c, 0.55); rbox('ha%d' % q, (1.7, 0.5, 0.5), (q * 1.0, 0, 0), m, 0.2, h); sk = mat('hs%d' % q, '#F2BE94' if q < 0 else '#9A6238', 0.6); rbox('hp%d' % q, (0.6, 0.62, 0.62), (0, 0, 0), sk, 0.22, h)
        for k in range(4):
            rbox('hf%d%d' % (q, k), (0.15, 0.3, 0.6), (-0.24 + k * 0.16, -0.3, 0), sk, 0.07, h)
        for f, dx in ((0, 0), (10, -50), (18, 50), (26, -70), (33, 65), (40, -50), (46, 50), (55, 0), (61, 60 if q > 0 else 330), (68, 30 if q > 0 else 260), (80, 30 if q > 0 else 260)):
            key(h, f, location=at(x + dx, Z, 0.9))
        if q > 0:
            for k, f in enumerate(range(80, 157, 8)):
                key(h, f, location=at(x + 30, Z - (30 if k % 2 else 0), 0.9))
        ease_all(h)
    for i in range(34):   # dust
        x = random.uniform(1150, 1880); o = ball('du%d' % i, random.uniform(0.12, 0.3), (0, 0, 0), mat('dm%d' % i, '#CDB892', 1.0, 0, 0.5)); fly(o, 57 + i % 8, at(x, 1060, 1), Vector((random.uniform(-2, 2), 0, random.uniform(1, 3))), random.randint(26, 44), 0.8, 0.1, 2, i)
    # flags run up both sides, the winner's side waving hard
    for q, x0, c in ((0, 70, '#2E9BE8'), (1, 1850, '#FF5A4E')):
        for i in range(5):
            s = -1 if q else 1; x, y = x0 + s * (i % 2) * 170, 170 + i * 150; g = grp('fg%d%d' % (q, i), x, y, 2); m = mat('fm%d%d' % (q, i), c if i % 2 else '#FFC83D', 0.6); cyl('fp%d%d' % (q, i), 0.04, 1.1, (0, 0, -0.1), r1, (0, 0, 0), 0.01, g); w = link('fw%d%d' % (q, i), None); w.parent = g; w.rotation_mode = 'XYZ'
            slab('fs%d%d' % (q, i), [(0, 0.44), (s * 0.95, 0.12), (0, -0.16)], 0.04, m, w); rise(g, 8 + i * 5 + q * 2, x, y, 2); [(key(g, 64 + i * 3 + k * 12, location=at(x, y, 2)), key(g, 69 + i * 3 + k * 12, location=at(x, y - 40, 2)), key(g, 74 + i * 3 + k * 12, location=at(x, y, 2))) for k in range(6 if q else 0)]; ease_all(g)
            for k, f in enumerate(range(12, 157, 6)):
                key(w, f, rotation_euler=(0, D((10 if q else 5) * (1 if k % 2 else -1)), D((28 if q else 14) * (1 if k % 2 else -1))))
            ease_all(w)
    n = boom(n, 1640, 560, 0.8, 60, 70, (4, 10), (60, 85)); shock(1450, Z, 0.8, 59, 520); flash('sn', at(1450, Z, 0.6), '#FFE6A8', px_size(360, 0.6), 58, 14, 1.3); n = boom(n, 280, 600, 1, 84, 24, (3, 6)); n = boom(n, 1700, 300, 1, 96, 40, (4, 8), (50, 54))
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


# ---- New Kinds ----------------------------------------------------------------------------------------------------

def peek(name, kind, x, y0, y1, d, f, s=0.55, hold=26, again=None):
    """A critter that pops up from behind something (y0 hidden, y1 showing), looks about and waves its ears."""
    c = critter(name, kind, s); key(c, 0, location=at(x, y0, d)); key(c, f, location=at(x, y0, d)); key(c, f + 6, location=at(x, y1 - 30, d)); key(c, f + 10, location=at(x, y1, d))
    for k, g in enumerate(range(f + 14, 157, 9)):
        key(c, g, rotation_euler=(0, D(9 if k % 2 else -9), D(14 if k % 4 < 2 else -14)), location=at(x, y1 - (14 if k % 2 else 0), d))
    ease_all(c)
    return c


def w_hide():
    backdrop(a.bg); studio(); n = 0; wood, gold, red = mat('wd', '#8A5A34', 0.6), shine('gd', '#FFC83D', 0.3), mat('rd', '#C8453F', 0.8, 0.4)
    L = grp('arm', 235, 890, 1.2)   # armchair
    rbox('ab', (2.0, 0.7, 1.5), (0, 0.4, 0.35), red, 0.3, L); rbox('as', (1.7, 1.2, 0.5), (0, -0.2, -0.35), mat('rs', '#E0655C', 0.8, 0.4), 0.18, L)
    for q in (-1, 1):
        rbox('aa%d' % q, (0.45, 1.3, 1.0), (q * 0.98, -0.15, -0.2), red, 0.2, L); cyl('af%d' % q, 0.09, 0.3, (q * 0.8, -0.3, -0.85), wood, (0, 0, 0), 0.02, L)
    C = grp('cab', 1700, 850, 1.2); rbox('cb', (1.9, 0.9, 2.2), (0, 0.2, 0), wood, 0.06, C, sub=False)   # cabinet
    for i in range(3):
        rbox('cd%d' % i, (1.65, 0.08, 0.58), (0, -0.28, 0.68 - i * 0.68), mat('cdm%d' % i, '#A8703F', 0.55), 0.04, C, sub=False); ball('ck%d' % i, 0.08, (0, -0.38, 0.68 - i * 0.68), gold, C)
    P = frame('pic', 1.5, 1.1, gold, mat('pcm', '#2E7BD6', 0.7)); P.location = at(230, 300, 1.2); slab('hill', [(-0.75, -0.55), (0.75, -0.55), (0.75, -0.1), (0.3, 0.12), (-0.2, -0.2), (-0.75, 0.05)], 0.03, mat('hl', '#4CC46B', 0.7), P, (0, -0.01, 0), 0); ball('sun', 0.16, (0.4, 0, 0.3), gold, P)
    S = grp('shelf', 1690, 400, 1.2); rbox('sb', (2.1, 0.6, 0.12), (0, 0, 0), wood, 0.03, S, sub=False); vs = cyl('vase', 0.3, 0.7, (0.55, 0, 0.42), mat('vs', '#2ED3B7', 0.35), (0, 0, 0), 0.12, S)
    for i in range(5):
        rbox('bk%d' % i, (0.17, 0.4, 0.62 + (i % 3) * 0.09), (-0.85 + i * 0.19, 0, 0.4), mat('bkm%d' % i, ('#FF8377', '#FFC83D', '#8A6BFF', '#2E9BE8', '#4CC46B')[i], 0.6), 0.02, S, sub=False)
    G = grp('gift', 540, 1010, 0.9); rbox('gb', (0.85, 0.7, 0.6), (0, 0, 0), mat('gbm', '#8A6BFF', 0.5), 0.04, G, sub=False); rbox('gr', (0.16, 0.72, 0.62), (0, 0, 0), gold, 0.02, G, sub=False)
    T = grp('pot', 1390, 1010, 0.9); cone('pt', 0.26, 0.6, (0, 0, 0), mat('ptm', '#E07A4A', 0.7), (0, 0, 0), T, 0.4)
    for i in range(7):
        slab('lf%d' % i, [(0, 0), (0.1, 0.35), (0, 0.8 + 0.1 * (i % 3)), (-0.1, 0.35)], 0.03, mat('lfm%d' % i, '#4CC46B' if i % 2 else '#2E9A55', 0.6), T, (0, 0, 0.25)).rotation_euler = (0, D(-60 + i * 20), 0)
    for i, (k, x, y0, y1, d, f, s) in enumerate((('cat', 180, 800, 655, 2.2, 22, 0.55), ('frog', 320, 860, 690, 2.3, 34, 0.45), ('mouse', 1650, 760, 590, 2.2, 28, 0.5), ('bunny', 1790, 800, 620, 2.4, 46, 0.42), ('bear', 130, 290, 130, 2.2, 52, 0.48), ('panda', 350, 300, 180, 2.4, 64, 0.42), ('fox', 1600, 380, 235, 2.2, 58, 0.5), ('pig', 540, 1060, 905, 1.5, 70, 0.42), ('mouse', 1390, 1100, 930, 1.7, 78, 0.42))):
        peek('pk%d' % i, k, x, y0, y1, d, f, s); n = boom(n, x, y1 - 40, d - 0.8, f + 5, 13, (2, 5), (36, 50))
    for i, f in enumerate((24, 36, 48, 60)):   # the furniture jumps as they come out
        o = (L, C, P, S)[i]; l = o.location.copy()
        for k in range(6):
            key(o, f + k * 2, rotation_euler=(0, D(2.5 if k % 2 else -2.5), 0))
        key(o, f + 12, rotation_euler=(0, 0, 0)); ease_all(o)
    # a magnifying glass sweeps past
    m = link('mag', None); torus('mr', 0.55, 0.09, (0, 0, 0), gold, parent=m); cyl('mh', 0.09, 0.9, (0.75, 0, -0.75), wood, (0, D(-45), 0), 0.03, m); ln = cyl('ml', 0.52, 0.02, (0, 0.02, 0), mat('mlm', '#CFEBFF', 0.1, 0, 0.22), parent=m, bevel=0)
    for f, x, y in ((0, -200, 500), (20, 240, 520), (40, 330, 1000), (62, 960, 1010), (84, 1640, 980), (104, 1700, 560), (124, 1500, 130), (150, 1440, 110)):
        key(m, f, location=at(x, y, -0.2), rotation_euler=(0, D(10 * math.sin(f)), 0))
    ease_all(m); twinkles(12, ((40, 1880), (30, 1050)), 3, 30)


def penguin(name, scarf):
    g = link(name, None); dk, wh, go, sc = mat(name + 'd', '#26304F', 0.5), mat(name + 'w', '#FFF8EA', 0.6), mat(name + 'o', '#FF9A3C', 0.5), mat(name + 's', scarf, 0.8, 0.5)
    ball(name + 'b', 0.6, (0, 0, 0), dk, g).scale = (0.9, 0.8, 1.2); ball(name + 't', 0.48, (0, -0.2, -0.08), wh, g).scale = (0.88, 0.75, 1.15); ball(name + 'h', 0.42, (0, 0, 0.85), dk, g)
    for q in (-1, 1):
        ball(name + 'f%d' % q, 0.2, (q * 0.14, -0.26, 0.86), wh, g).scale = (0.85, 0.7, 1.1); ball(name + 'e%d' % q, 0.055, (q * 0.14, -0.4, 0.92), dk, g); w = ball(name + 'w%d' % q, 0.34, (q * 0.68, 0, 0.22), dk, g); w.scale = (1.3, 0.4, 0.5); w.rotation_euler = (0, D(-q * 18), 0)
        ball(name + 'g%d' % q, 0.2, (q * 0.24, -0.16, -0.72), go, g).scale = (0.9, 1.4, 0.4); rbox(name + 'k%d' % q, (0.05, 0.7, 0.12), (q * 0.24, -0.16, -0.84), mat(name + 'km%d' % q, '#DDE8F5', 0.2), 0.02, g, sub=False)
    cone(name + 'n', 0.1, 0.28, (0, -0.48, 0.8), go, (PI / 2, 0, 0), g); torus(name + 'sc', 0.36, 0.12, (0, 0, 0.55), sc, (0, 0, 0), g); r = rbox(name + 'sd', (0.2, 0.1, 0.6), (0.3, -0.35, 0.25), sc, 0.05, g, sub=False)
    return g


def w_thinice():
    backdrop(a.bg); studio(); n = 0
    # northern lights: three waving curtains across the top
    for c, (col, y, amp) in enumerate((('#2ED3B7', 120, 34), ('#7CFF9B', 190, 28), ('#8A6BFF', 70, 26))):
        m = bpy.data.materials.new('au%d' % c); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new
        tc, sp, rp, em, tr, ad, out, ns, mu = N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ'), N('ShaderNodeValToRGB'), N('ShaderNodeEmission'), N('ShaderNodeBsdfTransparent'), N('ShaderNodeAddShader'), N('ShaderNodeOutputMaterial'), N('ShaderNodeTexNoise'), N('ShaderNodeMath')
        rp.color_ramp.elements[0].position, rp.color_ramp.elements[0].color = 0.0, (0, 0, 0, 1); rp.color_ramp.elements[1].position, rp.color_ramp.elements[1].color = 1.0, (0, 0, 0, 1); e = rp.color_ramp.elements.new(0.16); e.color = (1, 1, 1, 1)
        mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (34, 1, 0.6); nt.links.new(tc.outputs['UV'], sp.inputs[0]); nt.links.new(sp.outputs['Y'], rp.inputs[0]); nt.links.new(tc.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], ns.inputs['Vector']); mu.operation = 'MULTIPLY'; nt.links.new(rp.outputs[0], mu.inputs[0]); nt.links.new(ns.outputs['Fac'], mu.inputs[1]); m2 = N('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = 0.62; nt.links.new(mu.outputs[0], m2.inputs[0])
        em.inputs['Color'].default_value = srgb(col); nt.links.new(m2.outputs[0], em.inputs['Strength']); nt.links.new(tr.outputs[0], ad.inputs[0]); nt.links.new(em.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], out.inputs['Surface'])
        K = 60; me = bpy.data.meshes.new('cur%d' % c); vs = []
        for i in range(K + 1):
            lo, hi = at(-60 + i * 34, y + 130, 6 + c * 0.4), at(-60 + i * 34, y - 190, 6 + c * 0.4); vs += [tuple(lo), tuple(hi)]
        me.from_pydata(vs, [], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(K)]); uv = me.uv_layers.new()
        for p in me.polygons:
            for li in p.loop_indices:
                v = me.loops[li].vertex_index; uv.data[li].uv = ((v // 2) / K, v % 2)
        o = link('cur%d' % c, me); o.data.materials.append(m); no_light(o); o.shape_key_add(name='b')
        for s in range(2):
            kb = o.shape_key_add(name='w%d' % s)
            for i in range(K + 1):
                dz = px_size(amp, 6) * math.sin(i * 0.22 + c + s * PI / 2) + px_size(amp * 0.5, 6) * math.sin(i * 0.5 + s * 1.5)
                for t in (0, 1):
                    co = kb.data[2 * i + t].co; co.z += dz
            for f in range(0, 157, 8):
                kb.value = 0.5 + 0.5 * math.sin(f * 0.07 + s * PI / 2 + c); kb.keyframe_insert('value', frame=f)
        key(o, 0, scale=(1, 1, 0.001)); key(o, 30, scale=(1, 1, 1)); ease_all(o)
    gold = shine('ice', '#FFCF5A', 0.12, 0.45, 0.12); snow = mat('snow', '#FFF8EA', 0.8)
    for q, x in ((-1, 245), (1, 1675)):
        F = grp('fl%d' % q, x, 975, 1.2); rn = random.Random(q + 5); rr = [rn.uniform(0.85, 1.1) for _ in range(11)]
        bpy.ops.mesh.primitive_cylinder_add(vertices=11, radius=1.35, depth=0.4); o = bpy.context.object; o.data.materials.append(gold); o.parent = F; o.scale = (1, 0.8, 1)
        for v in o.data.vertices:
            k = int(round(math.atan2(v.co.y, v.co.x) / (2 * PI / 11))) % 11; v.co.x *= rr[k]; v.co.y *= rr[k]
        t = o.copy(); t.data = o.data.copy(); bpy.context.scene.collection.objects.link(t); t.data.materials.clear(); t.data.materials.append(snow); t.parent = F; t.scale = (0.9, 0.72, 0.16); t.location = (0, 0, 0.2)
        F.rotation_euler = (D(14), 0, 0); rise(F, 2 + (q > 0) * 6, x, 975, 1.2)
        for k, f in enumerate(range(26, 157, 14)):
            key(F, f, location=at(x, 975 + (9 if k % 2 else -5), 1.2), rotation_euler=(D(14), D(2.5 if k % 2 else -2.5), 0))
        ease_all(F); p = penguin('pg%d' % q, '#FF5A4E' if q < 0 else '#2ED3B7'); p.rotation_mode = 'XYZ'; f0 = 22 + (q > 0) * 8
        key(p, f0, location=at(x + q * 500, 700, 1.2), rotation_euler=(0, 0, 0)); key(p, f0 + 9, location=at(x + q * 200, 420, 1.2)); key(p, f0 + 18, location=at(x, 765, 1.2), scale=(1, 1, 1)); key(p, f0 + 21, scale=(1.12, 1.12, 0.85)); key(p, f0 + 25, scale=(1, 1, 1))
        key(p, f0 + 22, rotation_euler=(0, 0, 0)); key(p, 118, rotation_euler=(0, 0, D(-q * 1440))); key(p, 124, rotation_euler=(0, D(6), D(-q * 1440))); key(p, 130, rotation_euler=(0, 0, D(-q * 1440)))
        key(p, 124, location=at(x, 765, 1.2)); key(p, 130, location=at(x, 620, 1.2)); key(p, 137, location=at(x, 765, 1.2)); ease_all(p)
        sp = flat_mat('spk%d' % q, '#FFFFFF', 1.4)
        for i in range(50):
            s = ball('sk%d%d' % (q, i), random.uniform(0.015, 0.04), (0, 0, 0), sp); no_light(s); an = random.uniform(0, 2 * PI); fly(s, f0 + 24 + i, at(x, 915, 1.0), Vector((math.cos(an) * 3.2, -1, random.uniform(0.8, 2.2))), 26, 2.5, 0, 1.5, i)
        glow(x, 930, 2.6, '#FFC83D', 430, 30, 0.5); n = boom(n, x, 560, 0.8, 118, 40, (4, 8), (30, 32))
    for i in range(50):
        s = ball('snf%d' % i, random.uniform(0.02, 0.05), (0, 0, 0), snow); x, ph = random.uniform(0, 1920), random.uniform(0, 1100); d = random.uniform(0, 4)
        for f in (0, 75, 150):
            key(s, f, location=at(x + 30 * math.sin(f * 0.05 + ph), ph - 300 + f * 4, d))
        ease_all(s, 'LINEAR')


def cookie(name, r, m, ch):
    g = link(name, None); cyl(name + 'c', r, r * 0.34, (0, 0, 0), m, bevel=r * 0.14, parent=g, verts=28); rn = random.Random(name)
    for i in range(8):
        t, u = rn.uniform(0, 6.28), rn.uniform(0.1, 0.78) * r; ball(name + 'k%d' % i, r * 0.13, (u * math.cos(t), -r * 0.16, u * math.sin(t)), ch, g)
    return g


def w_cookiejar():
    backdrop(a.bg); studio(); n = 0; gl, dm, cm = mat('gl', '#D6F2FF', 0.08, 0, 0.2), mat('dough', '#D99A52', 0.85), mat('choc', '#4A2A18', 0.6)
    for q, x in ((-1, 250), (1, 1670)):
        j = grp('jar%d' % q, x, 290, 1.6); cyl('jb%d' % q, 0.85, 1.6, (0, 0, 0), gl, (0, 0, 0), 0.25, j); torus('jr%d' % q, 0.72, 0.07, (0, 0, 0.82), mat('jrm%d' % q, '#EAF8FF', 0.15, 0, 0.75), (0, 0, 0), j); torus('jt%d' % q, 0.82, 0.05, (0, 0, -0.74), mat('jbm%d' % q, '#EAF8FF', 0.15, 0, 0.6), (0, 0, 0), j)
        rbox('lbl%d' % q, (0.95, 0.04, 0.5), (0, -0.86, 0), mat('lm%d' % q, '#FFF4DC', 0.7), 0.04, j, sub=False); slab('lh%d' % q, heart_pts(0.17), 0.05, mat('lhm%d' % q, '#FF5A4E', 0.5), j, (0, -0.9, 0))
        for i in range(13):
            c = cookie('in%d%d' % (q, i), 0.28, dm, cm); c.parent = j; rn = random.Random(i + q); c.location = (rn.uniform(-0.45, 0.45), rn.uniform(-0.3, 0.3), -0.6 + i * 0.09); c.rotation_euler = (rn.uniform(-1, 1), rn.uniform(0, 3), 0); k = 46 + i * 5; key(c, k, scale=(1, 1, 1)); key(c, k + 1, scale=(0.001,) * 3); ease_all(c, 'CONSTANT')
        lid = grp('lid%d' % q, x, 120, 1.6); cyl('li%d' % q, 0.82, 0.2, (0, 0, 0), mat('lim%d' % q, '#FF5A4E', 0.35), (0, 0, 0), 0.06, lid); ball('lk%d' % q, 0.18, (0, 0, 0.2), shine('lkm%d' % q, '#FFC83D', 0.25), lid)
        f = 30 + (q > 0) * 6; drop(j, 0 + (q > 0) * 4, x, 290, 1.6); drop(lid, 0 + (q > 0) * 4, x, 128, 1.6); lid.rotation_mode = 'XYZ'; key(lid, f, rotation_euler=(0, 0, 0), location=at(x, 128, 1.6)); key(lid, f + 10, location=at(x - q * 160, -60, 1.2), rotation_euler=(0.4, D(160 * -q), 0)); key(lid, f + 34, location=at(x - q * 190, 1015, 1.0), rotation_euler=(0.2, D(540 * -q), 0)); key(lid, f + 39, location=at(x - q * 200, 960, 1.0)); key(lid, f + 44, location=at(x - q * 210, 1030, 1.0), rotation_euler=(D(60), D(540 * -q), 0)); ease_all(lid)
        for k in range(5):
            key(j, f - 10 + k * 3, rotation_euler=(0, D(5 if k % 2 else -5), 0))
        key(j, f + 14, rotation_euler=(0, D(-q * 128), 0)); key(j, f + 20, rotation_euler=(0, D(-q * 118), 0)); sway(j, f + 26, 4, 8, base=D(-q * 120)); ease_all(j)
        # they pour out and pile up
        for i in range(30):
            c = cookie('ck%d%d' % (q, i), random.uniform(0.25, 0.34), dm, cm); c.rotation_mode = 'XYZ'; s = f + 14 + i * 2.2; px = x - q * 110; row = 0 if i < 11 else 1 if i < 20 else 2 if i < 26 else 3; col = i - (0, 11, 20, 26)[row]; W = (11, 9, 6, 4)[row]
            ex, ey = x + (col - (W - 1) / 2) * 46 * (1 if i % 2 else 1), 1040 - row * 48; dd = random.uniform(0.6, 1.2); r0 = random.uniform(-3, 3)
            key(c, s - 1, scale=(0.001,) * 3); key(c, s, scale=(1, 1, 1), location=at(px, 390, 1.4), rotation_euler=(0.5, r0, 0)); key(c, s + 7, location=at(px + (ex - px) * 0.35, 560, dd)); key(c, s + 17, location=at(ex, ey, dd), rotation_euler=(0.2, r0 + 3, 0)); key(c, s + 20, location=at(ex, ey - 34, dd)); key(c, s + 24, location=at(ex, ey, dd), rotation_euler=(random.uniform(-0.5, 0.2), r0 + 3.3, 0)); ease_all(c)
        for i in range(46):
            b = rbox('cr%d%d' % (q, i), (0.05, 0.05, 0.05), (0, 0, 0), dm if i % 3 else cm, 0.01, None, sub=False); fly(b, int(f + 14 + i * 1.5), at(x - q * 110, 400, 1), Vector((random.uniform(-1.6, 1.6), -1, random.uniform(-1, 2))), 40, 4.5, 0, 1, i)
        glow(x, 900, 2.6, '#FFB35C', 420, f + 24, 0.4); n = boom(n, x, 700, 0.6, 104 + (q > 0) * 6, 34, (3, 7), (38, 39))
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30, col='#FFE2B0')


def w_knockout():
    backdrop(a.bg); studio(); n = 0; sil = mat('sil', '#141031', 0.9); cream, tom, leaf, rose = mat('pop', '#FFF1C9', 0.7), mat('tom', '#E5372C', 0.25), mat('lf', '#3FA85A', 0.6), mat('ros', '#D91E4A', 0.5)
    for i in range(18):   # the crowd, throwing arms up
        x = 20 + i * 111; p = link('fan%d' % i, None); ball('fh%d' % i, 0.34, (0, 0, 0.55), sil, p); rbox('fb%d' % i, (1.05, 0.5, 0.95), (0, 0, -0.25), sil, 0.3, p, sub=False); ph = (i * 37) % 23
        ar = link('ar%d' % i, None); ar.parent = p; ar.location = (0.42 if i < 9 else -0.42, 0, 0.1); ar.rotation_mode = 'XYZ'; rbox('ab%d' % i, (0.17, 0.17, 1.5), (0, 0, 0.75), sil, 0.07, ar, sub=False)
        for k, f in enumerate(range(0, 157, 7)):
            key(p, f, location=at(x, 1075 - (26 if (k + i) % 3 == 0 else 0), 0.9)); key(ar, f, rotation_euler=(0, D((16 if (k + ph) % 3 == 0 else -14) * (1 if i < 9 else -1)), 0))
        ease_all(p); ease_all(ar)

    def popcorn(nm):
        g = link(nm, None); [ball(nm + 'b%d' % k, 0.085, (random.uniform(-0.09, 0.09), random.uniform(-0.05, 0.05), random.uniform(-0.09, 0.09)), cream, g) for k in range(5)]; return g

    def tomato(nm):
        g = link(nm, None); ball(nm + 'b', 0.25, (0, 0, 0), tom, g).scale = (1.1, 1.05, 0.88); slab(nm + 's', star_pts(0.2, 5, 0.3), 0.04, leaf, g, (0, 0, 0.22), 0).rotation_euler = (PI / 2, 0, 0); return g

    def flower(nm):
        g = link(nm, None); cyl(nm + 's', 0.035, 1.0, (0, 0, -0.5), leaf, (0, 0, 0), 0.005, g); ball(nm + 'b', 0.2, (0, 0, 0.06), rose, g).scale = (1, 1, 0.9)
        for k in range(3):
            torus(nm + 't%d' % k, 0.15 - k * 0.04, 0.055, (0, 0, 0.12 + k * 0.05), rose, (0.25 * (k - 1), 0.2, 0), g)
        slab(nm + 'l', [(0, 0), (0.28, 0.12), (0.34, 0.3), (0.1, 0.2)], 0.02, leaf, g, (0, 0, -0.6), 0); return g

    def lob(o, f, x0, x1, top, y1, T=30, sp=6, stay=False):
        o.rotation_mode = 'XYZ'; key(o, f - 1, scale=(0.001,) * 3); d = random.uniform(0.6, 2.2); r = random.uniform(0, 6)
        for k in range(0, 9):
            u = k / 8; y = 1040 + (y1 - 1040) * u - 4 * (1040 - top) * u * (1 - u); key(o, f + u * T, location=at(x0 + (x1 - x0) * u, y, d), rotation_euler=(0.3, r + sp * u, 0), scale=(1, 1, 1))
        if not stay:
            key(o, f + T + 3, scale=(0.001,) * 3)
        ease_all(o, 'LINEAR')
    for i in range(60):
        q = i % 2; lob(popcorn('pc%d' % i), 4 + i * 1.3, random.uniform(40, 500) if q else random.uniform(1420, 1880), random.uniform(60, 440) if i % 4 < 2 else random.uniform(1480, 1860), random.uniform(120, 620), 1150, random.uniform(28, 40))
    sm = [mat('spl', '#E5372C', 0.2), mat('spd', '#B3221C', 0.3)]
    for i in range(10):   # foam tomatoes splat high on both sides and slide
        q = i % 2; x1, y1 = (random.uniform(70, 390) if q else random.uniform(1530, 1850)), 140 + i * 62; f = 16 + i * 6; lob(tomato('tm%d' % i), f, x1 + (500 if q else -500) * 0.5, x1, 350, y1, 15, 9)
        s = slab('sp%d' % i, [((0.36 + 0.1 * math.sin(k * PI / 4) + 0.06 * math.sin(k * PI / 4 * 1.75 + i)) * math.cos(k * PI / 20), (0.36 + 0.1 * math.sin(k * PI / 4) + 0.06 * math.sin(k * PI / 4 * 1.75 + i)) * math.sin(k * PI / 20)) for k in range(40)], 0.09, sm[0], None, at(x1, y1, 2.3), 0.03); pop_in(s, f + 15, 1, 1.4, 7); key(s, f + 24, location=at(x1, y1, 2.3)); key(s, 98, location=at(x1, y1 + 60, 2.3), scale=(1, 1, 1.15)); key(s, 106, scale=(0.001,) * 3); ease_all(s)
    for i in range(40):   # then roses, for the one left standing
        q = i % 2; x1 = (random.uniform(40, 430) if q else random.uniform(1490, 1880)) if i % 5 else random.uniform(500, 1420); lob(flower('rs%d' % i), 78 + i * 1.1, random.uniform(0, 600) if q else random.uniform(1320, 1920), x1, random.uniform(150, 480), random.uniform(930, 1020) if i % 5 else 1010, random.uniform(24, 32), random.uniform(5, 8), True)
    for x in (230, 1690):
        glow(x, 360, 4, '#FFC83D', 520, 92, 0.6); n = boom(n, x, 380, 0.8, 92, 46, (4, 8), (50, 56))
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


# ---- Quiet Night and Halloween ------------------------------------------------------------------------------------

def w_deepcut():
    backdrop(a.bg); studio(); n = 0; LC = ('#7FB069', '#B07A45', '#8C5A3C', '#6B5A78', '#4A4A70', '#34355C'); GC = ('#2ED3B7', '#FF6FB5', '#FFC83D', '#8A6BFF', '#4FB8FF')
    for q, x in ((-1, 235), (1, 1685)):
        f0 = 6 + (q > 0) * 5
        for i, c in enumerate(LC):   # layers of ground; the drill splits each in two
            y = 330 + i * 138; m = mat('ly%d%d' % (q, i), c, 0.95)
            for e in (-1, 1):
                h = grp('lh%d%d%d' % (q, i, e), x + e * 105, y, 2.2); rbox('lb%d%d%d' % (q, i, e), (1.2, 1.1, 0.8), (0, 0, 0), m, 0.07, h, sub=False)
                for k in range(4):
                    r = rock('lr%d%d%d%d' % (q, i, e, k), random.uniform(0.07, 0.14), mat('lrm%d%d%d%d' % (q, i, e, k), '#FFF4E0' if k == 0 else c, 0.9), h, k + i); r.location = (random.uniform(-0.5, 0.5), -0.55, random.uniform(-0.28, 0.28))
                f = f0 + 12 + i * 9; key(h, f, location=at(x + e * 105, y, 2.2), rotation_euler=(0, 0, 0)); key(h, f + 6, location=at(x + e * 178, y + 6, 2.2), rotation_euler=(0, D(e * 7), 0)); key(h, f + 11, location=at(x + e * 168, y, 2.2), rotation_euler=(0, D(e * 4), 0)); ease_all(h)
            f = f0 + 12 + i * 9
            for k in range(9):
                r = rock('db%d%d%d' % (q, i, k), random.uniform(0.05, 0.13), m, None, k); fly(r, f, at(x, y, 1), Vector((random.uniform(-3.5, 3.5), -2, random.uniform(1, 5))), 44, 5, 0, 1, k)
        d = link('dr%d' % q, None); d.rotation_mode = 'XYZ'; st, ye = shine('ds%d' % q, '#C9D3E0', 0.2), mat('dy%d' % q, '#FFC83D', 0.35); sp = link('ds_%d' % q, None); sp.parent = d; cone('dc%d' % q, 0.36, 1.3, (0, 0, -0.65), st, (PI, 0, 0), sp)
        cu = bpy.data.curves.new('th%d' % q, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.05; s = cu.splines.new('POLY'); s.points.add(70)
        for i in range(71):
            u = i / 70; s.points[i].co = (0.38 * (1 - u) * math.cos(u * 26), 0.38 * (1 - u) * math.sin(u * 26), -1.3 * u, 1)
        o = link('tho%d' % q, cu); o.parent = sp; o.data.materials.append(ye); cyl('dm%d' % q, 0.42, 0.6, (0, 0, 0.32), ye, (0, 0, 0), 0.08, d); cyl('dn%d' % q, 0.3, 0.5, (0, 0, 0.85), mat('dk%d' % q, '#2B2757', 0.5), (0, 0, 0), 0.06, d); rbox('dh%d' % q, (1.3, 0.2, 0.2), (0, 0, 0.95), mat('dr_%d' % q, '#FF5A4E', 0.4), 0.08, d, sub=False)
        key(sp, 0, rotation_euler=(0, 0, 0)); key(sp, 150, rotation_euler=(0, 0, D(5400))); ease_all(sp, 'LINEAR'); key(d, 0, location=at(x, -300, 1.5)); key(d, f0 + 8, location=at(x, 130, 1.5))
        for k in range(28):
            key(d, f0 + 9 + k * 2, location=at(x + (5 if k % 2 else -5), 150 + k * 27, 1.5))
        key(d, f0 + 70, location=at(x, 60, 1.5)); key(d, f0 + 76, location=at(x, -420, 1.5)); ease_all(d, 'LINEAR')
        for i in range(11):   # the cave of gems lights up in the gap
            f = f0 + 24 + i * 5; y = 300 + i * 72; c = GC[(i + q) % 5]; g = gem('gm%d%d' % (q, i), random.uniform(0.24, 0.36), shine('gmm%d%d' % (q, i), c, 0.08, 0.1, 0.55), verts=7); px = x + random.uniform(-48, 48); g.location = at(px, y, 1.4); g.rotation_euler = (D(12), D(random.uniform(-25, 25)), 0); pop_in(g, max(f, f0 + 62 + i * 2), 1, 1.5, 9)
            key(g, 92, rotation_euler=(D(12), g.rotation_euler[1], 0)); key(g, 150, rotation_euler=(D(12), g.rotation_euler[1], D(200 * (1 if i % 2 else -1)))); ease_all(g); glow(px, y, 2.0, c, 150, f0 + 62 + i * 2, 0.75, beat=0.14)
        n = boom(n, x, 560, 0.8, f0 + 62, 50, (4, 8), (55, 70)); flash('dcf%d' % q, at(x, 600, 0.5), '#CFF8FF', px_size(520, 0.5), f0 + 62, 16, 1.0)
    twinkles(16, ((40, 1880), (30, 1050)), 3, 30)


def w_lineup():
    backdrop(a.bg); studio(); n = 0; C = ('#FF5A4E', '#FF8A3C', '#FFC83D', '#2ED3B7', '#4FB8FF')
    for q in (0, 1):
        X = [60 + i * 88 for i in range(5)] if q == 0 else [1860 - i * 88 for i in range(5)]   # tallest at the outside edge
        H = [4.2, 3.4, 2.6, 1.8, 1.0]; order = [2, 4, 0, 3, 1]   # which slot each block starts in
        slots = order[:]; path = {i: [(0, order[i])] for i in range(5)}; f = 30 + q * 4
        pos = order[:]
        for i in range(5):   # swap sort: block i takes slot i, whoever is there hops to i's old slot
            if pos[i] != i:
                j = pos.index(i); path[i] += [(f, pos[i]), (f + 10, i)]; path[j] += [(f, pos[j]), (f + 10, pos[i])]; pos[j], pos[i] = pos[i], i; f += 12
        for i in range(5):
            g = link('bl%d%d' % (q, i), None); rbox('bb%d%d' % (q, i), (0.43, 0.55, H[i]), (0, 0, H[i] / 2), mat('bm%d%d' % (q, i), C[4 - i], 0.35), 0.07, g, sub=False); wh = mat('bw%d%d' % (q, i), '#FFF8EA', 0.5); cyl('bd%d%d' % (q, i), 0.17, 0.06, (0, -0.28, H[i] - 0.28), wh, parent=g, bevel=0.01); txt('bt%d%d' % (q, i), str(5 - i), 0.25, (0, -0.33, H[i] - 0.28), mat('bn%d%d' % (q, i), '#14123A'), g, 0.01)
            for e in (-1, 1):
                ball('be%d%d%d' % (q, i, e), 0.05, (e * 0.09, -0.28, H[i] - 0.6), mat('bk%d%d%d' % (q, i, e), '#14123A', 0.3), g)
            b = path[i]; s0 = b[0][1]; rise(g, i * 2 + q * 2, X[s0], 1062, 1.5, 10, 2100)
            for (fa, sa), (fb, sb) in zip(b[1::2], b[2::2]):
                key(g, fa, location=at(X[sa], 1062, 1.5)); key(g, (fa + fb) / 2, location=at((X[sa] + X[sb]) / 2, 900, 0.6 if i % 2 else 1.5), rotation_euler=(0, D(8 if sb > sa else -8), 0)); key(g, fb, location=at(X[sb], 1062, 1.5), rotation_euler=(0, 0, 0)); key(g, fa, rotation_euler=(0, 0, 0)); key(g, fb, scale=(1, 1, 1)); key(g, fb + 3, scale=(1.1, 1, 0.9)); key(g, fb + 6, scale=(1, 1, 1))
            for r in range(3):   # a wave runs up the finished stairs
                t = 92 + r * 20 + (4 - i) * 3; key(g, t, location=at(X[i], 1062, 1.5), scale=(1, 1, 1)); key(g, t + 4, location=at(X[i], 1010, 1.5), scale=(0.95, 1, 1.06)); key(g, t + 9, location=at(X[i], 1062, 1.5), scale=(1, 1, 1))
            ease_all(g); flash('lf%d%d' % (q, i), at(X[i], 1062 - H[i] * 183, 0.8), '#FFE6A8', px_size(150, 0.8), 90 + (4 - i) * 3, 12, 1.1)
        s = slab('st%d' % q, star_pts(0.42), 0.16, shine('stm%d' % q, '#FFC83D', 0.22, 0.5), None, (0, 0, 0), 0.04); x = X[0] + (25 if q == 0 else -25); drop(s, 102, x, 190, 1.2, 10, 30); bob(s, 126, x, 190, 1.2, 18, 8); key(s, 100, rotation_euler=(0, 0, 0)); key(s, 125, rotation_euler=(0, 0, 2 * PI)); ease_all(s); n = boom(n, x, 200, 0.8, 112, 44, (3, 8), (36, 38)); n = boom(n, X[2], 620, 0.8, 92, 30, (3, 7), (50, 56))
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


def w_letters():
    backdrop(a.bg); studio(); n = 0; C = ('#FF5A4E', '#FFC83D', '#2ED3B7', '#8A6BFF', '#FF8A3C', '#4FB8FF', '#FF6FB5')
    spots = [(110, 950, 1.5), (320, 965, 1.35), (215, 720, 1.45), (110, 500, 1.25), (330, 500, 1.2), (215, 290, 1.2), (1810, 950, 1.5), (1600, 965, 1.35), (1705, 720, 1.45), (1810, 500, 1.25), (1590, 500, 1.2), (1705, 290, 1.2), (560, 1010, 0.8), (740, 1015, 0.8), (1180, 1015, 0.8), (1360, 1010, 0.8)]
    for i, (x, y, s) in enumerate(spots):
        g = link('lg%d' % i, None); w = word('lt%d' % i, 'SPWORDFALUGKEBMT'[i], s * 1.15, (0, 0, 0), mat('lm%d' % i, C[i % 7], 0.35, 0.2), 0.2 * s); w.parent = g; g.rotation_mode = 'XYZ'; f = 4 + (i % 6) * 8 + (i > 5) * 4 + (i > 11) * 30; t = D((8, -10, 5, -7, 12, -4)[i % 6]); sp = (1 if i % 2 else -1)
        key(g, f, location=at(x + sp * 60, -420, 1.4), rotation_euler=(sp * 2.6, sp * 3.5, 0)); key(g, f + 14, location=at(x, y, 1.4), rotation_euler=(0, t * 2, 0), scale=(1, 1, 1)); key(g, f + 16, scale=(1.2, 1, 0.78)); key(g, f + 20, scale=(0.95, 1, 1.08), location=at(x, y - 45, 1.4)); key(g, f + 26, location=at(x, y, 1.4), rotation_euler=(0, t, 0), scale=(1, 1, 1))
        n = boom(n, x, y, 1, f + 14, 16, (2.5, 6), (40, 60))
        for k, b in enumerate(range(86 + (i % 6) * 3, 146, 18)):   # then they all hop in turn
            key(g, b, location=at(x, y, 1.4), rotation_euler=(0, t, 0)); key(g, b + 5, location=at(x, y - 34, 1.0), rotation_euler=(0, -t, 0)); key(g, b + 11, location=at(x, y, 1.4), rotation_euler=(0, t, 0))
        ease_all(g)
    for x, f in ((215, 84), (1705, 92), (215, 112), (1705, 112)):
        n = boom(n, x, 180, 0.8, f, 40, (4, 9), (37, 38) if f > 100 else (50, 56))
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


def w_tower():
    backdrop(a.bg); studio(); n = 0; R = ('#FFC83D', '#FFB13C', '#FF8A3C', '#FF6A48', '#FF5A7E', '#D05AD0', '#8A6BFF', '#5B7BFF', '#3FA6F0', '#2ED3B7')
    for q, x in ((-1, 235), (1, 1685)):
        for i in range(10):   # 10 at the bottom, 1 at the top
            y = 1030 - i * 80; w = 2.25 - i * 0.14; g = grp('st%d%d' % (q, i), x, y, 1.8); m = shine('sm%d%d' % (q, i), R[9 - i], 0.3, 0.05, 0.05); rbox('sb%d%d' % (q, i), (w, 0.8, 0.4), (0, 0, 0), m, 0.07, g, sub=False); txt('sn%d%d' % (q, i), str(10 - i), 0.3, (0, -0.42, 0), mat('si%d%d' % (q, i), '#14123A', 0.5), g, 0.02)
            f = 6 + i * 7 + (q > 0) * 3; key(g, f, location=at(x + q * 700, y, 1.8)); key(g, f + 7, location=at(x - q * 22, y, 1.8)); key(g, f + 11, location=at(x, y, 1.8)); flash('sf%d%d' % (q, i), at(x, y, 1.0), R[9 - i], px_size(220, 1.0), f + 7, 10, 0.9)
            for b in (96 + i * 2, 124 + i * 2):
                key(g, b, scale=(1, 1, 1)); key(g, b + 3, scale=(1.12, 1, 1.1)); key(g, b + 8, scale=(1, 1, 1))
            ease_all(g)
        p = grp('pl%d' % q, x, 278, 1.6); f = 82 + (q > 0) * 3; cyl('po%d' % q, 0.04, 1.35, (0, 0, 0.67), mat('pm%d' % q, '#FFF4E0', 0.4), (0, 0, 0), 0.01, p); ball('pk%d' % q, 0.09, (0, 0, 1.38), shine('pkm%d' % q, '#FFC83D', 0.2), p); key(p, f - 1, scale=(0.001,) * 3); key(p, f, scale=(1, 1, 0.05)); key(p, f + 6, scale=(1, 1, 1.15)); key(p, f + 10, scale=(1, 1, 1)); ease_all(p)
        # the flag is strips that ripple
        for k in range(8):
            o = link('fs%d%d' % (q, k), None); o.parent = p; rbox('fb%d%d' % (q, k), (0.145, 0.04, 0.62), (0, 0, 0), mat('fm%d%d' % (q, k), '#FF5A4E' if k % 4 < 2 else '#FFF4E0', 0.6), 0.005, o, sub=False)
            for t in range(f, 157, 4):
                key(o, t, location=((0.11 + k * 0.135) * min(1, (t - f) / 10 + 0.02), 0, 1.02 + 0.07 * math.sin(t * 0.45 - k * 0.8) * k / 4), rotation_euler=(0, 0, D(26 * math.sin(t * 0.45 - k * 0.8))))
            ease_all(o)
        n = boom(n, x, 160, 0.8, f + 6, 70, (4, 10), (55, 60)); shock(x, 200, 0.8, f + 6, 420); glow(x, 200, 3, '#FFC83D', 340, f + 6, 0.5)
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


def w_gold():
    backdrop(a.bg); studio(); n = 0; au = shine('au', '#FFC23A', 0.2, 0.8, 0.06); iron = shine('iron', '#4A4E5C', 0.45, 0.5); wm = shine('wat', '#6FC6EE', 0.05, 0.1, 0.12)
    for q, x in ((-1, 250), (1, 1670)):
        f0 = 4 + (q > 0) * 7; p = grp('pan%d' % q, x, 330, 1.6); p.rotation_mode = 'XYZ'; I = link('pin%d' % q, None); I.parent = p
        cone('pc%d' % q, 0.75, 0.42, (0, 0, 0), iron, (0, 0, 0), I, 1.25, 48); torus('pr%d' % q, 1.25, 0.07, (0, 0, 0.21), iron, (0, 0, 0), I); cyl('pw%d' % q, 1.12, 0.06, (0, 0, 0.16), wm, (0, 0, 0), 0.01, I)
        for i in range(16):
            r = rock('pn%d%d' % (q, i), random.uniform(0.09, 0.2), au, I, i, 0.28); t = i * 2.4; u = 0.22 + (i % 5) * 0.17; r.location = (u * math.cos(t), u * math.sin(t), 0.24)
        key(I, 0, rotation_euler=(0, 0, 0)); key(I, 150, rotation_euler=(0, 0, D(1500 * q))); ease_all(I, 'LINEAR'); drop(p, 0, x, 330, 1.6)
        for k, f in enumerate(range(12, 54 + f0, 6)):   # swirl, then tip
            key(p, f, rotation_euler=(D(38 + 10 * math.sin(k * 1.6)), D(12 * math.cos(k * 1.6)), 0))
        key(p, 58 + f0, rotation_euler=(D(44), D(-q * 10), 0)); key(p, 68 + f0, rotation_euler=(D(40), D(-q * 62), 0)); key(p, 74 + f0, rotation_euler=(D(40), D(-q * 54), 0))
        for k, f in enumerate(range(82 + f0, 157, 8)):
            key(p, f, rotation_euler=(D(40), D(-q * (60 if k % 2 else 54)), 0))
        ease_all(p); s0 = 62 + f0; sx = x - q * 120
        for i in range(44):
            r = rock('nu%d%d' % (q, i), random.uniform(0.12, 0.27), au, None, i, 0.28); r.rotation_mode = 'XYZ'; s = s0 + i * 1.35; row = 0 if i < 14 else 1 if i < 25 else 2 if i < 34 else 3 if i < 40 else 4; a0 = (0, 14, 25, 34, 40)[row]; W = (14, 11, 9, 6, 4)[row]; ex, ey = x - q * 10 + (i - a0 - (W - 1) / 2) * 34, 1050 - row * 36; dd = random.uniform(0.4, 1.3); t = random.uniform(-3, 3)
            key(r, s - 1, scale=(0.001,) * 3); key(r, s, scale=(1, 1, 1), location=at(sx, 440, 1.2), rotation_euler=(t, t, 0)); key(r, s + 8, location=at(sx + (ex - sx) * 0.4, 620, dd)); key(r, s + 17, location=at(ex, ey, dd), rotation_euler=(t + 3, t + 2, 0)); key(r, s + 20, location=at(ex, ey - 30, dd)); key(r, s + 24, location=at(ex, ey, dd), rotation_euler=(t + 3.4, t + 2.3, 0)); ease_all(r)
        for i in range(40):
            b = ball('wt%d%d' % (q, i), random.uniform(0.025, 0.07), (0, 0, 0), wm); an = random.uniform(0, 2 * PI); spill = i % 2; fly(b, int((14 + i) if not spill else s0 + i), at(x if not spill else sx, 300 if not spill else 430, 1), Vector((math.cos(an) * 2.6, -1, random.uniform(1.5, 4) if not spill else random.uniform(-1, 1.5))), 38, 5, 0, 1, i)
        for i in range(12):
            gx, gy = x + random.uniform(-200, 200), random.uniform(880, 1050); s = slab('gl%d%d' % (q, i), star_pts(0.3, 4, 0.13), 0.01, flat_mat('gs%d%d' % (q, i), '#FFF8DC', 1.6), None, at(gx, gy, -0.3), 0); s.scale = (0.001,) * 3; k = s0 + 26 + i * 4; key(s, k - 1, scale=(0.001,) * 3); key(s, k + 4, scale=(1, 1, 1), rotation_euler=(0, 0, 0)); key(s, k + 9, scale=(0.001,) * 3, rotation_euler=(0, 0.8, 0)); ease_all(s)
        glow(x, 960, 2.6, '#FFC23A', 400, s0 + 18, 0.6); n = boom(n, x, 640, 0.6, 108 + f0, 36, (3, 7), (30, 31))
    twinkles(14, ((40, 1880), (30, 1050)), 3, 30, col='#FFE6A8')


def w_auction():
    backdrop(a.bg); studio(); n = 0; wood, dkw, gold = mat('wd', '#9A5B30', 0.35), mat('dw', '#6B3A1E', 0.4), shine('gd', '#FFC83D', 0.22)
    hits = {-1: (26, 62, 98), 1: (38, 74, 104)}
    for q, x in ((-1, 235), (1, 1685)):
        b = grp('bk%d' % q, x, 650, 1.6); cyl('bb%d' % q, 0.95, 0.3, (0, 0, 0), dkw, (0, 0, 0), 0.07, b); cyl('bc%d' % q, 0.8, 0.14, (0, 0, 0.2), wood, (0, 0, 0), 0.04, b); torus('bg%d' % q, 0.95, 0.04, (0, 0, 0), gold, (0, 0, 0), b); show(b, 2)
        g = link('gv%d' % q, None); g.location = at(x + q * 190, 500, 1.6); g.rotation_mode = 'XYZ'; h = link('gh%d' % q, None); h.parent = g; h.location = (-q * 1.05, 0, 0.14); cyl('hc%d' % q, 0.36, 1.0, (0, 0, 0), wood, (0, 0, 0), 0.08, h)
        for e in (-1, 1):
            cyl('hr%d%d' % (q, e), 0.4, 0.12, (0, 0, e * 0.36), gold, (0, 0, 0), 0.03, h)
        hd = cyl('hh%d' % q, 0.1, 1.7, (-q * 0.15, 0, 0.14), dkw, (0, PI / 2, 0), 0.04, g); ball('he%d' % q, 0.15, (q * 0.72, 0, 0.14), gold, g); pop_in(g, 6, 1, 1.2, 8)
        key(g, 6, rotation_euler=(0, D(q * 20), 0))
        for f in hits[q]:
            key(g, f - 12, rotation_euler=(0, D(q * 22), 0)); key(g, f - 4, rotation_euler=(0, D(q * 66), 0)); key(g, f, rotation_euler=(0, D(-q * 8), 0)); key(g, f + 3, rotation_euler=(0, D(q * 8), 0)); key(g, f + 6, rotation_euler=(0, D(-q * 7), 0)); key(g, f + 14, rotation_euler=(0, D(q * 10), 0))
            key(b, f, scale=(1, 1, 1)); key(b, f + 2, scale=(1.12, 1.12, 0.75)); key(b, f + 7, scale=(1, 1, 1)); shock(x, 600, 0.9, f, 620); flash('hf%d%d' % (q, f), at(x, 600, 0.6), '#FFE6A8', px_size(330, 0.6), f, 10, 1.3); n = boom(n, x, 590, 0.8, f, 24, (4, 8), (38, 44))
        ease_all(g); ease_all(b)
    C = ('#FF5A4E', '#2ED3B7', '#FFC83D', '#8A6BFF', '#4FB8FF', '#FF8A3C')   # more paddles go up with every knock
    xs = [60 + i * 100 for i in range(19)]
    for i, x in enumerate(xs):
        side = x < 460 or x > 1460; g = link('pd%d' % i, None); g.rotation_mode = 'XYZ'; cyl('pf%d' % i, 0.36, 0.08, (0, 0, 0.35), mat('pm%d' % i, C[i % 6], 0.4), parent=g, bevel=0.02); cyl('pi%d' % i, 0.29, 0.1, (0, 0, 0.35), mat('pw%d' % i, '#FFF8EA', 0.5), parent=g, bevel=0.01); rbox('ps%d' % i, (0.12, 0.08, 0.9), (0, 0, -0.35), dkw, 0.03, g, sub=False); txt('pt%d' % i, str((i * 37 + 12) % 89 + 10), 0.27, (0, -0.07, 0.35), mat('pn%d' % i, '#14123A', 0.5), g, 0.01)
        y = (930 if i % 2 else 985) if side else (1035 if i % 2 else 1060); f = (28, 64, 100)[i * 7 % 3] + i % 5; d = 0.8 if i % 2 else 0.2; rise(g, f, x, y, d, 8, 1500); sway(g, f + 8, 9, 7); bob(g, f + 20, x, y, d, 22, 7); ease_all(g)
    n = boom(n, 235, 250, 0.8, 106, 50, (4, 9), (43, 44)); n = boom(n, 1685, 250, 0.8, 110, 50, (4, 9), (39, 40)); twinkles(14, ((40, 1880), (30, 1050)), 3, 30)


def ghost(name, s=1.0, col='#EAF4FF'):
    g = link(name, None); K, N = 28, 12; vs, fs = [], []
    for j in range(N + 1):   # a dome that flares into a wavy hem
        u = j / N; z = math.cos(u * PI) * 0.55 + 0.35 if u < 0.5 else 0.35 - (u - 0.5) * 2.0; r = 0.55 * math.sin(min(u, 0.5) * PI) ** 0.8 if u < 0.5 else 0.55 + (u - 0.5) * 0.26
        for i in range(K):
            t = i * 2 * PI / K; w = 1 + 0.09 * max(0, u - 0.6) * 2.5 * math.sin(t * 5); vs.append((r * w * math.cos(t) * s, r * w * math.sin(t) * 0.8 * s, (z + (0.13 * math.sin(t * 5) * max(0, u - 0.7) * 3.3)) * s))
    fs = [(j * K + i, j * K + (i + 1) % K, (j + 1) * K + (i + 1) % K, (j + 1) * K + i) for j in range(N) for i in range(K)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); o = link(name + 'b', me); o.parent = g; [setattr(p, 'use_smooth', True) for p in me.polygons]; o.data.materials.append(shine(name + 'm', col, 0.6, 0, 0.35)); dk = mat(name + 'd', '#2A2150', 0.4)
    for q in (-1, 1):
        ball(name + 'e%d' % q, 0.085 * s, (q * 0.19 * s, -0.44 * s, 0.42 * s), dk, g).scale = (0.9, 0.5, 1.35); c = ball(name + 'c%d' % q, 0.08 * s, (q * 0.34 * s, -0.4 * s, 0.24 * s), mat(name + 'k%d' % q, '#FF9FB8', 0.7), g); c.scale = (1, 0.4, 0.7); ball(name + 'a%d' % q, 0.16 * s, (q * 0.6 * s, -0.1 * s, 0.1 * s), o.data.materials[0], g).scale = (1.3, 0.8, 0.8)
    slab(name + 's', [(0.13 * s * math.cos(t), 0.13 * s * math.sin(t)) for t in (PI + i * PI / 10 for i in range(11))], 0.04, dk, g, (0, -0.48 * s, 0.25 * s), 0)
    return g


def w_haunted():
    backdrop(a.bg); studio(); n = 0; ir, go = mat('ir', '#2B2440', 0.4), shine('lo', '#FFC83D', 0.25)
    L = [(q, i) for i in range(4) for q in (0, 1)]
    for j, (q, i) in enumerate(L):   # lanterns light one after another
        x = (85 if i % 2 else 365) if q == 0 else (1835 if i % 2 else 1555); y = 170 + i * 215; g = grp('ln%d' % j, x, y, 1.8); f = 14 + j * 8
        cyl('lt%d' % j, 0.3, 0.12, (0, 0, 0.42), ir, (0, 0, 0), 0.03, g); cone('lc%d' % j, 0.32, 0.26, (0, 0, 0.6), ir, (0, 0, 0), g, 0.06); torus('lr%d' % j, 0.12, 0.03, (0, 0, 0.82), go, parent=g); cyl('lb%d' % j, 0.34, 0.14, (0, 0, -0.42), ir, (0, 0, 0), 0.03, g)
        for k in range(6):
            t = k * PI / 3 + 0.3; cyl('lp%d%d' % (j, k), 0.025, 0.8, (0.28 * math.cos(t), 0.28 * math.sin(t), 0), ir, (0, 0, 0), 0, g)
        fl = link('fl%d' % j, None); fl.parent = g; fl.location = (0, 0, -0.3); b = ball('fb%d' % j, 0.15, (0, 0, 0.16), flat_mat('fm%d' % j, '#FFD36B', 1.5), fl); b.scale = (0.85, 0.85, 1.6); no_light(b); cyl('cd%d' % j, 0.11, 0.2, (0, 0, -0.28), mat('cm%d' % j, '#FFF4E0', 0.7), (0, 0, 0), 0.02, g)
        key(fl, f - 1, scale=(0.001,) * 3); key(fl, f + 3, scale=(1.5,) * 3)
        for k in range(f + 7, 157, 5):
            key(fl, k, scale=(1, 1, 1 + 0.16 * math.sin(k * 1.3 + j)))
        ease_all(fl); sway(g, 0, 5, 14); glow(x, y, 1.0, '#FFB347', 215, f, 0.85, beat=0.1); flash('lf%d' % j, at(x, y, 0.6), '#FFE6A8', px_size(230, 0.6), f, 10, 0.9); n = boom(n, x, y, 1.0, f, 7, (1.5, 4), (30, 40))
        for k in range(3):
            rbox('ch%d%d' % (j, k), (0.02, 0.02, 1.2), (0, 0, 1.5 + k * 1.2), ir, 0, g, sub=False) if i == 0 else None
    for j in range(8):   # friendly ghosts wind up both sides
        q = j % 2; cx = 225 if q == 0 else 1695; g = ghost('gh%d' % j, random.uniform(0.72, 1.0), ('#EAF4FF', '#D9FFF0', '#F3E6FF')[j % 3]); f0 = 52 + (j // 2) * 15 + q * 6; ph = j * 1.7; T = 72; s = 1 if q else -1
        for k in range(0, 19):
            u = k / 18; t = ph + u * 7 * s; key(g, f0 + u * T, location=at(cx + 150 * math.cos(t), 1260 - u * 1500, 0.9 + 1.0 * math.sin(t)), rotation_euler=(0, D(14 * math.cos(t + 1.5)), D(22 * -math.sin(t) * s)))
        ease_all(g); [fly(ball('gs%d%d' % (j, k), 0.03, (0, 0, 0), flat_mat('gsm%d%d' % (j, k), '#CFF8FF', 1.2)), f0 + 8 + k * 7, at(cx + random.uniform(-120, 120), 1100 - k * 150, 1.2), Vector((random.uniform(-1, 1), 0, 0.5)), 34, 0.5, 0.3, 1, k) for k in range(7)]
    g = ghost('big', 0.9, '#FFF4FF'); rise(g, 112, 420, 985, 0.3); bob(g, 130, 420, 985, 0.3, 24, 7); ease_all(g); g = ghost('big2', 0.9, '#E6FFF6'); rise(g, 116, 1500, 985, 0.3); bob(g, 134, 1500, 985, 0.3, 24, 7); ease_all(g)
    twinkles(24, ((40, 1880), (30, 1050)), 4, 20, col='#E8E6FF')


# --- 19 Dec: winner scenes for the six games back on the shelf (ideas Tom picked) ---------------------------------
def w_control():
    backdrop(a.bg); studio()
    # the ON AIR sign blinks at the top, both studio lights swing onto the middle
    sign = link('sign', None); sign.location = at(960, 95, 1)
    rbox('signbox', (px_size(330, 1), 0.2, px_size(96, 1)), (0, 0, 0), mat('signbg', '#3A0D12', 0.4), 0.06, sign)
    rbox('signrim', (px_size(350, 1), 0.16, px_size(116, 1)), (0, 0.05, 0), flat_mat('signrim', '#FF5A4E', 2.0), 0.06, sign)
    t = word('onair', 'ON AIR', px_size(62, 1), (0, -0.14, 0), flat_mat('onairt', '#FFB3A8', 2.5), 0.04); t.parent = sign; t.location = (0, -0.14, -px_size(4, 1))
    pop_in(sign, 4, 1.0, 1.2, 8)
    g = flash('signglow', at(960, 95, 1.6), '#FF5A4E', px_size(300, 1.6), 2, 200, 0.7)
    g.animation_data_clear()
    for f in range(0, 151, 5):
        key(g, f, scale=((px_size(300, 1.6) if (f // 10) % 2 == 0 and f > 8 else px_size(150, 1.6)),) * 3)
    ease_all(g, 'CONSTANT')
    for side, x in ((-1, 210), (1, 1710)):
        lamp = cyl('lamp%d' % side, px_size(46, 2), 0.6, at(x, 70, 2), mat('lampm%d' % side, '#3B3F6B', 0.4), (math.radians(90), 0, 0), 0.05)
        flash('bulb%d' % side, at(x, 70, 1.6), '#FFF4E0', px_size(50, 1.6), 6, 200, 1.6).animation_data_clear()
        bpy.data.objects['bulb%d' % side].scale = (px_size(40, 1.6),) * 3
        b = beam_blade('beam%d' % side, at(x, 70, 3), px_size(1400, 3), '#FFE6A8', 0.045, 0.035)
        start, end = (125, 58) if side < 0 else (55, 122)
        key(b, 0, rotation_euler=(0, math.radians(start), 0)); key(b, 30, rotation_euler=(0, math.radians(end), 0))
        for f in range(40, 151, 10):
            key(b, f, rotation_euler=(0, math.radians(end + 3 * math.sin(f * 0.12 + side)), 0))
        ease_all(b)
    # the desk faders slide to the top, one after another, at both bottom corners
    slot, knob = mat('slot', '#14162A', 0.5), mat('knob', '#E8E6FF', 0.4)
    n = 0
    for i, x in enumerate((140, 230, 320, 410, 500, 1420, 1510, 1600, 1690, 1780)):
        rbox('slot%d' % i, (px_size(16, 1), 0.1, px_size(170, 1)), at(x, 980, 1), slot, 0.02, None, sub=False)
        k = rbox('fad%d' % i, (px_size(50, 0.9), 0.2, px_size(26, 0.9)), (0, 0, 0), knob if i % 3 else mat('knobg', GOLD, 0.35), 0.04, None, sub=False)
        f0 = 16 + (i % 5) * 7 + (i // 5) * 3
        key(k, f0, location=at(x, 1050, 0.9)); key(k, f0 + 12, location=at(x, 905, 0.9)); key(k, f0 + 15, location=at(x, 912, 0.9)); ease_all(k)
        flash('fadfl%d' % i, at(x, 905, 0.8), '#FFE6A8', px_size(70, 0.8), f0 + 12, 8, 1.2)
    # the big red button goes down twice and throws gold sparks
    btn = cyl('redbtn', px_size(70, 0.8), 0.4, at(1830, 770, 0.8), mat('redb', '#E0342A', 0.25, 0.3), (math.radians(90), 0, 0), 0.08)
    cyl('btnbase', px_size(90, 1), 0.3, at(1830, 770, 1.1), mat('btnb', '#2A2C40', 0.5), (math.radians(90), 0, 0), 0.05)
    for f in (60, 100):
        key(btn, f - 2, location=at(1830, 770, 0.8)); key(btn, f, location=at(1830, 770, 0.95)); key(btn, f + 4, location=at(1830, 770, 0.8))
        flash('press%d' % f, at(1830, 770, 0.6), '#FFE6A8', px_size(220, 0.6), f, 10, 1.4)
        n = burst(n, 24, at(1830, 770, 0.6), f, [mat('gsp', GOLD, 0.3), mat('gsp2', CREAM, 0.4)], (3, 6), (30, 45))
    ease_all(btn)
    twinkles(12, ((40, 1880), (150, 800)), 2, 30)


def w_agents():
    backdrop(a.bg); studio()
    # cards around the edge of the grass board flip to the winners' colour in a wave, then flowers pop up
    front, back = mat('cfront', '#F4ECD8', 0.6), mat('cback', '#F0A81E', 0.35, 0.2)
    sun = flat_mat('sunm', '#FFF4E0', 1.6)
    spots = [(x, 105) for x in range(180, 1800, 195)] + [(105, y) for y in range(300, 1000, 190)] + [(1815, y) for y in range(300, 1000, 190)]
    for i, (x, y) in enumerate(spots):
        f = 10 + int(math.hypot(x - 960, y - 105) / 1100 * 50)
        c = card_flip('wc%d' % i, at(x, y, 1), (px_size(120, 1), px_size(84, 1)), front, back, f)
        d = cyl('wcs%d' % i, px_size(18, 1), 0.02, (0, 0.06, 0), sun, (math.radians(90), 0, 0), 0.0); d.parent = c
        pop_in(c, f - 6, 1.0, 1.1, 6)
        flash('wcf%d' % i, at(x, y, 0.8), '#FFE6A8', px_size(110, 0.8), f + 6, 8, 1.0)
    petal, mid = mat('petal', '#FFF4E0', 0.6), mat('pmid', GOLD, 0.4)
    for i in range(18):
        x = random.choice((random.uniform(60, 420), random.uniform(1500, 1860))); y = random.uniform(1000, 1060)
        fl = link('fl%d' % i, None); fl.location = at(x, y, 1.2)
        for k in range(5):
            ang = k * 2 * math.pi / 5
            ball('pt%d_%d' % (i, k), px_size(12, 1.2), (math.cos(ang) * px_size(14, 1.2), 0, math.sin(ang) * px_size(14, 1.2)), petal, fl)
        ball('pm%d' % i, px_size(9, 1.2), (0, -0.02, 0), mid, fl)
        pop_in(fl, 70 + i * 3, 1.0, 1.4, 8)
    burst(0, 30, at(960, 80, 1), 66, chips(), (3, 6), (40, 55))
    twinkles(10, ((40, 1880), (150, 950)), 2, 60)


def w_crew():
    backdrop(a.bg); studio()
    # clue cards fly in and stack into a tower at each side, then the towers burst into team-coloured confetti
    cols = [mat('cc%d' % i, h, 0.5) for i, h in enumerate(('#F4ECD8', '#2ED3B7', '#FF8377', '#FFC83D'))]
    n = 0
    for side, x in ((-1, 230), (1, 1690)):
        for k in range(9):
            y = 1010 - k * 72
            c = rbox('card%d_%d' % (side, k), (px_size(220, 1), 0.08, px_size(62, 1)), (0, 0, 0), cols[k % 4], 0.05, None, sub=False)
            c.rotation_mode = 'XYZ'; f = 6 + k * 8
            key(c, f - 1, location=at(x + side * 900, y - 300, 1), rotation_euler=(0, math.radians(side * 120), 0), scale=(1, 1, 1))
            key(c, f + 8, location=at(x, y, 1), rotation_euler=(0, math.radians(side * random.uniform(-4, 4)), 0))
            key(c, 100 + k, scale=(1, 1, 1)); key(c, 104 + k, scale=(1.2, 1.2, 1.2)); key(c, 107 + k, scale=(0.001,) * 3)
            ease_all(c)
        flash('tw%d' % side, at(x, 720, 0.8), '#FFF4E0', px_size(380, 0.8), 102, 14, 1.4)
        n = burst(n, 40, at(x, 720, 0.8), 102, cols, (4, 8), (40, 55))
    twinkles(14, ((40, 1880), (40, 700)), 2, 30)


def w_meld():
    backdrop(a.bg); studio()
    # the gold pin drops onto the cold-to-hot track at the top, warmth runs along it and rings spread from the spot
    cold, hot = (0.36, 0.7, 1.0), (1.0, 0.5, 0.25)
    segs = 16; x0, x1, Y, D = 420, 1500, 120, 1
    for i in range(segs):
        u = i / (segs - 1); col = '#%02X%02X%02X' % tuple(int(255 * (cold[j] + (hot[j] - cold[j]) * u)) for j in range(3))
        rbox('seg%d' % i, (px_size((x1 - x0) / segs + 2, D), 0.12, px_size(22, D)), at(x0 + (i + 0.5) * (x1 - x0) / segs, Y, D), mat('sg%d' % i, col, 0.4), 0.03, None, sub=False)
    cyl('cold', px_size(48, D), 0.2, at(x0 - 40, Y, D), mat('coldm', '#2E6BD6', 0.35), (math.radians(90), 0, 0), 0.04)
    word('flake', '*', px_size(80, D), at(x0 - 40, Y + 18, D - 0.15), flat_mat('flk', '#E8F6FF', 1.4), 0.03)
    cyl('hot', px_size(48, D), 0.2, at(x1 + 40, Y, D), mat('hotm', '#E8661E', 0.35), (math.radians(90), 0, 0), 0.04)
    ball('sunc', px_size(22, D), at(x1 + 40, Y, D - 0.15), flat_mat('sunf', '#FFD36B', 1.6))
    X = 1110
    pin = link('pin', None)
    ball('pinhead', px_size(26, D), (0, 0, px_size(46, D)), mat('ph', GOLD, 0.25, 0.3), pin)
    cyl('pinstem', px_size(5, D), px_size(46, D), (0, 0, px_size(22, D)), mat('ps', CREAM, 0.3), (0, 0, 0), 0.0, pin)
    key(pin, 0, location=at(X, -120, D - 0.2)); key(pin, 16, location=at(X, Y - 20, D - 0.2)); key(pin, 19, location=at(X, Y - 10, D - 0.2)); key(pin, 22, location=at(X, Y - 20, D - 0.2)); ease_all(pin)
    flash('land', at(X, Y, D - 0.3), '#FFE6A8', px_size(200, D - 0.3), 16, 12, 1.5)
    w = flash('warm', at(x0, Y, D - 0.25), '#FFB347', px_size(60, D - 0.25), 2, 200, 1.2)
    w.animation_data_clear()
    key(w, 18, location=at(x0, Y, D - 0.25), scale=(1e-4,) * 3); key(w, 22, scale=(px_size(60, D - 0.25),) * 3)
    key(w, 50, location=at(X, Y, D - 0.25)); key(w, 56, scale=(1e-4,) * 3); ease_all(w)
    for i in range(4):
        r = ring('ring%d' % i, at(X, Y, D), 1, '#FFE6A8', 1.4, 0.02)
        f = 22 + i * 22
        r.scale = (0.001,) * 3; r.keyframe_insert('scale', frame=f - 1)
        key(r, f, scale=(px_size(30, D),) * 3); key(r, f + 40, scale=(px_size(900, D),) * 3); key(r, f + 41, scale=(0.001,) * 3)
        ease_all(r)
    burst(0, 30, at(X, Y, D - 0.3), 17, chips(), (3, 6), (40, 55))
    twinkles(14, ((40, 1880), (260, 1050)), 2, 30)


def w_split():
    backdrop(a.bg); studio()
    # the YES and NO halves slide in along the top and lock together; a burst of light runs out from the seam
    D = 1; Y = 115
    for side, col, txt in ((-1, '#2ED3B7', 'YES'), (1, '#FF5A4E', 'NO')):
        bar = link('bar%d' % side, None)
        rbox('half%d' % side, (px_size(520, D), 0.25, px_size(120, D)), (0, 0, 0), mat('h%d' % side, col, 0.4, 0.2), 0.08, bar)
        t = word('t%d' % side, txt, px_size(80, D), (0, -0.16, 0), mat('tt%d' % side, CREAM, 0.4), 0.05); t.parent = bar; t.location = (0, -0.16, -px_size(4, D))
        home = 960 + side * 262
        key(bar, 4, location=at(home + side * 1300, Y, D)); key(bar, 20, location=at(home - side * 6, Y, D)); key(bar, 24, location=at(home, Y, D)); ease_all(bar)
    flash('seam', at(960, Y, D - 0.4), '#FFF4E0', px_size(360, D - 0.4), 20, 14, 1.6)
    rs = rays('seamr', at(960, Y, D + 0.5), 1, GOLD, 0.07, 16, 0.1)
    key(rs, 19, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(rs, 30, scale=(px_size(1400, D + 0.5),) * 3); key(rs, 149, scale=(px_size(1400, D + 0.5),) * 3, rotation_euler=(0, math.radians(25), 0)); ease_all(rs)
    n = burst(0, 36, at(960, Y, D - 0.4), 20, chips(), (4, 8), (40, 60))
    for i, (x, y, f) in enumerate(((160, 960, 40), (1760, 960, 50), (260, 700, 70), (1660, 700, 80))):
        flash('fw%d' % i, at(x, y, 2), ('#2ED3B7', '#FF8377', '#FFC83D', '#FFF4E0')[i], px_size(150, 2), f, 10, 1.2)
        n = burst(n, 22, at(x, y, 2), f, chips(), (3, 6), (40, 55), 1.4)
    twinkles(12, ((40, 1880), (260, 1050)), 2, 30)


def w_estimate():
    backdrop(a.bg); studio()
    # a reel of number tiles spins at the top and stops on a gold bullseye; betting chips rain down the sides
    D = 1; Y = 150; R = px_size(125, D)
    reel = link('reel', None); reel.location = at(960, Y, D + R); reel.rotation_mode = 'XYZ'
    tile, ink = mat('tile', '#F4ECD8', 0.5), mat('ink', '#1B2A6B', 0.4)
    nums = ['BULL', '7', '42', '3', '100', '18', '5', '64']
    for k, txt in enumerate(nums):
        ang = k * 2 * math.pi / len(nums)
        tl = rbox('tl%d' % k, (px_size(290, D), 0.06, px_size(92, D)), (0, 0, 0), mat('tg', GOLD, 0.3, 0.3) if k == 0 else tile, 0.03, None, sub=False)
        tl.parent = reel; tl.rotation_mode = 'XYZ'; tl.location = (0, -R * math.cos(ang), R * math.sin(ang)); tl.rotation_euler = (-ang, 0, 0)
        if k == 0:
            for j, (rr, col) in enumerate(((40, '#E0342A'), (28, '#FFF4E0'), (15, '#E0342A'))):
                c = cyl('bull%d' % j, px_size(rr, D), 0.02, (0, -0.04 - 0.01 * j, 0), mat('bm%d' % j, col, 0.4), (math.radians(90), 0, 0), 0.0); c.parent = tl
        else:
            t = word('n%d' % k, txt, px_size(70, D), (0, -0.04, 0), ink, 0.02); t.parent = tl; t.location = (0, -0.04, -px_size(2, D))
    key(reel, 0, rotation_euler=(math.radians(-1440), 0, 0)); key(reel, 46, rotation_euler=(math.radians(8), 0, 0)); key(reel, 54, rotation_euler=(0, 0, 0))
    ease_all(reel)
    flash('hitb', at(960, Y, D - 0.3), '#FFE6A8', px_size(320, D - 0.3), 48, 14, 1.5)
    rs = rays('br', at(960, Y, D + 1), 1, GOLD, 0.07, 18, 0.1)
    key(rs, 47, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(rs, 58, scale=(px_size(1200, D + 1),) * 3); key(rs, 149, scale=(px_size(1200, D + 1),) * 3, rotation_euler=(0, math.radians(30), 0)); ease_all(rs)
    cm = [mat('ch%d' % i, h, 0.4, 0.2) for i, h in enumerate(('#E0342A', '#2E6BD6', '#1E1E2A', GOLD))]
    edge = mat('chedge', CREAM, 0.5)
    for i in range(40):
        x = random.choice((random.uniform(60, 400), random.uniform(1520, 1860)))
        c = cyl('chip%d' % i, px_size(34, 1.5), px_size(10, 1.5), (0, 0, 0), cm[i % 4], (math.radians(90), 0, 0), 0.01, verts=24)
        cyl('che%d' % i, px_size(24, 1.5), px_size(11, 1.5), (0, 0, 0), edge, (math.radians(90), 0, 0), 0.0, c, verts=24)
        f0 = 50 + random.randint(0, 60)
        c.scale = (0.001,) * 3; c.keyframe_insert('scale', frame=f0 - 1)
        tumble(c, f0, f0 + 60, at(x, -80, 1.5), at(x + random.uniform(-80, 80), 1180, 1.5), random.uniform(1, 2))
        key(c, f0, scale=(1, 1, 1))
    twinkles(12, ((40, 1880), (260, 1050)), 2, 40)
