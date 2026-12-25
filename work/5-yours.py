# python3 -I work/5-yours.py <slug> <background #hex> <line #hex>  -> art/<slug>/yours.webp : one clean empty spot, "Your photos here"
import sys,subprocess,os
s,bg,ink=sys.argv[1:4]
svg=f'''<html><body style="margin:0"><div style="width:950px;height:750px;background:{bg};display:flex;align-items:center;justify-content:center;color:{ink};font:600 50px Inter,Figtree,'Liberation Sans',sans-serif;letter-spacing:-.01em">
<div style="text-align:center;width:460px"><svg width="104" height="104" viewBox="0 0 24 24" fill="none" stroke="{ink}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.500-3z"/><circle cx="12" cy="13" r="3"/></svg><div style="margin-top:14px">Your photos here</div></div></div></body></html>'''
h=f'/tmp/yours-{s}.html';open(h,'w').write(svg)
js=f"const{{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:950,height:750}},deviceScaleFactor:2}});await p.goto('file://{h}');await p.screenshot({{path:'/tmp/yours-{s}.png'}});await b.close()}})()"
subprocess.run(['node','-e',js],check=True)
from PIL import Image
d=f'/home/user/WAKEMONEY/tools/fronts/art/{s}';os.makedirs(d,exist_ok=True)
Image.open(f'/tmp/yours-{s}.png').convert('RGB').save(d+'/yours.webp',quality=88)
