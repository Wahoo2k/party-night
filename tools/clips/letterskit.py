# Still pieces for Letter Lists' answer board (22 Dec, Tom: "make the answer board better looking, see what we did in the
# bracket game"): the title's typewriter. Paper slips for the answers (cream, gold for the double category, dark for one
# that doesn't count), an empty slot, green enamel and gold header plates, a blank round key for the letter, the chrome
# paper rail and the bell at its end. The page stretches slips, plates and rail with border-image.
# Run:  python3 tools/clips/letterskit.py --out art/letters [--samples 48] [--only slip,key]   (needs bpy)
import math, os
from bracketkit import *   # noqa: F403
from bracketkit import a, D, leather, metal, glow, torus, shoot, rim, face
from kit import mat, cyl, ball


def slip(dark, light):
    return lambda: face(3.98, 1.18, 0, 0.16, leather('p', dark, light, 0.85, 6, 0.05), 0.1, 0.035)


def well():
    face(3.9, 1.1, 0.25, 0.1, mat('w', '#07110D', 0.8), 0.12); rim(4.0, 1.2, 0.06, 0.4, mat('e', '#2B4B3E', 0.45), 0.15)


def plate(cols, gold=False):
    def go():
        face(3.88, 1.08, 0.02, 0.34, glow(metal('gf', '#FFC24A', 0.34), 0.2) if gold else leather('l', *cols, 0.22, 4, 0.02), 0.2)
        rim(4.0, 1.2, 0.08, 0.46, metal('b', '#FFD98A' if gold else '#D9A03C', 0.22), 0.24)
    return go


def key():
    ch = metal('chrome', '#E4E6EA', 0.16)
    cyl('base', 1.36, 0.5, (0, 0.25, 0), mat('k', '#121513', 0.4), bevel=0.1)
    cyl('face', 1.2, 0.3, (0, -0.05, 0), leather('c', '#E6D8B4', '#F7EFDC', 0.4, 3, 0.02), bevel=0.06, verts=96)
    torus('ring', 1.27, 0.12, (0, -0.16, 0), ch, (D(90), 0, 0))


def rail():
    ch, br = metal('chrome', '#D5D9DE', 0.2), metal('brass', '#E0A63C', 0.24)
    cyl('r', 0.15, 5.7, (0, 0, 0), ch, (0, D(90), 0), 0.04)
    for q in (-1, 1):
        cyl('c', 0.21, 0.3, (q * 2.8, 0, 0), br, (0, D(90), 0), 0.05)


def bell():
    g = glow(metal('gold', '#F7BC45', 0.18), 0.12)
    prof = [(0.98, -0.42), (1.02, -0.36), (0.95, -0.3), (0.9, 0.0), (0.74, 0.36), (0.44, 0.6), (0.14, 0.68), (0.0, 0.69)]; n = 72
    vs = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
    me = bpy.data.meshes.new('bell'); me.from_pydata(vs, [], fs); o = link('bell', me); me.materials.append(g); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o.modifiers.new('s', 'SUBSURF').render_levels = 2
    ball('knob', 0.13, (0, 0, 0.78), g); cyl('foot', 0.62, 0.3, (0, 0, -0.6), mat('d', '#14201B', 0.35), (0, 0, 0), 0.06)


if __name__ == '__main__':
    os.makedirs(a.out, exist_ok=True)
    shoot('slip', 420, 132, slip('#E3D5B2', '#F5ECD6'), crop=True); shoot('slip-gold', 420, 132, slip('#F2BE48', '#FFDB85'), crop=True)
    shoot('slip-dead', 420, 132, slip('#28332D', '#333F38'), crop=True); shoot('well', 420, 132, well, crop=True)
    shoot('plate', 420, 132, plate(('#0F3B2D', '#1B5B46')), crop=True); shoot('plate-gold', 420, 132, plate(None, True), crop=True)
    shoot('key', 300, 300, key); shoot('rail', 640, 60, rail, crop=True); shoot('bell', 230, 200, bell)
