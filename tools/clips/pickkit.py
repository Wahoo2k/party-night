# The pictures on the big two-way buttons on phones (22 Dec, Tom okayed the ideas from the Sizzle or Fizzle review): one
# object per choice, taken from the game's own set where it has one (Real or Rubbish's diamond and bin, Hint Squad's
# torches). Rendered once, transparent, 360 px; js/pick2.js puts them on the buttons.
# Run:  python3 tools/clips/pickkit.py --out art/pick [--samples 40] [--only diamond,bin]   (needs bpy)
import argparse, math, os, sys
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *   # noqa: E402,F403
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('--out', default='art/pick'); ap.add_argument('--samples', type=int, default=40); ap.add_argument('--only', default='')
a = ap.parse_args(sys.argv[1:]); os.makedirs(a.out, exist_ok=True); D = math.radians


def shine(name, col, rough=.3, metal=0., emit=.05):
    m = mat(name, col, rough); p = m.node_tree.nodes['Principled BSDF']; p.inputs['Metallic'].default_value = metal
    p.inputs['Emission Color'].default_value = srgb(col); p.inputs['Emission Strength'].default_value = emit; return m


def cone(nm, r, h, loc, m, rot=(0, 0, 0), parent=None, r2=0, verts=48, smooth=True):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.object; o.data.materials.append(m)
    if smooth: bpy.ops.object.shade_auto_smooth(angle=D(40))
    if parent: o.parent = parent
    return o


def torus(nm, R, r, loc, m, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=72, minor_segments=20)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    if parent: o.parent = parent
    return o


def cap(p, q, r, m, parent):
    """A rounded stick from p to q."""
    p, q = Vector(p), Vector(q); d = q - p
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=max(d.length, .01), vertices=40, location=(p + q) / 2); o = bpy.context.object
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); bpy.ops.object.shade_smooth(); o.data.materials.append(m); o.parent = parent
    ball('c', r, p, m, parent); ball('c', r, q, m, parent)


def shoot(name, build, world=.6, tilt=(0, 0, 0), size=3.6):
    if a.only and name not in a.only.split(','): return
    sc = reset((1, 1)); cam = sc.camera; cam.data.type = 'ORTHO'; cam.data.ortho_scale = size; cam.location = (0, -13, 2.6); cam.rotation_euler = (D(90) - math.atan2(2.6, 13), 0, 0)
    t = link('look', None)
    light('key', (-4, -7, 7), 1050, '#FFF1E0', 5, t); light('fill', (6, -8, 0), 300, '#C9D2FF', 6, t); light('rim', (2, 6, 6), 900, '#FFE2B0', 4, t)
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#7a7690'); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = world
    g = link('g', None); build(g); g.rotation_mode = 'XYZ'; g.rotation_euler = [D(x) for x in tilt]
    r = sc.render; r.engine = 'CYCLES'; r.resolution_percentage = 100; r.resolution_x = r.resolution_y = 360; r.film_transparent = True
    sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.max_bounces = a.samples, True, 6
    sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
    f = '/tmp/pick-%s.png' % name; r.filepath = f; bpy.ops.render.render(write_still=True)
    im = Image.open(f); b = im.split()[3].point(lambda v: 255 * (v > 12)).getbbox(); im = im.crop(b); s = max(im.size); o = Image.new('RGBA', (s, s)); o.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    o.resize((320, 320), Image.LANCZOS).save(os.path.join(a.out, name + '.webp'), quality=88, method=6)


GOLDM = lambda: shine('gold', '#F6B93A', .22, .75, .16)


def diamond(g):
    m = shine('gem', '#9FE4FF', .04, .15, .22); m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = 1
    cone('c', 1.25, .5, (0, 0, .75), m, (0, 0, 0), g, .72, 8, False); cone('p', 1.25, 1.35, (0, 0, -.175), m, (math.pi, 0, 0), g, 0, 8, False)
    c = shine('cush', '#C81E4A', .8); o = ball('cu', 1.35, (0, 0, -1.0), c, g); o.scale = (1.1, .8, .3)
    for x in (-1, 1): ball('t', .16, (x * 1.45, 0, -1.0), GOLDM(), g)


def bin_(g):
    z, d = shine('zinc', '#8FA08E', .34, .55, .05), shine('dk', '#2B3230', .6)
    cone('b', .82, 1.9, (0, 0, -.35), z, (0, 0, 0), g, 1.02)
    for i in range(18):
        an = i * 2 * math.pi / 18; o = rbox('rb', (.07, .07, 1.6), (math.cos(an) * .95, math.sin(an) * .95, -.35), z, .03, g, False); o.rotation_euler = (0, D(6) * 0, an)
    torus('r', 1.03, .07, (0, 0, .6), z, parent=g); torus('r2', .84, .06, (0, 0, -1.28), z, parent=g); cyl('in', .95, .04, (0, 0, .58), d, (0, 0, 0), 0, g)
    for x in (-1, 1): torus('h', .2, .05, (x * 1.12, 0, .1), d, (0, math.pi / 2, 0), g)
    l = link('lid', None); l.parent = g; l.location = (.35, .1, 1.12); l.rotation_euler = (D(-10), D(24), 0); o = ball('l', 1.08, (0, 0, 0), z, l); o.scale = (1, 1, .25); torus('lr', 1.08, .06, (0, 0, 0), z, parent=l); torus('lh', .22, .055, (0, 0, .28), d, (math.pi / 2, 0, 0), l)
    y = shine('fish', '#EDE7CF', .5); cap((-.55, -.35, .5), (-.8, -.35, 1.25), .05, y, g)
    for k in range(3): cap((-.82 - .02 * k + .02, -.35, .75 + k * .17), (-.42 - .06 * k, -.35, .82 + k * .17), .035, y, g)
    ball('fh', .17, (-.84, -.35, 1.4), y, g)


def house(side):
    def f(g):
        warm = side < 0; br, mo = shine('brick', '#D2532F' if warm else '#8C5A86', .75), shine('mortar', '#F0D9BC' if warm else '#C6BEDA', .9); rf = shine('roof', '#5B2A2A' if warm else '#33406E', .6)
        rbox('w', (1.9, 1.2, 1.7), (0, .12, -.5), mo, .04, g, False)
        for r in range(8):
            for c in range(-3, 4):
                x = c * .42 + (.21 if r % 2 else 0)
                if abs(x) < .92: rbox('b', (.36, .1, .17), (x, -.5, -1.23 + r * .212), br, .035, g, False)
        for q in (-1, 1):
            o = rbox('rf', (1.5, 1.5, .16), (q * .56, .05, .72), rf, .05, g, False); o.rotation_euler = (0, D(q * 38), 0)
        me = bpy.data.meshes.new('gb'); me.from_pydata([(-.95, -.46, .33), (.95, -.46, .33), (0, -.46, 1.12)], [], [(0, 1, 2)]); o = link('gb', me); o.data.materials.append(mo); o.parent = g
        rbox('ch', (.3, .3, .8), (-.55 if warm else .55, .3, 1.15), br, .04, g, False)
        rbox('fr', (.86, .1, .86), (0, -.58, -.3), shine('fr', '#FFF4DE', .5), .05, g, False); rbox('gl', (.68, .1, .68), (0, -.61, -.3), shine('gl', '#FFD23E' if warm else '#63D8FF', .3, 0, 1.6), .03, g, False)
        for s, l in (((.06, .1, .7), 0), ((.7, .1, .06), 0)): rbox('m', s, (0, -.66, -.3), shine('fr2', '#FFF4DE', .5), .02, g, False)
    return f


def padlock(op):
    def f(g):
        b = shine('body', '#2FB46C' if op else '#D63A34', .28, .25, .1); s = shine('steel', '#D5DCE6', .2, .8, .06); k = shine('hole', '#1A1520', .6)
        rbox('b', (1.9, .8, 1.5), (0, 0, -.6), b, .22, g); rbox('p', (1.35, .1, .95), (0, -.4, -.6), GOLDM(), .1, g, False)
        cyl('k', .17, .1, (0, -.5, -.5), k, parent=g); rbox('k2', (.14, .1, .42), (0, -.5, -.75), k, .03, g, False)
        h = link('sh', None); h.parent = g; h.location = (.55 if op else 0, 0, .15 if op else 0); h.rotation_euler = (0, 0, D(0))
        x0 = -.55; pts = [(x0 + .55 - .55 * math.cos(t), 0, .75 + .55 * math.sin(t)) for t in [i * math.pi / 56 for i in range(57)]]
        L = [(-.55, 0, -.05)] + pts + [(.55, 0, .45 if op else -.05)]
        for p, q in zip(L, L[1:]): cap(p, q, .16, s, h)
        if op: h.location = (0, 0, .28); h.rotation_euler = (0, D(0), D(-32))
    return f


def torch(on):
    def f(g):
        b = shine('b', '#F2B02E' if on else '#5E6478', .35, .1, .08); h = shine('h', '#23242E', .4); s = shine('s', '#DDE3EA', .2, .8)
        cone('hd', .42, .75, (0, 0, .35), b, parent=g, r2=.8); cyl('bd', .42, 1.5, (0, 0, -.75), b, (0, 0, 0), .06, g); torus('r', .8, .1, (0, 0, .74), s, parent=g); torus('r2', .43, .06, (0, 0, -.02), h, parent=g); cyl('e', .44, .2, (0, 0, -1.5), h, (0, 0, 0), .05, g)
        rbox('sw', (.2, .12, .42), (0, -.42, -.5), shine('sw', '#E8413A' if on else '#22232C', .4), .06, g, False)
        cyl('l', .74, .06, (0, 0, .76), shine('l', '#FFF6CF' if on else '#39405A', .1, 0, 3.0 if on else .02), (0, 0, 0), 0, g)
        if on:
            y = shine('ray', '#FFE27A', .4, 0, 1.3)
            for q in range(-2, 3): cap((q * .42, 0, 1.12 - abs(q) * .06), (q * .72, 0, 1.75 - abs(q) * .16), .075, y, g)
        else:
            z = shine('zz', '#8C93AE', .5)
            for i, (x, y_, s_) in enumerate(((.15, 1.15, .3), (.62, 1.55, .42))):
                for p, q in (((0, 0), (1, 0)), ((1, 0), (0, -1)), ((0, -1), (1, -1))): cap((x + p[0] * s_, 0, y_ + p[1] * s_), (x + q[0] * s_, 0, y_ + q[1] * s_), .045, z, g)
    return f


def bulb(on):
    def f(g):
        gl = shine('g', '#FFD64A' if on else '#6B7390', .08, 0, 1.0 if on else .04); br = shine('br', '#B98A3C' if on else '#7C8396', .3, .8)
        ball('b', 1.0, (0, 0, .35), gl, g); cone('n', .52, .6, (0, 0, -.72), gl, (0, 0, 0), g, .82)
        cyl('c', .46, .55, (0, 0, -1.2), br, (0, 0, 0), .05, g)
        for i in range(3): torus('t', .47, .06, (0, 0, -1.02 - i * .18), br, (D(5), 0, 0), g)
        ball('e', .22, (0, 0, -1.5), shine('e', '#22232C', .5), g)
        if on:
            y = shine('ray', '#FFE27A', .4, 0, 1.2)
            for i in range(-3, 4):
                an = D(90 + i * 33); cap((math.cos(an) * 1.3, 0, .35 + math.sin(an) * 1.3), (math.cos(an) * 1.62, 0, .35 + math.sin(an) * 1.62), .08, y, g)
        else:
            k = shine('q', '#FFFFFF', .5, 0, .4); o = word('q', '?', 1.5, (0, -1.02, .3), k, .05); o.parent = g
    return f


def tick(g):
    m = shine('t', '#33C173', .25, .1, .16); cap((-1.0, 0, -.1), (-.3, 0, -.85), .34, m, g); cap((-.3, 0, -.85), (1.1, 0, .95), .34, m, g)


def cross(g):
    m = shine('t', '#E8413A', .25, .1, .16); cap((-.85, 0, -.85), (.85, 0, .85), .34, m, g); cap((-.85, 0, .85), (.85, 0, -.85), .34, m, g)


def thumb(up):
    def f(g):
        m = shine('s', '#33B26E' if up else '#D9453C', .5, 0, .1); c = shine('c', '#F6EAD2', .6); h = link('h', None); h.parent = g
        rbox('palm', (.95, .8, 1.3), (-.12, .05, -.25), m, .3, h)
        for i in range(4): cap((-.25, -.42, .22 - i * .33), (.55, -.42, .22 - i * .33), .19, m, h)
        cap((-.42, -.1, .25), (-.12, -.15, 1.25), .24, m, h)
        rbox('cuff', (.55, .95, 1.35), (-.95, .05, -.28), c, .14, h); cyl('bt', .09, .06, (-.95, -.46, -.28), GOLDM(), parent=h)
        h.location = (.2, 0, 0)
        if not up: h.rotation_euler = (math.pi, 0, 0)
    return f


def hand(up):
    def f(g):
        m = shine('g', '#F2B63A' if up else '#7E86A0', .3, .55, .1); h = link('h', None); h.parent = g
        rbox('palm', (1.0, .42, 1.0), (0, 0, 0), m, .2, h)
        for k, (x, L) in enumerate(((-.38, .75), (-.13, .95), (.13, .9), (.38, .68))): cap((x, 0, .4), (x * 1.25, 0, .4 + L), .135, m, h)
        cap((.42, 0, -.15), (.92, -.05, .4), .15, m, h); rbox('arm', (.68, .4, .9), (0, 0, -.8), m, .16, h); rbox('cf', (.95, .55, .35), (0, 0, -1.2), shine('cf', '#7B2FD0' if up else '#3C4260', .6), .1, h)
        if not up: h.rotation_euler = (math.pi, 0, 0)
    return f


def arrow(up):
    def f(g):
        m = shine('a', '#F6B93A' if up else '#7E5BF0', .25, .35, .16); h = link('h', None); h.parent = g
        me = bpy.data.meshes.new('ar'); P = [(-.45, -1.3), (.45, -1.3), (.45, .05), (1.15, .05), (0, 1.35), (-1.15, .05), (-.45, .05)]
        me.from_pydata([(x, y, z) for y in (-.3, .3) for x, z in P], [], [tuple(range(7)), tuple(range(13, 6, -1))] + [(i, i + 7, (i + 1) % 7 + 7, (i + 1) % 7) for i in range(7)]); o = link('ar', me); o.data.materials.append(m); o.parent = h
        b = o.modifiers.new('b', 'BEVEL'); b.width, b.segments = .14, 6
        for q in me.polygons: q.use_smooth = True
        if not up: h.rotation_euler = (0, math.pi, 0)
    return f


for nm, fn, tl in (('diamond', diamond, (0, 0, 0)), ('bin', bin_, (0, 0, 0)), ('house-y', house(-1), (0, 0, 14)), ('house-n', house(1), (0, 0, -14)), ('lock', padlock(False), (0, -6, 14)), ('unlock', padlock(True), (0, 6, -14)),
                   ('torch-on', torch(True), (-12, 14, 0)), ('torch-off', torch(False), (-12, 14, 0)), ('bulb-on', bulb(True), (0, 0, 0)), ('bulb-off', bulb(False), (0, 0, 0)), ('tick', tick, (0, 0, 14)), ('cross', cross, (0, 0, -14)),
                   ('thumb-up', thumb(True), (0, -6, 12)), ('thumb-down', thumb(False), (0, -6, 12)), ('hand-up', hand(True), (0, 6, 12)), ('hand-down', hand(False), (0, 6, 12)), ('arrow-up', arrow(True), (0, 0, 20)), ('arrow-down', arrow(False), (0, 0, -20))):
    shoot(nm, fn, tilt=tl, size={'torch-on': 4.6, 'bulb-on': 4.2}.get(nm, 3.6))
