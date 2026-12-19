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
        for o, e in ((k, 6500), (r, 3200), (w, 9000), (nm, 1700)):
            o.data.animation_data_clear(); o.data.energy = e
        bpy.data.objects['Plane'].location.z = Z - H / 2 - 0.1
        for o in bpy.data.objects:   # the hall sits lower because the block is taller
            if o.name[:2] in ('pl', 'pb') and o.type == 'MESH':
                o.location.z -= 1.35
            if o.name[:2] in ('ch', 'pf'):
                o.hide_render = True
        cam.animation_data_clear(); cam.location, cam.rotation_euler = (0, -15.4, -0.95), (D(90), 0, 0); sc['size'] = (1200, 1200)
