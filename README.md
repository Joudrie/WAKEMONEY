# WAKEMONEY

**[Open the site](https://joudrie.github.io/WAKEMONEY/)**

Open to anyone, no password.

**[Website demo](https://joudrie.github.io/WAKEMONEY/demo/)** is open to anyone. It shows four kinds of business in three styles each. Files are in `docs/demo/`.

## Changing the site

```
node tools/site.mjs open    # puts the working files in private/
# edit or add pages in private/docs/scripts, instructions or documents; downloads go in private/files/ and card photos in private/photos/
node tools/site.mjs build   # rebuilds docs/, then commit and push docs/
```

Everything in `docs/` is public. `private/` is only a working folder and never gets committed.
