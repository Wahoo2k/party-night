# Still pieces for Bracket Battle's live bracket (16 Dec, Tom: "the actual brackets ... could use an upgrade"), in the
# look of the arena, versus and champion clips: glossy plates for the slots, the two face-off panels, the gold VS and
# the trophy for the middle slot. Rendered once on a transparent background; the page stretches the plates with
# border-image (the rounded ends keep their shape), so nothing here moves or costs the TV anything per frame.
# Run:  blender -b -P tools/clips/pieces.py -- --out art/bracket [--samples 64]
import argparse, math, os, sys
import bpy
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *   # noqa: E402,F403

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='art/bracket'); ap.add_argument('--samples', type=int, default=64)
a = ap.parse_args(argv)
NAVY, TEAL, CORAL, GOLD, CREAM = '#3B3F94', '#2ED3B7', '#FF6F61', '#FFC53D', '#FFF4E0'


def kit_render_setup(sc):
    """render()'s settings (Cycles on the GPU, Standard view) without its own render."""
    op = bpy.ops.render.render
    bpy.ops.render.render = lambda **k: None
    try:
        render(sc, '/tmp/bk-pieces', a.samples, 1, blur=False)
    finally:
        bpy.ops.render.render = op


def shoot(name, w, h, build):
    """An orthographic shot w x h pixels, 100 px to the unit, looking at the origin."""
    sc = reset((1, 1))
    cam = sc.camera; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(w, h) / 100
    studio()
    build()
    r = sc.render
    kit_render_setup(sc)
    r.resolution_x, r.resolution_y = w, h; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'
    r.filepath = os.path.join(os.path.abspath(a.out), name + '.png')
    bpy.ops.render.render(write_still=True)


def plate(col, cap=None, side=0, w=6.0, h=1.08):
    rbox('plate', (w, 0.5, h), (0, 0, 0), mat('p', col, 0.32), 0.34)
    if cap:   # a coloured end cap on the outer side
        rbox('cap', (0.6, 0.56, h + 0.02), (side * (w / 2 - 0.29), -0.02, 0), mat('c', cap, 0.3), 0.2)


os.makedirs(a.out, exist_ok=True)
shoot('slot-l', 620, 128, lambda: plate(NAVY, TEAL, -1))
shoot('slot-r', 620, 128, lambda: plate(NAVY, CORAL, 1))
shoot('slot-gold', 620, 128, lambda: plate(GOLD))
shoot('face-l', 1040, 400, lambda: rbox('f', (10.2, 0.5, 3.8), (0, 0, 0), mat('t', TEAL, 0.38), 0.45))
shoot('face-r', 1040, 400, lambda: rbox('f', (10.2, 0.5, 3.8), (0, 0, 0), mat('c', CORAL, 0.38), 0.45))
shoot('vs', 340, 240, lambda: word('vs', 'VS', 1.9, (0, 0, -0.05), mat('g', GOLD, 0.3), 0.4))


def cup():
    g = mat('gold', GOLD, 0.25)
    rbox('base', (1.5, 1.0, 0.45), (0, 0, -1.55), mat('wood', '#5A3A2A', 0.5), 0.08)
    cyl('stem', 0.16, 0.8, (0, 0, -1.0), g, rot=(0, 0, 0)); cyl('foot', 0.5, 0.18, (0, 0, -1.3), g, rot=(0, 0, 0))
    c = cyl('cup', 0.85, 1.3, (0, 0, 0.0), g, rot=(0, 0, 0))
    t = c.modifiers.new('taper', 'SIMPLE_DEFORM'); t.deform_method = 'TAPER'; t.factor = 0.55; t.deform_axis = 'Z'
    for sd in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.36, minor_radius=0.08, location=(sd * 0.95, 0, 0.15), rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(g); bpy.ops.object.shade_smooth()
    bpy.context.scene.camera.location.z = -0.15


shoot('cup', 400, 400, cup)
