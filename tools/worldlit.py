#!/usr/bin/env python3
"""The lit version of each game's place (22 Dec): art/world/<id>-lit.jpg, the same picture with the house lights up.
The TV fades to it while a result is on screen (js/tv.js, body.lit). Run it after adding or changing art/world/<id>.jpg:
  python3 tools/worldlit.py [id ...]"""
import sys, glob, os
import numpy as np
from PIL import Image, ImageFilter
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'world')
ids = sys.argv[1:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(root + '/*.jpg') if not f.endswith(('-s.jpg', '-lit.jpg')))
for i in ids:
    im = Image.open(f'{root}/{i}.jpg').convert('RGB')
    im = im.filter(ImageFilter.MedianFilter(3))                       # lifting the dark parts would lift their grain too
    a = np.asarray(im, np.float32) / 255
    lum = a @ np.array([.3, .59, .11], np.float32)
    target = float(np.clip(.36 / max(.02, np.percentile(lum, 60)), 1.3, 4.2))   # every place ends up about equally bright
    y = 1 - np.exp(-lum * target * 1.25)                              # lifts the dark, never burns out the bright
    y = np.maximum(y, lum)
    g = (y / np.maximum(lum, .004))[..., None]
    out = a * np.minimum(g, 5)
    m = out @ np.array([.3, .59, .11], np.float32)
    out = m[..., None] + (out - m[..., None]) * 1.12
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(f'{root}/{i}-lit.jpg', quality=82, progressive=True)
