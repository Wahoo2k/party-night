# Winner scenes and round signs for the six newest games (23 Dec): Medal Rush, Bump Off, Lob Squad, Groan Town, Bridge Out
# and Slow Getaway. Loaded after podium.py; same steps, same camera, same rules (keep y 900 and below plain, frame 0 is a still).
# Each has one small thing of its own happening beside the winners, over within about two seconds of first place rising.


def run_medals(T0, Y, floor, k):
    """Gold, silver and bronze on the steps, and paper confetti coming down from the roof."""
    for n, c in enumerate(('#E8B23A', '#C9CED8', '#B8733A')):
        bpy.data.objects['npl%d' % n].data.materials[0] = metal('mdl%d' % n, c, 0.25, 0.2); bpy.data.objects['num%d' % n].data.materials[0] = metal('mdn%d' % n, c, 0.25, 0.35)
    rn = random.Random(21); cs = [shine('cfm%d' % i, c, 0.6, 0, 0.45) for i, c in enumerate(('#E8B23A', '#E8E2D0', '#B3261E', '#1F4FA8'))]
    for i in range(150):
        x, y = rn.uniform(-6.5, 6.5), rn.uniform(-3.2, 3.0); f = T0 + 2 + rn.randrange(0, 44); o = rbox('cf%d' % i, (0.1, 0.01, 0.065), (x, y, 9), cs[i % 4], 0.002, sub=False); o.rotation_mode = 'XYZ'
        key(o, f, location=(x, y, 3.7), rotation_euler=(0, 0, 0)); key(o, f + 58, location=(x + rn.uniform(-0.9, 0.9), y, -3.4), rotation_euler=(rn.uniform(5, 12), rn.uniform(-3, 3), rn.uniform(-4, 4))); ease_all(o, 'LINEAR')


def run_bumpoff(T0, Y, floor, k):
    """Somebody's empty ring gets flipped out of the pool: a splash behind each of the lower steps."""
    dr = mat('drp', '#BFEFF5', 0.05); dr.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = srgb('#7FE8F0'); dr.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.35; rn = random.Random(8)
    for n, (px, f) in enumerate(((700, T0 + 8), (1225, T0 + 16))):
        p = spt(px, 760, -1.4)
        for i in range(46):
            a_ = rn.uniform(-0.75, 0.75); v = rn.uniform(1.5, 3.4); o = ball('dp%d_%d' % (n, i), rn.uniform(0.03, 0.1), p, dr); key(o, 0, scale=(0.001,) * 3); key(o, f - 1, scale=(0.001,) * 3, location=p)
            for t in range(0, 27, 3):
                u = t / 26; key(o, f + t, location=p + Vector((a_ * v * u * 1.3, rn.uniform(-0.02, 0.02), v * 2.2 * u * (1 - u) * 1.35 - 0.6 * u)), scale=(1, 1, 1.25))
            key(o, f + 28, scale=(0.001,) * 3)


def run_lob(T0, Y, floor, k):
    """Two late snowballs come in and burst on the lower steps, and stay stuck there."""
    sn = bpy.data.materials['snw']; rn = random.Random(4)
    for n, f in ((1, T0 + 14), (2, T0 + 26)):
        px, py, W = STEPS[n]; t = spt(px + (150 if n == 1 else -150), py + (105 if n == 1 else 70), Y - 0.08); s = Vector((-7 if n == 1 else 7, Y - 5, 2.4)); o = ball('lsb%d' % n, 0.2, s, sn)
        for q in range(0, 13, 2):
            u = q / 12; key(o, f - 12 + q, location=s.lerp(t, u) + Vector((0, 0, 1.5 * u * (1 - u))), scale=(1, 1, 1))
        key(o, 0, scale=(0.001,) * 3); key(o, f - 13, scale=(0.001,) * 3); key(o, f + 2, scale=(1.1, 0.42, 0.95), location=t); ease_all(o, 'LINEAR')
        for i in range(11):   # what stays stuck: an uneven star of lumps
            a_ = i * 2 * PI / 11 + rn.uniform(-0.2, 0.2); r_ = rn.choice((0.14, 0.2, 0.24, 0.3, 0.46)); c = ball('lsl%d_%d' % (n, i), rn.uniform(0.05, 0.08) if r_ > 0.4 else rn.uniform(0.1, 0.16), t + Vector((math.cos(a_) * r_, 0.02, math.sin(a_) * r_)), sn); c.rotation_mode = 'XYZ'; c.rotation_euler = (0, -a_, 0); key(c, 0, scale=(0.001,) * 3); key(c, f, scale=(0.001,) * 3); key(c, f + 3, scale=(rn.uniform(0.9, 1.35), 0.42, 1))
        for i in range(16):
            c = ball('lsc%d_%d' % (n, i), rn.uniform(0.025, 0.07), t, sn); a_ = rn.uniform(0, 2 * PI); r_ = rn.uniform(0.5, 1.2); key(c, 0, scale=(0.001,) * 3); key(c, f - 1, scale=(0.001,) * 3, location=t); key(c, f, scale=(1, 1, 1)); key(c, f + 7, location=t + Vector((math.cos(a_) * r_, -0.5, math.sin(a_) * r_ * 0.8 + 0.2))); key(c, f + 17, location=t + Vector((math.cos(a_) * r_ * 1.3, -0.7, -1.2)), scale=(0.6, 0.6, 0.6)); key(c, f + 19, scale=(0.001,) * 3)


def run_groan(T0, Y, floor, k):
    """Green hands push up out of the lawn between the winners and grab at them."""
    gr, dt = bpy.data.materials['zg'], bpy.data.materials['dirt']; q = spt(205, 330, 3.7); bpy.data.objects['sgn'].hide_render = True; rbox('sgn2', (2.0, 0.12, 0.56), (q.x, q.y, q.z), bpy.data.materials['neon'], 0.05, sub=False); word('dnr', 'DINER', 0.42, (q.x, 3.6, q.z), mat('dnk', '#0C1A12', 0.8), 0.02)   # a roadside sign, clear of the winner's face
    cyl('dpl', 0.07, 6, (q.x, 3.8, q.z - 3.1), mat('dpm', '#2A2A30', 0.5), (0, 0, 0), 0.01); bpy.data.objects['lamp'].data.animation_data_clear(); bpy.data.objects['lamp'].data.energy = 0; [n for n in bpy.data.materials['dw'].node_tree.nodes if n.type == 'EMISSION'][0].inputs['Strength'].default_value = 0.6
    l = bpy.data.materials['neon'].node_tree; l.animation_data_clear(); next(q for q in l.nodes if q.type == 'EMISSION').inputs['Strength'].default_value = 0.9
    for n, (px, f, s) in enumerate(((708, T0 + 12, 0.62), (1212, T0 + 20, 0.62), (150, T0 + 30, 0.7), (1785, T0 + 26, 0.7))):
        p = spt(px, 955, Y + 0.3); x = p.x; m = ball('gmd%d' % n, 0.5, (x, Y + 0.3, floor), dt); m.scale = (1.2, 0.8, 0.3)
        g = link('garm%d' % n, None); g.rotation_mode = 'XYZ'; g.scale = (s,) * 3; cyl('gar%d' % n, 0.16, 1.5, (0, 0, 0.7), gr, (0, 0, 0), 0.03, g); h = ball('gpl%d' % n, 0.27, (0, 0, 1.5), gr, g); h.scale = (1, 0.55, 1.05)
        for q in range(4):
            cyl('gfa%d%d' % (n, q), 0.06, 0.34, ((q - 1.5) * 0.14, -0.03, 1.82), gr, (D(12), D((q - 1.5) * 13), 0), 0.03, g); cyl('gfb%d%d' % (n, q), 0.055, 0.24, ((q - 1.5) * 0.2, -0.1, 2.05), gr, (D(38), D((q - 1.5) * 13), 0), 0.03, g)
        cyl('gth%d' % n, 0.065, 0.36, (0.3, -0.03, 1.55), gr, (D(10), D(58), 0), 0.03, g); z = floor
        key(g, f - 1, location=(x, Y + 0.3, z - 1.7)); key(g, f + 5, location=(x, Y + 0.3, z + 0.1)); key(g, f + 8, location=(x, Y + 0.3, z - 0.08)); key(g, 0, rotation_euler=(0, 0, 0))
        for i, t in enumerate(range(f + 8, 130, 9)):
            key(g, t, rotation_euler=(D(6 if i % 2 else -4), D(13 if (i + n) % 2 else -13), 0))
        ease_all(g)


def run_bridge(T0, Y, floor, k):
    """The road is open: the bridge holds, and the truck drives over it with its lights on."""
    for i in range(7):
        o = bpy.data.objects['pl%d' % i]; o.animation_data_clear(); o.location = (-3.0 + i, 0.6, -0.7); o.rotation_euler = (0, 0, 0)
    for o in sc.objects:
        if _re.search(r'^sp\d$|^stb-?1$', o.name) and o.parent is None and o.location.y > 0:
            o.hide_render = True
    g = bpy.data.objects['trk']; g.animation_data_clear(); g.rotation_euler = (0, 0, 0)
    key(g, T0, location=(-11.5, 0.6, -0.6)); key(g, T0 + 62, location=(13.5, 0.6, -0.6)); ease_all(g, 'LINEAR')
    for i in range(7):   # each plank gives a little under the wheels
        o = bpy.data.objects['pl%d' % i]; f = T0 + (o.location.x + 11.5) / 25 * 62; key(o, f - 5, location=o.location); key(o, f, location=(o.location.x, 0.6, -0.82)); key(o, f + 7, location=(o.location.x, 0.6, -0.68)); key(o, f + 11, location=(o.location.x, 0.6, -0.7))


def run_getaway(T0, Y, floor, k):
    """The beams go out one after another, the frame drops crooked: there is nothing left in it."""
    for i in range(4):
        b, l, f = bpy.data.objects['lz%d' % i], bpy.data.objects['lzg%d' % i], T0 + 5 + i * 5
        for t, v in ((0, 1), (f, 1), (f + 1, 0.05), (f + 2, 1), (f + 4, 0.001)):
            key(b, t, scale=(v, v, 1 if v > 0.01 else 0.001)); l.data.energy = 120 * v; l.data.keyframe_insert('energy', frame=t)
    for nm in ('mn', 'wv0', 'wv1', 'wv2'):
        bpy.data.objects[nm].hide_render = True
    g = bpy.data.objects['frm']; g.animation_data_clear(); g.rotation_mode = 'XYZ'; g.scale = (0.74,) * 3; f = T0 + 26; spot('gwf', (4.6, -2, 5), (4.95, 2.2, 1.4), 1500, '#FFE8C0', 26, 0.6)
    key(g, f, rotation_euler=(0, 0, 0)); key(g, f + 5, rotation_euler=(0, D(19), 0)); key(g, f + 11, rotation_euler=(0, D(9), 0)); key(g, f + 17, rotation_euler=(0, D(15), 0)); key(g, f + 24, rotation_euler=(0, D(12.5), 0)); ease_all(g)


SET.update({
    'medals': dict(step='block', mats=lambda: (S_('#4A4E5E', '#7A7E92', 1.6, 0.2), G_()), num='disc', hide=r'^(pd|md|mdd|mdi|rbn)\d', gmat=lambda: S_('#12172A', '#1E2540'), light='#FFE8C0', key=2000, side=1000, run=run_medals),
    'bumpoff': dict(step='box', mats=lambda: (S_('#C2C8CC', '#E8ECEA', 3, 0.1), mat('ptr', '#1A8FA0', 0.25)), num='disc', gmat=lambda: S_('#8E989E', '#B4BCC0', 3, 0.1), light='#FFE6C8', cool='#5FE8F0', key=1500, side=700, run=run_bumpoff),
    'lob': dict(step='block', mats=lambda: (mat('snw2', '#D3DFF0', 0.75), G_('#8FB4DC')), num='disc', gmat=lambda: mat('pgm', '#B9C8DE', 0.8), hide=r'^(sb\d|l[phb]$)', light='#FFE4C8', cool='#9CC0FF', key=1300, side=560, run=run_lob),
    'groan': dict(step='block', mats=lambda: (S_('#4E565A', '#868E90', 1.6, 0.7), G_('#8FB06A', 0.5)), num='cut', ink=lambda: shine('pgi', '#9CFF7A', 0.5, 0, 0.8), gmat=lambda: S_('#141F16', '#24362A', 5, 0.7), hide=r'^((arm|ar|hd|fg|md)\d|lpb?$|sgn$)', light='#F0FFE0', cool='#9CC8B0', key=1900, side=900, run=run_groan),
    'bridge': dict(step='crate', mats=lambda: (W_('#5A3A1C', '#9A6A3A', 0.6), mat('pyl', '#E2A52C', 0.5)), num='cut', ink=lambda: mat('pink', '#FFF1D2', 0.6), gmat=lambda: S_('#26292E', '#3E4248', 1.4, 0.5), light='#FFE4C8', key=1800, side=850, run=run_bridge),
    'getaway': dict(step='box', mats=lambda: (S_('#3E3A46', '#6A6474', 1.8, 0.1), G_()), num='disc', gmat=lambda: mat('pgm', '#16141C', 0.15), hide=r'^pln|^(pst|pk|rp)-?\d', move={'^frm': (4.95, 0, 1.75)}, light='#FFE8C0', cool='#8FA0FF', key=2300, side=900, run=run_getaway),
})
LOW += ['lob', 'bridge', 'getaway']

SIGNS['medals'] = lambda: (S_('#6A7090', '#A2A8C4', 1.6, 0.2), G_())   # the stage is dark: a lighter frame and more light on it
SET['medals']['sign'] = 1000; SET['medals']['sghide'] = r'^$'   # the medals drop onto the steps under the sign
SET['bumpoff']['sign'] = 330; SET['groan']['sghide'] = r'^sgn$'   # Groan Town: the hands and the lamp post stay
