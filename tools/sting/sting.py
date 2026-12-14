# Couch Commotion logo sting, built and rendered in Blender from script (no hand work in Blender).
# The tipping couch from art/couch.svg drops in, bounces and tips; the name slams in; confetti pops; the tagline settles.
# Timed like the drawn intro in js/tv.js (logoIntro) so audio/sfx/logo.mp3 still fits.
#
# Run:  python3 tools/sting/sting.py --out /tmp/sting/frames [--res 1920x1080] [--samples 24] [--frames 0-125] [--still 40]
# (needs the bpy module: pip install bpy, or run inside Blender: blender -b -P tools/sting/sting.py -- --out ...)
# Then tools/sting/encode.sh puts the frames over the backdrop and makes the MP4.
import argparse, math, os, random, sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ap = argparse.ArgumentParser()
ap.add_argument('--out', default='/tmp/sting/frames')
ap.add_argument('--res', default='1920x1080')
ap.add_argument('--samples', type=int, default=24)
ap.add_argument('--frames', default='0-125')
ap.add_argument('--still', type=int, default=None)
ap.add_argument('--fonts', default='/tmp/sting-fonts', help='where the .ttf copies of the site fonts go')
ap.add_argument('--blend', default=None, help='also save the scene as a .blend file')
a = ap.parse_args(argv)

FPS = 30
CREAM, RED, RED_D, RED_L, GOLD, TEAL = '#FFF4E0', '#FF5A4E', '#E2463C', '#FF8377', '#FFC83D', '#2ED3B7'
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = FPS
f0, f1 = (int(x) for x in a.frames.split('-'))
sc.frame_start, sc.frame_end = f0, f1


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1,)


def mat(name, hexcol, rough=0.55, sheen=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = srgb(hexcol)
    p.inputs['Roughness'].default_value = rough
    if sheen:
        p.inputs['Sheen Weight'].default_value = sheen
    return m


def rbox(name, size, loc, m, bevel=0.12, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new('bevel', 'BEVEL')
    b.width, b.segments, b.limit_method = min(bevel, min(size) * 0.49), 8, 'NONE'
    o.modifiers.new('sub', 'SUBSURF').levels = 1
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def key(o, f, **kw):
    for k, v in kw.items():
        setattr(o, k, v)
        o.keyframe_insert(k, frame=f)


def ease_all(o, interp='BEZIER'):
    ad = o.animation_data
    if ad and ad.action:
        for fc in getattr(ad.action, 'fcurves', []) or []:
            for kp in fc.keyframe_points:
                kp.interpolation = interp
        for layer in getattr(ad.action, 'layers', []):
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for kp in fc.keyframe_points:
                            kp.interpolation = interp


# ---- the couch (art/couch.svg, 1 svg unit = 1 cm; the svg is 220 wide) -------------------------------------
m_back, m_arm, m_seat, m_leg = mat('back', RED, 0.6, 0.3), mat('arm', RED_D, 0.6, 0.3), mat('seat', RED_L, 0.6, 0.3), mat('leg', GOLD, 0.35)
couch = bpy.data.objects.new('couch', None)          # pivot at the bottom middle, so squash and tips read right
sc.collection.objects.link(couch)
S = 0.01
def sv(x, y):  # svg point -> couch space (x right, z up, origin at the bottom of the legs)
    return ((x - 110) * S, (116 - y) * S)
for nm, (x, y, w, h), d, yoff, m, bv in [
    ('back', (40, 26, 140, 56), 0.36, 0.20, m_back, 0.17),
    ('armL', (20, 50, 36, 52), 0.92, -0.04, m_arm, 0.14),
    ('armR', (164, 50, 36, 52), 0.92, -0.04, m_arm, 0.14),
    ('cushL', (50, 68, 59.5, 34), 0.72, -0.08, m_seat, 0.10),
    ('cushR', (110.5, 68, 59.5, 34), 0.72, -0.08, m_seat, 0.10),
    ('legL', (44, 101, 10, 15), 0.10, -0.40, m_leg, 0.03),
    ('legR', (166, 101, 10, 15), 0.10, -0.40, m_leg, 0.03),
    ('legLb', (44, 101, 10, 15), 0.10, 0.32, m_leg, 0.03),
    ('legRb', (166, 101, 10, 15), 0.10, 0.32, m_leg, 0.03),
]:
    cx, cz = sv(x + w / 2, y + h / 2)
    rbox(nm, (w * S, d, h * S), (cx, yoff, cz), m, bv, couch)

# ---- words ------------------------------------------------------------------------------------------------
# Blender reads .ttf, the site ships .woff2: convert the two we use (needs: pip install fonttools brotli).
ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art', 'fonts')
os.makedirs(a.fonts, exist_ok=True)
for n in ('rubik-latin-900-normal', 'outfit-latin-600-normal'):
    if not os.path.exists(os.path.join(a.fonts, n + '.ttf')):
        from fontTools.ttLib import TTFont
        ft = TTFont(os.path.join(ART, n + '.woff2')); ft.flavor = None; ft.save(os.path.join(a.fonts, n + '.ttf'))
rubik = bpy.data.fonts.load(os.path.join(a.fonts, 'rubik-latin-900-normal.ttf'))
outfit = bpy.data.fonts.load(os.path.join(a.fonts, 'outfit-latin-600-normal.ttf'))


def word(name, text, font, size, z, m, extrude=0.16):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body, cu.font, cu.size = text, font, size
    cu.align_x, cu.align_y = 'CENTER', 'CENTER'
    cu.extrude, cu.bevel_depth, cu.bevel_resolution = extrude, min(0.03, extrude * 0.4), 3
    o = bpy.data.objects.new(name, cu)
    sc.collection.objects.link(o)
    o.rotation_euler = (math.radians(90), 0, 0)  # stand up, facing the camera (-y)
    o.location = (0, 0, z)
    o.data.materials.append(m)
    return o


m_cream, m_gold, m_teal = mat('cream', CREAM, 0.45), mat('gold', GOLD, 0.4), mat('teal', TEAL, 0.5)
w1 = word('couchword', 'COUCH', rubik, 0.95, -0.72, m_cream)
w2 = word('commotion', 'COMMOTION', rubik, 0.95, -1.57, m_gold)
tag = word('tagline', 'Dignity optional.', outfit, 0.34, -2.32, m_teal, 0.03)

# ---- camera and light -------------------------------------------------------------------------------------
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.lens = 50
tgt = bpy.data.objects.new('tgt', None)
sc.collection.objects.link(tgt)
tgt.location = (0, 0, -0.62)
tc = cam.constraints.new('TRACK_TO')
tc.target, tc.track_axis, tc.up_axis = tgt, 'TRACK_NEGATIVE_Z', 'UP_Y'
key(cam, 0, location=Vector((0.9, -13.0, -0.9)))
key(cam, 125, location=Vector((-0.7, -12.2, -0.4)))
ease_all(cam)

def light(name, kind, loc, energy, color='#FFFFFF', size=4):
    l = bpy.data.lights.new(name, kind)
    l.energy, l.color = energy, srgb(color)[:3]
    if kind == 'AREA':
        l.size = size
    o = bpy.data.objects.new(name, l)
    sc.collection.objects.link(o)
    o.location = loc
    tr = o.constraints.new('TRACK_TO')
    tr.target, tr.track_axis, tr.up_axis = tgt, 'TRACK_NEGATIVE_Z', 'UP_Y'
    return o
light('key', 'AREA', (-4, -6, 5), 900, '#FFF1E0', 6)
light('fill', 'AREA', (6, -5, 0), 300, '#C9C4FF', 6)
light('rim', 'AREA', (2, 5, 4), 700, '#9FF5E6', 4)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = srgb('#5a55a0'); bg.inputs['Strength'].default_value = 0.6

# ---- animation --------------------------------------------------------------------------------------------
REST = Vector((0, 0, 0.05))
K = 1.6     # couch size against the name
TIP = math.radians(9)   # the logo couch leans 9 degrees
couch.rotation_mode = 'XYZ'
def ck(f, z, rx=0, ry=0, rz=0, s=(1, 1, 1)):
    key(couch, f, location=REST + Vector((0, 0, z)), rotation_euler=(math.radians(rx), math.radians(ry), math.radians(rz - 16)), scale=tuple(x * K for x in s))
ck(0, 5.5, 25, -40, 70)
ck(9, 2.6, 10, -20, 30, (0.95, 1, 1.08))
ck(17, 0.0, 0, 0, 12, (1.16, 1.05, 0.80))      # lands (0.57 s, same as the drawn intro)
ck(21, 0.55, 0, 7, 8, (0.95, 1, 1.07))
ck(26, 0.0, 0, -3, 4, (1.07, 1.02, 0.92))
ck(30, 0.18, 0, 4, 2, (0.99, 1, 1.02))
ck(35, 0.0, 0, -math.degrees(TIP), 0, (1.03, 1, 0.97))
ck(42, 0.0, 0, -math.degrees(TIP) + 1.5, -3, (1, 1, 1))
ck(125, 0.0, 0, -math.degrees(TIP) + 0.5, 4, (1, 1, 1))
ease_all(couch)

def slam(o, f, land_y=0.0):
    z = o.location.z
    o.scale = (0.001, 0.001, 0.001); o.keyframe_insert('scale', frame=f - 1)
    key(o, f, scale=(2.6, 2.6, 2.6), location=Vector((0, -5.0, z + 0.3)), rotation_euler=(math.radians(90), 0, math.radians(-8)))
    key(o, f + 7, scale=(0.93, 0.93, 0.93), location=Vector((0, land_y, z)), rotation_euler=(math.radians(90), 0, math.radians(1.5)))
    key(o, f + 12, scale=(1, 1, 1), location=Vector((0, land_y, z)), rotation_euler=(math.radians(90), 0, 0))
    ease_all(o)
slam(w1, 28)
slam(w2, 34, 0.02)
z = tag.location.z
tag.scale = (0.001,) * 3; tag.keyframe_insert('scale', frame=56)
key(tag, 57, scale=(0.6, 0.6, 0.6), location=Vector((0, 0, z - 0.25)))
key(tag, 66, scale=(1.04, 1.04, 1.04), location=Vector((0, 0, z + 0.02)))
key(tag, 72, scale=(1, 1, 1), location=Vector((0, 0, z)))
ease_all(tag)

# Confetti: thin rounded chips thrown from behind the name, some toward the camera.
cols = [mat('c0', RED, 0.5), mat('c1', GOLD, 0.5), mat('c2', TEAL, 0.5), mat('c3', CREAM, 0.5)]
start = 36
for i in range(90):
    bpy.ops.mesh.primitive_plane_add(size=1)
    c = bpy.context.object
    c.scale = (0.15, 0.075, 1)
    bpy.ops.object.transform_apply(scale=True)
    c.modifiers.new('solid', 'SOLIDIFY').thickness = 0.012
    c.data.materials.append(cols[i % 4])
    ang = random.uniform(0, 2 * math.pi)
    sp = random.uniform(3.5, 8.5)
    v = Vector((math.cos(ang) * sp * random.uniform(0.7, 1.2), -random.uniform(0.5, 6.0), math.sin(ang) * sp * 0.6 + random.uniform(3, 6.5)))
    p0 = Vector((random.uniform(-0.6, 0.6), 0.35, -0.9))
    spin = Vector([random.uniform(-14, 14) for _ in range(3)])
    d = random.randint(0, 6)
    c.scale = (0.001,) * 3; c.keyframe_insert('scale', frame=start + d - 1)
    for k in range(0, 46, 3):
        t = k / FPS
        drag = (1 - math.exp(-2.2 * t)) / 2.2
        pos = p0 + v * drag + Vector((math.sin(t * 6 + i) * 0.15 * t, 0, -2.4 * t * t))
        s = 1.0 if k < 30 else max(0.001, 1 - (k - 30) / 15)
        key(c, start + d + k, location=pos, rotation_euler=tuple(spin * t + Vector((i, i * 2, i * 3))), scale=(s, s, s))
    ease_all(c, 'LINEAR')

# ---- render -----------------------------------------------------------------------------------------------
rx, ry = (int(x) for x in a.res.split('x'))
r = sc.render
r.engine = 'CYCLES'
r.resolution_x, r.resolution_y, r.resolution_percentage = rx, ry, 100
r.film_transparent = True
r.use_motion_blur = True
r.motion_blur_shutter = 0.5
sc.cycles.samples = a.samples
sc.cycles.use_denoising = True
sc.cycles.device = 'CPU'
sc.cycles.max_bounces = 4
sc.view_settings.view_transform = 'Standard'   # keep the brand colours as they are
sc.view_settings.look = 'None'
r.image_settings.file_format = 'PNG'
r.image_settings.color_mode = 'RGBA'
if a.blend:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a.blend))
os.makedirs(a.out, exist_ok=True)
if a.still is not None:
    sc.frame_set(a.still)
    r.filepath = os.path.join(a.out, 'still_%03d.png' % a.still)
    bpy.ops.render.render(write_still=True)
else:
    r.filepath = os.path.join(a.out, 'f_')
    bpy.ops.render.render(animation=True)
