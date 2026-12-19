# Out You Go's (was Heckle Row) rendered pictures and clips (17 Dec, Tom: Blender art for the new games). Same kit and look as
# tools/clips/scenes.py and cookiejar.py; a file of its own so the new games don't all edit one.
#
#   stage      still: the empty show stage (a row of lit podiums under spotlights)  -> art/knockout-art.jpg
#   hero       still: the full jar of gold stars on the stage                       -> art/knockout-box.jpg (box, picture)
#   jar        still on a see-through ground, --fill 0..3: the jar as it fills     -> art/knockout/jar-<n>.webp
#   knkduel    two podiums slide in and the jar lands between them (the final duel)                54 frames
#   knkchamp   the jar shudders, its lid pops and the gold stars fountain out (the champion)       66 frames
#
# Run (cloud: pip install bpy fonttools brotli):
#   python3 tools/clips/knockout.py -- --clip stage --out /tmp/knk/stage --cpu
#   python3 tools/clips/knockout.py -- --clip jar --fill 2 --out /tmp/knk/jar2 --cpu
#   python3 tools/clips/knockout.py -- --clip knkchamp --out /tmp/knk/knkchamp --bg /tmp/knk/bg.png --cpu
#   tools/clips/encode.sh /tmp/knk/knkchamp art/clips/knkchamp.mp4
# --bg (clips only): the stage still, darkened a little (1920x1080), so each frame only renders what moves.
import argparse, math, os, random, sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *   # noqa: E402,F403

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ap = argparse.ArgumentParser()
ap.add_argument('--clip', required=True)
ap.add_argument('--out', required=True)
ap.add_argument('--bg', default=None)
ap.add_argument('--fill', type=int, default=3)
ap.add_argument('--samples', type=int, default=16)
ap.add_argument('--still', type=int, default=None)
ap.add_argument('--cpu', action='store_true')
ap.add_argument('--res', type=int, default=100)
a = ap.parse_args(argv)
random.seed(23)
LEN = {'stage': 1, 'hero': 1, 'jar': 1, 'knkduel': 54, 'knkchamp': 66}
STILL = a.clip in ('stage', 'hero', 'jar')
sc = reset((0, LEN[a.clip] - 1))
G = 9.0
FLOOR = -2.05
ORANGE, AMBER, NIGHT, INK = '#FF9A3D', '#FFD76A', '#111A45', '#0A102E'


def star_mesh():
    """A plump five-point star, about 1 across."""
    verts, faces = [], []
    for side in (0.5, -0.5):
        for i in range(10):
            r = 0.5 if i % 2 == 0 else 0.22
            ang = math.pi / 2 + i * math.pi / 5
            verts.append((math.cos(ang) * r, side * 0.34, math.sin(ang) * r))
    faces.append(tuple(range(10))); faces.append(tuple(range(19, 9, -1)))
    for i in range(10):
        j = (i + 1) % 10
        faces.append((i, j, 10 + j, 10 + i))
    me = bpy.data.meshes.new('star'); me.from_pydata(verts, [], faces)
    return me


_star = None


def star(name, size, loc, m, rot=(0, 0, 0)):
    global _star
    if _star is None:
        _star = star_mesh()
    o = link(name, _star)
    o.location = loc; o.scale = (size,) * 3; o.rotation_mode = 'XYZ'; o.rotation_euler = rot
    b = o.modifiers.new('bevel', 'BEVEL'); b.width, b.segments, b.limit_method = 0.06, 3, 'NONE'
    if not o.data.materials:
        o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = False
    return o


def gold():
    m = mat('gold', '#FFB400', 0.3)
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Metallic'].default_value = 0.2
    p.inputs['Emission Color'].default_value = srgb('#FFA200'); p.inputs['Emission Strength'].default_value = 0.55
    return m


def emit(name, hexcol, strength):
    return flat_mat(name, hexcol, strength)


JAR_R, JAR_H = 1.05, 2.2


def jar(base, fill=3, with_lid=True):
    """The glass jar standing on z = base.z, its lid, and its stars. Returns (glass parts, lid, stars)."""
    x, y, z = base
    glass = mat('glass', '#D6F2FF', 0.05, alpha=0.09)
    rim_m = mat('rimglass', '#F0FAFF', 0.1, alpha=0.5)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=JAR_R, depth=JAR_H, end_fill_type='NOTHING', location=(x, y, z + JAR_H / 2))
    body = bpy.context.object; body.name = 'jarbody'; body.data.materials.append(glass); bpy.ops.object.shade_smooth()
    body.modifiers.new('solid', 'SOLIDIFY').thickness = 0.05
    bottom = cyl('jarbottom', JAR_R, 0.1, (x, y, z + 0.05), rim_m, rot=(0, 0, 0), bevel=0.03)
    bpy.ops.mesh.primitive_torus_add(major_radius=JAR_R, minor_radius=0.075, location=(x, y, z + JAR_H), major_segments=64, minor_segments=12)
    rim = bpy.context.object; rim.name = 'jarrim'; rim.data.materials.append(rim_m); bpy.ops.object.shade_smooth()
    parts = [body, bottom, rim]
    lid = None
    if with_lid:
        lid = link('lid', None); lid.location = (x, y, z + JAR_H + 0.16); lid.rotation_mode = 'XYZ'
        lm, ld = mat('lid', ORANGE, 0.35), mat('lidd', '#B8521A', 0.4)
        cyl('lidbase', JAR_R + 0.1, 0.28, (0, 0, 0), lm, rot=(0, 0, 0), bevel=0.08, parent=lid)
        cyl('lidtop', JAR_R - 0.25, 0.2, (0, 0, 0.22), ld, rot=(0, 0, 0), bevel=0.08, parent=lid)
        ball('knob', 0.18, (0, 0, 0.42), gold(), lid)
    g = bpy.data.materials.get('gold') or gold()
    stars = []
    layers = (1, 3, 5, 7)[fill]
    n = 0
    for layer in range(layers):
        zz = z + 0.3 + layer * 0.27
        for k in range(7):
            ang = k * 2 * math.pi / 7 + layer * 0.9; rr = (0.68 if k % 2 else 0.3) + random.uniform(-0.06, 0.06)
            stars.append(star('st%d' % n, random.uniform(0.44, 0.56), (x + math.cos(ang) * rr, y + math.sin(ang) * rr, zz + random.uniform(-0.05, 0.05)), g,
                              (random.uniform(-0.6, 0.6), random.uniform(0, 6.2), random.uniform(-0.5, 0.5))))
            n += 1
    return parts, lid, stars


def podium(name, loc, r=0.8, h=0.7, lit=True):
    """A low round podium with a glowing band. Parent empty at its foot."""
    e = link(name, None); e.location = loc; e.rotation_mode = 'XYZ'
    cyl(name + 'b', r, h, (0, 0, h / 2), mat(name + 'm', '#1B2660', 0.35), rot=(0, 0, 0), bevel=0.05, parent=e)
    cyl(name + 'r', r + 0.04, 0.1, (0, 0, h - 0.12), emit(name + 'e', ORANGE if lit else '#5562a8', 2.2 if lit else 0.6), rot=(0, 0, 0), bevel=0.02, parent=e)
    cyl(name + 't', r - 0.08, 0.04, (0, 0, h + 0.01), mat(name + 'tm', '#2A3A8C', 0.2), rot=(0, 0, 0), bevel=0.01, parent=e)
    return e


def beam(name, top, foot, width, col='#FFE9B8', strength=0.5):
    """A soft cone of light from a lamp at `top` to a pool at `foot` (a card facing the camera, added onto the scene)."""
    top, foot = Vector(top), Vector(foot)
    d = foot - top; L = d.length
    side = Vector((1, 0, 0)) * width
    verts = [tuple(top - side * 0.08), tuple(top + side * 0.08), tuple(foot + side), tuple(foot - side)]
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name='uv')
    for i, u in enumerate((0, 1, 1, 0)):
        uv.data[i].uv = (u, 0)
    o = link(name, me)
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); add = nt.nodes.new('ShaderNodeAddShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = srgb(col)
    geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(geo.outputs['Position'], sep.inputs[0])
    rng = nt.nodes.new('ShaderNodeMapRange'); rng.inputs['From Min'].default_value = foot.z; rng.inputs['From Max'].default_value = top.z
    rng.inputs['To Min'].default_value = 0.12; rng.inputs['To Max'].default_value = 1.0
    nt.links.new(sep.outputs['Z'], rng.inputs['Value'])
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = strength
    # soft sides: brightest down the middle of the cone, nothing at its edges
    uvn = nt.nodes.new('ShaderNodeUVMap'); su = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(uvn.outputs[0], su.inputs[0])
    one = nt.nodes.new('ShaderNodeMath'); one.operation = 'SUBTRACT'; one.inputs[0].default_value = 1.0; nt.links.new(su.outputs['X'], one.inputs[1])
    uu = nt.nodes.new('ShaderNodeMath'); uu.operation = 'MULTIPLY'; nt.links.new(su.outputs['X'], uu.inputs[0]); nt.links.new(one.outputs[0], uu.inputs[1])
    pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.4; nt.links.new(uu.outputs[0], pw.inputs[0])
    m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = 7.0; nt.links.new(pw.outputs[0], m2.inputs[0])
    m3 = nt.nodes.new('ShaderNodeMath'); m3.operation = 'MULTIPLY'; nt.links.new(m2.outputs[0], m3.inputs[0]); nt.links.new(rng.outputs[0], m3.inputs[1])
    nt.links.new(m3.outputs[0], mul.inputs[0]); nt.links.new(mul.outputs[0], em.inputs['Strength'])
    nt.links.new(tr.outputs[0], add.inputs[0]); nt.links.new(em.outputs[0], add.inputs[1]); nt.links.new(add.outputs[0], out.inputs['Surface'])
    o.data.materials.append(m); no_light(o)
    return o


def spot(name, loc, target, energy, col='#FFE2B0', size=0.9, blend=0.6):
    l = bpy.data.lights.new(name, 'SPOT'); l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = energy, srgb(col)[:3], size, blend, 0.4
    o = link(name, l); o.location = loc
    t = link(name + 't', None); t.location = target
    c = o.constraints.new('TRACK_TO'); c.target = t; c.track_axis, c.up_axis = 'TRACK_NEGATIVE_Z', 'UP_Y'
    return o


def flash(name, loc, col, r, f, dur=12, strength=1.4):
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1, fill_type='TRIFAN', location=loc, rotation=(math.radians(90), 0, 0))
    o = bpy.context.object; o.name = name; o.data.materials.append(glow_mat(name, col, strength)); no_light(o)
    key(o, f - 1, scale=(0.001,) * 3); key(o, f + 2, scale=(r,) * 3); key(o, f + dur, scale=(0.001,) * 3)
    ease_all(o)
    return o


def rays(name, loc, R, col=GOLD, strength=0.14, n=18, width=0.16):
    verts, faces = [(0, 0, 0)], []
    for i in range(n):
        a0 = (i - width) * 2 * math.pi / n; a1 = (i + width) * 2 * math.pi / n
        verts += [(math.cos(a0), 0, math.sin(a0)), (math.cos(a1), 0, math.sin(a1))]
        faces.append((0, 1 + 2 * i, 2 + 2 * i))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    o = link(name, me); o.location = loc; o.scale = (R, R, R)
    o.data.materials.append(glow_mat(name, col, strength, 'ray')); no_light(o)
    o.rotation_mode = 'XYZ'
    return o


def throw(o, f0, v, spin, end):
    p0 = o.location.copy(); r0 = Vector(o.rotation_euler)
    key(o, f0, location=p0, rotation_euler=tuple(r0))
    for f in range(f0 + 2, end + 1, 2):
        t = (f - f0) / FPS
        key(o, f, location=p0 + v * t + Vector((0, 0, -0.5 * G * t * t)), rotation_euler=tuple(r0 + spin * t))
    ease_all(o, 'LINEAR')


def stage_set(podiums=True):
    """The whole stage: glossy floor, dark back wall with a marquee arch of bulbs, a row of podiums, spotlights."""
    w = sc.world.node_tree.nodes['Background']; w.inputs['Color'].default_value = srgb('#1a1f55'); w.inputs['Strength'].default_value = 0.25
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 4, FLOOR)); fl = bpy.context.object; fl.scale = (60, 40, 1)
    fm = mat('floor', '#0E1640', 0.16); fl.data.materials.append(fm)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 11, 4), rotation=(math.radians(90), 0, 0)); wl = bpy.context.object; wl.scale = (70, 22, 1)
    wl.data.materials.append(mat('wall', '#0D1338', 0.8))
    # a raised round stage
    cyl('riser', 7.6, 0.22, (0, 3.2, FLOOR + 0.11), mat('riser', '#18225C', 0.3), rot=(0, 0, 0), bevel=0.06, verts=96)
    cyl('riserglow', 7.66, 0.06, (0, 3.2, FLOOR + 0.12), emit('riserg', ORANGE, 1.6), rot=(0, 0, 0), bevel=0, verts=96)
    # marquee arch of warm bulbs on the back wall
    bulb = emit('bulb', '#FFE2A0', 5.0)
    for i in range(41):
        t = i / 40; ang = math.pi * (1 - t)
        ball('bulb%d' % i, 0.14, (math.cos(ang) * 8.6, 10.8, FLOOR + 0.4 + math.sin(ang) * 6.6), bulb)
    for i in range(33):
        t = i / 32; ang = math.pi * (1 - t)
        ball('bulbi%d' % i, 0.1, (math.cos(ang) * 7.5, 10.8, FLOOR + 0.4 + math.sin(ang) * 5.6), emit('bulbi%d' % i, ORANGE, 3.0))
    # soft colour on the wall inside the arch
    light('wash', (0, 7.5, 0.5), 1500, '#5B4BD6', 5, wl)
    xs = (-6.3, -4.2, -2.1, 0, 2.1, 4.2, 6.3)
    if podiums:
        for i, x in enumerate(xs):
            yy = 4.6 - 0.035 * x * x
            podium('pod%d' % i, (x, yy, FLOOR + 0.22), 0.72, 0.62)
            spot('sp%d' % i, (x * 0.7, yy - 1.5, 7.5), (x, yy, FLOOR + 0.6), 2600, '#FFE2B0', 0.5)
            beam('beam%d' % i, (x * 0.55, yy + 0.4, 7.4), (x, yy + 0.4, FLOOR + 0.85), 0.95, '#FFE9B8', 0.22 if i % 2 else 0.3)
    light('front', (0, -9, 5), 500, '#C9C4FF', 8, fl)


def stage():
    stage_set()
    cam = sc.camera; cam.location = (0, CAM_Y, 1.3); cam.rotation_euler = (math.radians(86), 0, 0)


def hero():
    stage_set(podiums=False)
    base = Vector((0, 2.4, FLOOR + 0.22))
    podium('center', base, 1.45, 0.9)
    jar((0, 2.4, FLOOR + 0.22 + 0.9), 3)
    for i, x in enumerate((-5.4, -3.1, 3.1, 5.4)):
        yy = 4.8 - 0.03 * x * x
        podium('pod%d' % i, (x, yy, FLOOR + 0.22), 0.72, 0.62)
        beam('beam%d' % i, (x * 0.62, yy + 0.4, 6.6), (x, yy + 0.4, FLOOR + 0.9), 0.75, '#FFE9B8', 0.26)
        spot('sp%d' % i, (x * 0.7, yy - 1.5, 7.5), (x, yy, FLOOR + 0.6), 2200, '#FFE2B0', 0.5)
    spot('key', (-2.5, -4, 8), (0, 2.4, 0.2), 9000, '#FFF1E0', 0.55)
    spot('key2', (3.5, -3, 7), (0, 2.4, 0.2), 5000, '#FFD9A0', 0.55)
    light('rim', (0, 7, 4), 1500, '#9FF5E6', 4, bpy.data.objects['center'])
    beam('beamc', (0, 2.9, 7.2), (0, 2.9, FLOOR + 1.0), 2.0, '#FFE9B8', 0.3)
    g = bpy.data.materials['gold']
    for i, (x, y, r) in enumerate(((-2.3, 0.9, 0.3), (2.0, 0.6, 1.1), (-1.5, -0.2, 2.0), (2.7, 1.6, 0.2), (0.9, -0.5, 2.6))):
        star('fs%d' % i, 0.5, (x, y, FLOOR + 0.31), g, (math.radians(90), 0, r))
    cam = sc.camera; cam.location = (0, CAM_Y, 0.9); cam.rotation_euler = (math.radians(87.5), 0, 0); cam.data.lens = 62


def jar_only():
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.9
    t = link('look', None); t.location = (0, 0, 0)
    light('key', (-4, -8, 6), 1300, '#FFF1E0', 6, t); light('fill', (6, -7, 0), 500, '#C9C4FF', 6, t); light('rim', (0, 5, 5), 900, '#FFD9A0', 4, t)
    jar((0, 0, -1.25), a.fill)
    cam = sc.camera; cam.location = (0, CAM_Y, 1.2); cam.rotation_euler = (math.radians(84.5), 0, 0); cam.data.lens = 150


def clip_set():
    """What the clips share: the stage picture behind, a real riser to stand on, lights."""
    backdrop(a.bg)
    cyl('riser', 7.6, 0.22, (0, 3.2, FLOOR + 0.11), mat('riser', '#18225C', 0.3), rot=(0, 0, 0), bevel=0.06, verts=96)
    spot('key', (-2.5, -6, 8), (0, 1.5, -0.4), 12000, '#FFF1E0', 0.7)
    spot('key2', (3.5, -5, 7), (0, 1.5, -0.4), 7000, '#FFD9A0', 0.7)
    t = link('look', None); t.location = (0, 1.5, 0)
    light('fill', (0, -9, 1), 350, '#C9C4FF', 8, t); light('rim', (0, 6, 4), 1200, '#FFD9A0', 4, t)


def knkduel():
    clip_set()
    z0 = FLOOR + 0.22
    for name, sx in (('podl', -1), ('podr', 1)):
        p = podium(name, (sx * 3.3, 1.5, z0), 1.0, 0.8)
        key(p, 0, location=(sx * 9.5, 1.5, z0)); key(p, 11, location=(sx * 3.05, 1.5, z0)); key(p, 15, location=(sx * 3.4, 1.5, z0)); key(p, 19, location=(sx * 3.3, 1.5, z0))
        key(p, 53, location=(sx * 3.3, 1.5, z0)); ease_all(p)
        b = beam('beam' + name, (sx * 2.2, 1.9, 7.0), (sx * 3.3, 1.9, z0 + 1.0), 1.15, '#FFE9B8', 0.42)
        key(b, 17, scale=(1, 1, 0.001)); key(b, 21, scale=(1, 1, 1)); ease_all(b)
        b.location = (0, 0, 0)
    c = podium('center', (0, 2.0, z0), 1.25, 1.25)
    parts, lid, stars = jar((0, 2.0, z0 + 1.25), 3)
    grp = link('jargrp', None); grp.location = (0, 0, 0)
    for o in parts + stars + [lid, c]:
        o.parent = grp
    key(grp, 0, location=(0, 0, 8.5)); key(grp, 14, location=(0, 0, 8.5)); key(grp, 23, location=(0, 0, -0.05)); key(grp, 27, location=(0, 0, 0.22)); key(grp, 31, location=(0, 0, 0))
    key(grp, 53, location=(0, 0, 0)); ease_all(grp)
    flash('land', Vector((0, 0.6, z0 + 0.2)), '#FFE2B0', 2.2, 23, 8, 0.45)
    rs = rays('rays', Vector((0, 5, 0.6)), 8.5, GOLD, 0.11, 20)
    key(rs, 22, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(rs, 32, scale=(8.5,) * 3); key(rs, 53, scale=(8.5,) * 3, rotation_euler=(0, math.radians(14), 0)); ease_all(rs)


def knkchamp():
    clip_set()
    z0 = FLOOR + 0.22
    c = podium('center', (0, 2.0, z0), 1.35, 1.0)
    parts, lid, stars = jar((0, 2.0, z0 + 1.0), 3)
    POP = 13
    top = z0 + 1.0
    for o in parts + stars + [lid]:
        p = o.location.copy()
        for f, dx in ((0, 0), (3, 0.05), (5, -0.06), (7, 0.07), (9, -0.08), (11, 0.06), (POP, 0)):
            key(o, f, location=p + Vector((dx * (0.3 + (p.z - top) / JAR_H), 0, 0)))
    throw(lid, POP, Vector((2.6, -1.5, 8.5)), Vector((6, 3, 5)), 65)
    for i, o in enumerate(stars):
        up = (o.location.z - top) / JAR_H   # the top stars leave first and fastest
        f0 = POP + int((1 - up) * 20) + random.randint(0, 3)
        ang = random.uniform(0, 2 * math.pi); sp = random.uniform(1.2, 5.2)
        v = Vector((math.cos(ang) * sp, -random.uniform(0.4, 3.0), random.uniform(3.2, 6.2) + (1 - up) * 2.6))
        key(o, POP, location=o.location.copy())
        throw(o, f0, v, Vector([random.uniform(-8, 8) for _ in range(3)]), 65)
    rs = rays('rays', Vector((0, 5, 0.9)), 9.5, GOLD, 0.16, 20)
    key(rs, POP - 2, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(rs, POP + 9, scale=(9.5,) * 3); key(rs, 65, scale=(9.5,) * 3, rotation_euler=(0, math.radians(24), 0)); ease_all(rs)
    flash('pop', Vector((0, 0.4, top + JAR_H)), '#FFF1D0', 2.6, POP, 9, 1.5)
    cols = [mat('c%d' % i, h, 0.5) for i, h in enumerate((ORANGE, GOLD, TEAL, CREAM))]
    n = 0
    for k, (x, y, f) in enumerate(((400, 330, 18), (1520, 300, 22), (280, 640, 28), (1640, 620, 32))):
        flash('fw%d' % k, at(x, y, 2), random.choice(('#FFE6A8', '#2ED3B7', '#FFB36B')), px_size(150, 2), f, 12, 1.2)
        n = burst(n, 14, at(x, y, 1), f, cols, (3, 6), (26, 34))


{'stage': stage, 'hero': hero, 'jar': jar_only, 'knkduel': knkduel, 'knkchamp': knkchamp}[a.clip]()


def go():
    r = sc.render
    r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = 1920, 1080, a.res
    if a.clip == 'jar':
        r.resolution_x, r.resolution_y = 600, 800
    if a.clip == 'hero':
        r.resolution_x, r.resolution_y = 1600, 1200
    r.film_transparent = a.clip == 'jar'; r.use_motion_blur = not STILL; r.motion_blur_shutter = 0.5
    sc.cycles.samples = a.samples * (4 if STILL else 1); sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 24
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if a.clip == 'jar' else 'RGB'
    os.makedirs(a.out, exist_ok=True)
    if STILL or a.still is not None:
        f = a.still or 0
        sc.frame_set(f); r.filepath = os.path.join(a.out, 'still_%03d.png' % f); bpy.ops.render.render(write_still=True)
    else:
        r.filepath = os.path.join(a.out, 'f_'); r.use_overwrite = False; bpy.ops.render.render(animation=True)


if a.cpu or STILL:
    go()
else:
    render(sc, a.out, a.samples, a.still, None, True)
