# Werewolf's place (22 Dec): the moonlit village at the edge of the wood (p_village in podium.py), a little brighter for a TV.
#   python3 tools/clips/scenes.py --clip p_village --out /tmp/ww --bg none --still 149 --cpu --samples 24
#   python3 tools/clips/village.py /tmp/ww/still_149.png     -> art/world/werewolf.jpg and the phones' strip werewolf-s.jpg
import sys
from PIL import Image

im = Image.open(sys.argv[1]).convert('RGB').resize((1920, 1080)).point(lambda v: min(255, int(255 * (v / 255) ** .8)))
im.save('art/world/werewolf.jpg', quality=86, optimize=True, progressive=True)
im.crop((0, 400, 1920, 400 + round(1920 * 239 / 860))).resize((860, 239), Image.LANCZOS).save('art/world/werewolf-s.jpg', quality=84, optimize=True); print('done')
