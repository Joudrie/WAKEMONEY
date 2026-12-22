# models.js: the demo's own pizza, wheel and polish bottle, set up so the film can move them by time
import sys
s=open('../../docs/demo/3d/src.js').read()
a=s.index("const setup = (box"); b=s.index("// Spin with a finger")
s=s[:a]+"const setup = () => ({ r: {}, scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(), tick() { }, fit() { }, size() { } });\n"+s[b:]
s=s.replace("still = matchMedia('(prefers-reduced-motion: reduce)').matches","still = true").replace("const gsap = window.gsap,","import gsap from 'gsap'; const")
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("return { add, size:","return { S, P, slices, board, tops, sh, under, add, size:")
r("return { set: x => { p = x; }, color:","return { S, tilt, W, roll, far, cal, k1, k2, set: x => { p = x; }, color:")
r("S.size(); return { color(c) { inkc","S.size(); return { S, B, cap, liquid, sh, ink(c) { inkc = dark(c) ? '#2a1020' : '#fff'; letter(txt); }, color(c) { inkc")
open('models.js','w').write(s)
