"""Draws the town map once. Borders are the Census Bureau's 2023 cartographic files (public domain):
https://www2.census.gov/geo/tiger/GENZ2023/shp/  cb_2023_25_cousub_500k.zip and cb_2023_33_cousub_500k.zip
  python3 tools/team/borders.py <folder with both unzipped> tools/team/borders.json     (needs: pip install pyshp)
Points are snapped to one grid, so neighbors keep sharing the same edge."""
import json, math, sys
from pathlib import Path
import shapefile

BOX = (-71.52, -70.52, 41.78, 42.92)          # west, east, south, north
W = 1000                                       # map width in units
k = math.cos(math.radians((BOX[2] + BOX[3]) / 2)); scale = W / ((BOX[1] - BOX[0]) * k)
H = round((BOX[3] - BOX[2]) * scale)
pt = lambda x, y: (round((x - BOX[0]) * k * scale), round((BOX[3] - y) * scale))

def inside(px, py, ring):
    hit, j = False, len(ring) - 1
    for i in range(len(ring)):
        (xi, yi), (xj, yj) = ring[i], ring[j]
        if (yi > py) != (yj > py) and px < (xj - xi) * (py - yi) / (yj - yi) + xi: hit = not hit
        j = i
    return hit

def label(ring):
    """The roomiest spot in the town: the grid point farthest from any edge."""
    xs, ys = [p[0] for p in ring], [p[1] for p in ring]; best = (-1, 0, 0)
    for i in range(1, 24):
        for j in range(1, 24):
            x = min(xs) + (max(xs) - min(xs)) * i / 24; y = min(ys) + (max(ys) - min(ys)) * j / 24
            if not inside(x, y, ring): continue
            d = 1e9
            for (ax, ay), (bx, by) in zip(ring, ring[1:]):
                L = (bx - ax) ** 2 + (by - ay) ** 2; t = max(0, min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L)) if L else 0
                d = min(d, math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
            if d > best[0]: best = (d, round(x), round(y))
    return best[1], best[2], round(best[0])

area = lambda r: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:]))) / 2
out = []
for f in sorted(Path(sys.argv[1]).rglob('cb_*_cousub_500k.shp')):
    for sr in shapefile.Reader(str(f)).iterShapeRecords():
        b = sr.shape.bbox
        if b[2] < BOX[0] or b[0] > BOX[1] or b[3] < BOX[2] or b[1] > BOX[3]: continue
        nh = sr.record['STUSPS'] == 'NH'; name = sr.record['NAME'].removesuffix(' Town')
        if nh and name in ('Salem',): name += ' NH'
        P, parts, rings = sr.shape.points, list(sr.shape.parts) + [len(sr.shape.points)], []
        for a, z in zip(parts, parts[1:]):
            ring = []
            for x, y in P[a:z]:
                q = pt(x, y)
                if not ring or ring[-1] != q: ring.append(q)
            if len(ring) > 3 and area(ring) > 6: rings.append(ring)
        if not rings: continue
        rings.sort(key=area, reverse=True)
        d = ''
        for r in rings:
            d += f'M{r[0][0]} {r[0][1]}' + ''.join(f'l{b[0]-a[0]} {b[1]-a[1]}' for a, b in zip(r, r[1:-1])) + 'z'
        x, y, room = label(rings[0]); out.append({'n': name, **({'s': 'NH'} if nh else {}), 'd': d.replace(' -', '-'), 'x': x, 'y': y, 'r': room})
out.sort(key=lambda t: t['n'])
Path(sys.argv[2]).write_text('{"w":%d,"h":%d,"towns":[\n' % (W, H) + ',\n'.join(json.dumps(t, separators=(',', ':')) for t in out) + '\n]}\n')
print(len(out), 'towns', W, 'x', H)
