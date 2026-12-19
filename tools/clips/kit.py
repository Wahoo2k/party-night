# Shared pieces for the rendered clips (tools/clips/scenes.py): scene setup, brand colours, materials, rounded boxes,
# 3D words in the site's fonts, confetti chips, keyframes and the render settings. Same look as the logo sting
# (tools/sting/sting.py) and the winner celebration (tools/celeb/winner.py).
import math, os, random

import bpy
from mathutils import Vector

FPS = 30
CREAM, RED, RED_D, RED_L, GOLD, TEAL, NAVY, PINK = '#FFF4E0', '#FF5A4E', '#E2463C', '#FF8377', '#FFC83D', '#2ED3B7', '#14123A', '#FF8377'
CAM_Y = -13.0


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1,)


def reset(frames):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = frames
    cam = link('cam', bpy.data.cameras.new('cam'))
    sc.camera = cam
    cam.data.lens, cam.data.sensor_width, cam.data.sensor_fit = 50, 36, 'HORIZONTAL'
    cam.location = (0, CAM_Y, 0)
    cam.rotation_euler = (math.radians(90), 0, 0)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#5a55a0')
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.5
    return sc


def link(name, data):
    o = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(o)
    return o


def at(px, py, y=0.0):
    """The point at depth y that lands on pixel (px, py) of a 1920x1080 frame."""
    hw = (y - CAM_Y) * 18 / 50
    return Vector(((px / 1920 - 0.5) * 2 * hw, y, (0.5 - py / 1080) * 2 * hw * 9 / 16))


def px_size(px, y=0.0):
    """Scene units that a length of px pixels covers at depth y."""
    return (y - CAM_Y) * 18 / 50 * 2 * px / 1920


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


def mat(name, hexcol, rough=0.55, sheen=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = srgb(hexcol)
    p.inputs['Roughness'].default_value = rough
    if sheen:
        p.inputs['Sheen Weight'].default_value = sheen
    if alpha < 1:
        p.inputs['Alpha'].default_value = alpha
    return m


def flat_mat(name, hexcol, strength=1.0):
    """Unlit colour: exactly the brand colour on screen, for the flat-illustration scenes."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = srgb(hexcol); em.inputs['Strength'].default_value = strength
    out = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m


def glow_mat(name, hexcol, strength, shape='disc'):
    """Light added onto whatever is behind: 'disc' a soft round glow, 'ray' fading outward."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); add = nt.nodes.new('ShaderNodeAddShader')
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = srgb(hexcol)
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = strength
    tc = nt.nodes.new('ShaderNodeTexCoord'); gr = nt.nodes.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
    nt.links.new(tc.outputs['Object'], gr.inputs['Vector'])
    pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.6 if shape == 'disc' else 1.3
    nt.links.new(gr.outputs['Fac'], pw.inputs[0]); nt.links.new(pw.outputs[0], mul.inputs[0])
    nt.links.new(mul.outputs[0], em.inputs['Strength'])
    nt.links.new(tr.outputs[0], add.inputs[0]); nt.links.new(em.outputs[0], add.inputs[1])
    nt.links.new(add.outputs[0], out.inputs['Surface'])
    return m


def no_light(o):
    o.visible_shadow = False
    o.visible_diffuse = False
    o.visible_glossy = False


def backdrop(path, y=8.0):
    """The TV's own backdrop picture (1920x1080), unlit, filling the frame behind everything."""
    hw = (y - CAM_Y) * 18 / 50
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, y, 0), rotation=(math.radians(90), 0, 0))
    o = bpy.context.object
    o.scale = (2 * hw, 2 * hw * 9 / 16, 1)
    m = bpy.data.materials.new('bg'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(os.path.abspath(path)); tex.interpolation = 'Cubic'
    em = nt.nodes.new('ShaderNodeEmission'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tex.outputs['Color'], em.inputs['Color']); nt.links.new(em.outputs[0], out.inputs['Surface'])
    o.data.materials.append(m)
    no_light(o)
    return o


def plane_at(name, y, m):
    """A flat card filling the frame at depth y (for skies)."""
    hw = (y - CAM_Y) * 18 / 50 * 1.04
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, y, 0), rotation=(math.radians(90), 0, 0))
    o = bpy.context.object; o.name = name
    o.scale = (2 * hw, 2 * hw * 9 / 16, 1)
    o.data.materials.append(m); no_light(o)
    return o


def rbox(name, size, loc, m, bevel=0.12, parent=None, sub=True):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new('bevel', 'BEVEL')
    b.width, b.segments, b.limit_method = min(bevel, min(size) * 0.49), 8, 'NONE'
    if sub:
        o.modifiers.new('sub', 'SUBSURF').levels = 1
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def cyl(name, r, depth, loc, m, rot=(math.radians(90), 0, 0), bevel=0.04, parent=None, verts=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL'); b.width, b.segments, b.limit_method = bevel, 6, 'NONE'
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def ball(name, r, loc, m, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=loc)
    o = bpy.context.object; o.name = name
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


_fonts = {}


def font(name, fonts_dir=os.path.expanduser('~/.cache/clip-fonts')):
    """Blender reads .ttf; the site ships .woff2 (needs fonttools and brotli to convert)."""
    if name in _fonts:
        return _fonts[name]
    art = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art', 'fonts')
    os.makedirs(fonts_dir, exist_ok=True)
    ttf = os.path.join(fonts_dir, name + '.ttf')
    if not os.path.exists(ttf):
        from fontTools.ttLib import TTFont
        ft = TTFont(os.path.join(art, name + '.woff2')); ft.flavor = None; ft.save(ttf)
    _fonts[name] = bpy.data.fonts.load(ttf)
    return _fonts[name]


def word(name, text, size, loc, m, extrude=0.16, face='rubik-latin-900-normal'):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body, cu.font, cu.size = text, font(face), size
    cu.align_x, cu.align_y = 'CENTER', 'CENTER'
    cu.extrude, cu.bevel_depth, cu.bevel_resolution = extrude, min(0.03, extrude * 0.4), 3
    o = link(name, cu)
    o.rotation_euler = (math.radians(90), 0, 0)
    o.location = loc
    o.data.materials.append(m)
    return o


def light(name, loc, energy, color, size, target):
    l = bpy.data.lights.new(name, 'AREA'); l.energy, l.color, l.size = energy, srgb(color)[:3], size
    o = link(name, l); o.location = loc
    t = o.constraints.new('TRACK_TO'); t.target = target; t.track_axis, t.up_axis = 'TRACK_NEGATIVE_Z', 'UP_Y'
    return o


def studio(target_loc=(0, 0, 0)):
    """Key, fill and rim, as in the logo sting."""
    t = link('look', None); t.location = target_loc
    light('key', (-4, -8, 6), 1100, '#FFF1E0', 6, t)
    light('fill', (6, -7, 0), 400, '#C9C4FF', 6, t)
    light('rim', (0, 5, 5), 600, '#9FF5E6', 4, t)
    return t


_chip = None


def chip(i, cols):
    """A confetti chip: the same thin rounded chip as the logo sting and the winner celebration."""
    global _chip
    if _chip is None:
        bpy.ops.mesh.primitive_plane_add(size=1)
        c = bpy.context.object
        c.scale = (0.15, 0.075, 1); bpy.ops.object.transform_apply(scale=True)
        _chip = c.data; bpy.data.objects.remove(c)
    o = link('chip%d' % i, _chip.copy())
    o.modifiers.new('solid', 'SOLIDIFY').thickness = 0.012
    o.data.materials.append(cols[i % len(cols)])
    return o


def fly(o, start, p0, v, life, grav=2.2, flutter=0.18, k=2.0, seed=0, step=3):
    spin = Vector([random.uniform(-12, 12) for _ in range(3)])
    o.scale = (0.001,) * 3; o.keyframe_insert('scale', frame=start - 1)
    for f in range(0, life + 1, step):
        t = f / FPS
        drag = (1 - math.exp(-k * t)) / k
        pos = p0 + v * drag + Vector((math.sin(t * 5 + seed) * flutter * t, 0, -grav * t * t))
        s = 1.0 if f < life - 12 else max(0.001, (life - f) / 12)
        key(o, start + f, location=pos, rotation_euler=tuple(spin * t + Vector((seed, seed * 2, seed * 3))), scale=(s, s, s))
    ease_all(o, 'LINEAR')


def burst(n0, n, center, start, cols, speed=(3, 7), life=(40, 60), grav=2.2):
    """n chips thrown out from a point."""
    for j in range(n):
        o = chip(n0 + j, cols)
        a = random.uniform(0, 2 * math.pi); sp = random.uniform(*speed)
        v = Vector((math.cos(a) * sp, -random.uniform(0.5, 4), math.sin(a) * sp * 0.7 + random.uniform(1, 3)))
        fly(o, start + random.randint(0, 3), center.copy(), v, random.randint(*life), grav, 0.15, 2.0, j)
    return n0 + n


def pop_in(o, f, s=1.0, over=1.25, dur=8, rot=None):
    """Scale from nothing with an overshoot."""
    o.scale = (0.001,) * 3; o.keyframe_insert('scale', frame=f - 1)
    key(o, f + dur * 0.6, scale=(s * over,) * 3)
    key(o, f + dur, scale=(s,) * 3)


def pop_out(o, f, s=1.0, dur=6):
    key(o, f, scale=(s,) * 3)
    key(o, f + dur * 0.4, scale=(s * 1.15,) * 3)
    key(o, f + dur, scale=(0.001,) * 3)


def render(sc, out, samples=16, still=None, blend=None, gpu=True, blur=True):
    r = sc.render
    r.engine = 'CYCLES'
    r.resolution_percentage = 100
    if sc.get('size'):   # a scene may ask for its own picture size (game boxes, wipes) and a see-through background
        r.resolution_x, r.resolution_y = sc['size']
    else:
        r.resolution_x, r.resolution_y = 1920, 1080
    r.film_transparent = bool(sc.get('clear'))
    r.use_motion_blur = blur
    r.motion_blur_shutter = 0.5
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4
    sc.cycles.transparent_max_bounces = 24
    if gpu:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        prefs.compute_device_type = 'METAL'
        if hasattr(prefs, 'kernel_optimization_level'):
            prefs.kernel_optimization_level = 'OFF'   # 14 Dec: the background kernel build crashed Blender 5.3.1
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True
        sc.cycles.device = 'GPU'
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    r.image_settings.file_format = 'PNG'
    r.image_settings.color_mode = 'RGBA' if sc.get('clear') else 'RGB'
    if blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(blend))
    os.makedirs(out, exist_ok=True)
    if still is not None:
        sc.frame_set(still)
        r.filepath = os.path.join(out, 'still_%03d.png' % still)
        bpy.ops.render.render(write_still=True)
    else:
        r.filepath = os.path.join(out, 'f_')
        r.use_overwrite = False   # a re-run after a crash carries on from the last frame written (clear the folder for a new look)
        bpy.ops.render.render(animation=True)
