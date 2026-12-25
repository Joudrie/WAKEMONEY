# A sign or storefront shot at an angle, straightened.   python3 tools/fronts/straighten.py photo.jpg out.webp 513,420 1452,367 1475,1350 470,1280 [--wide 3.2] [--around 0.2]
# The four points are the corners of something square in the photo (the sign, a garage door): top left, top right, bottom right, bottom left.
# --wide = how many times wider than tall it really is (left out: measured from the photo). --around = how much of the photo around it stays, as a part of its width (0 = only the sign itself)
import sys, numpy as np; from PIL import Image
a = sys.argv[1:]; opt = lambda n, d: (float(a.pop(a.index(n) + 1)), a.remove(n))[0] if n in a else d
wide, around = opt('--wide', 0), opt('--around', 0); src, out, P = Image.open(a[0]).convert('RGB'), a[1], [tuple(map(float, p.split(','))) for p in a[2:6]]
d = lambda p, q: ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2) ** .5; W = max(d(P[0], P[1]), d(P[3], P[2])); H = W / wide if wide else max(d(P[0], P[3]), d(P[1], P[2])); m = W * around
R = [(m, m), (m + W, m), (m + W, m + H), (m, m + H)]; A, b = [], []
for (x, y), (u, v) in zip(R, P): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
im = src.transform((round(W + 2 * m), round(H + 2 * m)), Image.PERSPECTIVE, np.linalg.solve(np.array(A), np.array(b)), Image.BICUBIC); im.save(out, quality=84, method=6) if out.endswith('webp') else im.save(out, quality=90); print(out, im.size, 'black corners? Take a smaller --around or crop.' if around else '')
