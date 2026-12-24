// "voice": "I" in site.json: a one-person business says I and me. Only our own sentences change, never the owner's words.
const SWAP = [[/\b[Ww]e’(re|ve|ll|d)\b/g, (_, x) => 'I’' + (x == 're' ? 'm' : x)], [/\b[Ww]e are\b/g, 'I am'], [/\bare we\b/g, 'am I'], [/\bAre we\b/g, 'Am I'], [/\b[Ww]e\b/g, 'I'], [/\bus\b/g, 'me'], [/\bUs\b/g, 'Me'], [/\bours\b/g, 'mine'], [/\bOurs\b/g, 'Mine'], [/\bour\b/g, 'my'], [/\bOur\b/g, 'My']];
export const say = s => SWAP.reduce((t, [a, b]) => t.replace(a, b), s);
const flat = s => String(s).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/['’]/g, '’').replace(/\s+/g, ' ').trim().toLowerCase();
// raw = site.json as it was written. Gives a function for a finished page: words between tags and in the marks people see or hear
export const voice = raw => {
  const all = []; const walk = x => typeof x == 'string' ? all.push(flat(x)) : x && typeof x == 'object' && Object.values(x).forEach(walk); walk(raw); const theirs = all.join('\n'), mine = t => { const f = flat(t).replace(/[.:]$/, ''); return f && !theirs.includes(f); }, one = t => /\b(we|us|ours?)\b/i.test(t) && mine(t) ? say(t) : t;
  return html => html.replace(/<(script|style)\b[\s\S]*?<\/\1>|>([^<]+)|\s(?:aria-label|placeholder|title|data-ask|data-subject|value|content)="([^"]*)"/g, (m, tag, a, b) => tag ? m : a != null ? '>' + one(a) : b ? m.replace(b, () => one(b)) : m);
};
// the few sentences the browser writes itself. Only after a word that can't be code
export const voiceJs = js => js.replace(/\b(Text|text|Tell|tell|Call|call|Ask|ask|Email|email|reach) us\b/g, '$1 me').replace(/\b(once|until|when|soon as) we\b(?= [a-z])/g, '$1 I').replace(/\bour (?=(website|photos|number|hours)\b)/g, 'my ');
