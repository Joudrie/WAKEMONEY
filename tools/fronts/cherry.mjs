// The few things samples need on top of the engine. Runs once on our copy of it (engine.sh). Says so when something isn't needed any more.
import fs from 'fs'; const f = process.argv[2] + '/build.mjs'; let s = fs.readFileSync(f, 'utf8'); const put = (a, b) => { if (!s.includes(a)) throw Error('The engine changed, look at cherry.mjs: ' + a.slice(0, 60)); s = s.replace(a, () => b); };
// their photo big AND the moving piece small in its corner: chat 5's styles ask for it with h.piece({ small: 1 })
put("piece: (h, { k = 0, steps = 1 } = {}) => W.moving && site.piece ? F.pieceBox(site, h, K.still?.(k), k, steps) : ''", `piece: (h, { k = 0, steps = 1, small = 0 } = {}) => W.moving && site.piece && !!small == !!(site.piece.on && site.home.photo) ? F.pieceBox(site, h, K.still?.(k), k, steps).replace(small ? 'class="piece"' : 'class=""', 'class="piece small"').replace(small ? /<button[^>]*class="hint"[^]*?<\\/button>/ : '@@', '') : ''`);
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
/* bold: with a logo and no hours the menu button stays on the right, and one phone button on top, not two */
[data-style=bold] .top .brand{margin-right:auto}[data-style=bold] .top:has(.tel) .ring-us,[data-style=warm] .page .ring-us{display:none}
/* photo: the sample strip on top takes 30 px of the first screen */
[data-style=photo] .wall{--top:30px}@media(min-width:900px){[data-style=photo] .wall.hero{height:clamp(620px,calc(100svh - 94px),940px)}}
/* clean: without the photo button the send button is as wide as the field. warm: no dots when no price follows */
[data-style=clean] .hero .quote:not(:has(.q-pics)) .btn.main{grid-column:1/-1}[data-style=warm] .item:not(:has(.i-price)) .i-dots{border:0}
/* the piece small, like a round sticker on their photo, in their second color so it pops */
.hero:has(.piece.small){overflow-x:clip}.hero .piece.piece.piece.small{--d:clamp(104px,30vw,132px);position:absolute;inset:auto 12px 12px auto;width:var(--d);height:var(--d);max-width:none;min-height:0;max-height:none;margin:0;z-index:3;border:0;border-radius:50%;background:var(--dot,var(--second));box-shadow:0 0 0 4px #fff,0 6px 18px rgba(0,0,0,.35);overflow:visible;opacity:1}.piece.small .spin{inset:-4%;overflow:visible}
@media(max-width:899px){[data-style=warm] .hero .piece.piece.piece.small{inset:auto auto 10px 10px}[data-style=photo] .hero .piece.piece.piece.small{inset:62px 12px auto auto}[data-style=clean] .hero .piece.piece.piece.small{inset:12px 12px auto auto}[data-style=classic] .hero .piece.piece.piece.small{inset:auto 18px 18px auto}}
@media(min-width:900px){.hero .piece.piece.piece.small{--d:clamp(170px,15vw,220px);inset:auto 28px 28px auto}[data-style=photo] .hero .piece.piece.piece.small{inset:28px 28px auto auto}[data-style=bold] .hero .piece.piece.piece.small{right:96px}[data-style=classic] .hero .piece.piece.piece.small{bottom:56px}[data-style=warm] .hero .piece.piece.piece.small{--d:clamp(130px,11vw,160px);inset:auto auto 16px 18px}[data-style=warm] .win:has(.piece.small) .decal{left:auto;right:14px;bottom:14px}}
`);
