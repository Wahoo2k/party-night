# Still pieces for the "loser goes" moves (22 Dec, Tom liked Bracket Battle's glove and asked for more like it): Fill in
# the Funny's stage hook, Real or Rubbish's crusher, paper bale and gold stamp, Nice Try's trapdoor, House Divided's
# house, Going Once's gavel, desk and paddles, Rope a Point's rope and mud, Who Said That?'s shredder, Fair Point's paper
# ball and bin, the odd-one-out claw, the seesaw, the mole's mounds and mallet, Sketchy Alibi's cell door, The Cookie Jar's jar, lid and thief's arm. Rendered once on a
# transparent background; css/knock.css moves them with transforms only, so they cost the TV what the glove costs.
# Run:  python3 tools/clips/knockkit.py --out art/knock [--samples 48] [--only hook,jaw]   (needs bpy)
import argparse, math, os, random, sys
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *   # noqa: E402,F403
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('--out', default='art/knock'); ap.add_argument('--samples', type=int, default=48); ap.add_argument('--only', default='')
a = ap.parse_args(); D = math.radians


def metal(name, col, rough=0.26):
    m = mat(name, col, rough); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.9
    return m


def glow(m, e):
    p = m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value = p.inputs['Base Color'].default_value; p.inputs['Emission Strength'].default_value = e
    return m


def noisy(name, dark, light, rough=0.4, scale=(1, 1, 1), size=4, bump=0.1):
    """Two shades mixed by noise (wood grain when one axis is stretched), with a little relief."""
    m = mat(name, light, rough); nt = m.node_tree; p = nt.nodes['Principled BSDF']; N = nt.nodes.new
    tc, mp, n, rp, bp = N('ShaderNodeTexCoord'), N('ShaderNodeMapping'), N('ShaderNodeTexNoise'), N('ShaderNodeValToRGB'), N('ShaderNodeBump')
    mp.inputs['Scale'].default_value = scale; n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = size, 6
    e = rp.color_ramp.elements; e[0].position, e[1].position = 0.32, 0.68; e[0].color, e[1].color = srgb(dark), srgb(light)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], n.inputs['Vector']); nt.links.new(n.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], p.inputs['Base Color'])
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = bump, 0.05
    nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], p.inputs['Normal'])
    return m


def shoot(name, w, h, build, q=86):
    """An orthographic shot w x h pixels, 100 px to the unit, looking at the origin."""
    if a.only and name not in a.only.split(','):
        return
    sc = reset((1, 1)); cam = sc.camera; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(w, h) / 100
    t = link('look', None); far = max(1, w / 900)

    def area(loc, e, col, size):
        l = bpy.data.lights.new('a', 'AREA'); l.energy, l.color, l.size = e, srgb(col)[:3], size
        o = link('a', l); o.location = loc; c = o.constraints.new('TRACK_TO'); c.target, c.track_axis, c.up_axis = t, 'TRACK_NEGATIVE_Z', 'UP_Y'
    area((-2, -7, 7), 1000 * far, '#FFF1E0', 7 * far); area((5, -8, -2), 260 * far, '#C9D2FF', 6 * far); area((0, -1.5, 9), 500 * far, '#FFE9C4', 8 * far)
    bg = sc.world.node_tree.nodes['Background']; bg.inputs['Color'].default_value = srgb('#6d6a80'); bg.inputs['Strength'].default_value = 0.55
    build()
    r = sc.render; r.engine = 'CYCLES'; r.resolution_percentage = 100; r.resolution_x, r.resolution_y = w, h; r.film_transparent = True
    sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.max_bounces = a.samples, True, 4
    sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
    f = '/tmp/kn-%s.png' % name; r.filepath = f; bpy.ops.render.render(write_still=True)
    Image.open(f).save(os.path.join(a.out, name + '.webp'), quality=q, method=6)


def tube(pts, r, m):
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = '3D', r, 8, True
    s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, v in zip(s.points, pts):
        p.co = (*v, 1)
    s.use_smooth = True; o = link('tube', cu); cu.materials.append(m); return o


def word(txt, size, loc, m, depth=0.05, rot=0):
    cu = bpy.data.curves.new('w', 'FONT'); cu.body, cu.size, cu.extrude, cu.bevel_depth, cu.align_x, cu.align_y = txt, size, depth, 0.012, 'CENTER', 'CENTER'
    cu.font = font(FONT); o = link('w', cu); o.location = loc; o.rotation_euler = (D(90), D(rot), 0); cu.materials.append(m); return o


art = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art', 'fonts')
FONT = next((f[:-6] for f in sorted(os.listdir(art)) if f.lower().startswith('rubik') and f.endswith('.woff2')), None) or next(f[:-6] for f in sorted(os.listdir(art)) if f.endswith('.woff2'))


def hook():
    """A vaudeville stage hook: the pole comes in from the right, the crook at the left end curls down round a card."""
    w = noisy('wood', '#5A2410', '#A8532A', 0.24, (0.25, 5, 5), 3, 0.04); br = metal('b', '#E0A63C', 0.22)
    cx, cz, R = -6.05, 0.05, 1.18
    arc = [(cx + R * math.cos(t), 0, cz + R * math.sin(t)) for t in (D(90 + 215 * i / 60) for i in range(61))]
    tube([(8, 0, cz + R)] + arc, 0.17, w)
    ball('tip', 0.23, arc[-1], br)
    for x in (-5.6, -5.35, 2.0, 2.25):
        cyl('f', 0.215, 0.13, (x, 0, cz + R), br, (0, D(90), 0), 0.03)


def jaw():
    """One side of the crusher, pushing right: a ribbed steel plate on a greased ram."""
    st, dk, ch = noisy('st', '#4B535C', '#77818B', 0.38, (1, 1, 1), 5, 0.12), metal('dk', '#2A2F36', 0.45), metal('ch', '#D5DBE2', 0.12)
    st.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.8
    for z in (0.85, -0.85):
        cyl('ram', 0.2, 12, (-1.0, 0.1, z), ch, (0, D(90), 0), 0.02); cyl('col', 0.33, 0.7, (4.35, 0.1, z), dk, (0, D(90), 0), 0.05)
    rbox('body', (1.5, 1.0, 3.4), (5.55, 0, 0), st, 0.09, sub=False); rbox('lip', (0.34, 1.2, 3.6), (6.35, 0, 0), dk, 0.06, sub=False)
    for i in range(7):   # teeth along the pushing edge
        rbox('t', (0.42, 1.0, 0.3), (6.62, 0, -1.5 + i * 0.5), ch, 0.1, sub=False)
    hz = mat('hz', '#E2A51E', 0.5); nt = hz.node_tree; tc, wv, rp = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeTexWave'), nt.nodes.new('ShaderNodeValToRGB')
    wv.bands_direction, wv.inputs['Scale'].default_value = 'DIAGONAL', 0.62; rp.color_ramp.interpolation = 'CONSTANT'
    e = rp.color_ramp.elements; e[0].color, e[1].position, e[1].color = srgb('#17181B'), 0.5, srgb('#E8AC22')
    nt.links.new(tc.outputs['Object'], wv.inputs['Vector']); nt.links.new(wv.outputs['Color'], rp.inputs[0]); nt.links.new(rp.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
    rbox('haz', (0.5, 0.06, 3.0), (5.5, -0.5, 0), hz, 0.02, sub=False)   # warning stripes
    for x in (4.98, 6.02):
        for z in (-1.5, 1.5):
            cyl('bolt', 0.09, 0.12, (x, -0.52, z), ch, bevel=0.03)


def bale():
    """What is left of the statement: a squashed cube of paper held by two straps."""
    import bmesh
    random.seed(4); p1, p2, p3 = noisy('p1', '#B9AE98', '#EFE7D4', 0.8, (1, 1, 1), 3, 0.5), noisy('p2', '#2A3A5E', '#4B63A0', 0.7, (1, 1, 1), 3, 0.5), noisy('p3', '#7A2A2A', '#B8483E', 0.7, (1, 1, 1), 3, 0.5)
    for i in range(46):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=0.46)
        for v in bm.verts:
            v.co *= random.uniform(0.8, 1.07)
        me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free(); o = link('c', me)
        o.location = (random.uniform(-0.62, 0.62), random.uniform(-0.45, 0.3), random.uniform(-0.55, 0.55)); o.rotation_euler = tuple(random.uniform(0, 6) for _ in range(3))
        me.materials.append(p1 if i % 5 else p2 if i % 2 else p3)
    dk = metal('dk', '#39414A', 0.35)
    for x in (-0.42, 0.42):
        rbox('s', (0.13, 1.95, 1.98), (x, 0, 0), dk, 0.05, sub=False)


def seal():
    """The gold mark the stamp leaves: a struck medal with FACT! across it."""
    g, g2, dk = glow(metal('g', '#F2B53C', 0.24), 0.12), glow(metal('g2', '#FFD77A', 0.16), 0.16), mat('ink', '#4A2A06', 0.5)
    n = 30; me = bpy.data.meshes.new('gear'); pts = [((1.42 if i % 2 else 1.3) * math.cos(math.pi * i / n), (1.42 if i % 2 else 1.3) * math.sin(math.pi * i / n)) for i in range(2 * n)]
    me.from_pydata([(x, 0, z) for x, z in pts], [], [tuple(range(2 * n))]); o = link('gear', me); me.materials.append(g)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness, s.offset = 0.22, 0; b = o.modifiers.new('b', 'BEVEL'); b.width, b.segments = 0.04, 3
    for R, r in ((1.12, 0.05), (0.98, 0.025)):
        bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=(0, -0.13, 0), rotation=(D(90), 0, 0), major_segments=72, minor_segments=12); q = bpy.context.object; bpy.ops.object.shade_smooth(); q.data.materials.append(g2)
    rbox('band', (2.72, 0.16, 0.86), (0, -0.16, 0), g2, 0.05, sub=False); word('FACT!', 0.82, (0, -0.27, -0.02), dk, 0.03)
    for z in (0.7, -0.7):
        for x in (-0.3, 0, 0.3):
            ball('d', 0.06, (x, -0.13, z), g2)


def stamp():
    """The hand stamp that leaves it: a turned dark handle on a round gold foot, seen a little from above."""
    w, g = noisy('w', '#2A1009', '#6B2D16', 0.2, (4, 4, 0.4), 3, 0.03), glow(metal('g', '#F2B53C', 0.2), 0.1)
    prof = [(0, 1.75), (0.3, 1.72), (0.52, 1.5), (0.56, 1.22), (0.44, 0.95), (0.24, 0.7), (0.2, 0.3), (0.28, -0.1), (0.46, -0.4), (0.5, -0.55), (0, -0.55)]
    n = 64; me = bpy.data.meshes.new('h'); me.from_pydata([(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)], [], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)])
    o = link('h', me); me.materials.append(w); o.modifiers.new('s', 'SUBSURF').render_levels = 2; me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    cyl('c', 0.56, 0.16, (0, 0, -0.62), g, (0, 0, 0), 0.05, verts=64); cyl('f', 1.3, 0.34, (0, 0, -0.92), g, (0, 0, 0), 0.07, verts=96); cyl('r', 1.2, 0.2, (0, 0, -1.14), mat('rb', '#8E1B1B', 0.6), (0, 0, 0), 0.03, verts=96)
    c = bpy.context.scene.camera; c.location = (0, -12.6, 3.7); c.rotation_euler = (D(74), 0, 0)


def flap():
    """One leaf of the trapdoor seen edge-on: planks under an iron strap, hinge at the left end."""
    w, ir, br = noisy('w', '#3A2112', '#7C4A26', 0.5, (0.35, 5, 5), 3, 0.25), metal('ir', '#3A3F47', 0.4), metal('br', '#C8963A', 0.28)
    for i in range(4):
        rbox('p', (1.52, 0.9, 0.5), (-2.36 + i * 1.56, 0, -0.02), w, 0.05, sub=False)
    rbox('st', (6.1, 0.1, 0.16), (0.02, -0.48, 0), ir, 0.03, sub=False); cyl('hg', 0.27, 1.05, (-2.92, 0, 0), ir, bevel=0.05); cyl('hp', 0.12, 1.2, (-2.92, 0, 0), br, bevel=0.03)
    for x in (-1.9, -0.7, 0.5, 1.7, 2.7):
        cyl('n', 0.075, 0.1, (x, -0.55, 0), br, bevel=0.03)


def house():
    """House Divided's house from the front, wider than tall: the YES half warm, the NO half cold. split_house() cuts it."""
    ya, no, rf, tr = noisy('ya', '#5A2A1E', '#8A4430', 0.7, (0.6, 1, 5), 5, 0.3), noisy('no', '#1E2C4C', '#33497A', 0.7, (0.6, 1, 5), 5, 0.3), noisy('rf', '#17151F', '#34303F', 0.6, (3, 1, 6), 4, 0.5), mat('tr', '#E9DFC8', 0.5)
    amber, blue, wd = glow(mat('am', '#FFB347', 0.4), 1.5), glow(mat('bl', '#6CC5FF', 0.4), 1.3), noisy('wd', '#2A160D', '#5B3420', 0.5, (4, 4, 0.4), 3, 0.2)
    for sx, wall, lit in ((-1, ya, amber), (1, no, blue)):
        rbox('w', (4.6, 1.2, 2.9), (sx * 2.3, 0.4, -0.75), wall, 0.03, sub=False)
        for x in (1.35, 2.55, 3.75):   # the upstairs windows, on the edge of the roof
            rbox('f', (0.82, 0.16, 0.72), (sx * x, -0.24, 0.12), tr, 0.04, sub=False); rbox('g', (0.64, 0.1, 0.54), (sx * x, -0.3, 0.12), lit, 0.02, sub=False)
            rbox('m', (0.05, 0.1, 0.56), (sx * x, -0.36, 0.12), tr, 0.01, sub=False); rbox('m', (0.66, 0.1, 0.05), (sx * x, -0.36, 0.12), tr, 0.01, sub=False)
        rbox('pl', (3.1, 0.2, 1.12), (sx * 2.55, -0.26, -1.18), wd, 0.05, sub=False); rbox('pi', (2.9, 0.08, 0.92), (sx * 2.55, -0.37, -1.18), mat('in', '#120E1A', 0.6), 0.03, sub=False)   # the sign the page writes on
        rbox('q', (0.2, 0.3, 2.9), (sx * 4.52, -0.2, -0.75), tr, 0.03, sub=False)
    me = bpy.data.meshes.new('roof'); me.from_pydata([(-5.0, -0.75, 0.62), (5.0, -0.75, 0.62), (3.5, 0.5, 2.05), (-3.5, 0.5, 2.05), (-5.0, 1.2, 0.62), (5.0, 1.2, 0.62)], [], [(0, 1, 2, 3), (0, 3, 4), (1, 5, 2)]); link('roof', me); me.materials.append(rf)
    for i in range(6):   # rows of slate
        z = 0.72 + i * 0.22; w = 9.9 - i * 0.46; rbox('sl', (w, 0.12, 0.13), (0, -0.72 + i * 0.19, z), rf, 0.03, sub=False)
    rbox('gt', (10.0, 0.16, 0.15), (0, -0.8, 0.6), tr, 0.05, sub=False); rbox('rg', (7.1, 0.3, 0.16), (0, 0.45, 2.06), tr, 0.05, sub=False)
    for sx in (-1, 1):
        rbox('ch', (0.6, 0.6, 1.1), (sx * 2.5, 0.7, 2.1), noisy('br', '#4A2018', '#7C3A2A', 0.8, (1, 1, 1), 5, 0.3), 0.04, sub=False); rbox('cc', (0.74, 0.74, 0.14), (sx * 2.5, 0.7, 2.62), tr, 0.03, sub=False)
    rbox('df', (1.16, 0.2, 1.62), (0, -0.26, -1.4), tr, 0.04, sub=False); rbox('d', (0.94, 0.14, 1.5), (0, -0.36, -1.44), noisy('dr', '#7A1420', '#A8202E', 0.4, (1, 1, 1), 3, 0.05), 0.04, sub=False); ball('kn', 0.07, (0.32, -0.48, -1.45), metal('k', '#E0A63C', 0.2))
    rbox('st', (10.2, 0.8, 0.22), (0, -0.3, -2.25), noisy('sn', '#3A3844', '#6A6676', 0.8, (1, 1, 1), 4, 0.3), 0.05, sub=False)


def split_house():
    """Cut the house down the middle along a jagged crack, with a pale raw edge on both sides: house-y and house-n (house is the whole one, for before the crack)."""
    f = '/tmp/kn-house.png'
    if not os.path.exists(f) or (a.only and 'house' not in a.only.split(',')):
        return
    from PIL import ImageChops, ImageDraw
    im = Image.open(f).convert('RGBA'); w, h = im.size; random.seed(9); n = 13
    pts = [(w / 2 + (26 if i % 2 else -26) * random.uniform(0.5, 1.15), h * i / n) for i in range(n + 1)]
    for side, name in ((0, 'house-y'), (w, 'house-n')):
        m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([(side, 0)] + pts + [(side, h)], fill=255); o = im.copy(); d = ImageDraw.Draw(o)
        d.line(pts, fill=(20, 12, 14, 255), width=20, joint='curve'); d.line(pts, fill=(226, 208, 176, 255), width=11, joint='curve')
        o.putalpha(ImageChops.multiply(im.getchannel('A'), m)); o.save(os.path.join(a.out, name + '.webp'), quality=86, method=6)


def gavel():
    """The auctioneer's gavel lying level, the head at the left, brass bands; the page swings it from the handle's end."""
    w, br = noisy('w', '#3A150B', '#8A4020', 0.18, (4, 4, 0.5), 3, 0.03), metal('b', '#E8B04A', 0.18)
    cyl('hd', 0.92, 2.5, (-3.0, 0, 0), w, (0, 0, 0), 0.12, verts=96)
    for z in (-1.06, -0.72, 0.72, 1.06):
        cyl('bd', 0.97, 0.13, (-3.0, 0, z), br, (0, 0, 0), 0.03, verts=96)
    prof = [(0, 0.24), (1.2, 0.2), (3.2, 0.24), (5.2, 0.32), (6.1, 0.36)]
    me = bpy.data.meshes.new('h'); n = 48; me.from_pydata([(-2.3 + x, r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for x, r in prof for i in range(n)], [], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)])
    o = link('h', me); me.materials.append(w); o.modifiers.new('s', 'SUBSURF').render_levels = 2; me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); ball('e', 0.42, (3.85, 0, 0), br)


def block():
    """What the gavel hits: a turned round block, seen from the front."""
    w, br = noisy('w', '#3A150B', '#8A4020', 0.2, (4, 4, 0.5), 3, 0.03), metal('b', '#E8B04A', 0.18)
    cyl('a', 1.45, 0.34, (0, 0, -0.18), w, (0, 0, 0), 0.08, verts=96); cyl('b', 1.2, 0.3, (0, 0, 0.12), w, (0, 0, 0), 0.08, verts=96); cyl('c', 1.24, 0.07, (0, 0, 0.0), br, (0, 0, 0), 0.02, verts=96)


def paddle(col, rim):
    """A bidder's paddle: a round face the page writes on, a short handle."""
    def build():
        bpy.context.scene.camera.data.ortho_scale = 2.4   # the frame's width: this one is taller than wide
        cyl('h', 0.16, 1.5, (0, 0.05, -1.35), noisy('w', '#4A2412', '#90552E', 0.35, (4, 4, 0.4), 3, 0.05), (0, 0, 0), 0.05)
        cyl('r', 1.12, 0.2, (0, 0, 0.45), metal('m', rim, 0.25), bevel=0.06, verts=96); cyl('f', 1.0, 0.24, (0, 0, 0.45), mat('f', col, 0.55), bevel=0.03, verts=96)
    return build


def desk():
    """The front edge of the auctioneer's desk."""
    w, br = noisy('w', '#2A1009', '#6B2D16', 0.24, (0.25, 5, 5), 3, 0.06), metal('b', '#C8963A', 0.25)
    rbox('t', (13.0, 1.2, 0.3), (0, 0, 0.27), w, 0.08, sub=False); rbox('l', (12.8, 0.9, 0.5), (0, 0.1, -0.15), w, 0.03, sub=False); rbox('s', (13.0, 0.08, 0.06), (0, -0.6, 0.12), br, 0.02, sub=False)


def rope():
    """Tug-of-war rope pulled tight: three twisted strands."""
    m = noisy('r', '#7A5426', '#D2A768', 0.8, (3, 3, 3), 6, 0.5)
    for k in range(3):
        tube([(-6.2 + i * 0.05, 0.085 * math.cos(i * 0.35 + k * 2.094), 0.085 * math.sin(i * 0.35 + k * 2.094)) for i in range(249)], 0.1, m)


def mudmat():
    m = noisy('mud', '#3B2412', '#55351B', 0.16, (1, 1, 1), 1.1, 0.12); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.2
    return m


def mud():
    """Churned wet mud filling the frame, seen from a low angle. split_mud() cuts it to a pit and makes the near bank."""
    n, m = 260, 150; rng = random.Random(3); wv = []
    for _ in range(46):
        k, t = rng.uniform(0.9, 6), rng.uniform(0.8, 2.3); wv.append((k * math.cos(t), 0.7 * k * math.sin(t), rng.uniform(0, 6), 0.17 / k))
    vs = [(-7 + 14 * i / n, -6 + 12 * j / m, sum(h * math.sin(a * (-7 + 14 * i / n) + b * (-6 + 12 * j / m) + c) for a, b, c, h in wv)) for j in range(m + 1) for i in range(n + 1)]
    me = bpy.data.meshes.new('pool'); me.from_pydata(vs, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)])
    link('pool', me); me.materials.append(mudmat()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    c = bpy.context.scene.camera; c.location = (0, -11.5, 5.6); c.rotation_euler = (D(64), 0, 0)


def split_mud():
    """Cut the mud to a pit with a wobbly dark rim (mud), and its near part alone (mudf) to lie over whatever is dragged through."""
    f = '/tmp/kn-mud.png'
    if not os.path.exists(f) or (a.only and 'mud' not in a.only.split(',')):
        return
    from PIL import ImageChops, ImageDraw, ImageFilter
    im = Image.open(f).convert('RGBA'); w, h = im.size

    def oval(k):
        return [(w / 2 + (w / 2 - 14) * k * math.copysign(abs(math.cos(t)) ** 0.75, math.cos(t)) * (1 + 0.012 * math.sin(9 * t)), h / 2 + (h / 2 - 10) * (1 - (1 - k) * 4) * math.sin(t) * (1 + 0.05 * math.sin(13 * t + 1) + 0.04 * math.sin(7 * t))) for t in (2 * math.pi * i / 240 for i in range(240))]

    def cut(pts, blur):
        m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(pts, fill=255); return m.filter(ImageFilter.GaussianBlur(blur))
    dark = Image.blend(im.convert('RGB'), Image.new('RGB', im.size, (22, 14, 9)), 0.72); o = Image.composite(im.convert('RGB'), dark, cut(oval(0.972), 5)).convert('RGBA'); o.putalpha(cut(oval(1), 1.2))
    o.save(os.path.join(a.out, 'mud.webp'), quality=84, method=6)
    near = cut([(0, h), (0, h * 0.5)] + [(x, h * 0.5 + 5 * math.sin(x / 23) + 4 * math.sin(x / 9.0 + 1)) for x in range(0, w + 1, 4)] + [(w, h)], 1.4); o.putalpha(ImageChops.multiply(o.getchannel('A'), near)); o.save(os.path.join(a.out, 'mudf.webp'), quality=84, method=6)


def splat(seed, r):
    """A thrown gob of mud that has landed: a middle, arms and stray drops."""
    def build():
        rng = random.Random(seed); mb = bpy.data.metaballs.new('sp'); mb.resolution = mb.render_resolution = 0.05; mb.threshold = 0.25; o = link('sp', mb)

        def blob(x, z, q):
            e = mb.elements.new(); e.co = (x, 0, z); e.radius = q
        blob(0, 0, r)
        for i in range(9):
            t = math.pi * 2 * i / 9 + rng.uniform(-0.2, 0.2); L = r * rng.choice((0.55, 0.7, 0.85, 1.15))
            for k in range(4):
                blob(math.cos(t) * L * (0.4 + k * 0.2), math.sin(t) * L * (0.4 + k * 0.2), r * (0.62 - k * 0.09))
            blob(math.cos(t) * L * 1.12, math.sin(t) * L * 1.12, r * 0.4)
            blob(math.cos(t + 0.3) * r * 1.5, math.sin(t + 0.3) * r * 1.5, r * rng.uniform(0.1, 0.24))
        o.scale = (1, 0.35, 1); mb.materials.append(mudmat())
    return build


def shredder():
    """The office shredder's head: a dark case with a steel slot along the top; paper goes in above and out below."""
    c, dk, st = mat('c', '#2B2F3A', 0.35), mat('dk', '#0D0E12', 0.6), metal('st', '#C9D0D8', 0.2)
    rbox('b', (9.6, 1.5, 0.96), (0, 0, -0.06), c, 0.16, sub=False); rbox('lip', (9.0, 0.5, 0.14), (0, -0.55, 0.45), st, 0.05, sub=False); rbox('gap', (8.7, 0.3, 0.08), (0, -0.75, 0.47), dk, 0.03, sub=False)
    rbox('p', (3.0, 0.1, 0.46), (-2.7, -0.76, -0.1), dk, 0.06, sub=False)
    for i in range(9):
        rbox('v', (0.1, 0.12, 0.3), (-3.86 + i * 0.29, -0.82, -0.1), st, 0.03, sub=False)
    ball('r', 0.17, (3.9, -0.74, -0.05), glow(mat('r', '#FF3B2E', 0.3), 1.6)); ball('g', 0.12, (3.4, -0.74, -0.05), mat('g', '#2A5A35', 0.3))
    rbox('w', (1.5, 0.08, 0.3), (2.2, -0.76, -0.1), mat('y', '#E8AC22', 0.5), 0.05, sub=False)


def paperball():
    """A page crumpled in a fist: a ball of hard creases with ink lines still showing."""
    import bmesh
    rng = random.Random(7); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.2)
    for v in bm.verts:
        v.co *= rng.uniform(0.86, 1.05)
    me = bpy.data.meshes.new('pb'); bm.to_mesh(me); bm.free(); o = link('pb', me)
    m = mat('pp', '#F3EAD7', 0.85); me.materials.append(m)


def bin_():
    """A wire-look waste bin, seen from the front, open at the top."""
    m, r = mat('m', '#B4BECC', 0.35), metal('r', '#D9A441', 0.22)
    n = 26
    for i in range(n):
        t = 2 * math.pi * i / n; ct, stt = math.cos(t), math.sin(t)
        tube([(1.28 * ct, 1.28 * stt, 1.3), (0.95 * ct, 0.95 * stt, -1.35)], 0.045, m)
    for z, R in ((0.55, 1.19), (-0.4, 1.07)):
        bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=0.04, location=(0, 0, z), major_segments=72); bpy.context.object.data.materials.append(m)
    for z, R, q in ((1.32, 1.3, 0.1), (-1.36, 0.97, 0.09)):
        bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=q, location=(0, 0, z), major_segments=72); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(r)


def claw(shut):
    """The arcade claw on its cable: a chrome head and three jointed fingers, open or shut."""
    def build():
        bpy.context.scene.camera.data.ortho_scale = 4.4
        ch, dk, rd = metal('ch', '#D5DBE2', 0.14), metal('dk', '#3A3F47', 0.35), mat('rd', '#C0281E', 0.3)
        cyl('cb', 0.07, 9, (0, 0.1, 6.2), dk, (0, 0, 0), 0.01); cyl('nk', 0.3, 0.6, (0, 0, 2.0), ch, (0, 0, 0), 0.06); cyl('hd', 0.86, 0.62, (0, 0, 1.5), rd, (0, 0, 0), 0.14, verts=96); cyl('rg', 0.9, 0.13, (0, 0, 1.34), ch, (0, 0, 0), 0.04, verts=96); cyl('un', 0.5, 0.3, (0, 0, 1.08), dk, (0, 0, 0), 0.06)
        k = 0.0 if shut else 1.0
        for sx, y in ((-1, 0), (1, 0)):
            pts = [(sx * 0.45, y, 1.1), (sx * (1.25 + 0.45 * k), y, 0.5), (sx * (1.45 + 0.6 * k), y, -0.6), (sx * (1.0 + 0.75 * k), y, -1.7), (sx * (0.5 + 0.85 * k), y, -2.1)]
            sm = []
            for i in range(41):   # a rounded path through the joints
                t = i / 40; b = [math.comb(4, j) * t ** j * (1 - t) ** (4 - j) for j in range(5)]; sm.append(tuple(sum(b[j] * pts[j][q] for j in range(5)) for q in range(3)))
            tube(sm, 0.24, ch); ball('j', 0.32, pts[0], dk); ball('tip', 0.28, sm[-1], rd)
    return build


def plank():
    """The seesaw's board: painted wood with a steel edge and a seat pad at each end."""
    w, st = noisy('w', '#8E1B1B', '#C43A2C', 0.4, (0.3, 5, 5), 3, 0.12), metal('st', '#D9A441', 0.24)
    rbox('b', (10.8, 1.0, 0.44), (0, 0, -0.04), w, 0.08, sub=False); rbox('s', (10.9, 0.1, 0.1), (0, -0.52, 0), st, 0.03, sub=False)
    for x in (-4.4, 4.4):
        rbox('p', (1.7, 1.05, 0.16), (x, -0.03, 0.24), mat('pd', '#1F2A55', 0.6), 0.06, sub=False)


def pivot():
    """What the board rocks on."""
    st, g = metal('st', '#59616E', 0.35), metal('g', '#D9A441', 0.22)
    me = bpy.data.meshes.new('t'); me.from_pydata([(-1.25, y, -1.1) for y in (-0.5, 0.5)] + [(1.25, y, -1.1) for y in (-0.5, 0.5)] + [(0.28, y, 0.75) for y in (-0.5, 0.5)] + [(-0.28, y, 0.75) for y in (-0.5, 0.5)], [], [(0, 2, 4, 6), (1, 7, 5, 3), (0, 6, 7, 1), (2, 3, 5, 4), (4, 5, 7, 6), (0, 1, 3, 2)])
    o = link('t', me); me.materials.append(st); b = o.modifiers.new('b', 'BEVEL'); b.width, b.segments = 0.09, 3
    cyl('a', 0.4, 1.3, (0, 0, 0.72), g, bevel=0.06, verts=64); rbox('f', (3.0, 1.4, 0.22), (0, 0, -1.2), g, 0.06, sub=False)


def mound(back):
    """A molehill: back is the far rim and the dark hole, the front hides whoever is down there."""
    def build():
        import bmesh
        from mathutils import noise
        soil, turf = noisy('s', '#3A2415', '#6B4526', 0.95, (1, 1, 1), 5, 0.9), noisy('t', '#2F5A2A', '#5C9440', 0.9, (1, 1, 1), 8, 0.8)
        if back:
            o = cyl('hole', 1.42, 0.1, (0, 0, 0.35), mat('h', '#0A0604', 1.0), (0, 0, 0), 0.0, verts=64); o.scale = (1, 1, 1); o.rotation_euler = (D(72), 0, 0); o.scale = (1, 0.42, 1)
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=160, v_segments=90, radius=1)
        for v in bm.verts:
            f = noise.fractal(v.co * 3.2, 1.0, 2.0, 5); v.co = v.co * (1 + 0.09 * f); v.co.x *= 2.35; v.co.y *= 0.5; v.co.z *= 1.0
            if v.co.z > -0.2:   # the middle dips where the hole is
                v.co.z -= max(0, 1 - (v.co.x / 1.55) ** 2) * (0.62 if not back else 0.28) * (v.co.z + 0.2)
        me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); o = link('m', me); o.location = (0, 0.9 if back else -0.6, -0.55 if not back else -0.3); me.materials.append(soil)
        rng = random.Random(3)
        if not back:
            for i in range(46):   # loose clods and grass along the foot
                x = rng.uniform(-2.3, 2.3); q = ball('c', rng.uniform(0.06, 0.17), (x, -1.2, -1.15 + rng.uniform(-0.1, 0.35) * (1 - abs(x) / 2.6)), soil)
            for i in range(70):
                x = rng.uniform(-2.5, 2.5); tube([(x, -1.4, -1.35), (x + rng.uniform(-0.1, 0.1), -1.4, -1.0 + rng.uniform(-0.12, 0.12)), (x + rng.uniform(-0.3, 0.3), -1.4, -0.75 + rng.uniform(-0.2, 0.15))], 0.035, turf)
    return build


def mallet():
    """The mallet, lying level with its head at the left; the page swings it from the handle's end."""
    w, h, g = noisy('w', '#7A4A22', '#C08A4C', 0.4, (0.4, 5, 5), 3, 0.08), mat('h', '#C0281E', 0.32), metal('g', '#F2C25A', 0.2)
    cyl('hd', 1.05, 2.5, (-3.1, 0, 0), h, (0, 0, 0), 0.22, verts=96)
    for z in (-0.95, 0.95):
        cyl('bd', 1.09, 0.2, (-3.1, 0, z), g, (0, 0, 0), 0.05, verts=96)
    cyl('hn', 0.24, 6.6, (1.0, 0, 0), w, (0, D(90), 0), 0.06); ball('e', 0.34, (4.25, 0, 0), g)


def bars():
    """A cell door: round bars in a heavy frame, a lock plate on the right."""
    m, dk, br = metal('m', '#7C8794', 0.28), metal('dk', '#343A44', 0.4), metal('b', '#D9A441', 0.25)
    for z in (-2.3, 2.3):
        rbox('h', (9.2, 0.5, 0.42), (0, 0, z), dk, 0.07, sub=False)
    for x in (-4.4, 4.4):
        rbox('v', (0.42, 0.5, 5.0), (x, 0, 0), dk, 0.07, sub=False)
    for i in range(8):
        cyl('b', 0.13, 4.6, (-3.66 + i * 1.046, 0, 0), m, (0, 0, 0), 0.01)
    rbox('mid', (8.8, 0.3, 0.2), (0, -0.05, -0.2), dk, 0.05, sub=False); rbox('lk', (0.95, 0.4, 1.15), (4.0, -0.32, -0.2), br, 0.08, sub=False)
    cyl('k', 0.13, 0.1, (4.0, -0.56, -0.06), mat('k', '#120C04', 0.8), bevel=0.02); rbox('k2', (0.1, 0.1, 0.34), (4.0, -0.54, -0.28), mat('k', '#120C04', 0.8), 0.01, sub=False)


def lathe(name, prof, m, n=96):
    me = bpy.data.meshes.new(name); me.from_pydata([(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)], [], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)])
    o = link(name, me); me.materials.append(m); o.modifiers.new('s', 'SUBSURF').render_levels = 2; me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); return o


def cookie(loc, r, rot, seed):
    """A chocolate chip cookie, face towards the camera before it is turned."""
    rng = random.Random(seed); e = link('ck', None); e.location, e.rotation_euler = loc, rot
    c = cyl('c', r, r * 0.42, (0, 0, 0), noisy('dough', '#A5622B', '#DDA05A', 0.85, (1, 1, 1), 5, 0.5), bevel=r * 0.16, verts=48); c.parent = e
    ch = mat('chip', '#2E1509', 0.45)
    for i in range(7):
        t, q = i * 2.4 + rng.uniform(-0.3, 0.3), r * (0.12 if i == 0 else rng.uniform(0.42, 0.74)); b = ball('h', r * rng.uniform(0.11, 0.17), (q * math.cos(t), -r * 0.2, q * math.sin(t)), ch); b.parent = e


def jar():
    """The cookie jar with its lid off: clear glass, darker where it curves away, a heap of cookies and a note on the front."""
    bpy.context.scene.camera.data.ortho_scale = 5.0   # the frame's width: taller than wide
    g = bpy.data.materials.new('glass'); g.use_nodes = True; nt = g.node_tree; N = nt.nodes.new; out = nt.nodes['Material Output']
    p = nt.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = srgb('#CBEBFF'); p.inputs['Roughness'].default_value = 0.08
    tr, mx, lw, rp = N('ShaderNodeBsdfTransparent'), N('ShaderNodeMixShader'), N('ShaderNodeLayerWeight'), N('ShaderNodeValToRGB')
    lw.inputs['Blend'].default_value = 0.35; e = rp.color_ramp.elements; e[0].color, e[1].color = (0.07, 0.07, 0.07, 1), (0.8, 0.8, 0.8, 1); e[0].position, e[1].position = 0.25, 0.95
    nt.links.new(lw.outputs['Facing'], rp.inputs[0]); nt.links.new(rp.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(p.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs['Surface'])
    lathe('j', [(0, -3.0), (1.9, -3.0), (2.2, -2.85), (2.32, -2.5), (2.34, 0.9), (2.24, 1.6), (1.9, 2.1), (1.62, 2.35), (1.55, 2.6), (1.55, 2.85)], g)
    for z, R, r in ((2.88, 1.56, 0.1), (-2.92, 2.0, 0.09)):
        bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=(0, 0, z), major_segments=96, minor_segments=16); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(mat('rim', '#D8F1FF', 0.1))
    rng = random.Random(5); k = 0
    for z, xs in ((-2.26, (-1.55, -0.6, 0.45, 1.5)), (-1.56, (-1.35, -0.2, 0.95)), (-1.0, (-0.75, 0.5))):
        for x in xs:
            k += 1; cookie((x, rng.uniform(-0.5, 0.2), z), 0.66, (rng.uniform(-0.5, 0.5), rng.uniform(-0.5, 0.5), rng.uniform(-0.5, 0.5)), k)


def jarlid():
    """The jar's lid, red enamel with a steel rim and a round knob."""
    bpy.context.scene.camera.location.z = 0.43
    rd, st = mat('rd', '#D2372B', 0.22), metal('st', '#D9E0E8', 0.16)
    lathe('l', [(0, 0.62), (0.6, 0.6), (1.3, 0.46), (1.72, 0.2), (1.82, -0.05), (1.82, -0.3), (1.82, -0.34), (0, -0.34)], rd); cyl('r', 1.9, 0.2, (0, 0, -0.38), st, (0, 0, 0), 0.06, verts=96)
    cyl('n', 0.2, 0.3, (0, 0, 0.72), st, (0, 0, 0), 0.04); ball('k', 0.36, (0, 0, 1.0), rd)


def jararm():
    """The thief's arm in a burglar's stripes: up from the right, over, and straight down, a cookie in the glove."""
    bpy.context.scene.camera.data.ortho_scale = 5.6
    a1, a2, gl, cf = mat('a1', '#F3EEE2', 0.75), mat('a2', '#23263A', 0.75), mat('gl', '#F6C453', 0.5), mat('cf', '#C0281E', 0.5)
    pts = [(2.3, 0, -3.6 + i * 0.05) for i in range(96)] + [(0.2 + 2.1 * math.cos(math.pi * i / 80), 0, 1.2 + 2.1 * math.sin(math.pi * i / 80)) for i in range(81)] + [(-1.9, 0, 1.2 - i * 0.05) for i in range(1, 47)]
    n = 9
    for i in range(0, len(pts) - 1, n):
        tube(pts[i:i + n + 1], 0.46, a2 if (i // n) % 2 else a1)
    cyl('cuff', 0.58, 0.42, (-1.9, 0, -1.1), cf, (0, 0, 0), 0.12, verts=64)
    cookie((-1.9, -0.28, -2.55), 0.68, (0.1, 0, 0), 21)
    p = ball('palm', 0.62, (-1.9, 0.05, -1.72), gl); p.scale = (1, 0.72, 0.92)
    for x, L in ((-0.44, 0.62), (-0.15, 0.78), (0.15, 0.78), (0.44, 0.62)):
        tube([(-1.9 + x, -0.3, -1.75), (-1.9 + x * 1.15, -0.62, -2.0), (-1.9 + x * 1.15, -0.72, -2.0 - L * 0.5)], 0.165, gl); ball('f', 0.166, (-1.9 + x * 1.15, -0.72, -2.0 - L * 0.5), gl)
    tube([(-1.4, 0, -1.7), (-1.08, -0.2, -2.1), (-1.16, -0.4, -2.5)], 0.18, gl); ball('t', 0.182, (-1.16, -0.4, -2.5), gl)


os.makedirs(a.out, exist_ok=True)
shoot('hook', 1500, 330, hook); shoot('jaw', 1400, 380, jaw); shoot('bale', 260, 250, bale)
shoot('seal', 300, 300, seal); shoot('stamp', 300, 400, stamp); shoot('flap', 640, 72, flap)
shoot('house', 1060, 520, house); split_house()
shoot('gavel', 860, 270, gavel); shoot('block', 310, 80, block); shoot('desk', 1300, 80, desk)
shoot('paddle', 240, 370, paddle('#EFE4CC', '#8E1B1B')); shoot('paddle-win', 240, 370, paddle('#F5C451', '#FFE39A'))
shoot('rope', 1200, 44, rope); shoot('mud', 1100, 220, mud); split_mud(); shoot('splat1', 300, 280, splat(5, 0.72)); shoot('splat2', 220, 210, splat(11, 0.5))
shoot('shredder', 1000, 124, shredder); shoot('ball', 260, 260, paperball); shoot('bin', 280, 300, bin_)
shoot('claw', 440, 900, claw(False)); shoot('claw-shut', 440, 900, claw(True)); shoot('plank', 1120, 80, plank); shoot('pivot', 320, 270, pivot)
shoot('mound-b', 520, 200, mound(True)); shoot('mound', 520, 260, mound(False)); shoot('mallet', 920, 270, mallet); shoot('bars', 940, 520, bars)
shoot('jar', 500, 640, jar); shoot('jar-lid', 400, 200, jarlid); shoot('jar-arm', 560, 740, jararm)
