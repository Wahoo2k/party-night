# Pieces for three games' own boards (22 Dec, "make the visuals top notch"), one still picture each, drawn on admin-linked
# TVs by css/plates.css:
#   art/werewolf/house-lit.webp, house-out.webp   a player's house; their character stands in the lit window (Werewolf)
#   art/quick/hand.webp, hand-top.webp            a bronze hand and a gold one that rise with the votes (Hands Up)
#   art/sketch/pad.webp, clip.webp                the sketch pad and a steel clip (Sketch Telephone)
#   art/charades/set.webp, curtain.webp, arch.webp   a small theater in three layers; the curtains slide (Picture Charades)
#   art/pindrop/frame.webp, pin-0..9.webp, dart.webp  the map's frame, a push pin per player color, the right spot's dart (Map Dart)
#   art/kids/bucket-<color>.webp, lens.webp, podium.webp   a paint bucket per color, a magnifying glass for everything else, the first three's steps (Color Fetch)
#   art/kids/floor.webp, floor-ice.webp, ice.webp     the light-up dance floor, the same floor iced over, a block of ice for a frozen character (Freeze Dance)
#   art/control/monitor.webp, screen.webp, desk.webp, onair.webp, onair-off.webp, lamp.webp, lamp-off.webp   a TV control room: a
#                                                 monitor per crew member, the big screen, the desk, the sign, the ratings' lamps (Control Room)
#   art/meld/case.webp, cursor.webp, marble.webp  a brass rail with an enamel strip in its case, the slide that marks the spot, the room's marble (Somewhere Between)
#   art/wordhunt/board.webp, thermo.webp, column.webp, sign-*.webp   a plank board, a big thermometer with its red column, a sign per answer (Warmer Colder)
#   art/knockout/marquee.webp, trap.webp, trap-open.webp, balcony.webp   a bulb-lit marquee, a trapdoor per player, the Hecklers' balcony (Out You Go)
# Run:  python3 tools/clips/threekit.py [--only house-lit,hand] [--samples 32] [--root art]      (needs bpy, ~10 s each)
import argparse, math, os, random, sys
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit                                              # noqa: E402
import platekit as pk                                   # noqa: E402
from kit import ball, cyl, link, light, mat, rbox, srgb, word  # noqa: E402
from platekit import metal, slab, surface               # noqa: E402

D = math.radians


def prism(name, pts, y0, y1, m):
    """A flat outline (x, z) given depth."""
    n = len(pts); me = bpy.data.meshes.new(name)
    me.from_pydata([(x, y0, z) for x, z in pts] + [(x, y1, z) for x, z in pts], [], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)])
    me.validate(); o = link(name, me); me.materials.append(m); b = o.modifiers.new('b', 'BEVEL'); b.width, b.segments, b.limit_method = .02, 3, 'ANGLE'; return o


def box(size, loc, m, bevel=.02, turn=0):
    """A box turned about its own middle (rbox keeps its origin at the world's)."""
    o = rbox('box', size, (0, 0, 0), m, bevel, sub=False); o.location, o.rotation_euler = loc, (0, turn, 0); return o


def beam(x0, z0, x1, z1, w, m, y=-.12, d=.16):
    L = math.hypot(x1 - x0, z1 - z0); return box((L + w * .6, d, w), ((x0 + x1) / 2, y, (z0 + z1) / 2), m, .018, -math.atan2(z1 - z0, x1 - x0))


def house(lit):
    """A timber cottage seen from the front: a wide window for the character, a sign board below for the name."""
    W, z0, z1, top = 1.18, -1.9, .72, 1.9   # half width, floor, eaves, ridge
    wall = surface('stone', '#8C7A62', '#C2AE8C') if lit else surface('stone', '#2B2F40', '#474D63')
    wood = surface('wood', '#24130A', '#4E2E19') if lit else surface('wood', '#14141D', '#2B2B38')
    tile = [mat('t%d' % i, c, .75) for i, c in enumerate(('#7A2F26', '#8E3B2E', '#66261F', '#994636') if lit else ('#272B3C', '#30354A', '#1F2333', '#383D54'))]
    prism('wall', [(-W, z0), (W, z0), (W, z1), (0, top - .12), (-W, z1)], 0, .5, wall)
    for s in (-1, 1): beam(s * (W - .05), z0, s * (W - .05), z1, .13, wood)
    beam(-W, z1 - .02, W, z1 - .02, .13, wood); beam(0, z1, 0, top - .25, .1, wood); beam(-.62, z1 + .02, 0, top - .55, .08, wood); beam(.62, z1 + .02, 0, top - .55, .08, wood)
    # the roof: rows of clay tiles down each slope, seen from the end, with a barge board on the front edge
    a_ = math.atan2(top - z1, W); L = math.hypot(W, top - z1) + .3; rnd = random.Random(3)
    for s in (-1, 1):
        for k in range(9):
            q = (k + .5) / 9 * L; box((L / 9 + .1, 1.1, .1), (s * q * math.cos(a_), .1, top + .1 - q * math.sin(a_)), tile[rnd.randrange(4)], .03, s * (a_ - D(9)))
        box((L, .1, .15), (s * L / 2 * math.cos(a_), -.46, top - L / 2 * math.sin(a_)), wood, .02, s * a_)
    ball('fin', .1, (0, -.42, top + .04), wood)
    rbox('chim', (.3, .3, .8), (.68, .55, 1.62), surface('stone', '#5A4038', '#8A6252') if lit else surface('stone', '#20232F', '#363B4C'), .03, sub=False)
    # the window
    w, h, zc = .74, .74, -.18
    if lit:
        g = bpy.data.materials.new('win'); g.use_nodes = True; nt = g.node_tree; N = nt.nodes.new; e = N('ShaderNodeEmission'); tc, gr, rp, mp = N('ShaderNodeTexCoord'), N('ShaderNodeTexGradient'), N('ShaderNodeValToRGB'), N('ShaderNodeMapping')
        gr.gradient_type = 'SPHERICAL'; mp.inputs['Scale'].default_value = (.95, .95, .95); nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], gr.inputs[0]); nt.links.new(gr.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], e.inputs['Color'])
        rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = srgb('#E8892B'), srgb('#FFE9A8'); rp.color_ramp.elements[1].position = .8; nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    else: g = mat('win', '#0A0C16', .25)
    rbox('glass', (w * 2, .06, h * 2), (0, -.02, zc), g, .01, sub=False)
    for s in (-1, 1): beam(s * w, zc - h, s * w, zc + h, .1, wood, -.12, .2); beam(-w, zc + s * h, w, zc + s * h, .1, wood, -.12, .2)
    rbox('sill', (w * 2 + .3, .4, .09), (0, -.25, zc - h - .05), wood, .02, sub=False)
    if not lit:   # nobody home: boards across it
        for z, t in ((.34, 9), (-.3, -7)):
            box((w * 2 + .34, .08, .24), (0, -.3, zc + z), surface('wood', '#2A2A36', '#50505F'), .02, D(t))
    # the name board
    rbox('sign', (2.2, .14, .5), (0, -.3, -1.52), surface('wood', '#3B2212', '#6B4224') if lit else surface('wood', '#1B1B26', '#33333F'), .04, sub=False)
    if lit: ir = metal('ir', 'iron'); [ball('nl', .035, (s * 1.0, -.38, -1.52), ir) for s in (-1, 1)]


def hand(dark, light_, rough):
    """A raised hand, palm to the room, on a long forearm (stone.py's bronze_hand is the one in the title)."""
    m = mat('hd', light_, rough); nt = m.node_tree; p = nt.nodes['Principled BSDF']; p.inputs['Metallic'].default_value = .82; N = nt.nodes.new; tc, n, rp = N('ShaderNodeTexCoord'), N('ShaderNodeTexNoise'), N('ShaderNodeValToRGB')
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 2.2, 7; rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = .36, .62; rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = srgb(dark), srgb(light_)
    g = N('ShaderNodeNewGeometry'); nt.links.new(g.outputs['Position'], n.inputs['Vector']); nt.links.new(n.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], p.inputs['Base Color'])
    r = link('hand', None); r.location = (.12, 0, 1.95); r.scale = (1.62,) * 3; L = []
    def b(loc, s, par=None): o = ball('b', 1, loc, m, par or r); o.scale = s; L.append(o)
    b((0, .04, .02), (.5, .22, .54)); b((.01, .03, .28), (.52, .2, .28)); b((0, .04, -.34), (.36, .22, .4)); b((-.2, -.08, -.18), (.22, .2, .32)); b((.22, -.06, -.16), (.18, .18, .34))
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=.42, radius2=.29, depth=4.4, location=(0, .03, -2.5)); o = bpy.context.object; o.data.materials.append(m); o.parent = r; o.scale = (1, .8, 1); L.append(o)
    for k, (x, ln, t) in enumerate(((-.37, .66, -11), (-.13, .82, -3.5), (.12, .78, 4), (.36, .58, 12))):
        f = link('k%d' % k, None); f.parent = r; f.location = (x, 0, .36); f.rotation_euler = (D((6, 3, 5, 9)[k]), D(t), 0)
        for z, rr, l_ in ((.1, .15, .36), (.14 + ln * .45, .138, .32), (.14 + ln * .85, .125, .25)): b((0, 0, z), (rr, rr, l_), f)
    f = link('th', None); f.parent = r; f.location = (-.36, -.04, -.18); f.rotation_euler = (0, D(-42), 0); b((0, 0, .14), (.2, .17, .4), f); b((0, 0, .56), (.145, .14, .3), f)
    # one skin over all the parts, so the joints run into each other
    bpy.context.view_layer.update(); bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
    bpy.ops.object.convert(target='MESH'); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join(); o = bpy.context.object
    q = o.modifiers.new('r', 'REMESH'); q.mode, q.voxel_size, q.use_smooth_shade = 'VOXEL', .03, True; q = o.modifiers.new('s', 'SMOOTH'); q.factor, q.iterations = .6, 14


def pad():
    """A spiral sketch pad from above: board back, a stack of sheets, wire along the top."""
    w, h = 10.4, 5.5; slab(w, h, .3, .2, surface('wood', '#3A2A1C', '#5E452D'), .22)
    for i in range(4): slab(w - .28 - i * .03, h - .3, .16 - i * .05, .04, mat('sh%d' % i, ('#D8CDB4', '#E6DCC6', '#EFE7D4', '#F7F1E2')[i], .9), .12, .01).location.z = -.04 - i * .012
    n = 34; st, hole = metal('wire', 'steel'), mat('hole', '#2A2018', .9)
    for i in range(n):
        x = (i - (n - 1) / 2) * (w - .7) / (n - 1); cyl('ho', .062, .03, (x, -.035, h / 2 - .42), hole, bevel=0)
        for q in (-.035, .035):
            bpy.ops.mesh.primitive_torus_add(major_radius=.3, minor_radius=.024, location=(x + q, .02, h / 2 - .14), rotation=(0, D(90), 0), major_segments=36, minor_segments=10); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(st)


def clip():
    """A black and steel spring clip, seen from the front."""
    m, st = mat('bk', '#23252D', .3, .6), metal('st', 'steel'); prism('jaw', [(-.8, -.42), (.8, -.42), (.62, .3), (-.62, .3)], -.2, .2, m)
    for s in (-1, 1):
        for p, q in (((s * .5, .25), (s * .26, .95)), ((s * .26, .95), (0, 1.02))):
            o = cyl('wr', .05, math.hypot(q[0] - p[0], q[1] - p[1]) + .06, ((p[0] + q[0]) / 2, -.1, (p[1] + q[1]) / 2), st, (0, math.atan2(q[0] - p[0], q[1] - p[1]), 0), 0)
    rbox('lip', (1.64, .5, .1), (0, 0, -.42), m, .04, sub=False)


def cloth(w, h, y, folds, deep, m, gather=0.0):
    """A hanging velvet curtain: soft folds, a little uneven, falling straight."""
    nx, nz = folds * 14, 16; rnd = random.Random(folds); ph = [rnd.uniform(-.5, .5) for _ in range(folds + 1)]; vs, fs = [], []
    for j in range(nz + 1):
        for i in range(nx + 1):
            u = i / nx; t = u * folds; k = int(min(t, folds - 1)); q = t + (ph[k] * (1 - (t - k)) + ph[k + 1] * (t - k)) * .35; v = j / nz
            vs.append(((u - .5) * w, y + deep * math.sin(q * 2 * math.pi) * (.75 + .25 * v) + .05 * math.sin(q * 5.3 + v * 3), (v - .5) * h))
    for j in range(nz):
        for i in range(nx): a_ = j * (nx + 1) + i; fs.append((a_, a_ + 1, a_ + nx + 2, a_ + nx + 1))
    me = bpy.data.meshes.new('cloth'); me.from_pydata(vs, [], fs); me.update(); [setattr(f, 'use_smooth', True) for f in me.polygons]; o = link('cloth', me); me.materials.append(m); return o


def red(): return mat('red', '#A81626', .85, .12)   # one even red: noise in it reads as stains


def curtain():
    """One half of the front curtain, with a gold band and fringe at the foot."""
    cloth(6.2, 5.0, 0, 9, .16, red()); g = metal('gd', 'gold'); o = cloth(6.2, .2, -.09, 9, .16, g); o.location.z = -2.2; o = cloth(6.2, .05, -.09, 9, .16, g); o.location.z = -1.98


def set_():
    """Behind the curtain: a dark drape and a plank floor with a pool of light."""
    cloth(12.4, 4.2, 1.2, 17, .14, mat('bk', '#1C4468', .9)).location.z = .6
    w = surface('wood', '#4A2611', '#8E5429')
    for k in range(13):
        o = box((.94, 3.2, .1), ((k - 6) * .96, .2, -2.0), w if k % 2 else surface('wood', '#3F200E', '#7E4822'), .02); o.rotation_euler = (D(26), 0, 0)
    for l in list(bpy.data.lights): l.energy *= .5
    t = link('st', None); t.location = (0, .1, -1.6); l = bpy.data.lights.new('sp', 'SPOT'); l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = 15000, srgb('#FFE9BE')[:3], D(25), .45, .1; o = link('sp', l); o.location = (0, -7, 8); c = o.constraints.new('TRACK_TO'); c.target = t; c.track_axis, c.up_axis = 'TRACK_NEGATIVE_Z', 'UP_Y'


def arch():
    """The gold front of the theater: two pillars, a beam with a swagged valance, and a lip with footlights. Empty in the middle."""
    g, dk, wd = metal('gd', 'gold'), surface('stone', '#0F4A2C', '#1B6E44'), surface('wood', '#2C140A', '#6A381B')
    for s in (-1, 1):
        x = s * 6.45; box((.94, .7, 5.5), (x, 0, .1), dk, .06)
        for q in (-.36, .36): box((.14, .16, 5.2), (x + q, -.4, .1), g, .05)
        for z in (-2.45, 2.5): box((1.16, .9, .34), (x, -.08, z), g, .08)
        for z in (-1.5, 0, 1.5):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.13, location=(x, -.4, z), segments=28, ring_count=16); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(g)
    box((13.9, .9, .6), (0, 0, 2.86), dk, .08); [box((13.95, .3, .1), (0, -.42, z), g, .04) for z in (2.6, 3.12)]
    m = red()
    for k in range(7):   # swags
        x = (k - 3) * 1.72; vs, fs = [], []
        for j in range(13):
            for i in range(25):
                u, v = i / 24, j / 12; sag = (1 - (2 * u - 1) ** 2); vs.append((x + (u - .5) * 1.8, -.25 - .1 * math.sin(v * 16) * sag, 2.6 - .1 * v - (.72 * v) * sag))
        for j in range(12):
            for i in range(24): a_ = j * 25 + i; fs.append((a_, a_ + 1, a_ + 26, a_ + 25))
        me = bpy.data.meshes.new('swag'); me.from_pydata(vs, [], fs); [setattr(f, 'use_smooth', True) for f in me.polygons]; link('swag', me); me.materials.append(m)
        for i in range(15):
            u = (i + .5) / 15; sag = 1 - (2 * u - 1) ** 2; ball('fr', .055, (x + (u - .5) * 1.8, -.3, 2.5 - .72 * sag - .04), g)
    box((13.95, 1.0, .62), (0, -.1, -2.86), wd, .06); box((13.95, .3, .09), (0, -.55, -2.57), g, .03)
    lamp = mat('bulb', '#FFE3A0', .4); p = lamp.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value = srgb('#FFCF70'); p.inputs['Emission Strength'].default_value = 1.1
    for k in range(13): ball('fl', .12, ((k - 6) * .92, -.62, -2.86), lamp); cyl('fc', .17, .1, ((k - 6) * .92, -.56, -2.86), g, bevel=.02)


PINS = ['#ff5d73', '#ffb020', '#3ddc97', '#4cc9f0', '#b388ff', '#ff8fab', '#f9f871', '#7bdff2', '#f4a261', '#90be6d']   # COLORS in js/games/pindrop.js


def spin(prof, m, lean):
    """A shape turned round an upright axis, its tip at the bottom middle, leaning to the right."""
    n = 48; vs = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
    me = bpy.data.meshes.new('spin'); me.from_pydata(vs, [], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]); [setattr(f, 'use_smooth', True) for f in me.polygons]
    o = link('spin', me); me.materials.append(m); o.rotation_euler = (D(14), D(lean), 0); return o


def pin(c):
    """A push pin, tip down."""
    o = [spin([(0, 0), (.022, .1), (.045, .95)], mat('st', '#F2F4F8', .3), 20)]; m = mat('pl', c, .3, .25); o.append(spin([(0, .8), (.34, .8), (.4, .84), (.4, .92), (.3, .98), (.2, 1.06), (.17, 1.25), (.2, 1.45), (.3, 1.55), (.36, 1.62), (.36, 1.72), (.3, 1.78), (0, 1.8)], m, 20))
    for q in o: q.location = (-.4, 0, -.95)


def dart():
    """A gold dart stuck in the map, tip down."""
    g, st, fl = metal('gd', 'gold'), metal('st', 'steel'), mat('fl', '#C2182B', .4, .5); q = [spin([(0, 0), (.03, .15), (.04, .7)], st, 24), spin([(0, .62), (.09, .68), (.15, .95), (.16, 1.5), (.11, 1.75), (.06, 1.82), (.05, 2.5), (0, 2.5)], g, 24)] + [spin([(.158, z), (.18, z + .03), (.158, z + .06)], st, 24) for z in (1.0, 1.15, 1.3, 1.45)]
    e = link('fe', None); e.rotation_euler = (D(14), D(24), 0); e.location = (-.75, 0, -1.6)
    for k in range(4):
        me = bpy.data.meshes.new('f'); me.from_pydata([(.04, 0, 2.05), (.42, 0, 2.4), (.46, 0, 2.95), (.04, 0, 2.75)], [], [(0, 1, 2, 3)]); o = link('f', me); me.materials.append(fl); o.rotation_euler = (0, 0, D(35 + 90 * k)); o.parent = e; y = o.modifiers.new('s', 'SOLIDIFY'); y.thickness = .025
    for o in q: o.location = (-.75, 0, -1.6)


PAINTS = {'red': '#E2281E', 'blue': '#1F62E0', 'green': '#1F9A3C', 'yellow': '#FFC21A', 'orange': '#FF7A12', 'purple': '#7A35D0', 'white': '#F6F4EE', 'black': '#15161F', 'pink': '#FF6FB0', 'brown': '#7A4A20', 'gray': '#8A8F9C'}


def pail(c):
    """A steel paint bucket, full to the brim, with a thick drip down its side."""
    st = metal('st', 'steel'); m = mat('pt', c, .18); e = link('all', None)
    q = [spin([(0, -1.3), (.98, -1.3), (1.02, -1.24), (1.2, .78), (1.27, .8), (1.27, .9), (1.17, .9)], st, 0), spin([(0, .84), (1.18, .84), (1.18, .8)], m, 0)]
    q += [spin([(r, z - .03), (r + .035, z), (r, z + .03)], st, 0) for r, z in ((1.045, -.95), (1.15, .3))]
    drips = [(-.62, .95), (-.28, 1.5), (.06, .7), (.36, 1.15), (.7, .55)]
    for x, L in drips:   # paint running over the rim: a rounded finger each, lying on the bucket's side
        zb = .92 - L; R = 1.2 + .09 * (.5 - .8); y = -math.sqrt(R * R - x * x) - .01; o = cyl('dr', .14, L, (x, y, .92 - L / 2), m, rot=(D(-5), 0, 0), bevel=.02); q.append(o); o = ball('db', .165, (x, y + .04, zb), m); o.scale = (1, .8, 1.15); q.append(o)
    q.append(spin([(1.17, .82), (1.3, .86), (1.31, .95), (1.2, 1.0), (1.05, .96), (0, .95)], m, 0))
    bpy.ops.mesh.primitive_torus_add(major_radius=1.22, minor_radius=.035, major_segments=64); h = bpy.context.object; h.data.materials.append(st); h.rotation_euler = (D(62), 0, 0); h.location = (0, .1, .85); q.append(h)
    for o in q: o.parent = e
    for o in q[:4] + [q[-2]]: o.rotation_euler = (0, 0, 0)
    e.rotation_euler = (D(24), D(-5), 0); e.location, e.scale = (0, 0, -.2), (.86,) * 3


def lens():
    """A big brass magnifying glass, open in the middle (the page draws the thing to find there)."""
    g, w = metal('gd', 'gold'), surface('wood', '#3A1C0C', '#8A4A22')
    for r, t in ((1.62, .15), (1.44, .06)):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=t, major_segments=96, minor_segments=20, rotation=(D(90), 0, 0), location=(-.35, 0, .4)); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(g)
    e = link('hd', None); e.location = (-.35, 0, .4); e.rotation_euler = (0, D(135), 0)
    for r0, z0, z1, m in ((.13, 1.7, 2.02, g), (.2, 2.0, 3.35, w), (.23, 2.0, 2.14, g), (.23, 3.28, 3.46, g)): o = cyl('h', r0, z1 - z0, (0, 0, (z0 + z1) / 2), m, rot=(0, 0, 0), bevel=.03); o.parent = e


def podium():
    """Three steps: gold in the middle, silver on the left, bronze on the right, with their numbers."""
    for x, h, k, n, face in ((-2.55, 1.35, 'chrome', '2', ('#23306A', '#3C55AE')), (0, 1.9, 'gold', '1', ('#23306A', '#3C55AE')), (2.55, 1.0, 'copper', '3', ('#23306A', '#3C55AE'))):
        m = metal(k, k); f = surface('enamel', *face); z0 = -1.0
        box((2.42, 1.5, h), (x, 0, z0 + h / 2), f, .06); box((2.52, 1.62, .16), (x, -.02, z0 + h), m, .05); box((2.5, 1.58, .12), (x, -.02, z0 + .05), m, .04)
        t = word('n', n, .82, (x, -.8, z0 + h / 2 + .02), m, extrude=.05)


def dance(ice):
    """The dance floor seen from the front of the room: rows of lit glass tiles drawn in to the back, chrome between them."""
    cols, rows = 12, 5; W, H = 13.6, 3.2; pal = ('#FF3D7F', '#FFB020', '#22D3A8', '#3E8BFF', '#A45BFF', '#FF6A3D'); rnd = random.Random(8); st = metal('st', 'steel')
    zs = [0]; [zs.append(zs[-1] + .84 ** r) for r in range(rows)]; zs = [z / zs[-1] for z in zs]; X = lambda u, v: (u - .5) * W * (1 - .3 * v); Z = lambda v: -H / 2 + .25 + (H - .35) * v
    prism('bed', [(X(-.006, 0), Z(0) - .04), (X(1.006, 0), Z(0) - .04), (X(1.006, 1), Z(1) + .04), (X(-.006, 1), Z(1) + .04)], .1, .3, st); box((W + .2, .5, .26), (0, 0, Z(0) - .14), st, .06)
    for r in range(rows):
        for c in range(cols):
            a_, b, g = zs[r], zs[r + 1], .035; hexc = ('#BFE8FF', '#8FD0F5', '#DDF4FF')[rnd.randrange(3)] if ice else pal[(c * 2 + r * 3 + rnd.randrange(2)) % 6]
            m = mat('t', hexc, .3 if ice else .15); q = m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = srgb(hexc); q.inputs['Emission Strength'].default_value = (.12 if ice else rnd.choice((.15, .45, .9)))
            u0, u1 = (c + g) / cols, (c + 1 - g) / cols; k = (b - a_) * g; prism('t', [(X(u0, a_ + k), Z(a_ + k)), (X(u1, a_ + k), Z(a_ + k)), (X(u1, b - k), Z(b - k)), (X(u0, b - k), Z(b - k))], -.06, .1, m)
    if ice:   # icicles along the front edge
        im = mat('ic', '#DDF5FF', .1)
        for k in range(46):
            x = (k + rnd.random() * .7) / 46 * W - W / 2; L = .14 + .4 * rnd.random(); o = spin([(0, 0), (.02, .05), (.075, L), (0, L + .02)], im, 0); o.rotation_euler = (0, 0, 0); o.location = (x, -.3, Z(0) - .12 - L)


def iceblock():
    """The edges, scratches and snow of a block of ice; the page tints the middle, so a frozen character shows through."""
    e = mat('edge', '#DDF4FF', .1); rnd = random.Random(4)
    for s in (-1, 1): box((.13, .5, 2.3), (s * 1.17, -.1, 0), e, .06); box((2.3, .5, .13), (0, -.1, s * 1.22), e, .06)
    for x0, z0, x1, z1 in ((-.9, .95, -.35, .4), (-.98, .55, -.7, .25), (.4, -.5, .95, -1.0), (.7, -.35, 1.0, -.62)): beam(x0, z0, x1, z1, .06, e, -.2, .02)
    sn = mat('sn', '#FFFFFF', .7)   # snow on top
    for k in range(9): o = ball('sn', .2 + .1 * rnd.random(), ((k - 4) * .28, -.05, 1.3), sn); o.scale = (1.3, 1, .6)


def glow(name, hexc, k, rough=.2):
    """A lit lens: its own colour, shining by itself."""
    m = mat(name, hexc, rough); p = m.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value = srgb(hexc); p.inputs['Emission Strength'].default_value = k; return m


def rimat(w, h, t, depth, m, rad, loc):
    """A rim somewhere other than the middle (its hidden cutter has to move with it)."""
    had = set(bpy.data.objects); pk.rim(w, h, t, depth, m, rad)
    for o in set(bpy.data.objects) - had: o.location = loc


def tv(w, h):
    """A studio monitor: a dark case, a steel lip, a curved dark screen, vents and a power light."""
    c = mat('case', '#23272F', .5); st = metal('st', 'steel'); slab(w, h, .12, .5, c, .22, .07); rimat(w - .28, h - .46, .06, .5, st, .16, (0, -.03, .08))
    g = mat('scr', '#0A141B', .5); slab(w - .36, h - .54, -.1, .12, g, .13, .02).location = (0, 0, .08)
    n = int((w - 1.1) / .13)
    for k in range(n): box((.07, .05, .06), (-w / 2 + .3 + k * .13, -.15, -h / 2 + .135), mat('vent', '#0B0D11', .8), .01)
    for k, q in enumerate(('#2ED3B7', '#FFC83D')): cyl('led', .05, .06, (w / 2 - .28 - k * .19, -.16, -h / 2 + .135), glow('led', q, 1.6), bevel=.015)


def desk():
    """The mixing desk from the front: lit buttons, faders and knobs on brushed steel, three dark windows for the numbers."""
    W = 13.8; st, br = metal('st', 'steel'), surface('metal', '#2A3845', '#51677A'); dk = mat('dk', '#0B0E13', .35); rnd = random.Random(5)
    box((W, .5, 2.3), (0, .1, 0), br, .1); box((W + .1, .8, .2), (0, 0, 1.12), st, .07); box((W + .1, .8, .22), (0, 0, -1.12), st, .07)
    for x, w in ((0, 2.5), (-2.72, 2.3), (2.72, 2.3)):
        slab(w, 1.55, -.17, .1, dk, .12, .02).location = (x, 0, 0); rimat(w + .12, 1.67, .07, .3, st, .16, (x, -.18, 0))
    pal = ('#FF4A3D', '#FFC83D', '#2ED3B7', '#4C8DFF', '#C26BFF')
    for s in (-1, 1):
        for r in range(2):
            for c in range(5):
                x, z = s * (4.35 + c * .56), .62 - r * .44; q = pal[rnd.randrange(5)]; on = rnd.random() < .7
                box((.46, .2, .34), (x, -.16, z), mat('b0', '#14181E', .5), .04); box((.38, .22, .26), (x, -.24, z), glow('bt', q, .75) if on else mat('bo', '#39434F', .4), .05)
        for c in range(5):
            x = s * (4.35 + c * .56)
            if c in (1, 3): cyl('k', .2, .3, (x, -.25, -.42), mat('kn', '#15181D', .35), bevel=.04); cyl('kt', .13, .1, (x, -.43, -.42), st, bevel=.02); box((.035, .06, .16), (x + .03, -.49, -.36), mat('w', '#FFF4E0', .5), .005, .5 * s)
            else: box((.07, .06, .86), (x, -.16, -.42), dk, .02); z = -.42 + rnd.uniform(-.24, .24); box((.3, .24, .17), (x, -.27, z), st, .04); box((.3, .03, .03), (x, -.4, z), mat('rd', '#C2182B', .4), .005)


def sign(on):
    """The ON AIR light box over the monitors."""
    st = metal('st', 'steel'); slab(4.3, 1.3, .1, .5, mat('case', '#1C1F26', .45), .24, .06); pk.rim(4.3, 1.3, .1, .62, st, .24)
    slab(4.0, 1.0, -.12, .16, glow('red', '#D8281C', .55) if on else mat('red', '#3A1414', .3), .14, .03)
    word('t', 'ON AIR', .82, (0, -.26, -.01), glow('w', '#FFF3DC', .9) if on else mat('w', '#7A5A56', .5), extrude=.04)


def lamp(on):
    """One of the ratings' lamps: a jewel in a steel collar."""
    cyl('c', .5, .2, (0, 0, 0), metal('st', 'steel'), bevel=.06); cyl('d', .4, .1, (0, -.1, 0), mat('d', '#0B0E13', .5), bevel=.02)
    o = ball('l', .36, (0, -.14, 0), glow('g', '#FFB81F', .7, .1) if on else mat('g', '#3B2E22', .2)); o.scale = (1, .6, 1)


def case():
    """An instrument case lined with cloth: a brass rail with an enamel strip from blue to red, ticks, and a plaque for each end."""
    W, H = 13.8, 6.5; br, wd = metal('br', 'brass'), surface('wood', '#2A1409', '#6E3D1E')
    slab(W - .3, H - .3, .3, .2, surface('velvet', '#14152A', '#2B2D52'), .3); o = slab(W, H, .1, .7, wd, .42, .05); c = slab(W - .5, H - .5, 0, 4, wd, .26, 0); c.hide_render = True
    b = o.modifiers.new('cut', 'BOOLEAN'); b.operation, b.object, b.solver = 'DIFFERENCE', c, 'EXACT'; pk.rim(W - .44, H - .44, .06, .84, br, .3); pk.corners(W, H, .13, 'screw', br, .075)
    z, X = -1.2, 6.3
    for s in (-1, 1): box((2 * X + .3, .5, .14), (0, 0, z + s * .33), br, .05); box((.2, .62, .9), (s * (X + .12), -.02, z), br, .07)
    n = 40; q = ((.16, .36, .80), (.50, .30, .76), (.90, .24, .08))
    for k in range(n):
        t = (k + .5) / n; i = 0 if t < .5 else 1; f = t * 2 - i; h = '#%02X%02X%02X' % tuple(int(255 * (q[i][j] * (1 - f) + q[i + 1][j] * f)) for j in range(3))
        m = mat('e', h, .3); p = m.node_tree.nodes['Principled BSDF']; p.inputs['Specular IOR Level'].default_value = .25; p.inputs['Emission Color'].default_value = srgb(h); p.inputs['Emission Strength'].default_value = .2
        box((2 * X / n - .02, .2, .54), (-X + 2 * X * t, .05, z), m, .015)
    for k in range(21): box((.035, .06, .11 if k % 5 else .2), (-X + 2 * X * k / 20, -.27, z - .5), br, .01)
    for s, dk, lt in ((-1, '#173A86', '#2C5FC4'), (1, '#8E2A18', '#D2512E')):
        slab(5.0, .9, .02, .3, surface('stone', dk, lt), .18).location = (s * 3.82, 0, -2.42); rimat(5.1, 1.0, .08, .44, br, .24, (s * 3.82, 0, -2.42))


def cursor():
    """The brass slide that stops at the secret spot: a frame round the strip with an arrowhead above and below."""
    g = metal('gd', 'gold'); pk.rim(.8, 1.24, .13, .4, g, .2)
    for s in (-1, 1): prism('a', [(-.3, s * .98), (.3, s * .98), (0, s * .62)][::s], -.2, .15, g)


def marble():
    """A glossy pearl ball for where the room stands so far."""
    m = mat('m', '#F3EAD6', .12); m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = .8; ball('m', .62, (0, 0, 0), m)


def planks():
    """A board of old mine planks held by iron straps."""
    W, H = 11.4, 6.4; ir = metal('ir', 'iron'); rnd = random.Random(6)
    for k in range(6):
        a_ = rnd.uniform(-.04, .04); o = box((W - rnd.uniform(0, .16), .3, H / 6 - .05), (rnd.uniform(-.04, .04), rnd.uniform(0, .04), H / 2 - (k + .5) * H / 6), surface('wood', *(('#22130B', '#4A2C19'), ('#28170E', '#54331E'), ('#1E110A', '#432817'))[k % 3]), .05); o.data.materials[0].node_tree.nodes['Mapping'].inputs['Location'].default_value = (k * 3.1, 0, k * 1.7)
    for s in (-1, 1):
        box((.36, .12, H + .06), (s * (W / 2 - .42), -.2, 0), ir, .03)
        for k in range(6): ball('b', .085, (s * (W / 2 - .42), -.28, H / 2 - (k + .5) * H / 6), ir)


def thermo():
    """A thermometer as tall as the board: a dark slot for the column, brass marks, a flame at the top and a snowflake at the foot."""
    W, H = 1.9, 6.4; g = metal('g', 'copper'); slab(W, H, .1, .35, surface('wood', '#2E190D', '#63391F'), .5, .06); pk.rim(W, H, .09, .5, g, .52)
    dk = mat('dk', '#140C0A', .3); slab(.44, 4.0, -.12, .1, dk, .2, .02).location = (0, 0, .15); rimat(.58, 4.14, .07, .3, g, .28, (0, -.14, .15))
    cyl('bw', .56, .3, (0, -.12, -2.2), g, bevel=.06); cyl('bi', .46, .1, (0, -.26, -2.2), dk, bevel=.02)
    for k in range(17):
        z = -1.6 + k * .225; w = .3 if k % 4 == 0 else .17
        for s in (-1, 1): box((w, .06, .045), (s * (.4 + w / 2), -.12, z), g, .01)
    fl = [(0, .5), (.1, .3), (.26, .1), (.3, -.12), (.2, -.32), (0, -.4), (-.2, -.32), (-.3, -.1), (-.24, .08), (-.14, 0), (-.12, .24)]
    prism('f', [(x * 1.05, z * .85 + 2.72) for x, z in fl][::-1], -.24, -.02, glow('f', '#FF7A1E', .5)); prism('f2', [(x * .5, z * .42 + 2.62) for x, z in fl][::-1], -.3, -.1, glow('f2', '#FFD23E', .8))
    ic = glow('ic', '#BFE6FF', .5)
    for k in range(3): a_ = D(60 * k + 30); beam(.21 * math.cos(a_) - .56, .21 * math.sin(a_) - 2.74, -.21 * math.cos(a_) - .56, -.21 * math.sin(a_) - 2.74, .055, ic, -.14, .1)


def column():
    """The red column inside it, bulb and all; the page slides it up and down."""
    m = glow('m', '#E8281C', .25, .12); m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = .8
    o = cyl('c', .15, 4.2, (0, 0, 0), m, rot=(0, 0, 0), bevel=.1)


def answer(t, dk, lt):
    """An answer's sign: an enamel plate in an iron rim, the word raised on it."""
    ir = metal('ir', 'iron'); slab(5.3, 1.9, .05, .3, surface('stone', dk, lt), .3); pk.rim(5.4, 2.0, .11, .46, ir, .34); pk.corners(5.4, 2.0, .3, 'stud', ir, .08)
    w = word('w', t, {2: 1.35, 3: 1.3}.get(len(t), .98), (0, -.2, -.02), mat('w', '#FFF6E4', .4), extrude=.07)


def marquee():
    """The theater's sign: red enamel in a gold frame with a ring of lit bulbs."""
    W, H = 9.6, 1.9; g = metal('g', 'gold'); slab(W - .3, H - .3, .1, .3, surface('stone', '#5A0E12', '#8E1C20'), .25); pk.rim(W, H, .34, .4, g, .4); b = glow('b', '#FFE9A8', .7, .2)
    nx, nz = 34, 5
    for k in range(nx):
        for s in (-1, 1): ball('b', .085, ((k - (nx - 1) / 2) * (W - .5) / (nx - 1), -.24, s * (H / 2 - .17)), b)
    for k in range(1, nz):
        for s in (-1, 1): ball('b', .085, (s * (W / 2 - .17), -.24, (k - nz / 2) * (H - .34) / nz), b)


def trap(opened):
    """One player's piece of stage: boards with a trapdoor in them, and a front edge for the name. Open, there is only a hole."""
    W = 2.3; wd = surface('wood', '#4A2610', '#8E5228'); g = metal('g', 'brass'); z0, z1 = 0, .62; X = lambda u, v: (u - .5) * W * (1 - .16 * v); Z = lambda v: z0 + (z1 - z0) * v
    q = lambda n, u0, v0, u1, v1, y0, y1, m: prism(n, [(X(u0, v0), Z(v0)), (X(u1, v0), Z(v0)), (X(u1, v1), Z(v1)), (X(u0, v1), Z(v1))], y0, y1, m)
    q('top', 0, 0, 1, 1, 0, .2, wd)
    if opened:
        q('rm', .13, .12, .87, .9, -.03, .1, g); q('hole', .17, .19, .83, .85, -.05, .1, mat('h', '#050304', .9)); q('in', .17, .7, .83, .85, -.07, .1, mat('h2', '#2A120A', .9))
    else:
        q('rm', .13, .12, .87, .9, -.03, .1, g)
        for k in range(4): q('d', .16 + k * .17 + .004, .18, .16 + (k + 1) * .17 - .004, .85, -.07, .1, surface('wood', '#6A1A14', '#A8352A'))
        bpy.ops.mesh.primitive_torus_add(major_radius=.09, minor_radius=.022, rotation=(D(90), 0, 0), location=(0, -.12, .2)); o = bpy.context.object; o.scale = (1.3, .6, 1); o.data.materials.append(g)
    box((W, .3, .5), (0, -.1, -.26), surface('wood', '#2E150A', '#5E3218'), .04); box((W + .04, .36, .07), (0, -.12, -.02), g, .02); box((W + .04, .36, .06), (0, -.12, -.5), g, .02)


def balcony():
    """The Hecklers' balcony: a red velvet front with gold swags and a padded rail."""
    W = 11.4; g = metal('g', 'gold'); v = surface('velvet', '#5A0A12', '#A01A26'); box((W, .3, .92), (0, .1, -.1), v, .05); o = cyl('rail', .13, W + .1, (0, -.1, .4), surface('velvet', '#7A0F1A', '#BE2632'), rot=(0, D(90), 0), bevel=.05); box((W + .1, .4, .1), (0, 0, -.56), g, .03); box((W, .1, .05), (0, -.1, .24), g, .01)
    n = 12
    for k in range(n):
        x = (k - (n - 1) / 2) * W / n
        for j in range(9): t = j / 8 * 2 - 1; ball('s', .042, (x + t * W / n * .46, -.12, .12 - .3 * (1 - t * t)), g)
    for k in range(n + 1): ball('t', .085, ((k - n / 2) * (W - .2) / n, -.14, .12), g)


ART = {'house-lit': ('werewolf', 300, 440, lambda: house(True)), 'house-out': ('werewolf', 300, 440, lambda: house(False)), 'hand': ('quick', 300, 900, lambda: hand('#3E5E50', '#B57A3E', .34)),
       'hand-top': ('quick', 300, 900, lambda: hand('#D08A1E', '#FFCF5A', .24)), 'pad': ('sketch', 1100, 640, pad), 'clip': ('sketch', 190, 230, clip),
       'set': ('charades', 1240, 540, set_), 'curtain': ('charades', 620, 510, curtain), 'arch': ('charades', 1400, 640, arch),
       'frame': ('pindrop', 852, 572, lambda: pk.frame('brass', 'wood', '#2A1409', '#6E3D1E', 'screw')), 'dart': ('pindrop', 260, 380, dart), **{'pin-%d' % i: ('pindrop', 150, 220, lambda c=c: pin(c)) for i, c in enumerate(PINS)},
       'lens': ('kids', 480, 480, lens), 'podium': ('kids', 800, 260, podium), 'floor': ('kids', 1400, 360, lambda: dance(False)), 'floor-ice': ('kids', 1400, 460, lambda: dance(True)), 'ice': ('kids', 300, 320, iceblock),
       'monitor': ('control', 330, 250, lambda: tv(3.1, 2.3)), 'screen': ('control', 860, 440, lambda: tv(8.4, 4.2)), 'desk': ('control', 1410, 260, desk), 'onair': ('control', 450, 150, lambda: sign(True)), 'onair-off': ('control', 450, 150, lambda: sign(False)),
       'lamp': ('control', 110, 110, lambda: lamp(True)), 'lamp-off': ('control', 110, 110, lambda: lamp(False)), 'case': ('meld', 1400, 660, case), 'cursor': ('meld', 100, 210, cursor), 'marble': ('meld', 130, 130, marble),
       'board': ('wordhunt', 1160, 660, planks), 'thermo': ('wordhunt', 210, 660, thermo), 'column': ('wordhunt', 50, 440, column),
       **{'sign-' + k: ('wordhunt', 560, 220, lambda a_=a_: answer(*a_)) for k, a_ in {'yes': ('YES', '#0E5A34', '#1F9058'), 'no': ('NO', '#7A1414', '#C2302A'), 'warmer': ('WARMER', '#A8440A', '#EE7F1C'), 'colder': ('COLDER', '#14508E', '#2F8AD0')}.items()},
       'marquee': ('knockout', 980, 210, marquee), 'trap': ('knockout', 250, 130, lambda: trap(False)), 'trap-open': ('knockout', 250, 130, lambda: trap(True)), 'balcony': ('knockout', 1160, 130, balcony),
       **{'bucket-' + k: ('kids', 320, 320, lambda c=c: pail(c)) for k, c in PAINTS.items()}}


def run(art):
    """Render some or all of a table of pieces (tools/clips/restkit.py has the later ones)."""
    ap = argparse.ArgumentParser(); ap.add_argument('--root', default='art'); ap.add_argument('--samples', type=int, default=32); ap.add_argument('--only', default=''); a = ap.parse_args(); pk.a.samples = a.samples
    for k in a.only.split(',') if a.only else art:
        kit._fonts.clear()   # each piece starts from an empty scene, fonts included
        d, w, h, f = art[k]; os.makedirs(os.path.join(a.root, d), exist_ok=True); pk.shoot(os.path.join(a.root, d, k + '.webp'), w, h, f); print('done', k, flush=True)


if __name__ == '__main__':
    run(ART)
