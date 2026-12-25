# Tests for engine/photo.py: makes bad pictures out of the demo ones in a temporary folder, runs the tool, checks what it says and saves. Run: python3 tests/photo.test.py
import importlib.util, json, math, os, random, subprocess, sys, tempfile, time, unittest
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageStat

HERE = os.path.dirname(os.path.abspath(__file__)); TOOL = os.path.join(HERE, '..', 'engine', 'photo.py'); DEMO = os.path.join(HERE, '..', '..', '..', 'docs', 'demo', 'img')
demo = lambda n: Image.open(f'{DEMO}/{n}.webp').convert('RGB')
light = lambda im: ImageStat.Stat(im.convert('L')).mean[0]
font = lambda s: ImageFont.load_default(s)

def phone():  # what a phone writes into a picture: lies on its side, and where it was taken
    x = Image.Exif(); x[0x0112] = 6; x[0x010f] = 'Pretend'; g = x.get_ifd(0x8825); g[1] = 'N'; g[2] = (1.0, 2.0, 3.0); return x

def camera(): x = Image.Exif(); x[0x010f] = 'Pretend'; return x

def menu():
    im = Image.new('RGB', (1500, 2000), '#f6f2e6'); d = ImageDraw.Draw(im)
    for i in range(34): d.text((90, 90 + i * 54), ['Cheese pizza', 'Garden salad', 'Chicken parm', 'Steak tips'][i % 4], fill='#222', font=font(34)); d.text((1250, 90 + i * 54), f'${9 + i}.50', fill='#222', font=font(34))
    return im

def lamp():  # the same menu under a warm lamp
    r, g, b = menu().split(); return Image.merge('RGB', (r.point(lambda v: v * .92), g.point(lambda v: v * .78), b.point(lambda v: v * .56)))

def fender():  # hands on a red car: one big flat color, two hands, drops and dust all over it
    R = random.Random(3); c = (178, 24, 28); im = Image.new('RGB', (1500, 1000)); d = ImageDraw.Draw(im); near = lambda k, t=0: tuple(max(0, min(255, int(v * k) + t)) for v in c)
    for y in range(1000): d.line((0, y, 1500, y), fill=near(.82 + .3 * math.sin(y / 385)))
    for _ in range(2500): x, y, r = R.randrange(1500), R.randrange(1000), R.choice((2, 3, 3, 4, 5)); d.ellipse((x - r, y - r, x + r, y + r), fill=near(1, R.choice((60, -55, 90))))
    for x in (260, 900):
        for i in range(4): d.rounded_rectangle((x + i * 62, 560, x + i * 62 + 52, 820), 26, fill=(214, 160, 128))
        d.rounded_rectangle((x - 6, 740, x + 250, 1000), 70, fill=(206, 150, 118))
    return im.filter(ImageFilter.GaussianBlur(1))

def story(name, w=1170, h=2532, bars=1):  # a story saved off a phone's screen: the time and battery over the photo, a name, a sticker
    im = demo(name); k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k) + 1, round(im.height * k) + 1)); x, y = (im.width - w) // 2, (im.height - h) // 2; im = im.crop((x, y, x + w, y + h)); d = ImageDraw.Draw(im)
    if bars:
        d.text((90, 62), '9:41', fill='white', font=font(50)); [d.rectangle((830 + i * 18, 100 - i * 9, 842 + i * 18, 112), fill='white') for i in range(4)]; d.rounded_rectangle((1000, 72, 1075, 112), 10, outline='white', width=4); d.rectangle((1006, 78, 1056, 106), fill='white')
        [d.rectangle((24 + i * 378, 160, 390 + i * 378, 166), fill='white') for i in range(3)]; d.text((150, 210), 'pretendnails  3h', fill='white', font=font(40)); d.rounded_rectangle((180, 1500, 900, 1640), 30, fill='white'); d.text((230, 1530), 'NEW SET', fill='#e6007a', font=font(70))
    return im

def flash(name):  # a flash too close: burned out from the middle
    im = demo(name); g = Image.new('L', (64, 64)); g.putdata([int(255 * max(0, 1 - (math.hypot(i % 64 / 63 - .5, i // 64 / 63 - .5) / .75) ** 2)) for i in range(4096)])
    return Image.composite(im.point(lambda v: min(255, int(v * 3.2 + 30))), im.point(lambda v: int(v * .9)), g.resize(im.size, Image.BICUBIC))

def grain(im, k):  # the speckles a phone makes in the dark, their own in every color
    return Image.merge('RGB', [ImageChops.add(c, Image.effect_noise(im.size, k), 1, -128) for c in im.split()])
def night(name, b, k, w=1500): im = demo(name); return grain(ImageEnhance.Brightness(im.resize((w, round(im.height * w / im.width)))).enhance(b), k)

def wall():  # a stone wall in the sun: round light stones, dark gaps, rough all over
    R = random.Random(5); im = Image.new('RGB', (1040, 600), '#3d352c'); d = ImageDraw.Draw(im); y = 0
    while y < 600:
        h = R.randint(60, 120); x = -R.randint(0, 60)
        while x < 1040: w = R.randint(70, 240); t = R.randint(150, 225); d.rounded_rectangle((x + 4, y + 3, x + w - 3, y + h - 3), min(h, w) // 3, fill=(t, t - 12, t - 34)); x += w
        y += h
    for _ in range(800): x, y, r, t = R.randint(0, 1039), R.randint(0, 599), R.randint(1, 5), R.randint(-60, 30); d.ellipse((x - r * 2, y - r, x + r * 2, y + r), fill=tuple(max(0, min(255, v + t)) for v in im.getpixel((x, y))))
    rough = Image.effect_noise(im.size, 12); return Image.merge('RGB', [ImageChops.add(c, rough, 1, -128) for c in im.filter(ImageFilter.GaussianBlur(.8)).split()])  # stone is rough, a camera’s speckles are in color

def badge():
    im = Image.new('RGB', (1000, 600), 'white'); d = ImageDraw.Draw(im); d.ellipse((380, 40, 620, 280), fill='#c8102e'); d.text((430, 95), 'PP', fill='white', font=font(100)); d.text((110, 340), 'Pretend Pizza', fill='#1b2a49', font=font(120)); return im

def chair():  # a woven chair by a paneled wall: rows and rows of small dark strokes, but no writing
    R = random.Random(9); im = Image.new('RGB', (1200, 1500), '#d9cdb0'); d = ImageDraw.Draw(im)
    for x in range(0, 1200, 46): d.line((x, 0, x, 1500), fill='#b9ab8a', width=4)
    d.rounded_rectangle((420, 300, 1190, 1490), 80, fill='#cfc6ae')
    for y in range(330, 1470, 15):
        for x in range(440 + y % 30, 1170, 30): z = R.randint(-4, 4); d.line((x, y + z, x + 13, y + 9 + z), fill='#4b4436', width=3)
    d.rectangle((0, 900, 400, 1500), fill='#3a2a1c'); return im.filter(ImageFilter.GaussianBlur(.7))

def table():  # a menu on a dark table: the page fills most of the picture
    im = Image.new('RGB', (1500, 2000), '#3b2a1e'); q = menu().resize((1350, 1800)).convert('RGBA').rotate(2, Image.BICUBIC, expand=True); im.paste(q, ((1500 - q.width) // 2, (2000 - q.height) // 2), q); return im

def haze(name): im = demo(name); im = im.resize((1400, round(im.height * 1400 / im.width))); return Image.blend(im, Image.new('RGB', im.size, '#cfcac4'), .38)
def moved(name): im = demo(name); im = im.resize((1500, round(im.height * 1500 / im.width))); return im.resize((44, im.height), Image.BOX).resize(im.size, Image.BICUBIC)  # the hand moved sideways
def grass():  # heavy: every blade is sharp, with something to look at in the middle
    R = random.Random(4); im = Image.new('RGB', (1600, 1200), '#2c4a18'); d = ImageDraw.Draw(im)
    for _ in range(60000): x, y, t = R.randrange(1600), R.randrange(1200), R.randint(-50, 90); d.line((x, y, x + R.randint(-9, 9), y - R.randint(8, 26)), fill=(70 + t, 110 + t, max(0, 30 + t // 2)), width=2)
    im.paste(demo('meatballs').resize((700, 1054)), (450, 70)); return im

def post():  # a post saved off a phone: a line of words above, the photo with a flat sky, likes right under it
    im = Image.new('RGB', (738, 1600), 'white'); d = ImageDraw.Draw(im); d.text((40, 24), '9:26', fill='black', font=font(30)); [d.rectangle((590 + i * 14, 52 - i * 6, 600 + i * 14, 56), fill='black') for i in range(4)]; d.rectangle((660, 30, 700, 54), fill='black'); d.text((60, 110), 'Pretend Pizza', fill='black', font=font(36)); d.text((30, 220), 'another one out the door', fill='black', font=font(30))
    q = demo('hcut').resize((738, 560)); q.paste('#dfe9f4', (0, 0, 738, 130)); im.paste(q, (0, 320)); d.text((30, 892), '41 likes', fill='#555', font=font(28)); d.text((430, 892), '6 comments   2 shares', fill='#555', font=font(28)); return im

def two(a, b, gap=0, border=0, color='white', side=0):  # before and after in one file
    w, h = 900, 640; im = Image.new('RGB', (w * (1 + side) + gap * side + 2 * border, h * (2 - side) + gap * (1 - side) + 2 * border), color)
    for n, (x, y) in ((a, (0, 0)), (b, ((w + gap) * side, (h + gap) * (1 - side)))): im.paste(demo(n).resize((w, h)), (border + x, border + y))
    return im

SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{t}<rect x="0" y="0" width="{w}" height="{h}" fill="#1d4f55"/><circle cx="{x}" cy="{x}" r="60" fill="#ffcf1f"/><image href="http://pretend.invalid/x.png" width="9" height="9"/><script>document.title="no"</script></svg>'
def small(c, files):  # a customer's folder of its own, a few files in it, photo.py done
    d = tempfile.TemporaryDirectory(); c.addCleanup(d.cleanup); os.makedirs(f'{d.name}/photos/in')
    for n, x in files.items():
        if isinstance(x, str):
            with open(f'{d.name}/photos/in/{n}', 'w', encoding='utf-8') as f: f.write(x)
        else: x.save(f'{d.name}/photos/in/{n}', quality=92, exif=camera())
    def run(*a, tool='photo.py', ok=True):
        r = subprocess.run([sys.executable if tool.endswith('py') else 'node', *(['-B'] if tool.endswith('py') else []), os.path.join(os.path.dirname(TOOL), tool), *a], cwd=d.name, capture_output=True, text=True)
        if ok and r.returncode or 'Traceback' in r.stderr: raise AssertionError(r.stdout + r.stderr)
        return r.stdout + r.stderr
    def pic(n):
        with Image.open(f'{d.name}/photos/{n}.webp') as im: im.load(); return im.convert('RGB')
    return d.name, run, pic
def text_(f):
    with open(f, encoding='utf-8') as o: return o.read()

class More(unittest.TestCase):
    def test_clear(self):  # only when somebody says so. It gets the haze off and leaves what's white white
        plate = haze('p4').copy(); ImageDraw.Draw(plate).rectangle((0, 0, 260, 200), fill='#fbfbfa'); d, run, pic = small(self, {'haze.jpg': plate}); out = run(); row = next(l for l in out.splitlines() if l.startswith('haze ')); self.assertIn('small only', row); self.assertIn('try  clear', row); self.assertNotIn('clear', text_(f'{d}/photos/edits.json') if os.path.exists(f'{d}/photos/edits.json') else '')
        out = run('set', 'haze', 'clear'); row = next(l for l in out.splitlines() if l.startswith('haze ')); self.assertIn(' big', row); self.assertNotIn('looks hazy', row); im = pic('haze'); self.assertGreater(max(im.size), 1000)
        far = lambda im: (lambda L: next(i for i in range(256) if sum(L[:i + 1]) > sum(L) * .97) - next(i for i in range(256) if sum(L[:i + 1]) > sum(L) * .03))(im.convert('L').histogram()); self.assertGreater(far(im), far(plate) * 1.25); k = im.width / plate.width; self.assertGreater(min(im.getpixel((round(120 * k), round(90 * k)))), 238)
        out = run('set', 'haze', 'clear', 'off'); self.assertIn('small only', next(l for l in out.splitlines() if l.startswith('haze ')))

    def test_split(self):  # the seam and the border are found, and it's only two edits: running it again changes nothing
        near = lambda a, b: sum(ImageStat.Stat(ImageChops.difference(a.convert('RGB').resize((60, 40)), b.resize((60, 40)))).mean) / 3
        d, run, pic = small(self, {'one.jpg': two('hcut', 'p4', 14, 24), 'side.jpg': two('hcut', 'p4', side=1), 'dark.jpg': two('hcut', 'p4', 10, 30, '#111111'), 'single.jpg': demo('p4')}); run()
        for n in ('one', 'side', 'dark'):
            for _ in range(2): run('split', n if _ == 0 else n + '-before', n + '-before', n + '-after')
            a, b = pic(n + '-before'), pic(n + '-after')
            for im, was in ((a, 'hcut'), (b, 'p4')): self.assertLess(near(im, demo(was)), 26, n + was); self.assertLess(near(im, demo(was)), near(im, demo('p4' if was == 'hcut' else 'hcut')) * .7); self.assertAlmostEqual(im.width / im.height, 900 / 640, delta=.06)
            for im in (a, b):  # no line of the border left
                for e in ((0, 0, im.width, 2), (0, im.height - 2, im.width, im.height), (0, 0, 2, im.height), (im.width - 2, 0, im.width, im.height)): g = ImageStat.Stat(im.crop(e).convert('L')); self.assertFalse(g.stddev[0] < 4 and (g.mean[0] > 235 or g.mean[0] < 25), (n, e))
        no = run('split', 'single', 'a', 'b', ok=False); self.assertIn('No seam found', no); self.assertIn('also b crop', no); self.assertIn('two names', run('split', 'single', 'a', 'a', ok=False))

    def test_drawings(self):  # an .svg is a picture like the others: drawn once, big, its line in look.txt filled in, nothing asked
        one = SVG.format(w=400, h=300, x=100, t='<title>Two mittens &amp; a hat</title>'); d, run, pic = small(self, {'mittens.svg': one, 'tall tree.svg': SVG.format(w=300, h=900, x=100, t=''), 'broken.svg': '<svg><no', 'good.jpg': demo('meatballs')}); out = run()
        row = next(l for l in out.splitlines() if l.startswith('mittens ')); self.assertIn(' big', row); self.assertIn('never under “our work”', row); [self.assertNotIn(w, row) for w in ('logo', 'soft', 'blurry', 'grainy', 'same as')]; self.assertIn('broken.svg: ', out); self.assertNotIn('mittens', ''.join(l for l in out.splitlines() if l.startswith('WHICH WAY')))
        im = pic('mittens'); self.assertEqual(im.size, (1600, 1200)); self.assertEqual(pic('tall-tree').size, (533, 1600)); self.assertTrue(all(abs(a - b) < 9 for a, b in zip(im.getpixel((400, 400)), (255, 207, 31)))); self.assertTrue(all(abs(a - b) < 9 for a, b in zip(im.getpixel((1500, 1100)), (29, 79, 85))))
        t = text_(f'{d}/photos/look.txt'); self.assertIn('mittens: Drawing: two mittens & a hat | drawn upright | yes | -', t); self.assertIn('tall-tree: Drawing: tall tree | ', t)
        png = sorted(os.listdir(f'{d}/.cache/drawings')); at = [os.stat(f'{d}/.cache/drawings/{f}').st_mtime_ns for f in png]; run(); self.assertEqual(at, [os.stat(f'{d}/.cache/drawings/{f}').st_mtime_ns for f in png])
        js = "import { looks, drawings, notLooked } from '%s'; const s = { photos: ['good', { file: 'tall-tree.svg', alt: 'A tree' }] }; drawings('.', s); console.log(JSON.stringify([s.photos, looks('.').good.drawn, notLooked('.', ['mittens'], ['mittens']), drawings('.', { photos: [{ file: 'mittens', alt: 'Drawing: x', hide: 0 }, 'tall-tree'] }).photos]))" % os.path.join(os.path.dirname(TOOL), 'looks.mjs')
        a, no, w, b = json.loads((lambda r: r.stdout.replace('undefined', 'null') or self.fail(r.stderr))(subprocess.run(['node', '--input-type=module', '-e', js], cwd=d, capture_output=True, text=True)))
        self.assertEqual(a, ['good', {'hide': 1, 'file': 'tall-tree.svg', 'alt': 'Drawing: a tree'}, {'hide': 1, 'file': 'mittens', 'alt': 'Drawing: two mittens & a hat'}]); self.assertIsNone(no); self.assertEqual(w, []); self.assertEqual(b, [{'hide': 0, 'file': 'mittens', 'alt': 'Drawing: x'}, {'hide': 1, 'file': 'tall-tree', 'alt': 'Drawing: tall tree'}])

    def test_ready_drawings(self):  # one for every kind it knows, in the site's own colors, no words in them
        d, run, pic = small(self, {}); no = run(tool='draw.mjs', ok=False); self.assertIn('site.json', no)
        def site(**k):
            with open(f'{d}/site.json', 'w') as f: json.dump(k, f)
        site(kind='plumber', colors={'main': '#1b5e38', 'second': '#ffc527'}); out = run(tool='draw.mjs'); self.assertIn('photos/in/pipe.svg', out); self.assertEqual(sorted(os.listdir(f'{d}/photos/in')), ['faucet.svg', 'heater.svg', 'pipe.svg'])
        self.assertIn('no drawing for “spaceship”', run('spaceship', tool='draw.mjs', ok=False)); kinds = [w.split(' (')[0] for w in run('spaceship', tool='draw.mjs', ok=False).split('There is: ')[1].split('), ')]; self.assertGreater(len(kinds), 7); run(*kinds, tool='draw.mjs'); F = sorted(os.listdir(f'{d}/photos/in')); self.assertGreater(len(F), 17)
        for f in F: t = text_(f'{d}/photos/in/{f}'); self.assertIn('<title>', t); self.assertNotIn('<text', t); self.assertNotRegex(t, r'NaN|undefined|null'); self.assertRegex(t, r'(?i)#1b5e38|#ffc527'); self.assertLess(len(t), 16000)
        self.assertEqual(kinds, [k for k in kinds if k in json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import K from '{os.path.join(os.path.dirname(TOOL), 'kinds.mjs')}'; console.log(JSON.stringify(Object.keys(K)))"], capture_output=True, text=True).stdout)])
        with open(f'{d}/photos/in/saw.svg', 'w') as f: f.write('<svg xmlns="http://www.w3.org/2000/svg"/>')
        self.assertIn('left alone', run('saw', tool='draw.mjs')); self.assertEqual(text_(f'{d}/photos/in/saw.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>'); site(kind='plumber'); self.assertIn('Pick the colors', run(tool='draw.mjs', ok=False))

class Photo(unittest.TestCase):
    @classmethod
    def setUpClass(c):
        c.tmp = tempfile.TemporaryDirectory(); c.dir = c.tmp.name; i = f'{c.dir}/photos/in/'; os.makedirs(i)
        dark = ImageEnhance.Brightness(demo('p4')).enhance(.4); dark.transpose(Image.ROTATE_90).save(i + 'IMG_1.JPG', exif=phone(), quality=90)
        demo('margherita').filter(ImageFilter.GaussianBlur(14)).save(i + 'blurry.jpg'); demo('hback').resize((200, 133)).save(i + 'tiny.jpg'); demo('meatballs').save(i + 'good.jpg', quality=92)
        demo('meatballs').resize((700, 1054)).save(i + 'good again.jpg', quality=70); menu().save(i + 'menu.jpg', quality=88); lamp().save(i + 'lamp.jpg', quality=88, exif=camera()); fender().save(i + 'fender.jpg', quality=92, exif=camera()); badge().save(i + 'our logo.png'); story('p4').save(i + 'story.jpg', quality=85); story('hcut', 1080, 2340, 0).save(i + 'tall.jpg', quality=85); flash('dental').save(i + 'flash.jpg', quality=90, exif=camera())
        gray = ImageEnhance.Contrast(demo('hcut').convert('L').convert('RGB')); gray.enhance(.35).filter(ImageFilter.GaussianBlur(30)).save(i + 'gray fog.jpg', quality=88, exif=camera()); demo('hcut').convert('L').save(i + 'gray good.jpg', quality=90, exif=camera())
        night('plate-spaghetti', .4, 13).save(i + 'night plate.jpg', quality=93, exif=camera()); night('meatballs', .3, 14).save(i + 'night balls.jpg', quality=93, exif=camera()); wall().save(i + 'wall.jpg', quality=92, exif=camera())
        chair().save(i + 'chair.jpg', quality=92, exif=camera()); table().save(i + 'table.jpg', quality=88, exif=camera()); haze('p4').save(i + 'haze.jpg', quality=92, exif=camera()); moved('meatballs').save(i + 'moved.jpg', quality=92); grass().save(i + 'grass.jpg', quality=95); post().save(i + 'post.png')
        up = Image.Exif(); up[0x010f] = 'Pretend'; up[0x0112] = 1; demo('p4').save(i + 'marked 7001.jpg', quality=90, exif=up)
        with open(f'{c.dir}/answers.txt', 'w') as f: f.write('Pretend Paws\nRex is the gray one, hes 11\nphotos coming!!\nuse 7001 for the front, thats my best picture\n\npics he sent me:\n - the white kitchen is NOT OURS\n - rest is whatever\n\nmy cell for photos is 781 555 0164\n')
        with open(i + 'broken.jpg', 'w') as f: f.write('nope')
        t = time.time(); c.out = c.run_(); c.took = time.time() - t

    @classmethod
    def tearDownClass(c): c.tmp.cleanup()

    @classmethod
    def run_(c, *a, ok=True):
        r = subprocess.run([sys.executable, '-B', TOOL, *a], cwd=c.dir, capture_output=True, text=True)
        if ok and r.returncode: raise AssertionError(r.stdout + r.stderr)
        if 'Traceback' in r.stderr: raise AssertionError(r.stderr)
        return r.stdout + r.stderr

    def row(self, name): return next(l for l in self.out.splitlines() if l.split()[:1] == [name])
    def pic(self, name):
        with Image.open(f'{self.dir}/photos/{name}.webp') as im: im.load(); return im
    def edits(self):
        with open(f'{self.dir}/photos/edits.json') as f: return json.load(f)

    def test_upright_brighter_and_no_location(self):
        im = self.pic('img-1'); self.assertGreater(im.width, im.height); self.assertLessEqual(max(im.size), 1600)
        self.assertFalse(dict(im.getexif())); self.assertFalse({'exif', 'xmp', 'icc_profile'} & set(im.info))
        was = light(ImageEnhance.Brightness(demo('p4')).enhance(.4)); self.assertGreater(light(im), was * 1.15); self.assertLess(light(im), light(demo('p4')) * 1.25)

    def test_says_the_truth(self):
        for name, word in (('blurry', 'blurry'), ('tiny', 'tiny'), ('menu', 'look: could be paper'), ('lamp', 'look: could be paper'), ('table', 'look: could be paper'), ('good-again', 'nearly the same as good'), ('our-logo', 'looks like a logo'), ('story', 'looks like a screenshot: ask for the photo itself'), ('tall', 'look: as tall as a phone’s screen'), ('flash', 'look: washed out')): self.assertIn(word, self.row(name))
        for name in ('blurry', 'tiny', 'story'): self.assertIn('don’t use', self.row(name))
        for name in ('menu', 'lamp', 'fender'): self.assertNotIn('don’t', self.row(name))
        self.assertNotIn('paper', self.row('fender'))
        self.assertIn('small only', self.row('flash')); self.assertNotIn('washed', self.row('good')); self.assertNotIn('look:', self.row('good'))
        self.assertIn(' big', self.row('good')); self.assertIn('broken: NOT DONE', self.out); self.assertTrue(os.path.exists(f'{self.dir}/shots/photos.jpg'))

    def test_gray_night_and_stone(self):
        self.assertIn('don’t use', self.row('gray-fog')); self.assertIn('nothing sharp in it', self.row('gray-fog')); self.assertIn(' big', self.row('gray-good')); self.assertNotIn('blurry', self.row('gray-good'))
        for name in ('night-plate', 'night-balls', 'wall'): self.assertNotIn('paper', self.row(name)); self.assertNotIn('on its side', self.row(name))
        self.assertIn('dark and grainy', self.row('night-plate')); self.assertIn('bright 1.3 clean', self.row('night-plate')); self.assertNotIn('grainy', self.row('wall')); self.assertNotIn('grainy', self.row('good'))
        rough = lambda im: ImageStat.Stat(ImageChops.difference(im.convert('L'), im.convert('L').filter(ImageFilter.GaussianBlur(2)))).mean[0]; mine = self.pic('night-balls'); self.run_('set', 'night balls', 'also', 'lit', 'bright', '1.3'); lit = self.pic('lit'); out = self.run_('set', 'lit', 'clean'); done = self.pic('lit')  # lighter, with and without clean
        self.assertIn('bright 1.3, clean', out); self.assertLess(rough(done), rough(lit) * .75); self.assertLess(rough(mine), rough(lit) * .75); self.assertGreater(light(done), light(mine) * 1.1)

    def test_big_enough_to_judge(self):
        with Image.open(f'{self.dir}/shots/photos.jpg') as im: self.assertGreaterEqual(im.width, 1600); self.assertLessEqual(im.height, 2000)
        self.assertTrue(os.path.exists(f'{self.dir}/shots/photos-2.jpg')); self.assertIn('photos-2.jpg', self.out)

    def test_not_paper(self):  # a page has to fill most of the picture, with lines of writing on it
        for name in ('chair', 'fender', 'wall', 'good', 'haze'): self.assertNotIn('paper', self.row(name))

    def test_soft_and_hazy_stay_small(self):
        for name, word in (('haze', 'looks hazy'), ('moved', 'blurry')):
            self.assertNotIn(' big ', self.row(name)); self.assertIn(word, self.row(name)); self.assertLessEqual(max(self.pic(name).size), 900)
        for name in ('good', 'marked-7001', 'grass'): self.assertNotIn('hazy', self.row(name)); self.assertIn(' big', self.row(name))

    def test_light_files(self):
        W = [f for f in os.listdir(f'{self.dir}/photos') if f.endswith('.webp')]; self.assertGreater(len(W), 15)
        for f in W: self.assertLessEqual(os.path.getsize(f'{self.dir}/photos/{f}'), 300_000, f)

    def test_photo_in_a_screenshot(self):  # 320 to 880 of 1600: the flat sky is in, the line of likes is out
        x, y, w, h = map(float, self.row('post').split('crop ')[1].split()[0].split(',')); self.assertAlmostEqual(y, 20, delta=.9); self.assertAlmostEqual(y + h, 55, delta=.9)

    def test_which_way_is_up(self):  # turned left and right next to every photo the file says nothing about
        self.assertIn('WHICH WAY IS UP?', self.out); l = next(l for l in self.out.splitlines() if l.startswith('WHICH WAY')); n = l.split('for ')[1]; self.assertTrue('good' in n or n[0].isdigit()); self.assertNotIn('marked', n)
        with Image.open(f'{self.dir}/shots/photos.jpg') as im: red = im.convert('RGB').getcolors(1 << 24); self.assertGreater(sum(k for k, (r, g, b) in red if r > 180 and g < 45 and b < 45), 4000)

    def read_(self):
        with open(f'{self.dir}/photos/look.txt', encoding='utf-8') as f: return f.read()
    def list_(self): return {l.split(':')[0]: [x.strip() for x in l.split(':', 1)[1].split('|')] for l in self.read_().splitlines() if not l.startswith('#') and ':' in l}
    def test_the_list_to_fill_in(self):
        f = f'{self.dir}/photos/look.txt'; L = self.list_(); t = self.read_(); self.assertEqual(L['good'], ['', '', '', '']); self.assertEqual(L['haze'][2], 'no: hazy'); self.assertEqual(L['moved'][2], 'no: blurry'); self.assertIn('what hangs, hangs down', t); self.assertIn('Then fill in photos/look.txt', self.out)
        self.assertIn('7001', L['marked-7001'][3]); self.assertIn('the camera held it upright', L['marked-7001'][1]); self.assertIn('the camera', L['img-1'][1]); self.assertIn('with a ? behind it', t); self.assertIn('# > Rex is the gray one, hes 11', t); self.assertIn('# > the white kitchen is NOT OURS', t); self.assertIn('# > rest is whatever', t); self.assertNotIn('0164', t); self.assertNotIn('coming', t)
        def warn(used, big=()): return json.loads(subprocess.run(['node', '--input-type=module', '-e', f'import {{ notLooked }} from "{os.path.join(HERE, "..", "engine", "looks.mjs")}"; console.log(JSON.stringify(notLooked({json.dumps(self.dir)}, {json.dumps(list(used))}, {json.dumps(list(big))})))'], capture_output=True, text=True).stdout)
        w = warn(['good', 'logo']); self.assertEqual(len(w), 1); self.assertIn('which way is up', w[0])
        with open(f, 'w', encoding='utf-8') as o: o.write(t.replace('good:  |  |  | ', 'good: a plate of meatballs | the plate lies flat | yes | -'))
        self.assertEqual(warn(['good.webp']), []); self.assertIn('no: hazy', warn(['good'], ['haze'])[0])
        self.run_('set', 'good', 'as', 'the-meatballs'); L = self.list_(); self.assertEqual(L['the-meatballs'][0], 'a plate of meatballs'); self.assertNotIn('good', L); self.run_('set', 'the-meatballs', 'as', 'good')
        self.run_(); self.assertEqual(self.list_()['good'], ['a plate of meatballs', 'the plate lies flat', 'yes', '-'])  # what's filled in stays

    def test_a_piece_is_never_sharper(self):  # a soft picture stays small only when it's cropped, even when the grain in the piece counts as sharp
        spec = importlib.util.spec_from_file_location('photo_', TOOL); P = importlib.util.module_from_spec(spec); sys.dont_write_bytecode = True; spec.loader.exec_module(P); real = P.sharpness; f = f'{self.dir}/soft-one.jpg'; demo('p4').resize((1600, 1066)).save(f, quality=95)
        def grade(e, whole, piece): P.sharpness = lambda im: ((whole if im.size == (1600, 1066) else piece), max(im.size), 0); r = P.make(f, e)[2]; P.sharpness = real; return P.judge(r)['good']
        cut = {'crop': [20, 10, 70, 85]}; self.assertEqual(grade({}, .09, .12), 'small only'); self.assertEqual(grade(cut, .09, .12), 'small only'); self.assertEqual(grade(cut, .2, .12), 'big'); self.assertEqual(grade(cut, .2, .09), 'small only')

    def test_a_logo_stays_whole(self):  # a crop that shaves the edge of a round logo gets a little bigger, there's air around it, and a file that's already cut is said
        spec = importlib.util.spec_from_file_location('photo_', TOOL); P = importlib.util.module_from_spec(spec); sys.dont_write_bytecode = True; spec.loader.exec_module(P); f = f'{self.dir}/round.png'
        def cut(circle, e={}, mode='RGB'):
            im = Image.new(mode, (2000, 2000), 'white' if mode == 'RGB' else (0, 0, 0, 0)); ImageDraw.Draw(im).ellipse([v * 4 for v in circle], fill='#5a2a63'); im.resize((500, 500), Image.LANCZOS).save(f); im, _, r = P.make(f, e, 1); os.remove(f); return im, r['note']
        def whole(im): b = im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox(); return b[0] > 1 and b[1] > 1 and b[2] < im.width - 1 and b[3] < im.height - 1, b[2] - b[0], b[3] - b[1]
        im, note = cut((100, 80, 400, 380), {'crop': [19, 15, 63, 60], 'cut': 'edge'}); self.assertEqual(note, ''); ok, w, h = whole(im); self.assertTrue(ok); self.assertLess(abs(w - h), 3)
        self.assertIn('the crop goes through the logo (bottom)', cut((100, 80, 400, 380), {'crop': [15, 10, 70, 40], 'cut': 'edge'})[1])
        for mode in ('RGB', 'RGBA'):
            self.assertIn('the logo touches the edge of the picture (bottom)', cut((20, 30, 480, 515), mode=mode)[1]); im, note = cut((0, 0, 499, 499), mode=mode); self.assertNotIn('touches', note); self.assertTrue(whole(im)[0])

    def test_what_somebody_wrote_stays(self):  # word for word, however often photo.py runs. Only its own spots change
        f = f'{self.dir}/photos/look.txt'; was = self.read_(); L = self.list_(); before = {l.split(':')[0]: l for l in was.splitlines() if not l.startswith('#')}
        mine = {'good': 'good: a plate |  right way up  | no: grainy | off | the site', 'haze': 'haze:  |  | no: small | ', 'moved': 'moved: somebody moving |  | no: blurry | '}
        def write(t):
            with open(f, 'w', encoding='utf-8') as o: o.write(t)
        try:
            note = f'{self.dir}/photos/.look.json'
            def said():
                with open(note) as o: return json.load(o)
            write('\n'.join(mine.get(l.split(':')[0], l) if not l.startswith('#') else l for l in was.splitlines()) + '\n# ask about the truck\nthe red one is not theirs\ngone-photo: the old sign | right way up | yes | -\ngone-too:  |  |  | \n')
            for _ in range(2):
                self.run_(); t = self.read_().splitlines(); [self.assertIn(x, t) for x in (*mine.values(), '# ask about the truck', 'the red one is not theirs', 'gone-photo: the old sign | right way up | yes | -')]; self.assertNotIn('gone-too:  |  |  | ', t)
                self.assertEqual(sum(l.startswith('# Look at each') for l in t), 1); self.assertEqual(sum('Rex is the gray one' in l for l in t if l.startswith('#')), 1); [self.assertIn(before[n], t) for n in before if n not in mine]
            self.run_('set', 'good', 'as', 'dinner'); self.assertEqual(self.list_()['dinner'][:3], ['a plate', 'right way up', 'no: grainy']); self.assertIn('off | the site', self.read_()); self.run_('set', 'dinner', 'as', 'good')
            own = next(n for n in L if L[n][2] == 'no: too small' or L[n][2].startswith('no: ') and n not in mine); r = said(); self.assertIsNone(r['good'][2]); self.assertEqual(r[own][2], L[own][2])
            r[own] = ['no: soft as butter', r[own][3]]; open_ = open(note, 'w'); json.dump(r, open_); open_.close(); write(self.read_().replace(before[own], before[own].replace(L[own][2], 'no: soft as butter'))); self.run_(); self.assertEqual(self.list_()[own][2], L[own][2])  # its own word from last time does change, also from a list of before it had four spots
            os.remove(note); write(self.read_().replace(before[own], before[own].replace(L[own][2], 'no: hmm'))); self.run_(); self.assertEqual(self.list_()[own][2], 'no: hmm')  # not known who wrote it: it stays
        finally: write(was); os.path.exists(note) and os.remove(note)

    def test_old_names(self):
        self.run_('set', 'IMG_1', 'as', 'truck'); self.run_('set', 'truck', 'as', 'the plow'); out = self.run_('set', 'truck', 'warm', '2'); self.assertIn('photos/the-plow.webp', out)
        for n in ('IMG_1.JPG', 'img-1', 'the plow', 'the-plow.webp'): self.assertIn('photos/the-plow.webp', self.run_('set', n, 'warm', '1'))
        no = self.run_('set', 'tractor', 'bw', ok=False); self.assertIn('No picture called tractor. There is: ', no); self.assertIn('the-plow (from IMG_1.JPG)', no); self.assertIn('good', no); self.run_('set', 'the-plow', 'as', 'img-1', 'warm', 'off')

    def test_fast(self): self.assertLess(self.took, 20)

    def test_set_is_remembered(self):
        self.run_('set', 'good', 'also', 'plate', 'crop', '10,20,50,40', 'blur', '0,0,40,40'); a = self.pic('plate'); w, h = demo('meatballs').size
        self.assertAlmostEqual(a.width, w * .5, delta=3); self.assertAlmostEqual(a.height, h * .4, delta=3); self.assertEqual(self.edits()['plate']['from'], 'good.jpg')
        self.run_(); self.assertEqual(self.pic('plate').tobytes(), a.tobytes()); self.assertEqual(self.pic('good').size, (w, h))
        self.assertIn('No picture called', self.run_('set', 'nope', 'turn', '90', ok=False)); self.assertIn('4 numbers', self.run_('set', 'good', 'crop', '1,2', ok=False))

    def test_logo_is_see_through(self):
        out = self.run_('logo', 'our-logo'); im = self.pic('logo'); self.assertIn('Good enough', out); self.assertEqual(im.mode, 'RGBA'); self.assertLessEqual(im.width, 800); a = im.getchannel('A')
        self.assertEqual(a.getpixel((2, 2)), 0); self.assertGreater(im.width / im.height, 1.2)  # trimmed
        px = im.load(); red = [(x, y) for y in range(im.height) for x in range(im.width) if px[x, y][3] > 200 and px[x, y][0] > 180 and px[x, y][1] < 50]
        x0, x1, y0, y1 = min(x for x, _ in red), max(x for x, _ in red), min(y for _, y in red), max(y for _, y in red); cx, cy, R = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2
        far = lambda x, y: math.hypot(x - cx, y - cy) / R; around = [(far(x, y), px[x, y]) for y in range(int(cy + R * 1.1)) for x in range(im.width)]
        self.assertTrue(all(p[3] > 250 for d, p in around if d < .96))  # the badge is whole, with its white letters
        self.assertGreater(sum(min(p[:3]) > 240 for d, p in around if d < .7), 200)
        self.assertFalse([p for d, p in around if d > 1.05 and p[3] > 8])  # nothing left around it
        self.assertFalse([p for d, p in around if .97 < d < 1.05 and p[3] > 40 and p[1] > 90])  # and no white line at its edge

if __name__ == '__main__': unittest.main()
