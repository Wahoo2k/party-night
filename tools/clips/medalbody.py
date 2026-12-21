# Medal Rush athlete body (20 Dec, Tom: "do the blender work"): one rubber-hose body with no head, rendered in every
# pose the game needs. Each player's own character is drawn on top as the head, and the shirt is tinted to their colour.
#   art/medals/body.webp   the poses side by side (FRAME px each), transparent
#   art/medals/shirt.webp  the same strip with only the shirt, white (the game tints it per player)
#   art/medals/body.json   frame names, the head's centre and size, and where the feet touch the ground (pixels)
# Run: python3 tools/clips/medalbody.py --out /tmp/mdbody (pip install bpy), then --pack /tmp/mdbody art/medals
import argparse, json, math, os, sys

FRAME = 256
ORTHO = 2.6           # world units across one frame
CAM_Z = 1.0           # frame centre height (feet at z=0)
RUN = 8
POSES = [f'run{i}' for i in range(RUN)] + ['air', 'stand', 'stumble', 'idle', 'shoot', 'cheer']
FRONT = {'idle', 'shoot', 'cheer'}

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1,)

def pose_angles(name):
    """Joint angles in degrees. Forward swing is positive for thighs/upper arms; knees bend back, elbows forward."""
    P = dict(lean=0, thL=0, thR=0, knL=5, knR=5, arL=8, arR=-8, elL=15, elR=15, bob=0, side=0)
    if name.startswith('run'):
        th = 2 * math.pi * int(name[3:]) / RUN; s = math.sin(th)
        P.update(lean=12, thL=42 * s, thR=-42 * s, knL=20 + 70 * max(0, -math.cos(th)) * (0.4 + 0.6 * (s < 0)), knR=20 + 70 * max(0, math.cos(th)) * (0.4 + 0.6 * (s > 0)),
                 arL=-48 * s, arR=48 * s, elL=80, elR=80, bob=0.05 * abs(math.cos(th)))
    elif name == 'air': P.update(lean=18, thL=75, thR=25, knL=70, knR=95, arL=110, arR=60, elL=30, elR=50, bob=0.2)
    elif name == 'stand': P.update(arL=6, arR=-6)
    elif name == 'stumble': P.update(lean=38, thL=10, thR=-40, knL=40, knR=60, arL=120, arR=-70, elL=20, elR=40)
    elif name == 'idle': P.update(side=1, arL=10, arR=10, elL=10, elR=10)
    elif name == 'shoot': P.update(side=1, arL=165, arR=165, elL=35, elR=35)
    elif name == 'cheer': P.update(side=1, arL=150, arR=150, elL=-5, elR=-5, bob=0.08)
    return P

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', default='/tmp/mdbody'); ap.add_argument('--samples', type=int, default=24); ap.add_argument('--pack', nargs=2)
    a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
    if a.pack: return pack(*a.pack)
    global bpy; import bpy
    os.makedirs(a.out, exist_ok=True); meta = {}
    for name in POSES:
        for mask in (False, True):
            head = build(name, mask); render(os.path.join(a.out, f'{name}{"-m" if mask else ""}.png'), a.samples if not mask else 4)
        meta[name] = head
    json.dump(meta, open(os.path.join(a.out, 'heads.json'), 'w'))

def pack(src, dst):
    from PIL import Image
    meta = json.load(open(os.path.join(src, 'heads.json')))
    for suffix, out in (('', 'body'), ('-m', 'shirt')):
        strip = Image.new('RGBA', (FRAME * len(POSES), FRAME))
        for i, n in enumerate(POSES): strip.paste(Image.open(os.path.join(src, n + suffix + '.png')).convert('RGBA'), (i * FRAME, 0))
        strip.save(os.path.join(dst, out + '.webp'), 'WEBP', quality=88, method=6)
    px = lambda wx, wz: [round((wx / ORTHO + 0.5) * FRAME), round((0.5 - (wz - CAM_Z) / ORTHO) * FRAME)]
    json.dump({'frame': FRAME, 'poses': POSES, 'ground': px(0, 0)[1], 'head': {n: px(*meta[n]) for n in POSES}, 'headSize': round(0.62 / ORTHO * FRAME)},
              open(os.path.join(dst, 'body.json'), 'w'), separators=(',', ':'))

def mat(name, col, mask_role, mask):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    if mask:   # only the shirt shows, flat white; everything else cuts a hole
        for n in list(nt.nodes): nt.nodes.remove(n)
        out = nt.nodes.new('ShaderNodeOutputMaterial')
        if mask_role: e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (1, 1, 1, 1); e.inputs['Strength'].default_value = 1
        else: e = nt.nodes.new('ShaderNodeHoldout')
        nt.links.new(e.outputs[0], out.inputs[0]); return m
    b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = srgb(col); b.inputs['Roughness'].default_value = 0.55
    return m

def capsule(name, length, r, m, parent, loc):
    """A limb hanging straight down from its pivot (the empty), so rotating the empty swings it."""
    piv = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(piv); piv.parent = parent; piv.location = loc
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=r, depth=length, location=(0, 0, -length / 2)); c = bpy.context.object
    bpy.ops.object.shade_smooth(); c.data.materials.append(m); c.parent = piv
    for z in (0, -length):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=r, location=(0, 0, z)); s = bpy.context.object; bpy.ops.object.shade_smooth(); s.data.materials.append(m); s.parent = piv
    return piv

def build(name, mask):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = FRAME; sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6
    P = pose_angles(name)
    limb = mat('limb', '#2a2f4a', False, mask); limb2 = mat('limb2', '#1c2036', False, mask)
    shirt = mat('shirt', '#f4f4f4', True, mask); shorts = mat('shorts', '#2a2f4a', False, mask); shoe = mat('shoe', '#f4f1e8', False, mask); sole = mat('sole', '#e8443a', False, mask)
    root = bpy.data.objects.new('root', None); sc.collection.objects.link(root)
    hip_h = 0.78 + P['bob']
    pelvis = bpy.data.objects.new('pelvis', None); sc.collection.objects.link(pelvis); pelvis.parent = root; pelvis.location = (0, 0, hip_h)
    pelvis.rotation_euler = (0, math.radians(P['lean']) * 0, 0)
    torso = bpy.data.objects.new('torso', None); sc.collection.objects.link(torso); torso.parent = pelvis; torso.rotation_euler = (0, math.radians(P['lean']), 0)
    # Shirt: a rounded box from hips to shoulders; shorts below.
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.24, depth=0.52, location=(0, 0, 0.28)); t = bpy.context.object; t.scale = (0.85, 0.95, 1); bpy.ops.object.shade_smooth(); t.data.materials.append(shirt); t.parent = torso
    bev = t.modifiers.new('b', 'BEVEL'); bev.width = 0.08; bev.segments = 4
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.22, depth=0.2, location=(0, 0, -0.02)); s = bpy.context.object; s.scale = (0.85, 0.95, 1); bpy.ops.object.shade_smooth(); s.data.materials.append(shorts); s.parent = torso
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.07, depth=0.12, location=(0, 0, 0.56)); n = bpy.context.object; n.data.materials.append(limb); n.parent = torso
    neck = bpy.data.objects.new('neck', None); sc.collection.objects.link(neck); neck.parent = torso; neck.location = (0, 0, 0.83)
    # Legs and arms: near side (−y, facing camera) in front, far side darker.
    near, far = (-0.1, limb), (0.1, limb2)
    def leg(side, th, kn, m):
        y, mm = side
        thigh = capsule('thigh', 0.36, 0.075, mm, pelvis, (0, y * 0.9, -0.04)); thigh.rotation_euler = (0, -math.radians(th), 0)
        shin = capsule('shin', 0.36, 0.068, mm, thigh, (0, 0, -0.36)); shin.rotation_euler = (0, math.radians(kn), 0)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.09, location=(0.06, 0, -0.39)); f = bpy.context.object; f.scale = (1.5, 0.85, 0.6); bpy.ops.object.shade_smooth(); f.data.materials.append(shoe); f.parent = shin
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.09, depth=0.03, location=(0.06, 0, -0.43)); g = bpy.context.object; g.scale = (1.5, 0.85, 1); g.data.materials.append(sole); g.parent = shin
    def arm(side, ar, el, m):
        y, mm = side
        up = capsule('upper', 0.27, 0.06, mm, torso, (0, y * 2.6, 0.47)); up.rotation_euler = (0, -math.radians(ar), 0)
        lo = capsule('lower', 0.26, 0.055, mm, up, (0, 0, -0.27)); lo.rotation_euler = (0, -math.radians(el), 0)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.08, location=(0, 0, -0.28)); h = bpy.context.object; bpy.ops.object.shade_smooth(); h.data.materials.append(shoe); h.parent = lo
    leg(far, P['thR'], P['knR'], limb2); arm(far, P['arR'], P['elR'], limb2)
    leg(near, P['thL'], P['knL'], limb); arm(near, P['arL'], P['elL'], limb)
    if P['side']:   # front view: arms out to the sides instead of swinging forward
        root.rotation_euler = (0, 0, math.radians(-90))
        for o in bpy.data.objects:
            if o.name.startswith('upper'):
                ang = o.rotation_euler[1]; o.rotation_euler = (abs(ang) * (-1 if o.location[1] < 0 else 1), 0, 0)
    # Lights and an orthographic side camera.
    l = bpy.data.objects.new('key', bpy.data.lights.new('key', 'AREA')); sc.collection.objects.link(l); l.location = (-2, -3, 3); l.rotation_euler = (math.radians(50), 0, math.radians(-35)); l.data.energy = 500; l.data.size = 3
    l2 = bpy.data.objects.new('rim', bpy.data.lights.new('rim', 'AREA')); sc.collection.objects.link(l2); l2.location = (2, 2, 2.5); l2.rotation_euler = (math.radians(-50), 0, math.radians(145)); l2.data.energy = 200; l2.data.size = 2
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); cam.location = (0, -6, CAM_Z); cam.rotation_euler = (math.radians(90), 0, 0)
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = ORTHO; sc.camera = cam
    bpy.context.view_layer.update()
    p = neck.matrix_world.translation
    return [p.x, p.z + 0.22]   # the head's centre sits a little above the neck

def render(path, samples):
    sc = bpy.context.scene; sc.cycles.samples = samples; sc.cycles.use_denoising = samples > 8
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

if __name__ == '__main__': main()
