# Tucked Away: reads each scene picture (art/hide-<id>.jpg) and writes the colours a hidden critter picks up
# from it into js/games/hide-scenes.js (an 80x45 grid per scene, three bytes a cell). Run after adding or changing a
# picture:  python3 tools/hidescenes.py
import base64, json, os, re
from PIL import Image
GW, GH = 80, 45
# id, the name the TV shows. A scene is listed here once its picture is in art/.
SCENES = [('market', 'The Night Market'), ('toys', 'The Toy Shop'), ('beach', 'The Busy Beach'), ('garden', 'The Greenhouse'),
          ('pantry', 'The Pantry'), ('attic', 'The Attic'), ('sweets', 'The Sweet Shop'), ('harbor', 'The Harbor')]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = []
for sid, name in SCENES:
    p = os.path.join(root, 'art', f'hide-{sid}.jpg')
    if not os.path.exists(p):
        continue
    im = Image.open(p).convert('RGB')
    # Pictures arrive from the Fetch art workflow at 2880 wide; the game ships them at 2560x1440 (about 0.9 MB).
    if im.size != (2560, 1440):
        im = im.resize((2560, 1440), Image.LANCZOS); im.save(p, quality=80, progressive=True)
    # A cell's colour is the middle of the cell, lightly smoothed: a flat patch of the picture, not a muddy average.
    small = im.resize((GW * 3, GH * 3), Image.LANCZOS)
    px = bytes(c for y in range(GH) for x in range(GW) for c in small.getpixel((x * 3 + 1, y * 3 + 1)))
    out.append({'id': sid, 'name': name, 'grid': base64.b64encode(px).decode()})
js = open(os.path.join(root, 'js/games/hide-scenes.js')).read()
body = ',\n'.join('  ' + json.dumps(s) for s in out)
js = re.sub(r'(// SCENES:START\n).*?(// SCENES:END)', lambda m: m.group(1) + 'export const SCENES = [\n' + body + '\n];\n' + m.group(2), js, flags=re.S)
open(os.path.join(root, 'js/games/hide-scenes.js'), 'w').write(js)
print(len(out), 'scenes')
