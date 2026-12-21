# Medal Rush broadcast replays (21 Dec, Tom: "step up the quality of the replays"): Blender pieces for the camera
# views of Hurdles and Ski Slalom. Stills and sprites only, so the onn just copies pictures.
#   skier.webp / skiershirt.webp / skier.json  a skier seen from behind in 4 poses (left, straight, right, arms up),
#                                              shirt mask for the player's colour, head spot for their character
#   pine.webp      one snowy pine, transparent (planted along the slalom course in the game)
#   alps.webp      mountains, forest and sky above the slope's horizon
#   standswide.webp a long strip of packed stands under lights, scrolled behind the hurdles camera
# Run: python3 tools/clips/medalski.py --out /tmp/mdcam (pip install bpy), then --pack /tmp/mdcam art/medals
import argparse, json, math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
import medalbody as mb
import medals as md

FRAME = 256
ORTHO = 2.6
CAM_Z = 1.0
POSES = ['left', 'mid', 'right', 'cheer']

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', default='/tmp/mdcam'); ap.add_argument('--samples', type=int, default=24); ap.add_argument('--pack', nargs=2); ap.add_argument('--what', default='all')
    a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
    if a.pack: return pack(*a.pack)
    global bpy; import bpy; mb.bpy = bpy; md.bpy = bpy
    os.makedirs(a.out, exist_ok=True)
    what = ['skier', 'pine', 'alps', 'standswide'] if a.what == 'all' else a.what.split(',')
    if 'skier' in what:
        meta = {}
        for name in POSES:
            for mask in (False, True):
                meta[name] = skier(name, mask); mb.render(os.path.join(a.out, f'ski-{name}{"-m" if mask else ""}.png'), a.samples if not mask else 4)
        json.dump(meta, open(os.path.join(a.out, 'skiheads.json'), 'w'))
    if 'pine' in what: pine(); md.render(os.path.join(a.out, 'pine.png'), a.samples, True)
    if 'alps' in what: alps(); md.render(os.path.join(a.out, 'alps.png'), a.samples)
    if 'standswide' in what: standswide(); md.render(os.path.join(a.out, 'standswide.png'), a.samples)

def pack(src, dst):
    from PIL import Image
    meta = json.load(open(os.path.join(src, 'skiheads.json')))
    for suffix, out in (('', 'skier'), ('-m', 'skiershirt')):
        strip = Image.new('RGBA', (FRAME * len(POSES), FRAME))
        for i, n in enumerate(POSES): strip.paste(Image.open(os.path.join(src, f'ski-{n}{suffix}.png')).convert('RGBA'), (i * FRAME, 0))
        strip.save(os.path.join(dst, out + '.webp'), 'WEBP', quality=88, method=6)
    json.dump({'frame': FRAME, 'poses': POSES, 'ground': meta['mid']['ground'][1], 'head': {n: meta[n]['head'] for n in POSES}, 'headSize': round(0.62 / ORTHO * FRAME)},
              open(os.path.join(dst, 'skier.json'), 'w'), separators=(',', ':'))
    im = Image.open(os.path.join(src, 'pine.png')).convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((256, 512)); im.save(os.path.join(dst, 'pine.webp'), 'WEBP', quality=86, method=6)
    Image.open(os.path.join(src, 'alps.png')).convert('RGB').save(os.path.join(dst, 'alps.webp'), 'WEBP', quality=80, method=6)
    Image.open(os.path.join(src, 'standswide.png')).convert('RGB').save(os.path.join(dst, 'standswide.webp'), 'WEBP', quality=78, method=6)

def skier(name, mask):
    """The same rubber-hose body as the athletes, crouched on skis with poles, seen from behind (camera on -x)."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = FRAME; sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.7
    cheer = name == 'cheer'; roll = {'left': 22, 'mid': 0, 'right': -22, 'cheer': 0}[name]
    limb = mb.mat('limb', '#2a2f4a', False, mask); limb2 = mb.mat('limb2', '#232842', False, mask)
    shirt = mb.mat('shirt', '#f4f4f4', True, mask); shorts = mb.mat('shorts', '#2a2f4a', False, mask)
    boot = mb.mat('boot', '#e8443a', False, mask); ski = mb.mat('ski', '#ffd84a', False, mask); pole = mb.mat('pole', '#c9ced8', False, mask)
    root = bpy.data.objects.new('root', None); sc.collection.objects.link(root); root.rotation_euler = (math.radians(roll), 0, 0)
    crouch = 0.0 if cheer else 1.0
    pelvis = bpy.data.objects.new('pelvis', None); sc.collection.objects.link(pelvis); pelvis.parent = root; pelvis.location = (-0.12 * crouch, 0, 0.78 - 0.2 * crouch)
    torso = bpy.data.objects.new('torso', None); sc.collection.objects.link(torso); torso.parent = pelvis; torso.rotation_euler = (0, math.radians(35 * crouch), 0)
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.24, depth=0.52, location=(0, 0, 0.28)); t = bpy.context.object; t.scale = (0.85, 0.95, 1); bpy.ops.object.shade_smooth(); t.data.materials.append(shirt); t.parent = torso
    bev = t.modifiers.new('b', 'BEVEL'); bev.width = 0.08; bev.segments = 4
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.22, depth=0.2, location=(0, 0, -0.02)); s = bpy.context.object; s.scale = (0.85, 0.95, 1); bpy.ops.object.shade_smooth(); s.data.materials.append(shorts); s.parent = torso
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.07, depth=0.12, location=(0, 0, 0.56)); n = bpy.context.object; n.data.materials.append(limb); n.parent = torso
    neck = bpy.data.objects.new('neck', None); sc.collection.objects.link(neck); neck.parent = torso; neck.location = (0, 0, 0.83)
    for y, m in ((-0.13, limb), (0.13, limb2)):   # legs: thighs forward, knees bent, feet flat on the skis
        th = mb.capsule('thigh', 0.36, 0.075, m, pelvis, (0, y, -0.04)); th.rotation_euler = (0, -math.radians(55 * crouch), 0)
        sh = mb.capsule('shin', 0.36, 0.068, m, th, (0, 0, -0.36)); sh.rotation_euler = (0, math.radians(90 * crouch), 0)
        bpy.ops.mesh.primitive_cube_add(location=(0.04, 0, -0.38)); b = bpy.context.object; b.scale = (0.13, 0.08, 0.09); b.data.materials.append(boot); b.parent = sh
        bpy.context.view_layer.update(); foot = b.matrix_world.translation.copy()
        bpy.ops.mesh.primitive_cube_add(location=(0.25, foot.y, 0.0)); k = bpy.context.object; k.scale = (0.95, 0.07, 0.02); k.data.materials.append(ski); k.parent = root
        k.matrix_parent_inverse = root.matrix_world.inverted()
    for y, m in ((-0.1, limb), (0.1, limb2)):   # arms: forward with poles back, or both up at the finish
        up = mb.capsule('upper', 0.27, 0.06, m, torso, (0, y * 2.6, 0.47)); up.rotation_euler = (math.radians(-25 if y < 0 else 25) * (1 if cheer else 0), -math.radians(160 if cheer else 35), 0)
        lo = mb.capsule('lower', 0.26, 0.055, m, up, (0, 0, -0.27)); lo.rotation_euler = (0, -math.radians(10 if cheer else 45), 0)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.07, location=(0, 0, -0.28)); h = bpy.context.object; bpy.ops.object.shade_smooth(); h.data.materials.append(boot); h.parent = lo
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.014, depth=1.15, location=(0, 0, -0.28)); p = bpy.context.object; p.data.materials.append(pole); p.parent = lo
        p.rotation_euler = (math.radians(-15 if y < 0 else 15), math.radians(-60 if not cheer else 10), 0); p.location = (-0.25 if not cheer else 0, 0, -0.55 if not cheer else -0.2)
    l = bpy.data.objects.new('key', bpy.data.lights.new('key', 'AREA')); sc.collection.objects.link(l); l.location = (-3, -2, 3); l.rotation_euler = (math.radians(50), 0, math.radians(-60)); l.data.energy = 550; l.data.size = 3
    l2 = bpy.data.objects.new('rim', bpy.data.lights.new('rim', 'AREA')); sc.collection.objects.link(l2); l2.location = (2, 2, 2.5); l2.rotation_euler = (math.radians(-50), 0, math.radians(145)); l2.data.energy = 220; l2.data.size = 2
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); cam.location = (-6, 0, CAM_Z + 2.4); cam.rotation_euler = (math.radians(68), 0, math.radians(-90))
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = ORTHO; sc.camera = cam
    bpy.context.view_layer.update()
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector
    def px(v): c = world_to_camera_view(sc, cam, v); return [round(c.x * FRAME), round((1 - c.y) * FRAME)]
    p = neck.matrix_world.translation
    hp = px(neck.matrix_world.translation); hp[1] -= 24
    return {'head': hp, 'ground': px(Vector((0.25, 0, -0.02)))}   # where the head goes, and the skis on the snow

def pine():
    md.reset((512, 1024)); bpy.context.scene.render.film_transparent = True; md.sky('#dfe9f5', '#dfe9f5', 0.6)
    pine_m = md.mat('pine', '#1f5a3c', 0.8); pine2 = md.mat('pine2', '#2b7a4f', 0.8); snow = md.mat('snow', '#f4f8ff', 0.7); trunk = md.mat('trunk', '#4a3222', 0.8)
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.12, depth=0.8, location=(0, 0, 0.4)); bpy.context.object.data.materials.append(trunk)
    for k, (r, z) in enumerate([(1.1, 1.0), (0.85, 1.75), (0.6, 2.45), (0.36, 3.05)]):
        bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=r, depth=1.1, location=(0, 0, z)); o = bpy.context.object; o.data.materials.append(pine_m if k % 2 else pine2)
        bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=r * 0.82, depth=0.35, location=(0.05, -0.05, z + 0.28)); o = bpy.context.object; o.data.materials.append(snow)
    l = md.link('sun', bpy.data.lights.new('sun', 'SUN')); l.data.energy = 3.5; l.rotation_euler = (math.radians(50), 0, math.radians(-40))
    md.cam((0, -10, 1.8), (90, 0, 0), ortho=4.2)

def alps():
    md.reset((1280, 720)); md.sky('#2f6fc0', '#bcd8f2', 1.0); rnd = random.Random(5)
    snow = md.mat('snow', '#f2f6fc', 0.7); rock = md.mat('rock', '#5d6a82', 0.9); rock2 = md.mat('rock2', '#7b88a0', 0.9)
    for i in range(9):   # mountains: snowy cones with rocky shoulders
        x, y, r, hgt = -60 + i * 15 + rnd.uniform(-4, 4), 90 + rnd.uniform(0, 30), rnd.uniform(14, 24), rnd.uniform(22, 38)
        bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=r, depth=hgt, location=(x, y, hgt / 2 - 4)); o = bpy.context.object; o.rotation_euler = (0, 0, rnd.uniform(0, 1)); o.data.materials.append(rock if i % 2 else rock2)
        bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=r * 0.45, depth=hgt * 0.45, location=(x, y - 0.5, hgt - 4 - hgt * 0.225 + 0.3)); o = bpy.context.object; o.rotation_euler = (0, 0, rnd.uniform(0, 1)); o.data.materials.append(snow)
    md.box('ground', (0, 30, -1), (300, 160, 2), md.mat('field', '#e9f0f8', 0.8))
    pm = md.mat('pine', '#1d5338', 0.85)
    for i in range(260):   # a forest along the foot of the mountains
        x, y = rnd.uniform(-80, 80), rnd.uniform(40, 70); s = rnd.uniform(1.4, 2.6)
        bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.9 * s, depth=3.4 * s, location=(x, y, 1.7 * s)); bpy.context.object.data.materials.append(pm)
    l = md.link('sun', bpy.data.lights.new('sun', 'SUN')); l.data.energy = 4; l.rotation_euler = (math.radians(55), 0, math.radians(-30)); l.data.color = (1, 0.97, 0.9)
    md.cam((0, -10, 6), (87, 0, 0), 26)

def standswide():
    md.reset((4800, 680)); rnd = random.Random(8); md.sky('#0a1534', '#2b4c8a', 0.8)
    md.box('ground', (0, 0, -0.05), (400, 200, 0.1), md.mat('grass', '#2f7a46', 0.9))
    md.fans(-75, 75, 0.4, 14, 9, 1.1, 0.75, 0.62, rnd)
    md.box('band', (0, 13.6, 0.9), (160, 0.3, 1.3), md.mat('board', '#163d80', 0.4, 0.6, '#1f5fc8'))
    md.box('roof', (0, 24, 8.6), (160, 6, 0.5), md.mat('roof', '#1a2440', 0.6))
    for x in range(-70, 71, 28): md.floodlight((x, 26, 14), (55, 0, 0))
    l = md.link('sun', bpy.data.lights.new('sun', 'SUN')); l.data.energy = 1.4; l.rotation_euler = (math.radians(50), 0, math.radians(15))
    md.box('night', (0, 45, 10), (300, 1, 60), md.mat('night', '#0b1430', 0.9, 0.35, '#13224a'))
    md.cam((0, -60, 6.2), (90, 0, 0), ortho=118)

if __name__ == '__main__': main()
