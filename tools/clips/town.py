# Groan Town art (21 Dec): Blender stills the game draws and moves itself. No video, so the onn draws them for free.
# The map (where every place and street is) is read from js/games/groan-town.js, so the art and the game always agree.
#   night    the whole town, every place open and lit;  dark: the same with every place boarded up (the game cuts the
#            closed ones out of it);  dawn: the same town in the morning sun
#   body     a neighbor in a bathrobe and slippers, and the same neighbor as a zombie, every pose (POSES), no head: the
#            player's own character is drawn on top. tint: only the robe, white on clear (the game colours it)
#   hats     a nightcap, curlers and a shower cap;  crate: the supplies;  puff: the green cloud of a bite
#   box      the picture for the game's box
# Run: python3 tools/clips/town.py --what all --out /tmp/town  (pip install bpy), then --webp /tmp/town art/groan
import argparse, json, math, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import pool as P
from pool import srgb, mat, own

ELEV, WIDE, PX, PY = 48, 40.0, 1600, 990      # camera angle; world units across the picture; its size
SE, CE = math.sin(math.radians(ELEV)), math.cos(math.radians(ELEV))
TALL = WIDE * PY / PX
FR, FW, MID = 224, 3.0, 1.1                   # a body's frame, world units across it, the height at its middle
TILT = 24                                     # bodies are seen a little from above, but not as steeply as the town
GROUND = 0.5 + MID * math.cos(math.radians(TILT)) / FW
POSES = ['idle', 'walka', 'walkb', 'cheer', 'zidle', 'zwalka', 'zwalkb', 'zcheer']
SKIN, GREEN = '#e7b48f', '#7fae5a'

src = open(os.path.join(HERE, '../../js/games/groan-town.js')).read()
PLACES = json.loads(re.search(r'PLACES = (\[.*?\n\]);', src, re.S)[1]); STREETS = json.loads(re.search(r'STREETS = (\[\[.*?\]\]);', src)[1])
def world(px, py): return ((px / 100 - 0.5) * WIDE, (0.5 - py / 100) * TALL / SE)
def along(a, b, t):
    A, B = PLACES[a], PLACES[b]
    if A['y'] == B['y']: return A['x'] + (B['x'] - A['x']) * t, A['y']
    low = A['y'] > B['y']; L, U = (A, B) if low else (B, A); t = t if low else 1 - t; dx, dy, u = U['x'] - L['x'], U['y'] - L['y'], 1 - t
    c = [(L['x'], L['y']), (L['x'] + dx * .95, L['y'] + dy * .12), (U['x'], U['y'] - dy * .5), (U['x'], U['y'])]; w = (u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3)
    return tuple(sum(p[k] * q for p, q in zip(c, w)) for k in (0, 1))

# Shapes made straight as meshes. Blender's own "add a ball" commands redo the whole scene each time, which made a town
# of four thousand pieces take three minutes to put together; this way it takes seconds.
def link(name, data=None): o = bpy.data.objects.new(name, data); bpy.context.scene.collection.objects.link(o); return o
def shape(make, m, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, soft=True):
    import bmesh
    me = bpy.data.meshes.new('m'); bm = bmesh.new(); make(bmesh.ops, bm)
    for f in bm.faces: f.smooth = soft and len(f.verts) < 5
    bm.to_mesh(me); bm.free(); o = link('m', me); o.location, o.rotation_euler = loc, rot
    if isinstance(m, list): [me.materials.append(q) for q in m]
    else: me.materials.append(m)
    if parent: o.parent = parent
    return o
def cone(r1, r2, d, loc, m, v=9, parent=None, rot=(0, 0, 0), soft=False): return shape(lambda k, bm: k.create_cone(bm, cap_ends=True, segments=v, radius1=r1, radius2=r2, depth=d), m, loc, rot, parent, soft)
def cyl(r, d, loc, m, v=48, parent=None, r2=None): return cone(r, r if r2 is None else r2, d, loc, m, v, parent, soft=True)
def ball(r, loc, m, scale=(1, 1, 1), parent=None): o = shape(lambda k, bm: k.create_uvsphere(bm, u_segments=28 if r > 0.08 else 12, v_segments=16 if r > 0.08 else 8, radius=r), m, loc, parent=parent); o.scale = scale; return o
def ico(r, loc, m, parent=None): return shape(lambda k, bm: k.create_icosphere(bm, subdivisions=3, radius=r), m, loc, parent=parent)
def box(loc, size, m, bevel=0.0, rot=0.0, parent=None):
    def make(k, bm): k.create_cube(bm, size=1); k.scale(bm, vec=size, verts=bm.verts)
    o = shape(make, m, loc, (0, 0, rot), parent, False)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4
    return o
def torus(R, r, z, mats, wedge, parent=None, seg=96, flat=1.0, loc=(0, 0)):
    def make(k, bm):
        g = [[bm.verts.new(((R + r * math.cos(j * math.pi / 6)) * math.cos(i * 2 * math.pi / seg), (R + r * math.cos(j * math.pi / 6)) * math.sin(i * 2 * math.pi / seg), r * math.sin(j * math.pi / 6))) for j in range(12)] for i in range(seg)]
        for i in range(seg):
            for j in range(12): f = bm.faces.new((g[i][j], g[(i + 1) % seg][j], g[(i + 1) % seg][(j + 1) % 12], g[i][(j + 1) % 12])); f.material_index = i // wedge % len(mats)
    return shape(make, list(mats), (*loc, z), parent=parent)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/town'); ap.add_argument('--samples', type=int, default=96); ap.add_argument('--scale', type=float, default=1); ap.add_argument('--webp', nargs=2)
    a = ap.parse_args()
    if a.webp: return webp(*a.webp)
    global bpy; import bpy
    P.bpy = bpy; os.makedirs(a.out, exist_ok=True)
    for n in (['night', 'dark', 'dawn', 'body', 'hats', 'crate', 'puff', 'box'] if a.what == 'all' else a.what.split(',')):
        if n == 'body': bodies(a.out, a.samples); continue
        if n == 'hats':
            for h in ('cap', 'curlers', 'shower'): P.reset(200, 200); flat(2.4, 0.35); lamp(); hat(h); P.render(os.path.join(a.out, h + '.png'), a.samples)
            continue
        if n in ('crate', 'puff'): P.reset(*((200, 200) if n == 'crate' else (320, 320))); flat(2.6 if n == 'crate' else 4.2, 0.6 if n == 'crate' else 0); lamp(); (crate if n == 'crate' else puff)(); P.render(os.path.join(a.out, n + '.png'), a.samples); continue
        P.reset(int((1200 if n == 'box' else PX) * a.scale), int((1200 if n == 'box' else PY) * a.scale), clear=False)
        (box_scene if n == 'box' else lambda: town(n))(); look(); P.render(os.path.join(a.out, n + '.png'), a.samples)

def look():
    v = bpy.context.scene.view_settings; v.view_transform = 'AgX'; v.look = 'AgX - Medium High Contrast'; v.exposure = 0.75
    c = bpy.context.scene.cycles; c.max_bounces = 5; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4

def webp(src, dst):
    from PIL import Image, ImageFilter, ImageChops
    os.makedirs(dst, exist_ok=True); at = lambda n: os.path.join(src, n + '.png'); has = lambda *n: all(os.path.exists(at(q)) for q in n)
    def bloom(im):   # neon and windows glow a little
        lo = im.resize((im.width // 4, im.height // 4)).point(lambda q: max(0, q - 150) * 2).filter(ImageFilter.GaussianBlur(5)).resize(im.size, Image.BICUBIC)
        return ImageChops.screen(im, lo.point(lambda q: int(q * 0.5)))
    for n in ('night', 'dark', 'dawn'):
        if has(n): im = Image.open(at(n)).convert('RGB'); (bloom(im) if n != 'dawn' else im).save(os.path.join(dst, n + '.webp'), 'WEBP', quality=84, method=6)
    if has('box'): bloom(Image.open(at('box')).convert('RGB')).save(os.path.join(dst, '../box/groan.jpg'), quality=88)
    if has('night'):   # one round picture of each place, for the phone's map
        im = Image.open(at('night')).convert('RGB'); s = int(im.width * 0.125); sh = Image.new('RGB', (128 * len(PLACES), 128))
        for i, p in enumerate(PLACES):
            X, Y = p['x'] / 100 * im.width, p['y'] / 100 * im.height - s * 0.45; sh.paste(bloom(im.crop((int(X - s / 2), int(Y - s / 2), int(X + s / 2), int(Y + s / 2)))).resize((128, 128), Image.LANCZOS), (i * 128, 0))
        sh.point(lambda q: min(255, int(q * 1.25))).save(os.path.join(dst, 'spots.webp'), 'WEBP', quality=86, method=6)
    def strip(names, out):
        if not has(*names): return
        ims = [Image.open(at(n)).convert('RGBA') for n in names]; s = Image.new('RGBA', (sum(i.width for i in ims), ims[0].height)); x = 0
        for i in ims: s.paste(i, (x, 0)); x += i.width
        s.save(os.path.join(dst, out + '.webp'), 'WEBP', quality=88, method=6)
    strip(POSES, 'body'); strip([p + '-m' for p in POSES], 'tint'); strip(['cap', 'curlers', 'shower'], 'hats'); strip(['crate'], 'crate'); strip(['puff'], 'puff')
    h = os.path.join(src, 'heads.json')
    if os.path.exists(h): json.dump({'frame': FR, 'unit': FR / FW, 'ground': round(FR * GROUND, 1), 'poses': POSES, 'head': [json.load(open(h))[p] for p in POSES]}, open(os.path.join(dst, 'body.json'), 'w'), separators=(',', ':'))

# ---- materials with some grain to them ----
def grain(name, a, b, scale=6.0, rough=0.8, bump=0.0, coat=0.0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = mat(name, a, rough, coat); m.name = name; n, l = m.node_tree.nodes, m.node_tree.links; B = n['Principled BSDF']; tc, no, mx = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeMix')
    no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 6; l.new(tc.outputs['Object'], no.inputs['Vector']); mx.data_type = 'RGBA'; mx.inputs[6].default_value, mx.inputs[7].default_value = srgb(a), srgb(b)
    rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = 0.38, 0.62; l.new(no.outputs['Fac'], rp.inputs[0]); l.new(rp.outputs[0], mx.inputs['Factor']); l.new(mx.outputs[2], B.inputs['Base Color'])
    if bump: bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; l.new(no.outputs['Fac'], bu.inputs['Height']); l.new(bu.outputs[0], B.inputs['Normal'])
    return m
def brick(name, a, b, mortar, scale=1.0, w=0.42, h=0.16, off=0.5):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = mat(name, a, 0.85); m.name = name; n, l = m.node_tree.nodes, m.node_tree.links; tc, mp, br = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping'), n.new('ShaderNodeTexBrick')
    mp.inputs['Rotation'].default_value = (math.pi / 2, 0, 0); l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], br.inputs['Vector'])
    br.offset = off; br.inputs['Scale'].default_value = scale; br.inputs['Brick Width'].default_value = w; br.inputs['Row Height'].default_value = h; br.inputs['Mortar Size'].default_value = 0.014
    for k, c in (('Color1', a), ('Color2', b), ('Mortar', mortar)): br.inputs[k].default_value = srgb(c)
    l.new(br.outputs['Color'], n['Principled BSDF'].inputs['Base Color']); bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.35; bu.invert = True; l.new(br.outputs['Fac'], bu.inputs['Height']); l.new(bu.outputs[0], n['Principled BSDF'].inputs['Normal']); return m
def glow(name, col, power=5.0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = mat(name, col, 0.4); m.name = name; q = m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = srgb(col); q.inputs['Emission Strength'].default_value = power * ON; return m
SIGNS = True   # off for the box, where the title hangs in the same place
ON = 1.0       # how bright the lights are (0 when a place is boarded up)

def camera(lens_wide=WIDE, at=(0, 0, 0)):
    c = link('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = lens_wide; c.data.clip_end = 300
    c.location = (at[0], at[1] - 60 * CE, at[2] + 60 * SE); c.rotation_euler = (math.radians(90 - ELEV), 0, 0); bpy.context.scene.camera = c
def sky(kind):
    s = link('sun', bpy.data.lights.new('sun', 'SUN')); w = bpy.context.scene.world.node_tree.nodes['Background']
    if kind == 'dawn': s.data.energy, s.data.angle, s.data.color = 3.6, 0.05, (1, 0.66, 0.4); s.rotation_euler = (math.radians(62), 0, math.radians(38)); w.inputs['Color'].default_value = srgb('#b9a6d8'); w.inputs['Strength'].default_value = 0.75
    else: s.data.energy, s.data.angle, s.data.color = 1.15, 0.04, (0.5, 0.66, 1); s.rotation_euler = (math.radians(44), 0, math.radians(-42)); w.inputs['Color'].default_value = srgb('#3a55a8'); w.inputs['Strength'].default_value = 0.3
def lampost(x, y, col='#ffc27a', power=70, lit=True):
    pole = grain('pole', '#20252c', '#2c333c', 9, 0.5); cyl(0.05, 2.0, (x, y, 1.0), pole, 10); cyl(0.12, 0.14, (x, y, 0.07), pole, 12); ball(0.17, (x, y, 2.12), glow('lampglow', '#ffd9a0', 14) if lit else mat('lampoff', '#59606b', 0.3)); cyl(0.2, 0.08, (x, y, 2.3), pole, 12, r2=0.04)
    if lit: o = link('l', bpy.data.lights.new('l', 'POINT')); o.data.energy = power; o.data.color = srgb(col)[:3]; o.data.shadow_soft_size = 0.18; o.location = (x, y, 2.1)
def pool_of_light(x, y, col, power, z=3.4, size=0.9):
    o = link('p', bpy.data.lights.new('p', 'SPOT')); o.data.energy = power; o.data.color = srgb(col)[:3]; o.data.spot_size = math.radians(88); o.data.spot_blend = 0.75; o.data.shadow_soft_size = size; o.location = (x, y - 0.6, z + 1.2)

# ---- the town ----
def ribbon(pts, wide, z, m):
    """A flat strip along a line of points."""
    import bmesh
    me = bpy.data.meshes.new('road'); bm = bmesh.new(); rows = []
    for i, (x, y) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; d = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; nx, ny = -(b[1] - a[1]) / d * wide / 2, (b[0] - a[0]) / d * wide / 2
        rows.append((bm.verts.new((x + nx, y + ny, z)), bm.verts.new((x - nx, y - ny, z))))
    for p, q in zip(rows, rows[1:]): bm.faces.new((p[0], p[1], q[1], q[0]))
    bm.to_mesh(me); own(link('road', me), m)
def tree(x, y, h, rnd, kinds):
    cyl(0.09 * h ** 0.5, h * 0.5, (x, y, h * 0.25), grain('bark', '#3c2a20', '#54392a', 12, 0.95), 8); m = kinds[rnd.randrange(len(kinds))]
    if rnd.random() < 0.35:
        for i in range(4): cone((0.36 - i * 0.07) * h, 0.02, 0.36 * h, (x, y, (0.36 + i * 0.2) * h), m, rot=(rnd.random() * .1, 0, rnd.random() * 3))
    else:
        for i in range(7):
            a = i * 2.4; r = h * (0.2 + rnd.random() * 0.1); q = 0.17 * h if i else 0; o = ico(r, (x + math.cos(a) * q, y + math.sin(a) * q, h * (0.62 + 0.2 * rnd.random())), m)
            t = o.modifiers.new('d', 'DISPLACE'); tx = bpy.data.textures.get('leaf') or bpy.data.textures.new('leaf', 'CLOUDS'); tx.noise_scale = 0.16; t.texture = tx; t.strength = 0.2 * h ** 0.5; t.texture_coords = 'GLOBAL'
def house(x, y, rnd, lit, k=1.0):
    """An ordinary house, for the edges of town."""
    e = link('h'); e.location = (x, y, 0); e.scale = (k,) * 3; e.rotation_euler = (0, 0, (rnd.random() - 0.5) * 0.3); a, b = rnd.choice([('#7d8794', '#6d7683'), ('#8b7a66', '#7a6a58'), ('#66808a', '#587079'), ('#8a6a68', '#7a5b5a')])
    w = brick('side' + a, a, b, '#4c4f57', 1, 6, 0.2, 0); box((0, 0, 0.75), (2.3, 1.7, 1.5), w, parent=e); r = grain('shingle', '#39404d', '#2b303b', 8, 0.9, 0.3)
    for s in (-1, 1): o = box((0, s * 0.52, 1.88), (2.6, 1.42, 0.12), r, parent=e); o.rotation_euler = (-s * math.radians(40), 0, 0)
    box((-0.55, 0.15, 2.3), (0.28, 0.28, 0.8), brick('chim', '#7a4a3c', '#6a3f34', '#40322e'), parent=e)
    for i, q in enumerate((-0.7, 0.7)): box((q, -0.86, 0.85), (0.5, 0.04, 0.55), glow('hw', '#ffb866', 3.2) if lit and rnd.random() < 0.6 else mat('hwd', '#1d2634', 0.15), parent=e)
    box((0, -0.86, 0.45), (0.42, 0.05, 0.9), mat('hd', '#3a2a24', 0.6), parent=e)
def car(x, y, rot, col, on):
    e = link('car'); e.location = (x, y, 0); e.rotation_euler = (0, 0, rot); m = mat('car' + col, col, 0.22, 1); g = mat('glass', '#10161f', 0.05, 1)
    box((0, 0, 0.36), (1.75, 0.82, 0.34), m, 0.1, parent=e); box((-0.08, 0, 0.64), (0.95, 0.72, 0.32), g, 0.1, parent=e); box((-0.08, 0, 0.8), (0.8, 0.66, 0.05), m, 0.02, parent=e)
    for sx in (-0.55, 0.55):
        for sy in (-0.4, 0.4): o = cyl(0.17, 0.1, (sx, sy, 0.17), mat('tyre', '#0e0f12', 0.8), 16, e); o.rotation_euler = (math.pi / 2, 0, 0)
    for sy in (-0.27, 0.27): box((0.88, sy, 0.38), (0.03, 0.16, 0.1), glow('head', '#fff2cf', 5), parent=e); box((-0.88, sy, 0.38), (0.03, 0.16, 0.1), glow('tail', '#ff3a2a', 3), parent=e)

def words(text, at, size, m, parent, rx=90, ext=0.05):
    from fontTools.ttLib import TTFont
    ttf = '/tmp/rubik-900.ttf'
    if not os.path.exists(ttf): f = TTFont(os.path.join(HERE, '../../art/fonts/rubik-latin-900-normal.woff2')); f.flavor = None; f.save(ttf)
    cu = bpy.data.curves.new(text, 'FONT'); cu.body, cu.font, cu.size, cu.align_x, cu.align_y, cu.extrude, cu.space_character = text, bpy.data.fonts.load(ttf, check_existing=True), size, 'CENTER', 'CENTER', ext, 1.08
    o = link(text, cu); o.location = at; o.rotation_euler = (math.radians(rx), 0, 0); o.data.materials.append(m); o.parent = parent; return o
def sign(text, at, size, col, parent, back='#151a24', pad=0.35, rx=68):
    """Neon letters on a dark board, tipped up toward the camera and high enough to read over the people in front."""
    if not SIGNS: return
    size *= 1.3; at = (at[0], at[1], at[2] + 0.62)
    w = size * 0.74 * len(text) + pad; b = box(at, (w, 0.08, size * 1.25), mat('board' + back, back, 0.35, 0.5), 0.03, parent=parent); b.rotation_euler = (math.radians(rx - 90), 0, 0)
    n = (0, -math.sin(math.radians(rx)) , math.cos(math.radians(rx))); words(text, (at[0], at[1] + n[1] * 0.08, at[2] + n[2] * 0.08), size, glow('letters' + col, col, 2.6), parent, rx, 0.03)
    for s in (-1, 1): cyl(0.035, 1.0, (at[0] + s * w * 0.36, at[1] + 0.06, at[2] - size * 0.6 - 0.4), mat('post', '#2a2f38', 0.5), 8, parent)
def win(parent, x, z, w, h, y, col='#ffbf6a', p=3.4, bars=True):
    box((x, y, z), (w + 0.1, 0.06, h + 0.1), mat('frame', '#d9d2c4', 0.6), parent=parent); box((x, y - 0.03, z), (w, 0.04, h), glow('win' + col, col, p) if ON else mat('winoff', '#0d131d', 0.12), parent=parent)
    if bars: box((x, y - 0.055, z), (0.035, 0.03, h), mat('frame', '#d9d2c4', 0.6), parent=parent); box((x, y - 0.055, z), (w, 0.03, 0.035), mat('frame', '#d9d2c4', 0.6), parent=parent)
def door(parent, x, w, h, y, col): box((x, y, h / 2), (w + 0.12, 0.05, h + 0.06), mat('frame', '#d9d2c4', 0.6), parent=parent); box((x, y - 0.03, h / 2), (w, 0.05, h), mat('door' + col, col, 0.5), parent=parent); ball(0.035, (x + w * 0.33, y - 0.08, h * 0.45), mat('knob', '#e8c26a', 0.2), parent=parent)
def flatroof(e, w, d, z, col='#343a45', rim='#8a8478'): box((0, 0, z), (w, d, 0.08), grain('roof' + col, col, '#282d37', 7, 0.95), parent=e); [box(a, b, mat('rim' + rim, rim, 0.8), 0.02, parent=e) for a, b in (((0, -d / 2, z + 0.1), (w + 0.12, 0.12, 0.24)), ((0, d / 2, z + 0.1), (w + 0.12, 0.12, 0.24)), ((-w / 2, 0, z + 0.1), (0.12, d, 0.24)), ((w / 2, 0, z + 0.1), (0.12, d, 0.24)))]
def gable(e, w, d, z, h, m, over=0.18):
    """A pitched roof whose ridge runs left to right."""
    L = math.hypot(d / 2 + over, h * (d / 2 + over) / (d / 2)); a = math.atan2(h, d / 2)
    for s in (-1, 1): o = box((0, s * (d / 2 + over) / 2, z + h - math.sin(a) * L / 2 + 0.03), (w + over * 2, L, 0.09), m, parent=e); o.rotation_euler = (-s * a, 0, 0)

def school(e):
    r = brick('red', '#8f4334', '#7c392d', '#c2a893'); box((0, 0, 0.95), (4.3, 1.9, 1.9), r, parent=e); flatroof(e, 4.3, 1.9, 1.9); box((0, -0.2, 1.3), (1.35, 1.9, 2.6), r, parent=e); gable(e, 1.35, 1.9, 2.6, 0.01, mat('cap', '#8a8478', 0.8), 0.06)
    for x in (-1.75, -1.1, 1.1, 1.75):
        for z in (0.55, 1.35): win(e, x, z, 0.42, 0.5, -0.97)
    door(e, 0, 0.7, 0.95, -1.17, '#2f5d8a'); win(e, 0, 1.45, 0.8, 0.45, -1.17); cyl(0.3, 0.05, (0, -1.17, 2.18), mat('clockw', '#f1e8d2', 0.4), 24, e).rotation_euler = (math.pi / 2, 0, 0)
    sign('SCHOOL', (0, -0.6, 3.12), 0.48, '#ffd84a', e); b = link('bus'); b.parent = e; b.location = (2.95, -0.5, 0); b.rotation_euler = (0, 0, 1.45); y = mat('bus', '#e8a51c', 0.3, 0.6); box((0, 0, 0.62), (1.9, 0.8, 0.75), y, 0.08, parent=b); box((0, 0, 0.78), (1.7, 0.83, 0.28), mat('glass', '#10161f', 0.05, 1), parent=b)
    for x in (-0.6, 0.6): o = cyl(0.18, 0.84, (x, 0, 0.18), mat('tyre', '#0e0f12', 0.8), 16, b); o.rotation_euler = (math.pi / 2, 0, 0)
def hall(e):
    s = grain('stone', '#a49c8c', '#8d8576', 5, 0.85, 0.1); box((0, 0.1, 0.95), (3.7, 1.7, 1.9), s, parent=e); box((0, -0.85, 0.1), (3.0, 0.9, 0.2), s, parent=e); box((0, -0.8, 1.86), (3.0, 0.85, 0.24), s, 0.03, parent=e); gable(e, 3.7, 1.7, 1.9, 0.5, grain('copper', '#4d8576', '#3c6b60', 6, 0.6))
    for x in (-1.3, -0.65, 0.65, 1.3): cyl(0.13, 1.6, (x, -1.05, 0.98), mat('col', '#cfc7b6', 0.6), 18, e); win(e, x, 1.05, 0.34, 0.8, -0.77)
    door(e, 0, 0.6, 1.2, -0.78, '#5a2f24'); box((0, 0.1, 2.75), (1.05, 1.05, 1.6), s, 0.04, parent=e); cone(0.92, 0.03, 0.85, (0, 0.1, 3.97), grain('copper', '#4d8576', '#3c6b60', 6, 0.6), 4, e, (0, 0, math.pi / 4))
    o = cyl(0.42, 0.06, (0, -0.46, 2.95), glow('clock', '#fff0c4', 3.6), 32, e); o.rotation_euler = (math.pi / 2, 0, 0); k = mat('hand', '#1a1a22', 0.5); box((0, -0.52, 3.07), (0.05, 0.03, 0.26), k, parent=e); h = box((0.08, -0.52, 2.95), (0.2, 0.03, 0.05), k, parent=e); sign('TOWN HALL', (0, -0.95, 1.72), 0.33, '#ffe6b0', e)
def cinema(e):
    m = grain('deco', '#5a3d6b', '#4c335c', 4, 0.7); box((0, 0, 1.05), (3.8, 1.9, 2.1), m, parent=e); flatroof(e, 3.8, 1.9, 2.1, rim='#b08a5a'); box((0, -0.75, 1.7), (1.3, 0.55, 3.4), grain('deco2', '#7a5390', '#6b487f', 4, 0.6), 0.05, parent=e)
    for i in range(3): box((-0.4 + i * 0.4, -1.05, 2.4), (0.08, 0.05, 1.7), glow('neon#ff4fa0', '#ff4fa0', 7), parent=e)
    box((0, -1.15, 1.25), (3.0, 0.9, 0.32), mat('marq', '#1b1626', 0.4), 0.03, parent=e); box((0, -1.62, 1.25), (2.8, 0.03, 0.24), glow('marqw', '#fff1cf', 3.2), parent=e)
    for i in range(15): ball(0.05, (-1.44 + i * 0.206, -1.62, 1.06), glow('bulb', '#ffd27a', 9), parent=e)
    for x in (-1.2, -0.4, 0.4, 1.2): win(e, x, 0.5, 0.6, 0.85, -0.97, '#ff9e7a', 2.8, False)
    sign('CINEMA', (0, -0.6, 3.75), 0.5, '#ff6db0', e)
def diner(e):
    c = mat('chrome', '#c3ccd6', 0.18); c.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.9; r = mat('dred', '#c2342c', 0.25, 0.8)
    box((0, 0, 0.75), (4.3, 1.8, 1.5), c, 0.35, parent=e); box((0, 0, 0.42), (4.36, 1.86, 0.16), r, 0.05, parent=e); box((0, 0, 1.42), (4.36, 1.86, 0.14), r, 0.05, parent=e); box((0, 0, 1.6), (4.0, 1.55, 0.2), c, 0.08, parent=e)
    for x in (-1.6, -0.95, 0.95, 1.6): win(e, x, 0.92, 0.52, 0.52, -0.92, '#ffc877', 4)
    door(e, 0, 0.55, 1.15, -0.93, '#c2342c'); box((0, -0.99, 0.75), (0.36, 0.02, 0.5), glow('win#ffc877', '#ffc877', 4), parent=e); box((0, -0.96, 1.42), (4.2, 0.05, 0.05), glow('neon#46e0ff', '#46e0ff', 7), parent=e); sign('DINER', (0, -0.3, 2.35), 0.62, '#ff5a48', e)
def gas(e):
    w = mat('gasw', '#dfe5e6', 0.5); t = mat('gast', '#1f8f86', 0.35, 0.6); box((0, 0.45, 0.7), (2.5, 1.2, 1.4), w, parent=e); flatroof(e, 2.5, 1.2, 1.42);
    win(e, -0.65, 0.75, 0.8, 0.7, -0.18, '#d8f2ff', 3); door(e, 0.5, 0.5, 1.05, -0.18, '#1f8f86'); box((0, -0.5, 1.86), (4.2, 1.5, 0.22), t, 0.05, parent=e); box((0, -1.26, 1.86), (4.1, 0.03, 0.08), glow('neon#7dffe0', '#7dffe0', 6), parent=e); box((0, -0.5, 1.735), (3.6, 1.1, 0.02), glow('under', '#eafcff', 3.5), parent=e)
    for x in (-1.75, 1.75): cyl(0.07, 1.8, (x, -0.7, 0.9), w, 12, e); box((x * 0.86, -0.72, 0.42), (0.34, 0.28, 0.84), mat('pump', '#c9402f', 0.3, 0.6), 0.05, parent=e); box((x * 0.86, -0.87, 0.6), (0.24, 0.02, 0.2), glow('pumpw', '#ecfbff', 2.4), parent=e)
    sign('GAS', (0, -0.55, 2.55), 0.62, '#7dffe0', e)
def market(e):
    m = brick('tan', '#9c7a52', '#8a6b48', '#5f4d3a'); box((0, 0, 0.95), (4.1, 1.9, 1.9), m, parent=e); flatroof(e, 4.1, 1.9, 1.9)
    for x in (-1.25, 1.25): win(e, x, 0.7, 1.2, 0.8, -0.97, '#fff0b8', 3.4)
    door(e, 0, 0.6, 1.1, -0.97, '#2c6a45'); a, b = mat('awg', '#2f8a55', 0.7), mat('aww', '#ece6d6', 0.7)
    for i in range(14): o = box((-1.95 + i * 0.3, -1.28, 1.36), (0.3, 0.78, 0.05), (a, b)[i % 2], parent=e); o.rotation_euler = (math.radians(24), 0, 0)
    for x, c in ((-1.6, '#d8502f'), (-1.15, '#e0a02c'), (1.15, '#6fae3c'), (1.6, '#c23b3b')):
        box((x, -1.45, 0.16), (0.4, 0.34, 0.3), grain('crate', '#8a6236', '#73502b', 9), parent=e)
        for j in range(7): ball(0.075, (x - 0.12 + (j % 3) * 0.12, -1.53 + (j // 3) * 0.1, 0.34), mat('fr' + c, c, 0.4), parent=e)
    sign('MARKET', (0, -0.55, 2.5), 0.5, '#8dff8a', e)
def fire(e):
    m = brick('fred', '#a33a2c', '#8f3226', '#d8c3ab'); box((-0.35, 0, 1.0), (3.3, 1.9, 2.0), m, parent=e); f = link('f'); f.parent = e; f.location = (-0.35, 0, 0); flatroof(f, 3.3, 1.9, 2.0); box((1.7, 0.2, 1.6), (0.95, 1.2, 3.2), m, parent=e); box((1.7, 0.2, 3.25), (1.15, 1.4, 0.14), mat('rim#8a8478', '#8a8478', 0.8), parent=e); win(e, 1.7, 2.4, 0.42, 0.6, -0.42)
    for x in (-1.15, 0.4): box((x, -0.96, 0.75), (1.25, 0.05, 1.5), mat('frame', '#d9d2c4', 0.6), parent=e); [box((x, -0.99, 0.2 + j * 0.34), (1.12, 0.05, 0.29), mat('gdoor', '#e6e0d2', 0.5), 0.02, parent=e) for j in range(4)]; box((x, -1.02, 1.22), (0.95, 0.03, 0.2), glow('win#ffbf6a', '#ffbf6a', 3.4), parent=e)
    ball(0.13, (1.7, -0.45, 1.75), glow('siren', '#ff3a2a', 12), parent=e); sign('FIRE', (-0.75, -0.55, 2.6), 0.56, '#ff7a5a', e)
def barn(e):
    r = brick('barnr', '#93352a', '#7d2c23', '#51201a', 1, 0.24, 6, 0); box((-0.4, 0, 0.8), (3.1, 2.0, 1.6), r, parent=e); m = grain('tin', '#59616c', '#474e58', 6, 0.5)
    f = link('f'); f.parent = e; f.location = (-0.4, 0, 0); gable(f, 3.1, 2.0, 1.6, 0.95, m); w = mat('trim', '#e9e2d3', 0.6); box((-0.4, -1.02, 0.62), (1.4, 0.04, 1.24), w, parent=e); box((-0.4, -1.04, 0.62), (1.28, 0.05, 1.12), mat('bdoor', '#7c2a21', 0.8), parent=e)
    for s in (-1, 1): o = box((-0.4, -1.08, 0.62), (0.09, 0.03, 1.65), w, parent=e); o.rotation_euler = (0, s * math.radians(48), 0)
    for x in (-1.5, 0.7): win(e, x, 0.85, 0.36, 0.42, -1.02, '#ffae4f', 4)
    cyl(0.62, 2.7, (1.95, 0.2, 1.35), grain('silo', '#8b939c', '#767e88', 5, 0.5), 28, e); ball(0.62, (1.95, 0.2, 2.7), m, (1, 1, 0.6), e); hay = grain('hay', '#c79a45', '#a67d34', 14, 1, 0.5)
    for x, y in ((1.35, -1.0), (1.8, -1.05), (1.58, -1.02)): o = cyl(0.23, 0.42, (x, y, 0.23 if x != 1.58 else 0.62), hay, 18, e); o.rotation_euler = (math.pi / 2, 0, 0.2)
    sign('BARN', (-0.4, -0.75, 2.75), 0.5, '#ffb347', e)
def park(e):
    w, b = mat('trim', '#e9e2d3', 0.6), grain('deck', '#7a5a3c', '#694c32', 7); cyl(1.75, 0.32, (0, 0, 0.16), b, 8, e); cyl(1.8, 0.06, (0, 0, 0.33), w, 8, e)
    for i in range(8):
        a = (i + 0.5) * math.pi / 4; cyl(0.07, 1.5, (1.55 * math.cos(a), 1.55 * math.sin(a), 1.1), w, 10, e)
        if i not in (5, 6): q = (i + 1) * math.pi / 4; o = box((1.45 * math.cos(q), 1.45 * math.sin(q), 0.68), (1.15, 0.05, 0.07), w, rot=q + math.pi / 2, parent=e)
        for j in range(5): t = j / 5; c = (i + 1.5) * math.pi / 4; ball(0.055, ((1.75 * math.cos(a)) * (1 - t) + 1.75 * math.cos(c) * t, (1.75 * math.sin(a)) * (1 - t) + 1.75 * math.sin(c) * t, 1.78 - 0.5 * t * (1 - t)), glow('bulb', '#ffd27a', 9), parent=e)
    cone(2.0, 0.12, 0.95, (0, 0, 2.33), grain('copper', '#4d8576', '#3c6b60', 6, 0.6), 8, e, (0, 0, math.pi / 8)); ball(0.14, (0, 0, 2.9), mat('knob', '#e8c26a', 0.2), parent=e)
    sign('BANDSTAND', (0, -0.3, 2.72), 0.34, '#ffd27a', e)
    if ON: o = link('g', bpy.data.lights.new('g', 'POINT')); o.data.energy = 90; o.data.color = (1, 0.72, 0.4); o.parent = e; o.location = (0, 0, 1.6); o.data.shadow_soft_size = 0.3
def bowl(e):
    m = grain('teal', '#2c5f74', '#254f62', 4, 0.7); box((0, 0, 0.9), (4.2, 1.9, 1.8), m, parent=e); flatroof(e, 4.2, 1.9, 1.8, rim='#c99a4a'); box((0, -0.97, 1.55), (4.2, 0.05, 0.07), glow('neon#ffcf4a', '#ffcf4a', 7), parent=e); box((0, -0.97, 1.4), (4.2, 0.05, 0.07), glow('neon#ff5a48', '#ff5a48', 7), parent=e)
    for x in (-1.35, 1.35): win(e, x, 0.68, 1.1, 0.7, -0.97, '#ffb0e0', 2.8)
    door(e, 0, 0.8, 1.1, -0.97, '#7a2d5e'); w = mat('pin', '#f3efe6', 0.2, 1); q = (1.55, 0.1)
    for r, z, s in ((0.36, 2.25, 1.35), (0.2, 2.85, 1.1), (0.23, 3.2, 1.0)): ball(r, (*q, z), w, (1, 1, s), e)
    for z in (2.76, 2.88): torus(0.19, 0.035, z, [mat('pinr', '#d63a2e', 0.3)], 8, e, 32, loc=q)
    sign('BOWL', (-0.45, -0.55, 2.45), 0.62, '#ffcf4a', e)
BUILD = dict(school=school, hall=hall, cinema=cinema, diner=diner, gas=gas, market=market, fire=fire, barn=barn, park=park, bowl=bowl)
POOL = dict(school='#ffd9a0', hall='#ffe6bf', cinema='#ff9ac8', diner='#ffb08a', gas='#b8fff0', market='#e6ffc8', fire='#ffb39a', barn='#ffc27a', park='#ffd28c', bowl='#ffc6ea')
def boards(e):
    """Planks over the front and a sawhorse: nobody gets in tonight."""
    m = grain('plank', '#9a7448', '#7d5c38', 10, 0.9); rnd = random.Random(4)
    for x in (-1.3, 0, 1.3):
        for r, z in ((24, 0.8), (-22, 0.82), (3, 0.45)): o = box((x + (rnd.random() - .5) * .1, -1.2 - rnd.random() * .05, z), (1.35, 0.05, 0.17), m, parent=e); o.rotation_euler = (0, math.radians(r + rnd.random() * 6), 0)
def sawhorse(x, y, on=True):
    e = link('s'); e.location = (x, y, 0); a, b = mat('sw', '#e8e2d4', 0.6), mat('so', '#d9622b', 0.6)
    for z in (0.42, 0.78):
        for i in range(8): box((-0.98 + i * 0.28, 0, z), (0.28, 0.07, 0.2), (a, b)[i % 2], parent=e)
    for sx in (-0.8, 0.8):
        for s in (-1, 1): o = box((sx, s * 0.14, 0.45), (0.07, 0.07, 0.98), mat('leg', '#5b4a38', 0.9), parent=e); o.rotation_euler = (s * 0.3, 0, 0)
        ball(0.09, (sx, 0, 0.98), glow('amber', '#ffa52a', 9), parent=e)

def town(kind):
    global ON
    ON = {'night': 1.0, 'dark': 0.0, 'dawn': 0.25}[kind]; camera(); sky(kind); rnd = random.Random(21)
    box((0, 0, -0.5), (140, 140, 1), grain('grass', '#35552f', '#476a38', 1.6, 0.95, 0.4))
    road, walk, dash = grain('asphalt', '#2a2d33', '#363a41', 3, 0.42, 0.06), grain('walk', '#6d6b66', '#5d5b57', 5, 0.85), mat('dash', '#d8c27a', 0.7)
    lines = [[world(*along(a, b, i / 40)) for i in range(41)] for a, b in STREETS]
    for i, l in enumerate(lines): ribbon(l, 2.3, 0.012 + i * 0.0004, walk); ribbon(l, 1.75, 0.03 + i * 0.0004, road)
    for l in lines:
        for j in range(6, 35, 4): ribbon(l[j:j + 3], 0.09, 0.05, dash)
    spots = [world(p['x'], p['y']) for p in PLACES]
    for (x, y), p in zip(spots, PLACES):
        cyl(2.35, 0.05, (x, y, 0.035), walk, 56); cyl(2.12, 0.05, (x, y, 0.05), grain('plaza', '#4b4c50', '#5a5a5c', 2.4, 0.5, 0.05), 56); e = link(p['id']); e.location = (x, y + 2.55, 0); e.scale = (0.98,) * 3; BUILD[p['id']](e)
        if kind == 'dark': boards(e); ON = 1; sawhorse(x, y - 0.5); ON = 0
        elif kind == 'night': pool_of_light(x, y, POOL[p['id']], 620)
        for s in (-1, 1): lampost(x + s * 2.35, y + 0.9, lit=kind == 'night', power=60)
    near = lambda x, y, d: any(math.hypot(x - q[0], y - q[1]) < d for l in lines for q in l[::2])
    def clear(x, y, d=1.6): return not near(x, y, d) and all(not (abs(x - q[0]) < 3.2 and -2.6 < y - q[1] < 4.6) for q in spots)
    leaf = [grain('leaf1', '#28502f', '#1f4227', 5, 0.9), grain('leaf2', '#3a5a2c', '#2d4a24', 5, 0.9), grain('leaf3', '#6a4a24', '#7d5a26', 5, 0.9)]
    done = []
    for x, y in ((-17.6, 13.2), (-3.2 - 3, 18.4), (6.2, 18.4), (17.5, 13), (-18, -9.5), (18, -9.5), (-18.2, 18), (18.4, 18.2), (-12, 18.6), (12, 18.8), (0, 19.5)):
        if clear(x, y, 2): house(x, y, rnd, kind == 'night'); done.append((x, y))
    for i in range(1500):
        x, y = (rnd.random() - 0.5) * 46, (rnd.random() - 0.5) * 44
        if not clear(x, y, 1.55) or any(math.hypot(x - a, y - b) < 1.35 for a, b in done): continue
        h = 1.5 + rnd.random() * 1.3
        if near(x, y + h * 0.85, 1.7) or any(math.hypot(x - q[0], y + h * 0.85 - q[1]) < 3.1 for q in spots): continue     # its crown must not hide a street above it
        tree(x, y, h, rnd, leaf); done.append((x, y))
        if len(done) > 95: break
    for x, y, r, c in ((spots[4][0] + 4.7, spots[4][1] + 0.35, 0.0, '#2c5f9e'), (spots[3][0] + 4.3, spots[3][1] - 0.4, 3.14, '#b8892c'), (spots[1][0] - 4.6, spots[1][1] + 0.4, 0.05, '#8d2f3a'), (spots[8][0] + 4.8, spots[8][1] + 0.35, 0.0, '#4d6b5a')): car(x, y, r, c, kind == 'night')
    for l in lines[::2]: x, y = l[20]; lampost(x + 1.25, y + 0.9, lit=kind == 'night', power=45)

# ---- the neighbors ----
def flat(width, z):
    c = link('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = width; t = math.radians(TILT); c.location = (0, -30 * math.cos(t), z + 30 * math.sin(t)); c.rotation_euler = (math.radians(90) - t, 0, 0); bpy.context.scene.camera = c
def lamp():
    """Warm light from the houses in front, a cool rim from the moon behind."""
    w = bpy.context.scene.world.node_tree.nodes['Background']; w.inputs['Color'].default_value = srgb('#6f86c8'); w.inputs['Strength'].default_value = 0.5
    for e, c, r in ((2.6, (1, 0.86, 0.68), (52, 0, 24)), (2.4, (0.5, 0.68, 1), (62, 0, 205))): s = link('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy, s.data.color, s.data.angle = e, c, 0.15; s.rotation_euler = [math.radians(q) for q in r]
def person(pose, mask=False, color='#efefef', at=(0, 0, 0), k=1.0, flip=1):
    """Somebody in a bathrobe and fluffy slippers, seen from the front right. Returns where the head's middle goes."""
    z = pose[0] == 'z'; p = pose[1:] if z else pose
    def M(name, col, tint=False, rough=0.8, noise=None):
        if not mask: return grain(name + col, col, noise or col, 9, rough, 0.25)
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission' if tint else 'ShaderNodeHoldout'); nt.links.new(e.outputs[0], o.inputs[0]); return m
    robe = M('robe', color, True, 0.9); skin = M('skin', GREEN if z else SKIN, noise='#6c994b' if z else None); pj, fluff, belt = M('pj', '#59657d' if z else '#dfe6f2'), M('fluff', '#8f8a78' if z else '#f4d6de'), M('belt', '#4a4438' if z else '#fbf4e4')
    root = link('root'); root.location = at; root.scale = (k * flip, k, k); step = {'walka': 1, 'walkb': -1}.get(p, 0); bob = 0.05 if step else 0.08 if p == 'cheer' else 0
    tor = link('tor'); tor.parent = root; tor.location = (0, 0, bob); tor.rotation_euler = (0, math.radians((9 if step else 0) + (5 if z else 0)), math.radians(28))
    for s in (-1, 1):
        f = s * step * 0.26; cyl(0.1, 0.5, (f, -s * 0.15, 0.3), pj, 14, root); ball(0.17, (f + 0.05, -s * 0.15, 0.1), fluff, (1.45, 0.95, 0.72), root)
        ball(0.055, (f + 0.24, -s * 0.15, 0.2), fluff, parent=root)
    o = cone(0.47, 0.27, 0.85, (0, 0, 0.78), robe, 40, tor, soft=True); o.modifiers.new('b', 'BEVEL').width = 0.05; ball(0.3, (0, 0, 1.18), robe, (1.05, 0.85, 0.62), tor)
    torus(0.375, 0.055, 0.82, [belt], 8, tor, 48); box((0.38, -0.08, 0.66), (0.05, 0.08, 0.32), belt, 0.02, parent=tor); box((0.38, 0.05, 0.69), (0.05, 0.08, 0.26), belt, 0.02, parent=tor)
    for s in (-1, 1): o = box((0.27, s * 0.09, 1.12), (0.08, 0.1, 0.46), belt, 0.03, parent=tor); o.rotation_euler = (s * 0.42, -0.3, 0)     # the collar
    if z:   # torn hem
        for i in range(7): a = i * 0.9; o = box((0.44 * math.cos(a), 0.44 * math.sin(a), 0.34), (0.05, 0.16, 0.2), robe, rot=a, parent=tor); o.rotation_euler[0] = 0.2 * (-1) ** i
    for s in (-1, 1):
        # arms as (up from straight down toward the front, out to the side), in degrees
        f, out = (92 + s * 9 + step * s * 6, 6) if z and p != 'cheer' else (158, 22) if p == 'cheer' else (s * step * 42 + 8, 14)
        a = link('arm'); a.parent = tor; a.location = (0, -s * 0.3, 1.24); a.rotation_euler = (math.radians(-s * out), -math.radians(f), 0)
        cone(0.17, 0.115, 0.46, (0, 0, -0.25), robe, 20, a, soft=True); ball(0.13, (0, 0, 0), robe, parent=a); torus(0.15, 0.035, -0.47, [belt], 8, a, 32); cyl(0.065, 0.14, (0, 0, -0.53), skin, 12, a); ball(0.105, (0, 0, -0.64), skin, (1, 0.8, 1.1), a)
        for j in range(3): o = cyl(0.03, 0.13, (0.0 + (j - 1) * 0.055, 0, -0.76), skin, 8, a)
    cyl(0.1, 0.2, (0, 0, 1.4), skin, 14, tor); hd = link('hd'); hd.parent = tor; hd.location = (0.05 + (0.1 if z else 0), 0, 1.72); bpy.context.view_layer.update(); return hd
def bodies(out, samples):
    heads = {}; t = math.radians(TILT)
    for n in POSES:
        for mk in (False, True):
            P.reset(FR, FR); flat(FW, MID); lamp(); p = person(n, mk).matrix_world.translation; heads[n] = [round(FR * (0.5 + p.x / FW), 1), round(FR * (0.5 - (p.y * math.sin(t) + (p.z - MID) * math.cos(t)) / FW), 1)]
            P.render(os.path.join(out, f'{n}{"-m" if mk else ""}.png'), 4 if mk else samples)
    json.dump(heads, open(os.path.join(out, 'heads.json'), 'w'))
def hat(n, at=(0, 0, 0), k=1.0):
    e = link('hat'); e.location = at; e.scale = (k,) * 3
    if n == 'cap':
        m, w = grain('ncap', '#4d6fae', '#3f5f9a', 8, 0.95, 0.3), grain('nfur', '#f1ece0', '#ddd6c6', 14, 1, 0.6); torus(0.62, 0.15, 0, [w], 8, e, 48, 1)
        pts = [(0, 0, 0.3, 0.55), (0.03, 0, 0.45, 0.48), (0.12, 0, 0.66, 0.38), (0.32, 0, 0.82, 0.27), (0.56, 0, 0.8, 0.19), (0.76, 0, 0.62, 0.13), (0.86, 0, 0.4, 0.09)]
        for a, b in zip(pts, pts[1:]):
            for j in range(5): t = j / 5; ball(a[3] + (b[3] - a[3]) * t, tuple(a[i] + (b[i] - a[i]) * t for i in range(3)), m, parent=e)
        ball(0.17, (0.88, 0, 0.24), w, parent=e)
    elif n == 'curlers':
        for i, (x, y, z, r) in enumerate(((-0.45, 0, 0.12, 0.7), (0, 0, 0.3, 0), (0.45, 0, 0.12, -0.7), (-0.24, -0.3, 0.12, 0.3), (0.24, -0.3, 0.12, -0.3))):
            c = grain('curl%d' % (i % 2), ('#ff8fb8', '#8fd0e8')[i % 2], ('#e87aa4', '#7abfd8')[i % 2], 20, 0.6, 0.6); o = cyl(0.17, 0.5, (x, y, z), c, 20, e); o.rotation_euler = (math.pi / 2 * 0.9, 0, math.pi / 2 + r * 0.3)
            for s in (-1, 1): torus(0.17, 0.035, s * 0.25, [mat('cr', '#f6f1e6', 0.5)], 8, o, 24)
    else:
        m = mat('shcap', '#7fd6c8', 0.25, 0.8); ball(0.66, (0, 0, 0.12), m, (1, 0.9, 0.72), e)
        for i in range(22): a = i / 22 * 6.283; ball(0.115, (0.66 * math.cos(a), 0.6 * math.sin(a), 0.0), m, parent=e)
        for x, z in ((-0.3, 0.3), (0.12, 0.44), (0.38, 0.2), (-0.05, 0.16)): ball(0.07, (x, -0.53 + z * 0.3, z), mat('dot', '#fff6e0', 0.4), parent=e)
def crate(at=(0, 0, 0), k=1.0):
    e = link('crate'); e.location = at; e.scale = (k,) * 3; e.rotation_euler = (0, 0, 0.35); w, d = grain('wood', '#a87a45', '#8a6236', 8, 0.85, 0.3), grain('woodd', '#6f4d2a', '#5b3f22', 8, 0.9)
    box((0, 0, 0.35), (1.4, 0.95, 0.66), d, parent=e)
    for z in (0.12, 0.36, 0.6): box((0, -0.49, z), (1.46, 0.06, 0.2), w, 0.02, parent=e); box((-0.72, 0, z), (0.06, 1.0, 0.2), w, 0.02, parent=e)
    r = mat('can', '#c8342c', 0.3, 0.7); s = mat('tin2', '#d5dbe0', 0.2); cyl(0.17, 0.5, (-0.42, -0.12, 0.85), r, 24, e); cyl(0.172, 0.12, (-0.42, -0.12, 0.88), mat('lab', '#f4ead2', 0.6), 24, e); cyl(0.17, 0.03, (-0.42, -0.12, 1.11), s, 24, e); cyl(0.17, 0.42, (-0.05, 0.1, 0.8), mat('can2', '#2f7a4c', 0.3, 0.7), 24, e)
    t = cyl(0.12, 0.62, (0.36, -0.08, 0.9), mat('torch', '#e8a51c', 0.35, 0.6), 24, e); t.rotation_euler = (0, 0.35, 0); u = cyl(0.19, 0.18, (0.49, -0.08, 1.25), mat('torch2', '#23262d', 0.4), 24, e); u.rotation_euler = (0, 0.35, 0); g = glow('beam', '#fff3c4', 6); v = cyl(0.165, 0.03, (0.525, -0.08, 1.345), g, 24, e); v.rotation_euler = (0, 0.35, 0)
def puff():
    rnd = random.Random(5); a, b = grain('pf', '#a8d65c', '#8fc04a', 3, 1), grain('pf2', '#6e9c3c', '#5c8632', 3, 1)
    for i in range(60): t, q = rnd.random() * 6.283, rnd.random() ** 0.6 * 1.5; ball((0.6 - q * 0.22) * (0.6 + rnd.random() * 0.6), (q * math.cos(t), rnd.random() * 0.5, q * math.sin(t)), a if i % 3 else b)
    for i in range(18): t, q = i * 0.35, 1.7 + rnd.random() * 0.25; ball(0.05 + rnd.random() * 0.07, (q * math.cos(t), 0, q * math.sin(t)), a)

def box_scene():
    """The diner at night, and a neighbor in curlers who has just noticed who is behind them."""
    global ON, SIGNS
    ON, SIGNS = 1, False; sky('night'); c = link('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = 11.6; t = math.radians(15); c.location = (0, -30 * math.cos(t), 3.9 + 30 * math.sin(t)); c.rotation_euler = (math.radians(90) - t, 0, 0); bpy.context.scene.camera = c
    box((0, 0, -0.5), (80, 80, 1), grain('asphalt', '#23262c', '#30343b', 3, 0.35, 0.06)); rnd = random.Random(2)
    e = link('d'); e.location = (0, 3.4, 0); e.scale = (2.3,) * 3; diner(e); leaf = [grain('leaf1', '#28502f', '#1f4227', 5, 0.9)]
    for x in (-8, -6.4, 6.4, 8): tree(x, 7 + rnd.random(), 4.5 + rnd.random(), rnd, leaf)
    from mathutils import Vector as V
    def head(hd, col, k, z=False):
        p = hd.matrix_world.translation + V((0, -0.05 * k, 0.05 * k)); ball(0.42 * k, p, grain('h' + col, col, col, 6, 0.45)); eye, pup = mat('eye', '#fdfbef', 0.15), mat('pup', '#15131f', 0.2)
        for s in (-1, 1): ball((0.13 if s > 0 or not z else 0.17) * k, p + V((s * 0.17 * k + .05 * k, -0.33 * k, 0.1 * k)), eye); ball(0.055 * k, p + V((s * 0.17 * k + (.05 if z else -.02) * k, -0.45 * k, (0.12 if not z else 0.06 + s * .04) * k)), pup)
        o = ball(0.13 * k, p + V((0.04 * k, -0.38 * k, -0.17 * k)), pup, (1.3 if z else 0.9, 0.4, 0.6 if z else 1.1)); return p
    k = 2.05; head(person('zwalka', color='#7a5fb0', at=(-2.7, -1.4, 0), k=k), '#86b85c', k, True); p = head(person('walkb', color='#e8654a', at=(1.9, -1.7, 0), k=k), '#f2b36b', k); hat('curlers', tuple(p + V((0, 0, 0.42 * k))), 0.62 * k)
    q = head(person('zidle', color='#3f8f86', at=(4.7, 0.7, 0), k=k * 0.8, flip=-1), '#8fc060', k * 0.8, True); hat('cap', tuple(q + V((0, 0, 0.36 * k * 0.8))), 0.6 * k * 0.8)
    for x, y, col, pw in ((0, -4.5, '#ffd9b0', 900), (-5.5, 0, '#7dffe0', 260), (5.5, -1, '#ff7ab0', 320)): o = link('a', bpy.data.lights.new('a', 'AREA')); o.data.energy, o.data.size, o.data.color = pw, 3, srgb(col)[:3]; o.location = (x, y - 2, 6); o.rotation_euler = (math.radians(35), 0, 0)
    P.title('GROAN', 2.45, (0, 3.6), '#c6f06a', '#1a2433'); P.title('TOWN', 2.45, (0, 1.6), '#ffe9b8', '#1a2433')
    for m in bpy.data.materials:   # the title carries its own light: it is night
        if m.name in ('GROAN#c6f06a', 'TOWN#ffe9b8'): q = m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = q.inputs['Base Color'].default_value; q.inputs['Emission Strength'].default_value = 0.4

if __name__ == '__main__': main()
