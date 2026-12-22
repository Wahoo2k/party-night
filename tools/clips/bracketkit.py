# Still pieces for Bracket Battle's championship board (21 Dec, Tom: "I want them to look fancier somehow"): leather
# and brass nameplates in the two corners' colours, a gold one for the finalists, an empty brass-rimmed slot, the two
# big fight cards, a metal VS, the trophy and the two gloves that throw the punch. Same ring as the game's title.
# Rendered once on a transparent background; the page stretches the plates with border-image, so the brass rim and the
# screws keep their shape and nothing costs the TV anything per frame.
# Run:  python3 tools/clips/bracketkit.py --out art/bracket [--samples 48] [--only slot-red,cup]   (needs bpy)
import argparse, math, os, sys
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *   # noqa: E402,F403
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('--out', default='art/bracket'); ap.add_argument('--samples', type=int, default=48); ap.add_argument('--only', default='')
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
D = math.radians


def leather(name, dark, light, rough=0.36, scale=5, bump=0.12):
    """Dyed leather: two shades mixed by noise, with a fine grain."""
    m = mat(name, light, rough); nt = m.node_tree; p = nt.nodes['Principled BSDF']; N = nt.nodes.new
    tc, n1, n2, rp, bp = N('ShaderNodeTexCoord'), N('ShaderNodeTexNoise'), N('ShaderNodeTexNoise'), N('ShaderNodeValToRGB'), N('ShaderNodeBump')
    n1.inputs['Scale'].default_value, n1.inputs['Detail'].default_value = scale * 0.35, 6
    n2.inputs['Scale'].default_value, n2.inputs['Detail'].default_value = scale * 9, 4
    e = rp.color_ramp.elements; e[0].position, e[1].position = 0.3, 0.7; e[0].color, e[1].color = srgb(dark), srgb(light)
    for x in (n1, n2):
        nt.links.new(tc.outputs['Object'], x.inputs['Vector'])
    nt.links.new(n1.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], p.inputs['Base Color'])
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = bump, 0.03
    nt.links.new(n2.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], p.inputs['Normal'])
    return m


def metal(name, col='#D9A441', rough=0.26):
    m = mat(name, col, rough); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.9
    return m


def glow(m, e):
    """A little light of its own, so gold reads as gold and not brown."""
    p = m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value = p.inputs['Base Color'].default_value; p.inputs['Emission Strength'].default_value = e
    return m


def torus(nm, R, r, loc, m, rot, parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=64, minor_segments=16)
    o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def shoot(name, w, h, build, world=0.55, crop=None):
    """An orthographic shot w x h pixels, 100 px to the unit, looking at the origin."""
    if a.only and name not in a.only.split(','):
        return
    sc = reset((1, 1)); cam = sc.camera; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(w, h) / 100
    # A long soft light above and a dimmer one below: the metal needs something bright to reflect.
    t = link('look', None)
    light('key', (-2, -7, 7), 1000, '#FFF1E0', 7, t); light('fill', (5, -8, -2), 260, '#C9D2FF', 6, t); light('top', (0, -1.5, 9), 500, '#FFE9C4', 8, t)
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#6d6a80'); sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = world
    build()
    r = sc.render; r.engine = 'CYCLES'; r.resolution_percentage = 100; r.resolution_x, r.resolution_y = w, h; r.film_transparent = True
    sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.max_bounces = a.samples, True, 4
    sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
    f = '/tmp/bk-%s.png' % name; r.filepath = f; bpy.ops.render.render(write_still=True)
    im = Image.open(f)
    if name.startswith(('slot', 'card')) if crop is None else crop:   # stretched on the page, so no empty edge
        im = im.crop(im.split()[3].point(lambda v: 255 * (v > 128)).getbbox())
    im.save(os.path.join(a.out, name + '.webp'), quality=88, method=6)


def rim(w, h, t, depth, m, rad):
    """A raised frame: a rounded box with its middle cut out."""
    o = rbox('rim', (w, depth, h), (0, 0, 0), m, rad, sub=False)
    c = rbox('hole', (w - 2 * t, depth * 4, h - 2 * t), (0, 0, 0), m, max(0.02, rad - t * 0.6), sub=False); c.hide_render = True
    for b in list(o.modifiers) + list(c.modifiers):
        b.affect = 'EDGES'
    # rounded in the picture's plane only, so the frame has straight walls and a small bevel of its own
    for q, rr in ((o, rad), (c, max(0.03, rad - t * 0.6))):
        q.modifiers.clear(); round_plan(q, rr)
    bo = o.modifiers.new('cut', 'BOOLEAN'); bo.operation, bo.object, bo.solver = 'DIFFERENCE', c, 'EXACT'
    b = o.modifiers.new('edge', 'BEVEL'); b.width, b.segments, b.limit_method, b.angle_limit = min(0.045, t * 0.45), 4, 'ANGLE', D(50)
    return o


def round_plan(o, r):
    """Round the four corners seen from the front (edges running along y)."""
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data)
    es = [e for e in bm.edges if abs(e.verts[0].co.x - e.verts[1].co.x) < 1e-5 and abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-5]
    bmesh.ops.bevel(bm, geom=es, offset=r, segments=10, profile=0.5, affect='EDGES'); bm.to_mesh(o.data); bm.free()


def face(w, h, y, th, m, rad, soft=0.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y, 0)); o = bpy.context.object; o.scale = (w, th, h); bpy.ops.object.transform_apply(scale=True)
    round_plan(o, rad); b = o.modifiers.new('b', 'BEVEL'); b.width, b.segments, b.limit_method, b.angle_limit = soft, 5, 'ANGLE', D(50)
    bpy.ops.object.shade_auto_smooth(angle=D(40)) if hasattr(bpy.ops.object, 'shade_auto_smooth') else None
    o.data.materials.append(m); return o


def screw(x, z, m, r=0.07, y=-0.3):
    cyl('s', r, 0.08, (x, y, z), m, bevel=0.02)


BR = lambda: metal('brass', '#D9A03C', 0.24)
RED, BLUE = ('#8E0F1C', '#C4202F'), ('#123A92', '#2358C8')


def slot(cols, metalcol=None, gold=False):
    w, h = 4.0, 1.2; br = metal('brass', metalcol or '#D9A03C', 0.24)
    face(w - 0.12, h - 0.12, 0.02, 0.34, glow(metal('gf', '#FFC24A', 0.34), 0.2) if gold else leather('l', *cols), 0.2)
    rim(w, h, 0.1, 0.46, metal('gr', '#FFD98A', 0.18) if gold else br, 0.24)


def empty():
    w, h = 4.0, 1.2
    face(w - 0.1, h - 0.1, 0.25, 0.1, mat('well', '#120709', 0.8), 0.2); rim(w, h, 0.07, 0.4, metal('old', '#7A5A2C', 0.42), 0.24)


def card(cols):
    w, h = 8.0, 4.0; br = BR()
    face(w - 0.2, h - 0.2, 0.05, 0.4, leather('l', *cols, scale=4), 0.36, 0.08); rim(w, h, 0.17, 0.62, br, 0.42)
    # a stitched line inside the brass, and a screw in each corner
    st = mat('thread', '#E8CF9A', 0.7)
    for sx in (-1, 1):
        for sz in (-1, 1):
            screw(sx * (w / 2 - 0.42), sz * (h / 2 - 0.42), br, 0.11, -0.18)
    for k in range(-13, 14):
        for sz in (-1, 1):
            rbox('t', (0.15, 0.05, 0.035), (k * 0.25, -0.16, sz * (h / 2 - 0.34)), st, 0.012, sub=False)
    for k in range(-5, 6):
        for sx in (-1, 1):
            rbox('t', (0.035, 0.05, 0.15), (sx * (w / 2 - 0.34), -0.16, k * 0.25), st, 0.012, sub=False)


def cup():
    g, dk = glow(metal('gold', '#F7BC45', 0.2), 0.1), mat('wood', '#2A1410', 0.35)
    # the bowl, stem and foot are one turned profile
    prof = [(0.0, -1.2), (0.52, -1.2), (0.5, -1.1), (0.24, -1.0), (0.13, -0.8), (0.12, -0.62), (0.2, -0.56), (0.12, -0.5), (0.16, -0.36), (0.5, -0.12), (0.78, 0.3), (0.88, 0.8), (0.92, 1.2), (1.0, 1.28), (0.97, 1.34), (0.86, 1.3), (0.8, 0.8), (0.0, 0.2)]
    me = bpy.data.meshes.new('cup'); n = 72; vs = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
    me.from_pydata(vs, [], fs); o = link('cup', me); me.materials.append(g); o.modifiers.new('s', 'SUBSURF').render_levels = 2; me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    for q in (-1, 1):
        t = torus('h', 0.42, 0.075, (q * 0.98, 0, 0.62), g, (D(90), 0, 0)); t.scale = (0.85, 1.15, 1)
    cyl('b1', 0.62, 0.42, (0, 0, -1.42), dk, (0, 0, 0), 0.05); cyl('b2', 0.72, 0.16, (0, 0, -1.68), dk, (0, 0, 0), 0.05)
    rbox('pl', (0.66, 0.05, 0.22), (0, -0.62, -1.42), g, 0.02, sub=False)
    import random
    pts = [(0.3 if i % 2 == 0 else 0.13) for i in range(10)]; v = [(p * math.sin(i * math.pi / 5), 0, p * math.cos(i * math.pi / 5)) for i, p in enumerate(pts)]
    ms = bpy.data.meshes.new('star'); ms.from_pydata(v, [], [tuple(range(10))]); s = link('star', ms); s.location = (0, -0.93, 0.72); s.rotation_euler = (D(-10), 0, 0); ms.materials.append(metal('st', '#FFE7A6', 0.3)); so = s.modifiers.new('so', 'SOLIDIFY'); so.thickness, so.offset = 0.08, 0
    bpy.context.scene.camera.location = (0, -13, 2.0); bpy.context.scene.camera.rotation_euler = (D(82), 0, 0)


def glove(cols, flip):
    """A leather boxing glove, knuckles towards +x (the title's glove, on its own)."""
    m, cf = leather('gl', *cols, rough=0.28), leather('cf', '#CDBE9F', '#EFE3CB', 0.7, 8); g = link('g', None)
    for loc, sc_, rot in (((0.25, 0, 0.1), (0.98, 0.74, 0.8), 0), ((-0.45, 0, 0), (0.72, 0.62, 0.64), 0)):
        ball('b', 1, loc, m, g).scale = sc_
    t = ball('t', 1, (0.1, -0.62, 0.34), m, g); t.scale = (0.62, 0.28, 0.28); t.rotation_euler = (0, D(-14), D(8))
    cyl('c', 0.6, 0.85, (-1.25, 0, -0.02), cf, (0, D(90), 0), 0.1, g)
    for x in (-0.86, -1.66):
        torus('r', 0.6, 0.07, (x, 0, -0.02), m, (0, D(90), 0), g)
    g.scale = (-1.5 if flip else 1.5, 1.5, 1.5); g.location = (0.55 if not flip else -0.55, 0, -0.08)


if __name__ == '__main__':   # letterskit.py borrows the pieces above
    os.makedirs(a.out, exist_ok=True)
    shoot('slot-red', 420, 132, lambda: slot(RED)); shoot('slot-blue', 420, 132, lambda: slot(BLUE)); shoot('slot-gold', 420, 132, lambda: slot(None, gold=True)); shoot('slot-empty', 420, 132, empty)
    shoot('card-red', 824, 424, lambda: card(RED)); shoot('card-blue', 824, 424, lambda: card(BLUE))
    shoot('cup', 300, 360, cup); shoot('glove-red', 480, 300, lambda: glove(RED, False)); shoot('glove-blue', 480, 300, lambda: glove(BLUE, True))
    shoot('vs', 300, 210, lambda: word('vs', 'VS', 1.75, (0, 0, -0.03), glow(metal('g', '#FFC24A', 0.28), 0.22), 0.3))
