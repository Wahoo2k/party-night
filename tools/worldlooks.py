# Colors to go with each game's rendered place (art/world/<id>.jpg), on the TV and on the phones (19 Dec, Tom: "just do
# them all"). The panel takes the place's main color, its edge the trim, the headline a pale version of the trim.
# Only where the place itself is on (body.world: admin-linked TVs). Run: python3 tools/worldlooks.py  -> css/world.css
import colorsys
# id: (panel hue, panel saturation, trim hue), light = the bright games (a heavier wash, so words stay readable)
DARK = {'fairpoint': (28, 30, 42), 'agents': (112, 30, 48), 'auction': (12, 48, 40), 'bluffcards': (150, 45, 44), 'bowl': (248, 40, 42), 'bracket': (350, 50, 42),
        'charades': (150, 38, 42), 'clock': (262, 38, 42), 'control': (205, 25, 162), 'cookiejar': (210, 45, 34), 'crew': (230, 20, 165), 'crowd': (285, 45, 190),
        'dares': (345, 50, 40), 'dash': (8, 48, 50), 'debate': (22, 45, 38), 'deepcut': (25, 42, 184), 'describe': (140, 18, 48), 'estimate': (135, 45, 46),
        'faker': (228, 35, 355), 'fib': (215, 32, 48), 'funny': (270, 35, 46), 'gold': (32, 45, 46), 'grid': (80, 22, 48), 'haunted': (172, 40, 150),
        'imposter': (16, 45, 32), 'knockout': (2, 42, 24), 'letters': (160, 35, 38), 'lineup': (176, 35, 44), 'meld': (230, 22, 38), 'monster': (130, 42, 48),
        'mystery': (232, 50, 352), 'pindrop': (200, 40, 40), 'potato': (24, 42, 24), 'quick': (165, 25, 32), 'rebus': (245, 35, 45), 'shade': (220, 10, 48),
        'sketch': (18, 38, 48), 'spin': (22, 45, 30), 'split': (240, 35, 46), 'straight': (235, 38, 44), 'tower': (256, 32, 160), 'whosaid': (355, 45, 30),
        'wordhunt': (14, 35, 26), 'bluff': (28, 40, 40), 'trivia': (222, 40, 42)}
# The kids' games, redone in the dark look (20 Dec, Tom: "Far too childish").
DARK.update({'hunt': (232, 38, 44), 'copycat': (152, 40, 40), 'ducks': (272, 28, 36), 'freeze': (218, 50, 318), 'memory': (26, 42, 44), 'rps': (222, 34, 44),
             'sound': (8, 42, 34), 'story': (268, 40, 42), 'hide': (148, 42, 52), 'thinice': (206, 52, 160), 'alibi': (48, 16, 42), 'werewolf': (228, 42, 42)})
# The six that draw their own scene (23 Dec).
DARK.update({'bridge': (212, 14, 44), 'medals': (226, 48, 44), 'lob': (218, 46, 200), 'groan': (128, 26, 84), 'flashlight': (252, 36, 44), 'bumpoff': (200, 60, 32), 'getaway': (354, 48, 42)})
LIGHT = {}
BARE = ('sketch', 'faker')   # games whose words sit straight on the picture, with no panel: a heavier wash
OWN = ('bluff', 'trivia')   # these keep the paper and cork they already have; only the wash and the phones follow


def hexa(h, s, l, a=''):
    return '#%02x%02x%02x%s' % (*(round(c * 255) for c in colorsys.hls_to_rgb((h % 360) / 360, l / 100, s / 100)), a)


def contrast(a, b):
    def lum(x):
        c = [int(x[i:i + 2], 16) / 255 for i in (1, 3, 5)]; c = [v / 12.92 if v < .04 else ((v + .055) / 1.055) ** 2.4 for v in c]; return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
    x, y = sorted((lum(a), lum(b))); return (y + .05) / (x + .05)


out = ['/* Colors to go with each game\'s rendered place: made by tools/worldlooks.py, do not edit by hand. */']
for g, (p, s, t) in {**DARK, **LIGHT}.items():
    lt = g in LIGHT; panel = hexa(p, s, 14 if lt else 11); line, moon, dim = next(hexa(t, 70, l) for l in range(58, 90, 2) if contrast(panel, hexa(t, 70, l)) > 4.6), hexa(t, 92, 78), hexa(p, min(s, 40), 87)
    assert min(contrast(panel, line), contrast(panel, moon), contrast(panel, dim)) > 4.5, g
    a = ('99', '80', 'b3') if g in BARE else ('8c', '59', 'b3') if lt else ('73', '33', 'a6'); wash = '--wash:linear-gradient(%s,%s 38%%,%s)' % tuple(hexa(p, min(s, 45), 7, x) for x in a)
    v = '--line:%s;--moon:%s;--dim:%s' % (line, moon, dim)
    out.append('body.world[data-game=%s]{%s%s}' % (g, wash, '' if g in OWN else ';--panel:%sf0;%s' % (panel, v)))
    out.append('body.phone.world[data-g=%s]{--panel:%s;%s;--pat:linear-gradient(%s,%s);background:var(--pat) fixed}' % (g, panel, v, hexa(p, s, 24 if lt else 17), hexa(p, s, 7)))
open('css/world.css', 'w').write('\n'.join(out) + '\n'); print(len(DARK) + len(LIGHT), 'games')
