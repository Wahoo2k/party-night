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


def face_of(g):
    """The front of a letter (its other child is the dark edge)."""
    return next(c for c in g.children if not c.data.materials[0].name.endswith('edge'))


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



# ---- Batch 2: the card, quick and kids' games (19 Dec) ---------------------------------------------------------------

def t_blackjack():
    """The name is dealt from the deck, one card a letter, and chips crash down around it."""
    z = room('#1FA463', '#23B56E', '#0E6B43', 900 if not BOX else 1190, cy=430); n = 0; red, blk = shine('pr', '#E5322D', 0.35, 0, 0.1), mat('pb', '#17152B', 0.4)
    rows = (('BLACKJACK', 390, 1560, 1.4),) if not BOX else (('BLACK', 190, 1560, 2), ('JACK', 700, 1400, 1.2)); k = 0
    for text, y, w_, d in rows:
        st = w_ / len(text); s = px_size(st * (1.42 if not BOX else 1.02), d) / 0.86
        for i, ch in enumerate(text):
            u = i - (len(text) - 1) / 2; x = 960 + u * st; cy = y + abs(u) ** 2 * (6 if not BOX else 12); g = card('c%d' % k, None, 0.86 * s, 1.24 * s, '#E5322D'); g.rotation_mode = 'XYZ'; m = red if k % 2 else blk; t = word('l%d' % k, ch, 0.74 * s, (0, -0.05, 0.04 * s), m, 0.03); t.parent = g
            for q in (-1, 1):
                slab('p%d%d' % (k, q), heart_pts(0.085 * s) if k % 2 else dia_pts(0.1 * s), 0.02, m, g, (q * 0.32 * s, -0.04, q * -0.47 * s), 0)
            f = 4 + k * 4; tl = D(u * (2.6 if not BOX else 4)); dd = d - i * 0.05
            key(g, f - 1, location=at(2150, -260, 0), rotation_euler=(0, D(140), PI)); key(g, f + 8, location=at(x, cy - 60, dd - 0.9), rotation_euler=(0, tl * 2, PI)); key(g, f + 15, location=at(x, cy, dd), rotation_euler=(0, tl, 0)); hop(g, 56 + k * 2, at(x, cy, dd), 0.22, 1, 10); ease_all(g); k += 1
    cols = [shine('ch%d' % i, c, 0.35, 0, 0.1) for i, c in enumerate(('#E2463C', '#2E7BD6', '#8A4BE0', '#FFC83D'))]; wh = mat('chw', '#FFF4E0', 0.5); j = 0; by = 950 if not BOX else 1235
    for s_, (x, c) in enumerate(((300, 7), (530, 5), (760, 8), (1160, 6), (1390, 9), (1620, 5)) if not BOX else ((270, 8), (1650, 9), (540, 5), (1380, 6), (960, 3))):
        for i in range(c):
            y = by - i * 27; g = link('chp%d' % j, None); g.rotation_mode = 'XYZ'; cyl('cc%d' % j, 0.46, 0.14, (0, 0, 0), cols[(s_ + i // 4) % 4], (0, 0, 0), 0.03, g)
            for e in range(8):
                rbox('cn%d%d' % (j, e), (0.1, 0.12, 0.1), (0.42 * math.cos(e * PI / 4 + i), 0.42 * math.sin(e * PI / 4 + i), 0), wh, 0.015, g, sub=False)
            f = 36 + s_ * 3 + i * 3; key(g, f, location=at(x, -520, 0.2), rotation_euler=(0.5, 0.4, i)); key(g, f + 8, location=at(x + (i % 3 - 1) * 6, y, 0.2), rotation_euler=(0, 0, i)); ease_all(g, 'LINEAR'); j += 1
        n = boom(n, x, by - c * 27, 0, 46 + s_ * 3, 8, (2, 5), (25, 35))
    boom(n, 960, 400, 0.4, 56, 50, (4, 9), (34, 50))


def t_rps():
    """Rock, paper and scissors charge in and smash together; the name bursts out of the dust."""
    z = room('#27B7E8', '#3CC4F0', '#F2A33C', 930 if not BOX else 1230, cy=470); n = 0; cr = shine('cr', '#FFF8EA', 0.4, 0, 0.12); hx, hy = (960, 560) if not BOX else (960, 560)
    ro = link('ro', None); rock('rk', 1.0, mat('rkm', '#8C93A3', 0.9), ro, 4); dk = mat('dk', '#17152B', 0.4)
    for q in (-1, 1):
        ball('re%d' % q, 0.16, (q * 0.3, -0.86, 0.2), cr, ro); ball('rp%d' % q, 0.08, (q * 0.27, -1.0, 0.2), dk, ro); o = rbox('rb%d' % q, (0.42, 0.14, 0.1), (0, 0, 0), dk, 0.03, ro, sub=False); o.location = (q * 0.3, -0.95, 0.44); o.rotation_euler = (0, D(-q * 22), 0)
    sc, bl = scissors('sc', shine('steel', '#DCE6F2', 0.2, 0.6, 0.1), shine('hd', '#FF4B45', 0.3, 0, 0.1)); pa = link('pa', None); rbox('sheet', (1.5, 0.05, 1.9), (0, 0, 0), cr, 0.04, pa, sub=False); ln = mat('pl', '#6FA3EE', 0.6)
    for i in range(6):
        rbox('ln%d' % i, (1.15, 0.02, 0.05), (0, -0.04, 0.62 - i * 0.24), ln, 0.005, pa, sub=False)
    ends = ((ro, (-300, 800), (300, 850), -14, 1.0), (pa, (960, -700), (960, 795), 5, 0.95), (sc, (2220, 800), (1610, 740), 24, 1.0)) if not BOX else ((ro, (-300, 800), (330, 1150), -14, 1.15), (pa, (960, -900), (960, 1060), 5, 1.05), (sc, (2220, 800), (1590, 1010), 24, 1.15))
    for i, (o, a0, a1, tl, s) in enumerate(ends):
        o.rotation_mode = 'XYZ'; q = (-1, 0, 1)[i]; key(o, 2, location=at(*a0, 0.2), rotation_euler=(0, D(-q * 500), 0), scale=(s,) * 3); key(o, 20, location=at(hx + q * 190, hy - (150 if q == 0 else -60), 0.2), rotation_euler=(0, D(q * 8), 0)); key(o, 23, location=at(hx + q * 170, hy - (130 if q == 0 else -60), 0.2), scale=(s * 1.15,) * 3)
        p1 = at(*a1, 0.0); key(o, 34, location=at((hx + a1[0]) / 2 + q * 60, 260, -0.6), rotation_euler=(0, D(q * 200), 0)); key(o, 46, location=p1, rotation_euler=(0, D(360 * q + tl), 0), scale=(s * 1.06, s, s * 0.92)); key(o, 50, scale=(s,) * 3); hop(o, 56 + i * 5, p1, 0.35, 2, 10); ease_all(o)
    for q, p in zip((-1, 1), bl):
        p.rotation_mode = 'XYZ'; [key(p, f, rotation_euler=(0, D(q * (26 if i % 2 else 5)), 0)) for i, f in enumerate(range(0, 92, 6))]; ease_all(p)
    flash('fl', at(hx, hy, -0.6), '#FFF3C4', px_size(1200, -0.6), 22, 14, 1.8)
    if BOX:
        slam_in(name_row('r', 'ROCK', 960, -40, 1000, 2, shine('st', '#B9C0CE', 0.6, 0, 0.1)), 30, 2, 2); slam_in(name_row('p', 'PAPER', 960, 290, 1200, 2, cr), 36, 2, 2); shoot(name_row('s', 'SHOWDOWN', 960, 640, 1720, 1.6, shine('rd', '#FF3D3D', 0.3, 0, 0.14), tilt=7), 24, hx, hy, 1.6, 15)
    else:
        slam_in(name_row('r', 'ROCK', 610, 170, 560, 2, shine('st', '#B9C0CE', 0.6, 0, 0.1)), 32, 2, 2); slam_in(name_row('p', 'PAPER', 1290, 170, 660, 2, cr), 38, 2, 2); shoot(name_row('s', 'SHOWDOWN', 960, 470, 1500, 1.6, shine('rd', '#FF3D3D', 0.3, 0, 0.14), tilt=7), 24, hx, hy, 1.6, 15)
    boom(n, hx, hy, 0, 22, 80, (5, 11), (40, 55))


def t_clock():
    """A giant stopwatch is the O of CLOCK: its hand races round, slows, and stops dead on time."""
    z = room('#6A4BFF', '#7B5EFF', '#2B1D78', 930 if not BOX else 1240, cy=600 if not BOX else 740); n = 0; gd, cr, dk, rd = shine('gd', '#FFC83D', 0.28, 0, 0.14), shine('cr', '#FFF8EA', 0.4, 0, 0.14), mat('dk', '#14123A', 0.4), shine('rd', '#FF4B45', 0.3, 0, 0.15)
    cy, sz = (640, 1500) if not BOX else (740, 1660); row = name_row('c', 'CLOCK', 960, cy, sz, 1.6, gd, tilt=4); og, ox, oy, _ = row.pop(2); h = px_size(sz / 5.0, 1.6) / 2 * 1.22; R = h
    for c in list(og.children):
        bpy.data.objects.remove(c)
    for i, (g, x, y, t) in enumerate(row):   # the watch is wider than the O, so the others step aside
        p = -1 if i < 2 else 1; row[i] = (g, x + p * (46 if not BOX else 34), y, t)
    g = grp('w', ox, oy, 1.2); g.rotation_mode = 'XYZ'; cyl('rim', R * 1.16, 0.5, (0, 0.1, 0), rd, bevel=0.1, parent=g); cyl('face', R, 0.1, (0, -0.2, 0), cr, bevel=0.02, parent=g); cyl('st', R * 0.16, R * 0.4, (0, 0.1, R * 1.28), dk, (0, 0, 0), 0.03, g); cyl('bt', R * 0.3, R * 0.24, (0, 0.1, R * 1.52), gd, (0, 0, 0), 0.05, g)
    for i in range(12):
        b = link('tk%d' % i, None); b.parent = g; b.rotation_euler = (0, i * PI / 6, 0); rbox('tb%d' % i, (R * (0.06 if i % 3 else 0.1), 0.05, R * (0.13 if i % 3 else 0.22)), (0, -0.28, R * 0.82), dk, 0.01, b, sub=False)
    hd = link('hd', None); hd.parent = g; hd.rotation_mode = 'XYZ'; rbox('hb', (R * 0.1, 0.07, R * 0.95), (0, -0.36, R * 0.32), rd, 0.03, hd, sub=False); ball('hc', R * 0.14, (0, -0.38, 0), dk, g)
    for f, t in ((0, -1800), (20, -900), (34, -380), (44, -110), (52, -14), (55, 6), (58, 0)):
        key(hd, f, rotation_euler=(0, D(t), 0))
    ease_all(hd, 'LINEAR'); key(g, 0, location=at(960, 540, -6), scale=(1.25,) * 3); key(g, 26, location=at(960, 540, -5.6)); key(g, 38, location=at(ox, oy, 1.2), scale=(1, 1, 1)); key(g, 58, scale=(1, 1, 1)); key(g, 61, scale=(1.2,) * 3); key(g, 67, scale=(1, 1, 1))
    for i in range(7):
        key(g, 60 + i * 2, rotation_euler=(0, D((7 - i) * (1 if i % 2 else -1)), 0))
    key(g, 76, rotation_euler=(0, 0, 0)); ease_all(g); slam_in(row, 34, 1.6, 2); slam_in(name_row('i', 'INNER', 960, 190 if not BOX else 190, 680 if not BOX else 1240, 1.8, cr), 44, 1.8, 2)
    for i in range(0 if BOX else 3):
        o = torus('wv%d' % i, R * 1.2, 0.05, at(ox, oy, 2.6), flat_mat('wm%d' % i, ('#FFC83D', '#FFF8EA', '#2ED3B7')[i], 1.1)); no_light(o); key(o, 57 + i * 4, scale=(0.001,) * 3); key(o, 58 + i * 4, scale=(0.9,) * 3); key(o, 82 + i * 4, scale=(6, 6, 6)); ease_all(o, 'LINEAR')
    boom(n, ox, oy, 0.4, 58, 60, (4, 10), (34, 50))


def t_freeze():
    """DANCE bops under the mirror ball with a penguin on the floor; the music stops and FREEZE comes down in ice."""
    cols = ('#FF5A4E', '#FFC83D', '#2ED3B7', '#4FB8FF', '#FF6FB5'); z = room('#FF4FA0', '#FF68B0', '#4A1F7A', 900 if not BOX else 1200, cy=100); n = 0; F = 54
    b = grp('mb', 960, 60 if not BOX else -260, 3); bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=1.0); o = bpy.context.object; o.parent = b; o.data.materials.append(shine('mi', '#DDE6FF', 0.1, 0.9, 0.15)); o.data.materials.append(shine('mg', '#FFFFFF', 0.2, 0.2, 1.0)); rn = random.Random(5)
    for p in o.data.polygons:
        p.material_index = 1 if rn.random() < 0.2 else 0
    cyl('wi', 0.03, 8, (0, 0, 4.8), mat('wr', '#EEEEFF'), (0, 0, 0), 0, b); b.rotation_mode = 'XYZ'; key(b, 0, rotation_euler=(0, 0, 0)); key(b, F, rotation_euler=(0, 0, 4)); ease_all(b, 'LINEAR')
    ice, ic2 = shine('ice', '#AEE6FF', 0.1, 0.1, 0.4), shine('ic2', '#E3F7FF', 0.1, 0.1, 0.5); dy, dw = (640, 1120) if not BOX else (690, 1600); row = name_row('d', 'DANCE', 960, dy, dw, 1.6, shine('y', '#FFC83D', 0.3, 0, 0.14)); beat = range(4, F - 5, 9)
    for i, (g, x, y, t) in enumerate(row):
        c = face_of(g); c.data.materials.clear(); c.data.materials.append(shine('dc%d' % i, cols[i], 0.3, 0, 0.14))
        for j, f in enumerate(beat):
            q = 1 if (i + j) % 2 else -1; key(g, f, location=at(x, y, 1.6), rotation_euler=(0, t, 0), scale=(1.1, 1, 0.86)); key(g, f + 4, location=at(x, y - 95, 1.6), rotation_euler=(0, D(16 * q), 0), scale=(0.94, 1, 1.1))
        q = 1 if i % 2 else -1; key(g, F, location=at(x, y - (45 if i % 2 else 0), 1.6), rotation_euler=(0, D(11 * q), 0), scale=(1, 1, 1)); ease_all(g)
    for k, (x, s, sc) in enumerate(((250, 0.95, '#FF4B45'), (1670, 0.95, '#2ED3B7')) if not BOX else ((300, 0.95, '#FF4B45'), (1620, 0.95, '#2ED3B7'))):
        p = penguin('pg%d' % k, sc); p.rotation_mode = 'XYZ'; y = 830 if not BOX else 1130
        for j, f in enumerate(beat):
            q = 1 if (j + k) % 2 else -1; key(p, f, location=at(x, y, 0.4), rotation_euler=(0, D(14 * q), 0), scale=(s * 1.06, s, s * 0.92)); key(p, f + 4, location=at(x + 20 * q, y - 70, 0.4), rotation_euler=(0, D(-10 * q), D(40 * q)), scale=(s,) * 3)
        key(p, F, location=at(x, y, 0.4), rotation_euler=(0, D(17 if k else -17), D(-15 if k else 15)), scale=(s,) * 3); ease_all(p)
    for i in range(24):   # spots of light sweep, then stop
        s = ball('sp%d' % i, 1, (0, 0, 0), flat_mat('spm%d' % (i % 5), cols[i % 5], 1.0) if i < 5 else bpy.data.materials['spm%d' % (i % 5)]); no_light(s); r = random.uniform(0.18, 0.4); x0, y0, ph = random.uniform(0, 1920), random.uniform(-380 if BOX else 0, 820), random.uniform(0, 6)
        for f in range(0, F + 1, 6):
            key(s, f, location=at(x0 + 170 * math.sin(f * 0.1 + ph), y0 + 80 * math.cos(f * 0.13 + ph), 8.4), scale=(r, 0.02, r))
        ease_all(s)
    fr = name_row('f', 'FREEZE', 960, 300 if not BOX else 200, 1340 if not BOX else 1680, 1.2, ice, edge='#1C4FA8', tilt=2)
    for i, (g, x, y, t) in enumerate(fr):
        k = F + i % 3; key(g, k - 7, location=at(x, y - 1200, 1.2), rotation_euler=(0, t, 0)); key(g, k, location=at(x, y, 1.2)); key(g, k + 2, scale=(1.12, 1, 0.9)); key(g, k + 6, scale=(1, 1, 1)); ease_all(g, 'LINEAR')
        bpy.context.view_layer.update(); c = face_of(g); wd, ht = c.dimensions.x, c.dimensions.y
        for j in range(5):   # icicles under each letter, snow on top
            L = random.uniform(0.2, 0.55); e = link('ie%d%d' % (i, j), None); e.parent = g; e.location = ((j - 2) * wd * 0.19, -0.1, -ht * 0.42); cone('ib%d%d' % (i, j), 0.075, L, (0, 0, -L / 2), ic2, (PI, 0, 0), e, verts=7, smooth=False); key(e, k, scale=(1, 1, 0.01)); key(e, k + 10 + j, scale=(1, 1, 1)); ease_all(e)
    for i in range(26):
        x = i * 78 - 10; L = random.uniform(0.5, 1.5); e = link('cx%d' % i, None); e.location = at(x, (1030 if not BOX else 1400), -0.6); e.rotation_euler = (0, D(random.uniform(-26, 26)), 0); cone('cb%d' % i, 0.2, L, (0, 0, L / 2), ice if i % 2 else ic2, (0, 0, 0), e, verts=6, smooth=False); f = F + random.randint(0, 6); key(e, f - 1, scale=(0.001,) * 3); key(e, f + 7, scale=(1, 1, 1.15)); key(e, f + 11, scale=(1, 1, 1)); ease_all(e)
    flash('cold', at(960, 400, -0.5), '#D8F2FF', px_size(1500, -0.5), F, 12, 0.45)
    for i in range(50):
        s = slab('sn%d' % i, star_pts(0.12, 6, 0.3), 0.02, ic2, None, (0, 0, 0), 0); fly(s, F + i % 10, at(random.uniform(20, 1900), random.uniform(-400 if BOX else -60, 500), 0.4), Vector((random.uniform(-1, 1), -0.5, random.uniform(-2.5, 1))), 60, 0.8, 0.3, 0.8, i)


def t_hunt():
    """The letters land plain white; a toy of every colour zooms in and paints each one."""
    cols = ['#FF4B45', '#FF8A3C', '#FFC83D', '#4CC46B', '#2E9BE8', '#8A5BFF', '#FF5FB0', '#FF4B45', '#2ED3B7', '#FFC83D']; z = room('#7FE0F7', '#9BEAFB', '#FFCB45', 930 if not BOX else 1110, cy=500); n = 0; wh = mat('wh', '#FFFFFF', 0.6)
    r = name_row('a', 'COLOR', 960, 280 if not BOX else 90, 1180 if not BOX else 1600, 1.8, wh) + name_row('b', 'FETCH', 960, 640 if not BOX else 530, 1180 if not BOX else 1600, 1.4, wh); slam_in(r, 2, 1.6, 1.4, 1200); fy = 930 if not BOX else 1110
    for i, (g, x, y, t) in enumerate(r):
        f = 26 + (i * 7) % 10 * 3; key(g, 0, location=at(x, y - 1200, 1.6)); w = face_of(g); c = w.copy(); c.data = w.data.copy(); c.data.materials.clear(); m = shine('m%d' % i, cols[i], 0.3, 0, 0.14); c.data.materials.append(m); bpy.context.scene.collection.objects.link(c); c.parent = g
        key(w, f - 1, scale=(1, 1, 1)); key(w, f, scale=(0.001,) * 3); ease_all(w, 'CONSTANT'); key(c, f - 1, scale=(0.001,) * 3); key(c, f, scale=(1, 1, 1)); ease_all(c, 'CONSTANT')
        key(g, f, scale=(1, 1, 1)); key(g, f + 3, scale=(1.25, 1, 1.25)); key(g, f + 9, scale=(1, 1, 1)); ease_all(g)
        o = link('ty%d' % i, None); o.rotation_mode = 'XYZ'; k = i % 5
        if k == 0:
            ball('o%d' % i, 0.5, (0, 0, 0), m, o); torus('os%d' % i, 0.49, 0.05, (0, 0, 0), wh, (0.4, 0.3, 0), o)
        elif k == 1:
            rbox('o%d' % i, (0.8, 0.8, 0.8), (0, 0, 0), m, 0.12, o, sub=False); slab('os%d' % i, star_pts(0.28, 5, 0.5), 0.04, wh, o, (0, -0.42, 0), 0)
        elif k == 2:
            slab('o%d' % i, star_pts(0.6, 5, 0.55), 0.35, m, o, bevel=0.07)
        elif k == 3:
            torus('o%d' % i, 0.36, 0.17, (0, 0, 0), m, (PI / 2, 0, 0), o)
        else:
            q_ = duck('o%d' % i, 0.62); q_.parent = o; [c_.data.materials.__setitem__(0, m) for c_ in q_.children if c_.name.endswith(('bd', 'hd', 'w1', 'w-1')) or c_.name == 'o%dt' % i]
        s = 1 if x < 960 else -1; ex = 110 + i * 189; ey = fy + (i % 2) * 45 - 10; e = at(ex, ey, 0.1 if i % 2 else 0.6); key(o, f - 14, location=at(960 - s * 1300, 900, -1), rotation_euler=(0, -6 * s, 0)); key(o, f, location=at(x, y, 0.6), rotation_euler=(0, 0, 0), scale=(1, 1, 1)); key(o, f + 2, scale=(1.3, 1, 0.8)); key(o, f + 8, location=at((x + ex) / 2, min(y, ey) - 190, -0.8), rotation_euler=(0, 3 * s, 0), scale=(1, 1, 1)); key(o, f + 18, location=e, rotation_euler=(0, 2 * PI * s, 0)); hop(o, f + 18, e, 0.4, 2, 9); ease_all(o)
        for j in range(7):
            p = ball('sp%d%d' % (i, j), random.uniform(0.07, 0.16), (0, 0, 0), m); an = random.uniform(0, 2 * PI); sp = random.uniform(3, 7); fly(p, f, at(x, y, 0.6), Vector((math.cos(an) * sp, -1, math.sin(an) * sp)), 30, 6, 0, 1.5, j)
    boom(n, 960, 450, 0.4, 62, 60, (5, 10), (30, 45))


def t_copycat():
    """Pads light up in order, the parrot flaps in and lands on the name, and the letters repeat the pattern."""
    cols = ('#FF4B45', '#FFC83D', '#2ED3B7', '#8A5BFF', '#FF5FB0', '#2E9BE8', '#FF8A3C'); z = room('#2EC27E', '#3DCF8C', '#12664A', 900 if not BOX else 1130, cy=350); n = 0; cr = shine('cr', '#FFF8EA', 0.4, 0, 0.14)
    for i in range(22):   # big jungle leaves round the edge
        t = i * 2 * PI / 22; o = slab('lf%d' % i, [(0, 0), (0.6, 0.8), (0.62, 1.7), (0.3, 2.6), (0, 3.2), (-0.3, 2.6), (-0.62, 1.7), (-0.6, 0.8)], 0.05, mat('lm%d' % (i % 3), ('#0F8A55', '#19A566', '#0B7347')[i % 3], 0.6) if i < 3 else bpy.data.materials['lm%d' % (i % 3)], None, at(960 + math.cos(t) * 1180, (540 - math.sin(t) * (760 if not BOX else 1180)), 4.4 + (i % 2) * 0.5), 0.02); o.rotation_mode = 'XYZ'; b_ = -PI / 2 - t + 0.25 * math.sin(i * 3); key(o, 0, rotation_euler=(0, b_, 0)); key(o, 45, rotation_euler=(0.1, b_ + 0.07, 0)); key(o, 89, rotation_euler=(0, b_, 0)); ease_all(o)
    r1 = name_row('a', 'PATTERN', 960, 345 if not BOX else 190, 960 if not BOX else 1580, 1.8, cr); r2 = name_row('b', 'PARROT', 960, 605 if not BOX else 620, 1060 if not BOX else 1640, 1.4, cr, tilt=7); slam_in(r1, 22, 1.8, 2); slam_in(r2, 32, 1.4, 2)
    for i, (g, x, y, t) in enumerate(r1 + r2):
        c = face_of(g); c.data.materials.clear(); c.data.materials.append(shine('lt%d' % i, cols[i % 7] if i > 6 else '#FFF8EA', 0.3, 0, 0.16))
    sh = (star_pts(0.4, 5, 0.6), heart_pts(0.42), dia_pts(0.46), star_pts(0.4, 8, 0.8), [(-0.34, -0.3), (0.34, -0.3), (0, 0.38)]); py = 850 if not BOX else 1040; seq = (0, 3, 1, 4, 2)
    for i in range(5):
        x = 960 + (i - 2) * (300 if not BOX else 340); p = grp('pd%d' % i, x, py, 0.4); cyl('pb%d' % i, 0.6 if not BOX else 0.78, 0.3, (0, 0.1, 0), mat('pm%d' % i, '#1B2757', 0.5), bevel=0.07, parent=p); s = slab('ps%d' % i, [(u * 1.2, v * 1.2) for u, v in sh[i]], 0.24, shine('pc%d' % i, cols[i], 0.3, 0, 0.4), p, (0, -0.14, 0), 0.05)
        show(p, 0 + i * 2)
        for f in (12 + seq.index(i) * 5, 60 + seq.index(i) * 5):
            flash('pf%d%d' % (i, f), at(x, py, -0.2), cols[i], px_size(260, -0.2), f, 10, 1.7); key(p, f, scale=(1, 1, 1)); key(p, f + 3, scale=(1.3,) * 3); key(p, f + 8, scale=(1, 1, 1))
        ease_all(p)
    g, ws = parrot('pr'); g.rotation_mode = 'XYZ'; s = 1.0 if not BOX else 1.25; L = r1[5]; ly = L[2] - (165 if not BOX else 268); lx = L[1] - 30
    key(g, 18, location=at(-320, 560, -0.6), rotation_euler=(0, D(-20), 0), scale=(s,) * 3); key(g, 34, location=at(760, 40 if not BOX else -150, -1.2), rotation_euler=(0, D(10), 0)); key(g, 46, location=at(lx, ly, 1.5), rotation_euler=(0, D(-16), 0)); key(g, 49, scale=(s * 1.1, s, s * 0.85)); key(g, 54, scale=(s,) * 3); [key(g, f, rotation_euler=(0, D(-16 if j % 2 else -2), 0)) for j, f in enumerate(range(58, 90, 6))]; ease_all(g)
    for q, w in ws:
        w.rotation_mode = 'XYZ'; [key(w, f, rotation_euler=(D(q * (-10 if j % 2 else -105)), 0, 0)) for j, f in enumerate(range(16, 47, 4))]; key(w, 52, rotation_euler=(D(q * -62), D(-40), 0)); ease_all(w)
    boom(n, lx, ly, 0.4, 48, 50, (4, 8), (36, 50))


def t_memory():
    """Cards flip over in pairs: two animals match and jump for joy beside the name."""
    z = room('#FFB02E', '#FFBE4A', '#E8622C', 930 if not BOX else 1130, cy=480); n = 0; cr, rd = shine('cr', '#FFF8EA', 0.4, 0, 0.14), shine('rd', '#E5327A', 0.3, 0, 0.14); rows = (('MATCH', 290, 1.6, cr), ('MATES', 600, 1.4, rd)) if not BOX else (('MATCH', 120, 1.6, cr), ('MATES', 500, 1.4, rd))
    for i, (t, y, d, m) in enumerate(rows):
        slam_in(name_row('n%d' % i, t, 960, y, 1060 if not BOX else 1580, d, m, tilt=6), 30 + i * 10, d, 2)
    spots = ((215, 300, 'cat', 6, 0), (1705, 300, 'cat', 14, 0), (215, 800, 'panda', 28, 1), (1705, 800, 'panda', 36, 1), (760, 905, 'frog', 48, 2), (1160, 905, 'frog', 54, 2)) if not BOX else ((330, 1010, 'cat', 6, 0), (750, 1010, 'cat', 14, 0), (1170, 1010, 'panda', 28, 1), (1590, 1010, 'panda', 36, 1))
    for j, (x, y, kd, f, c) in enumerate(spots):
        sm = y > 850 and not BOX; s = 1.5 if not sm else 1.05; d = 1.0 if not sm else 0.2; g = card('c%d' % j, None, 0.95 * s, 1.2 * s, ('#2E9BE8', '#8A5BFF', '#2EB872')[c]); g.rotation_mode = 'XYZ'; tl = D((-5, 5, 4, -4, -6, 6)[j]); key(g, 0, location=at(x, y, d), rotation_euler=(0, tl, PI)); key(g, f, rotation_euler=(0, tl, PI)); key(g, f + 5, location=at(x, y - 50, d - 1)); key(g, f + 10, location=at(x, y, d), rotation_euler=(0, tl, D(-14))); key(g, f + 14, rotation_euler=(0, tl, 0)); ease_all(g)
        h = critter('a%d' % j, kd, 0.36 * s); h.rotation_mode = 'XYZ'; t = f + 9; key(h, t - 1, location=at(x, y, d - 0.3), scale=(0.001,) * 3); key(h, t + 6, location=at(x, y - 30, d - 0.9), scale=(1.3,) * 3); key(h, t + 11, location=at(x, y, d - 0.5), scale=(1.1,) * 3)
        m = (25, 47, 65)[c]; e = at(x, y, d - 0.5); hop(h, m, e, 0.55, 2, 9); [key(h, m + i_ * 5, rotation_euler=(0, D(12 * (1 if i_ % 2 else -1)), 0)) for i_ in range(5)]; key(h, m + 25, rotation_euler=(0, 0, 0)); ease_all(h); n = boom(n, x, y, 0, m, 14, (3, 6), (26, 36))
        ht = slab('h%d' % j, heart_pts(0.25), 0.12, shine('hm%d' % j, '#FF3D7F', 0.3, 0, 0.3), None, at(x + 125, y - 165, d - 1.1), 0.03); show(ht, m)
    boom(n, 960, 420, 0.3, 58, 60, (5, 10), (32, 46))


# ---- Batch 3: Game Night (19 Dec) ------------------------------------------------------------------------------------

def pencil_(nm, s=1.0, col='#FFC83D'):
    """A fat pencil standing on its point (the point at the empty)."""
    g = link(nm, None); cone(nm + 'w', 0.2 * s, 0.42 * s, (0, 0, 0.21 * s), mat(nm + 'wm', '#F0CFA0', 0.7), (PI, 0, 0), g); cone(nm + 'l', 0.07 * s, 0.15 * s, (0, 0, 0.07 * s), mat(nm + 'lm', '#2A2540', 0.4), (PI, 0, 0), g)
    cyl(nm + 'b', 0.2 * s, 1.9 * s, (0, 0, 1.37 * s), shine(nm + 'bm', col, 0.35, 0, 0.12), (0, 0, 0), 0.02, g, 6); cyl(nm + 'f', 0.21 * s, 0.2 * s, (0, 0, 2.4 * s), shine(nm + 'fm', '#C9D3E0', 0.25, 0.7), (0, 0, 0), 0.02, g); cyl(nm + 'e', 0.2 * s, 0.28 * s, (0, 0, 2.62 * s), mat(nm + 'em', '#FF7FA8', 0.7), (0, 0, 0), 0.08, g)
    return g


def t_bluff():
    """A sheet of 'true facts' hangs there looking honest, until a giant rubber stamp slams NICE TRY across it."""
    room('#FF5A4E', '#FF6E5E', '#7A1F3D', 960 if not BOX else 1290, cy=520); cr, rd, dk = mat('cr', '#FFF8EA', 0.7), shine('rd', '#E01F3D', 0.5, 0, 0.18), mat('dk', '#5B6076', 0.8); F = 36
    cx, cy = (960, 520) if not BOX else (960, 520); pa = grp('pa', cx, cy, 3.6); pw, ph = (px_size(1500, 3.6), px_size(860, 3.6)) if not BOX else (px_size(1560, 3.6), px_size(1500, 3.6)); pa.rotation_mode = 'XYZ'; rbox('sh', (pw, 0.08, ph), (0, 0, 0), cr, 0.05, pa, sub=False)
    rows = 6 if not BOX else 10
    for i in range(rows):
        w = pw * (0.8, 0.72, 0.84, 0.6, 0.78, 0.5)[i % 6]; rbox('ln%d' % i, (w, 0.03, 0.15), (-pw * 0.43 + w / 2, -0.06, ph * 0.5 - 0.55 - i * (ph - 0.9) / (rows - 0.6)), dk, 0.06, pa, sub=False)
    key(pa, 0, location=at(cx, cy - 1500, 3.6), rotation_euler=(0, 0.2, 0)); key(pa, 10, location=at(cx, cy + 30, 3.6), rotation_euler=(0, D(-2), 0)); key(pa, 15, location=at(cx, cy, 3.6), rotation_euler=(0, D(1.5), 0)); key(pa, F, rotation_euler=(0, D(1.5), 0), scale=(1, 1, 1)); key(pa, F + 2, rotation_euler=(0, D(-2), 0), scale=(1.05,) * 3); key(pa, F + 7, rotation_euler=(0, D(1), 0), scale=(1, 1, 1)); ease_all(pa)
    st = link('st', None); st.rotation_mode = 'XYZ'; sw, sh = (px_size(1440, 3), px_size(470, 3)) if not BOX else (px_size(1440, 3), px_size(1100, 3)); rbox('sb', (sw, 0.5, sh), (0, 0, 0), shine('sbm', '#8A4B23', 0.4), 0.15, st, sub=False); rbox('sr', (sw * 0.97, 0.2, sh * 0.95), (0, 0.3, 0), mat('srm', '#3A1A22', 0.8), 0.04, st, sub=False); cyl('sc', 0.42, 1.3, (0, -0.8, 0), shine('scm', '#A85F2C', 0.3), parent=st); ball('sk', 0.85, (0, -1.7, 0), shine('skm', '#FFC83D', 0.25, 0, 0.1), st).scale = (1, 0.8, 1)
    key(st, 14, location=at(2500, -700, -5), rotation_euler=(0.5, D(30), 0.4)); key(st, 27, location=at(cx, cy - 60, -3.2), rotation_euler=(0.1, D(-14), 0)); key(st, 31, location=at(cx, cy - 60, -3.8)); key(st, F, location=at(cx, cy, 3.0), rotation_euler=(0, D(-9), 0)); key(st, F + 5, location=at(cx, cy, 3.0)); key(st, F + 15, location=at(-2600, 3600, -4), rotation_euler=(0.4, D(-50), 0)); ease_all(st)
    ink = grp('ink', cx, cy, 3.35); ink.rotation_euler = (0, D(-9), 0); key(ink, F, scale=(0.001,) * 3); key(ink, F + 1, scale=(1, 1, 1)); ease_all(ink, 'CONSTANT')
    for a0, a1, z0 in ((sw * 0.94, sh * 0.9, 0),):
        for q in (-1, 1):
            rbox('fv%d' % q, (0.17, 0.1, a1), (q * a0 / 2, 0, 0), rd, 0.04, ink, sub=False); rbox('fh%d' % q, (a0, 0.1, 0.17), (0, 0, q * a1 / 2), rd, 0.04, ink, sub=False)
    for i, (t, z0) in enumerate((('NICE TRY', 0),) if not BOX else (('NICE', sh * 0.22), ('TRY', -sh * 0.22))):
        o = word('w%d' % i, t, 1, (0, -0.05, z0), rd, 0.16); bpy.context.view_layer.update(); k_ = min(sw * 0.88 / o.dimensions.x, sh * (0.62 if not BOX else 0.4) / o.dimensions.y); o.scale = (k_, k_, 1); o.parent = ink
    for i in range(34):
        b = ball('sp%d' % i, random.uniform(0.04, 0.13), (0, 0, 0), rd); an = random.uniform(0, 2 * PI); sp = random.uniform(4, 10); fly(b, F, at(cx + math.cos(an) * 560, cy - math.sin(an) * 260, 2.6), Vector((math.cos(an) * sp, -2, math.sin(an) * sp)), 34, 7, 0, 1.5, i)
    boom(0, cx, cy, 1.5, F + 8, 50, (5, 10), (34, 48))


def t_trivia():
    """A wall of question tiles; a ripple turns them over and the name is on the other side."""
    R_ = ((None,) * 10, tuple('  TRIVIA  '), tuple('  BOARD   '), (None,) * 10) if not BOX else ((None,) * 8, tuple(' TRIVIA '), tuple(' BOARD  '), (None,) * 8, (None,) * 8)
    C = ('#FF5A4E', '#FF8A3C', '#FFC83D', '#2ED3B7', '#4FB8FF', '#8A5BFF', '#FF5FB0'); room('#3A2C9E', '#4636B5', None, cy=500); cols, rows = len(R_[0]), len(R_); st = 205 if not BOX else 236; d = 1.6; s = px_size(st * 0.93, d); cr, gd, dk = mat('cr', '#FFF8EA', 0.5), shine('gd', '#FFC83D', 0.3, 0, 0.2), mat('dk', '#14123A', 0.4); x0 = 960 - (cols - 1) / 2 * st; y0 = 540 - (rows - 1) / 2 * st * 1.12
    ms = [shine('cm%d' % i, c, 0.4, 0, 0.12) for i, c in enumerate(C)]
    for r_ in range(rows):
        for c_ in range(cols):
            ch = R_[r_][c_]; ch = None if ch == ' ' else ch; x, y = x0 + c_ * st + (st / 2 if R_[r_].count(' ') % 2 and False else 0), y0 + r_ * st * 1.12
            g = link('t%d%d' % (r_, c_), None); g.rotation_mode = 'XYZ'; m = ms[(c_ + r_ * 2) % 7]; rbox('tb%d%d' % (r_, c_), (s, 0.3, s * 1.1), (0, 0, 0), m if not ch else gd, 0.12, g, sub=False)
            if ch:
                rbox('tf%d%d' % (r_, c_), (s * 1.001, 0.12, s * 1.1), (0, 0.12, 0), m, 0.05, g, sub=False); t = word('tl%d%d' % (r_, c_), ch, s * 0.92, (0, -0.2, 0), dk, 0.06); t.parent = g
            q_ = word('tq%d%d' % (r_, c_), '?', s * 0.62, (0, -0.18 if not ch else 0.2, 0), cr, 0.03); q_.parent = g; q_.rotation_euler = (PI / 2, 0, PI if ch else 0)
            f = 2 + int(c_ * 1.2 + r_ * 2); key(g, f, scale=(0.001,) * 3); key(g, f + 6, scale=(1.12,) * 3); key(g, f + 9, scale=(1, 1, 1)); P = at(x, y, d); b0 = PI if ch else 0; k = 30 + int(math.hypot(c_ - (cols - 1) / 2, (r_ - (rows - 1) / 2) * 1.5) * 3.2)
            key(g, k, location=P, rotation_euler=(0, 0, b0)); key(g, k + 5, location=at(x, y, d - (2.4 if ch else 0.8)), rotation_euler=(0, 0, b0 + PI / 2 if ch else 0)); key(g, k + 11, location=at(x, y, d - (0.9 if ch else -0.3)), rotation_euler=(0, 0, b0 + PI * 1.06 if ch else 0)); key(g, k + 15, location=at(x, y, d - (0.7 if ch else -0.3)), rotation_euler=(0, 0, b0 + PI if ch else 0))
            if ch:
                w_ = 62 + c_ * 2 + r_ * 3; key(g, w_, scale=(1, 1, 1)); key(g, w_ + 4, scale=(1.14,) * 3); key(g, w_ + 9, scale=(1, 1, 1))
            ease_all(g)
    boom(0, 960, 520, -0.6, 48, 70, (5, 11), (36, 50))


def t_sketch():
    """Two tin cans on a string: SKETCH goes in neat at one end and TELEPHONE comes out all wobbly at the other."""
    z = room('#2E9BE8', '#45AAF2', '#F7E3B5', 940 if not BOX else 1250, cy=480); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.14), shine('yl', '#FFC83D', 0.3, 0, 0.14); tin, rd = shine('tin', '#C9D6E4', 0.25, 0.75, 0.05), shine('rd', '#FF4B45', 0.35, 0, 0.1)
    cy = 830 if not BOX else 1080; xs = (230, 1690) if not BOX else (250, 1670); cu = bpy.data.curves.new('str', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.045; sp = cu.splines.new('POLY'); N = 41; sp.points.add(N - 1); so = link('str', cu); so.data.materials.append(mat('stm', '#FFF8EA', 0.9)); A, B = at(xs[0] + 130, cy, 0.8), at(xs[1] - 130, cy, 0.8)
    for f in range(0, 90, 2):   # a wobble runs down the string
        u0 = (f - 22) / 26
        for i in range(N):
            u = i / (N - 1); p = A.lerp(B, u); w = 0.55 * math.exp(-((u - u0) * 7) ** 2) * math.sin((u - u0) * 26) + 0.04 * math.sin(u * PI) * math.sin(f * 0.6); sp.points[i].co = (p.x, p.y, p.z - 0.32 * math.sin(u * PI) + w, 1); sp.points[i].keyframe_insert('co', frame=f)
    for q, x in zip((-1, 1), xs):
        g = grp('can%d' % q, x, cy, 0.8); g.rotation_mode = 'XYZ'; cyl('cb%d' % q, 0.78, 1.5, (0, 0, 0), tin, (0, PI / 2, 0), 0.04, g); cyl('cl%d' % q, 0.795, 0.9, (0, 0, 0), rd if q < 0 else shine('tl', '#2ED3B7', 0.35, 0, 0.1), (0, PI / 2, 0), 0.01, g); [torus('cr%d%d' % (q, k), 0.78, 0.05, (k * 0.72, 0, 0), tin, (0, PI / 2, 0), g) for k in (-1, 1)]; cyl('ci%d' % q, 0.68, 0.06, (q * 0.76, 0, 0), mat('cim%d' % q, '#2B2757', 0.9), (0, PI / 2, 0), 0, g)
        f = 2 if q < 0 else 6; key(g, f, location=at(x + q * 700, cy, 0.8), rotation_euler=(0, 0, D(16 * q))); key(g, f + 10, location=at(x, cy, 0.8)); h = 16 if q < 0 else 46; key(g, h, scale=(1, 1, 1)); key(g, h + 4, scale=(0.8, 1.2, 1.2)); key(g, h + 9, scale=(1.15, 0.92, 0.92)); key(g, h + 14, scale=(1, 1, 1)); ease_all(g)
    if BOX:
        r1 = name_row('a', 'SKETCH', 960, 160, 1560, 1.8, cr, tilt=2); r2 = name_row('b', 'TELEPHONE', 960, 610, 1740, 1.4, yl, tilt=11)
    else:
        r1 = name_row('a', 'SKETCH', 960, 190, 960, 1.8, cr, tilt=2); r2 = name_row('b', 'TELEPHONE', 960, 530, 1500, 1.4, yl, tilt=11)
    slam_in(r1, 4, 1.8, 2); shoot(r2, 46, xs[1], cy, 1.4, 16, 0.5, 0.3)
    for i, (g, x, y, t) in enumerate(r2):
        for j, f in enumerate(range(70, 90, 5)):
            key(g, f, rotation_euler=(0, t + D(4 if (i + j) % 2 else -4), 0))
        ease_all(g)
    for i, (x, y, c, r) in enumerate(((960, 1012, '#FF5FB0', 69), (700, 1016, '#8A5BFF', -69)) if not BOX else ((1010, 1345, '#FF5FB0', 69), (640, 1360, '#8A5BFF', -69))):
        p = pencil_('pn%d' % i, 0.75, c); p.location = at(x - (70 if i == 0 else -70), y - 40, -0.9); p.rotation_euler = (0, D(r * 1.3), 0)
    boom(0, xs[1] - 60, cy - 60, 0, 47, 50, (4, 9), (34, 46))


def t_faker():
    """Five teal hands go up together; one orange hand pops up late and wrong, and the others lean away."""
    z = room('#FFC83D', '#FFD155', None, cy=900 if not BOX else 1200); tl, og = mat('tl', '#17B8A0', 0.6, 0.2), mat('og', '#FF5A36', 0.6, 0.2); cr, dk, rd = shine('cr', '#FFF8EA', 0.4, 0, 0.14), shine('dk', '#2B1D78', 0.35, 0, 0.1), shine('rd', '#FF3D3D', 0.3, 0, 0.15); hy = 800 if not BOX else 1090; s0 = 1.25 if not BOX else 1.35; sp = 265 if not BOX else 290
    odd = 4
    for i in range(7 if not BOX else 6):
        n_ = 7 if not BOX else 6; x = 960 + (i - (n_ - 1) / 2) * sp; o = i == odd; g = open_hand('h%d' % i, og if o else tl); arm = rbox('ha%d' % i, (0.42, 0.25, 5), (0, 0, -2.9), og if o else tl, 0.12, g, sub=False); rbox('cf%d' % i, (0.62, 0.45, 5), (0, 0, -3.6), mat('cfm%d' % i, '#8A1F5C' if o else '#FFF8EA', 0.8, 0.2), 0.12, g, sub=False); g.rotation_mode = 'XYZ'; g.scale = (s0,) * 3; d = 1.2 if not o else 0.0; yy = hy + (i % 2) * 30
        if not o:
            lean = D((-13 if i < odd else 13) * (1.2 if abs(i - odd) == 1 else 0.7)); f = 3 + i * 2; key(g, f, location=at(x, yy + 900, d), rotation_euler=(0, 0, 0)); key(g, f + 8, location=at(x, yy - 40, d)); key(g, f + 12, location=at(x, yy, d))
            for j, b in enumerate(range(f + 14, 36, 6)):
                key(g, b, rotation_euler=(0, D(6 if j % 2 else -6), 0))
            key(g, 41, rotation_euler=(0, 0, 0), location=at(x, yy, d)); key(g, 47, rotation_euler=(0, lean * 1.4, 0), location=at(x + (-34 if i < odd else 34), yy + 20, d)); key(g, 53, rotation_euler=(0, lean, 0))
        else:   # thumb and little finger only
            for c in list(g.children):
                if c.name in ('h%df1' % i, 'h%df2' % i, 'h%df0' % i):
                    c.scale = (1, 1, 0.42); c.location.z = 0.32
            bpy.data.objects['h%df3' % i].location.z -= 0.08
            for q in (-1, 1):
                ball('ey%d' % q, 0.13, (q * 0.14, -0.2, 0.02), cr, g); ball('ep%d' % q, 0.065, (q * 0.14 + 0.03, -0.31, 0.02), mat('epm', '#14123A', 0.3), g)
            key(g, 36, location=at(x, yy + 900, d), rotation_euler=(0, 0, 0)); key(g, 43, location=at(x, yy - 110, d), rotation_euler=(0, D(-14), 0)); key(g, 48, location=at(x, yy - 60, d), rotation_euler=(0, D(10), 0)); [key(g, 48 + j * 5, rotation_euler=(0, D(16 if j % 2 else -12), 0)) for j in range(1, 9)]
        ease_all(g)
    if BOX:
        slam_in(name_row('a', 'ODD', 960, 30, 820, 1.8, rd, tilt=6), 12, 1.8, 2); slam_in(name_row('b', 'HAND', 960, 335, 1160, 1.8, dk, edge='#FFF8EA'), 18, 1.8, 2); shoot(name_row('c', 'OUT', 960, 655, 880, 1.0, rd, tilt=9), 42, 1200, 1000, 1.0, 13)
    else:
        slam_in(name_row('a', 'ODD', 400, 240, 430, 1.8, rd, tilt=6), 12, 1.8, 2); slam_in(name_row('b', 'HAND', 970, 240, 560, 1.8, dk, edge='#FFF8EA', tilt=3), 18, 1.8, 2); shoot(name_row('c', 'OUT', 1530, 250, 400, 0.6, rd, tilt=11), 42, 1225, 760, 0.6, 13)
    boom(0, 1225 if not BOX else 1200, hy - 120, -0.4, 43, 45, (4, 9), (34, 46))


def t_grid():
    """A tray of letter tiles; a glowing trail hops from tile to tile and spells the name."""
    R_ = ('QWMDOKSPB', 'GTILEVNAJ', 'HFUZRXMCO', 'BTRAILKDE', 'NOPSWGYHU') if not BOX else ('WMDOKSP', 'GTILEVN', 'FUZXRMC', 'BTRAILK', 'OPSWGYH', 'DNEJUAV')
    T1, T2 = (1, range(1, 5)), (3, range(1, 6)); room('#12A89A', '#1BB8A9', None, cy=540); cols, rows = len(R_[0]), len(R_); st = 200 if not BOX else 262; d = 2.2; s = px_size(st * 0.93, d); cr, dk, lt = mat('cr', '#FFF1D6', 0.5), mat('dk', '#3A2C6E', 0.4), mat('lt', '#B9A98C', 0.6); x0, y0 = 960 - (cols - 1) / 2 * st, 540 - (rows - 1) / 2 * st
    path = [(1, c) for c in range(1, 5)] + [(2, 4)] + [(3, 1 + i) for i in range(5)]; C = ('#FF5A4E', '#FF8A3C', '#FFC83D', '#8A5BFF'); order = {p: i for i, p in enumerate(path) if p != (2, 4)}
    rbox('tray', (px_size(cols * st + 50, 2.6), 0.4, px_size(rows * st + 50, 2.6)), tuple(at(960, 540, 2.75)), mat('trm', '#0B5F63', 0.6), 0.2, None, sub=False)
    for r_ in range(rows):
        for c_ in range(cols):
            x, y = x0 + c_ * st, y0 + r_ * st; on = (r_, c_) in order; g = link('t%d%d' % (r_, c_), None); g.rotation_mode = 'XYZ'; P = at(x, y, d)
            f = 1 + (r_ * 3 + c_ * 5) % 9; key(g, f, location=at(x, y - 1600, d)); key(g, f + 8, location=P); key(g, f + 10, scale=(1.08, 1, 0.9)); key(g, f + 13, scale=(1, 1, 1)); lts = []
            for v, (m, mt) in enumerate(((cr, dk if on else lt),) + (((shine('on%d%d' % (r_, c_), '#FFC83D' if r_ == 1 else '#FF5A4E', 0.3, 0, 0.25), mat('wt', '#FFF8EA', 0.4) if r_ == 3 else dk),) if on else ())):
                h = link('v%d%d%d' % (r_, c_, v), None); h.parent = g; rbox('b%d%d%d' % (r_, c_, v), (s, 0.34, s), (0, 0, 0), m, 0.12, h, sub=False); t = word('l%d%d%d' % (r_, c_, v), R_[r_][c_], s * 0.74, (0, -0.2, 0), mt, 0.04); t.parent = h; lts.append(h)
            if on:
                i = order[(r_, c_)]; k = 24 + i * 4; key(lts[0], k + 2, scale=(1, 1, 1)); key(lts[0], k + 3, scale=(0.001,) * 3); key(lts[1], k + 2, scale=(0.001,) * 3); key(lts[1], k + 3, scale=(1, 1, 1)); [ease_all(l, 'CONSTANT') for l in lts]
                key(g, k, location=P, rotation_euler=(0, 0, 0)); key(g, k + 3, location=at(x, y, d - 2.6), rotation_euler=(0, D(-12), D(25))); key(g, k + 8, location=at(x, y, d - 1.3), rotation_euler=(0, D(5 if c_ % 2 else -5), 0), scale=(1.0,) * 3); w_ = 66 + (c_ + r_) * 2; key(g, w_, scale=(1.0,) * 3); key(g, w_ + 4, scale=(1.18,) * 3); key(g, w_ + 9, scale=(1.0,) * 3)
            ease_all(g)
    s_ = ball('spk', 0.16, (0, 0, 0), flat_mat('spm', '#FFF8D0', 3)); no_light(s_); sg = slab('sg', star_pts(0.6, 6, 0.3), 0.02, flat_mat('sgm', '#FFE36B', 2), s_, (0, 0, 0), 0); no_light(sg)
    seq = [p for p in path if p != (2, 4)]
    for i, (r_, c_) in enumerate(seq):
        key(s_, 24 + i * 4, location=at(x0 + c_ * st, y0 + r_ * st, -0.9), scale=(1, 1, 1), rotation_euler=(0, i, 0))
        if i + 1 < len(seq):
            a0, b0 = (r_, c_), seq[i + 1]; key(s_, 26 + i * 4, location=at(x0 + (a0[1] + b0[1]) / 2 * st, y0 + (a0[0] + b0[0]) / 2 * st - 80, -1.6))
    key(s_, 22, scale=(0.001,) * 3); key(s_, 62, scale=(1.6,) * 3); key(s_, 66, scale=(0.001,) * 3); ease_all(s_); boom(0, x0 + 5 * st, y0 + 3 * st, -1.2, 61, 60, (5, 10), (28, 40))


def t_bowl():
    """Folded slips jump out of a big glass jar and open up into the letters of NAME; JAR lands in front."""
    z = room('#FF5FA2', '#FF74B1', '#7B2CBF', 930 if not BOX else 1230, cy=560); n = 0; gl = mat('gl', '#DDF3FF', 0.05, 0, 0.2); li, gd = shine('li', '#FFC83D', 0.3, 0.4, 0.08), shine('gd', '#FFC83D', 0.3, 0, 0.16); C = ('#FFF8EA', '#FFE27A', '#A9F0DE', '#BFE0FF', '#FFC9DE'); cy = 600 if not BOX else 650; R = 1.55 if not BOX else 1.75; H = 2.5 if not BOX else 2.8
    j = grp('jar', 960, cy, 2.6); j.rotation_mode = 'XYZ'; cyl('jb', R, H, (0, 0, 0), gl, (0, 0, 0), 0.35, j); cyl('jn', R * 0.8, 0.5, (0, 0, H / 2 + 0.15), gl, (0, 0, 0), 0.05, j); torus('jr', R * 0.82, 0.1, (0, 0, H / 2 + 0.4), gl, (0, 0, 0), j); torus('jg', R * 1.0, 0.05, (0, 0, -H / 2 + 0.12), gl, (0, 0, 0), j)
    for f in range(8, 34, 4):
        key(j, f, rotation_euler=(0, D(3 + f * 0.12) * (1 if f % 8 else -1), 0))
    key(j, 36, rotation_euler=(0, 0, 0), scale=(1.1, 1.1, 0.9)); key(j, 41, scale=(0.96, 0.96, 1.06)); key(j, 46, scale=(1, 1, 1)); ease_all(j); ms = [mat('pm%d' % i, c, 0.8) for i, c in enumerate(C)]
    for i in range(90):   # the slips inside
        o = rbox('sl%d' % i, (0.62, 0.05, 0.34), (0, 0, 0), ms[i % 5], 0.02, None, sub=False); a_ = random.uniform(0, 2 * PI); r_ = math.sqrt(random.random()) * R * 0.74; o.parent = j; o.location = (r_ * math.cos(a_), r_ * math.sin(a_), -H / 2 + 0.25 + (i / 90) * H * 0.72); o.rotation_euler = (random.uniform(0, 6), random.uniform(0, 6), random.uniform(0, 6))
    y1, w1, d1 = (215, 1300, 1.4) if not BOX else (60, 1560, 1.4); st = w1 / 4; s = px_size(st * 0.9, d1)
    for i, ch in enumerate('NAME'):   # four slips open as letters
        g = link('nm%d' % i, None); g.rotation_mode = 'XYZ'; x = 960 + (i - 1.5) * st; t = D((-7, 4, -4, 7)[i]); h = s * (0.78 if not BOX else 0.95)
        for q in (-1, 1):
            p = link('fl%d%d' % (i, q), None); p.parent = g; p.rotation_mode = 'XYZ'; rbox('fp%d%d' % (i, q), (s, 0.06, h / 2), (0, 0, q * h / 4), ms[i + 1], 0.02, p, sub=False); f = 46 + i * 3; key(p, f, rotation_euler=(D(80 * q), 0, 0)); key(p, f + 7, rotation_euler=(D(-8 * q), 0, 0)); key(p, f + 11, rotation_euler=(0, 0, 0)); ease_all(p)
        l = word('nl%d' % i, ch, h * 0.98, (0, -0.07, 0), shine('nlm%d' % i, '#14123A', 0.4), 0.05); l.parent = g; f = 46 + i * 3; key(l, f + 2, scale=(1, 0.001, 1)); key(l, f + 9, scale=(1, 1, 1)); ease_all(l)
        k = 35 + i * 3; key(g, k, location=at(960, cy - 200, 2.6), scale=(0.15,) * 3, rotation_euler=(0, 5, 0)); key(g, k + 7, location=at((960 + x) / 2, y1 - 210, d1), scale=(0.7,) * 3, rotation_euler=(0, 2, 0)); key(g, k + 15, location=at(x, y1, d1), scale=(1, 1, 1), rotation_euler=(0, t, 0)); ease_all(g)
    for i in range(22):
        o = rbox('ex%d' % i, (0.5, 0.04, 0.28), (0, 0, 0), ms[i % 5], 0.02, None, sub=False); fly(o, 36 + i // 4, at(960, cy - 260, 2.2), Vector((random.uniform(-5, 5), random.uniform(-3, 0), random.uniform(5, 10))), 50, 6, 0.4, 1.4, i)
    slam_in(name_row('j', 'JAR', 960, 880 if not BOX else 930, 620 if not BOX else 1000, 0.2, gd, tilt=6), 52, 0.2, 3, 1900); boom(n, 960, 760, -0.4, 64, 50, (5, 10), (26, 40))


# ---- Batch 4: Family Night and Big Night In (19 Dec) -------------------------------------------------------------------

def t_dash():
    """Four pencils race across the screen leaving streaks; they break the tape and the name comes off the track."""
    z = room('#FF4B45', '#FF6159', '#2B1D78', 900 if not BOX else 1200, cy=450); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.14), shine('yl', '#FFC83D', 0.3, 0, 0.16); C = ('#2ED3B7', '#4FB8FF', '#FF8A3C', '#FF6FB5'); ly = (655, 730, 805, 885) if not BOX else (930, 1030, 1140, 1260)
    for i, (y, c) in enumerate(zip(ly, C)):
        d = 2.6 - i * 1.0; p = pencil_('p%d' % i, 0.85, c); p.rotation_mode = 'XYZ'; end = (1500, 1640, 1380, 1560)[i]; f1 = (30, 26, 34, 29)[i]; b = link('l%d' % i, None); b.location = at(-400, y, d + 0.25); w = px_size(end + 400 - 130, d); o = rbox('lb%d' % i, (w, 0.06, 0.2), (0, 0, 0), shine('lm%d' % i, c, 0.5, 0, 0.3), 0.03, b, sub=False); o.location = (w / 2, 0, 0)
        s0 = 4 + i * 2; key(b, s0, scale=(0.001, 1, 1)); key(b, f1, scale=(1, 1, 1)); ease_all(b, 'LINEAR')
        for k in range(8):
            u = k / 7; f = s0 + (f1 - s0) * u; key(p, f, location=at(-400 + (end + 400) * u, y - (26 if k % 2 else 0), d), rotation_euler=(0, D(-90 + (9 if k % 2 else -9)), 0))
        key(p, f1 + 5, location=at(end + 60, y, d), rotation_euler=(0, D(-108), 0)); key(p, f1 + 11, location=at(end, y, d), rotation_euler=(0, D(-90), 0)); ease_all(p)
    for i in range(2):   # the finish tape snaps
        o = rbox('tp%d' % i, (0.08, 0.05, 1.5), (0, 0, 0), cr, 0.02, None, sub=False); key(o, 25, location=at(1420, 760 + i * 130, 1.2), rotation_euler=(0, 0, 0)); fly(o, 27, at(1420, 760 + i * 130, 1.2), Vector((4, -2, 4 - i * 3)), 40, 6, 1, 1.2, i)
    r1 = name_row('a', 'SKETCH', 960, 190 if not BOX else 100, 1080 if not BOX else 1600, 1.6, cr, tilt=3); r2 = name_row('b', 'SPRINT', 960, 480 if not BOX else 530, 1260 if not BOX else 1660, 1.0, yl, tilt=3)
    for q, (row, d, f) in enumerate(((r1, 1.6, 26), (r2, 1.0, 34))):
        for i, (g, x, y, t) in enumerate(row):
            k = f + (len(row) - 1 - i) * 2; key(g, k, location=at(x - 2300, y, d), rotation_euler=(0, D(30), 0)); key(g, k + 9, location=at(x + 60, y, d), rotation_euler=(0, D(24), 0), scale=(1.1, 1, 0.95)); key(g, k + 13, location=at(x - 14, y, d), rotation_euler=(0, D(-8), 0), scale=(0.95, 1, 1.04)); key(g, k + 17, location=at(x, y, d), rotation_euler=(0, D(7) + t * 0.5, 0), scale=(1, 1, 1)); ease_all(g)
    boom(0, 1450, 700, -0.4, 28, 70, (5, 11), (36, 52))


def t_crowd():
    """A packed house of animals jumps and cheers while the name lands on the stage behind them."""
    room('#8A3FE0', '#9B52EE', None, cy=420); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('yl', '#FFC83D', 0.3, 0, 0.16); K = list(CRIT)
    for q in (-1, 1):   # curtains
        for i in range(5):
            o = cyl('cu%d%d' % (q, i), 0.5, 16, tuple(at(960 + q * (1010 - i * 62), 540, 4.2 - (i % 2) * 0.3)), shine('cum%d%d' % (q, i), '#E5213F' if i % 2 else '#C9153A', 0.6, 0, 0.06), (0, 0, 0), 0)
    slam_in(name_row('a', 'CROWD', 960, 200 if not BOX else 60, 1060 if not BOX else 1460, 2.0, cr, tilt=4), 10, 2.0, 2); slam_in(name_row('b', 'PLEASER', 960, 510 if not BOX else 440, 1260 if not BOX else 1560, 1.6, yl, tilt=6), 22, 1.6, 2)
    n = 0; rows = ((820, 1.0, 9, 0.5), (960, -0.6, 8, 0.56)) if not BOX else ((800, 1.6, 7, 0.6), (980, 0.6, 6, 0.66), (1180, -0.4, 7, 0.7))
    for j, (y, d, N, s) in enumerate(rows):
        for i in range(N):
            x = 960 + (i - (N - 1) / 2) * 1960 / N; kd = K[(i * 3 + j * 5) % 8]; g = critter('c%d' % n, kd, s); g.rotation_mode = 'XYZ'; ph = (i * 5 + j * 3) % 8; rs = at(x, y, d); b = ball('bd%d' % n, s * 1.05, (0, 0.05, -s * 1.75), mat('bm%d' % n, ('#2ED3B7', '#FF8A3C', '#4FB8FF', '#FF6FB5')[n % 4], 0.8, 0.2), g); b.scale = (1, 0.75, 1.1)
            if n % 3 != 1:
                for q in (-1, 1):
                    a_ = cyl('ar%d%d' % (n, q), s * 0.17, s * 1.7, (q * s * 1.25, 0.1, -s * 0.5), mat('am%d%d' % (n, q), CRIT[kd], 0.7, 0.2), (0, D(q * 22), 0), 0.05, g, 16)
            key(g, 0, location=rs - Vector((0, 0, 3.5)))
            for k, f in enumerate(range(3 + ph, 92, 12)):
                key(g, f, location=rs, rotation_euler=(0, D(7 if k % 2 else -7), 0), scale=(1.06, 1, 0.92)); key(g, f + 6, location=rs + Vector((0, 0, s * (0.75 if f > 30 else 0.4))), scale=(0.96, 1, 1.05))
            ease_all(g); n += 1
    boom(0, 420, 480, 0, 38, 45, (4, 9), (40, 52)); boom(60, 1500, 480, 0, 42, 45, (4, 9), (40, 48))


def t_charades():
    """A penguin in a gold picture frame strikes pose after pose, then leans out of it as the name lands."""
    z = room('#17B8A0', '#22C9B0', '#0E5A63', 960 if not BOX else 1330, cy=430); gd, cr, rd = shine('gdf', '#F0A91F', 0.25, 0.5, 0.1), shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('rd', '#FF4B45', 0.3, 0, 0.15); fx, fy, s = (1500, 500, 1.0) if not BOX else (960, 930, 1.0); W, H = 3.9 * s, 4.6 * s if not BOX else 3.9
    g = grp('fr', fx, fy, 2.0); g.rotation_mode = 'XYZ'; rbox('cv', (W, 0.1, H), (0, 0.3, 0), shine('cvm', '#FF9EC4', 0.7, 0, 0.15), 0.02, g, sub=False)
    for q in (-1, 1):
        rbox('fv%d' % q, (0.42, 0.5, H + 0.42), (q * W / 2, 0, 0), gd, 0.14, g, sub=False); rbox('fh%d' % q, (W + 0.42, 0.5, 0.42), (0, 0, q * H / 2), gd, 0.14, g, sub=False)
        for r_ in (-1, 1):
            ball('fb%d%d' % (q, r_), 0.34, (q * W / 2, -0.1, r_ * H / 2), gd, g)
    key(g, 2, location=at(fx, fy - 1700, 2.0)); key(g, 11, location=at(fx, fy, 2.0), rotation_euler=(0, D(4), 0)); key(g, 16, rotation_euler=(0, D(-5), 0)); key(g, 22, rotation_euler=(0, D(2.5 if not BOX else 0), 0)); ease_all(g)
    p = penguin('pg', '#FF4B45'); p.rotation_mode = 'XYZ'; [bpy.data.objects.remove(c) for c in list(p.children) if c.name.startswith('pgk')]; ps = 1.45 if not BOX else 1.25; yb = fy + (70 if not BOX else 60); P = [(12, (0, 0, 0), 0), (24, (0, D(-62), D(20)), -40), (30, (0, D(-70), D(20)), -70), (36, (0, 0, D(-70)), 20), (41, (0, D(14), D(-70)), 20), (47, (0, 0, D(180)), 0), (53, (0, D(180), 0), -60), (60, (0, D(360), 0), 0)]
    key(p, 8, location=at(fx, fy - 1700, 1.2), scale=(ps,) * 3)
    for f, r_, dy in P:
        key(p, f, location=at(fx, yb + dy, 1.2), rotation_euler=r_); key(p, f + 3, location=at(fx, yb + dy, 1.2), rotation_euler=r_)
    key(p, 70, location=at(fx - (20 if not BOX else 0), yb, -1.0), rotation_euler=(0, D(360 - 14), 0), scale=(ps * 1.12,) * 3); key(p, 76, location=at(fx - (10 if not BOX else 0), yb, -0.8), rotation_euler=(0, D(360 - 9), 0)); key(p, 84, rotation_euler=(0, D(360 + 6), 0)); ease_all(p)
    if BOX:
        slam_in(name_row('a', 'PICTURE', 960, 30, 1500, 1.4, cr, tilt=4), 24, 1.4, 2); slam_in(name_row('b', 'CHARADES', 960, 365, 1680, 1.0, rd, edge='#FFF8EA', tilt=6), 38, 1.0, 2, 1400)
    else:
        slam_in(name_row('a', 'PICTURE', 560, 330, 900, 1.4, cr, tilt=4), 24, 1.4, 2); slam_in(name_row('b', 'CHARADES', 565, 620, 1000, 1.0, rd, edge='#FFF8EA', tilt=6), 38, 1.0, 2)
    boom(0, fx, fy - 200, -0.4, 62, 60, (4, 9), (30, 46))


def t_sound():
    """Two speakers thump and shake, a megaphone honks, and the name is blasted out so loud it rattles."""
    z = room('#FF8A2E', '#FF9A45', '#5B1F8A', 930 if not BOX else 1230, cy=450); cr, pk, dk, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('pk', '#E5327A', 0.3, 0, 0.16), shine('dk', '#2B2350', 0.4, 0.1), shine('yl', '#FFC83D', 0.25, 0, 0.12); beats = [8, 20, 32, 44, 52, 60, 68, 76, 84]
    for q in (-1, 1):
        x, y, s = (960 + q * 790, 640, 1.0) if not BOX else (960 + q * 590, 1010, 0.95); g = grp('sp%d' % q, x, y, 2.4); g.rotation_mode = 'XYZ'; rbox('sb%d' % q, (2.5 * s, 1.3, 4.2 * s), (0, 0, 0), dk, 0.2, g, sub=False)
        for k, (dz, r) in enumerate(((-0.75, 0.95), (1.15, 0.6))):
            c = link('cn%d%d' % (q, k), None); c.parent = g; c.location = (0, -0.68, dz * s); torus('ct%d%d' % (q, k), r * s, 0.12, (0, 0, 0), yl, parent=c); o = cyl('cc%d%d' % (q, k), r * 0.95 * s, 0.1, (0, 0.02, 0), mat('ccm%d%d' % (q, k), '#4A3F7A', 0.7), parent=c); o = ball('cb%d%d' % (q, k), r * 0.42 * s, (0, -0.05, 0), pk, c); o.scale = (1, 0.6, 1)
            for b in beats:
                key(c, b - 1, scale=(1, 1, 1)); key(c, b + 1, scale=(1.2, 2.2, 1.2)); key(c, b + 6, scale=(1, 1, 1))
            ease_all(c)
        for b in beats:
            P = at(x, y, 2.4); key(g, b - 1, location=P, rotation_euler=(0, 0, 0)); key(g, b + 2, location=P + Vector((0, 0, 0.22)), rotation_euler=(0, D(3 * q * (1 if (b // 4) % 2 else -1)), 0)); key(g, b + 6, location=P, rotation_euler=(0, 0, 0))
        ease_all(g)
    mx, my = (960, 830) if not BOX else (960, 1030); m = grp('mg', mx, my, 0.6); m.rotation_mode = 'XYZ'; cone('mc', 0.3, 1.5, (0, 0, 0), shine('mcm', '#FF4B45', 0.3, 0, 0.12), (0, 0, 0), m, 0.95, 48); torus('mr', 0.95, 0.09, (0, 0, 0.75), cr, (0, 0, 0), m); cyl('mi1', 0.82, 0.04, (0, 0, 0.76), shine('mim1', '#C2203A', 0.4), (0, 0, 0), 0, m); cyl('mi2', 0.55, 0.04, (0, 0, 0.79), shine('mim2', '#7A1030', 0.4), (0, 0, 0), 0, m); ball('mi3', 0.27, (0, 0, 0.8), yl, m); cyl('mb', 0.33, 0.5, (0, 0, -0.95), cr, (0, 0, 0), 0.06, m); rbox('mh', (0.2, 0.75, 0.25), (0, -0.6, -0.5), dk, 0.07, m, sub=False)
    key(m, 22, location=at(mx, my + 900, 0.6), rotation_euler=(D(50), 0, 0)); key(m, 30, location=at(mx, my - 30, 0.6)); key(m, 34, location=at(mx, my, 0.6))
    for j, b in enumerate((38, 46, 54, 62, 70, 78, 86)):
        key(m, b, scale=(1, 1, 1), rotation_euler=(D(50), 0, 0)); key(m, b + 2, scale=(1.18, 1.18, 0.88), rotation_euler=(D(50), D(7 if j % 2 else -7), 0)); key(m, b + 6, scale=(1, 1, 1))
    ease_all(m); r1 = name_row('a', 'NOISE', 960, 190 if not BOX else 60, 900 if not BOX else 1400, 1.6, cr, tilt=6); r2 = name_row('b', 'COMPLAINT', 960, 480 if not BOX else 480, 1080 if not BOX else 1720, 0.6, pk, tilt=7)
    shoot(r1, 36, mx, my - 130, 1.6, 13); shoot(r2, 44, mx, my - 130, 0.6, 13)
    for i, (g, x, y, t) in enumerate(r1 + r2):
        dd = 1.6 if i < len(r1) else 0.6
        for j, b in enumerate((68, 76, 84)):
            key(g, b, location=at(x, y, dd), rotation_euler=(0, t, 0)); key(g, b + 2, location=at(x + (7 if i % 2 else -7), y - 18, dd), rotation_euler=(0, t + D(5 if (i + j) % 2 else -5), 0)); key(g, b + 6, location=at(x, y, dd), rotation_euler=(0, t, 0))
        ease_all(g)
    for i in range(5 if not BOX else 0):
        o = torus('wv%d' % i, 1.0, 0.05, at(mx, my - 160, 1.8), flat_mat('wm%d' % i, ('#FFF8EA', '#FFC83D')[i % 2], 1.1), (0, 0, 0)); no_light(o); f = 37 + i * 8; key(o, f - 1, scale=(0.001,) * 3); key(o, f, scale=(0.8, 0.8, 0.8), location=at(mx, my - 130, 1.8)); key(o, f + 14, scale=(5, 5, 5), location=at(mx, my - 1500, 1.8)); ease_all(o, 'LINEAR')


def t_shade():
    """Balls of paint smash together; the letters run through the colors until they hit exactly the right one."""
    z = room('#F7F1FF', '#E9DDFF', '#FFC83D', 930 if not BOX else 1230, cy=480, emit=0.25); W = ['#FF4B45', '#FF8A3C', '#FFC83D', '#4CC46B', '#2ED3B7', '#2E9BE8', '#8A5BFF', '#FF5FB0']; cx, cy = (960, 500) if not BOX else (960, 500)
    rows = (('HUE', 250, 820, 1.6), ('KNEW?', 590, 1220, 1.2)) if not BOX else (('HUE', 130, 1200, 1.6), ('KNEW?', 620, 1640, 1.2)); k = 0
    for text, y, w_, d in rows:
        rw = name_row('r%d' % k, text, 960, y, w_, d, shine('x%d' % k, '#FF4B45', 0.25), tilt=6); shoot(rw, 24, cx, cy, d, 14)
        for i, (g, x, yy, t) in enumerate(rw):
            c = face_of(g); m = shine('m%d' % k, W[k], 0.22, 0, 0.16); c.data.materials.clear(); c.data.materials.append(m); p = m.node_tree.nodes['Principled BSDF']
            for s_ in range(0, 7):   # the hue hunts, then settles
                f = 24 + s_ * 6; col = srgb(W[(k + (6 - s_)) % 8])
                for nm in ('Base Color', 'Emission Color'):
                    p.inputs[nm].default_value = col; p.inputs[nm].keyframe_insert('default_value', frame=f)
            f = 60 + i * 2; key(g, f, scale=(1, 1, 1)); key(g, f + 4, scale=(1.16,) * 3); key(g, f + 10, scale=(1, 1, 1)); ease_all(g)
            for q in range(2):   # drips
                bpy.context.view_layer.update(); ht, wd = c.dimensions.y, c.dimensions.x; L = random.uniform(0.25, 0.6); e = link('dr%d%d' % (k, q), None); e.parent = g; e.location = ((-0.24 + q * 0.48) * wd, -0.05, -ht * 0.4); o = rbox('db%d%d' % (k, q), (0.13, 0.13, L), (0, 0, 0), m, 0.06, e, sub=False); o.location = (0, 0, -L / 2); ball('de%d%d' % (k, q), 0.1, (0, 0, -L), m, e); key(e, 40, scale=(1, 1, 0.01)); key(e, 78 + q * 6, scale=(1, 1, 1)); ease_all(e)
            k += 1
    for i, (c, a0) in enumerate(((W[0], (-300, 250)), (W[2], (960, -700)), (W[5], (2220, 250)))):
        o = ball('pb%d' % i, 1.0, (0, 0, 0), shine('pm%d' % i, c, 0.12, 0, 0.12)); key(o, 2, location=at(*a0, 1), scale=(1, 1, 1)); key(o, 18, location=at(cx + (i - 1) * 190, cy - (90 if i == 1 else -20), 1)); key(o, 22, location=at(cx, cy, 1), scale=(1.5, 1, 1.5)); key(o, 25, scale=(0.001,) * 3); ease_all(o)
    for i in range(60):
        b = ball('sp%d' % i, random.uniform(0.08, 0.3), (0, 0, 0), bpy.data.materials['pm%d' % (i % 3)]); an = random.uniform(0, 2 * PI); sp = random.uniform(5, 13); fly(b, 23, at(cx, cy, 1), Vector((math.cos(an) * sp, random.uniform(-4, 1), math.sin(an) * sp)), 34, 7, 0, 1.3, i)
    for i in range(8):   # swatches along the floor
        x = 960 + (i - 3.5) * (220 if not BOX else 215); y = 940 if not BOX else 1190; o = link('sw%d' % i, None); o.rotation_mode = 'XYZ'; b = cyl('cn%d' % i, 0.4, 0.75, (0, 0, 0), shine('cnm', '#DCE6F2', 0.25, 0.6, 0.05) if i == 0 else bpy.data.materials['cnm'], (0, 0, 0), 0.04, o); cyl('cl%d' % i, 0.41, 0.45, (0, 0, -0.02), shine('clm%d' % i, W[i], 0.35, 0, 0.14), (0, 0, 0), 0.01, o); cyl('cp%d' % i, 0.36, 0.04, (0, 0, 0.38), bpy.data.materials['clm%d' % i], (0, 0, 0), 0, o); f = 6 + i * 2; key(o, f, location=at(x, y - 1500, 0.2)); key(o, f + 9, location=at(x, y, 0.2)); hop(o, 60 + i * 2, at(x, y, 0.2), 0.3, 1, 10); ease_all(o)


def t_whosaid():
    """Three animals pop up one by one, each blaming the next, and their speech bubbles ask the question."""
    z = room('#4FB8FF', '#68C4FF', '#2B3FA8', 950 if not BOX else 1250, cy=560); T = (('WHO', '#FFC83D', 'cat', -1), ('SAID', '#FFF8EA', 'panda', 0), ('THAT?', '#FF6FB5', 'frog', 1)); dk = shine('dk', '#14123A', 0.4)
    for i, (t, c, kd, q) in enumerate(T):
        if BOX:
            bx, by, w, h, d = 960 + (-110, 110, 0)[i], (0, 345, 690)[i], px_size((1000, 1200, 1400)[i], 1.6), px_size(320, 1.6), 1.6 - i * 0.2; x, y, s = 960 + q * 540, 1140, 0.95
        else:
            bx, by, w, h, d = 960 + q * 610, (330, 270, 330)[i], px_size((540, 580, 620)[i], 1.6), px_size(330, 1.6), 1.6; x, y, s = 960 + q * 600, 800, 1.05
        f = 6 + i * 16; b = link('b%d' % i, None); b.rotation_mode = 'XYZ'; rbox('bb%d' % i, (w, 0.35, h), (0, 0, 0), shine('bm%d' % i, c, 0.4, 0, 0.16), 0.3, b, sub=False); tail = slab('bt%d' % i, [(-0.35, 0), (0.35, 0), (0.1 - q * 0.5, -0.95)], 0.3, bpy.data.materials['bm%d' % i], b, (0 if not BOX else q * w * 0.3, 0, -h * 0.42), 0.02)
        o = word('bw%d' % i, t, 1, (0, -0.22, 0), dk, 0.08); bpy.context.view_layer.update(); k_ = min(w * 0.84 / o.dimensions.x, h * 0.66 / o.dimensions.y); o.scale = (k_, k_, 1); o.parent = b
        key(b, f + 6, location=at(x, y - 200, d), scale=(0.001,) * 3, rotation_euler=(0, D(-30), 0)); key(b, f + 13, location=at(bx, by - 20, d), scale=(1.14,) * 3, rotation_euler=(0, D(8), 0)); key(b, f + 18, location=at(bx, by, d), scale=(1, 1, 1), rotation_euler=(0, D((-4, 3, 4)[i]), 0)); w_ = 66 + i * 4; key(b, w_, scale=(1, 1, 1)); key(b, w_ + 4, scale=(1.1,) * 3); key(b, w_ + 9, scale=(1, 1, 1)); ease_all(b)
        g = critter('c%d' % i, kd, s); g.rotation_mode = 'XYZ'; bd = ball('cd%d' % i, s * 1.15, (0, 0.1, -s * 1.8), mat('cm%d' % i, ('#FF5A4E', '#FFC83D', '#8A5BFF')[i], 0.8, 0.2), g); bd.scale = (1.05, 0.8, 1.1); key(g, f, location=at(x, y + 1000, 0.8), rotation_euler=(0, 0, 0)); key(g, f + 7, location=at(x, y - 50, 0.8)); key(g, f + 11, location=at(x, y, 0.8))
        for j, (fr, a_) in enumerate(((44, 38), (54, -38), (64, 30), (72, -30), (80, 0))):
            key(g, fr + i, rotation_euler=(0, D(a_ * 0.12), D(a_ if i != 1 else -a_))); key(g, fr + i + 5, rotation_euler=(0, D(a_ * 0.12), D(a_ if i != 1 else -a_)))
        ease_all(g)
    boom(0, 960, 400, 0, 62, 60, (5, 10), (30, 46))


def t_spin():
    """Lights out: a firefly zips from lamp to lamp and each letter flickers on."""
    z = room('#2A1F6B', '#33267D', '#1B1450', 940 if not BOX else 1240, cy=480, emit=0.25); rows = (('FLICKER', 290, 1500, 1.8, '#FFC83D'), ('PHRASE', 690, 1340, 1.4, '#FF6FB5')) if not BOX else (('FLICKER', 210, 1660, 1.8, '#FFC83D'), ('PHRASE', 720, 1600, 1.4, '#FF6FB5')); k = 0; fl = ball('fl', 0.17, (0, 0, 0), flat_mat('flm', '#FFF6C8', 4)); no_light(fl); P = []
    for text, y, w_, d, c in rows:
        rw = name_row('r%d' % k, text, 960, y, w_, d, shine('off%d' % k, '#4A3F8F', 0.4), edge='#0E0B2E', tilt=4)
        for i, (g, x, yy, t) in enumerate(rw):
            a0 = face_of(g); b = a0.copy(); b.data = a0.data.copy(); b.data.materials.clear(); m = shine('on%d' % k, c, 0.3, 0, 0.75); b.data.materials.append(m); bpy.context.scene.collection.objects.link(b); b.parent = g; f = 10 + k * 4
            for fr, on in ((0, 0), (f, 1), (f + 2, 0), (f + 4, 1), (f + 5, 0), (f + 7, 1)):
                key(a0, fr, scale=(0.001,) * 3 if on else (1, 1, 1)); key(b, fr, scale=(1, 1, 1) if on else (0.001,) * 3)
            ease_all(a0, 'CONSTANT'); ease_all(b, 'CONSTANT'); key(g, f, scale=(1, 1, 1)); key(g, f + 3, scale=(1.15,) * 3); key(g, f + 9, scale=(1, 1, 1)); w2 = 68 + k; key(g, w2, scale=(1, 1, 1)); key(g, w2 + 4, scale=(1.12,) * 3); key(g, w2 + 9, scale=(1, 1, 1)); ease_all(g)
            h = flash('hl%d' % k, at(x, yy, d + 0.6), c, px_size(230, d), f, 92, 0.6); h.animation_data_clear(); r_ = px_size(250, d); key(h, f - 1, scale=(0.001,) * 3); key(h, f, scale=(r_,) * 3); key(h, f + 2, scale=(0.001,) * 3); key(h, f + 4, scale=(r_,) * 3); ease_all(h, 'CONSTANT'); P.append((f, x, yy - 150)); k += 1
    key(fl, 0, location=at(-200, 800, 0))
    for i, (f, x, y) in enumerate(P):
        key(fl, f, location=at(x, y, 0)); key(fl, f + 2, location=at(x + 60, y - 70 + (i % 2) * 60, -0.4))
    key(fl, 70, location=at(1500, 120, -1)); key(fl, 89, location=at(1650, 60 if not BOX else -150, -1)); ease_all(fl); hl = flash('fh', (0, 0, 0), '#FFF0A8', 1.1, 0, 90, 1.2); hl.animation_data_clear(); hl.scale = (1.1,) * 3; hl.parent = fl
    for i in range(16):   # bulbs round the edge
        x = 60 + i * 120; y = 945 if not BOX else 1150; o = ball('bu%d' % i, 0.22, at(x, y, 0.6), shine('bum%d' % (i % 4), ('#FFC83D', '#FF6FB5', '#2ED3B7', '#4FB8FF')[i % 4], 0.3, 0, 0.9) if i < 4 else bpy.data.materials['bum%d' % (i % 4)]); f = 62 + (i % 8) * 2; key(o, f - 1, scale=(0.35,) * 3); key(o, f + 2, scale=(1.3,) * 3); key(o, f + 6, scale=(1, 1, 1)); ease_all(o)
    boom(0, 960, 480, -0.4, 66, 60, (5, 10), (28, 42))


def t_bracket():
    """BRACKET and BATTLE charge in from opposite corners, crash, and boxing gloves bump over the top."""
    sc_ = room('#FF8A2E', '#E8364A', None, cy=500); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('yl', '#FFC83D', 0.3, 0, 0.16); F = 30
    y1, y2, w1, w2 = (330, 640, 1260, 1180) if not BOX else (270, 690, 1660, 1560)
    for q, (t, y, w_, d, m) in zip((-1, 1), (('BRACKET', y1, w1, 1.6, cr), ('BATTLE', y2, w2, 1.2, yl))):
        rw = name_row('r%d' % q, t, 960, y, w_, d, m, tilt=4)
        for i, (g, x, yy, tl) in enumerate(rw):
            key(g, 12, location=at(x + q * 2300, yy, d), rotation_euler=(0, D(-q * 18), 0)); key(g, F, location=at(x - q * 60, yy, d), rotation_euler=(0, D(-q * 14), 0)); key(g, F + 3, location=at(x - q * 90, yy, d), scale=(0.86, 1, 1.1)); key(g, F + 9, location=at(x + q * 50, yy, d), rotation_euler=(0, D(q * 12), 0), scale=(1.06, 1, 0.97)); key(g, F + 15, location=at(x, yy, d), rotation_euler=(0, tl, 0), scale=(1, 1, 1)); ease_all(g)
    wh = mat('wh', '#FFF8EA', 0.6); gy = 950 if not BOX else 1090
    for q in (-1, 1):
        g = link('gl%d' % q, None); g.rotation_mode = 'XYZ'; m = shine('gm%d' % q, '#E01F3D' if q < 0 else '#2E6BE8', 0.2, 0, 0.12); s = 1.0 if not BOX else 1.35; ball('ga%d' % q, 0.8 * s, (0, 0, 0), m, g).scale = (1.15, 0.9, 0.95); o = ball('gt%d' % q, 0.36 * s, (-q * 0.2 * s, -0.62 * s, 0.35 * s), m, g); o.scale = (1.4, 0.8, 0.8); cyl('gc%d' % q, 0.55 * s, 0.8 * s, (q * 1.05 * s, 0, 0), m, (0, PI / 2, 0), 0.1, g); cyl('gw%d' % q, 0.58 * s, 0.34 * s, (q * 1.5 * s, 0, 0), wh, (0, PI / 2, 0), 0.06, g)
        g.location = at(960 + q * 1400, gy, 0)
        for j, (f, dx) in enumerate(((8, 1400), (44, 520), (50, 560), (55, 130), (57, 120), (64, 330), (70, 380), (75, 130), (77, 120), (84, 300))):
            key(g, f, location=at(960 + q * dx, gy, 0), rotation_euler=(0, D(q * (8 if j % 2 else -6)), 0))
        ease_all(g)
    for f in (55, 75):
        flash('im%d' % f, at(960, gy, -0.9), '#FFF3C4', px_size(330, -0.9), f, 10, 1.6)
    boom(0, 960, 480, -0.4, F, 80, (6, 12), (40, 58)); flash('fl', at(960, 480, 0.4), '#FFF3C4', px_size(900, 0.4), F, 12, 1.1)


def t_werewolf():
    """A huge moon comes up behind the hill, eyes open in the dark, and the wolf throws its head back."""
    z = room('#1D2A78', '#223089', None, cy=560, emit=0.35); mo = shine('mo', '#FFD75A', 0.9, 0, 0.85); mx, my, mr = (960, 400, 2.9) if not BOX else (960, 190, 3.0); M = ball('moon', mr, (0, 0, 0), mo); M.scale = (1, 0.3, 1); key(M, 0, location=at(mx, my + 1100, 7)); key(M, 34, location=at(mx, my - 30, 7)); key(M, 42, location=at(mx, my, 7)); ease_all(M)
    h_ = flash('mh', (0, 0, 0), '#FFC83D', 1, 0, 90, 0.45); h_.animation_data_clear(); h_.parent = M; h_.location = (0, 2.5, 0); h_.scale = (mr * 1.7, 1, mr * 1.7) if False else (mr * 1.7,) * 3
    for i, (x, zz, r) in enumerate(((-0.9, 0.7, 0.5), (0.8, 1.2, 0.35), (1.3, -0.5, 0.45), (-0.2, -1.1, 0.3))):
        o = ball('cr%d' % i, r, (x, -mr * 0.9, zz), shine('crm%d' % i, '#F2B632', 0.9, 0, 0.6), M); o.scale = (1, 0.5, 1)
    dk, hl = mat('dk', '#0E1238', 0.9), mat('hl', '#151B52', 0.9); hy = 800 if not BOX else 760
    for i, (x, y, w_, h, d) in enumerate(((960, hy + 260, 5.5, 2.6, 5.4), (250, hy + 330, 6, 2.4, 4.4), (1700, hy + 340, 6, 2.5, 4.4))):
        o = ball('hi%d' % i, 1, at(x, y, d), dk if i else hl); o.scale = (w_, 1, h)
    wf = link('wf', None); ws = 1.25 if not BOX else 1.45; fur = mat('fur', '#2B2F66', 0.8, 0.5); body = [(-0.95, -1.0), (-0.95, -0.55), (-0.8, 0.1), (-0.35, 0.55), (0.05, 0.75), (0.35, 0.45), (0.5, 0.0), (0.5, -0.5), (0.62, -0.92), (0.8, -1.0)]; slab('wb', [(x, zz) for x, zz in body], 0.5, fur, wf, (0, 0, 0), 0.08)
    hd = link('hd', None); hd.parent = wf; hd.location = (0.12, 0, 0.6); hd.rotation_mode = 'XYZ'; slab('wh', [(-0.3, -0.15), (-0.32, 0.3), (-0.42, 0.72), (-0.08, 0.5), (0.3, 0.42), (0.95, 0.2), (0.98, 0.08), (0.45, 0.04), (0.8, -0.1), (0.35, -0.22), (0.0, -0.3)], 0.4, fur, hd, (0, 0, 0), 0.05); ball('we', 0.06, (0.28, -0.24, 0.24), flat_mat('wem', '#FFE36B', 2.5), hd)
    key(wf, 18, location=at(960, hy + 300, 5), scale=(ws,) * 3); key(wf, 28, location=at(960, hy - 60 - (70 if not BOX else 60), 5)); ease_all(wf); key(hd, 30, rotation_euler=(0, D(12), 0)); key(hd, 38, rotation_euler=(0, D(22), 0)); key(hd, 46, rotation_euler=(0, D(-58), 0)); key(hd, 52, rotation_euler=(0, D(-50), 0)); key(hd, 80, rotation_euler=(0, D(-57), 0)); ease_all(hd)
    for i in range(14):   # pines
        x = random.choice((random.uniform(-20, 480), random.uniform(1440, 1940))); s = random.uniform(0.8, 1.5); g = grp('tr%d' % i, x, hy + random.uniform(20, 120), 3.2 + random.uniform(0, 1)); [cone('tc%d%d' % (i, k), s * (0.75 - k * 0.18), s * 1.0, (0, 0, s * k * 0.55), dk, (0, 0, 0), g, 0, 10) for k in range(3)]
    for i in range(9):   # eyes
        x = (90, 250, 400, 1530, 1680, 1830, 170, 1760, 330)[i]; y = hy + (90, 40, 130, 120, 40, 100, 190, 200, 220)[i]; g = grp('ey%d' % i, x, y, 1.8); [ball('eb%d%d' % (i, q), 0.09, (q * 0.16, 0, 0), bpy.data.materials['wem'], g) for q in (-1, 1)]; f = 22 + i * 3; key(g, f, scale=(1, 1, 0.001)); key(g, f + 3, scale=(1, 1, 1)); b = 62 + i * 2; key(g, b, scale=(1, 1, 1)); key(g, b + 2, scale=(1, 1, 0.05)); key(g, b + 4, scale=(1, 1, 1)); ease_all(g)
    rw = name_row('n', 'WEREWOLF', 960, 890 if not BOX else 930, 1560 if not BOX else 1720, 0.6, shine('rd', '#FF3D3D', 0.3, 0, 0.22), edge='#FFF8EA', tilt=5)
    for i, (g, x, y, t) in enumerate(rw):
        k = 44 + i * 2; key(g, k, location=at(x, y + 900, 0.6), rotation_euler=(0, -t * 4, 0)); key(g, k + 8, location=at(x, y - 60, 0.6), rotation_euler=(0, t * 2, 0)); key(g, k + 13, location=at(x, y, 0.6), rotation_euler=(0, t, 0)); ease_all(g)


def t_rebus():
    """A bouncing brain squeezes, a bulb lights up over it and puzzle pieces spell out the fun."""
    z = room('#2ED3B7', '#42DDC3', '#2B2F8F', 930 if not BOX else 1230, cy=520); pk, pd = shine('pk', '#FF86B4', 0.35, 0, 0.12), shine('pd', '#F2619A', 0.4, 0, 0.1); cr, vi = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('vi', '#6A35E0', 0.3, 0, 0.18); bx, by, s = (960, 800, 1.05) if not BOX else (960, 1060, 1.3)
    g = link('br', None); g.rotation_mode = 'XYZ'; rn = random.Random(4)
    for q in (-1, 1):
        o = ball('bh%d' % q, 0.82 * s, (q * 0.42 * s, 0, 0), pd, g); o.scale = (0.9, 1, 0.92)
        for i in range(26):   # the folds
            u, v = rn.uniform(-0.5, 1.0), rn.uniform(0, 2 * PI); r_ = math.sqrt(max(0, 1 - u * u)); p = Vector((r_ * math.cos(v) * 0.74, r_ * math.sin(v) * 0.82, u * 0.76)) * s
            if q * p.x < -0.3 * s or p.y > 0.4:
                continue
            t = torus('bf%d%d' % (q, i), 0.2 * s, 0.1 * s, (q * 0.42 * s + p.x, p.y, p.z), pk, (rn.uniform(0, 3), rn.uniform(0, 3), rn.uniform(0, 3)), g)
    dk = mat('dk', '#1B1630', 0.2)
    for q in (-1, 1):
        ball('ew%d' % q, 0.25 * s, (q * 0.3 * s, -0.95 * s, -0.08 * s), cr, g).scale = (0.85, 0.5, 1.15); ball('ep%d' % q, 0.12 * s, (q * 0.27 * s, -1.08 * s, -0.04 * s), dk, g)
    slab('mo', [(0.2 * s * math.cos(t), 0.16 * s * math.sin(t)) for t in (PI + i * PI / 10 for i in range(11))], 0.06, dk, g, (0, -1.02 * s, -0.4 * s), 0.02)
    P = at(bx, by, 0.6); key(g, 0, location=at(bx, by - 1700, 0.6)); key(g, 9, location=P, scale=(1.2, 1.2, 0.75)); key(g, 15, location=P + Vector((0, 0, 0.6)), scale=(0.95, 0.95, 1.08)); key(g, 21, location=P, scale=(1.08, 1.08, 0.9)); key(g, 25, scale=(1, 1, 1))
    for j, f in enumerate(range(28, 40, 3)):
        key(g, f, rotation_euler=(0, D(6 if j % 2 else -6), 0), scale=(0.92 + j * 0.01, 1, 1.04))
    key(g, 42, scale=(1.22, 1.1, 1.15), rotation_euler=(0, 0, 0)); key(g, 48, scale=(1, 1, 1)); hop(g, 58, P, 0.3, 3, 9); ease_all(g)
    r1, r2 = (name_row('a', 'BRAIN', 960, 170, 900, 1.6, cr), name_row('b', 'TEASERS', 960, 450, 1240, 1.2, vi, edge='#FFF8EA')) if not BOX else (name_row('a', 'BRAIN', 960, 60, 1300, 1.6, cr), name_row('b', 'TEASERS', 960, 480, 1660, 1.2, vi, edge='#FFF8EA')); shoot(r1, 42, bx, by - 130, 1.6, 14); shoot(r2, 46, bx, by - 130, 1.2, 14)
    C = ('#FF5A4E', '#FFC83D', '#4FB8FF', '#FF6FB5', '#FF8A3C', '#8A5BFF')
    for i in range(14):   # puzzle pieces fly out and land around it
        q = -1 if i % 2 else 1; o = piece('pz%d' % i, shine('pm%d' % i, C[i % 6], 0.35, 0, 0.1), 0.72); o.rotation_mode = 'XYZ'; k = i // 2; x = bx + q * (330 + k * 92 + (i % 3) * 14); y = (940 if not BOX else 1220) - (k % 2) * 70; d = 0.2 - (k % 3) * 0.6; f = 43 + i % 5; key(o, f - 1, scale=(0.001,) * 3); key(o, f, location=at(bx, by - 120, 0.6), scale=(0.5,) * 3, rotation_euler=(0, 0, 0)); key(o, f + 8, location=at((x + bx) / 2, 300, -0.5), scale=(1, 1, 1), rotation_euler=(1, 4 * q, 1)); key(o, f + 18, location=at(x, y, d), rotation_euler=(D(8), D(20 * (i % 5 - 2)), D(12 * q))); hop(o, f + 18, at(x, y, d), 0.3, 1, 9); ease_all(o)
    b = link('lb', None); ball('lg', 0.42, (0, 0, 0), shine('lgm', '#FFE36B', 0.2, 0, 1.0), b).scale = (1, 1, 1.08); cyl('lc', 0.2, 0.34, (0, 0, -0.52), shine('lcm', '#B9C6D6', 0.25, 0.7), (0, 0, 0), 0.04, b); lx, lY = (1560, 640) if not BOX else (1600, 830); show(b, 38, 1.0); b.location = at(lx, lY, 0.8); h = flash('lh', at(lx, lY, 1.4), '#FFF0A8', 1.4, 40, 60, 0.8)
    boom(0, bx, by - 100, 0, 43, 60, (5, 11), (36, 46))


def t_pindrop():
    """A spinning globe takes a dart right in the middle; it stops dead and the name jumps off it."""
    z = room('#FFB02E', '#FFC04D', '#1F6E5A', 960 if not BOX else 1260, cy=640); cr, rd = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('rd', '#E5213F', 0.3, 0, 0.16); gx, gy, R, d = (960, 740, 2.25, 3.0) if not BOX else (960, 960, 2.7, 3.0); F = 34
    g = grp('gl', gx, gy, d); tl = link('tl', None); tl.parent = g; tl.rotation_euler = (D(14), D(18), 0); s = link('sp', None); s.parent = tl; s.rotation_mode = 'XYZ'; ball('se', R, (0, 0, 0), shine('sem', '#2E9BE8', 0.3, 0, 0.14), s); ln = shine('lnm', '#6CCB57', 0.6, 0, 0.12); rn = random.Random(11)
    for i in range(13):   # made-up land
        u, v = rn.uniform(-0.75, 0.8), i * 2 * PI / 13 + rn.uniform(-0.2, 0.2); r_ = math.sqrt(1 - u * u); c = Vector((r_ * math.cos(v), r_ * math.sin(v), u))
        for k in range(5):
            o = ball('ld%d%d' % (i, k), R * rn.uniform(0.14, 0.27), (0, 0, 0), ln, s); p = (c + Vector((rn.uniform(-0.2, 0.2), rn.uniform(-0.2, 0.2), rn.uniform(-0.16, 0.16)))).normalized(); o.location = p * R * 0.965; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = p.to_track_quat('Z', 'Y'); o.scale = (1, 1, 0.22)
    cyl('ax', 0.07, R * 2.5, (0, 0, 0), shine('axm', '#B9752B', 0.3, 0.3), (0, 0, 0), 0.02, tl); key(s, 0, rotation_euler=(0, 0, -14)); key(s, F, rotation_euler=(0, 0, -1.2)); key(s, F + 4, rotation_euler=(0, 0, -0.95)); key(s, F + 10, rotation_euler=(0, 0, -1.0)); ease_all(s, 'LINEAR')
    key(g, 0, location=at(gx, gy + 1300, d)); key(g, 10, location=at(gx, gy - 30, d)); key(g, 14, location=at(gx, gy, d)); key(g, F, scale=(1, 1, 1)); key(g, F + 3, scale=(1.08, 0.9, 0.9)); key(g, F + 8, scale=(0.97, 1, 1.05)); key(g, F + 13, scale=(1, 1, 1)); ease_all(g)
    t = link('dt', None); t.rotation_mode = 'XYZ'; cone('dp', 0.07, 0.5, (0, 0.25, 0), shine('dpm', '#DCE6F2', 0.2, 0.7), (-PI / 2, 0, 0), t); cyl('db', 0.16, 0.9, (0, -0.4, 0), rd, parent=t); cyl('ds', 0.07, 0.8, (0, -1.1, 0), shine('dsm', '#2B2350', 0.4), parent=t)
    for i in range(2):   # the flights, a cross round the shaft
        rbox('df%d' % i, (1.0, 0.75, 0.05) if i else (0.05, 0.75, 1.0), (0, -1.5, 0), shine('dfm%d' % i, '#FFC83D' if i else '#FFF8EA', 0.4, 0, 0.12), 0.02, t, sub=False)
    hit = at(gx + 60, gy - (110 if not BOX else 60), d - R - 0.1); key(t, F - 12, location=at(2300, 60, -6), rotation_euler=(D(-8), 0, D(48)), scale=(1.25,) * 3); key(t, F, location=hit, rotation_euler=(D(14), 0, D(30)))
    for j in range(6):
        key(t, F + 2 + j * 2, rotation_euler=(D(14 + (5 - j) * (1.6 if j % 2 else -1.6)), 0, D(30)))
    ease_all(t); r1, r2 = (name_row('a', 'MAP', 500, 250, 740, 1.0, cr), name_row('b', 'DART', 1400, 250, 830, 1.0, rd, edge='#FFF8EA')) if not BOX else (name_row('a', 'MAP', 960, 60, 900, 1.0, cr), name_row('b', 'DART', 960, 420, 1240, 0.4, rd, edge='#FFF8EA')); shoot(r1, F + 2, gx, gy - 100, 1.0, 14, 1.0, 0.2); shoot(r2, F + 6, gx, gy - 100, 1.0 if not BOX else 0.4, 14, 1.0, 0.2)
    for i in range(3):
        o = torus('wv%d' % i, 0.6, 0.06, hit + Vector((0, -0.1, 0)), flat_mat('wm%d' % i, '#FFF8EA', 1.2)); no_light(o); key(o, F + i * 4 - 1, scale=(0.001,) * 3); key(o, F + i * 4, scale=(0.3,) * 3); key(o, F + i * 4 + 14, scale=(3.0,) * 3); key(o, F + i * 4 + 15, scale=(0.001,) * 3); ease_all(o, 'LINEAR')
    boom(0, gx, gy - 100, -0.6, F, 70, (5, 11), (36, 54))


# ---- Batch 5: the mystery pack (19 Dec) ---------------------------------------------------------------------------------
# On a box keep the name between about y 30 and y 1000: the logo sits above it and the tagline covers the bottom.

def t_imposter():
    """A tidy wall of matching blocks; a wrecking ball with a very pleased face swings straight through it."""
    z = room('#8A5BFF', '#9A6DFF', '#2B1D78', 960 if not BOX else 1260, cy=520); cr, rd = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('rd', '#FF4B45', 0.3, 0, 0.18); F = 34; C = [shine('bk%d' % i, c, 0.4, 0, 0.12) for i, c in enumerate(('#2ED3B7', '#26BFA6'))]
    s = px_size(150, 3.0); n = 0; NX, rows = (9, (640, 790, 940)) if not BOX else (10, (790, 940, 1090, 1240))
    for j, y in enumerate(rows):
        for i in range(NX):
            x = 960 + (i - (NX - 1) / 2) * 168; o = rbox('w%d' % n, (s * 1.04, 0.8, s * 0.94), (0, 0, 0), C[(i + j) % 2], 0.08, None, sub=False); P = at(x, y, 3.0); hit = abs(x - 960) < 360
            key(o, 1 + i + j * 2, location=P + Vector((0, 0, 9))); key(o, 9 + i + j * 2, location=P); key(o, F - 1, location=P, rotation_euler=(0, 0, 0))
            if hit:
                v = Vector(((x - 960) / 45 + random.uniform(-1, 1), random.uniform(-7, -3), random.uniform(4, 10))); fly(o, F, P, v, 40, 8, 0, 1.4, n)
            else:
                key(o, F + 3, location=P + Vector((0.12 if x > 960 else -0.12, 0.1, 0)), rotation_euler=(0, D(6 if n % 2 else -6), 0)); key(o, F + 9, location=P, rotation_euler=(0, D(3 if n % 2 else -3), 0)); ease_all(o)
            n += 1
    b = link('wb', None); b.rotation_mode = 'XYZ'; by = 800 if not BOX else 960; r = 1.25; ball('wbb', r, (0, 0, 0), shine('wbm', '#FF8A2E', 0.2, 0.1, 0.12), b); torus('wbt', 0.26, 0.09, (0, 0, r + 0.15), shine('stm', '#DCE6F2', 0.2, 0.7), parent=b); dk, wh = mat('dk', '#1B1630', 0.2), shine('wh', '#FFFFFF', 0.4, 0, 0.1)
    for k in range(14):
        o = torus('ch%d' % k, 0.2, 0.065, (0, 0, r + 0.5 + k * 0.34), bpy.data.materials['stm'], (PI / 2, 0, PI / 2 if k % 2 else 0), b); o.scale = (0.8, 1.15, 1)
    for q in (-1, 1):
        ball('we%d' % q, 0.34, (q * 0.42, -1.05, 0.28), wh, b).scale = (0.9, 0.55, 1.1); ball('wp%d' % q, 0.16, (q * 0.36, -1.24, 0.26), dk, b)
    slab('wm', [(0.5 * math.cos(t), 0.42 * math.sin(t)) for t in (PI + i * PI / 12 for i in range(13))], 0.1, dk, b, (0, -1.16, -0.2), 0.03)
    key(b, 14, location=at(960, by - 1500, 12), rotation_euler=(0, 0, 0)); key(b, 20, location=at(960, by - 900, 11)); key(b, F, location=at(960, by, 2.4)); key(b, F + 8, location=at(960, by - 60, -0.6)); key(b, F + 18, location=at(960, by, 0.8), rotation_euler=(0, D(6), 0)); key(b, F + 28, location=at(960, by - 10, -0.4), rotation_euler=(0, D(-6), 0)); key(b, F + 40, location=at(960, by, 0.2), rotation_euler=(0, D(4), 0)); key(b, 89, location=at(960, by, 0), rotation_euler=(0, D(-3), 0)); ease_all(b)
    r1, r2 = (name_row('a', 'CATEGORY', 960, 170, 1180, -1.2, cr, tilt=2), name_row('b', 'CRASHER', 960, 450, 1300, -1.6, rd, edge='#FFF8EA', tilt=9)) if not BOX else (name_row('a', 'CATEGORY', 960, 60, 1600, -1.2, cr, tilt=2), name_row('b', 'CRASHER', 960, 440, 1600, -1.6, rd, edge='#FFF8EA', tilt=9)); slam_in(r1, 8, -1.2, 2); shoot(r2, F + 1, 960, by - 60, -1.6, 14)
    flash('im', at(960, by, 0.4), '#FFF3C4', px_size(700, 0.4), F, 12, 1.1); boom(0, 960, by - 60, -0.4, F, 70, (6, 12), (36, 54))


def t_bluffcards():
    """Eight cards lie face down; they turn over one by one to spell the name, and the last one is a joker's grin."""
    room('#1FA971', '#2BBB80', None, cy=540); R_ = (('FACE', 285, 1380, 1.6), ('DOWN', 795, 1380, 1.6)) if not BOX else (('FACE', 210, 1560, 1.6), ('DOWN', 800, 1560, 1.6)); n = 0; ink = (shine('ir', '#E5213F', 0.3, 0, 0.12), shine('ik', '#14123A', 0.3)); B = ('#5B4BD6', '#E5327A')
    for j, (text, y, w_, d) in enumerate(R_):
        st = w_ / 4; w = px_size(st * 0.86, d); h = w * (1.3 if not BOX else 1.42)
        for i, ch in enumerate(text):
            x = 960 + (i - 1.5) * st; g = link('g%d' % n, None); g.rotation_mode = 'XYZ'; c = card('c%d' % n, g, w, h, back=B[(i + j) % 2]); l = word('l%d' % n, ch, w * 1.06, (0, -0.09, 0), ink[(i + j) % 2], 0.03); l.parent = c
            for q in (-1, 1):   # pips in two corners
                o = slab('pp%d%d' % (n, q), heart_pts(w * 0.07) if (i + j) % 2 == 0 else dia_pts(w * 0.085), 0.02, ink[(i + j) % 2], c, (q * w * 0.38, -0.04, -q * h * 0.41), 0)
            t = D((-5, 3, -3, 5)[i] * (1 if j == 0 else -1)); f0 = n * 2; f = 28 + n * 5; P = at(x, y, d); key(g, f0, location=at(960, 1900, -3), rotation_euler=(0, t + 3, PI)); key(g, f0 + 10, location=P, rotation_euler=(0, t, PI)); key(g, f, location=P, rotation_euler=(0, t, PI)); key(g, f + 5, location=at(x, y - 50, d - 1.6), rotation_euler=(0, t, D(90))); key(g, f + 10, location=P, rotation_euler=(0, t, D(-12))); key(g, f + 14, rotation_euler=(0, t, 0)); k = 76 + i; key(g, k, location=P); key(g, k + 4, location=P + Vector((0, 0, 0.22))); key(g, k + 9, location=P); ease_all(g); n += 1
    for i in range(16):   # suits float behind
        x, y = random.uniform(0, 1920), random.uniform(20, 1060) if not BOX else random.uniform(-400, 1480); o = slab('su%d' % i, (heart_pts if i % 2 else dia_pts)(0.5), 0.1, shine('sum%d' % (i % 2), '#178A5B', 0.6, 0, 0.1) if i < 2 else bpy.data.materials['sum%d' % (i % 2)], None, (0, 0, 0)); key(o, 0, location=at(x, y, 6), rotation_euler=(0, 0, 0)); key(o, 90, location=at(x, y - 90, 6), rotation_euler=(0, D(40 if i % 2 else -40), 0)); ease_all(o, 'LINEAR')
    boom(0, 960, 540, -0.4, 72, 60, (5, 11), (26, 40))


def t_mystery():
    """The great diamond turns on its cushion under crossing searchlights while a masked fox eyes it from the corner."""
    z = room('#3B2A9E', '#4632B2', '#1C1350', 960 if not BOX else 1260, cy=250 if not BOX else 200, emit=0.35); dm = shine('dm', '#8FE3FF', 0.03, 0.3, 0.5); cr, bl = shine('cr', '#FFF8EA', 0.4, 0, 0.18), shine('bl', '#5CD6FF', 0.2, 0.1, 0.3); gx, gy, s = (960, 235, 1.5) if not BOX else (960, 130, 1.75)
    mo = flash('moon', at(gx, gy + 20, 7.5), '#FFE9A8', 1, 0, 90, 0.9); mo.animation_data_clear(); mo.scale = (px_size(560 if not BOX else 760, 7.5),) * 3; M = ball('mn', 2.5 if not BOX else 3.1, at(gx, gy + 20, 7.2), shine('mnm', '#FFD76A', 0.9, 0, 0.5)); M.scale = (1, 0.2, 1)
    bm = beam_mat('bm', '#BFE6FF', 0.4, 13)
    for i, (x, a0, a1) in enumerate(((80, 46, 20), (1840, -46, -20), (500, 8, 30), (1420, -8, -30))):
        g = grp('sl%d' % i, x, 1080 if not BOX else 1480, 6.0); o = slab('slb%d' % i, [(-0.12, 0), (0.12, 0), (1.5, 13), (-1.5, 13)], 0.001, bm, g, bevel=0); no_light(o); g.rotation_mode = 'XYZ'
        for k, f in enumerate((0, 24, 46, 68, 90)):
            key(g, f, rotation_euler=(0, D(a0 if k % 2 else a1), 0))
        ease_all(g)
    g = gem('gm', s, dm); g.rotation_mode = 'XYZ'; key(g, 4, location=at(gx, gy + 1200, 1.8), scale=(0.4,) * 3, rotation_euler=(D(14), 0, 0)); key(g, 26, location=at(gx, gy - 50, 1.8), scale=(1.1,) * 3); key(g, 34, location=at(gx, gy, 1.8), scale=(1, 1, 1)); key(g, 89, location=at(gx, gy, 1.8), rotation_euler=(D(14), 0, D(300))); ease_all(g)
    ray_fan(gx, gy, 3.0, 16, 5.2, beam_mat('rf', '#9FE4FF', 0.34, 5.2), 28, 60); flash('fl', at(gx, gy, 0.4), '#FFFFFF', px_size(620, 0.4), 30, 14, 1.2)
    if BOX:
        r0 = name_row('t', 'THE', 390, 590, 400, 1.2, cr, tilt=3); r1 = name_row('a', 'MOON', 1170, 580, 1000, 1.2, cr, tilt=5); r2 = name_row('b', 'DIAMOND', 960, 920, 1620, 0.8, bl, edge='#14123A', tilt=5)
    else:
        r0 = name_row('t', 'THE', 520, 600, 270, 1.2, cr, tilt=3); r1 = name_row('a', 'MOON', 1060, 590, 700, 1.2, cr, tilt=5); r2 = name_row('b', 'DIAMOND', 960, 850, 1220, 0.8, bl, edge='#14123A', tilt=5)
    slam_in(r0, 34, 1.2, 1); slam_in(r1, 38, 1.2, 2); slam_in(r2, 46, 0.8, 2, 1300)
    for q, kd, f in ((1, 'fox', 40), (-1, 'panda', 54)):   # two suspects
        x, y = (960 + q * 800, 900) if not BOX else (960 + q * 730, 240); c = critter('su%d' % q, kd, 0.66 if not BOX else 0.75); c.rotation_mode = 'XYZ'; ms = mask('sm%d' % q, shine('smm%d' % q, '#E5327A' if q > 0 else '#2ED3B7', 0.3, 0.1, 0.1), c); u_ = 0.66 if not BOX else 0.75; ms.location = (0, -0.98 * u_, 0.15 * u_); ms.scale = (1.2 * u_, 0.75 * u_, 1.06 * u_)
        x0 = x + q * 500; key(c, f, location=at(x0, y, 0.6), rotation_euler=(0, 0, 0)); key(c, f + 8, location=at(x, y, 0.6), rotation_euler=(0, D(-q * 16), 0)); key(c, f + 16, rotation_euler=(0, D(-q * 12), D(-q * 24))); key(c, f + 24, rotation_euler=(0, D(-q * 12), D(q * 20))); key(c, 86, rotation_euler=(0, D(-q * 10), D(-q * 14))); ease_all(c)
    for i in range(12):   # glints
        o = slab('gl%d' % i, star_pts(0.4, 4, 0.14), 0.01, flat_mat('glm', '#FFFFFF', 1.6) if i == 0 else bpy.data.materials['glm'], None, at(gx + random.uniform(-240, 240), gy + random.uniform(-190, 190), 0.0), 0); no_light(o); o.scale = (0.001,) * 3; k = 34 + i * 4.5; key(o, k - 1, scale=(0.001,) * 3); key(o, k + 4, scale=(1, 1, 1)); key(o, k + 9, scale=(0.001,) * 3); ease_all(o)


def t_wordhunt():
    """Half the screen is a bonfire, half is a blizzard; a thermometer between them can't make up its mind."""
    room('#FF7A2E', '#FF9440', None, cy=300, cx=500); hot, cold = shine('hot', '#FFD23F', 0.3, 0, 0.3), shine('cold', '#BFEDFF', 0.12, 0.1, 0.25)
    T, B = (0, 1080) if not BOX else (-420, 1500); tx, bx = (1300, 620) if not BOX else (1800, 120); dd = 7.5; P = [at(tx, T - 60, dd), at(2300, T - 60, dd), at(2300, B + 60, dd), at(bx, B + 60, dd)]
    blu = slab('blu', [(p.x, p.z) for p in P], 0.1, shine('blm', '#2E86E8', 0.8, 0, 0.4), None, (0, dd, 0), 0); 
    Q = [at(tx - 22, T - 60, dd - 0.2), at(tx + 22, T - 60, dd - 0.2), at(bx + 22, B + 60, dd - 0.2), at(bx - 22, B + 60, dd - 0.2)]; slab('ln', [(p.x, p.z) for p in Q], 0.1, shine('lnm', '#FFF8EA', 0.5, 0, 0.5), None, (0, dd - 0.2, 0), 0)
    r1, r2 = (name_row('a', 'WARMER', 700, 300, 1120, 1.4, hot, edge='#B3201F', tilt=5), name_row('b', 'COLDER', 1220, 790, 1120, 1.4, cold, edge='#123A8A', tilt=5)) if not BOX else (name_row('a', 'WARMER', 960, 170, 1560, 1.4, hot, edge='#B3201F', tilt=5), name_row('b', 'COLDER', 960, 880, 1560, 1.4, cold, edge='#123A8A', tilt=5))
    for i, (g, x, y, t) in enumerate(r1):   # warm letters rise on flames
        k = 8 + i * 2; key(g, k, location=at(x, y + 1000, 1.4), rotation_euler=(0, t * 5, 0)); key(g, k + 10, location=at(x, y - 50, 1.4), rotation_euler=(0, -t, 0)); key(g, k + 15, location=at(x, y, 1.4), rotation_euler=(0, t, 0))
        for j, f in enumerate(range(44, 90, 8)):
            key(g, f, scale=(1, 1, 1.06 if (i + j) % 2 else 0.97))
        ease_all(g); fh = px_size(150 if not BOX else 200, 1.9)
        for q, (dx, s, c) in enumerate(((-0.3, 0.8, '#FF5A1F'), (0.28, 1.0, '#FF5A1F'), (0, 0.72, '#FFC02E'))):
            fl = link('f%d%d' % (i, q), None); fl.parent = None; sl = slab('fs%d%d' % (i, q), [(0, -0.1), (0.42, 0.1), (0.46, 0.5), (0.2, 0.95), (0.22, 1.3), (-0.12, 1.0), (-0.22, 1.2), (-0.46, 0.5), (-0.42, 0.1)], 0.1, shine('fm%d' % (q // 2), c, 0.5, 0, 0.7) if i == 0 and q != 1 else bpy.data.materials['fm%d' % (q // 2)], fl, (0, 0, 0), 0.04); fl.location = at(x + dx * 190, y - (40 if not BOX else 55), 2.1 - q * 0.12)
            key(fl, k + 10, scale=(0.001,) * 3)
            for j, f in enumerate(range(k + 18, 92, 5)):
                key(fl, f, scale=(s * fh, 1, s * fh * (1.15 if (i + j + q) % 2 else 0.82)), rotation_euler=(0, D(7 if (j + q) % 2 else -7), 0))
            ease_all(fl)
    sn = shine('sn', '#FFFFFF', 0.9, 0, 0.25)
    for i, (g, x, y, t) in enumerate(r2):   # cold letters drop, freeze and shiver, with snow on top
        k = 26 + i * 2; key(g, k, location=at(x, y - 1500, 1.4), rotation_euler=(0, t * 4, 0)); key(g, k + 9, location=at(x, y, 1.4), rotation_euler=(0, t, 0), scale=(1, 1, 1)); key(g, k + 11, scale=(1.15, 1, 0.84)); key(g, k + 15, scale=(1, 1, 1))
        for j, f in enumerate(range(54, 90, 2)):
            key(g, f, location=at(x + (4 if (i + j) % 2 else -4), y, 1.4))
        ease_all(g); c = face_of(g); bpy.context.view_layer.update(); w, h = c.dimensions.x, c.dimensions.y
        for q in range(4):
            o = ball('sn%d%d' % (i, q), w * (0.19 if q in (1, 2) else 0.14), ((-0.33 + q * 0.22) * w, 0.05, h * 0.5), sn, g); o.scale = (1.25, 1, 0.62)
    ice = shine('ice', '#EAF8FF', 0.2, 0, 0.5)
    for i in range(26):
        o = flake('fk%d' % i, random.uniform(0.2, 0.5), ice); x, y = random.uniform(1150, 1950), random.uniform(-200, 900); 
        if BOX:
            x, y = random.uniform(600, 1950), random.uniform(500, 1400)
        key(o, 0, location=at(x + 60, y - 300, 4), rotation_euler=(0, 0, 0)); key(o, 90, location=at(x - 40, y + 260, 4), rotation_euler=(0, D(160), 0)); ease_all(o, 'LINEAR')
    em = flat_mat('em', '#FFE08A', 1.8)
    for i in range(40):
        o = ball('em%d' % i, random.uniform(0.03, 0.09), (0, 0, 0), em); no_light(o); x, y = random.uniform(0, 900), random.uniform(300, 1300); key(o, 0, location=at(x, y, 3)); key(o, 45, location=at(x + 50, y - 400, 3)); key(o, 90, location=at(x - 20, y - 900, 3)); ease_all(o, 'LINEAR')


def t_dares():
    """A hand whips the tablecloth out from under a tower of cups. Everything wobbles. Nothing falls."""
    z = room('#FF5A8A', '#FF6F99', '#5B1F8A', 960 if not BOX else 1260, cy=420); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('yl', '#FFC83D', 0.3, 0, 0.16); ty = 850 if not BOX else 1060; F = 34; wood = shine('wd', '#B5652B', 0.4, 0, 0.08)
    tb = grp('tb', 960, ty, 2.0); W = px_size(1100 if not BOX else 1250, 2.0); rbox('tt', (W, 2.4, 0.22), (0, 0, -0.12), wood, 0.06, tb, sub=False)
    for q in (-1, 1):
        rbox('tl%d' % q, (0.26, 0.3, 3), (q * W * 0.42, -0.8, -1.6), wood, 0.05, tb, sub=False)
    cl = link('cl', None); rd, wh = shine('crd', '#E5213F', 0.7, 0, 0.1), shine('cwh', '#FFF8EA', 0.7, 0, 0.1); N = 12; u = (W + 0.1) / N
    for i in range(N):   # a checked cloth: top and front drop
        for j in range(4):
            rbox('ct%d%d' % (i, j), (u, 0.62, 0.04), ((i - N / 2 + 0.5) * u, -0.93 + j * 0.62, 0.02), rd if (i + j) % 2 else wh, 0.0, cl, sub=False)
        for j in range(2):
            rbox('cd%d%d' % (i, j), (u, 0.05, 0.5), ((i - N / 2 + 0.5) * u, -1.27, -0.25 - j * 0.5), rd if (i + j) % 2 == 0 else wh, 0.0, cl, sub=False)
    P = at(960, ty, 2.0); key(cl, 0, location=P, scale=(1, 1, 1)); key(cl, F, location=P, rotation_euler=(0, 0, 0)); key(cl, F + 6, location=P + Vector((11, -1, 1.2)), rotation_euler=(0, D(-12), 0), scale=(0.8, 1, 1)); key(cl, F + 10, location=P + Vector((24, -2, 3)), rotation_euler=(0, D(-40), 0)); ease_all(cl, 'LINEAR')
    h = open_hand('hd', mat('hdm', '#2ED3B7', 0.6, 0.2)); h.rotation_mode = 'XYZ'; ex = 960 + (560 if not BOX else 640); h.scale = (1.5,) * 3; R_ = (0, D(-82), 0); key(h, 6, location=at(ex + 900, ty + 40, 0.2), rotation_euler=R_); key(h, 18, location=at(ex + 40, ty + 60, 0.2)); key(h, 24, location=at(ex + 10, ty + 60, 0.2)); key(h, F, location=at(ex + 30, ty + 50, 0.2)); key(h, F + 6, location=at(ex + 1300, ty - 60, 0.0)); ease_all(h)
    C = ('#FFC83D', '#2ED3B7', '#4FB8FF', '#FF8A3C', '#8A5BFF', '#FFC83D'); k = 0; s = 1.0 if not BOX else 0.98; H = 0.82 * s; tw = link('tw', None); tw.rotation_mode = 'XYZ'; tw.location = at(960, ty, 2.0) + Vector((0, -0.2, 0.05))
    for j, cnt in enumerate((3, 2, 1)):
        for i in range(cnt):
            c = cone('cp%d' % k, 0.46 * s, H, ((i - (cnt - 1) / 2) * 1.0 * s, 0, H / 2 + j * H), shine('cpm%d' % k, C[k], 0.3, 0, 0.14), (0, 0, 0), tw, 0.34 * s, 40); torus('cr%d' % k, 0.46 * s, 0.045 * s, ((i - (cnt - 1) / 2) * 1.0 * s, 0, j * H + 0.04), cr, (0, 0, 0), tw); k += 1
    for j, f in enumerate(range(F, 72, 5)):
        key(tw, f, rotation_euler=(0, D((9 - j * 1.1) * (1 if j % 2 else -1)) if j else 0, 0))
    key(tw, 76, rotation_euler=(0, 0, 0)); ease_all(tw)
    r1, r2 = (name_row('a', 'PULL IT', 520, 240, 800, 1.2, cr, tilt=5), name_row('b', 'OFF!'[:3], 1440, 240, 640, 1.2, yl, tilt=8)) if not BOX else (name_row('a', 'PULL IT', 960, 60, 1460, 1.6, cr, tilt=5), name_row('b', 'OFF', 960, 400, 880, 2.6, yl, tilt=8)); slam_in(r1, 8, 1.2 if not BOX else 1.6, 2); d2 = 1.2 if not BOX else 2.6
    for i, (g, x, y, t) in enumerate(r2):   # OFF is dragged in by the cloth's wind
        f = F + 8 + i * 3; key(g, f, location=at(x - 2400, y, d2), rotation_euler=(0, D(-30), 0)); key(g, f + 9, location=at(x + 60, y, d2), rotation_euler=(0, D(22), 0)); key(g, f + 14, location=at(x - 12, y, d2), rotation_euler=(0, D(-9), 0)); key(g, f + 18, location=at(x, y, d2), rotation_euler=(0, t, 0)); ease_all(g)
    boom(0, 960, ty - 300, 0, 66, 70, (5, 11), (26, 42))


def t_cookiejar():
    """A hand sneaks into the jar, a torch beam catches it with a cookie, and the name is baked behind it."""
    z = room('#2E9BE8', '#45A9F0', '#7A3A1C', 960 if not BOX else 1260, cy=480); dm, cm = shine('dough', '#E2A256', 0.8, 0, 0.08), mat('choc', '#4A2A18', 0.6); cr, rd = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('rd', '#E5213F', 0.3, 0, 0.16); gl = mat('gl', '#DDF3FF', 0.05, 0, 0.2)
    jx, jy, R, H = (430, 690, 1.65, 2.7) if not BOX else (960, 1010, 1.65, 2.2); j = grp('jar', jx, jy, 2.0); j.rotation_mode = 'XYZ'; cyl('jb', R, H, (0, 0, 0), gl, (0, 0, 0), 0.35, j); torus('jr', R * 0.86, 0.11, (0, 0, H / 2 + 0.05), mat('jrm', '#EAF8FF', 0.15, 0, 0.75), (0, 0, 0), j); torus('jt', R * 0.95, 0.06, (0, 0, -H / 2 + 0.1), bpy.data.materials['jrm'], (0, 0, 0), j)
    rn = random.Random(3)
    for i in range(34):
        a_ = rn.uniform(0, 2 * PI); r_ = math.sqrt(rn.random()) * R * 0.66; c = cookie('in%d' % i, 0.42, dm, cm); c.parent = j; c.location = (r_ * math.cos(a_), r_ * math.sin(a_), -H / 2 + 0.35 + i / 34 * H * 0.66); c.rotation_euler = (rn.uniform(-0.9, 0.9), rn.uniform(0, 3), rn.uniform(-0.7, 0.7))
    top = jy - (H / 2) / px_size(1, 2.0); lid = link('lid', None); lid.rotation_mode = 'XYZ'; cyl('li', R * 0.92, 0.3, (0, 0, 0), rd, (0, 0, 0), 0.1, lid); ball('lk', 0.28, (0, 0, 0.36), shine('lkm', '#FFC83D', 0.25, 0, 0.1), lid)
    ly = z; key(lid, 8, location=at(jx, top - 14, 2.0), rotation_euler=(0, 0, 0)); key(lid, 11, rotation_euler=(0, D(5), 0)); key(lid, 14, rotation_euler=(0, D(-5), 0)); key(lid, 22, location=at(jx + 330, top - 190, 1.2), rotation_euler=(0, D(50), 0)); rest = at(jx + (330 if not BOX else 560), jy + (190 if not BOX else 160), 1.2); key(lid, 32, location=rest, rotation_euler=(0, D(112), 0)); key(lid, 38, rotation_euler=(0, D(100), 0)); key(lid, 43, rotation_euler=(0, D(106), 0)); ease_all(lid)
    h = open_hand('hd', mat('hdm', '#8A5BFF', 0.6, 0.2)); h.rotation_mode = 'XYZ'; h.scale = (1.35,) * 3; arm = rbox('ha', (0.42, 0.25, 7), (0, 0, -4), bpy.data.materials['hdm'], 0.12, h, sub=False); ck = cookie('ck', 0.5, dm, cm); ck.parent = h; ck.location = (0.05, -0.28, 0.62); Z = jy - 160   # reaches down from above
    key(h, 16, location=at(jx - 60, -900 - (420 if BOX else 0), 1.9), rotation_euler=(0, PI, 0)); key(h, 28, location=at(jx, Z, 1.9)); key(h, 33, location=at(jx, Z + 20, 1.9)); key(ck, 31, scale=(0.001,) * 3); key(ck, 32, scale=(1, 1, 1)); ease_all(ck, 'CONSTANT'); hy = top - (270 if not BOX else 210); key(h, 42, location=at(jx, hy, 1.6), rotation_euler=(0, PI, 0))
    for q, f in enumerate(range(46, 90, 3)):   # caught: it freezes and trembles
        key(h, f, location=at(jx + (5 if q % 2 else -5), hy, 1.6), rotation_euler=(0, PI + D(2 if q % 2 else -2), 0))
    ease_all(h); fl = flash('spot', at(jx, hy - 10, 3.4), '#FFF6C8', 1, 0, 90, 1.0); fl.animation_data_clear(); r_ = px_size(330, 3.4); key(fl, 44, scale=(0.001,) * 3); key(fl, 46, scale=(r_ * 1.2,) * 3); key(fl, 50, scale=(r_,) * 3); ease_all(fl)
    if BOX:
        r0, r1, r2 = name_row('t', 'THE', 380, 10, 330, 1.2, cr, tilt=3), name_row('a', 'COOKIE', 960, 270, 1600, 0.4, dm, edge='#FFF8EA', tilt=6), name_row('b', 'JAR', 960, 1010, 800, -0.4, rd, edge='#FFF8EA', tilt=5); D3 = (1.2, 0.4, -0.4)
    else:
        r0, r1, r2 = name_row('t', 'THE', 1260, 150, 300, 1.2, cr, tilt=3), name_row('a', 'COOKIE', 1290, 420, 1080, 1.2, dm, edge='#FFF8EA', tilt=6), name_row('b', 'JAR', 1290, 760, 720, 1.2, rd, edge='#FFF8EA', tilt=5); D3 = (1.2, 1.2, 1.2)
    for g, x, y, t in r1:   # chocolate chips in the letters
        c = face_of(g); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); ev = c.evaluated_get(dg); k = 0
        for q in range(60):
            px, py = random.uniform(-0.46, 0.46) * c.dimensions.x, random.uniform(-0.46, 0.46) * c.dimensions.y; mid = sum((Vector(b) for b in c.bound_box), Vector()) / 8; hit, lo, _, _ = ev.ray_cast(Vector((mid.x + px, mid.y + py, 5)), Vector((0, 0, -1)))
            if hit and k < 9:
                w = c.matrix_basis @ lo; ball('chp%s%d' % (g.name, k), c.dimensions.y * 0.052, w, cm, g); k += 1
    slam_in(r0, 46, D3[0], 1); slam_in(r1, 50, D3[1], 2); slam_in(r2, 60, D3[2], 2, 1300); boom(0, jx, hy, 0.6, 46, 40, (4, 9), (30, 44))


# ---- Batch 6: Showtime, Tucked Away and Crowded Floe (19 Dec) -----------------------------------------------------------

def pic_frame(nm, W, H, gd, canvas, t=0.36):
    """A fat gold picture frame round a canvas, facing the camera."""
    g = link(nm, None); g.rotation_mode = 'XYZ'; rbox(nm + 'c', (W, 0.1, H), (0, 0.25, 0), canvas, 0.02, g, sub=False)
    for q in (-1, 1):
        rbox(nm + 'v%d' % q, (t, 0.5, H + t), (q * W / 2, 0, 0), gd, 0.12, g, sub=False); rbox(nm + 'h%d' % q, (W + t, 0.5, t), (0, 0, q * H / 2), gd, 0.12, g, sub=False)
        for r_ in (-1, 1):
            ball(nm + 'b%d%d' % (q, r_), t * 0.8, (q * W / 2, -0.1, r_ * H / 2), gd, g)
    return g


def t_caption():
    """A very serious cat portrait, until a boxing glove on a spring punches out of the frame: that's the punchline."""
    z = room('#4B6BFF', '#5C7AFF', '#1E1B6B', 960 if not BOX else 1260, cy=460); gd, cr, yl, rd = shine('gd', '#F0A91F', 0.25, 0.5, 0.1), shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('yl', '#FFC83D', 0.3, 0, 0.16), shine('rd', '#E5213F', 0.2, 0, 0.12); F = 36
    fx, fy, W, H = (440, 480, 3.7, 4.2) if not BOX else (960, 930, 4.4, 3.4); g = pic_frame('fr', W, H, gd, shine('cv', '#2ED3B7', 0.7, 0, 0.12)); key(g, 1, location=at(fx, fy - 1800, 2.0)); key(g, 11, location=at(fx, fy, 2.0), rotation_euler=(0, D(4), 0)); key(g, 16, rotation_euler=(0, D(-3), 0)); key(g, 21, rotation_euler=(0, 0, 0))
    key(g, F, rotation_euler=(0, 0, 0)); key(g, F + 3, rotation_euler=(0, D(-9), 0)); key(g, F + 9, rotation_euler=(0, D(6), 0)); key(g, F + 15, rotation_euler=(0, D(-4), 0)); key(g, F + 22, rotation_euler=(0, D(2), 0)); ease_all(g)
    s = 1.0 if not BOX else 0.88; c = critter('ca', 'cat', s); c.parent = g; c.rotation_mode = 'XYZ'; c.location = (0 if not BOX else -0.95, -0.1, 0.15); bd = ball('cb', s * 1.2, (0, 0.2, -s * 1.5), mat('cbm', '#2B2350', 0.8, 0.2), c); bd.scale = (1.1, 0.45, 0.75); dk = mat('dk', '#14123A', 0.4)
    for q in (-1, 1):   # a bow tie
        o = cone('bt%d' % q, 0.24 * s, 0.4 * s, (q * 0.2 * s, -0.75 * s, -s * 0.98), rd, (0, D(q * -90), 0), c, 0.04)
    cyl('ht', 0.42 * s, 0.6 * s, (0, 0, s * 1.2), dk, (0, 0, 0), 0.04, c); cyl('hb', 0.72 * s, 0.08, (0, 0, s * 0.92), dk, (0, 0, 0), 0.02, c); cyl('hr', 0.43 * s, 0.14, (0, 0, s * 1.02), rd, (0, 0, 0), 0.01, c)
    key(c, F, rotation_euler=(0, 0, 0)); key(c, F + 4, rotation_euler=(0, D(-14), D(34))); key(c, 70, rotation_euler=(0, D(-9), D(28))); key(c, 82, rotation_euler=(0, D(6), D(20))); ease_all(c)
    # the glove: a coil that stretches out of the canvas to the right
    b = link('sp', None); b.rotation_mode = 'XYZ'; sx, sy = (fx + 130, fy + 190) if not BOX else (fx + 130, fy + 90); b.location = at(sx, sy, 1.2); b.rotation_euler = (0, D(0 if not BOX else -18), 0); cu = bpy.data.curves.new('coil', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.06; sp = cu.splines.new('POLY'); sp.points.add(140)
    for i in range(141):
        sp.points[i].co = (i / 140, 0.3 * math.cos(i * 0.36), 0.3 * math.sin(i * 0.36), 1)
    co = link('coilo', cu); co.parent = b; co.data.materials.append(shine('cst', '#DCE6F2', 0.2, 0.5)); gl = link('gl', None); gl.parent = b; k = 1.0 if not BOX else 0.95; ball('ga', 0.8 * k, (0.6 * k, 0, 0), rd, gl).scale = (1.15, 0.9, 0.95); o = ball('gt', 0.34 * k, (0.75 * k, -0.6 * k, 0.4 * k), rd, gl); o.scale = (1.4, 0.8, 0.8); cyl('gc', 0.5 * k, 0.4 * k, (-0.15 * k, 0, 0), shine('wh', '#FFF8EA', 0.5), (0, PI / 2, 0), 0.06, gl)
    for f, L in ((F - 1, 0.01), (F + 3, 4.6 if not BOX else 2.6), (F + 8, 2.4 if not BOX else 1.0), (F + 13, 3.5 if not BOX else 1.8), (F + 19, 2.8 if not BOX else 1.3), (F + 26, 3.1 if not BOX else 1.55)):
        key(co, f, scale=(L, 1, 1)); key(gl, f, location=(L, 0, 0))
    key(b, F - 2, scale=(0.001,) * 3); key(b, F - 1, scale=(1, 1, 1)); ease_all(co); ease_all(gl); ease_all(b, 'CONSTANT')
    r1, r2 = (name_row('a', 'PICTURE', 1345, 190, 920, 1.6, cr, tilt=4), name_row('b', 'PUNCHLINE', 1355, 440, 1030, 1.4, yl, tilt=8)) if not BOX else (name_row('a', 'PICTURE', 960, 40, 1400, 1.6, cr, tilt=4), name_row('b', 'PUNCHLINE', 960, 370, 1680, 0.6, yl, tilt=8)); slam_in(r1, 16, 1.6, 2); shoot(r2, F + 3, sx + 420, sy, 1.4 if not BOX else 0.6, 14); boom(0, sx + (420 if not BOX else 250), sy, 0, F + 3, 50, (5, 11), (34, 50)); flash('im', at(sx + (500 if not BOX else 250), sy, -0.6), '#FFF3C4', px_size(380, -0.6), F + 2, 11, 1.3)


def t_describe():
    """One friend describes a rocket in a speech bubble; the other's drawing comes out... close."""
    z = room('#FFC83D', '#FFD155', '#E5327A', 960 if not BOX else 1260, cy=440); cr, vi = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('vi', '#5B2FD6', 0.3, 0, 0.16); dk = mat('dk', '#14123A', 0.5); y0 = 830 if not BOX else 1050; s = 0.95 if not BOX else 0.8
    def rocket(nm, par, k, wob):
        rn = random.Random(5); j = (lambda: rn.uniform(-wob, wob)); P = lambda L: [((x + j()) * k, (zz + j()) * k) for x, zz in L]; M = [shine(nm + 'm%d' % i, c, 0.4, 0, 0.14) for i, c in enumerate(('#E5213F', '#4FB8FF', '#FFC83D', '#FF8A3C'))]
        slab(nm + 'b', P([(-0.3, -0.6), (0.3, -0.6), (0.34, 0.2), (0.2, 0.6), (0, 0.95), (-0.2, 0.6), (-0.34, 0.2)]), 0.08, M[1], par, (0, -0.1, 0), 0.02); slab(nm + 'l', P([(-0.3, -0.1), (-0.65, -0.65), (-0.3, -0.5)]), 0.08, M[0], par, (j(), -0.1, j()), 0.02); slab(nm + 'r', P([(0.3, -0.1), (0.65, -0.65), (0.3, -0.5)]), 0.08, M[0], par, (j(), -0.1, j()), 0.02); slab(nm + 'f', P([(-0.2, -0.65), (0.2, -0.65), (0, -1.15)]), 0.06, M[3], par, (j(), -0.1, 0), 0.02); ball(nm + 'w', 0.17 * k, (j() * 2, -0.16, 0.2 * k + j()), M[2], par).scale = (1, 0.4, 1)
    p = critter('p1', 'frog', s); p.rotation_mode = 'XYZ'; q_ = critter('p2', 'bear', s); q_.rotation_mode = 'XYZ'; xl, xr = (210, 1710) if not BOX else (270, 1650)
    for c, x, col, sg in ((p, xl, '#8A5BFF', 1), (q_, xr, '#2ED3B7', -1)):
        bd = ball(c.name + 'bd', s * 1.15, (0, 0.1, -s * 1.75), mat(c.name + 'bm', col, 0.8, 0.2), c); bd.scale = (1.05, 0.8, 1.1); key(c, 2, location=at(x - sg * 600, y0, 1.0)); key(c, 12, location=at(x + sg * 15, y0, 1.0)); key(c, 16, location=at(x, y0, 1.0), rotation_euler=(0, D(sg * 5), D(sg * 28)))
        for j, f in enumerate(range(22, 88, 6)):
            key(c, f, rotation_euler=(0, D(sg * (9 if j % 2 else 1)), D(sg * 28)))
        ease_all(c)
    bx, by = (570, 660) if not BOX else (580, 800); b = link('bu', None); rbox('bub', (2.5, 0.25, 2.5) if not BOX else (2.2, 0.25, 2.2), (0, 0, 0), shine('bum', '#FFF8EA', 0.5, 0, 0.14), 0.4, b, sub=False); slab('but', [(-1.0, 1.0), (-1.0, 0.25), (-1.85, 0.5)], 0.2, bpy.data.materials['bum'], b, (0, 0, 0), 0.02); rocket('ra', b, 1.0 if not BOX else 0.88, 0); key(b, 16, location=at(bx - 160, by + 60, 1.2), scale=(0.001,) * 3); key(b, 23, location=at(bx, by, 1.2), scale=(1.12,) * 3); key(b, 28, scale=(1, 1, 1)); ease_all(b)
    ex, ey = (1330, 720) if not BOX else (1350, 830); e = link('ea', None); rbox('eab', (2.3, 0.12, 2.5) if not BOX else (2.1, 0.12, 2.2), (0, 0, 0), shine('pap', '#FFFFFF', 0.7, 0, 0.12), 0.05, e, sub=False); wd = mat('wd', '#A8642E', 0.6)
    for q in (-1, 1):
        rbox('el%d' % q, (0.13, 0.13, 4.2), (q * 0.85, 0.2, -0.5), wd, 0.03, e, sub=False).rotation_euler = (0, D(-q * 9), 0)
    rbox('es', (2.4, 0.25, 0.14), (0, -0.06, -1.3 if not BOX else -1.16), wd, 0.03, e, sub=False); key(e, 6, location=at(ex, ey - 1500, 1.6)); key(e, 16, location=at(ex, ey, 1.6)); ease_all(e)
    r = link('rb', None); r.parent = e; rocket('rb', r, 0.95 if not BOX else 0.84, 0.17); r.rotation_euler = (0, D(13), 0); parts = list(r.children)
    for i, o in enumerate(parts):   # piece by piece as the pencil scribbles
        s0 = tuple(o.scale); f = 32 + i * 5; key(o, f - 1, scale=(0.001,) * 3); key(o, f, scale=s0); ease_all(o, 'CONSTANT')
    pn = pencil_('pn', 0.8, '#FF5A4E'); pn.rotation_mode = 'XYZ'; key(pn, 22, location=at(ex + 500, ey - 900, 0.9), rotation_euler=(0, D(30), 0))
    for j, f in enumerate(range(30, 62, 3)):
        key(pn, f, location=at(ex + (70 if j % 2 else -70), ey - 110 + j * 24, 1.2), rotation_euler=(0, D(34 if j % 2 else 24), 0))
    key(pn, 70, location=at(ex + 175, ey + 40, 0.9), rotation_euler=(0, D(26), 0)); ease_all(pn)
    r1, r2 = (name_row('a', 'DRAW WHAT', 585, 240, 970, 1.2, cr, tilt=4), name_row('b', 'I SAY', 1530, 240, 520, 1.2, vi, edge='#FFF8EA', tilt=7)) if not BOX else (name_row('a', 'DRAW WHAT', 960, 40, 1660, 1.2, cr, tilt=4), name_row('b', 'I SAY', 960, 380, 980, 1.0, vi, edge='#FFF8EA', tilt=7)); slam_in(r1, 20, 1.2, 2); slam_in(r2, 48, 1.2 if not BOX else 1.0, 2); boom(0, ex, ey, 0, 64, 44, (4, 10), (26, 40))


def t_monster():
    """Three slabs of three different monsters spin like reels and stop on one ridiculous whole."""
    z = room('#7CD63B', '#8DE04D', '#1F5E3A', 960 if not BOX else 1165, cy=470); cr, pk = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('pk', '#E5327A', 0.3, 0, 0.16); mx, s = (430, 1.0) if not BOX else (960, 0.8); dk, wh = mat('dk', '#1B1630', 0.2), shine('wh', '#FFFFFF', 0.4, 0, 0.1); C = ('#8A5BFF', '#FF8A3C', '#2ED3B7', '#FF6FB5', '#4FB8FF', '#FFC83D'); d = 1.6
    rows = (325, 595, 855) if not BOX else (685, 900, 1110); W = 2.5 * s
    def head(nm, g, c, k):
        m = shine(nm + 'm', c, 0.5, 0, 0.12); ball(nm + 'h', 1.15 * s, (0, 0, -0.05 * s), m, g).scale = (1.05, 0.8, 0.95); n_ = (1, 3, 2)[k]
        for i in range(n_):
            x = (i - (n_ - 1) / 2) * 0.62 * s; r_ = (0.5, 0.3, 0.36)[k] * s; ball(nm + 'e%d' % i, r_, (x, -0.85 * s, 0.22 * s), wh, g).scale = (1, 0.6, 1); ball(nm + 'p%d' % i, r_ * 0.48, (x + 0.04, -0.85 * s - r_ * 0.5, 0.2 * s), dk, g)
        for q in (-1, 1):
            (cone(nm + 'o%d' % q, 0.2 * s, 0.7 * s, (q * 0.65 * s, 0, 1.1 * s), shine(nm + 'om', '#FFF1C9', 0.4) if q < 0 else bpy.data.materials[nm + 'om'], (0, D(q * 22), 0), g) if k != 1 else ball(nm + 'o%d' % q, 0.2 * s, (q * 0.55 * s, 0, 1.25 * s), m, g))
        slab(nm + 'mo', [(0.5 * s * math.cos(t), 0.4 * s * math.sin(t)) for t in (PI + i * PI / 12 for i in range(13))], 0.1, dk, g, (0, -0.95 * s, -0.3 * s), 0.02); [cone(nm + 't%d' % q, 0.1 * s, 0.2 * s, (q * 0.2 * s, -1.05 * s, -0.4 * s), wh, (PI, 0, 0), g) for q in (-1, 1)]
    def body(nm, g, c, k):
        m = shine(nm + 'm', c, 0.5, 0, 0.12); ball(nm + 'b', 1.2 * s, (0, 0, 0), m, g).scale = (1, 0.75, 0.85); ball(nm + 'bl', 0.8 * s, (0, -0.45 * s, -0.05 * s), shine(nm + 'bm', C[(k + 3) % 6], 0.6, 0, 0.14), g).scale = (1, 0.65, 0.95)
        for q in (-1, 1):
            o = cyl(nm + 'a%d' % q, 0.2 * s, 1.1 * s, (q * 1.35 * s, 0, (0.35 if k == 1 else -0.2) * s), m, (0, D(q * (40 if k == 1 else 130)), 0), 0.08, g); ball(nm + 'ha%d' % q, 0.32 * s, (q * 1.7 * s, 0, (0.78 if k == 1 else -0.6) * s), m, g)
    def legs(nm, g, c, k):
        m = shine(nm + 'm', c, 0.5, 0, 0.12); ball(nm + 'hp', 0.95 * s, (0, 0, 0.35 * s), m, g).scale = (1.05, 0.75, 0.5); n_ = (2, 4, 3)[k]
        for i in range(n_):
            x = (i - (n_ - 1) / 2) * (1.0 if n_ == 2 else 0.5) * s; cyl(nm + 'l%d' % i, 0.18 * s, 0.75 * s, (x, 0, -0.2 * s), m, (0, 0, 0), 0.04, g); ball(nm + 'f%d' % i, 0.3 * s, (x, -0.18 * s, -0.55 * s), shine(nm + 'fm%d' % i, C[(k + 1) % 6], 0.4, 0, 0.12), g).scale = (0.9, 1.3, 0.55)
    stop = (30, 38, 46); gap = px_size(900, d)
    for r_, (mk, y) in enumerate(zip((head, body, legs), rows)):   # each row: a strip of three parts; the middle one wins
        st = link('st%d' % r_, None); L = 5
        for k in range(L):
            g = link('pt%d%d' % (r_, k), None); g.parent = st; g.location = (-k * gap, 0, 0); mk('r%dk%d' % (r_, k), g, C[(k * 2 + r_ * 2 + (k // 3)) % 6] if k != L - 1 else (C[0], C[1], C[4])[r_], k % 3)
            key(g, 0, scale=(1, 1, 1)); key(g, stop[r_] + 2, scale=(1, 1, 1) if k == L - 1 else (0.001,) * 3); ease_all(g, 'CONSTANT')
        T = at(mx, y, d); key(st, 0, location=T - Vector((gap, 0, 0))); key(st, stop[r_], location=T + Vector(((L - 1) * gap + 0.35, 0, 0))); key(st, stop[r_] + 4, location=T + Vector(((L - 1) * gap - 0.12, 0, 0))); key(st, stop[r_] + 8, location=T + Vector(((L - 1) * gap, 0, 0)))
        E = T + Vector(((L - 1) * gap, 0, 0))
        for j, f in enumerate((58, 64, 70, 76, 82)):
            key(st, f, location=E + Vector(((0.1 if j % 2 else -0.1) * (r_ - 1), 0, (0.28 if j % 2 == 0 else 0))))
        key(st, 88, location=E); ease_all(st, 'BEZIER')
    r1, r2 = (name_row('a', 'MIX-UP', 1290, 300, 960, 1.4, cr, tilt=8), name_row('b', 'MONSTER', 1290, 640, 1120, 1.2, pk, edge='#FFF8EA', tilt=8)) if not BOX else (name_row('a', 'MIX-UP', 960, 10, 1260, 1.2, cr, tilt=8), name_row('b', 'MONSTER', 960, 340, 1600, 0.4, pk, edge='#FFF8EA', tilt=8)); slam_in(r1, 34, 1.4 if not BOX else 1.2, 2); slam_in(r2, 46, 1.2 if not BOX else 0.4, 2); boom(0, mx, rows[0], 0, 50, 50, (5, 11), (34, 46))


def t_story():
    """A huge storybook claps open; a paper castle, a dragon and the name all pop up off the page."""
    z = room('#B57BFF', '#C08CFF', '#3A1E86', 960 if not BOX else 1260, cy=420); cr, yl = shine('cr', '#FFF8EA', 0.5, 0, 0.18), shine('yl', '#FFC83D', 0.4, 0, 0.16); F = 14; bx, by, s = (960, 930, 2.9) if not BOX else (960, 1080, 2.55); b = book('bk', bx, by, 2.4, F, '#E5213F'); b.scale = (s, s * 0.8, s); b.rotation_euler = (D(14), 0, 0)
    M = [shine('pa%d' % i, c, 0.8, 0, 0.14) for i, c in enumerate(('#FF6FB5', '#FFF8EA', '#4FB8FF', '#2ED3B7', '#FF8A3C'))]; dk = mat('dk', '#2B1D55', 0.8); base = by - (20 if not BOX else 20)
    def pop(nm, x, d, f, build, k=1.0):
        o = link(nm, None); o.rotation_mode = 'XYZ'; o.location = at(x, base, d); build(o); key(o, f - 1, rotation_euler=(D(95), 0, 0), scale=(0.001,) * 3); key(o, f, scale=(k,) * 3); key(o, f + 9, rotation_euler=(D(-18), 0, 0)); key(o, f + 14, rotation_euler=(D(8), 0, 0)); key(o, f + 19, rotation_euler=(0, 0, 0)); ease_all(o); return o
    def castle(o):
        for i, (x, w, h) in enumerate(((-0.95, 0.55, 2.0), (0, 1.5, 1.35), (0.95, 0.55, 2.0), (0, 0.6, 2.5))):
            slab('cs%d' % i, [(x - w / 2, 0), (x + w / 2, 0), (x + w / 2, h), (x - w / 2, h)], 0.08, M[0 if i != 1 else 1], o, (0, 0.1 * (i == 3), 0), 0.01)
            if i != 1:
                slab('cr%d' % i, [(x - w * 0.75, h), (x + w * 0.75, h), (x, h + 0.8)], 0.08, M[2], o, (0, 0.1 * (i == 3), 0), 0.01); ball('cw%d' % i, 0.11, (x, -0.06, h - 0.4), dk, o).scale = (1, 0.3, 1.5)
        slab('cd', [(-0.25, 0), (0.25, 0), (0.25, 0.5), (0.12, 0.7), (-0.12, 0.7), (-0.25, 0.5)], 0.04, dk, o, (0, -0.08, 0), 0)
    def dragon(o):
        slab('db', [(-1.0, 0), (0.7, 0), (0.9, 0.5), (0.75, 1.2), (1.35, 1.35), (1.4, 1.65), (0.8, 1.95), (0.35, 1.8), (0.25, 1.0), (-0.3, 1.0), (-0.9, 0.6), (-1.7, 0.9)], 0.08, M[3], o, (0, 0, 0), 0.01); slab('dw', [(-0.2, 0.9), (0.2, 0.95), (-0.1, 2.1), (-0.5, 1.6), (-1.0, 1.9), (-0.8, 1.2)], 0.06, M[4], o, (0, 0.1, 0), 0.01); ball('de', 0.1, (0.85, -0.07, 1.68), M[1], o).scale = (1, 0.4, 1); ball('dp', 0.05, (0.88, -0.11, 1.68), dk, o)
        for i in range(4):
            slab('ds%d' % i, [(-0.14, 0), (0.14, 0), (0, 0.28)], 0.05, M[4], o, (-0.85 + i * 0.32, 0, 0.62 + i * 0.12), 0)
        fl = slab('dfl', [(0, 0), (0.6, 0.25), (1.2, 0.05), (0.7, -0.05), (1.1, -0.3), (0.5, -0.22)], 0.05, M[4], o, (1.4, 0, 1.45), 0)
        for j, f in enumerate(range(52, 90, 4)):
            key(fl, f, scale=(1.15 if j % 2 else 0.7, 1, 1.1 if j % 2 else 0.8))
        key(fl, 50, scale=(0.001,) * 3); ease_all(fl)
    k = 1.15 if not BOX else 1.0; pop('ca', 1560 if not BOX else 1400, 2.4, F + 12, castle, k if not BOX else 0.86); pop('dr', 330 if not BOX else 480, 2.2, F + 18, dragon, k)
    r1, r2 = (name_row('a', 'SILLY', 960, 190, 800, 2.2, yl, tilt=8), name_row('b', 'STORY', 940, 460, 820, 1.6, cr, tilt=5)) if not BOX else (name_row('a', 'SILLY', 960, 70, 1300, 2.2, yl, tilt=8), name_row('b', 'STORY', 960, 450, 1380, 2.8, cr, tilt=5))
    shoot(r1, F + 14, bx, by - 60, 2.2, 15, 1.0, 1.6); shoot(r2, F + 22, bx, by - 60, 1.6 if not BOX else 2.8, 15, 1.0, 1.4); boom(0, bx, by - 120, 0.4, F + 10, 70, (6, 12), (40, 60))
    for i in range(14):   # paper stars
        o = slab('ps%d' % i, star_pts(0.22), 0.04, M[i % 5], None, (0, 0, 0), 0.01); x, y = random.uniform(80, 1840), random.uniform(60, 700) if not BOX else random.uniform(-330, 700); f = F + 16 + i; key(o, f - 1, scale=(0.001,) * 3, location=at(bx, by - 60, 4.4)); key(o, f, scale=(1, 1, 1)); key(o, f + 14, location=at(x, y, 4.4), rotation_euler=(0, 6, 0)); key(o, 90, location=at(x, y + 20, 4.4), rotation_euler=(0, 7, 0)); ease_all(o)


def t_debate():
    """A cat and a bear heave on a rope; the name hangs off the middle and gets dragged back and forth."""
    z = room('#FF6B3D', '#FF7E54', '#7A1F3D', 960 if not BOX else 1260, cy=420); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('yl', '#FFC83D', 0.3, 0, 0.16); rope = mat('rp', '#E8C48A', 0.9); ry = 770 if not BOX else 1000; d = 1.4; s = 0.85 if not BOX else 0.8; X = 720 if not BOX else 640
    g = link('tug', None); g.location = (0, 0, 0); base = Vector((0, 0, 0))
    sp = []
    for i in range(int(px_size(2 * X, d) / 0.16)):   # a twisted rope
        x = -px_size(X, d) + i * 0.16; o = rbox('rs%d' % i, (0.2, 0.24, 0.24), (0, 0, 0), rope, 0.09, g, sub=False); P = at(960, ry, d); o.location = P + Vector((x, 0, 0)); o.rotation_euler = (i * 0.7, 0, D(24)); sp.append(o)
    fl = slab('flag', [(-0.3, 0), (0.3, 0), (0.3, -0.75), (0, -0.5), (-0.3, -0.75)], 0.06, shine('flm', '#E5213F', 0.5, 0, 0.14), g, tuple(at(960, ry + 10, d - 0.2)), 0.01)
    for q, kd, col in ((-1, 'cat', '#4FB8FF'), (1, 'bear', '#2ED3B7')):
        c = critter('c%d' % q, kd, s); c.rotation_mode = 'XYZ'; c.parent = g; P = at(960 + q * X, ry - 90, d); c.location = P; bd = ball('cb%d' % q, s * 1.15, (0, 0.1, -s * 1.7), mat('cm%d' % q, col, 0.8, 0.2), c); bd.scale = (1.05, 0.85, 1.1)
        for k in (0, 1):   # paws on the rope
            ball('pw%d%d' % (q, k), 0.26 * s / 0.85, tuple(at(960 + q * (X - 130 - k * 80), ry, d - 0.25)), mat('pm%d' % q, CRIT[kd], 0.7, 0.3), g)
        for j, f in enumerate(range(4, 90, 8)):
            key(c, f, rotation_euler=(0, D(q * (20 if j % 2 else 6)), D(-q * 22)))
        ease_all(c)
    for f, dx in ((2, 0), (10, -70), (18, 60), (26, -110), (34, 110), (42, -60), (50, 40), (58, -40), (66, 30), (76, -25), (88, 10)):
        key(g, f, location=(px_size(dx, d), 0, 0))
    ease_all(g); r1, r2 = (name_row('a', 'ROPE A', 960, 180, 900, 1.8, cr, tilt=5), name_row('b', 'POINT', 960, 480, 1000, 1.4, yl, tilt=6)) if not BOX else (name_row('a', 'ROPE A', 960, 50, 1360, 1.8, cr, tilt=5), name_row('b', 'POINT', 960, 480, 1480, 1.4, yl, tilt=6)); slam_in(r1, 16, 1.8, 2)
    for i, (q, x, y, t) in enumerate(r2):   # POINT is hauled in from both sides at once
        sd = -1 if i % 2 else 1; f = 30 + i * 2; key(q, f, location=at(x + sd * 2200, y, 1.4), rotation_euler=(0, D(sd * 25), 0)); key(q, f + 9, location=at(x - sd * 60, y, 1.4), rotation_euler=(0, D(-sd * 18), 0)); key(q, f + 14, location=at(x + sd * 25, y, 1.4), rotation_euler=(0, D(sd * 10), 0)); key(q, f + 19, location=at(x, y, 1.4), rotation_euler=(0, t, 0)); ease_all(q)
    st = slab('star', star_pts(0.8), 0.22, shine('stm', '#FFD75A', 0.2, 0.3, 0.2), None, (0, 0, 0), 0.05); st.rotation_mode = 'XYZ'; sx, sy = (960, ry + 130) if not BOX else (960, 1130)
    for i in range(16):
        o = ball('du%d' % i, random.uniform(0.1, 0.3), (0, 0, 0), mat('dum', '#FFE2C4', 0.9, 0, 0.6) if i == 0 else bpy.data.materials['dum']); no_light(o); q = 1 if i % 2 else -1; fly(o, 8 + i * 4, at(960 + q * (X - 40), z and (940 if not BOX else 1230), 0.8), Vector((q * random.uniform(1, 4), -1, random.uniform(0.5, 2))), 24, 1, 0, 3, i)
    key(st, 48, location=at(sx, -900, d - 0.5), rotation_euler=(0, 2, 0)); key(st, 60, location=at(sx, sy - 150, d - 0.5), rotation_euler=(0, D(8), 0), scale=(1, 1, 1)); key(st, 63, scale=(1.2, 1, 0.8)); key(st, 68, scale=(1, 1, 1)); key(st, 89, rotation_euler=(0, D(-8), 0)); ease_all(st); boom(0, sx, sy - 150, 0, 60, 56, (5, 11), (28, 42))


def t_alibi():
    """A fox looks shifty beside the evidence on an easel (a drawn slice of pizza); GUILTY slams onto it; the name lands."""
    z = room('#2ED3B7', '#45DCC2', '#1E1B6B', 960 if not BOX else 1260, cy=440); cr, yl, rd = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('yl', '#FFC83D', 0.3, 0, 0.16), shine('rd', '#E5213F', 0.3, 0, 0.14)
    man, pap, wd = shine('man', '#E3C48A', 0.8, 0, 0.1), shine('pap', '#FFFFFF', 0.7, 0, 0.12), mat('wd', '#A8642E', 0.6); s = 0.95 if not BOX else 0.8; y0 = 830 if not BOX else 1050
    f = critter('fx', 'fox', s); f.rotation_mode = 'XYZ'; bd = ball('fxb', s * 1.15, (0, 0.1, -s * 1.75), mat('fxbm', '#8A5BFF', 0.8, 0.2), f); bd.scale = (1.05, 0.8, 1.1); xl = 330 if not BOX else 380
    key(f, 2, location=at(xl - 600, y0, 1.0)); key(f, 12, location=at(xl + 15, y0, 1.0)); key(f, 16, location=at(xl, y0, 1.0))
    for j, fr in enumerate(range(20, 88, 7)):   # eyes left, eyes right: shifty
        key(f, fr, rotation_euler=(0, D(5 if j % 2 else -5), D(34 if j % 2 else -14)))
    ease_all(f)
    ex, ey = (1260, 690) if not BOX else (1190, 830); W = 2.6 if not BOX else 2.3; e = link('ea', None); e.rotation_mode = 'XYZ'
    rbox('eab', (W, 0.12, W), (0, 0, 0), man, 0.05, e, sub=False); rbox('eap', (W * 0.84, 0.1, W * 0.84), (0, -0.08, 0), pap, 0.03, e, sub=False)
    for q in (-1, 1):
        rbox('el%d' % q, (0.13, 0.13, 4.2), (q * 0.85, 0.2, -0.6), wd, 0.03, e, sub=False).rotation_euler = (0, D(-q * 9), 0)
    rbox('es', (W * 0.95, 0.25, 0.14), (0, -0.06, -W / 2 - 0.05), wd, 0.03, e, sub=False)
    k = W / 2.6; pz = slab('pz', [(-0.62 * k, 0.55 * k), (0.62 * k, 0.55 * k), (0, -0.75 * k)], 0.06, shine('pzm', '#FFB23D', 0.5, 0, 0.12), e, (0, -0.16, 0.08), 0.02)
    rbox('pzc', (1.36 * k, 0.1, 0.2 * k), (0, -0.2, 0.08 + 0.6 * k), wd, 0.05, e, sub=False)
    for i, (px, pz_) in enumerate(((-0.2, 0.32), (0.22, 0.28), (0.0, -0.05))):
        cyl('pp%d' % i, 0.13 * k, 0.05, (px * k, -0.22, 0.08 + pz_ * k), rd, (PI / 2, 0, 0), 0.01, e)
    tg = rbox('tg', (0.95, 0.06, 0.34), (W / 2 + 0.15, -0.2, W / 2 - 0.25), rd, 0.05, e, sub=False); tg.rotation_euler = (0, D(-14), 0)
    key(e, 6, location=at(ex, ey - 1500, 1.6), rotation_euler=(0, D(-6), 0)); key(e, 16, location=at(ex, ey, 1.6), rotation_euler=(0, D(3), 0)); key(e, 22, rotation_euler=(0, 0, 0))
    key(e, 44, rotation_euler=(0, 0, 0)); key(e, 46, rotation_euler=(0, D(-4), 0)); key(e, 52, rotation_euler=(0, D(2), 0)); key(e, 58, rotation_euler=(0, 0, 0)); ease_all(e)
    if a.text == 'scene':   # the menu's backdrop picture (art/alibi-art.jpg): the room without the words
        return
    g = name_row('g', 'GUILTY', ex, ey + 40, 640 if not BOX else 600, 1.3, rd, edge='#FFF8EA', tilt=0)
    for o, x, y, t in g:   # one stamp, tilted as a whole
        o.rotation_euler = (0, D(-12), 0)
    slam_in([(o, x, y, D(-12)) for o, x, y, t in g], 44, 1.3, 0, 500)
    r1, r2 = (name_row('a', 'SKETCHY', 960, 170, 1150, 1.4, cr, tilt=4), name_row('b', 'ALIBI', 960, 420, 820, 1.4, yl, edge='#FFF8EA', tilt=7)) if not BOX else (name_row('a', 'SKETCHY', 960, 50, 1560, 1.2, cr, tilt=4), name_row('b', 'ALIBI', 960, 400, 1180, 1.1, yl, edge='#FFF8EA', tilt=7))
    slam_in(r1, 20, 1.4 if not BOX else 1.2, 2); slam_in(r2, 30, 1.4 if not BOX else 1.1, 2); boom(0, ex, ey, 0, 46, 40, (4, 10), (30, 44))


def t_knockout():
    """Out You Go (was Heckle Row, 19 Dec). A row of hecklers in theatre seats lets fly: tomatoes splat all over the name and it loves it."""
    room('#E5213F', '#F0334F', None, cy=360); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('yl', '#FFC83D', 0.3, 0, 0.16); tm, gn, sp = shine('tm', '#FF3B24', 0.15, 0, 0.14), mat('gn', '#3F9A3A', 0.6), shine('spl', '#FF4A2E', 0.15, 0, 0.16)
    st = mat('stg', '#7A3A1C', 0.5); rows = (name_row('a', 'OUT YOU', 960, 230, 1300, 2.4, cr, tilt=5), name_row('b', 'GO', 960, 560, 600, 2.0, yl, tilt=7)) if not BOX else (name_row('a', 'OUT YOU', 960, 80, 1640, 2.4, cr, tilt=5), name_row('b', 'GO', 960, 530, 820, 2.0, yl, tilt=7)); slam_in(rows[0], 4, 2.4, 2); slam_in(rows[1], 16, 2.0, 2)
    for q in (-1, 1):
        for i in range(4):
            cyl('cu%d%d' % (q, i), 0.55, 18, tuple(at(960 + q * (1030 - i * 60), 540, 4.4 - (i % 2) * 0.3)), shine('cum%d%d' % (q, i), '#FFB02E' if i % 2 else '#F09A1A', 0.6, 0, 0.06), (0, 0, 0), 0)
    N = 6 if not BOX else 5; y = 930 if not BOX else 1130; s = 0.62 if not BOX else 0.74; K = ('pig', 'frog', 'mouse', 'bear', 'bunny', 'fox'); stx = 1960 / N; vel = mat('vel', '#5B1F8A', 0.9, 0.5)
    for i in range(N):
        x = 960 + (i - (N - 1) / 2) * stx; c = critter('c%d' % i, K[i], s); c.rotation_mode = 'XYZ'; P = at(x, y - 40, 0.4); bd = ball('cb%d' % i, s * 1.1, (0, 0.1, -s * 1.7), mat('cm%d' % i, ('#2ED3B7', '#FFC83D', '#FF6FB5', '#4FB8FF', '#FF8A3C', '#8A5BFF')[i], 0.8, 0.2), c); bd.scale = (1.05, 0.8, 1.1); rbox('se%d' % i, (px_size(stx * 0.9, 1.6), 0.4, 2.4), tuple(at(x, y + 60, 1.6)), vel, 0.35, None, sub=False); f = 24 + (i * 5) % 23
        key(c, 0, location=P, rotation_euler=(0, 0, 0)); key(c, f - 4, location=P + Vector((0, 0, -0.2)), rotation_euler=(0, D(10), 0)); key(c, f, location=P + Vector((0, 0, 0.7)), rotation_euler=(0, D(-10), 0)); key(c, f + 7, location=P, rotation_euler=(0, 0, 0))
        for k, g in enumerate(range(58, 88, 8)):
            key(c, g + i % 4, location=P + Vector((0, 0, 0 if k % 2 else 0.5)), rotation_euler=(0, D(8 if k % 2 else -8), 0))
        ease_all(c)
    L = rows[0] + rows[1]; tg = [(0, 28), (4, 34), (6, 40), (2, 46), (7, 52), (5, 58)]   # OUTYOU = 0-5, GO = 6-7
    for n, (li, f) in enumerate(tg):
        g, x, yy, t = L[li % len(L)]; d = 2.4 if li < 6 else 2.0; x0 = 960 + (n % N - (N - 1) / 2) * stx; c = face_of(g); bpy.context.view_layer.update(); hh = c.dimensions.y; o = link('t%d' % n, None); ball('tb%d' % n, 0.34, (0, 0, 0), tm, o).scale = (1, 1, 0.86); slab('tl%d' % n, star_pts(0.24), 0.05, gn, o, (0, -0.1, 0.3), 0.01); dx, dz = random.uniform(-0.12, 0.12) * hh, random.uniform(-0.15, 0.2) * hh
        o.rotation_mode = 'XYZ'; key(o, f - 12, scale=(0.001,) * 3, location=at(x0, y - 140, 0)); key(o, f - 11, scale=(1, 1, 1)); key(o, f - 5, location=at((x0 + x) / 2, yy - 60, 0.8), rotation_euler=(3, 2, 0)); key(o, f, location=at(x, yy, d - 0.5), rotation_euler=(6, 4, 0), scale=(1, 1, 1)); key(o, f + 1, scale=(0.001,) * 3); ease_all(o)
        sl = link('sp%d' % n, None); sl.parent = g; sl.location = (dx, -hh * 0.2, dz); rn = random.Random(n); r_ = hh * 0.2; pts = []
        ph, lob = rn.uniform(0, 6), [rn.uniform(0.15, 0.75) for _ in range(9)]   # a flat splat with uneven arms
        for k in range(72):
            an = k * 2 * PI / 72; q = (an + ph) * 9 / (2 * PI); w_ = (0.5 + 0.5 * math.cos((q % 1 - 0.5) * 2 * PI)) ** 2; rr = r_ * (0.8 + w_ * lob[int(q) % 9]); pts.append((rr * math.cos(an), rr * math.sin(an) * (1.25 if math.sin(an) < -0.6 else 1)))
        slab('sb%d' % n, pts, 0.05, sp, sl, (0, 0, 0), 0.03); ball('sc%d' % n, r_ * 0.55, (-r_ * 0.1, -0.03, r_ * 0.1), sp, sl).scale = (1, 0.3, 0.9)
        key(sl, f - 1, scale=(0.001,) * 3); key(sl, f + 2, scale=(1.25, 1, 1.25)); key(sl, f + 6, scale=(1, 1, 1)); ease_all(sl); t0 = 1
        key(g, f, rotation_euler=(0, t, 0)); key(g, f + 2, rotation_euler=(D(-12), t + D(9 if n % 2 else -9), 0)); key(g, f + 7, rotation_euler=(0, t - D(4 if n % 2 else -4), 0)); key(g, f + 12, rotation_euler=(0, t, 0)); ease_all(g)
        for k in range(6):
            b = ball('dr%d%d' % (n, k), random.uniform(0.04, 0.12), (0, 0, 0), sp); fly(b, f, at(x, yy, d - 0.6), Vector((random.uniform(-5, 5), random.uniform(-4, 0), random.uniform(0, 6))), 24, 9, 0, 1.5, n * 10 + k)


def t_hide():
    """Everyone is hiding behind the letters. Nobody is hiding well."""
    z = room('#2ED3B7', '#42DDC3', '#FF8A3C', 930 if not BOX else 1230, cy=500); cr, vi = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('vi', '#5B2FD6', 0.3, 0, 0.16); d1, d2 = 1.4, 1.0
    r1, r2 = (name_row('a', 'TUCKED', 960, 380, 1260, d1, vi, edge='#FFF8EA', tilt=4), name_row('b', 'AWAY', 960, 800, 1060, d2, cr, tilt=5)) if not BOX else (name_row('a', 'TUCKED', 960, 250, 1600, d1, vi, edge='#FFF8EA', tilt=4), name_row('b', 'AWAY', 960, 800, 1480, d2, cr, tilt=5)); slam_in(r1, 4, d1, 2); slam_in(r2, 14, d2, 2); L = [(a_, d1) for a_ in r1] + [(a_, d2) for a_ in r2]; H = 200 if not BOX else 250
    for n, (li, kd, dr, f, stay) in enumerate(((0, 'bunny', 0, 32, 1), (2, 'cat', 0, 40, 0), (5, 'frog', 1, 36, 1), (3, 'mouse', 0, 52, 1), (6, 'pig', -1, 44, 1), (7, 'fox', 0, 48, 0), (9, 'bear', 1, 56, 1), (8, 'panda', 0, 60, 1))):
        (g, x, y, t), d = L[li]; c = critter('c%d' % n, kd, 0.52 if not BOX else 0.6); c.rotation_mode = 'XYZ'; D_ = d + 1.0; hid = at(x, y, D_); ox, oy = {0: (0, -H * 0.82), 1: (H * 1.0, -20), -1: (-H * 1.0, -20)}[dr]; out = at(x + ox, y + oy, D_); tl = D(dr * 24)
        key(c, 14, location=at(x, y - 2000, D_), scale=(0.001,) * 3); key(c, f - 1, location=hid, scale=(1, 1, 1), rotation_euler=(0, 0, 0)); key(c, f + 5, location=out, rotation_euler=(0, tl, 0)); key(c, f + 10, location=out, rotation_euler=(0, tl, D(30))); key(c, f + 15, location=out, rotation_euler=(0, tl, D(-30)))
        if stay:
            key(c, f + 20, location=out, rotation_euler=(0, tl, 0))
        else:   # ducks back, then can't resist
            key(c, f + 18, location=hid); key(c, f + 27, location=hid, rotation_euler=(0, tl, 0)); key(c, f + 32, location=out)
        ease_all(c); w = f + 1; key(g, w, rotation_euler=(0, t, 0)); key(g, w + 4, rotation_euler=(0, t + D(5), 0)); key(g, w + 9, rotation_euler=(0, t, 0)); ease_all(g)
    for q, x in ((-1, 120), (1, 1800)):   # plants to hide behind
        g = grp('pl%d' % q, x, 900 if not BOX else 1160, 1.8); cone('po%d' % q, 0.42, 0.75, (0, 0, 0), shine('pom%d' % q, '#E5327A', 0.4, 0, 0.1), (PI, 0, 0), g, 0.55, 32); gm = mat('lf%d' % q, '#1F8A4C', 0.6, 0.2)
        for i in range(9):
            a_ = (i - 4) * 0.28; o = ball('le%d%d' % (q, i), 0.55, (math.sin(a_) * 0.8, (i % 3) * 0.12, 0.5 + math.cos(a_) * 0.85), gm, g); o.scale = (0.3, 0.16, 1.15); o.rotation_euler = (0, a_, 0)
        sway(g, 40, 4, 10)
    boom(0, 960, 520, -0.4, 66, 46, (5, 10), (24, 38))


def t_thinice():
    """One penguin too many squeezes onto the floe; it tips, it wobbles, and somebody goes for a swim."""
    room('#7FD4FF', '#95DCFF', None, cy=300); cr, rd = shine('cr', '#FFF8EA', 0.4, 0, 0.18), shine('rd', '#FF4B45', 0.3, 0, 0.18); wy = 830 if not BOX else 1080; sea, sea2, foam = shine('sea', '#1672C9', 0.12, 0, 0.1), shine('sea2', '#2E9BE8', 0.15, 0, 0.12), shine('fo', '#EAF8FF', 0.7, 0, 0.3)
    for k, (d, dy, m) in enumerate(((6.9, -20, sea2), (-0.9, 130, sea))):   # two rolling bands of water
        pts = [(-14, -9)] + [(-14 + i * 0.25, 0.16 * math.sin(i * 0.9 + k)) for i in range(113)] + [(14, -9)]; o = slab('wv%d' % k, pts, 0.3, m, None, (0, 0, 0), 0.02)
        for j, f in enumerate(range(0, 96, 12)):
            key(o, f, location=at(960 + (60 if j % 2 else -60) * (1 if k else -1), wy + dy + (14 if j % 2 else 0), d))
        ease_all(o)
    fx = 960; fl = link('fl', None); fl.rotation_mode = 'XYZ'; W = 3.3 if not BOX else 3.0; ice = shine('ice', '#F2FBFF', 0.2, 0, 0.22); ice2 = shine('ice2', '#A9DDF7', 0.15, 0, 0.15); cyl('fa', W, 0.35, (0, 0, 0), ice, (0, 0, 0), 0.08, fl, 11); cone('fb', W * 0.96, 1.2, (0, 0, -0.75), ice2, (PI, 0, 0), fl, W * 0.6, 11, False); P = at(fx, wy + 20, 2.6)
    key(fl, 0, location=P)
    for f, dy, t in ((0, 0, 0), (14, 8, 2), (24, 14, -3), (34, 22, 4), (44, 30, 17), (52, 26, -13), (60, 10, 8), (68, 14, -6), (76, 8, 4), (88, 10, -3)):
        key(fl, f, location=at(fx, wy + 20 + dy, 2.6), rotation_euler=(D(5), D(t), 0))
    ease_all(fl); S = ('#E5213F', '#FFC83D', '#8A5BFF', '#FF8A3C', '#2ED3B7', '#FF6FB5'); xs = (-2.1, -1.1, -0.1, 0.9, 1.75) if not BOX else (-1.9, -0.95, 0.0, 0.95, 1.75); k = 1.0 if not BOX else 0.95
    for i, x in enumerate(xs):
        p = penguin('p%d' % i, S[i]); p.parent = fl; p.rotation_mode = 'XYZ'; p.scale = (k,) * 3; f = 4 + i * 7; R_ = Vector((x, (-0.5, 0.5, -0.7, 0.4, -0.5)[i], 1.0 * k)); key(p, f - 4, location=R_ + Vector((0, 0, 9))); key(p, f + 4, location=R_); key(p, f + 6, scale=(k * 1.15, k * 1.15, k * 0.8)); key(p, f + 11, scale=(k, k, k))
        if i < 4:
            for j, g in enumerate(range(44, 90, 7)):
                key(p, g, rotation_euler=(0, D((-14, 12)[j % 2] * (1.2 - j * 0.1)), 0))
        else:   # the last one slides off the edge, then bobs up in the water
            key(p, 43, location=R_, rotation_euler=(0, 0, 0)); key(p, 49, location=R_ + Vector((1.6, -0.6, 0.1)), rotation_euler=(0, D(70), 0)); key(p, 56, location=R_ + Vector((2.4, -1.4, -2.8)), rotation_euler=(0, D(120), 0)); key(p, 66, location=R_ + Vector((1.6 if not BOX else 1.15, -0.9, -3.1)), rotation_euler=(0, 0, 0)); key(p, 72, location=R_ + Vector((1.6 if not BOX else 1.15, -0.9, -1.35))); key(p, 80, location=R_ + Vector((1.6 if not BOX else 1.15, -0.9, -1.65)), rotation_euler=(0, D(8), 0)); key(p, 88, location=R_ + Vector((1.6 if not BOX else 1.15, -0.9, -1.45)), rotation_euler=(0, D(-6), 0))
        ease_all(p)
    for i in range(34):
        o = ball('sh%d' % i, random.uniform(0.05, 0.16), (0, 0, 0), foam); fly(o, 55 if i % 3 else 70, at(1620 if not BOX else 1560, wy + 60, 1.0), Vector((random.uniform(-3, 3), -1, random.uniform(4, 9))), 26, 9, 0, 1.2, i)
    r1, r2 = (name_row('a', 'CROWDED', 670, 190, 1080, 3.4, cr, edge='#123A8A', tilt=5), name_row('b', 'FLOE', 1580, 190, 530, 3.4, rd, edge='#FFF8EA', tilt=7)) if not BOX else (name_row('a', 'CROWDED', 960, 50, 1640, 3.4, cr, edge='#123A8A', tilt=5), name_row('b', 'FLOE', 960, 460, 1040, 3.9, rd, edge='#FFF8EA', tilt=7)); slam_in(r1, 16, 3.4, 2, 1200); slam_in(r2, 48, 3.4 if not BOX else 3.9, 2, 1200)


# ---- Batch 7: the quiet pack, the team pack and the haunted house (19 Dec) ----------------------------------------------

def t_deepcut():
    """A shovel stabs the lawn and the ground splits open all the way down to the gems."""
    room('#FFB02E', '#FFC04D', None, cy=100, emit=0.4); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.18), shine('yl', '#FFC83D', 0.3, 0, 0.18); F = 18; d = 4.5; top = 330 if not BOX else 160; bot = 1120 if not BOX else 1560; n = 5; C = ('#58B947', '#A8642E', '#C98A4B', '#7A5BB0', '#3B2A7E'); H = (bot - top) / n; rn = random.Random(2)
    edges = [[(1.5 - k * 0.0, 0)] for k in range(n)]
    for q in (-1, 1):   # two halves of the ground slide apart
        g = link('half%d' % q, None)
        for k in range(n):
            y0, y1 = top + k * H, top + (k + 1) * H + 14; a0, a1 = at(960, y0, d), at(960, y1, d); wob = [rn.uniform(-0.12, 0.12) for _ in range(9)]; X = 12
            pts = [(q * 0.02 + 0.22 * ((k) % 2) * 1, a0.z)] + [(q * X * i / 8, a0.z + (wob[i] if k else 0.06 * (i % 2))) for i in range(1, 9)] + [(q * X, a1.z), (0.22 * ((k + 1) % 2), a1.z)]
            if q < 0:
                pts = pts[::-1]
            slab('ly%d%d' % (q, k), pts, 0.5 - k * 0.01, shine('lm%d' % k, C[k], 0.8, 0, 0.14) if q < 0 else bpy.data.materials['lm%d' % k], g, (0, d, 0), 0.03)
        for i in range(26):   # stones, bones and gems in their layers
            k = rn.choice((1, 2, 3, 3, 4, 4, 4)); x = 960 + q * rn.uniform(60, 1000); y = top + (k + rn.uniform(0.25, 0.75)) * H; p = at(x, y, d - 0.32)
            if k == 4:
                o = gem('gm%d%d' % (q, i), rn.uniform(0.16, 0.3), shine('gmm%d' % (i % 4), ('#5CE1FF', '#FF6FB5', '#7CFF9B', '#FFD75A')[i % 4], 0.05, 0.2, 0.5), g)
            elif k == 3:
                o = link('bn%d%d' % (q, i), None); o.parent = g; bm = shine('bone', '#FFF4DC', 0.6, 0, 0.12); cyl('bs%d%d' % (q, i), 0.06, 0.42, (0, 0, 0), bm, (0, PI / 2, 0), 0.01, o); [ball('bb%d%d%d%d' % (q, i, u, v), 0.09, (u * 0.23, 0, v * 0.06), bm, o) for u in (-1, 1) for v in (-1, 1)]
            else:
                o = rock('rk%d%d' % (q, i), rn.uniform(0.1, 0.2), mat('rkm', '#8A5A34', 0.9), g, seed=i)
            o.location = p; o.rotation_euler = (0.2, rn.uniform(0, 3), 0)
        key(g, F, location=(0, 0, 0)); key(g, F + 5, location=(q * 0.2, 0, 0)); key(g, F + 14, location=(q * px_size(200 if not BOX else 170, d), 0, 0), rotation_euler=(0, 0, 0)); key(g, F + 20, location=(q * px_size(170 if not BOX else 145, d), 0, 0)); ease_all(g)
    glow_ = rbox('glw', (4, 0.1, 30), (0, d + 1.2, at(960, top, d + 1.2).z - 15.1), shine('gl', '#FFD75A', 0.5, 0, 1.1), 0, None, sub=False)
    sh = link('sh', None); sh.rotation_mode = 'XYZ'; cyl('shh', 0.12, 2.6, (0, 0, 2.2), shine('shw', '#D9913F', 0.4), (0, 0, 0), 0.03, sh); torus('shg', 0.28, 0.1, (0, 0, 3.65), shine('shr', '#E5213F', 0.3, 0, 0.12), parent=sh); slab('shb', [(-0.55, 1.0), (0.55, 1.0), (0.52, 0.35), (0.3, -0.05), (0, -0.25), (-0.3, -0.05), (-0.52, 0.35)], 0.12, shine('shm', '#DCE6F2', 0.2, 0.6), sh, (0, 0, 0), 0.04)
    sy = top + 30; k = 1.15 if not BOX else 1.05; key(sh, 4, location=at(960, -1000, d - 0.8), rotation_euler=(0, D(14), 0), scale=(k,) * 3); key(sh, F, location=at(960, sy + 90, d - 0.8), rotation_euler=(0, 0, 0)); key(sh, F + 3, location=at(960, sy + 60, d - 0.8), rotation_euler=(0, D(6), 0)); key(sh, F + 7, location=at(960, sy + 80, d - 0.8), rotation_euler=(0, D(-5), 0)); key(sh, F + 14, location=at(960, sy + 40, d - 0.8), rotation_euler=(0, 0, 0)); key(sh, F + 22, location=at(960, -1500, d - 0.8), rotation_euler=(0, D(-40), 0)); ease_all(sh)
    r1, r2 = (name_row('a', 'DEEP', 960, 360, 960, 1.6, cr, tilt=5), name_row('b', 'CUT', 960, 760, 880, 1.4, yl, tilt=6)) if not BOX else (name_row('a', 'DEEP', 960, 190, 1380, 1.6, cr, tilt=5), name_row('b', 'CUT', 960, 720, 1260, 1.4, yl, tilt=6))
    for i, (g, x, y, t) in enumerate(r1 + r2):   # flung up out of the crack
        dd = 1.6 if i < 4 else 1.4; f = F + 10 + i * 3; key(g, f - 1, location=at(960, 1700, d - 1), scale=(0.001,) * 3, rotation_euler=(0, t + 4, 0)); key(g, f, scale=(0.5,) * 3); key(g, f + 9, location=at(x, y - 110, dd), scale=(1.1,) * 3, rotation_euler=(0, t, 0)); key(g, f + 14, location=at(x, y + 12, dd), scale=(1, 1, 1)); key(g, f + 18, location=at(x, y, dd)); ease_all(g)
    for i in range(40):
        b = rock('dt%d' % i, random.uniform(0.06, 0.2), bpy.data.materials['lm%d' % (i % 3)], None, seed=i); fly(b, F + i % 6, at(960, sy, d - 1), Vector((random.uniform(-6, 6), random.uniform(-4, -1), random.uniform(3, 9))), 34, 9, 0.2, 1, i)


def t_lineup():
    """Five pots of paint and the letters themselves all start in the wrong order, then leapfrog into the right one."""
    z = room('#2E9BE8', '#45A9F0', '#FFC83D', 960 if not BOX else 1260, cy=480); cr, rd, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('rd', '#FF4B45', 0.3, 0, 0.16), shine('yl', '#FFC83D', 0.3, 0, 0.16); d = 1.2; base = 955 if not BOX else 1245
    C = ('#2ED3B7', '#8A5BFF', '#FF5FB0', '#FF8A3C', '#E5213F'); hs = (1.0, 1.35, 1.75, 2.15, 2.6) if not BOX else (1.1, 1.45, 1.8, 2.15, 2.5); st = 250 if not BOX else 300; order = (3, 0, 4, 1, 2); P = lambda s_, h: at(960 + (s_ - 2) * st, base, d) + Vector((0, 0, h / 2))
    for i in range(5):   # i = its right place; blocks with eyes, short to tall
        h = hs[i]; g = link('b%d' % i, None); g.rotation_mode = 'XYZ'; rbox('bb%d' % i, (1.12 if not BOX else 1.3, 0.9, h), (0, 0, 0), shine('bm%d' % i, C[i], 0.35, 0, 0.14), 0.16, g); wh, dk = shine('wh', '#FFFFFF', 0.4, 0, 0.1), mat('dk', '#1B1630', 0.2)
        for q in (-1, 1):
            ball('be%d%d' % (i, q), 0.17, (q * 0.22, -0.46, h / 2 - 0.38), wh, g).scale = (0.9, 0.5, 1.1); ball('bp%d%d' % (i, q), 0.08, (q * 0.2, -0.55, h / 2 - 0.38), dk, g)
        slab('bo%d' % i, [(0.16 * math.cos(t), 0.12 * math.sin(t)) for t in (PI + k * PI / 10 for k in range(11))], 0.05, dk, g, (0, -0.47, h / 2 - 0.62), 0.01)
        s0 = order.index(i); f0 = 2 + s0 * 2; key(g, f0, location=P(s0, h) + Vector((0, 0, 9)), rotation_euler=(0, 0, 0)); key(g, f0 + 8, location=P(s0, h)); key(g, f0 + 10, scale=(1.12, 1, 0.85)); key(g, f0 + 14, scale=(1, 1, 1)); f = 28 + (i * 5) % 14
        key(g, f, location=P(s0, h), rotation_euler=(0, 0, 0)); mid = (P(s0, h) + P(i, h)) / 2 + Vector((0, -1.4 if i % 2 else 1.0, 1.7 + 0.25 * i)); key(g, f + 8, location=mid, rotation_euler=(0, D(180 if i % 2 else -180), 0)); key(g, f + 16, location=P(i, h), rotation_euler=(0, D(360 if i % 2 else -360), 0), scale=(1, 1, 1)); key(g, f + 18, scale=(1.14, 1, 0.84)); key(g, f + 23, scale=(1, 1, 1)); w = 64 + i * 3; Q = P(i, h); key(g, w, location=Q); key(g, w + 5, location=Q + Vector((0, 0, 0.4))); key(g, w + 10, location=Q); ease_all(g)
    rows = (name_row('a', 'SORT', 480, 220, 700, 1.4, cr, tilt=3), name_row('b', 'IT', 1020, 220, 240, 1.4, yl, tilt=3), name_row('c', 'OUT', 1500, 220, 560, 1.4, rd, edge='#FFF8EA', tilt=3)) if not BOX else (name_row('a', 'SORT', 700, 80, 1020, 1.4, cr, tilt=3), name_row('b', 'IT', 1490, 80, 350, 1.4, yl, tilt=3), name_row('c', 'OUT', 960, 490, 1080, 2.8, rd, edge='#FFF8EA', tilt=3))
    L = [(x, 1.4) for x in rows[0]] + [(x, 1.4) for x in rows[1]] + [(x, 1.4 if not BOX else 2.8) for x in rows[2]]; mix = (6, 3, 8, 0, 7, 1, 4, 2, 5)
    for i, ((g, x, y, t), dd) in enumerate(L):
        (_, x0, y0, _), _ = L[mix[i]]; f = 4 + i; key(g, f, location=at(x0, y0 - 900, dd), rotation_euler=(0, PI if i % 2 else D(-70), 0)); key(g, f + 8, location=at(x0, y0, dd)); k = 40 + i * 2; key(g, k, location=at(x0, y0, dd), rotation_euler=(0, PI if i % 2 else D(-70), 0)); key(g, k + 6, location=at((x + x0) / 2, (y + y0) / 2 + (120 if i % 2 else -120), dd - 0.8)); key(g, k + 12, location=at(x, y, dd), rotation_euler=(0, t, 0)); key(g, k + 14, scale=(1.12,) * 3); key(g, k + 19, scale=(1, 1, 1)); ease_all(g)
    boom(0, 960, 500, 0, 66, 56, (5, 11), (24, 38))


def t_letters():
    """Toy alphabet blocks tumble in and spell LETTER; below, a list ticks itself off into LISTS."""
    z = room('#FF6FB5', '#FF85C1', '#2B8FD9', 960 if not BOX else 1260, cy=440); C = ('#FFC83D', '#2ED3B7', '#4FB8FF', '#FF5A4E', '#8A5BFF', '#FF8A3C'); cr, dk, gn = shine('cr', '#FFF8EA', 0.5, 0, 0.14), shine('dk', '#14123A', 0.4), shine('gn', '#1FB86A', 0.3, 0, 0.2); d = 1.6; W = 1500 if not BOX else 1680; st = W / 6; y1 = 290 if not BOX else 130; s = px_size(st * 0.9, d)
    for i, ch in enumerate('LETTER'):
        g = link('k%d' % i, None); g.rotation_mode = 'XYZ'; rbox('kb%d' % i, (s, s * 0.9, s), (0, 0, 0), shine('km%d' % i, C[i], 0.4, 0, 0.12), s * 0.09, g); rbox('kf%d' % i, (s * 0.8, 0.06, s * 0.8), (0, -s * 0.45, 0), cr, 0.05, g, sub=False); l = word('kl%d' % i, ch, s * 0.82, (0, -s * 0.5, 0), bpy.data.materials['km%d' % i], 0.05); l.parent = g
        x = 960 + (i - 2.5) * st; y = y1 + (14 if i % 2 else -10); f = 3 + i * 4; t = D((-5, 4, -3, 6, -4, 5)[i]); key(g, f, location=at(x + 300, y - 1300, d), rotation_euler=(5, 3, 2)); key(g, f + 10, location=at(x, y, d), rotation_euler=(0, t, D(-8))); key(g, f + 13, location=at(x, y - 45, d), rotation_euler=(0, -t, D(8))); key(g, f + 18, location=at(x, y, d), rotation_euler=(0, t, D(6 if i < 3 else -6))); hop(g, 66 + i * 3, at(x, y, d), 0.25, 1, 9); ease_all(g)
    yb = 735 if not BOX else 840; w, h = (px_size(1260, d), px_size(440, d)) if not BOX else (px_size(1500, d), px_size(760, d)); p = grp('pad', 960, yb, d + 0.3); p.rotation_mode = 'XYZ'; rbox('pp', (w, 0.15, h), (0, 0, 0), shine('ppm', '#FFFFFF', 0.7, 0, 0.12), 0.08, p, sub=False); rbox('pt', (w, 0.2, h * 0.14), (0, -0.03, h * 0.45), shine('ptm', '#FF5A4E', 0.4, 0, 0.12), 0.05, p, sub=False)
    for i in range(9):
        torus('pr%d' % i, 0.13, 0.035, ((i - 4) * w / 9.5, -0.1, h * 0.5), shine('prm', '#DCE6F2', 0.2, 0.6), (0, PI / 2, 0), p)
    for i in range(4 if BOX else 2):
        rbox('pl%d' % i, (w * 0.94, 0.02, 0.03), (0, -0.09, h * (0.2 - i * (0.5 if not BOX else 0.2))), mat('plm', '#9CC9F5', 0.6), 0, p, sub=False)
    key(p, 14, location=at(960, yb + 1300, d + 0.3), rotation_euler=(0, D(6), 0)); key(p, 25, location=at(960, yb - 20, d + 0.3), rotation_euler=(0, D(-2), 0)); key(p, 30, location=at(960, yb, d + 0.3), rotation_euler=(0, D(-1), 0)); ease_all(p)
    r = name_row('b', 'LISTS', 1060 if not BOX else 960, yb + 30 if not BOX else yb - 60, 800 if not BOX else 1200, d - 0.1, dk, edge='#FFC83D', tilt=3); slam_in(r, 34, d - 0.1, 3, 1400)
    ck = [(-0.5, 0.05), (-0.32, 0.22), (-0.1, 0.0), (0.45, 0.62), (0.62, 0.45), (-0.1, -0.36)]
    for i in range(1 if not BOX else 3):
        o = slab('ck%d' % i, [(x * (1.3 if not BOX else 0.75), zz * (1.3 if not BOX else 0.75)) for x, zz in ck], 0.14, gn, None, (0, 0, 0), 0.03); k = 60 + i * 6; o.location = at(480, yb + 30, d - 0.3) if not BOX else at(560 + i * 400, yb + 230, d - 0.3); key(o, k, scale=(0.001,) * 3, rotation_euler=(0, -1, 0)); key(o, k + 6, scale=(1.3,) * 3, rotation_euler=(0, 0.15, 0)); key(o, k + 11, scale=(1, 1, 1), rotation_euler=(0, 0, 0)); ease_all(o)
    boom(0, 480 if not BOX else 960, yb, 0, 62, 44, (4, 10), (26, 40))


def t_tower():
    """A goat boings from camp to camp up a paper mountain and plants the flag at the very top."""
    z = room('#5CC8FF', '#74D2FF', '#4CB050', 960 if not BOX else 1260, cy=300); cr, rd = shine('cr', '#FFF8EA', 0.4, 0, 0.18), shine('rd', '#FF4B45', 0.3, 0, 0.18); mx = 1430 if not BOX else 960; d = 4.0; base, peak = (1000, 340) if not BOX else (1300, 750); hw = 560 if not BOX else 820
    def mt(nm, x, y0, y1, w, dd, c, snow):
        A, B, T = at(x - w, y0, dd), at(x + w, y0, dd), at(x, y1, dd); slab(nm, [(A.x, A.z), (T.x - 0.5, T.z - 0.1), (T.x, T.z), (T.x + 0.45, T.z - 0.1), (B.x, B.z)], 0.6, c, None, (0, dd, 0), 0.05); u = 0.27; L, R_ = A.lerp(T, 1 - u), B.lerp(T, 1 - u); n = 6; zig = [(L.x + (R_.x - L.x) * k / n, L.z + (0.32 if k % 2 else -0.22)) for k in range(1, n)]
        slab(nm + 's', [(L.x, L.z)] + [(T.x - 0.52, T.z - 0.06), (T.x, T.z + 0.06), (T.x + 0.47, T.z - 0.06)] + [(R_.x, R_.z)] + zig[::-1], 0.7, snow, None, (0, dd - 0.02, 0), 0.04)
    sn = shine('sn', '#FFFFFF', 0.9, 0, 0.25); mt('m1', mx - hw * 0.75, base, peak + 260, hw * 0.75, 6.4, shine('mm1', '#7C8FE0', 0.8, 0, 0.1), sn); mt('m2', mx + hw * 0.8, base, peak + 320, hw * 0.75, 6.2, shine('mm2', '#8B9BEA', 0.8, 0, 0.1), sn); mt('m0', mx, base, peak, hw, d, shine('mm0', '#5566CC', 0.8, 0, 0.1), sn)
    S = [(0.0, 0.95), (-0.42, 0.78), (0.3, 0.62), (-0.24, 0.45), (0.16, 0.27), (0.0, 0.0)]; pts = [(mx + u * hw, peak + v * (base - peak)) for u, v in S]; gd = shine('gd', '#FFC83D', 0.3, 0.1, 0.4)
    for i, (x, y) in enumerate(pts[1:-1]):
        o = grp('cp%d' % i, x, y, d - 0.5); slab('tn%d' % i, [(-0.34, 0), (0.34, 0), (0, 0.5)], 0.3, shine('tnm%d' % i, ('#FF8A3C', '#2ED3B7', '#FF6FB5', '#FFC83D')[i], 0.5, 0, 0.2), o, (0, 0, 0), 0.03)
    g = goat('gt'); g.rotation_mode = 'XYZ'; k = 0.62 if not BOX else 0.72; f = 12
    for i, (x, y) in enumerate(pts):
        P = at(x, y, d - 1.0) + Vector((0, 0, 0.72 * k)); key(g, f, location=P, scale=(k * 1.1, k, k * 0.85)); key(g, f + 2, scale=(k * 0.95, k, k * 1.08))
        if i < 5:
            x2, y2 = pts[i + 1]; key(g, f + 5, location=at((x + x2) / 2, min(y, y2) - 110, d - 1.0), rotation_euler=(0, D(360 * (i + 0.5) if i % 2 else 0), 0)); f += 9
    key(g, 89, location=P, scale=(k,) * 3, rotation_euler=(0, 0, 0)); ease_all(g)
    for fr in (12, 21, 30, 39, 48, 57):
        key(g, fr, rotation_euler=(0, 0, 0))
    fl = grp('fl', mx + (95 if not BOX else 110), peak, d - 0.9); cyl('fp', 0.05, 1.7, (0, 0, 0.85), shine('fpm', '#FFF8EA', 0.4), (0, 0, 0), 0.01, fl); fg = slab('ff', [(0, 0), (1.0, -0.28), (0, -0.6)], 0.06, shine('ffm', '#FF4B45', 0.5, 0, 0.2), fl, (0.04, 0, 1.68), 0.01); key(fl, 58, scale=(0.001,) * 3); key(fl, 63, scale=(1.2,) * 3); key(fl, 68, scale=(1, 1, 1)); ease_all(fl)
    for j, fr in enumerate(range(60, 92, 5)):
        key(fg, fr, rotation_euler=(0, 0, D(18 if j % 2 else -18)))
    ease_all(fg)
    for i, (x, y) in enumerate(((260, 120), (1750, 80)) if not BOX else ((220, 560), (1720, 600))):
        c = grp('cl%d' % i, x, y, 7.4); [ball('cb%d%d' % (i, q), r_, (dx, 0, dz), sn, c) for q, (dx, dz, r_) in enumerate(((-0.8, 0, 0.5), (0, 0.2, 0.75), (0.8, 0, 0.55)))]; key(c, 0, location=at(x - 50, y, 7.4)); key(c, 90, location=at(x + 50, y, 7.4)); ease_all(c, 'LINEAR')
    r1, r2 = (name_row('a', 'TOP OF', 500, 310, 780, 1.2, cr, tilt=5), name_row('b', 'THE LIST', 520, 620, 920, 1.0, rd, edge='#FFF8EA', tilt=5)) if not BOX else (name_row('a', 'TOP OF', 960, 10, 1220, 1.4, cr, tilt=5), name_row('b', 'THE LIST', 960, 350, 1560, 1.4, rd, edge='#FFF8EA', tilt=5)); slam_in(r1, 16, 1.2 if not BOX else 1.4, 2); slam_in(r2, 34, 1.0 if not BOX else 1.4, 2); boom(0, mx, peak - 60, 1.5, 60, 50, (4, 10), (28, 42))


def t_gold():
    """A pan scoops up, swirls and flips; the gravel flies off and solid gold letters are left."""
    z = room('#1FB5C9', '#33C3D6', '#1672A8', 900 if not BOX else 1190, cy=430); au = shine('au', '#FFC21F', 0.16, 0.45, 0.28); cr = shine('cr', '#FFF8EA', 0.4, 0, 0.16); F = 34; px, py = (960, 860) if not BOX else (960, 1040); pn = link('pan', None); pn.rotation_mode = 'XYZ'; st = shine('stl', '#8D9BB5', 0.25, 0.6); cone('pc', 1.9, 0.7, (0, 0, 0), st, (PI, 0, 0), pn, 1.25, 48); torus('pr', 1.9, 0.1, (0, 0, 0.35), shine('stl2', '#C9D3E0', 0.2, 0.6), (0, 0, 0), pn); cyl('pi', 1.72, 0.05, (0, 0, 0.3), shine('wt', '#6FD8F0', 0.08, 0, 0.2), (0, 0, 0), 0, pn)
    P = at(px, py, 1.4); key(pn, 0, location=P + Vector((0, 0, -5)), rotation_euler=(D(22), 0, 0)); key(pn, 9, location=P)
    for j, f in enumerate(range(12, F - 4, 4)):
        an = j * PI / 2; key(pn, f, location=P + Vector((0.3 * math.cos(an), 0.2 * math.sin(an), 0)), rotation_euler=(D(24 + 9 * math.sin(an)), D(10 * math.cos(an)), 0))
    key(pn, F - 3, location=P + Vector((0, 0, -0.45)), rotation_euler=(D(30), 0, 0)); key(pn, F, location=P + Vector((0, 0, 0.8)), rotation_euler=(D(14), 0, 0)); key(pn, F + 10, location=P, rotation_euler=(D(26), 0, 0)); key(pn, 70, rotation_euler=(D(24), D(4), 0)); key(pn, 89, rotation_euler=(D(24), D(-4), 0)); ease_all(pn); rn = random.Random(8)
    for i in range(54):   # gravel in the pan, then flung
        gold = i % 5 == 0; o = rock('rk%d' % i, rn.uniform(0.1, 0.22), au if gold else mat('gv%d' % (i % 3), ('#7A5A44', '#9B8B7A', '#5E6B80')[i % 3], 0.9), None, seed=i); an, r_ = rn.uniform(0, 2 * PI), math.sqrt(rn.random()) * 1.4; o.parent = pn
        for j, f in enumerate(range(0, F + 1, 4)):
            a_ = an + j * 0.55; key(o, f, location=(r_ * math.cos(a_), r_ * math.sin(a_), 0.4))
        if gold:
            key(o, 90, location=(r_ * math.cos(a_ + 0.5), r_ * math.sin(a_ + 0.5), 0.42))
        else:
            vx, vz = math.cos(a_) * rn.uniform(2, 6), rn.uniform(5, 10)
            for j in range(1, 10):
                t = j * 0.13; key(o, F + j * 4, location=(r_ * math.cos(a_) + vx * t, r_ * math.sin(a_) - 2 * t, 0.4 + vz * t - 6.5 * t * t), rotation_euler=(t * 6, t * 5, 0))
            key(o, F + 22, scale=(1, 1, 1)); key(o, F + 32, scale=(0.001,) * 3)
        ease_all(o, 'LINEAR')
    r1, r2 = (name_row('a', 'NUGGET', 960, 210, 1240, 1.6, au, edge='#7A3A0E', tilt=6), name_row('b', 'HUNT', 960, 490, 800, 1.2, cr, tilt=6)) if not BOX else (name_row('a', 'NUGGET', 960, 80, 1620, 1.6, au, edge='#7A3A0E', tilt=6), name_row('b', 'HUNT', 960, 500, 1220, 1.2, cr, tilt=6)); shoot(r1, F, px, py - 60, 1.6, 15); shoot(r2, F + 8, px, py - 60, 1.2, 15)
    for i in range(34):
        o = ball('dr%d' % i, rn.uniform(0.04, 0.11), (0, 0, 0), bpy.data.materials['wt']); fly(o, F + i % 4, at(px, py - 60, 0.6), Vector((rn.uniform(-5, 5), -2, rn.uniform(4, 10))), 30, 9, 0, 1, i)
    for i in range(14):   # glints on the gold
        g, x, y, t = r1[i % 6]; o = slab('gl%d' % i, star_pts(0.3, 4, 0.13), 0.01, flat_mat('glm', '#FFFFFF', 1.6) if i == 0 else bpy.data.materials['glm'], None, at(x + rn.uniform(-80, 80), y + rn.uniform(-70, 70), 0.6), 0); no_light(o); k = 56 + i * 2.4; key(o, k - 1, scale=(0.001,) * 3); key(o, k + 3, scale=(1, 1, 1)); key(o, k + 7, scale=(0.001,) * 3); ease_all(o)


def t_auction():
    """Paddles shoot up along the front row, the gavel comes down, and ONCE jumps off the block."""
    z = room('#8A3FE0', '#9B52EE', None, cy=400); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('yl', '#FFC83D', 0.3, 0, 0.18); wd, dw, gd = shine('wd', '#B5652B', 0.3, 0, 0.08), shine('dw', '#8A4318', 0.35, 0, 0.06), shine('gd', '#FFC83D', 0.25, 0.4, 0.1); bx, by = (960, 760) if not BOX else (960, 930); F = 36; d = 2.0
    rbox('dk', (px_size(1500, 3.0), 1.2, 3), tuple(at(960, by + 235, 3.0)), dw, 0.08, None, sub=False); cyl('bl', 0.85, 0.3, tuple(at(bx, by + 35, d)), wd, (0, 0, 0), 0.07); torus('bt', 0.85, 0.05, tuple(at(bx, by + 30, d)), gd, (0, 0, 0))
    g = link('gv', None); g.rotation_mode = 'XYZ'; hd = link('gh', None); hd.parent = g; hd.location = (-2.3, 0, 0); cyl('gc', 0.52, 1.35, (0, 0, 0), wd, (0, 0, 0), 0.1, hd); [torus('gr%d' % q, 0.53, 0.06, (0, 0, q * 0.42), gd, (0, 0, 0), hd) for q in (-1, 1)]; cyl('gs', 0.13, 2.5, (-1.2, 0, 0), wd, (0, PI / 2, 0), 0.04, g); ball('gb', 0.2, (0.1, 0, 0), gd, g)
    P = at(bx, by, d) + Vector((2.3, 0, 0.86)); up, dn = D(62), 0
    for f, t in ((0, up), (12, up + 0.1), (20, D(30)), (26, up), (31, up + 0.15), (F, dn), (F + 4, D(16)), (F + 9, D(2)), (60, D(6)), (72, up * 0.7), (77, dn), (82, D(8)), (88, D(3))):
        key(g, f, rotation_euler=(0, t, 0), location=P)
    ease_all(g); K = ('frog', 'pig', 'cat', 'panda', 'mouse', 'fox'); N = 6 if not BOX else 5; stx = 1920 / N; y = 985 if not BOX else 1190; s = 0.5 if not BOX else 0.58
    LF = 30 if not BOX else 60
    for i in range(N):
        x = 960 + (i - (N - 1) / 2) * stx; q = -1 if x < 960 else 1; c = critter('c%d' % i, K[i], s); P0 = at(x, y, -0.4); bd = ball('cb%d' % i, s * 1.1, (0, 0.1, -s * 1.7), mat('cm%d' % i, ('#2ED3B7', '#FFC83D', '#FF6FB5', '#4FB8FF', '#FF8A3C', '#2ED3B7')[i], 0.8, 0.2), c); key(c, i, location=P0 + Vector((0, 0, -2))); key(c, i + 8, location=P0); hop(c, 40 + (i * 5) % 12, P0, 0.3, 4, 10); ease_all(c)
        p = link('pd%d' % i, None); p.rotation_mode = 'XYZ'; cyl('ps%d' % i, 0.05, 0.9, (0, 0, 0.45), wd, (0, 0, 0), 0.01, p); cyl('pc%d' % i, 0.42, 0.08, (0, 0, 1.15), shine('pm%d' % i, ('#FF5A4E', '#2E9BE8', '#1FB86A', '#FF8A3C', '#E5327A', '#2E9BE8')[i], 0.4, 0, 0.14), parent=p, bevel=0.02); w = word('pw%d' % i, str((i * 3 + 4) % 10), 0.5, (0, -0.07, 1.15), cr, 0.02); w.parent = p
        x2 = x + (stx * 0.33 if i % 2 else -stx * 0.33) * (0.8 if not BOX else 0.7); f = 10 + (i * 7) % 18; key(p, f, location=at(x2, y + 400, -0.2), rotation_euler=(0, 0, 0)); key(p, f + 6, location=at(x2, y - LF - 30, -0.2)); key(p, f + 10, location=at(x2, y - LF, -0.2))
        for j, fr in enumerate(range(f + 14, 90, 7)):
            key(p, fr, rotation_euler=(0, D(10 if j % 2 else -10), 0))
        ease_all(p)
    r1, r2 = (name_row('a', 'GOING', 560, 220, 860, 1.6, cr, tilt=5), name_row('b', 'ONCE', 1420, 220, 740, 1.6, yl, tilt=7)) if not BOX else (name_row('a', 'GOING', 960, 60, 1440, 2.2, cr, tilt=5), name_row('b', 'ONCE', 960, 470, 1260, 2.6, yl, tilt=7)); slam_in(r1, 12, 1.6 if not BOX else 2.2, 2); shoot(r2, F, bx, by, 1.6 if not BOX else 2.6, 15); flash('im', at(bx, by, 0.8), '#FFF3C4', px_size(460, 0.8), F, 11, 1.4); boom(0, bx, by - 20, 0.4, F, 46, (5, 11), (34, 50)); boom(60, bx, by - 20, 0.4, 77, 20, (3, 7), (14, 20))


def t_haunted():
    """A crooked house lights its windows one by one, ghosts pour out of the door, and one of them has a question."""
    z = room('#5B2FD6', '#6B40E4', '#1C1350', 950 if not BOX else 1250, cy=330, emit=0.35); cr, gn = shine('cr', '#FFF8EA', 0.4, 0, 0.2), shine('gn', '#7CFF6B', 0.3, 0, 0.35); d = 4.2; hx, hy, s = (960, 985, 1.35) if not BOX else (960, 1270, 1.45); g = link('hs', None); g.rotation_mode = 'XYZ'; wl, rf, wn = shine('wl', '#3B2A7E', 0.8, 0, 0.1), shine('rf', '#20164F', 0.8, 0, 0.05), None
    parts = (([(-1.6, 0), (1.6, 0), (1.5, 2.1), (-1.5, 2.1)], wl, 0), ([(-1.9, 2.0), (1.9, 2.0), (0.2, 3.5)], rf, -0.05), ([(1.3, 0), (2.5, 0), (2.6, 2.9), (1.4, 2.9)], wl, 0.1), ([(1.1, 2.8), (2.95, 2.8), (2.2, 4.4)], rf, 0.05), ([(-2.6, 0), (-1.4, 0), (-1.35, 1.5), (-2.5, 1.5)], wl, 0.1), ([(-2.85, 1.4), (-1.2, 1.4), (-2.1, 2.5)], rf, 0.05))
    for i, (p, m, y) in enumerate(parts):
        slab('hp%d' % i, p, 0.6, m, g, (0, y, 0), 0.04)
    for i, (x, zz, w, h) in enumerate(((-0.8, 1.35, 0.5, 0.65), (0.8, 1.35, 0.5, 0.65), (2.0, 2.05, 0.46, 0.7), (-2.0, 0.75, 0.42, 0.5), (0.1, 2.6, 0.4, 0.45), (2.0, 0.8, 0.46, 0.6))):
        off = slab('wo%d' % i, [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 4), (0, h / 2), (-w / 2, h / 4)], 0.06, mat('wom', '#150E38', 0.5) if i == 0 else bpy.data.materials['wom'], g, (x, -0.4, zz), 0.01); on = slab('wi%d' % i, [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 4), (0, h / 2), (-w / 2, h / 4)], 0.08, shine('wim', '#FFD23F', 0.5, 0, 1.3) if i == 0 else bpy.data.materials['wim'], g, (x, -0.42, zz), 0.01); f = 10 + i * 4
        for fr, v in ((0, 0), (f, 1), (f + 2, 0), (f + 3, 1)):
            key(on, fr, scale=(1, 1, 1) if v else (0.001,) * 3)
        ease_all(on, 'CONSTANT'); rbox('wx%d' % i, (0.05, 0.05, h * 0.9), (x, -0.5, zz), rf, 0, g, sub=False); rbox('wy%d' % i, (w, 0.05, 0.05), (x, -0.5, zz - h * 0.08), rf, 0, g, sub=False)
    slab('dr', [(-0.42, 0), (0.42, 0), (0.42, 0.75), (0, 1.05), (-0.42, 0.75)], 0.08, shine('drm', '#7CFF6B', 0.5, 0, 0.9), g, (0, -0.42, 0), 0.02); H_ = at(hx, hy, d); key(g, 0, location=H_, scale=(s, s, s * 0.02)); key(g, 8, scale=(s, s, s * 1.12)); key(g, 13, scale=(s, s, s * 0.95)); key(g, 18, scale=(s, s, s))
    for j, f in enumerate(range(26, 90, 9)):
        key(g, f, rotation_euler=(0, D(1.6 if j % 2 else -1.6), 0))
    ease_all(g); mo = ball('mn', 1.15, at(330 if not BOX else 330, 190 if not BOX else 560, 7.6), shine('mnm', '#FFE9A8', 0.9, 0, 0.9)); mo.scale = (1, 0.2, 1)
    for i, (x, y, k, f) in enumerate(((250, 640, 1.0, 36), (1680, 560, 1.15, 42), (500, 900, 0.75, 50), (1450, 900, 0.75, 56)) if not BOX else ((230, 830, 1.0, 36), (1700, 800, 1.1, 42), (420, 1150, 0.8, 50), (1510, 1140, 0.8, 56))):
        o = ghost('gh%d' % i, k, ('#EAF4FF', '#FFE3F2', '#E3FFE8', '#FFF6D6')[i]); o.rotation_mode = 'XYZ'; q = -1 if x < 960 else 1; key(o, f - 1, location=at(hx, hy - 60, d - 0.8), scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(o, f, scale=(0.2,) * 3); key(o, f + 8, location=at((x + hx) / 2, y - 60, 1.5), scale=(0.8,) * 3, rotation_euler=(0, D(q * 30), 0)); key(o, f + 17, location=at(x, y, 1.0), scale=(1, 1, 1), rotation_euler=(0, D(-q * 8), 0)); key(o, f + 26, location=at(x, y - 28, 1.0)); key(o, f + 36, location=at(x, y + 10, 1.0), rotation_euler=(0, D(q * 6), 0)); ease_all(o)
    r1, r2 = (name_row('a', 'HAUNTED', 960, 250, 1300, 1.4, cr, tilt=6), name_row('b', 'QUIZ', 960, 610, 820, 0.8, gn, tilt=7)) if not BOX else (name_row('a', 'HAUNTED', 960, 90, 1640, 1.4, cr, tilt=6), name_row('b', 'QUIZ', 960, 490, 1180, 0.8, gn, tilt=7)); slam_in(r1, 18, 1.4, 2)
    for i, (q, x, y, t) in enumerate(r2):   # QUIZ floats up out of the door
        f = 42 + i * 3; key(q, f - 1, location=at(hx, hy - 60, d - 0.8), scale=(0.001,) * 3); key(q, f, scale=(0.2,) * 3, rotation_euler=(0, -t * 5, 0)); key(q, f + 12, location=at(x, y - 50, 0.8), scale=(1.1,) * 3, rotation_euler=(0, t * 2, 0)); key(q, f + 18, location=at(x, y, 0.8), scale=(1, 1, 1), rotation_euler=(0, t, 0)); key(q, f + 27, location=at(x, y - 12, 0.8)); key(q, f + 36, location=at(x, y, 0.8)); ease_all(q)


def t_control():
    """Switches flip, dials spin, a lever slams over, the siren turns, and the name lights up on the desk."""
    z = room('#2ED3B7', '#42DDC3', None, cy=350); cr, rd = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('rd', '#FF4B45', 0.3, 0, 0.2); dsk, rim, wh, dk = shine('dsk', '#3B3F94', 0.5, 0, 0.1), shine('rim', '#FFC83D', 0.3, 0.1, 0.12), shine('wh', '#FFF8EA', 0.5, 0, 0.1), mat('dk', '#1B1B45', 0.5); py, h = (860, 560) if not BOX else (1060, 820); d = 2.2
    p = grp('pan', 960, py, d); p.rotation_mode = 'XYZ'; W = px_size(1840 if not BOX else 1760, d); Hh = px_size(h, d); rbox('pb', (W, 0.6, Hh), (0, 0.3, 0), dsk, 0.2, p, sub=False); rbox('pr', (W + 0.2, 0.5, 0.2), (0, 0.2, Hh / 2), rim, 0.08, p, sub=False); u = px_size(1, d)
    for j, f in enumerate(range(30, 90, 5)):
        key(p, f, location=at(960 + (5 if j % 2 else -5), py + (4 if j % 3 else -4), d))
    key(p, 0, location=at(960, py + 900, d)); key(p, 10, location=at(960, py - 12, d)); key(p, 15, location=at(960, py, d)); ease_all(p); ys = (-130, 70) if not BOX else (-240, 10)
    L = lambda x, y: ((x - 960) * u, -0.05, -(y) * u); C = ('#FF5A4E', '#FFC83D', '#2ED3B7', '#FF6FB5', '#4FB8FF', '#FF8A3C'); rn = random.Random(6)
    def button(i, x, y):
        cyl('bb%d' % i, 0.5, 0.12, L(x, y), wh, parent=p); o = link('bt%d' % i, None); o.parent = p; o.location = L(x, y); b = ball('bd%d' % i, 0.4, (0, -0.1, 0), shine('bdm%d' % i, C[i % 6], 0.2, 0, 0.3), o); b.scale = (1, 0.6, 1)
        for f in range(16 + rn.randrange(10), 88, 16):
            key(o, f, scale=(1, 1, 1)); key(o, f + 2, scale=(1.05, 0.3, 1.05)); key(o, f + 6, scale=(1, 1, 1))
        ease_all(o)
    def dial(i, x, y):
        cyl('db%d' % i, 0.58, 0.1, L(x, y), wh, parent=p); o = link('dl%d' % i, None); o.parent = p; o.location = L(x, y); o.rotation_mode = 'XYZ'; cyl('dg%d' % i, 0.42, 0.3, (0, -0.1, 0), shine('dgm%d' % i, C[i % 6], 0.3, 0, 0.14), parent=o, verts=12); rbox('dp%d' % i, (0.09, 0.1, 0.34), (0, -0.27, 0.2), wh, 0.03, o, sub=False)
        for j, f in enumerate(range(14, 90, 12)):
            key(o, f, rotation_euler=(0, D((-120, 60, -30, 130, -90, 20, 90)[(i + j) % 7]), 0))
        ease_all(o)
    def switch(i, x, y):
        rbox('sb%d' % i, (0.5, 0.12, 0.95), L(x, y), dk, 0.1, p, sub=False); o = link('sw%d' % i, None); o.parent = p; o.location = L(x, y); o.rotation_mode = 'XYZ'; cyl('ss%d' % i, 0.09, 0.6, (0, -0.35, 0), wh, (PI / 2, 0, 0), 0.02, o); ball('sk%d' % i, 0.2, (0, -0.68, 0), shine('skm%d' % i, C[i % 6], 0.25, 0, 0.16), o); v = 38
        for f in range(18 + rn.randrange(8), 88, 13):
            key(o, f, rotation_euler=(D(v), 0, 0)); key(o, f + 3, rotation_euler=(D(-v), 0, 0)); v = -v
        ease_all(o)
    if BOX:
        lay = [(button, 250, 0), (switch, 480, 0), (dial, 720, 0), (button, 1200, 0), (switch, 1440, 0), (dial, 1680, 0), (dial, 250, 1), (button, 490, 1), (switch, 720, 1), (dial, 1200, 1), (button, 1440, 1), (switch, 1670, 1)]
    else:
        lay = [(button, 170, 0), (switch, 380, 0), (dial, 600, 0), (button, 1320, 0), (switch, 1540, 0), (dial, 1750, 0), (dial, 170, 1), (button, 390, 1), (switch, 600, 1), (dial, 1320, 1), (button, 1540, 1), (switch, 1750, 1)]
    for i, (fn, x, r_) in enumerate(lay):
        fn(i, x, ys[r_])
    rbox('lg', (0.4, 0.12, 2.2), L(960, -40 if not BOX else -110), dk, 0.1, p, sub=False); lv = link('lv', None); lv.parent = p; lv.location = L(960, -40 if not BOX else -110); lv.rotation_mode = 'XYZ'; cyl('ls', 0.12, 1.7, (0, -0.95, 0), shine('lsm', '#DCE6F2', 0.2, 0.6), (PI / 2, 0, 0), 0.03, lv); ball('lk', 0.42, (0, -1.85, 0), rd, lv); key(lv, 12, rotation_euler=(D(-42), 0, 0)); key(lv, 30, rotation_euler=(D(-46), 0, 0)); key(lv, 34, rotation_euler=(D(46), 0, 0)); key(lv, 38, rotation_euler=(D(38), 0, 0)); key(lv, 42, rotation_euler=(D(42), 0, 0)); ease_all(lv)
    for q in (-1, 1):   # sirens on the desk
        x, y = 960 + q * (800 if not BOX else 720), py - h / 2 - 50; cyl('ub%d' % q, 0.45, 0.2, tuple(at(x, y + 40, d)), dk, (0, 0, 0), 0.04); ball('us%d' % q, 0.42, tuple(at(x, y, d)), shine('usm%d' % q, '#FF3B2E', 0.1, 0, 0.9)); hl = flash('uh%d' % q, at(x, y, d - 0.6), '#FF6A4A', 1, 0, 90, 0.8); hl.animation_data_clear()
        for j, f in enumerate(range(34, 92, 7)):
            key(hl, f, scale=(px_size(190, d) if j % 2 == (q > 0) else 0.2,) * 3)
        key(hl, 33, scale=(0.001,) * 3); ease_all(hl)
    r1, r2 = (name_row('a', 'CONTROL', 960, 170, 1260, 1.6, cr, tilt=5), name_row('b', 'ROOM', 960, 450, 820, 1.4, rd, edge='#FFF8EA', tilt=7)) if not BOX else (name_row('a', 'CONTROL', 960, 30, 1600, 1.6, cr, tilt=5), name_row('b', 'ROOM', 960, 410, 1120, 1.4, rd, edge='#FFF8EA', tilt=7)); slam_in(r1, 12, 1.6, 2); shoot(r2, 35, 960, py - 60, 1.4, 14); boom(0, 960, py - 160, -0.4, 35, 50, (5, 11), (34, 50))


def t_agents():
    """Two teams stake their claim: tiles flip to red on one side and blue on the other, and a flag goes in each."""
    z = room('#5CC8FF', '#74D2FF', '#4CB050', 830 if not BOX else 1120, cy=350); R_, B_, cr = shine('R', '#F0384A', 0.35, 0, 0.16), shine('B', '#2E6BE8', 0.35, 0, 0.16), shine('cr', '#FFF8EA', 0.5, 0, 0.16); d = 1.6; tn, gr = mat('tan', '#E8D3A8', 0.7), mat('gr', '#3F9A3A', 0.9, 0.4); rows = (('WORD', 270, 1240, R_), ('TURF', 640, 1240, B_)) if not BOX else (('WORD', 130, 1560, R_), ('TURF', 590, 1560, B_)); n = 0
    for j, (text, y, w_, m) in enumerate(rows):
        st = w_ / 4; s = px_size(st * 0.92, d); hh = s * (1.0 if not BOX else 1.02)
        for i, ch in enumerate(text):
            x = 960 + (i - 1.5) * st; g = link('t%d' % n, None); g.rotation_mode = 'XYZ'; rbox('tb%d' % n, (s, 0.2, hh), (0, 0.1, 0), tn, 0.12, g, sub=False); rbox('tf%d' % n, (s, 0.2, hh), (0, -0.1, 0), m, 0.12, g, sub=False); l = word('tl%d' % n, ch, s * 0.92, (0, -0.26, 0), cr, 0.06); l.parent = g
            for q in range(3):
                rbox('tk%d%d' % (n, q), (s * (0.6 - q * 0.1), 0.03, 0.07), (0, 0.21, hh * (0.15 - q * 0.15)), mat('tkm', '#9B7F4E', 0.8), 0, g, sub=False)
            t = D((-3, 2, -2, 3)[i]); f0 = 2 + n; P = at(x, y, d); key(g, f0, location=P + Vector((0, 0, 9)), rotation_euler=(0, t, PI)); key(g, f0 + 9, location=P); f = (24 + i * 5) if j == 0 else (26 + (3 - i) * 5); key(g, f, location=P, rotation_euler=(0, t, PI)); key(g, f + 5, location=P + Vector((0, -1.4, 0.15)), rotation_euler=(0, t, PI / 2)); key(g, f + 10, location=P, rotation_euler=(0, t, D(-14))); key(g, f + 15, rotation_euler=(0, t, 0)); hop(g, 68 + i * 3, P, 0.2, 1, 9); ease_all(g); n += 1
    for q, m, kd in ((-1, R_, 'fox'), (1, B_, 'mouse')):   # a mound, a flag and its captain
        x = 960 + q * (790 if not BOX else 700); y = 930 if not BOX else 1200; o = ball('md%d' % q, 1.6, tuple(at(x, y - 95, 2.2)), gr); o.scale = (1.2, 1, 0.45)
        fl = grp('fl%d' % q, x - q * (20 if not BOX else -60), y - 40, 2.0); fl.rotation_mode = 'XYZ'; H = 3.6 if not BOX else 2.6; cyl('fp%d' % q, 0.08, H, (0, 0, H / 2), cr, (0, 0, 0), 0.02, fl); ball('fb%d' % q, 0.16, (0, 0, H), shine('gd', '#FFC83D', 0.2, 0.4, 0.1), fl); c = slab('fc%d' % q, [(0, 0), (q * 1.1, -0.1), (q * 0.85, -0.5), (q * 1.1, -0.95), (0, -0.85)], 0.07, m, fl, (0, 0, H - 0.15), 0.01); f = 40 + (q > 0) * 6
        P = at(x - q * (20 if not BOX else -60), y - 40, 2.0); key(fl, f - 8, location=P + Vector((0, 0, 9)), rotation_euler=(0, D(q * 20), 0)); key(fl, f, location=P, rotation_euler=(0, 0, 0)); key(fl, f + 3, rotation_euler=(0, D(q * 8), 0)); key(fl, f + 7, rotation_euler=(0, D(-q * 5), 0)); key(fl, f + 12, rotation_euler=(0, D(q * 2), 0)); ease_all(fl)
        for j, fr in enumerate(range(f, 92, 6)):
            key(c, fr, rotation_euler=(0, 0, D(14 if j % 2 else -14)))
        ease_all(c); a_ = critter('cp%d' % q, kd, 0.55); xc, yc = x + q * (10 if not BOX else -70), y - (165 if not BOX else 150); a_.rotation_mode = 'XYZ'; bd = ball('cb%d' % q, 0.62, (0, 0.1, -0.92), m, a_); bd.scale = (1.05, 0.8, 1.1); key(a_, f, location=at(xc, yc + 600, 1.0)); key(a_, f + 8, location=at(xc, yc, 1.0)); hop(a_, f + 10, at(xc, yc, 1.0), 0.5, 4, 9); ease_all(a_)
    for q in (-1, 1):
        for i in range(16):
            b = ball('dt%d%d' % (q, i), random.uniform(0.05, 0.14), (0, 0, 0), gr if i % 2 else mat('so', '#7A4A22', 0.9)); fly(b, 40 + (q > 0) * 6, at(960 + q * (770 if not BOX else 760), 890 if not BOX else 1160, 1.4), Vector((random.uniform(-3, 3), -2, random.uniform(3, 7))), 26, 9, 0, 1, i)
    boom(0, 960, 460, -0.4, 60, 50, (5, 11), (28, 42))


def t_crew():
    """A squad of sleepy light bulbs wakes up one after another until the whole row is blazing."""
    z = room('#5B2FD6', '#6B40E4', '#FF8A3C', 960 if not BOX else 1260, cy=640); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('yl', '#FFC83D', 0.3, 0, 0.2); N = 5; st = 360 if not BOX else 350; y = 770 if not BOX else 970; d = 1.6; s = 1.0 if not BOX else 1.02; dk, wh, me = mat('dk', '#1B1630', 0.2), shine('wh', '#FFFFFF', 0.4, 0, 0.2), shine('me', '#B9C6D6', 0.25, 0.7); C = ('#FFE36B', '#8CF0DC', '#FFB0D6', '#A9DDFF', '#FFC08A')
    for i in range(N):
        x = 960 + (i - 2) * st; yy = y + (30 if i % 2 else 0); g = link('b%d' % i, None); g.rotation_mode = 'XYZ'; f = 20 + (i * 2 % 5) * 5
        for nm, m, on in (('of', mat('ofm', '#8F86C9', 0.3, 0.1), 0), ('on', shine('onm%d' % i, C[i], 0.2, 0, 0.8), 1)):
            o = link('%s%d' % (nm, i), None); o.parent = g; ball('%sg%d' % (nm, i), 0.82 * s, (0, 0, 0.25 * s), m, o); cone('%sn%d' % (nm, i), 0.62 * s, 0.55 * s, (0, 0, -0.5 * s), m, (PI, 0, 0), o, 0.4 * s, 32)
            for fr, v in ((0, 1 - on), (f, on), (f + 2, 1 - on), (f + 4, on)):
                key(o, fr, scale=(1, 1, 1) if v else (0.001,) * 3)
            ease_all(o, 'CONSTANT')
        cyl('sc%d' % i, 0.4 * s, 0.42 * s, (0, 0, -0.95 * s), me, (0, 0, 0), 0.05, g); [torus('st%d%d' % (i, k), 0.41 * s, 0.045 * s, (0, 0, (-0.82 - k * 0.13) * s), me, (0, 0, 0), g) for k in range(3)]
        for q in (-1, 1):   # eyes open as it lights
            e = link('e%d%d' % (i, q), None); e.parent = g; e.location = (q * 0.28 * s, -0.74 * s, 0.35 * s); ball('ew%d%d' % (i, q), 0.2 * s, (0, 0, 0), wh, e).scale = (0.9, 0.5, 1.1); ball('ep%d%d' % (i, q), 0.1 * s, (-q * 0.02, -0.1 * s, 0), dk, e); key(e, 0, scale=(1, 1, 0.12)); key(e, f + 3, scale=(1, 1, 0.12)); key(e, f + 6, scale=(1.1, 1, 1.2)); key(e, f + 10, scale=(1, 1, 1)); k = 64 + i * 3; key(e, k, scale=(1, 1, 1)); key(e, k + 2, scale=(1, 1, 0.08)); key(e, k + 4, scale=(1, 1, 1)); ease_all(e)
        slab('mo%d' % i, [(0.2 * s * math.cos(t), 0.18 * s * math.sin(t)) for t in (PI + k * PI / 10 for k in range(11))], 0.05, dk, g, (0, -0.8 * s, 0.1 * s), 0.01); P = at(x, yy, d); key(g, i, location=P + Vector((0, 0, -6)), rotation_euler=(0, 0, 0)); key(g, i + 9, location=P, rotation_euler=(0, D(8 if i % 2 else -8), 0)); key(g, f, location=P, rotation_euler=(0, D(8 if i % 2 else -8), 0)); key(g, f + 5, location=P + Vector((0, 0, 0.7)), rotation_euler=(0, 0, 0)); key(g, f + 10, location=P)
        for j, fr in enumerate(range(f + 14, 92, 10)):
            key(g, fr, location=P + Vector((0, 0, 0)), rotation_euler=(0, D(5 if (i + j) % 2 else -5), 0)); key(g, fr + 5, location=P + Vector((0, 0, 0.22)))
        ease_all(g); h = flash('hl%d' % i, at(x, yy - 20, d + 1.2), C[i], 1, 0, 90, 0.7); h.animation_data_clear(); r_ = px_size(270, d); key(h, f + 3, scale=(0.001,) * 3); key(h, f + 4, scale=(r_ * 1.2,) * 3); key(h, f + 9, scale=(r_,) * 3); ease_all(h)
    r1, r2 = (name_row('a', 'HINT', 520, 250, 700, 1.4, cr, tilt=5), name_row('b', 'SQUAD', 1350, 250, 880, 1.4, yl, tilt=6)) if not BOX else (name_row('a', 'HINT', 960, 60, 1100, 1.6, cr, tilt=5), name_row('b', 'SQUAD', 960, 450, 1440, 2.6, yl, tilt=6)); slam_in(r1, 14, 1.4 if not BOX else 1.6, 2); slam_in(r2, 34, 1.4 if not BOX else 2.6, 2); boom(0, 960, y - 150, 0, 50, 56, (5, 11), (34, 46))


def t_meld():
    """An ice cube and a flame at either end of a long slider; the pin shoots back and forth and settles in the middle."""
    z = room('#FF8FC2', '#FF9FCC', '#5B2FD6', 960 if not BOX else 1260, cy=420); cr, vi = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('vi', '#4B22C4', 0.3, 0, 0.16); ry = 860 if not BOX else 1010; d = 1.8; L = 560 if not BOX else 540; dk, wh = mat('dk', '#1B1630', 0.2), shine('wh', '#FFFFFF', 0.4, 0, 0.14); N = 15; c0, c1, c2 = (0.31, 0.72, 1.0), (1.0, 0.95, 0.75), (1.0, 0.35, 0.2); w = px_size(2 * L / N, d)
    rbox('rb', (w * N + 0.5, 0.4, 0.95), tuple(at(960, ry, d + 0.2)), shine('rbm', '#2B1D78', 0.4), 0.3, None, sub=False)
    for i in range(N):   # cold to hot
        t = i / (N - 1); a_, b_ = (c0, c1) if t < 0.5 else (c1, c2); u = (t * 2) % 1 if t < 1 and t != 0.5 else (0 if t == 0.5 else 1); c = '#%02X%02X%02X' % tuple(int(255 * (p + (q - p) * u)) for p, q in zip(a_, b_)); o = rbox('sg%d' % i, (w * 0.9, 0.3, 0.6), (0, 0, 0), shine('sm%d' % i, c, 0.35, 0, 0.25), 0.1, None, sub=False); P = at(960 + (i - (N - 1) / 2) * 2 * L / N, ry, d); key(o, 4 + i // 2, location=P + Vector((0, 0, -4))); key(o, 12 + i // 2, location=P); k = 56 + abs(i - 7) * 2; key(o, k, location=P); key(o, k + 4, location=P + Vector((0, 0, 0.35))); key(o, k + 9, location=P); ease_all(o)
    def face(g, s, y, zz):
        for q in (-1, 1):
            ball(g.name + 'w%d' % q, 0.2 * s, (q * 0.28 * s, y, zz + 0.15 * s), wh, g).scale = (0.9, 0.5, 1.1); ball(g.name + 'p%d' % q, 0.1 * s, (q * 0.25 * s, y - 0.1 * s, zz + 0.15 * s), dk, g)
        slab(g.name + 'm', [(0.2 * s * math.cos(t), 0.16 * s * math.sin(t)) for t in (PI + k * PI / 10 for k in range(11))], 0.05, dk, g, (0, y - 0.02, zz - 0.12 * s), 0.01)
    X = 770 if not BOX else 740; ic = link('ic', None); ic.rotation_mode = 'XYZ'; rbox('icb', (1.45, 1.1, 1.45), (0, 0, 0), shine('icm', '#9FE4FF', 0.08, 0.05, 0.35), 0.22, ic); rbox('icc', (1.5, 1.15, 0.3), (0, 0, 0.68), shine('sn', '#FFFFFF', 0.9, 0, 0.25), 0.14, ic); face(ic, 1.15, -0.62, -0.05); fi = link('fi', None); fi.rotation_mode = 'XYZ'; FP = [(0, -0.75), (0.6, -0.6), (0.85, 0.0), (0.6, 0.6), (0.5, 1.15), (0.15, 0.75), (-0.05, 1.45), (-0.45, 0.7), (-0.65, 0.95), (-0.85, 0.0), (-0.6, -0.6)]; slab('fi1', FP, 0.5, shine('fim', '#FF5A1F', 0.4, 0, 0.5), fi, (0, 0.1, 0), 0.12); slab('fi2', [(x * 0.66, zz * 0.66 - 0.15) for x, zz in FP], 0.3, shine('fin', '#FFC02E', 0.4, 0, 0.6), fi, (0, -0.25, 0), 0.08); face(fi, 1.0, -0.48, -0.2)
    for o, q in ((ic, -1), (fi, 1)):
        P = at(960 + q * X, ry - 20, d - 0.2); key(o, 2, location=P + Vector((q * 5, 0, 0))); key(o, 11, location=P)
        for j, f in enumerate(range(16, 90, 8)):
            key(o, f, location=P, rotation_euler=(0, D(q * (-12 if (j % 2) == (q > 0) else 5)), 0), scale=(1.07, 1, 0.93) if j % 2 else (0.96, 1, 1.06))
        ease_all(o)
    pn = link('pn', None); pn.rotation_mode = 'XYZ'; rr = shine('pr', '#8A5BFF', 0.2, 0, 0.18); ball('pb', 0.46, (0, 0, 1.25), rr, pn); cone('pc', 0.36, 1.05, (0, 0, 0.55), rr, (PI, 0, 0), pn, 0.02, 32); ball('pi', 0.2, (0, -0.36, 1.25), wh, pn)
    for f, x in ((10, -0.9), (18, 0.92), (26, -0.8), (34, 0.65), (41, -0.4), (47, 0.22), (52, -0.1), (57, 0.02), (89, 0.0)):
        key(pn, f, location=at(960 + x * L, ry - 30, d - 0.5))
    for f, t in ((10, 0), (14, 28), (22, -28), (30, 24), (38, -20), (44, 12), (50, -7), (56, 3), (60, 0)):
        key(pn, f, rotation_euler=(0, D(t), 0))
    u_ = 0.85 if not BOX else 1; key(pn, 58, scale=(u_,) * 3); key(pn, 62, scale=(u_ * 1.2,) * 3); key(pn, 68, scale=(u_,) * 3); ease_all(pn)
    r1, r2 = (name_row('a', 'SOMEWHERE', 960, 165, 1380, 1.6, cr, tilt=4), name_row('b', 'BETWEEN', 960, 420, 1120, 1.4, vi, edge='#FFF8EA', tilt=6)) if not BOX else (name_row('a', 'SOMEWHERE', 960, 60, 1700, 1.6, cr, tilt=4), name_row('b', 'BETWEEN', 960, 420, 1560, 1.4, vi, edge='#FFF8EA', tilt=6)); slam_in(r1, 12, 1.6, 2)
    for i, (g, x, y, t) in enumerate(r2):   # BETWEEN closes in from both sides
        q = -1 if i < 3 else 1; f = 34 + abs(i - 3) * 2; key(g, f, location=at(x + q * 2000 if i != 3 else x, y if i != 3 else y - 1300, 1.4), rotation_euler=(0, D(q * 30), 0)); key(g, f + 10, location=at(x - q * 25, y, 1.4), rotation_euler=(0, -t, 0)); key(g, f + 15, location=at(x, y, 1.4), rotation_euler=(0, t, 0)); ease_all(g)
    boom(0, 960, ry - 140, 0, 60, 56, (5, 11), (28, 42))


def t_split():
    """A cosy house shakes, cracks and slides apart into a yes half and a no half."""
    z = room('#FFC83D', '#FFD155', '#3F9A3A', 950 if not BOX else 1250, cy=560); cr, rd = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('rd', '#E5213F', 0.3, 0, 0.16); hx, hy, d = (960, 980, 2.6) if not BOX else (960, 1280, 2.6); s = 1.1 if not BOX else 1.2; F = 30; zig = [(0.0, 0.0), (0.22, 0.5), (-0.2, 1.05), (0.2, 1.6), (-0.16, 2.1), (0.12, 2.6), (0.0, 3.25)]; wn, dk = shine('wn', '#FFF3B0', 0.3, 0, 0.6), mat('dk', '#3B1E5E', 0.6); G = {}
    for q, wc, rc in ((-1, '#2ED3B7', '#1B8F80'), (1, '#FF6B5E', '#B32A38')):
        g = link('hf%d' % q, None); g.rotation_mode = 'XYZ'; G[q] = g; g.scale = (s,) * 3; pts = [(q * 2.0, 0), (q * 2.0, 1.8)] + [p for p in zig[::-1] if p[1] <= 1.8]; pts = pts if q < 0 else pts; slab('hw%d' % q, pts if q > 0 else pts[::-1], 1.2, shine('hwm%d' % q, wc, 0.6, 0, 0.14), g, (0, 0, 0), 0.03)
        rp = [(q * 2.45, 1.65), (0.0, 3.35)] + [p for p in zig[::-1] if 1.65 < p[1] < 3.2] + [(0.02 * q, 1.65)]; slab('hr%d' % q, rp if q > 0 else rp[::-1], 1.5, shine('hrm%d' % q, rc, 0.6, 0, 0.1), g, (0, 0, 0), 0.03)
        rbox('wf%d' % q, (0.95, 0.1, 0.95), (q * 1.1, -0.64, 1.0), cr, 0.05, g, sub=False); rbox('wg%d' % q, (0.78, 0.1, 0.78), (q * 1.1, -0.68, 1.0), wn, 0.02, g, sub=False); rbox('wa%d' % q, (0.06, 0.1, 0.8), (q * 1.1, -0.73, 1.0), cr, 0, g, sub=False); rbox('wb%d' % q, (0.8, 0.1, 0.06), (q * 1.1, -0.73, 1.0), cr, 0, g, sub=False)
        c = critter('cr%d' % q, 'bunny' if q < 0 else 'bear', 0.4); c.parent = g; c.rotation_mode = 'XYZ'; c.location = (q * 1.15, 0.0, 2.1); key(c, F + 8, location=(q * 1.25, 0.0, 1.6), scale=(0.001,) * 3); key(c, F + 9, scale=(1, 1, 1)); key(c, F + 16, location=(q * 1.35, 0.0, 3.1)); key(c, F + 22, location=(q * 1.35, 0.0, 2.95))
        for j, f in enumerate(range(F + 26, 90, 7)):
            key(c, f, rotation_euler=(0, D(9 if j % 2 else -9), D(-q * 25)))
        ease_all(c); P = at(hx, hy, d); gap = px_size(370 if not BOX else 235, d); key(g, 0, location=P + Vector((0, 0, 8)), rotation_euler=(0, 0, 0)); key(g, 8, location=P); key(g, 10, scale=(s * 1.06, s, s * 0.9)); key(g, 15, scale=(s, s, s))
        for j, f in enumerate(range(18, F, 2)):
            key(g, f, location=P + Vector((0.06 if j % 2 else -0.06, 0, 0)), rotation_euler=(0, D(1.2 if j % 2 else -1.2), 0))
        key(g, F, location=P, rotation_euler=(0, 0, 0)); key(g, F + 7, location=P + Vector((q * gap * 1.12, 0, 0.1)), rotation_euler=(0, D(q * 11), 0)); key(g, F + 13, location=P + Vector((q * gap, 0, 0)), rotation_euler=(0, D(q * 3), 0)); key(g, F + 18, rotation_euler=(0, D(q * 5), 0)); ease_all(g)
        t = thumb('th%d' % q, shine('thm%d' % q, '#1FB86A' if q < 0 else '#E5213F', 0.35, 0, 0.16)); t.rotation_mode = 'XYZ'; tx = hx + q * (850 if not BOX else 110); ty = 380 if not BOX else (1010 if q < 0 else 1180); k = 1.0 if not BOX else 0.001; r_ = 0 if q < 0 else PI; key(t, F + 14, location=at(tx, ty, 0.8), scale=(0.001,) * 3, rotation_euler=(0, r_ - 1, 0)); key(t, F + 21, scale=(k * 1.25,) * 3, rotation_euler=(0, r_ + 0.2, 0)); key(t, F + 27, scale=(k,) * 3, rotation_euler=(0, r_, 0)); hop(t, 66 + (q > 0) * 6, at(tx, ty, 0.8), 0.25, 2, 8); ease_all(t)
    bz = slab('bolt', [(-0.1, 5.4), (0.5, 5.4), (0.15, 3.9), (0.55, 3.9), (-0.2, 1.6), (0.0, 3.2), (-0.45, 3.2)], 0.1, flat_mat('bo', '#FFFBE0', 2.2), None, tuple(at(hx, hy, d) + Vector((0, -0.9, 0))), 0.01); no_light(bz); key(bz, F - 4, scale=(0.001,) * 3); key(bz, F - 3, scale=(1.2,) * 3); key(bz, F, scale=(0.001,) * 3); key(bz, F + 1, scale=(1.2,) * 3); key(bz, F + 4, scale=(0.001,) * 3); ease_all(bz, 'CONSTANT'); flash('im', at(hx, hy - 400, 0.8), '#FFFBE0', px_size(800, 0.8), F - 3, 12, 1.0)
    r1, r2 = (name_row('a', 'HOUSE', 960, 170, 880, 1.6, cr, tilt=4), name_row('b', 'DIVIDED', 960, 440, 880, 1.2, rd, edge='#FFF8EA', tilt=6)) if not BOX else (name_row('a', 'HOUSE', 960, 40, 1340, 1.6, cr, tilt=4), name_row('b', 'DIVIDED', 960, 420, 1600, 1.2, rd, edge='#FFF8EA', tilt=6)); slam_in(r1, 8, 1.6, 2)
    for i, (g, x, y, t) in enumerate(r2):   # DIVIDED bursts from the crack, too far apart, then closes up
        f = F + 2; q = (i - 3) / 3; key(g, f - 1, location=at(hx, y + 250, 1.2), scale=(0.001,) * 3); key(g, f, scale=(0.4,) * 3); key(g, f + 10, location=at(x + q * 190, y, 1.2), scale=(1.1,) * 3, rotation_euler=(0, D(q * 20), 0)); key(g, f + 20, location=at(x, y, 1.2), scale=(1, 1, 1), rotation_euler=(0, t, 0)); ease_all(g)
    boom(0, hx, hy - 300, 0.4, F + 1, 56, (5, 11), (36, 52))


def t_estimate():
    """Bowls roll in towards the little white ball. One stops a whisker away and gets the crown."""
    z = room('#4CC46B', '#5CD07A', '#2E8F4E', 900 if not BOX else 1180, cy=300); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.18), shine('yl', '#FFC83D', 0.3, 0, 0.18); fy = z; dk, wh = mat('dk', '#1B1630', 0.2), shine('wh', '#FFFFFF', 0.3, 0, 0.25); G = lambda x, y, r: Vector((x, y, fy + r)); T = Vector((0, 2.2, 0)) if not BOX else Vector((0, 3.0, 0))
    for k, (r, c) in enumerate(((3.4, '#37A35A'), (2.3, '#FFF8EA'), (1.35, '#37A35A'))):   # rings painted on the green
        cyl('rg%d' % k, r, 0.02, (T.x, T.y, fy + 0.012 * (k + 1)), mat('rgm%d' % k, c, 0.8), (0, 0, 0), 0)
    jk = ball('jk', 0.26, (0, 0, 0), wh); key(jk, 0, location=G(T.x, T.y + 1.5, 4)); key(jk, 7, location=G(T.x, T.y, 0.26)); key(jk, 10, location=G(T.x, T.y, 0.7)); key(jk, 14, location=G(T.x, T.y, 0.26)); ease_all(jk); R = 0.72
    E = ((-3.0, 1.6, '#E5213F', 12, -9, -4), (2.9, 3.0, '#2E6BE8', 17, 9, -3), (-1.9, 4.1, '#8A5BFF', 22, -9, 7), (2.1, 0.0, '#FF8A3C', 27, 8, -7), (0.95, 1.55, '#FF5FB0', 33, -7, -8))
    for i, (x, y, c, f, sx, sy) in enumerate(E):
        g = link('bw%d' % i, None); g.rotation_mode = 'XYZ'; ball('bb%d' % i, R, (0, 0, 0), shine('bm%d' % i, c, 0.15, 0, 0.14), g); [torus('bs%d%d' % (i, q), R * 0.86, 0.06, (0, q * R * 0.45, 0), wh, (PI / 2, 0, 0), g) for q in ()]
        sp = link('sp%d' % i, None); sp.parent = g; end = 27 if i < 4 else 30
        for q in (-1, 1):
            e = ball('be%d%d' % (i, q), 0.17, (q * 0.25, -0.63, 0.23), wh, sp); e.scale = (0.9, 0.5, 1.1); ball('bp%d%d' % (i, q), 0.085, (q * 0.23, -0.72, 0.23), dk, sp)
        slab('bo%d' % i, [(0.17 * math.cos(t), 0.14 * math.sin(t)) for t in (PI + k * PI / 10 for k in range(11))], 0.05, dk, sp, (0, -0.7, -0.03), 0.01)
        for j in range(9):
            t = j / 8; u = 1 - (1 - t) ** 2.4; fr = f + (end) * t; key(g, fr, location=G(sx + (x - sx) * u, sy + (y - sy) * u, R)); key(sp, fr, rotation_euler=((1 - u) * -9, 0, 0))
        if i == 4:
            for j, fr in enumerate(range(f + end + 4, 92, 5)):
                key(g, fr, location=G(x, y, R + (0.0 if j % 2 else 0.35)))
        ease_all(g, 'LINEAR'); sp.rotation_mode = 'XYZ'; ease_all(sp, 'LINEAR')
    x, y = E[4][0], E[4][1]; c = link('cw', None); c.rotation_mode = 'XYZ'; gd = shine('gd', '#FFC83D', 0.2, 0.4, 0.2); cyl('cb', 0.4, 0.2, (0, 0, 0), gd, (0, 0, 0), 0.03, c)
    for k in range(6):
        a_ = k * PI / 3; cone('cp%d' % k, 0.17, 0.4, (0.32 * math.cos(a_), 0.32 * math.sin(a_), 0.25), gd, (0, 0, 0), c); ball('cj%d' % k, 0.07, (0.32 * math.cos(a_), 0.32 * math.sin(a_), 0.48), shine('cjm', '#FF4B45', 0.2, 0, 0.3), c)
    C0 = G(x, y, 2 * R + 0.02); key(c, 56, location=C0 + Vector((0, 0, 7)), rotation_euler=(0, 1, 0)); key(c, 64, location=C0 + Vector((0, 0, 0.1)), rotation_euler=(0, D(10), 0))
    for j, fr in enumerate(range(67, 92, 5)):
        key(c, fr, location=C0 + Vector((0, 0, 0.0 if j % 2 == 0 else 0.35)), rotation_euler=(0, D(8 if j % 2 else 4), 0))
    ease_all(c, 'LINEAR')
    r1, r2 = (name_row('a', 'CLOSEST', 620, 210, 1040, 3.4, cr, tilt=4), name_row('b', 'WINS', 1510, 210, 620, 3.4, yl, tilt=7)) if not BOX else (name_row('a', 'CLOSEST', 960, 50, 1620, 3.4, cr, tilt=4), name_row('b', 'WINS', 960, 460, 1080, 5.2, yl, tilt=7)); slam_in(r1, 14, 3.4, 2); slam_in(r2, 60, 3.4 if not BOX else 5.2, 2); p = at(960, 700, 0); boom(0, 1010, 700 if not BOX else 950, 0.4, 64, 50, (4, 10), (24, 40))


# ---- Round breaks (19 Dec): a game's title scene again, without its name, with a plaque for the round ------------------

ROUND = a.clip[:2] == 'r_'
if ROUND:   # the name's letters still run through their moves, unseen
    _row = name_row

    def name_row(*k, **kw):
        out = _row(*k, **kw)
        for g, *_ in out:
            for c in g.children:
                c.hide_render = True
        return out


# Where the plaque sits (x, y, size) when the middle would hide the fun; js/tv.js RB_AT holds the same numbers.
RB_AT = {'charades': (560, 280, 0.85), 'tower': (560, 280, 0.85), 'cookiejar': (1300, 300, 0.85), 'caption': (1370, 280, 0.85), 'monster': (1330, 280, 0.85), 'wordhunt': (960, 340, 1)}
# Bits of the name that aren't loose letters: left out.
RB_HIDE = {'quick': r'(bd|bf)\d', 'bluff': r'(w0|f[vh]-?1)$', 'letters': r'k[bfl]\d', 'wordhunt': r'(sn\d|fs0)\d', 'knockout': r's[bc]\d$', 'freeze': r'ib\d\d'}


def round_break(i):
    """78 frames (8 to 85 of the title) with the plaque on from 18 to 68. The page writes "Round 2" on it."""
    import re
    globals()['t_' + i]()
    for o in bpy.data.objects:
        if o.type == 'FONT' and i in ('trivia', 'whosaid') and o.data.body.strip('?').isalnum():
            o.data.body = '?'
        elif (o.type == 'FONT' and i in ('quick', 'blackjack', 'bluffcards', 'agents') and o.data.body.isalnum()) or (i in RB_HIDE and re.match(RB_HIDE[i], o.name)):
            o.hide_render = True
    if i == 'ducks':   # the letters they land on are gone: everything comes down on to the grass
        e = link('down', None); e.location = at(0, 705, 1.35) - at(0, 420, 1.35)
        for o in list(bpy.data.objects):
            if o.parent is None and re.match(r'gt\d|boom|chip', o.name):
                o.parent = e
    if i == 'hide':   # a row of bushes to hide behind instead of the letters
        bm_ = [mat('bu%d' % k, c, 0.75, 0.2) for k, c in enumerate(('#1F8A4C', '#2BA35C', '#176F3D'))]; rn = random.Random(4)
        for k in range(44):
            x, y = 250 + k * 33, 860 + rn.uniform(-55, 70); ball('bs%d' % k, rn.uniform(0.42, 0.6), at(x, y, 1.0 + rn.uniform(-0.2, 0.3)), bm_[k % 3])
        for k, (n, f) in enumerate(((0, 30), (4, 46), (2, 36), (7, 58), (6, 52), (1, 40), (5, 48), (3, 33))):
            c = bpy.data.objects['c%d' % n]; c.animation_data_clear(); c.scale = (1.15,) * 3; x = 330 + k * 180; lo, hi = at(x, 900, 2.2), at(x, 655 - (k % 2) * 45, 2.2); tl = D(-8 if k % 2 else 8)
            key(c, 8, location=lo, rotation_euler=(0, 0, 0)); key(c, f - 1, location=lo); key(c, f + 5, location=hi + (hi - lo) * 0.1, rotation_euler=(0, tl, 0)); key(c, f + 8, location=hi, rotation_euler=(0, tl, D(25))); key(c, f + 15, rotation_euler=(0, tl, D(-25)), location=hi); key(c, f + 21, location=hi, rotation_euler=(0, tl, 0)); ease_all(c)
    d = -2; cx, cy, k = RB_AT.get(i, (960, 260, 1)); P = at(cx, cy, d); w, h, e, th = px_size(1180 * k, d), px_size(330 * k, d), px_size(50 * k, d), 0.3
    if i == 'straight':   # on the statue's block; both eyes open, look about, then look down at it
        P, w, h, e = Vector((0, -1.75, -2.1)), 6.3, 1.4, 0.22; bpy.data.objects['base'].modifiers.clear()
        for o in bpy.data.objects:
            if o.name == 'ins' or re.match(r'(ch|pf)\d', o.name):
                o.hide_render = True
            elif o.type == 'LIGHT' and o.data.animation_data:
                o.data.animation_data_clear(); o.data.energy = {'key': 4200, 'rim': 1500, 'wall': 1300, 'nam': 900}.get(o.name, 900)
            elif re.match(r'l[ul]-?1$', o.name):
                op = D(-62 if o.name[1] == 'u' else 24); o.animation_data_clear(); [key(o, f, rotation_euler=(v, 0, 0)) for f, v in ((8, 0), (20, 0), (24, op * 1.1), (27, op), (60, op), (62, 0), (65, op))]; ease_all(o)
            elif re.match(r'eye-?1$', o.name):
                o.animation_data_clear(); [key(o, f, rotation_euler=(D(x), 0, D(z))) for f, x, z in ((20, 0, 34), (30, 0, 34), (34, 0, -34), (41, 0, -34), (46, 24, 0), (85, 24, 0))]; ease_all(o)
        cam = sc.camera; cam.animation_data_clear(); key(cam, 8, location=(0, -17.2, -0.2), rotation_euler=(D(90), 0, 0)); key(cam, 85, location=(0, -16.6, -0.2), rotation_euler=(D(90), 0, 0)); ease_all(cam, 'LINEAR')
    pl = link('plq', None); pl.rotation_mode = 'XYZ'; rbox('plqa', (w, th, h), (0, 0, 0), shine('plqn', '#231F5C', 0.4, 0.1, 0.1), 0.16, pl); rbox('plqb', (w + e, th - 0.04, h + e), (0, 0.06, 0), shine('plqg', '#FFC83D', 0.3, 0.1, 0.12), 0.18, pl)
    U = Vector((0, 0, 6 if i != 'straight' else -6)); n = 1 if i != 'straight' else -1; key(pl, 10, location=P + U, rotation_euler=(D(50) * n, 0, 0)); key(pl, 19, location=P - U * 0.02, rotation_euler=(D(-10) * n, D(1.5), 0)); key(pl, 23, location=P, rotation_euler=(D(4) * n, D(-1), 0)); key(pl, 27, rotation_euler=(0, 0, 0)); key(pl, 69, location=P, rotation_euler=(0, 0, 0)); key(pl, 72, location=P - U * 0.025); key(pl, 81, location=P + U, rotation_euler=(D(40) * n, 0, 0)); ease_all(pl)
    sc.frame_start, sc.frame_end = 8, 85


# ---- Grown-up versions (19 Dec, Tom: "a few look a bit childish") ----------------------------------------------------

def t_crowd():
    """A packed concert hall seen from the back row: a dark crowd throws its hands up and the name lands on the stage."""
    room('#5A22C4', '#7434E2', None, cy=420); cr, yl = shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('yl', '#FFC83D', 0.3, 0, 0.16); rn = random.Random(7)
    for q in (-1, 1):   # curtains
        for i in range(5):
            cyl('cu%d%d' % (q, i), 0.5, 16, tuple(at(960 + q * (1010 - i * 62), 540, 4.2 - (i % 2) * 0.3)), shine('cum%d%d' % (q, i), '#E5213F' if i % 2 else '#C9153A', 0.6, 0, 0.06), (0, 0, 0), 0)
    for i in range(7):   # a row of stage lamps along the top
        ball('lp%d' % i, 0.15, at(330 + i * 210, 34 if not BOX else -330, 2.4), shine('lpm%d' % i, '#FFE9A8', 0.3, 0, 1.6))
    slam_in(name_row('a', 'CROWD', 960, 215 if not BOX else 60, 1060 if not BOX else 1460, 2.0, cr, tilt=4), 10, 2.0, 2); slam_in(name_row('b', 'PLEASER', 960, 505 if not BOX else 440, 1260 if not BOX else 1560, 1.6, yl, tilt=6), 22, 1.6, 2)
    tone = [mat('pp%d' % i, c, 0.75, 0.3) for i, c in enumerate(('#1B1440', '#241A55', '#150F33'))]; glow = shine('phn', '#BFF3FF', 0.3, 0, 1.4)
    n = 0; rows = ((850, 1.0, 10, 0.4), (985, -0.6, 8, 0.48)) if not BOX else ((860, 1.6, 8, 0.5), (1060, 0.6, 7, 0.58), (1290, -0.4, 6, 0.68))
    for j, (y, d, N, s) in enumerate(rows):
        for i in range(N):
            x = 960 + (i - (N - 1) / 2) * 1960 / N + rn.uniform(-18, 18); g = link('c%d' % n, None); g.rotation_mode = 'XYZ'; m = tone[(i + j) % 3]; rs = at(x, y + rn.uniform(-22, 22), d); ph = (i * 5 + j * 3) % 8
            ball('hd%d' % n, s * 0.62, (0, 0, 0), m, g).scale = (0.86, 0.9, 1.08); cyl('nk%d' % n, s * 0.27, s * 0.7, (0, 0, -s * 0.75), m, (0, 0, 0), 0, g, 16); rbox('sh%d' % n, (s * 2.3, s * 0.9, s * 2.4), (0, 0, -s * 2.15), m, s * 0.42, g)
            if n % 3 == 1:
                ball('hr%d' % n, s * 0.34, (0, 0.05, s * 0.78), m, g)   # a bun
            elif n % 4 == 0:
                ball('hr%d' % n, s * 0.74, (0, 0.06, -s * 0.12), m, g).scale = (0.95, 0.8, 1.2)   # long hair
            for q in (-1, 1):
                if (n + (q > 0)) % 3 == 0 and n % 2:
                    continue
                t = D(q * (10 + (n * 7) % 16)); h = s * 2.5; a_ = cyl('ar%d%d' % (n, q), s * 0.23, h, (q * s * 0.98 + math.sin(t) * h / 2, 0, -s * 1.2 + math.cos(t) * h / 2), m, (0, t, 0), 0.04, g, 16); tip = Vector((q * s * 0.98 + math.sin(t) * h, 0, -s * 1.2 + math.cos(t) * h))
                ball('fs%d%d' % (n, q), s * 0.3, tip + Vector((0, 0, s * 0.1)), m, g).scale = (0.85, 0.6, 1.25); [cyl('fg%d%d%d' % (n, q, k), s * 0.065, s * 0.46, tip + Vector(((k - 1.5) * s * 0.13, 0, s * 0.5)), m, (0, D((k - 1.5) * 9), 0), 0.02, g, 8) for k in range(4)]
                if (n * 2 + q) % 7 == 0:
                    rbox('ph%d%d' % (n, q), (s * 0.42, 0.05, s * 0.72), tip + Vector((0, -0.12, s * 0.42)), glow, 0.04, g, sub=False)
            key(g, 0, location=rs - Vector((0, 0, 3.8)))
            for k, f in enumerate(range(3 + ph, 92, 12)):
                key(g, f, location=rs, rotation_euler=(0, D(4 if k % 2 else -4), 0)); key(g, f + 6, location=rs + Vector((0, 0, s * (0.6 if f > 30 else 0.3))))
            ease_all(g); n += 1
    boom(0, 420, 480, 0, 38, 45, (4, 9), (40, 52)); boom(60, 1500, 480, 0, 42, 45, (4, 9), (40, 48))


def stage_mic(nm, s, parent):
    """An old broadcast microphone: a chrome capsule with dark slots on a short stand."""
    ch, dk = shine(nm + 'ch', '#D5DCE8', 0.18, 0.85, 0.04), mat(nm + 'dk', '#191632', 0.5)
    rbox(nm + 'b', (1.25 * s, 0.95 * s, 1.8 * s), (0, 0, 0), ch, 0.5 * s, parent); rbox(nm + 'in', (1.0 * s, 0.4 * s, 1.35 * s), (0, -0.33 * s, 0), dk, 0.18 * s, parent)
    for i in range(5):
        rbox(nm + 's%d' % i, (1.06 * s, 0.26 * s, 0.11 * s), (0, -0.46 * s, (i - 2) * 0.27 * s), ch, 0.04 * s, parent, sub=False)
    rbox(nm + 'v', (0.16 * s, 0.22 * s, 1.5 * s), (0, -0.52 * s, 0), ch, 0.06 * s, parent, sub=False); cyl(nm + 'n', 0.2 * s, 0.5 * s, (0, 0, -1.05 * s), dk, (0, 0, 0), 0.03, parent); cyl(nm + 'p', 0.1 * s, 3.2 * s, (0, 0, -2.7 * s), ch, (0, 0, 0), 0.02, parent)


def t_whosaid():
    """Three microphones; each one blurts out part of the question and swings round to blame the next."""
    z = room('#2A3CC7', '#3A4EE0', '#1A1E5E', 950 if not BOX else 1250, cy=560); T = (('WHO', '#FFC83D', -1), ('SAID', '#FFF8EA', 0), ('THAT?', '#FF5F8F', 1)); dk = shine('dk', '#14123A', 0.4)
    for i, (t, c, q) in enumerate(T):
        if BOX:
            bx, by, w, h, d = 960 + (-110, 110, 0)[i], (0, 345, 690)[i], px_size((1000, 1200, 1400)[i], 1.6), px_size(320, 1.6), 1.6 - i * 0.2; x, y, s = 960 + q * 540, 1150, 0.85
        else:
            bx, by, w, h, d = 960 + q * 610, (300, 240, 300)[i], px_size((540, 580, 620)[i], 1.6), px_size(330, 1.6), 1.6; x, y, s = 960 + q * 600, 760, 1.0
        f = 6 + i * 16; b = link('b%d' % i, None); b.rotation_mode = 'XYZ'; rbox('bb%d' % i, (w, 0.35, h), (0, 0, 0), shine('bm%d' % i, c, 0.4, 0, 0.16), 0.3, b, sub=False); slab('bt%d' % i, [(-0.35, 0), (0.35, 0), (0.1 - q * 0.5, -0.95)], 0.3, bpy.data.materials['bm%d' % i], b, (0 if not BOX else q * w * 0.3, 0, -h * 0.42), 0.02)
        o = word('bw%d' % i, t, 1, (0, -0.22, 0), dk, 0.08); bpy.context.view_layer.update(); k_ = min(w * 0.84 / o.dimensions.x, h * 0.66 / o.dimensions.y); o.scale = (k_, k_, 1); o.parent = b
        key(b, f + 6, location=at(x, y - 200, d), scale=(0.001,) * 3, rotation_euler=(0, D(-30), 0)); key(b, f + 13, location=at(bx, by - 20, d), scale=(1.14,) * 3, rotation_euler=(0, D(8), 0)); key(b, f + 18, location=at(bx, by, d), scale=(1, 1, 1), rotation_euler=(0, D((-4, 3, 4)[i]), 0)); w_ = 66 + i * 4; key(b, w_, scale=(1, 1, 1)); key(b, w_ + 4, scale=(1.1,) * 3); key(b, w_ + 9, scale=(1, 1, 1)); ease_all(b)
        g = link('mc%d' % i, None); g.rotation_mode = 'XYZ'; stage_mic('m%d' % i, s, g); key(g, f, location=at(x, y + 1100, 0.8), rotation_euler=(0, 0, 0), scale=(1, 1, 1)); key(g, f + 7, location=at(x, y - 45, 0.8), scale=(1.15, 1.15, 0.9)); key(g, f + 11, location=at(x, y, 0.8), scale=(1, 1, 1))
        for j, (fr, a_) in enumerate(((44, 40), (54, -40), (64, 26), (72, -26), (80, 8))):
            v = a_ if i != 1 else -a_; key(g, fr + i, rotation_euler=(0, D(v * 0.2), D(v))); key(g, fr + i + 5, rotation_euler=(0, D(v * 0.2), D(v)))
        ease_all(g)
    boom(0, 960, 400, 0, 62, 60, (5, 10), (30, 46))


def mannequin(nm, m, jm):
    """An artist's jointed wooden figure about 4 tall. Returns its root and joints; positive angles swing a limb outwards."""
    J = {}; root = link(nm, None); root.rotation_mode = 'XYZ'

    def joint(k, p, loc, r):
        e = link(nm + k, None); e.parent = p; e.location = loc; e.rotation_mode = 'XYZ'; ball(nm + k + 'b', r, (0, 0, 0), jm, e); J[k] = e; return e

    def limb(k, p, n, r1, r2):
        o = ball(nm + k + 'l', 1, (0, 0, -n / 2), m, p); o.scale = (r1, r2, n / 2 * 0.94)
    ch = joint('ch', root, (0, 0, 0.22), 0.2); ball(nm + 'pl', 1, (0, 0, -0.06), m, root).scale = (0.36, 0.28, 0.27); ball(nm + 'cs', 1, (0, 0, 0.62), m, ch).scale = (0.47, 0.32, 0.55)
    hd = joint('hd', ch, (0, 0, 1.2), 0.12); ball(nm + 'h', 1, (0, 0, 0.42), m, hd).scale = (0.29, 0.3, 0.4)
    for q, s in ((-1, 'L'), (1, 'R')):
        a1 = joint('a' + s, ch, (q * 0.53, 0, 0.92), 0.14); limb('a' + s, a1, 0.78, 0.13, 0.13); a2 = joint('e' + s, a1, (0, 0, -0.8), 0.11); limb('e' + s, a2, 0.7, 0.105, 0.105); h = ball(nm + 'hn' + s, 1, (0, 0, -0.84), m, a2); h.scale = (0.09, 0.06, 0.2)
        l1 = joint('l' + s, root, (q * 0.22, 0, -0.22), 0.16); limb('l' + s, l1, 0.95, 0.17, 0.17); l2 = joint('k' + s, l1, (0, 0, -0.97), 0.13); limb('k' + s, l2, 0.85, 0.13, 0.13); ft = ball(nm + 'ft' + s, 1, (0, -0.1, -0.95), m, l2); ft.scale = (0.12, 0.28, 0.09)
    return root, J


def t_charades():
    """A wooden artist's figure in a gold frame snaps from pose to pose, then leans out and points at the name."""
    z = room('#0E8C86', '#14A199', '#0B3F4C', 960 if not BOX else 1330, cy=430); gd, cr, rd = shine('gdf', '#E39B14', 0.25, 0.55, 0.06), shine('cr', '#FFF8EA', 0.4, 0, 0.16), shine('rd', '#FF4B45', 0.3, 0, 0.15); fx, fy = (1500, 500) if not BOX else (960, 930); W, H = (3.9, 4.6) if not BOX else (3.9, 3.9)
    g = grp('fr', fx, fy, 2.0); g.rotation_mode = 'XYZ'; rbox('cv', (W, 0.1, H), (0, 0.3, 0), shine('cvm', '#23305E', 0.8, 0, 0.1), 0.02, g, sub=False)
    for q in (-1, 1):
        rbox('fv%d' % q, (0.42, 0.5, H + 0.42), (q * W / 2, 0, 0), gd, 0.1, g, sub=False); rbox('fh%d' % q, (W + 0.42, 0.5, 0.42), (0, 0, q * H / 2), gd, 0.1, g, sub=False); rbox('gv%d' % q, (0.12, 0.2, H - 0.3), (q * (W / 2 - 0.27), -0.05, 0), gd, 0.04, g, sub=False); rbox('gh%d' % q, (W - 0.3, 0.2, 0.12), (0, -0.05, q * (H / 2 - 0.27)), gd, 0.04, g, sub=False)
    key(g, 2, location=at(fx, fy - 1700, 2.0)); key(g, 11, location=at(fx, fy, 2.0), rotation_euler=(0, D(4), 0)); key(g, 16, rotation_euler=(0, D(-5), 0)); key(g, 22, rotation_euler=(0, D(2.5 if not BOX else 0), 0)); ease_all(g)
    p, J = mannequin('mq', shine('wd', '#E2A765', 0.45, 0, 0.06), shine('wj', '#9C5F2C', 0.5, 0, 0.03)); ps = 1.0 if not BOX else 0.86; yb = fy + (30 if not BOX else 25)
    K = ('ch', 'hd', 'aL', 'eL', 'aR', 'eR', 'lL', 'kL', 'lR', 'kR')   # chest and head lean right; limbs swing outwards
    P = [(13, (0, 0, 14, 4, 14, 4, 5, 0, 5, 0)), (24, (0, 0, 88, 92, 88, 92, 16, -10, 16, -10)), (34, (-12, 14, 42, -96, 152, 4, 12, 0, 24, -30)), (44, (34, -20, 92, 0, 84, 0, 62, 0, -30, 0)), (54, (0, 12, 150, 22, 150, 22, 40, -78, 4, 0)), (66, (-14, -8, 96, -4, 46, -100, 8, 0, 18, -6))]
    for i, (f, A) in enumerate(P):
        for k, v in zip(K, A):
            e = J[k]; r_ = v if k in ('ch', 'hd') else (v if k[1] == 'L' else -v); hold = (P[i + 1][0] - 4) if i + 1 < len(P) else 89
            key(e, f, rotation_euler=(0, D(r_ * 1.08), 0)); key(e, f + 2, rotation_euler=(0, D(r_), 0)); key(e, hold, rotation_euler=(0, D(r_), 0))
    for e in J.values():
        ease_all(e)
    key(p, 8, location=at(fx, fy - 1700, 1.2), scale=(ps,) * 3); key(p, 14, location=at(fx, yb, 1.2)); key(p, 60, location=at(fx, yb, 1.2), scale=(ps,) * 3); key(p, 68, location=at(fx + (30 if not BOX else 0), yb, -0.8), scale=(ps * 1.1,) * 3); ease_all(p)
    if BOX:
        slam_in(name_row('a', 'PICTURE', 960, 30, 1500, 1.4, cr, tilt=4), 24, 1.4, 2); slam_in(name_row('b', 'CHARADES', 960, 365, 1680, 1.0, rd, edge='#FFF8EA', tilt=6), 38, 1.0, 2, 1400)
    else:
        slam_in(name_row('a', 'PICTURE', 455, 330, 760, 1.4, cr, tilt=4), 24, 1.4, 2); slam_in(name_row('b', 'CHARADES', 500, 620, 900, 1.0, rd, edge='#FFF8EA', tilt=6), 38, 1.0, 2)
    boom(0, fx, fy - 200, -0.4, 62, 60, (4, 9), (30, 46))


def brain_half(nm, q, s, m, parent):
    """One half of a brain: a ball whose surface is folded along the level lines of smooth noise."""
    from mathutils import noise
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7, radius=1); o = bpy.context.object; o.name = nm
    for v in o.data.vertices:
        p = v.co.copy(); w = p * 1.5 + Vector((q * 7.3, 2.1, 4.4)); w += 0.35 * noise.noise_vector(p * 2.1 + Vector((q * 3, 0, 9))); f = abs(math.sin(noise.noise(w) * 10.5)) ** 0.55
        v.co = p * (0.86 + 0.16 * f); v.co.x *= 0.66; v.co.y *= 1.02; v.co.z *= 0.8 if p.z > 0 else 0.62
        if v.co.x * q < -0.3:
            v.co.x = -0.3 * q
    bpy.ops.object.shade_smooth(); o.scale = (s,) * 3; o.location = (q * 0.315 * s, 0, 0); o.data.materials.append(m); o.parent = parent; return o


_brain = t_rebus


def t_rebus():
    """A brain squeezes, a bulb lights up over it and puzzle pieces fly out with the name."""
    global room, name_row; r0, n0 = room, name_row; room = lambda c1, c2, fl, *k, **w: r0('#123B7A', '#184A94', '#0C1F4A', *k, **w); yl = shine('yl', '#FFC83D', 0.3, 0, 0.16)
    name_row = lambda nm, tx, cx, cy, wd, d, m, **w: n0(nm, tx, cx, cy, wd, d, yl if nm == 'b' else m)
    _brain(); room, name_row = r0, n0; g = bpy.data.objects['br']; s = 1.05 if not BOX else 1.3
    for o in list(g.children):   # the cartoon brain goes, its moves stay
        bpy.data.objects.remove(o)
    m = shine('brn', '#E88A9C', 0.38, 0, 0.03)
    for q in (-1, 1):
        brain_half('bh%d' % q, q, s * 1.12, m, g)
