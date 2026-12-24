# Seven short rendered clips for trying video on the TV (14 Dec, Tom: "can we try one of each of these to gauge
# performance"). Built in Blender from script, same family as the logo sting and the winner celebration. Each leaves
# room for live text that the page draws on top.
#
#   countdown   3, 2, 1, GO! slamming in (before a round)                 105 frames
#   timesup     a ringing alarm clock and TIME'S UP!                       84 frames
#   twist       a gift box shakes, the lid pops, rays open (twist name drawn live in the middle)   96 frames
#   showcard    a marquee frame with chasing bulbs drops in (round name drawn live inside)        105 frames
#   nightfall   the sun sets behind a little village, the moon rises, windows light up            120 frames
#   prize       the prize machine turns, shakes and drops a capsule that bursts (prize drawn live) 120 frames
#   screensaver the couch drifts and turns, in a seamless 8 s loop                                240 frames
#   roundintro  stripes sweep across, a plate lands with rays and confetti (round title drawn live) 78 frames
#   standings   a backdrop for the standings: slow rays at the top, confetti falls, sparkles rise  150 frames
#               (the rows are drawn live over the clear middle)
#   lounge      the menu and lobby background: soft lights drift in a seamless 10 s loop           300 frames
#   wipe        an opaque band of colours streaming sideways; the page slides it across to cover a
#               screen change (the slide and slant are CSS, see wipeClip in js/tv.js)             26 frames
#   right       on black: confetti cannons, sparkle bursts and a flash of rays, for a right answer  54 frames
#   wrong       on black: the screen's edges pulse red twice, for a wrong answer                   30 frames
#               (both play over the game with mix-blend-mode: screen, so black is see-through)
#   gametitle   a game's painted picture (--art art/<id>.jpg) on a gold-framed card that tumbles in,
#               lands with rays and confetti, then lifts away; the name is drawn live below      84 frames
#   arena       Bracket Battle's backdrop: spotlights sweep over a dark arena, crowd lights twinkle (8 s loop)  240 frames
#   versus      two panels slam together and VS lands between them (the answers drawn live on the panels) 54 frames
#   tiles       Tile Trail's backdrop: big soft letter tiles bob and turn slowly (8 s loop)       240 frames
#   newgrid     Tile Trail's new grid: sixteen letter bubbles drop into a 4x4 and bounce, then scatter    60 frames
#   noir        Nice Try's backdrop: the painted office (--bg, darkened) with rain on the window, the candle
#               flickering and smoke curling up (8 s loop)                                          240 frames
#   beam        on black, screen-blended over a reveal: two spotlights swing in and meet on the middle, a burst of
#               light and sparks, then dark again (--bg a black picture)                             48 frames
#   stamp       on white: a rubber stamp presses --text in --ink and lifts away (Nice Try's verdicts; the page
#               multiplies it over the cream label, so the white disappears; encode crops to the ink)   24 frames
#   bkchamp     a gold trophy rises in crossing spotlights with rays and bursts (champion drawn live) 105 frames
#
# Run:  blender -b -P tools/clips/scenes.py -- --clip countdown --out /tmp/clips/countdown --bg /tmp/celeb/bg1080.png
#       [--samples 16] [--still 40] [--blend scene.blend] [--cpu]
# --bg: the TV's backdrop picture (the .ceremony gradient, see tools/celeb/). Then tools/clips/encode.sh.
import argparse, math, os, random, sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *   # noqa: E402,F403

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ap = argparse.ArgumentParser()
ap.add_argument('--clip', required=True)
ap.add_argument('--out', required=True)
ap.add_argument('--bg', required=True)
ap.add_argument('--samples', type=int, default=16)
ap.add_argument('--still', type=int, default=None)
ap.add_argument('--blend', default=None)
ap.add_argument('--cpu', action='store_true')
ap.add_argument('--art', default=None)
ap.add_argument('--text', default='A LIE!')
ap.add_argument('--ink', default='#C0392B')
a = ap.parse_args(argv)
random.seed(5)
LEN = {'countdown': 105, 'timesup': 84, 'twist': 96, 'showcard': 105, 'nightfall': 120, 'prize': 120, 'screensaver': 240, 'roundintro': 78, 'standings': 150, 'lounge': 300, 'wipe': 26, 'right': 54, 'wrong': 30, 'gametitle': 84, 'arena': 240, 'versus': 54, 'bkchamp': 105, 'stamp': 24, 'tiles': 240, 'newgrid': 60, 'noir': 240, 'beam': 48, 'w_bluff': 150, 'w_werewolf': 150, 'w_pindrop': 150, 'w_grid': 150, 'w_potato': 150, 'w_bowl': 150, 'w_charades': 150, 'w_shade': 150, 'w_sound': 150, 'w_spin': 150, 'w_trivia': 150, 'w_bracket': 150, 'w_crowd': 150, 'w_dash': 150, 'w_ducks': 150, 'w_faker': 150, 'w_fib': 150, 'w_funny': 150, 'w_quick': 150, 'w_rebus': 150, 'w_sketch': 150, 'w_whosaid': 150}
sc = reset((0, LEN.get(a.clip, 90 if a.clip[:2] in ('t_', 'r_') else 150) - 1))
CHIPS = None


def chips():
    global CHIPS
    CHIPS = CHIPS or [mat('c%d' % i, h, 0.5) for i, h in enumerate((RED, GOLD, TEAL, CREAM))]
    return CHIPS


def slam(o, f, s=1.0):
    """In from huge and close, lands with a squash (the logo sting's word slam)."""
    z = o.location.z; x = o.location.x
    o.scale = (0.001,) * 3; o.keyframe_insert('scale', frame=f - 1)
    key(o, f, scale=(2.6 * s,) * 3, location=Vector((x, -5.0, z + 0.3)), rotation_euler=(math.radians(90), 0, math.radians(-8)))
    key(o, f + 7, scale=(0.93 * s,) * 3, location=Vector((x, 0, z)), rotation_euler=(math.radians(90), 0, math.radians(1.5)))
    key(o, f + 12, scale=(s,) * 3, location=Vector((x, 0, z)), rotation_euler=(math.radians(90), 0, 0))


def flash(name, loc, col, r, f, dur=12, strength=1.4):
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1, fill_type='TRIFAN', location=loc, rotation=(math.radians(90), 0, 0))
    o = bpy.context.object; o.name = name; o.data.materials.append(glow_mat(name, col, strength)); no_light(o)
    key(o, f - 1, scale=(0.001,) * 3); key(o, f + 2, scale=(r,) * 3); key(o, f + dur, scale=(0.001,) * 3)
    ease_all(o)
    return o


def rays(name, loc, R, col=GOLD, strength=0.14, n=18, width=0.16):
    verts, faces = [(0, 0, 0)], []
    for i in range(n):
        a0 = (i - width) * 2 * math.pi / n; a1 = (i + width) * 2 * math.pi / n
        verts += [(math.cos(a0), 0, math.sin(a0)), (math.cos(a1), 0, math.sin(a1))]
        faces.append((0, 1 + 2 * i, 2 + 2 * i))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    o = link(name, me); o.location = loc
    o.data.materials.append(glow_mat(name, col, strength, 'ray')); no_light(o)
    o.rotation_mode = 'XYZ'
    return o


# ---------------------------------------------------------------------------------------------------------------
def countdown():
    backdrop(a.bg); studio()
    n = 0
    for i, (txt, col, f) in enumerate([('3', RED, 0), ('2', GOLD, 30), ('1', TEAL, 60)]):
        w = word('n' + txt, txt, 3.4, at(960, 560), mat('m' + txt, col, 0.45), 0.3)
        slam(w, f + 1)
        key(w, f + 22, scale=(1, 1, 1))
        key(w, f + 26, scale=(1.12, 1.12, 1.12))
        key(w, f + 30, scale=(0.001,) * 3)
        ease_all(w)
        flash('fl' + txt, at(960, 540, 1.5), col, px_size(420, 1.5), f + 7)
        n = burst(n, 16, at(960, 540, 0.8), f + 7, chips(), (3, 6), (30, 45))   # from behind the number
    go = word('go', 'GO!', 2.6, at(960, 560), mat('mgo', CREAM, 0.45), 0.3)
    slam(go, 91)
    key(go, 104, scale=(1, 1, 1))
    ease_all(go)
    flash('flgo', at(960, 540, 1.5), GOLD, px_size(700, 1.5), 97, 14, 1.6)
    burst(n, 40, at(960, 540, 0.8), 96, chips(), (5, 9), (30, 40))


def timesup():
    backdrop(a.bg); look = studio(at(960, 430))
    clock = link('clock', None)
    C = at(960, 430)
    body = cyl('body', 1.15, 0.7, (0, 0, 0), mat('red', RED, 0.5, 0.2), parent=clock, bevel=0.15)
    cyl('rim', 1.02, 0.1, (0, -0.36, 0), mat('gold', GOLD, 0.35), parent=clock, bevel=0.04)
    cyl('face', 0.92, 0.1, (0, -0.4, 0), mat('cream', CREAM, 0.5), parent=clock, bevel=0.03)
    navy = mat('navy', '#232a5c', 0.5)
    for k in range(12):
        an = k * math.pi / 6
        rbox('tick%d' % k, (0.05, 0.03, 0.14 if k % 3 == 0 else 0.08), (math.sin(an) * 0.76, -0.47, math.cos(an) * 0.76), navy, 0.01, clock, sub=False).rotation_euler = (0, an, 0)
    hands = []
    for nm, ln, w in (('hh', 0.42, 0.09), ('mh', 0.66, 0.06)):
        piv = link(nm, None); piv.parent = clock; piv.location = (0, -0.5, 0)
        rbox(nm + 'b', (w, 0.03, ln), (0, 0, ln / 2 - 0.05), navy, 0.02, piv, sub=False)
        hands.append(piv)
    ball('pin', 0.07, (0, -0.52, 0), mat('pin', GOLD, 0.3), clock)
    for s in (-1, 1):
        b = ball('bell%d' % s, 0.46, (s * 0.72, 0, 1.0), mat('bell', GOLD, 0.3), clock)
        b.scale = (1, 1, 0.8)
        ball('foot%d' % s, 0.16, (s * 0.7, 0, -1.12), mat('foot', '#232a5c', 0.5), clock)
    cyl('hammer', 0.05, 0.5, (0, 0, 1.25), mat('ham', CREAM, 0.4), rot=(0, 0, 0), parent=clock, bevel=0)
    # drops in, rings (shakes) and leaves
    clock.rotation_mode = 'XYZ'
    key(clock, 0, location=C + Vector((0, 0, 5)), scale=(1, 1, 1), rotation_euler=(0, 0, 0))
    key(clock, 8, location=C, scale=(1.12, 1, 0.86))
    key(clock, 12, location=C + Vector((0, 0, 0.35)), scale=(0.96, 1, 1.06))
    key(clock, 16, location=C, scale=(1, 1, 1))
    for f in range(16, 64, 2):
        j = 1 if (f // 2) % 2 else -1
        key(clock, f, rotation_euler=(0, math.radians(11 * j), 0), location=C + Vector((0.04 * j, 0, 0.12 if j > 0 else 0)))
    key(clock, 66, rotation_euler=(0, 0, 0), location=C)
    key(clock, 72, scale=(1, 1, 1))
    key(clock, 76, scale=(1.12, 1.12, 1.12))
    key(clock, 83, scale=(0.001,) * 3)
    ease_all(clock)
    for i, h in enumerate(hands):
        h.rotation_mode = 'XYZ'
        key(h, 0, rotation_euler=(0, math.radians(30 * i), 0))
        key(h, 66, rotation_euler=(0, math.radians(30 * i + (1440 if i else 360)), 0))
        ease_all(h)
    # shock lines that flick out while it rings
    cream = flat_mat('line', CREAM)
    for k in range(10):
        an = math.radians(-10 + k * 36)
        piv = link('lp%d' % k, None); piv.location = C + Vector((0, -0.2, 0)); piv.rotation_euler = (0, an, 0)
        ln = rbox('line%d' % k, (0.09, 0.02, 0.42), (0, 0, 1.75), cream, 0.04, piv, sub=False)
        for f in range(16, 64, 4):
            on = ((f // 4) + k) % 2 == 0
            key(ln, f, scale=(1, 1, 1) if on else (0.001, 0.001, 0.001), location=Vector((0, 0, 1.75 if on else 1.5)))
        key(ln, 66, scale=(0.001,) * 3)
        ease_all(ln, 'LINEAR')
        ln.scale = (0.001,) * 3; ln.keyframe_insert('scale', frame=15)
    w = word('tu', "TIME'S UP!", 1.25, at(960, 870), mat('tum', CREAM, 0.45), 0.2)
    slam(w, 12)
    key(w, 72, scale=(1, 1, 1)); key(w, 76, scale=(1.1, 1.1, 1.1)); key(w, 83, scale=(0.001,) * 3)
    ease_all(w)


def twist():
    backdrop(a.bg); studio(at(960, 600))
    box = link('box', None); B = at(960, 640)
    teal, gold = mat('teal', TEAL, 0.5, 0.2), mat('gold', GOLD, 0.35)
    rbox('body', (1.7, 1.7, 1.5), (0, 0, 0), teal, 0.1, box)
    rbox('bandv', (0.32, 1.74, 1.52), (0, 0, 0), gold, 0.04, box, sub=False)
    lid = link('lid', None); lid.parent = box; lid.location = (0, 0, 0.82)
    rbox('lidb', (1.86, 1.86, 0.4), (0, 0, 0), teal, 0.1, lid)
    rbox('lidband', (0.34, 1.9, 0.42), (0, 0, 0), gold, 0.04, lid, sub=False)
    for s in (-1, 1):
        lo = ball('bow%d' % s, 0.34, (s * 0.3, 0, 0.42), gold, lid); lo.scale = (1.1, 0.5, 0.75); lo.rotation_euler = (0, math.radians(-25 * s), 0)
    ball('knot', 0.16, (0, 0, 0.38), gold, lid)
    box.rotation_mode = 'XYZ'
    key(box, 0, location=B + Vector((0, 0, 5.5)), scale=(1, 1, 1), rotation_euler=(0, 0, math.radians(20)))
    key(box, 9, location=B, scale=(1.15, 1, 0.84), rotation_euler=(0, 0, math.radians(8)))
    key(box, 13, location=B + Vector((0, 0, 0.3)), scale=(0.95, 1, 1.07))
    key(box, 17, location=B, scale=(1, 1, 1), rotation_euler=(0, 0, math.radians(14)))
    for f in range(18, 36, 3):
        j = 1 if (f // 3) % 2 else -1
        key(box, f, rotation_euler=(0, math.radians(7 * j), math.radians(14 + 4 * j)), scale=(1 + 0.04 * j, 1, 1 - 0.04 * j))
    key(box, 37, rotation_euler=(0, 0, math.radians(14)), scale=(1.12, 1, 0.82))
    key(box, 41, scale=(0.94, 1, 1.1))
    key(box, 46, scale=(1, 1, 1), location=B)
    key(box, 54, location=B + Vector((0, 0, -0.2)), scale=(1, 1, 1))
    key(box, 60, scale=(0.001,) * 3, location=B + Vector((0, 0, -0.6)))
    ease_all(box)
    lid.rotation_mode = 'XYZ'
    key(lid, 37, location=Vector((0, 0, 0.82)), rotation_euler=(0, 0, 0))
    key(lid, 52, location=Vector((1.2, -1.0, 6.5)), rotation_euler=(math.radians(-140), math.radians(220), 0))
    ease_all(lid, 'LINEAR')
    # the reveal: rays and a halo open from the box, confetti bursts, then all settle away for the live text
    rs = rays('rays', at(960, 520, 4), px_size(2600, 4), GOLD, 0.15)
    key(rs, 37, scale=(0.001,) * 3, rotation_euler=(0, 0, 0))
    key(rs, 50, scale=(1, 1, 1))
    key(rs, 82, scale=(1, 1, 1), rotation_euler=(0, math.radians(25), 0))
    key(rs, 95, scale=(0.001,) * 3, rotation_euler=(0, math.radians(32), 0))
    ease_all(rs)
    halo = flash('halo', at(960, 520, 3), '#FFE6A8', px_size(520, 3), 38, 0, 0.8)
    halo.animation_data_clear()
    key(halo, 37, scale=(0.001,) * 3); key(halo, 46, scale=(px_size(520, 3) * 1.2,) * 3); key(halo, 56, scale=(px_size(520, 3),) * 3)
    key(halo, 82, scale=(px_size(520, 3),) * 3); key(halo, 95, scale=(0.001,) * 3)
    ease_all(halo)
    burst(0, 60, at(960, 560, -0.5), 38, chips(), (5, 10), (40, 55))


def showcard():
    backdrop(a.bg); studio()
    fr = link('frame', None); F = at(960, 540)
    W, H, T = px_size(1300), px_size(600), px_size(80)
    red, gold = mat('red', RED_D, 0.5, 0.2), mat('gold', GOLD, 0.35)
    for nm, sz, loc in [('top', (W + T, 0.4, T), (0, 0, H / 2)), ('bot', (W + T, 0.4, T), (0, 0, -H / 2)),
                        ('l', (T, 0.4, H + T), (-W / 2, 0, 0)), ('r', (T, 0.4, H + T), (W / 2, 0, 0))]:
        rbox('bar' + nm, sz, loc, red, 0.1, fr)
    for nm, sz, loc in [('top', (W - T * 0.6, 0.45, 0.05), (0, -0.02, H / 2 - T / 2)), ('bot', (W - T * 0.6, 0.45, 0.05), (0, -0.02, -H / 2 + T / 2)),
                        ('l', (0.05, 0.45, H - T * 0.6), (-W / 2 + T / 2, -0.02, 0)), ('r', (0.05, 0.45, H - T * 0.6), (W / 2 - T / 2, -0.02, 0))]:
        rbox('trim' + nm, sz, loc, gold, 0.02, fr, sub=False)
    # bulbs around the frame; each one's brightness follows its object colour, so they can chase
    bm = bpy.data.materials.new('bulb'); bm.use_nodes = True
    nt = bm.node_tree; nt.nodes.clear()
    oi = nt.nodes.new('ShaderNodeObjectInfo'); sep = nt.nodes.new('ShaderNodeSeparateColor')
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY_ADD'; mul.inputs[1].default_value = 3.2; mul.inputs[2].default_value = 0.7
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = srgb('#FFE6A8'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(oi.outputs['Color'], sep.inputs[0]); nt.links.new(sep.outputs[0], mul.inputs[0]); nt.links.new(mul.outputs[0], em.inputs['Strength'])
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    pts = []
    per = 2 * (W + H); nb = 44
    for i in range(nb):
        d = i * per / nb
        if d < W: p = (-W / 2 + d, H / 2)
        elif d < W + H: p = (W / 2, H / 2 - (d - W))
        elif d < 2 * W + H: p = (W / 2 - (d - W - H), -H / 2)
        else: p = (-W / 2, -H / 2 + (d - 2 * W - H))
        pts.append(p)
    for i, (x, z) in enumerate(pts):
        b = ball('bulb%d' % i, 0.085, (x, -0.24, z), bm, fr); no_light(b)
        for f in range(0, 105, 3):
            on = ((f // 3) + i) % 3 == 0
            b.color = (1, 1, 1, 1) if on else (0, 0, 0, 1)
            b.keyframe_insert('color', frame=f)
        ease_all(b, 'CONSTANT')
    fr.rotation_mode = 'XYZ'
    key(fr, 0, location=F + Vector((0, 0, 6)), rotation_euler=(0, math.radians(-10), 0))
    key(fr, 11, location=F + Vector((0, 0, -0.15)), rotation_euler=(0, math.radians(5), 0))
    key(fr, 16, location=F + Vector((0, 0, 0.12)), rotation_euler=(0, math.radians(-3), 0))
    key(fr, 21, location=F, rotation_euler=(0, math.radians(1.5), 0))
    key(fr, 26, rotation_euler=(0, 0, 0))
    key(fr, 92, location=F, rotation_euler=(0, 0, 0))
    key(fr, 104, location=F + Vector((0, 0, 6.5)), rotation_euler=(0, math.radians(8), 0))
    ease_all(fr)
    burst(0, 30, at(960, 260, -0.5), 12, chips(), (3, 7), (40, 55))


def nightfall():
    # flat illustration: unlit colours throughout, the sky shifts from sunset to night
    sky = bpy.data.materials.new('sky'); sky.use_nodes = True
    nt = sky.node_tree; nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    k = nt.nodes.new('ShaderNodeValue')
    def mix(c1, c2, fac):
        m = nt.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'
        m.inputs[6].default_value = srgb(c1); m.inputs[7].default_value = srgb(c2)
        nt.links.new(fac, m.inputs[0]); return m
    top = mix('#5B4BB0', '#0b0f2c', k.outputs[0]); bot = mix('#FF9A5B', '#2a2670', k.outputs[0])
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    g = nt.nodes.new('ShaderNodeMix'); g.data_type = 'RGBA'
    nt.links.new(sep.outputs['Y'], g.inputs[0]); nt.links.new(bot.outputs[2], g.inputs[6]); nt.links.new(top.outputs[2], g.inputs[7])
    em = nt.nodes.new('ShaderNodeEmission'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(g.outputs[2], em.inputs['Color']); nt.links.new(em.outputs[0], out.inputs['Surface'])
    k.outputs[0].default_value = 0; k.outputs[0].keyframe_insert('default_value', frame=8)
    k.outputs[0].default_value = 1; k.outputs[0].keyframe_insert('default_value', frame=84)
    plane_at('sky', 10, sky)

    def disc(name, r, loc, m, verts=64):
        bpy.ops.mesh.primitive_circle_add(vertices=verts, radius=r, fill_type='NGON', location=loc, rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.name = name; o.data.materials.append(m); no_light(o); return o
    # sun sets, glow with it
    sun = disc('sun', px_size(110, 7), at(1380, 560, 7), flat_mat('sun', GOLD))
    sg = disc('sunglow', px_size(260, 7.2), at(1380, 560, 7.2), glow_mat('sg', '#FFB86B', 0.9))
    for o in (sun, sg):
        key(o, 0, location=at(1380, 520, o.location.y)); key(o, 70, location=at(1420, 1350, o.location.y)); ease_all(o)
    # moon rises with craters
    moon = disc('moon', px_size(95, 6.5), at(480, 1100, 6.5), flat_mat('moon', CREAM))
    mg = disc('moonglow', px_size(230, 6.7), at(480, 1100, 6.7), glow_mat('mg', '#C9C4FF', 0.6))
    for i, (dx, dz, r) in enumerate([(-0.25, 0.2, 0.22), (0.3, -0.15, 0.16), (-0.05, -0.35, 0.12)]):
        c = disc('crater%d' % i, px_size(95, 6.5) * r, (0, 0, 0), flat_mat('cr%d' % i, '#EADBC2'))
        c.parent = moon; c.location = (dx * px_size(95, 6.5), -0.02, dz * px_size(95, 6.5)); c.rotation_euler = (0, 0, 0)
    for o in (moon, mg):
        key(o, 36, location=at(480, 1100, o.location.y)); key(o, 112, location=at(520, 250, o.location.y)); ease_all(o)
    # stars appear and twinkle
    star = flat_mat('star', CREAM)
    for i in range(46):
        px, py = random.uniform(40, 1880), random.uniform(30, 560)
        if abs(px - 960) < 360 and py > 300:
            continue
        s = disc('star%d' % i, px_size(random.uniform(3, 6), 8), at(px, py, 8), star, 12)
        f = random.randint(50, 105)
        s.scale = (0.001,) * 3; s.keyframe_insert('scale', frame=f - 1)
        key(s, f + 4, scale=(1.6, 1.6, 1.6)); key(s, f + 8, scale=(1, 1, 1))
        key(s, 119, scale=(1, 1, 1))
        ease_all(s)
    # hills and the village (silhouettes), windows light up as night comes
    for i, (px, py, r, ry, col, y) in enumerate([(300, 1350, 900, 0.55, '#2a2670', 5), (1650, 1400, 1000, 0.5, '#241f63', 4.5), (960, 1430, 1300, 0.45, '#1b1850', 4)]):
        h = disc('hill%d' % i, px_size(r, y), at(px, py, y), flat_mat('h%d' % i, col)); h.scale = (1, ry, 1)   # local y is up once stood up
    house = flat_mat('house', '#100e34'); win = flat_mat('win', '#FFD36B', 1.0)
    for i, (px, w_, h_) in enumerate([(560, 120, 110), (700, 90, 140), (850, 140, 100), (1080, 100, 130), (1230, 150, 115), (1390, 95, 95)]):
        base = 960 - 40 + (abs(px - 960) ** 1.6) * 0.0016 * 0 + 0
        y = 3.5; gy = 870 + abs(px - 960) * 0.05
        rbox('house%d' % i, (px_size(w_, y), 0.05, px_size(h_, y)), at(px, gy - h_ / 2, y), house, 0, None, sub=False)
        roof_h = h_ * 0.55
        me = bpy.data.meshes.new('roof%d' % i)
        hw2 = px_size(w_ * 0.62, y)
        me.from_pydata([(-hw2, 0, 0), (hw2, 0, 0), (0, 0, px_size(roof_h, y))], [], [(0, 1, 2)])
        r = link('roof%d' % i, me); r.location = at(px, gy - h_, y); r.data.materials.append(house); no_light(r)
        for j in range(2 if w_ > 110 else 1):
            wx = px + (j - (0.5 if w_ > 110 else 0)) * w_ * 0.45
            wo = rbox('win%d_%d' % (i, j), (px_size(22, y - 0.1), 0.02, px_size(26, y - 0.1)), at(wx, gy - h_ * 0.55, y - 0.1), win, 0, None, sub=False)
            no_light(wo)
            f = random.randint(58, 100)
            wo.scale = (0.001,) * 3; wo.keyframe_insert('scale', frame=f - 1)
            key(wo, f, scale=(1, 1, 1)); ease_all(wo, 'CONSTANT')
    for o in bpy.data.objects:
        if o.type == 'MESH':
            no_light(o)


def prize():
    backdrop(a.bg); studio(at(760, 560))
    mc = link('machine', None); M = at(700, 600)
    red, gold, cream, navy = mat('red', RED, 0.5, 0.2), mat('gold', GOLD, 0.35), mat('cream', CREAM, 0.45), mat('navy', '#232a5c', 0.5)
    rbox('base', (2.0, 1.4, 1.7), (0, 0, -0.85), red, 0.18, mc)
    rbox('chute', (0.7, 0.1, 0.55), (0.35, -0.68, -1.2), navy, 0.08, mc)
    cyl('slot', 0.26, 0.1, (-0.45, -0.72, -0.55), gold, parent=mc, bevel=0.03)
    knob = link('knob', None); knob.parent = mc; knob.location = (0.35, -0.75, -0.45)
    cyl('knobd', 0.3, 0.14, (0, 0, 0), cream, parent=knob, bevel=0.04)
    rbox('knobbar', (0.5, 0.12, 0.1), (0, -0.1, 0), gold, 0.03, knob, sub=False)
    cyl('collar', 0.95, 0.25, (0, 0, 0.1), gold, rot=(0, 0, 0), parent=mc, bevel=0.05)
    glass = bpy.data.materials.new('glass'); glass.use_nodes = True
    p = glass.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = srgb('#DDF6FF'); p.inputs['Roughness'].default_value = 0.08
    p.inputs['Alpha'].default_value = 0.22; p.inputs['Coat Weight'].default_value = 1.0
    ball('dome', 1.1, (0, 0, 1.05), glass, mc)
    cyl('cap', 0.32, 0.22, (0, 0, 2.18), gold, rot=(0, 0, 0), parent=mc, bevel=0.06)
    cols = [mat('k%d' % i, h, 0.4) for i, h in enumerate((RED, GOLD, TEAL, CREAM, PINK))]
    inside = []
    for i in range(26):
        while True:
            v = Vector((random.uniform(-0.8, 0.8), random.uniform(-0.8, 0.8), random.uniform(-0.7, 0.55)))
            if v.length < 0.82:
                break
        b = ball('in%d' % i, 0.2, Vector((0, 0, 1.05)) + v, cols[i % 5], mc); inside.append(b)
    mc.rotation_mode = 'XYZ'
    key(mc, 0, scale=(0.001,) * 3, location=M, rotation_euler=(0, 0, math.radians(18)))
    key(mc, 7, scale=(1.08, 1.08, 1.08)); key(mc, 11, scale=(1, 1, 1))
    for f in range(20, 44, 2):
        j = 1 if (f // 2) % 2 else -1
        key(mc, f, rotation_euler=(0, math.radians(3 * j), math.radians(18 + 2 * j)), location=M + Vector((0.03 * j, 0, 0.04 if j > 0 else 0)))
    key(mc, 46, rotation_euler=(0, 0, math.radians(18)), location=M)
    ease_all(mc)
    knob.rotation_mode = 'XYZ'
    key(knob, 14, rotation_euler=(0, 0, 0)); key(knob, 38, rotation_euler=(0, math.radians(360), 0)); ease_all(knob)
    for i, b in enumerate(inside):
        p0 = b.location.copy()
        for f in range(20, 46, 3):
            key(b, f, location=p0 + Vector([random.uniform(-0.06, 0.06) for _ in range(3)]))
        key(b, 48, location=p0)
        ease_all(b)
    # the capsule drops from the chute, bounces toward the room, then bursts open
    cap = link('capsule', None)
    top = ball('ctop', 0.42, (0, 0, 0), cols[0], cap); top.scale = (1, 1, 1)
    band = cyl('cband', 0.425, 0.12, (0, 0, 0), cream, rot=(0, 0, 0), parent=cap, bevel=0.03)
    lower = ball('cbot', 0.415, (0, 0, -0.01), cream, cap)
    start = M + Vector((0.35, -0.9, -1.25))
    pts = [(44, start, 0.001), (46, start + Vector((0.15, -0.3, -0.1)), 1), (56, at(1150, 880, -2.5), 1), (62, at(1250, 760, -2.6), 1),
           (68, at(1320, 860, -2.7), 1), (72, at(1350, 820, -2.75), 1), (76, at(1370, 850, -2.8), 1), (84, at(1380, 850, -2.8), 1)]
    cap.rotation_mode = 'XYZ'
    for f, p_, s in pts:
        key(cap, f, location=p_, scale=(s, s, s), rotation_euler=(0, math.radians(f * 14), math.radians(20)))
    key(cap, 86, scale=(1.25, 1.25, 1.25)); key(cap, 89, scale=(0.001,) * 3)
    ease_all(cap)
    flash('pop', at(1380, 760, -2.0), '#FFE6A8', px_size(520, -2.0), 88, 16, 1.6)
    burst(0, 50, at(1380, 800, -2.9), 88, chips(), (4, 8), (40, 55))


def screensaver():
    backdrop(a.bg); studio()
    m_back, m_arm, m_seat, m_leg = mat('back', RED, 0.6, 0.3), mat('arm', RED_D, 0.6, 0.3), mat('seat', RED_L, 0.6, 0.3), mat('leg', GOLD, 0.35)
    couch = link('couch', None)
    S = 0.01
    def sv(x, y):
        return ((x - 110) * S, (116 - y) * S)
    for nm, (x, y, w, h), d, yoff, m, bv in [
        ('back', (40, 26, 140, 56), 0.36, 0.20, m_back, 0.17), ('armL', (20, 50, 36, 52), 0.92, -0.04, m_arm, 0.14),
        ('armR', (164, 50, 36, 52), 0.92, -0.04, m_arm, 0.14), ('cushL', (50, 68, 59.5, 34), 0.72, -0.08, m_seat, 0.10),
        ('cushR', (110.5, 68, 59.5, 34), 0.72, -0.08, m_seat, 0.10), ('legL', (44, 101, 10, 15), 0.10, -0.40, m_leg, 0.03),
        ('legR', (166, 101, 10, 15), 0.10, -0.40, m_leg, 0.03), ('legLb', (44, 101, 10, 15), 0.10, 0.32, m_leg, 0.03),
        ('legRb', (166, 101, 10, 15), 0.10, 0.32, m_leg, 0.03)]:
        cx, cz = sv(x + w / 2, y + h / 2)
        rbox(nm, (w * S, d, h * S), (cx, yoff, cz - 0.58), m, bv, couch)
    couch.rotation_mode = 'XYZ'
    L = 240   # one loop; frame 240 is frame 0 again
    for f in range(0, L + 1, 4):
        t = f / L * 2 * math.pi
        loc = Vector((2.6 * math.sin(t), 0.8 * math.sin(2 * t), 0.9 * math.sin(2 * t) + 0.15 * math.sin(6 * t)))
        key(couch, f, location=loc, rotation_euler=(math.radians(6 * math.sin(2 * t)), math.radians(-9 + 7 * math.sin(t + 0.6)), math.radians(-25 * math.cos(t))), scale=(1.5, 1.5, 1.5))
    ease_all(couch, 'LINEAR')
    # a few slow sparkles drifting up, also looping
    sp = glow_mat('spark', '#FFE6A8', 1.2)
    for i in range(16):
        bpy.ops.mesh.primitive_circle_add(vertices=16, radius=1, fill_type='TRIFAN', rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(sp); no_light(o)
        px, ph, r = random.uniform(80, 1840), random.uniform(0, 1), px_size(random.uniform(10, 22), 3)
        for f in range(0, L + 1, 8):
            u = (f / L + ph) % 1.0
            key(o, f, location=at(px + 40 * math.sin(u * 6.283 * 2), 1150 - u * 1250, 3), scale=(r * math.sin(u * math.pi) + 1e-4,) * 3)
        ease_all(o, 'LINEAR')


def roundintro():
    backdrop(a.bg); studio()
    # three ribbons sweep across, left to right, wiping the old screen away
    for i, (col, z, d) in enumerate([(TEAL, 300, 0), (RED, 540, 2), (GOLD, 780, 4)]):
        rb = rbox('rib%d' % i, (px_size(2600), 0.2, px_size(110)), at(960, z, -1), mat('rib%d' % i, col, 0.5, 0.2), 0.08)
        rb.rotation_mode = 'XYZ'; rb.rotation_euler = (0, math.radians(-8), 0)
        key(rb, d, location=at(-1700, z, -1)); key(rb, d + 20, location=at(3600, z, -1))
        ease_all(rb, 'LINEAR')
    # the plate the round's title sits on (drawn live by the page)
    pl = link('plate', None); P = at(960, 540, -2)
    rbox('plate', (px_size(1180, -2), 0.3, px_size(330, -2)), (0, 0, 0), mat('navy', NAVY, 0.4, 0.2), 0.16, pl)
    rbox('rim', (px_size(1230, -2), 0.26, px_size(380, -2)), (0, 0.06, 0), mat('gold', GOLD, 0.35), 0.18, pl)
    pl.rotation_mode = 'XYZ'
    key(pl, 6, location=P + Vector((-9, 0, 1.5)), rotation_euler=(0, math.radians(-14), math.radians(25)), scale=(0.6,) * 3)
    key(pl, 16, location=P, rotation_euler=(0, math.radians(2), 0), scale=(1.06, 1, 0.92))
    key(pl, 20, scale=(0.98, 1, 1.04), rotation_euler=(0, 0, 0))
    key(pl, 24, scale=(1, 1, 1), location=P)
    key(pl, 64, location=P, rotation_euler=(0, 0, 0))
    key(pl, 77, location=P + Vector((10, 0, 0.6)), rotation_euler=(0, math.radians(10), math.radians(-20)))
    ease_all(pl)
    rs = rays('rays', at(960, 540, 4), px_size(2600, 4), GOLD, 0.12)
    key(rs, 12, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(rs, 24, scale=(1, 1, 1))
    key(rs, 64, scale=(1, 1, 1), rotation_euler=(0, math.radians(20), 0)); key(rs, 74, scale=(0.001,) * 3, rotation_euler=(0, math.radians(24), 0))
    ease_all(rs)
    n = burst(0, 26, at(760, 520, -2.5), 16, chips(), (4, 8), (35, 50))
    burst(n, 26, at(1160, 520, -2.5), 17, chips(), (4, 8), (35, 50))


def standings():
    backdrop(a.bg); studio()
    L = LEN['standings']
    rs = rays('rays', at(960, 90, 4), px_size(3000, 4), GOLD, 0.1, 22)
    key(rs, 0, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(rs, 18, scale=(1, 1, 1))
    key(rs, L - 1, scale=(1, 1, 1), rotation_euler=(0, math.radians(30), 0))
    ease_all(rs, 'LINEAR')
    halo = flash('halo', at(960, 90, 3.5), '#FFE6A8', px_size(380, 3.5), 2, 0, 0.2)
    halo.animation_data_clear(); key(halo, 0, scale=(0.001,) * 3); key(halo, 14, scale=(px_size(380, 3.5),) * 3)
    ease_all(halo)
    # confetti falls from the top corners, and slow sparkles rise at the sides
    n = 0
    for x in (180, 1740):
        for j in range(22):
            o = chip(n + j, chips())
            v = Vector(((1 if x < 960 else -1) * random.uniform(1, 4), random.uniform(-1, 2), random.uniform(1, 4)))
            fly(o, random.randint(0, 40), at(x, -60, -1), v, random.randint(60, 100), 2.2, 0.18, 2.0, n + j)
        n += 22
    sp = glow_mat('spark', '#FFE6A8', 1.2)
    for i in range(18):
        bpy.ops.mesh.primitive_circle_add(vertices=16, radius=1, fill_type='TRIFAN', rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(sp); no_light(o)
        px = random.choice((random.uniform(40, 300), random.uniform(1620, 1880))); ph = random.uniform(0, 1); r = px_size(random.uniform(10, 22), 3)
        for f in range(0, L + 1, 8):
            u = (f / L * 0.6 + ph) % 1.0
            key(o, f, location=at(px + 30 * math.sin(u * 12.6), 1150 - u * 1250, 3), scale=(r * math.sin(u * math.pi) + 1e-4,) * 3)
        ease_all(o, 'LINEAR')


def lounge():
    # Dark and slow on purpose: the game cards sit on top. Every path is periodic in L, so frame L is frame 0.
    backdrop(a.bg)
    L = LEN['lounge']
    cols = ['#FFC83D', '#2ED3B7', '#FF8377', '#FFF4E0', '#8E7CFF']
    for i in range(30):
        col = random.choice(cols); depth = random.uniform(1.5, 6)
        m = glow_mat('orb%d' % i, col, random.uniform(0.12, 0.32))
        bpy.ops.mesh.primitive_circle_add(vertices=32, radius=1, fill_type='TRIFAN', rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(m); no_light(o)
        cx, cy = random.uniform(-60, 1980), random.uniform(-40, 1120)
        ax, ay = random.uniform(40, 160), random.uniform(30, 110)
        kx, ky = random.choice((1, 2)), random.choice((1, 2, 3))
        ph1, ph2, ph3 = (random.uniform(0, 6.283) for _ in range(3))
        r = px_size(random.uniform(40, 170), depth)
        for f in range(0, L + 1, 6):
            t = f / L * 2 * math.pi
            key(o, f, location=at(cx + ax * math.sin(kx * t + ph1), cy + ay * math.sin(ky * t + ph2), depth),
                scale=(r * (0.85 + 0.15 * math.sin(2 * t + ph3)),) * 3)
        ease_all(o, 'LINEAR')
    sp = glow_mat('twinkle', '#FFF4E0', 1.0)
    for i in range(24):
        bpy.ops.mesh.primitive_circle_add(vertices=12, radius=1, fill_type='TRIFAN', rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(sp); no_light(o)
        o.location = at(random.uniform(30, 1890), random.uniform(20, 1060), 4)
        r = px_size(random.uniform(6, 12), 4); ph = random.uniform(0, 6.283); k = random.choice((2, 3, 4))
        for f in range(0, L + 1, 5):
            v = max(0.0, math.sin(k * f / L * 2 * math.pi + ph))
            key(o, f, scale=(r * v ** 2 + 1e-4,) * 3)
        ease_all(o, 'LINEAR')


def wipe():
    studio()
    L = LEN['wipe']
    cols = [TEAL, GOLD, RED, NAVY, CREAM, RED_D, TEAL, GOLD, '#8E7CFF', RED, NAVY, GOLD]
    W = px_size(200)
    for i in range(16):
        c = cols[i % len(cols)]
        o = rbox('band%d' % i, (W, 0.3, px_size(1400)), at(0, 540), mat('band%d' % i, c, 0.45, 0.2), 0.05)
        x0 = -500 + i * 200
        key(o, 0, location=at(x0, 540)); key(o, L - 1, location=at(x0 + 700, 540))
        ease_all(o, 'LINEAR')
    n = 0
    for k in range(3):
        n = burst(n, 14, at(500 + k * 460, 540, -2), 2 + k * 5, chips(), (4, 8), (20, 26))


def black_world():
    """The camera sees black (the page blends these clips with 'screen'); objects are still lit by the usual world."""
    nt = sc.world.node_tree; bg = nt.nodes['Background']; out = nt.nodes['World Output']
    lp = nt.nodes.new('ShaderNodeLightPath'); blk = nt.nodes.new('ShaderNodeBackground'); blk.inputs['Color'].default_value = (0, 0, 0, 1)
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs[0]); nt.links.new(bg.outputs[0], mix.inputs[1]); nt.links.new(blk.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])


def right():
    black_world(); studio()
    n = 0
    for x, dx in ((120, 1), (1800, -1)):
        for j in range(46):
            o = chip(n + j, chips())
            v = Vector((dx * random.uniform(1, 8), random.uniform(-1.5, 1.5), random.uniform(6, 12)))
            fly(o, random.randint(0, 6), at(x, 1120, -1), v, random.randint(40, 52), 4.2, 0.18, 2.0, n + j)
        n += 46
    for i, (x, y, f) in enumerate(((560, 300, 4), (1360, 260, 8), (960, 170, 13), (300, 560, 16), (1620, 520, 18))):
        flash('spark%d' % i, at(x, y, 2), '#FFE6A8', px_size(150, 2), f, 10, 1.2)
        n = burst(n, 8, at(x, y, 1), f, chips(), (3, 6), (22, 30))
    rs = rays('rays', at(960, 140, 4), px_size(2400, 4), GOLD, 0.12)
    key(rs, 0, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(rs, 10, scale=(1, 1, 1))
    key(rs, 30, scale=(1, 1, 1), rotation_euler=(0, math.radians(15), 0)); key(rs, 44, scale=(0.001,) * 3, rotation_euler=(0, math.radians(20), 0))
    ease_all(rs)


def wrong():
    black_world()
    m = glow_mat('edge', '#FF3B30', 0.55)
    for i, (x, y, r) in enumerate(((-760, 540, 1150), (2680, 540, 1150), (960, -900, 1250), (960, 1980, 1250), (-300, -300, 700), (2220, -300, 700), (-300, 1380, 700), (2220, 1380, 700))):
        bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1, fill_type='TRIFAN', location=at(x, y, 2), rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(m); no_light(o)
        R = px_size(r, 2)
        for f, k in ((0, 0.001), (4, 1.0), (12, 0.75), (16, 1.0), (29, 0.001)):
            key(o, f, scale=(R * k,) * 3)
        ease_all(o)


def gametitle():
    backdrop(a.bg); studio(at(960, 420))
    card = link('card', None); C = at(960, 420, -1)
    W, H = px_size(760, -1), px_size(573, -1)
    rbox('rim', (W + px_size(36, -1), 0.24, H + px_size(36, -1)), (0, 0.1, 0), mat('gold', GOLD, 0.35), 0.06, card)
    img = bpy.data.materials.new('art'); img.use_nodes = True
    nt = img.node_tree; nt.nodes.clear()
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(os.path.abspath(a.art))
    em = nt.nodes.new('ShaderNodeEmission'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tex.outputs['Color'], em.inputs['Color']); nt.links.new(em.outputs[0], out.inputs['Surface'])
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -0.03, 0), rotation=(math.radians(90), 0, 0))
    pl = bpy.context.object; pl.name = 'pic'; pl.scale = (W, H, 1); pl.parent = card; pl.data.materials.append(img); no_light(pl)
    card.rotation_mode = 'XYZ'
    key(card, 0, location=C + Vector((0, 14, 4)), rotation_euler=(math.radians(-50), math.radians(-200), math.radians(30)), scale=(0.5,) * 3)
    key(card, 14, location=C + Vector((0, -0.6, 0)), rotation_euler=(math.radians(4), math.radians(6), math.radians(-3)), scale=(1.04,) * 3)
    key(card, 19, location=C, rotation_euler=(math.radians(-2), math.radians(-2), math.radians(1)), scale=(0.99,) * 3)
    key(card, 24, location=C, rotation_euler=(0, 0, 0), scale=(1, 1, 1))
    for f in range(30, 72, 14):
        j = 1 if (f // 14) % 2 else -1
        key(card, f, rotation_euler=(math.radians(1.2 * j), math.radians(1.5 * j), math.radians(-1 * j)))
    key(card, 74, location=C, rotation_euler=(0, 0, 0), scale=(1, 1, 1))
    key(card, 83, location=C + Vector((0, 2, 9)), rotation_euler=(math.radians(-20), math.radians(10), 0), scale=(0.85,) * 3)
    ease_all(card)
    rs = rays('rays', at(960, 420, 4), px_size(2800, 4), GOLD, 0.13, 20)
    key(rs, 10, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(rs, 22, scale=(1, 1, 1))
    key(rs, 72, scale=(1, 1, 1), rotation_euler=(0, math.radians(22), 0)); key(rs, 83, scale=(0.001,) * 3, rotation_euler=(0, math.radians(26), 0))
    ease_all(rs)
    n = burst(0, 24, at(620, 420, -2), 14, chips(), (4, 8), (35, 50))
    burst(n, 24, at(1300, 420, -2), 15, chips(), (4, 8), (35, 50))


def beam_blade(name, apex, length, col, strength, width=0.05):
    """One soft spotlight blade from apex pointing down (a single wedge of rays())."""
    o = rays(name, apex, length, col, strength, 1, width)
    o.scale = (length,) * 3
    return o


def arena():
    backdrop(a.bg)
    L = LEN['arena']
    cols = ['#FFE6A8', '#2ED3B7', '#FF8377', '#FFE6A8']
    for i, (x, ph, amp) in enumerate(((260, 0.0, 16), (760, 1.7, 12), (1160, 3.1, 12), (1660, 4.4, 16))):
        b = beam_blade('beam%d' % i, at(x, -80, 5), px_size(1500, 5), cols[i], 0.07, 0.035)
        for f in range(0, L + 1, 6):
            t = f / L * 2 * math.pi
            key(b, f, rotation_euler=(0, math.radians(90 + amp * math.sin(t + ph) + (8 if x < 960 else -8)), 0))
        ease_all(b, 'LINEAR')
    floor = flash('floor', at(960, 1150, 3), '#5C4BD6', px_size(1100, 3), 1, 0, 0.35)
    floor.animation_data_clear(); floor.scale = (px_size(1100, 3), 1, px_size(260, 3))
    m = glow_mat('crowd', '#FFE6A8', 1.0)
    for i in range(40):
        bpy.ops.mesh.primitive_circle_add(vertices=12, radius=1, fill_type='TRIFAN', rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(m); no_light(o)
        o.location = at(random.uniform(20, 1900), random.uniform(960, 1070), 3)
        r = px_size(random.uniform(5, 10), 3); ph = random.uniform(0, 6.283); k = random.choice((2, 3, 4, 5))
        for f in range(0, L + 1, 5):
            v = max(0.0, math.sin(k * f / L * 2 * math.pi + ph))
            key(o, f, scale=(r * (0.2 + 0.8 * v ** 2),) * 3)
        ease_all(o, 'LINEAR')


def versus():
    backdrop(a.bg); studio()
    PW, PH = px_size(700, 0.8), px_size(460, 0.8)
    brass = mat('brass', '#D9A03C', 0.3); brass.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.8
    for side, col, x in ((-1, '#B81D2C', 440), (1, '#2253BE', 1480)):   # red corner, blue corner (21 Dec, the game's fight cards)
        pn = rbox('panel%d' % side, (PW, 0.3, PH), (0, 0, 0), brass, 0.14)
        rbox('face%d' % side, (PW - 0.24, 0.3, PH - 0.24), (0, -0.05, 0), mat('p%d' % side, col, 0.45, 0.2), 0.12, pn)
        pn.rotation_mode = 'XYZ'
        key(pn, 0, location=at(x + side * 1500, 540, 0.8), rotation_euler=(0, math.radians(-12 * side), 0))
        key(pn, 7, location=at(x - side * 30, 540, 0.8), rotation_euler=(0, math.radians(2 * side), 0))
        key(pn, 11, location=at(x, 540, 0.8), rotation_euler=(0, 0, 0))
        key(pn, 45, location=at(x, 540, 0.8))
        key(pn, 53, location=at(x + side * 1600, 540, 0.8), rotation_euler=(0, math.radians(10 * side), 0))
        ease_all(pn)
    vs = word('vs', 'VS', 1.6, at(960, 540, -2.5), mat('vsm', GOLD, 0.35), 0.35)
    vs.location = at(960, 540, -2.5)
    slam(vs, 8, 1.0)
    key(vs, 45, scale=(1, 1, 1)); key(vs, 52, scale=(0.001,) * 3)
    flash('vsflash', at(960, 540, 1), '#FFE6A8', px_size(420, 1), 9, 10, 1.4)
    burst(0, 30, at(960, 540, -2), 9, chips(), (4, 9), (28, 40))


def bkchamp():
    backdrop(a.bg); studio(at(960, 380))
    g = mat('gold', GOLD, 0.25)
    tr = link('trophy', None); T = at(960, 360, -1)
    rbox('base', (1.5, 1.0, 0.45), (0, 0, -1.55), mat('wood', '#5A3A2A', 0.5), 0.08, tr)
    cyl('stem', 0.16, 0.8, (0, 0, -1.0), g, rot=(0, 0, 0), parent=tr)
    cyl('foot', 0.5, 0.18, (0, 0, -1.3), g, rot=(0, 0, 0), parent=tr)
    cup = cyl('cup', 0.85, 1.3, (0, 0, 0.0), g, rot=(0, 0, 0), parent=tr)
    t = cup.modifiers.new('taper', 'SIMPLE_DEFORM'); t.deform_method = 'TAPER'; t.factor = 0.55; t.deform_axis = 'Z'
    for sd in (-1, 1):
        h = bpy.ops.mesh.primitive_torus_add(major_radius=0.36, minor_radius=0.08, location=(sd * 0.95, 0, 0.15), rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(g); o.parent = tr; bpy.ops.object.shade_smooth()
    star = word('star', '★', 0.8, (0, -0.86, 0.1), mat('starm', CREAM, 0.4), 0.08)
    star.parent = tr
    tr.rotation_mode = 'XYZ'
    key(tr, 0, location=T + Vector((0, 0, -9)), rotation_euler=(0, 0, math.radians(-60)), scale=(0.6,) * 3)
    key(tr, 18, location=T + Vector((0, 0, 0.3)), rotation_euler=(0, 0, math.radians(8)), scale=(0.78,) * 3)
    key(tr, 24, location=T, rotation_euler=(0, 0, 0), scale=(0.75,) * 3)
    key(tr, 104, location=T + Vector((0, 0, 0.15)), rotation_euler=(0, 0, math.radians(10)), scale=(0.75,) * 3)
    ease_all(tr)
    rs = rays('rays', at(960, 360, 4), px_size(2800, 4), GOLD, 0.15, 20)
    key(rs, 14, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(rs, 28, scale=(1, 1, 1))
    key(rs, 104, scale=(1, 1, 1), rotation_euler=(0, math.radians(30), 0))
    ease_all(rs)
    n = 0
    for k, (x, y) in enumerate(((420, 260), (1500, 230), (700, 150), (1250, 170), (300, 520), (1640, 500))):
        flash('fw%d' % k, at(x, y, 2), random.choice(('#FFE6A8', '#2ED3B7', '#FF8377')), px_size(160, 2), 26 + k * 9, 12, 1.3)
        n = burst(n, 16, at(x, y, 1), 26 + k * 9, chips(), (3, 6), (26, 36))


def bubble_mats():
    return [mat('bb', '#A9D8FB', 0.18), mat('by', '#FFD60A', 0.2)]


def bubble(name, ch, r, loc, m, txt):
    """A Tile Trail letter: a glossy squashed ball with the letter on its face (the grid's look)."""
    o = ball(name, r, loc, m); o.scale = (1, 0.8, 0.92)
    w = word(name + 't', ch, r * 1.25, (0, -r * 0.86, -r * 0.08), txt, 0.04); w.parent = o; w.location = (0, -r * 1.02, -r * 0.08)
    return o


def tiles():
    backdrop(a.bg); studio()
    L = LEN['tiles']; mb, my = bubble_mats(); tx = mat('ink', '#0D2A4D', 0.5)
    random.seed(11)
    for i in range(14):
        depth = random.uniform(3, 7)
        cx, cy = random.uniform(80, 1840), random.uniform(80, 1000)
        o = bubble('t%d' % i, random.choice('TRAILSWEPNDGUOE'), px_size(random.uniform(60, 120), depth), at(cx, cy, depth), my if i % 4 == 0 else mb, tx)
        o.rotation_mode = 'XYZ'
        ph = random.uniform(0, 6.283); ax, ay = random.uniform(20, 50), random.uniform(25, 60)
        for f in range(0, L + 1, 8):
            t = f / L * 2 * math.pi
            key(o, f, location=at(cx + ax * math.sin(t + ph), cy + ay * math.sin(2 * t + ph), depth),
                rotation_euler=(math.radians(10 * math.sin(t + ph)), math.radians(14 * math.sin(t + ph * 2)), math.radians(16 * math.cos(t + ph))))
        ease_all(o, 'LINEAR')


def newgrid():
    backdrop(a.bg); studio()
    mb, my = bubble_mats(); tx = mat('ink', '#0D2A4D', 0.5)
    random.seed(4)
    for k in range(16):
        r, c = divmod(k, 4); x, y = 960 + (c - 1.5) * 150, 470 + (r - 1.5) * 150
        o = bubble('g%d' % k, random.choice('TRAILGRIDWORDS'), px_size(66), at(x, y), my if k in (5, 10) else mb, tx)
        o.rotation_mode = 'XYZ'
        f0 = 2 + (r + c) * 2
        key(o, f0 - 1, location=at(x, y - 900), rotation_euler=(0, 0, math.radians(random.uniform(-40, 40))))
        key(o, f0 + 8, location=at(x, y + 10), rotation_euler=(0, 0, 0), scale=(1.1, 0.8, 0.8))
        key(o, f0 + 12, location=at(x, y - 6), scale=(0.97, 0.8, 0.96))
        key(o, f0 + 16, location=at(x, y), scale=(1, 0.8, 0.92))
        key(o, 46 + (r + c), location=at(x, y))
        key(o, 58, location=at(x + (c - 1.5) * 900, y + (r - 1.5) * 700, -4), rotation_euler=(0, 0, math.radians(random.uniform(-90, 90))))
        ease_all(o)
    burst(0, 30, at(960, 470, 1), 20, chips(), (4, 8), (24, 34))


def noir():
    backdrop(a.bg)
    L = LEN['noir']; random.seed(21)
    def disc(name, m, loc, r):
        bpy.ops.mesh.primitive_circle_add(vertices=24, radius=1, fill_type='TRIFAN', location=loc, rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.name = name; o.data.materials.append(m); no_light(o); o.scale = (r,) * 3
        return o
    rain = glow_mat('rain', '#BFD4FF', 0.22, 'ray')
    for i in range(46):   # streaks on the window, each falls a whole number of times per loop
        x = random.uniform(820, 1310); k = random.choice((3, 4, 5, 6)); ph = random.random()
        bpy.ops.mesh.primitive_plane_add(size=1, rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(rain); no_light(o)
        o.scale = (px_size(1.6, 6), px_size(random.uniform(22, 46), 6), 1)
        for f in range(0, L + 1, 4):
            y = -40 + ((f / L * k + ph) % 1) * 600
            key(o, f, location=at(x + (y - 260) * 0.06, y, 6))
        ease_all(o, 'LINEAR')
    flame = glow_mat('flame', '#FFB347', 0.5)
    c = disc('candle', flame, at(630, 655, 6), px_size(70, 6))
    for f in range(0, L + 1, 3):
        t = f / L * 2 * math.pi
        v = 1 + 0.07 * math.sin(12 * t) + 0.05 * math.sin(31 * t + 1) + 0.04 * math.sin(53 * t + 2)
        key(c, f, scale=(px_size(70, 6) * v,) * 3)
    ease_all(c, 'LINEAR')
    lamp = disc('lamp', glow_mat('lampg', '#FFD27A', 0.12), at(110, 450, 6), px_size(160, 6))
    for f in range(0, L + 1, 6):
        key(lamp, f, scale=(px_size(160, 6) * (1 + 0.04 * math.sin(4 * f / L * 2 * math.pi)),) * 3)
    ease_all(lamp, 'LINEAR')
    smoke = glow_mat('smoke', '#E8E2D6', 0.05)
    for i in range(10):
        o = disc('sm%d' % i, smoke, at(945, 780, 5), px_size(30, 5)); ph = i / 10
        for f in range(0, L + 1, 4):
            u = (f / L * 2 + ph) % 1   # two puffs a loop each
            y = 780 - u * 620; x = 945 + 40 * math.sin(u * 7 + i)
            key(o, f, location=at(x, y, 5), scale=(px_size(30 + u * 120, 5) * math.sin(math.pi * u) + 1e-4,) * 3)
        ease_all(o, 'LINEAR')


def beam():
    backdrop(a.bg)
    for i, (x, a0) in enumerate(((180, 60), (1740, -60))):
        b = beam_blade('bm%d' % i, at(x, -120, 3), px_size(1500, 3), '#FFE6A8', 0.16, 0.04)
        hit = math.degrees(math.atan2(960 - x, 660))   # pointing at the middle of the screen
        key(b, 0, rotation_euler=(0, math.radians(90 + a0), 0))
        key(b, 14, rotation_euler=(0, math.radians(90 - hit), 0))
        key(b, 34, rotation_euler=(0, math.radians(90 - hit), 0))
        ease_all(b)
        for f, v in ((0, 0.0), (5, 1.0), (32, 1.0), (46, 0.0)):
            b.scale = (px_size(1500, 3) * max(v, 1e-3),) * 3; b.keyframe_insert('scale', frame=f)
    flash('pop', at(960, 540, 2), '#FFF4E0', px_size(340, 2), 15, 14, 1.0)
    r = rays('burst', at(960, 540, 2.5), 1, '#FFD27A', 0.18, 16, 0.12)
    key(r, 14, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(r, 20, scale=(px_size(900, 2.5),) * 3)
    key(r, 44, scale=(px_size(1100, 2.5) * 0.001,) * 3, rotation_euler=(0, math.radians(25), 0))
    ease_all(r)
    sp = glow_mat('spark', '#FFF4E0', 1.0)
    for i in range(26):
        bpy.ops.mesh.primitive_circle_add(vertices=12, radius=1, fill_type='TRIFAN', rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(sp); no_light(o)
        ang = random.uniform(0, 6.283); d = random.uniform(250, 620); f0 = 15 + random.randint(0, 4)
        rr = px_size(random.uniform(5, 11), 2)
        key(o, f0, location=at(960, 540, 2), scale=(1e-4,) * 3)
        key(o, f0 + 3, scale=(rr,) * 3)
        key(o, f0 + 24, location=at(960 + math.cos(ang) * d, 540 + math.sin(ang) * d * 0.7 + 60, 2), scale=(1e-4,) * 3)
        ease_all(o)


# ---------- Each game's own winner moment (17 Dec, Tom: "something more unique for each") ----------
# A backdrop under the live podium, over the game's own painted scene (--bg, darkened): the middle (x 420-1500,
# y 200-900) stays clear for the podium, names and characters; the action is along the top, the sides and the bottom.
# 150 frames; the last frames are calm, so the video can stop on them.

def tumble(o, f0, f1, p0, p1, spins=1.5):
    o.rotation_mode = 'XYZ'
    key(o, f0, location=p0, rotation_euler=(0, 0, 0))
    key(o, f1, location=p1, rotation_euler=(math.radians(360 * spins * 0.3), math.radians(360 * spins), math.radians(90 * spins)))
    ease_all(o, 'LINEAR')


def twinkles(n, box, depth, f0=0, f1=150, col='#FFF4E0', avoid=True):
    m = glow_mat('tw', col, 1.0)
    for i in range(n):
        while True:
            px, py = random.uniform(*box[0]), random.uniform(*box[1])
            if not avoid or not (420 < px < 1500 and 200 < py < 900):
                break
        bpy.ops.mesh.primitive_circle_add(vertices=12, radius=1, fill_type='TRIFAN', location=at(px, py, depth), rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(m); no_light(o)
        r = px_size(random.uniform(6, 12), depth); ph = random.uniform(0, 6.283); k = random.choice((2, 3))
        for f in range(f0, f1 + 1, 5):
            v = max(0.0, math.sin(k * f / 150 * 2 * math.pi + ph)) if f > f0 + 10 else 0
            key(o, f, scale=(r * v ** 2 + 1e-4,) * 3)
        ease_all(o, 'LINEAR')


def ring(name, loc, r, col, strength=0.9, thick=0.03):
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=thick, location=loc, rotation=(math.radians(90), 0, 0))
    o = bpy.context.object; o.name = name; o.data.materials.append(glow_mat(name, col, strength)); no_light(o)
    return o


def w_bluff():
    backdrop(a.bg); studio()
    folder, paper = mat('folder', '#D9B66F', 0.6), mat('paper', '#F4ECD8', 0.7)
    # case files burst from the bottom corners and flutter down the sides
    for i in range(22):
        side = -1 if i % 2 else 1
        o = rbox('file%d' % i, (0.62, 0.02, 0.46), (0, 0, 0), folder if i % 3 else paper, 0.03, None, sub=False)
        p0 = at(960 + side * 880, 1080, 1.5)
        v = Vector((-side * random.uniform(0.5, 2.5), -random.uniform(0, 1), random.uniform(6, 9)))
        fly(o, 20 + i, p0, v, random.randint(90, 120), 1.6, 0.35, 1.2, i)
    # a stamp block comes down at the top and leaves a gold seal
    blk = link('blk', None); blk.location = at(960, -400, 1)
    rbox('rubber', (1.2, 0.25, 0.9), (0, 0, 0), mat('rub', '#7A2A22', 0.6), 0.06, blk)
    rbox('wood', (1.35, 0.5, 1.05), (0, -0.37, 0), mat('wd', '#B07A45', 0.5), 0.12, blk)
    cyl('knob', 0.28, 0.6, (0, -0.85, 0), mat('kn', '#5A3A22', 0.4), (math.radians(90), 0, 0), 0.08, blk)
    blk.rotation_euler = (0, 0, 0)
    key(blk, 0, location=at(960, -400, 1)); key(blk, 12, location=at(960, 115, 0.2))
    key(blk, 15, location=at(960, 115, 0.35)); key(blk, 30, location=at(960, -500, 0.2)); ease_all(blk)
    gold = mat('seal', '#FFC83D', 0.25, 0.3)
    seal = cyl('seal', px_size(110, 0.6), 0.12, at(960, 115, 0.6), gold, bevel=0.04)
    inner = cyl('sealin', px_size(82, 0.5), 0.14, at(960, 115, 0.5), mat('sealin', '#F0A81E', 0.3, 0.3), bevel=0.03)
    sv = [(0, 0, 0)] + [((1 if k % 2 == 0 else 0.45) * math.sin(k * math.pi / 5), 0, (1 if k % 2 == 0 else 0.45) * math.cos(k * math.pi / 5)) for k in range(10)]
    me = bpy.data.meshes.new('star'); me.from_pydata(sv, [], [(0, 1 + k, 1 + (k + 1) % 10) for k in range(10)])
    st = link('star', me); st.location = at(960, 115, 0.4); st.data.materials.append(flat_mat('st', '#FFF4E0')); no_light(st)
    st.scale = (px_size(52, 0.4),) * 3
    for o in (seal, inner):
        pop_in(o, 14, 1.0, 1.3, 8)
    pop_in(st, 15, px_size(52, 0.4), 1.3, 8)
    flash('hit', at(960, 115, 0.3), '#FFE6A8', px_size(260, 0.3), 14, 10, 1.4)
    r = ring('shock', at(960, 115, 0.3), 1, '#FFE6A8', 1.0, 0.02)
    key(r, 13, scale=(0.001,) * 3); key(r, 30, scale=(px_size(420, 0.3),) * 3); key(r, 31, scale=(0.001,) * 3); ease_all(r)
    # the desk candle and lamp glow warmer
    for i, (px, py) in enumerate(((150, 950), (1770, 950))):
        g = flash('glow%d' % i, at(px, py, 3), '#FFB347', px_size(240, 3), 2, 150, 0.35)
        g.animation_data_clear(); g.scale = (px_size(240, 3),) * 3
        for f in range(0, 151, 6):
            key(g, f, scale=(px_size(240, 3) * (1 + 0.08 * math.sin(f * 0.9 + i)),) * 3)
        ease_all(g, 'LINEAR')
    twinkles(14, ((40, 1880), (30, 1050)), 2, 20)


def w_werewolf():
    backdrop(a.bg)
    # the painted wolf howls: rings ripple out of its head, the painted moon glows brighter, fireflies rise from the
    # village along the bottom and the sky fills with stars
    WX, WY = 735, 215
    for i in range(5):
        r = ring('howl%d' % i, at(WX, WY, 4.8), 1, '#E8E6FF', 2.2, 0.035)
        f = 20 + i * 16
        r.scale = (0.001,) * 3; r.keyframe_insert('scale', frame=f - 1)
        key(r, f, scale=(px_size(60, 4.8),) * 3); key(r, f + 45, scale=(px_size(700, 4.8),) * 3); key(r, f + 46, scale=(0.001,) * 3)
        ease_all(r)
    mg = flash('moonglow', at(1185, 120, 5), '#FFE6A8', px_size(300, 5), 2, 200, 0.6)
    mg.animation_data_clear()
    for f in range(0, 151, 10):
        key(mg, f, scale=(px_size(300, 5) * min(1, f / 40 + 0.2) * (1 + 0.05 * math.sin(f * 0.3)),) * 3)
    ease_all(mg, 'LINEAR')
    fly_m = glow_mat('ffly', '#FFD36B', 0.9)
    for i in range(34):
        x = random.choice((random.uniform(40, 400), random.uniform(1520, 1880), random.uniform(40, 1880)))
        y0 = random.uniform(950, 1070); depth = random.uniform(2, 4)
        bpy.ops.mesh.primitive_circle_add(vertices=16, radius=1, fill_type='TRIFAN', rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(fly_m); no_light(o)
        f0 = random.randint(10, 70); rr = px_size(random.uniform(10, 18), depth); ph = random.uniform(0, 6.283)
        top = y0 - random.uniform(80, 260) if 420 < x < 1500 else y0 - random.uniform(150, 600)
        o.scale = (1e-4,) * 3; o.keyframe_insert('scale', frame=f0 - 1)
        for f in range(f0, 151, 6):
            u = (f - f0) / (150 - f0)
            key(o, f, location=at(x + 30 * math.sin(f * 0.15 + ph), y0 + (top - y0) * u, depth), scale=(rr * (0.6 + 0.4 * abs(math.sin(f * 0.2 + ph))),) * 3)
        ease_all(o, 'LINEAR')
    twinkles(50, ((30, 1890), (20, 560)), 7, 10, col='#E8E6FF')


def w_pindrop():
    backdrop(a.bg); studio()
    G = 2.0; R = px_size(330, G); c = at(250, 900, G)
    globe = ball('globe', R, c, mat('sea', '#2B7BD6', 0.35, 0.2))
    land = mat('land', '#3FBF6A', 0.6)
    random.seed(8)
    for i in range(16):
        th, ph = random.uniform(0, 6.283), random.uniform(-1.1, 1.1)
        p = Vector((math.cos(ph) * math.cos(th), math.cos(ph) * math.sin(th), math.sin(ph))) * R * 0.93
        o = ball('land%d' % i, R * random.uniform(0.16, 0.3), p, land, globe); o.scale = (1, 1, 0.35)
        o.rotation_euler = Vector((0, 0, 1)).rotation_difference(p.normalized()).to_euler()
    globe.rotation_mode = 'XYZ'
    key(globe, 0, rotation_euler=(0, 0, 0)); key(globe, 150, rotation_euler=(0, 0, math.radians(140))); ease_all(globe, 'LINEAR')
    pin, dart = mat('pin', '#FF5A4E', 0.3), mat('dart', '#FFF4E0', 0.4)
    # six darts arc in from the right and land on the globe's face; a pin pops up and a little burst goes off
    hits = [(-0.55, 0.55), (-0.2, 0.75), (0.15, 0.5), (-0.7, 0.05), (0.1, 0.05), (-0.35, -0.35)]
    n = 0
    for i, (hx, hz) in enumerate(hits):
        hit = c + Vector((hx * R, -math.sqrt(max(0.05, 1 - hx * hx - hz * hz)) * R, hz * R))
        f = 18 + i * 12
        d = cyl('dart%d' % i, 0.05, 0.7, (0, 0, 0), dart, (0, math.radians(90), 0), 0.01)
        start = at(2100, 100 + i * 120, 1)
        key(d, f - 16, location=start); key(d, f, location=hit + Vector((0.3, -0.1, 0)))
        key(d, f + 3, location=hit + Vector((0.3, -0.1, 0)), scale=(1, 1, 1)); key(d, f + 6, scale=(0.001,) * 3)
        d.scale = (0.001,) * 3; d.keyframe_insert('scale', frame=f - 17); d.scale = (1, 1, 1); d.keyframe_insert('scale', frame=f - 16)
        ease_all(d, 'LINEAR')
        head = ball('pinh%d' % i, 0.13, hit + Vector((0, -0.35, 0.25)), pin)
        stem = cyl('pins%d' % i, 0.025, 0.35, hit + Vector((0, -0.18, 0.12)), dart, (math.radians(-35), 0, 0), 0.005)
        for o in (head, stem):
            pop_in(o, f + 1, 1.0, 1.4, 8)
        n = burst(n, 10, hit + Vector((0, -0.4, 0.3)), f + 1, chips(), (1.5, 3.5), (25, 40), 1.2)
    # pins rain on the right side too, little fireworks of them
    for i in range(3):
        n = burst(n, 26, at(1700 + i * 40, 160 + i * 300, 2), 30 + i * 22, chips(), (2, 5), (40, 60))
    twinkles(12, ((1500, 1880), (40, 1040)), 3, 10)


def w_grid():
    backdrop(a.bg); studio()
    mb, my = bubble_mats(); tx = mat('ink', '#0D2A4D', 0.5)
    letters = 'WINNER'
    sp = 165
    objs = []
    for i, ch in enumerate(letters):
        x = 960 + (i - 2.5) * sp; y = 120
        o = bubble('L%d' % i, ch, px_size(70, 0.5), at(x, y, 0.5), my, tx)
        f0 = 4 + i * 5
        key(o, f0 - 1, location=at(x, -300, 0.5)); key(o, f0 + 9, location=at(x, y + 12, 0.5), scale=(1.12, 0.7, 0.82))
        key(o, f0 + 14, location=at(x, y - 8, 0.5), scale=(0.96, 0.8, 0.96)); key(o, f0 + 19, location=at(x, y, 0.5), scale=(1, 0.8, 0.92))
        for f in range(f0 + 24, 112, 8):
            key(o, f, location=at(x, y + 6 * math.sin(f * 0.35 + i), 0.5))
        key(o, 112 + i * 3, scale=(1, 0.8, 0.92)); key(o, 116 + i * 3, scale=(1.35, 1.1, 1.25)); key(o, 119 + i * 3, scale=(0.001,) * 3)
        ease_all(o); objs.append((x, y, 119 + i * 3))
    n = 0
    for i, (x, y, f) in enumerate(objs):
        flash('pop%d' % i, at(x, y, 0.4), '#FFF4E0', px_size(140, 0.4), f - 1, 8, 1.2)
        n = burst(n, 12, at(x, y, 0.4), f - 1, chips(), (2, 4), (30, 45), 1.0)
    # bubbles float up both sides the whole time
    random.seed(3)
    for i in range(16):
        side = i % 2; x = random.uniform(60, 330) if side == 0 else random.uniform(1590, 1860)
        depth = random.uniform(1.5, 3.5)
        o = bubble('s%d' % i, random.choice('TRAILWORDS'), px_size(random.uniform(40, 70), depth), at(x, 1200, depth), my if i % 5 == 0 else mb, tx)
        f0 = random.randint(0, 60)
        key(o, f0, location=at(x, 1200, depth)); key(o, f0 + 110, location=at(x + random.uniform(-60, 60), -150, depth)); ease_all(o, 'LINEAR')


def w_potato():
    backdrop(a.bg); studio()
    # a fuse burns along the bottom from the left to a bomb in the bottom right; the bomb pops into fireworks
    rope = mat('rope', '#C9A26B', 0.7)
    pts = [(80 + i * 60, 1000 + 18 * math.sin(i * 0.8)) for i in range(28)]
    pts = [p for p in pts if p[0] < 1700]
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        a0, a1 = at(x0, y0, 1), at(x1, y1, 1)
        mid = (a0 + a1) / 2; L = (a1 - a0).length; ang = math.atan2((a1 - a0).z, (a1 - a0).x)
        s = cyl('rope%d' % i, 0.035, L * 1.05, mid, rope, (0, math.radians(90) - ang, 0), 0.01)
        f = 4 + i * 2
        key(s, f, scale=(1, 1, 1)); key(s, f + 2, scale=(0.001,) * 3); ease_all(s, 'CONSTANT')
    spark = flash('spark', at(80, 1000, 0.9), '#FFD27A', px_size(60, 0.9), 2, 200, 1.6)
    spark.animation_data_clear(); spark.scale = (px_size(60, 0.9),) * 3
    for i, (x, y) in enumerate(pts):
        f = 4 + i * 2
        key(spark, f, location=at(x, y, 0.9), scale=(px_size(60 + 20 * (i % 2), 0.9),) * 3)
    key(spark, 62, scale=(0.001,) * 3); ease_all(spark, 'LINEAR')
    bomb = ball('bomb', px_size(110, 1), at(1760, 960, 1), mat('bomb', '#1E1E2A', 0.3, 0.2))
    cyl('cap', px_size(30, 1), 0.3, at(1760, 850, 1), mat('cap', '#55566A', 0.4), (0, 0, 0), 0.02, bomb).location = (0, 0, px_size(110, 1) * 0.98)
    for f in range(40, 60, 2):
        key(bomb, f, scale=(1 + 0.06 * (f % 4 == 0),) * 3, location=at(1760 + random.uniform(-6, 6), 960, 1))
    key(bomb, 60, scale=(1.25,) * 3); key(bomb, 62, scale=(0.001,) * 3)
    ease_all(bomb, 'LINEAR')
    flash('boom', at(1760, 960, 0.8), '#FFF4E0', px_size(600, 0.8), 61, 14, 1.6)
    rays('boomr', at(1760, 960, 1.2), 1, '#FFB347', 0.2, 14, 0.12).scale = (0.001,) * 3
    r = bpy.data.objects['boomr']; key(r, 60, scale=(0.001,) * 3); key(r, 66, scale=(px_size(800, 1.2),) * 3); key(r, 90, scale=(0.001,) * 3); ease_all(r)
    n = burst(0, 40, at(1760, 960, 0.8), 61, chips(), (4, 9), (50, 80))
    # fireworks in the top corners after the pop
    for i, (px, py, f) in enumerate(((240, 200, 72), (1680, 180, 82), (360, 120, 96), (1560, 300, 106))):
        flash('fw%d' % i, at(px, py, 3), ('#FF8377', '#2ED3B7', '#FFC83D', '#FFF4E0')[i], px_size(160, 3), f, 10, 1.2)
        n = burst(n, 24, at(px, py, 3), f, chips(), (3, 6), (40, 55), 1.4)
    # smoke puffs drift up from where the bomb was
    smoke = glow_mat('smoke', '#CFC6B8', 0.08)
    for i in range(8):
        bpy.ops.mesh.primitive_circle_add(vertices=24, radius=1, fill_type='TRIFAN', rotation=(math.radians(90), 0, 0))
        o = bpy.context.object; o.data.materials.append(smoke); no_light(o)
        x = 1760 + random.uniform(-80, 80)
        key(o, 62, location=at(x, 960, 1.5), scale=(1e-4,) * 3)
        key(o, 120, location=at(x + random.uniform(-100, 40), 600, 1.5), scale=(px_size(random.uniform(90, 160), 1.5),) * 3)
        key(o, 150, scale=(1e-4,) * 3); ease_all(o)


def card_flip(name, loc, size, front, back, f, txt=None, tm=None, tsize=None):
    """A card that turns over on its vertical axis at frame f: front face, then back face (with txt on it)."""
    piv = link(name, None); piv.location = loc; piv.rotation_mode = 'XYZ'
    w, h = size
    rbox(name + 'f', (w, 0.04, h), (0, -0.025, 0), front, 0.04, piv, sub=False)
    rbox(name + 'b', (w, 0.04, h), (0, 0.025, 0), back, 0.04, piv, sub=False)
    if txt:
        t = word(name + 't', txt, tsize or h * 0.5, (0, 0.06, 0), tm, 0.02); t.parent = piv
        t.location = (0, 0.06, -h * 0.17); t.rotation_euler = (math.radians(90), 0, math.radians(180))
    key(piv, f - 1, rotation_euler=(0, 0, 0)); key(piv, f + 8, rotation_euler=(0, 0, math.radians(180))); ease_all(piv)
    return piv


def w_bowl():
    backdrop(a.bg); studio()
    glass = mat('glass', '#CFE8FF', 0.08, 0.0, 0.35)
    jar = link('jar', None); jar.location = at(230, 900, 1.5); jar.rotation_mode = 'XYZ'
    cyl('body', 0.75, 1.5, (0, 0, 0), glass, (0, 0, 0), 0.1, jar)
    cyl('lid', 0.8, 0.18, (0, 0, 0.82), mat('lid', '#FF5A4E', 0.4), (0, 0, 0), 0.05, jar)
    key(jar, 6, rotation_euler=(0, 0, 0)); key(jar, 22, rotation_euler=(0, math.radians(68), 0)); ease_all(jar)
    lid = bpy.data.objects['lid']
    key(lid, 20, location=(0, 0, 0.82)); key(lid, 40, location=(0.6, -0.5, 3.0)); ease_all(lid)
    slipm = [mat('s%d' % i, h, 0.7) for i, h in enumerate(('#FFF4E0', '#FFE9B8', '#E8F6FF', '#FFE0DA'))]
    mouth = at(330, 760, 1.4)
    for i in range(60):
        o = rbox('slip%d' % i, (0.34, 0.015, 0.2), (0, 0, 0), slipm[i % 4], 0.01, None, sub=False)
        if i < 30:
            v = Vector((random.uniform(2, 6), -random.uniform(0, 1.5), random.uniform(2, 6)))
            fly(o, 22 + i, mouth.copy(), v, random.randint(70, 110), 1.8, 0.3, 1.4, i)
        else:
            x = random.choice((random.uniform(60, 400), random.uniform(1520, 1860), random.uniform(500, 1420)))
            fly(o, 30 + (i - 30) * 2, at(x, -60, 1.5), Vector((random.uniform(-0.5, 0.5), 0, 0)), random.randint(90, 115), 1.1, 0.5, 1.0, i)
    twinkles(14, ((40, 1880), (30, 1050)), 2, 20)


def w_charades():
    backdrop(a.bg); studio()
    red = mat('velvet', '#8E0E24', 0.8, 0.8)
    for side in (-1, 1):
        cur = link('cur%d' % side, None); cur.location = at(960, 540, 0.3)
        for k in range(9):
            cyl('fold%d_%d' % (side, k), 0.3, 12, (side * (0.25 + k * 0.42), (k % 2) * 0.12, 0), red, (0, 0, 0), 0, cur, 24)
        key(cur, 0, location=at(960, 540, 0.3)); key(cur, 28, location=at(960 + side * 720, 540, 0.3)); ease_all(cur)
    # gold rail along the top
    rbox('rail', (30, 0.3, 0.35), at(960, 25, 0.25), mat('rail', '#FFC83D', 0.3, 0.4), 0.1, None, sub=False)
    for i, x in enumerate((360, 1560)):
        b = beam_blade('spot%d' % i, at(x, -100, 3), px_size(1400, 3), '#FFE6A8', 0.12, 0.05)
        hit = math.degrees(math.atan2(960 - x, 700))
        b.rotation_euler = (0, math.radians(90 - hit), 0)
        b.scale = (0.001,) * 3; b.keyframe_insert('scale', frame=25); key(b, 34, scale=(px_size(1400, 3),) * 3); ease_all(b)
    rose, stem = mat('rose', '#E8304A', 0.45, 0.3), mat('stem', '#2F8F46', 0.6)
    for i in range(16):
        side = -1 if i % 2 else 1
        r = link('rose%d' % i, None)
        ball('rh%d' % i, 0.16, (0, 0, 0.32), rose, r)
        cyl('rs%d' % i, 0.025, 0.6, (0, 0, 0), stem, (0, 0, 0), 0.005, r)
        fly(r, 34 + i * 4, at(960 + side * 700, 1150, 0.1), Vector((-side * random.uniform(1.5, 3.5), -0.5, random.uniform(7, 9))), random.randint(60, 90), 3.0, 0.1, 0.8, i)
    twinkles(16, ((40, 1880), (30, 1050)), 2, 30)


def w_shade():
    backdrop(a.bg); studio()
    cols = ['#FF5A4E', '#FFC83D', '#2ED3B7', '#4F7CFF', '#B45CFF', '#FF8FC7', '#7BE04A', '#FF9A3D']
    ms = [mat('p%d' % i, c, 0.25, 0.2) for i, c in enumerate(cols)]
    corners = [(120, 120), (1800, 120), (120, 980), (1800, 980)]
    for ci, (cx, cy) in enumerate(corners):
        for j in range(5):
            m = ms[(ci * 2 + j) % len(ms)]
            o = ball('blob%d_%d' % (ci, j), px_size(random.uniform(45, 85), 1), at(cx, cy, 1), m)
            tx, ty = cx + random.uniform(-120, 120) + (60 if cx < 960 else -60), cy + random.uniform(-100, 100) + (40 if cy < 540 else -40)
            f = 6 + ci * 7 + j * 3
            o.scale = (0.001,) * 3; o.keyframe_insert('scale', frame=f - 1)
            key(o, f, location=at(cx + (-200 if cx < 960 else 200), cy + (-200 if cy < 540 else 200), 1), scale=(0.5, 0.5, 0.5))
            key(o, f + 7, location=at(tx, ty, 1), scale=(1.9, 0.15, 1.2)); key(o, f + 12, scale=(1.6, 0.12, 1.05))
            ease_all(o)
    # two fans of colour swatches open at the bottom corners
    for side in (-1, 1):
        piv = at(960 + side * 760, 1060, 0.6)
        for k, m in enumerate(ms):
            p = link('fan%d_%d' % (side, k), None); p.location = piv; p.rotation_mode = 'XYZ'
            c = rbox('sw%d_%d' % (side, k), (0.35, 0.03, 1.6), (0, -k * 0.03, 0.8), m, 0.05, p, sub=False)
            key(p, 30, rotation_euler=(0, 0, 0)); key(p, 50 + k * 2, rotation_euler=(0, math.radians(side * (-70 + k * 20)), 0)); ease_all(p)
    twinkles(16, ((40, 1880), (30, 1050)), 2, 40)


def w_sound():
    backdrop(a.bg); studio()
    cab, cone, rim = mat('cab', '#26222E', 0.5), mat('cone', '#3A3846', 0.4), mat('rim', '#FFC83D', 0.3, 0.3)
    for side in (-1, 1):
        x = 960 + side * 760
        rbox('cab%d' % side, (1.6, 1.2, 3.6), at(x, 640, 1.8), cab, 0.12)
        for k, (py, r) in enumerate(((470, 0.55), (760, 0.42))):
            c = cyl('cone%d_%d' % (side, k), r, 0.2, at(x, py, 1.1), cone, bevel=0.06)
            cyl('rim%d_%d' % (side, k), r * 1.12, 0.1, at(x, py, 1.15), rim, bevel=0.03)
            for f in range(0, 151, 10):
                key(c, f, scale=(1, 1, 1)); key(c, f + 3, scale=(1.08, 1.08, 1.6))
            ease_all(c)
            for j in range(6):
                rg = ring('wave%d_%d_%d' % (side, k, j), at(x, py, 1.0), 1, '#FFE6A8', 1.4, 0.03)
                f = 6 + j * 22 + k * 10
                rg.scale = (0.001,) * 3; rg.keyframe_insert('scale', frame=f - 1)
                key(rg, f, scale=(px_size(80, 1.0),) * 3); key(rg, f + 26, scale=(px_size(420, 1.0),) * 3); key(rg, f + 27, scale=(0.001,) * 3)
                ease_all(rg)
    note = mat('note', '#FFF4E0', 0.4)
    for i in range(18):
        side = -1 if i % 2 else 1
        n = link('note%d' % i, None)
        ball('nh%d' % i, 0.14, (0, 0, 0), note, n).scale = (1.25, 1, 0.9)
        cyl('ns%d' % i, 0.022, 0.55, (0.15, 0, 0.27), note, (0, 0, 0), 0.005, n)
        x = 960 + side * random.uniform(560, 860); f0 = 8 + i * 6
        n.scale = (0.001,) * 3; n.keyframe_insert('scale', frame=f0 - 1)
        key(n, f0, location=at(x, 700, 1.2), scale=(1, 1, 1)); key(n, f0 + 60, location=at(x + side * random.uniform(-80, 80), 80, 1.2), scale=(1, 1, 1))
        key(n, f0 + 70, scale=(0.001,) * 3); ease_all(n)


def w_spin():
    backdrop(a.bg); studio()
    bulb = mat('bulb', '#FFE6A8', 0.2); glow = glow_mat('bglow', '#FFC83D', 1.4)
    pts = []
    for i in range(24):
        pts.append((40 + i * 1840 / 23, 30))
        pts.append((40 + i * 1840 / 23, 1050))
    for i in range(1, 13):
        pts.append((30, 30 + i * 1020 / 13)); pts.append((1890, 30 + i * 1020 / 13))
    for i, (px, py) in enumerate(pts):
        ball('bulb%d' % i, px_size(11, 1), at(px, py, 1), bulb)
        bpy.ops.mesh.primitive_circle_add(vertices=16, radius=1, fill_type='TRIFAN', location=at(px, py, 0.9), rotation=(math.radians(90), 0, 0))
        g = bpy.context.object; g.data.materials.append(glow); no_light(g)
        ph = (px + py) / 300.0
        for f in range(0, 151, 3):
            on = 1.0 if (int(f / 3 + ph * 4) % 4 == 0 or f > 120) else 0.15
            key(g, f, scale=(px_size(34 * on, 0.9) + 1e-4,) * 3)
        ease_all(g, 'CONSTANT')
    tile, tb = mat('tile', '#2E3A8C', 0.4), mat('tileb', '#FFF4E0', 0.4)
    ink = mat('tink', '#0D2A4D', 0.5)
    for i, ch in enumerate('WINNER'):
        card_flip('t%d' % i, at(960 + (i - 2.5) * 150, 120, 0.6), (0.55, 0.75), tile, tb, 20 + i * 8, ch, ink, 0.55)
    twinkles(10, ((80, 1840), (80, 1000)), 3, 40)


def w_trivia():
    backdrop(a.bg); studio()
    blue, gold = mat('cb', '#1E3FA8', 0.45), mat('cg', '#FFC83D', 0.3, 0.3)
    ink = mat('cink', '#3A2400', 0.5)
    vals = ['100', '200', '300', '400', '500']
    k = 0
    for col, x in enumerate((140, 330, 1590, 1780)):
        for r, y in enumerate((170, 370, 570, 770, 970)):
            card_flip('c%d_%d' % (col, r), at(x, y, 1.2), (0.85, 0.62), blue, gold, 10 + (r * 4 + (col if col < 2 else 3 - col) * 9), vals[r], ink, 0.34)
            k += 1
    n = 0
    for i, (px, py, f) in enumerate(((240, 60, 60), (1680, 60, 70), (960, 40, 80))):
        flash('tf%d' % i, at(px, py, 2), '#FFE6A8', px_size(160, 2), f, 10, 1.2)
        n = burst(n, 20, at(px, py, 2), f, chips(), (3, 6), (40, 55), 1.4)
    twinkles(12, ((40, 1880), (30, 1050)), 2, 40)


def star_mesh(name, loc, size, m):
    sv = [(0, 0, 0)] + [((1 if k % 2 == 0 else 0.45) * math.sin(k * math.pi / 5), 0, (1 if k % 2 == 0 else 0.45) * math.cos(k * math.pi / 5)) for k in range(10)]
    me = bpy.data.meshes.new(name); me.from_pydata(sv, [], [(0, 1 + k, 1 + (k + 1) % 10) for k in range(10)])
    st = link(name, me); st.location = loc; st.data.materials.append(m); no_light(st); st.scale = (size,) * 3
    return st


def stroke(name, pts, depth, width, m, f0, f1):
    """A line drawn on over time (a curve whose end grows from f0 to f1)."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = width; cu.bevel_resolution = 4
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts):
        p = at(x, y, depth); sp.points[i].co = (p.x, p.y, p.z, 1)
    cu.use_fill_caps = True
    o = link(name, cu); o.data.materials.append(m)
    cu.bevel_factor_end = 0.0; cu.keyframe_insert('bevel_factor_end', frame=f0)
    cu.bevel_factor_end = 1.0; cu.keyframe_insert('bevel_factor_end', frame=f1)
    return o


def trophy(name, loc, s, m):
    t = link(name, None); t.location = loc
    cyl(name + 'cup', 0.5 * s, 0.7 * s, (0, 0, 0.35 * s), m, (0, 0, 0), 0.08 * s, t)
    cyl(name + 'stem', 0.1 * s, 0.4 * s, (0, 0, -0.2 * s), m, (0, 0, 0), 0.02 * s, t)
    rbox(name + 'base', (0.8 * s, 0.5 * s, 0.18 * s), (0, 0, -0.45 * s), m, 0.05 * s, t, sub=False)
    for side in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.22 * s, minor_radius=0.05 * s, location=(side * 0.55 * s, 0, 0.4 * s), rotation=(math.radians(90), 0, 0))
        h = bpy.context.object; h.data.materials.append(m); h.parent = t
    return t


def w_bracket():
    backdrop(a.bg); studio()
    dim, hot = mat('bkdim', '#3B3F94', 0.5), flat_mat('bkhot', '#FFC83D', 1.6)
    W = 0.035
    for side in (-1, 1):
        X = lambda x: x if side < 0 else 1920 - x
        rows = [180, 380, 580, 780, 980]
        paths = []
        for y in rows:
            paths.append([(X(30), y), (X(170), y)])
        paths += [[(X(170), 180), (X(170), 380)], [(X(170), 580), (X(170), 780)], [(X(170), 280), (X(290), 280)], [(X(170), 680), (X(290), 680)],
                  [(X(290), 280), (X(290), 680)], [(X(290), 480), (X(380), 480)], [(X(380), 480), (X(380), 100)], [(X(380), 100), (X(860), 100)]]
        for i, pts in enumerate(paths):
            stroke('d%d_%d' % (side, i), pts, 1, W, dim, 0, 1)
            stroke('h%d_%d' % (side, i), pts, 0.95, W * 1.3, hot, 6 + i * 5, 14 + i * 5)
    cup = trophy('cup', at(960, 105, 0.6), 0.55, mat('gold', '#FFC83D', 0.2, 0.5))
    pop_in(cup, 66, 1.0, 1.3, 10)
    flash('cupf', at(960, 105, 0.5), '#FFE6A8', px_size(260, 0.5), 66, 12, 1.4)
    burst(0, 40, at(960, 105, 0.5), 66, chips(), (3, 7), (50, 70))
    twinkles(14, ((40, 1880), (30, 1050)), 2, 40)


def w_crowd():
    backdrop(a.bg); studio()
    sil = mat('sil', '#15132A', 0.7)
    phone = glow_mat('phone', '#E8F6FF', 1.4)
    random.seed(4)
    for i in range(22):
        x = 40 + i * 88 + random.uniform(-15, 15); depth = random.choice((0.8, 1.2))
        p = link('fan%d' % i, None)
        ball('hd%d' % i, 0.32, (0, 0, 0.5), sil, p)
        rbox('bd%d' % i, (1.0, 0.5, 0.9), (0, 0, -0.25), sil, 0.3, p)
        y = 1080 + random.uniform(-10, 30); ph = random.uniform(0, 6.28)
        for f in range(0, 151, 5):
            key(p, f, location=at(x, y - 40 * max(0, math.sin(f * 0.32 + ph)), depth))
        ease_all(p, 'LINEAR')
        if i % 2 == 0:
            arm = rbox('arm%d' % i, (0.12, 0.12, 0.9), (0.4, 0, 0.9), sil, 0.05, p, sub=False)
            bpy.ops.mesh.primitive_plane_add(size=1, location=(0.4, -0.1, 1.42), rotation=(math.radians(90), 0, 0))
            g = bpy.context.object; g.data.materials.append(phone); no_light(g); g.parent = p; g.scale = (0.18, 0.32, 1)
            for f in range(0, 151, 4):
                key(g, f, scale=((0.18, 0.32, 1) if (f // 4 + i) % 7 else (0.4, 0.6, 1)))
            ease_all(g, 'CONSTANT')
    for i in range(30):
        px = random.choice((random.uniform(40, 400), random.uniform(1520, 1880)))
        flash('cam%d' % i, at(px, random.uniform(700, 980), 2), '#FFFFFF', px_size(50, 2), random.randint(10, 140), 4, 1.6)
    burst(0, 30, at(200, 1080, 1), 20, chips(), (4, 8), (50, 70)); burst(30, 30, at(1720, 1080, 1), 26, chips(), (4, 8), (50, 70))


def pencil(name, s=1.0, col='#FFC83D'):
    p = link(name, None)
    cyl(name + 'b', 0.12 * s, 1.4 * s, (0, 0, 0), mat(name + 'm', col, 0.4), (0, math.radians(90), 0), 0.01, p, 6)
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.12 * s, depth=0.3 * s, location=(0.85 * s, 0, 0), rotation=(0, math.radians(90), 0))
    c = bpy.context.object; c.data.materials.append(mat(name + 'w', '#F2D2A0', 0.6)); c.parent = p
    cyl(name + 'e', 0.12 * s, 0.22 * s, (-0.8 * s, 0, 0), mat(name + 'p', '#FF8FC7', 0.6), (0, math.radians(90), 0), 0.02, p, 24)
    return p


def w_dash():
    backdrop(a.bg); studio()
    trail = [flat_mat('tr%d' % i, c, 1.3) for i, c in enumerate(('#FFC83D', '#2ED3B7', '#FF8377'))]
    lanes = [(0, 120, 1), (1, 990, -1), (2, 60, -1)]
    for k, (ci, y, dirn) in enumerate(lanes):
        xs = list(range(-100, 2050, 40)) if dirn > 0 else list(range(2020, -130, -40))
        pts = [(x, y + 45 * math.sin(x / 70.0 + k) + (60 * math.sin(x / 230.0) if k == 1 else 0)) for x in xs]
        f0 = 6 + k * 22; f1 = f0 + 40
        stroke('trail%d' % k, pts, 0.8, 0.03, trail[ci], f0, f1)
        p = pencil('pen%d' % k, 1.1, ('#FFC83D', '#2ED3B7', '#FF8377')[ci])
        p.rotation_mode = 'XYZ'
        for j in range(0, 41, 2):
            u = j / 40; idx = min(len(pts) - 1, int(u * (len(pts) - 1)))
            x, yy = pts[idx]
            key(p, f0 + j, location=at(x, yy, 0.75) + Vector((0, 0, 0.2)), rotation_euler=(0, math.radians(-30 if dirn > 0 else 210), 0))
        p.scale = (0.001,) * 3; p.keyframe_insert('scale', frame=f0 - 1); key(p, f0, scale=(1, 1, 1)); key(p, f1, scale=(1, 1, 1)); key(p, f1 + 4, scale=(0.001,) * 3)
        ease_all(p, 'LINEAR')
    # scribble streamers spiral down the sides
    for side in (-1, 1):
        pts = [(960 + side * (820 + 60 * math.cos(t * 0.5)), 80 + t * 9) for t in range(0, 100)]
        stroke('sc%d' % side, pts, 1.2, 0.025, trail[(side + 1) // 2 + 1], 60, 120)
    twinkles(14, ((40, 1880), (30, 1050)), 2, 30)


def goat(name):
    # 17 Dec (Tom: they read as ducks/sheep): a tan goat with a long snout, swept-back horns, floppy ears,
    # a beard, a perky tail and thin legs with dark hooves.
    g = link(name, None)
    coat, face, dark = mat(name + 'c', '#9C6A3A', 0.8, 0.2), mat(name + 'f', '#E9D6B8', 0.8, 0.2), mat(name + 'd', '#2E241F', 0.5)
    horn, pink = mat(name + 'h', '#8A7358', 0.45), mat(name + 'n', '#D98C8C', 0.6)
    rbox(name + 'body', (1.25, 0.6, 0.62), (0, 0, 0), coat, 0.26, g)
    rbox(name + 'neck', (0.32, 0.3, 0.6), (0.6, 0, 0.36), coat, 0.14, g)  # rbox bakes its spot in, so no tilt
    hd = ball(name + 'head', 0.26, (0.82, 0, 0.62), face, g); hd.scale = (1.15, 0.85, 0.95)
    sn = ball(name + 'snout', 0.17, (1.07, 0, 0.52), face, g); sn.scale = (1.3, 0.85, 0.8)
    ball(name + 'nose', 0.06, (1.28, 0, 0.55), pink, g)
    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=0.07, depth=0.24, location=(1.03, 0, 0.3), rotation=(math.radians(180), 0, 0))
    b = bpy.context.object; b.data.materials.append(face); b.parent = g
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.06, depth=0.22, location=(-0.66, 0, 0.36), rotation=(0, math.radians(-40), 0))
    t = bpy.context.object; t.data.materials.append(coat); t.parent = g
    for s in (-1, 1):
        for k, (dx, dz, ang, r, d) in enumerate(((0.0, 0.0, -30, 0.085, 0.3), (-0.16, 0.12, -85, 0.06, 0.28))):
            bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=r, depth=d, location=(0.74 + dx, s * 0.11, 0.92 + dz), rotation=(0, math.radians(ang), 0))
            h = bpy.context.object; h.data.materials.append(horn); h.parent = g
        e = ball(name + 'ear%d' % s, 0.1, (0.64, s * 0.26, 0.6), coat, g); e.scale = (1.4, 0.6, 0.45); e.rotation_euler = (s * math.radians(25), 0, 0)
        ball(name + 'eye%d' % s, 0.045, (0.98, s * 0.17, 0.72), dark, g)
    for lx in (-0.42, 0.42):
        for ly in (-0.2, 0.2):
            cyl(name + 'leg', 0.055, 0.5, (lx, ly, -0.5), coat, (0, 0, 0), 0.02, g, 12)
            cyl(name + 'hoof', 0.065, 0.1, (lx, ly, -0.76), dark, (0, 0, 0), 0.02, g, 12)
    return g


def w_ducks():
    backdrop(a.bg); studio()
    spots = [(420, 860), (1500, 860), (900, 930)]
    for i, (x, y) in enumerate(spots):
        g = goat('goat%d' % i); g.rotation_mode = 'XYZ'
        f0 = 4 + i * 14; land = f0 + 26
        # stand side-on to the camera (it looks down +y), facing the middle; tumble end over end in flight
        up = (0, 0, math.radians(180 if x > 1200 else 0))
        key(g, f0, location=at(x + (-600 if x < 960 else 600 if x > 1200 else 0), 1300, 1), rotation_euler=(0, math.radians(-340), up[2]))
        key(g, f0 + 13, location=at(x, y - 380, 1), rotation_euler=(0, math.radians(-170), up[2]))
        key(g, land, location=at(x, y, 1), rotation_euler=up, scale=(1, 1, 1))
        key(g, land + 3, scale=(1.15, 1.15, 0.8)); key(g, land + 7, scale=(1, 1, 1))
        for f in range(land + 10, 151, 10):
            key(g, f, location=at(x, y - (25 if (f // 10) % 2 else 0), 1))
        ease_all(g)
        flash('dust%d' % i, at(x, y + 40, 0.9), '#E8DCC8', px_size(200, 0.9), land, 10, 0.5)
    crown = link('crown', None); gold = mat('cr', '#FFC83D', 0.2, 0.5)
    cyl('band', 0.32, 0.22, (0, 0, 0), gold, (0, 0, 0), 0.03, crown)
    for k in range(5):
        a_ = k * 2 * math.pi / 5
        bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.09, depth=0.3, location=(0.3 * math.cos(a_), 0.3 * math.sin(a_), 0.22))
        c = bpy.context.object; c.data.materials.append(gold); c.parent = crown
    gx, gy = spots[2]
    key(crown, 60, location=at(gx + 175, -150, 0.9)); key(crown, 78, location=at(gx + 175, gy - 165, 0.9)); ease_all(crown)
    flash('crownf', at(gx + 175, gy - 170, 0.8), '#FFE6A8', px_size(220, 0.8), 78, 12, 1.3)
    burst(0, 36, at(gx + 175, gy - 170, 0.8), 78, chips(), (3, 6), (40, 60))
    twinkles(12, ((40, 1880), (30, 800)), 2, 40)


def thumb(name, m):
    h = link(name, None)
    rbox(name + 'fist', (0.6, 0.45, 0.55), (0, 0, 0), m, 0.18, h)
    rbox(name + 'th', (0.2, 0.2, 0.5), (-0.18, 0, 0.42), m, 0.09, h)
    rbox(name + 'cuff', (0.5, 0.42, 0.4), (0.05, 0, -0.45), m, 0.12, h)
    return h


def w_faker():
    backdrop(a.bg); studio()
    skins = [mat('sk%d' % i, c, 0.6) for i, c in enumerate(('#F2C9A0', '#C98E62', '#8D5A3B', '#E0B088', '#6B4128'))]
    xs = [70, 200, 330, 1590, 1720, 1850, 560, 760, 1160, 1360]
    for i, x in enumerate(xs):
        h = thumb('hand%d' % i, skins[i % 5]); h.rotation_mode = 'XYZ'
        y = 1000 if 420 < x < 1500 else random.uniform(900, 1000)
        f0 = 5 + i * 3
        key(h, f0, location=at(x, 1300, 1.2), rotation_euler=(0, math.radians(random.uniform(-15, 15)), 0))
        key(h, f0 + 12, location=at(x, y, 1.2))
        for f in range(f0 + 16, 151, 9):
            key(h, f, rotation_euler=(0, math.radians(8 * math.sin(f * 0.4 + i)), 0))
        ease_all(h)
    g = thumb('gold', mat('goldh', '#FFC83D', 0.2, 0.5)); g.rotation_mode = 'XYZ'
    key(g, 40, location=at(1740, 1400, 0.4), scale=(1.6, 1.6, 1.6)); key(g, 60, location=at(1740, 640, 0.4)); key(g, 66, location=at(1740, 660, 0.4))
    for f in range(70, 151, 10):
        key(g, f, rotation_euler=(0, math.radians(6 * math.sin(f * 0.3)), 0))
    ease_all(g)
    r = rays('grays', at(1740, 600, 1.5), 1, '#FFD27A', 0.18, 14, 0.12)
    key(r, 58, scale=(0.001,) * 3, rotation_euler=(0, 0, 0)); key(r, 66, scale=(px_size(500, 1.5),) * 3); key(r, 150, scale=(px_size(500, 1.5),) * 3, rotation_euler=(0, math.radians(40), 0)); ease_all(r)
    burst(0, 30, at(1740, 600, 0.4), 62, chips(), (3, 6), (40, 60))
    twinkles(12, ((40, 1880), (30, 700)), 2, 40)


def mark_tile(name, loc, f, s=0.6):
    """A tile with a red cross that turns over to a green, then gold, check."""
    red, green, gold, white = mat(name + 'r', '#E0483F', 0.4), mat(name + 'g', '#2FB15F', 0.4), mat(name + 'y', '#FFC83D', 0.25, 0.4), flat_mat(name + 'w', '#FFFFFF')
    piv = link(name, None); piv.location = loc; piv.rotation_mode = 'XYZ'
    rbox(name + 'f', (s, 0.06, s), (0, -0.04, 0), red, 0.08, piv, sub=False)
    back = rbox(name + 'b', (s, 0.06, s), (0, 0.04, 0), green, 0.08, piv, sub=False)
    for k in (-1, 1):
        x = rbox(name + 'x%d' % k, (s * 0.7, 0.02, s * 0.14), (0, -0.09, 0), white, 0.02, piv, sub=False); x.rotation_euler = (0, math.radians(45 * k), 0)
    c1 = rbox(name + 'c1', (s * 0.3, 0.02, s * 0.13), (s * 0.156, 0.09, -s * 0.094), white, 0.02, piv, sub=False); c1.rotation_euler = (0, math.radians(-45), 0)
    c2 = rbox(name + 'c2', (s * 0.6, 0.02, s * 0.13), (-s * 0.143, 0.09, s * 0.03), white, 0.02, piv, sub=False); c2.rotation_euler = (0, math.radians(50), 0)
    key(piv, f - 1, rotation_euler=(0, 0, 0)); key(piv, f + 8, rotation_euler=(0, 0, math.radians(180))); ease_all(piv)
    gb = rbox(name + 'gb', (s * 1.02, 0.05, s * 1.02), (0, 0.11, 0), gold, 0.08, piv, sub=False)
    gb.scale = (0.001,) * 3; gb.keyframe_insert('scale', frame=f + 40); key(gb, f + 46, scale=(1, 1, 1)); ease_all(gb)
    for o in (c1, c2):
        o.location.y = 0.14
    return piv


def w_fib():
    backdrop(a.bg); studio()
    k = 0
    for x in (110, 280, 1640, 1810):
        for y in (150, 360, 570, 780, 990):
            mark_tile('mt%d' % k, at(x, y, 1.2), 10 + ((y - 150) // 210) * 6 + (0 if x in (110, 1810) else 3)); k += 1
    for x in (480, 680, 880, 1040, 1240, 1440):
        mark_tile('mt%d' % k, at(x, 1010, 1.2), 30 + k % 6 * 3, 0.5); k += 1
    burst(0, 30, at(960, 60, 1), 70, chips(), (3, 7), (50, 70))
    twinkles(10, ((40, 1880), (30, 1050)), 2, 40)


def w_funny():
    backdrop(a.bg); studio()
    cols = ['#FF5A4E', '#FFC83D', '#2ED3B7', '#FF8FC7', '#8E7CFF']
    for i in range(7):
        x = 140 + i * 273; y = 110 if i % 2 else 80
        if 420 < x < 1500:
            y = 85
        w_ = word('ha%d' % i, 'HA', px_size(110, 0.6), at(x, y, 0.6), mat('ha%d' % i, cols[i % 5], 0.35), 0.2)
        w_.rotation_mode = 'XYZ'
        f0 = 4 + i * 6
        pop_in(w_, f0, 1.0, 1.35, 9)
        for f in range(f0 + 10, 151, 6):
            key(w_, f, location=at(x, y - 18 * abs(math.sin(f * 0.35 + i)), 0.6), rotation_euler=(math.radians(90), math.radians(8 * math.sin(f * 0.3 + i)), 0))
        ease_all(w_)
    for i in range(16):
        side = -1 if i % 2 else 1
        x = 960 + side * random.uniform(600, 880); depth = random.uniform(1, 2.5)
        b = link('bal%d' % i, None)
        ball('bb%d' % i, 0.45, (0, 0, 0), mat('bm%d' % i, cols[i % 5], 0.25, 0.3), b).scale = (1, 1, 1.18)
        cyl('bs%d' % i, 0.01, 1.3, (0, 0, -1.2), mat('str', '#EEEEEE', 0.6), (0, 0, 0), 0, b, 8)
        f0 = random.randint(0, 70)
        key(b, f0, location=at(x, 1250, depth)); key(b, f0 + 100, location=at(x + random.uniform(-80, 80), -250, depth)); ease_all(b, 'LINEAR')
    burst(0, 24, at(200, 1080, 1), 30, chips(), (4, 8), (50, 70)); burst(24, 24, at(1720, 1080, 1), 38, chips(), (4, 8), (50, 70))


def open_hand(name, m):
    h = link(name, None)
    rbox(name + 'palm', (0.6, 0.25, 0.6), (0, 0, 0), m, 0.15, h)
    for k, (dx, L) in enumerate(((-0.22, 0.45), (-0.075, 0.55), (0.075, 0.52), (0.22, 0.42))):
        rbox(name + 'f%d' % k, (0.12, 0.2, L), (dx, 0, 0.3 + L / 2), m, 0.06, h)
    t = rbox(name + 'th', (0.13, 0.2, 0.38), (-0.38, 0, 0.12), m, 0.06, h); t.rotation_euler = (0, math.radians(40), 0)
    rbox(name + 'arm', (0.42, 0.25, 1.2), (0, 0, -0.85), m, 0.12, h)
    return h


def w_quick():
    backdrop(a.bg); studio()
    skins = [mat('sk%d' % i, c, 0.6) for i, c in enumerate(('#F2C9A0', '#C98E62', '#8D5A3B', '#E0B088', '#6B4128'))]
    foams = [mat('fo%d' % i, c, 0.7) for i, c in enumerate(('#FF5A4E', '#2ED3B7', '#FFC83D'))]
    for i in range(16):
        x = 60 + i * 120 + random.uniform(-20, 20)
        foam = i % 4 == 1
        if foam:
            h = link('foam%d' % i, None)
            rbox('fb%d' % i, (0.9, 0.2, 0.9), (0, 0, 0), foams[i % 3], 0.2, h)
            rbox('ff%d' % i, (0.28, 0.2, 1.1), (0.1, 0, 0.9), foams[i % 3], 0.12, h)
            rbox('fh%d' % i, (0.3, 0.2, 1.3), (0, 0, -1.0), mat('hdl', '#2A2A3A', 0.5), 0.1, h)
        else:
            h = open_hand('hand%d' % i, skins[i % 5])
        h.rotation_mode = 'XYZ'
        y = 1040 if 420 < x < 1500 else 960
        f0 = 3 + i * 3
        key(h, f0, location=at(x, 1400, 1.4))
        key(h, f0 + 12, location=at(x, y, 1.4))
        for f in range(f0 + 14, 151, 6):
            key(h, f, rotation_euler=(0, math.radians(14 * math.sin(f * 0.35 + i)), 0))
        ease_all(h)
    burst(0, 30, at(960, 40, 1), 30, chips(), (3, 7), (50, 70))
    twinkles(12, ((40, 1880), (30, 800)), 2, 40)


def piece(name, m, s=0.5):
    p = link(name, None)
    rbox(name + 'b', (s, 0.18, s), (0, 0, 0), m, 0.05, p)
    ball(name + 'k1', s * 0.18, (s * 0.55, 0, 0), m, p)
    ball(name + 'k2', s * 0.18, (0, 0, s * 0.55), m, p)
    return p


def w_rebus():
    backdrop(a.bg); studio()
    cols = [mat('pz%d' % i, c, 0.4) for i, c in enumerate(('#FF5A4E', '#FFC83D', '#2ED3B7', '#8E7CFF', '#FF8FC7'))]
    spots = [(x, 45) for x in range(45, 1900, 110)] + [(x, 1035) for x in range(45, 1900, 110)] + [(45, y) for y in range(155, 1000, 110)] + [(1875, y) for y in range(155, 1000, 110)]
    for i, (x, y) in enumerate(spots):
        p = piece('pc%d' % i, cols[i % 5], px_size(105, 0.8)); p.rotation_mode = 'XYZ'
        f = 6 + (i * 7) % 70
        dx, dy = (x - 960) * 1.6, (y - 540) * 1.6
        key(p, f, location=at(960 + dx * 1.4, 540 + dy * 1.4, 0.8), rotation_euler=(math.radians(random.uniform(-90, 90)), 0, math.radians(random.uniform(-180, 180))))
        key(p, f + 14, location=at(x, y, 0.8), rotation_euler=(0, 0, 0))
        key(p, f + 16, scale=(1.08, 1.08, 1.08)); key(p, f + 19, scale=(1, 1, 1))
        ease_all(p)
    for i, (px, py) in enumerate(((45, 45), (1875, 45), (45, 1035), (1875, 1035))):
        flash('cf%d' % i, at(px, py, 0.6), '#FFE6A8', px_size(200, 0.6), 92, 10, 1.3)
    twinkles(12, ((140, 1780), (140, 940)), 2, 40)


def plane(name, m):
    v = [(0.8, 0, 0), (-0.6, -0.55, 0.05), (-0.45, 0, 0), (-0.6, 0.55, 0.05), (-0.5, 0, -0.18)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], [(0, 1, 2), (0, 2, 3), (0, 2, 4)])
    o = link(name, me); o.data.materials.append(m)
    o.modifiers.new('s', 'SOLIDIFY').thickness = 0.01
    return o


def w_sketch():
    backdrop(a.bg); studio()
    paper = mat('ppr', '#F7F2E6', 0.7)
    for i in range(7):
        o = plane('pl%d' % i, paper); o.rotation_mode = 'XYZ'
        side = -1 if i % 2 else 1; y0 = random.uniform(150, 950); f0 = i * 14
        if 200 < y0 < 900:
            y0 = random.choice((random.uniform(80, 190), random.uniform(910, 1030)))
        pts = [(960 - side * 1150 + side * t * 25, y0 + 80 * math.sin(t * 0.09 + i)) for t in range(0, 93)]
        o.scale = (1.4, 1.4, 1.4)
        for j, (x, y) in enumerate(pts[::4]):
            key(o, f0 + j * 2, location=at(x, y, 1.5), rotation_euler=(math.radians(20 * math.sin(j * 0.4)), 0, math.radians(0 if side > 0 else 180)))
        ease_all(o, 'LINEAR')
    ink = flat_mat('inkc', '#FFC83D', 1.5)
    cx, cy = 960, 105
    crown = [(cx - 150, cy + 60), (cx - 150, cy - 30), (cx - 90, cy + 20), (cx - 40, cy - 60), (cx, cy + 15), (cx + 40, cy - 60),
             (cx + 90, cy + 20), (cx + 150, cy - 30), (cx + 150, cy + 60), (cx - 150, cy + 60)]
    stroke('crown', crown, 0.5, 0.022, ink, 20, 60)
    pen = pencil('pen', 0.9); pen.rotation_mode = 'XYZ'
    segs = len(crown) - 1
    for j in range(0, 41, 2):
        u = j / 40 * segs; k = min(segs - 1, int(u)); t = u - k
        x = crown[k][0] + (crown[k + 1][0] - crown[k][0]) * t; y = crown[k][1] + (crown[k + 1][1] - crown[k][1]) * t
        key(pen, 20 + j, location=at(x, y, 0.45) + Vector((0.55, -0.2, 0.45)), rotation_euler=(0, math.radians(-50), 0))
    key(pen, 64, location=at(1300, -200, 0.45)); ease_all(pen, 'LINEAR')
    flash('crf', at(cx, cy, 0.4), '#FFE6A8', px_size(300, 0.4), 62, 12, 1.2)
    burst(0, 30, at(cx, cy, 0.4), 62, chips(), (3, 6), (45, 60))


def bubble_say(name, m, w, h):
    b = link(name, None)
    rbox(name + 'b', (w, 0.15, h), (0, 0, 0), m, min(w, h) * 0.45, b)
    me = bpy.data.meshes.new(name + 't'); me.from_pydata([(-0.15 * w, 0, -h * 0.4), (0.05 * w, 0, -h * 0.4), (-0.25 * w, 0, -h * 0.85)], [], [(0, 1, 2)])
    t = link(name + 't', me); t.data.materials.append(m); t.parent = b; t.modifiers.new('s', 'SOLIDIFY').thickness = 0.15
    return b


def w_whosaid():
    backdrop(a.bg); studio()
    cols = [mat('sb%d' % i, c, 0.45) for i, c in enumerate(('#FFF4E0', '#E8F6FF', '#FFE0DA', '#E6FFE9'))]
    heart, star = mat('hrt', '#FF5A4E', 0.35, 0.3), flat_mat('str', '#FFC83D')
    spots = [(150, 140), (420, 90), (1500, 90), (1770, 150), (120, 420), (1800, 430), (140, 720), (1790, 700), (260, 980), (640, 1010), (1280, 1010), (1660, 990)]
    for i, (x, y) in enumerate(spots):
        b = bubble_say('sb%d' % i, cols[i % 4], 1.3, 0.9); b.location = at(x, y, 1.3); b.rotation_mode = 'XYZ'
        if x > 960:
            b.rotation_euler = (0, 0, math.radians(180))
        f = 6 + i * 7
        pop_in(b, f, 1.0, 1.3, 9)
        for ff in range(f + 12, 151, 8):
            key(b, ff, location=at(x, y - 10 * math.sin(ff * 0.3 + i), 1.3))
        if i % 2:
            st = star_mesh('st%d' % i, at(x, y, 1.1), px_size(40, 1.1), star)
            pop_in(st, f + 5, px_size(40, 1.1), 1.4, 8)
        else:
            h = link('ht%d' % i, None); h.location = at(x, y + 5, 1.1)
            for s in (-1, 1):
                ball('hb%d%d' % (i, s), 0.14, (s * 0.11, 0, 0.06), heart, h)
            c = rbox('hc%d' % i, (0.27, 0.2, 0.27), (0, 0, -0.08), heart, 0.05, h, sub=False); c.rotation_euler = (0, math.radians(45), 0)
            pop_in(h, f + 5, 1.0, 1.4, 8)
        ease_all(b)
    twinkles(10, ((40, 1880), (30, 1050)), 2, 40)


def stamp():
    """Rubber stamp on white paper. Prints INK W H (pixels of the ink box) for the crop."""
    plane_at('paper', 0.6, flat_mat('white', '#FFFFFF'))
    studio()
    ink = flat_mat('ink', a.ink)
    nt = ink.node_tree; em = nt.nodes['Emission']
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 38; nz.inputs['Detail'].default_value = 6
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = 0.38; ramp.color_ramp.elements[1].position = 0.62
    ramp.color_ramp.elements[0].color = srgb('#FFFFFF'); ramp.color_ramp.elements[1].color = srgb(a.ink)
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs['Factor'].default_value = 0.2
    mix.inputs[6].default_value = srgb(a.ink)
    nt.links.new(nz.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], mix.inputs[7]); nt.links.new(mix.outputs[2], em.inputs['Color'])
    g = link('inkset', None); g.location = (0, 0.55, 0)
    t = word('txt', a.text, 0.62, (0, 0, -0.02), ink, 0.0005, face='special-elite-latin-400-normal')
    t.location = (0, 0, -0.02); t.parent = g
    bpy.context.view_layer.update()
    w, h = t.dimensions.x + 0.5, 0.62 * 1.25
    for k, (pw, ph, th) in enumerate(((w, h, 0.07), (w - 0.2, h - 0.2, 0.035))):
        for x, z, sx, sz in ((0, ph / 2, pw, th), (0, -ph / 2, pw, th), (pw / 2, 0, th, ph), (-pw / 2, 0, th, ph)):
            bpy.ops.mesh.primitive_plane_add(size=1, location=(x, 0, z), rotation=(math.radians(90), 0, 0))
            o = bpy.context.object; o.scale = (sx, sz, 1); o.data.materials.append(ink); o.parent = g
    g.rotation_mode = 'XYZ'; g.rotation_euler = (0, math.radians(-1.5), 0)   # the page tilts the label itself
    key(g, 6, scale=(0.001,) * 3); key(g, 7, scale=(1.05,) * 3); key(g, 10, scale=(1, 1, 1))
    ease_all(g, 'LINEAR')
    blk = link('stampblk', None); blk.rotation_mode = 'XYZ'; blk.rotation_euler = (0, math.radians(-1.5), 0)
    rbox('rubber', (w + 0.1, 0.25, h + 0.1), (0, 0, 0), mat('rub', '#7A2A22', 0.6), 0.06, blk)
    rbox('wood', (w + 0.2, 0.5, h + 0.2), (0, -0.37, 0), mat('wd', '#B07A45', 0.5), 0.12, blk)
    cyl('knob', 0.35, 1.4, (0, -1.3, 0), mat('wd2', '#8E5A30', 0.45), parent=blk)
    key(blk, 0, location=(0.4, -9.5, 0.6)); key(blk, 7, location=(0, 0.42, 0)); key(blk, 10, location=(0, 0.35, 0))
    key(blk, 15, location=(-0.3, -12.5, 0.8))
    ease_all(blk)
    print('INK', round(w / px_size(1, 0.55)), round(h / px_size(1, 0.55)))


# The 29 winner scenes of 19 Dec live in winners.py and the new title scenes in titles.py, the screen wipes' pictures in wipes.py; all use the helpers above.
if a.clip not in LEN and a.clip[:2] in ('w_', 't_', 's_', 'r_', 'p_', 'g_', 'c_', 'm_'):
    for part in {'m': ('winners.py', 'titles.py', 'stone.py', 'night.py', 'podium.py', 'moments2.py'), 'c': ('winners.py', 'titles.py', 'stone.py', 'night.py', 'podium.py', 'coop.py'), 'w': ('winners.py',), 't': ('winners.py', 'titles.py', 'stone.py', 'night.py'), 'r': ('winners.py', 'titles.py'), 's': ('winners.py', 'titles.py', 'stone.py', 'wipes.py', 'gamewipes.py'), 'p': ('winners.py', 'titles.py', 'stone.py', 'night.py', 'podium.py', 'podium2.py'), 'g': ('winners.py', 'titles.py', 'stone.py', 'night.py', 'podium.py', 'podium2.py')}[a.clip[0]]:   # all use the winners' helpers
        exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), part)).read(), part, 'exec'), globals())
    sign(a.clip[2:]) if a.clip[:2] == 'g_' else round_break(a.clip[2:]) if a.clip[:2] == 'r_' else podium_set(a.clip[2:], a.text if a.text in ('plain', 'back') else False) if a.clip[:2] == 'p_' and (a.text in ('plain', 'back') or a.clip not in globals()) else globals()[a.clip]()
    if a.clip[:2] in ('p_', 'g_', 'c_', 'm_'):
        settle()
else:
    {'countdown': countdown, 'timesup': timesup, 'twist': twist, 'showcard': showcard, 'nightfall': nightfall, 'prize': prize, 'screensaver': screensaver, 'roundintro': roundintro, 'standings': standings, 'lounge': lounge, 'wipe': wipe, 'right': right, 'wrong': wrong, 'gametitle': gametitle, 'arena': arena, 'versus': versus, 'bkchamp': bkchamp, 'stamp': stamp, 'tiles': tiles, 'newgrid': newgrid, 'noir': noir, 'beam': beam, 'w_bluff': w_bluff, 'w_werewolf': w_werewolf, 'w_pindrop': w_pindrop, 'w_grid': w_grid, 'w_potato': w_potato, 'w_bowl': w_bowl, 'w_charades': w_charades, 'w_shade': w_shade, 'w_sound': w_sound, 'w_spin': w_spin, 'w_trivia': w_trivia, 'w_bracket': w_bracket, 'w_crowd': w_crowd, 'w_dash': w_dash, 'w_ducks': w_ducks, 'w_faker': w_faker, 'w_fib': w_fib, 'w_funny': w_funny, 'w_quick': w_quick, 'w_rebus': w_rebus, 'w_sketch': w_sketch, 'w_whosaid': w_whosaid}[a.clip]()
if a.clip == 'screensaver':
    sc.frame_end = 239
if a.clip == 'lounge':
    sc.frame_end = 299
if a.clip in ('tiles', 'noir', 'arena'):
    sc.frame_end = LEN[a.clip] - 1
render(sc, a.out, a.samples, a.still, a.blend, not a.cpu, blur=a.clip != 'nightfall')
