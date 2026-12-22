# Medal Rush, commercial-look pass on the last events (22 Dec). Blender stills:
#   arena      an indoor arena under spotlights: dark tiers of fans, light rigs, and a lit stage floor across the lower
#              third, behind stacking and weightlifting (the stage top sits at STAGE of the picture height)
#   backboard  a glass backboard with its frame, target square and padding, transparent, drawn where the free-throw
#              hoop's backboard was (js/games/medals-events.js backboard(): BW x BH, the rim under the bottom edge)
# Run: python3 tools/clips/medalarena.py --out /tmp/mdarena (pip install bpy), then --pack /tmp/mdarena art/medals
import argparse, math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))

W, H = 1280, 720
STAGE = 0.62           # the stage's front edge, as a fraction of the picture height
BW, BH = 512, 320      # backboard sprite px: 2.0 m across (the board is 1.83 m x 1.07 m, centred)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/mdarena'); ap.add_argument('--samples', type=int, default=48); ap.add_argument('--pack', nargs=2)
    a = ap.parse_args()
    if a.pack: return pack(*a.pack)
    global bpy, M; import bpy; import medals as M; M.bpy = bpy
    os.makedirs(a.out, exist_ok=True)
    what = ['arena', 'backboard'] if a.what == 'all' else a.what.split(',')
    if 'arena' in what: arena(); M.render(os.path.join(a.out, 'arena.png'), a.samples)
    if 'backboard' in what: backboard(); M.render(os.path.join(a.out, 'backboard.png'), 32, True)

def look(o, at):
    from mathutils import Vector
    o.rotation_euler = (Vector(at) - o.location).to_track_quat('-Z', 'Y').to_euler()

def arena():
    M.reset((W, H)); rnd = random.Random(21); M.sky('#05070f', '#0a1024', 0.3)
    M.box('floor', (0, 0, -0.05), (120, 120, 0.1), M.mat('floor', '#0c1226', 0.35))
    # The stage: a wide platform with a glossy dark top, a gold lip and a lit blue front.
    top = M.mat('stage', '#1e2648', 0.42); b = top.node_tree.nodes['Principled BSDF']
    if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = 0.4; b.inputs['Coat Roughness'].default_value = 0.4
    M.box('stage', (0, -4.0, 0.25), (60, 20, 0.5), top)
    M.box('lip', (0, 5.9, 0.51), (60, 0.12, 0.02), M.mat('lip', '#ffc400', 0.3, 2.0, '#ffc400'))
    # Fans on dark tiers, a band of boards, and the rigs of lights above.
    M.box('band', (0, 6.2, 0.8), (60, 0.3, 1.2), M.mat('band', '#10183a', 0.4, 0.8, '#3a1f8a'))
    M.fans(-30, 30, 1.6, 7.0, 14, 1.0, 0.72, 0.62, rnd, 0.9)
    rig = M.mat('rig', '#1a2036', 0.5); lamp = M.mat('lamp', '#ffffff', 0.3, 30, '#fff2d8')
    for y, z in ((2, 9.5), (9, 12)):
        M.box('truss', (0, y, z), (50, 0.25, 0.25), rig)
        for i in range(-6, 7):
            M.box('can', (i * 3.4, y - 0.2, z - 0.3), (0.35, 0.35, 0.4), lamp)
    # Spotlights on the stage, a cool wash on the crowd, and haze-free rim light from behind.
    for i, x in enumerate((-12, -4, 4, 12)):
        s = M.link('spot', bpy.data.lights.new('spot', 'SPOT')); s.data.energy = 40000; s.data.spot_size = math.radians(60); s.data.spot_blend = 0.5; s.data.color = (1, 0.95, 0.85)
        s.location = (x, -12, 12); look(s, (x * 0.8, -6, 0.5))
    w = M.link('wash', bpy.data.lights.new('wash', 'AREA')); w.data.energy = 1500; w.data.size = 40; w.data.color = (0.55, 0.65, 1); w.location = (0, 0, 14); look(w, (0, 12, 4))
    M.cam((0, -14, 3.6), (82, 0, 0), 30)

def backboard():
    M.reset((BW, BH)); bpy.context.scene.render.film_transparent = True
    glass = bpy.data.materials.new('glass'); glass.use_nodes = True; g = glass.node_tree.nodes['Principled BSDF']
    g.inputs['Base Color'].default_value = (0.85, 0.92, 1, 1); g.inputs['Roughness'].default_value = 0.05; g.inputs['Alpha'].default_value = 0.35
    frame = M.mat('frame', '#e8edf5', 0.35); red = M.mat('target', '#e04a2a', 0.4); pad = M.mat('pad', '#16306e', 0.6)
    M.box('glass', (0, 0, 0), (1.83, 0.03, 1.07), glass)
    for z in (0.52, -0.52): M.box('fr', (0, -0.02, z), (1.89, 0.05, 0.07), frame)
    for x in (0.91, -0.91): M.box('fr', (x, -0.02, 0), (0.07, 0.05, 1.11), frame)
    M.box('pad', (0, -0.03, -0.58), (1.9, 0.12, 0.1), pad)
    for z in (0.15, -0.3): M.box('t', (0, -0.025, z), (0.61, 0.02, 0.04), red)
    for x in (0.305, -0.305): M.box('t', (x, -0.025, -0.075), (0.04, 0.02, 0.49), red)
    l = M.link('key', bpy.data.lights.new('key', 'AREA')); l.data.energy = 120; l.data.size = 3; l.location = (-1.5, -3, 2); look(l, (0, 0, 0))
    M.sky('#ffffff', '#c9d6ff', 0.6)
    M.cam((0, -10, 0), (90, 0, 0), 50, 2.0)

def pack(src, dst):
    from PIL import Image
    Image.open(os.path.join(src, 'arena.png')).convert('RGB').save(os.path.join(dst, 'arena.webp'), 'WEBP', quality=80, method=6)
    Image.open(os.path.join(src, 'backboard.png')).save(os.path.join(dst, 'backboard.webp'), 'WEBP', quality=88, method=6)

if __name__ == '__main__': main()
