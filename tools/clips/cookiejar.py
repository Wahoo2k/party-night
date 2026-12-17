# The Cookie Jar's rendered clips (17 Dec, Tom: "leverage Blender to maximize the looks"). Same kit and look as
# tools/clips/scenes.py; kept in a file of its own so the new games don't all edit that one.
#
#   jarsmash   the full jar on its shelf shudders, then bursts: glass flies, cookies scatter, the lid spins off
#              (the verdict is drawn live in the lower half)                                         66 frames
#   jarsafe    the lid drops onto the full jar with a bounce, gold rays open behind it, confetti      60 frames
#   jarhero    one still of the full jar (--still 0): the game's picture for its box and backdrop
#
# Run (cloud: pip install bpy fonttools brotli):
#   python3 tools/clips/cookiejar.py -- --clip jarsmash --out /tmp/clips/jarsmash --bg /tmp/clips/cj-bg.png --cpu
#   tools/clips/encode.sh /tmp/clips/jarsmash art/clips/jarsmash.mp4
# --bg: the game's backdrop as the TV shows it (art/cookiejar-art.jpg under its colour wash, 1920x1080).
import argparse, math, os, random, sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *   # noqa: E402,F403

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ap = argparse.ArgumentParser()
ap.add_argument('--clip', required=True)
ap.add_argument('--out', required=True)
ap.add_argument('--bg', required=True)
ap.add_argument('--samples', type=int, default=16)
ap.add_argument('--still', type=int, default=None)
ap.add_argument('--cpu', action='store_true')
ap.add_argument('--res', type=int, default=100)
a = ap.parse_args(argv)
random.seed(11)
LEN = {'jarsmash': 66, 'jarsafe': 60, 'jarhero': 1}
sc = reset((0, LEN[a.clip] - 1))
G = 9.0   # how hard things fall, in scene units a second squared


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
    """From where it stands at frame f0: thrown with velocity v, tumbling, falling."""
    p0 = o.location.copy(); r0 = Vector(o.rotation_euler)
    key(o, f0, location=p0, rotation_euler=tuple(r0))
    for f in range(f0 + 2, end + 1, 2):
        t = (f - f0) / FPS
        key(o, f, location=p0 + v * t + Vector((0, 0, -0.5 * G * t * t)), rotation_euler=tuple(r0 + spin * t))
    ease_all(o, 'LINEAR')


JAR_R, JAR_H, BASE_Z = 1.25, 2.5, -1.75


def cookie(i, loc, rot, dough, chipm):
    c = cyl('ck%d' % i, 0.3, 0.11, loc, dough, rot=rot, bevel=0.035, verts=28)
    c.rotation_mode = 'XYZ'
    for k in range(4):
        ang = k * 1.7 + i; rr = 0.08 + 0.11 * ((k * 37 + i * 13) % 5) / 4
        for side in (1, -1):
            b = ball('ch%d_%d_%d' % (i, k, side), 0.045, (math.cos(ang) * rr, math.sin(ang) * rr, side * 0.05), chipm, c)
            b.scale = (1, 1, 0.55)
    return c


def jar(center_x=0.0, with_lid=True):
    """The glass jar as separate panes (so it can break), its lid, and a pile of cookies. Returns (panes, lid, cookies, whole glass)."""
    glass = mat('glass', '#D6F2FF', 0.06, alpha=0.2)
    rim_m = mat('rimglass', '#E8F8FF', 0.1, alpha=0.45)
    dough, chipm = mat('dough', '#D39A55', 0.7), mat('choc', '#4A2A12', 0.5)
    panes = []
    seg, rows = 14, 3
    ph = JAR_H / rows; pw = 2 * math.pi * JAR_R / seg
    for r in range(rows):
        for s in range(seg):
            ang = (s + (0.5 if r % 2 else 0)) * 2 * math.pi / seg
            p = rbox('pane%d_%d' % (r, s), (pw * 1.02, 0.05, ph * 1.01), (center_x + math.cos(ang) * JAR_R, math.sin(ang) * JAR_R, BASE_Z + ph * (r + 0.5)), glass, 0.01, sub=False)
            p.rotation_mode = 'XYZ'; p.rotation_euler = (0, 0, ang + math.pi / 2)
            p['ang'] = ang
            panes.append(p)
    # Whole, the jar is one smooth glass; the panes only show from the moment it breaks (see jarsmash).
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=JAR_R, depth=JAR_H, end_fill_type='NOTHING', location=(center_x, 0, BASE_Z + JAR_H / 2))
    whole = bpy.context.object; whole.name = 'whole'; whole.data.materials.append(glass); bpy.ops.object.shade_smooth()
    whole.modifiers.new('solid', 'SOLIDIFY').thickness = 0.05; whole.rotation_mode = 'XYZ'
    for p in panes:
        p.hide_render = True
    bottom = cyl('bottom', JAR_R, 0.08, (center_x, 0, BASE_Z + 0.04), rim_m, rot=(0, 0, 0), bevel=0.02)
    bottom.rotation_mode = 'XYZ'; bottom['ang'] = -math.pi / 2; panes.append(bottom)
    bpy.ops.mesh.primitive_torus_add(major_radius=JAR_R, minor_radius=0.07, location=(center_x, 0, BASE_Z + JAR_H), major_segments=48, minor_segments=10)
    rim = bpy.context.object; rim.data.materials.append(rim_m); bpy.ops.object.shade_smooth(); rim.rotation_mode = 'XYZ'; rim['ang'] = math.pi / 2; panes.append(rim)
    lid = None
    if with_lid:
        lid = link('lid', None); lid.location = (center_x, 0, BASE_Z + JAR_H + 0.2); lid.rotation_mode = 'XYZ'
        red, red_d = mat('lid', '#E0483C', 0.35), mat('lidd', '#B8352C', 0.4)
        cyl('lidbase', JAR_R + 0.1, 0.3, (0, 0, 0), red, rot=(0, 0, 0), bevel=0.08, parent=lid)
        cyl('lidtop', JAR_R - 0.25, 0.22, (0, 0, 0.24), red_d, rot=(0, 0, 0), bevel=0.08, parent=lid)
        ball('knob', 0.2, (0, 0, 0.46), mat('knob', GOLD, 0.3), lid)
    cookies = []
    n = 0
    for layer in range(6):
        z = BASE_Z + 0.22 + layer * 0.3
        for k in range(6 if layer < 5 else 3):
            ang = k * 2 * math.pi / 6 + layer * 0.5; rr = (0.72 if k % 2 else 0.4) * (1 if layer < 5 else 0.6)
            cookies.append(cookie(n, (center_x + math.cos(ang) * rr, math.sin(ang) * rr, z + random.uniform(-0.04, 0.04)),
                                  (math.radians(random.uniform(55, 100)), math.radians(random.uniform(-25, 25)), random.uniform(0, 3.1)), dough, chipm))
            n += 1
    return panes, lid, cookies, whole


def shelf():
    rbox('shelf', (11, 3.2, 0.3), (0, 0.4, BASE_Z - 0.16), mat('wood', '#6B4526', 0.55), 0.05)


def jarsmash():
    backdrop(a.bg); studio((0, 0, -0.4)); shelf()
    panes, lid, cookies, whole = jar()
    BOOM = 12
    # the shudder before it goes: everything rocks together about the jar's foot
    for o in panes + cookies + [lid, whole]:
        p = o.location.copy()
        for f, dx in ((0, 0), (3, 0.05), (5, -0.06), (7, 0.07), (9, -0.07), (11, 0.05), (BOOM, 0)):
            key(o, f, location=p + Vector((dx * (0.4 + (p.z - BASE_Z) / JAR_H), 0, 0)))
    whole.hide_render = False; whole.keyframe_insert('hide_render', frame=BOOM - 1); whole.hide_render = True; whole.keyframe_insert('hide_render', frame=BOOM)
    for o in panes:
        if o.hide_render:
            o.keyframe_insert('hide_render', frame=BOOM - 1); o.hide_render = False; o.keyframe_insert('hide_render', frame=BOOM)
            o.scale = (random.uniform(0.5, 1.0), 1, random.uniform(0.45, 1.0))
        ang = o['ang']; up = (o.location.z - BASE_Z) / JAR_H
        v = Vector((math.cos(ang) * random.uniform(3.5, 7), math.sin(ang) * random.uniform(2, 5) - 1.5, random.uniform(0.5, 3.5) + up * 2))
        throw(o, BOOM, v, Vector([random.uniform(-9, 9) for _ in range(3)]), 65)
    for i, o in enumerate(cookies):
        ang = random.uniform(0, 2 * math.pi)
        v = Vector((math.cos(ang) * random.uniform(1.5, 6), -random.uniform(0.5, 5.5), random.uniform(3, 8.5)))
        throw(o, BOOM, v, Vector([random.uniform(-10, 10) for _ in range(3)]), 65)
    throw(lid, BOOM, Vector((1.6, -2.5, 9.5)), Vector((7, 3, 5)), 65)
    flash('boom', Vector((0, -1.6, -0.4)), '#FFF1D0', 3.2, BOOM, 9, 1.6)
    flash('boom2', Vector((0, -1.5, -0.4)), '#FFC83D', 2.0, BOOM + 2, 12, 0.9)


def jarsafe():
    backdrop(a.bg); studio((0, 0, -0.4)); shelf()
    panes, lid, cookies, whole = jar()
    rs = rays('rays', Vector((0, 4, -0.3)), 9.5, GOLD, 0.16, 20)
    key(rs, 8, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(rs, 20, scale=(9.5,) * 3)
    key(rs, 59, scale=(9.5,) * 3, rotation_euler=(0, math.radians(24), 0)); ease_all(rs)
    home = lid.location.copy()
    key(lid, 0, location=home + Vector((0, 0, 5.2)), rotation_euler=(0, math.radians(18), 0))
    key(lid, 9, location=home + Vector((0, 0, -0.04)), rotation_euler=(0, 0, 0))
    key(lid, 13, location=home + Vector((0, 0, 0.32)), rotation_euler=(0, math.radians(-5), 0))
    key(lid, 17, location=home, rotation_euler=(0, 0, 0))
    key(lid, 59, location=home, rotation_euler=(0, 0, 0)); ease_all(lid)
    # the whole jar gives a little hop of relief as the lid lands
    for o in [x for x in panes if not x.hide_render] + cookies + [whole]:
        p = o.location.copy()
        key(o, 8, location=p); key(o, 10, location=p + Vector((0, 0, -0.03))); key(o, 14, location=p + Vector((0, 0, 0.1))); key(o, 18, location=p); ease_all(o)
    cols = [mat('c%d' % i, h, 0.5) for i, h in enumerate((RED, GOLD, TEAL, CREAM))]
    n = 0
    for k, (x, y, f) in enumerate(((430, 300, 12), (1490, 280, 16), (300, 620, 22), (1620, 600, 26), (960, 130, 30))):
        flash('fw%d' % k, at(x, y, 2), random.choice(('#FFE6A8', '#2ED3B7', '#FF8377')), px_size(150, 2), f, 12, 1.2)
        n = burst(n, 14, at(x, y, 1), f, cols, (3, 6), (26, 34))
    flash('land', Vector((0, -1.5, BASE_Z + JAR_H + 0.2)), '#FFF1D0', 1.6, 9, 8, 0.9)


def jarhero():
    backdrop(a.bg); studio((0, 0, -0.4)); shelf(); jar()


{'jarsmash': jarsmash, 'jarsafe': jarsafe, 'jarhero': jarhero}[a.clip]()
def go():
    """kit.render's settings, at --res percent of 1080p (the cloud renders on four CPU cores)."""
    r = sc.render
    r.engine = 'CYCLES'; r.resolution_x, r.resolution_y, r.resolution_percentage = 1920, 1080, a.res
    r.film_transparent = False; r.use_motion_blur = True; r.motion_blur_shutter = 0.5
    sc.cycles.samples = a.samples; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 24
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'
    os.makedirs(a.out, exist_ok=True)
    if a.still is not None:
        sc.frame_set(a.still); r.filepath = os.path.join(a.out, 'still_%03d.png' % a.still); bpy.ops.render.render(write_still=True)
    else:
        r.filepath = os.path.join(a.out, 'f_'); r.use_overwrite = False; bpy.ops.render.render(animation=True)


if a.cpu:
    go()
else:
    render(sc, a.out, a.samples, a.still, None, True)
