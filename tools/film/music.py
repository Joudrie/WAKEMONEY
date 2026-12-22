# The film's music and sounds, all made here from scratch. 120 beats a minute, 62 seconds.
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, fftconvolve
from pedalboard import Pedalboard, Reverb, Delay, Compressor, Limiter, HighpassFilter, HighShelfFilter, LowShelfFilter, Chorus, Distortion, Gain, PeakFilter
SR, DUR = 48000, 62.0
N = int(SR * DUR)
R = np.random.default_rng(7)
B, S16 = .5, .125
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR

def filt(x, kind, f, o=2):
    return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)

def saw(f, d, ph=0.0):
    n = int(d * SR); inc = f / SR; p = (ph + inc * np.arange(n)) % 1.0; y = 2 * p - 1
    a = p < inc; t = p[a] / inc; y[a] -= t + t - t * t - 1
    b = p > 1 - inc; t = (p[b] - 1) / inc; y[b] -= t * t + t + t + 1
    return y

def adsr(n, a, d, s, r):
    a, d, r = int(a * SR), int(d * SR), int(r * SR); e = np.full(n, s, float)
    e[:a] = np.linspace(0, 1, a, endpoint=False)[:n]
    m = min(n, a + d); e[a:m] = s + (1 - s) * np.exp(-np.arange(m - a) / max(1, d) * 4) if m > a else e[a:m]
    r = min(r, n); e[-r:] *= np.linspace(1, 0, r); return e

class Bus:
    def __init__(s): s.x = np.zeros((2, N + SR * 6))
    def add(s, t, y, g=1.0, pan=0.0):
        i = int(round(t * SR)); y = np.atleast_2d(y)
        if i < 0: y = y[:, -i:]; i = 0
        l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
        k = min(y.shape[1], s.x.shape[1] - i)
        if k > 0: s.x[0, i:i + k] += y[0, :k] * g * l; s.x[1, i:i + k] += y[-1, :k] * g * r
    def fx(s, *p): s.x = Pedalboard(list(p))(s.x.astype(np.float32), SR).astype(float); return s

drum, bass, chord, lead, pad, sfx, hit = (Bus() for _ in range(7))

# ---- instruments ----
def kick(p=1.0):
    t = T(.36); f = 47 + 150 * np.exp(-t * 36); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8.5); y = np.tanh(y * 2.1) * .8
    c = filt(R.standard_normal(int(.012 * SR)), 'highpass', 2500) * np.linspace(1, 0, int(.012 * SR)) * .35; y[:len(c)] += c; return y * np.minimum(1, (t[-1] - t) / .03) * p
KICK = kick()
def clap():
    t = T(.28); n = filt(R.standard_normal(len(t)), 'bandpass', [900, 5200]); e = np.exp(-t * 19)
    for d in (.0, .011, .022): i = int(d * SR); e[i:i + int(.008 * SR)] = np.maximum(e[i:i + int(.008 * SR)], np.linspace(1.3, .2, int(.008 * SR)))
    return n * e * .75
CL = [clap() for _ in range(4)]
def hat(d=.045, f=8200):
    t = T(d * 4); return filt(R.standard_normal(len(t)), 'highpass', f, 4) * np.exp(-t / d) * .5
HT, OH = [hat() for _ in range(6)], [hat(.13, 7000) for _ in range(4)]
def shaker():
    t = T(.09); return filt(R.standard_normal(len(t)), 'bandpass', [5000, 11000]) * np.sin(np.pi * t / t[-1]) ** 2 * .35
SK = [shaker() for _ in range(6)]
def snare():
    t = T(.2); return (filt(R.standard_normal(len(t)), 'bandpass', [1200, 9000]) * np.exp(-t * 22) + np.sin(2 * np.pi * (190 * t + 5 * np.exp(-t * 40))) * np.exp(-t * 24) * .7) * .6
SN = snare()
def tom(f):
    t = T(.35); return np.sin(2 * np.pi * np.cumsum(f * (1 + .7 * np.exp(-t * 25))) / SR) * np.exp(-t * 10) * .8

def bassn(m, d):
    f = hz(m); y = .55 * saw(f, d, R.random()) + .35 * saw(f * 1.006, d, R.random()) + .7 * np.sin(2 * np.pi * f / 2 * T(d) * (1 if f > 70 else 2)); n = len(y)
    lo, hi = filt(y, 'lowpass', 260, 3), filt(y, 'lowpass', 1500, 2); e = np.exp(-T(d) * 11)[:n]
    return np.tanh((lo + (hi - lo) * (.18 + .82 * e)) * 2.0) * adsr(n, .004, .15, .8, .03) * .55

def supersaw(ms, d, bright=4200, dark=900, dec=7.0, a=.004, s=.35, r=.08, v=6):
    n = int(d * SR); L, Q = np.zeros(n), np.zeros(n)
    for m in ms:
        for k in range(v):
            y = saw(hz(m) * 2 ** ((k - (v - 1) / 2) * .055 / 12 * 1.6), d, R.random()); p = k / (v - 1); L += y * (1 - p * .85); Q += y * (.15 + p * .85)
    e = np.exp(-T(d) * dec)[:n]; A = adsr(n, a, .25, s, r); o = []
    for y in (L, Q):
        y = y / (len(ms) * v) * 2.6; lo, hi = filt(y, 'lowpass', dark, 2), filt(y, 'lowpass', bright, 2); o.append((lo + (hi - lo) * e) * A)
    return np.array(o)

def pluck(m, d=.5, idx=2.4):
    t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t + idx * np.exp(-t * 14) * np.sin(2 * np.pi * f * 2 * t)) + .35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 26)) * np.exp(-t * 6.5) * np.minimum(1, (d - t) / .03) * .42

def bell(m, d=1.6):
    t = T(d); f = hz(m); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in ((1, 1, 3.2), (2, .5, 5), (3.01, .28, 8), (4.2, .16, 12))) * np.minimum(1, (d - t) / .05) * .4

# ---- sounds that go with the picture ----
def sweep(d, f0, f1, q=.5, shape='up'):  # moving band of noise
    n = int(d * SR); x = R.standard_normal(n + 2048); o = np.zeros(n + 2048); w = np.hanning(2048); u = np.arange(1025) * SR / 2048
    for i in range(0, n, 512):
        k = i / n; c = f0 * (f1 / f0) ** k; F = np.fft.rfft(x[i:i + 2048] * w); F *= np.exp(-(np.log2(np.maximum(u, 1) / c) / q) ** 2); o[i:i + 2048] += np.fft.irfft(F) * w
    o = o[:n]; o /= np.abs(o).max() + 1e-9; k = np.linspace(0, 1, n); return o * (k ** 2.2 if shape == 'up' else np.sin(np.pi * k) ** 1.4 if shape == 'mid' else (1 - k) ** 2)
def whoosh(t, d=.55, g=.4, up=True, pan=0): sfx.add(t, sweep(d, 350 if up else 3800, 4200 if up else 400, .9, 'mid'), g, pan)
def impact(t, g=1.0):
    q = T(1.5); y = np.sin(2 * np.pi * np.cumsum(30 + 60 * np.exp(-q * 9)) / SR) * np.exp(-q * 3.2); hit.add(t, np.tanh(y * 1.8), .62 * g); hit.add(t, sweep(1.6, 5200, 700, 1.4, 'down'), .28 * g)
def tap(t, g=.5, f=1500):
    q = T(.05); sfx.add(t, (np.sin(2 * np.pi * f * q * (1 - q * 5)) * np.exp(-q * 110) + filt(R.standard_normal(len(q)), 'highpass', 3000) * np.exp(-q * 260) * .5), g)
def pop(t, f=520, g=.4, pan=0):
    q = T(.13); sfx.add(t, np.sin(2 * np.pi * np.cumsum(f * (1 + 1.4 * q / .13)) / SR) * np.exp(-q * 26), g, pan)
def thud(t, g=.5):
    q = T(.16); sfx.add(t, np.sin(2 * np.pi * np.cumsum(90 + 130 * np.exp(-q * 45)) / SR) * np.exp(-q * 22) + filt(R.standard_normal(len(q)), 'lowpass', 1400) * np.exp(-q * 50) * .5, g)
def riser(t, d, g=.4):
    sfx.add(t, sweep(d, 300, 9000, .8, 'up'), g); q = T(d); k = q / d
    y = saw(1, .01); f = 110 * 2 ** (k * 2); p = np.cumsum(f) / SR; y = sum(((p * (1 + e) + e * 7) % 1) * 2 - 1 for e in (-.006, 0, .006)) / 3; sfx.add(t, filt(y, 'bandpass', [300, 5000]) * k ** 2, g * .5)

# ---- harmony ----  F minor, D flat, A flat, E flat (two seconds each)
ROOT = [41, 37, 44, 39]; CH = [[65, 68, 72, 75], [65, 68, 72, 73], [63, 68, 72, 75], [63, 67, 70, 77]]
bar = lambda t: int(t // 2) % 4
STAB = {'a': [0, 3, 6, 10, 13], 'b': [0, 3, 6, 8, 11, 14], 'c': [2, 6, 10, 14]}
MEL = [[(0, 84), (3, 80), (6, 84), (8, 87), (11, 84), (14, 80)], [(0, 80), (3, 84), (6, 85), (10, 84), (12, 80)], [(0, 87), (3, 84), (6, 80), (8, 84), (11, 87), (14, 92)], [(0, 91), (3, 87), (6, 82), (10, 79), (12, 82), (14, 84)]]

def groove(t0, t1, stab='a', mel=0.0, light=False, fills=True):
    for b in np.arange(t0, t1 - .01, B):
        i = int(round(b / B)); last = b >= t1 - .51
        if not (light and i % 4 == 3): drum.add(b, KICK, .95)
        if i % 2 == 1: drum.add(b, CL[i % 4], .55)
        for k in range(4):
            s = b + k * S16
            if k != 2: drum.add(s, HT[(i + k) % 6], .17 if k else .23, .25 * (-1) ** k)
            drum.add(s, SK[(i * 3 + k) % 6], .3 if k % 2 else .2, -.35)
        drum.add(b + 2 * S16, OH[i % 4], .28, .1)
        c = bar(b); r = ROOT[c]
        for k, m, d in ((.25, r, .2), (.375, r + 12 if i % 2 else r, .11)) if light else ((0, r, .1), (.125, r, .1), (.25, r, .2), (.375, r + (12 if i % 2 else 7), .11)):
            bass.add(b + k, bassn(m, d), .62 if k else .4)
        if fills and last:
            for k, f in enumerate((190, 160, 130, 105)): drum.add(b + k * S16, tom(f), .38, (k - 1.5) * .3)
    for m in np.arange(t0, t1 - .01, 2):
        c = bar(m)
        for q in STAB[stab]:
            if m + q * S16 < t1 - .05: chord.add(m + q * S16, supersaw(CH[c], .24, 8200, 1100, 8), .62)
        if mel:
            for q, n in MEL[c]:
                if m + q * S16 < t1 - .05: lead.add(m + q * S16, pluck(n - 12, .5), mel, .15); lead.add(m + q * S16, pluck(n, .35, 1.2), mel * .45, -.2)

# 0 to 4: nearly nothing, then every lettering is a chord that climbs
t = T(2.0); pad.add(0, filt(R.standard_normal(len(t)), 'lowpass', 500) * .02 * np.minimum(1, t * 3), 1)
tap(1.95, .8, 1900); tap(2.02, .35, 1300)
STEP = [2, 2.25, 2.5, 2.75, 3, 3.125, 3.25, 3.375, 3.4375]
for i, s in enumerate(STEP):
    g = [5, 5, 7, 7, 8, 9, 10, 11, 12][i]; up = [44 + 12 * ((g + k) // 7) + [0, 2, 4, 5, 7, 9, 11][(g + k) % 7] for k in (0, 2, 4, 6)]; d = (STEP + [3.5])[i + 1] - s; hit.add(s, supersaw(up, d + .02, 6500, 1500, 5, r=.02), 1.0); drum.add(s, KICK[:int(min(.36, d + .06) * SR)] * .8, .8); drum.add(s, SN, .35 + i * .04)
riser(2.0, 1.5, .5); tap(3.52, .25, 900); whoosh(3.62, .42, .5)
impact(4.0, 1.1); groove(4, 12, 'a', .0); groove(12, 16, 'b', .34)
for b in np.arange(5.98, 7.9, .5): whoosh(b - .06, .3, .16, pan=.4)
whoosh(5.5, .6, .4); whoosh(7.3, .75, .55); impact(8.0, .5); whoosh(8.7, .8, .3); whoosh(9.75, .5, .35); tap(10.36, .3); tap(10.86, .3); tap(11.36, .3); whoosh(11.75, .5, .4)
for i, b in enumerate((12.5, 13, 13.5, 14)):
    for k in range(7): thud(b - .02 + k * .016, .16)
    thud(b, .55); lead.add(b, bell([80, 84, 87, 92][i]), .5)
whoosh(13.85, .5, .5); impact(14, .55); tap(14.5, .4); [lead.add(14.9 + k * .07, bell(n, 1.1), .32) for k, n in enumerate((82, 87, 91))]
# 16 to 24: garages, heavier
groove(16, 24, 'c', .0); whoosh(16.1, .8, .35, False); sfx.add(16.2, sweep(.85, 90, 260, .8, 'mid'), .7)
for k in range(5): q = T(.4); sfx.add(16.99 + k * .045, sum(np.sin(2 * np.pi * f * q) for f in (1250 + k * 170, 2310 + k * 260, 3870)) * np.exp(-q * 16) * .2, .5, (k - 2) * .3)
whoosh(17.4, .65, .55); impact(18, .4)
for k in range(16): tap(18.1 + k * .055, .13, 2200 + (k * 577) % 1500)
tap(19, .35); tap(19.5, .35); whoosh(18.95, .3, .2); whoosh(19.45, .3, .2); impact(20, .4)
for k in range(17): q = T(.05); sfx.add(20.28 + k * .055, filt(R.standard_normal(len(q)), 'bandpass', [500, 2600]) * np.exp(-q * 70), .3)
thud(21.25, .8); [whoosh(21.8 + k * .1, .4, .32, pan=(-.5, .5, -.5)[k]) for k in range(3)]
q = T(.75); sfx.add(22.05, filt(R.standard_normal(len(q)), 'bandpass', [1500, 5000]) * (np.sin(2 * np.pi * 26 * q) > 0) * .3, .25)
# 24 to 32: offices, lighter and brighter
groove(24, 28, 'b', .42, light=True); groove(28, 32, 'b', .42)
for b in (24.5, 25, 25.5, 26.5, 27, 27.5, 28.5, 29, 29.5, 30, 30.5): tap(b, .4)
for b in (24, 24.5, 25, 25.5): pop(b, 380 + (b - 24) * 160, .32)
whoosh(25.75, .5, .4); whoosh(27.75, .5, .35); whoosh(29.8, .9, .4, False); [lead.add(30.72 + k * .08, bell(n, 1.3), .4) for k, n in enumerate((79, 82, 87))]
# 32 to 40: salons, the full tune
groove(32, 40, 'a', .5)
for i in range(8): pop(32 + i * .5 + .03, 300 + i * 45, .34, .3 * (-1) ** i); whoosh(31.94 + i * .5, .34, .16)
thud(32.25, .7); [tap(36 + k * .125, .26, 1500 + k * 90) for k in range(8)]; whoosh(36.8, .45, .4); whoosh(37.6, .4, .3)
for i in range(3):
    whoosh(38 + i * .5, .5, .4, pan=.5)
    for k in range(6): pop(38.02 + i * .5 + k * .045, 600 + (k * 211 + i * 97) % 700, .16, (k - 2.5) * .3)
# 40 to 48: it all drops away, then builds
for m, g in ((40, .5), (42, .6), (44, .7), (46, .8)): pad.add(m, supersaw([n - 12 for n in CH[bar(m)]] + [CH[bar(m)][0]], 2.05, 1500 + (m - 40) * 260, 1000, .3, a=.12, s=.9, r=.12), g)
impact(40, .45); tap(41, .5); whoosh(41.05, .5, .3)
for k in range(14): tap(41.75 + k * .125, .5, 1700 + (k * 379) % 700)
for m in (40, 42, 44, 46):
    for q, n in MEL[bar(m)]: lead.add(m + q * S16, pluck(n - 12, .5), .4, .15)
for i, b in enumerate((44, 44.5, 45, 45.5, 46, 46.5, 47, 47.5)): tap(b, .4); drum.add(b, KICK, .7); hit.add(b, supersaw(CH[bar(b)], .3, 5200, 900, 8), .5)
for b in (44.5, 45.5): drum.add(b, CL[0], .4)
b = 46.0
while b < 47.72:
    drum.add(b, SN, .16 + .3 * (b - 46) / 1.75); b += .125 if b < 47 else .0625
riser(44.5, 3.25, .55); whoosh(47.45, .6, .6)
# 48 to 56: everything
impact(48, 1.2); groove(48, 56, 'a', .6, fills=False); groove(48, 56, 'c', 0, light=True, fills=False) if False else None
for m in (48, 50, 52, 54):
    for q, n in MEL[bar(m)]: lead.add(m + q * S16, supersaw([n, n - 12], .22, 6500, 1600, 6, v=5).mean(0), .3, 0)
whoosh(49.75, .35, .3); thud(50, .5); thud(51, .6); tap(51.02, .5); whoosh(51.4, .6, .5); impact(52, .5)
for b in (51.85, 52.35, 52.85): whoosh(b, .4, .35, pan=(.5, -.5, 0)[int((b - 51.8) / .5)])
tap(54, .5); whoosh(53.98, .7, .35)
for k, f in enumerate((190, 160, 130, 105)): drum.add(55.5 + k * S16, tom(f), .4, (k - 1.5) * .3)
# the big sheets, each with a word landing half a beat early
for s in (16, 24, 32): whoosh(s - 1.0, .6, .5); hit.add(s - .5, supersaw(CH[bar(s - .5)], .4, 6500, 1200, 6), .8); thud(s - .5, .7); whoosh(s - .2, .5, .35, False); impact(s, .6)
whoosh(39.35, .65, .4)
# 56 to the end: the name
whoosh(55.4, .6, .5); impact(56, 1.2)
for m, c, d in ((56, 1, 2.0), (58, 3, 2.0), (60, 2, 1.95)): pad.add(m, supersaw([n - 12 for n in CH[c]] + [ROOT[c] + 12], d, 3200, 1500, 1.2, a=.01, s=.75, r=.25 if m < 60 else 1.6), .85); bass.add(m, bassn(ROOT[c], d) * np.exp(-T(d) * (.6 if m < 60 else 1.6)), .7)
for k in range(11): pop(56.15 + k * .035, 420 + k * 60, .22, (k - 5) * .12); lead.add(56.9 + k * .075, pluck([72, 75, 77, 80, 84, 87, 89, 92, 96, 99, 104][k] - 12, .4), .36, (k - 5) * .1)
for i, n in enumerate((79, 82, 87, 91, 92)): lead.add(58 + i * .5, bell(n, 1.6), .6, (i - 1.5) * .25); tap(58 + i * .5, .2)
lead.add(60.02, bell(84, 1.9), .35); lead.add(60.02, bell(87, 1.9), .3); drum.add(56, CL[1], .5); drum.add(60, KICK, .8)

# ---- mix ----
duck = np.ones(N + SR * 6); env = 1 - .72 * np.exp(-T(.34) * 13) * np.minimum(1, (.34 - T(.34)) / .05)
kicks = [b for a, z in ((4, 16), (16, 24), (28, 40), (44, 48), (48, 56)) for b in np.arange(a, z, B)] + [b for b in np.arange(24, 28, B) if int(round(b / B)) % 4 != 3]
for b in kicks: i = int(b * SR); duck[i:i + len(env)] = np.minimum(duck[i:i + len(env)], env)
drum.fx(HighpassFilter(28), Compressor(-14, 3, 8, 90), Gain(1))
rv = lambda b, **k: Pedalboard([HighpassFilter(300), Reverb(**k)])(b.x.astype(np.float32), SR).astype(float)
drum.x += rv(drum, room_size=.25, damping=.6, wet_level=.10, dry_level=0, width=1)
chord.fx(HighpassFilter(170), Chorus(.6, .15, 7, 0, .3)); chord.x = (chord.x + rv(chord, room_size=.55, damping=.5, wet_level=.24, dry_level=0, width=1)) * duck
pad.x += rv(pad, room_size=.8, damping=.5, wet_level=.3, dry_level=0, width=1)
lead.fx(Delay(.375, .32, .24), HighpassFilter(220)); lead.x = (lead.x + rv(lead, room_size=.65, damping=.4, wet_level=.24, dry_level=0, width=1)) * (.35 + .65 * duck)
bass.fx(HighpassFilter(32), Compressor(-16, 3, 5, 80)); m = bass.x.mean(0); bass.x = np.array([m, m]) * (.12 + .88 * duck)
sfx.x += rv(sfx, room_size=.5, damping=.5, wet_level=.2, dry_level=0, width=1); hit.x += rv(hit, room_size=.8, damping=.5, wet_level=.22, dry_level=0, width=1)
parts = dict(drum=(drum, .62), bass=(bass, .84), chord=(chord, 3.5), lead=(lead, 1.25), pad=(pad, 1.0), sfx=(sfx, .72), hit=(hit, .72))
mix = sum(b.x[:, :N] * g for b, g in parts.values())
quiet = np.ones(N); quiet[int(47.75 * SR):int(48 * SR)] = .12; quiet[int(3.52 * SR):int(3.6 * SR)] = .5; mix *= filt(np.concatenate([np.ones(2000), quiet]), 'lowpass', 60, 1)[2000:]
mix *= np.minimum(1, (DUR - np.arange(N) / SR) / .7)
mix = Pedalboard([HighpassFilter(26), LowShelfFilter(90, 1.0), PeakFilter(3200, 4.0, .7), HighShelfFilter(9000, -1.0), Compressor(-15, 1.8, 18, 160)])(mix.astype(np.float32), SR)
met = pyln.Meter(SR); mix = mix * 10 ** ((-15.5 - met.integrated_loudness(mix.T)) / 20)
mix = Pedalboard([Limiter(-1.6, 120)])(mix.astype(np.float32), SR); pk = np.abs(mix).max(); mix *= min(1, .84 / pk)
sf.write('music.wav', mix.T, SR, subtype='PCM_16')
print('loudness %.1f, peak %.2f' % (met.integrated_loudness(mix.T), np.abs(mix).max()))
for n, (b, g) in parts.items(): print(n, 'rms while playing %.3f' % (np.sqrt((b.x[:, 4 * SR:56 * SR] ** 2).mean()) * g))
print('by section', [(a, round(float(20 * np.log10(np.sqrt((mix[:, a * SR:(a + 4) * SR] ** 2).mean()) + 1e-9)), 1)) for a in range(0, 60, 4)])
