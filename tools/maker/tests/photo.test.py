# Tests for engine/photo.py: makes bad pictures out of the demo ones in a temporary folder, runs the tool, checks what it says and saves. Run: python3 tests/photo.test.py
import json, math, os, subprocess, sys, tempfile, time, unittest
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageStat

HERE = os.path.dirname(os.path.abspath(__file__)); TOOL = os.path.join(HERE, '..', 'engine', 'photo.py'); DEMO = os.path.join(HERE, '..', '..', '..', 'docs', 'demo', 'img')
demo = lambda n: Image.open(f'{DEMO}/{n}.webp').convert('RGB')
light = lambda im: ImageStat.Stat(im.convert('L')).mean[0]
font = lambda s: ImageFont.load_default(s)

def phone():  # what a phone writes into a picture: lies on its side, and where it was taken
    x = Image.Exif(); x[0x0112] = 6; x[0x010f] = 'Pretend'; g = x.get_ifd(0x8825); g[1] = 'N'; g[2] = (1.0, 2.0, 3.0); return x

def menu():
    im = Image.new('RGB', (1500, 2000), '#f6f2e6'); d = ImageDraw.Draw(im)
    for i in range(34): d.text((90, 90 + i * 54), ['Cheese pizza', 'Garden salad', 'Chicken parm', 'Steak tips'][i % 4], fill='#222', font=font(34)); d.text((1250, 90 + i * 54), f'${9 + i}.50', fill='#222', font=font(34))
    return im

def badge():
    im = Image.new('RGB', (1000, 600), 'white'); d = ImageDraw.Draw(im); d.ellipse((380, 40, 620, 280), fill='#c8102e'); d.text((430, 95), 'PP', fill='white', font=font(100)); d.text((110, 340), 'Pretend Pizza', fill='#1b2a49', font=font(120)); return im

class Photo(unittest.TestCase):
    @classmethod
    def setUpClass(c):
        c.tmp = tempfile.TemporaryDirectory(); c.dir = c.tmp.name; i = f'{c.dir}/photos/in/'; os.makedirs(i)
        dark = ImageEnhance.Brightness(demo('p4')).enhance(.4); dark.transpose(Image.ROTATE_90).save(i + 'IMG_1.JPG', exif=phone(), quality=90)
        demo('margherita').filter(ImageFilter.GaussianBlur(14)).save(i + 'blurry.jpg'); demo('hback').resize((200, 133)).save(i + 'tiny.jpg'); demo('meatballs').save(i + 'good.jpg', quality=92)
        demo('meatballs').resize((700, 1054)).save(i + 'good again.jpg', quality=70); menu().save(i + 'menu.jpg', quality=88); badge().save(i + 'our logo.png')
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
        for name, word in (('blurry', 'blurry'), ('tiny', 'tiny'), ('menu', 'paper or a menu'), ('good-again', 'nearly the same as good'), ('our-logo', 'looks like a logo')): self.assertIn(word, self.row(name))
        for name in ('blurry', 'tiny', 'menu'): self.assertIn('don’t use', self.row(name))
        self.assertIn(' big', self.row('good')); self.assertIn('broken: NOT DONE', self.out); self.assertTrue(os.path.exists(f'{self.dir}/shots/photos.jpg'))

    def test_fast(self): self.assertLess(self.took, 15)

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
