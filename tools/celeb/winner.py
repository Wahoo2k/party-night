# Couch Commotion winner celebration, built and rendered in Blender from script (no hand work in Blender).
# A backdrop for the podium's winner moment: it starts when first place rises (ceremony() in js/tv.js) and leaves the
# middle of the screen clear, because the podium, names and avatars are still drawn live on top of it.
# Spotlights swing in and cross on the winner, gold rays open behind them, confetti cannons fire from the bottom
# corners and fireworks pop in the top corners. The last frame is calm, so the video can stop on it.
# Same family as the logo sting (tools/sting/sting.py): brand colours, the same confetti chips, Cycles.
#
# Run:  blender -b -P tools/celeb/winner.py -- --out /tmp/celeb/frames --bg /tmp/celeb/bg1080.png [--res 1920x1080]
#       [--samples 24] [--frames 0-209] [--still 40] [--blend scene.blend] [--gpu]
# --bg is the ceremony's own backdrop (the .ceremony gradient in css/app.css) as a 1920x1080 picture; it is put in the
# scene behind everything, so glows add onto it. Then tools/celeb/encode.sh makes the MP4.
import argparse, math, os, random, sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ap = argparse.ArgumentParser()
ap.add_argument('--out', default='/tmp/celeb/frames')
ap.add_argument('--bg', required=True)
ap.add_argument('--res', default='1920x1080')
ap.add_argument('--samples', type=int, default=24)
ap.add_argument('--frames', default='0-209')
ap.add_argument('--still', type=int, default=None)
ap.add_argument('--blend', default=None)
ap.add_argument('--gpu', action='store_true')
a = ap.parse_args(argv)

FPS = 30
CREAM, RED, TEAL, GOLD, PINK = '#FFF4E0', '#FF5A4E', '#2ED3B7', '#FFC83D', '#FF8377'
random.seed(11)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = FPS
f0, f1 = (int(x) for x in a.frames.split('-'))
sc.frame_start, sc.frame_end = f0, f1


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1,)


def key(o, f, **kw):
    for k, v in kw.items():
        setattr(o, k, v)
        o.keyframe_insert(k, frame=f)


def ease_all(o, interp='BEZIER'):
    ad = o.animation_data
    if not (ad and ad.action):
        return
    for fc in getattr(ad.action, 'fcurves', []) or []:
        for kp in fc.keyframe_points:
            kp.interpolation = interp
    for layer in getattr(ad.action, 'layers', []):
        for strip in layer.strips:
            for bag in strip.channelbags:
                for fc in bag.fcurves:
                    for kp in fc.keyframe_points:
                        kp.interpolation = interp


def link(name, data):
    o = bpy.data.objects.new(name, data)
    sc.collection.objects.link(o)
    return o


# ---- camera, and where a screen pixel sits in the scene ------------------------------------------------------
CAM_Y = -13.0
cam = link('cam', bpy.data.cameras.new('cam'))
sc.camera = cam
cam.data.lens, cam.data.sensor_width, cam.data.sensor_fit = 50, 36, 'HORIZONTAL'
cam.location = (0, CAM_Y, 0)
cam.rotation_euler = (math.radians(90), 0, 0)    # looking along +y, z up
RX, RY = (int(x) for x in a.res.split('x'))


def at(px, py, y=0.0):
    """The point at depth y that lands on screen pixel (px, py) of a 1920x1080 frame."""
    hw = (y - CAM_Y) * 18 / 50
    return Vector(((px / 1920 - 0.5) * 2 * hw, y, (0.5 - py / 1080) * 2 * hw * 9 / 16))


# The podium is drawn live on top. Measured at 1920x1080 (css/app.css .cpod): first place's avatar is a 150 px circle
# centred at (960, 425); second and third stand at x 452-752 and 1168-1468; the floor of the steps is y 876; the title
# is y 222-318. The effects keep to the corners and the top, and only light and thin rays pass behind the podium.
WIN = (960, 425)

# ---- the backdrop: the ceremony's gradient, as an unlit picture filling the frame ----------------------------
BG_Y = 8.0
hw = (BG_Y - CAM_Y) * 18 / 50
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, BG_Y, 0), rotation=(math.radians(90), 0, 0))
bgp = bpy.context.object
bgp.scale = (2 * hw, 2 * hw * 9 / 16, 1)
m = bpy.data.materials.new('bg'); m.use_nodes = True
nt = m.node_tree; nt.nodes.clear()
tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(os.path.abspath(a.bg)); tex.interpolation = 'Cubic'
em = nt.nodes.new('ShaderNodeEmission'); out = nt.nodes.new('ShaderNodeOutputMaterial')
nt.links.new(tex.outputs['Color'], em.inputs['Color']); nt.links.new(em.outputs[0], out.inputs['Surface'])
bgp.data.materials.append(m)
bgp.visible_shadow = False


# ---- glow materials: light added onto whatever is behind (no alpha tricks, the backdrop is in the scene) ---------
def glow_mat(name, hexcol, strength, shape):
    """shape: 'beam' (soft edges, bright at the lamp end), 'disc' (soft round), 'ray' (fades outward)."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    add = nt.nodes.new('ShaderNodeAddShader')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = srgb(hexcol)
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = strength
    if shape == 'beam':
        lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.5
        inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1
        nt.links.new(lw.outputs['Facing'], inv.inputs[1])
        pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.2
        nt.links.new(inv.outputs[0], pw.inputs[0])
        tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
        nt.links.new(tc.outputs['Generated'], sep.inputs[0])
        # generated z: 0 at the far end, 1 at the lamp
        ramp = nt.nodes.new('ShaderNodeMath'); ramp.operation = 'POWER'; ramp.inputs[1].default_value = 1.5
        nt.links.new(sep.outputs['Z'], ramp.inputs[0])
        m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'
        nt.links.new(pw.outputs[0], m2.inputs[0]); nt.links.new(ramp.outputs[0], m2.inputs[1])
        nt.links.new(m2.outputs[0], mul.inputs[0])
    else:
        tc = nt.nodes.new('ShaderNodeTexCoord'); gr = nt.nodes.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
        nt.links.new(tc.outputs['Object'], gr.inputs['Vector'])
        pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.6 if shape == 'disc' else 1.3
        nt.links.new(gr.outputs['Fac'], pw.inputs[0])
        nt.links.new(pw.outputs[0], mul.inputs[0])
    nt.links.new(mul.outputs[0], em.inputs['Strength'])
    nt.links.new(tr.outputs[0], add.inputs[0]); nt.links.new(em.outputs[0], add.inputs[1])
    nt.links.new(add.outputs[0], out.inputs['Surface'])
    return m


def flat(o):
    o.visible_shadow = False
    o.visible_diffuse = False
    o.visible_glossy = False


# ---- gold rays behind the winner, opening as they rise ------------------------------------------------------
N_RAYS = 18
verts, faces = [(0, 0, 0)], []
for i in range(N_RAYS):
    a0 = (i - 0.16) * 2 * math.pi / N_RAYS
    a1 = (i + 0.16) * 2 * math.pi / N_RAYS
    verts += [(math.cos(a0), 0, math.sin(a0)), (math.cos(a1), 0, math.sin(a1))]
    faces.append((0, 1 + 2 * i, 2 + 2 * i))
me = bpy.data.meshes.new('rays'); me.from_pydata(verts, [], faces)
rays = link('rays', me)
rays.location = at(*WIN, 4.0)
rays.data.materials.append(glow_mat('rays', GOLD, 0.12, 'ray'))
flat(rays)
R = (4.0 - CAM_Y) * 18 / 50 * 2 * 1.15          # reaches past the corners
rays.rotation_mode = 'XYZ'
key(rays, 0, scale=(0.001,) * 3, rotation_euler=(0, math.radians(-30), 0))
key(rays, 7, scale=(0.001,) * 3)
key(rays, 22, scale=(R * 1.04,) * 3)
key(rays, 30, scale=(R,) * 3)
key(rays, 205, rotation_euler=(0, math.radians(26), 0))   # turns slowly, easing to a stop by the end
ease_all(rays)

# A soft halo right behind the winner's avatar.
bpy.ops.mesh.primitive_circle_add(vertices=64, radius=1, fill_type='TRIFAN', location=at(*WIN, 3.0), rotation=(math.radians(90), 0, 0))
halo = bpy.context.object
halo.data.materials.append(glow_mat('halo', '#FFE6A8', 0.55, 'disc'))
flat(halo)
HR = (3.0 - CAM_Y) * 18 / 50 * 2 * (230 / 1920)
key(halo, 0, scale=(0.001,) * 3)
key(halo, 8, scale=(0.001,) * 3)
key(halo, 16, scale=(HR * 1.25,) * 3)
key(halo, 26, scale=(HR,) * 3)
key(halo, 120, scale=(HR * 1.08,) * 3)
key(halo, 205, scale=(HR,) * 3)
ease_all(halo)


# ---- spotlights: two from the top corners swing in and cross on the winner, one drops straight down -----------
def cone_mesh(name, length, radius):
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=radius, radius2=0, depth=length, end_fill_type='NOTHING')
    o = bpy.context.object
    for v in o.data.vertices:
        v.co.z -= length / 2       # the lamp end (apex) at the origin, the beam along -z
    o.name = name
    bpy.ops.object.shade_smooth()
    return o


def beam(name, src, aim_path, on, col='#FFE6A8', strength=0.42, reach=1.3, radius=0.75):
    length = (aim_path[-1][1] - src).length * reach     # fades out just past the winner
    o = cone_mesh(name, length, radius * length / 12)
    o.location = src
    o.data.materials.append(glow_mat(name, col, strength, 'beam'))
    flat(o)
    t = link(name + '_aim', None)
    c = o.constraints.new('TRACK_TO'); c.target, c.track_axis, c.up_axis = t, 'TRACK_NEGATIVE_Z', 'UP_Y'
    for f, p in aim_path:
        key(t, f, location=p)
    ease_all(t)
    key(o, on - 1, scale=(0.001, 0.001, 1))      # snaps on, like a lamp being switched on
    key(o, on + 2, scale=(1.15, 1.15, 1))
    key(o, on + 6, scale=(1, 1, 1))
    ease_all(o)
    return o


TGT = at(960, 470, 0)     # the avatar and the name together
beam('beamL', at(-260, -260, -2), [(0, at(260, 980)), (2, at(260, 980)), (13, TGT + Vector((0.35, 0, -0.1))), (19, TGT - Vector((0.12, 0, 0))), (24, TGT), (205, TGT + Vector((0.08, 0, 0.04)))], 1)
beam('beamR', at(2180, -260, -2), [(0, at(1660, 980)), (5, at(1660, 980)), (16, TGT - Vector((0.35, 0, 0.1))), (22, TGT + Vector((0.12, 0, 0))), (27, TGT), (205, TGT - Vector((0.08, 0, -0.04)))], 4)
beam('beamC', at(960, -420, -1), [(0, TGT), (205, TGT)], 10, '#FFE6A8', 0.3, 1.35, 0.6)

# ---- lights for the confetti (the glows are their own light) -------------------------------------------------
def light(name, loc, energy, color, size):
    l = bpy.data.lights.new(name, 'AREA'); l.energy, l.color, l.size = energy, srgb(color)[:3], size
    o = link(name, l); o.location = loc
    t = o.constraints.new('TRACK_TO'); t.target = halo; t.track_axis, t.up_axis = 'TRACK_NEGATIVE_Z', 'UP_Y'
light('key', (-4, -8, 6), 1100, '#FFF1E0', 6)
light('fill', (6, -7, 0), 400, '#C9C4FF', 6)
light('rim', (0, 5, 5), 600, '#9FF5E6', 4)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#5a55a0')
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.5

# ---- confetti: the same chips as the logo sting --------------------------------------------------------------
def chip_mat(n, h):
    m = bpy.data.materials.new(n); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = srgb(h); p.inputs['Roughness'].default_value = 0.5
    return m
chips = [chip_mat('c%d' % i, h) for i, h in enumerate((RED, GOLD, TEAL, CREAM))]
bpy.ops.mesh.primitive_plane_add(size=1)
chip = bpy.context.object
chip.scale = (0.15, 0.075, 1); bpy.ops.object.transform_apply(scale=True)
chip_me = chip.data
bpy.data.objects.remove(chip)


def chip_obj(i):
    o = link('chip%d' % i, chip_me.copy())
    o.modifiers.new('solid', 'SOLIDIFY').thickness = 0.012
    o.data.materials.append(chips[i % 4])
    return o


def fly(o, start, p0, v, life, grav=2.2, flutter=0.18, k=2.0, seed=0):
    spin = Vector([random.uniform(-12, 12) for _ in range(3)])
    o.scale = (0.001,) * 3; o.keyframe_insert('scale', frame=start - 1)
    for f in range(0, life + 1, 3):
        t = f / FPS
        drag = (1 - math.exp(-k * t)) / k
        pos = p0 + v * drag + Vector((math.sin(t * 5 + seed) * flutter * t, 0, -grav * t * t))
        s = 1.0 if f < life - 15 else max(0.001, (life - f) / 15)
        key(o, start + f, location=pos, rotation_euler=tuple(spin * t + Vector((seed, seed * 2, seed * 3))), scale=(s, s, s))
    ease_all(o, 'LINEAR')


n = 0
for side in (-1, 1):                       # cannons in the bottom corners, fired as first place lands
    base = at(960 + side * 1040, 1120, -1.5)
    for j in range(70):
        o = chip_obj(n); n += 1
        ang = math.radians(random.uniform(58, 82))
        sp = random.uniform(7.5, 13.0)
        v = Vector((-side * math.cos(ang) * sp, random.uniform(-2.5, 1.5), math.sin(ang) * sp))
        fly(o, 3 + random.randint(0, 5), base + Vector((random.uniform(-0.2, 0.2), 0, 0)), v, random.randint(105, 140), 2.3, 0.22, 1.7, j)
for j in range(46):                        # a second, lighter fall from above, mostly at the sides
    o = chip_obj(n); n += 1
    px = random.choice([random.uniform(-60, 520), random.uniform(1400, 1980), random.uniform(-60, 1980)])
    p0 = at(px, -80, random.uniform(-3, 1))
    fly(o, 34 + random.randint(0, 70), p0, Vector((random.uniform(-0.6, 0.6), 0, -0.4)), random.randint(100, 150), 0.42, 0.35, 1.0, j + 100)

# ---- fireworks in the top corners -------------------------------------------------------------------------
def spark_mat(n, h, s):
    m = bpy.data.materials.new(n); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = srgb(h); em.inputs['Strength'].default_value = s
    out = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m
sparks = {h: spark_mat('s' + h, h, 2.4) for h in (RED, GOLD, TEAL, CREAM, PINK)}
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.03)
spark = bpy.context.object; spark_me = spark.data; bpy.data.objects.remove(spark)
spark_me.materials.append(sparks[CREAM])   # one slot; each spark picks its colour on the object
flash_m = {h: glow_mat('f' + h, h, 1.4, 'disc') for h in (RED, GOLD, TEAL, CREAM, PINK)}

BURSTS = [   # frame, screen x, y, colour, size (px radius)
    (5, 230, 300, GOLD, 210), (13, 1690, 250, TEAL, 200), (27, 330, 150, RED, 170), (39, 1590, 400, GOLD, 190),
    (55, 960, 95, CREAM, 150), (70, 200, 470, PINK, 170), (86, 1720, 140, RED, 180), (104, 420, 260, TEAL, 170),
    (122, 1560, 300, CREAM, 170), (142, 250, 180, GOLD, 180), (160, 1700, 430, PINK, 160),
]
for bi, (f, px, py, col, rad) in enumerate(BURSTS):
    depth = random.uniform(-1.0, 1.5)
    c = at(px, py, depth)
    r = (depth - CAM_Y) * 18 / 50 * 2 * rad / 1920
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1, fill_type='TRIFAN', location=c + Vector((0, 0.3, 0)), rotation=(math.radians(90), 0, 0))
    fl = bpy.context.object; fl.data.materials.append(flash_m[col]); flat(fl)
    key(fl, f - 1, scale=(0.001,) * 3); key(fl, f + 2, scale=(r * 0.9,) * 3); key(fl, f + 12, scale=(0.001,) * 3)
    ease_all(fl)
    # a rising trail that stops where it bursts
    tr = link('trail%d' % bi, spark_me)
    tr.scale = (0.001,) * 3; tr.keyframe_insert('scale', frame=f - 10)
    key(tr, f - 9, location=c + Vector((random.uniform(-0.3, 0.3), 0, -2.2)), scale=(0.7,) * 3)
    key(tr, f - 1, location=c, scale=(0.7,) * 3)
    key(tr, f, scale=(0.001,) * 3)
    ease_all(tr, 'LINEAR')
    for k in range(52):
        o = link('sp%d_%d' % (bi, k), spark_me)
        o.material_slots[0].link = 'OBJECT'
        o.material_slots[0].material = sparks[CREAM if k % 5 == 0 else col]
        # even spread over a sphere, flattened toward the screen so it reads as a round burst
        zz = 1 - 2 * (k + 0.5) / 52; th = k * 2.39996
        d = Vector((math.sqrt(1 - zz * zz) * math.cos(th), 0.35 * zz, math.sqrt(1 - zz * zz) * math.sin(th)))
        sp = r * random.uniform(2.6, 3.1)
        o.scale = (0.001,) * 3; o.keyframe_insert('scale', frame=f - 1)
        life = 36
        o.rotation_mode = 'QUATERNION'
        for t_ in range(0, life + 1, 2):
            t = t_ / FPS
            drag = (1 - math.exp(-3.2 * t)) / 3.2
            pos = c + d * sp * drag + Vector((0, 0, -0.9 * t * t))
            vel = d * sp * math.exp(-3.2 * t) + Vector((0, 0, -1.8 * t))
            s = 1.0 if t_ < life - 14 else max(0.001, (life - t_) / 14)
            stretch = 1 + min(9, vel.length * 1.6)      # a streak while fast, a dot as it hangs
            q = vel.to_track_quat('Y', 'Z') if vel.length > 1e-4 else o.rotation_quaternion
            key(o, f + t_, location=pos, scale=(s * 0.8, s * stretch, s * 0.8), rotation_quaternion=q)
        ease_all(o, 'LINEAR')

# ---- render -----------------------------------------------------------------------------------------------
r = sc.render
r.engine = 'CYCLES'
r.resolution_x, r.resolution_y, r.resolution_percentage = RX, RY, 100
r.film_transparent = False
r.use_motion_blur = True
r.motion_blur_shutter = 0.5
sc.cycles.samples = a.samples
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4
sc.cycles.transparent_max_bounces = 24
if a.gpu:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    if hasattr(prefs, 'kernel_optimization_level'):
        prefs.kernel_optimization_level = 'OFF'   # 14 Dec: the background kernel build crashed Blender 5.3.1 mid-render
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    sc.cycles.device = 'GPU'
else:
    sc.cycles.device = 'CPU'
sc.view_settings.view_transform = 'Standard'   # keep the brand colours as they are
sc.view_settings.look = 'None'
r.image_settings.file_format = 'PNG'
r.image_settings.color_mode = 'RGB'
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
