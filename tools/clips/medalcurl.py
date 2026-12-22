# Medal Rush curling in the commercial look (22 Dec, after the penalty sample). Blender stills:
#   curlbg   the sheet seen straight down, exactly as the TV maps it (js/games/medals.js curlCam: u = 0.62 of the height per
#            sheet unit, the tee line at y = 1, the near end at y = -0.12): pebbled glossy ice, painted house, hog and
#            centre lines, side boards, and the neighbouring sheets on both sides as in a real curling hall
#   stone    a granite stone from above with a grey cap, transparent (no handle)
#   handle   the handle alone in white, transparent; the game tints it in each player's colour
# Run: python3 tools/clips/medalcurl.py --out /tmp/mdcurl (pip install bpy), then --pack /tmp/mdcurl art/medals
import argparse, math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))

K = 9.0                                   # metres per sheet unit
W, H = 1280, 720
U = 0.62 * H                              # pixels per sheet unit on a 1280x720 TV
Y0 = -0.12 - 0.05 * H / U                 # sheet y at the bottom edge of the picture
Y1 = Y0 + H / U                           # and at the top edge
SF = 128                                  # stone frame px; the stone fills 1/1.25 of it
CURL_R = 0.034

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--what', default='all'); ap.add_argument('--out', default='/tmp/mdcurl'); ap.add_argument('--samples', type=int, default=64); ap.add_argument('--pack', nargs=2)
    a = ap.parse_args()
    if a.pack: return pack(*a.pack)
    global bpy, M; import bpy; import medals as M; M.bpy = bpy
    os.makedirs(a.out, exist_ok=True)
    what = ['curlbg', 'stone', 'handle'] if a.what == 'all' else a.what.split(',')
    if 'curlbg' in what: curlbg(); M.render(os.path.join(a.out, 'curlbg.png'), a.samples)
    if 'stone' in what: stone(False); M.render(os.path.join(a.out, 'stone.png'), 32, True)
    if 'handle' in what: stone(True); M.render(os.path.join(a.out, 'handle.png'), 32, True)

def disc(name, r, z, m, x=0.0, y=0.0, depth=0.004):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r, depth=depth, location=(x, y, z)); o = bpy.context.object; o.name = name; o.data.materials.append(m); return o

def gloss(name, col, rough=0.25):
    m = M.mat(name, col, rough); b = m.node_tree.nodes['Principled BSDF']
    if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = 1.0; b.inputs['Coat Roughness'].default_value = 0.22
    return m

def sheet(cx, dim):
    """One sheet centred at x = cx (metres): ice, house, lines. dim < 1 for the neighbours, which sit in shadow."""
    ice = M.noise_mat('ice%d' % int(cx), '#e4eef8', '#f6fbff', 260, 0.18, 4, 0.08)
    b = ice.node_tree.nodes['Principled BSDF']
    if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value = 1.0; b.inputs['Coat Roughness'].default_value = 0.22
    M.box('ice', (cx, (Y0 + Y1) / 2 * K, -0.02), (1.24 * K, (Y1 - Y0 + 0.4) * K, 0.04), ice)
    for i, (r, c) in enumerate([[0.204, '#2a7de1'], [0.156, '#f6fbff'], [0.108, '#d9362c'], [0.06, '#f6fbff'], [0.019, '#d9362c']]):
        disc('ring', r * K, 0.002 + i * 0.001, gloss('ring%d' % i, c), cx, 1.0 * K)
    line = gloss('line', '#1a2240'); red = gloss('hog', '#d9362c')
    M.box('centre', (cx, (Y0 + Y1) / 2 * K, 0.008), (0.012 * K, (Y1 - Y0 + 0.4) * K, 0.002), line)
    M.box('tee', (cx, 1.0 * K, 0.008), (1.24 * K, 0.012 * K, 0.002), line)
    M.box('back', (cx, 1.204 * K, 0.008), (1.24 * K, 0.008 * K, 0.002), line)
    M.box('hogline', (cx, 0.55 * K, 0.008), (1.24 * K, 0.022 * K, 0.002), red)
    M.box('hack', (cx, -0.1 * K, 0.02), (0.08 * K, 0.02 * K, 0.04), M.mat('hackm', '#10142a', 0.5))

def curlbg():
    M.reset((W, H)); M.sky('#0b1430', '#0b1430', 0.4)
    for cx in (-1.3, 0.0, 1.3): sheet(cx * K, 1)
    board = M.mat('board', '#13204a', 0.4); trim = gloss('trim', '#ffc400', 0.3)
    for s in (-1, 1):
        for cx in (0.0, 1.3 * s):
            M.box('board', (cx * K + s * 0.64 * K, (Y0 + Y1) / 2 * K, 0.1), (0.04 * K, (Y1 - Y0 + 0.4) * K, 0.2), board)
            M.box('trim', (cx * K + s * 0.64 * K, (Y0 + Y1) / 2 * K, 0.205), (0.04 * K, (Y1 - Y0 + 0.4) * K, 0.01), trim)
    # The neighbouring sheets sit a little in shadow so the eye stays on the middle one.
    for s in (-1, 1):
        sh = bpy.data.materials.new('shade'); sh.use_nodes = True; nt = sh.node_tree; n = nt.nodes; n.remove(n['Principled BSDF'])
        tr = n.new('ShaderNodeBsdfTransparent'); tr.inputs['Color'].default_value = (0.55, 0.6, 0.75, 1); nt.links.new(tr.outputs[0], n['Material Output'].inputs['Surface'])
        M.box('shadow', (s * 1.3 * K, (Y0 + Y1) / 2 * K, 3.0), (1.24 * K, (Y1 - Y0 + 0.4) * K, 0.01), sh)
    # Overhead light rows: soft area lights in strips along the hall, which the glossy ice reflects.
    for x in (-1.7, -0.9, -0.4, 0.4, 0.9, 1.7):
        for y in (0.0, 0.5, 1.0):
            l = M.link('strip', bpy.data.lights.new('strip', 'AREA')); l.data.shape = 'RECTANGLE'; l.data.size = 0.6; l.data.size_y = 3.5; l.data.energy = 220; l.location = (x * K, y * K, 14)
    fill = M.link('fill', bpy.data.lights.new('fill', 'SUN')); fill.data.energy = 0.5; fill.rotation_euler = (math.radians(12), 0, 0)
    c = M.cam((0, (Y0 + Y1) / 2 * K, 40), (0, 0, 0), 50, W / U * K)
    c.data.clip_end = 100

def stone(handle_only):
    M.reset((SF, SF)); sc = bpy.context.scene; sc.render.film_transparent = True; R = CURL_R * K
    granite = M.noise_mat('granite', '#6d7486', '#a7adbb', 40, 0.35, 8, 0.15)
    cap = M.mat('cap', '#5a6072', 0.3); white = gloss('white', '#ffffff', 0.25); hide = bpy.data.materials.new('hide')
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=R, depth=R * 0.9, location=(0, 0, R * 0.45)); s = bpy.context.object; bpy.ops.object.shade_smooth()
    bv = s.modifiers.new('b', 'BEVEL'); bv.width = R * 0.3; bv.segments = 6; s.data.materials.append(granite)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=R * 0.62, depth=0.02, location=(0, 0, R * 0.91)); cp = bpy.context.object; cp.data.materials.append(cap)
    bpy.ops.mesh.primitive_cube_add(location=(0, R * 0.05, R * 1.02)); hd = bpy.context.object; hd.scale = (R * 0.72, R * 0.16, R * 0.07); bpy.ops.object.shade_smooth()
    bv = hd.modifiers.new('b', 'BEVEL'); bv.width = R * 0.06; bv.segments = 4; hd.data.materials.append(white)
    if handle_only:
        for o in (s, cp): o.hide_render = True
    l = M.link('key', bpy.data.lights.new('key', 'AREA')); l.data.energy = 120; l.data.size = 2; l.location = (-1.2, 1.5, 3)
    from mathutils import Vector
    l.rotation_euler = (Vector((0, 0, 0)) - l.location).to_track_quat('-Z', 'Y').to_euler()
    M.sky('#ffffff', '#ffffff', 0.5)
    M.cam((0, 0, 5), (0, 0, 0), 50, R * 2 * 1.25)

def pack(src, dst):
    from PIL import Image
    Image.open(os.path.join(src, 'curlbg.png')).convert('RGB').save(os.path.join(dst, 'curlbg.webp'), 'WEBP', quality=84, method=6)
    for n in ('stone', 'handle'): Image.open(os.path.join(src, n + '.png')).save(os.path.join(dst, n + '.webp'), 'WEBP', quality=90, method=6)
    print('stone frame: the stone fills 1/1.25 of the frame width')

if __name__ == '__main__': main()
