# Pictures for the shared screen wipes of 19 Dec (cushions, popcorn, curtain, paint and roller, tiles). Each is one
# still with a see-through background; css/app.css moves it, so a wipe costs the TV one sliding picture, not a video.
#   blender -b -P tools/clips/scenes.py -- --clip s_<name> --out <dir> --bg none --samples 64 --still 0
# The part that covers the screen must have no holes: every scene has a solid plate behind it.


def size(h):
    sc['size'], sc['clear'] = (1920, h), True
    w = sc.world.node_tree.nodes['Background']; w.inputs['Strength'].default_value = 0.6
    studio()


def plate(x0, y0, x1, y1, m, d=3.5):
    """A solid sheet from pixel (x0, y0) to (x1, y1)."""
    a_, b_ = at(x0, y1, d), at(x1, y0, d); me = bpy.data.meshes.new('plate'); me.from_pydata([(a_.x, d, a_.z), (b_.x, d, a_.z), (b_.x, d, b_.z), (a_.x, d, b_.z)], [], [(0, 1, 2, 3)])
    o = link('plate', me); o.data.materials.append(m); return o


def s_cushions():
    """Big sofa cushions heaped up; the top edge is their own outline."""
    size(1560); rn = random.Random(5); C = ('#FF5A4E', '#FFC83D', '#2ED3B7', '#8A6BFF', '#FF8A3C', '#FFF1DC', '#4FB8FF')
    plate(-300, 225, 2220, 1500, mat('pl', '#7A2338', 0.9)); n = 0
    for row in range(6):
        for i in range(7):
            x, y = -60 + i * 340 + (row % 2) * 170, 130 + row * 265 + rn.randint(-25, 25); c = C[(i * 2 + row * 3) % 7]; s = rn.uniform(0.92, 1.08); g = grp('c%d' % n, x, y, 1.6 - (n % 3) * 0.5 - row * 0.12)
            m, pm = mat('cm%d' % n, c, 0.85, 0.6), mat('cp%d' % n, '#FFF4E0' if c != '#FFF1DC' else '#FF5A4E', 0.6)
            K = 24; vs, fs = [], []   # a pillow: square with pulled corners, fat in the middle
            for z in (-1, 1):
                for a_ in range(K + 1):
                    for b_ in range(K + 1):
                        u, v = a_ / K * 2 - 1, b_ / K * 2 - 1; pu, pv = u * (1 - 0.12 * (1 - v * v)), v * (1 - 0.12 * (1 - u * u)); vs.append((pu * 1.15 * s, z * 0.55 * max(0, (1 - u ** 4) * (1 - v ** 4)) ** 0.5, pv * 1.15 * s))
            N = (K + 1) ** 2
            for z in (0, 1):
                fs += [tuple((z * N + a_ * (K + 1) + b_ + e) for e in ((0, K + 1, K + 2, 1) if z else (0, 1, K + 2, K + 1))) for a_ in range(K) for b_ in range(K)]
            me = bpy.data.meshes.new('pw%d' % n); me.from_pydata(vs, [], fs); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = link('pw%d' % n, me); o.parent = g; o.data.materials.append(m)
            cu = bpy.data.curves.new('pipe%d' % n, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.035; sp = cu.splines.new('POLY'); ring = [(t, -1) for t in range(-12, 12)] + [(1, t) for t in range(-12, 12)] + [(-t, 1) for t in range(-12, 12)] + [(-1, -t) for t in range(-12, 12)]
            pts = [(p / 12 if abs(p) > 1 or q_ in (-1, 1) and i_ // 24 % 2 == 0 else p, q_ / 12 if i_ // 24 % 2 else q_) for i_, (p, q_) in enumerate(ring)]; sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
            for k, (u, v) in enumerate(pts):
                sp.points[k].co = (u * (1 - 0.12 * (1 - v * v)) * 1.15 * s, 0, v * (1 - 0.12 * (1 - u * u)) * 1.15 * s, 1)
            o = link('pip%d' % n, cu); o.parent = g; o.data.materials.append(pm); ball('btn%d' % n, 0.1, (0, -0.53, 0), pm, g); g.rotation_euler = (D(rn.uniform(-12, 12)), D(rn.uniform(-28, 28)), D(rn.uniform(-10, 10))); n += 1


def s_popcorn():
    """A slab of popcorn with loose, lumpy edges top and bottom."""
    size(1760); rn = random.Random(9); cr, bt, hk = mat('cr', '#FFF6DC', 0.75), mat('bt', '#FFDF8A', 0.6), mat('hk', '#C98A35', 0.5)
    plate(-300, -60, 2220, 1140, mat('pl', '#D9A94E', 1.0)); base = []
    for k in range(7):
        v = [(ball('v%d%d' % (k, j), 1, (0, 0, 0), hk if j == 7 else bt if rn.random() < 0.3 else cr), Vector((rn.uniform(-1, 1), rn.uniform(-0.6, 0.6), rn.uniform(-1, 1))).normalized() * (0.16 if j < 7 else 0.2), rn.uniform(0.15, 0.22) if j < 7 else 0.09) for j in range(8)]; base.append(v)
    n = 0
    for row in range(19):
        for i in range(23):
            y = -250 + row * 88 + rn.randint(-30, 30); x = -20 + i * 90 + (row % 2) * 45 + rn.randint(-22, 22); edge = row in (0, 1, 17, 18)
            if edge and rn.random() < (0.55 if row in (0, 18) else 0.15):
                continue
            g = grp('p%d' % n, x, y, rn.uniform(0.2, 2.2)); g.rotation_euler = [rn.uniform(0, 6.28) for _ in range(3)]; s = rn.uniform(1.15, 1.6); g.scale = (s,) * 3; n += 1
            for o, p, r in base[n % 7]:
                c = bpy.data.objects.new('i', o.data); bpy.context.scene.collection.objects.link(c); c.parent = g; c.location = p; c.scale = (r, r * 0.9, r)
    for v in base:
        for o, _, _ in v:
            o.hide_render = True


def s_curtain():
    """The left half of a theater curtain, hanging in folds, gold braid down its inner edge (the page mirrors it)."""
    size(1200); W = 1040; K, R = 260, 24; vs = []
    for i in range(K + 1):
        for j in range(R + 1):
            px = -60 + (W + 60) * i / K; u = i / K; fold = 0.34 * math.sin(u * 2 * PI * 8.5) + 0.1 * math.sin(u * 2 * PI * 19 + j * 0.12); p = at(px, -80 + j * 1260 / R, 1.2); vs.append((p.x, 1.2 + fold * (0.75 + 0.25 * j / R), p.z))
    me = bpy.data.meshes.new('cur'); me.from_pydata(vs, [], [(i * (R + 1) + j, i * (R + 1) + j + 1, (i + 1) * (R + 1) + j + 1, (i + 1) * (R + 1) + j) for i in range(K) for j in range(R)]); [setattr(p, 'use_smooth', True) for p in me.polygons]
    o = link('cur', me); o.data.materials.append(mat('vel', '#C21F33', 0.7, 0.9)); plate(-200, -300, W - 30, 1400, mat('pl', '#7A1222', 0.9), 2.2); gd = shine('gd', '#FFC83D', 0.3, 0.6, 0.12)
    for k in range(64):   # twisted braid
        ball('br%d' % k, 0.1, at(W - 8 + (7 if k % 2 else -7), -80 + k * 20, 0.9), gd)
    for k in range(50):   # tassel fringe along the bottom
        cyl('ta%d' % k, 0.05, 0.34, at(-40 + k * 21.5, 1050, 0.75), gd, (0, D(random.uniform(-5, 5)), 0), 0.02)
    cyl('tb', 0.06, px_size(W + 60, 0.75), at(W / 2 - 30, 1012, 0.75), gd, (0, PI / 2, 0), 0.02)


def wet(name, col):
    """Fresh paint: glossy, with streaks along the stroke."""
    m = mat(name, col, 0.22); nt = m.node_tree; N = nt.nodes.new; tc, mp, ns, bp = N('ShaderNodeTexCoord'), N('ShaderNodeMapping'), N('ShaderNodeTexNoise'), N('ShaderNodeBump'); p = nt.nodes['Principled BSDF']
    mp.inputs['Scale'].default_value = (0.35, 1, 5); ns.inputs['Scale'].default_value, ns.inputs['Detail'].default_value = 2.2, 4; bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = 0.5, 0.12
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], ns.inputs['Vector']); nt.links.new(ns.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs[0], p.inputs['Normal']); return m


def s_paint():
    """A coat of paint that lets go: its top edge sags in long drips as it slides down."""
    size(1560); d = 1.0; pts = [(-120, 1400), (2040, 1400)]
    for i in range(109):
        x = 2040 - i * 20; t = i / 108; y = 95 + 60 * math.sin(t * 19) + 38 * math.sin(t * 41 + 1) + 22 * math.sin(t * 67); pts.append((x, y))
    slab('coat', [(at(x, y, d).x, at(x, y, d).z) for x, y in pts], 0.3, wet('wet', '#17BFA6'), None, (0, d, 0), 0.1)


def s_roller():
    """The roller itself, upright, taller than the screen, with its wire and grip on the right."""
    size(1400); g = grp('r', 700, 540, 1.4); H = px_size(1330, 1.4); m = mat('nap', '#14AD97', 0.6, 0.4); nt = m.node_tree; ns, bp = nt.nodes.new('ShaderNodeTexNoise'), nt.nodes.new('ShaderNodeBump'); ns.inputs['Scale'].default_value, ns.inputs['Detail'].default_value = 14, 6; bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = 0.9, 0.12; nt.links.new(ns.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs[0], nt.nodes['Principled BSDF'].inputs['Normal'])
    cyl('nap', 0.95, H, (0, 0, 0), m, (0, 0, 0), 0.06, g); st = shine('st', '#D5DCE8', 0.2, 0.8); cyl('w1', 0.09, H + 1, (1.5, 0, 0), st, (0, 0, 0), 0.02, g); cyl('w2', 0.09, 1.0, (2.0, 0, 0), st, (0, PI / 2, 0), 0.02, g)
    cyl('hd', 0.34, 2.4, (3.5, 0, 0), mat('hd', '#FF8A3C', 0.35), (0, PI / 2, 0), 0.14, g); cyl('hb', 0.37, 0.3, (2.5, 0, 0), mat('hb', '#FFC83D', 0.35), (0, PI / 2, 0), 0.06, g)


def s_tiles():
    """A wall of 6 by 4 tiles (320 x 270 px); the page cuts it up and flips each one."""
    size(1080); C = ('#FF5A4E', '#FFC83D', '#2ED3B7', '#8A6BFF', '#FF8A3C', '#4FB8FF'); plate(-200, -200, 2120, 1280, mat('pl', '#1B1650', 0.9), 2.4); cm, nv = mat('cm', '#FFF4E0', 0.4), mat('nv', '#1B1650', 0.5)
    for r in range(4):
        for c in range(6):
            col = C[(c + r * 2) % 6]; i = (c * 5 + r * 3) % 6; x, y = 160 + c * 320, 135 + r * 270; rbox('t%d%d' % (r, c), (px_size(300, 1.6), 0.5, px_size(250, 1.6)), at(x, y, 1.6), shine('tm%d%d' % (r, c), col, 0.3), 0.18, sub=False); g = grp('i%d%d' % (r, c), x, y, 1.2); ink = cm if col != '#FFC83D' else nv
            if i == 0:
                slab('s%d%d' % (r, c), star_pts(0.52), 0.16, ink, g, (0, 0, 0), 0.04)
            elif i == 1:
                slab('s%d%d' % (r, c), heart_pts(0.46), 0.16, ink, g, (0, 0, 0), 0.04)
            elif i == 2:
                slab('s%d%d' % (r, c), dia_pts(0.5), 0.16, ink, g, (0, 0, 0), 0.04)
            elif i == 5:
                torus('s%d%d' % (r, c), 0.36, 0.13, (0, 0, 0), ink, parent=g)
            elif i == 4:
                slab('s%d%d' % (r, c), [(-0.5, -0.38), (0.5, -0.38), (0.58, 0.36), (0.26, 0.02), (0, 0.48), (-0.26, 0.02), (-0.58, 0.36)], 0.16, ink, g, (0, 0, 0), 0.04)
            else:
                w = word('s%d%d' % (r, c), '?', 1.25, (0, 0, 0), ink, 0.08); w.parent = g
