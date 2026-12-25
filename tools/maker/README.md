# The website maker
An owner's answers go in, a finished website comes out, in under an hour.

1. **Question sheet** (`sheet/`): Sean taps through it with the owner. Mostly yes or no. It draws a rough outline on the phone right away, then copies one prompt with the kind of business, the style and the answers.
2. **Skill `make-site`**: that prompt goes into a new chat. It makes the customer's folder, fills in `site.json`, builds, looks it over twice, checks it.
3. **Skill `change-site`** for changes later, **skill `site-live`** to put it online, take it off, put it back and hand it over.

| | |
|---|---|
| `SITE.md` | **The format.** `site.json` field by field, what a style is, what a section is. Chat 5's styles use the same names |
| `engine/` | what gets copied into every customer's folder: build, look, photo, check, live, the working sections (`parts/`), the styles (`styles/`), what each kind of business needs (`kinds.mjs`), ready-made 3D things (`props/`) |
| `new.sh` | makes a customer's folder |
| `sheet/` | the question sheet and the outline |
| `tests/` | tests of all of it |

**To add a style:** put a folder in `engine/styles/<name>/` with `style.css` and, if needed, `style.mjs` (see “A style” in SITE.md). `"style": "<name>"` in any site.json uses it. The facts and sections stay the same.
