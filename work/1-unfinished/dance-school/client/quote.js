// The engine's form script. The free-class form gets ours (client/try.js), which knows which class somebody tapped.
import quote from '../engine/client/quote.js';
import trial from './try.js';
export * from '../engine/client/quote.js';
export default (el, d, t) => { const f = t.$('form.q-try', el); return f ? trial(f, t) : quote(el, d, t); };
