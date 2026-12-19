# New-style title scenes (19 Dec, trial; Tom: the first ones were "mostly the covers"): no cover picture. Each game gets
# a three-second 3D scene that acts out its idea and ends on its name, built into the scene. Loaded by scenes.py.
#   blender -b -P tools/clips/scenes.py -- --clip t_<id> --out <dir> --bg none      (90 frames)
# --text box renders the scene's closing pose framed for the front of the game's box instead.


def stone_mat(name, a_, b_, scale=3.0, bump=0.35):
    """Weathered stone: two greys mixed by noise, with a rough surface."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; N = nt.nodes.new
    tc, n1, n2, rp, bp = N('ShaderNodeTexCoord'), N('ShaderNodeTexNoise'), N('ShaderNodeTexNoise'), N('ShaderNodeValToRGB'), N('ShaderNodeBump')
    n1.inputs['Scale'].default_value, n1.inputs['Detail'].default_value = scale, 8; n2.inputs['Scale'].default_value, n2.inputs['Detail'].default_value = scale * 9, 6
    rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = 0.35, 0.68; rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = srgb(a_), srgb(b_)
    nt.links.new(tc.outputs['Object'], n1.inputs['Vector']); nt.links.new(tc.outputs['Object'], n2.inputs['Vector']); nt.links.new(n1.outputs['Fac'], rp.inputs[0]); nt.links.new(rp.outputs[0], p.inputs['Base Color'])
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = bump, 0.04; nt.links.new(n2.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs[0], p.inputs['Normal']); p.inputs['Roughness'].default_value = 0.9
    return m


def spot(name, loc, target, energy, col, deg, blend=0.35):
    l = bpy.data.lights.new(name, 'SPOT'); l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = energy, srgb(col)[:3], D(deg), blend, 0.25
    o = link(name, l); o.location = loc; t = link(name + 't', None); t.location = target; c = o.constraints.new('TRACK_TO'); c.target = t; c.track_axis, c.up_axis = 'TRACK_NEGATIVE_Z', 'UP_Y'
    return o


def t_straight():
    box = a.text == 'box'
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#2A2560'); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.22
    st, st2, dk = stone_mat('st', '#8D8A9C', '#C9C4CE'), stone_mat('st2', '#5E5A78', '#8884A0', 2), mat('dk', '#1A1630', 0.9)
    # the hall: floor, back wall and pillars
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 6, -3.0)); bpy.context.object.data.materials.append(stone_mat('flr', '#2B2750', '#3B3668', 0.8, 0.2))
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 9, 10), rotation=(PI / 2, 0, 0)); bpy.context.object.data.materials.append(stone_mat('wll', '#2A2554', '#3D3770', 0.7, 0.3))
    for x in (-8.4, -5.2, 5.2, 8.4):
        cyl('pl%d' % x, 0.72, 14, (x, 5, 3.5), st2, (0, 0, 0), 0.05); rbox('pb%d' % x, (2.0, 2.0, 0.6), (x, 5, -2.75), st2, 0.08, sub=False)
    # the statue: a solemn head on a block
    g = link('statue', None); g.location = (0, 0, 0.75)
    rbox('head', (2.5, 2.0, 3.0), (0, 0, 0.35), st, 0.7, g); rbox('jaw', (1.9, 1.7, 1.0), (0, -0.12, -0.85), st, 0.38, g); rbox('neck', (1.45, 1.3, 1.0), (0, 0.15, -1.5), st, 0.25, g)
    rbox('nose', (0.46, 0.75, 1.05), (0, -1.08, 0.12), st, 0.2, g); rbox('nost', (0.72, 0.5, 0.34), (0, -1.08, -0.3), st, 0.15, g)
    for q in (-1, 1):
        rbox('ear%d' % q, (0.3, 0.7, 0.85), (q * 1.3, 0, 0.15), st, 0.13, g); rbox('chk%d' % q, (0.7, 0.5, 0.5), (q * 0.72, -0.82, -0.32), st, 0.22, g)
    rbox('up', (1.0, 0.28, 0.17), (0, -0.98, -0.74), st, 0.08, g); rbox('lo', (0.86, 0.28, 0.2), (0, -0.96, -0.95), st, 0.09, g); rbox('ln', (0.92, 0.3, 0.035), (0, -0.97, -0.845), dk, 0.01, g, sub=False)
    for i in range(11):   # a crown of stone curls
        t = D(-95 + i * 19); ball('cu%d' % i, 0.34, (1.2 * math.sin(t), -0.62 + 0.1 * abs(math.sin(t)), 1.35 + 0.42 * math.cos(t)), st, g)
        if i < 10:
            t += D(9.5); ball('cv%d' % i, 0.32, (1.12 * math.sin(t), -0.2, 1.55 + 0.45 * math.cos(t)), st, g)
    whi, iris = mat('whi', '#FFF6E4', 0.25), shine('iri', '#FFB81F', 0.25, 0.1, 0.5)
    for q in (-1, 1):   # eyes under stone lids; only one opens
        s = link('sock%d' % q, None); s.parent = g; s.location = (q * 0.58, -0.86, 0.5); e = link('eye%d' % q, None); e.parent = s; e.rotation_mode = 'XYZ'; ball('ew%d' % q, 0.36, (0, 0, 0), whi, e)
        cyl('ei%d' % q, 0.18, 0.04, (0, -0.335, 0), iris, parent=e, bevel=0.01); cyl('ep%d' % q, 0.09, 0.05, (0, -0.35, 0), dk, parent=e, bevel=0.01); gl = ball('eg%d' % q, 0.035, (0.06, -0.385, 0.07), flat_mat('gl%d' % q, '#FFFFFF', 1.5), e); key(gl, 0, scale=(0.001,) * 3); [key(gl, f, scale=(v,) * 3) for f, v in ((51, 0.001), (54, 1), (76, 1), (77, 0.001), (80, 0.001), (81, 1)) if q == 1]
        for nm, sg in (('lu', 1), ('ll', -1)):   # two half shells make the lids
            bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=0.42); o = bpy.context.object; o.name = nm + str(q); import bmesh
            bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z * sg < -0.01], context='VERTS'); bm.to_mesh(o.data); bm.free(); bpy.ops.object.shade_smooth(); o.modifiers.new('s', 'SOLIDIFY').thickness = 0.05; o.data.materials.append(st); o.parent = s; o.rotation_mode = 'XYZ'
            if q == 1:
                shut, op = 0, D(-62 if sg > 0 else 24); key(o, 40, rotation_euler=(shut, 0, 0)); key(o, 45, rotation_euler=(op * 0.2, 0, 0)); key(o, 50, rotation_euler=(op * 0.2, 0, 0)); key(o, 55, rotation_euler=(op * 1.1, 0, 0)); key(o, 58, rotation_euler=(op, 0, 0)); key(o, 76, rotation_euler=(op, 0, 0)); key(o, 78, rotation_euler=(0, 0, 0)); key(o, 81, rotation_euler=(op, 0, 0)); ease_all(o)
        if q == 1:
            key(e, 50, rotation_euler=(0, 0, D(38))); key(e, 59, rotation_euler=(0, 0, D(38))); key(e, 62, rotation_euler=(D(4), 0, D(-3))); key(e, 69, rotation_euler=(D(4), 0, D(-3))); key(e, 72, rotation_euler=(D(22), 0, D(-8))); key(e, 78, rotation_euler=(D(22), 0, D(-8))); key(e, 80, rotation_euler=(D(4), 0, D(-3))); ease_all(e)
        b = link('brow%d' % q, None); b.parent = g; b.location = (q * 0.6, -1.0, 0.98); b.rotation_euler = (0, D(q * 7), 0); rbox('br%d' % q, (0.95, 0.42, 0.28), (0, 0, 0), st, 0.12, b)
        if q == 1:
            key(b, 50, location=(q * 0.6, -1.0, 0.98), rotation_euler=(0, D(7), 0)); key(b, 56, location=(q * 0.6, -1.0, 1.26), rotation_euler=(0, D(-9), 0)); key(b, 60, location=(q * 0.6, -1.0, 1.2), rotation_euler=(0, D(-6), 0)); ease_all(b)
    # the name is cut into the block, gold at the bottom of the cut
    W, H, Z, name, fs = (5.0, 3.1, -2.78, 'STONE\nFACE', 1.42) if box else (7.2, 1.75, -2.1, 'STONE FACE', 1.12)   # a box is square: two lines
    base = rbox('base', (W, 2.6, H), (0, -0.2, Z), st, 0.1, sub=False); base.data.polygons.foreach_set('use_smooth', [False] * len(base.data.polygons)); rbox('step', (W + 1, 3.4, 0.35), (0, -0.2, Z - H / 2 + 0.02), st2, 0.08, sub=False)
    cut = word('cut', name, fs, (0, -3.0, Z - 0.02), dk, 0.5); cut.data.bevel_depth = 0; cut.data.space_character, cut.data.space_line = 1.04, 0.86
    for o in bpy.context.selected_objects:
        o.select_set(False)
    cut.select_set(True); bpy.context.view_layer.objects.active = cut; bpy.ops.object.convert(target='MESH'); cut.hide_render = True   # a boolean needs a mesh, not text
    bo = base.modifiers.new('cut', 'BOOLEAN'); bo.operation, bo.object, bo.solver = 'DIFFERENCE', cut, 'EXACT'; print('mods', [m.type for m in base.modifiers])
    key(cut, 58, location=(0, -2.06, Z - 0.02)); key(cut, 68, location=(0, -1.82, Z - 0.02)); ease_all(cut)   # front face at y -1.5, cutter half-depth 0.5
    ins = word('ins', name, fs, (0, -1.36, Z - 0.02), shine('inl', '#FFC02E', 0.35, 0.3, 0.3), 0.01); ins.data.bevel_depth = 0; ins.data.space_character, ins.data.space_line = 1.04, 0.86; key(ins, 57, location=(0, -0.9, Z - 0.02)); key(ins, 68, location=(0, -1.36, Z - 0.02)); ease_all(ins)
    dust = mat('du', '#BDB6C8', 1.0, 0, 0.16)
    for i in range(60):
        x = -3.1 + 6.2 * ((i * 0.618) % 1); f = 57 + int((x + 3.1) / 6.2 * 8) + i % 3
        if i % 2:
            o = rock('ch%d' % i, random.uniform(0.04, 0.1), st, None, i); fly(o, f, Vector((x, -1.6, -2.1 + random.uniform(-0.4, 0.4))), Vector((random.uniform(-1, 1), random.uniform(-3, -1), random.uniform(1, 3.4))), 40, 5, 0, 1, i, 2)
        else:
            o = ball('pf%d' % i, random.uniform(0.16, 0.34), (0, 0, 0), dust); no_light(o); p = Vector((x, -1.8, -2.2)); o.scale = (0.001,) * 3; key(o, f - 1, scale=(0.001,) * 3, location=p); key(o, f + 5, scale=(1, 1, 1), location=p + Vector((random.uniform(-0.3, 0.3), -0.5, 0.3))); key(o, f + 22, scale=(0.001,) * 3, location=p + Vector((random.uniform(-0.8, 0.8), -0.9, 0.9))); ease_all(o)
    # lights: near-dark, then the spotlight snaps on with a flicker
    k = spot('key', (-3.2, -7.5, 8.5), (0, -0.5, -0.5), 1, '#FFE9C4', 41); r = spot('rim', (3.9, 3.0, 6), (0, 0, 0.6), 1, '#7FE9DC', 60); w = spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#8A6BFF', 75, 1.0); nm = spot('nam', (0, -9, -0.6), (0, -1.5, -2.1), 1, '#FFD98A', 46, 0.8)
    for o, e, lo in ((k, 4200, 0), (r, 1500, 260), (w, 1300, 160)):
        for f, v in ((0, lo), (22, lo), (23, e * 0.7), (25, lo), (28, lo), (29, e * 1.15), (34, e)):
            o.data.energy = v; o.data.keyframe_insert('energy', frame=f)
        ease_all(o.data, 'LINEAR')
    for f, v in ((0, 0), (57, 0), (68, 900)):
        nm.data.energy = v; nm.data.keyframe_insert('energy', frame=f)
    cam = sc.camera   # fly in through the dark, then settle with a small push
    key(cam, 0, location=(2.2, -27, -1.7), rotation_euler=(D(95), 0, D(5))); key(cam, 32, location=(0.3, -13.4, 0.5), rotation_euler=(D(91), 0, D(1.2))); key(cam, 60, location=(0, -16.4, 0.05), rotation_euler=(D(90), 0, 0)); key(cam, 89, location=(0, -15.8, 0.05), rotation_euler=(D(90), 0, 0)); ease_all(cam)
    for i in range(40):   # motes in the light
        m = ball('mo%d' % i, random.uniform(0.005, 0.012), (0, 0, 0), flat_mat('mom', '#FFE9C4', 0.5) if i == 0 else bpy.data.materials['mom']); no_light(m); p = Vector((random.uniform(-4, 3), random.uniform(-6, 0), random.uniform(-1.5, 4))); key(m, 28, scale=(0.001,) * 3, location=p); key(m, 36, scale=(1, 1, 1)); key(m, 89, location=p + Vector((random.uniform(-0.6, 0.6), 0, random.uniform(-0.6, 0.6)))); ease_all(m)
    if box:   # brighter and bolder than the film: it has to read at thumbnail size
        sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.55; b2 = spot('bk', (0, 1.5, -2.5), (0, 9, 2.5), 5200, '#FF7A3C', 120, 1.0); w.data.color = srgb('#B05CFF')[:3]; w.data.spot_size = D(110)
        for o, e in ((k, 7500), (r, 4200), (w, 15000), (nm, 1700)):
            o.data.animation_data_clear(); o.data.energy = e
        bpy.data.objects['Plane'].location.z = Z - H / 2 - 0.1
        for o in bpy.data.objects:   # the hall sits lower because the block is taller
            if o.name[:2] in ('pl', 'pb') and o.type == 'MESH':
                o.location.z -= 1.35
            if o.name[:2] in ('ch', 'pf'):
                o.hide_render = True
        cam.animation_data_clear(); cam.location, cam.rotation_euler = (0, -15.4, -0.95), (D(90), 0, 0); sc['size'] = (1200, 1200)


# ---- The bright ones (batch 1, 19 Dec) ------------------------------------------------------------------------------
# These use the normal camera, so positions are screen pixels. A box is square: it sees the same width and 420 px more
# above and below (y from -420 to 1500), and its name is set bigger, on two or three lines.

BOX = a.text == 'box'


def room(c1, c2, floor, fy=960, cx=960, cy=430, wedges=28, emit=0.4):
    """A bright wall with a sunburst, meeting a plain floor at pixel row fy."""
    if BOX:
        sc['size'] = (1200, 1200)
    studio(); d = 9.0; c = at(cx, cy, d); R = 26; ms = [shine('wa', c1, 0.9, 0, emit), shine('wb', c2, 0.9, 0, emit)]
    for i in range(wedges):
        t0, t1 = (i - 0.5) * 2 * PI / wedges, (i + 0.5) * 2 * PI / wedges; me = bpy.data.meshes.new('wd%d' % i)
        me.from_pydata([tuple(c), (c.x + R * math.cos(t0), d, c.z + R * math.sin(t0)), (c.x + R * math.cos(t1), d, c.z + R * math.sin(t1))], [], [(0, 1, 2)]); link('wd%d' % i, me).data.materials.append(ms[i % 2])
    if floor:
        z = at(960, fy, 1.5).z; bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -2, z)); o = bpy.context.object; o.scale = (60, 22.2, 1); o.data.materials.append(mat('fl', floor, 0.55)); return z


def name_row(nm, text, cx, cy, width, d, m, edge='#14123A', tilt=None, maxh=None):
    """A row of chunky letters, each its own piece (so they can fly and bounce), with a dark edge behind. Returns the
    pieces with their resting places: [(empty, x, y, tilt)]. width in pixels; maxh caps the letter height in pixels."""
    probe = word(nm + 'p', text, 1, (0, 0, 0), m, 0.1); probe.data.space_character = 1.06; bpy.context.view_layer.update(); w = probe.dimensions.x; bpy.data.objects.remove(probe)
    size = px_size(width, d) / w
    if maxh:
        size = min(size, px_size(maxh, d) / 0.7)
    out, x = [], 0.0; adv = []
    for ch in text:   # measure each letter with a ruler letter beside it, so spaces and kerning hold
        o = word(nm + 'q', ch if ch != ' ' else 'i', size, (0, 0, 0), m, 0.1); bpy.context.view_layer.update(); adv.append(o.dimensions.x * (1 if ch != ' ' else 1.1) + size * 0.055); bpy.data.objects.remove(o)
    tot = sum(adv); dm = mat(nm + 'edge', edge, 0.5); k = 0
    for i, ch in enumerate(text):
        px = cx + (x + adv[i] / 2 - tot / 2) / px_size(1, d); x += adv[i]
        if ch == ' ':
            continue
        g = link('%s%d' % (nm, i), None); g.rotation_mode = 'XYZ'; f_ = word('%sf%d' % (nm, i), ch, size, (0, 0, 0), m, size * 0.11); f_.parent = g
        e = word('%se%d' % (nm, i), ch, size, (0, size * 0.13, 0), dm, size * 0.12); e.data.offset = size * 0.035; e.data.bevel_depth = size * 0.01; e.parent = g
        tl = (tilt if tilt is not None else 5) * (1 if k % 2 else -1); g.location = at(px, cy, d); g.rotation_euler = (0, D(tl), 0); out.append((g, px, cy, D(tl))); k += 1
    return out


def slam_in(ls, f, d, step=2, up=900):
    """Letters drop in one after another and squash as they land."""
    for i, (g, x, y, t) in enumerate(ls):
        k = f + i * step; key(g, k, location=at(x, y - up, d), rotation_euler=(0, t * 4, 0), scale=(1, 1, 1)); key(g, k + 6, location=at(x, y, d), rotation_euler=(0, t, 0)); key(g, k + 8, scale=(1.18, 1, 0.8)); key(g, k + 11, scale=(0.95, 1, 1.07)); key(g, k + 14, scale=(1, 1, 1)); ease_all(g)


def shoot(ls, f, x0, y0, d, dur=14, spin=1.0, d0=None):
    """Letters burst out of one spot, overshoot and settle in their places."""
    for i, (g, x, y, t) in enumerate(ls):
        k = f + (i * 2) % 5; key(g, k - 1, scale=(0.001,) * 3, location=at(x0, y0, d0 if d0 is not None else d), rotation_euler=(0, t + spin * 2 * PI * (1 if i % 2 else -1), 0)); key(g, k, scale=(0.3,) * 3)
        key(g, k + dur * 0.6, location=at(x + (x - x0) * 0.06, y - 110, d - 1.6), scale=(1.2,) * 3); key(g, k + dur, location=at(x, y + 14, d), rotation_euler=(0, t, 0), scale=(1.05, 1, 0.92)); key(g, k + dur + 4, location=at(x, y, d), scale=(1, 1, 1)); ease_all(g)


def hop(o, f, loc, h=0.35, n=2, step=9):
    for i in range(n):
        key(o, f + i * step, location=loc); key(o, f + i * step + step // 2, location=loc + Vector((0, 0, h * 0.6 ** i)))
    key(o, f + n * step, location=loc)


def duck(nm, s=1.0):
    g = link(nm, None); y, b, k = shine(nm + 'y', '#FFD21F', 0.25, 0, 0.1), mat(nm + 'b', '#FF7A1F', 0.35), mat(nm + 'k', '#1B1630', 0.2)
    o = ball(nm + 'bd', 0.62 * s, (0, 0, 0), y, g); o.scale = (1.2, 0.95, 0.8); ball(nm + 'hd', 0.42 * s, (-0.42 * s, -0.05 * s, 0.68 * s), y, g); t = cone(nm + 't', 0.24 * s, 0.5 * s, (0.75 * s, 0, 0.3 * s), y, (0, D(45), 0), g)
    o = ball(nm + 'bk', 0.2 * s, (-0.84 * s, -0.12 * s, 0.6 * s), b, g); o.scale = (1.3, 1.1, 0.45)
    for q in (-1, 1):
        ball(nm + 'e%d' % q, 0.07 * s, (-0.62 * s, (-0.12 + q * 0.26) * s - 0.05 * s, 0.82 * s), k, g); o = ball(nm + 'w%d' % q, 0.34 * s, (0.15 * s, q * 0.5 * s, 0.05 * s), y, g); o.scale = (1.3, 0.35, 0.7)
    return g


def t_funny():
    """FILL IN THE drops in over a blank; a rubber duck lands on a whoopee cushion and FUNNY bursts out to fill it."""
    z = room('#FFC83D', '#FFB02E', '#F2552C', 900 if not BOX else 1180); n = 0; dk, rd = mat('dk', '#14123A', 0.5), shine('rd', '#FF3F3F', 0.3, 0, 0.12); cr = shine('cr', '#FFF8EA', 0.4, 0, 0.1)
    top = name_row('a', 'FILL IN THE', 960, 130 if not BOX else -60, 900 if not BOX else 1300, 2, cr); slam_in(top, 3, 2, 1)
    fy, fw = (375, 1160) if not BOX else (330, 1620); bl = grp('bl', 960, fy + (130 if not BOX else 190), 2.4); rbox('blk', (px_size(fw, 2.4), 0.2, 0.16), (0, 0, 0), dk, 0.07, bl, sub=False); key(bl, 10, scale=(0.001, 1, 1)); key(bl, 18, scale=(1.04, 1, 1)); key(bl, 21, scale=(1, 1, 1)); ease_all(bl)
    cy = 915 if not BOX else 1090; w = grp('wh', 960, cy, 0.4); pk = shine('pk', '#FF5FA2', 0.35, 0, 0.08); o = ball('wb', 1.5, (0, 0, 0), pk, w); o.scale = (1, 0.85, 0.36); torus('wr', 1.46, 0.07, (0, 0, 0), mat('wrm', '#D93A82', 0.4), (0, 0, 0), w); nk = cone('wn', 0.3, 1.0, (1.85, -0.2, 0.05), pk, (0, D(90), 0), w, 0.52)
    key(w, 30, scale=(1, 1, 1)); key(w, 35, scale=(1.14, 1.14, 0.35)); key(w, 42, scale=(0.94, 0.94, 1.25)); key(w, 48, scale=(1.04, 1.04, 0.85)); key(w, 54, scale=(1, 1, 1)); ease_all(w)
    k = duck('dk_', 0.82 if not BOX else 1.15); k.rotation_mode = 'XYZ'; rest = at(960, cy - (140 if not BOX else 165), 0.2); key(k, 22, location=at(960, -700, 0.2), rotation_euler=(0, D(-25), D(0))); key(k, 34, location=at(960, cy - 110, 0.2), rotation_euler=(0, 0, 0), scale=(1, 1, 1)); key(k, 36, scale=(1.2, 1.2, 0.7)); key(k, 47, location=at(960, cy - 480, 0.2), scale=(0.95, 0.95, 1.1), rotation_euler=(0, D(-180), 0)); key(k, 58, location=rest, rotation_euler=(0, D(-360), 0), scale=(1.1, 1.1, 0.85)); key(k, 62, scale=(1, 1, 1)); hop(k, 70, rest, 0.12, 2, 8); ease_all(k)
    big = name_row('b', 'FUNNY', 960, fy, fw, 2, rd, tilt=7); shoot(big, 36, 1330, cy, 2, 15)
    for i in range(26):   # a puff out of the neck
        c = ball('pf%d' % i, random.uniform(0.1, 0.3), (0, 0, 0), mat('pfm%d' % i, ('#FFF8EA', '#FFD9EA', '#C9F2A0')[i % 3], 0.9, 0, 0.75)); no_light(c); fly(c, 35 + i // 4, at(1340, cy, 0.2), Vector((random.uniform(1, 6), -1, random.uniform(-0.5, 4))), 26, -0.5, 0, 3, i)
    n = boom(n, 960, fy, 1, 50, 60, (4, 9), (40, 60)); boom(n, 1330, cy, 0.5, 36, 24)


def t_ducks():
    """Goats sail in over a meadow and land on the letters; one ends up on its back."""
    z = room('#8FD9FF', '#A9E4FF', '#58B947', 800 if not BOX else 1080, cy=300); n = 0; wd, cr, clm = shine('wd', '#FFC83D', 0.35, 0, 0.1), shine('cr', '#FFF8EA', 0.4, 0, 0.12), shine('clm', '#FFFFFF', 0.9, 0, 0.4)
    for i, (x, w_, h) in enumerate(((150, 5.5, 1.6), (900, 7, 1.1), (1750, 6, 1.9))):
        o = ball('hl%d' % i, 1, at(x, 830 if not BOX else 1120, 7.2), mat('hm%d' % i, ('#49A63C', '#6CCB57', '#3F9A3A')[i], 0.9)); o.scale = (w_, 1.2, h)
    for i, (x, y) in enumerate(((260, 130), (1620, 90), (1050, 60))):
        g = grp('cl%d' % i, x, y - (250 if BOX else 0), 7); [ball('cb%d%d' % (i, k), r, (dx, 0, dz), clm, g) for k, (dx, dz, r) in enumerate(((-0.8, 0, 0.5), (0, 0.2, 0.75), (0.8, 0, 0.55)))]; key(g, 0, location=at(x, y - (250 if BOX else 0), 7)); key(g, 89, location=at(x + 60, y - (250 if BOX else 0), 7)); ease_all(g, 'LINEAR')
    if BOX:
        r1, r2 = name_row('a', 'GOAT', 960, 420, 1350, 1.4, cr), name_row('b', 'TOSS', 960, 890, 1350, 1.2, wd); perch = [(0, r1, 250), (3, r1, 250)]; H = 210
    else:
        r1, r2 = name_row('a', 'GOAT', 530, 640, 800, 1.4, cr), name_row('b', 'TOSS', 1410, 640, 780, 1.4, wd); H = 148
    slam_in(r1, 18, 1.4, 2, 1100); slam_in(r2, 26, 1.4 if not BOX else 1.2, 2, 1100 if not BOX else 1400)
    L = r1 + r2; seats = [(0, 44, 1), (3, 50, -1), (5, 56, 1), (7, 62, -1)] if not BOX else [(0, 44, 1), (3, 50, -1), (4, 56, 1)]
    for i, (k, f, q) in enumerate(seats):
        gx, gy = L[k][1], L[k][2] - H - (72 if not BOX else 78); g = goat('gt%d' % i); g.rotation_mode = 'XYZ'; s = 0.95 if not BOX else 1.15; d = 1.35
        if BOX and i == 2:
            gx, gy, d = 1560, 1060, -0.9
        x0 = -200 if q > 0 else 2120; up = (i == 2); yaw = D(0 if q > 0 else 180); end = PI if up else 0
        for j in range(9):
            u = j / 8; key(g, f - 24 + j * 3, location=at(x0 + (gx - x0) * u, 900 + (gy + (0 if not up else 10) - 900) * u - 4 * 620 * u * (1 - u), d), rotation_euler=(0, (u * 2 * PI + end * u) * q, yaw), scale=(s,) * 3)
        key(g, f + 2, scale=(s * 1.12, s, s * 0.8)); key(g, f + 6, scale=(s * 0.97, s, s * 1.05)); key(g, f + 10, scale=(s,) * 3); ease_all(g, 'LINEAR'); n = boom(n, gx, gy + 60, 1, f, 12, (2, 5), (25, 30))
        o = L[k][0]; key(o, f, scale=(1, 1, 1)); key(o, f + 2, scale=(1.1, 1, 0.88)); key(o, f + 7, scale=(1, 1, 1)); ease_all(o)
    for i in range(90):   # grass
        x, d = random.uniform(-100, 2020), random.uniform(-3, 3); o = cone('gr%d' % i, 0.05, random.uniform(0.25, 0.5), (at(x, 0, d).x, d, z + 0.15), mat('gm%d' % (i % 3), ('#7FDB5E', '#3F9A3A', '#A6EE7C')[i % 3], 0.8) if i < 3 else bpy.data.materials['gm%d' % (i % 3)], (0, D(random.uniform(-18, 18)), 0), None, 0, 6)
    boom(n, 960, 300, 1, 64, 50, (4, 8), (30, 45))


def t_quick():
    """Hands shoot up from the crowd, each holding a letter of the name."""
    room('#7B5BFF', '#8E70FF', None, cy=1000 if not BOX else 1300); n = 0; C = ('#FF5A4E', '#FFC83D', '#2ED3B7', '#FF6FB5', '#4FB8FF', '#FF8A3C', '#A8E05F'); SK = ('#F2C29B', '#8A5432', '#D99A6C', '#5E3824', '#FFDCC0', '#B87444', '#C98A5E')
    rows = (('HANDS', 350, 1500, 2.2, 14), ('UP', 760, 560, 0.8, 34)) if not BOX else (('HANDS', 180, 1560, 2.2, 14), ('UP', 800, 900, 0.6, 34)); k = 0
    for text, y, w_, d, f0 in rows:
        for i, ch in enumerate(text):
            step = w_ / len(text); x = 960 + (i - (len(text) - 1) / 2) * step; f = f0 + i * 4; g = link('h%d' % k, None); g.rotation_mode = 'XYZ'; s = step / 300; sk = mat('sk%d' % k, SK[k], 0.6, 0.2)
            rbox('bd%d' % k, (1.32 * s, 0.16, 1.5 * s), (0, 0, 0), shine('bm%d' % k, C[k], 0.35, 0, 0.12), 0.07, g, sub=False); rbox('bf%d' % k, (1.16 * s, 0.1, 1.34 * s), (0, -0.06, 0), mat('bw%d' % k, '#FFF8EA', 0.5), 0.05, g, sub=False); t = word('lt%d' % k, ch, 1.5 * s, (0, -0.16, 0), shine('lm%d' % k, '#14123A', 0.4, 0), 0.05); t.parent = g
            rbox('pm%d' % k, (0.62 * s, 0.34, 0.6 * s), (0, 0.12, -0.95 * s), sk, 0.16, g); rbox('arm%d' % k, (0.46 * s, 0.4, 9), (0, 0.15, -1.1 * s - 4.5), sk, 0.18, g, sub=False); rbox('sl%d' % k, (0.74 * s, 0.6, 9), (0, 0.12, -2.3 * s - 4.5), mat('sm%d' % k, C[(k + 3) % 7], 0.8, 0.3), 0.14, g, sub=False)
            for e in range(4):
                rbox('fg%d%d' % (k, e), (0.14 * s, 0.16, 0.36 * s), ((-0.24 + e * 0.16) * s, -0.14, -0.72 * s), sk, 0.06, g)
            tl = D((6, -5, 4, -6, 5, -5, 6)[k]); key(g, f - 8, location=at(x, y + 1700, d), rotation_euler=(0, tl * 3, 0)); key(g, f, location=at(x, y - 70, d), rotation_euler=(0, -tl, 0)); key(g, f + 5, location=at(x, y + 16, d)); key(g, f + 9, location=at(x, y, d), rotation_euler=(0, tl, 0))
            for j, b in enumerate(range(54 + i * 2, 86, 8)):
                key(g, b, location=at(x, y - (22 if j % 2 == 0 else 0), d), rotation_euler=(0, tl * (1 if j % 2 else -0.4), 0))
            ease_all(g); n = boom(n, x, y, d - 0.6, f, 9, (2, 5), (25, 30)); k += 1
    for i in range(22):   # the rest of the crowd, empty-handed and waving
        x = 40 + i * 88; d = 3.4 if i % 2 else 3.0; g = open_hand('oh%d' % i, mat('om%d' % i, SK[i % 7], 0.6, 0.2)); g.rotation_mode = 'XYZ'; y = (820 if i % 2 else 900) + (240 if BOX else 0); s = 0.75; g.scale = (s,) * 3; f = 2 + (i * 5) % 14
        key(g, f, location=at(x, y + 900, d)); key(g, f + 8, location=at(x, y - 30, d)); key(g, f + 12, location=at(x, y, d))
        for j, b in enumerate(range(f + 14, 90, 7)):
            key(g, b, rotation_euler=(0, D(10 if j % 2 else -10), 0))
        ease_all(g)
    boom(n, 960, 200, 1, 50, 70, (4, 9), (36, 60))


def t_potato():
    """Letter blocks race down the alphabet while a fuse burns; then BOOM! blows out of the bomb."""
    z = room('#FF8A2E', '#FF7A1F', '#3A2468', 900 if not BOX else 1200, cy=560); n = 0; bk = shine('bk', '#221B3D', 0.18, 0.2); C = ('#FF5A4E', '#FFC83D', '#2ED3B7', '#4FB8FF', '#FF6FB5', '#A8E05F'); cr = mat('cr', '#FFF8EA', 0.5); by = 620 if not BOX else 560
    b = grp('bomb', 960, by, 1.5); b.rotation_mode = 'XYZ'; ball('bb', 1.35, (0, 0, 0), bk, b); cyl('bc', 0.42, 0.36, (0, 0, 1.38), shine('bcm', '#6B6788', 0.3, 0.6), (0, 0, 0), 0.06, b); cu = bpy.data.curves.new('fu', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.06; sp = cu.splines.new('POLY'); sp.points.add(24); P = []
    for i in range(25):
        u = i / 24; P.append(Vector((0.9 * u + 0.2 * math.sin(u * 7), 0, 1.55 + 0.75 * math.sin(u * 2.3)))); sp.points[i].co = (*P[-1], 1)
    o = link('fuo', cu); o.parent = b; o.data.materials.append(mat('fum', '#E8D3A8', 0.9)); cu.bevel_factor_end = 1; cu.keyframe_insert('bevel_factor_end', frame=4); cu.bevel_factor_end = 0.02; cu.keyframe_insert('bevel_factor_end', frame=42)
    for q in (-1, 1):   # it looks worried
        ball('ey%d' % q, 0.27, (q * 0.42, -1.2, 0.25), cr, b).scale = (0.85, 0.5, 1.15); pu = ball('pu%d' % q, 0.12, (q * 0.4, -1.34, 0.3), bk, b); key(pu, 0, location=(q * 0.4, -1.36, 0.18)); key(pu, 24, location=(q * 0.4 + 0.06, -1.35, 0.4)); ease_all(pu)
    slab('mo', [(0.3 * math.cos(t), 0.18 * math.sin(t)) for t in (i * PI / 10 for i in range(11))], 0.05, cr, b, (0, -1.33, -0.42), 0.02)
    s = ball('sp', 0.16, (0, 0, 0), flat_mat('spm', '#FFF3B0', 3), b); no_light(s); st = slab('sps', star_pts(0.5, 6, 0.3), 0.02, flat_mat('spn', '#FFD23D', 1.8), s, (0, 0, 0), 0); no_light(st)
    for i in range(0, 25, 2):
        key(s, 4 + i * 38 / 24, location=P[24 - i], scale=((1.3, 0.8)[i // 2 % 2],) * 3, rotation_euler=(0, i * 0.7, 0))
    key(s, 43, scale=(0.001,) * 3); ease_all(s, 'LINEAR')
    for k in range(16):
        key(b, 12 + k * 2, location=at(960 + (4 + k) * (1 if k % 2 else -1) * 0.8, by, 1.5), scale=(1 + k * 0.008,) * 3)
    key(b, 43, scale=(1.35,) * 3); key(b, 45, scale=(0.001,) * 3); ease_all(b)
    for i, ch in enumerate('ABCDEFGHIJKLM'):   # blocks tumble past
        g = link('bl%d' % i, None); m = shine('bm%d' % i, C[i % 6], 0.4, 0, 0.1); rbox('bx%d' % i, (0.95, 0.95, 0.95), (0, 0, 0), m, 0.1, g, sub=False); rbox('bi%d' % i, (0.75, 0.1, 0.75), (0, -0.45, 0), cr, 0.04, g, sub=False); t = word('bt%d' % i, ch, 0.78, (0, -0.52, 0), m, 0.03); t.parent = g; g.rotation_mode = 'XYZ'
        q = 1 if i % 2 else -1; x = 960 + q * (430 + (i * 83) % 400); zf = at(960, 930 if not BOX else 1250, 0.6); f = 3 + i * 2; ly = (880 if not BOX else 1190) - (i % 3) * 8; d = 0.3 + (i % 4) * 0.5
        key(g, f, location=at(x - q * 60, -500, d), rotation_euler=(1.2 * q, 2.4 * q, 0)); key(g, f + 10, location=at(x, ly, d), rotation_euler=(0, 0.15 * q, 0.2 * q)); key(g, f + 14, location=at(x, ly - 60, d)); key(g, f + 18, location=at(x, ly, d), rotation_euler=(0, 0, 0.25 * q)); key(g, 44, location=at(x, ly, d), rotation_euler=(0, 0, 0.25 * q))
        key(g, 56, location=at(x + q * 330, ly - 330, d + (1.5 if i % 3 else -2)), rotation_euler=(2 * q, 3 * q, 1)); key(g, 70, location=at(x + q * 560, ly + 150, d), rotation_euler=(4 * q, 5 * q, 1))
        if i < 4:   # A to D drop back in at the front
            key(g, 71, location=at((210, 1710, 440, 1480)[i], -600, 0.4), rotation_euler=(1, 1, 1)); key(g, 72 + i, location=at((210, 1710, 440, 1480)[i], -500, 0.4)); key(g, 80 + i, location=at((210, 1710, 440, 1480)[i], (905, 905, 940, 940)[i], (0.4, 0.4, -0.4, -0.4)[i]), rotation_euler=(0, 0, D((18, -20, -12, 14)[i])))
        ease_all(g)
        if BOX and i in (0, 1, 2, 3):   # a few stay for the box
            g.animation_data_clear(); g.location = at((240, 1690, 470, 1450)[i], (1180, 1190, 1290, 1300)[i], (0.8, 0.8, -0.6, -0.6)[i]); g.rotation_euler = (0, D((8, -10, -6, 7)[i]), D((18, -20, -12, 14)[i]))
    flash('fl', at(960, by, 0.8), '#FFF3C4', px_size(1500, 0.8), 43, 14, 2.2); flash('fl2', at(960, by, 0.6), '#FFB02E', px_size(1000, 0.6), 45, 18, 1.6)
    for i, (c, R, dd, k, inn, e) in enumerate((('#FF4A2E', 4.6, 4.2, 15, 0.72, 0.35), ('#FFC83D', 3.75, 3.5, 13, 0.7, 0.5), ('#FFF6DC', 2.9, 2.9, 12, 0.68, 0.5))):   # a comic-book blast, three layers deep
        g = grp('bl_%d' % i, 960, by, dd); pts = [(u * (1.35 if not BOX else 1.12) * (1 + 0.16 * math.sin(j * 2.3 + i)), v * (0.82 if not BOX else 1.12) * (1 + 0.16 * math.sin(j * 2.3 + i))) for j, (u, v) in enumerate(star_pts(R, k, inn))]; slab('bs_%d' % i, pts, 0.3, shine('bsm%d' % i, c, 0.6, 0, e), g, (0, 0, 0), 0.05)
        f = 43 + i; key(g, f - 1, scale=(0.001,) * 3, rotation_euler=(0, 0.3, 0)); key(g, f + 5, scale=(1.14,) * 3, rotation_euler=(0, 0, 0)); key(g, f + 10, scale=(0.96,) * 3); key(g, f + 14, scale=(1, 1, 1)); key(g, 89, scale=(1.04,) * 3, rotation_euler=(0, D(4 if i % 2 else -4), 0)); ease_all(g)
    for i in range(16):   # puffs of smoke around it
        t = i * PI / 8 + 0.2; o = ball('sm%d' % i, random.uniform(0.35, 0.6), (0, 0, 0), mat('smm', '#FFF1DC', 0.95, 0.3) if i == 0 else bpy.data.materials['smm']); d = 3.9; key(o, 43, scale=(0.001,) * 3, location=at(960, by, d)); key(o, 54, scale=(1.15,) * 3, location=at(960 + math.cos(t) * 800, by + math.sin(t) * (400 if not BOX else 640), d)); key(o, 89, scale=(0.5,) * 3, location=at(960 + math.cos(t) * 860, by + math.sin(t) * (430 if not BOX else 690) - 30, d)); ease_all(o)
    red = shine('rd', '#FF3D2E', 0.3, 0, 0.15); shoot(name_row('b', 'BOOM!', 960, by + (40 if not BOX else 60), 1400 if not BOX else 1660, 0.8, red, tilt=6, edge='#FFF8EA'), 44, 960, by, 0.8, 12, 0.3)
    slam_in(name_row('a', 'A TO', 960, 215 if not BOX else 60, 520 if not BOX else 760, 0.8, shine('gd', '#FFC83D', 0.3, 0, 0.15)), 49, 0.8, 2); n = boom(n, 960, by, 0.2, 44, 80, (6, 13), (34, 50))


def t_fib():
    """A dustbin rattles, the lid flies off and RUBBISH comes out with the rubbish; REAL drops in, solid gold."""
    z = room('#2ED3A0', '#25C393', '#1C5E6B', 930 if not BOX else 1250, cy=640); n = 0; st, sd = shine('st', '#B9C6D6', 0.28, 0.7), shine('sd', '#7F8FA6', 0.35, 0.7); cy = 850 if not BOX else 1130
    b = grp('bin', 960, cy, 1.2); b.rotation_mode = 'XYZ'; cone('bn', 0.85, 1.9, (0, 0, 0), st, (0, 0, 0), b, 1.08, 48)
    for i in range(18):
        t = i * PI / 9; o = cyl('rb%d' % i, 0.045, 1.75, (0.98 * math.cos(t), 0.98 * math.sin(t), 0), sd, (0.12 * math.sin(t) * -1, 0.12 * math.cos(t), 0), 0.01, b, 10)
    torus('rm', 1.09, 0.07, (0, 0, 0.95), sd, (0, 0, 0), b); torus('r2', 0.88, 0.06, (0, 0, -0.9), sd, (0, 0, 0), b)
    for q in (-1, 1):
        torus('hd%d' % q, 0.22, 0.05, (q * 1.15, 0, 0.45), sd, (PI / 2, 0, 0), b)
    ld = link('lid', None); ld.rotation_mode = 'XYZ'; o = ball('lb', 1.16, (0, 0, 0), st, ld); o.scale = (1, 1, 0.26); torus('lr', 1.15, 0.06, (0, 0, 0), sd, (0, 0, 0), ld); torus('lh', 0.24, 0.06, (0, 0, 0.36), sd, parent=ld); L0 = at(960, cy, 1.2) + Vector((0, 0, 1.05))
    for k in range(12):
        a_ = 1 if k % 2 else -1; key(b, 6 + k * 2, rotation_euler=(0, D(1.5 + k * 0.35) * a_, 0)); key(ld, 6 + k * 2, location=L0 + Vector((0, 0, 0.06 + 0.02 * k if k % 2 else 0)), rotation_euler=(0, D(3 + k * 0.6) * a_, 0))
    key(b, 32, rotation_euler=(0, 0, 0), scale=(1.1, 1.1, 0.85)); key(b, 36, scale=(0.94, 0.94, 1.1)); key(b, 42, scale=(1, 1, 1)); ease_all(b); rx, ry = (1500, 985) if not BOX else (1610, 1290); key(ld, 33, location=L0, rotation_euler=(0, 0, 0)); key(ld, 43, location=at(1400, -260, -1.5), rotation_euler=(2, 5, 0)); key(ld, 60, location=at(rx, ry, -0.2), rotation_euler=(D(58), 2 * PI + D(14), 0)); ease_all(ld)
    junk = []; pp, bn, fs = mat('pp', '#FFF8EA', 0.95), mat('bna', '#FFD93D', 0.5), mat('fsh', '#E9EEF5', 0.5)
    for i in range(20):
        if i % 3 == 0:
            o = rock('jk%d' % i, random.uniform(0.2, 0.34), pp, None, i, 0.3)
        elif i % 3 == 1:   # a fish skeleton
            o = link('jk%d' % i, None); cyl('fb%d' % i, 0.04, 0.9, (0, 0, 0), fs, (0, PI / 2, 0), 0.01, o); slab('fh%d' % i, [(0.45, 0.24), (0.85, 0), (0.45, -0.24)], 0.14, fs, o); slab('ft%d' % i, [(-0.35, 0), (-0.7, 0.25), (-0.7, -0.25)], 0.1, fs, o); [cyl('fr%d%d' % (i, k), 0.03, 0.42 - k * 0.08, (0.25 - k * 0.2, 0, 0), fs, (0, 0, 0), 0.01, o) for k in range(3)]
        else:   # a banana skin
            o = link('jk%d' % i, None); [slab('bp%d%d' % (i, k), [(0, 0.3), (0.12, 0.2), (0.3, -0.25), (0.2, -0.45), (0.02, 0.05)], 0.08, bn, o).__setattr__('rotation_euler', (0, 0, k * 2 * PI / 3)) for k in range(3)]; ball('bs%d' % i, 0.07, (0, 0, 0.34), mat('bsm%d' % i, '#6B4A1E', 0.7), o)
        fly(o, 33 + i // 3, at(960, cy - 230, 1.2), Vector((random.uniform(-5.5, 5.5), random.uniform(-2.5, 0.5), random.uniform(6, 11))), 50, 8.5, 0, 1.4, i)
    if BOX:
        for i, (x, y, r) in enumerate(((260, 1290, 20), (470, 1330, -30), (1330, 1340, 12))):
            o = bpy.data.objects['jk%d' % (i * 3 + 1 if i != 1 else 0)]; o.animation_data_clear(); o.location = at(x, y, -0.6); o.rotation_euler = (0, D(r), 0); o.scale = (1.3,) * 3
    grn = shine('gn', '#B6E84A', 0.5, 0, 0.1); gd = shine('gd', '#FFC62E', 0.16, 0.75, 0.22); cr = shine('cr', '#FFF8EA', 0.4, 0, 0.1)
    shoot(name_row('r', 'RUBBISH', 960, 480 if not BOX else 620, 1240 if not BOX else 1700, 1.4, grn, tilt=9), 35, 960, cy - 240, 1.4, 15, 0.6)
    slam_in(name_row('e', 'REAL', 860 if not BOX else 960, 190 if not BOX else 10, 700 if not BOX else 1150, 1.4, gd, tilt=0), 4, 1.4, 2); slam_in(name_row('o', 'OR', 1370 if not BOX else 960, 220 if not BOX else 325, 170 if not BOX else 260, 1.4, cr), 14, 1.4, 2)
    for i, (x, y) in enumerate(((560, 110), (1010, 150), (760, 260)) if not BOX else ((420, -110), (1240, -70), (900, 150))):
        s = slab('gl%d' % i, star_pts(0.55, 4, 0.12), 0.01, flat_mat('glm%d' % i, '#FFFFFF', 1.5), None, at(x, y, 0.4), 0); k = 60 + i * 8; key(s, k, scale=(0.001,) * 3); key(s, k + 5, scale=(1, 1, 1), rotation_euler=(0, 0.4, 0)); key(s, k + 12, scale=(0.001 if not BOX else 0.8,) * 3, rotation_euler=(0, 1, 0)); ease_all(s); no_light(s)
    boom(n, 960, 400, 0.5, 38, 60, (5, 10), (40, 50))

