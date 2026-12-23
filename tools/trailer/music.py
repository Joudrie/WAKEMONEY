# The trailer's music and sounds, all made from scratch. 150 beats a minute, 80 beats, 32 seconds. Times below are in beats.
import os, re
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../film/music.py')).read()
exec(src[:src.index('# ---- harmony')].replace('DUR = 48000, 62.0', 'DUR = 48000, 32.0').replace('.5, .125', '.4, .1'))
b = lambda x: x * B
nz = lambda d: R.standard_normal(int(d * SR))
def ex(d, k): return np.exp(-T(d) * k)
def fade(y, d=.01): n = min(len(y), int(d * SR)); y[-n:] *= np.linspace(1, 0, n); return y

# E minor, a riff that walks: E, G, A, C to B
RT = [40, 43, 45, 36]; TR = [[64, 67, 71, 74], [62, 67, 71, 74], [64, 69, 72, 76], [64, 67, 72, 76]]; ALT = [63, 66, 71, 75]
SEC = [0, 8, 24, 32, 48, 56, 64, 68, 76]; seg = lambda x: int((x - max(s for s in SEC if s <= x)) // 4) % 4  # every part starts home on E
STEP = [0, 3, 6, 7, 10, 12, 14]  # bass, in sixteenths of a four beat bar
PEN = [52, 55, 57, 59, 62, 64, 67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91, 93, 95, 98, 100, 103, 105, 107]
def horn(ms, d=.22, g=1.0):  # short brassy stab
    y = supersaw([n - 12 for n in ms] + ms, d, 6200, 700, 9, a=.012, s=.28, r=.05, v=5); return np.tanh(y * 1.7) * g
def rim():
    q = T(.05); return (np.sin(2 * np.pi * 1720 * q) + .6 * np.sin(2 * np.pi * 2480 * q)) * np.exp(-q * 130) * .5
def bell2(m, d=.5):
    q = T(d); f = hz(m); return fade((np.sign(np.sin(2 * np.pi * f * q)) * .3 + np.sin(2 * np.pi * f * 1.5 * q) * .5 + np.sin(2 * np.pi * f * q)) * np.exp(-q * 13)) * .4
HIT = []
def kickat(x, g=1.0): drum.add(b(x), KICK, .95 * g); HIT.append(b(x))
def groove(a, z, kicks=(0, 4, 8, 11, 14), stab=(0, 3, 6, 10), hats=True, low=True, horns=1.0):
    for k in range(int(a), int(z)):
        bar4 = k - int(a)
        if bar4 % 4 == 0:
            for s in kicks:
                if k + s / 4 < z: kickat(k + s / 4)
            for s in (4, 12):
                if k + s / 4 < z: drum.add(b(k + s / 4), CL[(k + s) % 4], .8); drum.add(b(k + s / 4), SN, .34)
            for s in (7, 15):
                if k + s / 4 < z: drum.add(b(k + s / 4), rim(), .34, .4)
            r = RT[seg(k)]
            if low:
                for i, s in enumerate(STEP):
                    if k + s / 4 < z:
                        n = r + (12 if s in (7, 14) else 0) - (1 if seg(k) == 3 and s >= 8 else 0); ln = (STEP + [16])[i + 1] - s; bass.add(b(k + s / 4), bassn(n, b(ln / 4) * .86), .95)
            for s in stab:
                if horns and k + s / 4 < z: chord.add(b(k + s / 4), horn(ALT if seg(k) == 3 and s >= 8 else TR[seg(k)], .2 if s else .3), .5 * horns)
        if hats:
            for s in range(4): drum.add(b(k + s / 4), HT[(k + s) % 6], (.34, .16, .26, .2)[s], .25)
            drum.add(b(k + .5), OH[k % 4], .3, -.25)
def slam(x, g=1.0): impact(b(x), g); chord.add(b(x), horn(TR[0], .34), .7 * g)

# 0 to 8: the hook. Three slams, then nothing at all
slam(0, .9); kickat(0); drum.add(0, CL[0], .7); slam(1, 1.0); kickat(1); drum.add(b(1), CL[1], .7)
for k in range(22): x = 1.08 + k * .083; q = T(.03); sfx.add(b(x), filt(nz(.03), 'bandpass', [1800, 7000]) * np.exp(-q * 150), .5, (-1) ** k * .35)
for k in range(8): kickat(1 + k * .25, .28) if k else None
slam(3, 1.0); kickat(3); drum.add(b(3), CL[2], .7); chord.add(b(3.75), horn(TR[0], .16), .6); kickat(3.75, .8); chord.add(b(4), horn(TR[1], .16), .6); kickat(4, .8); drum.add(b(4), CL[3], .6)
for x in (4.95, 5.6, 6.2):  # one lonely cricket
    for k in range(3): q = T(.045); sfx.add(b(x) + k * .062, np.sin(2 * np.pi * 4350 * q) * np.sin(np.pi * q / .045) ** 2, .17, .5)
q = T(b(1.7)); k = q / q[-1]; sfx.add(b(6.32), filt(nz(b(1.7))[:len(q)], 'lowpass', 240, 2) * (.55 + .45 * np.sin(2 * np.pi * np.cumsum(7 + 13 * (1 - k)) / SR)) * k ** .7 * np.minimum(1, (q[-1] - q) / .02), 2.6)
sfx.add(b(6.3), sweep(b(1.72), 260, 5200, .8, 'up'), .5)
for i, x in enumerate(np.linspace(6.5, 7.75, 12)): pop(b(x), 420 + (i * 173) % 520, .2, -.6 + i * .1)
for k in range(8): drum.add(b(7 + k / 8), SN, .1 + .05 * k)

# 8 to 24: eight big ones
slam(8, 1.25); groove(8, 24, horns=.9); whoosh(b(7.75), .3, .3)
for x, p in ((8.55, 1250), (8.7, 1650), (8.85, 1100), (9.1, 1900)): q = T(.3); sfx.add(b(x), sum(np.sin(2 * np.pi * p * m * q) for m in (1, 2.76, 5.4)) * np.exp(-q * 19) * .22, .5, (x - 8.8) * 2)
for k in range(14): q = T(.022); sfx.add(b(9.45) + k * .024, filt(nz(.022), 'bandpass', [900, 4200]) * np.exp(-q * 120), .4)
for x in (10, 12, 14, 20, 22): impact(b(x), .55)
for x in (9.8, 11.8, 21.75): whoosh(b(x), .3, .36)
thud(b(10.5), .6); [pop(b(11.35 + k * .06), 300 + k * 40, .22, (k - 3) * .25) for k in range(6)]
for k in range(12): lead.add(b(12 + k * .125), bell([88, 91, 95, 98, 100, 95, 91, 88, 95, 100, 103, 107][k], .5), .17, (-1) ** k * .5)
for x in (12.45, 13.05): sfx.add(b(x), sweep(.24, 2200, 7000, .5, 'mid'), .3)
q = T(b(.95)); f = 210 + 330 * (q / q[-1]) ** 1.5; y = np.cumsum(f) / SR; sfx.add(b(13.4), filt(((y % 1) * 2 - 1) * .5 + nz(b(.95))[:len(q)] * .35 * (np.sin(2 * np.pi * y) > 0), 'bandpass', [400, 6500]) * np.sin(np.pi * np.minimum(1, q / q[-1] * .98)) ** .5, .42)
q = T(.5); sfx.add(b(14), sum(np.sin(2 * np.pi * h * q) for h in (523, 1187, 1870, 2933)) * np.exp(-q * 8) * .16, .7)
thud(b(16.22), 1.0); impact(b(16.22), .5); thud(b(17), .5); [pop(b(17.15 + k * .1), 340 + k * 70, .22) for k in range(4)]
for k in range(9): sfx.add(b(17.85 + k * .25), fade(filt(nz(.09), 'bandpass', [700, 3600]) * ex(.09, 34)), .42 * (1 if k % 2 == 0 else .6), -.8 + k * .16)
q = T(b(.8)); sfx.add(b(18.6), sum(np.sin(2 * np.pi * h * (1 + .012 * np.minimum(1, q / .05)) * q) for h in (622, 740, 932, 1109)) * np.minimum(1, q / .02) * np.minimum(1, (q[-1] - q) / .08) * .16, .8)
q = T(b(.85)); y = np.cumsum(118 - 46 * q / q[-1]) / SR; sfx.add(b(20.02), np.tanh((filt((y % 1) * 2 - 1, 'bandpass', [140, 1100]) + filt(nz(b(.85))[:len(q)], 'bandpass', [180, 900]) * .9) * 2.2 * (1 + .5 * np.sin(2 * np.pi * 31 * q))) * np.sin(np.pi * q / q[-1]) ** .7, .75)
q = T(b(1)); sfx.add(b(20.78), filt(np.sign(np.sin(2 * np.pi * 118 * q)), 'bandpass', [600, 5000]) * np.sin(np.pi * q / q[-1]) ** .5, .13, .3)
[lead.add(b(21.55 + k * .08), bell(n, .9), .3) for k, n in enumerate((88, 91, 95, 100))]
for i, x in enumerate((22.45, 22.95, 23.45)): sfx.add(b(x - .1), sweep(.16, 900, 3800, .6, 'mid'), .3); lead.add(b(x), bell(95 + 2 * i, .7), .26); pop(b(x), 380 + 90 * i, .34)

# 24 to 32: the phone. Lighter, room to hear the taps
groove(24, 31, kicks=(0, 8, 11), stab=(), low=False)
for k in range(24, 32, 4): pad.add(b(k), supersaw(TR[seg(k)], b(4) * .98, 2400, 900, 1.2, a=.03, s=.8, r=.1), .42); bass.add(b(k), bassn(RT[seg(k)], b(3.4)), .6)
for k in range(28): n = TR[seg(24 + k // 4)][(k * 3) % 4] + (12 if k % 3 == 0 else 0); lead.add(b(24 + k / 4), pluck(n + 12, .32), .3, (-1) ** k * .3)
for i in range(4): x = 24 + i * 2; whoosh(b(x - .12), .34, .42, pan=.5 * (-1) ** i); tap(b(x + .95), .75, 1700); pop(b(x + .98), 300 + i * 50, .6); whoosh(b(x + .96), .3, .28); thud(b(x + 1.34), .55); chord.add(b(x + 1.34), horn(TR[seg(x)], .2), .5)
riser(b(29.5), b(2.45), .42)
for k in range(12): drum.add(b(30.5 + k / 8), SN, .1 + .035 * k)

# 32 to 48: faster. Every new one plays the next note up
slam(32, 1.1); groove(32, 48, stab=(0, 3, 6, 10, 13), horns=.8)
for i in range(8): x = 32 + i; whoosh(b(x - .1), .26, .42, pan=(0, .6, 0, -.6)[i % 4]); lead.add(b(x), bell2(PEN[5 + i], .4), .62); pop(b(x + .32), 330 + i * 30, .26)
impact(b(40), .7)
for i in range(16): x = 40 + i / 2; lead.add(b(x), bell2(PEN[5 + i], .3), .62, (-1) ** i * .25); thud(b(x), .3); sfx.add(b(x), sweep(.12, 5200, 1800, .7, 'down'), .24, (-1) ** i * .4)

# 48 to 56: a pop for every square, building
groove(48, 55, kicks=(0, 2, 4, 6, 8, 10, 12, 14), stab=(0, 6, 12), horns=.65)
CELL = [48 + k / 4 for k in range(6)] + [50 + k / 4 for k in range(6)] + [52 + k / 4 for k in range(12)]
for i, x in enumerate(CELL): lead.add(b(x), bell2(PEN[min(23, i)], .24), .6, ((i % 3) - 1) * .5); pop(b(x), 300 + i * 26, .36, ((i % 3) - 1) * .5)
riser(b(52), b(3.95), .55)
for k in range(24): drum.add(b(53 + k / 8), SN, .08 + .018 * k)

# 56 to 64: all of them. The full tune
slam(56, 1.35); groove(56, 62, horns=.9); whoosh(b(55.7), .4, .5)
MEL = [(56, 88), (56.75, 86), (57, 83), (57.5, 86), (58, 88), (58.75, 91), (59.25, 88), (59.75, 86), (60, 88), (60.75, 93), (61, 91), (61.5, 88), (61.75, 86)]
for x, n in MEL: lead.add(b(x), supersaw([n, n - 12], .3, 7000, 1700, 5, v=5).mean(0), .5)
for k in range(12): sfx.add(b(56.35 + k * .03), fade(filt(nz(.03), 'bandpass', [1500, 6000]) * ex(.03, 130)), .4, (k - 6) * .12)
for x in (58, 59, 60, 61): whoosh(b(x), .42, .26, pan=(x % 2) - .5)
kickat(62); chord.add(b(62), horn(TR[2], .3), .8); pop(b(62.03), 520, .8); lead.add(b(62.03), bell(100, 1.2), .4); drum.add(b(62), CL[0], .7)
riser(b(62.4), b(1.55), .5); whoosh(b(63.2), .4, .6)

# 64 to 68: stop and go, a new look on every hit
for i, x in enumerate((64, 64.5, 65, 65.5, 66, 67)): slam(x, .8 if i else 1.2); kickat(x); drum.add(b(x), CL[i % 4], .7); bass.add(b(x), bassn([40, 43, 45, 47, 48, 47][i], .22), 1)
for x in (66.75, 67.25, 67.5, 67.75): kickat(x, .6)
for k in range(8): drum.add(b(67 + k / 8), SN, .1 + .04 * k)

# 68 to the end: the name, with the toys landing
slam(68, 1.3); groove(68, 76, horns=.8)
for x, n in ((68, 88), (68.75, 86), (69, 83), (69.5, 86), (70, 88), (70.75, 91), (71.25, 93), (72, 95), (72.75, 93), (73, 91), (73.5, 88), (74, 91), (74.75, 88), (75.25, 86), (75.5, 83)): lead.add(b(x), supersaw([n, n - 12], .28, 7000, 1700, 5, v=5).mean(0), .42)
for x, p in ((68.2, -.6), (68.35, .7), (68.45, -.5), (68.7, 0), (69.0, 0), (69.2, .6)): thud(b(x), .85); thud(b(x) + .3, .3)
for k in range(4): pop(b(69 + k * .18), 460 + k * 60, .22)
slam(76, 1.2); kickat(76); drum.add(b(76), CL[0], .8); pad.add(b(76), supersaw([52, 59, 64, 67, 71, 76], b(4), 3600, 1500, 1.1, a=.01, s=.7, r=1.1), .7); bass.add(b(76), bassn(40, b(3.6)) * ex(b(3.6), 1.3), .9)
[lead.add(b(76 + k * .25), bell(n, 1.4), .34, (k - 2) * .3) for k, n in enumerate((88, 91, 95, 98, 100))]

# ---- mix ----
duck = np.ones(N + SR * 6); env = 1 - .7 * np.exp(-T(.26) * 15) * np.minimum(1, (.26 - T(.26)) / .05)
for h in HIT: i = int(h * SR); duck[i:i + len(env)] = np.minimum(duck[i:i + len(env)], env)
drum.fx(HighpassFilter(28), Compressor(-14, 3, 6, 80))
rv = lambda q, **k: Pedalboard([HighpassFilter(300), Reverb(**k)])(q.x.astype(np.float32), SR).astype(float)
drum.x += rv(drum, room_size=.22, damping=.6, wet_level=.10, dry_level=0, width=1)
chord.fx(HighpassFilter(180)); chord.x = (chord.x + rv(chord, room_size=.4, damping=.5, wet_level=.18, dry_level=0, width=1)) * (.25 + .75 * duck)
pad.x = (pad.x + rv(pad, room_size=.8, damping=.5, wet_level=.3, dry_level=0, width=1)) * (.3 + .7 * duck)
lead.fx(Delay(b(.75), .22, .16), HighpassFilter(240)); lead.x = (lead.x + rv(lead, room_size=.5, damping=.4, wet_level=.18, dry_level=0, width=1)) * (.45 + .55 * duck)
bass.fx(HighpassFilter(32), Compressor(-16, 3, 5, 80)); m = bass.x.mean(0); bass.x = np.array([m, m]) * (.12 + .88 * duck)
sfx.x += rv(sfx, room_size=.45, damping=.5, wet_level=.16, dry_level=0, width=1); hit.x += rv(hit, room_size=.75, damping=.5, wet_level=.2, dry_level=0, width=1)
parts = dict(drum=(drum, .66), bass=(bass, .84), chord=(chord, 2.5), lead=(lead, 1.0), pad=(pad, 1.4), sfx=(sfx, .72), hit=(hit, .44))
mix = sum(q.x[:, :N] * g for q, g in parts.values())
gate = np.ones(N)
def cut(x, z, v): gate[int(b(x) * SR):int(b(z) * SR)] = v
music_cut = np.ones(N); music_cut[int(b(4.42) * SR):int(b(6.9) * SR)] = 0  # silence under "Nobody asked."
music_cut = filt(np.concatenate([np.ones(4000), music_cut]), 'lowpass', 45, 1)[4000:]
mus = sum(parts[k][0].x[:, :N] * parts[k][1] for k in ('drum', 'bass', 'chord', 'lead', 'pad', 'hit')); fx = parts['sfx'][0].x[:, :N] * parts['sfx'][1]; mix = mus * music_cut + fx
mix *= np.minimum(1, (DUR - np.arange(N) / SR) / .5)
mix = Pedalboard([HighpassFilter(34), LowShelfFilter(70, -2.0), PeakFilter(3000, 2.0, .7), Compressor(-14, 2.0, 12, 140)])(mix.astype(np.float32), SR)
met = pyln.Meter(SR); mix = mix * 10 ** ((-16.4 - met.integrated_loudness(mix.T)) / 20)
mix = Pedalboard([Limiter(-1.6, 90)])(mix.astype(np.float32), SR); pk = np.abs(mix).max(); mix *= min(1, .86 / pk)
sf.write('music.wav', mix.T, SR, subtype='PCM_16')
print('loudness %.1f, peak %.2f' % (met.integrated_loudness(mix.T), np.abs(mix).max()))
for n, (q, g) in parts.items(): print(n, 'level %.3f' % (np.sqrt((q.x[:, int(b(8) * SR):int(b(76) * SR)] ** 2).mean()) * g))
print('by 4 beats', [(x, round(float(20 * np.log10(np.sqrt((mix[:, int(b(x) * SR):int(b(x + 4) * SR)] ** 2).mean()) + 1e-9)), 1)) for x in range(0, 80, 4)])
