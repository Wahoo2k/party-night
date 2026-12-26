# Titles in the Stone Face look (19 Dec; Tom on Stone Face: "the best", on Brain Teasers and Who Said That?: "much better"):
# dark places, real materials, a few hard lights, the name made of something. Loaded after titles.py, so these replace the
# bright ones. The kids' games keep the bright look. These use the plain camera: x about -5.7 to 5.7, z -3.2 to 3.3 at y 0.

# ---- The Stone Face look (19 Dec, Tom: "I probably like the stone face the best"): a dark hall, real materials, one spotlight ----

def hall(wall='#2A2554', wall2='#3D3770', world=0.22, pillars=True):
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#2A2560'); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = world
    st2 = stone_mat('st2', '#5E5A78', '#8884A0', 2)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 6, -3.0)); bpy.context.object.data.materials.append(stone_mat('flr', '#2B2750', '#3B3668', 0.8, 0.2))
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 9, 10), rotation=(PI / 2, 0, 0)); bpy.context.object.data.materials.append(stone_mat('wll', wall, wall2, 0.7, 0.3))
    for x in (-8.4, -5.2, 5.2, 8.4) if pillars else ():
        cyl('pl%d' % x, 0.72, 14, (x, 5, 3.5), st2, (0, 0, 0), 0.05); rbox('pb%d' % x, (2.0, 2.0, 0.6), (x, 5, -2.75), st2, 0.08, sub=False)
    return st2


def carved(name, fs, W, H, Z, st, st2, f0=58):
    """A stone block with the name cut into it and gold at the bottom of the cut."""
    dk = mat('dk', '#1A1630', 0.9); base = rbox('base', (W, 2.6, H), (0, -0.2, Z), st, 0.1, sub=False); base.data.polygons.foreach_set('use_smooth', [False] * len(base.data.polygons)); rbox('step', (W + 1, 3.4, 0.35), (0, -0.2, Z - H / 2 + 0.02), st2, 0.08, sub=False)
    cut = word('cut', name, fs, (0, -3.0, Z - 0.02), dk, 0.5); cut.data.bevel_depth = 0; cut.data.space_character, cut.data.space_line = 1.04, 0.86
    for o in list(bpy.context.selected_objects):
        o.select_set(False)
    cut.select_set(True); bpy.context.view_layer.objects.active = cut; bpy.ops.object.convert(target='MESH'); cut.hide_render = True
    bo = base.modifiers.new('cut', 'BOOLEAN'); bo.operation, bo.object, bo.solver = 'DIFFERENCE', cut, 'EXACT'
    key(cut, f0, location=(0, -2.06, Z - 0.02)); key(cut, f0 + 10, location=(0, -1.82, Z - 0.02)); ease_all(cut)
    ins = word('ins', name, fs, (0, -1.36, Z - 0.02), shine('inl', '#FFC02E', 0.35, 0.3, 0.3), 0.01); ins.data.bevel_depth = 0; ins.data.space_character, ins.data.space_line = 1.04, 0.86; key(ins, f0 - 1, location=(0, -0.9, Z - 0.02)); key(ins, f0 + 10, location=(0, -1.36, Z - 0.02)); ease_all(ins)


def snap_on(l, e, lo=0, f=23):
    for a_, v in ((0, lo), (f - 1, lo), (f, e * 0.7), (f + 2, lo), (f + 5, lo), (f + 6, e * 1.15), (f + 11, e)):
        l.data.energy = v; l.data.keyframe_insert('energy', frame=a_)
    ease_all(l.data, 'LINEAR')


def fly_in(z=0.05):
    cam = sc.camera; key(cam, 0, location=(2.2, -27, -1.7), rotation_euler=(D(95), 0, D(5))); key(cam, 32, location=(0.3, -15.0, 0.4), rotation_euler=(D(91), 0, D(1.2))); key(cam, 60, location=(0, -16.4, z), rotation_euler=(D(90), 0, 0)); key(cam, 89, location=(0, -15.8, z), rotation_euler=(D(90), 0, 0)); ease_all(cam)


def t_rebus():
    """A marble brain on a block in a dark hall; gold runs through its folds as the idea arrives."""
    from mathutils import noise
    st2 = hall(); st = stone_mat('st', '#8D8A9C', '#C9C4CE'); g = link('br', None); g.location = (0, -0.1, 0.12); g.rotation_mode = 'XYZ'
    m = stone_mat('mrb', '#B9B4C4', '#EFEAF2', 2.2, 0.12); nt = m.node_tree; N = nt.nodes.new; p = nt.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = 0.42
    at_ = N('ShaderNodeAttribute'); at_.attribute_name = 'fold'; rp = N('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = 0.26, 0.4; rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = (1, 1, 1, 1), (0, 0, 0, 1); nt.links.new(at_.outputs['Fac'], rp.inputs[0])
    em = N('ShaderNodeEmission'); em.inputs['Color'].default_value = srgb('#FFB21F'); mx = N('ShaderNodeMixShader'); out = nt.nodes['Material Output']; nt.links.new(rp.outputs[0], mx.inputs[0]); nt.links.new(p.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs['Surface'])
    es = em.inputs['Strength']
    for f, v in ((0, 0.02), (46, 0.02), (58, 2.6), (66, 1.5), (89, 1.7)):
        es.default_value = v; es.keyframe_insert('default_value', frame=f)
    for q in (-1, 1):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7, radius=1); o = bpy.context.object; o.name = 'bh%d' % q; A = o.data.attributes.new('fold', 'FLOAT', 'POINT')
        for i, v in enumerate(o.data.vertices):
            c = v.co.copy(); w = c * 2.0 + Vector((q * 7.3, 2.1, 4.4)); w += 0.45 * noise.noise_vector(c * 2.4 + Vector((q * 3, 0, 9))); f = abs(math.sin(noise.noise(w) * 11.5)) ** 0.5; A.data[i].value = f
            v.co = c * (0.86 + 0.16 * f); v.co.x *= 0.66; v.co.y *= 1.02; v.co.z *= 0.8 if c.z > 0 else 0.62
            if v.co.x * q < -0.3:
                v.co.x = -0.3 * q
        bpy.ops.object.shade_smooth(); o.scale = (1.95,) * 3; o.location = (q * 0.315 * 1.95, 0, 0); o.data.materials.append(m); o.parent = g
    key(g, 0, rotation_euler=(D(8), 0, D(-70))); key(g, 62, rotation_euler=(D(16), 0, D(-8))); key(g, 89, rotation_euler=(D(16), 0, D(4))); ease_all(g)
    carved('BRAIN TEASERS', 0.98, 8.6, 1.75, -2.1, st, st2)
    snap_on(spot('key', (-3.2, -7.5, 8.5), (0, -0.5, -0.5), 1, '#FFE9C4', 41), 3600); snap_on(spot('rim', (3.9, 3.0, 6), (0, 0, 0.6), 1, '#7FB8FF', 60), 1700, 260); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#8A6BFF', 75, 1.0), 1300, 160); snap_on(spot('nam', (0, -9, -0.6), (0, -1.5, -2.1), 1, '#FFD98A', 46, 0.8), 900, 0, 57)
    fly_in()


def t_whosaid():
    """Three chrome microphones in the dark; each neon word buzzes on as one of them is caught in the light."""
    hall('#3A2030', '#54303F', 0.12, False); T = (('WHO', '#FFB52E', -4.25), ('SAID', '#FFF1D6', -0.6), ('THAT?', '#FF4D7D', 4.0))
    for i in range(16):   # a brick wall behind the neon
        for j in range(19):
            rbox('bk%d_%d' % (i, j), (1.36, 0.3, 0.46), ((j - 9 + (i % 2) * 0.5) * 1.44, 3.0, -2.8 + i * 0.54), bpy.data.materials.get('brk%d' % ((i * 7 + j * 5) % 3)) or stone_mat('brk%d' % ((i * 7 + j * 5) % 3), ('#4A2533', '#57293A', '#3E2030')[(i * 7 + j * 5) % 3], '#6B3646', 2.5, 0.4), 0.03, sub=False)
    for i, (t, c, x) in enumerate(T):
        f = 22 + i * 13; tb = flat_mat('ne%d' % i, c, 1); w = word('nw%d' % i, t, 1.75, (x, 2.5, 2.35), tb, 0); w.data.fill_mode = 'NONE'; w.data.bevel_depth, w.data.extrude = 0.05, 0; w.data.space_character = 1.06; bpy.context.view_layer.update(); k = 0.86; w.scale = (k, k, 1)
        bk = word('nb%d' % i, t, 1.75, (x, 2.75, 2.35), mat('nbm', '#17101C', 0.6), 0.02); bk.scale = (k, k, 1); bk.data.space_character = 1.06
        for n in tb.node_tree.nodes:
            if n.type == 'EMISSION':
                for a_, v in ((0, 0.04), (f, 0.04), (f + 1, 3), (f + 3, 0.1), (f + 6, 0.1), (f + 7, 3.6), (f + 11, 2.6)):
                    n.inputs['Strength'].default_value = v; n.inputs['Strength'].keyframe_insert('default_value', frame=a_)
        l = bpy.data.lights.new('nl%d' % i, 'AREA'); l.color, l.size = srgb(c)[:3], 3.2; o = link('nl%d' % i, l); o.location = (x, 1.3, 2.35); o.rotation_euler = (D(90), 0, 0); snap_on(o, 190, 0, f + 1)
        g = link('mc%d' % i, None); g.rotation_mode = 'XYZ'; g.location = (x * 0.92, -1.2, -0.85); stage_mic('m%d' % i, 1.02, g); bpy.data.materials['m%dch' % i].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
        key(g, 0, rotation_euler=(0, 0, 0)); v = (28, -26, -28)[i]; key(g, 58 + i * 5, rotation_euler=(0, 0, 0)); key(g, 63 + i * 5, rotation_euler=(0, D(v * 0.25), D(v))); ease_all(g)
        snap_on(spot('ms%d' % i, (x * 0.92 - 1.2, -6.5, 7.5), (x * 0.92, -1.2, -0.9), 1, '#FFE9C4', 20, 0.4), 2300, 0, f)
    r = spot('rim', (0, 1.6, 6.5), (0, -1.2, -1), 900, '#7FB8FF', 110, 1.0); fly_in()


# ---- materials and parts --------------------------------------------------------------------------------------------

def wood_mat(name, a_, b_, scale=1.2, rough=0.5, up=False):
    """Boards: long streaks of two browns along x (or z)."""
    m = stone_mat(name, a_, b_, scale, 0.15); nt = m.node_tree; mp = nt.nodes.new('ShaderNodeMapping'); tc = next(n for n in nt.nodes if n.type == 'TEX_COORD'); mp.inputs['Scale'].default_value = (9, 4, 0.5) if up else (0.5, 4, 9)
    for n in [n for n in nt.nodes if n.type == 'TEX_NOISE']:
        nt.links.new(mp.outputs[0], n.inputs['Vector'])
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = rough; return m


def metal(name, col='#C9953A', rough=0.28, emit=0.0):
    return shine(name, col, rough, 0.9, emit)


def lit(m, keys):
    """Switch a glowing material on over time: [(frame, strength)]."""
    for n in m.node_tree.nodes:
        i = n.inputs['Strength'] if n.type == 'EMISSION' else n.inputs['Emission Strength'] if n.type == 'BSDF_PRINCIPLED' else None
        if i:
            for f, v in keys:
                i.default_value = v; i.keyframe_insert('default_value', frame=f)


def lamp(name, loc, rot, size, col, e):
    l = bpy.data.lights.new(name, 'AREA'); l.color, l.size, l.energy = srgb(col)[:3], size, e; o = link(name, l); o.location = loc; o.rotation_euler = [D(r) for r in rot]; return o


def fit(o, w=None, h=None):
    """Scale a word to a width (and at most a height)."""
    bpy.context.view_layer.update(); k = min([v / d for v, d in ((w, o.dimensions.x), (h, o.dimensions.y)) if v]); o.scale = (k, k, 1 if k > 0.5 else k); return k


def glove(nm, m, cuff, parent):
    """A leather boxing glove, knuckles towards +x."""
    ball(nm + 'a', 1, (0.25, 0, 0.1), m, parent).scale = (0.98, 0.74, 0.8); ball(nm + 'b', 1, (-0.45, 0, 0), m, parent).scale = (0.72, 0.62, 0.64); t = ball(nm + 't', 1, (0.1, -0.62, 0.34), m, parent); t.scale = (0.62, 0.28, 0.28); t.rotation_euler = (0, D(-14), D(8))
    cyl(nm + 'c', 0.6, 0.85, (-1.25, 0, -0.02), cuff, (0, D(90), 0), 0.1, parent); torus(nm + 'r', 0.6, 0.07, (-0.86, 0, -0.02), m, (0, D(90), 0), parent); torus(nm + 'r2', 0.6, 0.06, (-1.66, 0, -0.02), m, (0, D(90), 0), parent)


# ---- batch 1 --------------------------------------------------------------------------------------------------------

def bulb_word(nm, text, width, loc, face, rim, bulbs, gap=0.3):
    """Theatre letters: a metal face with light bulbs round the edge."""
    o = word(nm, text, 2, loc, face, 0.14); o.data.space_character = 1.1; k = fit(o, width); e = word(nm + 'e', text, 2, (loc[0], loc[1] + 0.12, loc[2]), rim, 0.2); e.data.space_character = 1.1; e.data.offset = 0.06; e.scale = o.scale
    c = word(nm + 'c', text, 2, (0, 0, 0), face, 0); c.data.space_character, c.data.bevel_depth, c.data.fill_mode, c.data.offset = 1.1, 0, 'NONE', -0.02; c.rotation_euler = (0, 0, 0); bpy.context.view_layer.update(); me = c.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = [v.co.copy() for v in me.vertices]; nx = {}
    for ed in me.edges:
        a_, b_ = ed.vertices; nx.setdefault(a_, []).append(b_); nx.setdefault(b_, []).append(a_)
    left, pts = set(nx), []
    while left:
        s0 = i = next(iter(left)); loop = [i]; left.discard(i)
        while True:
            j = next((q for q in nx[i] if q in left), None)
            if j is None:
                break
            loop.append(j); left.discard(j); i = j
        L = [V[q] for q in loop] + [V[s0]]; tot = sum((L[q + 1] - L[q]).length for q in range(len(L) - 1)); n = max(5, round(tot * k / gap)); step = tot / n; want, acc = 0.0, 0.0
        for q in range(len(L) - 1):
            d = (L[q + 1] - L[q]).length
            while want <= acc + d and len(pts) < 4000 and want < tot - 1e-4:
                pts.append(L[q].lerp(L[q + 1], (want - acc) / d if d else 0)); want += step
            acc += d
    bpy.data.objects.remove(c); bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.055); b0 = bpy.context.object; b0.hide_render = True; b0.data.materials.append(bulbs[0])
    for i, p in enumerate(pts):
        b = link('%sb%d' % (nm, i), b0.data); b.location = (loc[0] + p.x * k, loc[1] - 0.2, loc[2] + p.y * k); b.material_slots[0].link = 'OBJECT'; b.material_slots[0].material = bulbs[i % len(bulbs)]
    return o


def t_crowd():
    """From the back of a dark concert hall: the crowd's hands go up and the name comes on in theatre bulbs."""
    hall('#1B1440', '#2A1C58', 0.1, False); rn = random.Random(7); red, rim = mat('tf', '#8E1230', 0.35), metal('tr', '#B9852F', 0.35); B = [flat_mat('bu%d' % i, '#FFD98A', 1) for i in range(3)]
    bulb_word('cw', 'CROWD', 6.6, (0, 3.2, 2.15), red, rim, B); bulb_word('pl', 'PLEASER', 8.6, (0, 3.0, 0.05), red, rim, B)
    for i, m in enumerate(B):
        lit(m, [(0, 0.03), (26 + i * 4, 0.03), (27 + i * 4, 3), (29 + i * 4, 0.1), (34 + i * 4, 0.1), (35 + i * 4, 3.4)] + [(48 + j * 4, 3.4 if (j + i) % 3 else 1.1) for j in range(11)])
    L = lamp('bl', (0, 1.0, 1.4), (90, 0, 0), 7, '#FFC46B', 1); snap_on(L, 420, 0, 30)
    for i, (x, c, t) in enumerate(((-5.4, '#8A5BFF', 1.1), (-2.2, '#FF4D8D', -0.5), (2.2, '#4FC3FF', 0.5), (5.4, '#8A5BFF', -1.1))):   # beams through the haze
        o = cone('bm%d' % i, 1.5, 10, (0, 0, -5), beam_mat('bmm%d' % i, c, 0.3, 10), (0, 0, 0), None, 0.08); no_light(o); [x.select_set(False) for x in list(bpy.context.selected_objects)]; o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.transform_apply(location=True); g = link('bg%d' % i, None); o.parent = g; g.location = (x, 6, 4.6); g.rotation_mode = 'XYZ'
        for k, f in enumerate(range(0, 90, 22)):
            key(g, f, rotation_euler=(D(4), D(-t * 26 + (12 if k % 2 else -12)), 0))
        ease_all(g); snap_on(spot('bs%d' % i, (x, 4.5, 5.4), (x * 0.5, -3, -3), 1, c, 50, 0.8), 2600, 260, 18 + i * 3)
    sk = [mat('pp%d' % i, c, 0.6, 0.3) for i, c in enumerate(('#241A4C', '#2E2260', '#1C143C'))]; glow = flat_mat('phn', '#A9D8F5', 0.85); n = 0
    for j, (y, z, N, s) in enumerate(((-1.2, -1.8, 11, 0.42), (-3.0, -2.1, 9, 0.46), (-5.0, -2.3, 7, 0.5))):
        for i in range(N):
            x = (i - (N - 1) / 2) * (12.4 - j * 1.4) / N + rn.uniform(-0.15, 0.15); g = link('c%d' % n, None); g.rotation_mode = 'XYZ'; m = sk[n % 3]; rs = Vector((x, y, z + rn.uniform(-0.14, 0.14))); ph = (i * 5 + j * 3) % 8
            ball('hd%d' % n, s * 0.62, (0, 0, 0), m, g).scale = (0.86, 0.9, 1.08); cyl('nk%d' % n, s * 0.27, s * 0.7, (0, 0, -s * 0.75), m, (0, 0, 0), 0, g, 16); rbox('sh%d' % n, (s * 2.2, s * 0.9, s * 2.4), (0, 0, -s * 2.15), m, s * 0.42, g)
            if n % 3 == 1:
                ball('hr%d' % n, s * 0.32, (0, 0.05, s * 0.78), m, g)
            elif n % 4 == 0:
                ball('hr%d' % n, s * 0.74, (0, 0.06, -s * 0.12), m, g).scale = (0.95, 0.8, 1.2)
            for q in (-1, 1):
                if (n + (q > 0)) % 3 == 0 or (j == 2 and n % 2):
                    continue
                t = D(q * (10 + (n * 7) % 16)); h = s * 2.3; cyl('ar%d%d' % (n, q), s * 0.22, h, (q * s * 0.98 + math.sin(t) * h / 2, 0, -s * 1.2 + math.cos(t) * h / 2), m, (0, t, 0), 0.04, g, 16); tip = Vector((q * s * 0.98 + math.sin(t) * h, 0, -s * 1.2 + math.cos(t) * h))
                ball('fs%d%d' % (n, q), s * 0.3, tip + Vector((0, 0, s * 0.1)), m, g).scale = (0.85, 0.6, 1.25)
                for k in range(4):
                    cyl('fg%d%d%d' % (n, q, k), s * 0.065, s * 0.46, tip + Vector(((k - 1.5) * s * 0.13, 0, s * 0.5)), m, (0, D((k - 1.5) * 9), 0), 0.02, g, 8)
                if (n * 2 + q) % 13 == 0:
                    rbox('ph%d%d' % (n, q), (s * 0.36, 0.05, s * 0.66), tip + Vector((0, -0.12, s * 0.42)), glow, 0.04, g, sub=False)
            for k, f in enumerate(range(0 + ph, 92, 12)):
                u = min(1, max(0, (f - 18) / 18)); key(g, f, location=rs - Vector((0, 0, (1 - u) * 0.7)), rotation_euler=(0, D(4 if k % 2 else -4), 0)); key(g, f + 6, location=rs + Vector((0, 0, s * 0.5 * u - (1 - u) * 0.7)))
            ease_all(g); n += 1
    fly_in()


def t_charades():
    """A gallery at night: the wooden figure in the gold frame snaps from pose to pose whenever the lamp blinks."""
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#1C2A2A'); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.2; wd, gd = wood_mat('wd', '#2C150C', '#5A2E18', 1.0, 0.35), metal('gd', '#D69A2C', 0.3)
    rbox('wall', (30, 0.4, 14), (0, 3, 3), stone_mat('wl', '#0F3B38', '#17524C', 1.4, 0.1), 0.02, sub=False); rbox('dado', (30, 0.5, 1.6), (0, 2.8, -2.7), wd, 0.04, sub=False); rbox('rail', (30, 0.7, 0.2), (0, 2.7, -1.85), wd, 0.06, sub=False)
    for i in range(13):
        rbox('pn%d' % i, (1.7, 0.1, 0.95), ((i - 6) * 2.1, 2.5, -2.6), wd, 0.04, sub=False)
    fx, fz, W, H = 3.15, 0.65, 3.9, 4.3; rbox('cv', (W, 0.1, H), (fx, 2.7, fz), stone_mat('cvm', '#1E1B3A', '#2C2852', 1.2, 0.1), 0.02, sub=False)
    for q in (-1, 1):
        for r_, t, d, m in ((0, 0.46, 0.5, gd), (0.3, 0.14, 0.62, gd)):
            rbox('fv%d%s' % (q, r_), (t, d, H + t - 2 * r_), (fx + q * (W / 2 - r_), 2.45, fz), m, 0.07, sub=False); rbox('fh%d%s' % (q, r_), (W + t - 2 * r_, d, t), (fx, 2.45, fz + q * (H / 2 - r_)), m, 0.07, sub=False)
    cyl('pl', 0.12, 2.2, (fx, 1.35, fz + H / 2 + 0.42), gd, (0, D(90), 0), 0.04); cyl('pa', 0.05, 1.2, (fx, 1.95, fz + H / 2 + 0.36), gd, (D(90), 0, 0), 0.02)
    p, J = mannequin('mq', wood_mat('wm', '#B97A3C', '#E3B071', 1.6, 0.4, True), mat('wj', '#7A4520', 0.45)); p.location, p.scale = (fx, 1.95, fz - 0.2), (0.86,) * 3
    K = ('ch', 'hd', 'aL', 'eL', 'aR', 'eR', 'lL', 'kL', 'lR', 'kR'); P = [(0, (0, 0, 14, 4, 14, 4, 5, 0, 5, 0)), (30, (0, 0, 88, 92, 88, 92, 16, -10, 16, -10)), (41, (-12, 14, 42, -96, 152, 4, 12, 0, 24, -30)), (52, (0, 12, 150, 22, 150, 22, 40, -78, 4, 0)), (66, (-12, -8, 92, -4, 46, -100, 8, 0, 18, -6))]
    for i, (f, A) in enumerate(P):
        for k, v in zip(K, A):
            r_ = v if k in ('ch', 'hd') else (v if k[1] == 'L' else -v); key(J[k], f, rotation_euler=(0, D(r_), 0)); key(J[k], (P[i + 1][0] - 1) if i + 1 < len(P) else 89, rotation_euler=(0, D(r_), 0))
    for e in J.values():
        ease_all(e)
    for nm, t, z, w in (('a', 'PICTURE', 1.6, 5.3), ('b', 'CHARADES', -0.1, 6.3)):
        o = word(nm, t, 1, (-2.95, 2.6, z), metal('lt' + nm, '#F0B541' if nm == 'b' else '#F3E4C4', 0.3, 0.05), 0.12); o.data.space_character = 1.04; fit(o, w)
    s = spot('lampl', (fx, -1.6, 6.4), (fx, 2.4, fz - 0.4), 1, '#FFE2B0', 48, 0.5)
    for f, v in [(0, 0), (22, 0), (23, 1500), (25, 100), (28, 3600)] + [q for x in (30, 41, 52, 66) for q in ((x - 2, 3600), (x - 1, 0), (x + 1, 0), (x + 2, 3600))]:
        s.data.energy = v; s.data.keyframe_insert('energy', frame=f)
    ease_all(s.data, 'LINEAR'); snap_on(spot('nm', (-3.6, -5.5, 6.5), (-2.9, 2.6, 0.6), 1, '#FFD79A', 54, 0.8), 4200, 200, 50); snap_on(lamp('rm', (-6, -1, 1), (90, 0, -70), 3, '#FFE3B8', 1), 110, 40, 50); fly_in()


def t_fib():
    """Two pedestals' worth of truth: a jewel under a warm light, a battered bin under a green one, one name."""
    st2 = hall('#1E2A3E', '#2B3B54', 0.2); st = stone_mat('st', '#77747F', '#B8B2B4'); carved('REAL OR RUBBISH', 0.86, 8.9, 1.6, -2.2, st, st2)
    vel = mat('vel', '#7A1030', 0.9, 0.8); c = rbox('cush', (2.2, 1.7, 0.5), (-2.5, -0.2, -1.12), vel, 0.24); [ball('ts%d%d' % (q, r_), 0.1, (-2.5 + q * 1.08, -0.2 + r_ * 0.8, -1.1), metal('tsm%d%d' % (q, r_)), None) for q in (-1, 1) for r_ in (-1, 1)]
    g = gem('gm', 1.02, shine('dia', '#CFF3FF', 0.04, 0.35, 0.12), None, 10); g.location = (-2.5, -0.3, 0.2); g.rotation_mode = 'XYZ'; key(g, 0, rotation_euler=(D(14), 0, 0)); key(g, 89, rotation_euler=(D(14), 0, D(150))); ease_all(g, 'LINEAR')
    b = link('bin', None); b.location = (2.55, -0.1, -1.3); b.rotation_mode = 'XYZ'; zn, dz = stone_mat('zn', '#6C7477', '#9AA3A5', 2.5, 0.12), mat('dz', '#3A4043', 0.6); zn.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.75; zn.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.42
    cone('bb', 0.78, 1.9, (0, 0, 0.95), zn, (0, 0, 0), b, 0.96, 40); torus('br', 0.97, 0.06, (0, 0, 1.9), zn, (0, 0, 0), b)
    for i in range(20):
        t = i * 2 * PI / 20; r_ = cyl('rb%d' % i, 0.035, 1.6, (0.88 * math.cos(t), 0.88 * math.sin(t), 0.95), zn, (D(5.4) * -math.sin(t), D(5.4) * math.cos(t), 0), 0.01, b, 10)
    for q in (-1, 1):
        torus('bh%d' % q, 0.2, 0.04, (q * 1.0, -0.1, 1.45), dz, (PI / 2, 0, 0), b)
    l = link('lid', None); l.parent = b; l.rotation_mode = 'XYZ'; ball('ld', 1.04, (0, 0, 0), zn, l).scale = (1, 1, 0.24); torus('lr', 1.04, 0.05, (0, 0, 0), zn, (0, 0, 0), l); torus('lh', 0.2, 0.045, (0, 0, 0.26), dz, (PI / 2, 0, 0), l)
    key(l, 0, location=(0, 0, 1.98), rotation_euler=(0, 0, 0))
    for k, f in enumerate(range(34, 50, 4)):
        key(l, f, location=(0, 0, 1.98), rotation_euler=(0, 0, 0)); key(l, f + 2, location=(0, 0, 2.08), rotation_euler=(0, D(7 if k % 2 else -7), 0))
    key(l, 50, location=(0, 0, 1.98), rotation_euler=(0, 0, 0)); key(l, 56, location=(0.2, 0, 2.7), rotation_euler=(0, D(34), 0)); key(l, 64, location=(0.42, 0, 2.28), rotation_euler=(0, D(24), 0)); ease_all(l)
    bn = mat('bone', '#E9DFC8', 0.6); f_ = link('fish', None); f_.parent = b; f_.rotation_mode = 'XYZ'; cyl('sp', 0.035, 1.2, (0, 0, 0), bn, (0, 0, 0), 0.01, f_)
    for i in range(5):
        cyl('rib%d' % i, 0.028, 0.56 - i * 0.07, (0, 0, 0.3 - i * 0.17), bn, (0, D(90), 0), 0.01, f_)
    slab('fh', [(-0.24, 0), (0.24, 0), (0.17, 0.3), (0, 0.46), (-0.17, 0.3)], 0.14, bn, f_, (0, 0, 0.52)); ball('fe', 0.05, (0.06, -0.08, 0.72), dz, f_); key(f_, 50, location=(-0.5, -0.2, 1.1), rotation_euler=(0, D(-16), 0)); key(f_, 58, location=(-0.55, -0.2, 2.35), rotation_euler=(0, D(-22), 0)); key(f_, 64, location=(-0.5, -0.2, 2.15), rotation_euler=(0, D(-16), 0)); ease_all(f_)
    snap_on(spot('kl', (-4.2, -6.5, 8), (-2.5, -0.2, -0.6), 1, '#FFE0A6', 26), 3000); snap_on(spot('kr', (4.4, -6.5, 8), (2.55, -0.2, -0.3), 1, '#B8FF9A', 28), 2500, 0, 32); snap_on(spot('rim', (0, 4, 6.5), (0, 0, -0.4), 1, '#8FB8FF', 80, 0.8), 1500, 240); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#3F7BFF', 75, 1.0), 900, 120); snap_on(spot('nam', (0, -9, -0.4), (0, -1.5, -2.2), 1, '#FFD98A', 50, 0.8), 1000, 0, 57)
    snap_on(lamp('sparkle', (-4.6, -2.6, 1.2), (70, 0, -60), 1.0, '#FFFFFF', 1), 80); fly_in()


def t_trivia():
    """An old split-flap departures board clatters round and settles on the name."""
    hall('#20242E', '#2E3440', 0.1, False); wd, br = wood_mat('wd', '#2A160D', '#4E2A17', 1.0, 0.4), metal('br', '#A8742B', 0.35); fl, dk, cr = mat('fl', '#15161B', 0.38), mat('dk', '#050507', 0.8), mat('cr', '#F6EAD0', 0.5); yl = mat('yl', '#FFC23D', 0.45)
    C, R, w, h = 12, 4, 0.8, 1.2; rbox('bk', (C * w + 0.5, 0.5, R * h + 0.5), (0, 0.5, 0.05), dk, 0.05, sub=False)
    for q in (-1, 1):
        rbox('bv%d' % q, (0.42, 1.1, R * h + 1.3), (q * (C * w / 2 + 0.4), 0.3, 0.05), wd, 0.08, sub=False); rbox('bh%d' % q, (C * w + 1.2, 1.1, 0.42), (0, 0.3, 0.05 + q * (R * h / 2 + 0.42)), wd, 0.08, sub=False); rbox('bi%d' % q, (C * w + 0.4, 0.9, 0.06), (0, 0.15, 0.05 + q * (R * h / 2 + 0.18)), br, 0.02, sub=False)
    G = ['WHO WHAT WHEN', '   TRIVIA   ', '   BOARD    ', 'WHERE WHY HOW']; G[0], G[3] = 'WHO?   WHAT?', 'WHERE?  WHY?'; rn = random.Random(3); AB = 'ABCDEFGHIJKLMNOPRSTUVW?'
    for r_ in range(R):
        for c in range(C):
            x, z = (c - (C - 1) / 2) * w, 0.05 + ((R - 1) / 2 - r_) * h; ch = G[r_][c]; big = r_ in (1, 2); sz = 1.18 if big else 0.62; ink = yl if big else mat('gy%d%d' % (r_, c), '#8C8674', 0.6); end = (34 if big else 24) + c * (2.4 if big else 1.5) + r_ * 3; end = int(end)
            for q in (-1, 1):
                rbox('t%d%d%d' % (r_, c, q), (w - 0.07, 0.12, h / 2 - 0.035), (x, 0, z + q * (h / 4 - 0.005)), fl, 0.025, sub=False); cyl('hg%d%d%d' % (r_, c, q), 0.035, 0.05, (x + q * (w / 2 - 0.05), -0.06, z), br, (0, D(90), 0), 0.01, None, 10)
            seq = [(f, rn.choice(AB)) for f in range(6 + rn.randrange(4), end - 2, 5)] + [(end, ch)]
            for i, (f, k) in enumerate(seq):
                if k != ' ':
                    o = word('l%d%d%d' % (r_, c, i), k, sz, (x, -0.075, z), ink if f == end else cr, 0.006); o.data.bevel_depth = 0; bpy.context.view_layer.update(); kx = min(1, (w - 0.14) / max(0.01, o.dimensions.x)); key(o, f - 1, scale=(0.001,) * 3); key(o, f, scale=(kx, 1, 1))
                    if f != end:
                        key(o, seq[i + 1][0] - 1, scale=(kx, 1, 1)); key(o, seq[i + 1][0], scale=(0.001,) * 3)
                    ease_all(o, 'CONSTANT')
                p = link('fp%d%d%d' % (r_, c, i), None); p.location = (x, -0.07, z); p.rotation_mode = 'XYZ'; rbox('fq%d%d%d' % (r_, c, i), (w - 0.07, 0.03, h / 2 - 0.035), (0, -0.02, h / 4), fl, 0.01, p, sub=False)   # the falling flap
                key(p, f - 3, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(p, f - 2, scale=(1, 1, 1), rotation_euler=(D(10), 0, 0)); key(p, f + 1, scale=(1, 1, 1), rotation_euler=(D(172), 0, 0)); key(p, f + 2, scale=(0.001,) * 3); ease_all(p, 'LINEAR')
            s_ = rbox('sl%d%d' % (r_, c), (w - 0.07, 0.02, 0.022), (x, -0.1, z), dk, 0.004, sub=False)
    snap_on(spot('key', (-4.5, -8, 7.5), (-0.4, 0, 0.2), 1, '#FFDDA8', 60, 0.9), 5000, 0, 8); snap_on(spot('k2', (5.5, -7, 4), (1.5, 0, 0), 1, '#8FB4FF', 50, 0.9), 900, 120, 8); snap_on(spot('nam', (0, -9, 2), (0, 0, 0.05), 1, '#FFE2A8', 40, 0.9), 1500, 0, 64); fly_in()


def t_potato():
    """A cannonball bomb on a dynamite crate, its fuse burning down past the alphabet."""
    hall('#2A1A14', '#3D261B', 0.12, False); wd, w2, ir = wood_mat('wd', '#5A3418', '#A06A38', 1.0, 0.65), wood_mat('w2', '#4A2A13', '#83522A', 1.0, 0.7), stone_mat('ir', '#191A20', '#2C2E38', 5, 0.18); ir.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.6; ir.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.4; W, Z = 9.0, -2.05
    for i in range(3):
        rbox('pl%d' % i, (W, 2.4, 0.62), (0, -0.2, Z - 0.66 + i * 0.66), wd if i % 2 else w2, 0.03, sub=False)
    for q in (-1, 1):
        rbox('ps%d' % q, (0.55, 2.6, 2.0), (q * (W / 2 - 0.2), -0.25, Z), w2, 0.04, sub=False); [cyl('nl%d%d' % (q, k), 0.07, 0.06, (q * (W / 2 - 0.2), -1.57, Z + k * 0.66), metal('nlm%d%d' % (q, k), '#8A8A90', 0.4), (D(90), 0, 0), 0.01) for k in (-1, 0, 1)]
    nm = word('nm', 'A TO BOOM!', 1, (0, -1.45, Z), mat('pnt', '#E8371F', 0.6), 0.02); nm.data.space_character = 1.05; fit(nm, 7.2); sh = word('nm2', 'A TO BOOM!', 1, (0.05, -1.42, Z - 0.05), mat('pn2', '#1B0F0A', 0.8), 0.01); sh.data.space_character = 1.05; sh.scale = nm.scale
    g = link('bomb', None); g.location = (0.0, -0.2, 0.3); ball('bo', 1.4, (0, 0, 0), ir, g); cp = link('cap', None); cp.parent = g; cp.rotation_euler = (0, D(24), 0); cyl('cpc', 0.42, 0.4, (0, 0, 1.45), ir, (0, 0, 0), 0.05, cp); cyl('cpr', 0.5, 0.12, (0, 0, 1.36), metal('cpm', '#8E6A2C', 0.4), (0, 0, 0), 0.04, cp)
    P = [Vector(p) for p in ((0.62, -0.2, 1.75), (0.95, -0.2, 2.35), (1.6, -0.25, 2.6), (2.3, -0.3, 2.25), (2.9, -0.3, 2.3), (3.5, -0.35, 2.75))]   # the fuse
    def at_(u):
        u = min(len(P) - 1.001, max(0, u * (len(P) - 1))); i = int(u); t = u - i; a_, b_, c_, d_ = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]; return 0.5 * ((2 * b_) + (c_ - a_) * t + (2 * a_ - 5 * b_ + 4 * c_ - d_) * t * t + (3 * b_ - a_ - 3 * c_ + d_) * t ** 3)
    fu = mat('fu', '#C9B48A', 0.9); ash = mat('ash', '#1D1714', 1)
    burn = lambda f: 1.0 - 0.62 * min(1, max(0, (f - 10) / 79))
    for i in range(70):
        u = i / 69; o = ball('fz%d' % i, 0.075, at_(u), fu); o.scale = (1.1, 1, 1); f = next((f for f in range(90) if burn(f) <= u), None)
        if f is not None:
            key(o, f, scale=(1.1, 1, 1)); key(o, f + 3, scale=(0.001,) * 3); ease_all(o)
    fr = link('fire', None); core = ball('fc', 0.13, (0, 0, 0), flat_mat('fcm', '#FFF3C4', 8), fr); l = bpy.data.lights.new('fl', 'POINT'); l.color, l.shadow_soft_size = srgb('#FFA53A')[:3], 0.15; lo = link('fl', l); lo.parent = fr; lo.location = (0, -0.3, 0.1); rn = random.Random(5)
    for f in range(0, 90, 2):
        key(fr, f, location=at_(burn(f))); l.energy = rn.uniform(230, 420); l.keyframe_insert('energy', frame=f); key(core, f, scale=(rn.uniform(0.7, 1.4),) * 3)
    ease_all(fr, 'LINEAR'); hot = [flat_mat('sp%d' % i, c, 7) for i, c in enumerate(('#FFD36B', '#FF9A2E', '#FFF0C0'))]
    for i in range(150):   # sparks
        f = int(i * 0.6); o = ball('sk%d' % i, rn.uniform(0.012, 0.028), (0, 0, 0), hot[i % 3]); no_light(o); fly(o, f, at_(burn(f)), Vector((rn.uniform(-1.8, 1.8), rn.uniform(-1.6, 0.4), rn.uniform(-0.4, 2.4))), 12, 5, 0, 1, i, 2)
    for i, (ch, x, y, r_) in enumerate((('A', -3.5, -0.5, 8), ('B', -2.55, -0.2, -10), ('C', -3.0, -0.3, 4), ('X', 2.5, -0.5, 12), ('Y', 3.4, -0.3, -6), ('Z', 2.95, -0.2, -14))):   # letterpress blocks
        g2 = link('lb%d' % i, None); g2.location = (x, y, -0.72 if i not in (2, 5) else 0.06); g2.rotation_euler = (0, D(0 if i not in (2, 5) else 3), D(r_)); rbox('lbb%d' % i, (0.78, 0.7, 0.78), (0, 0, 0), wd, 0.05, g2, sub=False); o = word('lbl%d' % i, ch, 0.8, (0, -0.37, 0), mat('lbm%d' % i, '#2A140A', 0.8), 0.02); o.parent = g2
    snap_on(spot('key', (-4, -8, 7), (0, -0.5, -0.6), 1, '#FFD6A0', 56, 0.8), 3600, 300, 12); spot('rim', (-3, 4, 5.5), (0, 0, 0.3), 2400, '#6F9BFF', 80, 0.8); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.1), 1, '#FFE0B0', 50, 0.8), 1300, 0, 56); fly_in()


def t_clock():
    """The inside of a great brass watch: wheels turning, one red hand sweeping, stopping dead on the mark."""
    hall('#241733', '#352248', 0.16, False); bs, b2, wd = metal('bs', '#D8A23A', 0.25), metal('b2', '#9C6E2B', 0.35), wood_mat('wd', '#2C150C', '#57301A', 1.0, 0.35); dk = mat('dkf', '#14101E', 0.7)
    carved('INNER CLOCK', 1.02, 8.4, 1.6, -2.2, wd, wood_mat('w2', '#1F0F08', '#3C2012', 1.0, 0.4)); cx, cz, R = 0, 0.95, 2.15; cyl('back', R, 0.3, (cx, 0.5, cz), dk, (D(90), 0, 0), 0.02); torus('rim', R, 0.2, (cx, 0.1, cz), bs, (PI / 2, 0, 0)); torus('rim2', R - 0.28, 0.05, (cx, -0.1, cz), b2, (PI / 2, 0, 0))
    cyl('cr', 0.2, 0.42, (cx, 0.1, cz + R + 0.3), bs, (0, 0, 0), 0.05)
    for i in range(60):
        t = i * 2 * PI / 60; k = i % 5 == 0; o = link('tkp%d' % i, None); o.location = (cx, -0.16, cz); rbox('tk%d' % i, (0.1 if k else 0.035, 0.06, 0.3 if k else 0.13), (0, 0, R - (0.48 if k else 0.4)), shine('tkm%d' % k, '#FFF1D2', 0.4, 0.2, 0.25) if i in (0, 1) else bpy.data.materials['tkm%d' % k], 0.01, o, sub=False); o.rotation_euler = (0, t, 0)
    for i, (x, z, r_, n, y, m, v) in enumerate(((-0.62, 0.5, 0.82, 22, 0.1, b2, 1), (0.66, 0.62, 0.6, 16, 0.0, bs, -1.37), (0.72, -0.55, 0.76, 20, 0.12, b2, 1.1), (-0.5, -0.78, 0.56, 14, 0.0, bs, -1.5), (0.05, -0.05, 0.36, 10, -0.06, bs, 2.2))):
        g = gear('g%d' % i, r_, n, m, None, 0.12); g.location = (cx + x, y, cz + z); g.rotation_mode = 'XYZ'; bpy.data.materials['g%dtm' % i].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = srgb('#6B4A1C')
        for q in range(4):
            h = cyl('gh%d%d' % (i, q), r_ * 0.17, 0.14, (r_ * 0.42 * math.cos(q * PI / 2), 0, r_ * 0.42 * math.sin(q * PI / 2)), dk, (D(90), 0, 0), 0.01, g, 20)
        key(g, 0, rotation_euler=(0, 0, 0)); key(g, 66, rotation_euler=(0, D(v * 260), 0)); key(g, 89, rotation_euler=(0, D(v * 260), 0)); ease_all(g, 'LINEAR')
    for nm, L_, wd_, a0, a1, m, y in (('hh', 1.0, 0.12, -62, -56, bs, -0.26), ('mh', 1.5, 0.08, 20, 60, bs, -0.32), ('sh', 1.72, 0.035, 0, 720, shine('rdh', '#FF3B2E', 0.3, 0, 0.7), -0.38)):
        p = link(nm, None); p.location = (cx, y, cz); p.rotation_mode = 'XYZ'; rbox(nm + 'b', (wd_, 0.04, L_ + 0.3), (0, 0, L_ / 2 - 0.15), m, 0.015, p, sub=False); key(p, 8, rotation_euler=(0, D(a0), 0)); key(p, 64, rotation_euler=(0, D(a1), 0)); key(p, 66, rotation_euler=(0, D(a1), 0)); ease_all(p, 'LINEAR')
    cyl('pin', 0.13, 0.2, (cx, -0.38, cz), bs, (D(90), 0, 0), 0.03)
    snap_on(spot('key', (-3.6, -7.5, 8), (0, -0.2, 0.2), 1, '#FFE0B0', 44), 3400); snap_on(lamp('sf', (4.2, -4, 2.2), (80, 0, 50), 2.4, '#FFD9A0', 1), 150); snap_on(lamp('s2', (-4.4, -3, 0.6), (90, 0, -55), 1.6, '#8FA8FF', 1), 110, 20); snap_on(spot('rim', (3.9, 4, 6), (0, 0, 0.8), 1, '#B58CFF', 60), 1500, 260); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#B04CFF', 75, 1.0), 900, 120); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.2), 1, '#FFD98A', 46, 0.8), 1000, 0, 57); fly_in()


def t_bluffcards():
    """Looking down on a kitchen table at night: eight cards slide in face down, the name in gold on their backs. No felt, no chips: nothing that looks like a casino (Tom cut Blackjack on 19 Dec)."""
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.05; wt = [wood_mat('wt%d' % i, *c) for i, c in enumerate((('#8A5A30', '#B98248', 0.9, 0.45), ('#7D4F29', '#AB753F', 1.1, 0.45), ('#92613A', '#C08C52', 0.8, 0.45)))]; [rbox('tb%d' % i, (40, 1, 1.56), (i * 3.7 % 5, 1, (i - 4) * 1.6), wt[i % 3], 0.03, sub=False) for i in range(9)]; gd, nv, cr = metal('gd', '#EDB040', 0.25, 0.1), mat('nv', '#0E4A52', 0.4), mat('cr', '#F4EAD6', 0.5); rn = random.Random(11)
    for i, ch in enumerate('FACEDOWN'):
        r_, c = divmod(i, 4); x, z = (c - 1.5) * 2.22 + (0.12 if r_ else -0.12), 1.48 - r_ * 2.98; g = link('cd%d' % i, None); g.rotation_mode = 'XYZ'; rbox('cb%d' % i, (1.95, 0.05, 2.72), (0, 0, 0), cr, 0.02, g, sub=False); rbox('ci%d' % i, (1.78, 0.05, 2.55), (0, -0.012, 0), nv, 0.02, g, sub=False)
        for q in (-1, 1):
            rbox('cv%d%d' % (i, q), (0.035, 0.05, 2.34), (q * 0.78, -0.02, 0), gd, 0.005, g, sub=False); rbox('ch%d%d' % (i, q), (1.6, 0.05, 0.035), (0, -0.02, q * 1.16), gd, 0.005, g, sub=False)
            for s_ in (-1, 1):
                d = slab('dm%d%d%d' % (i, q, s_), star_pts(0.16), 0.05, gd, g, (q * 0.6, -0.022, s_ * 0.98), 0.004)
        o = word('lt%d' % i, ch, 1.75, (0, -0.045, 0), gd, 0.02); o.parent = g; t = rn.uniform(-5, 5); f = 14 + i * 6
        key(g, f - 1, location=(rn.uniform(-2, 2), -0.8, -9), rotation_euler=(0, D(t + 240), 0)); key(g, f + 8, location=(x, 0.4, z), rotation_euler=(0, D(t - 4), 0)); key(g, f + 11, location=(x, 0.44, z), rotation_euler=(0, D(t), 0)); ease_all(g)
    bw = link('bowl', None); bw.location = (5.75, 0.3, 2.3); cyl('bo', 1.5, 0.3, (0, 0, 0), mat('bom', '#B8372E', 0.3), (D(90), 0, 0), 0.1, bw); torus('br', 1.42, 0.12, (0, -0.5, 0), bpy.data.materials['bom'], (PI / 2, 0, 0), bw); pc = stone_mat('pc', '#F3DDA0', '#FFF6DC', 5, 0.3)
    for i in range(90):   # popcorn
        q, d = i * 2.4, (1.3 * math.sqrt(i / 80) if i < 80 else rn.uniform(1.75, 2.6)); u = (q if i < 80 else rn.uniform(2.6, 5)); [setattr(rock('pp%d%d' % (i, k), rn.uniform(0.12, 0.18), pc, bw, i * 3 + k, 0.3), 'location', (d * math.cos(u) + rn.uniform(-0.09, 0.09), (-0.5 - 0.35 * (1 - d / 1.4) if i < 80 else 0.1), d * math.sin(u) + rn.uniform(-0.09, 0.09))) for k in range(2)]
    mg = link('mug', None); mg.location = (-5.65, 0.4, -2.2); cr2 = mat('mgm', '#E8E1D2', 0.3); cyl('mb', 0.85, 1.2, (0, -0.5, 0), cr2, (D(90), 0, 0), 0.08, mg); cyl('mc', 0.72, 1.22, (0, -0.51, 0), mat('mcm', '#3A1C10', 0.12), (D(90), 0, 0), 0.02, mg); torus('mh', 0.36, 0.11, (0.9, -0.5, 0.3), cr2, (PI / 2, 0, 0), mg); [rbox('mm%d' % i, (0.3, 0.2, 0.28), (0.3 * math.cos(i * 2.3), -1.15, 0.3 * math.sin(i * 2.3)), mat('mmm%d' % i, '#FFF8EE', 0.8), 0.08, mg) for i in range(3)]
    snap_on(spot('key', (-0.8, -6.2, 1.6), (0, 0.4, 0), 1, '#FFD9A0', 100, 0.8), 2300, 0, 8); snap_on(lamp('gl', (4, -3.5, 4), (55, 0, 140), 2, '#FFE9C8', 1), 90, 0, 8); fly_in()


def t_bracket():
    """A red glove swings in and knocks the hanging blue one out of the light, above the name. One hits, one is hit (Tom, 26 Dec: two gloves meeting looked like a mirror)."""
    hall('#2A1420', '#3C1D2D', 0.12, False); lt = lambda n, a_, b_: stone_mat(n, a_, b_, 6, 0.12); rd, bl = lt('rdl', '#A3101C', '#C51E28'), lt('bll', '#12337E', '#1C49A8'); cu = lt('cuf', '#D8CBB0', '#EEE3CC')
    for m in (rd, bl):
        m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.3
    cv = stone_mat('cv', '#151B33', '#1E2747', 4, 0.2); rbox('apron', (13, 1.4, 1.9), (0, 0, -2.25), cv, 0.04, sub=False); rbox('mat', (13, 5, 0.16), (0, 1.6, -1.25), stone_mat('mt', '#8F8B92', '#AFAAB0', 5, 0.1), 0.05, sub=False)
    o = word('nm', 'BRACKET BATTLE', 1, (0, -0.74, -2.22), shine('nmm', '#FFC33A', 0.4, 0.2, 0.2), 0.05); o.data.space_character = 1.04; fit(o, 9.4)
    for q in (-1, 1):
        cyl('post%d' % q, 0.2, 5.4, (q * 5.0, 2.6, 0.8), metal('pm%d' % q, '#9A9DA8', 0.35), (0, 0, 0), 0.05); rbox('pad%d' % q, (0.62, 0.62, 3.4), (q * 5.0, 2.4, 0.6), rd if q < 0 else bl, 0.14)
    for i, (z, c) in enumerate(((-0.4, '#C51E28'), (0.65, '#E8E2D6'), (1.7, '#1C49A8'))):
        cyl('rp%d' % i, 0.075, 10, (0, 2.4, z), mat('rpm%d' % i, c, 0.5), (0, D(90), 0), 0)
    for q, m, nm in ((-1, rd, 'L'), (1, bl, 'R')):
        pv = link('pv' + nm, None); pv.location = (q * 1.75, -0.2, 6.4); pv.rotation_mode = 'XYZ'; g = link('gl' + nm, None); g.parent = pv; g.location = (0, 0, -5.45); g.rotation_euler = (0, D(0 if q < 0 else 0), 0); g.scale = (-q * 1.18, 1.18, 1.18); glove('g' + nm, m, cu, g)
        for k in (-1, 1):
            c = cyl('lc%s%d' % (nm, k), 0.035, 5.4, (q * 1.35 + k * 0.1, 0, -2.7), cu, (0, D(-q * 5), 0), 0, pv, 10)
        swing = [(0, 21), (14, 17), (30, 27), (42, 31), (52, -6.5), (57, -12), (68, 7), (79, 1), (89, 3)] if q < 0 else [(0, -2), (16, 2), (34, -1), (52.5, 0), (55, 10), (58, 21), (66, 27), (79, 5), (89, 9)]
        turn = [(0, 6, 8), (42, 14, 10), (52, -6, 4), (68, 4, 10), (89, 0, 8)] if q < 0 else [(0, 12, -26), (52, 12, -26), (57, -16, 14), (67, -24, 34), (80, 15, -24), (89, 13, -20)]   # each glove hangs its own way
        for f, v in swing:
            key(pv, f, rotation_euler=(0, D(-q * v), 0))
        for f, tilt, yaw in turn:
            key(g, f, rotation_euler=(0, D(tilt), D(yaw)))
        for f, k in ((50, 1), (53, 0.86), (57, 1.05), (61, 1)):   # the leather gives when it lands
            key(g, f, scale=(-q * 1.18 * k, 1.18 / math.sqrt(k), 1.18 / math.sqrt(k)))
        ease_all(pv); ease_all(g)
    ds = mat('du', '#E6DCC8', 1.0, 0, 0.1)
    for i in range(16):   # dust off the leather
        o = ball('pf%d' % i, random.uniform(0.1, 0.26), (0, 0, 0), ds); no_light(o); v = Vector((random.uniform(-1, 1), -0.6, random.uniform(-0.8, 1.2))); key(o, 53, scale=(0.001,) * 3, location=(0.25, -0.9, 0.95)); key(o, 58, scale=(1, 1, 1), location=Vector((0.25, -0.9, 0.95)) + v * 0.8); key(o, 76, scale=(0.001,) * 3, location=Vector((0.25, -0.9, 0.95)) + v * 1.4); ease_all(o)
    for i, x in enumerate((-3.4, 0, 3.4)):
        snap_on(spot('tl%d' % i, (x, -2.5 + abs(x) * 0.2, 8.6), (x * 0.5, -0.1, 0.4), 1, '#FFF0D2', 40, 0.5), 1500, 0, 20 + i * 4)
    snap_on(lamp('sf', (0, -5, 4.5), (60, 0, 0), 4, '#FFF4E0', 1), 160, 10); snap_on(spot('wall', (0, 4, 7.5), (0, 9, 1.2), 1, '#FF4D6A', 85, 1.0), 1100, 160); snap_on(spot('nam', (0, -9, -1), (0, -0.7, -2.2), 1, '#FFE0A0', 54, 0.8), 1100, 0, 55); fly_in()


# ---- batch 2 --------------------------------------------------------------------------------------------------------

def t_bluff():
    """A signed statement on a night-shift desk; a big rubber stamp comes down and leaves the verdict."""
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.05; wd, dkw, br = wood_mat('wd', '#2E170C', '#643A20', 0.7, 0.35), wood_mat('dkw', '#3A0F0C', '#6E1F17', 1.4, 0.3), metal('br', '#C08A33', 0.3)
    rbox('desk', (40, 1, 24), (0, 1, 0), wd, 0.02, sub=False); pp = stone_mat('pp', '#D9CDB0', '#EFE6CF', 1.2, 0.06); p = link('pap', None); p.rotation_euler = (0, D(-3), 0); p.location = (0, 0.46, 0.1); rbox('pb', (8.6, 0.04, 7.4), (0, 0, 0), pp, 0.01, p, sub=False); rbox('pb2', (8.6, 0.04, 7.4), (0.15, 0.05, -0.1), mat('pp2', '#B9AD92', 0.8), 0.01, p, sub=False).rotation_euler = (0, D(2.5), 0)
    ink = mat('ink', '#2A2420', 0.9)
    for i, (t, z, s) in enumerate((('SWORN STATEMENT', 2.62, 0.52), ('I have never, not even once,', 2.02, 0.38), ('touched the last slice of cake.', 1.56, 0.38), ('The crumbs are a coincidence.', -1.75, 0.4), ('Signed, honestly,', -2.35, 0.4))):
        o = word('tx%d' % i, t, s, (0, -0.025, z), ink, 0.002, 'special-elite-latin-400-normal'); o.data.bevel_depth = 0; o.parent = p
    red = stone_mat('rd', '#B3121C', '#DD2A2E', 5, 0.05); g = link('mk', None); g.parent = p; g.location = (0, -0.035, 0.0); g.rotation_euler = (0, D(-7), 0); o = word('nt', 'NICE TRY', 1, (0, 0, 0), red, 0.004); o.data.bevel_depth, o.data.space_character = 0, 1.04; fit(o, 6.9); o.parent = g
    for q in (-1, 1):
        rbox('fv%d' % q, (0.16, 0.01, 2.3), (q * 3.85, 0, 0), red, 0.002, g, sub=False); rbox('fh%d' % q, (7.86, 0.01, 0.16), (0, 0, q * 1.12), red, 0.002, g, sub=False)
    key(g, 37, scale=(0.001,) * 3); key(g, 38, scale=(1, 1, 1)); ease_all(g, 'CONSTANT')
    s = link('st', None); s.rotation_mode = 'XYZ'; rbox('sb', (7.9, 0.7, 2.5), (0, -0.4, 0), dkw, 0.12, s, sub=False); rbox('sr', (7.8, 0.14, 2.4), (0, -0.05, 0), mat('rub', '#5A1016', 0.8), 0.03, s, sub=False); cyl('sh', 0.42, 2.0, (0, -1.6, 0), dkw, (D(90), 0, 0), 0.1, s); ball('sk', 0.72, (0, -2.7, 0), dkw, s); torus('sg', 0.46, 0.07, (0, -0.85, 0), br, (PI / 2, 0, 0), s)
    key(s, 0, location=(2.5, -9, 9), rotation_euler=(D(20), D(-10), 0)); key(s, 30, location=(0.4, -5.5, 1.2), rotation_euler=(D(8), D(-10), 0)); key(s, 37, location=(0, 0.42, 0.1), rotation_euler=(0, D(-10), 0)); key(s, 43, location=(0, 0.42, 0.1), rotation_euler=(0, D(-10), 0)); key(s, 56, location=(3.5, -6, 8), rotation_euler=(D(25), D(-20), 0)); key(s, 62, location=(6, -9, 12)); ease_all(s)
    for i, (x, z, r_) in enumerate(((-5.15, 1.7, 8), (5.3, -2.0, -22))):   # a pen and a lamp's brass foot
        q = link('pn%d' % i, None); q.location = (x, 0.3, z); q.rotation_euler = (0, D(r_), 0)
        if i == 0:
            cyl('pc', 0.14, 2.6, (0, 0, 0), mat('pcm', '#14161F', 0.2), (0, 0, 0), 0.04, q); cyl('pr', 0.15, 0.12, (0, 0, -0.3), br, (0, 0, 0), 0.02, q); cone('pt', 0.12, 0.5, (0, 0, -1.55), br, (PI, 0, 0), q)
        else:
            cyl('cf', 0.95, 0.2, (0, 0, 0), mat('cfm', '#E9E4DA', 0.3), (D(90), 0, 0), 0.06, q); cyl('cg', 0.62, 0.9, (0, -0.35, 0), bpy.data.materials['cfm'], (D(90), 0, 0), 0.06, q); cyl('ch', 0.55, 0.92, (0, -0.36, 0), mat('cofm', '#1E0F08', 0.08), (D(90), 0, 0), 0.02, q); torus('ci', 0.28, 0.08, (0.8, -0.5, 0), bpy.data.materials['cfm'], (PI / 2, 0, 0), q)
    snap_on(spot('key', (-2.6, -8, 5.5), (0, 0.4, 0), 1, '#FFD39A', 74, 0.8), 3600, 0, 8); snap_on(lamp('fl', (5, -4, -3), (110, 0, 60), 2, '#8FB0FF', 1), 70, 0, 8); fly_in()


def pine(nm, x, y, z, h, m):
    for i in range(4):
        cone('%s%d' % (nm, i), h * (0.27 - i * 0.055), h * 0.4, (x, y, z + h * (0.28 + i * 0.2)), m, (0, 0, D(i * 25)), None, 0, 9, False)
    cyl(nm + 't', h * 0.03, h * 0.3, (x, y, z + h * 0.06), m, (0, 0, 0), 0)


def mist(n, y, z, c='#9FB6E8', a_=0.10, seed=2):
    rn = random.Random(seed)
    for i in range(n):
        r_ = rn.uniform(1.6, 3.2); bpy.ops.mesh.primitive_circle_add(vertices=32, radius=1, fill_type='TRIFAN', rotation=(PI / 2, 0, 0)); o = bpy.context.object; o.name = 'ms%d' % i; o.data.materials.append(bpy.data.materials.get('mist%d' % seed) or glow_mat('mist%d' % seed, c, a_)); no_light(o); x = rn.uniform(-7, 7); zz = z + rn.uniform(-0.3, 0.5); yy = y + rn.uniform(-1.5, 1.5); o.scale = (r_ * 1.6, r_ * 0.45, 1); key(o, 0, location=(x, yy, zz)); key(o, 89, location=(x + rn.uniform(0.8, 2), yy, zz)); ease_all(o, 'LINEAR')


def wolf_pts():
    return [(-1.5, -1.9), (-1.35, -0.9), (-1.15, -0.2), (-0.75, 0.45), (-0.45, 0.95), (-0.5, 1.25), (-0.78, 1.42), (-0.62, 1.52), (-0.3, 1.6), (0.3, 2.35), (0.62, 2.62), (0.7, 2.5), (0.5, 2.2), (0.62, 2.22), (0.86, 2.36), (0.84, 2.2), (0.5, 1.72), (0.42, 1.3), (0.52, 0.8), (0.62, 0.2), (0.6, -0.5), (0.72, -1.2), (0.95, -1.75), (0.95, -1.9), (0.45, -1.9), (0.3, -1.2), (0.05, -0.75), (-0.1, -1.2), (-0.05, -1.75), (0.1, -1.9)]


def t_werewolf():
    """Moonlight breaks over the pines; a wolf howls on the rock and the name stands in the mist, cut from stone."""
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#16244A'); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35; tr, rk = mat('tr', '#0B1430', 0.9), stone_mat('rk', '#2A3350', '#465277', 1.6, 0.6); rn = random.Random(4)
    moon = stone_mat('mn', '#C9BE9A', '#FFF6DC', 1.1, 0.1); nt = moon.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Emission Strength'].default_value = 0.95; rp = next(n for n in nt.nodes if n.type == 'VALTORGB'); nt.links.new(rp.outputs[0], b.inputs['Emission Color'])
    mo = ball('moon', 3.1, (0.9, 14, 0.2), moon); no_light(mo); key(mo, 0, location=(0.9, 14, -2.2)); key(mo, 60, location=(0.9, 14, 2.7)); key(mo, 89, location=(0.9, 14, 2.9)); ease_all(mo)
    for i, (r_, st_) in enumerate(((7.5, 0.35),)):
        h = flash('halo', (0.9, 15, 2.8), '#6F8FE0', r_, 12, 400, st_)
    for i in range(34):
        y = rn.uniform(5, 11); x = rn.uniform(-11, 11)
        if abs(x - 0.9) < 2.6 and y < 12:
            x += 4.5 if x > 0.9 else -4.5
        pine('p%d' % i, x, y, -3.4, rn.uniform(3.6, 6.2), tr)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 6, -3.2)); bpy.context.object.data.materials.append(stone_mat('gr', '#131C3A', '#1E2B52', 0.8, 0.6))
    for i, (x, z, r_) in enumerate(((0.9, -2.4, 2.1), (-0.7, -2.9, 1.5), (2.6, -2.8, 1.7))):
        o = rock('rk%d' % i, r_, rk, None, i + 3, 0.22); o.location = (x, 2.8, z)
    w = slab('wolf', [(x * 0.82, z * 0.82) for x, z in wolf_pts()], 0.5, mat('wf', '#0A1024', 0.8, 0.6), None, (0.85, 2.6, 0.95), 0.12); w.rotation_mode = 'XYZ'; key(w, 40, rotation_euler=(0, D(8), 0)); key(w, 54, rotation_euler=(0, D(-5), 0)); key(w, 89, rotation_euler=(0, D(-6), 0)); ease_all(w)
    st = stone_mat('st', '#7C87A6', '#C4CCE0', 2.6, 0.5); o = word('nm', 'WEREWOLF', 1, (0, -1.6, -1.95), st, 0.3); o.data.space_character = 1.06; fit(o, 8.9)
    for i, (x, z) in enumerate(((-4.4, -0.35), (-3.3, 0.1), (4.5, -0.2), (3.9, 0.45))):   # eyes between the trees
        for q in (-1, 1):
            e = ball('ey%d%d' % (i, q), 0.065, (x + q * 0.13, 4.4, z), flat_mat('eym%d%d' % (i, q), '#FFC93D', 2.2)); e.scale = (1.2, 1, 0.75); f = 34 + i * 7; key(e, f, scale=(0.001,) * 3); key(e, f + 3, scale=(1.2, 1, 0.75)); key(e, f + 18, scale=(1.2, 1, 0.75)); key(e, f + 20, scale=(1.2, 1, 0.05)); key(e, f + 22, scale=(1.2, 1, 0.75)); ease_all(e)
    mist(9, 1.2, -2.6, '#7F9BE0', 0.16, 2); mist(6, -2.6, -3.0, '#9FB6E8', 0.12, 3)
    snap_on(spot('ml', (3.5, 5, 7.5), (0.2, -1.4, -1.6), 1, '#B9CCFF', 70, 0.8), 4200, 200, 22); snap_on(spot('fr', (-5, -8, 4), (0, -1.6, -1.9), 1, '#D5E0FF', 50, 0.8), 5200, 120, 30); snap_on(spot('wr', (-3, 5, 6), (0.8, 2.6, 1.2), 1, '#DCE6FF', 40, 0.6), 1500, 100, 26); fly_in()


def t_imposter():
    """A wrecking ball comes out of the dark and straight through the wall with the name on it."""
    hall('#1C2030', '#2A3044', 0.14, False); B = [stone_mat('brk%d' % i, c, '#A0523C', 2.5, 0.4) for i, c in enumerate(('#6E2F23', '#7E3A2B', '#5C261D'))]; hit = Vector((3.35, 1.0, 1.15)); rn = random.Random(9); cr = stone_mat('cr', '#D8D0BE', '#F6F0E2', 4, 0.25); pn = stone_mat('pn', '#E5A51C', '#FFC93D', 4, 0.25)
    for i in range(17):
        for j in range(17):
            x, z = (j - 8 + (i % 2) * 0.5) * 1.02, -3.1 + i * 0.42; o = rbox('bk%d_%d' % (i, j), (0.97, 0.5, 0.37), (0, 0, 0), B[(i * 7 + j * 5) % 3], 0.03, sub=False); o.location = (x, 1.0, z); d = math.hypot(x - hit.x, (z - hit.z))
            if d < 1.75:
                fly(o, 36 + int(d * 1.5), Vector((x, 0.9, z)), Vector(((x - hit.x) * 1.5 + rn.uniform(-0.7, 0.7), rn.uniform(-6.5, -2.5), (z - hit.z) * 1.6 + rn.uniform(0.5, 2.6))), 60, 6.5, 0, 2, i * 20 + j, 2); o.scale = (1, 1, 1); key(o, 0, location=Vector((x, 1.0, z)), rotation_euler=(0, 0, 0), scale=(1, 1, 1)); key(o, 35, location=Vector((x, 1.0, z)), rotation_euler=(0, 0, 0), scale=(1, 1, 1))
            elif d < 2.2:
                o.rotation_mode = 'XYZ'; key(o, 35, rotation_euler=(0, 0, 0)); key(o, 39, rotation_euler=(D(rn.uniform(-8, 8)), D(rn.uniform(-9, 9)), D(rn.uniform(-8, 8)))); ease_all(o)
    for t, z, m, w in (('CATEGORY', 1.05, cr, 6.0), ('CRASHER', -1.35, pn, 8.6)):
        o = word(t, t, 1, ((-2.0 if t == 'CATEGORY' else -0.3), 0.72, z), m, 0.04); o.data.space_character = 1.04; fit(o, w)
    ir = stone_mat('ir', '#22252D', '#3B3F4A', 5, 0.2); ir.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.7; ir.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.38
    pv = link('pv', None); pv.location = (hit.x, 0.1, 11); pv.rotation_mode = 'XYZ'; L = 11 - hit.z; ball('wb', 1.32, (0, 0, -L), ir, pv); cyl('wc', 0.36, 0.5, (0, 0, -L + 1.45), ir, (0, 0, 0), 0.06, pv)
    for i in range(26):
        torus('cn%d' % i, 0.17, 0.05, (0, 0, -L + 1.85 + i * 0.27), ir, (PI / 2, 0, 0) if i % 2 else (PI / 2, 0, PI / 2), pv)
    for f, v in ((0, 75), (36, 3), (46, -14), (62, 4), (76, -3), (89, 0)):
        key(pv, f, rotation_euler=(D(v), 0, 0))
    ease_all(pv); ds = mat('du', '#CBB5A0', 1.0, 0, 0.12)
    for i in range(30):
        o = ball('pf%d' % i, rn.uniform(0.2, 0.5), (0, 0, 0), ds); no_light(o); v = Vector((rn.uniform(-2.4, 2.4), rn.uniform(-2.5, -0.5), rn.uniform(-1.8, 1.8))); key(o, 35, scale=(0.001,) * 3, location=hit); key(o, 42, scale=(1, 1, 1), location=hit + v * 0.7); key(o, 74, scale=(0.001,) * 3, location=hit + v * 1.3 + Vector((0, 0, 0.6))); ease_all(o)
    snap_on(spot('key', (-5, -9, 6.5), (-0.8, 0.8, 0), 1, '#FFE3B4', 60, 0.8), 5200, 300, 14); snap_on(spot('kb', (5.5, -7, 5.5), (hit.x, 0, hit.z), 1, '#FFF0D6', 36, 0.6), 2600, 0, 30); b = spot('bk', (hit.x + 1, 7.5, 4), hit, 4200, '#6FA0FF', 60, 0.8); fly_in()


def t_mystery():
    """A museum at night: the great diamond on its stand, red beams crossing in front of it, and a shadow going by."""
    st2 = hall('#1B2347', '#28325E', 0.2); st = stone_mat('st', '#5F6788', '#A3ABC6'); carved('THE MOON DIAMOND', 0.82, 9.1, 1.6, -2.25, st, st2); br = metal('br', '#D0A040', 0.25)
    cyl('vb', 0.95, 0.5, (0, -0.1, -1.2), mat('vel', '#221247', 0.9, 0.8), (0, 0, 0), 0.1); torus('vr', 0.95, 0.06, (0, -0.1, -1.0), br, (0, 0, 0))
    for i in range(4):
        t = i * PI / 2 + PI / 4; c = cyl('cl%d' % i, 0.045, 0.9, (0.36 * math.cos(t), -0.1 + 0.36 * math.sin(t), -0.6), br, (D(-24) * math.sin(t), D(24) * math.cos(t), 0), 0.01)
    m = shine('dia', '#DDEBFF', 0.03, 0.3, 0.35); lit(m, [(0, 0.02), (30, 0.02), (46, 0.5), (89, 0.35)]); g = gem('gm', 1.42, m, None, 12); g.location = (0, -0.1, 0.95); g.rotation_mode = 'XYZ'; key(g, 0, rotation_euler=(D(9), 0, 0)); key(g, 89, rotation_euler=(D(9), 0, D(130))); ease_all(g, 'LINEAR')
    for q in (-1, 1):   # glass case edges
        for r_ in (-1, 1):
            rbox('ce%d%d' % (q, r_), (0.06, 0.06, 3.9), (q * 2.0, -0.1 + r_ * 1.0, 0.5), br, 0.01, sub=False)
        rbox('ct%d' % q, (0.06, 2.0, 0.06), (q * 2.0, -0.1, 2.45), br, 0.01, sub=False); rbox('cu%d' % q, (4.06, 0.06, 0.06), (0, -0.1 + q * 1.0, 2.45), br, 0.01, sub=False)
    for i, (x0, z0, x1, z1, y) in enumerate(((-7, 2.9, 7, -0.6, -1.7), (-7, -0.4, 7, 2.2, -1.9), (-7, 1.2, 7, 0.4, -2.1), (7, 3.4, -7, 0.2, 1.6))):
        rd = flat_mat('lz%d' % i, '#FF2B3D', 1.6); lit(rd, [(0, 0), (38 + i * 4, 0), (39 + i * 4, 2.4), (44 + i * 4, 1.5)]); a0, a1 = Vector((x0, y, z0)), Vector((x1, y, z1)); L = (a1 - a0).length; o = cyl('lzb%d' % i, 0.016, L, (a0 + a1) / 2, rd, (0, math.atan2(x1 - x0, z1 - z0), 0), 0); no_light(o); key(o, 38 + i * 4, scale=(0.001,) * 3); key(o, 39 + i * 4, scale=(1, 1, 1)); ease_all(o, 'CONSTANT')
    th = link('th', None); tm = mat('thm', '#0A0C1C', 0.9); cyl('thb', 0.55, 2.6, (0, 0, 0), tm, (0, 0, 0), 0.3, th); ball('thh', 0.42, (0, 0, 1.85), tm, th); cyl('tht', 0.62, 0.08, (0, 0, 2.1), tm, (0, 0, 0), 0.02, th); cyl('tht2', 0.38, 0.4, (0, 0, 2.3), tm, (0, 0, 0), 0.1, th); key(th, 8, location=(-9, 4.4, -0.6)); key(th, 54, location=(-3.6, 4.4, -0.6)); key(th, 62, location=(-3.45, 4.4, -0.6)); ease_all(th)
    for q in (-1, 1):
        e = ball('the%d' % q, 0.06, (q * 0.14, -0.38, 1.88), flat_mat('them%d' % q, '#FFF4D0', 1.4), th); key(e, 58, scale=(0.001,) * 3); key(e, 61, scale=(1.2, 1, 0.8)); key(e, 74, scale=(1.2, 1, 0.8)); key(e, 76, scale=(1.2, 1, 0.05)); key(e, 78, scale=(1.2, 1, 0.8)); ease_all(e)
    snap_on(spot('key', (0.6, -3.2, 8.6), (0, -0.1, 0.4), 1, '#EAF2FF', 26), 3600); snap_on(spot('fr', (-4, -8, 5), (0, -0.2, 0), 1, '#BFD0FF', 44, 0.7), 1500, 60); snap_on(spot('rim', (3.4, 4, 6), (0, 0, 0.8), 1, '#7FA8FF', 60), 1900, 260); snap_on(spot('wall', (-3, 2, 9.5), (-2.6, 9, 1.2), 1, '#4F74FF', 80, 1.0), 2600, 300); snap_on(spot('nam', (0, -9, -0.4), (0, -1.5, -2.2), 1, '#FFE0A0', 50, 0.8), 1000, 0, 57); fly_in()


def cookie(nm, r, parent, m, ch, seed=1):
    rn = random.Random(seed); o = cyl(nm, r, r * 0.34, (0, 0, 0), m, (D(90), 0, 0), r * 0.12, parent)
    for i in range(9):
        t, d = rn.uniform(0, 6.28), r * math.sqrt(rn.uniform(0, 0.62)); rock('%sc%d' % (nm, i), r * rn.uniform(0.11, 0.17), ch, parent, i).location = (d * math.cos(t), -r * 0.17, d * math.sin(t))


def t_cookiejar():
    """Midnight in the kitchen: a torch beam creeps along the shelf and stops on the jar, its lid off, one cookie short."""
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#1B2444'); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.16; wd, tl = wood_mat('wd', '#4A2814', '#84502C', 0.9, 0.45), [stone_mat('tl%d' % i, c, '#4C6E86', 1.2, 0.05) for i, c in enumerate(('#2F4E66', '#375870'))]
    for m in tl:
        m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.25
    for i in range(9):
        for j in range(15):
            rbox('ti%d_%d' % (i, j), (1.16, 0.2, 1.16), ((j - 7) * 1.22, 3.0, -3.2 + i * 1.22), tl[(i + j) % 2], 0.04, sub=False)
    rbox('shf', (14, 3.4, 1.7), (0, 0.2, -2.2), wd, 0.08, sub=False); o = word('nm', 'THE COOKIE JAR', 1, (0, -1.54, -2.2), metal('nmm', '#F2BC4E', 0.3, 0.1), 0.06); o.data.space_character = 1.04; fit(o, 9.0)
    ck, ch = stone_mat('ck', '#A5642C', '#D39A55', 5, 0.5), mat('ch', '#2B130A', 0.45); rn = random.Random(6); gl = mat('gls', '#DCEBFF', 0.03, 0, 0.16); j_ = link('jar', None); j_.location = (-0.3, 0.2, 0.2); c = cyl('jg', 1.5, 3.0, (0, 0, 0), gl, (0, 0, 0), 0.35, j_); no_light(c); torus('jr', 1.22, 0.1, (0, 0, 1.52), shine('jrm', '#CFE0F2', 0.08, 0.2), (0, 0, 0), j_); torus('jb', 1.35, 0.08, (0, 0, -1.48), bpy.data.materials['jrm'], (0, 0, 0), j_)
    lb = rbox('lab', (1.5, 0.06, 0.8), (0, -1.53, 0.0), stone_mat('lbm', '#E3D6B8', '#F5EDD8', 2, 0.05), 0.03, j_, sub=False); w = word('lbw', 'KEEP OUT', 0.36, (0, -1.57, 0.0), mat('lbi', '#7A1A16', 0.8), 0.003, 'special-elite-latin-400-normal'); w.data.bevel_depth = 0; w.parent = j_
    for i in range(34):
        g = link('ck%d' % i, None); g.parent = j_; t, d = i * 2.4, 0.95 * math.sqrt((i % 7) / 7); g.location = (d * math.cos(t), d * math.sin(t), -1.25 + (i // 7) * 0.5 + rn.uniform(-0.08, 0.08)); g.rotation_euler = (rn.uniform(-0.6, 0.6), rn.uniform(0, 3), rn.uniform(-0.9, 0.9)); cookie('co%d' % i, 0.52, g, ck, ch, i)
    ld = link('lid', None); ld.location = (2.6, -0.2, -0.75); ld.rotation_euler = (0, D(64), D(-14)); cyl('ll', 1.3, 0.22, (0, 0, 0), metal('llm', '#B7BCC8', 0.25), (0, 0, 0), 0.07, ld); ball('lk', 0.24, (0, 0, 0.3), bpy.data.materials['llm'], ld)
    b = link('bit', None); b.location = (-3.3, -0.7, -1.2); b.rotation_euler = (D(-74), 0, D(20)); cookie('cb', 0.85, b, ck, ch, 40); [ball('bt%d' % k, 0.34, (0.72 + 0.14 * abs(k), 0, k * 0.36), wd, b) for k in ()]
    for i in range(34):
        r_ = rock('cm%d' % i, rn.uniform(0.03, 0.09), ck, None, i); r_.location = (rn.uniform(-3.4, 1.4), rn.uniform(-1.2, -0.4), -1.31)
    s = spot('torch', (-4.5, -9, 3.2), (0, 0, 0), 5200, '#FFF0CC', 27, 0.25); t = bpy.data.objects['torcht']; key(t, 0, location=(-7, 1.5, 2.6)); key(t, 16, location=(-5, 1.5, 1.2)); key(t, 28, location=(3.4, 1.5, 1.6)); key(t, 40, location=(-3.3, 0, -0.9)); key(t, 50, location=(-0.1, 0.1, 0.2)); key(t, 89, location=(0, 0.1, 0.1)); ease_all(t)
    spot('moon', (6.5, -3, 7.5), (0, 0.5, -0.5), 1100, '#7FA0FF', 70, 1.0); snap_on(spot('nam', (0, -9, -0.4), (0, -1.5, -2.2), 1, '#FFDFA0', 62, 0.9), 3200, 60, 56); fly_in()


def t_haunted():
    """Lightning shows the old house for a second; then its windows come on, one after another, behind the iron name."""
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#162A35'); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.3; h1, rf, dk = wood_mat('h1', '#222A38', '#3B4658', 0.8, 0.8), stone_mat('rf', '#12151F', '#222736', 3, 0.6), mat('dk', '#0A0B12', 0.7); rn = random.Random(8)
    g = link('hs', None); g.location = (0, 6, -0.6); g.rotation_euler = (0, D(-1.5), 0)
    def roof(n, w, d, h, x, y, z):
        o = cone(n, w * 0.78, h, (x, y, z + h / 2), rf, (0, 0, PI / 4), g, 0, 4, False)
    rbox('m1', (5.0, 2.6, 3.4), (0, 0, 0.3), h1, 0.02, g, sub=False); roof('r1', 5.0, 2.6, 2.1, 0, 0, 2.0); rbox('m2', (1.7, 1.8, 5.4), (2.5, -0.7, 1.2), h1, 0.02, g, sub=False); roof('r2', 1.9, 1.9, 2.5, 2.5, -0.7, 3.9); rbox('m3', (1.9, 1.6, 2.4), (-3.0, -0.4, -0.2), h1, 0.02, g, sub=False); roof('r3', 2.1, 1.8, 1.7, -3.0, -0.4, 1.0); rbox('chm', (0.5, 0.5, 1.8), (-1.1, 0.2, 3.2), rf, 0.02, g, sub=False)
    W = [(-1.4, 0.95, -1.32), (0, 0.95, -1.32), (1.15, 0.95, -1.32), (-1.4, -0.45, -1.32), (2.5, 2.6, -1.62), (2.5, 1.0, -1.62), (-3.0, 0.1, -1.22)]
    for i, (x, z, y) in enumerate(W):
        m = flat_mat('wn%d' % i, ('#FFB63C', '#8CFF9E')[i == 4], 1); f = 34 + i * 5; lit(m, [(0, 0.02), (f, 0.02), (f + 1, 1.8), (f + 3, 0.3), (f + 6, 1.5)]); rbox('wp%d' % i, (0.56, 0.06, 0.92), (x, y, z), m, 0.01, g, sub=False); rbox('wa%d' % i, (0.06, 0.1, 0.92), (x, y - 0.02, z), dk, 0.01, g, sub=False); rbox('wb%d' % i, (0.56, 0.1, 0.06), (x, y - 0.02, z), dk, 0.01, g, sub=False); rbox('wc%d' % i, (0.72, 0.16, 0.1), (x, y - 0.02, z - 0.5), dk, 0.01, g, sub=False)
    rbox('dr', (0.8, 0.1, 1.4), (0.5, -1.32, -0.7), dk, 0.02, g, sub=False)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 6, -3.0)); bpy.context.object.data.materials.append(stone_mat('gr', '#10191C', '#1C2B2E', 0.8, 0.7))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1, location=(0, 7, -4.4)); bpy.context.object.scale = (9, 5, 2.6); bpy.context.object.data.materials.append(bpy.data.materials['gr'])
    for k, (x, y, s_) in enumerate(((-5.3, 4.2, 1), (5.6, 4.5, -1))):   # bare trees
        def limb(p, v, r_, n, i=[0]):
            e = p + v; i[0] += 1; o = cyl('lb%d_%d' % (k, i[0]), r_, v.length, (p + e) / 2, dk, v.to_track_quat('Z', 'Y').to_euler(), 0, None, 8)
            if n:
                for q in (-1, 1):
                    t = D(q * rn.uniform(18, 42)); limb(e, Vector((v.x * math.cos(t) + v.z * math.sin(t), v.y * 0.6, -v.x * math.sin(t) + v.z * math.cos(t))) * rn.uniform(0.66, 0.82), r_ * 0.62, n - 1)
        limb(Vector((x, y, -3)), Vector((s_ * 0.25, 0, 2.2)), 0.17, 5)
    ir = metal('ir', '#59606E', 0.4)   # the gate
    for i in range(27):
        x = (i - 13) * 0.46; zt = -1.0; cyl('gb%d' % i, 0.035, 2.2, (x, -1.0, zt - 1.1), ir, (0, 0, 0), 0.01, None, 10); cone('gc%d' % i, 0.085, 0.26, (x, -1.0, zt + 0.1), ir, (0, 0, 0), None, 0, 8)
    for z in (-1.22, -2.85):
        rbox('gr%d' % int(z * 10), (12.4, 0.1, 0.09), (0, -1.0, z), ir, 0.02, sub=False)
    o = word('nm', 'HAUNTED QUIZ', 1, (0, -1.3, -2.0), shine('nmm', '#E9F2DC', 0.35, 0.3, 0.22), 0.1); o.data.space_character = 1.05; fit(o, 9.6); e = word('nme', 'HAUNTED QUIZ', 1, (0, -1.16, -2.0), dk, 0.12); e.data.space_character = 1.05; e.data.offset = 0.03; e.scale = o.scale
    mist(9, 2.4, -2.3, '#7FE0B0', 0.13, 4); mist(5, -2.8, -3.1, '#8FD8C0', 0.10, 5)
    sk = flash('sky', (1, 13, 3), '#4E8F8A', 9, 6, 400, 0.45)
    s = bpy.data.lights.new('bolt', 'SUN'); s.color = srgb('#CFE4FF')[:3]; so = link('bolt', s); so.rotation_euler = (D(48), 0, D(-28)); [(setattr(s, 'energy', v), s.keyframe_insert('energy', frame=f)) for f, v in ((0, 0.15), (13, 0.15), (14, 5), (16, 0.4), (19, 4), (27, 0.25), (69, 0.25), (70, 2.6), (72, 0.3), (74, 1.8), (82, 0.35))]
    snap_on(spot('hl', (-5, -4, 6), (0, 5, 0.6), 1, '#8FB9D8', 60, 0.9), 2600, 300, 24); snap_on(spot('nam', (0, -9, 0.6), (0, -1.3, -2.0), 1, '#FFEFC4', 56, 0.8), 1900, 60, 56); fly_in()


def t_gold():
    """Deep in a mine: a lantern swings, the pick strikes, and the name shows in the rock as solid gold."""
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.05; rk, wd, gd = stone_mat('rk', '#2E2622', '#5C4C42', 0.9, 1.0), wood_mat('wd', '#3B2412', '#75502C', 1.2, 0.75), stone_mat('gd', '#D08A14', '#FFC93A', 6, 0.25); p = gd.node_tree.nodes['Principled BSDF']; p.inputs['Metallic'].default_value, p.inputs['Roughness'].default_value = 0.85, 0.28; rn = random.Random(12)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=160, y_subdivisions=100, size=1, location=(0, 1.4, 0), rotation=(PI / 2, 0, 0)); w = bpy.context.object; w.scale = (17, 10, 1); w.data.materials.append(rk); from mathutils import noise
    for v in w.data.vertices:
        c = Vector((v.co.x * 17, v.co.y * 10, 0)); v.co.z = 0.55 * noise.noise(c * 0.5) + 0.35 * abs(noise.noise(c * 1.3 + Vector((5, 0, 0)))) + 0.12 * noise.noise(c * 3.5); edge = max(0, abs(c.x) - 5.2) * 0.9 + max(0, abs(c.y) - 3.1) * 0.7; v.co.z += edge
    bpy.ops.object.shade_flat()
    for q in (-1, 1):
        rbox('tp%d' % q, (0.75, 0.75, 7.4), (q * 5.15, -0.4, -0.2), wd, 0.06, sub=False)
    rbox('tb', (12.2, 0.8, 0.75), (0, -0.4, 2.95), wd, 0.06, sub=False)
    for nm, t, z, wdt in (('a', 'NUGGET', 1.05, 7.0), ('b', 'HUNT', -0.95, 5.4)):
        o = word(nm, t, 1, (0.35 if nm == 'a' else -0.3, 0.5, z), gd, 0.3); o.data.space_character = 1.04; fit(o, wdt); key(o, 40, location=(o.location.x, 2.3, z)); key(o, 50 if nm == 'a' else 56, location=(o.location.x, 0.55, z)); ease_all(o)
    for i in range(46):   # nuggets on the floor
        r_ = rn.uniform(0.08, 0.3); o = rock('ng%d' % i, r_, gd if i % 3 else rk, None, i, 0.25); o.location = (rn.uniform(-4.6, 4.6), rn.uniform(-1.6, 0.2), -2.75 + r_ * 0.6)
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, -4, -2.85)); bpy.context.object.data.materials.append(rk)
    pk = link('pk', None); pk.location = (3.7, -0.7, -1.55); pk.rotation_mode = 'XYZ'; st = metal('stl', '#8C93A0', 0.35); cyl('ph', 0.1, 3.0, (0, 0, 0), wd, (0, 0, 0), 0.03, pk); slab('pb', [(-1.25, -0.42), (-0.6, 0.0), (0, 0.14), (0.6, 0.0), (1.25, -0.42), (0.62, 0.22), (0, 0.4), (-0.62, 0.22)], 0.22, st, pk, (0, 0, 1.3), 0.04); key(pk, 0, location=(3.2, -1.0, 0.6), rotation_euler=(0, D(40), 0)); key(pk, 26, location=(3.2, -1.0, 0.8), rotation_euler=(0, D(55), 0)); key(pk, 33, location=(2.2, -0.6, 0.6), rotation_euler=(0, D(-25), 0)); key(pk, 42, location=(2.4, -0.7, 0.4), rotation_euler=(0, D(-5), 0)); key(pk, 56, location=(3.75, -0.75, -1.4), rotation_euler=(0, D(17), 0)); ease_all(pk)
    for i in range(40):
        o = rock('cp%d' % i, rn.uniform(0.04, 0.13), rk if i % 3 else gd, None, i + 60); fly(o, 33 + i % 9, Vector((rn.uniform(-3, 3), 0.2, rn.uniform(-1, 1.6))), Vector((rn.uniform(-2, 2), rn.uniform(-4, -1), rn.uniform(0, 2.6))), 40, 6, 0, 1, i, 2)
    ln = link('ln', None); ln.location = (-4.25, -1.3, 2.75); ln.rotation_mode = 'XYZ'; br = metal('br', '#8A5E2A', 0.4); cyl('l1', 0.03, 0.8, (0, 0, -0.4), br, (0, 0, 0), 0, ln); torus('l2', 0.3, 0.035, (0, 0, -0.98), br, (PI / 2, 0, 0), ln); cyl('l3', 0.34, 0.16, (0, 0, -1.2), br, (0, 0, 0), 0.05, ln); cyl('l4', 0.38, 0.22, (0, 0, -2.0), br, (0, 0, 0), 0.05, ln); fl = ball('l5', 0.17, (0, 0, -1.65), flat_mat('flm', '#FFD27A', 6), ln); fl.scale = (0.8, 0.8, 1.5)
    gl = cyl('l6', 0.3, 0.7, (0, 0, -1.6), mat('gls', '#FFE7B8', 0.03, 0, 0.14), (0, 0, 0), 0.05, ln); no_light(gl)
    l = bpy.data.lights.new('ll', 'POINT'); l.color, l.shadow_soft_size = srgb('#FFB862')[:3], 0.2; lo = link('ll', l); lo.parent = ln; lo.location = (0, -0.45, -1.65)
    for f in range(0, 90, 3):
        l.energy = rn.uniform(330, 430) * min(1, 0.25 + f / 40); l.keyframe_insert('energy', frame=f); key(ln, f, rotation_euler=(0, D(9 * math.cos(f * 0.16) * (1 - f / 130)), 0))
    ease_all(ln); snap_on(spot('key', (-3.5, -8, 5), (0, 0.4, 0.1), 1, '#FFDCA0', 54, 0.8), 2600, 0, 48); snap_on(lamp('gs', (3.5, -5, 3.5), (60, 0, 35), 2.5, '#FFF0CC', 1), 160, 0, 48); fly_in()


def t_control():
    """A steel control desk wakes up: needles jump, switches light, and the name comes on button by button."""
    hall('#1A2029', '#262E3A', 0.12, False); sl, dk, br = stone_mat('sl', '#39424D', '#515C69', 5, 0.1), mat('dk', '#0D1014', 0.6), metal('br', '#9AA2AE', 0.35); sl.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.55; sl.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.45
    rbox('pan', (13, 0.6, 8), (0, 0.6, 0), sl, 0.05, sub=False); rn = random.Random(5)
    for x in (-5.55, 5.55):
        for z in (-2.9, -1, 1, 2.9):
            cyl('sc%d%d' % (x * 10, z * 10), 0.1, 0.08, (x, 0.27, z), br, (D(90), 0, 0), 0.02)
    def btn(nm, ch, x, z, w, c, f):
        rbox(nm + 'h', (w + 0.16, 0.3, w + 0.16), (x, 0.25, z), dk, 0.06, sub=False); m = shine(nm + 'm', c, 0.35, 0, 1); lit(m, [(0, 0.02), (f, 0.02), (f + 1, 1.5), (f + 3, 0.2), (f + 6, 0.75)]); g = link(nm + 'g', None); rbox(nm + 'b', (w, 0.36, w), (0, 0, 0), m, 0.1, g, sub=False); t = word(nm + 't', ch, w * 0.86, (0, -0.19, 0), dk, 0.01); t.data.bevel_depth = 0; t.parent = g; key(g, f - 3, location=(x, 0.08, z)); key(g, f, location=(x, 0.2, z)); key(g, f + 4, location=(x, 0.06, z)); ease_all(g)
    for i, ch in enumerate('CONTROL'):
        btn('c%d' % i, ch, (i - 3) * 1.3, 1.0, 1.1, '#FFB52E', 30 + i * 4)
    for i, ch in enumerate('ROOM'):
        btn('r%d' % i, ch, (i - 1.5) * 1.3, -0.5, 1.1, '#FF5A3C', 58 + i * 3)
    for k, x in enumerate((-4.35, 4.35)):   # gauges
        z = -0.75; cyl('ga%d' % k, 0.98, 0.3, (x, 0.2, z), br, (D(90), 0, 0), 0.06); cyl('gb%d' % k, 0.84, 0.32, (x, 0.18, z), shine('gf%d' % k, '#F1E7CE', 0.5, 0, 0.12), (D(90), 0, 0), 0.02)
        for i in range(11):
            e = link('gt%d%d' % (k, i), None); e.location = (x, 0.01, z); e.rotation_euler = (0, D(-120 + i * 24), 0); rbox('gm%d%d' % (k, i), (0.04, 0.02, 0.2), (0, 0, 0.66), dk if i < 8 else bpy.data.materials.get('rdz') or mat('rdz', '#D1261C', 0.5), 0.004, e, sub=False)
        n = link('nd%d' % k, None); n.location = (x, -0.02, z); n.rotation_mode = 'XYZ'; rbox('nb%d' % k, (0.05, 0.03, 0.78), (0, 0, 0.24), mat('ndm%d' % k, '#C3211A', 0.4), 0.01, n, sub=False); cyl('nc%d' % k, 0.1, 0.06, (0, -0.02, 0), dk, (D(90), 0, 0), 0.01, n); q = [(0, -120), (12, -120), (22, 60 - k * 30), (30, 10), (44, 88 - k * 40), (56, 50), (70, 104 - k * 60), (80, 92 - k * 60), (89, 98 - k * 60)]; [key(n, f, rotation_euler=(0, D(v), 0)) for f, v in q]; ease_all(n)
    for i in range(12):   # switches along the bottom, lamps along the top
        x = (i - 5.5) * 0.9; rbox('sp%d' % i, (0.5, 0.1, 0.72), (x, 0.28, -2.4), dk, 0.04, sub=False); e = link('sw%d' % i, None); e.location = (x, 0.22, -2.4); e.rotation_mode = 'XYZ'; cyl('sl%d' % i, 0.075, 0.5, (0, 0, 0.25), br, (0, 0, 0), 0.03, e); ball('sk%d' % i, 0.11, (0, 0, 0.5), br, e); f = 12 + (i * 7) % 12 * 3; key(e, f, rotation_euler=(D(125), 0, 0)); key(e, f + 3, rotation_euler=(D(50), 0, 0)); ease_all(e)
        m = shine('lm%d' % i, ('#39E58C', '#39E58C', '#FFB52E', '#FF4A3C')[i % 4], 0.3, 0, 1); lit(m, [(0, 0.02), (f + 2, 0.02), (f + 3, 2.2)] + [(q, 2.2 if (q // 8 + i) % 3 else 0.2) for q in range(56, 90, 8)]); ball('lb%d' % i, 0.15, (x, 0.2, 2.35), m); torus('lr%d' % i, 0.19, 0.04, (x, 0.28, 2.35), br, (PI / 2, 0, 0))
    snap_on(spot('key', (-4.5, -8, 7), (0, 0.2, 0.2), 1, '#DCE8FF', 60, 0.8), 2600, 120, 10); snap_on(lamp('wm', (4, -5, -1), (95, 0, 35), 2.5, '#FFB870', 1), 130, 0, 46); snap_on(lamp('gr', (-4, -4, -2), (105, 0, -40), 2, '#5FFFC0', 1), 50, 0, 20); fly_in()


# ---- batch 3 --------------------------------------------------------------------------------------------------------

def glaze(m, rough=0.2, metal_=None):
    p = m.node_tree.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = rough
    if metal_ is not None:
        p.inputs['Metallic'].default_value = metal_
    return m


def t_funny():
    """A cinema sign on a wet night: FILL IN THE is up, the last line is empty, then red letters drop on to the rails."""
    hall('#1B1730', '#292344', 0.12, False); dk, gd = mat('dk', '#0C0B12', 0.6), metal('gd', '#B98632', 0.35); pnl = shine('pnl', '#FFF0CF', 0.6, 0, 1); lit(pnl, [(0, 0.03), (14, 0.03), (15, 0.9), (17, 0.1), (21, 0.1), (22, 0.85), (25, 0.5), (27, 0.78)])
    rbox('box', (10.6, 1.0, 5.2), (0, 0.7, 0.1), mat('bx', '#7A1226', 0.35), 0.12, sub=False); rbox('pn', (9.7, 0.2, 4.3), (0, 0.2, 0.1), pnl, 0.04, sub=False)
    for i in range(3):
        rbox('rl%d' % i, (9.7, 0.14, 0.06), (0, 0.06, (0.72, -1.7, 2.05)[i] ), dk, 0.01, sub=False)
    bu = [flat_mat('bu%d' % i, '#FFD98A', 1) for i in range(3)]
    for i, m in enumerate(bu):
        lit(m, [(0, 0.04), (18 + i * 2, 0.04)] + [(20 + i * 2 + j * 5, 3.2 if (j + i) % 3 else 0.7) for j in range(15)])
    P = [(x * 0.44, z) for x in range(-11, 12) for z in (2.5, -2.3)] + [(x, -2.3 + z * 0.48) for z in range(1, 10) for x in (-5.06, 5.06)]
    for i, (x, z) in enumerate(P):
        ball('bb%d' % i, 0.085, (x, 0.12, z), bu[(i // 2) % 3])
    o = word('l1', 'FILL IN THE', 1, (0, 0.0, 1.35), dk, 0.03); o.data.space_character = 1.12; fit(o, 7.4); rd = shine('rd', '#E0142C', 0.25, 0, 0.45); Xs = (-3.35, -1.7, 0.02, 1.75, 3.35)
    for i, ch in enumerate('FUNNY'):
        g = link('f%d' % i, None); g.rotation_mode = 'XYZ'; c = word('fc%d' % i, ch, 2.5, (0, 0, 0), rd, 0.09); c.parent = g; t = (-5, 4, -3, 7, -9)[i]; z = (-0.55, -0.5, -0.56, -0.45, -0.62)[i]; f = 34 + i * 6
        key(g, f, location=(Xs[i], -0.6, 5.5), rotation_euler=(0, D(-t * 5), 0)); key(g, f + 7, location=(Xs[i], -0.05, z), rotation_euler=(0, D(t * 1.8), 0)); key(g, f + 10, location=(Xs[i], -0.05, z + 0.22), rotation_euler=(0, D(-t * 0.6), 0)); key(g, f + 14, location=(Xs[i], -0.05, z), rotation_euler=(0, D(t), 0)); ease_all(g)
    key(g, 76, rotation_euler=(0, D(-9), 0)); key(g, 80, rotation_euler=(0, D(21), 0)); key(g, 84, rotation_euler=(0, D(12), 0)); key(g, 88, rotation_euler=(0, D(17), 0)); ease_all(g)
    for q in (-1, 1):
        cyl('rod%d' % q, 0.06, 3, (q * 4, 0.7, 4.1), gd, (0, 0, 0), 0.01)
    snap_on(spot('key', (-4.5, -8, 6.5), (0, 0.4, 0), 1, '#FFE3BC', 58, 0.8), 1300, 160, 14); snap_on(spot('k2', (6, -6, -2), (2, 0.5, 0), 1, '#6F8BFF', 60, 0.9), 900, 160, 14); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#B04CFF', 95, 1.0), 2600, 300, 14); fly_in()


def bronze_hand(nm, m, parent, up=2.4, curl=(0, 0, 0, 0), spread=1.0, cuff=None):
    """A sculpted hand, palm to the camera: jointed, tapering fingers on a wrist."""
    ball(nm + 'p', 1, (0, 0, 0), m, parent).scale = (0.46, 0.2, 0.52); ball(nm + 'p2', 1, (0.02, 0, 0.26), m, parent).scale = (0.47, 0.18, 0.28); c = cone(nm + 'w', 0.36, up, (0, 0, -0.35 - up / 2), m, (0, 0, 0), parent, 0.27, 32)
    for k, (x, L, t) in enumerate(((-0.33, 0.62, -11), (-0.12, 0.76, -3), (0.1, 0.72, 4), (0.31, 0.55, 13))):
        b = link('%sk%d' % (nm, k), None); b.parent = parent; b.location = (x, 0, 0.4); b.rotation_euler = (D(curl[k]), D(t * spread), 0)
        for j, (z, r_, l_) in enumerate(((0.16, 0.118, 0.42), (0.16 + L * 0.42, 0.105, 0.38), (0.16 + L * 0.78, 0.09, 0.32))):
            ball('%sf%d%d' % (nm, k, j), 1, (0, 0, z), m, b).scale = (r_, r_, l_ * 0.62)
    b = link(nm + 't', None); b.parent = parent; b.location = (-0.36, -0.02, -0.12); b.rotation_euler = (0, D(-46), 0); ball(nm + 't1', 1, (0, 0, 0.18), m, b).scale = (0.15, 0.14, 0.33); ball(nm + 't2', 1, (0, 0, 0.52), m, b).scale = (0.11, 0.11, 0.26)
    if cuff:
        cyl(nm + 'c', 0.47, 0.7, (0, 0, -1.25), cuff, (0, 0, 0), 0.08, parent)


def t_quick():
    """Bronze hands shoot up out of the dark behind the stone, one after another, all at full stretch."""
    st2 = hall('#142A38', '#1E3C4E', 0.2); st = stone_mat('st', '#6F7F86', '#B2BEC0'); carved('HANDS UP', 1.25, 7.8, 1.75, -2.15, st, st2); rn = random.Random(3); M = [glaze(stone_mat('bz%d' % i, *c, 4, 0.15), 0.34, 0.85) for i, c in enumerate((('#6B4420', '#B9803C'), ('#4C5C48', '#8C9C70'), ('#7A4A1E', '#D09A48')))]
    for i, (x, y, z, s, f) in enumerate(((0, -0.2, 1.15, 1.2, 28), (-1.75, 0.3, 0.75, 1.1, 33), (1.8, 0.3, 0.85, 1.12, 37), (-3.4, 0.2, 0.45, 1.05, 42), (3.5, 0.2, 0.4, 1.05, 46), (-2.6, 2.4, 1.5, 1.0, 50), (2.7, 2.4, 1.6, 1.0, 53), (-0.95, 2.4, 2.0, 1.0, 56), (1.0, 2.4, 1.95, 1.0, 58))):
        g = link('h%d' % i, None); g.rotation_mode = 'XYZ'; sx = -1 if i % 2 else 1; bronze_hand('bh%d' % i, M[i % 3], g, 3.4); t = rn.uniform(-9, 9); g.scale = (s * sx, s, s); key(g, f, location=(x, y, z - 4.6), rotation_euler=(0, 0, 0)); key(g, f + 5, location=(x, y, z + 0.3), rotation_euler=(0, D(t * 1.5), 0)); key(g, f + 9, location=(x, y, z - 0.08), rotation_euler=(0, D(t * 0.8), 0)); key(g, f + 13, location=(x, y, z), rotation_euler=(0, D(t), 0)); ease_all(g)
    snap_on(spot('key', (-4.2, -7.5, 8), (0, 0, 0.2), 1, '#FFE4B8', 50), 4600); snap_on(spot('rim', (3.9, 5, 6.5), (0, 0.6, 1), 1, '#7FE9DC', 70), 2600, 300); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#2BB7C9', 80, 1.0), 1900, 200); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.1), 1, '#FFD98A', 46, 0.8), 1100, 0, 57); fly_in()


def t_sketch():
    """An old black telephone rings on a desk; its cord uncoils into a pencil line that ends in a scribble."""
    hall('#2B1D18', '#3D2A22', 0.14, False); wd = wood_mat('wd', '#3A1D10', '#6E3D20', 1.0, 0.35); carved('SKETCH TELEPHONE', 0.83, 9.6, 1.55, -2.25, wd, wood_mat('w2', '#1F0F08', '#3C2012', 1.0, 0.4)); bk, ch, cr = glaze(mat('bk', '#0B0B0E', 0.2), 0.12), metal('ch', '#D9C08A', 0.2), mat('cr', '#F3EAD4', 0.4)
    g = link('ph', None); g.location = (-1.6, -0.1, -1.45); g.rotation_euler = (0, 0, D(12)); g.rotation_mode = 'XYZ'
    cone('bd', 1.55, 1.35, (0, 0, 0.72), bk, (0, 0, PI / 4), g, 0.8, 4).scale = (1.1, 0.95, 1); bpy.data.objects['bd'].modifiers.new('b', 'BEVEL').width = 0.16; bpy.data.objects['bd'].modifiers['b'].segments = 5; rbox('ft', (2.7, 2.3, 0.18), (0, 0, 0.1), bk, 0.08, g)
    d = link('dl', None); d.parent = g; d.location = (0, -0.86, 0.82); d.rotation_euler = (D(-31), 0, 0); cyl('d0', 0.74, 0.1, (0, 0, 0), cr, (D(90), 0, 0), 0.03, d); dr = link('dr', None); dr.parent = d; dr.rotation_mode = 'XYZ'; torus('d1', 0.66, 0.05, (0, -0.07, 0), ch, (PI / 2, 0, 0), dr); cyl('d2', 0.3, 0.13, (0, -0.05, 0), ch, (D(90), 0, 0), 0.03, dr)
    for i in range(10):
        t = D(-40 + i * 30); torus('dh%d' % i, 0.115, 0.03, (0.48 * math.sin(t), -0.08, 0.48 * math.cos(t)), ch, (PI / 2, 0, 0), dr)
    key(dr, 16, rotation_euler=(0, 0, 0)); key(dr, 28, rotation_euler=(0, D(210), 0)); key(dr, 44, rotation_euler=(0, 0, 0)); ease_all(dr)
    for q in (-1, 1):
        rbox('cr%d' % q, (0.24, 0.5, 0.55), (q * 0.62, 0.1, 1.55), bk, 0.08, g)
    h = link('hs', None); h.parent = g; h.rotation_mode = 'XYZ'; h.location = (0, 0.1, 1.9); hb = cyl('hb', 0.19, 2.3, (0, 0, 0.08), bk, (0, D(90), 0), 0.08, h); [cone('he%d' % q, 0.48, 0.42, (q * 1.2, -0.02, -0.16), bk, (0, 0, 0), h, 0.26, 32) for q in (-1, 1)]; [torus('hr%d' % q, 0.46, 0.04, (q * 1.2, -0.02, -0.34), ch, (0, 0, 0), h) for q in (-1, 1)]
    for k in range(2):
        for j, f in enumerate(range(22 + k * 26, 36 + k * 26, 2)):
            key(h, f, location=(0, 0.1, 1.9 + (0.14 if j % 2 else 0.03)), rotation_euler=(0, D(3.5 if j % 2 else -3.5), 0))
        key(h, 37 + k * 26, location=(0, 0.1, 1.9), rotation_euler=(0, 0, 0))
    ease_all(h); pts = []   # the cord: coils near the phone, then a drawn line that ends as a smiling scribble in the air
    for i in range(150):
        u = i / 149; pts.append(Vector((-0.1 + u * 2.3, -1.0 + 0.16 * math.cos(u * 95), -1.1 + 0.16 * math.sin(u * 95) + 0.25 * math.sin(u * PI))))
    S = [(2.5, -0.9), (2.9, 0.1), (2.75, 1.2), (3.3, 2.1), (4.2, 1.9), (4.6, 1.0), (4.1, 0.2), (3.3, 0.4), (3.15, 1.3), (3.7, 1.9), (4.4, 1.5)]
    def sm(S, n):
        out = []
        for i in range(len(S) - 1):
            a_, b_, c_, d_ = [Vector((S[min(len(S) - 1, max(0, q))][0], -0.6, S[min(len(S) - 1, max(0, q))][1])) for q in (i - 1, i, i + 1, i + 2)]
            out += [0.5 * ((2 * b_) + (c_ - a_) * t + (2 * a_ - 5 * b_ + 4 * c_ - d_) * t * t + (3 * b_ - a_ - 3 * c_ + d_) * t ** 3) for t in (j / n for j in range(n))]
        return out
    def tube(nm, P, r_, m, f0, f1):
        cu = bpy.data.curves.new(nm, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1); [setattr(sp.points[i], 'co', (*p, 1)) for i, p in enumerate(P)]; cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = r_, 4, True; cu.materials.append(m); o = link(nm, cu); cu.bevel_factor_end = 0.001 if f1 > f0 else 1
        if f1 > f0:
            cu.bevel_factor_end = 0.0; cu.keyframe_insert('bevel_factor_end', frame=f0); cu.bevel_factor_end = 1.0; cu.keyframe_insert('bevel_factor_end', frame=f1)
        return o
    tube('cd', pts, 0.045, bk, 0, 0); ln = sm(S, 14); gl = shine('gl', '#FFC23D', 0.4, 0, 1.1); tube('ln', [pts[-1]] + ln, 0.055, gl, 36, 72)
    for i, E in enumerate(([(3.65, 1.42), (3.66, 1.2)], [(4.05, 1.42), (4.06, 1.2)], [(3.4, 0.95), (3.65, 0.68), (4.0, 0.64), (4.3, 0.9)])):
        tube('sm%d' % i, sm(E, 8), 0.05, gl, 70 + i * 3, 73 + i * 4)
    p = pencil('pc', 1.1, '#E8A51C'); p.rotation_mode = 'XYZ'
    for f in range(36, 73, 3):
        u = (f - 36) / 36; q = ln[min(len(ln) - 1, int(u * (len(ln) - 1)))]; key(p, f, location=q + Vector((0.75, -0.25, 0.75)), rotation_euler=(0, D(135), 0))
    key(p, 35, scale=(0.001,) * 3); key(p, 36, scale=(1, 1, 1)); key(p, 80, location=(5.0, -0.7, -0.4), rotation_euler=(0, D(112), 0)); ease_all(p)
    snap_on(spot('key', (-4, -7.5, 8), (-0.4, 0, -0.4), 1, '#FFDDA8', 48), 4200); snap_on(lamp('sf', (-5, -4, 1.5), (85, 0, -50), 2, '#FFF1DC', 1), 130); snap_on(spot('rim', (4.5, 4, 6), (-1, 0, 0), 1, '#8FB4FF', 60), 2200, 300); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#FF8A3C', 80, 1.0), 1700, 180); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.2), 1, '#FFD98A', 52, 0.8), 1200, 0, 57); fly_in()


def t_faker():
    """A sculptor's shelf of white plaster hands, all pointing up. One is red, and it is doing its own thing."""
    hall('#23243A', '#34354F', 0.2, False); wd = wood_mat('wd', '#3B2415', '#6F472A', 1.0, 0.5); pl, rd = stone_mat('pl', '#BDB7AC', '#EFEAE0', 2.5, 0.2), glaze(stone_mat('rd', '#A3101C', '#D3222E', 4, 0.08), 0.3); rbox('shf', (13, 2.8, 1.7), (0, 0, -2.2), wd, 0.06, sub=False)
    o = word('nm', 'ODD HAND OUT', 1, (0, -1.46, -2.2), shine('nmm', '#FFC33A', 0.35, 0.3, 0.2), 0.06); o.data.space_character = 1.05; fit(o, 9.2)
    for i in range(7):
        x = (i - 3) * 1.52; g = link('h%d' % i, None); g.rotation_mode = 'XYZ'; odd = i == 4; m = rd if odd else pl; cyl('bs%d' % i, 0.52, 0.22, (x, 0, -1.25), wd if not odd else metal('bsm', '#C08A33', 0.3), (0, 0, 0), 0.05); g.scale = (1.12 * (-1 if i % 2 else 1), 1.12, 1.12)
        bronze_hand('ph%d' % i, m, g, 1.5, (100, 100, 100, 100) if odd else (0, 0, 0, 0), 0.5 if odd else 0.8); g.location = (x, 0, 0.75)
        if odd:
            b = bpy.data.objects['ph%dt' % i]; b.location = (-0.3, -0.1, 0.25); b.rotation_euler = (0, 0, 0); g.scale = (1.12, 1.12, 1.12); key(g, 0, location=(x, 0, -3)); key(g, 44, location=(x, 0, -3), rotation_euler=(0, D(0), 0)); key(g, 51, location=(x, -0.1, 1.1), rotation_euler=(0, D(-14), 0)); key(g, 57, location=(x, -0.1, 0.62), rotation_euler=(0, D(10), 0)); key(g, 63, location=(x, -0.1, 0.75), rotation_euler=(0, D(-1), 0))
        else:
            v = (x - 1.52); key(g, 48, rotation_euler=(0, 0, 0)); key(g, 54, rotation_euler=(0, D(7 * (1 if v > 0 else -1) / max(1, abs(v) * 0.6)), 0)); key(g, 64, rotation_euler=(0, D(3.5 * (1 if v > 0 else -1) / max(1, abs(v) * 0.6)), 0))
        ease_all(g)
    snap_on(spot('key', (-4.6, -8, 7.5), (0, 0, 0.1), 1, '#FFE9C8', 56, 0.7), 4200); snap_on(spot('kr', (1.6, -5, 8), (1.52, 0, 0.6), 1, '#FFD0A0', 18, 0.4), 2600, 0, 46); snap_on(spot('rim', (4, 5, 6.5), (0, 0, 1), 1, '#8FA0FF', 70), 2400, 300); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#5C6BFF', 85, 1.0), 1700, 180); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.2), 1, '#FFE0A8', 54, 0.8), 1300, 0, 57); fly_in()


def t_grid():
    """A temple floor seen from above; a light runs from stone to stone, and the stones it lights spell the name."""
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#1B3A3C'); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.16; S = [stone_mat('s%d' % i, a_, b_, 1.6, 0.5) for i, (a_, b_) in enumerate((('#3E4A48', '#66736D'), ('#465350', '#707C74'), ('#38433F', '#5C6963')))]; rbox('base', (30, 1, 20), (0, 1.3, 0), mat('gr', '#0B1210', 0.95), 0.01, sub=False); rn = random.Random(21); P = []
    path = [(1, 2, 'T'), (2, 2, 'I'), (3, 2, 'L'), (4, 2, 'E'), (5, 2, ''), (6, 2, ''), (6, 3, ''), (6, 4, 'L'), (5, 4, 'I'), (4, 4, 'A'), (3, 4, 'R'), (2, 4, 'T')]; path = [(2, 1, 'T'), (3, 1, 'I'), (4, 1, 'L'), (5, 1, 'E'), (6, 1, ''), (6, 2, ''), (6, 3, 'L'), (5, 3, 'I'), (4, 3, 'A'), (3, 3, 'R'), (2, 3, 'T')]; n = {(c, r_): i for i, (c, r_, _) in enumerate(path)}; L = {(c, r_): ch for c, r_, ch in path}
    for r_ in range(-1, 6):
        for c in range(-1, 10):
            x, z = (c - 4) * 1.5, (2 - r_) * 1.5; k = n.get((c, r_)); g = link('g%d_%d' % (c, r_), None); g.rotation_mode = 'XYZ'; d0 = rn.uniform(0.2, 0.34); rbox('t%d_%d' % (c, r_), (1.41, 0.7, 1.41), (0, 0.3, 0), S[rn.randrange(3)], 0.07, g, sub=False); g.rotation_euler = (D(rn.uniform(-1.6, 1.6)), 0, D(rn.uniform(-1.6, 1.6))); ch = L.get((c, r_)) if k is not None else rn.choice('ABCDGHKMNOPSUVWXYZ')
            g.location = (x, d0, z)
            if k is None:
                o = word('w%d_%d' % (c, r_), ch, 1.0, (0, -0.052, 0), mat('cv%d_%d' % (c, r_), '#252E2B', 0.95), 0.003); o.data.bevel_depth = 0; o.parent = g
            else:
                f = 20 + k * 4; key(g, f - 2, location=(x, d0, z)); key(g, f + 1, location=(x, d0 + 0.14, z)); key(g, f + 6, location=(x, d0 - 0.16, z)); ease_all(g); m = shine('lt%d' % k, '#FFB52E', 0.4, 0, 1); lit(m, [(0, 0.0), (f, 0.0), (f + 2, 3.2), (f + 8, 1.5)])
                if ch:
                    o = word('w%d_%d' % (c, r_), ch, 1.22, (0, -0.055, 0), m, 0.012); o.data.bevel_depth = 0; o.parent = g
                else:
                    q = slab('dm%d' % k, dia_pts(0.3), 0.03, m, g, (0, -0.055, 0), 0.005)
                for s_ in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    rbox('eg%d%d%d' % (k, *s_), (0.045 if s_[0] else 1.24, 0.03, 1.24 if s_[0] else 0.045), (s_[0] * 0.6, -0.055, s_[1] * 0.6), m, 0.005, g, sub=False)
                l = bpy.data.lights.new('pl%d' % k, 'POINT'); l.color, l.shadow_soft_size = srgb('#FFB040')[:3], 0.3; lo = link('pl%d' % k, l); lo.location = (x, -0.75, z); [(setattr(l, 'energy', v), l.keyframe_insert('energy', frame=ff)) for ff, v in ((0, 0), (f, 0), (f + 2, 90), (f + 8, 26))]
    for i in range(40):   # moss in the cracks
        c = rn.randrange(-4, 5); o = rock('ms%d' % i, rn.uniform(0.07, 0.17), bpy.data.materials.get('mos') or stone_mat('mos', '#1E3A1C', '#47682C', 8, 0.8), None, i); o.location = (c * 1.5 + 0.75, 0.2, rn.uniform(-3.6, 3.6)); o.scale = (0.7, 0.6, 1.6)
    spot('key', (-5, -8, 6), (0, 0.3, 0), 1500, '#BFE0D8', 62, 0.9); snap_on(spot('k2', (6, -6, -3), (0, 0.3, 0), 1, '#FFD59A', 66, 0.9), 900, 0, 50); fly_in()


def t_bowl():
    """A big glass jar of folded notes glows from the inside on a dark shelf; a few float up out of it."""
    hall('#1F1B3B', '#2F2A54', 0.16, False); wd = wood_mat('wd', '#33190D', '#683C20', 1.0, 0.35); carved('NAME JAR', 1.22, 7.4, 1.65, -2.2, wd, wood_mat('w2', '#1F0F08', '#3C2012', 1.0, 0.4)); rn = random.Random(13); gl = mat('gls', '#DCEBFF', 0.03, 0, 0.13); J = link('jar', None); J.location = (0, -0.1, 0.2)
    b = ball('jb', 1.62, (0, 0, 0), gl, J); b.scale = (1.12, 1, 0.94); no_light(b); rm = shine('rm', '#D7E6FA', 0.06, 0.2); torus('jr', 1.02, 0.09, (0, 0, 1.36), rm, (0, 0, 0), J); torus('jr2', 1.12, 0.06, (0, 0, 1.2), rm, (0, 0, 0), J); cyl('jf', 0.95, 0.16, (0, 0, -1.48), rm, (0, 0, 0), 0.05, J)
    tw = metal('tw', '#C08A33', 0.35); torus('tg', 1.06, 0.05, (0, 0, 1.28), tw, (0, 0, 0), J)
    P = [stone_mat('pa%d' % i, c, d_, 2, 0.05) for i, (c, d_) in enumerate((('#E9DFC8', '#FFF8E6'), ('#F0B9A8', '#FBD3C6'), ('#A9CBE0', '#CFE5F2'), ('#F2D88E', '#FCEBB8')))]; ink = mat('ink', '#33221A', 0.9)
    def slip(nm, m, parent=None):
        g = link(nm, None); g.rotation_mode = 'XYZ'; g.parent = parent
        for q in (-1, 1):
            o = rbox('%s%d' % (nm, q), (0.36, 0.02, 0.4), (0, 0, 0), m, 0.004, None, sub=False); e = link('%se%d' % (nm, q), None); e.parent = g; e.location = (q * 0.17, 0, 0); e.rotation_euler = (0, 0, D(q * 24)); o.parent = e
        return g
    k = 0
    while k < 120:
        p = Vector((rn.uniform(-1.5, 1.5), rn.uniform(-1.3, 1.3), rn.uniform(-1.3, 0.55)))
        if (p.x / 1.5) ** 2 + (p.y / 1.32) ** 2 + (p.z / 1.3) ** 2 < 0.9:
            s = slip('s%d' % k, P[k % 4], J); s.location = p; s.rotation_euler = (rn.uniform(-1, 1), rn.uniform(0, 3), rn.uniform(-0.9, 0.9)); k += 1
    l = bpy.data.lights.new('in', 'POINT'); l.color, l.shadow_soft_size = srgb('#FFC36A')[:3], 0.5; lo = link('in', l); lo.location = (0, -0.1, 0.9); snap_on(lo, 260, 6, 24)
    l2 = bpy.data.lights.new('in2', 'POINT'); l2.color, l2.shadow_soft_size = srgb('#FFB04A')[:3], 0.3; lo2 = link('in2', l2); lo2.location = (0, -1.2, -0.1); snap_on(lo2, 60, 0, 24)
    for i in range(11):   # the ones that float out
        s = slip('fl%d' % i, P[i % 4]); s.scale = (1.5,) * 3; f = 36 + i * 4; t = i * 2.4; e = Vector((math.cos(t) * rn.uniform(1.6, 4.6), rn.uniform(-1.4, 0.8), rn.uniform(1.2, 2.9))); s.location = (0, 0, 0.5); key(s, f, location=(rn.uniform(-0.4, 0.4), -0.1, 0.6), rotation_euler=(0.3, 1, 0), scale=(0.9,) * 3); key(s, f + 9, location=(e.x * 0.25, -0.3, 2.2), rotation_euler=(0.8, 2 + i, 0.6)); key(s, min(f + 30, 100), location=e, rotation_euler=(0.5, 3.4 + i, 1.0), scale=(1.5,) * 3); ease_all(s)
    snap_on(spot('key', (-3.8, -7.5, 8), (0, 0, 0), 1, '#FFE0B0', 46), 2000); snap_on(spot('rim', (4, 4.5, 6), (0, 0, 0.6), 1, '#8FA8FF', 60), 2200, 300); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#8A5BFF', 80, 1.0), 1800, 200); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.2), 1, '#FFD98A', 46, 0.8), 1100, 0, 57); fly_in()


def t_dash():
    """A night race on a running track, seen from above: four pencils tear down the lanes and draw light behind them."""
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.05; tr = stone_mat('tr', '#7A2415', '#A83A22', 22, 0.8); rbox('trk', (40, 1, 10.2), (0, 1, 0), tr, 0.01, sub=False); rbox('grs', (40, 0.9, 24), (0, 1.1, 0), stone_mat('gs', '#12351C', '#1F5228', 18, 1.0), 0.01, sub=False); wh = stone_mat('wh', '#CFC9BC', '#F7F3E8', 14, 0.3); C = ('#FFC23D', '#36D6C0', '#FF5A6E', '#5AA8FF')
    for i in range(5):
        rbox('ln%d' % i, (40, 0.02, 0.07), (0, 0.495, 3.1 - i * 1.55 if i in (0, 4) else (3.1, 1.72, 0, -1.72, -3.1)[i]), wh, 0.002, sub=False)
    for nm, t, z, w in (('a', 'SKETCH', 0.86, 7.8), ('b', 'SPRINT', -0.86, 7.8)):
        o = word(nm, t, 1, (0.45, 0.485, z), wh, 0.006); o.data.bevel_depth, o.data.space_character = 0, 1.08; fit(o, w, 1.28)
    rbox('fin', (0.3, 0.02, 6.2), (-4.55, 0.49, 0), wh, 0.002, sub=False)
    for i in range(4):
        n = word('n%d' % i, str(i + 1), 0.62, (-5.05, 0.485, (2.39, 0.86, -0.86, -2.39)[i]), wh, 0.004); n.data.bevel_depth = 0; n.rotation_euler = (D(90), D(0), 0)
    ends = (3.9, 4.5, 4.2, 4.6); zs = (2.42, 1.5, -1.5, -2.42); zs = (2.8, 2.0, -2.0, -2.8)
    for i in range(4):
        p = pencil('p%d' % i, 1.35, C[i]); p.rotation_mode = 'XYZ'; f0, f1 = 18 + (i * 5) % 7, 50 + (i * 7) % 11; z = zs[i]; key(p, 0, location=(-9, 0.2, z), rotation_euler=(0, 0, 0)); key(p, f0, location=(-8.5, 0.2, z)); key(p, f1, location=(ends[i] - 1.2, 0.2, z)); key(p, 89, location=(ends[i], 0.2, z)); [key(p, f, rotation_euler=(D(f * 14), 0, D(0))) for f in (0, 89)]; ease_all(p)
        m = shine('tm%d' % i, C[i], 0.4, 0, 1.6); pts = [Vector((-9 + j * 0.1, 0.42, z + 0.05 * math.sin(j * 0.35 + i))) for j in range(int((ends[i] - 1.0 + 9) / 0.1))]; cu = bpy.data.curves.new('tl%d' % i, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); [setattr(sp.points[j], 'co', (*q, 1)) for j, q in enumerate(pts)]; cu.bevel_depth = 0.055; cu.materials.append(m); link('tl%d' % i, cu)
        cu.bevel_factor_end = 0.0; cu.keyframe_insert('bevel_factor_end', frame=f0); cu.bevel_factor_end = 0.94; cu.keyframe_insert('bevel_factor_end', frame=f1); cu.bevel_factor_end = 1.0; cu.keyframe_insert('bevel_factor_end', frame=89)
    for i, x in enumerate((-4.5, 0, 4.5)):
        snap_on(spot('fl%d' % i, (x * 1.1, -8, 5.5), (x * 0.8, 0.5, 0.2), 1, '#EAF1FF', 50, 0.7), 1500, 60, 10 + i * 4)
    snap_on(spot('nam', (0, -9, 0), (0.3, 0.5, 0), 1, '#FFF0D0', 42, 0.8), 1300, 0, 52); fly_in()


def t_shade():
    """Paint tins on a workshop shelf tip over one by one; the name is wet paint, every letter a different colour."""
    hall('#202028', '#2E2E3A', 0.16, False); wd = wood_mat('wd', '#4A2E1A', '#85592F', 1.0, 0.55); wl = stone_mat('wl', '#23262E', '#3A3F4A', 1.0, 0.35); rbox('wall', (30, 0.4, 14), (0, 2.0, 3), wl, 0.01, sub=False); rbox('shf', (14, 2.6, 0.45), (0, 0.6, -2.0), wd, 0.05, sub=False); rbox('shf2', (14, 2.2, 3), (0, 0.9, -3.8), wood_mat('wd2', '#2E1B0F', '#543620', 1.0, 0.6), 0.02, sub=False); rn = random.Random(17)
    C = ('#E5262F', '#F58A1F', '#F7C821', '#36B34A', '#1FA7C9', '#2F56D0', '#8A3FD1', '#E23C8E')
    def wet(i):
        return bpy.data.materials.get('wp%d' % i) or glaze(shine('wp%d' % i, C[i], 0.08, 0, 0.10), 0.08)
    k = 0
    for t, z, s, x0 in (('HUE', 2.0, 2.2, 0), ('KNEW?', 0.25, 2.2, 0)):
        X = {'HUE': (-1.95, 0, 1.75), 'KNEW?': (-3.75, -1.85, 0.05, 2.15, 4.05)}[t]
        for x, ch in zip(X, t):
            m = wet(k % 8); g = link('lt%d' % k, None); g.location = (x, 1.74, z); o = word('lw%d' % k, ch, s, (0, 0, 0), m, 0.05); o.data.bevel_depth, o.data.bevel_resolution, o.data.offset = 0.06, 5, -0.015; o.parent = g; f = 26 + k * 4; key(g, f - 1, scale=(0.001,) * 3); key(g, f, scale=(0.5, 1, 0.3)); key(g, f + 5, scale=(1.08, 1, 1.06)); key(g, f + 9, scale=(1, 1, 1)); ease_all(g)
            for j in range(3):   # drips
                dx, L_ = rn.uniform(-0.45, 0.45), rn.uniform(0.25, 0.75); e = link('dr%d%d' % (k, j), None); e.parent = g; e.location = (dx, -0.06, -0.5); cyl('dc%d%d' % (k, j), 0.055, 1, (0, 0, -0.5), m, (0, 0, 0), 0.0, e, 12); e.rotation_mode = 'XYZ'; key(e, f + 6, scale=(1, 1, 0.05)); key(e, 89, scale=(1, 1, L_ + 0.1)); ease_all(e); b = ball('db%d%d' % (k, j), 0.085, (dx, -0.06, -0.5), m, g); b.scale = (1, 1, 1.4); key(b, f + 6, location=(dx, -0.06, -0.5)); key(b, 89, location=(dx, -0.06, -0.6 - L_)); ease_all(b)
            k += 1
    ti = metal('ti', '#B9BEC6', 0.28)
    for i in range(8):
        x = (i - 3.5) * 1.42; g = link('tn%d' % i, None); g.location = (x, 0.2, -1.78); g.rotation_euler = (0, 0, D(rn.uniform(-20, 20))); cyl('tc%d' % i, 0.56, 1.05, (0, 0, 0.53), ti, (0, 0, 0), 0.03, g); cyl('tp%d' % i, 0.5, 0.04, (0, 0, 1.05), wet(i), (0, 0, 0), 0.01, g); torus('tr%d' % i, 0.53, 0.045, (0, 0, 1.06), ti, (0, 0, 0), g); cyl('tb%d' % i, 0.568, 0.56, (0, 0, 0.5), wet(i), (0, 0, 0), 0.01, g)
        for j in range(4):
            t = D(-90 + (j - 1.5) * 26 + rn.uniform(-8, 8)); L_ = rn.uniform(0.2, 0.75); c = cyl('ts%d%d' % (i, j), 0.05, L_, (0.585 * math.cos(t), 0.585 * math.sin(t), 1.05 - L_ / 2), wet(i), (0, 0, 0), 0.03, g, 12); ball('tq%d%d' % (i, j), 0.07, (0.59 * math.cos(t), 0.59 * math.sin(t), 1.05 - L_), wet(i), g)
    snap_on(spot('key', (-5, -8, 7), (0, 1.5, 0.4), 1, '#FFF0DA', 58, 0.8), 5200, 160, 20); snap_on(lamp('sf', (4.5, -5, 3), (70, 0, 42), 2.6, '#FFFFFF', 1), 220, 10, 20); snap_on(spot('low', (0, -8, -1), (0, 0.2, -1.4), 1, '#FFD9A0', 60, 0.8), 900, 60, 24); fly_in()


# ---- batch 4 --------------------------------------------------------------------------------------------------------

def tube(nm, P, r_, m, f0=0, f1=0):
    """A round wire through points; with f1 it draws itself from f0 to f1."""
    cu = bpy.data.curves.new(nm, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1)
    for i, p in enumerate(P):
        sp.points[i].co = (*p, 1)
    cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = r_, 4, True; cu.materials.append(m); o = link(nm, cu)
    if f1 > f0:
        cu.bevel_factor_end = 0.0; cu.keyframe_insert('bevel_factor_end', frame=f0); cu.bevel_factor_end = 1.0; cu.keyframe_insert('bevel_factor_end', frame=f1)
    return o


def land_polys(least=7):
    """The bigger coasts of the game's own world map, thinned, as (x, z) lists on a 10 x 5 sheet."""
    import re
    t = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../js/games/worldmap.js')).read(); t = re.search(r"LAND = '([^']+)'", t).group(1); out = []
    for s in re.findall(r'M([^M]+)', t):
        n = [float(v) for v in re.findall(r'-?\d*\.?\d+', s)]; x, y = n[0], n[1]; P = [(x, y)]; far = [(x, y)]
        for i in range(2, len(n) - 1, 2):
            x += n[i]; y += n[i + 1]
            if math.hypot(x - far[-1][0], y - far[-1][1]) > 0.12:
                far.append((x, y))
        A = abs(sum(a_[0] * b_[1] - b_[0] * a_[1] for a_, b_ in zip(far, far[1:] + far[:1]))) / 2
        if len(far) > 4 and A > least and min(p[1] for p in far) < 400:
            out.append([(p[0] / 100 - 5, 2.5 - p[1] / 100) for p in far])
    return out


def t_pindrop():
    """A brass world on a dark study wall; darts thud in, one by one, and a lamp finds the name."""
    hall('#14302E', '#1E4440', 0.14, False); wd = wood_mat('wd', '#2E170B', '#633A1D', 1.0, 0.35); carved('MAP DART', 1.1, 7.2, 1.5, -2.3, wd, wood_mat('w2', '#1C0E07', '#382010', 1.0, 0.4)); br = glaze(stone_mat('brs', '#9A6A22', '#E0AC4E', 3, 0.15), 0.32, 0.85); sea = glaze(stone_mat('sea', '#0C2433', '#153A4C', 1.2, 0.15), 0.45)
    g = link('map', None); g.location = (0, 0.6, 0.85); rbox('bd', (10.2, 0.25, 4.5), (0, 0.15, 0), sea, 0.04, g, sub=False)
    for q in (-1, 1):
        rbox('fh%d' % q, (10.7, 0.5, 0.28), (0, 0, q * 2.3), wd, 0.06, g, sub=False); rbox('fv%d' % q, (0.28, 0.5, 4.8), (q * 5.22, 0, 0), wd, 0.06, g, sub=False)
    V, F, dz = [], [], 0.0075   # the land, filled row by row (coasts cross themselves once thinned, so no polygon fill)
    Ps = land_polys()
    for k in range(int(4.4 / dz)):
        z = -1.9 + k * dz
        for P in Ps:
            xs = sorted(a_[0] + (z - a_[1]) * (b_[0] - a_[0]) / (b_[1] - a_[1]) for a_, b_ in zip(P, P[1:] + P[:1]) if (a_[1] > z) != (b_[1] > z))
            for x0, x1 in zip(xs[::2], xs[1::2]):
                n = len(V); X0, X1, Z0, Z1 = x0 * 0.99, x1 * 0.99, (z - 0.28) * 0.99, (z + dz - 0.28) * 0.99; V += [(X0, -0.07, Z0), (X1, -0.07, Z0), (X1, -0.07, Z1), (X0, -0.07, Z1), (X0, 0.05, Z0), (X1, 0.05, Z0), (X1, 0.05, Z1), (X0, 0.05, Z1)]; F += [(n, n + 1, n + 2, n + 3), (n, n + 3, n + 7, n + 4), (n + 1, n + 5, n + 6, n + 2), (n + 3, n + 2, n + 6, n + 7), (n, n + 4, n + 5, n + 1)]
    me = bpy.data.meshes.new('land'); me.from_pydata(V, [], F); me.materials.append(br); link('land', me).parent = g
    for i in range(1, 8):
        rbox('gv%d' % i, (0.012, 0.02, 4.3), (-5 + i * 1.25, 0.02, 0), br, 0.002, g, sub=False)
    for i in range(1, 4):
        rbox('gh%d' % i, (10, 0.02, 0.012), (0, 0.02, -2.2 + i * 1.1), br, 0.002, g, sub=False)
    st_, C = metal('stl', '#C9CED6', 0.2), ('#E5262F', '#F7C821', '#1FA7C9', '#36B34A')
    for i, (x, z, f) in enumerate(((-2.75, 1.65, 28), (3.75, 1.5, 37), (-1.4, 0.45, 46), (0.35, 1.9, 55))):
        d = link('dt%d' % i, None); d.rotation_mode = 'XYZ'; cone('tip%d' % i, 0.03, 0.3, (0, -0.13, 0), st_, (D(-90), 0, 0), d, 0, 12); cyl('bl%d' % i, 0.075, 0.5, (0, -0.5, 0), metal('bb%d' % i, '#C9953A', 0.25), (D(90), 0, 0), 0.02, d, 20); cyl('sh%d' % i, 0.035, 0.4, (0, -0.92, 0), st_, (D(90), 0, 0), 0, d, 12); m = mat('fl%d' % i, C[i], 0.35)
        for k in range(4):
            e = link('fe%d%d' % (i, k), None); e.parent = d; e.rotation_euler = (0, D(k * 90 + 45), 0); e.location = (0, -1.2, 0); rbox('fn%d%d' % (i, k), (0.02, 0.45, 0.24), (0, 0, 0.13), m, 0.008, e, sub=False)
        d.scale = (1.35,) * 3; t = Vector((x, 0.5, z)); R = (D(10), 0, D(24 if x < 0 else -24)); key(d, 0, location=(x * 0.4, -30, z - 2)); key(d, f - 6, location=(x * 0.4, -24, z - 1.2), rotation_euler=R); key(d, f, location=t, rotation_euler=R)
        for j in range(1, 6):
            key(d, f + j * 2, rotation_euler=(R[0] + D((6, -5, 3, -2, 0)[j - 1]), 0, R[2]))
        ease_all(d, 'LINEAR')
    snap_on(spot('key', (-4, -8, 7.5), (0, 0.4, 0.8), 1, '#FFE0AC', 60, 0.8), 3600, 120); snap_on(lamp('top', (0, -2.4, 4.6), (28, 0, 0), 5, '#FFD08A', 1), 190, 8, 21); snap_on(spot('rim', (6, -5, 2), (1, 0.4, 0.8), 1, '#7FC4FF', 70, 0.9), 900, 60); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.3), 1, '#FFD98A', 46, 0.8), 1200, 0, 57); fly_in()


def t_wordhunt():
    """Cracked black rock: WARMER heats up until it is molten, COLDER frosts over under it."""
    hall('#141420', '#20202E', 0.10, False); rk = stone_mat('rk', '#17161C', '#34323C', 1.6, 0.9); rn = random.Random(8)
    for i in range(46):
        x, z = rn.uniform(-7, 7), rn.uniform(-3.4, 3.6); o = rock('r%d' % i, rn.uniform(0.9, 1.6), rk, None, i, 0.3); o.location = (x, 2.1 + rn.uniform(0, 0.6), z)
    hot = stone_mat('hot', '#FF3A00', '#FFC247', 2.2, 0.35); p = hot.node_tree.nodes['Principled BSDF']; src = p.inputs['Base Color'].links[0].from_socket; hot.node_tree.links.new(src, p.inputs['Emission Color']); lit(hot, [(0, 0.0), (24, 0.0), (34, 1.4), (38, 0.8), (46, 2.4), (89, 2.0)])
    o = word('w', 'WARMER', 1, (0, -0.1, 1.15), hot, 0.22); o.data.bevel_depth = 0.02; o.data.space_character = 1.06; fit(o, 9.4); ed = word('we', 'WARMER', 1, (0, 0.35, 1.15), rk, 0.3); ed.data.offset = 0.03; ed.data.space_character = 1.06; fit(ed, 9.75)
    ice = glaze(stone_mat('ice', '#5FB4DC', '#D8F3FF', 2.6, 0.5), 0.12); lit(ice, [(0, 0)]); ip = ice.node_tree.nodes['Principled BSDF']; ice.node_tree.links.new(ip.inputs['Base Color'].links[0].from_socket, ip.inputs['Emission Color']); lit(ice, [(0, 0.0), (44, 0.0), (58, 0.28)]); c = word('c', 'COLDER', 1, (0, -0.1, -1.15), ice, 0.26); c.data.bevel_depth = 0.03; c.data.space_character = 1.1; fit(c, 8.9)
    sn = mat('sn', '#F4FBFF', 0.8, 0.3)
    for i in range(34):   # icicles under COLDER, then snow on top
        x = -4.2 + i * 0.255 + rn.uniform(-0.08, 0.08); L_ = rn.uniform(0.25, 1.0); e = link('ic%d' % i, None); e.location = (x, -0.15 + rn.uniform(-0.1, 0.15), -1.78); cone('ik%d' % i, rn.uniform(0.05, 0.1), 1, (0, 0, -0.5), ice, (PI, 0, 0), e, 0, 10); key(e, 40 + i % 7, scale=(0.2, 0.2, 0.01)); key(e, 66 + i % 9, scale=(1, 1, L_)); ease_all(e)
    bm_ = [flat_mat('em%d' % i, k, 5) for i, k in enumerate(('#FF7A1A', '#FFC247'))]
    for i in range(70):   # embers up, snow down
        x = rn.uniform(-5.4, 5.4); f = rn.randrange(26, 70); s = ball('eb%d' % i, rn.uniform(0.015, 0.04), (0, 0, 0), bm_[i % 2] if i % 2 or i < 35 else sn); up = i < 35; s.data.materials[0] = bm_[i % 2] if up else sn; y = rn.uniform(-2.2, -0.5)
        key(s, f, location=(x, y, 1.2 if up else 0.2), scale=(0.01,) * 3); key(s, f + 3, scale=(1, 1, 1)); key(s, f + 40, location=(x + rn.uniform(-0.8, 0.8), y, 4.2 if up else -3.4)); ease_all(s, 'LINEAR')
    for i, x in enumerate((-3.2, 0, 3.2)):
        l = bpy.data.lights.new('fl%d' % i, 'POINT'); l.color, l.shadow_soft_size = srgb('#FF6A1A')[:3], 0.8; lo = link('fl%d' % i, l); lo.location = (x, -1.3, 1.9)
        for f, v in ((0, 0), (24, 0), (34, 60), (38, 30), (46, 95), (60, 75), (72, 95), (89, 80)):
            l.energy = v; l.keyframe_insert('energy', frame=f)
    snap_on(spot('cold', (-3.5, -8, -3.0), (0, 0, -1.4), 1, '#8FD4FF', 56, 0.8), 2400, 0, 42); snap_on(spot('key', (4, -8, 6), (0, 0.5, 0), 1, '#C9D6FF', 60, 0.8), 700, 90, 12); fly_in()


def t_dares():
    """The tablecloth trick: the cloth is whipped away, the glasses only wobble, and the name is carved in the table."""
    hall('#3A1424', '#521E34', 0.14, False); wd = wood_mat('wd', '#4A2412', '#8A4C27', 1.0, 0.3); carved('PULL IT OFF', 1.22, 9.2, 1.75, -1.9, wd, wood_mat('w2', '#241109', '#452514', 1.0, 0.4), 44)
    cl = stone_mat('cl', '#B8B2A6', '#F6F1E6', 9, 0.15); n, W = 70, 9.5; V, F = [], []; prof = [(1.05, -0.99), (0.2, -0.985), (-0.9, -0.985), (-1.5, -0.985), (-1.6, -1.06), (-1.64, -1.3), (-1.68, -1.7), (-1.74, -2.15), (-1.8, -2.6)]
    for i in range(n + 1):
        x = -W / 2 + W * i / n
        for j, (y, z) in enumerate(prof):
            w = max(0, j - 4) / 4; V.append((x, y - 0.16 * w * math.sin(i * 0.72) - 0.05 * w * math.sin(i * 1.9), z + 0.01))
    k = len(prof)
    for i in range(n):
        for j in range(k - 1):
            F.append((i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j))
    me = bpy.data.meshes.new('cloth'); me.from_pydata(V, [], F); me.materials.append(cl); o = link('cloth', me); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o.modifiers.new('s', 'SUBSURF').render_levels = 2
    w = o.modifiers.new('w', 'WAVE'); w.height, w.width, w.narrowness, w.speed, w.use_y, w.time_offset = 0.0, 0.8, 1.6, 0.35, False, -40
    for f, h in ((40, 0.0), (44, 0.35), (50, 0.5)):
        w.height = h; w.keyframe_insert('height', frame=f)
    key(o, 38, location=(0, 0, 0)); key(o, 41, location=(-0.12, 0, 0)); key(o, 45, location=(5, -0.1, 0.1)); key(o, 50, location=(17, -0.4, 0.8)); ease_all(o, 'LINEAR')
    gl, gd, rd = mat('gls', '#DCEBFF', 0.03, 0, 0.07), metal('gd', '#C9953A', 0.22), glaze(mat('wn', '#5A0716', 0.1), 0.05); Z0 = -0.98
    def wob(g, i, a_=8):
        for j in range(8):
            key(g, 42 + j * 4 + i, rotation_euler=(0, D((0, -1, 0.8, -0.6, 0.4, -0.25, 0.1, 0)[j] * a_), 0))
        key(g, 0, rotation_euler=(0, 0, 0)); ease_all(g)
    for i, x in enumerate((-3.5, -1.9, 1.9, 3.5)):
        g = link('gb%d' % i, None); g.rotation_mode = 'XYZ'; g.location = (x, -0.3 + (i % 2) * 0.2, Z0); cyl('gf%d' % i, 0.42, 0.05, (0, 0, 0.04), gl, (0, 0, 0), 0.02, g); cyl('gs%d' % i, 0.05, 0.9, (0, 0, 0.5), gl, (0, 0, 0), 0, g, 16); c = cone('gc%d' % i, 0.26, 0.95, (0, 0, 1.38), gl, (0, 0, 0), g, 0.48, 40); cone('gw%d' % i, 0.24, 0.5, (0, 0, 1.2), rd, (0, 0, 0), g, 0.36, 40); torus('gr%d' % i, 0.48, 0.02, (0, 0, 1.86), shine('rim', '#FFFFFF', 0.05, 0.3, 0.1), (0, 0, 0), g); wob(g, i, 9)
    g = link('cs', None); g.rotation_mode = 'XYZ'; g.location = (0, -0.2, Z0); fm = flat_mat('fm', '#FFC45A', 7)
    cone('cb', 0.62, 0.3, (0, 0, 0.15), gd, (0, 0, 0), g, 0.2); cyl('cp', 0.1, 1.6, (0, 0, 1.0), gd, (0, 0, 0), 0.02, g); ball('cn', 0.2, (0, 0, 1.0), gd, g); tube('ca', [(1.05 * math.cos(t), 0, 1.75 - 0.6 * math.sin(t)) for t in [i * PI / 24 for i in range(25)]], 0.06, gd).parent = g
    for q in (-1, 0, 1):
        z = 1.85 + (0.12 if q == 0 else 0); cyl('cu%d' % q, 0.22, 0.1, (q * 1.05, 0, z), gd, (0, 0, 0), 0.03, g); cyl('cd%d' % q, 0.11, 0.85, (q * 1.05, 0, z + 0.45), mat('wax', '#F3E6C8', 0.5), (0, 0, 0), 0.02, g); b = ball('cf%d' % q, 0.1, (q * 1.05, 0, z + 1.08), fm, g); b.scale = (0.75, 0.75, 1.9); l = bpy.data.lights.new('cl%d' % q, 'POINT'); l.color, l.energy, l.shadow_soft_size = srgb('#FFB45A')[:3], 45, 0.15; lo = link('cl%d' % q, l); lo.location = (q * 1.05, -0.35, z + 1.2); lo.parent = g
    wob(g, 1, 5); snap_on(spot('key', (-4.5, -8, 7.5), (0, 0, -0.4), 1, '#FFE3B8', 56, 0.7), 3800, 160, 14); snap_on(spot('rim', (4.5, 4.5, 6), (0, 0, 0), 1, '#FF9DB8', 66), 2400, 300, 14); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#FF4D6E', 80, 1.0), 1700, 180, 14); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -1.9), 1, '#FFD98A', 54, 0.8), 1300, 0, 46); fly_in()


def t_describe():
    """A wooden figure with a blindfold on draws at a blackboard, sure of itself and nowhere near the lines."""
    hall('#2A2018', '#3A2D22', 0.16, False); wd = wood_mat('wd', '#4A2A14', '#80502A', 1.0, 0.45); bd = stone_mat('bd', '#16231E', '#26382F', 0.8, 0.25); rbox('bb', (11, 0.2, 5.9), (0, 1.3, 0.3), bd, 0.03, sub=False)
    for q in (-1, 1):
        rbox('fh%d' % q, (11.5, 0.5, 0.3), (0, 1.2, 0.3 + q * 3.0), wd, 0.06, sub=False); rbox('fv%d' % q, (0.3, 0.5, 6.2), (q * 5.6, 1.2, 0.3), wd, 0.06, sub=False)
    rbox('trs', (11, 0.5, 0.1), (0, 0.9, -2.62), wd, 0.03, sub=False); ck = flat_mat('ck', '#F4F1E4', 0.95); C = [flat_mat('ck%d' % i, c, 0.95) for i, c in enumerate(('#FFD24A', '#7FE0D0', '#FF8F9C'))]
    for i, (t, w_, z, f0, f1, m) in enumerate((('DRAW', 5.4, 2.0, 18, 40, ck), ('WHAT I SAY', 6.1, 0.4, 34, 60, C[0]))):
        o = word('t%d' % i, t, 1, (-2.1, 1.17, z), m, 0); cu = o.data; cu.bevel_depth, cu.offset, cu.space_character = 0, -0.02, 1.1; fit(o, w_); o2 = word('o%d' % i, t, 1, (-2.1, 1.16, z), m, 0); o2.scale = o.scale; o2.data.fill_mode = 'NONE'; o2.data.offset, o2.data.space_character = -0.02, 1.1; o2.data.bevel_depth = 0.01; o2.data.bevel_factor_end = 0; o2.data.keyframe_insert('bevel_factor_end', frame=f0); o2.data.bevel_factor_end = 1; o2.data.keyframe_insert('bevel_factor_end', frame=f1)
        key(o, f1 - 3, scale=(o.scale.x, 0.001, 1)); key(o, f1 + 5, scale=(o.scale.x, o2.scale.y, 1)); ease_all(o)
    # what came out: a house with the door on the roof and the sun inside
    def ln(nm, P, m, f0, f1):
        tube(nm, [(x, 1.16, z) for x, z in P], 0.028, m, f0, f1)
    ln('d1', [(-4.6, -2.3), (-4.65, -1.2), (-3.2, -1.1), (-3.1, -2.35), (-4.6, -2.3)], C[1], 22, 34); ln('d2', [(-4.9, -1.25), (-3.6, -0.5), (-2.9, -1.2)], C[1], 34, 42); ln('d3', [(-3.75, -0.62), (-3.8, -0.2), (-3.4, -0.2), (-3.38, -0.7)], C[2], 42, 48); ln('d4', [(-3.9 + 0.3 * math.cos(t * PI / 10), -1.75 + 0.3 * math.sin(t * PI / 10)) for t in range(21)], C[0], 48, 55)
    ln('d5', [(-1.9 + i * 0.11, -1.6 + 0.42 * math.sin(i * 0.85) * (1 - i / 40)) for i in range(34)], C[2], 40, 72)
    p, J = mannequin('mq', wood_mat('wm', '#B97A3C', '#E3B071', 1.6, 0.4, True), mat('wj', '#7A4520', 0.45)); p.location, p.scale = (3.85, -0.5, -0.2), (1.14,) * 3; p.rotation_euler = (0, 0, D(-16)); bl = mat('blf', '#C41B2C', 0.6); b = cyl('bf', 0.315, 0.2, (0, 0, 0.47), bl, (0, 0, 0), 0.03, J['hd']); b.scale = (1, 1.03, 1)
    for q in (-1, 1):
        s = slab('bk%d' % q, [(0, 0.06), (0.5, 0.2 * q + 0.05), (0.42, 0.2 * q - 0.12), (0, -0.06)], 0.02, bl, J['hd'], (0.28, 0.12, 0.47), 0)
    K = ('ch', 'hd', 'aL', 'eL', 'aR', 'eR', 'lL', 'kL', 'lR', 'kR')
    for f, A in ((0, (0, 0, 14, 4, 14, 4, 5, 0, 5, 0)), (20, (-4, 8, 80, 30, 30, -70, 8, 0, 12, -10)), (28, (-6, -10, 100, 10, 30, -74, 8, 0, 12, -10)), (36, (-2, 10, 78, 36, 34, -70, 8, 0, 12, -10)), (44, (-7, -8, 104, 8, 30, -76, 8, 0, 12, -10)), (52, (-2, 10, 76, 34, 34, -70, 8, 0, 12, -10)), (60, (-7, -6, 98, 14, 30, -74, 8, 0, 12, -10)), (72, (-5, 12, 92, 6, 30, -78, 8, 0, 12, -10)), (89, (-5, 9, 90, 8, 30, -78, 8, 0, 12, -10))):
        for k, v in zip(K, A):
            r_ = v if k in ('ch', 'hd') else (v if k[1] == 'L' else -v); key(J[k], f, rotation_euler=(0, D(r_), 0))
    for e in J.values():
        ease_all(e)
    cyl('chk', 0.07, 0.45, (0, 0, -1.1), ck, (0, 0, 0), 0.02, J['eL'])
    snap_on(spot('key', (-4, -8.5, 7), (0.3, 1, 0.3), 1, '#FFE9C8', 62, 0.8), 4200, 160, 14); snap_on(spot('fig', (6.5, -6, 5), (3.7, -0.5, 0), 1, '#FFD29A', 36, 0.6), 1700, 60, 18); snap_on(spot('rim', (7, 0.9, 5), (3.6, -0.5, 0.6), 1, '#8FB8FF', 60), 900, 60, 18); fly_in()


def t_monster():
    """Three stacked statue pieces, marble, bronze and jade, spin and stop on the wrong neighbours."""
    st2 = hall('#1C3326', '#294A38', 0.18); st = stone_mat('st', '#5F6F66', '#A3B0A4'); carved('MIX-UP MONSTER', 0.98, 9.2, 1.45, -2.35, st, st2); mb, bz, jd, rd = stone_mat('mb', '#B9B0A4', '#EFE9DD', 2.4, 0.15), glaze(stone_mat('bz', '#6B4420', '#C48A42', 4, 0.15), 0.32, 0.85), glaze(stone_mat('jd', '#1C6A4A', '#4FB184', 2.4, 0.1), 0.22), glaze(stone_mat('rs', '#7A1826', '#B83A44', 3, 0.1), 0.3); bk = glaze(mat('bk', '#0B0A0E', 0.1), 0.08); gl = shine('ey', '#FFC23D', 0.2, 0, 1.0); lit(gl, [(0, 0), (64, 0), (66, 3), (68, 0.5), (71, 2.4)])
    def spin(nm, z, f, turns, face0):
        g = link(nm, None); g.location = (0, -0.1, z); g.rotation_mode = 'XYZ'; key(g, 0, rotation_euler=(0, 0, D(-360 * turns))); key(g, f - 4, rotation_euler=(0, 0, D(-14))); key(g, f, rotation_euler=(0, 0, D(7))); key(g, f + 5, rotation_euler=(0, 0, D(-2))); key(g, f + 9, rotation_euler=(0, 0, 0)); ease_all(g); return g
    h, b, l = spin('hd', 1.85, 46, 1.5, 0), spin('bd', 0.42, 55, 1.25, 0), spin('lg', -0.98, 64, 1.0, 0)
    for nm, g, z in (('p1', h, -0.68), ('p2', b, -0.68)):
        cyl(nm, 0.95, 0.1, (0, 0, z), metal('rg', '#C9953A', 0.25), (0, 0, 0), 0.03, g)
    # head: marble, one big eye, horns, teeth
    ball('h0', 1, (0, 0, 0), mb, h).scale = (1.05, 0.85, 0.72); ball('h1', 0.33, (0, -0.68, 0.16), shine('wh', '#F6F1E4', 0.1), h); ball('h2', 0.17, (0, -0.93, 0.17), gl, h); ball('h3', 0.08, (0, -1.07, 0.17), bk, h); br_ = torus('h4', 0.36, 0.07, (0, -0.72, 0.17), mb, (PI / 2, 0, 0), h)
    for q in (-1, 1):
        tube('hn%d' % q, [(q * (0.7 + 0.75 * math.sin(t * 0.17)), 0, 0.4 + 0.085 * t) for t in range(10)], 0.13, rd).parent = h; ball('hb%d' % q, 0.13, (q * 1.45, 0, 1.17), gl, h); ball('er%d' % q, 1, (q * 1.1, 0, 0.02), mb, h).scale = (0.28, 0.12, 0.2)
    slab('mo', [(-0.5, 0.0), (0.5, 0.0), (0.36, -0.2), (-0.36, -0.2)], 0.1, bk, h, (0, -0.74, -0.2), 0.02)
    for i in range(5):
        cone('tt%d' % i, 0.075, 0.18, (-0.34 + i * 0.17, -0.82, -0.27), shine('wh2', '#FFF8E6', 0.2), (PI, 0, 0), h, 0, 12)
    # body: a bronze barrel with rivets, a dial and tentacle arms
    cyl('b0', 0.95, 1.2, (0, 0, 0), bz, (0, 0, 0), 0.18, b); torus('b1', 0.96, 0.05, (0, 0, 0.35), metal('rg2', '#C9953A', 0.25), (0, 0, 0), b); torus('b2', 0.96, 0.05, (0, 0, -0.35), metal('rg3', '#C9953A', 0.25), (0, 0, 0), b); cyl('b3', 0.3, 0.14, (0, -0.93, 0), mat('dl', '#F3EAD4', 0.4), parent=b); rbox('b4', (0.04, 0.04, 0.24), (0.05, -1.02, 0.07), rd, 0.01, b)
    for i in range(14):
        t = i * 2 * PI / 14; [ball('rv%d%d' % (i, q), 0.05, (0.97 * math.cos(t), 0.97 * math.sin(t), q * 0.5), bz, b) for q in (-1, 1)]
    for q in (-1, 1):
        P = [(q * (0.9 + 0.13 * t), -0.04 * t, 0.15 + 0.5 * math.sin(t * 0.42) * (1 + t * 0.03)) for t in range(16)]; tube('ar%d' % q, P, 0.15, jd).parent = b; [ball('sk%d%d' % (q, t), 0.06, (P[t][0], P[t][1] - 0.14, P[t][2]), mat('sk', '#BFE8D0', 0.4), b) for t in range(2, 15, 2)]; ball('ah%d' % q, 0.2, P[-1], jd, b)
    # legs: jade dinosaur feet and a tail
    ball('l0', 1, (0, 0, 0.4), jd, l).scale = (0.95, 0.8, 0.5)
    for q in (-1, 1):
        ball('l1%d' % q, 1, (q * 0.55, -0.1, -0.05), jd, l).scale = (0.42, 0.45, 0.55); ball('l2%d' % q, 1, (q * 0.62, -0.4, -0.45), jd, l).scale = (0.45, 0.62, 0.2)
        for i in range(3):
            cone('cw%d%d' % (q, i), 0.09, 0.26, (q * 0.62 + (i - 1) * 0.25, -1.02, -0.5), shine('wh3', '#FFF3D8', 0.2), (D(90), 0, 0), l, 0, 12)
    tube('tl', [(0.5 + 0.18 * t, 0.5, -0.1 - 0.35 * math.sin(t * 0.3) + 0.02 * t * t * 0.4) for t in range(12)], 0.17, jd).parent = l
    snap_on(spot('key', (-4, -8, 8), (0, 0, 0.3), 1, '#FFE4B8', 48), 4200, 120, 14); snap_on(spot('rim', (4, 4.5, 6.5), (0, 0, 0.8), 1, '#8FFFC4', 66), 2400, 300, 14); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#3FD48A', 80, 1.0), 1500, 180, 14); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.35), 1, '#FFD98A', 54, 0.8), 1200, 0, 57); fly_in()


def t_debate():
    """A thick rope pulled tight between two bronze fists; the red flag in the middle jerks one way, then the other."""
    st2 = hall('#3A2414', '#54361F', 0.18); st = stone_mat('st', '#7F7264', '#BCAD98'); carved('ROPE A POINT', 1.18, 9.0, 1.7, -2.15, st, st2); rp = [stone_mat('rp%d' % i, *c, 14, 0.6) for i, c in enumerate((('#8A6436', '#C79A5E'), ('#9C7443', '#D9AE72'), ('#7A562C', '#B98B50')))]; g = link('rope', None); g.location = (0, -0.2, 0.75); g.rotation_mode = 'XYZ'
    for s in range(3):
        tube('st%d' % s, [(-7.5 + i * 0.06, 0.17 * math.cos(i * 0.21 + s * 2 * PI / 3), 0.17 * math.sin(i * 0.21 + s * 2 * PI / 3)) for i in range(251)], 0.185, rp[s]).parent = g
    bz = glaze(stone_mat('bz', '#6B4420', '#C48A42', 4, 0.15), 0.32, 0.85); pt = glaze(stone_mat('pt', '#31564C', '#7FA893', 4, 0.15), 0.4, 0.8)
    for q in (-1, 1):   # a fist each side: four knuckles over the rope, a thumb, a forearm off the screen
        m = bz if q < 0 else pt; h = link('fs%d' % q, None); h.parent = g; h.location = (q * 3.35, 0, 0); ball('pm%d' % q, 1, (0, 0.28, 0.0), m, h).scale = (0.72, 0.5, 0.66)
        for i in range(4):
            x = (i - 1.5) * 0.33; tube('fg%d%d' % (q, i), [(x, 0.45 - 0.0 + 0.5 * math.cos(t), 0.5 * math.sin(t)) if False else (x + 0.03 * math.sin(t), 0.02 + 0.5 * math.cos(t), 0.5 * math.sin(t)) for t in [D(60 + j * 16) for j in range(15)]], 0.17, m).parent = h; ball('fk%d%d' % (q, i), 0.19, (x, -0.22, 0.45), m, h)
        tb_ = ball('tb%d' % q, 1, (-q * 0.3, -0.5, -0.42), m, h); tb_.scale = (0.42, 0.17, 0.18); tb_.rotation_euler = (0, D(q * 20), 0); c = cone('fa%d' % q, 0.62, 4.6, (q * 2.75, 0.5, -0.75), m, (0, D(q * 108), D(q * 4)), h, 0.44, 40); cyl('cf%d' % q, 0.6, 0.35, (q * 1.15, 0.38, -0.24), metal('cg%d' % q, '#E0B04A', 0.22), (0, D(q * 108), 0), 0.06, h)
    rd = stone_mat('rd', '#B5121F', '#E5303A', 6, 0.15); cyl('kn', 0.42, 0.34, (0, 0, 0), rd, (0, D(90), 0), 0.12, g); F_ = link('fl', None); F_.parent = g; F_.rotation_mode = 'XYZ'; slab('fg', [(-0.3, 0), (0.3, 0), (0.46, -1.35), (0, -1.0), (-0.46, -1.35)], 0.05, rd, F_, (0, -0.3, -0.2), 0.02)
    for f, x, r_ in ((0, 0, 0), (26, 0, 0), (31, -1.0, 1.2), (36, -0.85, 0), (42, 0.9, -1.4), (47, 0.75, 0), (52, -0.7, 1.0), (57, -0.55, 0), (63, 0.35, -0.6), (70, 0, 0)):
        key(g, f, location=(x, -0.2, 0.75 + abs(r_) * 0.06), rotation_euler=(0, D(r_), 0)); key(F_, f + 2, rotation_euler=(0, D(r_ * 24), 0))
    ease_all(g); ease_all(F_); rn = random.Random(4); dm = mat('dust', '#E9C994', 0.9)
    for i in range(60):
        o = ball('du%d' % i, rn.uniform(0.012, 0.035), (0, 0, 0), dm); f = (28, 38, 49)[i % 3] + rn.randrange(4); x = rn.uniform(-2.6, 2.6); key(o, f, location=(x, -0.4, 0.75), scale=(0.01,) * 3); key(o, f + 2, scale=(1, 1, 1)); key(o, f + 24, location=(x + rn.uniform(-0.8, 0.8), -1 + rn.uniform(-0.5, 0.5), rn.uniform(-1.2, 0.2)), scale=(0.4,) * 3); key(o, f + 30, scale=(0.001,) * 3); ease_all(o)
    snap_on(spot('key', (-4, -8, 8), (0, 0, 0.3), 1, '#FFE0B0', 56), 4600, 150, 14); snap_on(spot('rim', (3.9, 5, 6.5), (0, 0, 0.8), 1, '#FFB070', 75), 2600, 300, 14); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#FF9A3C', 80, 1.0), 1900, 200, 14); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.15), 1, '#FFD98A', 52, 0.8), 1200, 0, 57); fly_in()


def t_knockout():
    """A back alley at night: the stage door bursts open and the letters are thrown out on to the pavement."""
    hall('#17141F', '#221D2E', 0.10, False); rn = random.Random(12); B = [stone_mat('bk%d' % i, *c, 2.5, 0.5) for i, c in enumerate((('#3A2026', '#5A323A'), ('#45262C', '#663A42'), ('#301A20', '#4E2A32')))]
    for i in range(14):
        for j in range(16):
            x, z = (j - 7.5 + (i % 2) * 0.5) * 1.12, -2.75 + i * 0.5
            if not (abs(x) < 1.95 and z < 2.2):
                rbox('b%d_%d' % (i, j), (1.06, 0.4, 0.44), (x, 2.4, z), B[rn.randrange(3)], 0.03, sub=False)
    for q in (-1, 1):
        rbox('jm%d' % q, (0.4, 0.8, 5.0), (q * 1.6, 2.3, -0.5), stone_mat('jmb', '#4E4A55', '#7A7480', 2) if q < 0 else bpy.data.materials['jmb'], 0.05, sub=False)
    rbox('lt', (4.0, 0.8, 0.5), (0, 2.3, 2.15), bpy.data.materials['jmb'], 0.05, sub=False); gw = flat_mat('gw', '#FFB04A', 1); lit(gw, [(0, 0.0), (30, 0.0), (33, 2.2), (89, 1.6)]); pw = stone_mat('pw', '#8A4A20', '#C47A3A', 1.2, 0.2)
    for q in (-1, 1):
        rbox('cw%d' % q, (0.2, 5, 5.2), (q * 1.65, 5.2, -0.5), pw, 0.02, sub=False)
    rbox('ce', (3.4, 0.2, 5.2), (0, 7.7, -0.5), pw, 0.02, sub=False); rbox('cc', (3.4, 5, 0.2), (0, 5.2, 2.1), pw, 0.02, sub=False); rbox('cr', (1.5, 5.2, 0.06), (0, 5.2, -2.95), stone_mat('crp', '#6A0F1C', '#A01C2C', 6, 0.3), 0.02, sub=False); ball('bul', 0.2, (0, 5.4, 1.5), gw); cyl('flx', 0.02, 0.6, (0, 5.4, 1.85), gw, (0, 0, 0), 0)
    steel = glaze(stone_mat('ds', '#7A1A20', '#A82A30', 3, 0.15), 0.4)
    for q in (-1, 1):
        d = link('dr%d' % q, None); d.location = (q * 1.4, 2.15, -0.5); d.rotation_mode = 'XYZ'; rbox('dp%d' % q, (1.38, 0.14, 4.8), (-q * 0.7, 0, 0), steel, 0.03, d, sub=False); rbox('db%d' % q, (1.0, 0.1, 0.1), (-q * 0.7, -0.15, -0.2), metal('br%d' % q, '#C9CED6', 0.25), 0.03, d, sub=False); cyl('dw%d' % q, 0.36, 0.08, (-q * 0.7, -0.05, 1.3), gw, bevel=0.02, parent=d); key(d, 29, rotation_euler=(0, 0, 0)); key(d, 33, rotation_euler=(0, 0, D(q * 128))); key(d, 37, rotation_euler=(0, 0, D(q * 104))); key(d, 42, rotation_euler=(0, 0, D(q * 112))); ease_all(d)
    l = lamp('in', (0, 5.4, 1.3), (0, 0, 0), 0.9, '#FFB45A', 1); [(setattr(l.data, 'energy', v), l.data.keyframe_insert('energy', frame=f)) for f, v in ((0, 0), (30, 0), (33, 700), (40, 420), (89, 380))]
    M = [shine('lm%d' % i, c, 0.3, 0.1, 0.22) for i, c in enumerate(('#FFC02E', '#FFF1D6', '#FF5A4E'))]
    for w_, t, sz, z, f0 in ((0, 'OUT YOU', 2.15, 1.2, 33), (2, 'GO', 3.0, -1.35, 47)):
        o = word('mz', t, sz, (0, 0, 0), M[w_], 0.2); bpy.context.view_layer.update(); W = o.dimensions.x; bpy.data.objects.remove(o); ws = []
        for ch in t:
            if ch == ' ':
                ws.append(0.35); continue
            o = word('mz', ch, sz, (0, 0, 0), M[w_], 0.2); bpy.context.view_layer.update(); ws.append(o.dimensions.x); bpy.data.objects.remove(o)
        gap = 0.16; x = -(sum(ws) + gap * (len(t) - 1)) / 2
        for i, ch in enumerate(t):
            X = x + ws[i] / 2; x += ws[i] + gap
            if ch == ' ':
                continue
            g = link('g%d%d' % (w_, i), None); g.rotation_mode = 'XYZ'; c = word('c%d%d' % (w_, i), ch, sz, (0, 0, 0), M[w_ or (1 if i > 3 else 0)], 0.2); c.parent = g; f = f0 + i * 2; tl = (-6, 4, -3, 0, 5, -5, 7, -4, 8, 11)[w_ * 3 + i + (1 if w_ else 0)]; key(g, f, location=(0, 3.6, -1.2), scale=(0.05,) * 3, rotation_euler=(D(-200), D(120), 0)); key(g, f + 6, location=(X * 0.8, -2.6, z + 1.1), scale=(0.95,) * 3, rotation_euler=(D(-60), D(30), 0)); key(g, f + 11, location=(X, -1.4, z), scale=(1,) * 3, rotation_euler=(D(6), D(-tl), 0)); key(g, f + 15, location=(X, -1.4, z + 0.2), rotation_euler=(0, D(tl * 1.5), 0)); key(g, f + 19, location=(X, -1.4, z), rotation_euler=(0, D(tl), 0)); ease_all(g)
    mist(9, 0.6, -2.6, '#8FA0D8', 0.07, 5); cyl('lp', 0.3, 0.3, (4.6, 1.8, 2.6), metal('lpm', '#3A3A44', 0.4), (0, 0, 0), 0.05); snap_on(spot('alley', (4.6, 1.0, 2.5), (4.2, 1.6, -3), 1, '#8FB8FF', 80, 0.9), 500, 120, 12); snap_on(spot('key', (-4.5, -9, 6.5), (0, -1.2, -0.2), 1, '#FFE6C0', 46, 0.8), 3600, 60, 34); snap_on(spot('k2', (6, -7, 1), (0, -1.2, -0.4), 1, '#7F9CFF', 50, 0.8), 900, 40, 34); fly_in()


def t_deepcut():
    """A cliff of layered rock. The name is cut right into it, and the deeper it goes the more it glitters."""
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#1F2140'); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.14; rn = random.Random(31); C = (('#8A5A3A', '#B98257'), ('#5F3B2C', '#8A5A42'), ('#A37A4E', '#CFA66E'), ('#4B3038', '#70495038'[:7]), ('#6E4636', '#9A6A50'), ('#34283A', '#54415A'), ('#7F5540', '#AE7C5C'))
    z = 3.9
    cuts = []
    for t, cz in (('DEEP', 1.32), ('CUT', -1.32)):
        c = word('cut' + t, t, 1, (0, 0, cz), mat('dk' + t, '#120E1C', 0.95), 0.9); c.data.bevel_depth = 0; fit(c, None, 2.15); [o.select_set(False) for o in list(bpy.context.selected_objects)]; c.select_set(True); bpy.context.view_layer.objects.active = c; bpy.ops.object.convert(target='MESH'); c.hide_render = True; key(c, 22, location=(0, -2.2, cz)); key(c, 50, location=(0, -0.2, cz)); ease_all(c); cuts.append(c)
    i = 0
    while z > -3.9:   # the layers, each a wavy slab
        h_ = rn.uniform(0.45, 0.95); rk = stone_mat('ly%d' % i, *C[i % 7], 2.4, 0.7); n = 60; top, bot = z, z - h_; ph, ph2 = i * 1.3, (i + 1) * 1.3
        def wv(x, p_):
            return 0.12 * math.sin(x * 0.8 + p_) + 0.05 * math.sin(x * 2.3 + p_ * 2)
        pts = [(-8 + k * 16 / n, bot + wv(-8 + k * 16 / n, ph2)) for k in range(n + 1)] + [(8 - k * 16 / n, top + wv(8 - k * 16 / n, ph)) for k in range(n + 1)]
        s = slab('ls%d' % i, pts, 1.6, rk, None, (0, 0.55 + rn.uniform(-0.07, 0.07), 0), 0)
        for c in cuts:
            b = s.modifiers.new('b' + c.name, 'BOOLEAN'); b.operation, b.object, b.solver = 'DIFFERENCE', c, 'EXACT'
        z -= h_; i += 1
    rbox('bkp', (18, 0.2, 9), (0, 1.5, 0), stone_mat('dkr', '#1A1024', '#3A2450', 2, 0.6), 0.01, sub=False); G = []
    for k, (c1, e) in enumerate((('#B45CFF', 1), ('#39D8FF', 1), ('#FFB52E', 1))):
        m = glaze(shine('gm%d' % k, c1, 0.08, 0.1, 1), 0.08); lit(m, [(0, 0), (40, 0), (50, 2.4), (56, 0.8), (64, 1.5), (89, 1.2)]); G.append(m)
    for k in range(620):   # crystals growing from the back of the cut
        x, zz = rn.uniform(-4.6, 4.6), rn.uniform(-2.6, 2.6); L_ = rn.uniform(0.2, 0.75); o = cone('cr%d' % k, rn.uniform(0.1, 0.2), L_, (x, 0.78 - L_ / 2, zz), G[0 if x < -1.3 + rn.uniform(-1, 1) else 1 if x < 1.6 + rn.uniform(-1, 1) else 2], (D(90) + rn.uniform(-0.5, 0.5), 0, rn.uniform(-0.5, 0.5)), None, 0, 6, False)
    for k, (x, c1) in enumerate(((-3, '#B45CFF'), (0, '#39D8FF'), (3, '#FFB52E'))):
        for zz in (1.3, -1.3):
            l = bpy.data.lights.new('gl%d%g' % (k, zz), 'POINT'); l.color, l.shadow_soft_size = srgb(c1)[:3], 0.3; lo = link('gl%d%g' % (k, zz), l); lo.location = (x * (1 if zz > 0 else 0.8), 0.35, zz); [(setattr(l, 'energy', v), l.keyframe_insert('energy', frame=f)) for f, v in ((0, 0), (40, 0), (50, 90), (56, 30), (64, 60), (89, 50))]
    chp = stone_mat('chp', '#6E4636', '#A8764F', 4, 0.5)
    for k in range(46):   # chips fly as it cuts
        o = rock('ch%d' % k, rn.uniform(0.05, 0.15), chp, None, k % 9); o.rotation_mode = 'XYZ'; f = rn.randrange(24, 48); x, zz = rn.uniform(-4, 4), rn.uniform(-2.2, 2.4); key(o, f, location=(x, 0.2, zz), scale=(0.001,) * 3); key(o, f + 1, scale=(1, 1, 1)); key(o, f + 10, location=(x + rn.uniform(-1, 1), -2.5, zz + 0.4), rotation_euler=(3, 2, 1)); key(o, f + 26, location=(x + rn.uniform(-1.6, 1.6), -4, -4.8), rotation_euler=(9, 5, 3)); ease_all(o)
    snap_on(spot('key', (-6, -7, 7), (0, 0, 0), 1, '#FFE0B4', 66, 0.8), 3400, 160, 12); snap_on(spot('k2', (7, -6, -2), (0, 0, 0), 1, '#7F8CFF', 66, 0.9), 1000, 80, 12); fly_in()


# ---- batch 5 --------------------------------------------------------------------------------------------------------

def t_spin():
    """Old glass light bulbs on cords in the dark; the glowing wire in each one is a letter, and they come on one by one."""
    hall('#1A1418', '#2A2026', 0.10, False); wl = stone_mat('wl', '#2A1F22', '#43333A', 1.0, 0.4); rbox('wall', (30, 0.4, 14), (0, 3.0, 1), wl, 0.01, sub=False); gl = mat('gls', '#FFE9C8', 0.03, 0, 0.09); br, cd = metal('br', '#A87428', 0.3), mat('cd', '#0E0B0D', 0.7); rn = random.Random(5); k = 0
    for t, z, r_, dx in (('FLICKER', 1.15, 0.73, 1.53), ('PHRASE', -1.45, 0.73, 1.6)):
        for i, ch in enumerate(t):
            x = (i - (len(t) - 1) / 2) * dx; zz = z + 0.13 * (-1) ** i; g = link('g%d' % k, None); g.location = (x, 0, 6.5); g.rotation_mode = 'XYZ'; b = ball('gb%d' % k, r_, (0, 0, zz - 6.5), gl, g); b.scale = (1, 1, 1.08); no_light(b); cone('gn%d' % k, 0.46, 0.4, (0, 0, zz - 6.5 + r_ * 1.0), gl, (0, 0, 0), g, 0.26, 32)
            cyl('cp%d' % k, 0.28, 0.42, (0, 0, zz - 6.5 + r_ * 1.0 + 0.36), br, (0, 0, 0), 0.06, g); [torus('cr%d%d' % (k, q), 0.285, 0.03, (0, 0, zz - 6.5 + r_ + 0.24 + q * 0.11), br, (0, 0, 0), g) for q in range(3)]; cyl('cc%d' % k, 0.035, 12, (0, 0, zz - 6.5 + r_ + 6.5), cd, (0, 0, 0), 0, g)
            f = 18 + k * 3; K = [(0, 0.03), (f, 0.03), (f + 1, 5), (f + 2, 0.2), (f + 4, 0.2), (f + 5, 7), (f + 9, 4.2)]
            if k in (2, 8):
                K += [(72, 4.2), (73, 0.2), (75, 4.6), (76, 0.3), (78, 4.2)]
            m = flat_mat('fm%d' % k, '#FFA53A', 1); lit(m, K); w = word('w%d' % k, ch, 1.12, (0, 0, zz - 6.52), m, 0.0); w.data.offset = -0.035; w.data.bevel_depth = 0.03; w.data.extrude = 0.02; w.parent = g; cyl('st%d' % k, 0.03, 0.4, (0, 0, zz - 6.5 + r_ * 0.78), br, (0, 0, 0), 0, g)
            l = bpy.data.lights.new('pl%d' % k, 'POINT'); l.color, l.shadow_soft_size = srgb('#FF9A3A')[:3], 0.35; lo = link('pl%d' % k, l); lo.location = (0, 0.9, zz - 6.5); lo.parent = g
            for ff, v in K:
                l.energy = v * 9; l.keyframe_insert('energy', frame=ff)
            a_ = rn.uniform(0.5, 1.1)
            for ff in range(0, 96, 12):
                key(g, ff, rotation_euler=(0, D(a_ * math.sin(ff * 0.11 + k)), 0))
            k += 1
    spot('rim', (-6, -6, 6), (0, 0, 0), 420, '#8FB0FF', 70, 0.9); fly_in()


def t_letters():
    """An old typewriter hammers the name on to a fresh sheet, letter by letter."""
    hall('#1C2A26', '#2A3E38', 0.16, False); bk = glaze(stone_mat('bk', '#10191C', '#1C2B30', 9, 0.15), 0.22); ch = metal('ch', '#C9CED6', 0.22); gd = metal('gd', '#C9953A', 0.25); pp = stone_mat('pp', '#DDD2B8', '#F7F0DC', 9, 0.06); ink, rd = mat('ink', '#16121C', 0.8), mat('rdk', '#A81420', 0.7); ky = mat('ky', '#F1E8D2', 0.35)
    rbox('desk', (16, 5, 0.5), (0, 0, -3.35), wood_mat('wd', '#33190D', '#683C20', 1.0, 0.35), 0.04, sub=False); pg = link('pg', None); pg.rotation_mode = 'XYZ'; rbox('sheet', (7.6, 0.04, 5.6), (0, 0.5, 1.45), pp, 0.01, pg, sub=False)
    for i in range(6):
        rbox('rl%d' % i, (6.9, 0.01, 0.015), (0, 0.475, 3.3 - i * 0.85), mat('rul', '#9FB4C0', 0.9) if i == 0 else bpy.data.materials['rul'], 0.001, pg, sub=False)
    key(pg, 0, location=(0, 0, -2.4)); key(pg, 14, location=(0, 0, -2.4)); key(pg, 20, location=(0, 0, -1.25)); key(pg, 43, location=(0, 0, -1.25)); key(pg, 47, location=(0, 0, 0.0)); ease_all(pg)
    f = 22; fr = {}
    for t, z, w_ in (('LETTER', 2.35, 6.4), ('LISTS', 0.75, 5.4)):
        ws = []
        for c in t:
            o = word('mz', c, 1.75, (0, 0, 0), ink, 0.01); bpy.context.view_layer.update(); ws.append(o.dimensions.x); bpy.data.objects.remove(o)
        gap = 0.14; x = -(sum(ws) + gap * (len(t) - 1)) / 2; f = 22 if t == 'LETTER' else 50
        for i, c in enumerate(t):
            o = word('t%s%d' % (t, i), c, 1.75, (x + ws[i] / 2, 0.47, z + (0.04 if i % 2 else -0.02)), ink if t == 'LETTER' else rd, 0.004); x += ws[i] + gap; o.parent = pg; o.data.bevel_depth = 0; key(o, f - 1, scale=(0.001,) * 3); key(o, f, scale=(1.05, 1.05, 1)); key(o, f + 2, scale=(1, 1, 1)); ease_all(o); fr[f] = 1; f += 3
    cr = link('cr', None); cr.rotation_mode = 'XYZ'; cyl('rol', 0.36, 8.6, (0, 0.15, -1.2), bk, (0, D(90), 0), 0.05, cr); cyl('bar', 0.05, 7.8, (0, -0.28, -0.92), ch, (0, D(90), 0), 0, cr)
    for q in (-1, 1):
        cyl('kn%d' % q, 0.42, 0.4, (q * 4.5, 0.15, -1.2), bk, (0, D(90), 0), 0.08, cr); torus('kr%d' % q, 0.42, 0.04, (q * 4.35, 0.15, -1.2), gd, (0, D(90), 0), cr); cyl('rw%d' % q, 0.2, 0.2, (q * 2.4, -0.3, -0.86), ch, (0, D(90), 0), 0.03, cr)
    tube('lev', [(-4.3, 0, -1.0), (-4.7, -0.3, -0.5), (-5.2, -0.6, -0.2)], 0.06, ch).parent = cr
    for ff in sorted(fr):
        key(cr, ff - 1, location=(0, 0, 0)); key(cr, ff, location=(0.0, 0, 0.05)); key(cr, ff + 1, location=(0, 0, 0))
    ease_all(cr); rbox('body', (8.2, 1.6, 1.2), (0, -0.5, -2.2), bk, 0.28, sub=False); rbox('lip', (8.6, 2.4, 0.4), (0, -1.1, -2.95), bk, 0.15, sub=False); rbox('trim', (6.6, 0.05, 0.07), (0, -1.32, -1.82), gd, 0.02, sub=False); rows, n = ('QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'), 0; hit = sorted(fr)
    for r_, row in enumerate(rows):
        for i, c in enumerate(row):
            g = link('k%d%d' % (r_, i), None); g.location = ((i - (len(row) - 1) / 2) * 0.66, -1.5 - r_ * 0.42, -1.98 - r_ * 0.33); g.scale = (0.8,) * 3; g.rotation_euler = (D(58), 0, 0); cyl('kc%d%d' % (r_, i), 0.27, 0.1, (0, 0, 0), ky, (0, 0, 0), 0.03, g, 28); torus('kt%d%d' % (r_, i), 0.275, 0.035, (0, 0, 0.02), ch, (0, 0, 0), g); o = word('kl%d%d' % (r_, i), c, 0.3, (0, 0, 0.06), ink, 0.002); o.rotation_euler = (0, 0, 0); o.parent = g; b = g.location.copy()
            for h_, cc in zip(hit, 'LETTERLISTS'):
                if cc == c:
                    key(g, h_ - 2, location=b); key(g, h_, location=b + Vector((0, 0.05, -0.16))); key(g, h_ + 2, location=b)
            ease_all(g) if g.animation_data else None
    snap_on(spot('key', (-4.5, -8.5, 7), (0, 0.2, 0.6), 1, '#FFF3DC', 58, 0.8), 6200, 140, 14); snap_on(spot('low', (2, -8, 1), (0, -1.6, -2.4), 1, '#FFD59A', 50, 0.8), 800, 60, 16); snap_on(spot('rim', (5, 4, 6), (0, 0, 0), 1, '#8FD8FF', 70), 1800, 200, 14); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#2FB88F', 80, 1.0), 1400, 160, 14); fly_in()


def t_tower():
    """Ten slabs of stone drop into a tower, ten at the bottom, and a gold number one lands on top."""
    st2 = hall('#2B2148', '#41336A', 0.2); st = stone_mat('st', '#7C7690', '#B9B2C8'); carved('TOP OF THE LIST', 1.0, 9.2, 1.45, -2.35, st, st2); M = [stone_mat('m%d' % i, *c, 2.4, 0.2) for i, c in enumerate((('#8F8A9E', '#CFC9D8'), ('#5B4B86', '#8D7BC0'), ('#3E6A7A', '#74A7B6')))]; gd = glaze(stone_mat('gd', '#C08A2A', '#FFD26E', 4, 0.1), 0.25, 0.7); z = -1.62; rn = random.Random(9); nm = mat('nm', '#17122A', 0.8)
    for i in range(9):
        n = 10 - i; W, H = 6.6 - i * 0.56, 0.37; g = link('s%d' % i, None); g.rotation_mode = 'XYZ'; rbox('sb%d' % i, (W, 1.7 - i * 0.07, H - 0.02), (0, 0, 0), M[i % 3], 0.05, g, sub=False); o = word('n%d' % i, str(n), 0.31, (0, -0.86 + i * 0.035, 0), nm, 0.01); o.parent = g; f = 20 + i * 3; t = rn.uniform(-5, 5); L_ = Vector((rn.uniform(-0.06, 0.06), -0.2, z + H / 2)); key(g, f, location=L_ + Vector((0, 0, 7)), rotation_euler=(0, D(t * 2), 0)); key(g, f + 6, location=L_, rotation_euler=(0, D(t * 0.3), 0)); key(g, f + 9, location=L_ + Vector((0, 0, 0.1)), rotation_euler=(0, D(-t * 0.2), 0)); key(g, f + 12, location=L_, rotation_euler=(0, 0, 0)); ease_all(g); z += H
    g = link('one', None); g.rotation_mode = 'XYZ'; o = word('on', '1', 1.75, (0, 0, 0), gd, 0.26); o.parent = g; L_ = Vector((0, -0.2, z + 0.62)); key(g, 54, location=L_ + Vector((0, 0, 6)), rotation_euler=(0, 0, D(-200))); key(g, 62, location=L_, rotation_euler=(0, 0, D(-20))); key(g, 65, location=L_ + Vector((0, 0, 0.16)), rotation_euler=(0, 0, 0)); key(g, 68, location=L_, rotation_euler=(0, 0, D(6))); key(g, 89, rotation_euler=(0, 0, D(-6))); ease_all(g)
    snap_on(spot('key', (-4.2, -8, 8), (0, 0, 0.3), 1, '#FFE8C4', 50), 4400, 140, 14); snap_on(spot('one', (2.2, -6, 6.5), (0, -0.2, 2.4), 1, '#FFD27A', 22, 0.6), 2200, 0, 58); snap_on(spot('rim', (4, 5, 6.5), (0, 0, 0.8), 1, '#9F8FFF', 70), 2400, 300, 14); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#8A6BFF', 80, 1.0), 1700, 180, 14); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.35), 1, '#FFD98A', 54, 0.8), 1200, 0, 57); fly_in()


def t_lineup():
    """Five polished stone spheres in a muddle roll past each other until they stand in order, small to large."""
    st2 = hall('#12303A', '#1D4652', 0.18); wd = wood_mat('wd', '#33190D', '#6E4122', 1.0, 0.35); carved('SORT IT OUT', 1.22, 9.2, 1.7, -2.0, wd, wood_mat('w2', '#1F0F08', '#3C2012', 1.0, 0.4)); M = [glaze(stone_mat('sp%d' % i, *c, sc_, 0.03), 0.12, m_) for i, (c, sc_, m_) in enumerate(((('#B87A1E', '#FFD06A'), 3, 0.85), (('#7A1020', '#E0364A'), 2.6, 0), (('#0F5A48', '#4FD0A0'), 2.2, 0), (('#1E3C9C', '#5F92F0'), 2.0, 0), (('#CFC8C0', '#FFFFFF'), 1.8, 0)))]
    R = (0.38, 0.55, 0.72, 0.9, 1.1); Z0 = -1.15; X = (-3.95, -2.75, -1.2, 0.7, 3.0); o_ = (3, 0, 4, 1, 2); slot = (-3.7, -1.85, 0.0, 1.85, 3.7)
    for i, r_ in enumerate(R):
        s0 = slot[o_.index(i)]; b = ball('b%d' % i, r_, (0, 0, 0), M[i]); b.rotation_mode = 'XYZ'; y1 = -0.75 if i % 2 else 0.55; f = 34 + (i * 3) % 7; key(b, 0, location=(s0, -0.1, Z0 + r_), rotation_euler=(0, 0, 0)); key(b, f, location=(s0, -0.1, Z0 + r_), rotation_euler=(0, 0, 0)); key(b, f + 9, location=((s0 + X[i]) / 2, y1 if abs(X[i] - s0) > 1 else -0.1, Z0 + r_)); key(b, f + 18, location=(X[i] + (0.1 if X[i] > s0 else -0.1), -0.1, Z0 + r_)); key(b, f + 23, location=(X[i], -0.1, Z0 + r_), rotation_euler=(0, (X[i] - s0) / r_, 0)); ease_all(b)
    snap_on(spot('key', (-4.5, -8, 8), (0, 0, -0.3), 1, '#FFE8C4', 54, 0.6), 4400, 140, 14); snap_on(lamp('sf', (3, -5, 5), (45, 0, 25), 2.5, '#FFFFFF', 1), 180, 8, 14); snap_on(spot('rim', (4, 5, 6.5), (0, 0, 0), 1, '#7FD8FF', 70), 2600, 300, 14); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#2BB7C9', 80, 1.0), 1700, 180, 14); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.0), 1, '#FFD98A', 54, 0.8), 1200, 0, 57); fly_in()


def t_auction():
    """An auctioneer's hammer swings out of the dark and cracks down once. The name jumps out of the wood."""
    hall('#3A1C14', '#54291D', 0.16, False); wd, w3 = wood_mat('wd', '#33190D', '#6E4122', 1.0, 0.35), wood_mat('w3', '#5A2410', '#A4532A', 1.6, 0.2); carved('GOING ONCE', 1.25, 9.2, 1.7, -2.1, wd, wood_mat('w2', '#1F0F08', '#3C2012', 1.0, 0.4), 50); gd = metal('gd', '#D9A441', 0.22); cyl('blk', 1.25, 0.42, (-1.1, -0.1, -1.04), w3, (0, 0, 0), 0.1); torus('blr', 1.25, 0.05, (-1.1, -0.1, -1.0), gd, (0, 0, 0))
    g = link('gv', None); g.location = (3.6, -0.1, -0.2); g.rotation_mode = 'XYZ'; hd = link('hd', None); hd.parent = g; hd.location = (-4.7, 0, 0.22); cyl('h0', 0.66, 1.25, (0, 0, 0), w3, (0, 0, 0), 0.06, hd)
    for q in (-1, 1):
        cyl('h1%d' % q, 0.82, 0.4, (0, 0, q * 0.72), w3, (0, 0, 0), 0.13, hd); torus('h2%d' % q, 0.68, 0.06, (0, 0, q * 0.48), gd, (0, 0, 0), hd)
    cyl('h3', 0.7, 0.22, (0, 0, 0), gd, (0, 0, 0), 0.05, hd); cone('h4', 0.16, 4.6, (2.7, 0, 0), w3, (0, D(90), 0), hd, 0.24, 32); ball('h5', 0.34, (5.1, 0, 0), w3, hd); torus('h6', 0.21, 0.05, (4.6, 0, 0), gd, (0, D(90), 0), hd); torus('h7', 0.2, 0.05, (0.75, 0, 0), gd, (0, D(90), 0), hd)
    for f, v in ((0, 34), (28, 34), (38, 52), (43, 0), (46, 9), (50, 0), (53, 3), (56, 0)):
        key(g, f, rotation_euler=(0, D(v), 0))
    ease_all(g, 'LINEAR'); cam = sc.camera; rn = random.Random(3); dm = mat('dust', '#E9C994', 0.9)
    for i in range(80):
        o = ball('du%d' % i, rn.uniform(0.015, 0.05), (0, 0, 0), dm); t = rn.uniform(0, 2 * PI); d = rn.uniform(1.4, 3.4); key(o, 42, location=(-1.1 + 1.0 * math.cos(t), -0.1 + 0.8 * math.sin(t), -0.85), scale=(0.001,) * 3); key(o, 44, scale=(1, 1, 1)); key(o, 54, location=(-1.1 + d * math.cos(t), -0.1 + d * 0.7 * math.sin(t), -0.6 + rn.uniform(0.1, 1.1)), scale=(0.8,) * 3); key(o, 78, location=(-1.1 + d * 1.3 * math.cos(t), -0.1 + d * math.sin(t), -1.1), scale=(0.001,) * 3); ease_all(o)
    fl = bpy.data.lights.new('hit', 'POINT'); fl.color, fl.shadow_soft_size = srgb('#FFD08A')[:3], 0.5; fo = link('hit', fl); fo.location = (-1.1, -1.6, -0.5); [(setattr(fl, 'energy', v), fl.keyframe_insert('energy', frame=f)) for f, v in ((0, 0), (42, 0), (43, 320), (50, 40), (60, 0))]
    snap_on(spot('key', (-4.5, -8, 8), (0, 0, 0), 1, '#FFE4B8', 54, 0.6), 4600, 150, 14); snap_on(spot('rim', (4, 5, 6.5), (-0.6, 0, 0.4), 1, '#FFB070', 70), 2600, 300, 14); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#FF7A3C', 80, 1.0), 1800, 200, 14); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.1), 1, '#FFD98A', 54, 0.8), 1200, 0, 50); fly_in()


def grow(nm, objs, n, m, L=(0.14, 0.3), w=0.022, seed=1, up=0.5):
    """Blades of grass all over some objects, as one mesh."""
    from mathutils import geometry
    rn = random.Random(seed); dg = bpy.context.evaluated_depsgraph_get(); T = []
    for o in objs:
        e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); mw = o.matrix_world; nr = mw.to_3x3().inverted().transposed()
        for t in me.loop_triangles:
            T.append(([mw @ me.vertices[i].co for i in t.vertices], (nr @ t.normal).normalized()))
        e.to_mesh_clear()
    A = [geometry.area_tri(*p) for p, _ in T]; V, F = [], []
    for p, nn in rn.choices(T, A, k=n):
        a_, b_ = sorted((rn.random(), rn.random())); q = p[0] * a_ + p[1] * (b_ - a_) + p[2] * (1 - b_); d = (nn + Vector((rn.uniform(-0.6, 0.6), rn.uniform(-0.3, 0.3), rn.uniform(-0.3, 0.6) + up))).normalized() * rn.uniform(*L); s = d.cross(Vector((rn.uniform(-1, 1), rn.uniform(-1, 1), rn.uniform(-1, 1)))).normalized() * w; k = len(V); V += [q - s, q + s, q + d * 0.6 + s * 0.6 + Vector((0, 0, 0.01)), q + d * 0.6 - s * 0.6 + Vector((0, 0, 0.01)), q + d]; F += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4)]
    me = bpy.data.meshes.new(nm); me.from_pydata(V, [], F); me.materials.append(m); return link(nm, me)


def t_agents():
    """A garden at night: the name is grown in two hedges, a red team's and a blue team's, with a fence between."""
    hall('#0F1F2E', '#172E42', 0.16, False); gr = stone_mat('gr', '#12301A', '#1E4A28', 3, 0.8); bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 4, -2.98)); fl = bpy.context.object; fl.data.materials.append(gr); hd = stone_mat('hdg', '#123A1C', '#1F5A2B', 4, 0.9); G = [stone_mat('g%d' % i, *c, 5, 0.1) for i, c in enumerate((('#4F9A32', '#B4E25A'), ('#3F9A4A', '#9ADF6A')))]
    for i, (t, z, w_) in enumerate((('WORD', 1.3, 8.0), ('TURF', -1.35, 8.0))):
        o = word('w%d' % i, t, 1, (0, 0, z), hd, 0.16); o.data.offset, o.data.space_character = -0.045, 1.2; fit(o, w_, 2.2); bpy.context.view_layer.update(); b = grow('gs%d' % i, [o], 42000, G[i], (0.05, 0.12), 0.013, i, 0.2)
        for q in (o, b):
            s = q.scale.copy(); key(q, 16 + i * 8, scale=(s.x, 0.02, s.z) if q is b else (s.x, s.y, 0.02)); key(q, 40 + i * 8, scale=s); ease_all(q)
    me = bpy.data.meshes.new('lawn'); lw = rbox('lw', (15, 5, 0.05), (0, 0.5, -2.95), hd, 0.01, sub=False); bpy.context.view_layer.update(); grow('lgs', [lw], 15000, G[0], (0.1, 0.22), 0.02, 9, 1.6)
    wh = stone_mat('pk', '#3A3640', '#5E5866', 3, 0.2); wd = wood_mat('wp', '#3B2415', '#6F472A', 1.0, 0.5)
    for i in range(15):   # a picket fence behind
        x = (i - 7) * 0.95; slab('p%d' % i, [(-0.3, -3), (0.3, -3), (0.3, 1.9), (0, 2.35), (-0.3, 1.9)], 0.1, wh, None, (x, 2.2, 0), 0.02)
    [rbox('pr%d' % i, (14.5, 0.12, 0.22), (0, 2.32, z), wh, 0.03, sub=False) for i, z in enumerate((-1.6, 1.0))]
    for q, c in ((-1, '#FF3B4A'), (1, '#3B8BFF')):   # a stake, a lantern and a flag for each team
        x = q * 5.15; cyl('sk%d' % q, 0.07, 5.2, (x, -0.2, -0.5), wd, (0, 0, 0), 0.02); m = shine('lm%d' % q, c, 0.3, 0, 1); lit(m, [(0, 0.1), (20, 0.1), (21, 3), (23, 0.3), (27, 2.6), (89, 2.2)]); P = [(0, 0), (-q * 1.1, -0.36), (0, -0.75)]; F_ = link('ff%d' % q, None); F_.location = (x, -0.2, 2.1); F_.rotation_mode = 'XYZ'; slab('fg%d' % q, P, 0.03, shine('fm%d' % q, c, 0.5, 0, 0.35), F_, (0, 0, 0), 0.01); [key(F_, f, rotation_euler=(0, D(3 * math.sin(f)), D(12 * math.sin(f * 0.3)))) for f in range(0, 96, 6)]
        cyl('ln%d' % q, 0.24, 0.5, (x, -0.55, 0.2), m, (0, 0, 0), 0.08); [cyl('lc%d%d' % (q, k), 0.28, 0.08, (x, -0.55, 0.2 + k * 0.29), metal('lcm', '#3A3A44', 0.4), (0, 0, 0), 0.03) for k in (-1, 1)]; l = bpy.data.lights.new('pl%d' % q, 'POINT'); l.color, l.shadow_soft_size = srgb(c)[:3], 0.25; lo = link('pl%d' % q, l); lo.location = (x - q * 0.5, -1.3, 0.2); [(setattr(l, 'energy', v), l.keyframe_insert('energy', frame=f)) for f, v in ((0, 5), (20, 5), (21, 260), (23, 30), (27, 300), (89, 260))]
    snap_on(spot('key', (-3, -9, 7.5), (0, 0, 0), 1, '#EAF4D8', 54, 0.8), 4600, 160, 14); snap_on(spot('moon', (3, 5.5, 8), (0, 0, 0.3), 1, '#9FC4FF', 80), 2800, 500, 14); fly_in()


def t_crew():
    """Pitch dark. Torches click on one after another, and only where the beams meet can you read the wall."""
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.02; wl = stone_mat('wl', '#3E3A52', '#6A6584', 1.2, 0.5); rbox('wall', (30, 0.4, 16), (0, 2.0, 1), wl, 0.01, sub=False); st = stone_mat('lt', '#D8CFBE', '#FFFAF0', 3, 0.12)
    for t, z, w_ in (('HINT', 1.75, 5.6), ('SQUAD', -0.2, 7.4)):
        o = word('w' + t, t, 1, (0, 1.62, z), st, 0.14); o.data.space_character = 1.04; fit(o, w_, 1.75)
    rbox('shf', (15, 3, 0.6), (0, -0.6, -3.35), wood_mat('wd', '#241109', '#452514', 1.0, 0.4), 0.05, sub=False); C = ('#FFC23D', '#FF6A5E', '#E9F0FF', '#3BD6B8', '#5E9BFF')
    tg = ((2.6, 1.7), (1.3, -0.2), (0, 0.8), (-1.6, -0.2), (-2.3, 1.7)); bx = (-4.4, -2.2, 0, 2.2, 4.4)
    for i in range(5):
        p0 = Vector((bx[i], -1.5, -2.45)); t1 = Vector((tg[i][0], 1.6, tg[i][1])); f = 14 + i * 8; b = mat('bd%d' % i, C[i], 0.3); g = link('g%d' % i, None); g.location = p0; g.rotation_mode = 'XYZ'; sg = -1 if bx[i] < 0 else 1
        def aim(t):
            return (t - p0).to_track_quat('Z', 'Y').to_euler()
        t0 = Vector((bx[i] + sg * 3.2, 1.6, 2.2)); key(g, 0, rotation_euler=aim(t0)); key(g, f, rotation_euler=aim(t0)); key(g, f + 14, rotation_euler=aim(t1 + Vector((sg * -0.5, 0, 0.2)))); key(g, f + 20, rotation_euler=aim(t1)); ease_all(g)
        cyl('tb%d' % i, 0.23, 1.5, (0, 0, -0.65), b, (0, 0, 0), 0.05, g); cone('th%d' % i, 0.24, 0.5, (0, 0, 0.32), b, (0, 0, 0), g, 0.42, 40); torus('tr%d' % i, 0.41, 0.06, (0, 0, 0.56), metal('rm%d' % i, '#C9CED6', 0.2), (0, 0, 0), g); lm = flat_mat('ln%d' % i, '#FFF6E0', 1); lit(lm, [(0, 0.02), (f, 0.02), (f + 1, 8), (f + 2, 0.2), (f + 4, 8)]); cyl('tl%d' % i, 0.36, 0.04, (0, 0, 0.54), lm, (0, 0, 0), 0.01, g); rbox('ts%d' % i, (0.12, 0.08, 0.26), (0, -0.24, -0.35), metal('sw%d' % i, '#C9CED6', 0.25), 0.03, g, sub=False); [torus('tk%d%d' % (i, k), 0.235, 0.02, (0, 0, -0.75 - k * 0.12), mat('kk%d' % i, '#14121C', 0.6) if k == 0 else bpy.data.materials['kk%d' % i], (0, 0, 0), g) for k in range(5)]
        l = bpy.data.lights.new('sl%d' % i, 'SPOT'); l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = srgb(('#FFF0CC', '#FFD9CC', '#F4F6FF', '#D0FFF0', '#CFE0FF')[i])[:3], D(34), 0.35, 0.05; lo = link('sl%d' % i, l); lo.parent = g; lo.location = (0, 0, 0.62); lo.rotation_euler = (D(180), 0, 0); [(setattr(l, 'energy', v), l.keyframe_insert('energy', frame=ff)) for ff, v in ((0, 0), (f, 0), (f + 1, 900), (f + 2, 20), (f + 4, 1100))]
        bm_ = glow_mat('bm%d' % i, C[i], 0.13); c = cone('bc%d' % i, 0.36, 4.6, (0, 0, 2.9), bm_, (0, 0, 0), g, 1.5, 48); no_light(c); key(c, f - 1, scale=(0.001,) * 3); key(c, f, scale=(1, 1, 1)); ease_all(c, 'CONSTANT')
    snap_on(lamp('fill', (0, -6, 4), (55, 0, 0), 5, '#8F9CFF', 1), 70, 8, 60); snap_on(spot('tor', (0, -10, 0.5), (0, -1.5, -2.6), 1, '#FFE6C0', 62, 0.6), 1500, 60, 12); fly_in()


def t_meld():
    """Two great stone slabs nearly shut, light burning in the gap; a gold ball rolls along it and settles somewhere between."""
    hall('#1B1B2C', '#2A2A42', 0.12, False); st = stone_mat('st', '#55506A', '#8F89A6', 1.6, 0.5); st3 = stone_mat('st3', '#4A5A66', '#7F95A2', 1.6, 0.5); gw = flat_mat('gw', '#FF9A2E', 1); lit(gw, [(0, 0.0), (16, 0.0), (24, 0.8), (40, 1.5), (89, 1.2)]); rbox('gap', (16, 0.1, 1.6), (0, 1.2, 0), gw, 0.01, sub=False)
    for q, t, m, fs in ((1, 'SOMEWHERE', st, 1.5), (-1, 'BETWEEN', st3, 1.78)):
        g = link('sl%d' % q, None); Z = q * 1.78; b = rbox('b%d' % q, (13.5, 2.4, 2.8), (0, 0, Z), m, 0.08, None, sub=False); b.data.polygons.foreach_set('use_smooth', [False] * len(b.data.polygons)); c = word('c%d' % q, t, fs, (0, -1.2, Z - q * 0.08), mat('dk', '#15121F', 0.9), 0.22); c.data.bevel_depth, c.data.space_character = 0, 1.05; fit(c, 9.3); [o.select_set(False) for o in list(bpy.context.selected_objects)]; c.select_set(True); bpy.context.view_layer.objects.active = c; bpy.ops.object.convert(target='MESH'); c.hide_render = True; bo = b.modifiers.new('cut', 'BOOLEAN'); bo.operation, bo.object, bo.solver = 'DIFFERENCE', c, 'EXACT'
        im = shine('in%d' % q, '#FFC02E', 0.35, 0.3, 1); lit(im, [(0, 0), (52 if q > 0 else 60, 0), (58 if q > 0 else 66, 0.9), (66 if q > 0 else 74, 0.4)]); i_ = word('i%d' % q, t, fs, (0, -1.03, Z - q * 0.08), im, 0.01); i_.data.bevel_depth, i_.data.space_character = 0, 1.05; fit(i_, 9.3)
        for o in (b, c, i_):
            o.parent = g
        key(g, 0, location=(0, 0, -q * 0.37)); key(g, 16, location=(0, 0, -q * 0.37)); key(g, 34, location=(0, 0, q * 0.06)); key(g, 38, location=(0, 0, 0)); ease_all(g)
    gd = glaze(stone_mat('gd', '#D9A02E', '#FFE7A0', 4, 0.05), 0.2, 0.3); b = ball('bl', 0.34, (0, 0, 0), gd); b.rotation_mode = 'XYZ'
    for f, x in ((30, -8), (44, 4.3), (56, -2.9), (66, 2.3), (74, 0.9), (80, 1.35), (89, 1.35)):
        key(b, f, location=(x, -0.95, -0.04), rotation_euler=(0, x / 0.34, 0))
    ease_all(b)
    for i, (x, c) in enumerate(((-4.5, '#FF9A3C'), (0, '#FFC46A'), (4.5, '#FF9A3C'))):
        l = bpy.data.lights.new('gl%d' % i, 'POINT'); l.color, l.shadow_soft_size = srgb(c)[:3], 0.3; lo = link('gl%d' % i, l); lo.location = (x, 0.3, 0); [(setattr(l, 'energy', v), l.keyframe_insert('energy', frame=f)) for f, v in ((0, 0), (18, 0), (38, 160), (89, 130))]
    snap_on(spot('key', (-5, -9, 7), (0, -1, 0.2), 1, '#E9E4FF', 58, 0.8), 3000, 120, 14); snap_on(spot('k2', (6, -8, -2), (0, -1, -0.8), 1, '#7FB8FF', 60, 0.9), 900, 40, 14); fly_in()


def t_split():
    """A brick house cracks straight down the middle and the halves pull apart, one lit warm, one lit cold."""
    st2 = hall('#1E1C38', '#2E2B54', 0.18); st = stone_mat('st', '#77738C', '#B3AEC2'); carved('HOUSE DIVIDED', 1.05, 9.2, 1.5, -2.3, st, st2); br = [stone_mat('br%d' % i, *c, 3, 0.4) for i, c in enumerate((('#8A3424', '#B85A40'), ('#7A2C20', '#A44C38'), ('#9A4430', '#C86C50')))]; tm = stone_mat('tm', '#CFC6B4', '#F3ECDC', 3, 0.1); rf = [stone_mat('rf%d' % i, *c, 4, 0.5) for i, c in enumerate((('#2F3A4C', '#4C5C74'), ('#283242', '#425066')))]; rn = random.Random(14)
    edge = [0, 0.22, -0.2, 0.28, -0.12, 0.2, -0.26, 0.14, -0.2, 0.24, -0.1, 0.2, -0.22, 0.1]; H = 2.3; bh = 0.23; Z0 = -1.5
    for q in (-1, 1):
        g = link('h%d' % q, None); g.rotation_mode = 'XYZ'; g.location = (q * 2.1, 0, Z0); k = 0
        for r_ in range(10):   # bricks to the jagged edge
            x = 2.1 + (0.22 if r_ % 2 else 0)
            lo_ = edge[r_]
            while x > lo_ - 0.2:
                a_, b_ = max(lo_, x - 0.44), x; x -= 0.44
                if b_ - a_ > 0.06 and a_ < 2.1:
                    b_ = min(b_, 2.1); win = 0.75 < (a_ + b_) / 2 < 1.55 and 3 < r_ < 8
                    if not win:
                        c = (a_ + b_) / 2; rbox('b%d%d_%d' % (q + 1, r_, k), (b_ - a_ - 0.03, 2.0, bh - 0.03), ((c - 2.1) * q if q > 0 else (2.1 - c), 0, bh / 2 + r_ * bh), br[rn.randrange(3)], 0.015, g, sub=False); k += 1
        X = lambda x: (x - 2.1) * q if q > 0 else (2.1 - x)
        w = flat_mat('wn%d' % q, '#FFB84A' if q < 0 else '#6FC4FF', 1); lit(w, [(0, 0.1), (20, 0.1), (21, 3), (23, 0.3), (27, 2.6), (89, 2.0)]); rbox('wi%d' % q, (0.8, 0.1, 0.95), (X(1.15), -0.99, bh * 6), w, 0.01, g, sub=False); [rbox('wf%d%d' % (q, i), s_, (X(1.15) + dx, -1.07, bh * 6 + dz), tm, 0.02, g, sub=False) for i, (s_, dx, dz) in enumerate((((0.95, 0.12, 0.08), 0, 0.48), ((0.95, 0.12, 0.08), 0, -0.48), ((0.08, 0.12, 0.95), 0.44, 0), ((0.08, 0.12, 0.95), -0.44, 0), ((0.05, 0.08, 0.95), 0, 0), ((0.8, 0.08, 0.05), 0, 0)))]
        hm = math.hypot(2.5, 1.5); an = math.atan2(1.5, 2.5)
        for i in range(7):   # roof shingles up to the crack
            u = (i + 0.5) / 7; rx, rz = 2.45 - u * 2.35, 2.36 + u * 1.45; e = link('re%d%d' % (q, i), None); e.parent = g; e.location = (X(rx), 0, rz); e.rotation_euler = (0, q * an, 0); rbox('rs%d%d' % (q, i), (hm / 7 + 0.1, 2.5, 0.14), (0, 0, 0), rf[i % 2], 0.03, e, sub=False)
        slab('gb%d' % q, [(X(2.1), 2.28), (X(0.05), 2.28), (X(0.18), 2.7), (X(-0.08), 3.1), (X(0.12), 3.45)] if q > 0 else [(X(0.12), 3.45), (X(-0.08), 3.1), (X(0.18), 2.7), (X(0.05), 2.28), (X(2.1), 2.28)], 1.9, tm, g, (0, 0, 0), 0.01)
        if q > 0:
            rbox('ch', (0.5, 0.5, 1.3), (X(1.5), 0.3, 3.45), br[0], 0.03, g, sub=False); rbox('ct', (0.64, 0.64, 0.14), (X(1.5), 0.3, 4.1), tm, 0.03, g, sub=False)
        for f, x, r2 in ((0, 0, 0), (34, 0, 0), (37, 0.06, 0.6), (39, 0.02, 0), (43, 0.1, 1), (46, 0.08, 0.4), (54, 0.75, 5.5), (60, 0.62, 3.6), (66, 0.68, 4.2)):
            key(g, f, location=(q * (2.1 + x) * 0.86, -0.1, Z0 + 0.0), rotation_euler=(0, D(q * r2), 0))
        g.scale = (0.86,) * 3; ease_all(g)
        l = bpy.data.lights.new('in%d' % q, 'POINT'); l.color, l.shadow_soft_size = srgb('#FFB04A' if q < 0 else '#5FB4FF')[:3], 0.3; lo = link('in%d' % q, l); lo.location = (q * 0.2, -1.0, 0.1); [(setattr(l, 'energy', v), l.keyframe_insert('energy', frame=f)) for f, v in ((0, 0), (42, 0), (50, 130), (89, 90))]
    for i in range(50):
        o = rock('cb%d' % i, rn.uniform(0.04, 0.11), br[i % 3], None, i % 8); o.rotation_mode = 'XYZ'; f = rn.randrange(36, 52); z = rn.uniform(-1, 1.6); key(o, f, location=(rn.uniform(-0.2, 0.2), -0.9, z), scale=(0.001,) * 3); key(o, f + 1, scale=(1, 1, 1)); e = (rn.uniform(-1.6, 1.6), rn.uniform(-1.45, -0.95), -1.5); key(o, f + 12, location=e, rotation_euler=(5, 3, 2)); key(o, f + 15, location=(e[0] * 1.05, e[1], -1.42)); key(o, f + 18, location=(e[0] * 1.1, e[1], -1.5), rotation_euler=(7, 4, 3)); ease_all(o)
    snap_on(spot('warm', (-6, -8, 6.5), (-1.6, 0, 0.3), 1, '#FFC88A', 44, 0.7), 3400, 140, 14); snap_on(spot('cold', (6, -8, 6.5), (1.6, 0, 0.3), 1, '#8FC0FF', 44, 0.7), 3400, 140, 14); snap_on(spot('rim', (0, 5, 7.5), (0, 0, 1), 1, '#C9B8FF', 80), 2200, 300, 14); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#7A6BFF', 80, 1.0), 1500, 180, 14); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.3), 1, '#FFD98A', 54, 0.8), 1200, 0, 57); fly_in()


def t_estimate():
    """Heavy bowls roll in towards a little gold ball on a lawn. Only one stops right beside it, and the light picks it out."""
    st2 = hall('#14301F', '#1F482F', 0.18); st = stone_mat('st', '#6F7A6C', '#AEB8A4'); carved('CLOSEST WINS', 1.12, 9.2, 1.6, -2.15, st, st2); lw = rbox('lw', (9.2, 2.6, 0.06), (0, -0.2, -1.36), stone_mat('gr', '#12301A', '#1E4A28', 3, 0.8), 0.01, sub=False); bpy.context.view_layer.update(); grow('lg', [lw], 22000, stone_mat('gb', '#2A6A2C', '#6FB243', 5, 0.1), (0.05, 0.13), 0.013, 3, 2.2); Z0 = -1.27
    jk = ball('jk', 0.21, (0.35, -0.45, Z0 + 0.21), glaze(stone_mat('jkm', '#D99A22', '#FFD86A', 3, 0.05), 0.2)); C = (('#7A1020', '#E0364A'), ('#1E3C9C', '#5F92F0'), ('#A9A49C', '#F4F0E8'), ('#4A2A7A', '#9C6BE0')); gm = metal('gm', '#D9B45A', 0.2); E = ((-3.1, 0.1, 26, -8), (3.7, -0.2, 32, 9), (-0.5, -0.4, 40, -9), (1.95, 0.45, 35, 8.5))
    for i, (x, y, f, x0) in enumerate(E):
        r_ = 0.62; b = link('b%d' % i, None); b.rotation_mode = 'XYZ'; ball('bb%d' % i, r_, (0, 0, 0), glaze(stone_mat('bm%d' % i, *C[i], 2.0, 0.04), 0.14), b)
        for a_ in (0, 1):
            torus('br%d%d' % (i, a_), r_ * 0.94, 0.03, (0, 0, 0), gm, (PI / 2, D(a_ * 90), 0) if not a_ else (0, 0, 0), b).location = (0, 0.2, 0) if not a_ else (0, 0, 0.2)
        key(b, f - 12, location=(x0, y, Z0 + r_), rotation_euler=(0, (x0 - x) / r_, 0)); key(b, f + 4, location=(x + (x0 - x) * 0.16, y, Z0 + r_), rotation_euler=(0, (x0 - x) * 0.16 / r_, 0)); key(b, f + 24, location=(x, y, Z0 + r_), rotation_euler=(0, 0, 0)); ease_all(b)
    snap_on(spot('key', (-4.5, -8, 8), (0, 0, -0.5), 1, '#FFF0D0', 56, 0.7), 3000, 140, 14); snap_on(spot('win', (0.2, -3.4, 7), (-0.1, -0.4, -1), 1, '#FFD27A', 17, 0.4), 3400, 0, 62); snap_on(spot('rim', (4, 5, 6.5), (0, 0, -0.4), 1, '#9FD8FF', 70), 2600, 300, 14); snap_on(spot('wall', (0, 2, 9.5), (0, 9, 1.2), 1, '#3FD47A', 80, 1.0), 1500, 180, 14); snap_on(spot('nam', (0, -9, -0.5), (0, -1.5, -2.15), 1, '#FFD98A', 54, 0.8), 1200, 0, 57); fly_in()


def paper_pile(nm, x, y, z, n, rz, pp, ink, tw):
    """A bundle of newspapers tied with string; the top one's front page faces us."""
    g = link(nm, None); g.location = (x, y, z); g.rotation_euler = (0, 0, D(rz)); rn = random.Random(n)
    for k in range(n):
        rbox('%sp%d' % (nm, k), (2.1, 1.5, 0.1), (rn.uniform(-0.04, 0.04), rn.uniform(-0.04, 0.04), 0.05 + k * 0.115), pp, 0.03, g, sub=False)
    h = n * 0.115
    rbox(nm + 'sx', (2.16, 0.035, h + 0.04), (0, 0, h / 2), tw, 0.01, g, sub=False); rbox(nm + 'sy', (0.035, 1.6, h + 0.04), (0, 0, h / 2), tw, 0.01, g, sub=False)
    f = link(nm + 'f', None); f.parent = g; f.location = (0, -0.15, h + 0.02); f.rotation_euler = (D(-12), 0, 0); rbox(nm + 'fp', (1.75, 0.04, 2.2), (0, 0, 1.1), pp, 0.02, f, sub=False)
    rbox(nm + 'fh', (1.45, 0.02, 0.26), (0, -0.03, 1.88), ink, 0.01, f, sub=False); rbox(nm + 'fi', (0.68, 0.02, 0.62), (-0.38, -0.03, 1.28), ink, 0.01, f, sub=False)
    for k in range(6):
        rbox('%sl%d' % (nm, k), (0.64, 0.02, 0.035), (0.4, -0.03, 1.56 - k * 0.11), ink, 0.004, f, sub=False); rbox('%sm%d' % (nm, k), (1.45 - 0.5 * (k == 5), 0.02, 0.035), (-0.25 * (k == 5), -0.03, 0.82 - k * 0.11), ink, 0.004, f, sub=False)
    return g


def t_fairpoint():
    """The print shop at night: wooden type drops into the press one block at a time and an inked roller makes it shine."""
    hall('#1F2A33', '#31404B', 0.14, False); wd, w2 = wood_mat('wd', '#4A2C14', '#9A6A38', 1.3, 0.45), wood_mat('w2', '#24130A', '#4E2E18', 1.0, 0.4); gd, dk = metal('gd', '#C9953A', 0.3), mat('dk', '#101216', 0.5); pp, ink, tw = stone_mat('pp', '#CFC6B0', '#E9E2D0', 3, 0.1), mat('ink', '#23252B', 0.8), mat('tw', '#A8814A', 0.9); ivory = mat('fc', '#F3E9D2', 0.4); rd = glaze(mat('rdf', '#B3261E', 0.35), 0.2)
    rbox('bed', (11.2, 2.6, 0.7), (0, 0.1, -2.35), w2, 0.08, sub=False); rbox('bdt', (11.3, 0.12, 0.1), (0, -1.22, -2.02), gd, 0.02, sub=False)
    for r_, (t, z, sz, m) in enumerate((('FAIR', 1.05, 1.62, ivory), ('POINT', -1.0, 1.62, ivory))):
        rbox('ral%d' % r_, (len(t) * (sz + 0.08) + 0.7, 0.9, 0.16), (0, 0.12, z - sz / 2 - 0.1), gd, 0.04, sub=False)
        for k, ch in enumerate(t):
            x = (k - (len(t) - 1) / 2) * (sz + 0.08); n = r_ * 4 + k; g = link('bl%d' % n, None); g.rotation_mode = 'XYZ'; rbox('bk%d' % n, (sz, 0.9, sz), (0, 0, 0), wd, 0.07, g, sub=False); rbox('bp%d' % n, (sz - 0.2, 0.1, sz - 0.2), (0, -0.46, 0), dk, 0.05, g, sub=False); o = word('w%d' % n, ch, 1.45, (0, -0.56, 0.02), m, 0.1); o.parent = g
            f = 22 + n * 4; P = Vector((x, 0.1, z)); key(g, f - 8, location=P + Vector((0, -1.5, 7)), rotation_euler=(D(20), D((-1) ** n * 14), 0)); key(g, f, location=P, rotation_euler=(0, 0, 0)); key(g, f + 2, location=P + Vector((0, 0, 0.1)), rotation_euler=(0, D((-1) ** n * 1.5), 0)); key(g, f + 5, location=P, rotation_euler=(0, 0, 0)); ease_all(g, 'LINEAR')
    paper_pile('pa', -5.75, -0.6, -2.9, 9, 14, pp, ink, tw); paper_pile('pb', 5.8, -0.6, -2.9, 13, -13, pp, ink, tw)
    ln = cyl('hln', 0.02, 22, (0, 4.2, 3.0), tw, (0, D(90), 0), 0)   # fresh pages drying on a line behind the press
    for k in range(7):
        g = link('hs%d' % k, None); g.location = ((k - 3) * 2.15, 4.2, 3.0); g.rotation_euler = (0, D((-1) ** k * 2), D((k * 37) % 11 - 5)); rbox('hsp%d' % k, (1.6, 0.03, 2.1), (0, 0, -1.08), pp, 0.01, g, sub=False); rbox('hsh%d' % k, (1.3, 0.02, 0.24), (0, -0.03, -0.34), ink, 0.005, g, sub=False); rbox('hsi%d' % k, (0.58, 0.02, 0.55), (-0.36, -0.03, -0.88), ink, 0.005, g, sub=False)
        for m in range(8):
            rbox('hsl%d%d' % (k, m), (0.58 if m < 4 else 1.3, 0.02, 0.035), (0.36 if m < 4 else 0, -0.03, -0.66 - m * 0.14), ink, 0.004, g, sub=False)
        rbox('hsc%d' % k, (0.09, 0.1, 0.2), (0, -0.03, 0.02), wd, 0.02, g, sub=False)
    r = link('rol', None); r.rotation_mode = 'XYZ'; cyl('rc', 0.34, 3.0, (0, 0, 0), rd, (0, 0, 0), 0.05, r, 48); cyl('ra', 0.1, 3.7, (0, 0, 0), gd, (0, 0, 0), 0.02, r, 24)
    key(r, 60, location=(-9, -1.15, 0)); key(r, 62, location=(-8, -1.15, 0)); key(r, 74, location=(9, -1.15, 0), rotation_euler=(0, 0, D(1400))); ease_all(r, 'LINEAR')
    for q in (-1, 1):   # the shop's hanging lamps
        cyl('lc%d' % q, 0.03, 3, (q * 4.6, 1.5, 4.6), dk, (0, 0, 0), 0); cone('ls%d' % q, 0.75, 0.5, (q * 4.6, 1.5, 3.0), glaze(mat('lsm%d' % q, '#1F4A3C', 0.35), 0.2), (0, 0, 0), None, 0.14); ball('lb%d' % q, 0.17, (q * 4.6, 1.5, 2.78), flat_mat('lbm%d' % q, '#FFDFA0', 4))
    snap_on(spot('key', (-4, -9, 7), (0, 0, 0.2), 1, '#FFE4B8', 58, 0.6), 4300, 200, 12); snap_on(spot('rim', (5, 4, 6.5), (0, 0, 0.5), 1, '#8FC7FF', 70), 2200, 200, 12); snap_on(spot('nam', (3, -9, 1), (0, 0, 0), 1, '#FFD98A', 60, 0.8), 1600, 0, 68); spot('wall', (0, 2, 9.5), (0, 9, 1.2), 900, '#FFB070', 80, 1.0); fly_in()
