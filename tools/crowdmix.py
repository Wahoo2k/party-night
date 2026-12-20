#!/usr/bin/env python3
"""Layer the crowd takes (audio/crowd/<name>/*.mp3, from `node tools/eleven.mjs crowd`) into one shout per line:
audio/sfx/<name>.mp3. Each voice is trimmed to where it starts, nudged a little in time (0-110 ms) and pitch (+-5 %) so
they don't sound like copies, then summed in a small room and limited. Usage: python3 tools/crowdmix.py [name ...]"""
import glob, json, os, random, subprocess, sys
import numpy as np

SR = 44100
def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def trim(a, thr=0.02):
    idx = np.where(np.abs(a) > thr * max(1e-6, np.abs(a).max()))[0]
    return a[max(0, idx[0] - 200): idx[-1] + 2000] if len(idx) else a
def shift(a, k):   # pitch and speed together, by resampling
    n = int(len(a) / k); return np.interp(np.arange(n) * k, np.arange(len(a)), a).astype(np.float32)

def mix(name):
    takes = sorted(glob.glob(f'audio/crowd/{name}/*.mp3'))
    if not takes: print('no takes for', name); return
    rnd = random.Random(name)
    parts = []
    for i, f in enumerate(takes):
        a = trim(load(f)); a /= max(1e-6, np.abs(a).max())
        a = shift(a, rnd.uniform(0.95, 1.05))
        delay = 0 if i == 0 else int(SR * rnd.uniform(0.0, 0.11))
        parts.append(np.concatenate([np.zeros(delay, np.float32), a * rnd.uniform(0.7, 1.0)]))
    n = max(len(p) for p in parts) + SR // 2
    out = np.zeros(n, np.float32)
    for p in parts: out[:len(p)] += p
    tmp = f'/tmp/crowd-{name}.f32'; out.tofile(tmp)
    os.makedirs('audio/sfx', exist_ok=True)
    # A small room (two short echoes), a little low end taken out so it sits over music, then limited and levelled.
    af = 'highpass=f=120,aecho=0.8:0.6:23|41:0.25|0.18,alimiter=limit=0.9,loudnorm=I=-16:TP=-1.5:LRA=7,afade=t=out:st={:.2f}:d=0.25'.format(max(0.1, n / SR - 0.3))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', tmp, '-af', af, '-ar', str(SR), '-ac', '1', '-b:a', '128k', f'audio/sfx/{name}.mp3'], check=True)
    os.remove(tmp)
    print(name, len(takes), 'voices', round(n / SR, 2), 's')

names = sys.argv[1:] or list(json.load(open('audio/CROWD.json'))['lines'])
for nm in names: mix(nm)
