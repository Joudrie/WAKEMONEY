// node used.mjs   what the finished pages already use: every moving piece, the headline letterings by line of work, and the top colors. Look here before picking an idea
import P from '@R@/tools/fronts/places.mjs'; import fs from 'fs'; const D = '@R@/tools/fronts/src/';
console.log('PIECES\n' + P.map(p => { const l = fs.readFileSync(D + p.kind + '.js', 'utf8').split('\n')[0]; return `${p.slug} (${p.kind}): ${l.startsWith('//') ? l.slice(3) : ''}`; }).join('\n'));
const F = {}; for (const p of P) (F[p.fonts[0]] ??= []).push(p.slug); console.log('\nHEADLINE LETTERING\n' + Object.entries(F).sort((a, b) => a[1].length - b[1].length).map(([f, s]) => `${f}: ${s.join(', ')}`).join('\n'));
const all = [...fs.readFileSync('@R@/docs/demo/fonts/fonts.css', 'utf8').matchAll(/font-family: '([^']+)'/g)].map(m => m[1]); console.log('Not used for a headline yet: ' + [...new Set(all)].filter(f => !F[f]).join(', '));
console.log('\nTOP COLOR\n' + P.map(p => p.bg[0] + ' ' + p.slug).sort().join('\n'));
