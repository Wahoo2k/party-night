# Winner scenes to match the Stone Face titles (19 Dec, Tom: three samples first): the podium itself is built in 3D in the
# game's own world, and the page puts the characters, names and scores on its steps. 5 s (150 frames), the camera never
# moves, so the steps stay under the live names. Frame 0 is also the still picture shown while third and second arrive.
#   blender -b -P tools/clips/scenes.py -- --clip p_<id> --out <dir> --bg none
# Steps, in pixels of 1920x1080 (css/app.css '.ceremony.podscene' uses the same numbers): first 960/615, second 470/725,
# third 1450/775. A team game: the winning side 1180/655, the other side 350/775. Keep y 900 and below plain: awards go there.
STEPS = ((960, 615, 480), (470, 725, 440), (1450, 775, 440))


def settle():
    """Speed: things that never move become a few big meshes, and Blender keeps them between frames."""
    sc.render.use_persistent_data = True; G = {}
    for o in list(sc.objects):
        if o.type != 'MESH' or o.animation_data or o.hide_render or not o.visible_shadow or any(m.type in ('BOOLEAN', 'DISPLACE') for m in o.modifiers) or len(o.data.materials) != 1:
            continue
        q, still = o.parent, True
        while q:
            still, q = still and not q.animation_data, q.parent
        if still:
            for m in o.modifiers:
                if m.type == 'BEVEL':
                    m.segments = min(m.segments, 2)
            G.setdefault(o.data.materials[0].name, []).append(o)
    for nm, L in G.items():
        if len(L) < 2:
            continue
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.join()


def dim(world='#141A30', s=0.06):
    n = sc.world.node_tree.nodes['Background']; n.inputs['Color'].default_value = srgb(world); n.inputs['Strength'].default_value = s


def up_light(o, e0, e1, f=2, n=8):
    """A light that comes on (or brightens) as first place rises."""
    for fr, v in ((0, e0), (f, e0), (f + 2, e1 * 0.8), (f + 4, e0 + (e1 - e0) * 0.2), (f + n, e1 * 1.12), (f + n + 8, e1)):
        o.data.energy = v; o.data.keyframe_insert('energy', frame=fr)
    ease_all(o.data, 'LINEAR')


def sheet(nm, w, h, m, loc, rot, parent=None):
    o = rbox(nm, (w, 0.015, h), loc, m, 0.004, parent, sub=False); o.rotation_euler = [D(r) for r in rot]; return o


def p_bluff():
    """The night desk: three stacks of case files under the lamp. A stamp comes down on the tallest: CASE CLOSED."""
    dim('#1A2036', 0.07); rn = random.Random(7); Y = -1.0
    wd = wood_mat('wd', '#2E170C', '#643A20', 0.7, 0.35); ww = wood_mat('ww', '#24130B', '#3D2114', 0.8, 0.5, True); br = metal('br', '#C08A33', 0.3); desk = at(0, 955, Y - 0.9).z
    rbox('desk', (30, 7.5, 0.5), (0, 0.6, desk - 0.25), wd, 0.04, sub=False)
    # the window: city lights a long way off, in dark frames
    for i in range(16):
        h = rn.uniform(250, 560); x = -60 + i * 132; w = rn.uniform(130, 210); p, q = at(x, 950 - h, 22), at(x + w, 950, 22); rbox('bd%d' % i, (q.x - p.x, 0.5, p.z - q.z + 4), ((p.x + q.x) / 2, 22, (p.z + q.z) / 2 - 2), mat('bdm%d' % i, ('#0B1122', '#0E1730', '#0A0F1E')[i % 3], 0.9), 0.02, sub=False)
        for k in range(int(w / 26) * int(h / 34)):   # some of its windows are lit
            if rn.random() < 0.26:
                c = at(x + 16 + (k % int(w / 26)) * 26, 950 - h + 22 + (k // int(w / 26)) * 34, 21.6); ci = rn.choice((0, 0, 1, 1, 2)); o = rbox('wl%d_%d' % (i, k), (px_size(11, 21.6), 0.05, px_size(16, 21.6)), c, bpy.data.materials.get('cl%d' % ci) or flat_mat('cl%d' % ci, ('#FFB95A', '#FFE0A0', '#8FB0FF')[ci], (0.6, 0.4, 0.35)[ci]), 0.001, sub=False); no_light(o)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 26, 0), rotation=(PI / 2, 0, 0)); bpy.context.object.data.materials.append(flat_mat('sky', '#0C1430', 0.8))
    for x in (40, 660, 1260, 1880):
        p = at(x, 500, 4.4); rbox('wv%d' % x, (0.34, 0.4, 14), (p.x, 4.4, 0), ww, 0.04, sub=False)
    for y in (150, 470):
        p = at(960, y, 4.5); rbox('wh%d' % y, (24, 0.3, 0.2), (0, 4.5, p.z), ww, 0.03, sub=False)
    rbox('sill', (24, 1.0, 0.45), (0, 4.0, at(0, 800, 4).z), ww, 0.05, sub=False); rbox('wal', (24, 0.4, 4), (0, 4.5, at(0, 800, 4).z - 2), mat('wlm', '#1C1A26', 0.9), 0.02, sub=False)
    fo = [stone_mat('fo%d' % i, *c, 1.4, 0.06) for i, c in enumerate((('#A87C3C', '#C99E58'), ('#B98C49', '#D6AD68'), ('#8E5A34', '#A8704A')))]; pp = stone_mat('pp', '#D5CBB4', '#EDE5D2', 1.2, 0.05); ink = mat('ink', '#2A2420', 0.9); red = stone_mat('rd', '#B3121C', '#DD2A2E', 5, 0.05)
    for s_, (px, py, W) in enumerate(STEPS):
        top = at(px, py, Y); x0 = top.x; w = px_size(W, Y); z = desk; n = 0
        while z < top.z - 0.03:
            t = min(rn.choice((0.07, 0.1, 0.13)), top.z - z); last = top.z - z - t < 0.05; t = top.z - z if last else t; lg = 0 if last else rn.uniform(-0.035, 0.035); r_ = 0 if last else rn.uniform(-2.2, 2.2); f = fo[rn.randrange(3)]
            o = rbox('fl%d_%d' % (s_, n), (w, 1.7, 0.022), (x0 + lg, Y + 0.85, z + t - 0.011), f, 0.008, sub=False); o.rotation_euler[2] = D(r_)
            o = rbox('fb%d_%d' % (s_, n), (w, 1.7, 0.022), (x0 + lg, Y + 0.85, z + 0.011), f, 0.008, sub=False); o.rotation_euler[2] = D(r_)
            for k in range(int((t - 0.044) / 0.012)):
                o = rbox('pg%d_%d_%d' % (s_, n, k), (w * 0.95, 1.6, 0.008), (x0 + lg + rn.uniform(-0.025, 0.025), Y + 0.86 + rn.uniform(-0.02, 0.02), z + 0.03 + k * 0.012), pp, 0.002, sub=False); o.rotation_euler[2] = D(r_ + rn.uniform(-0.6, 0.6))
            if n % 3 == 1 and not last:
                tb = rbox('tab%d_%d' % (s_, n), (0.36, 0.02, 0.07), (x0 + rn.uniform(-0.7, 0.7), Y - 0.02, z + t * 0.5), f, 0.01, sub=False)
            z += t; n += 1
        # the sheet clipped to the front
        pw, ph = ((1.62, 1.12) if s_ == 0 else (0.84, 0.72 if s_ == 1 else 0.62)); g = link('sh%d' % s_, None); g.rotation_mode = 'XYZ'; g.location = (x0, Y - 0.1, top.z - ph / 2 - (0.17 if s_ == 0 else 0.1)); g.rotation_euler = (D(-3), D((1.2, -2.5, 2.2)[s_]), 0)
        sheet('sp%d' % s_, pw, ph, pp, (0, 0, 0), (0, 0, 0), g); rbox('clip%d' % s_, (0.3, 0.05, 0.12), (0, -0.02, ph / 2 + 0.01), br, 0.02, g, sub=False); cyl('cl%d' % s_, 0.035, 0.3, (0, -0.045, ph / 2 + 0.05), br, (0, D(90), 0), 0.01, g)
        if s_:
            o = word('no%d' % s_, str(s_ + 1), 0.72 if s_ == 1 else 0.62, (0, -0.012, -0.02), ink, 0.002, 'special-elite-latin-400-normal'); o.data.bevel_depth = 0; o.parent = g
        else:
            for i, (t, zz, sz) in enumerate((('FINAL REPORT', 0.36, 0.15), ('All statements checked.', 0.17, 0.095), ('No further questions.', -0.43, 0.095))):
                o = word('tx%d' % i, t, sz, (0, -0.012, zz), ink, 0.001, 'special-elite-latin-400-normal'); o.data.bevel_depth = 0; o.parent = g
            k = link('mk', None); k.parent = g; k.location = (0, -0.016, -0.12); k.rotation_euler = (0, D(-6), 0); o = word('cc', 'CASE CLOSED', 1, (0, 0, 0), red, 0.002); o.data.bevel_depth, o.data.space_character = 0, 1.03; fit(o, 1.26); o.parent = k
            for q in (-1, 1):
                rbox('kv%d' % q, (0.03, 0.006, 0.34), (q * 0.71, 0, 0), red, 0.001, k, sub=False); rbox('kh%d' % q, (1.45, 0.006, 0.03), (0, 0, q * 0.165), red, 0.001, k, sub=False)
            key(k, 0, scale=(0.001,) * 3); key(k, 15, scale=(0.001,) * 3); key(k, 16, scale=(1, 1, 1)); ease_all(k, 'CONSTANT'); sz0 = g.location.z - 0.12
    dkw = wood_mat('dkw', '#3A0F0C', '#6E1F17', 1.4, 0.3); s = link('st', None); s.rotation_mode = 'XYZ'; rbox('sb', (1.56, 0.3, 0.44), (0, -0.2, 0), dkw, 0.05, s, sub=False); rbox('sr', (1.5, 0.06, 0.4), (0, -0.03, 0), mat('rub', '#5A1016', 0.8), 0.01, s, sub=False); cyl('shd', 0.1, 0.5, (0, -0.55, 0), dkw, (D(90), 0, 0), 0.03, s); ball('sk', 0.19, (0, -0.85, 0), dkw, s); torus('sg', 0.12, 0.02, (0, -0.37, 0), br, (PI / 2, 0, 0), s)
    key(s, 0, location=(1.9, -5.5, 2.6), rotation_euler=(D(25), D(14), D(-10))); key(s, 11, location=(0.25, -3.0, sz0 + 0.35), rotation_euler=(D(8), D(-5), 0)); key(s, 15, location=(0, Y - 0.14, sz0), rotation_euler=(0, D(-5), 0)); key(s, 20, location=(0, Y - 0.14, sz0), rotation_euler=(0, D(-5), 0)); key(s, 31, location=(1.6, -4.6, -1.4), rotation_euler=(D(20), D(-16), 0)); key(s, 40, location=(3.4, -7, -3.4)); ease_all(s)
    # the desk lamp, on the left, and a mug on the right
    lp = link('lp', None); p = at(128, 955, 0.4); lp.location = (p.x, 0.4, desk); cyl('lb', 0.42, 0.1, (0, 0, 0.05), br, (0, 0, 0), 0.03, lp); cyl('ls', 0.045, 2.05, (0, 0, 1.05), br, (0, 0, 0), 0, lp); gl = shine('gls', '#0F7A4E', 0.12, 0, 0.1)
    sh_ = cyl('lsh', 0.34, 1.5, (0.12, 0, 2.1), gl, (0, D(90), 0), 0.12, lp); sh_.scale = (0.8, 1, 1); cyl('lr', 0.36, 0.04, (0.12 - 0.75, 0, 2.1), br, (0, D(90), 0), 0.01, lp); cyl('lr2', 0.36, 0.04, (0.12 + 0.75, 0, 2.1), br, (0, D(90), 0), 0.01, lp); lit(gl, ((0, 0.1), (2, 0.1), (4, 0.4), (6, 0.12), (12, 0.45), (149, 0.4)))
    ul = lamp('ul', (p.x + 0.12, 0.35, desk + 1.72), (0, 0, 0), 0.7, '#FFD08A', 1); up_light(ul, 14, 46)
    mg = link('mg', None); q = at(1800, 955, -0.2); mg.location = (q.x, -0.2, desk); cm = mat('cfm', '#7A2A26', 0.3); cyl('cg', 0.34, 0.66, (0, 0, 0.33), cm, (0, 0, 0), 0.05, mg); cyl('ch', 0.29, 0.02, (0, 0, 0.655), mat('cof', '#1E0F08', 0.1), (0, 0, 0), 0, mg); torus('ci', 0.19, 0.05, (0.4, 0, 0.33), cm, (PI / 2, 0, 0), mg)
    for i in range(12):   # loose pages come down as the stamp lands
        sd = -1 if i % 2 else 1; o = sheet('lf%d' % i, 0.5, 0.66, pp, (0, 0, 0), (0, 0, 0)); o.rotation_mode = 'XYZ'; x = 960 + sd * rn.uniform(640, 900); f = 14 + i * 5; y = rn.uniform(1.2, 2.8); key(o, 0, location=at(x, -260, y)); key(o, f, location=at(x, -260, y), rotation_euler=(rn.uniform(-1, 1), rn.uniform(-2, 2), 0))
        for k in range(1, 7):
            key(o, f + k * 13, location=at(x + sd * 46 * (1 if k % 2 else -1), -260 + k * 235, y), rotation_euler=(0.5 + 0.5 * (1 if k % 2 else -1), k * 0.35 * sd, k * 0.4))
        ease_all(o)
    up_light(spot('key', (0.6, -6.5, 6.2), (0, Y, -0.5), 1, '#FFD39A', 30, 0.6), 160, 1500); spot('side', (-5, -6, 5), (-1.2, Y, -1.2), 420, '#FFD9A8', 60, 0.9); spot('side2', (5.5, -6, 4.5), (1.8, Y, -1.3), 330, '#9DB6FF', 55, 0.9); lamp('win', (0, 4.0, 2.4), (-100, 0, 0), 5, '#6F8FE0', 40)


def flap(nm, x, z, y, w, h, seq, ink, parts):
    """One split-flap letter: [(frame, letter)], the last one stays."""
    fl, br, dk, cr = parts
    for q in (-1, 1):
        rbox('%st%d' % (nm, q), (w * 0.93, 0.07, h / 2 - 0.02), (x, y, z + q * h / 4), fl, 0.015, sub=False); cyl('%sh%d' % (nm, q), 0.022, 0.03, (x + q * (w / 2 - 0.03), y - 0.035, z), br, (0, D(90), 0), 0.005, None, 10)
    for i, (f, k) in enumerate(seq):
        if k != ' ':
            o = word('%sl%d' % (nm, i), k, h * 0.95, (x, y - 0.042, z), ink if i == len(seq) - 1 else cr, 0.003); o.data.bevel_depth = 0; bpy.context.view_layer.update(); kx = min(1, w * 0.8 / max(0.01, o.dimensions.x))
            if f > 0:
                key(o, f - 1, scale=(0.001,) * 3)
            key(o, f, scale=(kx, 1, 1))
            if i < len(seq) - 1:
                key(o, seq[i + 1][0] - 1, scale=(kx, 1, 1)); key(o, seq[i + 1][0], scale=(0.001,) * 3)
            ease_all(o, 'CONSTANT')
        if f > 0:
            p = link('%sp%d' % (nm, i), None); p.location = (x, y - 0.04, z); p.rotation_mode = 'XYZ'; rbox('%sq%d' % (nm, i), (w * 0.93, 0.015, h / 2 - 0.02), (0, -0.01, h / 4), fl, 0.004, p, sub=False)
            key(p, f - 3, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(p, f - 2, scale=(1, 1, 1), rotation_euler=(D(10), 0, 0)); key(p, f + 1, scale=(1, 1, 1), rotation_euler=(D(172), 0, 0)); key(p, f + 2, scale=(0.001,) * 3); ease_all(p, 'LINEAR')
    rbox('%ss' % nm, (w * 0.93, 0.012, 0.014), (x, y - 0.052, z), dk, 0.002, sub=False)


def p_trivia():
    """An old station hall at night: three cabinets from the departures board. The middle one clatters round to WINNER."""
    dim('#1A2238', 0.05); Y = -1.0; rn = random.Random(3); wd, br = wood_mat('wd', '#2A160D', '#5A311C', 1.0, 0.35), metal('br', '#B07C30', 0.3); fl, dk, cr = mat('fl', '#15161B', 0.38), mat('dk', '#050507', 0.8), mat('cr', '#F6EAD0', 0.5); yl = shine('yl', '#FFC23D', 0.5, 0, 0.25); floor = at(0, 955, Y - 0.5).z; P = (fl, br, dk, cr); AB = 'ABCDEFGHIJKLMNOPRSTUVW'
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 6, floor)); m = stone_mat('flr', '#191C26', '#2C3140', 0.9, 0.06); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.25; bpy.context.object.data.materials.append(m)
    wl = stone_mat('wll', '#1B1F2C', '#2B3142', 0.6, 0.3); bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 8, 10), rotation=(PI / 2, 0, 0)); bpy.context.object.data.materials.append(wl); sk = flat_mat('wsk', '#3F5FA8', 0.5); nt = sk.node_tree; N = nt.nodes.new; tc, sp_, mr = N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ'), N('ShaderNodeMapRange')
    nt.links.new(tc.outputs['Object'], sp_.inputs[0]); nt.links.new(sp_.outputs['Z'], mr.inputs[0]); mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[3].default_value, mr.inputs[4].default_value = -3, 3.2, 0.07, 0.42; nt.links.new(mr.outputs[0], next(n for n in nt.nodes if n.type == 'EMISSION').inputs['Strength']); st = stone_mat('st', '#2C3143', '#434A60', 1.5, 0.3)
    for i, px in enumerate((230, 1690)):   # tall arched windows
        c = at(px, 420, 7.9); w, h = 1.75, 3.2; pts = [(-w, -h), (w, -h), (w, h * 0.4)] + [(w * math.cos(D(t)), h * 0.4 + w * math.sin(D(t))) for t in range(10, 180, 10)] + [(-w, h * 0.4)]; o = slab('wn%d' % i, pts, 0.05, sk, None, (c.x, 7.9, c.z), 0); k = slab('wf%d' % i, [(a_ * 1.13, b_ * 1.07) for a_, b_ in pts], 0.05, st, None, (c.x, 7.97, c.z), 0)
        for q in range(-2, 3):
            rbox('wm%d%d' % (i, q), (0.09, 0.12, h * 2.1), (c.x + q * w / 2.5, 7.8, c.z), dk, 0.02, sub=False)
        for q in range(6):
            rbox('wb%d%d' % (i, q), (w * 2, 0.12, 0.07), (c.x, 7.8, c.z - h + 0.4 + q * 0.95), dk, 0.02, sub=False)
    for i, px in enumerate((600, 1320)):   # columns
        c = at(px, 500, 6.5); cyl('co%d' % i, 0.55, 16, (c.x, 6.5, 2), st, (0, 0, 0), 0.04); rbox('cb%d' % i, (1.6, 1.6, 0.8), (c.x, 6.5, floor + 0.4), st, 0.06, sub=False)
    # the station clock behind the winner: the hands run round and stop at twelve
    c = at(960, 395, 6.0); R = px_size(262, 6); cyl('cf', R, 0.2, (c.x, 6, c.z), mat('cfm', '#111726', 0.35), (D(90), 0, 0), 0.03); torus('crm', R, 0.13, (c.x, 5.9, c.z), br); cg = shine('tk', '#E9C981', 0.5, 0, 0.1); lit(cg, ((0, 0.08), (10, 0.08), (24, 0.7), (149, 0.55)))
    for i in range(12):
        t = D(i * 30); g = link('tg%d' % i, None); g.location = (c.x, 5.85, c.z); g.rotation_euler = (0, t, 0); rbox('tk%d' % i, (0.07 if i % 3 else 0.13, 0.05, 0.3 if i % 3 else 0.45), (0, 0, R * 0.84), cg, 0.01, g, sub=False)
    for nm, L, w, a0 in (('hh', 0.5, 0.15, -150), ('mh', 0.74, 0.1, -760)):
        g = link(nm, None); g.location = (c.x, 5.8, c.z); g.rotation_mode = 'XYZ'; rbox(nm + 'b', (w, 0.04, R * L), (0, 0, R * L / 2), cg, 0.02, g, sub=False); key(g, 0, rotation_euler=(0, D(a0), 0)); key(g, 26, rotation_euler=(0, D(6), 0)); key(g, 31, rotation_euler=(0, 0, 0)); ease_all(g)
    for s_, (px, py, W) in enumerate(STEPS):
        t = at(px, py, Y); w = px_size(W, Y); H = t.z - floor; x0 = t.x; dp = 1.7; rbox('cab%d' % s_, (w * 0.95, dp - 0.1, H - 0.1), (x0, Y + dp / 2 + 0.05, floor + H / 2 - 0.05), wd, 0.04, sub=False); rbox('top%d' % s_, (w, dp, 0.1), (x0, Y + dp / 2, t.z - 0.05), wd, 0.03, sub=False); rbox('tr%d' % s_, (w * 0.97, dp, 0.03), (x0, Y + dp / 2 - 0.02, t.z - 0.115), br, 0.01, sub=False); rbox('ft%d' % s_, (w * 1.0, dp, 0.12), (x0, Y + dp / 2 - 0.02, floor + 0.06), wd, 0.03, sub=False)
        if s_:
            k = 1 if s_ == 1 else 0.82; z = t.z - 0.13 - 0.36 * k; rbox('bz%d' % s_, (0.66, 0.06, 0.72 * k), (x0, Y + 0.03, z), br, 0.02, sub=False); rbox('bk%d' % s_, (0.6, 0.06, 0.66 * k), (x0, Y + 0.015, z), dk, 0.01, sub=False); flap('f%d' % s_, x0, z, Y - 0.02, 0.5, 0.58 * k, [(0, str(s_ + 1))], cr, P)
        else:
            z = t.z - 0.46; rbox('bz', (0.66, 0.06, 0.66), (x0, Y + 0.03, z), br, 0.02, sub=False); rbox('bk', (0.6, 0.06, 0.6), (x0, Y + 0.015, z), dk, 0.01, sub=False); flap('f0', x0, z, Y - 0.02, 0.48, 0.54, [(0, '?')] + [(4 + 4 * i, c_) for i, c_ in enumerate('9753')] + [(22, '1')], yl, P)
            z = t.z - 1.02; cw = 0.315; rbox('bz2', (cw * 6 + 0.14, 0.06, 0.46), (x0, Y + 0.03, z), br, 0.02, sub=False); rbox('bk2', (cw * 6 + 0.08, 0.06, 0.4), (x0, Y + 0.015, z), dk, 0.01, sub=False)
            for i, ch in enumerate('WINNER'):
                end = 26 + i * 5; seq = [(0, 'AND???'[i])] + [(f, rn.choice(AB)) for f in range(3 + i % 3, end - 3, 4)] + [(end, ch)]; flap('w%d' % i, x0 + (i - 2.5) * cw, z, Y - 0.02, cw, 0.35, seq, yl, P)
    for i in range(26):   # dust in the beam
        o = ball('du%d' % i, rn.uniform(0.005, 0.011), (0, 0, 0), bpy.data.materials.get('dus') or flat_mat('dus', '#FFE2A8', 0.5)); no_light(o); x, y = rn.uniform(500, 1420), rn.uniform(60, 700); d_ = rn.uniform(0, 3); key(o, 0, location=at(x, y, d_)); key(o, 149, location=at(x + rn.uniform(-60, 60), y + rn.uniform(40, 130), d_)); ease_all(o, 'LINEAR')
    up_light(spot('key', (0.5, -7, 6.5), (0, Y, -0.6), 1, '#FFDDA8', 30, 0.6), 220, 3000); up_light(spot('clk', (0, -1, 7.5), (c.x, 6, c.z), 1, '#FFDDA8', 60, 0.9), 40, 620, 10); spot('side', (-5.5, -7, 5), (-1.9, Y, -1.1), 1100, '#FFD9A8', 45, 0.9); spot('side2', (5.5, -7, 4.5), (2.1, Y, -1.2), 950, '#9DB6FF', 45, 0.9); spot('wash', (0, 1, 9), (0, 8, 1), 500, '#5F7FD8', 110, 1.0)


def ledge(nm, px, py, W, y, floor, m, seed, deep=1.9):
    """A flat-topped outcrop of rock."""
    t = at(px, py, y); w = px_size(W, y); H = t.z - floor; bpy.ops.mesh.primitive_cube_add(size=1, location=(t.x, y + deep / 2, t.z - H / 2)); o = bpy.context.object; o.name = nm; o.scale = (w, deep, H); bpy.ops.object.transform_apply(scale=True)
    import bmesh
    from mathutils import noise
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=70, use_grid_fill=True)
    for v in bm.verts:
        q = v.co * 1.5 + Vector((seed * 3.1, 0, 0)); tp = (v.co.z + H / 2) / H; k = 0.24 * (1 - 0.85 * max(0, tp - 0.7) / 0.3); n = noise.noise_vector(q) * k + noise.noise_vector(q * 2.6) * k * 0.3; v.co.x += n.x + (v.co.x / w) * (1 - tp) * 0.55; v.co.y += n.y - (1 - tp) * 0.25; v.co.z += n.z * (0.12 if tp > 0.97 else 0.5)
    bm.to_mesh(o.data); bm.free(); o.data.materials.append(m); return o


def torch(nm, x, z, y, f, parts, L=1.5):
    wd, ir, FL = parts; cyl(nm + 's', 0.05, L, (x, y, z - L / 2), wd, (0, 0, 0), 0.01); cyl(nm + 'c', 0.12, 0.2, (x, y, z), ir, (0, 0, 0), 0.02); rn = random.Random(nm)
    for i, (m, r_, h) in enumerate(((FL[0], 0.15, 0.5), (FL[1], 0.125, 0.4), (FL[2], 0.09, 0.28))):
        pts = 20; o = cone('%sf%d' % (nm, i), r_, h, (x, y - 0.09 * i, z + 0.1 + h / 2), m, (0, 0, 0)); bpy.context.view_layer.objects.active = o; bm_ = o.modifiers.new('s', 'SUBSURF'); bm_.levels = bm_.render_levels = 3; o.rotation_mode = 'XYZ'; no_light(o); key(o, 0, scale=(0.001,) * 3); key(o, f, scale=(0.001,) * 3); key(o, f + 3, scale=(1.5, 1.5, 1.8))
        for k in range(f + 6, 152, 3):
            s_ = rn.uniform(0.85, 1.15); key(o, k, scale=(s_, s_, rn.uniform(0.8, 1.35)), rotation_euler=(0, D(rn.uniform(-9, 9)), 0))
        ease_all(o)
    l = bpy.data.lights.new(nm + 'l', 'POINT'); l.color, l.shadow_soft_size = srgb('#FF9A3C')[:3], 0.15; o = link(nm + 'l', l); o.location = (x, y - 0.35, z + 0.4)
    for k, v in [(0, 0), (f, 0), (f + 3, 190)] + [(k, rn.uniform(85, 125)) for k in range(f + 6, 152, 3)]:
        l.energy = v; l.keyframe_insert('energy', frame=k)
    h = flash(nm + 'h', (x, y + 0.2, z + 0.35), '#FF8A2E', 1.7, f, 400, 0.13); return o


def p_werewolf():
    """The clearing under the moon: two torches catch on the big rock where the winning side stands, and the wolf howls."""
    n = sc.world.node_tree.nodes['Background']; n.inputs['Color'].default_value = srgb('#16244A'); n.inputs['Strength'].default_value = 0.2; rn = random.Random(4); tr, rk = mat('tr', '#0A122B', 0.9), stone_mat('rk', '#343C55', '#59658A', 1.6, 0.6); floor = at(0, 960, -1.6).z
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 25, 0), rotation=(PI / 2, 0, 0)); bpy.context.object.data.materials.append(flat_mat('sky', '#0B1533', 0.75)); moon = stone_mat('mn', '#C9BE9A', '#FFF6DC', 1.1, 0.1); nt = moon.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Emission Strength'].default_value = 0.95; rp = next(n_ for n_ in nt.nodes if n_.type == 'VALTORGB'); nt.links.new(rp.outputs[0], b.inputs['Emission Color'])
    mo = ball('moon', px_size(168, 16), at(330, 330, 16), moon); no_light(mo); flash('halo', at(330, 330, 17), '#6F8FE0', px_size(430, 17), -20, 400, 0.4)
    for i in range(60):
        o = ball('sr%d' % i, rn.uniform(0.015, 0.035), at(rn.uniform(0, 1920), rn.uniform(0, 420), 20), bpy.data.materials.get('srm') or flat_mat('srm', '#DCE6FF', 0.7)); no_light(o)
    for i in range(46):
        y = rn.uniform(4.5, 11); px = rn.uniform(-60, 1980); hi = rn.uniform(3.4, 5.8) * (0.62 if px < 700 else 1); p = at(px, 0, y); pine('p%d' % i, p.x, y, floor - 0.3, hi, tr)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 6, floor)); bpy.context.object.data.materials.append(stone_mat('gr', '#0F1730', '#1B274A', 0.8, 0.6))
    # the crag and the wolf in front of the moon
    cr = stone_mat('crg', '#0E1630', '#1A2547', 1.4, 0.5); ledge('crag', 120, 470, 420, 3.4, floor, cr, 5, 1.6); c = at(255, 300, 3.6); w = slab('wolf', [(x * 0.46, z * 0.46) for x, z in wolf_pts()], 0.3, mat('wf', '#070C1C', 0.8, 0.6), None, (c.x - 0.1, 3.6, at(0, 470, 3.6).z + 0.83), 0.06); w.rotation_mode = 'XYZ'
    key(w, 0, rotation_euler=(0, D(9), 0)); key(w, 16, rotation_euler=(0, D(9), 0)); key(w, 30, rotation_euler=(0, D(-6), 0)); key(w, 100, rotation_euler=(0, D(-7), 0)); key(w, 118, rotation_euler=(0, D(4), 0)); ease_all(w)
    ledge('win', 1180, 655, 1080, -1.0, floor, rk, 1); ledge('lose', 350, 775, 520, -1.2, floor, rk, 2)
    for i, (px, py, r_, y) in enumerate(((640, 940, 0.42, -1.6), (760, 965, 0.3, -2.0), (1730, 945, 0.5, -1.5), (1840, 970, 0.34, -1.9), (90, 960, 0.36, -1.9), (1100, 985, 0.28, -2.4), (500, 900, 0.62, -1.5), (580, 975, 0.3, -2.0))):
        o = rock('bl%d' % i, r_, rk, None, i + 3, 0.22); o.location = at(px, py, y)
    parts = (wood_mat('tw', '#2A170C', '#4B2C18', 2, 0.7, True), metal('ir', '#3A3D48', 0.5), (flat_mat('fl0', '#FF6A1E', 1.1), flat_mat('fl1', '#FFA02E', 1.6), flat_mat('fl2', '#FFE08A', 2.2)))
    for i, (px, f) in enumerate(((668, 5), (1700, 11))):
        p = at(px, 600, -0.9); torch('to%d' % i, p.x, p.z, -0.9, f, parts, 1.9)
    for i in range(34):   # sparks off the torches, then fireflies
        p = at((668, 1700)[i % 2], 560, -0.9); o = ball('sp%d' % i, rn.uniform(0.012, 0.024), p, parts[2][1]); no_light(o); f = (5, 11)[i % 2] + rn.randrange(0, 90); key(o, 0, scale=(0.001,) * 3); key(o, f, location=p, scale=(0.001,) * 3); key(o, f + 2, scale=(1, 1, 1)); key(o, f + 34, location=p + Vector((rn.uniform(-0.5, 0.5), rn.uniform(-0.4, 0.4), rn.uniform(1.1, 2.2))), scale=(0.001,) * 3); ease_all(o)
    for i, (px, py) in enumerate(((905, 470), (1390, 440), (1830, 505))):   # eyes between the trees
        for q in (-1, 1):
            e = ball('ey%d%d' % (i, q), 0.045, at(px, py, 4.2) + Vector((q * 0.1, 0, 0)), bpy.data.materials.get('eym') or flat_mat('eym', '#FFC93D', 1.8)); no_light(e); f = 30 + i * 22; key(e, 0, scale=(0.001,) * 3); key(e, f, scale=(0.001,) * 3); key(e, f + 3, scale=(1.2, 1, 0.75)); key(e, f + 26, scale=(1.2, 1, 0.75)); key(e, f + 28, scale=(1.2, 1, 0.05)); key(e, f + 30, scale=(1.2, 1, 0.75)); ease_all(e)
    mist(8, 2.2, floor + 0.35, '#7F9BE0', 0.13, 2)
    up_light(spot('ml', (-3, -5, 7.5), (1.2, -0.8, -0.8), 1, '#C6D6FF', 62, 0.9), 420, 1500, 4); spot('ls', (-5, -6, 4.5), (-2.7, -1, -1.3), 420, '#AFC4FF', 45, 0.9); spot('bk', (-4, 6, 6), (0.8, -0.5, -0.5), 1300, '#9DB6FF', 80, 0.8)


def cottage(n, px, y, h, turn, lit=True):
    """A small timber house standing on the clearing: px across the screen, y away, h high, turned a little."""
    fl = at(0, 960, -1.6).z; e = link('ct%s' % n, None); e.location = (at(px, 0, y).x, y, fl); e.rotation_euler = (0, 0, D(turn)); e.scale = (h / 3.1,) * 3
    M = lambda k, f: bpy.data.materials.get(k) or f(); wl, wd = M('cwl', lambda: stone_mat('cwl', '#6E604E', '#A08F74', 2.2, 0.4)), M('cwd', lambda: wood_mat('cwd', '#1C0F08', '#3A2213', 2, 0.7, True)); rf = M('crf', lambda: stone_mat('crf', '#4A2420', '#74382C', 3.5, 0.7))
    gl = M('cgl', lambda: flat_mat('cgl', '#FFA63E', 1.0)) if lit else M('cgd', lambda: mat('cgd', '#0A0D18', 0.2)); b = lambda sz, loc, m, r=(0, 0, 0): setattr(rbox_at(sz, loc, m, r), 'parent', e)
    def rbox_at(sz, loc, m, r):
        o = rbox('cx%s' % n, sz, (0, 0, 0), m, 0.02, sub=False); o.location, o.rotation_euler = loc, r; return o
    b((2.2, 2.6, 1.7), (0, 0, 0.85), wl)
    me = bpy.data.meshes.new('gb'); me.from_pydata([(-1.1, -1.29, 1.7), (1.1, -1.29, 1.7), (0, -1.29, 2.75), (-1.1, 1.29, 1.7), (1.1, 1.29, 1.7), (0, 1.29, 2.75)], [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); g = link('gb%s' % n, me); me.materials.append(wl); g.parent = e
    for s in (-1, 1):
        for k in range(5):   # the roof in courses
            q = (k + 0.5) * 0.36; b((0.44, 3.1, 0.09), (s * q * math.cos(0.76), 0, 2.86 - q * math.sin(0.76)), rf, (0, s * (0.76 - 0.12), 0))
        b((0.12, 0.12, 1.75), (s * 1.06, -1.31, 0.87), wd); b((1.55, 0.1, 0.12), (s * 0.55, -1.52, 2.24), wd, (0, s * 0.76, 0)); b((0.5, 0.07, 0.6), (s * 0.58, -1.32, 1.05), wd); b((0.4, 0.08, 0.5), (s * 0.58, -1.34, 1.05), gl); b((0.04, 0.1, 0.5), (s * 0.58, -1.36, 1.05), wd); b((0.4, 0.1, 0.04), (s * 0.58, -1.36, 1.05), wd)
        for q in (-0.6, 0.6): b((0.08, 0.5, 0.55), (s * 1.1, q, 1.0), gl)
    b((2.3, 0.12, 0.12), (0, -1.31, 1.7), wd); b((0.42, 0.08, 1.0), (0, -1.32, 0.5), wd); b((0.4, 0.4, 1.0), (0.55, 0.5, 2.8), wl); b((0.34, 0.08, 0.34), (0, -1.3, 2.12), gl)
    if lit:
        for s in (-1, 1):
            l = bpy.data.lights.new('cl', 'POINT'); l.energy, l.color, l.shadow_soft_size = 7 * h, srgb('#FFA548')[:3], 0.3; o = link('cl%s%d' % (n, s), l); o.parent = e; o.location = (s * 0.6, -2.3, 0.7)


def p_village():
    """Werewolf's place while it is played (22 Dec): the clearing without the winners' rocks and torches, a village at the edge of the wood."""
    p_werewolf(); sc.frame_start, sc.frame_end = 0, 149
    for o in sc.objects:
        if _re.search(BARE['werewolf'] + r'|^bl[1356]$|^sp\d', o.name):
            o.hide_render = True
    for n, q in enumerate(((150, 1.6, 1.95, 26), (540, 3.6, 1.8, 15), (1345, 3.6, 1.75, -13), (1745, 1.4, 2.15, -27))):
        cottage(n, *q)


# ---- The other games (19 Dec, Tom: "go ahead with all"): the same place as the game's title, with the name taken away and
# three steps of the game's own stuff in front. A row of SET says what is special about a game; the rest is shared. ----
import kit as _kit, re as _re
SETCAM = (-16.2, 0.05)   # the titles' closing camera


def spt(px, py, y):
    """at() for the titles' camera."""
    v = at(px, py, y); v.z += SETCAM[1]; return v


def step_box(i, x, top, w, y, d, floor, k):
    """A block with a lip, a foot and a band: wood, stone or metal, by k = (body, trim)."""
    b, t = k[:2]; H = top - floor; rbox('stb%d' % i, (w * 0.95, d, H - 0.06), (x, y + d / 2 + 0.06, floor + H / 2 - 0.03), b, 0.05, sub=False); rbox('stt%d' % i, (w, d + 0.1, 0.16), (x, y + d / 2, top - 0.08), b, 0.04, sub=False); rbox('str%d' % i, (w * 0.97, d, 0.05), (x, y + d / 2 + 0.01, top - 0.19), t, 0.015, sub=False); rbox('stf%d' % i, (w, d + 0.06, 0.18), (x, y + d / 2 + 0.02, floor + 0.09), b, 0.04, sub=False)


def step_block(i, x, top, w, y, d, floor, k):
    """Plain heavy stone, a little uneven."""
    H = top - floor; n = 1 if H < 1.2 else 2
    for r_ in range(n):
        h = H / n; rbox('stb%d%d' % (i, r_), (w * (1 if r_ == n - 1 else 1.0), d, h - 0.02), (x, y + d / 2, floor + h * (r_ + 0.5)), k[0], 0.07, sub=False)


def step_crate(i, x, top, w, y, d, floor, k):
    """Planks with a frame round the front."""
    H = top - floor; n = max(2, round(H / 0.36)); h = H / n
    for r_ in range(n):
        rbox('stb%d%d' % (i, r_), (w * 0.97, d, h - 0.03), (x, y + d / 2 + 0.06, floor + h * (r_ + 0.5)), k[0], 0.02, sub=False)
    for q in (-1, 1):
        rbox('sfv%d%d' % (i, q), (0.2, 0.12, H), (x + q * (w / 2 - 0.1), y, floor + H / 2), k[1], 0.02, sub=False); rbox('sfh%d%d' % (i, q), (w, 0.14, 0.2), (x, y - 0.01, floor + H / 2 + q * (H / 2 - 0.1)), k[1], 0.02, sub=False)
    rbox('stp%d' % i, (w, d + 0.1, 0.07), (x, y + d / 2, top - 0.035), k[0], 0.02, sub=False)


def step_books(i, x, top, w, y, d, floor, k):
    rn = random.Random(i + 5); z = floor; n = 0; C = k[3] if len(k) > 3 else k[:2]
    while z < top - 0.02:
        t = min(rn.uniform(0.22, 0.4), top - z); t = top - z if top - z - t < 0.16 else t; last = z + t > top - 0.01; s_ = 0 if last else rn.uniform(-0.09, 0.09); ww = w * (1 if last else rn.uniform(0.9, 1)); m = C[(n + i) % len(C)]
        rbox('bka%d%d' % (i, n), (ww, d, 0.045), (x + s_, y + d / 2, z + 0.023), m, 0.015, sub=False); rbox('bkb%d%d' % (i, n), (ww, d, 0.045), (x + s_, y + d / 2, z + t - 0.023), m, 0.015, sub=False); rbox('bkc%d%d' % (i, n), (ww, 0.06, t), (x + s_, y + 0.03, z + t / 2), m, 0.025, sub=False); rbox('bkp%d%d' % (i, n), (ww * 0.97, d * 0.95, t - 0.08), (x + s_, y + d / 2 + 0.04, z + t / 2), bpy.data.materials.get('bkpp') or stone_mat('bkpp', '#CFC3A6', '#E9E0C9', 2, 0.1), 0.01, sub=False)
        for q in (-1, 1):
            rbox('bkg%d%d%d' % (i, n, q), (0.05, 0.02, t * 0.98), (x + s_ + q * ww * 0.42, y - 0.005, z + t / 2), k[2], 0.004, sub=False)
        z += t; n += 1


def step_round(i, x, top, w, y, d, floor, k):
    """A drum: a round plinth with two bands."""
    H = top - floor; r_ = w / 2; cyl('stb%d' % i, r_ * 0.96, H - 0.04, (x, y + r_ * 0.8, floor + H / 2 - 0.02), k[0], (0, 0, 0), 0.05, None, 72).scale = (1, 0.8, 1)
    for z, t in ((top - 0.07, 0.14), (floor + 0.09, 0.18)):
        cyl('stt%d%d' % (i, z > 0), r_, t, (x, y + r_ * 0.8, z), k[1], (0, 0, 0), 0.04, None, 72).scale = (1, 0.8, 1)


STEP = {'box': step_box, 'block': step_block, 'crate': step_crate, 'books': step_books, 'round': step_round}
W_ = lambda a_='#2E170B', b_='#633A1D', r_=0.38: wood_mat('pdw' + a_, a_, b_, 1.0, r_)
S_ = lambda a_, b_, n=1.6, k=0.4: stone_mat('pds' + a_, a_, b_, n, k)
G_ = lambda c='#C9953A', r_=0.3, e=0.06: metal('pdg' + c, c, r_, e)


def number(i, x, z, y, h, m, kind, k):
    """1, 2, 3 on the front: 'plate' a framed plate, 'cut' straight on the body, 'disc' a round badge."""
    big = h * (1.15 if i == 0 else 1)
    if kind == 'plate':
        rbox('npl%d' % i, (big * 1.25, 0.06, big * 1.3), (x, y - 0.02, z), k[1], 0.04, sub=False); rbox('npi%d' % i, (big * 1.1, 0.06, big * 1.15), (x, y - 0.035, z), bpy.data.materials.get('npdk') or mat('npdk', '#14141C', 0.5), 0.03, sub=False)
    elif kind == 'disc':
        cyl('npl%d' % i, big * 0.74, 0.1, (x, y - 0.02, z), k[1], (D(90), 0, 0), 0.03, None, 56); cyl('npi%d' % i, big * 0.64, 0.1, (x, y - 0.035, z), bpy.data.materials.get('npdk') or mat('npdk', '#14141C', 0.5), (D(90), 0, 0), 0.02, None, 56)
    o = word('num%d' % i, str(i + 1), big * (1.0 if kind == 'cut' else 0.86), (x, y - (0.05 if kind == 'cut' else 0.08), z), m, 0.04); return o


TEAM = [(1180, 655, 960), (350, 775, 520)]   # games that end on two teams: winners, others
# id: (step kind, (body, trim, ...), number kind, number material, options)
#   hide: names of title objects to take away; off: the title's frame at which the clip starts; y: where the steps stand;
#   key/side: light on the winner / the others; run: extra things for this game
SET = {}


CALM = {'ducks': r'^go\d', 'memory': r'^t[abko]\d|^tl', 'pindrop': r'^(dt|da|dr)\d'}
BARE = {'bluff': r'^(fl|fb|pg)\d_|^(tab|sp|clip|cl|no|tx|kv|kh|lf)-?\d|^(cc|sb|sr|sk|sg|shd)$', 'trivia': r'^(cab|top|tr|ft|f|w|co|cb|tg|tk)\d|^b[zk]|^(cf|crm|h[hm]|mh|hr|mn|ha|hb)b?$', 'werewolf': r'^(win|lose)$|^to\d'}


def blank(name, fs, W, H, Z, st, st2, f0=58):
    """carved()'s block without the name, so nothing hangs in the air in the backgrounds."""
    rbox('base', (W, 2.6, H), (0, -0.2, Z), st, 0.1, sub=False); rbox('step', (W + 1, 3.4, 0.35), (0, -0.2, Z - H / 2 + 0.02), st2, 0.08, sub=False)


def podium_set(i, plain=False):
    if plain and i in BARE:   # the three made by hand: their winner scene without the steps
        globals()['p_' + i](); sc.frame_start, sc.frame_end = 0, 149
        for o in sc.objects:
            if _re.search(BARE[i], o.name):
                o.hide_render = True
        return
    o_ = SET.get(i, {}); g = globals(); _kit.CAM_Y = SETCAM[0]; seen = []; real, car, bw = g['word'], g.get('carved'), g.get('bulb_word')
    def w2(name, text, *q, **k):
        o = real(name, text, *q, **k); seen.append((o, text)); return o
    g['fly_in'] = lambda *q, **k: None; g['word'] = w2; g['carved'] = blank if plain else lambda *q, **k: None; g['bulb_word'] = lambda nm, *q, **k: link(nm, None); had = set(sc.objects)
    try:
        g['t_' + i]()
    finally:
        g['word'], g['carved'], g['bulb_word'] = real, car, bw
    keep = o_.get('keep', r'^$'); hide = o_.get('hide', r'^$'); T0 = o_.get('off', 20)
    alive = set(sc.objects)
    for o, t in seen:   # some words were turned into other things on the way and are gone
        try:
            if o in alive and not _re.search(keep, o.name):
                o.hide_render = True
        except ReferenceError:
            pass
    for o in set(sc.objects) - had:
        if _re.search(hide, o.name) or (o.type == 'FONT' and not _re.search(keep, o.name)):
            o.hide_render = True
        if o_.get('solid'):   # the name was cut out of something: fill it in again
            for m in [m for m in o.modifiers if m.type == 'BOOLEAN']:
                o.modifiers.remove(m)
    for nm, (col, e) in o_.get('paint', {}).items():   # quieter behind the names: a new color and a steady glow
        b = bpy.data.materials[nm].node_tree; b.animation_data_clear(); em = next((n_ for n_ in b.nodes if n_.type == 'EMISSION'), None)
        if em:
            em.inputs['Color'].default_value = srgb(col); em.inputs['Strength'].default_value = e; continue
        t_ = b; b = b.nodes['Principled BSDF']; [t_.links.remove(l_) for l_ in list(t_.links) if l_.to_socket == b.inputs['Base Color']]; b.inputs['Base Color'].default_value = b.inputs['Emission Color'].default_value = srgb(col); b.inputs['Emission Strength'].default_value = e
    for pat, v in o_.get('move', {}).items():
        for o in set(sc.objects) - had:
            if (o.parent is None or pat[0] == '!') and _re.search(pat.lstrip('!'), o.name):   # '!' also moves things held by others
                o.delta_location = Vector(v)
    c = sc.camera; c.animation_data_clear(); c.location = (0, SETCAM[0], SETCAM[1]); c.rotation_euler = (D(90), 0, 0); sc.frame_start, sc.frame_end = T0, T0 + 99
    if plain:
        if i == 'wordhunt':   # its own light comes from the letters, which are away here
            spot('wha', (-5, -8, 3), (-2, 1, -0.5), 5200, '#FF8A3C', 62, 1.2); spot('whb', (5, -8, 6), (2, 1, 0.8), 3600, '#7FC4FF', 62, 1.2)
        if plain == 'back' and i in CALM:   # behind a game being played: without the things that look like its own pieces
            for o in set(sc.objects) - had:
                r_ = o
                while r_.parent:
                    r_ = r_.parent
                if _re.search(CALM[i], r_.name) or _re.search(CALM[i], o.name):
                    o.hide_render = True
        return
    kind, k = o_.get('step', 'box'), o_['mats'](); nk, nm = o_.get('num', 'plate'), o_.get('ink', lambda: shine('npn', '#F2C45A', 0.35, 0.5, 0.12))(); Y = o_.get('y', -4.6); floor = spt(0, 962, Y).z; dp = 1.3
    if o_.get('ground', True):
        rbox('pgr', (40, 60, 0.4), (0, Y + 1.3 + (30 if o_.get('back') else -27) , floor - 0.2), (o_.get('gmat') or (lambda: k[0]))(), 0.02, sub=False)
    for n, (px, py, W) in enumerate(TEAM if o_.get('team') else STEPS):
        p = spt(px, py, Y); w = px_size(W, Y); STEP[kind](n, p.x, p.z, w, Y, dp, floor, k); h = min(0.5, (p.z - floor) * 0.46); number(n, p.x, floor + (p.z - floor) * (0.5 if n else 0.52), Y - o_.get('lip', 0.0), h, nm, nk, k)
    L = o_.get('light', '#FFDDA8'); up_light(spot('pkey', (0.4, Y - 5.5, 6.6), (0, Y, -0.5), 1, L, 32, 0.6), o_.get('dark', 120), o_.get('key', 1500), T0 + 2); e = o_.get('side', 520); spot('ps1', (-5.5, Y - 5.5, 5), (-1.75, Y, -1.1), e, L, 42, 0.9); spot('ps2', (5.5, Y - 5.5, 4.6), (1.85, Y, -1.2), e * 0.9, o_.get('cool', '#9DB6FF'), 42, 0.9)
    if 'run' in o_:
        o_['run'](T0, Y, floor, k)


SET.update({
    'crowd': dict(step='box', mats=lambda: (mat('pb', '#1A1433', 0.35), G_('#C8952F')), num='disc', light='#FFE2B0', key=1900, side=700),
    'charades': dict(step='box', mats=lambda: (W_('#2C150C', '#5A2E18'), G_()), light='#FFD9A0'),
    'clock': dict(step='round', mats=lambda: (W_('#1E0F0A', '#43231A'), G_('#D69A2C')), num='disc', light='#FFE0AE'),
    'fib': dict(step='block', mats=lambda: (S_('#4A4E5C', '#878C9C'), G_()), num='disc', light='#FFE6C4'),
    'potato': dict(step='crate', mats=lambda: (W_('#4A2C14', '#8A5A2E', 0.55), W_('#2E1A0C', '#5E3A1C', 0.5)), num='cut', ink=lambda: mat('pink', '#F4E4C1', 0.6), light='#FFC98A'),
    'bluffcards': dict(step='box', mats=lambda: (W_('#1E0F08', '#48280F'), G_()), light='#FFE0AE'),
})

SET.update({
    'bracket': dict(step='box', mats=lambda: (mat('pb', '#8E1420', 0.4), G_()), num='disc', move={'.': (0, 0, 0.0)}, light='#FFE6C4', key=1700),
    'imposter': dict(step='block', mats=lambda: (S_('#55585F', '#8E9198'), G_('#E0A52E')), num='plate', light='#FFDDA8'),
    'mystery': dict(step='round', mats=lambda: (S_('#C9C4B8', '#ECE7DA', 1.2, 0.1), G_()), num='disc', gmat=lambda: S_('#1B2250', '#2A3470'), light='#E4ECFF'),
    'cookiejar': dict(step='crate', mats=lambda: (W_('#7A4A22', '#B57C42', 0.5), W_('#4A2A12', '#7E4E26', 0.5)), num='cut', ink=lambda: mat('pink', '#FFF1D2', 0.6), gmat=lambda: W_('#4A2810', '#8A5426'), keep='^lbw'),
    'haunted': dict(step='block', mats=lambda: (S_('#3E4A4C', '#78878A', 1.3, 0.9), G_('#7FBF9A')), num='cut', ink=lambda: shine('pgi', '#8CFFC4', 0.5, 0, 0.7), light='#C8FFE4', gmat=lambda: S_('#1C2E24', '#38553F', 2, 0.8)),
    'control': dict(step='box', mats=lambda: (metal('pst', '#4B5563', 0.45), metal('ptr', '#A9B2BE', 0.3)), ink=lambda: shine('pgi', '#FFB52E', 0.4, 0, 1.2), hide=r'^[cr]\d[hbg]$', light='#DCE8FF', cool='#7FFFD0'),
    'funny': dict(step='box', mats=lambda: (mat('pb', '#7A1226', 0.35), G_()), num='disc', paint={'pnl': ('#2A1626', 0.12)}, hide='^rl', light='#FFE2B0'),
    'quick': dict(step='block', mats=lambda: (S_('#4E5A58', '#8C9A94'), G_('#C98A3A')), num='disc', hide='^none', light='#FFE0B4'),
})

SET.update({
    'sketch': dict(step='box', mats=lambda: (W_(), G_('#E2B53A')), light='#FFD9A0'),
    'faker': dict(step='round', mats=lambda: (W_('#3B2415', '#6F472A'), G_()), num='disc', light='#FFE4C2'),
    'grid': dict(step='block', mats=lambda: (S_('#465350', '#7C8A80', 1.6, 0.5), G_('#C9953A')), num='cut', ink=lambda: shine('pgi', '#FFB52E', 0.4, 0, 1.0), hide='^(eg|dm|pl)', light='#FFD59A'),
    'bowl': dict(step='box', mats=lambda: (W_(), G_()), num='disc', light='#FFDDA8'),
    'dash': dict(step='box', mats=lambda: (mat('pb', '#E8E4DA', 0.5), mat('pt', '#C22F2A', 0.4)), num='cut', ink=lambda: mat('pink', '#B3211E', 0.5), gmat=lambda: S_('#6E1F18', '#93332A', 9, 0.4), light='#FFE6C8'),
    'shade': dict(step='round', mats=lambda: (metal('pst', '#A9AEB6', 0.35), metal('ptr', '#D6DAE0', 0.25)), num='disc', hide='^d[cb]\\d\\d', gmat=lambda: W_('#3B2415', '#7A4E2C'), light='#FFF0DC'),
    'pindrop': dict(step='box', mats=lambda: (W_(), G_()), light='#FFDDA8'),
    'wordhunt': dict(step='block', mats=lambda: (S_('#5B4A44', '#97827A', 1.4, 0.8), G_()), num='cut', ink=lambda: shine('pgi', '#FF8A3C', 0.5, 0, 0.9), hide='^ik', light='#FFB27A', cool='#7FC4FF', side=900, key=1800),
    'debate': dict(step='crate', mats=lambda: (W_('#5A3A1C', '#8E6234', 0.6), W_('#3A2310', '#69441F', 0.5)), num='cut', ink=lambda: mat('pink', '#F4E4C1', 0.6), move={'^(?!hl|fl)': (0, 0, 0)}, light='#FFD9A0'),
    'monster': dict(step='round', mats=lambda: (metal('pst', '#7A4A1E', 0.4), G_('#C98A3A')), num='disc', light='#E8FFD8', cool='#7FFFC0'),
})

P_ = lambda c, r=0.35: shine('pdp' + c, c, r, 0, 0.06)
WHITE = lambda: mat('pink', '#FFFFFF', 0.5)


def kid(col, trim, floor, kind='round', **k):
    """The bright games: shiny toy steps."""
    return dict(dict(step=kind, mats=lambda: (P_(col), P_(trim)), num='cut', ink=WHITE, gmat=lambda: P_(floor, 0.6), light='#FFF4E4', cool='#FFF4E4', dark=300, key=900, side=450), **k)


SET.update({
    'gold': dict(step='crate', mats=lambda: (W_('#3B2412', '#75502C', 0.7), W_('#2A180B', '#5A3A1E', 0.6)), num='cut', ink=lambda: G_('#FFC93A', 0.25), gmat=lambda: S_('#2E2622', '#5C4C42', 1.5, 0.8), light='#FFD08A'),
    'describe': dict(step='box', mats=lambda: (W_(), mat('pch', '#EDEAE0', 0.8)), num='plate', ink=lambda: mat('pink', '#F4F1E6', 0.8), light='#FFE6C4'),
    'knockout': dict(step='crate', mats=lambda: (W_('#4A2C14', '#8A5A2E', 0.55), W_('#2E1A0C', '#5E3A1C', 0.5)), num='cut', ink=lambda: mat('pink', '#F4E4C1', 0.6), gmat=lambda: S_('#2A2836', '#45415A', 2, 0.6), light='#FFC08A'),
    'letters': dict(step='books', mats=lambda: (mat('b1', '#7A1F26', 0.6), mat('b2', '#1F4A42', 0.6), G_('#D8A93F'), [mat('b1', '#7A1F26', 0.6), mat('b2', '#1F4A42', 0.6), mat('b3', '#27365E', 0.6), mat('b4', '#8A5A22', 0.6)]), num='disc', paint={'pp': ('#6B5638', 0)}, gmat=lambda: W_(), light='#FFE0B0'),
    'deepcut': dict(step='block', mats=lambda: (S_('#5E4A3C', '#A0805E', 1.2, 0.8), G_()), num='cut', ink=lambda: shine('pgi', '#35E0E8', 0.2, 0, 0.9), solid=True, hide='^cut', light='#FFE0B4'),
    'spin': dict(step='round', mats=lambda: (mat('pb', '#1A120E', 0.35), metal('ptr', '#C98A3A', 0.3)), num='disc', light='#FFC98A'),
    'tower': dict(step='block', mats=lambda: (S_('#C4BBA8', '#ECE4D2', 1.6, 0.2), G_()), num='disc', light='#FFE6C4', gmat=lambda: S_('#2A2A48', '#3E3E62')),
    'lineup': dict(step='round', mats=lambda: (S_('#C9C4B8', '#ECE7DA', 1.2, 0.1), G_()), num='disc', gmat=lambda: S_('#1E3A3C', '#2E5254'), light='#FFE6C4'),
    'auction': dict(step='box', mats=lambda: (W_('#3A120A', '#7A2E18', 0.3), G_()), light='#FFD9A0'),
    'agents': dict(step='crate', mats=lambda: (W_('#6A6258', '#A89C8A', 0.7), W_('#4A443C', '#7C7264', 0.6)), num='cut', ink=WHITE, hide='^gs', gmat=lambda: S_('#1E4A1C', '#3C7A2C', 6, 0.9), light='#FFE6C4'),
    'meld': dict(step='block', mats=lambda: (S_('#5E5A7A', '#9490AE', 1.6, 0.3), G_('#FFB52E')), num='cut', ink=lambda: shine('pgi', '#FFB52E', 0.4, 0, 1.0), solid=True, hide='^i\d', light='#FFE0B4'),
    'split': dict(step='block', mats=lambda: (S_('#6E2A1C', '#A84A32', 3, 0.5), G_()), num='disc', light='#FFE0B4', gmat=lambda: S_('#26264A', '#3A3A62')),
    'estimate': dict(step='round', mats=lambda: (W_('#3B2415', '#7A4E2C'), G_()), num='disc', gmat=lambda: S_('#1C4A1C', '#357A30', 6, 0.9), light='#FFE6C4'),
    'rebus': dict(step='block', mats=lambda: (S_('#8E887C', '#D2CBBE', 1.6, 0.3), G_('#E0A52E')), num='cut', ink=lambda: shine('pgi', '#FFB52E', 0.4, 0, 1.0), light='#FFE6C4', gmat=lambda: S_('#24244A', '#383862')),
    'whosaid': dict(step='box', mats=lambda: (mat('pb', '#1B1418', 0.35), metal('ptr', '#A9B2BE', 0.3)), num='disc', light='#FFE0C0'),
    'straight': dict(step='block', mats=lambda: (S_('#6E6A66', '#A8A29A', 1.6, 0.4), G_()), num='cut', ink=lambda: shine('pgi', '#F2C45A', 0.35, 0.4, 0.5), gmat=lambda: S_('#24223A', '#3A3752'), light='#FFE6C4'),
    'sound': kid('#FF4FA0', '#FFC83D', '#5B2A9A'), 'alibi': kid('#8A5BFF', '#FFC83D', '#1F4E6E', 'box'), 'ducks': kid('#FF8A3C', '#FFFFFF', '#5CCB62', 'box'), 'freeze': kid('#35B8F0', '#FFFFFF', '#6A2A9A', hide='^(i[be]|cb|cx)'), 'hunt': kid('#FF5A50', '#FFFFFF', '#F0C04A'),
    'copycat': kid('#8A5BFF', '#FFC83D', '#1F7A4E'), 'memory': kid('#FF5FB0', '#FFFFFF', '#E0602A', 'box'), 'rps': kid('#FF5A50', '#FFFFFF', '#E8B860', 'box'), 'hide': kid('#FF8A3C', '#FFFFFF', '#C89A5A'), 'thinice': kid('#BFE9FF', '#FFFFFF', '#2A78D8', 'block', ink=lambda: mat('pink', '#1F5FB8', 0.5)), 'story': kid('#FFB52E', '#FFFFFF', '#5A2EA8', 'box'),
})


def more(i, **k):
    SET[i].update(k)


more('gold', key=2600, side=1300, dark=400); more('whosaid', mats=lambda: (W_('#4A1216', '#8A2A2C', 0.35), G_()), key=2400, side=1200); more('wordhunt', mats=lambda: (S_('#8A4A34', '#D07A50', 1.4, 0.8), G_()), key=3200, side=1500, dark=500)
more('grid', mats=lambda: (S_('#66736D', '#A3B0A4', 1.6, 0.5), G_('#C9953A')), hide='^(dm[6-9]|eg[6-9]|eg10(-10|10|0-1|01)$|pl([6-9]|10)$)', key=2200, side=1000); more('spin', key=2400, side=1100, dark=300); more('agents', key=2200, side=1000); more('knockout', key=2200, side=1000); more('describe', key=2200, side=900)
more('rps', move={'^ro': (-0.7, 0, 2.6), '^pa': (-2.1, 0, 2.7), '^sc': (0.2, 0, 2.3)}); more('alibi', move={'^fx': (-0.4, 0, 1.7), '^(ea|tg|pz)': (0.9, 0, 1.5)}); more('hunt', move={'^ty': (0, 0, 1.15)}); more('hide', move={'^c\\d': (0, 0, 0.7)})
more('thinice', move={'!^p0$': (-2.6, 0, 1.0), '!^p1$': (0, 0, -3), '!^p2$': (2.0, 0, 0.9), '!^p3$': (4.0, 0, 1.3)}); more('lineup', move={'.': (0, 0, 0)}); more('estimate', key=2000, side=900); more('sketch', key=2000)
for i_ in ('crowd', 'agents', 'bowl'):
    more(i_, team=True, step='box' if i_ != 'agents' else 'crate')
SET['fairpoint'] = dict(step='box', mats=lambda: (W_('#4A2C14', '#9A6A38', 0.45), G_('#C9953A')), num='disc', hide=r'^(b[kpl]\d|ral|rol|r[ac]$)', gmat=lambda: W_('#24130A', '#4E2E18'), light='#FFE4B8', key=2000, side=900)
SET['dares'] = dict(step='box', mats=lambda: (W_('#4A2412', '#8A4C27'), G_('#C9953A')), num='disc', hide=r'^cloth', gmat=lambda: W_('#241109', '#452514'), light='#FFD9A0', key=2000, side=900, move={'^gb[23]$': (0, 0, -0.3)})
more('meld', paint={'gw': ('#C9761A', 0.5)})


# 20 Dec (Tom: "Far too childish"): the kids' games in the same dark look; their places are in night.py.
SET.update({
    'hunt': dict(step='block', mats=lambda: (S_('#4E5266', '#8A8EA2', 1.6, 0.2), G_()), num='disc', gmat=lambda: S_('#22264A', '#343A66'), light='#FFE6C4'),
    'copycat': dict(step='block', mats=lambda: (S_('#3E5248', '#7C9484', 1.8, 0.8), G_('#C98A3A')), num='cut', ink=lambda: shine('pgi', '#FFB52E', 0.4, 0, 1.0), gmat=lambda: S_('#16281F', '#2E4A3A', 2, 0.8), light='#E8FFD8'),
    'ducks': dict(step='box', mats=lambda: (W_(), G_()), num='disc', light='#FFE0B4'),
    'freeze': dict(step='round', mats=lambda: (mat('pb', '#8CC8F5', 0.15), metal('ptr', '#DDE8F5', 0.2)), num='cut', ink=lambda: mat('pink', '#F4FBFF', 0.3), gmat=lambda: S_('#16244A', '#24386A'), light='#DDEBFF', cool='#FF9AD8'),
    'memory': dict(step='block', mats=lambda: (S_('#57483E', '#94806E', 1.6, 0.2), G_()), num='cut', ink=lambda: G_('#F2C45A'), gmat=lambda: W_(), light='#FFE0B0'),
    'rps': dict(step='block', mats=lambda: (S_('#50566A', '#8C92A6', 1.6, 0.2), G_()), num='disc', gmat=lambda: S_('#20263A', '#323A54'), light='#FFE6C4'),
    'sound': dict(step='round', mats=lambda: (mat('pb', '#1A1512', 0.35), metal('ptr', '#C9783A', 0.25)), num='disc', gmat=lambda: W_(), light='#FFE0B8', key=2200, side=1000),
    'story': dict(step='books', mats=lambda: (mat('b1', '#7A1F26', 0.6), mat('b2', '#1F4A42', 0.6), G_('#D8A93F'), [mat('b1', '#7A1F26', 0.6), mat('b2', '#1F4A42', 0.6), mat('b3', '#4A2A6A', 0.6), mat('b4', '#8A5A22', 0.6)]), num='disc', gmat=lambda: W_(), light='#FFE0B0'),
    'hide': dict(step='crate', mats=lambda: (W_('#3A2A18', '#6E5232', 0.6), W_('#241A0E', '#4A3620', 0.6)), num='cut', ink=lambda: mat('pink', '#E9F4C8', 0.6), gmat=lambda: S_('#12241A', '#20402E', 2, 0.9), light='#EAFFD8'),
    'thinice': dict(step='block', mats=lambda: (mat('pb', '#CFE6F8', 0.3), mat('ptr', '#5AA0D0', 0.2)), num='cut', ink=lambda: mat('pink', '#1C4E86', 0.4), gmat=lambda: mat('pgm', '#A8CBE4', 0.4), light='#EAF4FF', cool='#4CF0B0', move={'!^pn[01]$': (-3.0, 0, 0), '!^pn[23]$': (3.6, 0, 0)}),
    'alibi': dict(step='box', mats=lambda: (W_('#3B2415', '#6F472A'), G_()), num='plate', gmat=lambda: S_('#2E3234', '#464C4E'), light='#FFE2B0'),
})


# ---- Signs between rounds (19 Dec, Tom: "Just do them all"): the same place, and a hanging sign in the game's own material.
# The page writes "Round 2" on its dark middle (the middle is at 50%, 24.1% of the picture, as for the older ones). ----
SIGNS = {'werewolf': lambda: (S_('#55585F', '#8E9198', 1.4, 0.8), G_('#8A7A5A', 0.5)), 'whosaid': None, 'letters': lambda: (mat('b1', '#7A1F26', 0.6), G_()), 'thinice': lambda: (P_('#DDF3FF'), P_('#2A78D8')), 'dash': lambda: (P_('#E8E4DA', 0.5), mat('pt', '#C22F2A', 0.4))}

# These have their best part at the top or in the middle, so the sign comes up from below on two posts instead
# (middle at 50%, 75%; the same list is RB_LOW in js/tv.js).
LOW = 'werewolf fairpoint trivia bracket mystery clock potato monster straight cookiejar rebus haunted quick split debate faker tower auction bowl fib lineup sketch spin control ducks freeze copycat hide imposter charades describe pindrop estimate knockout gold'.split()


def sign(i):
    S = 20; o_ = SET.get(i, {}); o_['hide'] = o_.get('sghide', o_.get('hide', r'^$')); podium_set(i, True)   # sghide: what the sign's scene hides, when the winner scene hides more
    m = SIGNS.get(i) or SET.get(i, {}).get('mats') or (lambda: (W_(), G_())); body, trim = m()[:2]
    d = -2.2; _kit.CAM_Y = SETCAM[0] if i not in BARE else _kit.CAM_Y; c = sc.camera; lo = i in LOW; py = 810 if lo else 260; P = spt(960, py, d) if i not in BARE else at(960, py, d); w, h = px_size(1180, d), px_size(330, d); e = px_size(56, d)
    pl = link('plq', None); pl.rotation_mode = 'XYZ'; rbox('sga', (w, 0.3, h), (0, 0, 0), shine('sgin', '#14131F', 0.45, 0.1, 0.03), 0.1, pl); t = 0.08
    rbox('sgt', (w + t * 2, 0.26, h + t * 2), (0, 0.05, 0), trim, 0.1, pl); rbox('sgb', (w + e * 2, 0.34, h + e * 2), (0, 0.2, 0), body, 0.08, pl, sub=False)
    for q in (-1, 1):
        cyl('sgr%d' % q, 0.035, 6, (q * w * 0.36, 0.25 if lo else 0.2, (h / 2 + 3) * (-1 if lo else 1)), trim, (0, 0, 0), 0, pl, 12); cyl('sgk%d' % q, 0.11, 0.12, (q * w * 0.36, 0.0, (h / 2 + e * 0.5) * (-1 if lo else 1)), trim, (D(90), 0, 0), 0.02, pl, 24)
        for r_ in (-1, 1):
            ball('sgn%d%d' % (q, r_), 0.06, (q * (w / 2 + e * 0.55), 0.02, r_ * (h / 2 + e * 0.5)), trim, pl)
    U = Vector((0, 0, -5 if lo else 5)); f = lambda n: n - 8 + S
    key(pl, f(8), location=P + U, rotation_euler=(0, D(-5), 0)); key(pl, f(17), location=P - U * 0.03, rotation_euler=(D(-6), D(2.2), 0)); key(pl, f(22), location=P + U * 0.008, rotation_euler=(D(4), D(-1.4), 0)); key(pl, f(28), location=P, rotation_euler=(0, D(0.5), 0)); key(pl, f(34), rotation_euler=(0, 0, 0)); key(pl, f(69), location=P, rotation_euler=(0, 0, 0)); key(pl, f(72), location=P - U * 0.03); key(pl, f(81), location=P + U); ease_all(pl)
    spot('sgl', (1.2, d - 5, 4.6), tuple(P), SET.get(i, {}).get('sign', 620), SET.get(i, {}).get('light', '#FFE2B8'), 46, 0.9); sc.frame_start, sc.frame_end = S, S + 77
