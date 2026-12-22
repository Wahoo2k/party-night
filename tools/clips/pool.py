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
FLOATS = ('big', 'donut', 'cream'); TOPS = tuple(f + '-top' for f in FLOATS)

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1,)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/pool'); ap.add_argument('--samples', type=int, default=48); ap.add_argument('--webp', nargs=2)
    a = ap.parse_args()
    if a.webp: return webp(*a.webp)
    global bpy; import bpy
    os.makedirs(a.out, exist_ok=True); what = ['pool', *FLOATS, 'body', 'splash', 'box', *TOPS] if a.what == 'all' else a.what.split(',')
    for n in what:
        if n == 'body': bodies(a.out, a.samples); continue
        reset(*{'pool': (1600, 900), 'big-top': (560, 560), 'donut-top': (560, 560), 'cream-top': (560, 560), 'box': (1200, 1200), 'splash': (320, 320)}.get(n, (1100, 760)), clear=n not in ('pool', 'box'))
        {'pool': pool, 'splash': splash, 'box': box_scene}.get(n, lambda: floatie(n.split('-')[0], top=n.endswith('-top')))()
        render(os.path.join(a.out, n + '.png'), a.samples)

def webp(src, dst):
    from PIL import Image, ImageChops
    os.makedirs(dst, exist_ok=True)
    for n in ('pool', *FLOATS, *TOPS, 'splash'):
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
        # The bright shine on the tubes, kept apart: painting a sheet in a player's colour would tint it.
        import numpy as np
        B, T = (np.asarray(Image.open(os.path.join(dst, q + '.webp')).convert('RGBA')).astype('float32') / 255 for q in ('body', 'tint'))
        sh = np.clip((B[..., :3].mean(2) - 0.74) / 0.22, 0, 1) * T[..., 3] * B[..., 3]; g = np.ones_like(B); g[..., 3] = sh * 0.9; Image.fromarray((g * 255).astype('uint8')).save(os.path.join(dst, 'gloss.webp'), 'WEBP', quality=80, method=6)
        heads = json.load(open(os.path.join(src, 'heads.json')))
        json.dump({'frame': FR, 'cols': COLS, 'unit': round(FR / BODY_W, 2), 'poses': POSES, 'ground': round(FR * (0.5 + BODY_Z * CO / BODY_W)), 'head': [heads[n] for n in POSES]}, open(os.path.join(dst, 'body.json'), 'w'), separators=(',', ':'))

# ---- scene pieces ----
def reset(w=640, h=640, clear=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.film_transparent = clear
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'Standard'
    wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes['Background']; bg.inputs['Color'].default_value = srgb('#5b6fb8'); bg.inputs['Strength'].default_value = 0.42

def link(name, data=None):
    o = bpy.data.objects.new(name, data); bpy.context.scene.collection.objects.link(o); return o

def camera(width, z=0.0, y=0.0, top=False):
    c = link('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = width
    c.location = (0, y - 30 * CO, z + 30 * SQ); c.rotation_euler = (math.radians(90 - ELEV), 0, 0); bpy.context.scene.camera = c
    if top: c.location = (0, 0, 30); c.rotation_euler = (0, 0, 0)

def night(key=1.0, glow=(0, 0, -3)):
    """Rooftop light: a warm key from the string lights, a violet rim from the city behind, cyan from the lit pool below."""
    def sun(rot, power, col, soft):
        s = link('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = power * key; s.data.angle = math.radians(soft); s.data.color = srgb(col)[:3]; s.rotation_euler = [math.radians(a) for a in rot]
    sun((34, -30, 0), 2.1, '#ffd9ac', 6); sun((-62, 24, 0), 1.7, '#a58bff', 8); sun((150, 20, 0), 1.1, '#2fe0ff', 30)

def mat(name, col, rough=0.4, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.06; return m
def glow(name, col, power):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = srgb(col); b.inputs['Emission Color'].default_value = srgb(col); b.inputs['Emission Strength'].default_value = power; return m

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

def floatie(kind, lights=True, top=False):
    """Three hotel-pool floats: a big quilted island, a ring with a hole, and one covered in spilled ice. top: seen from
    straight above, for the phone."""
    if lights: camera(FLOAT_W, top=top); night()
    if kind == 'big':
        puffy(EDGE - 0.1, 0.02, 12, [mat('a', '#4a3f86', 0.38, 0.5), mat('a2', '#5a4d9c', 0.38, 0.5)]); torus(EDGE, 0.42, -0.08, [mat('c', '#f1e6d6', 0.22, 0.9)], 96)
        cyl(0.62, 0.14, (0, 0, 0.12), mat('hub', '#f1e6d6', 0.25, 0.8)).modifiers.new('b', 'BEVEL').width = 0.05; trim = EDGE - 0.46
    elif kind == 'donut':
        h = EDGE * HOLE; a, b = mat('a', '#c9c2bd', 0.34, 0.6), mat('a2', '#b9b1ae', 0.34, 0.6)
        puffy(EDGE - 0.05, h, 20, [a, b]); torus(EDGE, 0.42, -0.08, [mat('c', '#23263f', 0.18, 1)], 96); torus(h, 0.3, -0.02, [mat('c2', '#23263f', 0.18, 1)], 96); trim = EDGE - 0.46
        torus(h + 0.36, 0.045, 0.14, [glow('led2', '#ffb45e', 5)], 96)
    else:
        puffy(EDGE - 0.1, 0.02, 16, [mat('a', '#0f5f78', 0.08, 1), mat('a2', '#13708b', 0.08, 1)]); torus(EDGE, 0.42, -0.08, [mat('c', '#e9f2f5', 0.14, 1)], 96); trim = EDGE - 0.46
        wet, ice, rnd = mat('wet', '#7fd4e6', 0.02, 1), mat('ice', '#dff6ff', 0.06, 1), random.Random(11)
        for i in range(13):
            t, q, k = rnd.random() * 6.283, 4.0 * math.sqrt(rnd.random()), 0.3 + rnd.random() * 0.5
            for j in range(4): ball(k * (0.5 + rnd.random() * 0.4), (q * math.cos(t) + (rnd.random() - 0.5) * k * 1.8, q * math.sin(t) + (rnd.random() - 0.5) * k * 1.8, 0.13), wet, (1, 1, 0.07))
        for i in range(46):
            t, q, k = rnd.random() * 6.283, 4.1 * math.sqrt(rnd.random()), 0.17 + rnd.random() * 0.12; o = box((q * math.cos(t), q * math.sin(t), 0.2 + k / 2), (k, k, k), ice, k * 0.22, rnd.random() * 3); o.rotation_euler = (rnd.random() * 0.5, rnd.random() * 0.5, rnd.random() * 3)
    torus(trim, 0.05, 0.12, [glow('led', {'big': '#ff8f5a', 'donut': '#ffb45e'}.get(kind, '#7ff0ff'), 5)], 96)

def water(size=60, edge=7.3):
    """Pool water lit from underneath: lamps along the walls and floor, with soft wandering lines of light."""
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, edge - size / 2, -0.5)); o = bpy.context.object; bpy.ops.object.transform_apply(location=True); m = bpy.data.materials.new('water'); m.use_nodes = True; o.data.materials.append(m)
    nt = m.node_tree; n, l = nt.nodes, nt.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = 0.07; b.inputs['Base Color'].default_value = srgb('#04283f'); tc = n.new('ShaderNodeTexCoord')
    wob = n.new('ShaderNodeTexNoise'); wob.inputs['Scale'].default_value = 0.5; l.new(tc.outputs['Object'], wob.inputs['Vector'])
    mix = n.new('ShaderNodeMix'); mix.data_type = 'VECTOR'; mix.inputs['Factor'].default_value = 0.09
    sc = n.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs['Scale'].default_value = 12; l.new(wob.outputs['Color'], sc.inputs[0]); l.new(tc.outputs['Object'], mix.inputs[4]); l.new(sc.outputs[0], mix.inputs[5])
    vo = n.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 0.6; l.new(mix.outputs[1], vo.inputs['Vector'])
    rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (1, 1, 1, 1); rp.color_ramp.elements[1].color = (0, 0, 0, 1); rp.color_ramp.elements[1].position = 0.085; rp.color_ramp.interpolation = 'EASE'; l.new(vo.outputs['Distance'], rp.inputs[0])
    lamps = None   # how lit the water is: the brightest of a few pools of light
    for x, y, rad in ((0, 0, 11), (-10.5, 7.6, 6), (0, 8, 6), (10.5, 7.6, 6), (-13, -3, 6.5), (13, -3, 6.5), (0, -9, 7)):
        d = n.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = (x, y, 0); l.new(tc.outputs['Object'], d.inputs[0])
        q = n.new('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHERSTEP'; q.inputs['From Min'].default_value = 0; q.inputs['From Max'].default_value = rad; q.inputs['To Min'].default_value = 1; q.inputs['To Max'].default_value = 0; l.new(d.outputs['Value'], q.inputs['Value'])
        if lamps: k = n.new('ShaderNodeMath'); k.operation = 'MAXIMUM'; l.new(lamps, k.inputs[0]); l.new(q.outputs[0], k.inputs[1]); lamps = k.outputs[0]
        else: lamps = q.outputs[0]
    col = n.new('ShaderNodeValToRGB'); e = col.color_ramp.elements; e[0].color = srgb('#053a5c'); e[1].color = srgb('#1fc4d8'); x = e.new(0.5); x.color = srgb('#0b7ea3'); l.new(lamps, col.inputs[0])
    lit = n.new('ShaderNodeMix'); lit.data_type = 'RGBA'; k = n.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = 0.24; l.new(rp.outputs[0], k.inputs[0]); l.new(k.outputs[0], lit.inputs['Factor']); l.new(col.outputs[0], lit.inputs[6]); lit.inputs[7].default_value = srgb('#9af4ff')
    l.new(lit.outputs[2], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 0.85
    bm = n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = 0.25; l.new(wob.outputs['Fac'], bm.inputs['Height']); l.new(bm.outputs[0], b.inputs['Normal'])

def tower(x, y, w, top, col, rnd, d=0.7):
    """An office block with some of its windows lit."""
    m = bpy.data.materials.new('t'); m.use_nodes = True; nt = m.node_tree; n, l = nt.nodes, nt.links; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = 0.6
    box((x, y, top - 15), (w, d, 30), m); k = max(3, int(w / 0.3)); st = w / k; b.inputs['Emission Color'].default_value = srgb(col); b.inputs['Emission Strength'].default_value = 0.6
    for i in range(k):
        for j in range(14):
            if rnd.random() < 0.5: X, Z, a = x - w / 2 + st * (i + 0.5), top - 0.35 - j * 0.36, st * 0.26; WINDOWS[rnd.randrange(3)].append([(X - a, y - d / 2 - 0.05, Z - 0.085), (X + a, y - d / 2 - 0.05, Z - 0.085), (X + a, y - d / 2 - 0.05, Z + 0.085), (X - a, y - d / 2 - 0.05, Z + 0.085)])
WINDOWS = ([], [], [])   # one mesh per colour of light: a separate object for each window takes Blender minutes
def light_windows():
    for l, col, power in zip(WINDOWS, ('#ffd08a', '#ffe7c2', '#9fc4ff'), (1.5, 1.1, 0.9)):
        me = bpy.data.meshes.new('win'); me.from_pydata([v for q in l for v in q], [], [tuple(range(i * 4, i * 4 + 4)) for i in range(len(l))]); link('win', me); me.materials.append(glow('w' + col, col, power)); l.clear()
def planter(x, y, z, rnd):
    box((x, y, z + 0.45), (2.4, 0.8, 0.9), mat('pot', '#2a2a38', 0.5), 0.05); g = mat('leaf', '#2c6b4d', 0.6)
    for i in range(34):
        o = ball(0.5, (x + (rnd.random() - 0.5) * 2.2, y + (rnd.random() - 0.5) * 0.6, z + 1.05 + rnd.random() * 0.4), g, (0.09, 0.05, 1.0)); o.rotation_euler = ((rnd.random() - 0.5) * 1.1, (rnd.random() - 0.5) * 1.1, rnd.random() * 3)

def surroundings():
    water(); rnd = random.Random(3); wood, wood2, cope = mat('wood', '#6d4a3a', 0.55, 0.15), mat('wood2', '#5e3f33', 0.55, 0.15), mat('cope', '#cfc8c4', 0.4, 0.3)
    Y, D = 7.3, 1.5   # the pool's far wall, and how deep the terrace is behind it
    box((0, Y + 0.1, 0.0), (60, 0.8, 0.5), cope, 0.1); strip = glow('strip', '#59f0ff', 3); box((0, Y - 0.32, -0.12), (60, 0.05, 0.1), strip)
    for i in range(3): box((0, Y + 0.7 + i * 0.42, 0.0), (60, 0.39, 0.4), wood if i % 2 else wood2, 0.03)
    for x in (-6.2, 6.2, 11.6): planter(x, Y + 1.15, 0.2, rnd)
    rail = mat('rail', '#c9ced8', 0.2, 0.5); box((0, Y + D + 0.2, 1.15), (60, 0.07, 0.07), rail)
    for i in range(-10, 11): box((i * 1.9, Y + D + 0.2, 0.6), (0.06, 0.06, 1.1), rail)
    # The city below, and the glow over it.
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 60, -20), rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.scale = (200, 120, 1); own(o, glow('haze', '#2a2358', 0.55))
    for row, (y, lo, hi) in enumerate(((20, -6.8, -5.7), (17, -5.2, -4.1), (14.5, -4.1, -2.9))):
        x = -20.0
        while x < 20: w = 1.3 + rnd.random() * 1.7; tower(x + w / 2, y, w, lo + rnd.random() * (hi - lo), ('#3a3370', '#2a2857', '#1d1f45')[row], rnd); x += w + 0.12 + rnd.random() * 0.4
    light_windows()
    # String lights over the terrace.
    bulb, wire = glow('bulb', '#ffb866', 5), mat('wire', '#15162c', 0.6); posts = [-16, -8, 0, 8, 16]
    for a, b in zip(posts, posts[1:]):
        for i in range(24):
            t = i / 24; z = 3.3 - 1.0 * (1 - (2 * t - 1) ** 2); X = a + (b - a) * t; ball(0.035, (X, Y + 1.7, z), wire)
            if i % 3 == 0: ball(0.12, (X, Y + 1.7, z - 0.14), bulb)
def pool(): camera(26, 0, -0.35); night(0.8); surroundings()

# ---- the player ----
def person(pose, mask=False, color='#c9c9c9', loc=(0, 0, 0), yaw=None, scale=1.0):
    """A swimmer in a glossy inner tube. Returns where the head's middle goes. mask: only the coloured parts, white."""
    def M(name, col, tint=False, coat=0.3):
        if not mask: return mat(name, color if tint else col, 0.35, coat)
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial')
        e = nt.nodes.new('ShaderNodeEmission' if tint else 'ShaderNodeHoldout'); nt.links.new(e.outputs[0], out.inputs[0]); return m
    limb, trunks, hand = M('limb', '#4c5684'), M('trunks', '#2b3054'), M('hand', '#6b77ab'); vest = M('vest', '#3a4170'); ra = M('ra', '', True, 1.0); rb = ra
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
            reset(FR, FR); camera(BODY_W, BODY_Z); night(1.15); hd = person(n, mk); p = hd.matrix_world.translation
            heads[n] = [round(FR * (0.5 + p.x / BODY_W), 1), round(FR * (0.5 - (p.y * SQ + (p.z - BODY_Z) * CO) / BODY_W), 1)]
            render(os.path.join(out, f'{n}{"-m" if mk else ""}.png'), 4 if mk else min(samples, 32))
    json.dump(heads, open(os.path.join(out, 'heads.json'), 'w'))

def splash(lights=True, loc=(0, 0, 0), k=1.0):
    """Thin jets and a lot of small drops, lit cyan from the pool below."""
    if lights: camera(5, 0.9); night(1.2)
    w, w2 = glow('sp', '#c9f7ff', 0.45), glow('sp2', '#49d6ec', 0.7); rnd = random.Random(8); e = link('e'); e.location = loc; e.scale = (k,) * 3
    for m in (w, w2): m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.05
    torus(1.2, 0.09, 0, [w], 8, e, flat=0.5); torus(1.75, 0.04, -0.05, [w2], 8, e, flat=0.5)
    for i in range(44):
        a = i * 2.4; q = 0.5 + 0.75 * math.sqrt(rnd.random()); h = 0.7 + rnd.random() * 1.7 * (1.35 - q); c = cyl(0.1, h, (math.cos(a) * q, math.sin(a) * q, h * 0.42), w if i % 3 else w2, 10, e, 0.012); c.rotation_euler = (0, 0.35 * q + 0.1, a)
        for j in range(4): t = q * (1.1 + rnd.random() * 0.8); ball(0.02 + rnd.random() ** 2 * 0.075, (math.cos(a + j * .3) * t, math.sin(a + j * .3) * t, h * (0.6 + rnd.random() * 0.75)), w, parent=e)

def box_scene():
    """Two players crash belly to belly and a third is already on the way into the water."""
    camera(12.6, 1.0, 4.7); night(0.95); surroundings(); floatie('big', False)
    def head(hd, col, k=1.0):
        p = hd.matrix_world.translation; h = ball(0.42 * k, p, mat('h' + col, col, 0.35, 0.4)); eye, pup = mat('eye', '#ffffff', 0.2), mat('pup', '#14123a', 0.2)
        for s in (-1, 1): ball(0.14 * k, p + V((s * 0.16 * k, -0.33 * k, 0.12 * k)), eye); ball(0.07 * k, p + V((s * 0.16 * k, -0.45 * k, 0.14 * k)), pup)
        ball(0.12 * k, p + V((0, -0.39 * k, -0.12 * k)), pup, (1.2, 0.4, 0.8))
    from mathutils import Vector as V
    head(person('run0a', color='#ff5f57', loc=(-1.35, -0.6, 0.1), scale=1.9), '#ffb36b', 1.9)
    head(person('fly', color='#2f8cff', loc=(1.5, -0.4, 0.35), scale=1.9), '#7be36b', 1.9)
    head(person('fly', color='#ffd24a', loc=(4.6, 2.6, 0.8), scale=1.5), '#c79bff', 1.5); splash(False, (-4.6, 3.4, -0.4), 0.9)
    title('BUMP', 3.3, (0, 2.95), '#fff4e6', '#ff6a3d'); title('OFF', 3.4, (0, 0.45), '#ffb84d', '#2a1f52')

def title(text, size, at, face, edge):
    """Fat letters in the site's display face, facing the camera and in front of everything."""
    from fontTools.ttLib import TTFont
    ttf = '/tmp/rubik-900.ttf'
    if not os.path.exists(ttf): f = TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art/fonts/rubik-latin-900-normal.woff2')); f.flavor = None; f.save(ttf)
    fnt, cam = bpy.data.fonts.load(ttf), bpy.context.scene.camera
    for off, col, z, ex in ((0.09, edge, -15.5, 0.3), (0.0, face, -15.0, 0.12)):
        cu = bpy.data.curves.new(text, 'FONT'); cu.body, cu.font, cu.size, cu.align_x, cu.align_y, cu.extrude, cu.offset, cu.bevel_depth, cu.bevel_resolution, cu.space_character = text, fnt, size, 'CENTER', 'CENTER', ex, off, 0.05, 3, 1.06
        o = link(text, cu); o.parent = cam; o.location = (at[0], at[1], z); o.rotation_euler = (math.radians(-14), 0, math.radians(2)); o.data.materials.append(glow(text + col, col, 0.45)); o.visible_shadow = False

def render(path, samples):
    sc = bpy.context.scene; sc.cycles.samples = samples; sc.cycles.use_denoising = samples > 8; sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA' if sc.render.film_transparent else 'RGB'; sc.render.filepath = path; bpy.ops.render.render(write_still=True)

if __name__ == '__main__': main()
