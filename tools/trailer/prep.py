# prep.py <built front pages folder> <file with all the page names> : collects each page's name, colors, lettering and main button
import re, json, sys
R, S = sys.argv[1], open(sys.argv[2]).read().split(); P, F = [], set()
for s in S:
    h = open(f'{R}/{s}/index.html').read(); d = json.loads(re.search(r'id="d">(.*?)</script>', h, re.S).group(1)); st = re.search(r'<style>(.*?)</style>', h, re.S).group(1)
    F |= set(re.findall(r'@font-face \{.*?\}', st)); d['w'] = dict(re.findall(r'(--[a-z]+):([^;}]+)', re.search(r':root\{(.*?)\}', st).group(1))).get('--w')
    d['name'] = re.sub(r'\s+', ' ', re.sub('<[^>]+>', ' ', re.search(r'<h1[^>]*>(.*?)</h1>', h, re.S).group(1))).strip()
    m = re.search(r'class="main"[^>]*>.*?href="#(i-[a-z0-9-]+)".*?<span>(.*?)</span>', h, re.S); d['main'] = m.group(2); d['icon'] = re.search(rf'<symbol id="{m.group(1)}"[^>]*>(.*?)</symbol>', h, re.S).group(1); P.append(d)
json.dump(P, open('pages.json', 'w'), ensure_ascii=False); open('fonts.css', 'w').write('\n'.join(sorted(F))); print(len(P), 'pages')
