// Brings three older pages up to date with the prices, the agreement and the scripts. Chat 4 doesn't own these pages, so it's the command chat's call.
//   node work/after/lists/old-pages.mjs private        Safe to run again. Prints any line it couldn't find.
import { readFileSync as rd, writeFileSync as wr, readdirSync as ls } from 'node:fs'; import { join } from 'node:path';
const P = join(process.argv[2] || 'private', 'docs'), where = f => ['instructions', 'scripts', 'documents'].map(d => join(P, d)).filter(d => ls(d).includes(f)).map(d => join(d, f))[0];
const DO = {
  '1b-ask-first.md': [
    ['add $100. A 3D piece is $150. Both is $200. It needs', "it's $100. It needs"],
    ["we don't build ordering, payments or booking ourselves. We put a button on the site that opens a service made for it. The account is in the owner's name and the money goes straight to them.", "we don't build our own card payments, and we don't build anything custom into a register. The Order, Book or Pay button opens a service made for it. The account is in the owner's name and the money goes straight to them. They have no ordering? Orders can come to their cell as a text, and people pay at pickup."],
    [/They pay 3\.3% \+ 30¢ an order on the free plan, so \$1\.62 on a \$40 order\. (?!\[Square's prices)/, "They pay 3.3% + 30¢ an order on the free plan, so $1.62 on a $40 order. [Square's prices](https://squareup.com/us/en/pricing), read December 24, 2026. ", 'read December 24, 2026.'],
    ["- **Something else:** start with a big \"Call to order\" button. They can open a free Square account later, but those orders won't show up on their regular register.", "- **Something else, or nothing:** orders come to the owner's cell as a text, and people pay at pickup. They want people to pay by card? Set them up on Square. Those orders won't show up on a different register."],
    ['they keep those. This is extra.', 'they keep those, and orders by text can go next to them.'],
    ['**How to set it up**', '**How to set up Toast, Square or Clover**'],
    [/6\. Place one small real order\. Make sure it reaches the kitchen\. Then the owner refunds it\.\n(?!\n\*\*How to set up orders by text)/, "6. Place one small real order. Make sure it reaches the kitchen. Then the owner refunds it.\n\n**How to set up orders by text**\n1. Ask which cell phone gets them, and who watches it. A regular landline doesn't get texts.\n2. Tell Claude: \"Orders go by text to this number. They pay when they pick up,\" and paste the number.\n3. Send a test order from your phone. The website writes it, and you hit send. Make sure it shows up on theirs.\n4. Tell them to text back \"got it\" to every order. Nobody has paid yet, so somebody might not show up.\n", '**How to set up orders by text**'],
    [/(\$200 if you set it up with them from scratch\.|Setting it up with them from scratch is extra\. Check the price with Sean first\.)/, "Nothing extra for orders by text either. Setting them up on Square so people can pay by card is $75, or $100 for more than one location. The owner makes the account, because it needs their bank info."],
    ["It's in your account until they've paid in full, then it moves to theirs.", "It's in your account until they've paid in full. Then it moves to theirs, or stays in yours while they're on a plan."],
  ],
  '3-where-next.md': [
    ['5. **Cam and friends:** Woburn, Medford, Malden, Peabody. The Woburn list is done, under Documents.', '5. **Woburn is Sean\'s.** Then Medford, Malden and Peabody, for whoever wants one. The Woburn list is done, in **Leads**.'],
    ['All five lists are done, under Documents.', 'All five lists are done, in **Leads**.'],
    ['**Ask for the review the day the site goes live.**', "**Ask for the review the day they've paid in full.**"],
  ],
  '1-plan.md': [
    ["**Goal: $1,000 by Monday, Dec 28.** That's one website paid in full plus one half down. Or three yeses with half down.", "**Goal: $1,000 a week, starting Tuesday, January 5, 2027.** That's one website paid in full plus one half down. Or three yeses with half down."],
    ['**Who to call, day by day** under Documents has', '**Who to call, day by day** has'],
    ['is in **Scripts**, then **From the first call to getting paid**.', 'is in **From the first call to getting paid**.'],
    ['If they ask the price before that, give a range.', "They ask the price before that? Say \"whatever your budget is, we can make something work.\" They ask again? It's $800."],
    [/### This week\n[\s\S]*?\n(?=### Rules)/, "### Every week\n- **Before 2:30:** see and call people, 20 a day. Tap a business to see when to go. No Saturdays.\n- **After 11 at night:** build, and answer what came in.\n- **Mondays:** call back the maybes first.\n\n"],
  ],
};
let done = 0, miss = 0;
for (const [f, L] of Object.entries(DO)) { const p = where(f); if (!p) { console.log('No page called ' + f); miss++; continue; } let t = rd(p, 'utf8');
  for (const [a, b, see] of L) { const hit = typeof a == 'string' ? t.split(a).length == 2 : a.test(t); if (hit) { t = t.replace(a, () => b); done++; } else if (!t.includes((see || b).trim())) { console.log(`${f}: couldn't find "${String(a).slice(0, 60)}"`); miss++; } }
  wr(p, t); }
console.log(`${done} lines fixed, ${miss} not found`);
