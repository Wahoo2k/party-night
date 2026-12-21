# Crowded Floe's rendered stills (17 Dec, Tom: "leverage Blender to maximize the looks"). Stills only, no video: the TV
# shows them as plain pictures and moves them with one-shot CSS, which is the lightest thing a TV box can draw.
#   floes   five ice floes (the outlines of SHAPES in js/games/thinice.js), plain and gold, whole and as the two
#           halves of a crack, on a clear background                         -> <out>/floe-<slot>[-gold][-a|-b].png
#   splash  a ring of droplets on a clear background                         -> <out>/splash.png
#   pond    the water the floes sit on                                       -> <out>/pond.png
#   scene   a cracked floe on a night pond with a red hat (--w 1280 --h 965 for the box picture, 1920x1080 --nohat
#           for the backdrop)                                                -> <out>/scene.png
# Two short clips for screens that play rendered clips (17 Dec, Tom: yes to clips like the other new games have). They
# cover the whole screen for two seconds at a big moment; the game itself still moves only still pictures.
#   crack   the big floe shudders, splits and tips apart, water jumps, the hat lands in the pond     60 frames
#   champ   a gold floe rises out of the water with the dry hat on it, a flag pops, gold sparks fly   66 frames
#           -> <out>/<what>/f_0000.png ... then tools/clips/encode.sh <out>/<what> art/clips/floe<what>.mp4
#           (--frames 0-29 renders part of a clip, so two runs can share the work)
# Run:  python3 tools/clips/floe.py --what floes --out /tmp/floe [--samples 48]      (pip install bpy shapely)
import argparse, math, random, sys
import bpy, bmesh
from shapely.geometry import Polygon, box
from shapely import affinity

ap = argparse.ArgumentParser(); ap.add_argument('--what', default='floes'); ap.add_argument('--out', default='/tmp/floe'); ap.add_argument('--samples', type=int, default=48)
ap.add_argument('--w', type=int, default=1280); ap.add_argument('--h', type=int, default=965); ap.add_argument('--nohat', action='store_true'); ap.add_argument('--only', default=''); ap.add_argument('--frames', default='')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])

SHAPES = ['18,48 60,12 128,8 180,36 192,84 150,120 70,124 14,96', '30,30 96,6 168,22 194,66 170,112 100,126 36,112 8,70', '22,58 52,16 132,10 186,42 180,98 128,124 54,120 12,92', '10,64 44,20 110,8 172,24 194,74 160,116 84,126 28,106', '24,40 80,10 150,14 190,56 178,104 118,126 48,118 10,82']
TILT = math.radians(36)   # the camera leans this far from straight down
THICK = 0.42
def srgb(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (a,)
def mat(name, col, rough=0.4, emit=0.0, spec=0.5, alpha=1.0, trans=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = rough
    for k in ('Specular IOR Level',):
        if k in b.inputs: b.inputs[k].default_value = spec
    if emit: b.inputs['Emission Color'].default_value = srgb(col); b.inputs['Emission Strength'].default_value = emit
    if trans and 'Transmission Weight' in b.inputs: b.inputs['Transmission Weight'].default_value = trans
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    return m
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = A.samples; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
    sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    return sc
def world(sc, col, strength):
    bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = srgb(col); bg.inputs[1].default_value = strength
def add(name, mesh, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, mesh); o.location = loc; bpy.context.scene.collection.objects.link(o); return o
def prism(name, poly, z0, z1, m, bevel=0.05, loc=(0, 0, 0)):
    pts = list(poly.exterior.coords)[:-1]; me = bpy.data.meshes.new(name); bm = bmesh.new()
    top = [bm.verts.new((x, y, z1)) for x, y in pts]; bot = [bm.verts.new((x, y, z0)) for x, y in pts]
    bm.faces.new(top); bm.faces.new(bot[::-1]); n = len(pts)
    for i in range(n): bm.faces.new((top[i], bot[i], bot[(i + 1) % n], top[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = add(name, me, loc); o.data.materials.append(m)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    for p in me.polygons: p.use_smooth = False
    return o
def ball(name, r, loc, m, squash=1.0):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=r); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = add(name, me, loc); o.scale = (1, 1, squash); o.data.materials.append(m); return o
def ring(name, poly, grow, z, m, width=0.05):
    outer = poly.buffer(grow, join_style=1, resolution=6); inner = poly.buffer(grow - width, join_style=1, resolution=6)
    r = outer.difference(inner); me = bpy.data.meshes.new(name); bm = bmesh.new()
    ex = list(outer.exterior.coords)[:-1]; ix = list(inner.exterior.coords)[:-1]
    # a thin band: triangulate between the two loops by nearest index
    vo = [bm.verts.new((x, y, z)) for x, y in ex]; vi = [bm.verts.new((x, y, z)) for x, y in ix]
    for i in range(len(vo)):
        j = round(i * len(vi) / len(vo)) % len(vi); j2 = round((i + 1) * len(vi) / len(vo)) % len(vi)
        try:
            bm.faces.new((vo[i], vo[(i + 1) % len(vo)], vi[j]))
            if j2 != j: bm.faces.new((vo[(i + 1) % len(vo)], vi[j2], vi[j]))
        except ValueError: pass
    bm.to_mesh(me); bm.free(); o = add(name, me); o.data.materials.append(m); return o
# A floe's outline in the world: the SVG outline, stretched front to back so it reads the same through the tilted camera.
def outline(slot):
    pts = [tuple(map(float, p.split(','))) for p in SHAPES[slot].split()]
    return Polygon([((x - 100) / 50, -(y - 66) / 50 / math.cos(TILT)) for x, y in pts])
JAG = [(0.02, 9), (0.2, 1.05), (-0.16, 0.5), (0.18, -0.05), (-0.1, -0.6), (0.1, -1.1), (-0.02, -9)]
def halves(poly):
    left = Polygon([(-9, 9)] + JAG + [(-9, -9)]); right = Polygon([(9, 9)] + JAG + [(9, -9)])
    return poly.intersection(left), poly.intersection(right)
def floe(poly, gold=False, loc=(0, 0, 0), tag=''):
    ice = mat('ice' + tag, '#ffd76a' if gold else '#7fd0f2', rough=0.22, emit=0.12, spec=0.8)
    deep = mat('deep' + tag, '#8a5c0c' if gold else '#1f6a96', rough=0.5, emit=0.05, alpha=0.5)
    snow = mat('snow' + tag, '#fff0c2' if gold else '#f4fbff', rough=0.65, emit=0.06)
    out = [prism('ice' + tag, poly, -THICK * 0.55, THICK * 0.45, ice, 0.06, loc)]
    out.append(prism('under' + tag, poly.buffer(0.05, join_style=2), -THICK * 1.5, -THICK * 0.55, deep, 0.05, loc))
    cap = poly.buffer(-0.09, join_style=2)
    if not cap.is_empty:
        nt = snow.node_tree; bs = nt.nodes['Principled BSDF']; nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.5; nz.inputs['Detail'].default_value = 4
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.5; nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], bs.inputs['Normal'])
        out.append(prism('snow' + tag, cap, THICK * 0.45, THICK * 0.45 + 0.07, snow, 0.035, loc))
        # skate marks: a few bright streaks, only where they fit on this piece
        shine = mat('shine' + tag, '#ffffff', rough=0.1, emit=0.9)
        for k, (x, y, ln, rot) in enumerate([(-0.75, 0.45, 0.7, 24), (-0.45, 0.12, 0.42, 24), (0.75, -0.55, 0.6, 20)]):
            st = affinity.rotate(box(x - ln / 2, y - 0.035, x + ln / 2, y + 0.035), rot, origin=(x, y)).buffer(0.02)
            if cap.buffer(-0.08).contains(st): out.append(prism(f'st{k}' + tag, st, THICK * 0.45 + 0.07, THICK * 0.45 + 0.085, shine, 0, loc))
    return out
def lights(sc, key=3.2):
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = key; sun.color = (1, 0.97, 0.92); sun.angle = math.radians(8)
    o = bpy.data.objects.new('sun', sun); o.rotation_euler = (math.radians(48), math.radians(-18), math.radians(-35)); sc.collection.objects.link(o)
    f = bpy.data.lights.new('fill', 'AREA'); f.energy = 260; f.size = 8; f.color = (0.55, 0.8, 1)
    o = bpy.data.objects.new('fill', f); o.location = (4, -5, 5); o.rotation_euler = (math.radians(50), 0, math.radians(35)); sc.collection.objects.link(o)
def ortho(sc, w, h, scale, look=(0, 0, 0)):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = scale
    o = bpy.data.objects.new('cam', cam); d = 20
    o.location = (look[0], look[1] - d * math.sin(TILT), look[2] + d * math.cos(TILT)); o.rotation_euler = (TILT, 0, 0)
    sc.collection.objects.link(o); sc.camera = o; sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100
def shot(sc, path):
    sc.render.filepath = path; bpy.ops.render.render(write_still=True); print('wrote', path)
def droplets(center, n, spread, m, seed=1, zmax=1.0):
    random.seed(seed)
    for i in range(n):
        a = random.uniform(0, math.tau); d = random.uniform(0.25, 1) * spread; r = random.uniform(0.04, 0.13)
        ball(f'd{i}', r, (center[0] + math.cos(a) * d, center[1] + math.sin(a) * d * 0.8, center[2] + random.uniform(0.15, zmax)), m, squash=random.uniform(1, 1.5))

if A.what == 'floes':
    for slot in range(5):
        for gold in (False, True):
            poly = outline(slot); a, b = halves(poly)
            for part, pg in (('', poly), ('-a', a), ('-b', b)):
                name = f'floe-{slot}{"-gold" if gold else ""}{part}'
                if A.only and A.only != name: continue
                sc = reset(); sc.render.film_transparent = True; world(sc, '#16486e', 0.9); lights(sc)
                floe(pg, gold)
                ortho(sc, 600, 450, 4.5, (0, -0.12, 0)); shot(sc, f'{A.out}/{name}.png')
elif A.what == 'splash':
    sc = reset(); sc.render.film_transparent = True; world(sc, '#16486e', 1.0); lights(sc)
    w = mat('water', '#d6f3ff', rough=0.08, emit=0.25, spec=1.0)
    droplets((0, 0, 0), 26, 1.5, w, seed=4, zmax=1.3)
    circ = Polygon([(math.cos(t / 40 * math.tau) * 1.25, math.sin(t / 40 * math.tau) * 1.25 / math.cos(TILT) * 0.8) for t in range(40)])
    ring('r1', circ, 0.0, 0, mat('r', '#e8f8ff', rough=0.3, emit=1.0, alpha=0.7), 0.08); ring('r2', circ, 0.45, 0, mat('r2', '#bfe9fa', rough=0.3, emit=0.8, alpha=0.4), 0.05)
    ortho(sc, 600, 450, 4.5, (0, 0.1, 0.3)); shot(sc, f'{A.out}/splash.png')
else:
    # Water: a big plane with small waves, the moon's glint and a deep blue fall-off.
    sc = reset(); sc.render.film_transparent = False; world(sc, '#0b2a4a', 1.0); lights(sc, key=2.2)
    me = bpy.data.meshes.new('water'); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=60); bm.to_mesh(me); bm.free()
    wm = bpy.data.materials.new('water'); wm.use_nodes = True; nt = wm.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb('#0e4a74'); b.inputs['Roughness'].default_value = 0.12; b.inputs['Emission Color'].default_value = srgb('#0e4a74'); b.inputs['Emission Strength'].default_value = 0.35
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5.0; nz.inputs['Detail'].default_value = 4
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 1.0; nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    add('water', me, (0, 0, -THICK * 0.55)).data.materials.append(wm)
    WATER = -THICK * 0.55
    def small_floes():
        for k, (x, y, s, r) in enumerate([(-6.2, 3.6, 0.55, 20), (6.4, 3.0, 0.6, -30), (-5.6, -3.2, 0.5, 60), (6.0, -3.6, 0.45, 100), (0.6, 5.6, 0.4, 10), (-2.6, 5.0, 0.3, 45), (3.4, -5.2, 0.35, 80)]):
            for o in floe(affinity.rotate(affinity.scale(outline(k % 5), s, s, origin=(0, 0)), r, origin=(0, 0)), tag=f's{k}'): o.location = (x, y, 0)
    def hat(loc):
        red = mat('hat', '#e2493b', rough=0.8); cream = mat('pom', '#fff4e0', rough=0.9)
        root = bpy.data.objects.new('hatroot', None); sc.collection.objects.link(root); root.location = loc
        me2 = bpy.data.meshes.new('brim'); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=0.46, radius2=0.46, depth=0.2); bm.to_mesh(me2); bm.free()
        for p in me2.polygons: p.use_smooth = True
        br = add('brim', me2, (0, 0, 0.14)); br.data.materials.append(cream)
        for o in (ball('hat', 0.42, (0, 0, 0.3), red, squash=1.15), br, ball('pom', 0.17, (0, 0, 0.86), cream)): o.parent = root
        return root
    def frames(n):
        a, b = (map(int, A.frames.split('-')) if A.frames else (0, n - 1)); return range(a, b + 1)
    ease = lambda u: 1 - (1 - min(1, max(0, u))) ** 3
    def ripples(n, m):
        circ = Polygon([(math.cos(t / 40 * math.tau), math.sin(t / 40 * math.tau) / math.cos(TILT) * 0.8) for t in range(40)])
        return [ring(f'rip{k}', circ, 0.0, 0, m, 0.04) for k in range(n)]
    def ripple(o, f, f0, life=26, r0=0.5, r1=3.4):
        u = (f - f0) / life
        if u < 0 or u > 1: o.location = (0, 0, WATER - 1); return
        k = r0 + (r1 - r0) * ease(u); o.scale = (k, k, 1); o.location = (0, 0, WATER + 0.02 - 0.03 * u)
    def flyers(n, m, seed, speed, spread, rmin=0.05, rmax=0.14):
        random.seed(seed); out = []
        for i in range(n):
            a = random.uniform(0, math.tau); out.append((ball(f'fl{i}', random.uniform(rmin, rmax), (0, 0, -5), m, squash=random.uniform(1, 1.4)), math.cos(a) * random.uniform(0.3, 1) * spread, math.sin(a) * random.uniform(0.3, 1) * spread, random.uniform(*speed), random.uniform(0, 4)))
        return out
    def fly(fl, f, f0, grav, origin=(0, 0, 0), again=0):
        for o, vx, vy, vz, late in fl:
            t = (f - f0 - late) / 30
            if again and t > 0: t = t % again
            z = origin[2] + vz * t - 0.5 * grav * t * t
            o.location = (origin[0] + vx * t, origin[1] + vy * t, z) if t >= 0 and z > WATER - 0.2 else (0, 0, -5)
    if A.what == 'pond':
        ortho(sc, 1600, 780, 16, (0, 0, 0)); shot(sc, f'{A.out}/pond.png')
    elif A.what == 'crack':
        # 21 Dec (Tom: "seems like it freezes or lags at same point each time"): everything used to settle by frame 46, so
        # the last half second was a still picture. Now something moves to the last frame: the camera leans in the whole
        # time, the halves keep drifting apart, ripples fade out instead of popping off, and the hat's landing throws a
        # second splash and keeps bobbing. The shudder at the start is bigger so it reads as a shake, not a stall.
        sc.render.image_settings.color_mode = 'RGB'
        poly = affinity.scale(outline(1), 1.25, 1.25, origin=(0, 0)); a, b = halves(poly); pa = floe(a, tag='a'); pb = floe(b, tag='b')
        small_floes(); h = hat((-1.45, 0.25, THICK * 0.45))
        fl = flyers(38, mat('drop', '#d6f3ff', rough=0.08, emit=0.3, spec=1.0), 7, (4.5, 8.5), 2.2)
        land = (0.05, -1.15, WATER - 0.08)
        fl2 = flyers(18, mat('drop2', '#d6f3ff', rough=0.08, emit=0.3, spec=1.0), 9, (3.0, 5.0), 0.9, 0.04, 0.1)
        rms = [mat(f'rip{k}', '#cfefff', rough=0.3, emit=0.9, alpha=0.6) for k in range(4)]
        rp = [ring(f'rip{k}', Polygon([(math.cos(t / 40 * math.tau), math.sin(t / 40 * math.tau) / math.cos(TILT) * 0.8) for t in range(40)]), 0.0, 0, rms[k], 0.04) for k in range(4)]
        RIP = [(13, (0, 0), 0.5, 3.4), (20, (0, 0), 0.5, 3.4), (27, (0, 0), 0.5, 3.4), (34, land[:2], 0.25, 2.0)]
        ortho(sc, 1920, 1080, 12.5, (0, -0.3, 0)); cam = sc.camera.data
        for f in frames(60):
            cam.ortho_scale = 12.5 - 0.9 * f / 59   # a slow, steady push in
            sh = math.sin(f * 2.3) * min(1, f / 6) * (1 if f < 13 else 0)   # the shudder before it goes
            e = ease((f - 12) / 40) + 0.0025 * max(0, f - 40); bob = math.sin((f - 12) / 7) * 0.035 * (1 if f > 12 else 0)
            for o in pa: o.location = (-0.62 * e + sh * 0.05, 0.06 * e, -0.14 * min(1, e) + bob); o.rotation_euler = (math.radians(-5 * e), math.radians(-11 * min(1, e)), math.radians(6 * e + sh * 2.0))
            for o in pb: o.location = (0.66 * e + sh * 0.05, -0.07 * e, -0.12 * min(1, e) - bob); o.rotation_euler = (math.radians(4 * e), math.radians(12 * min(1, e)), math.radians(-7 * e - sh * 2.0))
            fly(fl, f, 12, 13, (0.02, 0.1, 0)); fly(fl2, f, 34, 13, (land[0], land[1], WATER))
            for k, o in enumerate(rp):
                f0, c, r0, r1 = RIP[k]; u = (f - f0) / 26
                if u < 0 or u > 1: o.location = (0, 0, WATER - 1); continue
                kk = r0 + (r1 - r0) * ease(u); o.scale = (kk, kk, 1); o.location = (c[0], c[1], WATER + 0.02 - 0.03 * u)
                rms[k].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = 0.6 * (1 - u) ** 1.5   # fades, never pops
            # The hat hops off its half and comes down in the open water between them, then bobs and turns.
            u = min(1, max(0, (f - 12) / 22)); p0 = (-1.45, 0.25, THICK * 0.45); p1 = land; g = max(0, f - 34)
            dip = -0.12 * math.sin(g / 3.5) * math.exp(-g / 9) if g else 0
            h.location = (p0[0] + (p1[0] - p0[0]) * u + sh * 0.05 + 0.006 * g, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u + 4.2 * u * (1 - u) + dip + (math.sin(g / 4) * 0.05 if g else 0))
            h.rotation_euler = (math.radians(200 * u * (1 - u) + (10 * math.sin(g / 5) if g else 0)), math.radians(360 * u if u < 1 else 0), math.radians(8 * math.sin(f / 6) + 1.2 * g))
            shot(sc, f'{A.out}/crack/f_{f:04d}.png')
    elif A.what == 'champ':
        sc.render.image_settings.color_mode = 'RGB'
        poly = affinity.scale(outline(1), 1.25, 1.25, origin=(0, 0)); pf = floe(poly, gold=True, tag='g')
        small_floes(); h = hat((-1.0, -0.35, 0))
        gold = mat('pole', '#ffd76a', rough=0.25, emit=0.5, spec=1.0); red = mat('flag', '#e2493b', rough=0.6, emit=0.25)
        root = bpy.data.objects.new('flagroot', None); sc.collection.objects.link(root)
        me3 = bpy.data.meshes.new('pole'); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.045, radius2=0.045, depth=2.0); bm.to_mesh(me3); bm.free()
        pole = add('pole', me3, (0, 0, 1.0)); pole.data.materials.append(gold); pole.parent = root
        kn = ball('knob', 0.1, (0, 0, 2.05), gold); kn.parent = root
        me4 = bpy.data.meshes.new('pennant'); bm = bmesh.new(); vs = [bm.verts.new(c) for c in ((0.04, 0, 1.95), (1.15, 0, 1.62), (0.04, 0, 1.3))]; bm.faces.new(vs); bm.to_mesh(me4); bm.free()
        pen = add('pennant', me4); pen.data.materials.append(red); pen.parent = root; sol = pen.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 0.04
        fl = flyers(46, mat('spark', '#ffc531', rough=0.2, emit=1.6), 11, (5.0, 8.0), 2.6, 0.04, 0.1)
        rp = ripples(3, mat('rip', '#fff1c4', rough=0.3, emit=0.9, alpha=0.6))
        ortho(sc, 1920, 1080, 12.5, (0, -0.3, 0))
        top = THICK * 0.45 + 0.07
        for f in frames(66):
            u = min(1, f / 14); z = -1.5 * (1 - ease(u)) + (0.16 * math.sin((f - 10) / 3.2) * math.exp(-(f - 10) / 14) if f > 10 else 0)
            tilt = math.radians(3 * math.sin(f / 5) * math.exp(-f / 22))
            for o in pf: o.location = (0, 0, z); o.rotation_euler = (tilt, -tilt, 0)
            h.location = (-1.0, -0.35, z + top); h.rotation_euler = (tilt, -tilt, 0)
            g = (f - 16) / 9; k = 0.001 if g <= 0 else (1.25 * g / 0.6 if g < 0.6 else 1.25 - 0.25 * min(1, (g - 0.6) / 0.4))
            root.location = (0.55, 0.2, z + top); root.scale = (k, k, k); root.rotation_euler = (0, math.radians(4 * math.sin(f / 4)), math.radians(-18))
            fly(fl, f, 22, 9, (0.55, 0.2, top + 2.0))
            for i, o in enumerate(rp): ripple(o, f, 4 + i * 7, r0=1.6, r1=4.2)
            shot(sc, f'{A.out}/champ/f_{f:04d}.png')
    else:
        # The box picture: one big floe split in two with a splash between the halves, a red hat left behind.
        poly = affinity.scale(outline(1), 1.25, 1.25, origin=(0, 0)); a, b = halves(poly)
        for i, o in enumerate(floe(a, tag='a')): o.location = (-0.42, 0.05, 0); o.rotation_euler = (math.radians(-5), math.radians(-7), math.radians(5))
        for i, o in enumerate(floe(b, tag='b')): o.location = (0.46, -0.06, 0); o.rotation_euler = (math.radians(4), math.radians(8), math.radians(-6))
        droplets((0.02, 0.1, 0), 22, 0.75, mat('drop', '#d6f3ff', rough=0.08, emit=0.3, spec=1.0), seed=7, zmax=1.5)
        small_floes()
        if not A.nohat: hat((-1.45, 0.25, THICK * 0.45))
        look = (0, -1.75, 0) if A.h > A.w * 0.7 else (0, 0.6, 0)
        ortho(sc, A.w, A.h, 8.2 if A.h > A.w * 0.7 else 15, look); shot(sc, f'{A.out}/scene.png')
