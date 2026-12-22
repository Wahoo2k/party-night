# Name Jar's jar (22 Dec, "make the visuals top notch"): the glass jar from the game's title with 0, a few, half, most or
# all of its folded name slips in it, one still picture each (art/bowl/jar-0..4.webp). The page swaps them as names go.
# Run:  python3 tools/clips/jarkit.py --out art/bowl [--samples 48] [--only 0,4]   (needs bpy, ~20 s a picture)
import argparse, math, os, random, sys
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import reset, link, light, mat, srgb   # noqa: E402
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('--out', default='art/bowl'); ap.add_argument('--samples', type=int, default=48); ap.add_argument('--only', default='0,1,2,3,4')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
D, W, H, R, TALL = math.radians, 560, 560, 1.95, 3.5
PAPER = ['#FFF3D6', '#FFD166', '#FF9A7E', '#B79CFF', '#8FE3C8', '#FFF3D6', '#FF8FB1']


def lathe(name, prof, m):
    """A shape turned round the upright axis from (radius, height) points."""
    n = 72; vs = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.update(); o = link(name, me)
    for f in me.polygons: f.use_smooth = True
    me.materials.append(m); return o


def slip(rnd, x, y, z, m):
    """A name slip folded once down the middle."""
    w, h, f = .34, .5, rnd.uniform(.08, .2); me = bpy.data.meshes.new('slip')
    me.from_pydata([(-w, -h, 0), (0, -h, f), (w, -h, 0), (-w, h, 0), (0, h, f), (w, h, 0)], [], [(0, 1, 4, 3), (1, 2, 5, 4)]); o = link('slip', me); me.materials.append(m)
    o.location = (x, y, z); o.rotation_euler = (rnd.uniform(-1.3, 1.3), rnd.uniform(-.9, .9), rnd.uniform(0, 6.3)); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02


def build(level):
    sc = reset((1, 1)); cam = sc.camera; cam.data.type = 'ORTHO'; cam.data.ortho_scale = W / 100; t = link('look', None); t.location = (0, 0, 0)
    light('key', (-4, -6, 6), 900, '#FFE7C4', 4, t); light('fill', (6, -5, 1), 320, '#B9C4FF', 5, t); light('back', (1, 6, 4), 700, '#FFD9A0', 4, t)
    bg = sc.world.node_tree.nodes['Background'].inputs; bg['Color'].default_value, bg['Strength'].default_value = srgb('#4a4668'), .7
    # Thin clear glass: mostly see-through, brighter toward its edges, so it keeps its shape on any background.
    g = bpy.data.materials.new('glass'); g.use_nodes = True; nt = g.node_tree; N = nt.nodes.new; L = nt.links.new; out = nt.nodes['Material Output']
    tr, gl, mx, lw = N('ShaderNodeBsdfTransparent'), N('ShaderNodeBsdfGlossy'), N('ShaderNodeMixShader'), N('ShaderNodeLayerWeight'); gl.inputs['Roughness'].default_value = .06; gl.inputs['Color'].default_value = srgb('#E4F1FF')
    lw.inputs['Blend'].default_value = .32; mr = N('ShaderNodeMapRange'); mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = .07, .85
    L(lw.outputs['Facing'], mr.inputs['Value']); L(mr.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(gl.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs['Surface'])
    b = -TALL / 2 - .35; prof = [(0, b), (R - .35, b), (R - .1, b + .1), (R, b + .35), (R, b + TALL - .5), (R - .12, b + TALL - .2), (R - .42, b + TALL), (R - .42, b + TALL + .3)]
    lathe('body', prof, g); gold = mat('gold', '#FFC24A', .22); gold.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .9
    bpy.ops.mesh.primitive_torus_add(major_radius=R - .4, minor_radius=.1, location=(0, 0, b + TALL + .33), major_segments=80, minor_segments=18); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(gold)
    bpy.ops.mesh.primitive_torus_add(major_radius=R - .12, minor_radius=.09, location=(0, 0, b + .04), major_segments=80, minor_segments=18); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(gold)
    rnd = random.Random(7); ms = [mat('p%d' % i, c, .7) for i, c in enumerate(PAPER)]; top = [0, .55, 1.35, 2.15, 2.95][level]; z = .22
    while z < top:
        for k in range(15):
            q = rnd.uniform(0, 6.3); r = (R - .62) * math.sqrt(rnd.random()); slip(rnd, r * math.cos(q), r * math.sin(q), b + z + rnd.uniform(-.06, .1), ms[rnd.randrange(len(ms))])
        z += .17
    cam.location = (0, -12, 1.9); cam.rotation_euler = (D(90) - math.atan2(1.9, 12), 0, 0)
    r = sc.render; r.engine = 'CYCLES'; r.resolution_percentage = 100; r.resolution_x, r.resolution_y = W, H; r.film_transparent = True
    sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.max_bounces, sc.cycles.transparent_max_bounces = a.samples, True, 5, 12
    sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
    tmp = '/tmp/jar-%d.png' % os.getpid(); r.filepath = tmp; bpy.ops.render.render(write_still=True); Image.open(tmp).save(os.path.join(a.out, 'jar-%d.webp' % level), quality=88, method=6); print('done jar', level, flush=True)


for n in a.only.split(','): build(int(n))
