#!/usr/bin/env python3
"""Rebuild and check what the TV played, from a tools/soundtrace.mjs run.

  python3 tools/soundmix.py <trace dir>      (the folder with events.json)

Writes, next to events.json:
  mix.mp3      what the room would have heard (real files, real levels, real timing), to listen to
  timeline.png lanes for voice, effects and music with the loudness of each over time
  check.md     what looks wrong: voice buried under music or effects, two music tracks at once, the narrator
               talking over himself, long dead air, overloads, missing files, sounds the browser refused
Levels follow the game's code: effects 0.8, music loops 0.42 (beds 0.35), themes 0.32 through the master 0.55,
everything ducked to 35% while the narrator speaks. Pitch/speed changes on short effects are applied as speed.
"""
import json, os, subprocess, sys
import numpy as np

SR = 22050
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_cache = {}


def load(rel):
    if rel in _cache:
        return _cache[rel]
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p):
        _cache[rel] = None
        return None
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True).stdout
    _cache[rel] = np.frombuffer(raw, dtype=np.float32).copy()
    return _cache[rel]


def lane(src):
    if '/voice/' in src:
        return 'voice'
    n = os.path.basename(src)
    if n.startswith(('theme-', 'music-', 'bed-')):
        return 'music'
    return 'sfx'


def main(d):
    ev = json.load(open(os.path.join(d, 'events.json')))
    meta, log = ev['meta'], sorted(ev['log'], key=lambda e: e['t'])
    end_ms = max([e['t'] for e in log] + [0]) + 4000
    N = int(end_ms / 1000 * SR) + SR
    tracks = {k: np.zeros(N, np.float32) for k in ('voice', 'sfx', 'music')}
    # Pair each play with what ends it (stop, end, a later play of the same element) and its volume changes.
    plays = []
    open_ = {}
    for e in log:
        if e['ev'] == 'play':
            if e['id'] in open_:
                open_[e['id']]['stop'] = e['t']
            p = {**e, 'stop': None, 'vols': [(e['t'], e.get('vol', 1))]}
            open_[e['id']] = p
            plays.append(p)
        elif e['ev'] in ('stop', 'end', 'error') and e.get('id') in open_:
            open_.pop(e['id'])['stop'] = e['t']
        elif e['ev'] == 'vol' and e.get('id') in open_:
            open_[e['id']]['vols'].append((e['t'], e['vol']))
    voice_spans = [(p['t'], p['stop'] or p['t'] + 3000) for p in plays if lane(p['src']) == 'voice']
    missing = set(meta.get('missing', []))
    for p in plays:
        a = load(p['src'])
        if a is None or not len(a):
            if not p['src'].startswith('('):
                missing.add(p['src'])
            continue
        rate = p.get('rate') or 1
        if abs(rate - 1) > 1e-3:
            idx = np.arange(0, len(a) - 1, rate)
            a = np.interp(idx, np.arange(len(a)), a).astype(np.float32)
        start = int(p['t'] / 1000 * SR)
        stop = int(p['stop'] / 1000 * SR) if p['stop'] else N
        off = int((p.get('at') or 0) * SR)
        length = stop - start
        if p.get('loop'):
            ls = int((p.get('ls') or 0) * SR)
            le = int((p.get('le') or 0) * SR) or len(a)
            le = min(le, len(a))
            head = a[off:le]
            body = a[ls:le] if le > ls else a
            reps = int(np.ceil(max(0, length - len(head)) / max(1, len(body)))) + 1
            seg = np.concatenate([head] + [body] * reps)[:length]
        else:
            seg = a[off:off + length]
        g = np.full(len(seg), 1.0, np.float32)
        for k, (tv, vol) in enumerate(p['vols']):
            s0 = max(0, int(tv / 1000 * SR) - start)
            g[s0:] = vol
        L = lane(p['src'])
        if p['kind'] == 'buf':   # theme: ducked while the narrator speaks (the code ducks its gain the same way)
            for vs, ve in voice_spans:
                s0, s1 = max(0, int(vs / 1000 * SR) - start), max(0, int(ve / 1000 * SR) - start)
                g[s0:s1] *= 0.35
        seg = seg * g
        e_ = min(N, start + len(seg))
        tracks[L][start:e_] += seg[:e_ - start]
        p['dur_ms'] = int(len(seg) / SR * 1000)
    mix = tracks['voice'] + tracks['sfx'] + tracks['music']

    # Per-200 ms loudness of each lane (dBFS RMS)
    W = SR // 5
    nb = N // W

    def env(x):
        r = np.sqrt(np.mean(x[:nb * W].reshape(nb, W) ** 2, axis=1) + 1e-12)
        return 20 * np.log10(r + 1e-9)
    E = {k: env(v) for k, v in tracks.items()}
    Em = env(mix)
    gs = int((meta.get('gameStartMs') or 0) / 200)

    issues = []
    # 1. Voice buried: while a host line plays, effects + music within 6 dB of the voice
    bg = 20 * np.log10(np.sqrt(10 ** (E['sfx'] / 10) + 10 ** (E['music'] / 10)) + 1e-9) if False else None
    rest = env(tracks['sfx'] + tracks['music'])
    buried = []
    for p in plays:
        if lane(p['src']) != 'voice' or 'dur_ms' not in p:
            continue
        a, b = p['t'] // 200, (p['t'] + p['dur_ms']) // 200
        if b <= a:
            continue
        v, r = E['voice'][a:b], rest[a:b]
        talk = v > -45
        if talk.sum() < 2:
            continue
        margin = np.median(v[talk] - r[talk])
        worst = np.percentile(v[talk] - r[talk], 10)
        if margin < 3:
            what = sorted({os.path.basename(q['src'])[:-4] for q in plays if lane(q['src']) != 'voice'
                           and q['t'] < p['t'] + p['dur_ms'] and (q['stop'] or q['t'] + q.get('dur_ms', 0)) > p['t']})
            buried.append((p['t'], os.path.basename(p['src'])[:-4], round(float(margin), 1), round(float(worst), 1), what[:5]))
    if buried:
        issues.append(f"**Voice hard to hear ({len(buried)} lines):** music and effects about as loud as the host (less than 3 dB below).")
        for t, vid, m, w, what in buried[:25]:
            issues.append(f"- {t/1000:.1f}s `{vid}` voice above the rest by {m} dB (worst moments {w} dB); under it: {', '.join(what)}")
    # 2. Two music tracks at once (beyond a 1.5 s crossfade)
    mus = [p for p in plays if lane(p['src']) == 'music' and 'dur_ms' in p]
    clash = []
    for i, p in enumerate(mus):
        pe = p['t'] + p['dur_ms']
        for q in mus[i + 1:]:
            qe = q['t'] + q['dur_ms']
            ov = min(pe, qe) - max(p['t'], q['t'])
            if ov > 1500 and os.path.basename(p['src']) != os.path.basename(q['src']) or (ov > 1500 and p['id'] != q['id'] and p['src'] == q['src']):
                clash.append((max(p['t'], q['t']), os.path.basename(p['src'])[:-4], os.path.basename(q['src'])[:-4], ov))
    if clash:
        issues.append(f"**Two pieces of music at once ({len(clash)}):**")
        for t, a, b_, ov in clash[:20]:
            issues.append(f"- {t/1000:.1f}s {a} + {b_} for {ov/1000:.1f}s")
    # 3. Narrator over himself
    vo = sorted([(p['t'], p['t'] + p.get('dur_ms', 0), os.path.basename(p['src'])[:-4]) for p in plays if lane(p['src']) == 'voice'])
    talk_over = [(a, n1, n2) for (a, e1, n1), (b_, e2, n2) in zip(vo, vo[1:]) if b_ < e1 - 150]
    if talk_over:
        issues.append(f"**Narrator talks over himself ({len(talk_over)}):** " + ', '.join(f"{a/1000:.1f}s {x}/{y}" for a, x, y in talk_over[:15]))
    # 4. Dead air after the game starts (no sound at all for 8 s or more)
    quiet = Em[gs:] < -55
    runs, s0 = [], None
    for i, q in enumerate(list(quiet) + [False]):
        if q and s0 is None:
            s0 = i
        if not q and s0 is not None:
            if i - s0 >= 40:
                runs.append(((gs + s0) * 0.2, (i - s0) * 0.2))
            s0 = None
    if runs:
        issues.append("**Dead air (8 s or more of nothing):** " + ', '.join(f"{a:.0f}s for {l:.0f}s" for a, l in runs))
    # 5. Overload
    over = int((np.abs(mix) > 1.0).sum())
    if over > SR * 0.05:
        issues.append(f"**Overload:** the mix goes past full scale for {over/SR:.2f}s in total (sounds stacking up).")
    # 6. Missing / refused
    if missing:
        issues.append("**Files that did not load:** " + ', '.join(sorted(missing)[:20]))
    refused = [e for e in log if e['ev'] == 'refused']
    if refused:
        issues.append(f"**Browser refused to play {len(refused)} sounds.**")
    if meta.get('errors'):
        issues.append("**Page errors:** " + '; '.join(meta['errors'][:5]))
    # 7. Game music missing
    if not any(os.path.basename(p['src']).startswith('theme-') for p in plays) and gs:
        issues.append("No game theme played (none recorded for this game, or it never started).")

    counts = {k: sum(1 for p in plays if lane(p['src']) == k) for k in tracks}
    ten = {}
    for k in tracks:
        act = E[k][gs:][E[k][gs:] > -50]
        ten[k] = round(float(np.median(act)), 1) if len(act) else None
    head = [f"# Sound trace: {meta['game']}", '',
            f"{meta['ranSeconds']} s with {meta['bots']} test players; game {'finished' if meta['finished'] else 'did not finish in time'}. "
            f"Played: {counts['voice']} host lines, {counts['sfx']} effects, {counts['music']} music starts, "
            f"{sum(1 for e in log if e['ev']=='synth')} synthesized tones.",
            f"Typical level while sounding (dBFS): voice {ten['voice']}, effects {ten['sfx']}, music {ten['music']}.", '']
    body = issues or ['Nothing flagged.']
    open(os.path.join(d, 'check.md'), 'w').write('\n'.join(head + body) + '\n')

    # mp3 to listen to
    pk = np.max(np.abs(mix)) or 1
    pcm = np.clip(mix, -1, 1).astype(np.float32).tobytes()
    subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-b:a', '96k', os.path.join(d, 'mix.mp3')], input=pcm)
    # picture
    try:
        import matplotlib
        matplotlib.use('Agg')
        import matplotlib.pyplot as plt
        x = np.arange(nb) * 0.2
        fig, ax = plt.subplots(3, 1, figsize=(16, 6), sharex=True)
        for a_, k, c in zip(ax, ('voice', 'sfx', 'music'), ('#2a6fdb', '#e07a1f', '#3a9a5b')):
            a_.fill_between(x, -60, np.maximum(E[k], -60), color=c, alpha=.8, lw=0)
            a_.set_ylim(-60, 0); a_.set_ylabel(k); a_.grid(alpha=.2)
        for t, *_ in buried:
            ax[0].axvline(t / 1000, color='red', alpha=.4)
        for t, *_ in clash:
            ax[2].axvline(t / 1000, color='red', alpha=.6)
        ax[2].axvline(gs * 0.2, color='k', ls='--', alpha=.5)
        ax[-1].set_xlabel('seconds (dashed line: game starts; red: flagged)')
        fig.suptitle(f"{meta['game']}: what the TV played")
        fig.tight_layout(); fig.savefig(os.path.join(d, 'timeline.png'), dpi=70)
    except Exception as e:  # noqa
        print('no picture:', e)
    print('\n'.join(head[2:4] + body[:12]))


if __name__ == '__main__':
    main(sys.argv[1])
