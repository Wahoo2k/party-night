# Score plates, answer plates and board frames for every game (22 Dec, Tom: "review across all games for similar polish to
# make the visuals top notch", after Bracket Battle's rendered board). Each game gets its own rim metal, face material and
# colour, picked to belong to its title scene, so no two games in a pack share a set.
# Rendered once on a transparent background; css/plates.css stretches them with border-image, so rims and screws keep
# their shape and nothing costs the TV anything per frame.
# Run:  python3 tools/clips/platekit.py --out art/plates [--samples 32] [--games straight,bowl] [--pieces chip,plate,frame]
import argparse, math, os, sys
import bpy, bmesh
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import reset, link, light, mat, srgb, cyl, rbox   # noqa: E402
from PIL import Image

D = math.radians
METAL = {'gold': ('#FFC24A', .2), 'brass': ('#D9A03C', .24), 'bronze': ('#9A6A34', .34), 'copper': ('#D07A48', .26), 'steel': ('#AEB8C6', .28),
         'chrome': ('#E4EAF2', .12), 'iron': ('#5C5F66', .46), 'rose': ('#E39A8A', .24)}
# game: (rim, face, dark, light, corner)
SETS = {
    # free and launch
    'quick': ('bronze', 'stone', '#1F3B33', '#3B6356', 'stud'), 'ducks': ('iron', 'wood', '#3A1F14', '#6E4026', 'screw'), 'potato': ('iron', 'wood', '#2A170C', '#5A3619', 'screw'),
    'fib': ('brass', 'slate', '#1B2836', '#35495E', 'stud'), 'sound': ('brass', 'leather', '#4A1710', '#7E2F1E', 'stitch'), 'funny': ('gold', 'velvet', '#3C0E44', '#6E2078', 'stud'),
    'bluff': ('brass', 'leather', '#12352A', '#1F5A45', 'stitch'), 'trivia': ('brass', 'wood', '#3B2110', '#77491F', 'screw'), 'sketch': ('copper', 'wood', '#26120B', '#54301D', 'stud'),
    'faker': ('steel', 'leather', '#161D44', '#2C3A7C', 'stitch'), 'grid': ('bronze', 'stone', '#2E3820', '#56663A', 'stud'), 'bowl': ('gold', 'velvet', '#1E1650', '#3D2F92', 'stud'),
    'dash': ('brass', 'enamel', '#5E1410', '#A02A1E', 'screw'), 'crowd': ('chrome', 'enamel', '#2A0D4C', '#5A2198', 'screw'), 'charades': ('brass', 'velvet', '#0C3A24', '#176841', 'stud'),
    'straight': ('gold', 'marble', '#141A3E', '#2F3C7A', 'none'), 'shade': ('steel', 'enamel', '#1C1F26', '#3C424E', 'screw'), 'whosaid': ('chrome', 'leather', '#4C0E16', '#8A1C28', 'stitch'),
    'spin': ('copper', 'wood', '#2A130C', '#63301A', 'screw'), 'bracket': ('brass', 'leather', '#1A0A0C', '#3E161B', 'stitch'), 'auction': ('brass', 'wood', '#3E120C', '#7E2C1A', 'stud'),
    'pindrop': ('brass', 'leather', '#0E3440', '#1D5E70', 'screw'),
    # quick games and Kids' corner
    'rps': ('steel', 'stone', '#232B3C', '#46536E', 'none'), 'clock': ('gold', 'enamel', '#231548', '#442C86', 'screw'), 'freeze': ('chrome', 'enamel', '#0F2450', '#21479A', 'none'),
    'hunt': ('gold', 'velvet', '#181E54', '#303C98', 'stud'), 'copycat': ('brass', 'stone', '#143A28', '#286A4A', 'stud'), 'memory': ('brass', 'wood', '#42260F', '#835323', 'none'), 'story': ('gold', 'leather', '#371352', '#612690', 'stitch'),
    'werewolf': ('iron', 'wood', '#24140C', '#563620', 'screw'),
    # held packs
    'imposter': ('iron', 'leather', '#381A10', '#6C3820', 'stitch'), 'bluffcards': ('brass', 'velvet', '#0C3E22', '#176C3E', 'none'), 'mystery': ('gold', 'velvet', '#1A1848', '#352F88', 'none'),
    'wordhunt': ('copper', 'stone', '#36201A', '#6A4236', 'none'), 'cookiejar': ('copper', 'enamel', '#0F3044', '#1F5C80', 'stud'), 'describe': ('brass', 'wood', '#23301F', '#46603A', 'screw'),
    'monster': ('steel', 'enamel', '#0F3E1A', '#1F7434', 'screw'), 'debate': ('brass', 'leather', '#46240E', '#86491F', 'stitch'), 'knockout': ('gold', 'velvet', '#560F12', '#9A2024', 'stud'),
    'fairpoint': ('iron', 'wood', '#2A2118', '#5C4A36', 'stud'), 'alibi': ('iron', 'slate', '#292822', '#54513F', 'screw'), 'deepcut': ('copper', 'stone', '#3A2212', '#754B2A', 'stud'),
    'lineup': ('brass', 'leather', '#0F3A38', '#1E6A65', 'stitch'), 'letters': ('brass', 'wood', '#14382A', '#28674D', 'screw'), 'tower': ('steel', 'marble', '#241A44', '#4A387E', 'none'),
    'gold': ('brass', 'wood', '#3A2408', '#775017', 'screw'), 'rebus': ('gold', 'velvet', '#1C1650', '#372C92', 'none'), 'dares': ('gold', 'velvet', '#520E22', '#921E40', 'none'), 'haunted': ('iron', 'stone', '#143832', '#29665B', 'stud'),
    # lab
    'control': ('steel', 'metal', '#25313C', '#465A6C', 'screw'), 'agents': ('brass', 'velvet', '#14381A', '#256631', 'stud'), 'crew': ('steel', 'enamel', '#1C2238', '#384468', 'screw'), 'meld': ('brass', 'marble', '#22243A', '#454A70', 'none'),
    'split': ('gold', 'leather', '#17184A', '#2F3188', 'stitch'), 'estimate': ('brass', 'velvet', '#0E3E1C', '#1C6E34', 'none'), 'hide': ('brass', 'wood', '#1A3A1E', '#356A3A', 'none'), 'thinice': ('chrome', 'marble', '#10304C', '#24587F', 'none'),
    # lab: the six with a live scene of their own (23 Dec)
    'bridge': ('iron', 'metal', '#2A2F36', '#5A6470', 'screw'), 'medals': ('gold', 'marble', '#131B3A', '#2C3E78', 'none'), 'lob': ('steel', 'stone', '#1D2F52', '#48689C', 'none'),
    'flashlight': ('brass', 'velvet', '#1B1438', '#3A2C66', 'stud'),
    'groan': ('iron', 'wood', '#16241A', '#3A5638', 'screw'), 'bumpoff': ('chrome', 'enamel', '#0B4460', '#15789C', 'none'), 'getaway': ('gold', 'velvet', '#4A0E16', '#8A1E2C', 'stud'),
    # verdicts, shared by every game (plate only)
    'x-good': ('brass', 'enamel', '#0C5A34', '#1E9A5C', 'none'), 'x-bad': ('brass', 'enamel', '#6A1220', '#B02A3A', 'none'), 'x-gold': ('gold', 'enamel', '#F0B033', '#FFDC78', 'none'), 'x-dark': ('iron', 'slate', '#14151B', '#24262F', 'none'), 'x-coral': ('chrome', 'enamel', '#B23A22', '#F0694B', 'none'), 'x-paper': ('brass', 'velvet', '#E9DDBF', '#FBF3DE', 'none'),
}


def metal(name, kind):
    c, r = METAL[kind]; m = mat(name, c, r); p = m.node_tree.nodes['Principled BSDF']; p.inputs['Metallic'].default_value = .9
    p.inputs['Emission Color'].default_value = srgb(c); p.inputs['Emission Strength'].default_value = .06; return m


def surface(kind, dark, light_):
    """The face: two shades of the colour mixed the way the material does it, with its own grain and shine."""
    rough, grain, bump = {'leather': (.4, 45, .12), 'wood': (.42, 30, .1), 'velvet': (.95, 90, .1), 'stone': (.72, 22, .35), 'marble': (.16, 0, 0), 'slate': (.6, 30, .22), 'enamel': (.14, 0, 0), 'metal': (.36, 60, .05)}[kind]
    m = mat('face', light_, rough); nt = m.node_tree; p = nt.nodes['Principled BSDF']; N = nt.nodes.new; L = nt.links.new
    tc, mp, n, rp = N('ShaderNodeTexCoord'), N('ShaderNodeMapping'), N('ShaderNodeTexNoise'), N('ShaderNodeValToRGB')
    L(tc.outputs['Object'], mp.inputs['Vector']); L(mp.outputs[0], n.inputs['Vector']); L(n.outputs[0], rp.inputs[0]); L(rp.outputs[0], p.inputs['Base Color'])
    e = rp.color_ramp.elements; e[0].position, e[1].position = .32, .7; e[0].color, e[1].color = srgb(dark), srgb(light_)
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 1.6, 5
    if kind == 'wood':     # long grain
        mp.inputs['Scale'].default_value = (.5, 1, 9); n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Distortion'].default_value = 1.7, 8, .6
    if kind == 'metal':    # brushed
        mp.inputs['Scale'].default_value = (.12, 1, 40); p.inputs['Metallic'].default_value = .7
    if kind == 'marble':   # pale veins through a polished dark stone
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Distortion'].default_value = .55, 7, 1.6
        e[0].position, e[1].position = .36, .5; v = rp.color_ramp.elements.new(.515); v.color = srgb(vein(light_)); v2 = rp.color_ramp.elements.new(.53); v2.color = srgb(light_); v3 = rp.color_ramp.elements.new(.7); v3.color = srgb(dark)
    if kind == 'velvet': p.inputs['Sheen Weight'].default_value = .5; p.inputs['Sheen Tint'].default_value = srgb(light_)
    if kind in ('enamel', 'marble'): p.inputs['Coat Weight'].default_value = .7; p.inputs['Coat Roughness'].default_value = .06
    if grain:
        g, b = N('ShaderNodeTexNoise'), N('ShaderNodeBump'); g.inputs['Scale'].default_value, g.inputs['Detail'].default_value = grain, 4
        L(mp.outputs[0] if kind in ('wood', 'metal') else tc.outputs['Object'], g.inputs['Vector']); b.inputs['Strength'].default_value, b.inputs['Distance'].default_value = bump, .03
        L(g.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal'])
    return m


def vein(h):
    return '#%02X%02X%02X' % tuple(int(int(h[i:i + 2], 16) * .84 + 235 * .16) for i in (1, 3, 5))


def slab(w, h, y, th, m, rad, soft=.05):
    """A rounded slab seen from the front."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y, 0)); o = bpy.context.object; o.scale = (w, th, h); bpy.ops.object.transform_apply(scale=True)
    bm = bmesh.new(); bm.from_mesh(o.data)
    es = [e for e in bm.edges if abs(e.verts[0].co.x - e.verts[1].co.x) < 1e-5 and abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-5]
    bmesh.ops.bevel(bm, geom=es, offset=rad, segments=12, profile=.5, affect='EDGES'); bm.to_mesh(o.data); bm.free()
    if soft: b = o.modifiers.new('b', 'BEVEL'); b.width, b.segments, b.limit_method, b.angle_limit = soft, 5, 'ANGLE', D(50)
    o.data.materials.append(m); return o


def rim(w, h, t, depth, m, rad):
    o = slab(w, h, 0, depth, m, rad, 0); c = slab(w - 2 * t, h - 2 * t, 0, depth * 4, m, max(.03, rad - t * .7), 0); c.hide_render = True
    b = o.modifiers.new('cut', 'BOOLEAN'); b.operation, b.object, b.solver = 'DIFFERENCE', c, 'EXACT'
    e = o.modifiers.new('edge', 'BEVEL'); e.width, e.segments, e.limit_method, e.angle_limit = t * .42, 4, 'ANGLE', D(50); return o


def corners(w, h, inset, kind, m, r):
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * (w / 2 - inset), sz * (h / 2 - inset)
            if kind == 'screw':
                cyl('s', r, .08, (x, -.24, z), m, bevel=.02); s = rbox('sl', (r * 1.5, .03, r * .28), (x, -.285, z), mat('slot', '#1A1008', .7), .005, sub=False); s.rotation_euler = (0, D(35 * sx * sz), 0)
            elif kind == 'stud':
                bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, -.2, z), segments=24, ring_count=14); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.scale = (1, .7, 1); o.data.materials.append(m)


def stitches(w, h, inset, light_):
    st = mat('thread', '#E8CF9A', .7); nx, nz = int((w - 2 * inset - .3) / .2), int((h - 2 * inset - .3) / .2)
    for k in range(nx):
        for sz in (-1, 1): rbox('t', (.12, .05, .03), ((k - (nx - 1) / 2) * .2, -.17, sz * (h / 2 - inset)), st, .01, sub=False)
    for k in range(nz):
        for sx in (-1, 1): rbox('t', (.03, .05, .12), (sx * (w / 2 - inset), -.17, (k - (nz - 1) / 2) * .2), st, .01, sub=False)


def shoot(f, w, h, build):
    sc = reset((1, 1)); cam = sc.camera; cam.data.type = 'ORTHO'; cam.data.ortho_scale = w / 100
    t = link('look', None); light('key', (-2, -7, 7), 1000, '#FFF1E0', 7, t); light('fill', (5, -8, -2), 260, '#C9D2FF', 6, t); light('top', (0, -1.5, 9), 500, '#FFE9C4', 8, t)
    bg = sc.world.node_tree.nodes['Background'].inputs; bg['Color'].default_value, bg['Strength'].default_value = srgb('#6d6a80'), .55
    build(); r = sc.render; r.engine = 'CYCLES'; r.resolution_percentage = 100; r.resolution_x, r.resolution_y = w, h; r.film_transparent = True
    sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.max_bounces = a.samples, True, 3
    sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
    tmp = '/tmp/pk-%d.png' % os.getpid(); r.filepath = tmp; bpy.ops.render.render(write_still=True); im = Image.open(tmp)
    im = im.crop(im.split()[3].point(lambda v: 255 * (v > 128)).getbbox()); im.save(f, quality=86, method=6)


def chip(rm, fc, dk, lt, cn):      # a player's score plate
    w, h = 2.8, 2.8; m = metal('rim', rm); slab(w - .12, h - .12, .03, .34, surface(fc, dk, lt), .34); rim(w, h, .09, .46, m, .4)
    if cn == 'stitch': stitches(w, h, .22, lt)
    else: corners(w, h, .27, cn, m, .055)


def plate(rm, fc, dk, lt, cn):     # an answer or a row
    w, h = 4.2, 1.4; m = metal('rim', rm); slab(w - .12, h - .12, .03, .34, surface(fc, dk, lt), .2); rim(w, h, .08, .46, m, .26)
    if cn == 'stitch': stitches(w, h, .19, lt)
    else: corners(w, h, .22, cn, m, .045)


def frame(rm, fc, dk, lt, cn):     # round the whole board: metal outside, a strip of the material, metal inside; empty in the middle
    w, h = 8.4, 5.6; m = metal('rim', rm); o = slab(w - .1, h - .1, .05, .5, surface(fc, dk, lt), .42, 0); c = slab(w - .74, h - .74, 0, 3, m, .16, 0); c.hide_render = True
    b = o.modifiers.new('cut', 'BOOLEAN'); b.operation, b.object, b.solver = 'DIFFERENCE', c, 'EXACT'
    rim(w, h, .09, .72, m, .46); rim(w - .66, h - .66, .07, .66, m, .2); corners(w, h, .28, 'screw' if cn == 'screw' else 'stud', m, .1)


SIZE = {'chip': (292, 292, chip), 'plate': (432, 152, plate), 'frame': (852, 572, frame)}
a = argparse.Namespace(samples=32)   # threekit.py uses the shapes above
if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--out', default='art/plates'); ap.add_argument('--samples', type=int, default=32); ap.add_argument('--games', default=''); ap.add_argument('--pieces', default='chip,plate,frame')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    for g in (a.games.split(',') if a.games else SETS):
        for p in a.pieces.split(',') if g[:2] != 'x-' else ['plate']:
            w, h, f = SIZE[p]; shoot(os.path.join(a.out, '%s-%s.webp' % (g, p)), w, h, lambda: f(*SETS[g]))
        print('done', g, flush=True)
