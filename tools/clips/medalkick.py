# Medal Rush penalty kicks, the commercial-look sample (22 Dec, Tom: "What else can we do for visuals in medal rush to
# make them look more like a commercial game", then yes to doing penalties all the way first). Blender stills:
#   kickbg     the view from just behind the penalty spot at night: lit stadium, mown grass, the box lines, the goal
#              and its net, packed stands and ad boards behind (keeper, ball and kicker are drawn by the game on top)
#   keeper     a real 3D goalkeeper in four poses side by side (set, dive, jump, celebrate), transparent; the game
#              mirrors the dive for the other side
#   ball       the ball, transparent
#   headshade  shading and shine of a figure's round head, so a player's flat face reads as painted on a 3D head
# kick.json: where the goal sits on the picture (pixels), and the keeper strip's frame size and feet point.
# Run: python3 tools/clips/medalkick.py --out /tmp/mdkick (pip install bpy), then --pack /tmp/mdkick art/medals
import argparse, json, math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))

W, H = 1280, 720
CAM = ((-0.8, -16.0, 1.3), (0.15, 0.0, 1.25), 36)   # location, look-at, lens: low, just behind and left of the spot
KF = 384; KORTHO = 3.0                               # keeper frame px and metres across
POSES = ['set', 'dive', 'jump', 'cheer']

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1,)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/mdkick'); ap.add_argument('--samples', type=int, default=64); ap.add_argument('--pack', nargs=2)
    a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
    if a.pack: return pack(*a.pack)
    global bpy, M; import bpy; import medals as M; M.bpy = bpy
    os.makedirs(a.out, exist_ok=True); meta = {}
    what = ['kickbg', 'keeper', 'ball', 'headshade'] if a.what == 'all' else a.what.split(',')
    if 'kickbg' in what: meta.update(kickbg(a)); json.dump(meta, open(os.path.join(a.out, 'kick.json'), 'w'))
    if 'keeper' in what:
        for p in POSES: keeper(p); M.render(os.path.join(a.out, f'keeper-{p}.png'), max(16, a.samples // 2), True)
    if 'ball' in what: ball(); M.render(os.path.join(a.out, 'ball.png'), 32, True)
    if 'headshade' in what: headshade(); M.render(os.path.join(a.out, 'headshade.png'), 32, True)

def look(c, at):
    from mathutils import Vector
    d = Vector(at) - c.location; c.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def cyl(name, r, depth, loc, m, rot=(0, 0, 0), verts=24):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts); o = bpy.context.object; o.name = name; o.data.materials.append(m)
    bpy.ops.object.shade_smooth(); return o

def kickbg(a):
    sc = M.reset((W, H)); rnd = random.Random(7); M.sky('#050b1f', '#14275a', 0.6)
    # Grass: mown stripes across, a little noise and bump.
    g = M.noise_mat('grass', '#174f25', '#2a7a3b', 40, 0.9, 8, 0.25, 0.75, 9)
    M.box('pitch', (0, -10, -0.05), (90, 70, 0.1), g)
    line = M.mat('line', '#f4f6f2', 0.5, 0.25, '#ffffff')
    for (x, y, sx, sy) in [(0, -0.0, 40.3, 0.12), (-20.15, -8.25, 0.12, 16.5), (20.15, -8.25, 0.12, 16.5), (0, -16.5, 40.3, 0.12), (-9.16, -2.75, 0.12, 5.5), (9.16, -2.75, 0.12, 5.5), (0, -5.5, 18.32, 0.12)]:
        M.box('line', (x, y, 0.004), (sx, sy, 0.01), line)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.13, depth=0.01, location=(0, -11, 0.006)); bpy.context.object.data.materials.append(line)
    # The goal: round white posts and bar, the net as a fine mesh behind.
    post = M.mat('post', '#ffffff', 0.25)
    for x in (-3.66, 3.66): cyl('post', 0.06, 2.44, (x, 0, 1.22), post)
    cyl('bar', 0.06, 7.44, (0, 0, 2.44), post, (0, math.radians(90), 0))
    netm = M.mat('net', '#e8edf2', 0.6); netm.blend_method = 'BLEND' if hasattr(netm, 'blend_method') else None
    def net(name, loc, size, rot):
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=int(size[0] / 0.2), y_subdivisions=int(size[1] / 0.2), size=1, location=loc, rotation=rot)
        o = bpy.context.object; o.name = name; o.scale = (size[0], size[1], 1); o.data.materials.append(netm)
        mo = o.modifiers.new('wire', 'WIREFRAME'); mo.thickness = 0.0016; return o
    net('back', (0, 2.0, 1.1), (7.32, 2.3), (math.radians(80), 0, 0))
    net('top', (0, 1.0, 2.38), (7.32, 2.0), (math.radians(-3), 0, 0))
    for x in (-3.66, 3.66): net('side', (x, 1.0, 1.15), (2.0, 2.4), (math.radians(90), 0, math.radians(90)))
    # Ad boards, then the packed stands behind the goal and along the sides; floodlights.
    ad = M.noise_mat('ads', '#0d3b8a', '#1d6fe0', 2, 0.4, 2); ad.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.6; ad.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = srgb('#1f5fc8')
    M.box('boards', (0, 7.5, 0.5), (60, 0.2, 1.0), ad)
    M.box('wall', (0, 15.5, 1.5), (90, 0.4, 3.0), M.mat('wall', '#0e1630', 0.7))
    M.fans(-40, 40, 3.2, 16.0, 18, 1.0, 0.85, 0.62, rnd, 0.8)
    M.box('roof', (0, 33, 15.5), (80, 8, 0.5), M.mat('roof', '#141c33', 0.6))
    for x in (-26, 26): M.floodlight((x, 26, 20), (60, 0, 0))
    for x, y in ((-30, -20), (30, -20), (-30, 20), (30, 20)):   # four floodlight banks: the pitch lit hard from the corners
        sp = M.link('flood', bpy.data.lights.new('flood', 'SPOT')); sp.data.energy = 70000; sp.data.spot_size = math.radians(55); sp.data.color = (1, 0.97, 0.9); sp.data.shadow_soft_size = 1.5; sp.location = (x, y, 32); look(sp, (0, -6, 0))
    fill = M.link('fill', bpy.data.lights.new('fill', 'AREA')); fill.data.energy = 600; fill.data.size = 30; fill.location = (0, -10, 25); look(fill, (0, -5, 0))
    crowd = M.link('crowdl', bpy.data.lights.new('crowdl', 'AREA')); crowd.data.energy = 2500; crowd.data.size = 40; crowd.location = (0, 0, 14); look(crowd, (0, 20, 6))
    c = M.cam(CAM[0], (0, 0, 0), CAM[2]); look(c, CAM[1])
    # Haze: a soft volume so the floodlights glow.
    sc.cycles.samples = a.samples
    M.render(os.path.join(a.out, 'kickbg.png'), a.samples)
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector
    px = lambda p: (lambda v: [round(v.x * W, 1), round((1 - v.y) * H, 1)])(world_to_camera_view(sc, c, Vector(p)))
    return {'w': W, 'h': H, 'goal': {'bl': px((-3.66, 0, 0)), 'br': px((3.66, 0, 0)), 'tl': px((-3.66, 0, 2.44)), 'tr': px((3.66, 0, 2.44))}, 'spot': px((0, -11, 0)), 'kicker': px((-1.4, -12.2, 0)), 'mpx': round(abs(px((3.66, 0, 0))[0] - px((-3.66, 0, 0))[0]) / 7.32, 2)}

def keeper(pose):
    """A chunky figure in the same style as the athletes (rounded barrel body, capsule limbs), but with a real 3D head:
    skin, eyes, nose, ears and a cap, green kit, big yellow gloves. Front view, orthographic; hip at the frame centre."""
    M.reset((KF, KF)); sc = bpy.context.scene; sc.render.film_transparent = True
    shirt = M.mat('shirt', '#1fae5b', 0.55); trim = M.mat('trim', '#0d6b36', 0.5); shorts = M.mat('shorts', '#10142a', 0.6); skin = M.mat('skin', '#e7b08a', 0.45)
    glove = M.mat('glove', '#ffd84a', 0.35); sock = M.mat('sock', '#1fae5b', 0.6); boot = M.mat('boot', '#10142a', 0.3); cap = M.mat('cap', '#10142a', 0.5); eye = M.mat('eye', '#10142a', 0.2); white = M.mat('white', '#ffffff', 0.3)
    def empty(name, parent, loc=(0, 0, 0), rot=(0, 0, 0)):
        e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); e.parent = parent; e.location = loc; e.rotation_euler = rot; return e
    def sph(name, r, m, loc, parent, s=(1, 1, 1)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16); o = bpy.context.object; o.name = name; o.scale = s; o.data.materials.append(m); bpy.ops.object.shade_smooth(); o.parent = parent; return o
    def limb(name, ln, r, m, parent, loc, rot):
        piv = empty(name, parent, loc, rot)
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=r, depth=ln, location=(0, 0, -ln / 2)); c = bpy.context.object; bpy.ops.object.shade_smooth(); c.data.materials.append(m); c.parent = piv
        for z in (0, -ln): sph(name + 'j', r, m, (0, 0, z), piv)
        return piv
    # pose: body roll (deg, + leans to the viewer's right), arm angles from straight down (deg), legs apart (deg), hip height
    P = {'set': (0, 62, 16, 0.86, 35), 'dive': (-78, 175, 24, 1.0, 5), 'jump': (0, 172, 8, 1.2, 10), 'cheer': (0, 150, 14, 0.95, 20)}[pose]
    roll, arm, leg, hiph, knee = P
    root = empty('root', None, (0, 0, 0)); pel = empty('pel', root, (0, 0, 0))
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.27, depth=0.56, location=(0, 0, 0.3)); t = bpy.context.object; t.scale = (1, 0.78, 1); bpy.ops.object.shade_smooth(); t.data.materials.append(shirt); t.parent = pel
    bv = t.modifiers.new('b', 'BEVEL'); bv.width = 0.1; bv.segments = 5
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.25, depth=0.22, location=(0, 0, -0.02)); sh = bpy.context.object; sh.scale = (1, 0.8, 1); bpy.ops.object.shade_smooth(); sh.data.materials.append(shorts); sh.parent = pel
    bv = sh.modifiers.new('b', 'BEVEL'); bv.width = 0.06; bv.segments = 4
    sph('collar', 0.1, trim, (0, 0, 0.6), pel, (1.2, 1, 0.5))
    # Head: skin sphere, cap with a brim, eyes, nose, ears.
    hd = empty('head', pel, (0, 0, 0.84))
    sph('skull', 0.2, skin, (0, 0, 0), hd, (1, 0.95, 1.02))
    sph('cap', 0.205, cap, (0, 0.01, 0.06), hd, (1.02, 1, 0.7))
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.13, depth=0.02, location=(0, -0.17, 0.08)); br = bpy.context.object; br.scale = (1, 0.65, 1); br.rotation_euler = (math.radians(-12), 0, 0); br.data.materials.append(cap); br.parent = hd
    for s2 in (-1, 1):
        sph('eyew', 0.042, white, (0.07 * s2, -0.17, -0.005), hd, (1, 0.6, 1.15)); sph('eye', 0.024, eye, (0.07 * s2, -0.198, -0.01), hd)
        sph('ear', 0.045, skin, (0.2 * s2, 0, -0.01), hd, (0.5, 1, 1))
    sph('nose', 0.035, skin, (0, -0.2, -0.06), hd, (1, 0.8, 0.9))
    for s2 in (-1, 1):
        a = math.radians(arm) * s2
        up = limb('arm', 0.3, 0.075, shirt, pel, (0.3 * s2, 0, 0.5), (0, -a, 0)); lo = limb('fore', 0.28, 0.07, shirt, up, (0, 0, -0.3), (0, 0.25 * s2 * (1 if arm < 120 else -0.3), 0))
        sph('glove', 0.115, glove, (0, -0.01, -0.33), lo, (1.1, 0.7, 1.25)); sph('cuff', 0.08, white, (0, 0, -0.25), lo, (1, 1, 0.5))
        l = math.radians(leg) * s2
        th = limb('thigh', 0.36, 0.09, sock if False else shorts, pel, (0.13 * s2, 0, -0.06), (0, -l, 0)); sh2 = limb('shin', 0.36, 0.08, sock, th, (0, 0, -0.36), (math.radians(-knee) * 0, -math.radians(knee) * 0.3 * s2, 0))
        sph('boot', 0.1, boot, (0, -0.06, -0.4), sh2, (1, 1.6, 0.7))
    root.rotation_euler = (0, math.radians(-roll), 0)
    pel.location = (0, 0, 0)
    root.location = (0, 0, hiph if roll == 0 else 0.9)
    l = M.link('key', bpy.data.lights.new('key', 'AREA')); l.data.energy = 650; l.data.size = 3; l.location = (-1.5, -4, 4); look(l, (0, 0, 1))
    f = M.link('fill', bpy.data.lights.new('fill', 'AREA')); f.data.energy = 220; f.data.size = 4; f.location = (2.5, -3, 1.5); look(f, (0, 0, 1))
    r = M.link('rim', bpy.data.lights.new('rim', 'AREA')); r.data.energy = 650; r.data.size = 2; r.location = (0, 3, 3); look(r, (0, 0, 1))
    M.sky('#ffffff', '#ffffff', 0.25)
    M.cam((0, -10, 1.2), (90, 0, 0), 50, KORTHO)

def ball():
    M.reset((128, 128)); bpy.context.scene.render.film_transparent = True
    m = bpy.data.materials.new('ball'); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = 0.35
    v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 1.7; v.feature = 'F1'; v.distance = 'CHEBYCHEV'
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = srgb('#10142a'); ramp.color_ramp.elements[0].position = 0.17; ramp.color_ramp.elements[1].color = srgb('#f6f7f9'); ramp.color_ramp.elements[1].position = 0.19
    nt.links.new(v.outputs['Distance'], ramp.inputs[0]); nt.links.new(ramp.outputs[0], b.inputs['Base Color'])
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=48, ring_count=24); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); o.rotation_euler = (0.4, 0.7, 0.2)
    l = M.link('key', bpy.data.lights.new('key', 'AREA')); l.data.energy = 300; l.data.size = 3; l.location = (-2, -3, 3); look(l, (0, 0, 0))
    M.sky('#ffffff', '#ffffff', 0.35); M.cam((0, -10, 0), (90, 0, 0), 50, 2.1)

def headshade():
    # A plain mid-grey sphere lit like the bodies: the game multiplies a face by it and adds its shine.
    M.reset((256, 256)); bpy.context.scene.render.film_transparent = True
    m = M.mat('grey', '#bcbcbc', 0.32)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=64, ring_count=32); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    l = M.link('key', bpy.data.lights.new('key', 'AREA')); l.data.energy = 420; l.data.size = 2.5; l.location = (-2, -3, 3); look(l, (0, 0, 0))
    r = M.link('rim', bpy.data.lights.new('rim', 'AREA')); r.data.energy = 300; r.data.size = 2; r.location = (2.5, 1, 1.5); look(r, (0, 0, 0))
    M.sky('#ffffff', '#ffffff', 0.3); M.cam((0, -10, 0), (90, 0, 0), 50, 2.04)

def pack(src, dst):
    from PIL import Image
    Image.open(os.path.join(src, 'kickbg.png')).convert('RGB').save(os.path.join(dst, 'kickbg.webp'), 'WEBP', quality=84, method=6)
    strip = Image.new('RGBA', (KF * len(POSES), KF))
    for i, p in enumerate(POSES): strip.paste(Image.open(os.path.join(src, f'keeper-{p}.png')).convert('RGBA'), (i * KF, 0))
    strip.save(os.path.join(dst, 'keeper.webp'), 'WEBP', quality=88, method=6)
    Image.open(os.path.join(src, 'ball.png')).save(os.path.join(dst, 'ball.webp'), 'WEBP', quality=90, method=6)
    meta = json.load(open(os.path.join(src, 'kick.json')))
    # Keeper frames: orthographic, KORTHO metres across, camera at z=1.2: the feet (z=0) sit at this pixel row.
    meta['keeper'] = {'frame': KF, 'poses': POSES, 'feet': round(KF / 2 + 1.2 / KORTHO * KF), 'mpx': round(KF / KORTHO, 2)}
    print('KICKART =', json.dumps(meta, separators=(',', ':')), '  # paste into js/games/medals.js')

if __name__ == '__main__': main()
