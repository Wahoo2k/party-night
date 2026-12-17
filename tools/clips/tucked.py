# Tucked Away's rendered stills (17 Dec, Tom: Blender art for the new games). Stills only, no video: the TV shows them
# as plain pictures, and the one that moves (the magnifying glass on a reveal) is moved by one-shot CSS.
#   glass   a brass magnifying glass seen from straight above, clear background and a clear lens  -> <out>/glass.png
#   desk    the backdrop: a green baize desk under a lamp, props at the edges, dark in the middle -> <out>/desk.png
#   box     the picture behind the game: a patterned rug, critters in its colours, the glass over one -> <out>/box.png
#   boxtop  the same from further back with the glass in the top half, for the lettered box        -> <out>/boxtop.png
# Run:  python3 tools/clips/tucked.py --what glass --out /tmp/tucked [--samples 64]      (pip install bpy pillow)
import argparse, math, random, sys, os
import bpy, bmesh
from mathutils import Vector

ap = argparse.ArgumentParser(); ap.add_argument('--what', default='glass'); ap.add_argument('--out', default='/tmp/tucked'); ap.add_argument('--samples', type=int, default=64)
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
os.makedirs(A.out, exist_ok=True)

def srgb(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (a,)
def mat(name, col, rough=0.45, metal=0.0, emit=0.0, alpha=1.0, trans=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = srgb(col); b.inputs['Emission Strength'].default_value = emit
    if trans and 'Transmission Weight' in b.inputs: b.inputs['Transmission Weight'].default_value = trans
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    return m
def reset(w, h, clear=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = A.samples; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
    sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100; sc.render.film_transparent = clear
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    return sc
def world(sc, col, strength):
    bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = srgb(col); bg.inputs[1].default_value = strength
def link(o): bpy.context.scene.collection.objects.link(o); return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def prim(name, make, m, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), parent=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); make(bm); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); o.location = loc; o.rotation_euler = rot; o.scale = scale; o.data.materials.append(m); smooth(o)
    if parent: o.parent = parent
    return o
def ball(name, r, loc, m, scale=(1, 1, 1), parent=None, rot=(0, 0, 0)):
    return prim(name, lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=16, radius=r), m, loc, rot, scale, parent)
def cyl(name, r, depth, loc, m, rot=(0, 0, 0), r2=None, parent=None):
    return prim(name, lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=r, radius2=r if r2 is None else r2, depth=depth), m, loc, rot, parent=parent)
def torus(name, R, r, loc, m, parent=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); U, V = 72, 18
    vs = [[bm.verts.new(((R + r * math.cos(2 * math.pi * j / V)) * math.cos(2 * math.pi * i / U), (R + r * math.cos(2 * math.pi * j / V)) * math.sin(2 * math.pi * i / U), r * math.sin(2 * math.pi * j / V))) for j in range(V)] for i in range(U)]
    for i in range(U):
        for j in range(V): bm.faces.new((vs[i][j], vs[(i + 1) % U][j], vs[(i + 1) % U][(j + 1) % V], vs[i][(j + 1) % V]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); o.location = loc; o.data.materials.append(m); smooth(o)
    if parent: o.parent = parent
    return o
def plane(name, sx, sy, m, loc=(0, 0, 0)):
    return prim(name, lambda bm: bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1), m, loc, scale=(sx, sy, 1))
def empty(name, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    e = link(bpy.data.objects.new(name, None)); e.location = loc; e.rotation_euler = rot; e.scale = (scale,) * 3; return e
def area(name, loc, size, power, col='#ffffff', look=(0, 0, 0)):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = power; l.size = size; l.color = srgb(col)[:3]
    o = link(bpy.data.objects.new(name, l)); o.location = loc; aim(o, look); return o
def aim(o, at):
    d = Vector(at) - Vector(o.location); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
def camera(sc, loc, at, lens=50, ortho=None):
    c = bpy.data.cameras.new('cam'); c.lens = lens
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    o = link(bpy.data.objects.new('cam', c)); o.location = loc; aim(o, at); sc.camera = o; return o
def render(sc, name):
    sc.render.filepath = os.path.join(A.out, name); bpy.ops.render.render(write_still=True); print('wrote', sc.render.filepath)

# The magnifying glass, lying flat at z=0 with its lens centred on the origin and its handle toward +x -y.
def glass(parent=None, R=1.0, lens_alpha=0.10):
    brass = mat('brass', '#d9a441', rough=0.22, metal=1.0); dark = mat('brassdark', '#8a5a1c', rough=0.35, metal=1.0)
    wood = mat('wood', '#7a3f1d', rough=0.38); g = empty('glass'); g.parent = parent
    torus('rim', R, 0.095, (0, 0, 0.1), brass, g); torus('rim2', R - 0.085, 0.03, (0, 0, 0.17), dark, g)
    lens = mat('lens', '#eaf6ff', rough=0.03, alpha=lens_alpha); lens.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 1.0
    ball('lensdome', R - 0.07, (0, 0, 0.08), lens, scale=(1, 1, 0.10), parent=g)
    h = empty('handle', rot=(0, 0, math.radians(-45))); h.parent = g      # the handle runs along its own +x
    cyl('neck', 0.075, 0.34, (R + 0.2, 0, 0.1), brass, rot=(0, math.pi / 2, 0), parent=h)
    cyl('ferrule', 0.13, 0.2, (R + 0.44, 0, 0.1), dark, rot=(0, math.pi / 2, 0), parent=h)
    cyl('grip', 0.15, 1.25, (R + 1.16, 0, 0.1), wood, rot=(0, math.pi / 2, 0), r2=0.12, parent=h)
    ball('cap', 0.15, (R + 1.79, 0, 0.1), brass, scale=(0.6, 1, 1), parent=h)
    return g

# A critter (a gecko) modelled from balls, about 1.3 long, nose toward +y, lying on z=0.
def gecko(col, spot, eye='#20140c', parent=None):
    m = mat('g', col, rough=0.5); s = mat('gs', spot, rough=0.5); e = mat('ge', eye, rough=0.15); g = empty('gecko'); g.parent = parent
    ball('body', 0.2, (0, 0, 0.13), m, scale=(1, 1.9, 0.6), parent=g); ball('head', 0.19, (0, 0.5, 0.14), m, scale=(1, 1.05, 0.65), parent=g)
    for sx in (-1, 1):
        ball('eye', 0.045, (sx * 0.1, 0.56, 0.24), e, parent=g)
        for y, a in ((0.22, 0.6), (-0.2, -0.5)):
            for k in range(5): ball('leg', 0.06 - k * 0.004, (sx * (0.16 + k * 0.07), y + a * k * 0.05, 0.07), m, parent=g)
            ball('foot', 0.085, (sx * 0.5, y + a * 0.26, 0.05), m, scale=(1, 1, 0.45), parent=g)
    for k in range(16):       # the tail curls round
        t = k / 15; ang = t * 2.4; r = 0.36
        ball('tail', 0.12 - t * 0.085, (r - r * math.cos(ang), -0.42 - r * math.sin(ang) * 1.1, 0.09 - t * 0.03), m, parent=g)
    for x, y, r in ((0, 0.18, 0.06), (-0.07, -0.02, 0.05), (0.07, -0.2, 0.045), (0, 0.5, 0.04)): ball('spot', r, (x, y, 0.235 - abs(y - 0.1) * 0.05), s, scale=(1, 1, 0.3), parent=g)
    return g

def rug_image(path, n=9):
    from PIL import Image, ImageDraw
    T = 128; im = Image.new('RGB', (T * n, T * n), '#b4472e'); d = ImageDraw.Draw(im)
    for i in range(n):
        for j in range(n):
            cx, cy = i * T + T // 2, j * T + T // 2
            for r, c in ((58, '#e7b04a'), (40, '#1f6f6b'), (22, '#f3e3c0'), (9, '#b4472e')): d.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], fill=c)
    im.save(path); return path
def textured(name, path, rough=0.85):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m
def uv_plane(name, sx, sy, m, loc=(0, 0, 0), rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name); me.from_pydata([(-sx, -sy, 0), (sx, -sy, 0), (sx, sy, 0), (-sx, sy, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new();
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
    o = link(bpy.data.objects.new(name, me)); o.location = loc; o.rotation_euler = rot; o.data.materials.append(m); return o

if A.what == 'glass':
    sc = reset(900, 900, clear=True); world(sc, '#ffffff', 0.35); glass()
    camera(sc, (0.72, -0.72, 10), (0.72, -0.72, 0), ortho=4.5)
    area('key', (-3, 3, 6), 6, 900, '#fff4dc'); area('fill', (4, -3, 5), 5, 250, '#cfe4ff')
    render(sc, 'glass.png')

if A.what == 'desk':
    sc = reset(1920, 1080); world(sc, '#0a1a14', 0.12)
    plane('baize', 14, 9, mat('baize', '#124231', rough=0.95)); glass(empty('g', (-4.75, -2.05, 0), (0, 0, math.radians(215)), 0.78), lens_alpha=0.06)
    for col, spot, x, y, a in (('#8dff5a', '#fff27a', 4.9, -2.45, 40), ('#ff9f43', '#ffe3b8', 5.05, 2.5, 150), ('#3fa9f5', '#ffd166', -5.0, 2.55, -120)): gecko(col, spot, parent=empty('c', (x, y, 0), (0, 0, math.radians(a)), 0.8))
    camera(sc, (0, 0, 16), (0, 0, 0), lens=50)
    area('lamp', (-5, 4, 5), 4, 700, '#ffd9a0', look=(-3, 1.5, 0)); area('fill', (6, -4, 7), 8, 140, '#9fd8c0')
    render(sc, 'desk.png')

if A.what in ('box', 'boxtop'):
    sc = reset(1280, 965); world(sc, '#0b1a16', 0.2)
    plane('floor', 20, 20, mat('floor', '#123024', rough=0.9), (0, 0, -0.06))
    prim('edge', lambda bm: bmesh.ops.create_cube(bm, size=1), mat('edge', '#f3e3c0', rough=0.9), (0, 0, -0.03), (0, 0, math.radians(-6)), (8.8, 6.4, 0.05))
    uv_plane('rug', 4.2, 3.0, textured('rugm', rug_image(os.path.join(A.out, 'rug.png'))), rot=(0, 0, math.radians(-6)))
    for col, spot, x, y, a, s in (('#b4472e', '#e7b04a', -2.5, 1.2, 70, 1.25), ('#1f6f6b', '#e7b04a', 2.9, 1.5, -40, 1.2), ('#e7b04a', '#b4472e', -2.1, -1.5, 200, 1.1), ('#6dff3a', '#fff27a', 0.3, -0.1, 24, 1.5)):
        gecko(col, spot, parent=empty('c', (x, y, 0.01), (0, 0, math.radians(a)), s))
    glass(empty('g', (0.3, 0.05, 0.7), (math.radians(4), math.radians(-5), 0), 1.5), lens_alpha=0.05)
    if A.what == 'box': camera(sc, (0, -5.0, 10.5), (0.2, -0.2, 0), lens=42)
    else: camera(sc, (0.5, -7.4, 12.5), (0.7, -2.75, 0), lens=44)
    area('key', (-4, -3, 8), 7, 1000, '#ffe9c4'); area('rim', (5, 4, 5), 5, 350, '#9fe8c8'); area('spot', (0.3, -0.1, 4), 1.2, 90, '#ffffff', look=(0.3, -0.1, 0))
    render(sc, A.what + '.png')
