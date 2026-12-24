# python3 sizes.py <photos folder> <out folder> name …   makes the sizes a page needs: name-600, name-1000, name-1600 (webp). Skips what's there already
import sys, os; from PIL import Image, ImageOps; from concurrent.futures import ProcessPoolExecutor
src, out, names = sys.argv[1], sys.argv[2], sys.argv[3:]
def one(n):
    f = next((f'{src}/{n}.{e}' for e in ('webp', 'jpg', 'jpeg', 'png') if os.path.exists(f'{src}/{n}.{e}')), None)
    if not f: return n
    im = None
    for w in map(int, os.environ.get('WIDTHS', '600,1000,1600').split(',')):
        o = f'{out}/{n}-{w}.webp'
        if os.path.exists(o) and os.path.getmtime(o) >= os.path.getmtime(f): continue
        if im is None: im = ImageOps.exif_transpose(Image.open(f)); im = im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
        m = im.copy(); m.thumbnail((w, 2 * w)); m.save(f'{o}.{os.getpid()}', 'WEBP', quality=70 if w < 1600 else 58, method=4); os.replace(f'{o}.{os.getpid()}', o)
if __name__ == '__main__':
    os.makedirs(out, exist_ok=True)
    with ProcessPoolExecutor(3) as p: bad = [b for b in p.map(one, names) if b]
    if bad: sys.exit(f'No picture called {", ".join(bad)} in {src}')
