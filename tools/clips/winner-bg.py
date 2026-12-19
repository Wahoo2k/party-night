# Painted-light backdrops for winner scenes whose game has only flat or box-style art: blender -b -P winner-bg.py -- <out dir>
# (Blender's own Python has numpy)
import sys, bpy, numpy as np
G = {'straight': ('#4A3F7A', '#15122E'), 'clock': ('#7A2F4E', '#16122F'), 'describe': ('#1F6E6A', '#0B1B2A'), 'monster': ('#3C7A34', '#101C24'),
     'story': ('#8A4A2A', '#24122B'), 'debate': ('#7A5A1E', '#1B1230'), 'deepcut': ('#2A4E86', '#0D0F24'), 'tower': ('#2B5AA0', '#0D1230'),
     'lineup': ('#3A58B8', '#12143A'), 'auction': ('#7E4A22', '#1C1018'), 'rps': ('#1F6470', '#0B1A2A')}
h = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
y, x = np.mgrid[0:1080, 0:1920]
for i, (k, (a, b)) in enumerate(G.items()):
    r = np.hypot((x - 960) / 1150, (y - 430) / 800); t = np.clip(1 - r, 0, 1) ** 1.3
    ang = np.arctan2(y - 430, x - 960); t = t * (1 + 0.13 * np.sign(np.sin(ang * 11 + i)) * np.clip(r * 2, 0, 1))
    floor = np.clip((y - 820) / 260, 0, 1) * 0.10
    im = h(b) * 0.75 + (h(a) * 0.62 - h(b) * 0.75) * np.clip(t, 0, 1)[..., None] + (h(a) * floor[..., None])
    im += np.random.default_rng(i).normal(0, 1.2, im.shape)
    px = np.ones((1080, 1920, 4), 'float32'); px[..., :3] = np.clip(im, 0, 255)[::-1] / 255
    o = bpy.data.images.new(k, 1920, 1080); o.pixels.foreach_set(px.ravel()); o.filepath_raw = f'{sys.argv[-1]}/{k}.png'; o.file_format = 'PNG'; o.save()
