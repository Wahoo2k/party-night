import os
# Each launch game gets a look of its own on top of its family's: the backdrop is the game's own cover painting under
# a wash of its main color, and the panel, border and headline colors are taken from that cover. Layout is untouched.
# Run: python3 tools/looks.py   (rewrites the block between the LOOKS markers at the end of css/app.css)
import colorsys, re, sys
from PIL import Image
GAMES = 'funny ducks quick potato bluff trivia sketch faker fib bowl doodle crowd charades clash sound shade whosaid spin bracket rebus pindrop'.split()
# 5 Dec (Tom: "per game looks"): the later packs too, so no two games in one pack share a color. Left out on purpose:
# the felt card tables (Blackjack, Hearts, Go Fish, Face Down) and Werewolf/Quick Night, which have looks of their own.
LATER = 'imposter agents straight truths survive ladder deepcut caption dontsay mystery lineup memory copycat hunt freeze shake dash meld oneword crew letters grid wordhunt cases gold auction estimate missions bomb meter split story dares topspot clock haunted bingo rps trapdoor tower debate describe monster control thinice'.split()
GAMES += LATER
# Hand-picked so no two launch games share a color: (main hue, headline hue) in degrees. A game not listed here
# takes both from its cover painting (most covers are warm, so the picked ones are spread around the wheel).
FIX = {'clash': (0, 48), 'whosaid': (15, 175), 'potato': (30, 190), 'charades': (45, 200), 'bowl': (62, 20), 'ducks': (100, 45), 'faker': (128, 70),
       'fib': (152, 355), 'sketch': (170, 40), 'sound': (186, 345), 'pindrop': (201, 30), 'crowd': (175, 10), 'trivia': (24, 45), 'rebus': (246, 325),
       'shade': (260, 320), 'spin': (275, 45), 'doodle': (290, 165), 'bracket': (305, 40), 'quick': (320, 50), 'funny': (335, 52), 'bluff': (350, 42),
       # later packs: spread round the wheel inside each pack
       'imposter': (0, 215), 'agents': (72, 287), 'straight': (144, 359), 'truths': (216, 71), 'survive': (288, 143), 'ladder': (17, 232), 'deepcut': (77, 292),
       'caption': (137, 352), 'dontsay': (197, 52), 'mystery': (257, 112), 'lineup': (317, 172), 'memory': (34, 249), 'copycat': (94, 309), 'hunt': (154, 9),
       'freeze': (214, 69), 'shake': (274, 129), 'dash': (334, 189), 'meld': (51, 266), 'oneword': (111, 326), 'crew': (171, 26), 'letters': (231, 86),
       'grid': (291, 146), 'wordhunt': (351, 206), 'cases': (68, 283), 'gold': (128, 343), 'auction': (188, 43), 'estimate': (248, 103), 'missions': (308, 163),
       'bomb': (8, 223), 'meter': (85, 300), 'split': (145, 0), 'story': (205, 60), 'dares': (265, 120), 'topspot': (325, 180), 'clock': (25, 240),
       'haunted': (102, 317), 'bingo': (222, 77), 'rps': (342, 197), 'thinice': (200, 42),
       # Wild Night (5 Dec)
       'trapdoor': (265, 45), 'tower': (215, 175), 'debate': (15, 45), 'describe': (175, 10), 'monster': (100, 45), 'control': (235, 0)}
def hues(path):
    im = Image.open(path).convert('RGB').resize((90, 60))
    bins = [0.0] * 36
    for r, g, b in list(im.getdata()):
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if s > 0.3 and v > 0.25: bins[int(h * 36) % 36] += s * v
    smooth = [bins[i - 1] * .5 + bins[i] + bins[(i + 1) % 36] * .5 for i in range(36)]
    p = max(range(36), key=lambda i: smooth[i])
    far = [i for i in range(36) if min((i - p) % 36, (p - i) % 36) >= 6]
    s2 = max(far, key=lambda i: smooth[i])
    second = s2 * 10 + 5 if smooth[s2] > smooth[p] * 0.18 else (p * 10 + 5 + 150) % 360
    return p * 10 + 5, second
def hsl(h, s, l): return 'hsl(%d %d%% %d%%)' % (h % 360, s, l)
def hexa(h, s, l, a):
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360, l / 100, s / 100)
    return '#%02x%02x%02x%s' % (round(r * 255), round(g * 255), round(b * 255), a)
out, seen = [], []
for g in GAMES:
    p, s = FIX.get(g) or hues('art/%s-art.jpg' % g if os.path.exists('art/%s-art.jpg' % g) else 'art/%s.jpg' % g)
    seen.append((g, p, s))
    wash = 'linear-gradient(%s,%s 38%%,%s)' % (hexa(p, 60, 10, 'b8'), hexa(p, 60, 12, '5c'), hexa(p, 60, 8, 'e6'))
    vars_ = '--panel:%s;--line:%s;--moon:%s;--dim:%s' % (hexa(p, 55, 13, ''), hexa(p, 78, 60, ''), hexa(s, 92, 76, ''), hexa(p, 45, 86, ''))
    # covers are game boxes now; the painting behind the game is art/<id>-art.jpg. A game with no painting (lettered box
    # only) keeps its family's backdrop and takes just the colors.
    pat = ';--pat:%s,url(../art/%s-art.jpg) center/cover' % (wash, g) if os.path.exists('art/%s-art.jpg' % g) else ''
    # A backdrop drawn in code in the box's own colours (art/<id>-bg.svg, Color Fetch 8 Dec) wins over the painting and
    # takes only a light wash, so the box's navy and swatches stay as drawn.
    if os.path.exists('art/%s-bg.svg' % g):
        pat = ';--pat:linear-gradient(%s,#0000 38%%,%s),url(../art/%s-bg.svg) center/cover' % (hexa(p, 60, 10, '66'), hexa(p, 60, 8, '99'), g)
    out.append('body[data-game=%s]:not(.phone),.pvbox[data-game=%s],.ring[data-game=%s]{%s%s}' % (g, g, g, vars_, pat))   # .ring: the join screen wears the game's look (gap review, check 1)
    out.append('.pvstage[data-game=%s],body.phone[data-g=%s]{%s}' % (g, g, vars_))
    out.append('.tcard.tg-%s h2{color:%s}.ceremony[data-game=%s] h2,.standings[data-game=%s] h2{color:%s}' % (g, hexa(s, 92, 76, ''), g, g, hexa(s, 92, 76, '')))
css = open('css/app.css').read()
block = '/* LOOKS:START generated by tools/looks.py; do not edit by hand */\n' + '\n'.join(out) + '\n/* LOOKS:END */\n'
css = re.sub(r'/\* LOOKS:START.*?LOOKS:END \*/\n', '', css, flags=re.S).rstrip('\n') + '\n' + block
open('css/app.css', 'w').write(css)
for g, p, s in seen: print(g, p, s)
