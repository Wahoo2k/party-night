# Medal Rush art (20 Dec): four Blender stills the game draws behind its own moving pieces.
#   stadium  night stadium: sky, floodlights, packed stands (behind the track, the long-jump pit and the tower stack)
#   court    indoor arena wall and stands (behind the free-throw hoop; the floor and hoop are drawn in code)
#   pub      warm wood-panelled wall (behind the dartboard)
#   board    the dartboard itself, transparent outside, rings at exactly the game's scoring radii
# 21 Dec (Tom: "the graphics can be further improved"), for the newer events:
#   aquatic  indoor diving hall: tiled wall, windows, stands, lights (behind the high-dive towers; water drawn in code)
#   ice      curling ice from above: pebbled, scratched, boards along the sides (the house rings are drawn in code)
#   snow     a groomed slope from above: corduroy, bumps, pines along the edges (gates and skiers drawn in code)
# Stills only, no video, so the onn draws them for free. Run: python3 tools/clips/medals.py --what all --out /tmp/mdart
# (pip install bpy), then python3 tools/clips/medals.py --webp /tmp/mdart art/medals
import argparse, math, os, random, sys

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1,)

def webp(src, dst):
    from PIL import Image
    os.makedirs(dst, exist_ok=True)
    for n in ('stadium', 'court', 'pub', 'board', 'aquatic', 'ice', 'snow'):
        p = os.path.join(src, n + '.png')
        if os.path.exists(p): Image.open(p).save(os.path.join(dst, n + '.webp'), 'WEBP', quality=82, method=6)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/mdart'); ap.add_argument('--samples', type=int, default=48); ap.add_argument('--webp', nargs=2)
    a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
    if a.webp: return webp(*a.webp)
    global bpy; import bpy
    os.makedirs(a.out, exist_ok=True)
    for n in (['stadium', 'court', 'pub', 'board', 'aquatic', 'ice', 'snow'] if a.what == 'all' else a.what.split(',')):
        globals()[n](); render(os.path.join(a.out, n + '.png'), a.samples, n == 'board')

def reset(res=(1280, 720)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    return sc

def link(name, data):
    o = bpy.data.objects.new(name, data); bpy.context.scene.collection.objects.link(o); return o

def mat(name, col, rough=0.6, emit=0.0, emcol=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = srgb(emcol or col); b.inputs['Emission Strength'].default_value = emit
    return m

def box(name, loc, size, m):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.name = name; o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); o.data.materials.append(m); return o

def cam(loc, rot, lens=35, ortho=None):
    c = link('cam', bpy.data.cameras.new('cam')); c.location = loc; c.rotation_euler = [math.radians(r) for r in rot]; c.data.lens = lens
    if ortho: c.data.type = 'ORTHO'; c.data.ortho_scale = ortho
    bpy.context.scene.camera = c; return c

def sky(top, bot, strength=1.0):
    nt = bpy.context.scene.world.node_tree; n = nt.nodes; bg = n['Background']
    tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); ramp = n.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs[0])
    ramp.color_ramp.elements[0].position = 0.45; ramp.color_ramp.elements[0].color = srgb(bot); ramp.color_ramp.elements[1].position = 0.75; ramp.color_ramp.elements[1].color = srgb(top)
    nt.links.new(ramp.outputs[0], bg.inputs['Color']); bg.inputs['Strength'].default_value = strength

SHIRTS = ['#ff8a3d', '#ffd84a', '#5be37d', '#2fb4ff', '#b48cff', '#ff6b9a', '#f4f1e8', '#e8443a', '#2f8cff']
def fans(x0, x1, z0, y0, rows, step_y, step_z, gap, rnd, scale=1.0):
    """Tiered stands from (x0..x1) with a fan on each seat: a body capsule and a head, in mixed shirt colours."""
    mats = [mat('shirt%d' % i, c, 0.7) for i, c in enumerate(SHIRTS)]
    skin = [mat('skin%d' % i, c, 0.6) for i, c in enumerate(['#f2c9a0', '#c98e62', '#8d5a3b', '#e7b48a', '#5e3b26'])]
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8); head = bpy.context.object.data; bpy.data.objects.remove(bpy.context.object)
    bpy.ops.mesh.primitive_cylinder_add(vertices=10); body = bpy.context.object.data; bpy.data.objects.remove(bpy.context.object)
    head.materials.append(skin[0]); body.materials.append(mats[0])   # one slot each; every fan picks its own colour on the object
    def put(data, loc, scale, m, rot=(0, 0, 0)):
        o = link('fan', data); o.location = loc; o.scale = scale; o.rotation_euler = rot
        o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m; return o
    cm = mat('concrete', '#26304d', 0.9)
    for r in range(rows):
        y, z = y0 + r * step_y, z0 + r * step_z
        box('tier%d' % r, ((x0 + x1) / 2, y + step_y / 2, z - 0.15), (x1 - x0, step_y, 0.3), cm)
        x = x0 + rnd.random() * gap
        while x < x1:
            if rnd.random() < 0.92:
                s = scale * (0.85 + rnd.random() * 0.3); shirt = rnd.choice(mats)
                put(body, (x, y + 0.2, z + 0.35 * s), (0.17 * s, 0.13 * s, 0.33 * s), shirt)
                put(head, (x, y + 0.2, z + 0.82 * s), (0.15 * s,) * 3, rnd.choice(skin))
                if rnd.random() < 0.12: put(body, (x + 0.15 * s, y + 0.2, z + 1.05 * s), (0.05 * s, 0.05 * s, 0.25 * s), shirt, (0, 0.4, 0))
            x += gap * (0.9 + rnd.random() * 0.25)

def floodlight(loc, aim_rot, n=3):
    pole = mat('pole', '#3a4258', 0.5); lamp = mat('lamp', '#ffffff', 0.3, 25, '#fff6dc')
    box('pole', (loc[0], loc[1], loc[2] / 2), (0.4, 0.4, loc[2]), pole)
    for i in range(n):
        for j in range(2):
            box('lamp', (loc[0] + (i - (n - 1) / 2) * 0.9, loc[1] - 0.2, loc[2] + j * 0.8), (0.75, 0.2, 0.6), lamp)
    l = link('spot', bpy.data.lights.new('spot', 'SPOT')); l.location = (loc[0], loc[1] - 1, loc[2]); l.rotation_euler = [math.radians(r) for r in aim_rot]; l.data.energy = 60000; l.data.spot_size = math.radians(80); l.data.color = (1, 0.96, 0.88)

def stadium():
    reset(); rnd = random.Random(4); sky('#0a1534', '#2b4c8a', 0.8)
    for i in range(120):   # stars
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.04 + rnd.random() * 0.05, location=(rnd.uniform(-40, 40), 60, rnd.uniform(14, 30)))
        bpy.context.object.data.materials.append(mat('star', '#ffffff', 1, 6))
    box('ground', (0, 0, -0.05), (200, 200, 0.1), mat('grass', '#2f7a46', 0.9))
    fans(-30, 30, 0.4, 14, 12, 1.1, 0.75, 0.62, rnd)
    box('roof', (0, 28, 10.6), (64, 6, 0.5), mat('roof', '#1a2440', 0.6))
    box('band', (0, 13.6, 0.9), (64, 0.3, 1.3), mat('board', '#163d80', 0.4, 0.6, '#1f5fc8'))
    for x in (-24, 24): floodlight((x, 30, 18), (55, 0, 0))
    l = link('sun', bpy.data.lights.new('sun', 'SUN')); l.data.energy = 1.2; l.rotation_euler = (math.radians(50), 0, math.radians(15))
    cam((0, -10, 1.6), (97, 0, 0), 22)

def court():
    reset(); rnd = random.Random(9); sky('#0b1430', '#132650', 0.3)
    box('floor', (0, 0, -0.05), (80, 80, 0.1), mat('wood', '#a86a35', 0.45))
    fans(-22, 22, 1.4, 9, 10, 1.0, 0.7, 0.6, rnd)
    box('wall', (0, 8.6, 0.7), (60, 0.3, 1.4), mat('ad', '#b8322a', 0.4, 0.5, '#ff5a4e'))
    for i in range(7):
        box('light', (-18 + i * 6, 14, 13), (2.6, 2.6, 0.2), mat('lite', '#ffffff', 0.2, 18, '#fff3d6'))
    box('ceiling', (0, 10, 13.5), (80, 30, 0.4), mat('ceil', '#121a30', 0.9))
    l = link('area', bpy.data.lights.new('area', 'AREA')); l.location = (0, 2, 12); l.data.energy = 3500; l.data.size = 20
    cam((0, -4, 3.0), (84, 0, 0), 24)

def pub():
    reset(); sky('#20140c', '#20140c', 0.2)
    wood = [mat('w%d' % i, c, 0.55) for i, c in enumerate(['#6b4228', '#5c3820', '#74492c', '#62402a'])]
    for i in range(30): box('plank', (-15 + i, 0, 5), (0.98, 0.2, 14), wood[i % 4])
    box('rail', (0, -0.2, 1.4), (34, 0.3, 0.25), mat('rail', '#3a2414', 0.4))
    box('rail2', (0, -0.2, 9.4), (34, 0.3, 0.25), mat('rail', '#3a2414', 0.4))
    for x in (-9, 9):
        l = link('lamp', bpy.data.lights.new('lamp', 'SPOT')); l.location = (x * 0.6, -4, 9); l.rotation_euler = (math.radians(40), 0, 0); l.data.energy = 2500; l.data.spot_size = math.radians(70); l.data.color = (1, 0.75, 0.45)
    l = link('fill', bpy.data.lights.new('fill', 'AREA')); l.location = (0, -6, 5); l.rotation_euler = (math.radians(90), 0, 0); l.data.energy = 600; l.data.size = 12; l.data.color = (1, 0.8, 0.6)
    cam((0, -11, 5), (90, 0, 0), 30)

def board():
    reset((1024, 1024)); bpy.context.scene.render.film_transparent = True; sky('#ffffff', '#ffffff', 1.0)
    rings = [(1.08, '#5a3a22'), (1.0, '#f4f1e8'), (0.85, '#222222'), (0.65, '#2f8cff'), (0.45, '#e8443a'), (0.25, '#ffd84a'), (0.08, '#e8443a')]
    for i, (r, c) in enumerate(rings):
        bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=r, depth=0.1, location=(0, 0, 0.1 * i + (0 if i else -0.15)))
        bpy.context.object.data.materials.append(mat('r%d' % i, c, 0.75 if i else 0.45))
        if i: bpy.ops.object.shade_smooth()
    wire = mat('wire', '#c9ced8', 0.25); wire.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 1
    for k in (1.0, 0.85, 0.65, 0.45, 0.25, 0.08):
        bpy.ops.mesh.primitive_torus_add(major_radius=k, minor_radius=0.008, location=(0, 0, 0.75)); bpy.context.object.data.materials.append(wire)
    for i in range(20):
        a = i * math.pi / 10
        bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.006, depth=0.92, location=(math.cos(a) * 0.54, math.sin(a) * 0.54, 0.75), rotation=(0, math.pi / 2, a)); bpy.context.object.data.materials.append(wire)
    l = link('key', bpy.data.lights.new('key', 'AREA')); l.location = (-2, -2, 5); l.rotation_euler = (math.radians(25), math.radians(-25), 0); l.data.energy = 900; l.data.size = 4
    cam((0, 0, 10), (0, 0, 0), ortho=2.24)

def noise_mat(name, c1, c2, scale, rough=0.5, detail=6, bump=0.0, stripes=0.0, stripe_scale=0.0):
    """A colour mixed between c1 and c2 by noise (and optional fine stripes along X), with an optional bump."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    tex = n.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = scale; tex.inputs['Detail'].default_value = detail
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = srgb(c1); ramp.color_ramp.elements[1].color = srgb(c2)
    ramp.color_ramp.elements[0].position = 0.35; ramp.color_ramp.elements[1].position = 0.65
    val = tex.outputs['Fac']
    if stripes:
        tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); wave = n.new('ShaderNodeTexWave'); wave.inputs['Scale'].default_value = stripe_scale; wave.wave_type = 'BANDS'; wave.bands_direction = 'Y'
        nt.links.new(tc.outputs['Object'], wave.inputs['Vector'])
        mix = n.new('ShaderNodeMix'); mix.data_type = 'FLOAT'; mix.inputs['Factor'].default_value = stripes
        nt.links.new(val, mix.inputs[2]); nt.links.new(wave.outputs['Fac'], mix.inputs[3]); val = mix.outputs[0]
    nt.links.new(val, ramp.inputs[0]); nt.links.new(ramp.outputs[0], b.inputs['Base Color'])
    if bump:
        bn = n.new('ShaderNodeBump'); bn.inputs['Strength'].default_value = bump; nt.links.new(val, bn.inputs['Height']); nt.links.new(bn.outputs['Normal'], b.inputs['Normal'])
    return m

def aquatic():
    reset(); rnd = random.Random(12); sky('#06102a', '#0b1a3a', 0.2)
    box('water', (0, 0, -0.3), (90, 60, 0.2), mat('water', '#0e6fb8', 0.05))
    box('deck', (0, 10.5, 0.05), (90, 3, 0.3), mat('deck', '#d9dee8', 0.4))
    tile = noise_mat('tile', '#16346b', '#1d4a8f', 40, 0.3, 2)
    box('wall', (0, 26, 8), (90, 0.4, 18), tile)
    fans(-30, 30, 1.0, 12.5, 7, 1.1, 0.75, 0.62, rnd)
    for i in range(9):   # tall windows, lit from outside at night
        box('win', (-28 + i * 7, 25.7, 11.5), (4.2, 0.1, 6), mat('win', '#7fb4ff', 0.2, 2.2, '#5c8fe0'))
    box('stripe', (0, 25.7, 7.3), (90, 0.1, 0.5), mat('stripe', '#ffd84a', 0.4, 1.0))
    for i in range(8):
        box('light', (-28 + i * 8, 14, 15), (3, 3, 0.2), mat('lite', '#ffffff', 0.2, 14, '#f3f6ff'))
    box('ceiling', (0, 14, 15.6), (90, 40, 0.4), mat('ceil', '#0c1328', 0.9))
    l = link('area', bpy.data.lights.new('area', 'AREA')); l.location = (0, 6, 13); l.data.energy = 5000; l.data.size = 24; l.data.color = (0.9, 0.95, 1)
    cam((0, -6, 3.2), (88, 0, 0), 22)

def ice():
    reset(); sky('#ffffff', '#ffffff', 0.15)
    box('ice', (0, 0, 0), (40, 24, 0.2), noise_mat('icem', '#b9d0ea', '#e2eefa', 160, 0.12, 8, bump=0.15))
    scr = mat('scratch', '#eef5fd', 0.4); rnd = random.Random(3)
    for i in range(70):   # skate and stone scratches
        x, y, a, L = rnd.uniform(-10, 10), rnd.uniform(-7, 7), rnd.uniform(-0.5, 0.5) + math.pi / 2, rnd.uniform(0.4, 2.5)
        o = box('s', (x, y, 0.105), (0.014, L, 0.002), scr); o.rotation_euler = (0, 0, a)
    wood = mat('board', '#24345e', 0.5); pad = mat('pad', '#e8443a', 0.5, 0.4)
    for sx in (-1, 1):
        box('board', (sx * 10.6, 0, 0.4), (0.6, 24, 0.8), wood); box('pad', (sx * 10.25, 0, 0.75), (0.12, 24, 0.12), pad)
    l = link('key', bpy.data.lights.new('key', 'AREA')); l.location = (-3, -2, 12); l.data.energy = 2600; l.data.size = 16
    cam((0, 0, 30), (0, 0, 0), ortho=21.4)

def snow():
    reset(); sky('#dfe9f5', '#dfe9f5', 0.55); rnd = random.Random(21)
    box('snow', (0, 0, 0), (60, 40, 0.2), noise_mat('snowm', '#c9d8ea', '#f4f8ff', 6, 0.8, 4, bump=0.5, stripes=0.6, stripe_scale=60))
    pine = mat('pine', '#1f5a3c', 0.8); pine2 = mat('pine2', '#2b7a4f', 0.8); trunk = mat('trunk', '#4a3222', 0.8); cap = mat('cap', '#f4f8ff', 0.7)
    def tree(x, y, s):
        for k, (r, z) in enumerate([(1.0, 0.6), (0.7, 1.4), (0.42, 2.2)]):
            bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=r * s, depth=1.2 * s, location=(x, y, z * s)); o = bpy.context.object; o.data.materials.append(pine if k % 2 else pine2)
    for y0, y1 in ((5.4, 6.6), (-6.9, -6.6)):   # a band of pines along the top edge, a few along the bottom
        x = -11.5
        while x < 11.5:
            tree(x + rnd.uniform(-0.3, 0.3), rnd.uniform(y0, y1), rnd.uniform(0.45, 0.7)); x += rnd.uniform(0.7, 1.3)
    for i in range(18):   # a few bumps and lumps in the open snow
        bpy.ops.mesh.primitive_uv_sphere_add(radius=rnd.uniform(0.2, 0.5), location=(rnd.uniform(-11, 11), rnd.uniform(-5, 4.5), -0.05)); o = bpy.context.object; o.scale.z = 0.35; o.data.materials.append(cap)
    l = link('sun', bpy.data.lights.new('sun', 'SUN')); l.data.energy = 3.6; l.rotation_euler = (math.radians(62), 0, math.radians(-30)); l.data.color = (1, 0.97, 0.92)
    cam((0, 0, 30), (0, 0, 0), ortho=24)

def render(path, samples, alpha=False):
    sc = bpy.context.scene; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA' if alpha else 'RGB'
    sc.render.filepath = path; bpy.ops.render.render(write_still=True); print('wrote', path)

if __name__ == '__main__': main()
