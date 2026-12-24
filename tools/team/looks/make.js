// Draws the three looks into one picture:  node tools/team/looks/make.js <folder with the unzipped fonts> work/team-site/looks.jpg
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [, , FONTS, OUT] = process.argv, here = __dirname;
const font = (dir, file) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(FONTS, dir, 'package/files', file)).toString('base64');
const face = (n, d, f, w) => `@font-face{font-family:${n};src:url(${font(d, f)});font-weight:${w}}`;
const M = JSON.parse(fs.readFileSync(path.join(here, '../borders.json'))), T = Object.fromEntries(M.towns.map(t => [t.n + (t.s && !t.n.includes(' NH') ? ' NH' : ''), t]));
const SEAN = ['Wakefield', 'Woburn', 'Saugus', 'Stoneham', 'Reading', 'Melrose', 'Lynnfield'], NEXT = ['Peabody', 'Medford', 'Malden', 'Lynn', 'Salem', 'Beverly', 'Danvers', 'North Reading', 'Middleton', 'Marblehead', 'Swampscott', 'Nahant'];
const CAM = ['Quincy', 'Braintree', 'Weymouth', 'Hingham', 'Hull', 'Cohasset', 'Scituate', 'Norwell', 'Hanover', 'Rockland', 'Marshfield', 'Duxbury', 'Pembroke', 'Abington', 'Whitman', 'Hanson', 'Holbrook', 'Randolph', 'Milton', 'Kingston', 'Plymouth'];
const map = (box, c, names = [], fs_ = 15) => `<svg viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${Object.entries(T).map(([n, t]) => `<path d="${t.d}" fill="${SEAN.includes(n) ? c.sean : CAM.includes(n) ? c.cam : NEXT.includes(n) ? c.next : c.rest}" stroke="${c.line}" stroke-width="${c.w || 2}" stroke-linejoin="round"/>`).join('')}${names.map(n => `<text x="${T[n].x}" y="${T[n].y + fs_ / 3}" font-size="${fs_}" text-anchor="middle" fill="${c.ink}" font-weight="700">${n}</text>`).join('')}</svg>`;

const PRICES = [['Website', '$800', '$1,000'], ['Fix-it plan, a year', '$50', '$70'], ['Year-round plan, a year', '$100', '$140'], ['Photo shoot', '$100', '$150'], ['Photos that move', '$100', '$100'], ['New section or page', '$75', '$100'], ['One seasonal look', '$25', '$35'], ['Google listing', '$50', '$50'], ['Month of posts', '$40', '$40']];
const PACKS = [['Just the website', '$700'], ['Website and photos', '$800'], ['The works', '$950']];
const STEPS = ['Open the address, tap DNS', 'Take a picture of the page', 'Find the row that says CNAME and www. Tap Edit.', 'Change Value to the new address', 'Set up forwarding', 'Pick https and Permanent', 'Turn on Auto-renew'];
const DNS = (a, ink = '#333') => `<div class="dns"><div class="dh">DNS records at GoDaddy</div><div class="dr"><b>MX</b><span>@</span><i>their email</i></div><div class="dr hit"><b>CNAME</b><span>www</span><em style="background:${a};color:${ink}">Edit</em></div><div class="dr"><b>TXT</b><span>@</span><i>their email</i></div></div>`;
const ic = {
  phone: '<path d="M7 3h3l2 5-2.5 2a12 12 0 0 0 5 5l2-2.500 5 2v3a3 3 0 0 1-3 3A16 16 0 0 1 4 6a3 3 0 0 1 3-3z"/>',
  find: '<circle cx="11" cy="11" r="6.500" fill="none" stroke="currentColor" stroke-width="2.600"/><path d="M16 16l5 5" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
  talk: '<path d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/>',
  paper: '<path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M8 12h7M8 16h5" stroke="var(--cut,#fff)" stroke-width="2" stroke-linecap="round"/>',
};
const svg = (n, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ic[n]}</svg>`;

/* 1. Road signs: the six things are the six real sign colors, prices are a gas station sign, a guide is a road with exits */
const A = {
  css: `.a{--g:#0b6b46;--ink:#17211c;font-family:Over;background:#e4edf2;color:var(--ink)}
  .a .sg{position:relative;border-radius:18px;padding:16px 18px;color:#fff;background:var(--c);overflow:hidden}
  .a .sg::after{content:"";position:absolute;inset:5px;border:2.5px solid currentColor;border-radius:14px;pointer-events:none}
  .a .hm{padding:18px 16px;display:grid;grid-template-columns:1fr 1fr;gap:12px;align-content:start}
  .a .wide{grid-column:1/-1}.a h1{font-size:31px;line-height:1.02;font-weight:800;margin:0;letter-spacing:-.01em}.a h1.xl{font-size:44px}
  .a .s{font-size:16px;line-height:1.25;font-weight:600;margin:5px 0 0}
  .a .find{grid-column:1/-1;height:54px;background:#fff;border-radius:16px;display:flex;align-items:center;gap:10px;padding:0 16px;font-size:17px;color:#4c5a53;font-weight:600}
  .a .exit{display:inline-block;background:var(--g);color:#fff;border:2.5px solid #fff;box-shadow:0 0 0 4px var(--g);border-radius:9px;padding:4px 12px 2px;font-weight:700;font-size:15px;margin:4px 8px 2px auto}
  .a .map{height:238px;padding:0}.a .map svg{width:100%;height:100%;display:block}.a .map h1{position:absolute;left:18px;bottom:14px}
  .a .post{display:flex;justify-content:space-around;height:14px;margin:0 60px}.a .post i{width:9px;background:#8d9aa1}
  .a .top{display:flex;align-items:center;gap:12px;padding:16px 16px 0}.a .bk{width:44px;height:44px;border-radius:14px;background:#fff;display:grid;place-items:center;font-size:26px;font-weight:700}
  .a .pr{margin:12px 16px 0;padding:18px 20px 16px;background:#ffc91f;color:#17211c}
  .a .hd,.a .rw{display:grid;grid-template-columns:1fr 78px 92px;align-items:center;gap:6px}.a .hd{font-size:14px;font-weight:700;padding:2px 0 6px;text-align:center;line-height:1.1}
  .a .rw{padding:4px 0;font-size:17px;font-weight:700;line-height:1.1}.a .rw b{background:#17211c;color:#ffd95a;border-radius:8px;text-align:center;padding:9px 0 5px;font-size:20px;font-weight:800}.a .rw b.sm{font-size:16px;padding:11px 0 8px}
  .a .rw.big{font-size:25px;font-weight:800}.a .rw.big b{font-size:26px;padding:13px 0 8px}
  .a .pk{margin:12px 16px 0;background:#0b6b46;padding:15px 20px 12px}.a .pk div{display:flex;justify-content:space-between;font-size:19px;font-weight:700;padding:3px 0}
  .a .road{position:absolute;left:16px;top:154px;bottom:16px;width:54px;background:#47525a;border-radius:20px}.a .road::before{content:"";position:absolute;left:25px;top:10px;bottom:10px;width:4px;background:repeating-linear-gradient(#ffc91f 0 18px,transparent 18px 34px)}
  .a .stp{position:absolute;left:86px;right:16px}.a .old{background:#fff;border-radius:14px;padding:11px 14px 8px;font-weight:600;font-size:16px;display:flex;gap:9px}.a .old u{text-decoration:none;color:#0b6b46;font-weight:800}
  .a .car{position:absolute;left:10px;width:34px;height:58px;border-radius:11px;background:#e8431f;box-shadow:inset 0 13px 0 -3px #e8431f,inset 0 25px 0 -3px #cfe8f5}
  .a .now{background:#ff8a1f;color:#17211c;padding:20px}.a .now h1{font-size:28px}.a .btn{background:#17211c;color:#fff;height:58px;border-radius:15px;display:grid;place-items:center;font-size:21px;font-weight:800;margin-top:14px;padding-top:4px}`,
  home: `<div class="hm"><div class="find">${svg('find', 22)}Find anything</div>
   <div class="wide" style="display:grid"><span class="exit">First calls Jan 5</span><div class="sg" style="--c:#0b6b46;padding:26px 22px 24px"><h1 class="xl">Leads</h1><p class="s">Who to call today: 20</p></div></div>
   <div class="sg map" style="--c:#7a4a24">${map('325 455 215 262', { sean: '#ffd98a', cam: '#ffd98a', next: '#b98556', rest: '#8f5c33', line: '#7a4a24', ink: '#4a2a10', w: 2.5 }, ['Woburn', 'Wakefield', 'Saugus', 'Reading'], 14)}<h1>Map</h1></div>
   <div class="sg" style="--c:#ffc91f;color:#17211c;display:flex;flex-direction:column;justify-content:space-between"><h1>Prices</h1><div><div style="font-size:50px;font-weight:800;line-height:.9">$800</div><p class="s">for a website</p></div></div>
   <div class="sg" style="--c:#1261b5;min-height:142px"><h1>On a call</h1><p class="s">What to say, and what they say back</p></div>
   <div class="sg" style="--c:#fff;color:#17211c"><h1>Papers</h1><p class="s">Agreement, receipt, price card</p></div>
   <div class="sg wide" style="--c:#ff8a1f;color:#17211c;padding:26px 22px"><h1>How do I...?</h1><p class="s">Step by step, one thing at a time</p></div></div>`,
  price: `<div class="top"><div class="bk">‹</div><h1>Prices</h1></div><div class="sg pr"><div class="hd"><span></span><span>One place</span><span>More than one</span></div>${PRICES.map((p, i) => `<div class="rw${i ? '' : ' big'}"><span>${p[0]}</span><b>${p[1]}</b><b${p[2].length > 6 ? ' class="sm"' : ''}>${p[2]}</b></div>`).join('')}</div>
   <div class="sg pk"><h1 style="font-size:24px;margin-bottom:5px">Packages</h1>${PACKS.map(p => `<div><span>${p[0]}</span><b>${p[1]}</b></div>`).join('')}</div>`,
  guide: `<div class="top"><div class="bk">‹</div><h1 style="font-size:26px">Put a website online</h1></div><p class="s" style="margin:14px 16px 0;font-size:16px">30 minutes, sitting with the owner.<br>They log in to GoDaddy.</p>
   <div class="road"><div class="car" style="top:132px"></div></div>
   <div class="stp" style="top:154px"><div class="old"><u>✓</u>${STEPS[0]}</div><div class="old" style="margin-top:8px"><u>✓</u>${STEPS[1]}</div>
   <div class="sg now" style="--c:#ff8a1f;margin-top:12px"><p class="s" style="margin:0 0 6px">Step 3 of 7</p><h1>${STEPS[2]}</h1>${DNS('#17211c', '#fff')}<p class="s">Don’t touch MX or TXT. That’s their email.</p><div class="btn">Did it</div></div>
   ${STEPS.slice(3, 5).map(s => `<div class="old" style="margin-top:8px;opacity:.75">${s}</div>`).join('')}</div>`,
};

/* 2. Folders: the whole screen is six bright folders, and opening one floods the screen with its color */
const B_ = [['Leads', '20 to call today', '#19b36b'], ['Map', 'Who has which town', '#4db8ff'], ['Prices', '$800 for a website', '#ffd02e'], ['On a call', 'What to say', '#ff8fb8'], ['Papers', 'Agreement, receipt', '#ff7a45'], ['How do I...?', 'Step by step', '#b69bff']];
const B = {
  css: `.b{font-family:Bric;background:#fff;color:#15121c;font-stretch:100%}.b h1{margin:0;font-weight:800;letter-spacing:-.035em;line-height:.95}
  .b .fd{position:absolute;left:0;right:0;border-radius:34px 34px 0 0;padding:20px 24px;display:flex;justify-content:space-between;align-items:flex-start}
  .b .fd h1{font-size:42px}.b .fd span{font-size:16px;font-weight:600;text-align:right;padding-top:13px}
  .b .find{position:absolute;left:16px;right:16px;bottom:18px;height:60px;border-radius:30px;background:#15121c;color:#fff;display:flex;align-items:center;gap:12px;padding:0 22px;font-size:18px;font-weight:600}
  .b .hello{padding:30px 24px}.b .hello h1{font-size:33px}
  .b .fl{position:absolute;inset:0;padding:24px}.b .x{position:absolute;right:20px;top:20px;width:46px;height:46px;border-radius:23px;background:#15121c;color:#fff;display:grid;place-items:center;font-size:24px;font-weight:600}
  .b .n8{font-size:138px;font-weight:800;letter-spacing:-.07em;line-height:.8;margin:26px 0 0 -6px}.b .sub{font-size:18px;font-weight:600;line-height:1.25;margin:14px 0 0}
  .b .rw{display:grid;grid-template-columns:1fr 66px 82px;font-size:18px;font-weight:600;padding:5.500px 0;letter-spacing:-.01em}.b .rw b{text-align:right;font-weight:800}.b .rw i{text-align:right;font-style:normal;opacity:.72}
  .b .sheet{position:absolute;left:0;right:0;bottom:0;background:#fff;border-radius:34px 34px 0 0;padding:20px 24px 24px}.b .sheet .ln{display:flex;justify-content:space-between;font-size:20px;font-weight:700;padding:4px 0}
  .b .dots{display:flex;gap:7px;margin:22px 0 26px}.b .dots i{flex:1;height:12px;border-radius:6px;background:#15121c33}.b .dots i.on{background:#15121c}
  .b .btn{height:72px;border-radius:36px;background:#15121c;color:#fff;display:grid;place-items:center;font-size:25px;font-weight:700}`,
  home: `<div class="hello"><h1>What do you need?</h1></div>${B_.map((f, i) => `<div class="fd" style="top:${92 + i * 108}px;height:${i == 5 ? 300 : 170}px;background:${f[2]}"><h1>${f[0]}</h1><span>${f[1]}</span></div>`).join('')}<div class="find">${svg('find', 24)}Find anything</div>`,
  price: `<div class="fl" style="background:#ffd02e"><h1 style="font-size:32px">Prices</h1><div class="x">✕</div><div class="n8">$800</div><p class="sub">for a website. More than one place, $1,000.</p>
   <div style="margin-top:20px"><div class="rw" style="font-size:15px"><span></span><b style="font-weight:600">One</b><i style="opacity:1">More</i></div>${PRICES.slice(1).map(p => `<div class="rw"><span>${p[0]}</span><b>${p[1]}</b><i>${p[2]}</i></div>`).join('')}</div></div>
   <div class="sheet"><h1 style="font-size:26px;margin-bottom:8px">Packages</h1>${PACKS.map(p => `<div class="ln"><span>${p[0]}</span><b>${p[1]}</b></div>`).join('')}</div>`,
  guide: `<div class="fl" style="background:#b69bff"><h1 style="font-size:26px;width:270px;line-height:1.05">Put a website online</h1><div class="x">✕</div><div class="dots">${STEPS.map((_, i) => `<i class="${i < 3 ? 'on' : ''}"></i>`).join('')}</div>
   <h1 style="font-size:47px">Find the row that says CNAME and www. Tap Edit.</h1><div style="margin-top:24px">${DNS('#15121c', '#fff')}</div><p class="sub">Don’t touch MX or TXT. That’s their email.</p>
   <div style="position:absolute;left:20px;right:20px;bottom:22px;display:grid;grid-template-columns:104px 1fr;gap:10px"><div class="btn" style="background:#fff;color:#15121c;font-size:19px">Back</div><div class="btn">Did it</div></div></div>`,
};

/* 3. Main Street: the six things are six little shops, the kind Sean sells to */
const awn = (c, w, n, h = 26) => `<svg class="aw" width="${w}" height="${h + 14}" viewBox="0 0 ${w} ${h + 14}">${Array.from({ length: n }, (_, i) => { const s = w / n, x = i * s; return `<path d="M${x} 0h${s}v${h}a${s / 2} ${Math.min(13, s / 2)} 0 0 1-${s} 0z" fill="${i % 2 ? '#fff' : c}"/>`; }).join('')}</svg>`;
const shop = (name, sub, c, wall, win) => `<div class="sh"><div class="sn" style="background:${c}">${name}</div>${awn(c, 112, 7)}<div class="wl" style="background:${wall}"><div class="wn">${win}</div></div><p>${sub}</p></div>`;
const C = {
  css: `.c{font-family:Baloo;background:#d5efff;color:#2b2140}.c h1{margin:0;font-weight:800;line-height:1}
  .c .find{margin:0 16px;height:54px;border-radius:18px;background:#fff;display:flex;align-items:center;gap:10px;padding:2px 16px 0;font-size:19px;font-weight:600;color:#5b5170}
  .c .row{display:grid;grid-template-columns:repeat(3,112px);justify-content:space-between;padding:0 14px;position:absolute;left:0;right:0}
  .c .sh{position:relative}.c .sn{height:42px;border-radius:14px 14px 0 0;color:#fff;font-weight:800;font-size:20px;display:grid;place-items:center;padding-top:3px;white-space:nowrap}.c .aw{display:block;position:relative;z-index:1}
  .c .wl{margin-top:-14px;height:146px;padding:24px 9px 0}.c .wn{height:112px;border-radius:12px;background:#fff;overflow:hidden;display:grid;place-items:center;text-align:center}.c .wn svg{display:block}
  .c .sh p{margin:7px -5px 0;text-align:center;font-weight:700;font-size:15px;line-height:1.1}
  .c .walk{position:absolute;left:0;right:0;background:#f1e7d8}.c .st{position:absolute;left:0;right:0;height:46px;background:#6d6883}.c .st::after{content:"";position:absolute;left:0;right:0;top:21px;height:4px;background:repeating-linear-gradient(90deg,#ffd95a 0 26px,transparent 26px 48px)}
  .c .hd{position:relative;height:92px;display:flex;align-items:center;gap:12px;padding:8px 16px 0;color:#fff}.c .hd h1{font-size:33px;padding-top:6px}.c .bk{width:46px;height:46px;border-radius:15px;background:#fff;display:grid;place-items:center;font-size:29px;font-weight:700;color:#2b2140}
  .c .tag{position:relative;background:#fff;border-radius:22px;padding:10px 16px}.c .rw{display:grid;grid-template-columns:1fr 62px 78px;font-size:18px;font-weight:600;padding:4px 0;line-height:1.2}.c .rw b{text-align:right;font-weight:800}
  .c .pk{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin:12px 16px 0}.c .pk div{background:#fff;border-radius:18px;padding:12px 6px 8px;text-align:center;font-weight:700;font-size:15px;line-height:1.1}.c .pk b{display:block;font-size:29px;font-weight:800;color:#b92a62;line-height:1}
  .c .tk{display:flex;gap:12px;align-items:center;font-size:18px;font-weight:600;padding:6px 0}.c .tk i{flex:none;width:30px;height:30px;border-radius:10px;background:#fff;display:grid;place-items:center;font-style:normal;font-weight:800}.c .tk.dn i{background:#1d9d63;color:#fff}
  .c .btn{height:60px;border-radius:20px;background:#6b46d6;color:#fff;display:grid;place-items:center;font-size:24px;font-weight:800;padding-top:4px;margin-top:12px}`,
  home: `<h1 style="font-size:34px;padding:24px 18px 10px">What do you need?</h1><div class="find">${svg('find', 22)}Find anything</div>
   <svg style="position:absolute;right:-22px;top:-22px" width="92" height="92" viewBox="0 0 56 56"><circle cx="28" cy="28" r="24" fill="#ffcf3f"/></svg>
   <div class="walk" style="top:382px;height:90px"></div><div class="st" style="top:424px"></div><div class="walk" style="top:718px;height:80px"></div><div class="st" style="top:768px;height:80px"></div>
   <div class="row" style="top:170px">${shop('Leads', '20 to call', '#16875a', '#a8e0c4', `<div style="color:#16875a">${svg('phone', 62)}</div>`)}${shop('Map', 'Who has what', '#1976c9', '#a9d3f7', map('405 540 230 270', { sean: '#ffb03a', cam: '#ffb03a', next: '#cfe6fa', rest: '#e8f2fb', line: '#fff', ink: '#2b2140', w: 3 }))}${shop('Prices', '$800 a website', '#d23a76', '#f9bfd5', `<div style="font-size:35px;font-weight:800;color:#b92a62;padding-top:8px">$800</div>`)}</div>
   <div class="row" style="top:506px">${shop('On a call', 'What to say', '#c94a12', '#fbc9a6', `<div style="color:#c94a12">${svg('talk', 62)}</div>`)}${shop('Papers', 'Sign and pay', '#0c7f8c', '#a4dde2', `<div style="color:#0c7f8c">${svg('paper', 62)}</div>`)}${shop('How do I?', 'Step by step', '#6b46d6', '#cdbdf7', `<div style="font-size:17px;font-weight:700;text-align:left;line-height:1.6;color:#6b46d6">✓ first<br>✓ then<br><b>○ now</b></div>`)}</div>
   <svg style="position:absolute;left:228px;top:421px" width="86" height="44" viewBox="0 0 86 44"><path d="M4 30q0-12 14-13l10-12q3-3 8-3h18q6 0 9 4l8 11q12 1 12 12v5H4z" fill="#ff5d4a"/><path d="M31 8h10v10H23zM45 8h9q3 0 5 3l5 7H45z" fill="#d5efff"/><circle cx="22" cy="34" r="8" fill="#2b2140"/><circle cx="64" cy="34" r="8" fill="#2b2140"/></svg>`,
  price: `<div style="position:absolute;inset:0;background:#fbd3e1"></div><div class="hd" style="background:#d23a76"><div class="bk">‹</div><h1>Prices</h1></div><div style="position:relative">${awn('#d23a76', 390, 13, 24)}</div>
   <div class="tag" style="margin:4px 16px 0"><div class="rw" style="font-size:14px;line-height:1.05;align-items:end"><span></span><b style="font-weight:700">One place</b><b style="font-weight:700">More than one</b></div>${PRICES.map((p, i) => `<div class="rw" style="${i ? '' : 'font-size:26px;font-weight:800;grid-template-columns:1fr 72px 90px'}"><span>${p[0]}</span><b style="color:#b92a62">${p[1]}</b><b>${p[2]}</b></div>`).join('')}</div>
   <h1 style="position:relative;font-size:25px;margin:20px 18px -2px">Packages</h1><div class="pk" style="position:relative">${PACKS.map(p => `<div><b>${p[1]}</b>${p[0]}</div>`).join('')}</div>`,
  guide: `<div style="position:absolute;inset:0;background:#ded3fb"></div><div class="hd" style="background:#6b46d6"><div class="bk">‹</div><h1 style="font-size:27px">Put a website online</h1></div><div style="position:relative">${awn('#6b46d6', 390, 13, 24)}</div>
   <div style="position:relative;padding:4px 18px 0"><p style="margin:0 0 6px;font-size:17px;font-weight:600;line-height:1.2">30 minutes, sitting with the owner. They log in to GoDaddy.</p><div class="tk dn"><i>✓</i>${STEPS[0]}</div><div class="tk dn"><i>✓</i>${STEPS[1]}</div>
   <div class="tag" style="padding:18px;margin:8px 0"><h1 style="font-size:28px;line-height:1.05">${STEPS[2]}</h1>${DNS('#6b46d6', '#fff')}<p style="margin:10px 0 0;font-size:17px;font-weight:600;line-height:1.2">Don’t touch MX or TXT. That’s their email.</p><div class="btn">Did it</div></div>
   ${STEPS.slice(3, 6).map(s => `<div class="tk"><i></i>${s}</div>`).join('')}</div>`,
};

const LOOKS = [['1. Road signs', 'Every part of the site is a road sign. You follow the road to finish a job.', 'a', A], ['2. Folders', 'Six bright folders. Open one and the whole screen is that color.', 'b', B], ['3. Main Street', 'Six little shops, like the ones you sell to. Walk into the one you need.', 'c', C]];
const html = `<!doctype html><meta charset="utf-8"><style>${face('Over', 'fontsource-variable-overpass', 'overpass-latin-wght-normal.woff2', '100 900')}${face('Bric', 'fontsource-variable-bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal.woff2', '200 800')}${face('Baloo', 'fontsource-variable-baloo-2', 'baloo-2-latin-wght-normal.woff2', '400 800')}
*{box-sizing:border-box}body{margin:0;width:1330px;background:#c9ced6;font-family:Bric;color:#15121c;padding:30px 40px 40px}.lk{margin:0 0 44px}.lk>h2{font-size:52px;font-weight:800;margin:0;letter-spacing:-.02em}.lk>p{font-size:27px;margin:4px 0 20px;font-weight:500}
.ph{display:flex;gap:40px}.sc{position:relative;width:390px;height:844px;border-radius:40px;overflow:hidden;flex:none}
.dns{background:#fff;border-radius:14px;color:#333;margin-top:14px;overflow:hidden;font-size:16px;font-weight:600}.dh{padding:9px 14px 6px;font-size:14px;color:#555}.dr{display:grid;grid-template-columns:76px 1fr auto;padding:9px 14px;align-items:center}.dr i{font-style:normal;color:#666;font-weight:500}.dr em{font-style:normal;border-radius:9px;padding:6px 14px 5px;font-weight:700}.dr.hit{background:#fff3c4;box-shadow:inset 0 0 0 3px #e0a800;border-radius:12px;margin:0 5px;padding:9px}
${LOOKS.map(l => l[3].css).join('')}</style>${LOOKS.map(([t, s, c, L]) => `<div class="lk"><h2>${t}</h2><p>${s}</p><div class="ph">${['home', 'price', 'guide'].map(k => `<div class="sc ${c}" id="${c}-${k}">${L[k]}</div>`).join('')}</div></div>`).join('')}`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1330, height: 1000 }, deviceScaleFactor: 2 });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: OUT, type: 'jpeg', quality: 88, fullPage: true });
  console.log(await p.evaluate(() => { const o = []; for (const s of document.querySelectorAll('.sc')) { const r = s.getBoundingClientRect(); for (const e of s.querySelectorAll('*')) { if (e.closest('svg') && e.tagName != 'svg') continue; const q = e.getBoundingClientRect(); if (q.right > r.right + 1 || q.bottom > r.bottom + 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display != 'inline') o.push(s.id + ' ' + e.className + ' ' + (e.textContent || '').slice(0, 30)) } } return o.join('\n') }));
  if (process.env.EACH) for (const l of LOOKS) await p.locator('.lk', { has: p.locator('#' + l[2] + '-home') }).screenshot({ path: path.join(process.env.EACH, l[2] + '.png'), scale: 'css' });
  await b.close();
})();
