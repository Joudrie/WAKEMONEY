// Lets a place have its own photo big AND the moving piece small on it, like a sticker. Runs once on our copy of the engine (engine.sh). When chat 5's styles can do it themselves this goes away.
import fs from 'fs'; const f = process.argv[2] + '/build.mjs'; let s = fs.readFileSync(f, 'utf8'); const put = (a, b) => { if (!s.includes(a)) throw Error('The engine changed, look at cherry.mjs: ' + a.slice(0, 60)); s = s.replace(a, () => b); };
put("W.moving && site.piece ? F.pieceBox(", "W.moving && site.piece && !(site.piece.on && site.home.photo) ? F.pieceBox(");
put("const h = make(p), first = top(p, h), seen", `const h = make(p), first = p.id == 'home' && W.moving && site.piece?.on && site.home.photo ? top(p, h).replace(new RegExp('<img[^>]* src="[^"]*' + tidy(site.home.photo) + '-[^>]*>'), m => m + F.pieceBox(site, h, K.still?.(0), 0, 1).replace('class="piece"', 'class="piece cherry"').replace(/<button[^>]*class="hint"[^]*?<\\/button>/, '')) : top(p, h), seen`);
fs.writeFileSync(f, s);
// six quick buttons (the engine stops at five), and a place that never closes says so in the bold style's big line
const also = (file, a, b) => { const g = process.argv[2] + '/' + file, t = fs.readFileSync(g, 'utf8'); if (t.includes(a)) fs.writeFileSync(g, t.replace(a, () => b)); else console.log('Not needed any more in ' + file + ': ' + a); };
also('check.mjs', 'if (!h.includes(`id="${u}"`))', 'if (!/^soon-/.test(u) && !h.includes(`id="${u}"`))'); also('parts/do.mjs', '.slice(0, 5)', '.slice(0, 6)'); also('styles/bold/client.js', 'let L = o.on ?', "let L = o.on && /24 hours/.test($('[data-open]')?.textContent || '') ? ['Open', '24 hours'] : o.on ?");
also('styles/photo/style.mjs', '<section class="hero small${f ? \'\' : \' flat\'}"', '<section class="hero small${f ? / width="[1-9]\\d{3}"/.test(h.pic(f)) ? \'\' : \' half\' : \' flat\'}"');
// chat 5 calls the little button on the piece .piece-hint, our engine calls it .hint
for (const n of fs.readdirSync(process.argv[2] + '/styles')) { const g = `${process.argv[2]}/styles/${n}/style.css`; if (fs.existsSync(g)) fs.writeFileSync(g, fs.readFileSync(g, 'utf8').replaceAll('.piece-hint', '.hint')); }
fs.appendFileSync(process.argv[2] + '/fixes.css', `
/* a list without a name has no empty bar on top */
.g-top:not(:has(*)){display:none}
/* clean, hours not known: the address instead of an empty box */
@media(max-width:899px){.h-now:has(.h-open:empty) .where{display:flex;align-items:center;gap:.5em;margin-right:auto;min-height:48px;color:inherit;font-weight:600;text-decoration:none;font-size:1rem;line-height:1.25}.h-now:has(.h-open:empty) .where .ic{flex:none;width:18px}.h-now:has(.h-open:empty) .h-open{display:none}}
a[href^="tel:"] [data-fact=phone],a[href^="tel:"][data-fact=phone]>span,.tel{white-space:nowrap}
@media(max-width:359px){.tile{min-width:0;overflow-wrap:anywhere;font-size:.86rem}.tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:900px){[data-style=photo] .small.half .m-pic{left:auto;right:0;width:50%}[data-style=photo] .small.half .m-big{background:var(--tint)}}
/* warm: a long word stays on the sign, the button on the piece stays in the window */
[data-style=warm] .board h1{font-size:min(3.3rem,calc(94cqw/(var(--l)*.615)))}[data-style=warm] .glass .piece{min-height:0}@media(max-width:899px){[data-style=warm] .glass .hint{min-height:40px;padding:6px 12px;font-size:.95rem}}
@media(min-width:900px){[data-style=warm] .board h1{font-size:min(5rem,calc(76cqw/(var(--n)*.54)))}}
/* clean: come to you and no hours: the call button takes the whole card */
@media(max-width:899px){.h-now:has(.h-open:empty):not(:has(.where)){padding:4px}.h-now:has(.h-open:empty):not(:has(.where)) .ring{flex:1;justify-content:center}}
/* classic: the photo fills the first screen to the bottom */
@media(max-width:899px){[data-style=classic] .hero:has(.hero-pic .cherry){display:flex;flex-direction:column;min-height:calc(100svh - 30px)}[data-style=classic] .hero-pic:has(.cherry){flex:1 0 220px;position:relative;margin:0}[data-style=classic] .hero-pic:has(.cherry)>img{position:absolute;inset:0;height:100%}[data-style=classic] .piece.piece.cherry{bottom:18px}}
/* the piece small, as a sticker on their photo */
:where(:has(>.piece.cherry)){position:relative}.hero:has(.cherry){overflow-x:clip}.piece.piece.cherry{--d:clamp(104px,30vw,132px);position:absolute;right:12px;bottom:12px;left:auto;top:auto;width:var(--d);height:var(--d);min-height:0;max-height:none;margin:0;z-index:3;border-radius:50%;background:var(--dot,var(--second));box-shadow:0 0 0 4px #fff,0 6px 18px rgba(0,0,0,.35)}.piece.cherry .spin{inset:-4%;overflow:visible;container-type:size}
@media(min-width:900px){.piece.piece.cherry{--d:clamp(170px,15vw,220px);right:28px;bottom:28px}}
[data-style=warm] .piece.piece.cherry{right:auto;left:10px;bottom:10px}[data-style=photo] .piece.piece.cherry{bottom:auto;top:62px}[data-style=clean] .piece.piece.cherry{bottom:auto;top:12px}[data-style=classic] .piece.piece.cherry{bottom:46px}
@media(min-width:900px){[data-style=photo] .piece.piece.cherry{top:28px}[data-style=clean] .piece.piece.cherry{top:auto;bottom:28px}[data-style=classic] .piece.piece.cherry{bottom:56px}[data-style=bold] .piece.piece.cherry{right:96px}[data-style=warm] .piece.piece.cherry{--d:clamp(130px,11vw,160px);left:18px;bottom:16px}}
`);
