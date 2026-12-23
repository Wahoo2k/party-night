# More pieces for the games' own boards (23 Dec, Tom: "every game that lacks a tv look"), one still picture each, drawn on
# admin-linked TVs by css/plates.css. The shapes and materials come from threekit.py and platekit.py.
#   art/medals/medal-1..3.webp, steps.webp, jumbo.webp   the three medals, the steps they are given on, the stadium's hanging board (Medal Rush)
#   art/bridge/plan.webp, hat.webp, wrench.webp, bolt.webp   a plan pinned to a drafting table, a hard hat, the wrench and a loose bolt (Bridge Out)
#   art/clock/watch.webp            a brass stopwatch, its dial empty for the time (Inner Clock)
#   art/copycat/temple.webp, pad.webp the temple wall and the bronze rim of a stone button (Pattern Parrot)
#   art/cookiejar/jar.webp, cookie.webp, cozy.webp, shelf.webp   the glass jar, a cookie, the tea towel over the jar, the kitchen shelf (The Cookie Jar)
#   art/memory/tray.webp, tile.webp, back.webp   a wooden game tray with a felt floor, an ivory tile and its back (Match Mates)
#   art/straight/hallwall.webp, tablet.webp, bust.webp   a marble wall, a number's tablet, a stone face with no expression (Stone Face)
#   art/crew/pegs.webp, note.webp  a steel pegboard and a paper note held by a pin (Hint Squad)
#   art/estimate/green.webp, lane.webp, ball.webp   the bowling green, one lane per guess, the ball (Closest Wins)
# Run:  python3 tools/clips/restkit.py [--only medal-1,hat] [--samples 32] [--root art]      (needs bpy, ~10 s each)
import math, os, random, sys
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from threekit import D, ball, beam, box, cloth, cyl, glow, link, mat, metal, pk, prism, rbox, rimat, run, slab, spin, srgb, surface, word  # noqa: E402


def lay(pts, y0, y1, m): return prism('p', pts, y0, y1, m)
def ring(r, t, m, loc=(0, 0, 0), rot=(90, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=t, major_segments=72, minor_segments=16, rotation=tuple(map(D, rot)), location=loc); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def star(r, n=5, k=.42, turn=0): return [((r if i % 2 == 0 else r * k) * math.sin(math.pi * i / n + turn), (r if i % 2 == 0 else r * k) * math.cos(math.pi * i / n + turn)) for i in range(2 * n)][::-1]


# ---- Medal Rush ----
def medal(kind, n, rib):
    """A struck medal on its ribbon: a raised rim, a wreath and the place in the middle."""
    m = metal('m', kind); cyl('d', .98, .16, (0, 0, -.6), m, bevel=.05); ring(.92, .075, m, (0, -.09, -.6)); ring(.6, .03, m, (0, -.09, -.6))
    for k in range(18):
        if k:
            t = D(k * 20); o = ball('lf', .085, (.76 * math.sin(t), -.1, -.6 + .76 * math.cos(t)), m); o.scale = (.6, .5, 1.25); o.rotation_euler = (0, t + D(60 if k < 9 else -60), 0)
    word('n', n, .8, (0, -.1, -.6), mat('nm', {'gold': '#5A3500', 'chrome': '#2A3040', 'copper': '#3E1606'}[kind], .4), extrude=.07); ring(.17, .04, m, (0, 0, .5))
    for s in (-1, 1):
        for j, c in enumerate(rib):
            w = .19; x0 = (j - 1) * w; box((w + .005, .05, 1.5), (0, 0, 0), mat('r%d' % j, c, .8), .004, s * D(17)).location = (s * .3 + x0 * math.cos(D(17)), .04 + .02 * (s > 0), 1.08 - s * x0 * math.sin(D(17)))


def steps():
    """The medal steps: gold in the middle, silver left, bronze right."""
    for x, h, k, n in ((-3.05, 1.7, 'chrome', '2'), (0, 2.3, 'gold', '1'), (3.05, 1.3, 'copper', '3')):
        m = metal(k, k); f = surface('leather', '#1B2758', '#2C3E86'); z0 = -1.2
        box((2.95, 1.6, h), (x, 0, z0 + h / 2), f, .05); box((3.05, 1.74, .15), (x, -.02, z0 + h), m, .05); box((3.03, 1.7, .1), (x, -.02, z0 + .04), m, .04)


def jumbo():
    """The stadium's hanging board: a dark lamp screen in a steel case with floodlights along the top and two steel cables."""
    W, H = 10.4, 2.5; st = metal('st', 'steel'); c = mat('c', '#161B2A', .5); slab(W, H, .12, .5, c, .18, .06); rimat(W - .3, H - .3, .08, .5, metal('g', 'gold'), .14, (0, -.05, 0)); slab(W - .44, H - .44, -.1, .1, mat('s', '#070A14', .6), .1, .02)
    d = mat('dot', '#10172A', .8)
    for s in (-1, 1): box((.09, .09, .5), (s * 3.9, .1, H / 2 + .22), st, .02)
    for k in range(9):
        x = (k - 4) * 1.12; box((.86, .3, .2), (x, -.1, H / 2 + .16), st, .04); box((.74, .06, .11), (x, -.27, H / 2 + .16), glow('l', '#FFF4CF', 1.4), .02)


# ---- Bridge Out ----
def plan():
    """A drafting table: a blue plan taped to a wooden board, a steel rule along the foot, a pencil and a set square."""
    W, H = 14, 7; wd = surface('wood', '#4A2A14', '#8A5A30'); slab(W, H, .2, .4, wd, .2, .06); pk.rim(W, H, .14, .5, metal('br', 'brass'), .24)
    pw, ph = 12.9, 5.9; pz = .22; b = mat('bp', '#143F7E', .85); slab(pw, ph, -.02, .05, b, .04, .01).location = (0, 0, pz)
    ln, lt = mat('ln', '#2C5C9E', .9), mat('lt', '#8FB8E8', .9)
    for k in range(1, 26): box((.014 if k % 5 else .03, .01, ph - .3), (-pw / 2 + k * pw / 26, -.052, pz), ln, 0)
    for k in range(1, 12): box((pw - .3, .01, .014 if k % 4 else .03), (0, -.052, pz - ph / 2 + k * ph / 12), ln, 0)
    for s in (-1, 1): box((pw - .3, .012, .03), (0, -.056, pz + s * (ph / 2 - .15)), lt, 0); box((.03, .012, ph - .3), (s * (pw / 2 - .15), -.056, pz), lt, 0)
    tp = mat('tp', '#E9D9A8', .7)
    for sx in (-1, 1):
        for sz in (-1, 1): box((.85, .02, .3), (sx * (pw / 2 - .08), -.07, pz + sz * (ph / 2 - .08)), tp, .004, D(45 * sx * sz))
    st = metal('st', 'steel'); box((8.2, .08, .34), (-1.5, -.12, -H / 2 + .36), st, .02); dk = mat('dk', '#20242C', .6)
    for k in range(81): box((.016, .02, .2 if k % 10 == 0 else .12 if k % 5 == 0 else .07), (-5.5 + k * .1, -.165, -H / 2 + .52 - (.1 if k % 10 == 0 else .06 if k % 5 == 0 else .035)), dk, 0)
    y = mat('y', '#F2B21E', .4); e = -H / 2 + .36; o = cyl('pc', .1, 2.3, (4.6, -.2, e), y, rot=(0, D(90), 0), bevel=.01); cyl('fe', .105, .2, (5.85, -.2, e), metal('f', 'brass'), rot=(0, D(90), 0), bevel=.02); cyl('er', .1, .2, (6.05, -.2, e), mat('er', '#E0707E', .7), rot=(0, D(90), 0), bevel=.04)
    bpy.ops.mesh.primitive_cone_add(radius1=.1, radius2=.012, depth=.32, location=(3.29, -.2, e), rotation=(0, D(-90), 0)); bpy.context.object.data.materials.append(mat('tip', '#E8C48A', .7))


def hat():
    """A yellow hard hat, seen from the front."""
    m = mat('h', '#FFC21A', .28); m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = .6
    pr = [(1.0 * math.cos(D(t)), .92 * math.sin(D(t))) for t in range(0, 91, 6)]; o = spin(pr, m, 0); o.rotation_euler = (D(8), 0, 0); o.location = (0, 0, -.35)
    b = ball('b', 1, (0, -.25, -.36), m); b.scale = (1.22, 1.2, .1)
    for x, w, k in ((0, .17, 1.05), (.42, .09, .955), (-.42, .09, .955)):   # the ribs: thin copies of the dome, so nothing shows under the brim
        r = spin([(p * k, z * k) for p, z in pr], m, 0); r.rotation_euler = (D(8), 0, 0); r.location = (x, 0, -.35); r.scale = (w, 1, 1)
    cyl('l', .2, .16, (0, -1.02, .12), metal('s', 'steel'), bevel=.04); cyl('g', .15, .1, (0, -1.1, .12), glow('g', '#FFF7D8', 1.6), bevel=.03)


def wrench():
    """A big chrome wrench, jaws to the upper left."""
    m = metal('m', 'steel'); e = link('e', None); e.scale = (.86,) * 3; e.location = (.1, 0, -.1); e.rotation_euler = (0, D(-52), 0); dk = metal('dk', 'chrome')
    jaw = [(1.0 * math.cos(D(t)), 3.0 + 1.0 * math.sin(D(t))) for t in range(-238, 59, 11)]; q = [prism('j', (jaw + [(.36, 3.25), (.36, 2.85), (0, 2.62), (-.36, 2.85), (-.36, 3.25)])[::-1], -.2, .2, m), box((.62, .28, 4.6), (0, 0, .1), m, .1), box((.34, .06, 3.4), (0, -.15, .1), dk, .02)]
    q += [ring(.62, .2, m, (0, 0, -2.6))]
    for o in q: o.parent = e


def bolt():
    """One rusty hex bolt, half out of its nut."""
    m, d = metal('m', 'copper'), metal('d', 'steel'); hx = lambda r: [(r * math.cos(D(60 * k + 30)), r * math.sin(D(60 * k + 30))) for k in range(6)]; e = link('e', None)
    q = [cyl('s', .34, 1.7, (0, 0, -.1), d, rot=(0, 0, 0), bevel=.03)] + [ring(.35, .045, d, (0, 0, -.9 + k * .13), (0, 0, 0)) for k in range(12)]
    for r, z, h in ((.72, .86, .5), (.7, -.35, .4)):
        o = prism('hx', hx(r)[::-1], -h / 2, h / 2, m); o.rotation_euler = (D(90), 0, 0); o.location = (0, 0, z); q.append(o)
    for o in q: o.parent = e
    e.rotation_euler = (D(28), D(24), 0)


def spots(w, h, inset, r, m, y=-.3):
    for sx in (-1, 1):
        for sz in (-1, 1): o = ball('st', r, (sx * (w / 2 - inset), y, sz * (h / 2 - inset)), m); o.scale = (1, .7, 1)


def panel(w, h, face, rim, t=.16, rad=.24, kind='stud'):
    """A solid board: a slab of a material in a metal rim, a thinner line inside it, a stud in each corner."""
    m = metal('rm', rim); slab(w - .1, h - .1, .1, .5, face, rad, .05); pk.rim(w, h, t, .62, m, rad + .04); rimat(w - .62, h - .62, .035, .5, m, .12, (0, .06, 0))
    if kind: spots(w, h, .44, .1, m, -.16)
    return m


# ---- Inner Clock ----
def watch():
    g = metal('g', 'gold'); st = metal('st', 'steel'); f = mat('f', '#120C2A', .35); z = -.45
    cyl('case', 3.1, .5, (0, 0, z), g, bevel=.12); ring(3.0, .17, g, (0, -.28, z)); ring(2.74, .06, st, (0, -.3, z)); cyl('dial', 2.72, .1, (0, -.28, z), f, bevel=.02)
    iv = mat('iv', '#F6E8C6', .5)
    for k in range(60):
        t = D(6 * k); big = k % 5 == 0; L = .3 if big else .14; r = 2.58 - L / 2; o = box((.075 if big else .035, .04, L), (r * math.sin(t), -.35, z + r * math.cos(t)), g if big else iv, .01, t)
    for k in range(12):
        t = D(30 * k); word('n', str((k * 5) or 60), .3, (2.02 * math.sin(t), -.35, z + 2.02 * math.cos(t)), iv, extrude=.015)
    cyl('neck', .3, .5, (0, 0, z + 3.3), g, rot=(0, 0, 0), bevel=.05); cyl('crown', .5, .42, (0, 0, z + 3.68), g, rot=(0, 0, 0), bevel=.1)
    for k in range(13): t = D(-84 + 14 * k); box((.05, .05, .36), (.5 * math.sin(t), -.5 * math.cos(t), z + 3.68), st, .01)
    for s in (-1, 1):
        t = D(36 * s); o = cyl('p', .2, .5, (3.32 * math.sin(t), 0, z + 3.32 * math.cos(t)), g, rot=(0, t, 0), bevel=.04); o = cyl('p2', .3, .22, (3.6 * math.sin(t), 0, z + 3.6 * math.cos(t)), mat('red', '#B3261E', .35), rot=(0, t, 0), bevel=.06)
    ring(.62, .09, g, (0, 0, z + 4.4))


# ---- Pattern Parrot ----
def temple():
    W, H = 10.4, 7.2; s1 = surface('stone', '#2B3A2C', '#5B6E52'); rnd = random.Random(5); mo = surface('stone', '#2E5A22', '#5F9A3A'); br = metal('b', 'bronze')
    slab(W, H, .15, .5, surface('stone', '#1E2A20', '#3E4E3A'), .12, .04)
    n = 11   # a border of cut blocks, moss on some
    for k in range(n):
        for z in (-1, 1): box((W / n - .05, .34, .62), ((k - (n - 1) / 2) * W / n, -.08 - rnd.uniform(0, .05), z * (H / 2 - .31)), s1, .05)
    for k in range(7):
        for x in (-1, 1): box((.62, .34, (H - 1.24) / 7 - .05), (x * (W / 2 - .31), -.08 - rnd.uniform(0, .05), (k - 3) * (H - 1.24) / 7), s1, .05)
    for sx in (-1, 1):
        for sz in (-1, 1): box((.9, .4, .9), (sx * (W / 2 - .42), -.14, sz * (H / 2 - .42)), s1, .06); ring(.26, .06, br, (sx * (W / 2 - .42), -.36, sz * (H / 2 - .42))); ball('e', .13, (sx * (W / 2 - .42), -.36, sz * (H / 2 - .42)), br)
    for k in range(70):   # moss creeping in from the corners
        c = rnd.choice(((-1, 1), (1, 1), (1, -1), (-1, 1))); u = rnd.random() ** 2 * 3.4; e = rnd.random() < .5; x, z = c[0] * (W / 2 - (u if e else rnd.uniform(.02, .5))), c[1] * (H / 2 - (rnd.uniform(.02, .5) if e else u))
        o = ball('mo', rnd.uniform(.08, .2), (x, -.3, z), mo); o.scale = (1.4, .5, .8)


def pad():
    """The raised rim round a button; the page fills the middle with its colour."""
    w, h = 2.6, 2.6; st = surface('stone', '#4B5A44', '#8A9A74'); o = slab(w, h, 0, .5, st, .5, 0); c = slab(w - .5, h - .5, 0, 2, st, .34, 0); c.hide_render = True
    b = o.modifiers.new('cut', 'BOOLEAN'); b.operation, b.object, b.solver = 'DIFFERENCE', c, 'EXACT'; e = o.modifiers.new('e', 'BEVEL'); e.width, e.segments, e.limit_method, e.angle_limit = .06, 4, 'ANGLE', D(50); pk.rim(w - .42, h - .42, .07, .56, metal('b', 'bronze'), .38)


# ---- The Cookie Jar ----
def glass(tint='#E4F1FF'):
    """Clear to look through, bright at its edges."""
    g = bpy.data.materials.new('glass'); g.use_nodes = True; nt = g.node_tree; N = nt.nodes.new; L = nt.links.new; tr, gl, mx, lw, mr = N('ShaderNodeBsdfTransparent'), N('ShaderNodeBsdfGlossy'), N('ShaderNodeMixShader'), N('ShaderNodeLayerWeight'), N('ShaderNodeMapRange')
    gl.inputs['Roughness'].default_value = .05; gl.inputs['Color'].default_value = srgb(tint); lw.inputs['Blend'].default_value = .32; mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = .1, .95
    L(lw.outputs['Facing'], mr.inputs['Value']); L(mr.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(gl.outputs[0], mx.inputs[2]); L(mx.outputs[0], nt.nodes['Material Output'].inputs['Surface']); return g


def jar():
    """The same outline as the drawn jar (320 x 420), so the drawn pile of cookies sits right behind this glass."""
    b, R = -1.95, 1.38; g = glass(); o = spin([(0, b), (R - .3, b), (R - .08, b + .08), (R, b + .32), (R, b + 2.5), (R - .1, b + 2.85), (R - .4, b + 3.15), (.95, b + 3.24)], g, 0); o.rotation_euler = (0, 0, 0)
    c = metal('c', 'copper'); [ring(r, t, c, (0, 0, z), (0, 0, 0)) for r, t, z in ((R - .18, .07, b + .03), (.98, .07, b + 3.22))]
    r = surface('stone', '#8E1A14', '#D2382C'); cyl('l1', 1.0, .34, (0, 0, b + 3.44), r, rot=(0, 0, 0), bevel=.07); cyl('l2', .8, .2, (0, 0, b + 3.68), r, rot=(0, 0, 0), bevel=.07); ball('k', .2, (0, 0, b + 3.88), c)


def cookie():
    d = surface('stone', '#A8662A', '#E2A45A'); o = ball('c', 1, (0, 0, 0), d); o.scale = (1.02, .34, 1.0); rnd = random.Random(9); ch = mat('ch', '#3A1C0C', .35)
    for x, z, r in ((-.4, .34, .17), (.34, .48, .15), (.1, -.06, .18), (-.5, -.32, .15), (.42, -.38, .18), (-.04, -.66, .13), (.68, .08, .12), (-.12, .74, .11), (-.78, .06, .1)): o = ball('ch', r, (x, -.33 * math.sqrt(max(.05, 1 - x * x - z * z)), z), ch); o.scale = (1.1, .6, .9)


def cozy():
    """A checked tea towel dropped over the jar: soft folds that open toward the hem."""
    n, m = 192, 40; vs, fs = [], []; b, T = -1.95, 2.02
    for j in range(m + 1):
        v = j / m; z = T - (T - b) * v ** 1.15; r0 = 1.42 * min(1, (v / .16) ** .5) if v < .16 else 1.42 + .1 * (v - .16)
        for i in range(n):
            t = 2 * math.pi * i / n; k = max(0, v - .1) * .16; r = r0 + k * math.sin(9 * t + .6 * math.sin(3 * t)) + k * .35 * math.sin(17 * t + 1); vs.append((r * math.sin(t), -r * math.cos(t), z + (.06 * math.sin(4 * t) * v)))
    for j in range(m):
        for i in range(n): a_ = j * n + i; fs.append((a_, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    me = bpy.data.meshes.new('cz'); me.from_pydata(vs, [], fs); [setattr(f, 'use_smooth', True) for f in me.polygons]; o = link('cz', me)
    cs = [mat('q%d' % k, c, .85) for k, c in enumerate(('#F6EAD2', '#E08A78', '#C23A2C'))]; [me.materials.append(c) for c in cs]
    for j in range(m):
        for i in range(n): me.polygons[j * n + i].material_index = (i // 6 % 2) + (j // 3 % 2)


def shelf():
    """The kitchen: a board of blue tiles in a copper frame."""
    W, H = 14, 7; c = metal('c', 'copper'); rnd = random.Random(2); slab(W - .1, H - .1, .2, .4, mat('gr', '#0A2030', .8), .2, .04); n, m = 14, 7
    ts = [mat('t%d' % k, q, .32) for k, q in enumerate(('#123A52', '#154560', '#0F3349', '#184D6B'))]
    for i in range(n):
        for j in range(m): box((W / n - .07, .2, H / m - .07), ((i - (n - 1) / 2) * W / n, .02 + rnd.uniform(0, .02), (j - (m - 1) / 2) * H / m), ts[rnd.randrange(4)], .04)
    pk.rim(W, H, .17, .7, c, .24)


# ---- Match Mates ----
def tray():
    W, H = 14, 7; wd = surface('wood', '#4E2A12', '#94592A'); fl = surface('velvet', '#15503B', '#1B5E46'); slab(W - .5, H - .5, .2, .2, fl, .3, .02); o = slab(W, H, 0, .6, wd, .36, 0); c = slab(W - .9, H - .9, 0, 3, wd, .24, 0); c.hide_render = True
    b = o.modifiers.new('cut', 'BOOLEAN'); b.operation, b.object, b.solver = 'DIFFERENCE', c, 'EXACT'; e = o.modifiers.new('e', 'BEVEL'); e.width, e.segments, e.limit_method, e.angle_limit = .09, 4, 'ANGLE', D(50)
    g = metal('g', 'brass'); rimat(W - .88, H - .88, .05, .5, g, .25, (0, -.06, 0))
    for sx in (-1, 1):
        for sz in (-1, 1): prism('co', [(sx * (W / 2 + .01), sz * (H / 2 + .01)), (sx * (W / 2 - 1.0), sz * (H / 2 + .01)), (sx * (W / 2 + .01), sz * (H / 2 - 1.0))][::sx * sz], -.36, -.3, mat('co', '#D9A441', .42))


def tile(back):
    w = 2.6; slab(w, w, 0, .5, mat('i', '#F4E8CC', .22), .34, .09)
    if back:
        slab(w - .3, w - .3, -.16, .24, surface('leather', '#5A2A0E', '#B0702A'), .26, .04); g = metal('g', 'gold'); rimat(w - .52, w - .52, .05, .1, g, .2, (0, -.29, 0)); prism('s', star(.62), -.36, -.24, g)


# ---- Stone Face ----
def dull(m):
    """The same stone without the polish: a big flat board would mirror the lamps."""
    p = m.node_tree.nodes['Principled BSDF'].inputs; p['Coat Weight'].default_value, p['Roughness'].default_value = 0, .6; return m
def hallwall():
    W, H = 14, 7; panel(W, H, dull(surface('marble', '#0E1434', '#26347A')), 'gold')
def tablet():
    w, h = 2.6, 2.6; m = metal('g', 'gold'); slab(w - .1, h - .1, .05, .4, surface('marble', '#D9D2C2', '#F4EEE0'), .16, .06); pk.rim(w, h, .1, .5, m, .2)


def bust():
    """A carved face that gives nothing away: a flat brow, half-closed eyes, a straight mouth, on a short column."""
    s = surface('stone', '#8F8A80', '#CFC8BA'); d = mat('d', '#3A3732', .9); q = []
    o = ball('h', 1, (0, 0, .7), s); o.scale = (1.18, 1.0, 1.5); q.append(o); o = ball('j', .86, (0, -.12, -.22), s); o.scale = (1.08, .95, .82); q.append(o)
    q.append(box((1.66, .4, .24), (0, -.92, 1.14), s, .1)); q.append(box((.34, .52, .86), (0, -1.02, .66), s, .13)); q.append(box((.46, .56, .24), (0, -1.02, .3), s, .1))
    for k in (-1, 1):
        o = ball('ey', .24, (k * .46, -.84, .84), s); o.scale = (1.25, .7, .75); q.append(o); q.append(box((.52, .1, .06), (k * .46, -1.02, .79), d, .02)); o = ball('ea', .3, (k * 1.16, 0, .7), s); o.scale = (.45, .7, 1.1); q.append(o)
    q.append(box((.82, .2, .07), (0, -.98, -.12), d, .02)); q.append(box((.74, .3, .14), (0, -.9, -.01), s, .06)); q.append(box((.66, .3, .16), (0, -.9, -.25), s, .07))
    q += [cyl('n', .62, .9, (0, 0, -1.0), s, rot=(0, 0, 0), bevel=.05), cyl('c1', 1.2, .3, (0, 0, -1.5), s, rot=(0, 0, 0), bevel=.08), cyl('c2', 1.0, .9, (0, 0, -2.05), surface('marble', '#0E1434', '#26347A'), rot=(0, 0, 0), bevel=.03), ring(1.0, .05, metal('g', 'gold'), (0, 0, -1.68), (0, 0, 0)), cyl('c3', 1.26, .3, (0, 0, -2.6), s, rot=(0, 0, 0), bevel=.08)]
    for k in range(9): t = D(-80 + 20 * k); o = ball('cu', .3, (1.0 * math.sin(t), -.32, .86 + 1.36 * math.cos(t)), s); q.append(o)


# ---- Hint Squad ----
def pegs():
    W, H = 14, 7; st = metal('st', 'steel'); m = panel(W, H, surface('metal', '#26304A', '#46557C'), 'steel'); dk = mat('dk', '#0B1020', .9)
    for i in range(31):
        for j in range(15): cyl('h', .055, .06, ((i - 15) * .43, -.17, (j - 7) * .43), dk, bevel=.005)
def note():
    """A sheet of paper on a pin; stretched to fit its word."""
    w, h = 3.4, 2.0; p = mat('p', '#FFF6DC', .85); slab(w, h, 0, .05, p, .05, .01); g = metal('g', 'gold'); cyl('p', .16, .12, (0, -.14, h / 2 - .26), mat('r', '#C2281C', .25), bevel=.04); ball('b', .11, (0, -.26, h / 2 - .24), mat('r2', '#E0483C', .2))


# ---- Closest Wins ----
def green():
    W, H = 14, 7; panel(W, H, surface('velvet', '#165426', '#1B632F'), 'brass')
def lane():
    """One lane of the green between two brass rails, closed at the far end by a wooden board for the number."""
    w, h = 1.9, 4.4; g = metal('g', 'brass'); slab(w, h, .1, .2, surface('velvet', '#155226', '#2B9048'), .12, .02); wd = surface('wood', '#3A1D0B', '#7E4A20')
    for s in (-1, 1): o = cyl('r', .08, h, (s * (w / 2 - .04), -.12, 0), g, rot=(0, 0, 0), bevel=.02); [ball('b', .13, (s * (w / 2 - .04), -.12, z * (h / 2)), g) for z in (-1, 1)]
    box((w - .1, .4, .2), (0, -.1, h / 2 - .1), wd, .05); box((w - .1, .4, .2), (0, -.1, -h / 2 + .1), wd, .05)
def bowl():
    m = mat('m', '#B3261E', .12); m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = .8; ball('b', 1, (0, 0, 0), m); r = ring(1.0, .035, metal('g', 'gold'), (0, 0, 0), (70, 24, 0))


ART = {'medal-1': ('medals', 260, 420, lambda: medal('gold', '1', ('#B3261E', '#F4EFE2', '#1F4FA8'))), 'medal-2': ('medals', 260, 420, lambda: medal('chrome', '2', ('#1F4FA8', '#F4EFE2', '#1F4FA8'))), 'medal-3': ('medals', 260, 420, lambda: medal('copper', '3', ('#B3261E', '#F4EFE2', '#B3261E'))),
       'steps': ('medals', 960, 300, steps), 'jumbo': ('medals', 1080, 360, jumbo),
       'plan': ('bridge', 1430, 730, plan), 'hat': ('bridge', 280, 220, hat), 'wrench': ('bridge', 640, 560, wrench), 'bolt': ('bridge', 260, 300, bolt),
       'watch': ('clock', 800, 960, watch), 'temple': ('copycat', 1080, 760, temple), 'pad': ('copycat', 280, 280, pad),
       'jar': ('cookiejar', 320, 420, jar), 'cookie': ('cookiejar', 220, 220, cookie), 'cozy': ('cookiejar', 360, 430, cozy), 'shelf': ('cookiejar', 1430, 730, shelf),
       'tray': ('memory', 1430, 730, tray), 'tile': ('memory', 280, 280, lambda: tile(False)), 'back': ('memory', 280, 280, lambda: tile(True)),
       'hallwall': ('straight', 1430, 730, hallwall), 'tablet': ('straight', 280, 280, tablet), 'bust': ('straight', 320, 640, bust),
       'pegs': ('crew', 1430, 730, pegs), 'note': ('crew', 360, 230, note), 'green': ('estimate', 1430, 730, green), 'lane': ('estimate', 220, 470, lane), 'ball': ('estimate', 230, 230, bowl)}
if __name__ == '__main__':
    run(ART)
