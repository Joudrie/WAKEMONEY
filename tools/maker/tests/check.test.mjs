// node tests/check.test.mjs <a built customer folder that checks 0 bad>   breaks a copy of the site in many ways at once and sees that the check finds every one
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawnSync } from 'child_process';
const from = path.resolve(process.argv[2] || os.homedir() + '/sites/try-nails'), d = fs.mkdtempSync(os.tmpdir() + '/check-'), here = import.meta.dirname;
for (const f of ['answers.txt', 'site.json', 'site', 'package.json', 'engine', 'photos']) fs.existsSync(from + '/' + f) && fs.cpSync(from + '/' + f, d + '/' + f, { recursive: true }); fs.symlinkSync(from + '/node_modules', d + '/node_modules'); fs.copyFileSync(here + '/../engine/check.mjs', d + '/engine/check.mjs');
const J = JSON.parse(fs.readFileSync(d + '/site.json')), home = d + '/site/index.html', sub = fs.readdirSync(d + '/site').find(x => fs.existsSync(`${d}/site/${x}/index.html`)), page = `${d}/site/${sub}/index.html`, item = J.list?.flatMap(g => g.items).find(i => i.price && !i.guess);
// [what we break, how, what the check has to say]
const faults = [
  ['a phone number the owner never gave', '<p>Call us at (617) 555-0999</p>', /617\) 555-0999 isn’t in the answers/],
  ['an email address that is made up', '<p>hello@nowhere-real.com</p>', /hello@nowhere-real\.com isn’t in the answers/],
  ['a price that is made up', '<p>Only $8317 today</p>', /\$8317 isn’t in the answers/],
  ['a claim nobody made', '<p>Award-winning service, licensed and insured</p>', /award-winning” is a claim/i],
  ['filler', '<p>Lorem ipsum dolor</p>', /filler left in/],
  ['a child’s name', '<p>We are so proud of Dottie Marsh</p>', /child’s name is on the page: Dottie Marsh/],
  ['a phone number cut in two', '<p style="width:90px;overflow:visible">(781) 555-0101</p>', /breaks over two lines/],
  ['words outside their box', '<div style="width:60px"><p style="white-space:nowrap;margin:0">These words run out of it</p></div>', /px out of its box/],
  ['a link to a page that isn’t there', '<p><a href="nothing-here/">Look at this page</a></p>', /nothing-here/],
  ['a spot that isn’t there', '<p><a href="#nowhere">Go to the nowhere part</a></p>', /spot that isn’t there: #nowhere/],
  ['a button that does nothing', '<button type="button" style="min-height:48px;padding:0 20px">Press me please</button>', /Press me please/],
  ['a button without a name', '<button type="button" style="width:60px;height:60px" onclick="this.textContent=1"></button>', /no name/],
  ['a picture without a description', '<img src="a/x-missing.webp" width="80" height="80">', /no description: x-missing/],
  ['a picture that doesn’t load', '', /doesn’t load: x-missing|missing file .*x-missing/],
  ['words you can’t read', '<p style="color:#ddd;background:#fff">Very hard to read words</p>', /contrast/i],
  ['tiny words', '<p style="font-size:9px">Tiny words down here</p>', /under 16px/],
  ['a tiny button', '<div><a href="./" style="display:block;width:20px;height:12px;overflow:hidden">Go</a></div>', /too small to tap/],
  ['something wider than the phone', '<div style="width:900px;height:20px;background:#000"></div>', /wider than the screen|sticks out past the side/],
  ['a script that breaks', '<script>throw new Error("broken on purpose")</script>', /broken on purpose/],
  ['something that never stops moving', '<style>@keyframes zz{to{transform:rotate(1turn)}}</style><i style="display:block;width:30px;height:30px;animation:zz 1s infinite linear!important"></i>', /keep moving/],
  ['an empty section', '<section data-part="empty" style="height:200px"></section>', /empty section/],
];
fs.writeFileSync(home, fs.readFileSync(home, 'utf8').replace('</main>', faults.map(f => f[1]).join('\n') + '</main>'));
fs.writeFileSync(home, fs.readFileSync(home, 'utf8').replace(/<main[^>]*>/, '$&<div style="height:900px">Welcome</div>')); faults.push(['the first button far below the first screen', '', /the first button .* below the first screen/]);
fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace(/<title>[^<]*/, '<title>'));
faults.push(['a page without a title', '', /no title/]);
fs.appendFileSync(d + '/answers.txt', '\nPlease say Dottie Marsh won, shes 9 and in my class\n'); fs.appendFileSync(d + '/answers.txt', '\nThe other number is 978-555-0177, and a wash is $613\n'); faults.push(['a number the owner gave that got forgotten', '', /978-555-0177 and it isn’t on the site/], ['a price the owner gave that got forgotten', '', /aren’t on the site: .*\$613/]);
if (item) { item.price = '$1'; fs.appendFileSync(d + '/answers.txt', '\nWe have 1 rule\n'); faults.push(['the wrong price next to the right thing', '', new RegExp(`${item.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} is \\$1 on the site`)]); }
fs.appendFileSync(d + '/answers.txt', '\nmy own cell 978 555 0188 <- just me\nmail for sean only: ownermail@example.com\n'); fs.writeFileSync(home, fs.readFileSync(home, 'utf8').replace('</main>', '<p>Or try (978) 555-0188</p><p>ownermail@example.com</p></main>')); faults.push(['a private cell on the page', '', /\(978\) 555-0188 is private/], ['a private email on the page', '', /ownermail@example.com is private/]); fs.appendFileSync(d + '/answers.txt', '\nGuava scrub is $26 now (was: 19)\n'); fs.writeFileSync(home, fs.readFileSync(home, 'utf8').replace('</main>', '<p>Guava scrub $26</p><p>Try the guava scrub for 19 dollars</p></main>')); faults.push(['an old price somewhere else on the page', '', /still the old 19/]); fs.writeFileSync(home, fs.readFileSync(home, 'utf8').replace('</main>', '<div style="position:relative;height:120px;font:30px/40px sans-serif"><p style="margin:0">Sticky wicket prices</p><b style="position:absolute;left:120px;top:2px">17 of 9</b></div></main>')); faults.push(['words printed on top of words', '', /“(Sticky wicket prices|17 of 9)” is covered by/]); fs.writeFileSync(home, fs.readFileSync(home, 'utf8').replace('</main>', '<div class="goldbox" style="width:200px;background:#064;color:#fff"><p style="width:200px;margin:0"><span style="white-space:nowrap;display:inline-block;width:320px">a price that is far too wide for its board</span></p></div><a href="#x" class="btn" style="display:block;width:90px;height:48px;overflow:hidden;white-space:nowrap">Leave your whole long name</a></main>')); faults.push(['words over the edge of a colored box', '', /runs over the edge of its goldbox/], ['a button that cuts its words off', '', /Leave your whole long name” is cut off in its button/]); fs.writeFileSync(home, fs.readFileSync(home, 'utf8').replace('</main>', '<p style="width:58px;overflow-wrap:anywhere;font-size:18px">Neighborhood attorneys</p></main>')); faults.push(['a word broken in the middle', '', /the word “(Neighborhood|attorneys)” is broken in two/]); J.season = [{ look: 'sale', from: '2027-03-05', until: '2027-03-07', say: '73% off for everybody' }]; faults.push(['a sale the owner never had', '', /73 isn’t in the answers .*sale look/]); J.at = '99 Wrong Rd'; faults.push(['a wrong address', '', /at is “99 Wrong Rd”/]); fs.writeFileSync(d + '/site.json', JSON.stringify(J)); const later = new Date(Date.now() + 6e4); fs.utimesSync(home, later, later);
const r = spawnSync(process.execPath, ['engine/check.mjs'], { cwd: d, encoding: 'utf8' }), out = r.stdout + r.stderr; let missed = 0;
for (const [what, , say] of faults) if (!say.test(out)) { missed++; console.log(`NOT FOUND: ${what}`); }
if (r.status === 0) { missed++; console.log('the check said it was fine'); }
if (process.argv.includes('-v') || missed) console.log(out); fs.rmSync(d, { recursive: true }); console.log(missed ? `${missed} of ${faults.length} got through` : `ok: all ${faults.length} mistakes were found`); process.exit(missed ? 1 : 0);
