#!/usr/bin/env python3
"""Sound check for Couch Commotion's recorded audio: a stand-in for ears.

For every clip in audio/voice and audio/sfx it measures loudness, peaks, length and silence, and flags clips that
are broken, cut short, far louder or quieter than the rest, clipping, or padded with long silence.
With --stt it also transcribes the host lines and compares them with the script in audio/record-list.csv, so a
clip that says the wrong thing, stops early or adds words is caught.

  python3 tools/audiocheck.py [--stt] [--shard i/n] [--only voice|sfx] [--ids id1,id2] [--out DIR]
  python3 tools/audiocheck.py --combine DIR1 DIR2 ... --out DIR   (merge shards into one report)

Results are cached by file hash in <out>/cache.json, so a later run only measures new or changed clips.
Speech-to-text needs `pip install faster-whisper` and internet for the model (GitHub's runners have it).
"""
import argparse, csv, difflib, hashlib, json, os, re, subprocess, sys, statistics
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'audio')


def sha(p):
    h = hashlib.sha1()
    with open(p, 'rb') as f:
        h.update(f.read())
    return h.hexdigest()[:16]


def measure(path):
    """Loudness (LUFS), true peak (dBTP), length and silence runs, from one ffmpeg pass."""
    cmd = ['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af',
           'ebur128=peak=true,silencedetect=n=-45dB:d=0.25', '-f', 'null', '-']
    r = subprocess.run(cmd, capture_output=True, text=True)
    e = r.stderr
    if r.returncode != 0:
        print('ffmpeg failed on', path, (e.strip().splitlines() or [''])[-1][:200], file=sys.stderr)
        return {'error': e.strip().splitlines()[-1][:200] if e.strip() else 'ffmpeg failed'}
    m = {}
    tail = e[e.rfind('Summary:'):] if 'Summary:' in e else ''
    g = re.search(r'I:\s+(-?[\d.]+|-inf) LUFS', tail)
    m['lufs'] = float(g.group(1)) if g and g.group(1) != '-inf' else None
    g = re.search(r'Peak:\s+(-?[\d.]+|-inf) dBFS', tail)
    m['peak'] = float(g.group(1)) if g and g.group(1) != '-inf' else None
    g = re.findall(r'time=(\d+):(\d+):([\d.]+)', e) or []
    d = re.search(r'Duration: (\d+):(\d+):([\d.]+)', e)
    m['dur'] = round(int(d.group(1)) * 3600 + int(d.group(2)) * 60 + float(d.group(3)), 3) if d else None
    starts = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', e)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', e)]
    runs = []
    for i, s in enumerate(starts):
        en = ends[i] if i < len(ends) else m['dur']
        runs.append([round(max(s, 0), 3), round(en or 0, 3)])
    m['silence'] = runs
    return m


def words(t):
    t = t.lower().replace('’', "'")
    t = re.sub(r"[^a-z0-9' ]+", ' ', t)
    nums = {'0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven',
            '8': 'eight', '9': 'nine', '10': 'ten'}
    return [nums.get(w, w) for w in t.split() if w not in ("'",)]


def compare(script, heard):
    a, b = words(script), words(heard)
    sm = difflib.SequenceMatcher(None, a, b)
    ratio = sm.ratio()
    missing_end = len(a) > 2 and a[-2:] != b[-2:] and not set(a[-2:]) & set(b[-3:])
    return round(ratio, 3), missing_end


def flags_for(kind, m, med):
    f = []
    if 'error' in m:
        return ['broken: ' + m['error']]
    dur, lufs, peak, sil = m.get('dur') or 0, m.get('lufs'), m.get('peak'), m.get('silence') or []
    if dur < 0.25:
        f.append(f'very short ({dur:.2f} s)')
    if lufs is None or lufs < -60:
        f.append('silent')
        return f
    if peak is not None and peak > 1.0:
        f.append(f'peak {peak:+.1f} dB (may clip)')
    if med is not None and dur >= 0.5:
        if lufs > med + 6:
            f.append(f'loud: {lufs:.1f} LUFS vs usual {med:.1f}')
        if lufs < med - 8:
            f.append(f'quiet: {lufs:.1f} LUFS vs usual {med:.1f}')
    lead = sil[0][1] if sil and sil[0][0] <= 0.01 else 0
    trail = dur - sil[-1][0] if sil and abs(sil[-1][1] - dur) < 0.05 else 0
    if kind == 'voice':
        if lead > 0.6:
            f.append(f'{lead:.1f} s silence at start')
        if trail > 1.2:
            f.append(f'{trail:.1f} s silence at end')
        inner = [e - s for s, e in sil if s > 0.01 and abs(e - dur) > 0.05]
        if inner and max(inner) > 1.3:
            f.append(f'{max(inner):.1f} s gap in the middle')
    return f


def run(args):
    os.makedirs(args.out, exist_ok=True)
    cache_p = os.path.join(args.out, 'cache.json')
    cache = json.load(open(cache_p)) if os.path.exists(cache_p) else {}
    script = {}
    with open(os.path.join(A, 'record-list.csv'), newline='') as fh:
        for r in csv.DictReader(fh):
            script[r['id']] = r
    files = []
    for kind in ('voice', 'sfx'):
        if args.only and args.only != kind:
            continue
        d = os.path.join(A, kind)
        for n in sorted(os.listdir(d)):
            if n.endswith('.mp3'):
                files.append((kind, n[:-4], os.path.join(d, n)))
    if args.ids:
        want = set(args.ids.split(','))
        files = [x for x in files if x[1] in want]
    if args.shard:
        i, n = map(int, args.shard.split('/'))
        files = [x for k, x in enumerate(files) if k % n == i]

    def one(item):
        kind, fid, p = item
        h = sha(p)
        c = cache.get(fid)
        if c and c.get('hash') == h and 'm' in c:
            return fid, c
        return fid, {'hash': h, 'kind': kind, 'm': measure(p)}

    with ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as ex:
        for fid, c in ex.map(one, files):
            cache[fid] = {**cache.get(fid, {}), **c}
    print(f'measured {len(files)} clips', file=sys.stderr)

    if args.stt:
        from faster_whisper import WhisperModel
        model = WhisperModel(args.model, device='cpu', compute_type='int8')
        todo = [(fid, p) for kind, fid, p in files if kind == 'voice' and fid in script
                and (cache[fid].get('stt_hash') != cache[fid]['hash'] or str(cache[fid].get('heard', '')).startswith('[error'))]
        print(f'transcribing {len(todo)} host lines', file=sys.stderr)
        for k, (fid, p) in enumerate(todo):
            try:
                # Decoded here with ffmpeg (16 kHz mono) rather than by the library's own decoder, which breaks
                # when its audio package updates (5 Dec: every line failed on GitHub's machines).
                import numpy as np
                pcm = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                                     capture_output=True).stdout
                segs, _ = model.transcribe(np.frombuffer(pcm, dtype=np.float32), language='en', beam_size=1, vad_filter=False,
                                           initial_prompt=None, condition_on_previous_text=False)
                heard = ' '.join(s.text.strip() for s in segs).strip()
            except Exception as e:  # noqa
                heard = f'[error {e}]'
                if k < 3:
                    print('speech-to-text failed on', fid, repr(e), file=sys.stderr)
            cache[fid]['heard'] = heard
            if not heard.startswith('[error'):
                cache[fid]['stt_hash'] = cache[fid]['hash']
            if k % 200 == 0:
                print(f'  {k}/{len(todo)}', file=sys.stderr)
                json.dump(cache, open(cache_p, 'w'))
    json.dump(cache, open(cache_p, 'w'))
    report(cache, script, args.out)


def report(cache, script, out):
    have = set()
    try:
        have = set(json.load(open(os.path.join(A, 'manifest.json')))['have'])
    except Exception:  # noqa
        pass
    meds = {}
    for kind in ('voice', 'sfx'):
        vals = [c['m']['lufs'] for c in cache.values() if c.get('kind') == kind and c['m'].get('lufs') is not None
                and (c['m'].get('dur') or 0) >= 0.5 and c['m']['lufs'] > -60]
        meds[kind] = statistics.median(vals) if vals else None
    rows = []
    for fid, c in sorted(cache.items()):
        kind, m = c.get('kind'), c['m']
        f = flags_for(kind, m, meds.get(kind) if not fid.startswith(('theme-', 'music-', 'bed-')) else None)
        row = {'id': fid, 'kind': kind, **{k: m.get(k) for k in ('dur', 'lufs', 'peak')}, 'flags': f}
        s = script.get(fid)
        if s:
            row.update(game=s['game'], voice=s['voice'], text=s['text'])
            if kind == 'voice' and fid not in have:
                row['flags'].append('recorded but not in manifest (never played)')
        if 'heard' in c and s:
            ratio, cut = compare(s['text'], c['heard'])
            row['heard'], row['match'] = c['heard'], ratio
            if ratio < 0.75:
                row['flags'].append(f'says something different ({ratio:.0%} match)')
            elif cut:
                row['flags'].append('end of the line may be cut off')
        if kind == 'voice' and not s:
            row['flags'].append('no script line for this clip (orphan file)')
        rows.append(row)
    voiced = any(c.get('kind') == 'voice' for c in cache.values())
    missing = sorted(i for i in have if i not in cache) if voiced else []
    bad = [r for r in rows if r['flags']]
    json.dump({'medians': meds, 'rows': rows, 'missing_files': missing}, open(os.path.join(out, 'report.json'), 'w'))
    lines = ['# Sound check', '',
             f"{len(rows)} clips checked; {len(bad)} with something to look at. "
             f"Usual loudness: host lines {meds['voice'] and round(meds['voice'], 1)} LUFS, "
             f"effects {meds['sfx'] and round(meds['sfx'], 1)} LUFS.", '']
    if missing:
        lines += [f'**{len(missing)} clips listed as recorded but the file is missing:** ' + ', '.join(missing[:40]), '']
    groups = {}
    for r in bad:
        for fl in r['flags']:
            key = re.sub(r'[\d.+-]+', '#', fl.split(':')[0].split('(')[0]).strip()
            groups.setdefault(key, []).append((r, fl))
    for key, items in sorted(groups.items(), key=lambda kv: -len(kv[1])):
        lines.append(f'## {key} ({len(items)})')
        for r, fl in items[:60]:
            t = f" — “{r.get('text', '')}”" if r.get('text') else ''
            h = f" heard “{r['heard']}”" if 'heard' in r and 'different' in fl or 'cut' in fl and 'heard' in r else ''
            lines.append(f"- `{r['id']}` {r.get('game', '')} {fl}{t}{h}")
        if len(items) > 60:
            lines.append(f'- … and {len(items) - 60} more (see report.json)')
        lines.append('')
    open(os.path.join(out, 'report.md'), 'w').write('\n'.join(lines))
    print('\n'.join(lines[:4]))


def combine(dirs, out):
    os.makedirs(out, exist_ok=True)
    cache = {}
    for d in dirs:
        p = os.path.join(d, 'cache.json')
        if os.path.exists(p):
            cache.update(json.load(open(p)))
    json.dump(cache, open(os.path.join(out, 'cache.json'), 'w'))
    script = {}
    with open(os.path.join(A, 'record-list.csv'), newline='') as fh:
        for r in csv.DictReader(fh):
            script[r['id']] = r
    report(cache, script, out)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--stt', action='store_true')
    ap.add_argument('--model', default='base.en')
    ap.add_argument('--shard')
    ap.add_argument('--only', choices=['voice', 'sfx'])
    ap.add_argument('--ids')
    ap.add_argument('--out', default='/tmp/audiocheck')
    ap.add_argument('--combine', nargs='*')
    a = ap.parse_args()
    if a.combine:
        combine(a.combine, a.out)
    else:
        run(a)
