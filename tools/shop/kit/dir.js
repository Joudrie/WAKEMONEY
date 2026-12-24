// Runs inside the filmed page. Replaces the clock so time only moves when step() is called, and acts out taps, drags and scrolls.
(() => {
  if (window.top !== window) return; const real = requestAnimationFrame.bind(window), RD = Date, BASE = new RD('2026-12-22T17:20:00Z').getTime(); let T = 0, id = 1; const Q = new Map(), F = new Map();
  performance.now = () => T; window.Date = class extends RD { constructor(...a) { a.length ? super(...a) : super(BASE + T); } static now() { return BASE + T; } };
  window.setTimeout = (f, d = 0, ...a) => { const i = id++; Q.set(i, { f, t: T + Math.max(0, +d || 0), a }); return i; }; window.setInterval = (f, d = 0, ...a) => { const i = id++; Q.set(i, { f, t: T + Math.max(1, d), a, e: Math.max(1, d) }); return i; };
  window.clearTimeout = window.clearInterval = i => { Q.delete(i); }; window.requestAnimationFrame = f => { const i = id++; F.set(i, f); return i; }; window.cancelAnimationFrame = i => { F.delete(i); };
  Object.defineProperty(Event.prototype, 'timeStamp', { get: () => T });
  let sd = 7; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const E = { lin: x => x, io: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, out: x => 1 - (1 - x) ** 3, sine: x => .5 - Math.cos(Math.PI * x) / 2 };
  const tw = new Set(), tween = (dur, e, f, done) => { const o = { s: T, dur, e: E[e] || E.io, f, done }; tw.add(o); return o; };
  const ow = window.scrollTo.bind(window); window.scrollTo = (a, b) => { if (typeof a != 'object') return ow(a, b); if (a.behavior == 'smooth') { const y0 = scrollY; tween(900, 'io', k => ow(0, y0 + ((a.top ?? y0) - y0) * k)); } else ow({ ...a, behavior: 'instant' }); };
  for (const n of ['scrollTo', 'scrollIntoView']) { const o = Element.prototype[n]; Element.prototype[n] = function (a, b) { return typeof a == 'object' ? o.call(this, { ...a, behavior: 'instant' }) : o.call(this, a, b); }; }
  const A = new WeakMap(), sync = () => { for (const a of document.getAnimations()) { if (!(a.timeline instanceof DocumentTimeline)) continue; if (!A.has(a)) { A.set(a, T); a.pause(); } if (a.playState == 'finished') continue; const t = T - A.get(a), end = a.effect.getComputedTiming().endTime; if (t >= end) a.finish(); else a.currentTime = t; } };
  // the finger
  let dot, dx = 0, dy = 0; const finger = () => { if (dot) return dot; dot = document.createElement('div'); dot.popover = 'manual'; dot.style.cssText = 'position:fixed;inset:auto;left:0;top:0;margin:0;border:0;padding:0;width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 0 0 2.5px rgba(255,255,255,.95),0 5px 18px rgba(0,0,0,.45);pointer-events:none;opacity:0;overflow:visible;z-index:99999'; document.body.append(dot); dot.showPopover(); return dot; };
  const put = (x, y, s = 1, o = 1) => { const d = finger(); dx = x; dy = y; d.style.transform = `translate(${x - 23}px,${y - 23}px) scale(${s})`; d.style.opacity = o; }, up = () => { const d = finger(); if (d.matches(':popover-open')) d.hidePopover(); d.showPopover(); };
  const el = (s, i = 0) => typeof s == 'string' ? document.querySelectorAll(s)[i] : s, mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const plan = [], D = window.D = {
    at: (t, f) => { plan.push([t, f]); return D; }, tween: (t, d, e, f) => D.at(t, () => tween(d, e, f)),
    // tap lands exactly at t; the finger glides over first
    tap: (t, s, i = 0, o = {}) => D.at(t - (o.lead ?? 260), () => { const e = el(s, i); if (!e) return console.log('NO', s, i); up(); const [x, y] = mid(e), sh = dot.style.opacity > .1, x0 = sh ? dx : x + 60, y0 = sh ? dy : y + 90; tween(o.lead ?? 260, 'io', k => { const [X, Y] = mid(e); put(x0 + (X - x0) * k, y0 + (Y - y0) * k, 1 - .28 * k * k, sh ? 1 : Math.min(1, k * 2)); }, () => { e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, pointerId: 1 })); dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: x, clientY: y, pointerId: 1 })); e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y })); const [X, Y] = [dx, dy]; tween(220, 'out', k => put(X, Y, .72 + .28 * k)); if (!o.stay) tween(o.hold || 520, 'lin', k => { dot.style.opacity = k < .6 ? 1 : 1 - (k - .6) / .4; }); }); }),
    // quiet click with no finger
    hit: (t, s, i = 0) => D.at(t, () => { const e = el(s, i); e ? e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })) : console.log('NO', s, i); }),
    drag: (t, d, s, [ax, ay], [bx, by], e = 'io', i = 0) => D.at(t, () => { const q = el(s, i), r = q.getBoundingClientRect(), P = (x, y) => [r.left + r.width * x, r.top + r.height * y], ev = (n, x, y, g) => g.dispatchEvent(new PointerEvent(n, { bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch' })); up(); const [x0, y0] = P(ax, ay); put(x0, y0, .75); ev('pointerdown', x0, y0, document.elementFromPoint(Math.max(1, Math.min(innerWidth - 1, x0)), Math.max(1, Math.min(innerHeight - 1, y0))) || q); tween(d, e, k => { const [x, y] = P(ax + (bx - ax) * k, ay + (by - ay) * k); put(x, y, .75); ev('pointermove', x, y, q); }, () => { ev('pointerup', dx, dy, q); tween(260, 'out', k => { dot.style.opacity = 1 - k; }); }); }),
    scroll: (t, d, y, e = 'io') => D.at(t, () => { const y0 = scrollY, y1 = typeof y == 'number' ? y : typeof y == 'function' ? y() : el(y).getBoundingClientRect().top + y0; tween(d, e, k => ow(0, y0 + (y1 - y0) * k)); }),
    type: (t, s, str, per = 90) => { [...str].forEach((c, i) => D.at(t + i * per, () => { const e = el(s); e.value = str.slice(0, i + 1); e.dispatchEvent(new Event('input', { bubbles: true })); })); return D; },
    zero: 0, start: () => { D.zero = T; plan.sort((a, b) => a[0] - b[0]); },
  };
  let on = false; D.go = () => { D.start(); on = true; };
  window.step = async dt => {
    T += dt; if (on) while (plan.length && plan[0][0] <= T - D.zero + .01) plan.shift()[1]();
    for (const o of [...tw]) { const k = Math.min(1, (T - o.s) / o.dur); o.f(o.e(k)); if (k >= 1) { tw.delete(o); o.done && o.done(); } }
    for (let n = 0; n < 500; n++) { let b = null, bi; for (const [i, q] of Q) if (q.t <= T && (!b || q.t < b.t)) { b = q; bi = i; } if (!b) break; if (b.e) b.t += b.e; else Q.delete(bi); try { typeof b.f == 'function' && b.f(...b.a); } catch (e) { console.log('timer', e.message); } }
    const f = [...F.values()]; F.clear(); for (const g of f) try { g(T); } catch (e) { console.log('raf', e.message); }
    sync(); await new Promise(r => real(r)); sync(); return T;
  };
})();
