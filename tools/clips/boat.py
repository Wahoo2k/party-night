# Party Boat art (31 Dec): Blender stills the game draws, tips and slides itself. No video, so the onn draws them for free.
# One camera for everything, looking down at 24 degrees; 1 unit is one place on the deck (js/games/boat-sim.js), x runs along it.
#   sunset, dusk, storm   sea and sky (the three trips)
#   deck    the boat, transparent round it: nine lit floor panels, mast, string lights, hull
#   things  cake cart, buffet, piano, three presents (50, 100, 150): one strip of six
#   body    one passenger in a life vest, every pose, no head; tint.webp the vest alone, white on clear (the game colours it)
#   foam    a strip of water that hides the hull's foot and tiles sideways
#   box     the picture for the game's box
# Run: python3 tools/clips/boat.py --what all --out /tmp/boat  (pip install bpy fonttools brotli), then --webp /tmp/boat art/boat
# The pieces (materials, limbs, splash, title) are Bump Off's: tools/clips/pool.py.
import argparse, json, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pool as K

K.ELEV = 24.0; K.SQ, K.CO = math.sin(math.radians(K.ELEV)), math.cos(math.radians(K.ELEV))
DECK_W, DECK_H, DECK_Z = 13.0, 6.8, 1.0     # what the deck picture shows, in places, and the height at its middle
THING_W, THING_Z = 2.4, 0.75
FR, BODY_W, BODY_Z = 200, 2.3, 0.78
POSES = ['idle', 'cheer', 'hold', 'push', 'slide', 'fly', 'swim', 'runa', 'runb']
THINGS = ['cake', 'buffet', 'piano', 'gift1', 'gift2', 'gift3']
SEAS = ('sunset', 'dusk', 'storm')

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/boat'); ap.add_argument('--samples', type=int, default=40); ap.add_argument('--webp', nargs=2)
    a = ap.parse_args()
    if a.webp: return webp(*a.webp)
    import bpy; K.bpy = bpy; globals()['bpy'] = bpy
    os.makedirs(a.out, exist_ok=True); what = [*SEAS, 'deck', 'things', 'body', 'box'] if a.what == 'all' else a.what.split(',')
    for n in what:
        if n in SEAS: K.reset(1600, 900, clear=False); sea(n); K.render(f'{a.out}/{n}.png', a.samples)
        elif n == 'deck': K.reset(1560, round(1560 * DECK_H / DECK_W)); cam(DECK_W, DECK_Z); light(); deck(); K.render(f'{a.out}/deck.png', a.samples)
        elif n == 'things':
            for t in THINGS: K.reset(260, 260); cam(THING_W, THING_Z); light(); thing(t); K.render(f'{a.out}/{t}.png', a.samples)
        elif n == 'body': bodies(a.out, a.samples)
        elif n == 'box': K.reset(1200, 1200, clear=False); box_scene(); K.render(f'{a.out}/box.png', a.samples)

def webp(src, dst):
    from PIL import Image
    os.makedirs(dst, exist_ok=True); has = lambda n: os.path.exists(f'{src}/{n}.png'); save = lambda im, n, q=86: im.save(f'{dst}/{n}.webp', 'WEBP', quality=q, method=6)
    for n in SEAS:
        if has(n): save(Image.open(f'{src}/{n}.png').convert('RGB'), n, 82)
    if has('deck'): save(Image.open(f'{src}/deck.png'), 'deck')
    if has('gift3'):
        st = Image.new('RGBA', (260 * len(THINGS), 260))
        for i, n in enumerate(THINGS): st.paste(Image.open(f'{src}/{n}.png').convert('RGBA'), (i * 260, 0))
        save(st, 'things')
    if os.path.exists(f'{src}/heads.json'):
        for suf, out in (('', 'body'), ('-m', 'tint')):
            st = Image.new('RGBA', (FR * len(POSES), FR))
            for i, n in enumerate(POSES): st.paste(Image.open(f'{src}/{n}{suf}.png').convert('RGBA'), (i * FR, 0))
            save(st, out, 88)
        heads = json.load(open(f'{src}/heads.json'))
        json.dump({'frame': FR, 'unit': round(FR / BODY_W, 2), 'ground': round(FR * (0.5 + BODY_Z * K.CO / BODY_W), 1), 'poses': POSES, 'head': [heads[n] for n in POSES]}, open(f'{dst}/body.json', 'w'), separators=(',', ':'))

def cam(width, z=0.0):
    c = K.link('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = width; c.data.clip_end = 400
    c.location = (0, -60 * K.CO, z + 60 * K.SQ); c.rotation_euler = (math.radians(90 - K.ELEV), 0, 0); bpy.context.scene.camera = c

def light(key=1.0):
    """Golden hour: low warm sun from the left, cool sky from the right, a little bounce off the sea."""
    for rot, power, col, soft in (((48, -38, 0), 3.0, '#ffd2a0', 5), ((40, 42, 0), 1.1, '#8fb2ff', 20), ((-50, 0, 0), 1.3, '#ffb0c8', 12)):
        s = K.link('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = power * key; s.data.angle = math.radians(soft); s.data.color = K.srgb(col)[:3]; s.rotation_euler = [math.radians(q) for q in rot]

def deck():
    """Nine floor panels: cool in the middle, hotter toward the rails, so how far out you are shows from the couch."""
    hull, trim, wood = K.mat('hull', '#f4efe6', 0.25, 0.8), K.mat('trim', '#c8324a', 0.25, 0.8), K.mat('wood', '#8a5a3c', 0.5, 0.3)
    cols = ['#2f9e8f', '#58a85a', '#d8a83a', '#dd7a35', '#cf4a3f']
    K.box((0, 0, -0.16), (10.1, 3.5, 0.3), wood, 0.1)
    for i in range(-4, 5):
        m = K.mat(f'p{i}', cols[abs(i)], 0.62, 0.12); K.box((i, 0, 0.0), (0.94, 3.1, 0.1), m, 0.04)
    # The hull: rounded rings, one under the other, narrower toward the keel.
    import bmesh
    me = bpy.data.meshes.new('hull'); bm = bmesh.new(); N, was = 96, None
    for j, (z, a, b) in enumerate(((-0.2, 5.12, 1.84), (-0.3, 5.3, 1.96), (-0.56, 5.3, 1.96), (-0.62, 5.22, 1.9), (-0.95, 5.1, 1.84), (-1.3, 4.8, 1.72), (-1.65, 4.25, 1.5), (-1.95, 3.4, 1.15))):
        ring = []
        for i in range(N): t = math.tau * i / N; c, q = math.cos(t), math.sin(t); ring.append(bm.verts.new((a * math.copysign(abs(c) ** 0.42, c), b * math.copysign(abs(q) ** 0.42, q), z)))
        if not was: bm.faces.new(ring).material_index = 0
        else:
            for i in range(N): f = bm.faces.new((was[i], ring[i], ring[(i + 1) % N], was[(i + 1) % N])); f.smooth = True; f.material_index = 0 if j < 4 else 1
        was = ring
    bm.faces.new(was); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); o = K.link('hull', me); me.materials.append(trim); me.materials.append(hull)
    for i in range(-4, 5): K.ball(0.17, (i * 0.98, -1.8, -0.98), K.glow('port', '#ffdf9a', 1.6), (1, 0.35, 1))
    pole, gold = K.mat('pole', '#f7f3ea', 0.2, 0.7), K.mat('gold', '#e9b64a', 0.18, 1)
    for i in range(-5, 6):   # the back rail
        if i: K.cyl(0.035, 0.62, (i * 0.98, 1.62, 0.33), pole, 12)
    K.box((0, 1.62, 0.64), (9.9, 0.07, 0.07), pole, 0.02)
    for s in (-1, 1):         # the two ends are open: only a gold post at each corner
        for y in (-1.55, 1.62): K.cyl(0.07, 0.5, (s * 4.93, y, 0.25), gold, 20); K.ball(0.11, (s * 4.93, y, 0.54), gold)
    K.cyl(0.085, 3.9, (0, 1.75, 1.85), pole, 24); K.ball(0.16, (0, 1.75, 3.8), gold)
    # A mirror ball on the mast, and lights from its top to both ends.
    b = K.ball(0.4, (0, 1.4, 2.95), K.mat('mirror', '#dfe7f5', 0.08, 1)); b.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.85
    for p in b.data.polygons: p.use_smooth = False
    wire = K.mat('wire', '#26304a', 0.6); bulbs = [K.glow('b' + c, c, 3) for c in ('#ffd166', '#ff7a90', '#7be3ff')]
    for s in (-1, 1):
        for i in range(1, 25):
            t = i / 25; x, z = s * 4.93 * t, 3.75 - 3.05 * t - 0.75 * math.sin(math.pi * t); K.ball(0.028, (x, 1.68, z), wire)
            if i % 3 == 0: K.ball(0.1, (x, 1.66, z - 0.12), bulbs[(i // 3) % 3])

def wheels(w, d, m):
    for x in (-w, w):
        for y in (-d, d): o = K.cyl(0.11, 0.08, (x, y, 0.11), m, 20); o.rotation_euler = (math.pi / 2, 0, 0)

def thing(n, loc=(0, 0, 0)):
    dark, steel, gold = K.mat('dark', '#20222e', 0.35, 0.4), K.mat('steel', '#cfd6e0', 0.2, 0.8), K.mat('gold', '#e9b64a', 0.18, 1)
    if n == 'cake':
        wheels(0.42, 0.3, dark); K.box((0, 0, 0.42), (1.05, 0.8, 0.07), steel, 0.03); K.box((0, 0, 0.2), (1.0, 0.75, 0.05), steel, 0.02)
        for x in (-0.48, 0.48):
            for y in (-0.35, 0.35): K.cyl(0.025, 0.4, (x, y, 0.3), gold, 10)
        for r, z, c in ((0.42, 0.62, '#fff2e2'), (0.31, 0.92, '#ff9fb2'), (0.2, 1.18, '#fff2e2')):
            K.cyl(r, 0.3, (0, 0, z), K.mat('c' + str(z), c, 0.4, 0.5), 48).modifiers.new('b', 'BEVEL').width = 0.04
            for i in range(14): a = i * math.tau / 14; K.ball(0.05, (r * math.cos(a), r * math.sin(a), z + 0.14), K.mat('ic', '#e8475f' if i % 2 else '#ffffff', 0.35, 0.6))
        K.cyl(0.03, 0.2, (0, 0, 1.42), K.mat('candle', '#7be3ff', 0.4), 12); K.ball(0.055, (0, 0, 1.57), K.glow('fl', '#ffc14d', 5), (0.8, 0.8, 1.5))
    elif n == 'buffet':
        wheels(0.72, 0.36, dark); K.box((0, 0, 0.42), (1.75, 0.95, 0.56), K.mat('cloth', '#fbf6ec', 0.75), 0.07); K.box((0, -0.49, 0.62), (1.77, 0.02, 0.14), K.mat('sw', '#c8324a', 0.6), 0.005)
        for x, c, s in ((-0.58, '#d6873a', 1), (0, '#7fbf4d', 0.9), (0.58, '#e2b33c', 1)):
            K.cyl(0.25, 0.05, (x, -0.02, 0.73), steel, 40)
            for i in range(9): a = i * 2.4; q = 0.055 * math.sqrt(i) * 1.25; K.ball(0.085 * s, (x + q * math.cos(a), -0.02 + q * math.sin(a), 0.8 + 0.09 * (1 - i / 9)), K.mat('f' + c, c, 0.5, 0.4))
        o = K.ball(0.27, (0.0, 0.26, 0.86), steel, (1, 1, 0.8)); K.ball(0.045, (0.0, 0.26, 1.1), gold)
    elif n == 'piano':
        blk = K.mat('blk', '#15161f', 0.07, 1); blk.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.8
        for x, y in ((-0.7, -0.35), (0.7, -0.35), (0.1, 0.45)): K.cyl(0.07, 0.5, (x, y, 0.32), blk, 16, r2=0.09); K.ball(0.09, (x, y, 0.09), gold)
        import bmesh
        me = bpy.data.meshes.new('gp'); bm = bmesh.new(); pts = [(-0.9, -0.5), (0.9, -0.5), (0.92, -0.05), (0.7, 0.2), (0.42, 0.35), (0.2, 0.62), (-0.15, 0.8), (-0.6, 0.78), (-0.9, 0.5)]
        f = bm.faces.new([bm.verts.new((x, y, 0.56)) for x, y in pts]); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, 0, 0.3), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); o = K.link('gp', me); K.own(o, blk); bv = o.modifiers.new('b', 'BEVEL'); bv.width = 0.035; bv.segments = 3
        lid = K.link('lid', me.copy()); lid.scale = (0.98, 0.98, 0.12); lid.location = (0, 0.42, 1.0); lid.rotation_euler = (math.radians(38), 0, 0)
        K.box((0, -0.56, 0.7), (1.6, 0.26, 0.09), K.mat('keys', '#fbfaf4', 0.3, 0.5), 0.02)
        for i in range(20):
            if i % 7 not in (2, 6): K.box((-0.72 + i * 0.075, -0.52, 0.76), (0.035, 0.16, 0.05), blk)
        K.box((0, -0.36, 0.96), (0.9, 0.03, 0.3), gold, 0.01).rotation_euler = (math.radians(-15), 0, 0)
    else:
        k, c, r = {'gift1': (0.62, '#4aa3ff', '#ffffff'), 'gift2': (0.78, '#c04df0', '#ffe14d'), 'gift3': (0.95, '#f2b632', '#d5304a')}[n]
        paper, rib = K.mat('paper', c, 0.25, 0.8), K.mat('rib', r, 0.25, 0.8)
        K.box((0, 0, k * 0.4), (k, k * 0.9, k * 0.8), paper, 0.04); K.box((0, 0, k * 0.8), (k * 1.08, k * 0.98, k * 0.2), paper, 0.04)
        K.box((0, 0, k * 0.46), (k * 0.2, k * 1.0, k * 0.92), rib, 0.01); K.box((0, 0, k * 0.46), (k * 1.1, k * 0.2, k * 0.92), rib, 0.01)
        for s in (-1, 1): bpy.ops.mesh.primitive_torus_add(major_radius=k * 0.17, minor_radius=k * 0.06, location=(s * k * 0.17, 0, k * 1.02), rotation=(math.pi / 2, 0, 0)); o = K.smooth(); o.scale = (1.25, 0.75, 1); K.own(o, rib)
        K.ball(k * 0.09, (0, -0.02, k * 0.97), rib)

def person(pose, mask=False, color='#c9c9c9', loc=(0, 0, 0), yaw=None, scale=1.0):
    """A passenger in a life vest, off duty. Moving poses face right; the game turns them round. mask: the vest alone, white."""
    def M(name, col, tint=False, coat=0.3):
        if not mask: return K.mat(name, color if tint else col, 0.4, coat)
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial')
        e = nt.nodes.new('ShaderNodeEmission' if tint else 'ShaderNodeHoldout'); nt.links.new(e.outputs[0], out.inputs[0]); return m
    shirt, pants, hand, shoe, vest, belt = M('shirt', '#e9edf7'), M('pants', '#2c3557'), M('hand', '#aeb8d8'), M('shoe', '#f5f5f5'), M('vest', '', True, 0.5), M('belt', '#1d2238')
    face, lean, bob, th, arms, spread = -90, 0, 0, (0, 0), ((22, 12), (22, 12)), 0
    if pose == 'cheer': arms = ((158, 0), (158, 0)); bob = 0.06
    elif pose == 'hold': bob = -0.2; spread = 30; arms = ((60, 78), (60, 78))
    elif pose == 'push': face = -25; lean = 34; th = (42, -38); arms = ((8, 84), (8, 84))
    elif pose == 'slide': face = -60; lean = -30; bob = -0.12; th = (68, 40); arms = ((128, 0), (104, 0))
    elif pose == 'fly': face = -75; bob = 0.12; th = (58, 14); arms = ((146, 0), (112, 0)); lean = -16; spread = 14
    elif pose == 'swim': bob = -0.62; arms = ((132, 0), (100, 0))
    elif pose in ('runa', 'runb'): face = -25; lean = 18; th = (52, -46) if pose == 'runa' else (-46, 52); arms = ((14, -62), (14, 66)) if pose == 'runa' else ((14, 66), (14, -62)); bob = 0.05
    root = K.link('root'); root.location = loc; root.scale = (scale,) * 3; root.rotation_euler = (0, 0, math.radians(face) if yaw is None else yaw)
    hip = K.link('hip'); hip.parent = root; hip.location = (0, 0, 0.5 + bob); tor = K.link('tor'); tor.parent = hip; tor.rotation_euler = (0, math.radians(lean), 0)
    def limb(parent, at, L, r, m, rx, ry, end):
        p = K.link('p'); p.parent = parent; p.location = at; p.rotation_euler = (math.radians(rx), math.radians(ry), 0)
        K.cyl(r, L, (0, 0, -L / 2), m, 18, p); K.ball(r, (0, 0, 0), m, parent=p); K.ball(r, (0, 0, -L), m, parent=p); end(p, L)
    foot = lambda p, L: K.ball(0.125, (0.06, 0, -L - 0.02), shoe, (1.5, 0.95, 0.62), p); fist = lambda p, L: K.ball(0.105, (0, 0, -L - 0.03), hand, parent=p)
    if pose != 'swim':
        for s, t in ((1, th[0]), (-1, th[1])): limb(hip, (0, s * 0.15, 0), 0.42 + min(0, bob), 0.105, pants, s * spread, -t, foot)
    K.cyl(0.25, 0.5, (0, 0, 0.27), shirt, 28, tor).modifiers.new('b', 'BEVEL').width = 0.09; K.cyl(0.255, 0.2, (0, 0, 0.0), pants, 28, tor)
    # The vest: two puffy front panels and a back one, with dark belts.
    for y in (-0.14, 0.14): K.ball(0.2, (0.17, y, 0.33), vest, (0.85, 0.75, 1.35), tor)
    K.ball(0.3, (-0.12, 0, 0.33), vest, (0.72, 1.05, 0.92), tor); K.ball(0.1, (0, 0.22, 0.52), vest, (1.7, 0.8, 1), tor); K.ball(0.1, (0, -0.22, 0.52), vest, (1.7, 0.8, 1), tor)
    for z in (0.2, 0.4): K.torus(0.305, 0.022, z, [belt], 8, tor, 48)
    for s, (out, fwd) in ((1, arms[0]), (-1, arms[1])): limb(tor, (0, s * 0.27, 0.47), 0.4, 0.08, shirt, s * out, -fwd, fist)
    hd = K.link('hd'); hd.parent = tor; hd.location = (0, 0, 0.88); bpy.context.view_layer.update(); return hd

def bodies(out, samples):
    heads = {}
    for n in POSES:
        for mk in (False, True):
            K.reset(FR, FR); cam(BODY_W, BODY_Z); light(1.1); p = person(n, mk).matrix_world.translation
            heads[n] = [round(FR * (0.5 + p.x / BODY_W), 1), round(FR * (0.5 - (p.y * K.SQ + (p.z - BODY_Z) * K.CO) / BODY_W), 1)]
            K.render(f'{out}/{n}{"-m" if mk else ""}.png', 4 if mk else min(samples, 32))
    json.dump(heads, open(f'{out}/heads.json', 'w'))

SKY = {'sunset': ('#2f4d94', '#f0808a', '#ffd08a', '#0d5f86', '#ffb48a'), 'dusk': ('#0d1440', '#4a3b8f', '#d9709a', '#0a2c5c', '#7f8cf0'), 'storm': ('#131b2b', '#33475c', '#7f9aa0', '#0d3240', '#9fc4c4')}
def sea(kind, look=True):
    """Open water to a hazy horizon. The sky is a flat card behind it, so nothing is noisy."""
    top, mid, low, deep, shine = SKY[kind]; rnd = random.Random(5)
    c = K.link('cam', bpy.data.cameras.new('cam')); c.data.lens = 34; c.location = (0, -20, 5.2); c.rotation_euler = (math.radians(87.5), 0, 0); c.data.clip_end = 2000; bpy.context.scene.camera = c
    def card(y, z0, z1, w, stops, name):
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, y, (z0 + z1) / 2), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.scale = (w, z1 - z0, 1); m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); n, l = nt.nodes, nt.links
        t = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); e = n.new('ShaderNodeEmission'); out = n.new('ShaderNodeOutputMaterial'); l.new(t.outputs['Generated'], sp.inputs[0]); l.new(sp.outputs['Y'], r.inputs[0]); l.new(r.outputs[0], e.inputs[0]); l.new(e.outputs[0], out.inputs[0])
        for i, (p, col) in enumerate(stops): el = r.color_ramp.elements[i] if i < 2 else r.color_ramp.elements.new(p); el.position = p; el.color = K.srgb(col)
        o.data.materials.append(m)
    card(900, -20, 420, 2400, [(0.0, low), (1.0, top), (0.1, low), (0.42, mid)], 'sky')
    if kind != 'storm':
        K.ball(30 if kind == 'sunset' else 17, (190 if kind == 'sunset' else -230, 880, 66 if kind == 'sunset' else 215), K.glow('sun', '#fff0c4' if kind == 'sunset' else '#f2ecff', 1.6))
    if kind == 'dusk':
        st = K.glow('star', '#ffffff', 1.4)
        for i in range(70): K.ball(0.9 + rnd.random(), (rnd.uniform(-560, 560), 870, 130 + rnd.random() * 270), st)
    cl = K.glow('cl', {'sunset': '#ffc3a0', 'dusk': '#5b4a9c', 'storm': '#46586a'}[kind], 0.75)
    for i in range(16 if kind == 'storm' else 7):
        x, z = rnd.uniform(-480, 480), rnd.uniform(95, 330) if kind != 'storm' else rnd.uniform(150, 360)
        for j in range(7): K.ball(1, (x + (j - 3) * 20, 860, z + rnd.random() * 9), cl, (rnd.uniform(16, 32), 3, rnd.uniform(5, 10) * (1.9 if kind == 'storm' else 1)))
    for x, w, h, y in ((-330, 190, 46, 700), (-180, 120, 28, 690), (390, 230, 58, 720)): K.ball(1, (x, y, 0), K.glow('isle' + str(x), {'sunset': '#6a5a92', 'dusk': '#231f52', 'storm': '#22333f'}[kind], 0.9), (w, 20, h))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 420, 0)); o = bpy.context.object; o.scale = (2400, 940, 1); bpy.ops.object.transform_apply(location=True, scale=True); m = bpy.data.materials.new('sea'); m.use_nodes = True; o.data.materials.append(m)
    nt = m.node_tree; n, l = nt.nodes, nt.links; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = K.srgb(deep); b.inputs['Roughness'].default_value = 0.16; b.inputs['Emission Color'].default_value = K.srgb(deep); b.inputs['Emission Strength'].default_value = 0.35
    t = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.16, 0.42, 1); l.new(t.outputs['Object'], mp.inputs[0]); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.1; nz.inputs['Detail'].default_value = 5; l.new(mp.outputs[0], nz.inputs['Vector']); bm = n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 1.0 if kind == 'storm' else 0.7; bm.inputs['Distance'].default_value = 2.4 if kind == 'storm' else 1.1; l.new(nz.outputs['Fac'], bm.inputs['Height']); l.new(bm.outputs[0], b.inputs['Normal'])
    s = K.link('s', bpy.data.lights.new('s', 'SUN')); s.data.energy = 2.2; s.data.color = K.srgb(shine)[:3]; s.rotation_euler = (math.radians(-72), math.radians(14), 0)

def box_scene():
    """The deck at its worst: tipped hard, the piano on its way, one passenger already in the air."""
    from mathutils import Vector as V, Matrix
    cam(13.2, 3.1); light(1.0)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 60, -2)); o = bpy.context.object; o.location = (0, -40, -2); o.scale = (300, 87, 1); K.own(o, K.mat('sea', '#0f7fa5', 0.35, 0.5))
    nt = o.data.materials[0].node_tree; nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 60; bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 0.5; nt.links.new(nz.outputs['Fac'], bm.inputs['Height']); nt.links.new(bm.outputs[0], nt.nodes['Principled BSDF'].inputs['Normal'])
    # A sunset right behind it, standing square to the camera.
    c = bpy.context.scene.camera; bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.parent = c; o.location = (0, 3.9, -150); o.scale = (14, 9, 1); m = bpy.data.materials.new('sky'); m.use_nodes = True; q = m.node_tree; q.nodes.clear(); n, l = q.nodes, q.links; o.data.materials.append(m); o.visible_shadow = o.visible_glossy = o.visible_diffuse = False
    t, sp, rp, e, out = (n.new('ShaderNode' + k) for k in ('TexCoord', 'SeparateXYZ', 'ValToRGB', 'Emission', 'OutputMaterial')); l.new(t.outputs['Generated'], sp.inputs[0]); l.new(sp.outputs['Y'], rp.inputs[0]); l.new(rp.outputs[0], e.inputs[0]); l.new(e.outputs[0], out.inputs[0])
    el = rp.color_ramp.elements; el[0].color = K.srgb('#ffc98a'); el[1].color = K.srgb('#3a3f92'); el[1].position = 0.95; z = el.new(0.4); z.color = K.srgb('#f0808a')
    before = set(bpy.data.objects); deck()
    p = person('hold', color='#ff8a3d', loc=(-3.2, -0.6, 0.05), scale=1.5); q = person('slide', color='#7d6bf2', loc=(0.2, -0.9, 0.05), scale=1.5)
    grp = set(bpy.data.objects) - before; before2 = set(bpy.data.objects); thing('piano'); pn = set(bpy.data.objects) - before2
    for ob in pn:
        if not ob.parent: ob.matrix_world = Matrix.Translation((2.7, 0, 0.05)) @ Matrix.Scale(1.45, 4) @ ob.matrix_world
    piv = K.link('piv'); bpy.context.view_layer.update()
    for ob in grp | pn:
        if not ob.parent: ob.parent = piv
    piv.rotation_euler = (0, math.radians(17), 0); piv.location = (-0.3, 0, 0.2); bpy.context.view_layer.update()
    f = person('fly', color='#ff8a3d', loc=(5.0, -1.4, 1.2), scale=1.5)
    for hd, col in ((p, '#ffd05a'), (q, '#7be36b'), (f, '#ff8fb0')):
        c = hd.matrix_world.translation; k = 1.5; K.ball(0.4 * k, c, K.mat('h' + col, col, 0.35, 0.4)); eye, pup = K.mat('eye', '#ffffff', 0.2), K.mat('pup', '#14123a', 0.2)
        for s in (-1, 1): K.ball(0.13 * k, c + V((s * 0.16 * k, -0.31 * k, 0.1 * k)), eye); K.ball(0.065 * k, c + V((s * 0.16 * k, -0.43 * k, 0.11 * k)), pup)
        K.ball(0.12 * k, c + V((0, -0.38 * k, -0.14 * k)), pup, (1.1, 0.4, 1))
    K.splash(False, (4.6, -2.4, -1.7), 1.1)
    K.title('PARTY', 2.3, (0, 4.05), '#fff4e6', '#c8324a'); K.title('BOAT', 2.8, (0, 2.05), '#ffd24a', '#1b2a5c')

if __name__ == '__main__': main()
