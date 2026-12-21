# Bump Off art (21 Dec): Blender stills the game draws and moves itself. No video, so the onn draws them for free.
# Everything is seen by one camera (looking down at ELEV degrees), so circles on the float are squashed by sin(ELEV).
#   pool     the pool in full sun: water, tiles, deck, loungers, umbrellas (the backdrop)
#   big, donut, cream   the three floats, transparent outside; the playing edge is EDGE world units from the middle
#   body     one player in a swim ring, every pose (POSES), no head: the player's own character is drawn on top.
#            body.webp is the art, tint.webp the same frames with only the parts that take the player's colour, white
#            on clear (the game multiplies them), body.json the head's place and the ground point per pose
#   splash   the crown of water when somebody goes in
#   box      the picture for the game's box (three players mid-crash)
# Run: python3 tools/clips/pool.py --what all --out /tmp/pool  (pip install bpy), then --webp /tmp/pool art/bumpoff
import argparse, json, math, os, random, sys

ELEV = 38.3                      # sin = 0.62
SQ, CO = math.sin(math.radians(ELEV)), math.cos(math.radians(ELEV))
EDGE = 5.0                       # the float's playing radius in its picture
FLOAT_W = 12.0                   # world units across a float picture
HOLE = 0.3                       # the donut's hole, as a share of the edge
FR, BODY_W, BODY_Z = 224, 2.35, 0.66   # body frame px, world units across it, height at its middle
DIRS = 8
POSES = ['idle', 'brace', 'fly', 'cheer', 'swim'] + [f'run{d}{f}' for d in range(DIRS) for f in 'ab']
COLS = 7
FLOATS = ('big', 'donut', 'cream')

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1,)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/pool'); ap.add_argument('--samples', type=int, default=48); ap.add_argument('--webp', nargs=2)
    a = ap.parse_args()
    if a.webp: return webp(*a.webp)
    global bpy; import bpy
    os.makedirs(a.out, exist_ok=True); what = ['pool', *FLOATS, 'body', 'splash', 'box'] if a.what == 'all' else a.what.split(',')
    for n in what:
        if n == 'body': bodies(a.out, a.samples); continue
        reset(*{'pool': (1600, 900), 'box': (1200, 1200), 'splash': (320, 320)}.get(n, (1100, 760)), clear=n not in ('pool', 'box'))
        {'pool': pool, 'splash': splash, 'box': box_scene}.get(n, lambda: floatie(n))()
        render(os.path.join(a.out, n + '.png'), a.samples)

def webp(src, dst):
    from PIL import Image, ImageChops
    os.makedirs(dst, exist_ok=True)
    for n in ('pool', *FLOATS, 'splash'):
        p = os.path.join(src, n + '.png')
        if os.path.exists(p): Image.open(p).save(os.path.join(dst, n + '.webp'), 'WEBP', quality=84, method=6)
    if os.path.exists(os.path.join(src, 'heads.json')):
        rows = -(-len(POSES) // COLS)
        for suf, out in (('', 'body'), ('-m', 'tint')):
            sheet = Image.new('RGBA', (FR * COLS, FR * rows))
            for i, n in enumerate(POSES):
                im = Image.open(os.path.join(src, f'{n}{suf}.png')).convert('RGBA')
                sheet.paste(im, (i % COLS * FR, i // COLS * FR))
            sheet.save(os.path.join(dst, out + '.webp'), 'WEBP', quality=88, method=6)
        heads = json.load(open(os.path.join(src, 'heads.json')))
        json.dump({'frame': FR, 'cols': COLS, 'unit': round(FR / BODY_W, 2), 'poses': POSES, 'ground': round(FR * (0.5 + BODY_Z * CO / BODY_W)), 'head': [heads[n] for n in POSES]}, open(os.path.join(dst, 'body.json'), 'w'), separators=(',', ':'))

# ---- scene pieces ----
def reset(w=640, h=640, clear=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.film_transparent = clear
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'Standard'
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes['Background']; bg.inputs['Color'].default_value = srgb('#cfeaff'); bg.inputs['Strength'].default_value = 0.62

def link(name, data=None):
    o = bpy.data.objects.new(name, data); bpy.context.scene.collection.objects.link(o); return o

def camera(width, z=0.0, y=0.0):
    c = link('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = width
    c.location = (0, y - 30 * CO, z + 30 * SQ); c.rotation_euler = (math.radians(90 - ELEV), 0, 0); bpy.context.scene.camera = c

def sun(power=3.2, soft=3):
    s = link('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = power; s.data.angle = math.radians(soft); s.data.color = (1, 0.96, 0.86); s.rotation_euler = (math.radians(38), math.radians(-28), 0)

def mat(name, col, rough=0.4, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; return m

def smooth(): bpy.ops.object.shade_smooth(); return bpy.context.object
def own(o, m, parent=None):
    o.data.materials.append(m)
    if parent: o.parent = parent
    return o
def cyl(r, d, loc, m, v=48, parent=None, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d, location=loc)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=d, location=loc)
    return own(smooth(), m, parent)
def ball(r, loc, m, scale=(1, 1, 1), parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=r, location=loc); o = smooth(); o.scale = scale; return own(o, m, parent)
def box(loc, size, m, bevel=0.0, rot=0.0, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.scale = size; o.rotation_euler = (0, 0, rot)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4
    return own(o, m, parent)
def torus(R, r, z, mats, wedge, parent=None, seg=96, flat=1.0, loc=(0, 0)):
    """A tube whose colour changes every `wedge` of its `seg` slices (inflatable stripes)."""
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=20, location=(*loc, z)); o = smooth(); o.scale = (1, 1, flat)
    for m in mats: o.data.materials.append(m)
    for p in o.data.polygons:
        a = (math.atan2(p.center[1], p.center[0]) / (2 * math.pi)) % 1; p.material_index = int(a * seg / wedge) % len(mats)
    if parent: o.parent = parent
    return o
def puffy(r_out, r_in, wedges, mats, z=0.0, puff=0.16):
    """The top of a float: flat wedges with a soft seam between them, so it reads as blown up."""
    import bmesh
    me = bpy.data.meshes.new('top'); bm = bmesh.new(); na, nr = wedges * 12, 14; grid = []
    for j in range(nr + 1):
        r = r_in + (r_out - r_in) * j / nr; row = []
        for i in range(na):
            a = 2 * math.pi * i / na; q = (i % 12) / 12; h = puff * min(1, 3.2 * min(q, 1 - q)) ** 0.5 * min(1, 4 * min(j / nr + 0.02, 1.15 - j / nr))
            row.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z + h)))
        grid.append(row)
    for j in range(nr):
        for i in range(na):
            f = bm.faces.new((grid[j][i], grid[j + 1][i], grid[j + 1][(i + 1) % na], grid[j][(i + 1) % na])); f.material_index = (i // 12) % len(mats); f.smooth = True
    bm.to_mesh(me); o = link('top', me)
    for m in mats: me.materials.append(m)
    return o

def floatie(kind, lights=True):
    if lights: camera(FLOAT_W); sun(2.3)
    white = mat('white', '#fffaf0', 0.28, 0.4)
    if kind == 'big':
        puffy(EDGE - 0.1, 0.02, 12, [mat('a', '#ffd24a', 0.3, 0.4), white]); torus(EDGE, 0.42, -0.08, [mat('c', '#ff5f57', 0.25, 0.6), white], 8)
        cyl(0.7, 0.14, (0, 0, 0.12), mat('hub', '#ff5f57', 0.3, 0.5)).modifiers.new('b', 'BEVEL').width = 0.05
    elif kind == 'donut':
        dough = mat('dough', '#f0b56a', 0.45, 0.2); ice = mat('ice', '#ff8fc0', 0.22, 0.7); h = EDGE * HOLE
        torus(EDGE, 0.42, -0.08, [dough], 8); torus(h, 0.3, -0.02, [dough], 8)
        puffy(EDGE - 0.05, h, 16, [dough], -0.03, 0.05)
        import bmesh   # icing with a wavy edge, just above the dough
        me = bpy.data.meshes.new('ice'); bm = bmesh.new(); n = 180; A, B = [], []
        for i in range(n):
            t = 2 * math.pi * i / n; ro = EDGE - 0.42 + 0.16 * math.sin(9 * t) + 0.1 * math.sin(14 * t + 1); ri = h + 0.42 + 0.08 * math.sin(7 * t + 2)
            A.append(bm.verts.new((ro * math.cos(t), ro * math.sin(t), 0.06))); B.append(bm.verts.new((ri * math.cos(t), ri * math.sin(t), 0.06)))
        for i in range(n): bm.faces.new((B[i], A[i], A[(i + 1) % n], B[(i + 1) % n]))
        bm.to_mesh(me); o = link('ice', me); me.materials.append(ice); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = 0.12; s.offset = 1; b = o.modifiers.new('b', 'BEVEL'); b.width = 0.05; b.segments = 3
        rnd = random.Random(5); sm = [mat('s%d' % i, c, 0.3) for i, c in enumerate(['#ffffff', '#ffe14d', '#4fd3ff', '#7be36b', '#ff5f57'])]
        for i in range(95):
            t, r = rnd.random() * 6.283, h + 0.7 + (EDGE - h - 1.5) * math.sqrt(rnd.random())
            c = cyl(0.045, 0.3, (r * math.cos(t), r * math.sin(t), 0.2), sm[i % 5], 10); c.rotation_euler = (math.pi / 2, 0, rnd.random() * 3.14)
    else:
        puffy(EDGE - 0.1, 0.02, 16, [mat('a', '#3fb6ff', 0.12, 1), mat('w2', '#e9f8ff', 0.12, 1)]); torus(EDGE, 0.42, -0.08, [mat('c', '#ff8a2b', 0.25, 0.6), white], 6)
        lotion = mat('lotion', '#ffffff', 0.05, 1); rnd = random.Random(11)
        for i in range(15):
            t, r, k = rnd.random() * 6.283, 4.1 * math.sqrt(rnd.random()), 0.3 + rnd.random() * 0.55
            for j in range(4): ball(k * (0.55 + rnd.random() * 0.5), (r * math.cos(t) + (rnd.random() - 0.5) * k * 1.6, r * math.sin(t) + (rnd.random() - 0.5) * k * 1.6, 0.12), lotion, (1, 1, 0.13))

def umbrella(x, y, z, c1, c2, r=1.9):
    a, b = mat('u1' + c1, c1, 0.7), mat('u2' + c1, c2, 0.7); cyl(0.06, 3, (x, y, z + 1.5), mat('pole', '#f4f1e8', 0.4), 16)
    bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=r, radius2=0.05, depth=0.8, location=(x, y, z + 3)); o = bpy.context.object
    o.data.materials.append(a); o.data.materials.append(b)
    for i, p in enumerate(o.data.polygons): p.material_index = i % 2
def lounger(x, y, z, col, rot):
    e = link('l'); e.location = (x, y, z); e.rotation_euler = (0, 0, rot); fr, cu = mat('fr', '#ffffff', 0.4), mat('cu' + col, col, 0.8)
    box((0, 0, 0.35), (1.15, 2.3, 0.1), fr, 0.03, parent=e); box((0, -0.1, 0.47), (1.0, 2.0, 0.16), cu, 0.06, parent=e)
    b = box((0, 1.35, 0.78), (1.0, 1.1, 0.16), cu, 0.06, parent=e); b.rotation_euler = (math.radians(48), 0, 0)
    for sx in (-0.45, 0.45):
        for sy in (-0.95, 0.95): box((sx, sy, 0.16), (0.08, 0.08, 0.32), fr, parent=e)
def palm(x, y, z, rnd):
    cyl(0.6, 0.9, (x, y, z + 0.45), mat('pot', '#e06a45', 0.7), 24, r2=0.75); g = mat('leaf', '#2f9e4f', 0.6)
    for i in range(15):
        a = i * 2.4; o = ball(0.5, (x + math.cos(a) * 0.75, y + math.sin(a) * 0.75, z + 1.55 + (i % 3) * 0.3), g, (1.9, 0.24, 0.07)); o.rotation_euler = (0, math.radians(18 - (i % 3) * 22), a)

def water(size=80):
    """Flat water: tile lines on the pool floor and bright wandering lines of sunlight over them."""
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, -0.5)); o = bpy.context.object; m = bpy.data.materials.new('water'); m.use_nodes = True; o.data.materials.append(m)
    nt = m.node_tree; n, l = nt.nodes, nt.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = 0.16; tc = n.new('ShaderNodeTexCoord')
    wob = n.new('ShaderNodeTexNoise'); wob.inputs['Scale'].default_value = 0.5; l.new(tc.outputs['Object'], wob.inputs['Vector'])
    mix = n.new('ShaderNodeMix'); mix.data_type = 'VECTOR'; mix.inputs['Factor'].default_value = 0.07
    sc = n.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs['Scale'].default_value = 12; l.new(wob.outputs['Color'], sc.inputs[0]); l.new(tc.outputs['Object'], mix.inputs[4]); l.new(sc.outputs[0], mix.inputs[5])
    br = n.new('ShaderNodeTexBrick'); br.offset = 0; br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = 1.5; br.inputs['Row Height'].default_value = 1.5; br.inputs['Mortar Size'].default_value = 0.035; br.inputs['Mortar Smooth'].default_value = 1
    br.inputs['Color1'].default_value = srgb('#19b9d6'); br.inputs['Color2'].default_value = srgb('#22c4de'); br.inputs['Mortar'].default_value = srgb('#74e2ee'); l.new(mix.outputs[1], br.inputs['Vector'])
    vo = n.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 0.55; l.new(mix.outputs[1], vo.inputs['Vector'])
    rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (0.34, 0.34, 0.34, 1); rp.color_ramp.elements[1].color = (0, 0, 0, 1); rp.color_ramp.elements[1].position = 0.09; l.new(vo.outputs['Distance'], rp.inputs[0])
    add = n.new('ShaderNodeMix'); add.data_type = 'RGBA'; add.blend_type = 'MIX'; l.new(rp.outputs[0], add.inputs['Factor']); l.new(br.outputs['Color'], add.inputs[6]); add.inputs[7].default_value = srgb('#d6fbff'); l.new(add.outputs[2], b.inputs['Base Color'])

def surroundings():
    water(); stone, cope = mat('stone', '#f0d3a6', 0.8), mat('cope', '#fffaf0', 0.5); rnd = random.Random(3)
    Y = 8.2   # the pool's far wall
    box((0, Y + 10, -0.25), (60, 20, 1.0), stone); box((0, Y + 0.1, 0.05), (60, 1.0, 0.5), cope, 0.12)
    line = mat('line', '#e2bf8b', 0.8)
    for i in range(-14, 15): box((i * 2, Y + 8, 0.253), (0.05, 15, 0.01), line)
    for j in range(1, 6): box((0, Y + 0.6 + j * 2, 0.253), (60, 0.05, 0.01), line)
    for x, c, r in ((-10.6, '#ff5f57', 0.15), (-7.9, '#ffd24a', -0.1), (7.4, '#3fb6ff', 0.1), (10.2, '#ff5f57', -0.12)): lounger(x, Y + 2.3, 0.25, c, r)
    umbrella(-9.2, Y + 3.3, 0.25, '#ff5f57', '#fffaf0'); umbrella(8.8, Y + 3.3, 0.25, '#2f8cff', '#fffaf0')
    palm(-4.9, Y + 1.8, 0.25, rnd); palm(4.6, Y + 1.8, 0.25, rnd); palm(-13, Y + 1.8, 0.25, rnd); palm(13, Y + 1.8, 0.25, rnd)
    steel = mat('steel', '#e8eef2', 0.15)
    for x in (-1.0, 0.0):   # the ladder's rails
        bpy.ops.mesh.primitive_torus_add(major_radius=0.55, minor_radius=0.06, location=(x + 0.5, Y - 0.35, 0.35), rotation=(math.pi / 2, 0, math.pi / 2)); own(smooth(), steel)
    # Things floating about in the corners, away from the middle.
    torus(0.75, 0.28, -0.35, [mat('r1', '#ff8fc0', 0.3, 0.5), mat('r2', '#fffaf0', 0.3, 0.5)], 12, loc=(-10.6, -5.6)); beach(10.9, -4.6, 0.75)
    box((10.6, 4.4, -0.35), (1.5, 3.4, 0.3), mat('lilo', '#ffd24a', 0.3, 0.5), 0.14, 0.7); box((-10.9, 3.6, -0.35), (1.5, 3.4, 0.3), mat('lilo2', '#7be36b', 0.3, 0.5), 0.14, -0.5)
def beach(x, y, r, z=0.0):
    ms = [mat('bb%d' % i, c, 0.3, 0.5) for i, c in enumerate(['#ff5f57', '#fffaf0', '#ffd24a', '#fffaf0', '#2f8cff', '#fffaf0'])]
    bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=18, radius=r, location=(x, y, z)); o = smooth()
    for m in ms: o.data.materials.append(m)
    for p in o.data.polygons: p.material_index = int(((math.atan2(p.center[1], p.center[0]) / 6.2832) % 1) * 6) % 6
    o.rotation_euler = (0.7, 0.5, 0.3)
def pool(): camera(26, 0, 0.6); sun(2.5); surroundings()

# ---- the player ----
def person(pose, mask=False, color='#f4f4f4', loc=(0, 0, 0), yaw=None, scale=1.0):
    """A stubby swimmer in a big swim ring. Returns where the head's middle goes. mask: only the coloured parts, white."""
    def M(name, col, tint=False, coat=0.3):
        if not mask: return mat(name, color if tint else col, 0.35, coat)
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial')
        e = nt.nodes.new('ShaderNodeEmission' if tint else 'ShaderNodeHoldout'); nt.links.new(e.outputs[0], out.inputs[0]); return m
    limb, trunks, hand = M('limb', '#2a2f4a'), M('trunks', '#3b4270'), M('hand', '#f4f1e8'); vest = M('vest', '', True); ra, rb = M('ra', '', True, 0.6), M('rb', '#ffffff', False, 0.6)
    lean = bob = 0.0; th = (0, 0); arms = ((38, 12), (38, 12)); spread = 0.0; d = 2
    if pose.startswith('run'): d = int(pose[3]); lean = 24; th = (50, -45) if pose[4] == 'a' else (-45, 50); arms = ((20, 75), (20, 75)); bob = 0.05
    elif pose == 'brace': bob = -0.12; spread = 26; arms = ((72, 0), (72, 0))
    elif pose == 'fly': bob = 0.14; th = (55, 20); arms = ((140, 0), (115, 0)); lean = -18
    elif pose == 'cheer': bob = 0.06; arms = ((155, 0), (155, 0))
    elif pose == 'swim': bob = -0.46; arms = ((125, 0), (95, 0))
    root = link('root'); root.location = loc; root.scale = (scale,) * 3; root.rotation_euler = (0, 0, -math.radians(d * 45) if yaw is None else yaw)
    hip = link('hip'); hip.parent = root; hip.location = (0, 0, 0.42 + bob); tor = link('tor'); tor.parent = hip; tor.rotation_euler = (0, math.radians(lean), 0)
    def limbp(parent, at, L, r, m, rx, ry, end=None):
        p = link('p'); p.parent = parent; p.location = at; p.rotation_euler = (math.radians(rx), math.radians(ry), 0)
        cyl(r, L, (0, 0, -L / 2), m, 18, p); ball(r, (0, 0, 0), m, parent=p); ball(r, (0, 0, -L), m, parent=p)
        if end: end(p, L)
        return p
    foot = lambda p, L: ball(0.11, (0.05, 0, -L - 0.02), hand, (1.5, 0.95, 0.62), p)
    fist = lambda p, L: ball(0.105, (0, 0, -L - 0.03), hand, parent=p)
    if pose != 'swim':
        for s, t in ((1, th[0]), (-1, th[1])): limbp(hip, (0, s * 0.15, 0), 0.36 + min(0, bob), 0.09, limb, s * spread, -t, foot)
    cyl(0.27, 0.5, (0, 0, 0.27), vest, 28, tor).modifiers.new('b', 'BEVEL').width = 0.09; cyl(0.26, 0.2, (0, 0, 0.02), trunks, 28, tor)
    torus(0.47, 0.2, 0.14, [ra, rb], 8, tor, 64)
    for s, (out, fwd) in ((1, arms[0]), (-1, arms[1])): limbp(tor, (0, s * 0.27, 0.46), 0.4, 0.075, limb, s * out, -fwd, fist)
    hd = link('hd'); hd.parent = tor; hd.location = (0, 0, 0.86); bpy.context.view_layer.update(); return hd

def bodies(out, samples):
    heads = {}
    for n in POSES:
        for mk in (False, True):
            reset(FR, FR); camera(BODY_W, BODY_Z); sun(2.2); hd = person(n, mk); p = hd.matrix_world.translation
            heads[n] = [round(FR * (0.5 + p.x / BODY_W), 1), round(FR * (0.5 - (p.y * SQ + (p.z - BODY_Z) * CO) / BODY_W), 1)]
            render(os.path.join(out, f'{n}{"-m" if mk else ""}.png'), 4 if mk else min(samples, 32))
    json.dump(heads, open(os.path.join(out, 'heads.json'), 'w'))

def splash(lights=True, loc=(0, 0, 0), k=1.0):
    if lights: camera(5, 0.9); sun(2.2)
    w = mat('sp', '#e8fbff', 0.08, 1); w2 = mat('sp2', '#8fe6f5', 0.1, 1); rnd = random.Random(8); e = link('e'); e.location = loc; e.scale = (k,) * 3
    torus(1.15, 0.16, 0, [w], 8, e, flat=0.6); torus(1.65, 0.07, -0.05, [w2], 8, e, flat=0.5)
    for i in range(17):
        a = i / 17 * 6.283; h = 1.0 + rnd.random() * 0.9; c = cyl(0.2, h, (math.cos(a) * 1.2, math.sin(a) * 1.2, h * 0.42), w if i % 3 else w2, 14, e, 0.03); c.rotation_euler = (0, 0.5, a)
        for j in range(2): q = 1.5 + rnd.random() * 0.7; ball(0.05 + rnd.random() * 0.1, (math.cos(a + j * .2) * q, math.sin(a + j * .2) * q, h * 0.8 + rnd.random() * 0.6), w, parent=e)
    ball(0.8, (0, 0, 0.1), w2, (1, 1, 0.5), e)

def box_scene():
    """Two players crash belly to belly and a third is already on the way into the water."""
    camera(12.6, 1.0, 4.7); sun(2.5); surroundings(); floatie('big', False)
    def head(hd, col, k=1.0):
        p = hd.matrix_world.translation; h = ball(0.42 * k, p, mat('h' + col, col, 0.35, 0.4)); eye, pup = mat('eye', '#ffffff', 0.2), mat('pup', '#14123a', 0.2)
        for s in (-1, 1): ball(0.14 * k, p + V((s * 0.16 * k, -0.33 * k, 0.12 * k)), eye); ball(0.07 * k, p + V((s * 0.16 * k, -0.45 * k, 0.14 * k)), pup)
        ball(0.12 * k, p + V((0, -0.39 * k, -0.12 * k)), pup, (1.2, 0.4, 0.8))
    from mathutils import Vector as V
    head(person('run0a', color='#ff5f57', loc=(-1.35, -0.6, 0.1), scale=1.9), '#ffb36b', 1.9)
    head(person('fly', color='#2f8cff', loc=(1.5, -0.4, 0.35), scale=1.9), '#7be36b', 1.9)
    head(person('fly', color='#ffd24a', loc=(4.6, 2.6, 0.8), scale=1.5), '#c79bff', 1.5); splash(False, (-4.6, 3.4, -0.4), 0.9)
    title('BUMP', 3.3, (0, 2.95), '#ffffff', '#0b4f8f'); title('OFF', 3.4, (0, 0.45), '#ff5f57', '#ffffff')

def title(text, size, at, face, edge):
    """Fat letters in the site's display face, facing the camera and in front of everything."""
    from fontTools.ttLib import TTFont
    ttf = '/tmp/rubik-900.ttf'
    if not os.path.exists(ttf): f = TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art/fonts/rubik-latin-900-normal.woff2')); f.flavor = None; f.save(ttf)
    fnt, cam = bpy.data.fonts.load(ttf), bpy.context.scene.camera
    for off, col, z, ex in ((0.09, edge, -15.5, 0.3), (0.0, face, -15.0, 0.12)):
        cu = bpy.data.curves.new(text, 'FONT'); cu.body, cu.font, cu.size, cu.align_x, cu.align_y, cu.extrude, cu.offset, cu.bevel_depth, cu.bevel_resolution, cu.space_character = text, fnt, size, 'CENTER', 'CENTER', ex, off, 0.05, 3, 1.06
        o = link(text, cu); o.parent = cam; o.location = (at[0], at[1], z); o.rotation_euler = (math.radians(-14), 0, math.radians(2)); o.data.materials.append(mat(text + col, col, 0.35, 0.4)); o.visible_shadow = False

def render(path, samples):
    sc = bpy.context.scene; sc.cycles.samples = samples; sc.cycles.use_denoising = samples > 8; sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA' if sc.render.film_transparent else 'RGB'; sc.render.filepath = path; bpy.ops.render.render(write_still=True)

if __name__ == '__main__': main()
