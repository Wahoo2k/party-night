# Lob Squad art (21 Dec): Blender stills the game draws and moves itself. No video, so the onn draws them for free.
# Forts and players share one scale: 1 world unit is a fort's hit radius (fortR in js/games/lob-sim.js), and the
# ground under them is z = 0, at GROUND of the way down the picture.
#   day, dusk    the two backdrops: mountains, pines and a cabin (sky painted in behind them)
#   fort0..3     a snow fort, whole to nearly flat; fortice is the block of ice over a frozen one
#   body         the player in a puffy coat, every pose (POSES), no head: the player's own character is drawn on top
#   splat, bounce, ice   the three snowballs;  burst: the puff when one lands
#   box          the picture for the game's box
# Run: python3 tools/clips/snow.py --what all --out /tmp/snow  (pip install bpy), then --webp /tmp/snow art/lob
import argparse, json, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pool as P
from pool import srgb, link, mat, own, cyl, ball, box, torus, smooth

TILT = 12                        # the camera looks down on the forts by this many degrees
FR, FW = 256, 3.2                # a fort's or player's frame: px, and world units across it
MID = 1.05                       # the height at the middle of the frame
GROUND = 0.5 + MID * math.cos(math.radians(TILT)) / FW
POSES = ['idle', 'wind', 'throw', 'hit', 'cheer']
SKY = {'day': ('#4aa8ee', '#dff3ff'), 'dusk': ('#1d2360', '#f08c7a')}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/snow'); ap.add_argument('--samples', type=int, default=40); ap.add_argument('--webp', nargs=2)
    a = ap.parse_args()
    if a.webp: return webp(*a.webp)
    global bpy; import bpy
    P.bpy = bpy; os.makedirs(a.out, exist_ok=True)
    forts = ['fort0', 'fort1', 'fort2', 'fort3', 'fortice']; balls = ['splat', 'bounce', 'ice', 'burst']
    for n in (['day', 'dusk', *forts, 'body', *balls, 'box'] if a.what == 'all' else a.what.split(',')):
        if n == 'body': bodies(a.out, a.samples); continue
        P.reset(*{'day': (1600, 980), 'dusk': (1600, 980), 'box': (1200, 1200)}.get(n, (FR, FR) if n in forts else (160, 160) if n != 'burst' else (320, 320)))
        if n in SKY: backdrop(n)
        elif n in forts: camera(FW, MID); light(); (iceblock if n == 'fortice' else lambda: fort(int(n[4])))()
        elif n in balls: camera(2.3 if n != 'burst' else 4.4, 0); light(); shot(n)
        else: box_scene()
        P.render(os.path.join(a.out, n + '.png'), a.samples)

def webp(src, dst):
    from PIL import Image, ImageDraw, ImageFilter
    os.makedirs(dst, exist_ok=True)
    def grad(size, top, low):
        t, l = ([int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (top, low)); g = Image.new('RGB', (1, 100))
        for y in range(100): q = min(1, y / 62); g.putpixel((0, y), tuple(round(t[i] + (l[i] - t[i]) * q) for i in range(3)))
        return g.resize(size, Image.BICUBIC)
    for n in ('day', 'dusk', 'box'):
        p = os.path.join(src, n + '.png')
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGBA'); k = 'day' if n == 'box' else n; sky = grad(im.size, *SKY[k])
        glow = Image.new('RGBA', im.size); d = ImageDraw.Draw(glow); X, Y, r = im.width * 0.8, im.height * 0.15, im.width * 0.03
        for i in range(12, 0, -1): d.ellipse([X - r - i * 9, Y - r - i * 9, X + r + i * 9, Y + r + i * 9], fill=(255, 250, 225, 10 + (12 - i) * 6))
        d.ellipse([X - r, Y - r, X + r, Y + r], fill=(255, 253, 240, 255)); glow = glow.filter(ImageFilter.GaussianBlur(3))
        if n == 'dusk':
            rnd = random.Random(4); d = ImageDraw.Draw(sky)
            for _ in range(90): x, y, q = rnd.random() * im.width, rnd.random() ** 1.5 * im.height * 0.34, rnd.random() * 1.6 + 0.6; d.ellipse([x - q, y - q, x + q, y + q], fill='#e9e6ff')
        out = sky.convert('RGBA')
        if n != 'box': out.alpha_composite(glow)
        out.alpha_composite(im); out = out.convert('RGB')
        if n == 'box': out.save(os.path.join(dst, '../box/lob.jpg'), quality=88)
        else: out.save(os.path.join(dst, n + '.webp'), 'WEBP', quality=84, method=6)
    def strip(names, out):
        ims = [os.path.join(src, n + '.png') for n in names]
        if not all(map(os.path.exists, ims)): return
        ims = [Image.open(p).convert('RGBA') for p in ims]; s = Image.new('RGBA', (sum(i.width for i in ims), ims[0].height)); x = 0
        for i in ims: s.paste(i, (x, 0)); x += i.width
        s.save(os.path.join(dst, out + '.webp'), 'WEBP', quality=88, method=6)
    strip(['fort0', 'fort1', 'fort2', 'fort3', 'fortice'], 'forts'); strip(['splat', 'bounce', 'ice'], 'balls'); strip(['burst'], 'burst')
    strip(POSES, 'body'); strip([p + '-m' for p in POSES], 'tint')
    h = os.path.join(src, 'heads.json')
    if os.path.exists(h): json.dump({'frame': FR, 'unit': FR / FW, 'ground': round(FR * GROUND, 1), 'poses': POSES, 'head': [json.load(open(h))[p] for p in POSES]}, open(os.path.join(dst, 'body.json'), 'w'), separators=(',', ':'))

def camera(width, z, x=0.0, tilt=TILT):
    c = link('cam', bpy.data.cameras.new('cam')); c.data.type = 'ORTHO'; c.data.ortho_scale = width; t = math.radians(tilt)
    c.location = (x, -30 * math.cos(t), z + 30 * math.sin(t)); c.rotation_euler = (math.radians(90) - t, 0, 0); bpy.context.scene.camera = c
def light(power=2.1):
    s = link('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = power; s.data.angle = 0.12; s.data.color = (1, 0.96, 0.88); s.rotation_euler = (math.radians(48), math.radians(24), 0)

# ---- forts and snowballs ----
GONE = [set(), {(2, 1), (2, 4), (2, 0)}, {(2, i) for i in range(6)} | {(1, 1), (1, 4)}, {(r, i) for r in (1, 2) for i in range(6)} | {(0, 2)}]
def fort(state, at=(0, 0, 0), k=1.0):
    e = link('fort'); e.location = at; e.scale = (k,) * 3; rnd = random.Random(7)
    a, b, c = mat('sn1', '#f6fbff', 0.6), mat('sn2', '#dcecfa', 0.6), mat('sn3', '#c6def3', 0.6)
    for r in range(3):
        n = 6 if r % 2 == 0 else 5
        for i in range(n):
            if (r, i) in GONE[state]: continue
            t = math.radians(-160 + 140 * (i + 0.5) / n); R = 1.02
            o = box((R * math.cos(t), 0.1 + 0.62 * R * math.sin(t), 0.14 + r * 0.25), (0.52 if n == 5 else 0.44, 0.3, 0.245), [a, b, a, c][(i * 3 + r) % 4], 0.07, t + math.pi / 2, e)
            o.rotation_euler[0] += (rnd.random() - 0.5) * 0.08
    for i in range(7 + state * 5):   # a drift along the bottom, and what has been knocked off
        t = math.radians(-172 + 164 * rnd.random()); q = 1.1 + rnd.random() * 0.22 + state * 0.03
        ball(0.09 + rnd.random() * 0.1, (q * math.cos(t), 0.1 + q * 0.66 * math.sin(t), 0.04), a, (1.3, 1, 0.75), e)
def iceblock():
    m = mat('ice', '#8fdcff', 0.08, 1); n = m.node_tree.nodes['Principled BSDF']; n.inputs['Alpha'].default_value = 0.42; n.inputs['Emission Color'].default_value = srgb('#6fd0ff'); n.inputs['Emission Strength'].default_value = 0.25
    solid = mat('ice2', '#d3f4ff', 0.1, 1); rnd = random.Random(2)
    box((0, 0, 0.95), (1.75, 1.3, 1.95), m, 0.16)
    for i in range(9): o = cyl(0.13, 0.5 + rnd.random() * 0.35, (-1.0 + i * 0.25, -0.75, 0.15), solid, 6, r2=0.0); o.rotation_euler = (0.25, (i - 4) * 0.14, 0)
    for i in range(7): o = cyl(0.07, 0.3 + rnd.random() * 0.25, (-0.75 + i * 0.25, -0.62, 1.78), solid, 6, r2=0.0); o.rotation_euler = (math.pi, 0, 0)
def shot(n, at=(0, 0, 0), k=1.0):
    e = link('b'); e.location = at; e.scale = (k,) * 3; rnd = random.Random(3); sn = mat('b1', '#ffffff', 0.7); sh = mat('b2', '#d9ebfa', 0.7)
    if n == 'splat':
        ball(0.8, (0, 0, 0), sn, parent=e)
        for i in range(34):
            t, z = rnd.random() * 6.283, rnd.random() * 2 - 1; q = math.sqrt(1 - z * z); ball(0.16 + rnd.random() * 0.16, (0.78 * q * math.cos(t), 0.78 * q * math.sin(t), 0.78 * z), sn if i % 3 else sh, parent=e)
    elif n == 'bounce':
        ball(0.92, (0, 0, 0), mat('bb', '#ff9b3d', 0.3, 0.6), parent=e)
        for rot in ((0, 0, 0), (1.2, 0.5, 0)): bpy.ops.mesh.primitive_torus_add(major_radius=0.9, minor_radius=0.1, rotation=rot); own(smooth(), sn, e)
    elif n == 'ice':
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.92); m = mat('bi', '#5cc8ff', 0.06, 1); q = m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = srgb('#2aa8f5'); q.inputs['Emission Strength'].default_value = 0.35; own(bpy.context.object, m, e)
        for i in range(8): o = cyl(0.16, 0.5, (0.95 * math.cos(i * 0.785), 0, 0.95 * math.sin(i * 0.785)), m, 5, e, 0.0); o.rotation_euler = (0, math.pi / 2 - i * 0.785, 0)
    else:
        for i in range(70):
            t, q = rnd.random() * 6.283, rnd.random() ** 0.7 * 1.75; ball((0.62 - q * 0.24) * (0.6 + rnd.random() * 0.7), (q * math.cos(t), rnd.random() * 0.6, q * math.sin(t)), sn if i % 3 else sh, parent=e)
        for i in range(26): t, q = i * 0.2417, 1.75 + rnd.random() * 0.35; ball(0.04 + rnd.random() * 0.06, (q * math.cos(t), 0, q * math.sin(t)), sn, parent=e)

# ---- the player ----
def person(pose, mask=False, color='#f4f4f4', at=(0, 0, 0), k=1.0, flip=1):
    """Somebody in a puffy coat and mittens. Returns where the head's middle goes. mask: only the coloured parts, white."""
    def M(name, col, tint=False, coat=0.15):
        if not mask: return mat(name + color, color if tint else col, 0.5, coat)
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial')
        e = nt.nodes.new('ShaderNodeEmission' if tint else 'ShaderNodeHoldout'); nt.links.new(e.outputs[0], out.inputs[0]); return m
    coat, trim, mitt = M('coat', '', True), M('trim', '#ffffff'), M('mitt', '#2a2f4a')
    root = link('root'); root.location = at; root.scale = (k * flip, k, k)
    # Arms: (left, right) as degrees up from straight down, swung out to the side; the right hand throws.
    lean, bob, arms = {'idle': (0, 0, (28, 28)), 'wind': (-14, -0.04, (75, 128)), 'throw': (17, 0.03, (40, 112)), 'hit': (0, -0.2, (138, 138)), 'cheer': (0, 0.08, (158, 158))}[pose]
    tor = link('tor'); tor.parent = root; tor.location = (0, 0.25, 0.12 + bob); tor.rotation_euler = (0, math.radians(lean), 0)
    for i, (r, z) in enumerate(((0.36, 0.14), (0.37, 0.34), (0.33, 0.53))): ball(r, (0, 0, z), coat, (1, 0.85, 0.5), tor)
    torus(0.24, 0.1, 0.7, [trim], 8, tor, 48)
    for s, up in ((-1, arms[0]), (1, arms[1])):
        side = s
        if pose == 'wind' and s == 1: side = -1       # the throwing arm goes back behind the head
        p = link('p'); p.parent = tor; p.location = (0.27 * s, -0.04 if not (pose == 'wind' and s == 1) else 0.1, 0.55); p.rotation_euler = (0, -math.radians(up) * side, 0)
        for j in range(3): ball(0.125, (0, 0, -0.1 - j * 0.14), coat, parent=p)
        ball(0.115, (0, 0, -0.49), trim, (1, 1, 0.5), p); ball(0.13, (0, 0, -0.6), mitt, parent=p)
    hd = link('hd'); hd.parent = tor; hd.location = (0, -0.05, 1.2); bpy.context.view_layer.update(); return hd
def bodies(out, samples):
    heads = {}; t = math.radians(TILT)
    for n in POSES:
        for mk in (False, True):
            P.reset(FR, FR); camera(FW, MID); light(); p = person(n, mk).matrix_world.translation
            heads[n] = [round(FR * (0.5 + p.x / FW), 1), round(FR * (0.5 - (p.y * math.sin(t) + (p.z - MID) * math.cos(t)) / FW), 1)]
            P.render(os.path.join(out, f'{n}{"-m" if mk else ""}.png'), 4 if mk else samples)
    json.dump(heads, open(os.path.join(out, 'heads.json'), 'w'))

# ---- the mountain ----
def ridge(y, depth, base, high, seed, snow, rock, step=0.35, wide=46):
    """One range of mountains across the picture: snow where it is flat, rock where it is steep."""
    import bmesh
    from mathutils import noise, Vector as V
    me = bpy.data.meshes.new('r'); bm = bmesh.new(); nx, ny = int(wide * 2 / step), int(depth / step); g = []
    for j in range(ny + 1):
        row = []
        for i in range(nx + 1):
            X, Y = -wide + i * step, y + j * step; f = math.sin(math.pi * min(1, (j / ny) * 0.75))
            q = noise.ridged_multi_fractal(V((X * 0.075 + seed, Y * 0.075, seed * 1.7)), 1.0, 2.1, 5, 1.0, 2.0)
            row.append(bm.verts.new((X, Y, base + high * f * (0.25 + 0.42 * q))))
        g.append(row)
    for j in range(ny):
        for i in range(nx): f = bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i])); f.smooth = True
    bm.to_mesh(me); link('r', me); m = snow.copy(); me.materials.append(m); n, l = m.node_tree.nodes, m.node_tree.links
    ge, sx, rp = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB'); l.new(ge.outputs['Normal'], sx.inputs[0]); l.new(sx.outputs['Z'], rp.inputs[0])
    for e, at, q in zip(rp.color_ramp.elements, (0.46, 0.58), (rock, snow)): e.position = at; e.color = q.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value
    l.new(rp.outputs[0], n['Principled BSDF'].inputs['Base Color'])
def pine(x, y, z, h, green, snow):
    cyl(0.07 * h, 0.3 * h, (x, y, z + 0.1 * h), mat('trunk', '#5a3b2a', 0.9), 8)
    for i in range(4):
        r, q = (0.36 - i * 0.075) * h, z + (0.3 + i * 0.2) * h; bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=r, radius2=0.02, depth=0.34 * h, location=(x, y, q)); own(bpy.context.object, green)
        bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=r * 0.74, radius2=0.02, depth=0.25 * h, location=(x, y, q + 0.055 * h)); own(bpy.context.object, snow)
def cabin(x, y, z, k, night):
    e = link('cab'); e.location = (x, y, z); e.scale = (k,) * 3; wood, snow = mat('wood', '#9a5b34', 0.8), mat('roofsnow', '#ffffff', 0.6)
    box((0, 0, 0.6), (2.2, 1.6, 1.2), wood, parent=e)
    for i in range(5): box((0, -0.81, 0.12 + i * 0.24), (2.24, 0.04, 0.03), mat('dk', '#6d3d22', 0.9), parent=e)
    for s in (-1, 1): o = box((s * 0.68, 0, 1.62), (1.75, 2.0, 0.2), snow, 0.08, parent=e); o.rotation_euler = (0, s * math.radians(38), 0)
    box((0.75, 0.2, 2.1), (0.32, 0.32, 0.9), mat('ch', '#7b7f8c', 0.9), parent=e); box((-0.55, -0.82, 0.42), (0.42, 0.06, 0.84), mat('door', '#54301b', 0.8), parent=e)
    w = mat('win', '#ffd36b', 0.4); q = w.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = srgb('#ffc24a'); q.inputs['Emission Strength'].default_value = 2.5 if night else 0.5
    box((0.4, -0.82, 0.68), (0.6, 0.06, 0.45), w, parent=e)
def backdrop(kind):
    night = kind == 'dusk'; c = link('cam', bpy.data.cameras.new('cam')); c.data.lens = 34; c.location = (0, -24, 7.5); c.rotation_euler = (math.radians(85.5), 0, 0); bpy.context.scene.camera = c
    s = link('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = 1.5 if night else 2.6; s.data.angle = 0.05; s.data.color = (1, 0.62, 0.5) if night else (1, 0.95, 0.86); s.rotation_euler = (math.radians(58), math.radians(42), 0)
    w = bpy.context.scene.world.node_tree.nodes['Background']; w.inputs['Color'].default_value = srgb('#7f86e0' if night else '#bfe0ff'); w.inputs['Strength'].default_value = 0.55 if night else 0.6
    far, near = mat('far', '#b9d3ee' if not night else '#a6a4e2', 0.9), mat('near', '#eef6ff', 0.85)
    ridge(34, 24, 0, 17, 3.1 if not night else 8.4, far, mat('rockfar', '#7f9cc4' if not night else '#5b5aa6', 1), 0.45, 70)
    ridge(14, 13, -1, 8.5, 5.6 if not night else 1.9, near, mat('rock', '#6f86a8' if not night else '#4f4f8c', 1), 0.3, 40)
    green, snow, rnd = mat('green', '#2c7a5a' if not night else '#23506a', 0.9), mat('psnow', '#f4faff', 0.7), random.Random(12 if night else 6)
    bpy.ops.mesh.primitive_plane_add(size=120, location=(0, 40, 0.6)); own(bpy.context.object, near)
    for i in range(70):
        x, y = -26 + 52 * rnd.random(), 3 + 9 * rnd.random()
        if abs(x - (-8 if night else 9)) < 2.8 and y < 9: continue
        pine(x, y, 0.5 + (y - 3) * 0.06, 1.9 + rnd.random() * 1.9, green, snow)
    cabin(-8 if night else 9, 5, 0.6, 1.25, night)

def box_scene():
    """Two forts, one big throw on its way, and somebody about to get it."""
    camera(12.6, 4.6, tilt=8); light(2.2); sn, sh = mat('g', '#f4faff', 0.8), mat('g2', '#d5e8f8', 0.8); green, ps, rnd = mat('green', '#2c7a5a', 0.9), mat('psnow', '#f4faff', 0.7), random.Random(3)
    ball(9, (-6.5, 4, -7.6), sn, (1, 0.5, 1)); ball(9, (7.5, 5, -8.1), sn, (1, 0.5, 1)); ball(14, (1, 12, -11.2), sh, (1.2, 0.5, 1))
    for x, y, h in ((-5.7, 9, 3.2), (-3.9, 10, 2.4), (5.4, 10, 3.0), (3.6, 11, 2.2), (0.4, 12, 2.4)): pine(x, y, 1.2, h, green, ps)
    from mathutils import Vector as V
    def head(hd, col, k):
        p = hd.matrix_world.translation + V((0, -0.1 * k, 0.05 * k)); ball(0.46 * k, p, mat('h' + col, col, 0.35, 0.4)); eye, pup = mat('eye', '#ffffff', 0.2), mat('pup', '#14123a', 0.2)
        for s in (-1, 1): ball(0.15 * k, p + V((s * 0.18 * k, -0.36 * k, 0.1 * k)), eye); ball(0.075 * k, p + V((s * 0.18 * k, -0.49 * k, 0.12 * k)), pup)
        ball(0.12 * k, p + V((0, -0.44 * k, -0.15 * k)), pup, (1.2, 0.4, 0.9))
    head(person('throw', color='#ff5f57', at=(-3.7, -1.2, 0.85), k=2.3), '#ffb36b', 2.3); fort(0, (-3.7, -1.6, 0.6), 2.1)
    head(person('hit', color='#2f8cff', at=(3.9, -1.2, 0.35), k=2.3), '#7be36b', 2.3); fort(1, (3.9, -1.6, 0.1), 2.1)
    shot('splat', (1.0, -2.5, 4.35), 0.85); shot('ice', (5.3, -2, 5.0), 0.42)
    for i in range(6): ball(0.13 - i * 0.012, (0.0 - i * 0.42, -2.5, 4.35 - i * 0.1 - i * i * 0.02), sn)
    P.title('LOB', 3.1, (0.1, 3.75), '#ffffff', '#0d3f86'); P.title('SQUAD', 2.4, (0, 1.65), '#ffd24a', '#0d3f86')

if __name__ == '__main__': main()
