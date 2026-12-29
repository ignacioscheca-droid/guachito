#!/usr/bin/env python3
"""The app's music: an original piece for one nylon guitar, written and rendered here.

  pip install numpy scipy soundfile
  python3 design/music/compose.py <folder with the guitar .wav samples> <out.wav>

Samples: npm `tonejs-instrument-guitar-nylon-wav` (see design/music/README.md).
Written like a tab: dropped-D tuning, chord shapes per string, and each string rings until it
is plucked again. 6/8, D major. Events are (time in eighths, string, midi, velocity, kind).
"""
import re, sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
SRC, OUT = Path(sys.argv[1]), sys.argv[2]
rng = np.random.default_rng(1810)
EIGHTH = 60 / 61 / 3          # dotted quarter = 61
OPEN = {6: 38, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64}
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}

def midi(n):
    m = re.fullmatch(r'([A-G])(#|s)?(\d)', n)
    return NAMES[m[1]] + (1 if m[2] else 0) + 12 * (int(m[3]) + 1)

# ---------- the samples ----------
BANK = {}
for f in SRC.rglob('*.wav'):
    if f.stem == 'D5':        # out of tune in the pack
        continue
    x, sr = sf.read(f)
    assert sr == SR
    on = max(0, int(np.argmax(np.abs(x) > 0.05 * np.abs(x).max())) - 60)
    x = x[on:]
    m = midi(f.stem)
    # true pitch around the nominal one, so every note ends up in tune
    f0 = 440 * 2 ** ((m - 69) / 12)
    s = x[2000:2000 + 32768]
    spec = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 19))
    fr = np.fft.rfftfreq(1 << 19, 1 / SR)
    w = (fr > f0 * 0.98) & (fr < f0 * 1.02)
    cents = 1200 * np.log2(fr[w][np.argmax(spec[w])] / f0)
    level = np.sqrt((x[: int(0.35 * SR)] ** 2).mean())
    # round off the nail's click (keep the wood), and let the trebles sing a little longer
    lim = level * 3.2
    env = np.maximum.reduce([np.abs(np.roll(x, k)) for k in range(-90, 91, 6)])
    x = x * np.convolve(np.minimum(1, (lim / np.maximum(env, 1e-6)) ** 0.75), np.hanning(121) / 60, 'same')
    if m >= 59:
        x = x * 10 ** (np.minimum(np.arange(len(x)) / SR, 1.1) * min(9, (m - 55) * 0.8) / 20)
    level = np.sqrt((x[: int(0.35 * SR)] ** 2).mean())
    BANK[m] = (x / level * 0.1, cents)

def pluck(m, vel, kind, dur, hold):
    """One note: a neighbour sample pitched to it, darker when soft."""
    near = sorted(BANK, key=lambda k: abs(k - m))
    pick = near[0] if abs(near[1] - m) > 2 or rng.random() < 0.65 else near[1]
    x, cents = BANK[pick]
    n = int((dur + 0.12) * SR)
    t = np.arange(n) / SR
    pitch = np.full(n, m - pick - cents / 100 + rng.normal(0, 0.015))
    if kind.startswith('s'):                      # slide in from N semitones away
        pitch += int(kind[1:]) * (1 - np.clip((t - 0.05) / 0.085, 0, 1))
    if hold and dur > 0.9:                        # a little vibrato on the long singing notes
        pitch += 0.07 * np.clip((t - 0.3) / 0.5, 0, 1) * np.sin(2 * np.pi * 4.8 * t)
    pos = np.cumsum(2 ** (pitch / 12))
    y = np.interp(pos, np.arange(len(x)), x, right=0.0)
    end = min(n, int(np.searchsorted(pos, len(x) - 1)))
    k = min(3000, end)
    y[end - k:end] *= np.linspace(1, 0, k)
    cut = 1100 + 7500 * vel ** 1.4
    y = sosfilt(butter(1, cut, fs=SR, output='sos'), y)
    a = 260 if kind == 'h' else int(50 + 130 * (1 - vel))
    y[:a] *= np.linspace(0, 1, a) ** 0.7
    rel = int(0.09 * SR)                          # the string is touched again
    r0 = int(dur * SR)
    y[r0:r0 + rel] *= np.linspace(1, 0, len(y[r0:r0 + rel])) ** 1.5
    y[r0 + rel:] = 0
    return y * vel ** 1.25

# ---------- the harmony: frets for strings 6..1 (None = not played) ----------
_ = None
CH = {
    'D': (0, _, 0, 2, 3, 2), 'Dsus2': (0, _, 0, 2, 3, 0), 'D/F#': (4, _, 0, 2, 3, 2),
    'G': (5, _, 0, 0, 3, 3), 'G9': (5, _, 0, 2, 3, 3), 'A': (_, 0, 2, 2, 2, 0),
    'Asus': (_, 0, 2, 2, 3, 0), 'A7': (_, 0, 2, 0, 2, 0), 'Bm': (_, 2, 4, 2, 3, 2),
    'Em': (2, _, 2, 0, 3, 0), 'F#m': (4, _, 4, 2, 2, 2), 'A/C#': (_, 4, 2, 2, 2, 0),
}
def shape(c):
    return {6 - i: OPEN[6 - i] + f for i, f in enumerate(CH[c]) if f is not None}

# ---------- the song: "chord | melody", melody as position:note[:kind] ----------
INTRO = ['D |', 'G9 |', 'D | 3:F#4 5:E4', 'G9 | 0:D4']
A1 = [
    'D    | 0:F#4 3:A4 5:F#4',
    'D/F# | 0:E4 2:D4:h',
    'G    | 0:B4:s-2 3:A4 5:G4',
    'G9   | 0:F#4 2:G4:h',
    'D    | 0:F#4 3:A4 5:D5',
    'Bm   | 0:C#5 2:B4:h 5:F#4',
    'Em   | 0:G4 3:F#4 5:E4',
    'A    | 0:E4 4:F#4 5:G4',
]
A2 = [
    'D    | 0:F#4 3:A4 5:F#4',
    'F#m  | 0:A4 2:C#5 5:A4',
    'G    | 0:B4 3:D5:s-3 5:B4',
    'A    | 0:A4 5:A4',
    'G    | 0:B4 2:A4 3:G4',
    'A7   | 0:A4 2:G4 3:F#4 5:E4',
    'D    | 0:D4',
    'Dsus2 | 3:E4 4:F#4:h',
]
B1 = [
    'G    | 0:D5 3:B4 5:D5',
    'A    | 0:E5:s-2 3:C#5 5:A4',
    'F#m  | 0:C#5 3:A4 5:C#5',
    'Bm   | 0:D5 3:B4',
    'Em   | 0:G4 2:B4 4:D5',
    'A    | 0:C#5 2:B4 3:A4',
    'D/F# | 0:A4 3:F#4 5:A4',
    'G9   | 0:B4:s-2',
]
B2 = B1[:4] + [
    'Em   | 0:E5 2:D5 3:B4 5:G4',
    'A    | 0:A4 2:B4 3:C#5 5:E5',
    'D    | 0:D5',
    'Dsus2 | 0:A4 3:F#4 4:E4',
]
# the "bordoneo": the thumb sings on the low strings, the open trebles ring above
BASS = [
    ('Dsus2', '0:D3 2:E3 3:F#3 5:A3'), ('Dsus2', '0:B3 3:A3'),
    ('G9', '0:G2 2:B2 3:D3 5:E3'), ('G9', '0:D3 3:B2'),
    ('Bm', '0:B2 2:C#3 3:D3 5:F#3'), ('Em', '0:E3 3:G3'),
    ('G', '0:B3 2:A3 3:G3 5:F#3'), ('Asus', '0:E3 3:A2'),
]
def under(m, sh):
    """The second voice: the nearest note of the chord a third to a sixth below, on string 2."""
    tones = {x % 12 for x in sh.values()}
    return next((m - d for d in (3, 4, 5, 8, 9) if (m - d) % 12 in tones and 59 <= m - d <= 71), None)

EV, SINGS = [], []      # events; when and where the melody sings
def add(t, s, m, v, kind='', sing=False):
    EV.append([t, s, m, v, kind, sing])

def string_for(m):
    return 1 if m >= 64 else 2 if m >= 59 else 3

PATTERNS = {            # position, string, weight. 0 = the bass, T = the upper bass
    'soft': [(0, 'B', .62), (2, 3, .34), (3, 4, .40), (4, 2, .34), (5, 3, .30)],
    'roll': [(0, 'B', .66), (1, 4, .36), (2, 3, .38), (3, 2, .42), (4, 3, .34), (5, 4, .32)],
    'huella': [(0, 'B', .70), (1, 3, .32), (2, 2, .38), (3, 4, .50), (4, 3, .34), (5, 2, .34)],
    'open': [(0, 'B', .60), (1, 4, .34), (2, 3, .36), (3, 2, .40), (4, 1, .38), (5, 2, .30)],
}

def play(bars, start, dyn, pattern, thirds=False, melody=True, fill=True):
    for i, line in enumerate(bars):
        t0 = (start + i) * 6
        name, mel = [p.strip() for p in line.split('|')]
        sh = shape(name)
        arc = dyn * (0.93 + 0.12 * np.sin(np.pi * ((i % 8) + 0.5) / 8))
        notes = []
        for tok in mel.split() if melody else []:
            p, n, *k = tok.split(':')
            notes.append((int(p), midi(n), k[0] if k else ''))
        busy = {}       # (string, position) taken by the melody
        for j, (p, m, k) in enumerate(notes):
            s = string_for(m)
            nxt = notes[j + 1][0] if j + 1 < len(notes) else 6
            long = nxt - p >= 3 or p == 0
            v = (0.86 if p == 0 else 0.76 if p == 3 else 0.66) * arc
            add(t0 + p, s, m, v * (0.8 if k == 'h' else 1), k, True)
            for q in range(p, nxt):
                busy[(s, q)] = True
            if thirds and p in (0, 3) and long and s == 1 and under(m, sh):
                add(t0 + p + 0.03, 2, under(m, sh), v * 0.62)
                for q in range(p, min(nxt, p + 3)):
                    busy[(2, q)] = True
        pat = pattern if notes or not fill else 'open'
        for p, s, w in PATTERNS[pat]:
            s = max(sh) if s == 'B' else s
            if s not in sh or busy.get((s, p)):
                continue
            add(t0 + p, s, sh[s], w * arc)
    return start + len(bars)

def bordoneo(start, dyn):
    for i, (name, mel) in enumerate(BASS):
        t0 = (start + i) * 6
        for j, tok in enumerate(mel.split()):
            p, n = tok.split(':')
            m = midi(n)
            s = 6 if m < 45 else 5 if m < 50 else 4 if m < 57 else 3
            add(t0 + int(p), s, m, (0.80 if p == '0' else 0.68) * dyn, '', True)
        sh = shape(name)
        for p, s, w in [(1, 2, .34), (2, 1, .36), (4, 2, .36), (5, 1, .30)]:
            add(t0 + p, s, sh[s] if name != 'Bm' or s != 1 else 64, w * dyn)
    return start + len(BASS)

b = play(INTRO, 0, 0.80, 'open')
b = play(A1, b, 0.84, 'soft')
b = play(A2, b, 0.88, 'soft')
b = play(B1, b, 0.96, 'roll')
b = play(B2, b, 1.00, 'roll', thirds=True)
b = bordoneo(b, 0.84)
b = play(A1, b, 0.94, 'huella', thirds=True)
b = play(A2, b, 0.98, 'huella', thirds=True)
b = play(B2, b, 0.92, 'roll')
b = play(['G | 0:B4 2:A4 3:G4', 'A7 | 0:F#4 3:E4', 'D | 0:D4 3:F#4 5:A4', 'G9 | 0:B4 3:A4',
          'D | 0:F#4 3:E4', 'G9 | 0:D4'], b, 0.78, 'soft')
end_bar = b
for j, (s, m) in enumerate([(6, 38), (5, 45), (4, 50), (3, 57), (2, 62), (1, 66)]):   # last chord, by the thumb
    add(b * 6 + j * 0.16, s, m, 0.62 - 0.03 * j, '', j == 5)

# ---------- time: breathing, not a metronome ----------
def clock_map(total):
    bars = np.arange(total + 2)
    stretch = np.ones(len(bars))
    for i in range(3, end_bar, 8):          # phrases end on bars 4+8k (the intro is 4 bars)
        stretch[i] = 1.045
    stretch[: 2] = 1.03
    stretch[end_bar - 3:end_bar] = [1.05, 1.10, 1.20]
    stretch *= 1 + 0.008 * np.sin(bars * 0.9)
    return np.concatenate([[0], np.cumsum(stretch * 6 * EIGHTH)])
edges = clock_map(end_bar + 1)
def seconds(t):
    i = int(t // 6)
    lilt = {1: 0.05, 2: 0.03, 4: 0.05, 5: 0.03}.get(int(t % 6), 0) if t % 1 == 0 else 0  # a lazy 6/8
    return edges[i] + (t % 6 + lilt) / 6 * (edges[i + 1] - edges[i])

TAIL = 5.5
total = int((seconds(end_bar * 6) + TAIL) * SR)
dry = np.zeros((total + SR, 2))
EV.sort(key=lambda e: (e[0], -e[1]))
timed = [(max(0, seconds(t) + 0.04 + rng.normal(0, 0.006) + (0.008 if sing else 0)), s, m,
          float(np.clip(v * rng.normal(1, 0.05), 0.12, 1)), k, sing) for t, s, m, v, k, sing in EV]
PAN = {6: -.22, 5: -.15, 4: -.06, 3: .05, 2: .14, 1: .2}
for i, (t, s, m, v, k, sing) in enumerate(timed):
    nxt = min((u[0] for u in timed[i + 1:] if u[1] == s and u[0] > t + 0.02), default=t + 6)
    assert m >= OPEN[s] and m - OPEN[s] <= 12, (s, m)
    y = pluck(m, v, k, min(nxt - t, 5.2), sing)
    y *= 1.25 if sing else 0.92
    a = int(t * SR)
    y = y[: len(dry) - a]
    th = (PAN[s] + 1) * np.pi / 4
    dry[a:a + len(y), 0] += y * np.cos(th)
    dry[a:a + len(y), 1] += y * np.sin(th)

# ---------- the room: a small wooden one, warm ----------
n = int(1.9 * SR)
t = np.arange(n) / SR
wet = np.zeros_like(dry)
for c in (0, 1):
    ir = rng.normal(0, 1, n) * np.exp(-t * 6.9 / 1.7) * np.clip(t / 0.02, 0, 1)
    ir = sosfilt(butter(2, [180, 3600], 'band', fs=SR, output='sos'), ir)
    for d, g in ((0.011 + .003 * c, 9), (0.019 - .002 * c, 7), (0.031 + .004 * c, 5)):
        ir[int(d * SR)] += g
    ir /= np.sqrt((ir ** 2).sum())
    wet[:, c] = fftconvolve(dry[:, c] * .7 + dry[:, 1 - c] * .3, ir)[: len(dry)]
mix = dry + 0.30 * wet
mix = sosfilt(butter(2, 55, 'high', fs=SR, output='sos'), mix, axis=0)
mix = mix[:total]
mix[-int(2.2 * SR):] *= (np.linspace(1, 0, int(2.2 * SR)) ** 1.6)[:, None]
sf.write(OUT, mix / np.abs(mix).max() * 0.9, SR, subtype='PCM_24')
print(f'{end_bar} bars, {total / SR:.1f} s, {len(EV)} notes')
