# Tests for engine/photo.py: makes bad pictures out of the demo ones in a temporary folder, runs the tool, checks what it says and saves. Run: python3 tests/photo.test.py
import json, math, os, random, subprocess, sys, tempfile, time, unittest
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

class Photo(unittest.TestCase):
    @classmethod
    def setUpClass(c):
        c.tmp = tempfile.TemporaryDirectory(); c.dir = c.tmp.name; i = f'{c.dir}/photos/in/'; os.makedirs(i)
        dark = ImageEnhance.Brightness(demo('p4')).enhance(.4); dark.transpose(Image.ROTATE_90).save(i + 'IMG_1.JPG', exif=phone(), quality=90)
        demo('margherita').filter(ImageFilter.GaussianBlur(14)).save(i + 'blurry.jpg'); demo('hback').resize((200, 133)).save(i + 'tiny.jpg'); demo('meatballs').save(i + 'good.jpg', quality=92)
        demo('meatballs').resize((700, 1054)).save(i + 'good again.jpg', quality=70); menu().save(i + 'menu.jpg', quality=88); lamp().save(i + 'lamp.jpg', quality=88, exif=camera()); fender().save(i + 'fender.jpg', quality=92, exif=camera()); badge().save(i + 'our logo.png'); story('p4').save(i + 'story.jpg', quality=85); story('hcut', 1080, 2340, 0).save(i + 'tall.jpg', quality=85); flash('dental').save(i + 'flash.jpg', quality=90, exif=camera())
        gray = ImageEnhance.Contrast(demo('hcut').convert('L').convert('RGB')); gray.enhance(.35).filter(ImageFilter.GaussianBlur(30)).save(i + 'gray fog.jpg', quality=88, exif=camera()); demo('hcut').convert('L').save(i + 'gray good.jpg', quality=90, exif=camera())
        night('plate-spaghetti', .4, 13).save(i + 'night plate.jpg', quality=93, exif=camera()); night('meatballs', .3, 14).save(i + 'night balls.jpg', quality=93, exif=camera()); wall().save(i + 'wall.jpg', quality=92, exif=camera())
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
        for name, word in (('blurry', 'blurry'), ('tiny', 'tiny'), ('menu', 'look: could be paper'), ('lamp', 'look: could be paper'), ('good-again', 'nearly the same as good'), ('our-logo', 'looks like a logo'), ('story', 'looks like a screenshot: ask for the photo itself'), ('tall', 'look: as tall as a phone’s screen'), ('flash', 'look: washed out')): self.assertIn(word, self.row(name))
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
        with Image.open(f'{self.dir}/shots/photos.jpg') as im: self.assertGreaterEqual(im.width, 1800)
        self.assertTrue(os.path.exists(f'{self.dir}/shots/photos-2.jpg')); self.assertIn('photos-2.jpg', self.out)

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
