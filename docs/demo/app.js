// Runs the demo: which business, which style, colors, font and name. Open with ?site=1 to hide the demo buttons.
import { $, $$, calm, reveal } from './kit.js';
import restaurant from './restaurant.js';
import mechanic from './mechanic.js';
import office from './office.js';
import salon from './salon.js';
gsap.registerPlugin(ScrollTrigger, SplitText); ScrollTrigger.config({ ignoreMobileResize: true });
const T = [
  { id: 'restaurant', label: 'Restaurant', c: '#cf3517', name: "Sean's Kitchen", ...restaurant },
  { id: 'mechanic', label: 'Mechanic', c: '#f5a11a', dk: 1, name: "Sean's Garage", ...mechanic },
  { id: 'office', label: 'Office', c: '#1d63d8', name: "Sean's Office", ...office },
  { id: 'nails-hair', label: 'Nails & hair', c: '#b92a78', name: "Sean's Studio", ...salon },
];
const FONTS = [['', 'Original'], ['"Big Shoulders Display"', 'Bold'], ['"Alfa Slab One"', 'Classic'], ['"Bricolage Grotesque"', 'Friendly'], ['Shrikhand', 'Script'], ['Syne', 'Modern']];
const Q = new URLSearchParams(location.search), KEY = 'site-demo';
const st = { t: 0, s: [0, 0, 0, 0], name: '', look: {}, font: '', picks: [] };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) Object.assign(st, { name: o.name || '', look: o.look || {}, font: o.font || '', picks: o.picks || [] }); } catch { }
if (Q.has('name')) st.name = Q.get('name');
if (Q.has('site')) document.body.classList.add('bare');
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ name: st.name, look: st.look, font: st.font, picks: st.picks })); } catch { } };
const stage = $('#stage'), dock = $('#dock'), wipe = $('#wipe'), thumb = $('.thumb'); let life = null, G = null, root = null, busy = false, next = null;
const cur = () => T[st.t].styles[st.s[st.t]], title = () => st.name || T[st.t].name;
export const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); };

const paint = () => {
  const s = cur(), L = s.looks[st.look[s.id] || 0] || s.looks[0]; root.removeAttribute('style');
  for (const [k, v] of Object.entries(L.v)) root.style.setProperty('--' + k, v);
  if (st.font) root.style.setProperty('--fd', st.font);
  const n = title(); root.style.setProperty('--n', Math.max(6, n.length)); root.style.setProperty('--w', Math.max(5, ...n.split(' ').map(x => x.length)));
  $$('[data-nm]', root).forEach(e => { if (e.textContent != n) e.textContent = n; });
  $$('.mine .dots i').forEach((e, i) => { e.style.background = [L.v.a, L.v.b || L.v.ink, L.v.bg][i]; });
  root.dispatchEvent(new CustomEvent('look', { detail: L.v }));
};
const mount = () => {
  life && life.abort(); G && G.revert(); ScrollTrigger.getAll().forEach(x => x.kill());
  life = new AbortController(); const s = cur(); stage.innerHTML = `<div class="site ${s.id}"></div>`; root = stage.firstChild;
  const ctx = { root, sig: life.signal, go: i => set(st.t, i), toast, name: title };
  root.innerHTML = s.html(ctx); paint(); scrollTo({ top: 0, behavior: 'instant' });
  G = gsap.context(() => { s.run(root, ctx); }, root); reveal(root, life.signal); ScrollTrigger.refresh();
  history.replaceState(null, '', location.search + `#${T[st.t].id}/${s.slug}`); document.title = title();
};
const buttons = () => {
  const S = $('.styles'); $$('button', S).forEach(b => b.remove());
  T[st.t].styles.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s.label; b.setAttribute('aria-pressed', i == st.s[st.t]); b.onclick = () => set(st.t, i); S.append(b); }); slide(0);
};
const slide = d => { const b = $('.styles [aria-pressed=true]'); if (b) gsap.to(thumb, { x: b.offsetLeft, width: b.offsetWidth, duration: d, ease: 'back.out(1.4)' }); };
const warm = L => Promise.race([Promise.all((L || []).map(n => { const i = new Image(); i.src = `img/${n}.webp`; return i.decode().catch(() => 0); })), new Promise(r => setTimeout(r, 900))]);

async function set(t, i, how) { // a tap during a switch waits its turn; only the last one counts
  if (busy) { next = [t, i, how]; return; } busy = true;
  try { await swap(t, i, how); while (next) { const n = next; next = null; await swap(...n); } } finally { busy = false; }
}
addEventListener('click', e => { if (!busy || e.target != document.documentElement) return; const b = $$('button', dock).find(b => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom; }); b && b.click(); });
async function swap(t, i, how) {
  if (t == st.t && i == st.s[t] && root) return; const same = t == st.t, dir = i > st.s[t] ? 1 : -1; st.t = t; st.s[t] = i;
  $$('.types button').forEach((b, k) => b.setAttribute('aria-pressed', k == t));
  if (same) { $$('.styles button').forEach((b, k) => b.setAttribute('aria-pressed', k == i)); slide(.5); } else buttons();
  const ready = warm(cur().pre);
  if (calm || how == 'cut') { await ready; mount(); return; }
  if (same && document.startViewTransition) {
    await ready; document.documentElement.style.setProperty('--dir', dir); document.documentElement.classList.toggle('back', dir < 0);
    const v = document.startViewTransition(mount); await v.finished.catch(() => 0); return;
  }
  const I = $$('i', wipe), B = $('b', wipe), c = T[t].c; wipe.hidden = false;
  I.forEach((e, k) => { e.style.background = ['#14110f', `color-mix(in srgb,${c} 72%,#000)`, c][k]; }); B.style.color = T[t].dk ? '#1c1204' : '#fff';
  B.innerHTML = `<em>${[...(same ? cur().label : T[t].label)].map(x => `<span>${x == ' ' ? '&nbsp;' : x}</span>`).join('')}</em>`; const LT = B.firstChild.children;
  gsap.set(I, { yPercent: 104 }); gsap.set(LT, { yPercent: 115 });
  await gsap.timeline().to(I, { yPercent: 0, duration: .46, stagger: .055, ease: 'power3.inOut' }).to(LT, { yPercent: 0, duration: .34, stagger: .014, ease: 'back.out(1.5)' }, .3);
  await ready; mount();
  await gsap.timeline({ delay: .04 }).to(LT, { yPercent: -115, duration: .24, stagger: .01, ease: 'power2.in' }).to([I[2], I[1], I[0]], { yPercent: -108, duration: .54, stagger: .055, ease: 'power3.inOut' }, .06);
  wipe.hidden = true;
}

// bottom buttons. Tapping the business you're already on moves to its next style.
T.forEach((x, i) => { const b = document.createElement('button'); b.textContent = x.label; b.style.setProperty('--c', x.c); if (x.dk) b.className = 'dk'; b.onpointerdown = e => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px'); }; b.onclick = () => i == st.t ? set(i, (st.s[i] + 1) % x.styles.length) : set(i, st.s[i]); $('.types').append(b); });

// Make it yours
const Y = $('#yours');
const panel = () => {
  const s = cur(), L = st.look[s.id] || 0, on = b => `aria-pressed="${b}"`;
  Y.innerHTML = `<form method="dialog"><div class="top"><h2>Make it yours</h2><button class="btn alt" style="padding:0 20px">Done</button></div>
  <label><h3>Your business name</h3><input id="yn" maxlength="34" autocomplete="off" placeholder="${T[st.t].name}" value=""></label>
  <div><h3>Colors</h3><div class="looks">${s.looks.map((l, i) => `<button type="button" ${on(i == L)}><span><i style="background:${l.v.bg}"></i><i style="background:${l.v.a}"></i><i style="background:${l.v.b || l.v.ink}"></i></span>${l.n}</button>`).join('')}</div></div>
  <div><h3>Lettering</h3><div class="fonts">${FONTS.map(([f, n]) => `<button type="button" ${on(st.font == f)} style='font-family:${f || (s.looks[0].v.fd)}'>${n}</button>`).join('')}</div></div>
  <div><h3>Things we can put on your site</h3><ul class="ideas">${T.flatMap((t, ti) => t.styles.flatMap((x, si) => x.ideas.map(([n, d, sel]) => ({ ti, si, n, d, sel })))).sort((a, b) => (a.ti != st.t) - (b.ti != st.t)).map(o => `<li><button type="button" class="see" data-g="${o.ti},${o.si},${o.sel}">${o.n}<small>${o.d}</small></button><button type="button" class="pick" data-n="${o.n}" aria-label="Pick ${o.n}" ${on(st.picks.includes(o.n))}>♥</button></li>`).join('')}</ul></div>
  <div class="row"><button type="button" class="btn" id="cp">Copy my picks</button><button type="button" class="btn alt" id="rs">Start over</button></div></form>`;
  $('#yn').value = st.name; $('#yn').oninput = e => { st.name = e.target.value.trimStart(); paint(); save(); };
  $$('.looks button', Y).forEach((b, i) => { b.onclick = () => { st.look[s.id] = i; $$('.looks button', Y).forEach((x, k) => x.setAttribute('aria-pressed', k == i)); paint(); save(); }; });
  $$('.fonts button', Y).forEach((b, i) => { b.onclick = () => { st.font = FONTS[i][0]; $$('.fonts button', Y).forEach((x, k) => x.setAttribute('aria-pressed', k == i)); paint(); ScrollTrigger.refresh(); save(); }; });
  $$('.pick', Y).forEach(b => { b.onclick = () => { const n = b.dataset.n, k = !st.picks.includes(n); st.picks = k ? [...st.picks, n] : st.picks.filter(x => x != n); b.setAttribute('aria-pressed', k); save(); }; });
  $$('.see', Y).forEach(b => { b.onclick = async () => { const [t, i, sel] = b.dataset.g.split(','); Y.close(); await set(+t, +i); const e = $(sel, root); if (!e) return; const y = e.getBoundingClientRect().top + scrollY - 70; scrollTo({ top: y < innerHeight * .4 ? 0 : y, behavior: calm ? 'instant' : 'smooth' }); setTimeout(() => { e.classList.add('flash'); setTimeout(() => e.classList.remove('flash'), 1600); }, 500); }; });
  $('#cp').onclick = async () => { const s = cur(), t = `${title()}\nStyle: ${T[st.t].label}, ${s.label}\nColors: ${s.looks[st.look[s.id] || 0].n}\nLettering: ${FONTS.find(f => f[0] == st.font)[1]}\nWants: ${st.picks.join(', ') || 'nothing picked yet'}`; try { await navigator.clipboard.writeText(t); toast('Copied'); } catch { toast(t); } };
  $('#rs').onclick = () => { Object.assign(st, { name: '', look: {}, font: '', picks: [] }); save(); paint(); panel(); };
};
$('.mine').onclick = () => { panel(); Y.showModal(); };
Y.addEventListener('click', e => { if (e.target == Y) Y.close(); });

const [ht, hs] = location.hash.slice(1).split('/'), t0 = Math.max(0, T.findIndex(x => x.id == ht)), s0 = Math.max(0, T[t0].styles.findIndex(x => x.slug == hs));
st.t = t0; st.s[t0] = s0; $$('.types button').forEach((b, k) => b.setAttribute('aria-pressed', k == t0)); buttons();
document.fonts.ready.then(async () => { await warm(cur().pre); mount(); slide(0); setTimeout(() => { import('./3d/3d.js'); T.forEach(t => t.styles.forEach(s => (s.pre || []).forEach(n => { new Image().src = `img/${n}.webp`; }))); }, 1800); });
addEventListener('resize', () => slide(0));
window.demo = { set, T, st };
if ('serviceWorker' in navigator && location.protocol == 'https:') navigator.serviceWorker.register('sw.js').catch(() => 0);
