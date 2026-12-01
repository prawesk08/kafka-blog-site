"""Natural reading cadence, measured from बासभ's sample poem readings (Manushi, म थर नभएको आत्मा, Saajha ko Maunata).

What the samples do (measured 2026-12-01): a small pause every 1-3 words, about 45-65 pauses a minute, most of them
0.2-0.45 s long, almost none longer than 0.8 s, and short phrases of 0.5-1 s between them. Synthetic voices instead
run the words of a line together and then stop for a long time at the line end, which is what sounds robotic.

breathe() finds the natural dips between words in a synthesized line and opens each one into a short pause, so the
words stay exactly as spoken and only the spacing changes. stats() measures a recording the same way the samples
were measured, to compare.
"""
import numpy as np

TARGET = {
    # pauses per minute, shortest and longest pause to open (seconds), minimum speech between two pauses
    'poem': {'per_min': 55, 'lo': 0.20, 'hi': 0.42, 'min_gap': 0.45},
    'story': {'per_min': 34, 'lo': 0.16, 'hi': 0.30, 'min_gap': 0.8},
    'essay': {'per_min': 26, 'lo': 0.14, 'hi': 0.26, 'min_gap': 1.0},
}


def _env_db(x, sr, hop):
    n = len(x) // hop
    if n < 3:
        return np.zeros(0)
    rms = np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-7
    return 20 * np.log10(rms)


def breathe(x, sr, kind='poem', seed=0):
    """Open the dips between words of one synthesized line into short pauses. Returns the new audio."""
    t = TARGET.get(kind, TARGET['essay'])
    hop = int(sr * 0.01)
    db = _env_db(x, sr, hop)
    if len(db) < 60:
        return x
    k = 30  # 300 ms either side
    pad = np.pad(db, k, mode='edge')
    local = np.array([pad[i:i + 2 * k + 1].max() for i in range(len(db))])
    low = db < local - 13
    dips, i = [], 0
    while i < len(low):
        if low[i]:
            j = i
            while j < len(low) and low[j]:
                j += 1
            if 2 <= j - i and i > 15 and j < len(low) - 15:  # at least 20 ms, not at the very start or end
                m = i + int(np.argmin(db[i:j]))
                dips.append((float(local[m] - db[m]), m, (j - i) * 0.01))
            i = j
        else:
            i += 1
    want = max(0, int(round(t['per_min'] * len(x) / sr / 60)))
    rng = np.random.default_rng(seed + len(x))
    chosen = []
    for depth, m, cur in sorted(dips, reverse=True):  # deepest dips first: those are real word boundaries
        if len(chosen) >= want:
            break
        if all(abs(m - c[0]) * 0.01 >= t['min_gap'] for c in chosen):
            chosen.append((m, cur))
    out, last, fade = [], 0, int(sr * 0.008)
    for m, cur in sorted(chosen):
        add = rng.uniform(t['lo'], t['hi']) - cur
        if add <= 0.03:
            continue
        cut = m * hop + hop // 2
        a = x[last:cut].copy(); a[-fade:] *= np.linspace(1, 0, fade)
        out += [a, np.zeros(int(sr * add), dtype=x.dtype)]
        x = x.copy(); x[cut:cut + fade] *= np.linspace(0, 1, fade)
        last = cut
    out.append(x[last:])
    return np.concatenate(out)


def stats(x, sr):
    """Pauses per minute and their lengths, measured on the speech band (works over soft music too)."""
    N, hop = 1024, int(sr * 0.01)
    if len(x) < N * 2:
        return {}
    fr = np.lib.stride_tricks.sliding_window_view(x.astype(np.float32), N)[::hop] * np.hanning(N)
    S = np.abs(np.fft.rfft(fr, axis=1)) ** 2
    fq = np.fft.rfftfreq(N, 1 / sr)
    db = 10 * np.log10(S[:, (fq > 1000) & (fq < 4000)].sum(1) + 1e-12)
    v = db > np.percentile(db, 95) - 20
    runs, cur, L = [], v[0], 0
    for a in v:
        if a == cur:
            L += 1
        else:
            runs.append((cur, L * hop / sr)); cur, L = a, 1
    runs.append((cur, L * hop / sr))
    p = np.array([d for a, d in runs if not a and d >= 0.12] or [0.0])
    phr, acc = [], 0.0
    for a, d in runs:
        if not a and d >= 0.12:
            if acc:
                phr.append(acc); acc = 0.0
        else:
            acc += d
    phr = np.array(phr or [0.0])
    return {'seconds': round(len(x) / sr, 1), 'pauses_per_min': round(60 * len(p) / (len(x) / sr)), 'pause_median': round(float(np.median(p)), 2),
            'pause_p90': round(float(np.percentile(p, 90)), 2), 'pause_max': round(float(p.max()), 2), 'phrase_median': round(float(np.median(phr)), 2)}


def squash(x, sr, longest=0.6, floor_db=-45):
    """Shorten silences inside one synthesized line that are longer than `longest` (the model sometimes stalls)."""
    hop = int(sr * 0.01)
    db = _env_db(x, sr, hop)
    if not len(db):
        return x
    quiet = db < max(floor_db, db.max() - 40)
    out, last, i = [], 0, 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if (j - i) * 0.01 > longest and i > 0 and j < len(quiet):
                keep = int(longest * 100)
                a, b = (i + keep // 2) * hop, (j - keep // 2) * hop
                out.append(x[last:a]); last = b
            i = j
        else:
            i += 1
    out.append(x[last:])
    return np.concatenate(out)


if __name__ == '__main__':
    import sys, subprocess, imageio_ffmpeg
    for f in sys.argv[1:]:
        raw = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', '24000', '-'], capture_output=True).stdout
        print(f, stats(np.frombuffer(raw, dtype=np.float32), 24000))
