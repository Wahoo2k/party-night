# Medal Rush surface tiles (22 Dec, commercial-look pass on the track events): seamless 256 px pictures of track
# rubber, mown grass, sand and court planks, used as fill patterns by hurdles, the long jump and javelin (js/games/medals-cam.js).
# Noise is made by filtering random values in frequency space, so every tile wraps without a seam.
# Run: python3 tools/clips/medaltiles.py art/medals
import sys, os
import numpy as np
from PIL import Image

N = 256
def noise(seed, lo, hi):
    """Seamless noise keeping wavelengths between hi and lo pixels; returns values scaled to 0..1."""
    r = np.random.default_rng(seed); f = np.fft.fftfreq(N); fx, fy = np.meshgrid(f, f); k = np.hypot(fx, fy)
    band = (k >= 1 / lo) & (k <= 1 / hi)
    v = np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((N, N))) * band))
    return (v - v.min()) / (v.max() - v.min() + 1e-9)

def tile(c1, c2, parts, seed):
    v = sum(w * noise(seed + i, lo, hi) for i, (lo, hi, w) in enumerate(parts)); v = (v - v.min()) / (v.max() - v.min())
    a, b = np.array(c1, float), np.array(c2, float)
    return Image.fromarray((a + (b - a) * v[..., None]).clip(0, 255).astype(np.uint8))

def planks(seed):
    """Maple court boards: long grain along x, a slightly different shade per board, a thin seam between boards."""
    r = np.random.default_rng(seed); g = noise(seed, 64, 2)
    grain = np.repeat(noise(seed + 1, 3, 1.2)[:1, :], N, 0) * 0.35 + g * 0.65   # streaks along x
    v = np.zeros((N, N)); bh = 32
    for b in range(N // bh): v[b * bh:(b + 1) * bh] = r.uniform(-0.12, 0.12)
    v = (grain.T * 0.7 + 0.3) + v; v = (v - v.min()) / (v.max() - v.min())
    a, c = np.array((176, 112, 58), float), np.array((226, 160, 96), float); im = a + (c - a) * v[..., None]
    for b in range(N // bh): im[b * bh] *= 0.72
    return Image.fromarray(im.clip(0, 255).astype(np.uint8)).transpose(Image.Transpose.ROTATE_90)

def main(dst):
    tile((168, 62, 38), (206, 92, 58), [(4, 1.5, 0.7), (40, 8, 0.3)], 1).save(os.path.join(dst, 'tile-track.webp'), 'WEBP', quality=82)
    tile((34, 122, 62), (64, 168, 88), [(6, 1.5, 0.45), (128, 20, 0.55)], 7).save(os.path.join(dst, 'tile-grass.webp'), 'WEBP', quality=82)
    planks(21).save(os.path.join(dst, 'tile-wood.webp'), 'WEBP', quality=82)
    tile((214, 182, 120), (246, 222, 164), [(3, 1.2, 0.6), (64, 10, 0.4)], 13).save(os.path.join(dst, 'tile-sand.webp'), 'WEBP', quality=82)

if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else '/tmp/mdtrack')
