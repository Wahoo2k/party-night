# More pieces for the games' own boards (23 Dec, Tom: "every game that lacks a tv look"), one still picture each, drawn on
# admin-linked TVs by css/plates.css. The shapes and materials come from threekit.py and platekit.py.
#   art/medals/medal-1..3.webp, steps.webp, jumbo.webp   the three medals, the steps they are given on, the stadium's hanging board (Medal Rush)
#   art/bridge/plan.webp, hat.webp, wrench.webp, bolt.webp   a plan pinned to a drafting table, a hard hat, the wrench and a loose bolt (Bridge Out)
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


ART = {'medal-1': ('medals', 260, 420, lambda: medal('gold', '1', ('#B3261E', '#F4EFE2', '#1F4FA8'))), 'medal-2': ('medals', 260, 420, lambda: medal('chrome', '2', ('#1F4FA8', '#F4EFE2', '#1F4FA8'))), 'medal-3': ('medals', 260, 420, lambda: medal('copper', '3', ('#B3261E', '#F4EFE2', '#B3261E'))),
       'steps': ('medals', 960, 300, steps), 'jumbo': ('medals', 1080, 360, jumbo),
       'plan': ('bridge', 1430, 730, plan), 'hat': ('bridge', 280, 220, hat), 'wrench': ('bridge', 640, 560, wrench), 'bolt': ('bridge', 260, 300, bolt)}
if __name__ == '__main__':
    run(ART)
