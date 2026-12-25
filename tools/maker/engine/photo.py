#!/usr/bin/env python3
# Turns the owner's pictures (photos/in) into website pictures (photos/*.webp) and tells the truth about each one.
HELP = """Run it inside the customer's folder.
  photo.py                      every picture in photos/in -> photos/*.webp, a table, shots/photos.jpg (how each one comes out, and turned left and right
                                where the file doesn't say which way is up) and photos/look.txt, a line per photo for you to fill in after looking
  photo.py look <name> [...]    one picture big with a percent grid -> shots/photo.jpg. With choices behind it: only tries them
                                (to read a menu: look menu crop 0,0,100,50)
  photo.py set <name> [...]     do it again from the original with these choices. Kept in photos/edits.json
      as <new-name>             call it something else            also <new-name>   a second picture out of the same original
      turn 90 | -90 | 180       90 = to the right (clockwise)    straighten 2.5    a little to the right, minus = to the left
      crop x,y,w,h              percent of the whole picture, after turning. The grid in shots/photo.jpg shows it
      blur x,y,w,h              number plates, faces, phone numbers. Each blur is added, 'blur off' takes them all away
      bright 1.2                1 = as it is                     warm 3 | cool 3   1 a touch, 10 a lot
      clean                     smooths the speckles of a dark picture, edges stay. 'clean 2' = more. Goes well with bright
      clear                     takes the haze off (a dirty lens, into the sun, behind glass). Never by itself: look at it next to the old one
      bw                        black and white                  asis              leave light and color alone
      cut                       flat background to see-through. 'cut all' = also inside letters, 'cut edge' = only around it
      <choice> off              forget that one                  reset             forget them all
  A drawing (.svg in photos/in) becomes a picture like the others, 1600 px, drawn by the browser. Its <title> says what it shows.
                                Ready ones in the site's colors: node engine/draw.mjs <kind>
  photo.py split <name> before after      one file with two photos in it, on top of each other or side by side: finds the seam and the border and makes two pictures.
                                The top (or left) one gets the first name
  photo.py logo <name> [corners x,y x,y x,y x,y] [...]   a logo, or a photo of a sign -> photos/logo.webp, see-through, and shots/logo.jpg
      corners                   top left, top right, bottom right, bottom left of the sign, in percent
      wide 1.2                  stretch it back sideways when the sign was photographed from the side
      whole                     keep the background (a painted board that belongs to the sign)
Needs only Pillow. Two extras, and without them it says so and goes on: PDF needs pdftoppm (poppler). iPhone pictures (HEIC) need pillow-heif: the first
time there's one and nothing here can open it, this does `pip install pillow-heif` by itself, into a folder of its own (~/.cache/photo-heic)."""
import sys, os, html, importlib, re, json, math, io, time, shutil, subprocess, tempfile
from concurrent.futures import ProcessPoolExecutor
try:
    from PIL import Image, ImageChops, ImageCms, ImageDraw, ImageFile, ImageFilter, ImageFont, ImageMath, ImageOps, ImageStat
except ImportError:
    sys.exit('This needs Pillow: pip install Pillow')
Image.MAX_IMAGE_PIXELS = 400_000_000
BIG, Q = 1600, 82  # build.mjs makes the smaller sizes itself
SOFT, HEAVY = 900, 300_000  # a soft or hazy photo is saved this small, so it can't fill a screen. And no picture is heavier than this many bytes
PIC, HEIC = {'.jpg', '.jpeg', '.jfif', '.png', '.webp', '.gif', '.bmp', '.tif', '.tiff', '.avif', '.mpo'}, {'.heic', '.heif', '.hif'}
IN, OUT, EDITS, LOOK = 'photos/in', 'photos', 'photos/edits.json', 'photos/look.txt'
HEIF = os.path.expanduser('~/.cache/photo-heic')
KEYS = ['turn', 'straighten', 'corners', 'wide', 'crop', 'blur', 'bright', 'clean', 'clear', 'warm', 'bw', 'asis', 'cut', 'whole']
SQ = [i * i for i in range(256)]
clamp = lambda v, a, b: max(a, min(b, v))
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-') or 'photo'

# ---------- opening
def run(*cmd):
    try: return subprocess.run(cmd, capture_output=True, timeout=90).returncode == 0
    except (OSError, subprocess.TimeoutExpired): return False

def heif():
    if os.path.isdir(HEIF) and HEIF not in sys.path: sys.path.append(HEIF); importlib.invalidate_caches()
    try: import pillow_heif; pillow_heif.register_heif_opener(); return 1
    except Exception: return 0

def get_heif():  # once, before the work starts
    if heif() or any(map(shutil.which, ('heif-dec', 'heif-convert', 'sips'))): return
    print('iPhone pictures (HEIC): getting pillow-heif for them, once…', flush=True); run(sys.executable, '-m', 'pip', 'install', '-q', '--no-deps', '--target', HEIF, 'pillow-heif>=1,<2')

def heic(path, tmp):
    if heif(): return path
    out = os.path.join(tmp, 'h.png')
    for cmd in (['heif-dec', path, out], ['heif-convert', path, out], ['sips', '-s', 'format', 'png', path, '--out', out], ['magick', path + '[0]', out], ['convert', path + '[0]', out]):
        if shutil.which(cmd[0]) and run(*cmd) and os.path.exists(out): return out
    raise ValueError('can’t open HEIC on this computer. Do pip install pillow-heif, or ask for it as a JPG')

def load(path, need=BIG):  # the picture the right way up, in normal web colors, plus what the camera wrote in it
    with tempfile.TemporaryDirectory() as tmp:
        h = os.path.splitext(path)[1].lower() in HEIC
        src = heic(path, tmp) if h else path
        info, cutoff = {}, 0
        for tries in (0, 1):
            ImageFile.LOAD_TRUNCATED_IMAGES = bool(tries)
            im = Image.open(src)
            size, ex = im.size, im.getexif()
            if im.format in ('JPEG', 'MPO') and need < max(size): im.draft(None, (need * size[0] // max(size), need * size[1] // max(size)))
            icc = im.info.get('icc_profile')
            try: im.load(); break
            except OSError:
                if tries: raise
                cutoff = 1
        ImageFile.LOAD_TRUNCATED_IMAGES = False
    o = 1 if src != path else ex.get(0x112, 0)
    sub = ex.get_ifd(0x8769)
    info = dict(camera=bool(ex.get(0x10f) or ex.get(0x110)) or h, place=bool(ex.get_ifd(0x8825)), marked=o > 0, cutoff=cutoff, shot='screenshot' in str(sub.get(0x9286, '')).lower(), fmt=im.format, pdf=0)
    if im.mode.startswith('I') or im.mode == 'F':
        im = im.convert('F'); hi = im.getextrema()[1]; im = im.point(lambda v: v * (1 / 257 if hi > 255 else 1) + 0).convert('L')
    see = im.mode in ('RGBA', 'LA', 'PA', 'La', 'RGBa') or 'transparency' in im.info
    alpha = im.convert('RGBA').getchannel('A') if see else None
    if im.mode in ('P', 'PA', 'LA', '1', 'La', 'RGBa', 'RGBA', 'HSV'): im = im.convert('RGBA').convert('RGB')
    if icc:
        try:
            p = ImageCms.ImageCmsProfile(io.BytesIO(icc))
            if im.mode == 'CMYK' or 'srgb' not in ImageCms.getProfileDescription(p).lower(): im = ImageCms.profileToProfile(im, p, ImageCms.createProfile('sRGB'), outputMode='RGB')
        except Exception: pass
    if im.mode != 'RGB': im = im.convert('RGB')
    if alpha and alpha.getextrema()[0] < 250: im.putalpha(alpha)
    t = {2: 0, 3: 3, 4: 1, 5: 5, 6: 4, 7: 6, 8: 2}.get(o)
    if t is not None: im = im.transpose(t)
    info['size'] = size if o < 5 else size[::-1]
    im.info = {}
    return im, info

# ---------- measuring
def fit(im, L, up=0):
    k = L / max(im.size)
    if k >= 1 and not up: return im
    s = (max(1, round(im.width * k)), max(1, round(im.height * k)))
    if im.mode == 'RGBA': return im.convert('RGBa').resize(s, Image.LANCZOS).convert('RGBA')
    return im.resize(s, Image.LANCZOS, reducing_gap=3.0)

def shift(g, x, y): return ImageChops.difference(g, ImageChops.offset(g, x, y))
def cells(im, nx, ny, n=0): return im.resize((nx, ny), Image.BOX, (0, 0, nx * n, ny * n) if n else None).tobytes()
def energy(im): return sum(map(int.__mul__, im.histogram(), SQ)) / (im.width * im.height)

def crisp(g):  # 0.06 = mush, 0.1 = just sharp enough, 0.2 and up = crisp. Only where there's something to see, the middle counts most
    w, h = g.size; nx, ny = (11, max(3, round(11 * h / w))) if w >= h else (max(3, round(11 * w / h)), 11)
    A, B = [[shift(g, k, 0), shift(g, 0, k)] for k in (1, 4)]; T = []
    for j in range(ny):
        for i in range(nx):
            b = (4 + i * (w - 4) // nx, 4 + j * (h - 4) // ny, 4 + (i + 1) * (w - 4) // nx, 4 + (j + 1) * (h - 4) // ny)
            T.append((math.hypot((i + .5) / nx - .5, (j + .5) / ny - .5) / .707, [energy(x.crop(b)) for x in A], [energy(x.crop(b)) for x in B]))
    noise = [sorted(t[1][k] for t in T)[len(T) // 12] for k in (0, 1)]; top = [max(t[2][k] for t in T) for k in (0, 1)]; R = []
    for c, a, b in T:
        r = [max(0, a[k] - noise[k]) / (b[k] - noise[k]) for k in (0, 1) if b[k] - noise[k] > max(30, .05 * top[k])]
        if r: R.append((min(r) if len(r) > 1 else r[0] * .9, c))
    if len(R) < 2: return None, None
    mean = lambda L, k: sum(L[:k]) / len(L[:k])
    everywhere = mean(sorted((r * (1 - .3 * c * c) for r, c in R), reverse=True), max(3, len(T) // 8))
    mid = sorted((r for r, c in R if c < .5), reverse=True)
    return everywhere, mean(mid, max(2, len(T) // 16)) if len(mid) > 1 else None

def sharpness(im):  # a score, and up to how many pixels (longest side) it still looks sharp
    g = im.convert('L'); S = []; n = max(im.size); L = min(BIG, n)
    while 1:
        a, m = crisp(fit(g, L))
        if a is None: return (S[0][1] if S else None), n, 0
        S.append((L, a if m is None else .35 * a + .65 * m, m is not None and m < .085 and a > m * 1.5))
        if S[-1][1] >= .095 or L < 280: break
        L = round(L * .72)
    use = S[-1][0] if S[-1][1] >= .095 else S[-1][0] * .7
    if len(S) > 1 and S[-1][1] >= .095: use *= (S[-2][0] / S[-1][0]) ** ((S[-1][1] - .095) / max(.001, S[-1][1] - S[-2][1]))
    return S[0][1], round(use), S[0][2]

def grain(g, q=.2):  # how rough the calmest parts of a grey picture are. Grass and gravel are rough too, so on its own it only says what to smooth before reading
    n = 12; C = sorted(cells(shift(g, 1, 0), g.width // n, g.height // n, n)) if min(g.size) >= n else [0]; return C[int(len(C) * q)]

def specks(im):  # what a camera makes in the dark: rough even in the very calmest parts, and speckles of color
    Y, U, V = fit(im.convert('RGB'), 900).convert('YCbCr').split(); return grain(Y, .02), grain(U, .05) + grain(V, .05)

def writing(im):  # how clean the page around the text is, how much text, how far down it goes, and strokes across / down: under 1 = the text lies on its side
    g = fit(im.convert('L'), 900); w, h = g.size; n = 36; nx, ny = w // n, h // n
    if max(im.size) < 500 or not nx or not ny: return 0, 0, 0, 1
    if grain(g) > 2:  # speckles look like small print: smooth them, and give a dark page its white back
        g = g.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.9)); top = max(.1, median(g, .95)); g = g.point(lambda v: min(255, round(v / top * .94)))
        if grain(g) > 3: return 0, 0, 0, 1  # nothing but speckles left
    def grow(g, op):
        for o in ((1, 0), (2, 0), (4, 0), (0, 1), (0, 2), (0, 4)): g = op(g, ImageChops.offset(g, *o))
        return g
    best = (0, 0, 0, 1)
    for q in (g, ImageChops.invert(g)):
        paper = ImageChops.offset(grow(grow(q, ImageChops.lighter), ImageChops.darker), -7, -7)
        ink = ImageChops.subtract(paper, q).point(lambda v: 255 if v > 28 else 0)
        C, X, Y, R = [cells(x, nx, ny, n) for x in (ink, shift(ink, 1, 0), shift(ink, 0, 1), shift_blur(paper))]
        text = mess = across = down = 0; rows = set()
        for i, (c, x, y, r) in enumerate(zip(C, X, Y, R)):
            if 8 < c < 100 and x + y > 18 and r < 5: text += 1; across += x; down += y; rows.add(i // nx)
            elif r >= 5 or c >= 100: mess += 1
        N = nx * ny; best = max(best, (text / (text + mess + .01 * N) if text / N > .06 else 0, text / N, len(rows) / ny, across / (down + 1)))
    return best
def written(im):  # how many lines of writing stand under each other, all about as high. A menu has 20 and up, bricks and a woven chair 6 at most
    g = fit(im.convert('L'), 900); best = 0
    if grain(g) > 2: g = g.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.9))
    for q in (g, ImageChops.invert(g)):
        x = q
        for op in (ImageChops.lighter, ImageChops.darker):
            for o in ((1, 0), (2, 0), (4, 0), (0, 1), (0, 2), (0, 4)): x = op(x, ImageChops.offset(x, *o))
        ink = ImageChops.subtract(ImageChops.offset(x, -7, -7), q).point(lambda v: 255 if v > 28 else 0)
        for a in (-6, -4, -2, 0, 2, 4, 6, 88, 90, 92):
            t = ink.rotate(a, Image.NEAREST, expand=a > 80); h = t.height; n = max(4, t.width // 120); S = t.resize((n, h), Image.BOX).tobytes(); out = []
            for i in range(n):
                P = S[i::n]; runs = []; y = 0
                while y < h:
                    z = y
                    while z < h and (P[z] > 10) == (P[y] > 10): z += 1
                    runs.append((P[y] > 10, y, z)); y = z
                L = [(b, c) for (_, a0, a1), (k, b, c), (_, c0, c1) in zip(runs, runs[1:], runs[2:]) if k and 4 <= c - b <= 26 and a1 - a0 >= 3 and c1 - c0 >= 3]
                m = sorted(c - b for b, c in L)[len(L) // 2] if len(L) > 5 else 0; L = [l for l in L if m * .6 <= l[1] - l[0] <= m * 1.5]; out.append(sum(b[0] - a[0] < m * 4.5 for a, b in zip(L, L[1:])))
            best = max(best, sum(sorted(out)[-max(2, n // 2):]) / max(2, n // 2))
    return best
def shift_blur(g): return ImageChops.difference(g, g.filter(ImageFilter.GaussianBlur(5)))

def lines(im):  # how strongly things line up level and upright, and at what angle
    g = fit(im.convert('L'), 360); w, h = g.size; box = tuple(int(v) for v in (w * .17, h * .17, w * .83, h * .83)); out = []
    for e, up in ((shift(g, 0, 1), 0), (shift(g, 1, 0), 1)):
        e = e.point(lambda v: min(255, v * 4)); S = {}
        def s(a):
            if a not in S:
                r = e.rotate(a, Image.BILINEAR).crop(box); p = r.resize((r.width, 1) if up else (1, r.height), Image.BOX).tobytes()
                S[a] = sum((x - y) ** 2 for x, y in zip(p, p[1:])) / len(p)
            return S[a]
        b = max(range(-12, 13), key=s)
        for a in (b - .5, b + .5): s(a)
        b = max(S, key=S.get); out.append((b, S[b] / max(.01, sorted(S.values())[len(S) // 2]), S[b]))
    return out

def crooked(L):  # degrees to straighten, only when upright things (door frames, walls, signs) clearly agree
    (ha, hr, hs), (va, vr, vs) = L
    if vr > 5 and vs > 60 and abs(va) < 12: a = va
    elif hr > 5 and hs > 60 and vr > 2 and abs(ha - va) < 1.6: a = ha
    else: return 0
    return a if abs(a) >= 1 else 0

def sideways(im):
    s = fit(im.convert('RGB'), 200); g = s.convert('L'); w, h = s.size; e = shift_blur(g); sat = s.convert('HSV').getchannel('S')
    def diff(a, b): return sum(k * (ImageStat.Stat(x.crop(p)).mean[0] - ImageStat.Stat(x.crop(q)).mean[0]) / d for x, p, q, k, d in
        ((g, a, b, 1, ImageStat.Stat(g).stddev[0] + 1), (e, b, a, .6, ImageStat.Stat(e).mean[0] + .5), (sat, b, a, .4, ImageStat.Stat(sat).stddev[0] + 1)))
    v = diff((0, 0, w, int(h * .3)), (0, int(h * .7), w, h)); x = diff((0, 0, int(w * .3), h), (int(w * .7), 0, w, h))
    return abs(x) - abs(v) > 1.3  # only the clearest: a picture alone can't say which way is up

def finger(im):  # a big smooth skin-colored blob in a corner
    s = im.convert('RGB').resize((64, max(8, round(64 * im.height / im.width))) if im.width >= im.height else (max(8, round(64 * im.width / im.height)), 64), Image.BOX)
    w, h = s.size; b = s.tobytes(); P = [b[i:i + 3] for i in range(0, len(b), 3)]
    g = fit(im.convert('L'), 640); D = cells(ImageChops.difference(g, g.filter(ImageFilter.GaussianBlur(2))), w, h); busy = sum(D) / len(D)
    for name, cx, cy in (('top left', 0, 0), ('top right', w - 1, 0), ('bottom left', 0, h - 1), ('bottom right', w - 1, h - 1)):
        a = cy * w + cx; seen = {a}; todo = [a]; far = lambda p, q: abs(p[0] - q[0]) + abs(p[1] - q[1]) + abs(p[2] - q[2])
        while todo:
            i = todo.pop()
            for j in (i - 1 if i % w else -1, i + 1 if i % w < w - 1 else -1, i - w, i + w):
                if 0 <= j < w * h and j not in seen and far(P[j], P[i]) < 36 and far(P[j], P[a]) < 110: seen.add(j); todo.append(j)
        n = len(seen); x = sum(cy * w + i in seen for i in range(w)) / w; y = sum(i * w + cx in seen for i in range(h)) / h
        r, gr, bl = [sum(P[i][k] for i in seen) / n for k in range(3)]
        if .05 < n / (w * h) < .3 and .1 < x < .65 and .1 < y < .75 and r > 80 and gr >= bl * .95 and .3 < (r - bl) / r < .75 and r - gr > (gr - bl) * 1.3 and sum(D[i] for i in seen) / n < busy * .4: return name

def flat(im):  # share of neighbors with exactly the same color: cameras make little of it, screens and drawings a lot
    g = im.convert('RGB').convert('L'); return (shift(g, 1, 0).histogram()[0] + shift(g, 0, 1).histogram()[0]) / (2 * g.width * g.height)

def inside(im):  # the photo inside a screenshot, as a crop in percent
    s = im.convert('RGB').resize((120, 240), Image.BOX); g = s.quantize(24, dither=0); h = 240; w = 120; b = g.tobytes(); full = shift(im.convert('L'), 1, 0).point(lambda v: 255 if v else 0).resize((w, h), Image.BOX).tobytes()
    def band(n, busy):
        best = (0, 0); a = gap = 0; start = None
        for i in range(n + 1):
            if i < n and busy(i):
                if start is None: start = i
                end = i; gap = 0
            elif start is not None:
                gap += 1
                if gap > 2 or i == n: best = max(best, (end - start, start)); start = None; gap = 0
        return best[1], best[1] + best[0] + 1
    y0, y1 = band(h, lambda y: sum(v > 100 for v in full[y * w:(y + 1) * w]) > w * .45)
    if (y1 - y0) < h * .14: return
    H = [0] * 256
    for y in range(h):
        if not y0 <= y < y1:
            for v in b[y * w:(y + 1) * w]: H[v] += 1
    pal = g.getpalette(); of = lambda k: pal[k * 3:k * 3 + 3]; k0 = max(range(256), key=lambda k: H[k]); same_ = {k for k in range(len(pal) // 3) if sum(abs(p - q) for p, q in zip(of(k), of(k0))) < 8}
    page = lambda y: sum(v in same_ for v in b[y * w:(y + 1) * w]) > w * .5  # the edges are where the page's own color starts: a line of likes under the photo isn't part of it, a flat sky is
    if H[k0]:
        while y0 > 0 and not page(y0 - 1) and y0 > h * .05: y0 -= 1
        while y1 < h and not page(y1): y1 += 1
        for _ in range(10): y0 += page(y0); y1 -= page(y1 - 1)
    x0, x1 = band(w, lambda x: sum(full[y * w + x] > 100 for y in range(y0, y1)) > (y1 - y0) * .35)
    if (x1 - x0) < w * .4 or (y1 - y0) * (x1 - x0) > .97 * w * h: return
    r = [(x0 + .6) / w if x0 > 1 else 0, (y0 + .8) / h, (x1 - .6) / w if x1 < w - 1 else 1, (y1 - .8) / h]
    return [round(100 * v, 1) for v in (r[0], r[1], r[2] - r[0], r[3] - r[1])]

def bar(im):  # the strip with the time and the battery at the top of a phone's screen
    w, h = im.size; s = im.convert('L').crop((0, round(h * .014), w, round(h * .045))); H = s.histogram(); c = max(range(256), key=lambda i: H[i]); s = s.point(lambda v: 255 if abs(v - c) > 60 else 0)
    part = lambda a, b: ImageStat.Stat(s.crop((int(w * a), 0, int(w * b), s.height))).mean[0] / 255
    return sum(H[max(0, c - 8):c + 9]) > .6 * sum(H) and part(0, .34) > .008 and part(.66, 1) > .008 and part(.34, .66) < .5

def over(im):  # the time on the left and the battery on the right, white or black, laid over a photo (a story, a full screen picture)
    g = fit(im.convert('L'), 1300); w, h = g.size; g = g.crop((0, 0, w, round(h * .07)))
    for q in (g, ImageChops.invert(g)):
        m = ImageChops.darker(ImageChops.subtract(q, q.filter(ImageFilter.GaussianBlur(w / 40))).point(lambda v: 255 if v > 34 else 0), q.point(lambda v: 255 if v > 222 else 0))
        L, R = [m.crop((round(w * a), 0, round(w * b), g.height)).resize((1, g.height), Image.BOX).tobytes() for a, b in ((.04, .36), (.64, .97))]; y = 0; busy = [a > 4 or b > 4 for a, b in zip(L, R)]
        while y < len(busy):
            a = y
            while any(busy[y:y + 4]): y += 1
            if .006 * h < y - a < .03 * h and a > 2 and y < len(busy) and sum(l > 3 and r > 3 for l, r in zip(L[a:y], R[a:y])) > .5 * (y - a): return 1
            y += 1
    return 0

def washed(im):  # how much of it is burned out to white, in the whole picture and in the middle of it
    s = fit(im.convert('RGB'), 400); hi = ImageChops.lighter(ImageChops.lighter(*s.split()[:2]), s.getchannel(2)).point(lambda v: 255 if v > 251 else 0); m = ImageChops.darker(hi, s.convert('L').point(lambda v: 255 if v > 224 else 0)); w, h = s.size
    return ImageStat.Stat(m).mean[0] / 255, ImageStat.Stat(m.crop((w // 4, h // 4, w - w // 4, h - h // 4))).mean[0] / 255

def hazy(im):  # a veil over everything (into the sun, a dirty lens, behind glass, fog): nowhere really dark, in any color. A gray wall is like that by itself
    s = fit(im.convert('RGB'), 400); a, b, c = s.split(); d = ImageChops.darker(ImageChops.darker(a, b), c).filter(ImageFilter.MinFilter(15))
    return median(s.convert('L'), .01) >= .13 and median(d, .25) >= .145 and median(s.convert('HSV').getchannel('S'), .9) > .25

def one_color(im):  # how much of it is the same color as the background
    s = im.convert('RGB').resize((80, 80), Image.NEAREST); q = s.quantize(24, dither=0); h = q.histogram(); k = max(range(24), key=lambda i: h[i]) * 3
    d = ImageChops.difference(s, Image.new('RGB', s.size, tuple(q.getpalette()[k:k + 3]))).split(); return sum(ImageChops.lighter(ImageChops.lighter(d[0], d[1]), d[2]).histogram()[:13]) / 6400

def pale(im):  # how much of it is light with little color, next to its own lightest part. Paper is, under a warm lamp too. A red fender isn't
    s = fit(im.convert('RGB'), 240).filter(ImageFilter.MaxFilter(5)).resize((40, 40), Image.BOX).tobytes(); P = [s[i:i + 3] for i in range(0, len(s), 3)]; top = max(90, sorted(max(p) for p in P)[len(P) * 95 // 100])
    return sum(max(p) > .55 * top and max(p) - min(p) < .5 * max(p) for p in P) / len(P)

def kind(im, info, crop):  # photo, shot (screenshot), paper, or art (a logo, a drawing)
    if im.mode == 'RGBA': return 'art'
    f = flat(im); w, h = im.size; share, text, rows, strokes = writing(im); info['strokes'] = strokes; info['grain'] = grain(fit(im.convert('L'), 900)); W, H = info['size']; png = info['fmt'] == 'PNG'
    if info['pdf']: return 'paper' if text > .05 else 'art'
    if not info['camera'] and not crop:
        if info['shot'] or (H / W > 1.9 or H / W > 1.7 and W in (640, 720, 750, 828, 1080, 1125, 1170, 1179, 1206, 1242, 1260, 1284, 1290, 1320, 1440)) and (f > .65 or f > .3 and (png or bar(im))) or H / W > 1.7 and over(im): return 'shot'
    plain = 0 if info['camera'] else one_color(im); art = plain > .5 or not info['camera'] and f > .65 and sum(shift(im.convert('L'), 1, 0).histogram()[40:]) > .025 * w * h
    if (share > .38 and (text > .2 or rows > .74 or not art) or not art and share > .3 and text > .165) and pale(im) > .6 and written(im) > 8 or info['grain'] > 2 and share > .25 and rows > .74 and pale(im) > .95 and written(im) > 8: return 'paper'
    if art: return 'art'
    return 'shot' if png and not info['camera'] and not crop and W > H and W >= 1000 and f > .5 and text > .05 else 'photo'

def median(g, p=.5):
    n = 0; h = g.histogram(); t = sum(h) * p
    for i, c in enumerate(h):
        n += c
        if n >= t: return i / 255
    return 1

# ---------- light and color, gently
def cast(s):  # how far off grey the light was (log of red/green and blue/green), and only when four ways of looking agree
    b = s.tobytes(); P = [p for p in (b[i:i + 3] for i in range(0, len(b), 3)) if 25 < max(p) < 250]
    if len(P) < 200: return 0, 0
    mean = lambda Q: [sum(p[k] for p in Q) / len(Q) for k in range(3)]
    ratio = lambda m: (math.log((m[0] + 1) / (m[1] + 1)), math.log((m[2] + 1) / (m[1] + 1)))
    e = [10 * (a + b) for a, b in zip(ImageStat.Stat(shift(s, 1, 0)).rms, ImageStat.Stat(shift(s, 0, 1)).rms)]
    top = sorted(P, key=lambda p: p[0] * 3 + p[1] * 6 + p[2])[len(P) * 88 // 100:]; grey = sorted(P, key=lambda p: (max(p) - min(p)) / (max(p) + 8))[:len(P) // 5]
    E, T, M, G = ratio(e), ratio(mean(top)), ratio(mean(P)), ratio(mean(grey)); out = []
    for k in (0, 1):
        d = 1 if T[k] + G[k] > 0 else -1; slack = .15 if d == (-1, 1)[k] else .1
        out.append(d * clamp((min(d * T[k], d * G[k] + slack / 2, d * E[k] + slack, d * M[k] + slack) - .04) * .85, 0, .32))
    return out

def light(im, e, paper=0, hold=0):  # one curve per color for the whole picture: exposure, a calmer light color, a touch of contrast. Nothing painted, nothing invented
    s = im.convert('RGB').resize((160, max(1, round(160 * im.height / im.width))) if im.width > im.height else (max(1, round(160 * im.width / im.height)), 160), Image.BOX)
    c = s.split(); g = s.convert('L'); q = lambda p: median(g, p); lo, mid, hi = q(.005), q(.5), median(ImageChops.lighter(ImageChops.lighter(c[0], c[1]), c[2]), .995); auto = not e.get('asis')
    gain = gam = 1; black = con = 0; wr = wb = 0; lift = 0
    if auto:
        black = clamp((lo - .03) * .7, 0, .12)
        top = (hi - black) / (1 - black); gain = clamp((.95 / max(top, .05)) ** .9, 1, 2.1) if top < .92 else 1
        m = clamp((mid - black) / (1 - black) * gain, .01, .99); want = clamp(.26 + m, .3, .42)  # a picture that's dark on purpose stays dark
        if m < want: gam = clamp(math.log(m + (want - m) * .65) / math.log(m), .7, 1)
        elif m > .72 and lo > .12 and not paper: gam = 1.12
        con = .05 * clamp((.8 - (q(.95) - q(.05)) * gain) / .3, 0, 1)
        wr, wb = cast(s)
        if m < .28 and not paper: wr *= .5; wb *= .5
        if hold: gain = 1 + (gain - 1) * .5; gam = 1 - (1 - gam) * .5  # dark with speckles: lighter only makes the speckles bigger
        lift = 0 if hold else .75 * clamp((.24 - q(.3)) / .12, 0, 1) * clamp((q(.97) - .6) / .25, 0, 1) * clamp((.3 - mid) / .1, 0, 1)
    n = e.get('warm', 0); wr -= .013 * n; wb += .018 * n
    k = [math.exp(-wr), 1, math.exp(-wb)]; y = .3 * k[0] + .59 + .11 * k[2]; k = [v / y for v in k]; gam /= e.get('bright', 1) ** 1.3; lut = []
    for c in k:
        for i in range(256):
            v = max(0, (i / 255 - black) / (1 - black)) * gain * c; t = min(.85, gain * c * .85); n = (gain * c - t) / (1 - t)
            if v > t: v = t + (1 - t) * n * ((v - t) / (gain * c - t)) / (1 + (n - 1) * ((v - t) / (gain * c - t)))  # bright spots roll off: white stays white, nothing burns out
            v = clamp(v, 0, 1); toe = clamp(v / .18, 0, 1); toe = .2 + .8 * toe * toe * (3 - 2 * toe) if gam < 1 else 1; v = v ** gam * toe + v * (1 - toe)  # black stays black
            lut.append(round(255 * clamp(v + con * math.sin(2 * math.pi * (v - .5)) * .6 * (1 if v > .5 else 1), 0, 1)))
    push = gain / gam; out = im.point(lut)
    if push > 1.5:  # a dark picture made lighter shows colored speckles: calm the color, keep the drawing
        Y, U, V = out.convert('YCbCr').split(); r = max(im.size) / 700 * clamp(push - 1, .5, 1.6); U, V = [c.filter(ImageFilter.GaussianBlur(r)) for c in (U, V)]
        out = Image.merge('YCbCr', (Y, U, V)).convert('RGB')
    if lift:  # a bright window behind: open the shadows a little, leave the window
        soft = out.convert('L').filter(ImageFilter.GaussianBlur(max(im.size) / 28)).point(lambda v: round(255 * lift * clamp((120 - v) / 90, 0, 1)))
        out = Image.composite(out.point([round(255 * (i / 255) ** .62) for i in range(256)] * 3), out, soft)
    return out, dict(push=push, warm=wr, blue=wb)

# ---------- shape
def straighten(im, a):
    if not a: return im
    w, h = im.size; r = math.radians(abs(a)); k = min(w / (w * math.cos(r) + h * math.sin(r)), h / (w * math.sin(r) + h * math.cos(r)))
    r = im.rotate(-a, Image.BICUBIC); cw, ch = int(w * k) - 2, int(h * k) - 2; x, y = (w - cw) // 2, (h - ch) // 2
    return r.crop((x, y, x + cw, y + ch))

def box(p, size, pad=0):
    x, y, w, h = p; W, H = size
    b = [clamp(round(v), 0, m) for v, m in (((x - w * pad) * W / 100, W), ((y - h * pad) * H / 100, H), ((x + w * (1 + pad)) * W / 100, W), ((y + h * (1 + pad)) * H / 100, H))]
    if b[2] - b[0] < 2 or b[3] - b[1] < 2: raise ValueError('that box is outside the picture: ' + ','.join(f'{v:g}' for v in p))
    return b

def hide(im, p):  # gone for good: only about 6 squares of color are left, then smoothed, with a soft edge outside the box
    b = box(p, im.size, .18); c = box(p, im.size, .09); r = im.crop(b).convert('RGB'); w, h = r.size; n = 6 / max(w, h); soft = min(w, h) * .025
    r = r.resize((max(1, round(w * n)), max(1, round(h * n))), Image.BOX).resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(max(w, h) / 16))
    m = Image.new('L', (w + 80, h + 80), 0); d = [40 + v - o if 0 < v - o < e else (0 if v - o <= 0 else e + 80) for v, o, e in zip(c, (b[0], b[1]) * 2, (w, h) * 2)]
    ImageDraw.Draw(m).rectangle(d, fill=255); m = m.filter(ImageFilter.GaussianBlur(soft)).crop((40, 40, 40 + w, 40 + h))
    im = im.copy(); im.paste(r, b[:2], m); return im

def flatten(im, c, wide=1):  # four corners of a sign -> a straight rectangle
    W, H = im.size; c = [(x * W / 100, y * H / 100) for x, y in c]; d = lambda a, b: math.dist(c[a], c[b])
    w, h = (d(0, 1) + d(3, 2)) / 2 * wide, (d(0, 3) + d(1, 2)) / 2; k = min(1, 1800 / max(w, h, 1)); w, h = round(w * k), round(h * k)
    if min(w, h) < 8: raise ValueError('those corners are too close together')
    A = []
    for (x, y), (u, v) in zip(((0, 0), (w, 0), (w, h), (0, h)), c): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]]
    for i in range(8):
        p = max(range(i, 8), key=lambda r: abs(A[r][i])); A[i], A[p] = A[p], A[i]
        if abs(A[i][i]) < 1e-9: raise ValueError('those four corners don’t make a shape. Order: top left, top right, bottom right, bottom left')
        for r in range(8):
            if r != i and A[r][i]: f = A[r][i] / A[i][i]; A[r] = [a - f * b for a, b in zip(A[r], A[i])]
    return im.transform((w, h), Image.PERSPECTIVE, [A[i][8] / A[i][i] for i in range(8)], Image.BICUBIC)

# ---------- a plain background to see-through
def clean(im, n=1):  # speckles out, edges stay: smooth where there's nothing but speckles, the picture itself where something is drawn. Nothing is made up
    r = max(im.size) / 1600; g = grain(fit(im.convert('L'), 900)); k = max(im.size) // 400 * 2 + 1; Y, U, V = im.convert('YCbCr').split()
    soft = Y.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(1.6 * r * n)); base = Y.filter(ImageFilter.GaussianBlur(2.6 * r)); edge = ImageChops.lighter(ImageChops.difference(base, ImageChops.offset(base, k, 0)), ImageChops.difference(base, ImageChops.offset(base, 0, k)))
    lo = 3 + g * .9 * n; mask = edge.point(lambda v: round(255 * clamp((v - lo) / (lo * 1.6), 0, 1))).filter(ImageFilter.GaussianBlur(2 * r)); some = Y.filter(ImageFilter.GaussianBlur(.6 * r * n)); U, V = [c.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(3 * r * n)) for c in (U, V)]
    return Image.merge('YCbCr', (Image.composite(some, soft, mask), U, V)).convert('RGB')

def clear(im):  # haze off: the veil is what even the darkest spots around there have. What's nearly white stays as it is
    s = fit(im, 800); d = ImageChops.darker(ImageChops.darker(*s.split()[:2]), s.split()[2]).point(lambda v: min(v, 158)); f = 2 * round(max(s.size) / 160) + 1
    h = d.filter(ImageFilter.MinFilter(f)).filter(ImageFilter.GaussianBlur(max(s.size) / 32)).resize(im.size, Image.BICUBIC); calc = getattr(ImageMath, 'unsafe_eval', None) or ImageMath.eval
    out = Image.merge('RGB', [calc("convert(255 * (max(float(a) - .8 * h, 0) / (255 - .8 * h)) ** .85, 'L')", a=c, h=h) for c in im.split()])
    white = ImageChops.darker(ImageChops.darker(*im.split()[:2]), im.split()[2]).point(lambda v: round(255 * clamp((v - 205) / 30, 0, 1))).filter(ImageFilter.GaussianBlur(max(im.size) / 800)); return Image.composite(im, out, white)

def spread(im, mask):  # colors under the mask, smoothly carried on to everywhere else
    a = im.convert('RGB'); a.putalpha(mask); out = None
    for r in (60, 24, 9, 3, 1):
        s = a.convert('RGBa').filter(ImageFilter.GaussianBlur(r * max(im.size) / 160)); p = s.convert('RGBA'); c = p.convert('RGB')
        out = c if out is None else Image.composite(c, out, s.getchannel(3).point(lambda v: clamp((v - 12) * 5, 0, 255)))
    return out

def cut(im, how=1):
    if im.mode == 'RGBA': b = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); return (im.crop(b) if b else im), 'was see-through already'
    small = fit(im, 560); w, h = small.size; b = fit(im, 120).tobytes(); sw, sh = fit(im, 120).size; P = [b[i:i + 3] for i in range(0, len(b), 3)]
    rim = [i for i in range(sw * sh) if i < sw or i >= sw * (sh - 1) or i % sw in (0, sw - 1)]; c = [sorted(P[i][k] for i in rim)[len(rim) // 2] for k in range(3)]
    far = lambda p, q: max(abs(p[0] - q[0]), abs(p[1] - q[1]), abs(p[2] - q[2]))
    seen = {i for i in rim if far(P[i], c) < 40}; plain = len(seen) / len(rim); todo = list(seen)
    while todo:  # follow the background inward, so a shadow or uneven light still counts as background
        i = todo.pop()
        for j in (i - 1 if i % sw else -1, i + 1 if i % sw < sw - 1 else -1, i - sw, i + sw):
            if 0 <= j < sw * sh and j not in seen and far(P[j], P[i]) < 9 and far(P[j], c) < 70: seen.add(j); todo.append(j)
    mask = Image.frombytes('L', (sw, sh), bytes(255 if i in seen else 0 for i in range(sw * sh))).filter(ImageFilter.MinFilter(3))
    back = spread(fit(im, 120), mask).resize(im.size, Image.BICUBIC)
    D = ImageChops.difference(im, back).split(); D = ImageChops.lighter(ImageChops.lighter(D[0], D[1]), D[2])
    noise = 255 * median(Image.composite(fit(D, 120), Image.new('L', (sw, sh)), mask), 1 - .02 * len(seen) / (sw * sh)); low = clamp(noise * 1.5, 9, 40)
    if not seen or mask.getextrema()[1] == 0: return im, 'the background isn’t plain, so it’s still there'
    def most(g, steps):  # the strongest difference close by
        for k in steps: g = ImageChops.lighter(g, ImageChops.offset(g, k, 0)); g = ImageChops.lighter(g, ImageChops.offset(g, 0, k))
        return ImageChops.offset(g, -(sum(steps) // 2), -(sum(steps) // 2))
    near, wide = most(D, (1, 2, 3)), most(D, (1, 2, 4, 8, 3))
    calc = getattr(ImageMath, 'unsafe_eval', None) or ImageMath.eval
    matte = calc(f'convert(min(max(min(((d - {low}) / max(n - {low}, 1) - .14) * 354, (d / max(w, 1) - .13) * 2500), 0), 255), "L")', d=D.convert('F'), n=near.convert('F'), w=wide.convert('F'))  # the second part drops the dirt a jpg leaves around letters
    # which of the background is really outside
    ds = D.resize((w, h), Image.BOX).tobytes(); bg = bytes(1 if v < low * 1.6 else 0 for v in ds); part = [0] * (w * h); inks = {}; holes = {}
    def fill(a, k, v):  # every pixel of the same sort that touches this one
        part[a] = k; todo = [a]; x0 = x1 = a % w; y0 = y1 = a // w; near = {}; n = peak = 0
        while todo:
            i = todo.pop(); n += 1; peak = max(peak, ds[i]); x = i % w; y = i // w; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y)
            for j in (i - 1 if x else -1, i + 1 if x < w - 1 else -1, i - w, i + w):
                if 0 <= j < w * h and not part[j]:
                    if bg[j] == v: part[j] = k; todo.append(j)
                elif 0 <= j < w * h and part[j] != k: near[part[j]] = near.get(part[j], 0) + 1
        return n, x0, y0, x1, y1, max(near, key=near.get) if near else 0, peak
    for a in [i for i in range(w * h) if i < w or i >= w * (h - 1) or i % w in (0, w - 1)]:
        if bg[a] and not part[a]: fill(a, 1, 1)
    for a in range(w * h):
        if not bg[a] and not part[a]: inks[-a - 2] = fill(a, -a - 2, 0)
    for a in range(w * h):
        if not part[a]:
            f = fill(a, a + 2, 1); holes.setdefault(f[5], []).append((a + 2, *f))
    top = max((f[6] for f in inks.values()), default=0); dirt = {k for k, f in inks.items() if f[0] < 13 and f[6] < .4 * top or min(f[3] - f[1], f[4] - f[2]) < 3 and f[6] < .2 * top}; real = [f for k, f in inks.items() if k not in dirt] or [(1, 0, 0, w, h)]
    W, H = max(f[3] for f in real) - min(f[1] for f in real) + 1, max(f[4] for f in real) - min(f[2] for f in real) + 1; out = {1}; kept = 0
    for owner in sorted(inks, reverse=True):  # from the outside in. The hole in an O shows what's behind the logo. White letters on a red badge, or a white panel in a frame, belong to it
        n, x0, y0, x1, y1, _, _ = inks[owner]; L = holes.get(owner, []); first = -owner - 2; free = first < w or part[first - w] in out; small = max(x1 - x0, y1 - y0) < 60
        size = n + sum(o[1] for o in L); full = size / ((x1 - x0 + 1) * (y1 - y0 + 1)); real = [o for o in L if o[1] > max(6, .0015 * size)]
        island = lambda o: sum(p < 0 and p != owner and p not in dirt for y in range(o[3], o[5] + 1) for p in part[y * w + o[2]:y * w + o[4] + 1]) > .03 * o[1]
        badge = full > .45 and (len(real) > 3 or any(island(o) for o in real))
        for o in L:
            panel = o[4] - o[2] > .4 * W and o[5] - o[3] > .4 * H
            if how == 'all' or how != 'edge' and free and not badge and not panel and (o[1] > 3 or small): out.add(o[0])
            elif o[1] > 30: kept += 1
        if free and small and not badge and how != 'edge': out.add(owner)  # small letters: the soft edge decides everywhere
    outside = Image.frombytes('L', (w, h), bytes(255 if p in out else 0 for p in part)).filter(ImageFilter.MaxFilter(5)).resize(im.size, Image.BILINEAR).point(lambda v: 255 if v > 40 else 0)
    alpha = Image.composite(matte, Image.new('L', im.size, 255), outside)
    dirt = {k for k in dirt if -k - 2 < w or part[-k - 2 - w] in out}
    if dirt: shape = lambda S: Image.frombytes('L', (w, h), bytes(255 if p in S else 0 for p in part)); alpha.paste(0, (0, 0), ImageChops.darker(shape(dirt).filter(ImageFilter.MaxFilter(5)), shape(dirt | {p for p in out if p > 0})).resize(im.size, Image.NEAREST))
    solid = alpha.point(lambda v: 255 if v > 245 else 0); im = Image.composite(im, spread_near(im, solid), solid); im.putalpha(alpha)
    b = alpha.point(lambda v: 255 if v > 60 else 0).getbbox()
    if not b: raise ValueError('nothing is left after taking the background away')
    im = im.crop((max(0, b[0] - 2), max(0, b[1] - 2), min(im.width, b[2] + 2), min(im.height, b[3] + 2)))
    note = [] if plain > .85 else ['the background isn’t plain, look closely at the edges']
    if kept and how != 'edge': note.append('parts inside with the color of the background were kept. To make those see-through too: cut all')
    return im, '. '.join(note)

def spread_near(im, solid):  # half see-through edge pixels take the color of the solid pixel next to them, so no white line stays around it
    a = im.convert('RGB'); a.putalpha(solid); a = a.convert('RGBa'); out = im
    for r in (6, 2.5, 1): s = a.filter(ImageFilter.GaussianBlur(r)); out = Image.composite(s.convert('RGBA').convert('RGB'), out, s.getchannel(3).point(lambda v: 255 if v > 6 else 0))
    return out

SIDES = ('left', 'top', 'right', 'bottom')
def ink(im):  # what isn't background, white on black. None = the background isn't plain, so nobody can say
    if im.mode == 'RGBA': return im.getchannel('A').point(lambda v: 255 if v > 60 else 0)
    t = fit(im.convert('RGB'), 200); w, h = t.size; b = t.tobytes(); P = [b[i * 3:i * 3 + 3] for i in range(w * h) if i < w or i >= w * (h - 1) or i % w in (0, w - 1)]
    c = [sorted(p[k] for p in P)[len(P) // 2] for k in range(3)]
    if sum(max(abs(p[k] - c[k]) for k in range(3)) < 24 for p in P) < .6 * len(P): return None
    D = ImageChops.difference(im.convert('RGB'), Image.new('RGB', im.size, tuple(c))).split(); return ImageChops.lighter(ImageChops.lighter(D[0], D[1]), D[2]).point(lambda v: 255 if v > 60 else 0)

def edge(m, b, i, d=0):  # how much ink is on one side of a box, d pixels in
    x0, y0, x1, y1 = b; q = [(x0 + d, y0, x0 + d + 1, y1), (x0, y0 + d, x1, y0 + d + 1), (x1 - d - 1, y0, x1 - d, y1), (x0, y1 - d - 1, x1, y1 - d)][i]
    return m.crop(q).histogram()[255]

def roomy(im, b):  # a crop that slices a bit off the shape gets that much bigger. Through the middle of it: left alone, and said
    m = ink(im); W, H = im.size
    if not m: return b, []
    b = list(b); lim = [round(.08 * (b[2] - b[0])), round(.08 * (b[3] - b[1]))]; first = list(b); through = set()
    for _ in range(3):
        for i, by in ((0, -1), (1, -1), (2, 1), (3, 1)):
            if i in through: continue
            while edge(m, b, i) and 0 < b[i] < (W, H)[i % 2] and abs(b[i] - first[i]) < lim[i % 2]: b[i] += by
            if edge(m, b, i) and 0 < b[i] < (W, H)[i % 2]: b[i] = first[i]; through.add(i)
    return b, [SIDES[i] for i in sorted(through)]

def sliced(im):  # the sides where the shape runs into the edge of the file. A letter that just fits isn't cut, a round one gets a lot wider further in
    m = ink(im); out = []
    if not m: return out
    for i in range(4):
        n = im.size[1 - i % 2]; d = max(3, round(.02 * im.size[i % 2])); a, b = edge(m, (0, 0, *im.size), i), edge(m, (0, 0, *im.size), i, d)
        if a < .03 * n or im.mode == 'RGBA' and b <= a * 1.02: continue
        if b > a * 1.02 and d * a * a / (b * b - a * a) < .006 * im.size[i % 2]: continue
        out.append(SIDES[i])
    return out

def room(im):  # a hair of nothing around a cut out shape, so no edge gets flattened where it's shown
    A = im.getchannel('A'); b = A.point(lambda v: 255 if v > 8 else 0).getbbox()
    if not b: return im
    im = im.crop(b); A = A.crop(b); k = max(2, round(.008 * max(im.size))); c = [round(v) for v in ImageStat.Stat(im.convert('RGB'), A.point(lambda v: 255 if v > 200 else 0)).mean] if A.getextrema()[1] > 200 else [0, 0, 0]
    out = Image.new('RGBA', (im.width + 2 * k, im.height + 2 * k), (*c, 0)); out.paste(im, (k, k)); return out

# ---------- one picture
def whole(path, e, need=BIG):  # opened, turned and straightened: the picture that percents are counted on
    im, info = load(path, need); t = {90: Image.ROTATE_270, 180: Image.ROTATE_180, 270: Image.ROTATE_90}.get(e.get('turn', 0) % 360)
    if t is not None: im = im.transpose(t); info['size'] = info['size'] if t == Image.ROTATE_180 else info['size'][::-1]
    return straighten(im, e.get('straighten', 0)), info

def need(e):
    c = e.get('crop'); return round(BIG * 1.15 / (max(.05, min(c[2], c[3]) / 100) if c else 1)) if not e.get('corners') else 6000

def make(path, e, logo=0, key=''):
    full, info = whole(path, e, need(e)); im = full; info['pdf'] = '.pdf#' in key.lower(); svg = key.lower().endswith('.svg') and not logo
    for b in e.get('blur', []): im = hide(im, b)
    if e.get('corners'): im = flatten(im, e['corners'], e.get('wide', 1))
    elif e.get('wide'): im = im.resize((round(im.width * e['wide']), im.height), Image.LANCZOS)
    c = e.get('crop') and not e.get('corners'); all_ = im
    art = (logo or e.get('cut')) and not e.get('corners') and not info['camera']; L = sliced(all_) if art else []; flat = [f'the logo touches the edge of the picture ({", ".join(L)}): a piece could be cut off. Ask for the original file'] if L else []
    if c:
        b = box(e['crop'], im.size)
        if art: b, L = roomy(im, b); flat += [f'the crop goes through the logo ({", ".join(L)}): give it more room'] if L else []
        im = im.crop(b)
    k = max(info['size']) / max(full.size); size = [round(v * k) for v in im.size] if not e.get('corners') else list(im.size)
    im = fit(im, BIG); before = im; what = 'drawing' if svg else kind(im, info, c or e.get('corners')) if not logo else 'art'; im = clear(im) if e.get('clear') and im.mode == 'RGB' else im; rgb = im.convert('RGB')
    s, use, back = (None, max(im.size), 0) if svg else sharpness(rgb) if min(im.size) > 40 else (0, 0, 0)
    if c and s and what == 'photo':  # a piece is never sharper than the picture it's from: only its grain got bigger
        w = fit(all_, BIG).convert('RGB'); w = clear(w) if e.get('clear') else w; s0, use0, _ = sharpness(w)
        if s0 and s0 < .095: s = min(s, s0); use = min(use, round(use0 * max(im.size) / max(w.size)))
    g = fit(rgb, 200).convert('L'); m = ImageStat.Stat(g).mean[0] / 2.55
    r = dict(size=size, clean=e.get('clean', 0), kind=what, sharp=s, use=use, back=back, light=round(m), dark=median(g, .5) < .13 and median(g, .97) < .5, warn=[], info=info)
    L = lines(rgb) if what == 'photo' and max(im.size) > 300 else None
    r['tilt'] = crooked(L) if L and not e.get('straighten') else 0
    r['side'] = 'turn' not in e and (info['strokes'] < .95 if what == 'paper' else what == 'photo' and not info['marked'] and min(im.size) > 200 and sideways(rgb))
    a, b = washed(before) if what == 'photo' else (0, 0); r['wash'] = round(100 * b) if b > .24 and a > .06 or a > .35 else 0
    W, H = info['size']; r['tall'] = what == 'photo' and not info['camera'] and not c and not e.get('corners') and (2 if H / W > 1.95 else H * 9 == W * 16 and W in (720, 1080))
    r['finger'] = what == 'photo' and not c and finger(rgb)
    r['inside'] = inside(full) if what == 'shot' and (bar(rgb) or not over(rgb)) else None
    r['hazy'] = what == 'photo' and hazy(rgb); r['doubt'] = 'turn' not in e and what == 'photo' and (not info['marked'] or bool(r['side']))
    r['up'] = not r['side'] and 'turn' not in e
    r['sig'] = list(rgb.convert('L').resize((24, 24), Image.BOX).tobytes())
    rough, color = specks(rgb) if what == 'photo' else (0, 0); r['grainy'] = color > 3; r['held'] = 0
    if r['grainy'] or rough > 1: r['held'] = not any(k in e for k in ('asis', 'bright', 'clean')) and light(fit(rgb, 200), e)[1]['push'] > 1.35
    if (e.get('clean') or r['held']) and what in ('photo', 'paper') and im.mode == 'RGB': im = rgb = clean(rgb, e.get('clean') or 1)
    if what in ('photo', 'paper') or not (logo and info['camera']) and (e.get('bright') or e.get('warm')):
        lit, how = light(rgb, e if what in ('photo', 'paper') else {**e, 'asis': 1}, what == 'paper', r['held'])
        if im.mode == 'RGBA': lit.putalpha(im.getchannel('A'))
        im = lit; r['push'] = how['push']
    if e.get('bw'): a = im.getchannel('A') if im.mode == 'RGBA' else None; im = im.convert('L').convert('RGB'); a and im.putalpha(a)
    note = ''
    if logo and info['camera'] and im.mode == 'RGB': im = light(im, e, 1)[0].filter(ImageFilter.MedianFilter(3))
    if e.get('cut') or logo and not e.get('whole'): im, note = cut(im, e.get('cut') or 1); im = room(im) if im.mode == 'RGBA' else im
    if what in ('photo', 'paper') and im.mode == 'RGB': im = im.filter(ImageFilter.UnsharpMask(.9, 45 if r.get('push', 1) < 1.5 and not e.get('clean') and not r['held'] else 25, 4 if e.get('clean') or r['held'] else 2))
    r['note'] = '. '.join(flat + [note] if note else flat)
    return im, before, r

def save(im, path, q=Q, r=None):
    if r and r.get('small'): im = fit(im, SOFT)
    out = Image.new(im.mode, im.size); out.paste(im); tmp = path + '.tmp'  # a new picture: no location, camera or date can come along
    while 1:  # grass and fur are heavy: a little less quality first, then a little smaller
        out.save(tmp, 'WEBP', quality=q, method=4)
        if os.path.getsize(tmp) <= HEAVY or max(out.size) < 500: break
        if q > 66: q -= 8
        else: out = fit(out, round(max(out.size) * .9))
    os.replace(tmp, path); return out

def judge(r):
    w, h = r['size']; info = r['info']; W = r['warn']; n = max(w, h); px = math.sqrt(w * h) * min(1, r['use'] / n); s = r['sharp']; k = r['kind']
    r['good'] = 'big' if px >= 740 else 'small only' if px >= 330 else 'don’t use'
    soft = s is not None and s < .095 and k == 'photo'; r['small'] = (soft or r['hazy']) and not r.get('yes')
    if r['small'] and r['good'] == 'big': r['good'] = 'small only'
    if k == 'shot':
        r['good'] = 'don’t use'; c = r['inside']
        W.append('looks like a screenshot' + (': the photo in it is  crop ' + ','.join(f'{v:g}' for v in c) + '  (look at its edges, a sign cut in half has to go too. Better: ask for the photo itself)' if c else ': ask for the photo itself'))
    if k == 'paper' and info['pdf']: r['good'] = 'don’t use'; W.append('a page to read: type it in, don’t show it')
    elif k == 'paper': W.append('look: could be paper. If it’s a menu or a list, type it in')
    if k == 'art': W.append('looks like a logo or a drawing, not a photo: try  logo')
    if math.sqrt(w * h) < 330: W.append('tiny: ask for the original')
    elif math.sqrt(w * h) < 740 and k == 'photo': W.append('small file: ask for the original')
    if s is None and k in ('photo', 'paper') and not info['pdf']: r['good'] = 'don’t use'; W.append('nothing sharp in it, blurry or blank: ask for another one')
    if s is not None and s < .095 and k in ('photo', 'paper'): W.append('focus is on the background' if r['back'] else 'blurry' if r['good'] == 'don’t use' or s < .075 else 'a little soft')
    if r['hazy']: W.append('looks hazy, like through a dirty window: try  clear')
    if r['dark']:
        W.append('very dark' + (', grainy when made lighter' if r['light'] < 9 else ''))
        if r['light'] < 9 and r['good'] == 'big': r['good'] = 'small only'
    if r['held']: W.append('dark and grainy: left dark, a little smoothed. For more:  bright 1.3 clean')
    elif r['grainy'] and not r['clean']: W.append('grainy: try  clean')
    if r['side']: W.append('maybe on its side: look at it turned, next to it in shots/photos.jpg')
    if r['tilt']: W.append(f'crooked: straighten {-r["tilt"]:g}'.replace('--', ''))
    if r['wash']: W.append(f'look: washed out, {r["wash"]}% of the middle is plain white and can’t be brought back. Ask for one with no flash'); r['good'] = 'small only' if r['good'] == 'big' else r['good']
    if r['tall']: W.append('look: as tall as a phone’s screen, could be a screenshot' if r['tall'] == 2 else 'look: the shape of a story, could have words or stickers on it')
    if r['finger']: W.append(f'maybe a finger, {r["finger"]}: crop')
    if info['cutoff']: r['good'] = 'don’t use'; W.append('the file is cut off: ask for it again')
    if k == 'drawing': W.append('a drawing: never under “our work”')
    if r['note']: W.append(r['note'])
    r['score'] = None if s is None else round(100 * (1 - math.exp(-max(0, s - .05) / .06)))
    return r

def job(a):
    root, src, page, name, e, yes = a; os.chdir(root)
    try:
        im, before, r = make(src, e, 0, page); r['yes'] = yes; judge(r); os.makedirs(OUT, exist_ok=True); im = save(im, f'{OUT}/{name}.webp', 92 if r['kind'] in ('art', 'shot', 'drawing') else Q, r)
        r.update(name=name, out=im.size, thumbs=[fit(before, 200), fit(im, 800)]); return r
    except Exception as x: return dict(name=name, bad=str(x) or type(x).__name__)

# ---------- all of them
def edits():
    if not os.path.exists(EDITS): return {}
    try: return json.load(open(EDITS))
    except ValueError: sys.exit(f'{EDITS} is broken. Fix it or delete it.')

def drawings(F):  # every .svg drawn by the browser once, all in one go: name of the file -> its .png in .cache/drawings
    import hashlib; here = os.path.dirname(os.path.abspath(__file__)); D = '.cache/drawings'; out = {}; todo = []
    for f in F: h = hashlib.sha1(open(f'{IN}/{f}', 'rb').read()).hexdigest()[:16]; out[f] = f'{D}/{h}.png'; todo += [] if os.path.exists(out[f]) else [f]
    if todo:
        os.makedirs(D, exist_ok=True); cmd = ['bash', f'{here}/slot.sh', 'node', f'{here}/draw.mjs', '--png'] + [x for f in todo for x in (os.path.abspath(f'{IN}/{f}'), os.path.abspath(out[f]))]
        try: r = subprocess.run(cmd, capture_output=True, text=True, timeout=240); why = ([l for l in r.stderr.splitlines() if 'rror' in l] or [''])[0]
        except (OSError, subprocess.TimeoutExpired) as x: why = str(x)
        for f in todo:
            if not os.path.exists(out[f]): out[f] = ValueError('the browser couldn’t draw it' + (f' ({why.strip()[:140]})' if why else ''))
    return out

def title(p):  # what a drawing says it shows
    s = open(p, encoding='utf-8', errors='replace').read(); m = re.search(r'<title[^>]*>([^<]+)</title>', s); w = re.sub(r'\s+', ' ', html.unescape(m[1])).strip() if m else re.sub(r'[-_]+', ' ', os.path.splitext(os.path.basename(p))[0]); w = re.sub(r'^drawing\s*:\s*', '', w, flags=re.I)
    return 'Drawing: ' + (w[0].lower() + w[1:] if re.match(r'(?:An?|The|Two|Three|Some|One)\b', w) else w)

def sources(tmp, only=None):  # [key, path, name] for every picture, pdf pages one by one, and what was left alone
    S, left, used = [], [], set()
    files = sorted(os.listdir(IN)) if os.path.isdir(IN) else []
    if any(os.path.splitext(f)[1].lower() in HEIC for f in files): get_heif()
    drawn = drawings([f for f in files if f.lower().endswith('.svg') and not f.startswith('.')])
    for f in files:
        p, x = f'{IN}/{f}', os.path.splitext(f)[1].lower()
        if f.startswith('.') or x in ('.aae', '.db', '.ini') or os.path.isdir(p): continue
        n = slug(os.path.splitext(f)[0]); n = n if n not in used else f'{n}-{x[1:]}'
        while n in used: n += '-2'
        if x in PIC or x in HEIC: used.add(n); S.append((f, p, n))
        elif x == '.svg':
            if isinstance(drawn[f], str): used.add(n); S.append((f, drawn[f], n))
            else: left.append(f'{f}: {drawn[f]}')
        elif x == '.pdf':
            d = f'{tmp}/{len(S)}'; os.makedirs(d)
            if not shutil.which('pdftoppm') or not run('pdftoppm', '-l', '20', '-scale-to', '2200', '-png', p, d + '/p'): left.append(f'{f}: can’t open PDF pages here (needs pdftoppm). Read it another way'); continue
            P = sorted(os.listdir(d))
            for i, q in enumerate(P): m = n if len(P) == 1 else f'{n}-{i + 1}'; used.add(m); S.append((f'{f}#{i + 1}', f'{d}/{q}', m))
        else: left.append(f'{f}: ' + ('a video, not a picture' if x in ('.mov', '.mp4', '.m4v', '.avi') else 'a drawing that stays sharp at any size: best as the logo, open it by hand' if x in ('.ai', '.eps') else 'not a picture'))
    return S, left

def plan(S, E):  # one line per finished picture: [key, path, name, choices]
    out = []
    for key, path, name in S:
        mine = [(n, e) for n, e in E.items() if e.get('from') == key]
        if not any(n == name or not e.get('also') for n, e in mine): out.append((key, path, name, {}))
        out += [(key, path, n, e) for n, e in mine]
    return out

def find(P, name):  # by the name it has, a name it had before, or the name of the owner's file
    n = name.lower(); n = os.path.splitext(n)[0] if os.path.splitext(n)[1] in PIC | HEIC | {'.svg'} else n; stem = lambda p: os.path.splitext(p[0])[0].lower()
    for test in (lambda p: p[2] == n, lambda p: p[0].lower() == name.lower(), lambda p: n in p[3].get('was', []), lambda p: stem(p) == n or slug(stem(p)) == slug(n), lambda p: p[2] == slug(n)):
        for p in P:
            if test(p): return p
    sys.exit(f'No picture called {name}. There is: ' + (', '.join(p[2] + ('' if slug(stem(p)) == p[2] or '.pdf#' in p[0].lower() else f' (from {p[0]})') for p in P) or 'nothing in photos/in'))

def dupes(R):
    def norm(a): m = sum(a) / len(a); a = [v - m for v in a]; n = math.sqrt(sum(v * v for v in a)) or 1; return [v / n for v in a]
    N = 24; part = lambda s, x, y: norm([s[j * N + i] for j in range(3 + y, N - 3 + y) for i in range(3 + x, N - 3 + x)]); mid = [part(r['sig'], 0, 0) for r in R]
    for i, a in enumerate(R):
        for j in range(i):
            if a['src'] == R[j]['src'] or 'drawing' in (a['kind'], R[j]['kind']): continue
            c = sum(map(float.__mul__, mid[i], mid[j]))
            if .6 < c < .94: c = max(sum(map(float.__mul__, mid[j], part(a['sig'], x, y))) for x in range(-3, 4) for y in range(-3, 4))
            if c >= .94:
                q = lambda r: (r['good'] == 'big' and not r['held'], r['good'] == 'small only', min(r['use'], max(r['size'])) * (r['sharp'] or 0)); b, w = (a, R[j]) if q(a) > q(R[j]) else (R[j], a)
                w['warn'].insert(0, f'nearly the same as {b["name"]}, use that one'); break

def table(R):
    cols = [('name', lambda r: r['name']), ('size', lambda r: '{}x{}'.format(*r['size'])), ('sharp', lambda r: '-' if r['kind'] == 'drawing' else '?' if r['score'] is None else f'{r["score"]}'), ('light', lambda r: f'{r["light"]}'), ('good for', lambda r: r['good']), ('watch out', lambda r: '. '.join(r['warn']))]
    rows = [[c[0] for c in cols]] + [[c[1](r) for c in cols] for r in R]; w = [max(len(r[i]) for r in rows) for i in range(len(cols))]
    for r in rows: print('  '.join(v.ljust(w[i]) for i, v in enumerate(r)).rstrip())

def font(n):
    try: return ImageFont.load_default(n)
    except TypeError: return ImageFont.load_default()

def onto(im, tile=10, dark='#cfcfcf'):  # see-through shows as a checkerboard
    if im.mode != 'RGBA': return im
    b = Image.new('RGB', im.size, 'white'); d = ImageDraw.Draw(b)
    for y in range(0, im.height, tile):
        for x in range(y // tile % 2 * tile, im.width, 2 * tile): d.rectangle((x, y, x + tile - 1, y + tile - 1), fill=dark)
    b.paste(im, (0, 0), im); return b

def wrap(d, text, f, width, most=9):  # words -> lines that fit
    out, line = [], ''
    for w in text.split():
        if line and d.textlength(f'{line} {w}', font=f) > width: out.append(line); line = w
        else: line = f'{line} {w}'.strip()
    out += [line] if line else []; return out if len(out) <= most else out[:most - 1] + [out[most - 1] + ' …']

def sheet(R, said=()):  # four on one picture: big, with its name. Next to it the same one turned left and right wherever nothing says which way is up
    os.makedirs('shots', exist_ok=True); files = []; pw, ph, tw, cw = 560, 680, 200, 800; f1, f2, f3 = font(30), font(19), font(17)
    for f in os.listdir('shots'):
        if re.fullmatch(r'photos(-\d+)?\.jpg', f): os.remove('shots/' + f)
    for n in range(0, len(R), 4):
        A = R[n:n + 4]; cells_ = []
        for r in A:
            t = r['thumbs'][1]; k = min(pw / t.width, ph / t.height); t = onto(t.resize((round(t.width * k), round(t.height * k)), Image.LANCZOS)); S = Image.new('RGB', (cw - 10, 1100), 'white'); d = ImageDraw.Draw(S)
            d.text((12, 8), r['name'], fill='#111', font=f1); S.paste(t, (12, 50)); x, y = pw + 24, 50
            if r['doubt']:
                d.rectangle((x - 4, y - 2, x + tw + 4, y + 50), fill='#c01818'); d.text((x + 4, y + 2), 'WHICH WAY IS UP?', fill='white', font=f2); d.text((x + 4, y + 25), 'the file doesn’t say', fill='white', font=f3); y += 58
                for word, how, turn in (('turned left', '-90', Image.ROTATE_90), ('turned right', '90', Image.ROTATE_270)): q = t.transpose(turn); q.thumbnail((tw, tw)); S.paste(q, (x, y)); d.text((x, y + q.height + 3), f'{word}: turn {how}', fill='#333', font=f3); y += q.height + 34
            q = r['thumbs'][0].copy(); q.thumbnail((120, 90)); S.paste(onto(q), (x, y)); d.text((x, y + q.height + 2), 'how it came in', fill='#777', font=f3); y = max(y + q.height + 26, 50 + t.height + 8)
            d.text((12, y), {'big': 'good for: full width', 'small only': 'good for: small only'}.get(r['good'], r['good']), fill={'big': '#0a7a33', 'small only': '#a65f00'}.get(r['good'], '#c01818'), font=f2); y += 26
            for line in wrap(d, '. '.join(r['warn']), f3, cw - 40, 3): d.text((12, y), line, fill='#444', font=f3); y += 22
            cells_.append(S.crop((0, 0, cw - 10, y + 10)))
        rows = [cells_[i:i + 2] for i in range(0, len(cells_), 2)]; H = [max(c.height for c in L) for L in rows]; W = cw * max(map(len, rows)) + 10; note = []
        if said and n + 4 >= len(R): d = ImageDraw.Draw(Image.new('RGB', (9, 9))); note = [l for x in said for l in wrap(d, '“' + x + '”', f2, W - 40)]
        S = Image.new('RGB', (W, sum(H) + 10 * len(H) + 10 + (len(note) * 25 + 44 if note else 0)), '#d9d9d9'); d = ImageDraw.Draw(S); y = 10
        for L, h in zip(rows, H):
            for i, c in enumerate(L): S.paste(c, (10 + i * cw, y))
            y += h + 10
        if note: d.text((14, y), 'The answers about the photos. Which one is it?', fill='#c01818', font=f2)
        for i, l in enumerate(note): d.text((14, y + 28 + i * 25), l, fill='#111', font=f2)
        p = 'shots/photos.jpg' if not n else f'shots/photos-{n // 4 + 1}.jpg'; S.save(p, quality=86); files.append(p)
    return files

# ---------- photos/look.txt: what only somebody who looks can say. engine/looks.mjs reads it, and the build warns while a line that's used is empty
def said(path='answers.txt'):  # what the answers say about the photos: "the gray one is Rex", "dont use the silver one", and the list under "pics:"
    if not os.path.exists(path): return []
    out = []; under = 0; PIC_ = r'\b(?:photos?|pics?|pictures?|headshots?|before (?:and|&|\+|n) after)\b'
    for l in open(path, encoding='utf-8', errors='replace').read().splitlines():
        t = l.strip(); item = re.match(r'[-•*]\s+', t); m = re.match(r'([^:]{2,40}):\s*(.*)$', t)
        if not t: under = 0; continue
        if re.match(r'(?:photo gallery|before and after|quote form|work photos)\s*:', t, re.I) or re.match(r'(?:from|to|subject|date)\s*:', t, re.I): continue
        if item and under: out.append(t[item.end():]); continue
        under = bool(re.search(PIC_, t, re.I) and t.endswith(':'))
        if under: continue
        for x in re.split(r'(?<=[.!?])\s+', t):
            if len(x.split()) < 4 or re.match(r'don.?t want\s*:', t, re.I) or re.search(r'\d{3}\W{0,2}\d{4}', x): continue
            if re.search(PIC_ + r'|\b(?:is|are|was|use|not|she\'?s|he\'?s|its|it\'?s) (?:in )?the (?:[\w-]+ ){0,3}ones?\b', x.replace('’', "'"), re.I) and not re.search(r'\bshow (?:prices|photos)\b|\bphotos? of (?:it|them) is (?:ok|fine)\b', x, re.I): out.append(x.strip())
    return list(dict.fromkeys(out))[:14]

LEFT = 'photos/.look.json'  # what this script itself put in look.txt: name -> [what it shows, up, sharp enough, who]. None = somebody wrote there

UP = 'the camera held it upright, turn it only if letters or furniture prove it'

def rows():  # photos/look.txt as it is now, line by line: name, its four spots, the line itself. A line that isn't about a photo has no name
    if not os.path.exists(LOOK): return []
    out = []
    for l in open(LOOK, encoding='utf-8-sig', errors='replace').read().splitlines():
        n, on, x = l.partition(':'); x = [v.strip() for v in x.split('|', 3)]; out.append([n.strip(), (x + [''] * 4)[:4], l] if on and not l.startswith('#') else [None, None, l])
    return out

def looks(): return {n: v for n, v, _ in rows() if n}

def listing(R, was={}, all_=0):  # what somebody wrote stays, word for word. Only a spot that's still the way this script left it changes, and new photos come under the others
    L = rows(); words_ = said(); now = {}; out = []
    try: left = json.load(open(LEFT, encoding='utf-8')) if L else {}
    except (OSError, ValueError): left = {}
    old = left.pop('#', []); rec = {was.get(n, n): v if len(v) == 4 else ['', '', *v] for n, v in left.items()}
    for r in R:
        why = [w for w, on in (('blurry', r['small'] and not r['hazy'] and (r['sharp'] or 0) < .075), ('soft', r['small'] and not r['hazy'] and (r['sharp'] or 0) >= .075), ('hazy', r['hazy']), ('washed out', r['wash']), ('a screenshot', r['kind'] == 'shot'), ('very dark', r['dark'] and r['good'] != 'big')) if on]
        num = re.findall(r'\d{3,}', r.get('src', '')); now[r['name']] = [title(IN + '/' + r['src']), 'drawn upright', 'yes', '-'] if r['kind'] == 'drawing' else ['', UP if r['kind'] == 'photo' and r['info']['marked'] and r['up'] else '', '' if r['good'] == 'big' else 'no: ' + (', '.join(why) or 'too small'), ' / '.join(x for x in words_ if any(re.search(rf'(?<!\d){k}(?!\d)', x) for k in num))]
    for n, v, l in L:
        if not n:
            if not (l.startswith(('# Look at each photo big', '# name: what it shows', '# The answers about the photos.')) or l.startswith('# > ') and l[4:] in words_ + old): out.append((None, None, l))
            continue
        name = was.get(n, n); mine = rec.get(name) or [''] * 4; is_ = v[:]
        if name in now:
            is_ = [a if b == c else b for a, b, c in zip(now[name], v, mine)]; rec[name] = [a if b == c else None for a, b, c in zip(now[name], v, mine)]
        elif all_ and v == mine: continue  # that photo is gone and nobody wrote anything
        out.append((name, is_, l if name == n and is_ == v else f'{name}: ' + ' | '.join(is_)))
    have = {n for n, _, _ in out}
    for n, v in now.items():
        if n not in have: rec[n] = v; out.append((n, v, f'{n}: ' + ' | '.join(v)))
    top = ['# Look at each photo big (shots/photos.jpg), then fill in what’s empty. The build warns while a photo on the site has an empty spot.',
           '# name: what it shows | which way is up (what hangs, hangs down; water falls; letters read; from above: shoes, plates and tools point up or down, not sideways) | sharp enough for full width: yes, no (no = saved small. Change it to yes and run photo.py again if it’s wrong) | who or what it is, if the answers say (- = they don’t). Can’t tell which room, whose dog, what breed? Write your guess with a ? behind it, and it’s in ASK.md']
    if words_: top += ['# The answers about the photos. Put each one behind the photo it’s about:'] + ['# > ' + x for x in words_]
    os.makedirs(OUT, exist_ok=True); here = {n for n, _, _ in out}
    with open(LOOK, 'w', encoding='utf-8') as f: f.write('\n'.join(top + [l for _, _, l in out]) + '\n')
    with open(LEFT, 'w', encoding='utf-8') as f: json.dump({'#': words_, **{n: v for n, v in rec.items() if n in here}}, f, ensure_ascii=False)
    return [n for n, v, _ in out if n in now and (not all(v[:3]) or words_ and not v[3])]

def everything():
    t = time.time(); E = edits()
    with tempfile.TemporaryDirectory() as tmp:
        S, left = sources(tmp); P = plan(S, E)
        if not P and not left: print('Nothing in photos/in. Put the owner’s pictures there.'); return
        yes = {n for n, v in looks().items() if v[2].lower().startswith('yes')}; jobs = [(os.getcwd(), p, k, n, e, n in yes) for k, p, n, e in P if not e.get('logo')]
        with ProcessPoolExecutor(min(6, os.cpu_count() or 1, len(jobs) or 1)) as pool: R = list(pool.map(job, jobs))
        for r, j in zip(R, jobs): r['src'] = j[2]
        ok = [r for r in R if 'bad' not in r]; dupes(ok); table(ok)
        for k, p, n, e in P:
            if e.get('logo'): print(); logo(p, n, e)
    ask = said(); files = sheet(ok, ask) if ok else []; empty = listing(ok, all_=1) if ok else []
    for r in R:
        if 'bad' in r: print(f'{r["name"]}: NOT DONE, {r["bad"]}')
    for x in left: print(x)
    gone = {k.split('#')[0] for k in (e.get('from', '') for e in E.values())} - {k.split('#')[0] for k, _, _ in S}
    for g in sorted(gone): print(f'{g}: has choices in {EDITS} but isn’t in {IN} any more')
    n = sum(r['info']['place'] for r in ok)
    print(f'\n{len(ok)} pictures in {time.time() - t:.0f} seconds.' + (f' {n} had a location in them: taken out of photos/, still in photos/in.' if n else ''))
    loose = [r['name'] for r in ok if r['doubt']]
    if loose: print('WHICH WAY IS UP? The file doesn’t say for ' + (', '.join(loose) if len(loose) < 13 else f'{len(loose)} of them') + '. What hangs has to hang down, water falls, letters read. If not: photo.py set <name> turn 90')
    if files: print(f'Now LOOK at {" and ".join(files)}. Sideways, faces of customers and kids, number plates and phone numbers are for you to spot. Then: photo.py set <name> …')
    if empty: print(f'\nThen fill in {LOOK}, {len(empty)} lines have an empty spot:\n' + '\n'.join(l for l in open(LOOK, encoding='utf-8').read().splitlines()))

# ---------- one by one
def words(a, E0):  # the words behind set / look / logo, on top of what was already chosen
    e = {k: v for k, v in E0.items()}; extra = {}; i = 0; num = re.compile(r'-?\d+(\.\d+)?$')
    def take(what):
        nonlocal i
        if i >= len(a): sys.exit(f'What comes after “{what}”? See photo.py help')
        i += 1; return a[i - 1]
    def number(what):
        v = take(what)
        if not num.match(v): sys.exit(f'“{what}” needs a number, not “{v}”')
        return float(v) if '.' in v else int(v)
    def pair(what, n):
        v = take(what).replace('%', '').strip(',').split(',')
        if len(v) != n or not all(num.match(x) for x in v): sys.exit(f'“{what}” needs {n} numbers with commas and no spaces, in percent')
        return [float(x) for x in v]
    while i < len(a):
        w = take('').lower()
        if w in KEYS + ['cool'] and i < len(a) and a[i].lower() in ('off', 'none'): i += 1; e.pop('warm' if w == 'cool' else w, None)
        elif w in ('as', 'also'): extra[w] = slug(take(w))
        elif w == 'turn':
            e['turn'] = number(w)
            if e['turn'] % 90: sys.exit('turn is 90, -90 or 180. For a few degrees use straighten')
        elif w in ('straighten', 'bright', 'wide'): e[w] = number(w)
        elif w == 'warm': e['warm'] = number(w)
        elif w == 'cool': e['warm'] = -number(w)
        elif w == 'crop': e['crop'] = pair(w, 4)
        elif w == 'blur': e['blur'] = e.get('blur', []) + [pair(w, 4)]
        elif w == 'corners': e['corners'] = [pair(w, 2) for _ in range(4)]
        elif w in ('bw', 'asis', 'whole', 'clear'): e[w] = 1
        elif w == 'clean': e[w] = clamp(number(w), .5, 2) if i < len(a) and num.match(a[i]) else 1
        elif w == 'cut': e['cut'] = 1; e['cut'] = a[i].lower() if i < len(a) and a[i].lower() in ('all', 'edge') else 1; i += e['cut'] != 1
        elif w == 'reset': e = {k: v for k, v in e.items() if k in ('from', 'also', 'logo', 'was')}
        else: sys.exit(f'I don’t know “{w}”. See photo.py help')
    if e.get('bright') is not None and not .3 <= e['bright'] <= 3: sys.exit('bright is between 0.3 and 3')
    if abs(e.get('straighten', 0)) > 45: sys.exit('straighten is at most 45. To turn it, use turn 90')
    return e, extra

def grid(im, e):  # the whole picture with percents around it, and boxes where it's cropped or blurred
    im = fit(im.convert('RGB') if im.mode != 'RGBA' else onto(im), 980, 1); w, h = im.size; S = Image.new('RGB', (w + 34, h + 22), 'white'); S.paste(im, (34, 22)); d = ImageDraw.Draw(S, 'RGBA'); f = font(13)
    for i in range(0, 101, 10):
        x, y = 34 + i * (w - 1) / 100, 22 + i * (h - 1) / 100
        d.line((x, 22, x, 22 + h), fill=(0, 0, 0, 70)); d.line((x + 1, 22, x + 1, 22 + h), fill=(255, 255, 255, 90)); d.line((34, y, 34 + w, y), fill=(0, 0, 0, 70)); d.line((34, y + 1, 34 + w, y + 1), fill=(255, 255, 255, 90))
        d.text((min(x - 7, w + 6), 3), str(i), fill='#c00', font=f); d.text((3, min(y - 7, h + 6)), str(i), fill='#c00', font=f)
    at = lambda x, y: (34 + x * w / 100, 22 + y * h / 100)
    for p, c in ([(e['crop'], '#00b050')] if e.get('crop') else []) + [(b, '#e00000') for b in e.get('blur', [])]: d.rectangle((*at(p[0], p[1]), *at(min(100, p[0] + p[2]), min(100, p[1] + p[3]))), outline=c, width=3)
    if e.get('corners'): d.line([at(*p) for p in e['corners'] + e['corners'][:1]], fill='#e00000', width=3)
    return S

def beside(a, b, path):
    b = onto(b); os.makedirs('shots', exist_ok=True); b = fit(b, max(a.size) - 22); S = Image.new('RGB', (a.width + b.width + 12, max(a.height, b.height + 22)), '#f3f3f3') if a.width <= a.height * 1.4 else Image.new('RGB', (max(a.width, b.width + 34), a.height + b.height + 12), '#f3f3f3')
    S.paste(a, (0, 0)); S.paste(b, (a.width + 12, 22) if a.width <= a.height * 1.4 else (34, a.height + 12)); S.save(path, quality=88)

def one(cmd, name, a):
    E = edits()
    with tempfile.TemporaryDirectory() as tmp:
        P = plan(sources(tmp)[0], E); key, path, name, old = find(P, name); e, extra = words(a, old if cmd != 'look' or not a else {k: v for k, v in old.items() if k in ('turn', 'straighten')}); new = extra.get('also') or extra.get('as') or name
        if cmd == 'look':
            im, _, r = make(path, e, 0, key); judge(r); beside(grid(whole(path, e)[0], e), im, 'shots/photo.jpg')
            r['name'] = name; table([r]); return print('The whole picture with percents, and how it comes out: shots/photo.jpg. Nothing was changed.')
        if new != name and (new in E or any(p[2] == new for p in P)): sys.exit(f'There already is a picture called {new}')
        e['from'] = key
        if 'also' in extra: e['also'] = 1; e.pop('was', None)
        elif new != name: e['was'] = [n for n in old.get('was', []) if n != new] + [name]
        im, _, r = make(path, e, 0, key); r['yes'] = looks().get(name, [''] * 3)[2].lower().startswith('yes'); judge(r); os.makedirs(OUT, exist_ok=True); im = save(im, f'{OUT}/{new}.webp', 92 if r['kind'] in ('art', 'shot', 'drawing') else Q, r)
        if 'also' not in extra and new != name:
            E.pop(name, None)
            if os.path.exists(f'{OUT}/{name}.webp'): os.remove(f'{OUT}/{name}.webp')
        E[new] = e; keep(E); r.update(name=new, src=key); listing([r], {} if 'also' in extra else {name: new}); beside(grid(whole(path, e)[0], e), im, 'shots/photo.jpg'); r['name'] = new; table([r])
        num = lambda v: ','.join(f'{x:g}' for x in v) if isinstance(v, list) else str(v); say = lambda k: k if e[k] == 1 and k in ('bw', 'asis', 'clean', 'clear', 'cut', 'whole') else f'{k} ' + (' + '.join(map(num, e[k])) if k in ('blur', 'corners') else num(e[k]))
        print(f'{OUT}/{new}.webp is {im.width}x{im.height}. Kept for next time: ' + (', '.join(say(k) for k in KEYS if k in e) or 'nothing') + '. LOOK at shots/photo.jpg')

def halves(im):  # one file with two photos in it: where each one is, in percent, without the border and the seam. None = no seam
    g = fit(im.convert('RGB'), 1200); W, H = g.size; L = g.convert('L')
    def flat(b): h = L.crop(b).histogram(); n = (b[2] - b[0]) * (b[3] - b[1]); m = max(range(256), key=lambda i: h[i]); return m if sum(h[max(0, m - 7):m + 8]) > .985 * n else -1
    def trim(b):  # a plain edge goes, on all four sides, and the hair of it that's left in the first line of the photo
        b = list(b)
        for i, d in ((0, 1), (1, 1), (2, -1), (3, -1)):
            n = 0; lim = (b[2] - b[0], b[3] - b[1])[i % 2] // 4
            def line(k): x = b[i] + (k if d > 0 else -k - 1); return (x, b[1], x + 1, b[3]) if i % 2 == 0 else (b[0], x, b[2], x + 1)
            first = flat(line(0))
            while first >= 0 and n < lim and abs(flat(line(n)) - first) < 9: n += 1
            b[i] += d * (n + 3 if n else 0)
        return b
    B = trim((0, 0, W, H)); best = (0, 0, 0, 0)
    for across in (0, 1):  # 0 = on top of each other
        a, z = B[1 - across], B[3 - across]; n = z - a; lo, hi = a + round(.3 * n), a + round(.7 * n); cell = lambda y: (B[0], y, B[2], y + 1) if not across else (y, B[1], y + 1, B[3]); y = lo
        while y < hi:  # a plain line all the way
            c = flat(cell(y)); s = y
            while c >= 0 and y < hi and abs(flat(cell(y)) - c) < 9: y += 1
            if 1 < y - s < .12 * n: best = max(best, (3 - abs((s + y) / 2 - (a + z) / 2) / n, across, s, y))
            y += 1
        D = ImageChops.difference(g, ImageChops.offset(g, 1 if across else 0, 0 if across else 1)); D = ImageChops.lighter(ImageChops.lighter(*D.split()[:2]), D.split()[2])  # or no line at all: everything changes from one row to the next
        S = [(sum(D.crop(cell(y)).histogram()[22:]) / ((B[2] - B[0]) if not across else (B[3] - B[1])), y) for y in range(lo, hi)]; v, y = max(S); near = sorted(x for x, k in S if 2 < abs(k - y) < 40)
        if v > .5 and near and v > 2.2 * near[len(near) * 9 // 10]: best = max(best, (1 + v, across, y, y))
    if not best[0]: return None
    _, across, s, y = best; s, y = (s - 3, y + 3) if y > s else (s, y); one_, two = (B[0], B[1], B[2], s) if not across else (B[0], B[1], s, B[3]), (B[0], y, B[2], B[3]) if not across else (y, B[1], B[2], B[3])
    return [[round(100 * v, 1) for v in (b[0] / W, b[1] / H, (b[2] - b[0]) / W, (b[3] - b[1]) / H)] for b in map(trim, (one_, two))], across

def split(name, first, second):
    E = edits(); first, second = slug(first), slug(second)
    if first == second: sys.exit('Two pictures need two names')
    with tempfile.TemporaryDirectory() as tmp:
        key, path, name, e = find(plan(sources(tmp)[0], E), name); got = halves(whole(path, {k: v for k, v in e.items() if k in ('turn', 'straighten')})[0])
    if not got: sys.exit(f'No seam found in {name}. Look at it with percents (photo.py look {name}), then:\n  photo.py set {name} as {first} crop x,y,w,h\n  photo.py set {first} also {second} crop x,y,w,h')
    (a, b), across = got; say = lambda c: ','.join(f'{v:g}' for v in c)
    if E.get(second, {}).get('from') == key and E[second].get('also') and second != name: E.pop(second); keep(E)  # done before
    one('set', name, ['as', first, 'crop', say(a)]); shutil.move('shots/photo.jpg', 'shots/photo-1.jpg'); one('set', first, ['also', second, 'crop', say(b)])
    print(f'{first} is the {"left" if across else "top"} one, {second} the {"right" if across else "bottom"} one. LOOK at shots/photo-1.jpg and shots/photo.jpg')

def keep(E):
    with open(EDITS + '.tmp', 'w') as f: f.write('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in E.items()) + '\n}\n')
    os.replace(EDITS + '.tmp', EDITS)

def logo(path, name, e):  # twice the size it's shown at: at most 400 x 200 on the page
    im, before, r = make(path, e, 1); own = max(im.size); k = min(1, 800 / im.width, 400 / im.height)
    if k < 1: im = fit(im, own * k)
    os.makedirs(OUT, exist_ok=True); save(im, f'{OUT}/{name}.webp', 92); sharp = r['use'] if r['sharp'] is not None else max(r['size']); part = own / max(before.size); real = min(max(r['size']), sharp) * part
    a = im.getchannel('A') if im.mode == 'RGBA' else Image.new('L', im.size, 255); wide = round(real / max(im.size) * im.width / 2)
    S = Image.new('RGB', (1240, 700), 'white'); d = ImageDraw.Draw(S); f = font(15); t = onto(before.convert('RGB')); t = fit(t, 600); t.thumbnail((600, 330)); S.paste(t, (10, 10))
    for i, c in enumerate(['#ffffff', '#14110f', '#ffc21a']):
        x, y0 = (10, 630)[(i + 1) % 2], (10, 360)[(i + 1) // 2]; t = im.copy(); t.thumbnail((560, 300)); d.rectangle((x, y0, x + 600, y0 + 330), fill=c, outline='#ccc'); S.paste(t, (x + 300 - t.width // 2, y0 + 165 - t.height // 2), t if t.mode == 'RGBA' else None)
    os.makedirs('shots', exist_ok=True); S.save('shots/logo.jpg', quality=90)
    print(f'{OUT}/{name}.webp is {im.width}x{im.height}, sharp up to about {wide} px wide on the page.')
    k = min(1, real / max(im.size)); real = math.sqrt(im.width * im.height) * k; solid = a.point(lambda v: 255 if v > 128 else 0)
    print('Too blurry or too small to use. Ask for the file from whoever made it or the sign shop, have it redrawn, or leave it out: the big name does the job.' if real < 130 else 'Only small, like in the bar at the top. Ask for the original file.' if real < 210 else 'Good enough to use.')
    ring = ImageChops.subtract(solid, ImageOps.expand(solid, 2).filter(ImageFilter.MinFilter(5)).crop((2, 2, im.width + 2, im.height + 2))); y = im.convert('L').histogram(ring); n = sum(y) or 1
    if sum(y[205:]) > .3 * n: print('Its edge is light, so it gets lost on a light page: put a dark plate behind it there' + ('.' if e.get('whole') else ', or keep its own background: logo ' + name + ' whole'))
    if sum(y[:60]) > .3 * n: print('Its edge is dark, so it gets lost on a dark page: put a light plate behind it there.')
    if r['note']: print(r['note'][0].upper() + r['note'][1:] + '.' + ('' if e.get('corners') or 'plain' not in r['note'] else ' For a photo of a sign, give the four corners of the sign: photo.py look ' + name + ' shows percents.'))
    print('LOOK at shots/logo.jpg: before, on white, on dark, on a color.')

def main(a):
    if a and a[0] in ('help', '-h', '--help'): return print(HELP)
    if not os.path.isdir(IN):
        up = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        if os.path.isdir(f'{up}/{IN}'): os.chdir(up)
        else: sys.exit('There’s no photos/in here. Run this inside the customer’s folder, with the owner’s pictures in photos/in.')
    if not a: return everything()
    if a[0] not in ('set', 'look', 'logo', 'split') or len(a) < 2 or a[0] == 'split' and len(a) != 4: sys.exit(HELP)
    try:
        if a[0] == 'split': return split(*a[1:])
        if a[0] != 'logo': return one(a[0], a[1], a[2:])
        E = edits()
        with tempfile.TemporaryDirectory() as tmp:
            P = plan(sources(tmp)[0], E); old = E.get('logo', {}); hit = [p for p in P if p[2] == 'logo' and p[3].get('logo')]
            key, path, name, _ = hit[0] if a[1].lower() == 'logo' and hit else find([p for p in P if not p[3].get('logo')] or P, a[1])
            e, extra = words(a[2:], old if old.get('from') == key and old.get('logo') else {}); new = extra.get('as') or 'logo'; e.update({'from': key, 'logo': 1, 'also': 1})
            logo(path, new, e); E[new] = e; keep(E)
    except ValueError as x: sys.exit(str(x))

if __name__ == '__main__':
    try: main(sys.argv[1:])
    except BrokenPipeError: os._exit(0)
